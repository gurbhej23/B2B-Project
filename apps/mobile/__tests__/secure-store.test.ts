import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';
import { SecureSession } from '../lib/secure-store';

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      setItem: jest.fn(async (k: string, v: string) => {
        store.set(k, v);
      }),
      getItem: jest.fn(async (k: string) => store.get(k) ?? null),
      removeItem: jest.fn(async (k: string) => {
        store.delete(k);
      }),
      clear: jest.fn(async () => {
        store.clear();
      }),
      _store: store,
    },
  };
});

jest.mock('react-native-keychain', () => {
  const keychainStore = new Map<string, { username: string; password: string }>();
  return {
    __esModule: true,
    ACCESSIBLE: {
      AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AccessibleAfterFirstUnlockThisDeviceOnly',
    },
    setGenericPassword: jest.fn(async (username: string, password: string, options?: any) => {
      const service = options?.service || 'default';
      keychainStore.set(service, { username, password });
      return { service, storage: 'KeystoreAESGCM' };
    }),
    getGenericPassword: jest.fn(async (options?: any) => {
      const service = options?.service || 'default';
      const entry = keychainStore.get(service);
      if (!entry) return false;
      return { ...entry, service, storage: 'KeystoreAESGCM' };
    }),
    resetGenericPassword: jest.fn(async (options?: any) => {
      const service = options?.service || 'default';
      keychainStore.delete(service);
      return true;
    }),
    _store: keychainStore,
  };
});

describe('H2: SecureSession Encrypted Storage & Migration', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    (AsyncStorage as any)._store.clear();
    (Keychain as any)._store.clear();
  });

  it('stores access and refresh tokens in Keychain and not in AsyncStorage', async () => {
    await SecureSession.setItem('necessity_access_token', 'jwt-access-123');
    await SecureSession.setItem('necessity_refresh_token', 'jwt-refresh-456');

    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      'necessity_access_token',
      'jwt-access-123',
      expect.objectContaining({
        service: 'com.necessity.b2b.necessity_access_token',
        accessible: 'AccessibleAfterFirstUnlockThisDeviceOnly',
      })
    );
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(await SecureSession.getItem('necessity_access_token')).toBe('jwt-access-123');
    expect(await SecureSession.getItem('necessity_refresh_token')).toBe('jwt-refresh-456');
  });

  it('stores non-sensitive preferences (e.g. remembered email) in AsyncStorage', async () => {
    await SecureSession.setItem('remembered_email', 'buyer@store.com');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('remembered_email', 'buyer@store.com');
    expect(Keychain.setGenericPassword).not.toHaveBeenCalled();
    expect(await SecureSession.getItem('remembered_email')).toBe('buyer@store.com');
  });

  it('safely migrates legacy AsyncStorage tokens into Keychain and deletes plaintext copy', async () => {
    (AsyncStorage as any)._store.set('necessity_access_token', 'legacy-jwt-token');

    const token = await SecureSession.getItem('necessity_access_token');
    expect(token).toBe('legacy-jwt-token');
    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      'necessity_access_token',
      'legacy-jwt-token',
      expect.objectContaining({ service: 'com.necessity.b2b.necessity_access_token' })
    );
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('necessity_access_token');
    expect((AsyncStorage as any)._store.has('necessity_access_token')).toBe(false);
  });

  it('handles corrupted Keychain entries gracefully by resetting and returning null', async () => {
    (Keychain.getGenericPassword as jest.Mock).mockRejectedValueOnce(new Error('Keystore invalidated'));

    const token = await SecureSession.getItem('necessity_access_token');
    expect(token).toBeNull();
    expect(Keychain.resetGenericPassword).toHaveBeenCalledWith({
      service: 'com.necessity.b2b.necessity_access_token',
    });
  });

  it('clears both Keychain and AsyncStorage on removeItem and clear', async () => {
    await SecureSession.setItem('necessity_access_token', 'token-1');
    await SecureSession.setItem('necessity_refresh_token', 'token-2');
    await SecureSession.removeItem('necessity_access_token');

    expect(await SecureSession.getItem('necessity_access_token')).toBeNull();
    expect(await SecureSession.getItem('necessity_refresh_token')).toBe('token-2');

    await SecureSession.clear();
    expect(await SecureSession.getItem('necessity_refresh_token')).toBeNull();
    expect(AsyncStorage.clear).toHaveBeenCalled();
  });
});
