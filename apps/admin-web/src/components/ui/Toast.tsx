import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
  exiting?: boolean;
}

interface ToastContextValue {
  success: (message: string, duration?: number) => void;
  error: (message: string, duration?: number) => void;
  warning: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

// Global imperative bridge so toast.* works even outside hooks if needed
type AddToastFn = (type: ToastType, message: string, duration?: number) => void;
let globalAddToast: AddToastFn | null = null;

export const toast = {
  success: (message: string, duration = 3500) => globalAddToast?.('success', message, duration),
  error: (message: string, duration = 4000) => globalAddToast?.('error', message, duration),
  warning: (message: string, duration = 3800) => globalAddToast?.('warning', message, duration),
  info: (message: string, duration = 3500) => globalAddToast?.('info', message, duration),
};

const TYPE_STYLES: Record<
  ToastType,
  {
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
    iconBg: string;
    accentBar: string;
    borderColor: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
    iconBg: 'bg-emerald-50',
    accentBar: 'bg-emerald-500',
    borderColor: 'border-emerald-200',
  },
  error: {
    icon: XCircle,
    iconColor: 'text-rose-600',
    iconBg: 'bg-rose-50',
    accentBar: 'bg-rose-500',
    borderColor: 'border-rose-200',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-[#F47732]',
    iconBg: 'bg-[#FFF8F3]',
    accentBar: 'bg-[#F47732]',
    borderColor: 'border-[#F0E0D5]',
  },
  info: {
    icon: Info,
    iconColor: 'text-sky-600',
    iconBg: 'bg-sky-50',
    accentBar: 'bg-sky-500',
    borderColor: 'border-sky-200',
  },
};

const ToastCard: React.FC<{
  item: ToastItem;
  onDismiss: (id: string) => void;
}> = ({ item, onDismiss }) => {
  const [isHovered, setIsHovered] = useState(false);
  const remainingRef = useRef<number>(item.duration);
  const startTimeRef = useRef<number>(Date.now());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (item.exiting) return;
    if (isHovered) {
      if (timerRef.current) clearTimeout(timerRef.current);
      remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startTimeRef.current));
      return;
    }

    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      onDismiss(item.id);
    }, remainingRef.current);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isHovered, item.id, item.exiting, onDismiss]);

  const config = TYPE_STYLES[item.type];
  const IconComp = config.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`pointer-events-auto relative overflow-hidden flex items-start gap-2.5 w-full rounded-xl border ${config.borderColor} bg-white !bg-white px-3.5 py-3 shadow-lg shadow-black/10 transition-all duration-300 ${
        item.exiting ? 'toast-exit' : 'toast-enter'
      }`}
      style={{ backgroundColor: '#FFFFFF', opacity: item.exiting ? 0 : 1 }}
    >
      {/* Left accent stripe */}
      <span className={`absolute left-0 top-0 bottom-0 w-1 ${config.accentBar}`} />

      {/* Icon */}
      <span className={`mt-0.5 p-1 rounded-lg ${config.iconBg} ${config.iconColor} shrink-0`}>
        <IconComp className="h-4 w-4" />
      </span>

      {/* Message */}
      <p className="flex-1 text-xs sm:text-[13px] font-medium text-[#292929] leading-snug break-words pr-1">
        {item.message}
      </p>

      {/* Close button */}
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        className="p-1 rounded-lg text-[#737373] hover:text-[#292929] hover:bg-slate-100 transition-colors shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 280);
  }, []);

  const addToast = useCallback((type: ToastType, message: string, duration = 3500) => {
    const cleanMsg = (message || '').trim();
    if (!cleanMsg) return;

    setToasts((prev) => {
      // Prevent duplicate visible toast with the same type and message
      if (prev.some((t) => !t.exiting && t.type === type && t.message === cleanMsg)) {
        return prev;
      }
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const next = [...prev, { id, type, message: cleanMsg, duration }];
      // Keep at most 5 stacked toasts
      return next.length > 5 ? next.slice(next.length - 5) : next;
    });
  }, []);

  useEffect(() => {
    globalAddToast = addToast;
    return () => {
      if (globalAddToast === addToast) {
        globalAddToast = null;
      }
    };
  }, [addToast]);

  const value: ToastContextValue = {
    success: useCallback((msg, dur) => addToast('success', msg, dur ?? 3500), [addToast]),
    error: useCallback((msg, dur) => addToast('error', msg, dur ?? 4000), [addToast]),
    warning: useCallback((msg, dur) => addToast('warning', msg, dur ?? 3800), [addToast]),
    info: useCallback((msg, dur) => addToast('info', msg, dur ?? 3500), [addToast]),
    dismiss,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            aria-label="Notifications"
            className="pointer-events-none fixed top-4 left-4 right-4 sm:left-auto sm:right-5 sm:w-[350px] z-[10000] flex flex-col gap-2.5"
          >
            {toasts.map((item) => (
              <ToastCard key={item.id} item={item} onDismiss={dismiss} />
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      success: (msg, dur) => toast.success(msg, dur),
      error: (msg, dur) => toast.error(msg, dur),
      warning: (msg, dur) => toast.warning(msg, dur),
      info: (msg, dur) => toast.info(msg, dur),
      dismiss: () => {},
    };
  }
  return ctx;
};
