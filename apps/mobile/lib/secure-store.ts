import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

const KEYCHAIN_SERVICE_PREFIX = 'com.necessity.b2b.';

const SENSITIVE_SESSION_KEYS = new Set([
  'necessity_access_token',
  'necessity_refresh_token',
  'necessity_user',
  'necessity_retailer',
]);

const getServiceName = (key: string): string => `${KEYCHAIN_SERVICE_PREFIX}${key}`;

const KEYCHAIN_SET_OPTIONS: Keychain.SetOptions = {
  accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export const SecureSession = {
  async setItem(key: string, value: any): Promise<void> {
    if (value === undefined || value === null) {
      await this.removeItem(key);
      return;
    }

    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

    if (SENSITIVE_SESSION_KEYS.has(key)) {
      await Keychain.setGenericPassword(key, stringValue, {
        ...KEYCHAIN_SET_OPTIONS,
        service: getServiceName(key),
      });
      // Ensure no legacy plaintext copy remains in AsyncStorage
      await AsyncStorage.removeItem(key).catch(() => {});
      return;
    }

    await AsyncStorage.setItem(key, stringValue);
  },

  async getItem(key: string): Promise<string | null> {
    if (SENSITIVE_SESSION_KEYS.has(key)) {
      const service = getServiceName(key);
      try {
        const credentials = await Keychain.getGenericPassword({ service });
        if (credentials && typeof credentials.password === 'string' && credentials.password.length > 0) {
          return credentials.password;
        }
      } catch {
        // Corrupted or invalidated keystore entry: reset safely and fall through
        await Keychain.resetGenericPassword({ service }).catch(() => {});
        return null;
      }

      // One-time safe migration from legacy AsyncStorage to encrypted Keychain
      try {
        const legacyValue = await AsyncStorage.getItem(key);
        if (legacyValue && legacyValue.length > 0) {
          await Keychain.setGenericPassword(key, legacyValue, {
            ...KEYCHAIN_SET_OPTIONS,
            service,
          });
          await AsyncStorage.removeItem(key);
          return legacyValue;
        }
      } catch {
        // Ignore migration errors and return null safely
      }

      return null;
    }

    return await AsyncStorage.getItem(key);
  },

  async removeItem(key: string): Promise<void> {
    if (SENSITIVE_SESSION_KEYS.has(key)) {
      await Keychain.resetGenericPassword({ service: getServiceName(key) }).catch(() => {});
    }
    await AsyncStorage.removeItem(key).catch(() => {});
  },

  async clear(): Promise<void> {
    await Promise.all([
      ...Array.from(SENSITIVE_SESSION_KEYS).map((key) =>
        Keychain.resetGenericPassword({ service: getServiceName(key) }).catch(() => {})
      ),
      AsyncStorage.clear(),
    ]);
  },
};
