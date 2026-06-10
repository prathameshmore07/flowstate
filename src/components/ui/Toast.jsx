import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle, Info, AlertTriangle, XCircle, X } from 'lucide-react';

// ── Global event bus ──────────────────────────────────────────────────────────
let _listeners = [];

export function showToast(message, variant = 'info') {
  const toast = { id: `toast_${Date.now()}`, message, variant };
  _listeners.forEach((fn) => fn(toast));
}

// ── Container component ───────────────────────────────────────────────────────

const ICONS = {
  success: CheckCircle,
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
};

const STYLES = {
  success: 'border-fs-success bg-fs-success/10 text-fs-success',
  info: 'border-fs-iris-400 bg-fs-iris-400/10 text-fs-iris-400',
  warning: 'border-fs-warning bg-fs-warning/10 text-fs-warning',
  error: 'border-fs-danger bg-fs-danger/10 text-fs-danger',
};

const AUTO_DISMISS_MS = 3500;

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const addToast = useCallback(
    (toast) => {
      setToasts((prev) => [...prev.slice(-4), toast]); // max 5
      const timer = setTimeout(() => dismiss(toast.id), AUTO_DISMISS_MS);
      timers.current.set(toast.id, timer);
    },
    [dismiss],
  );

  useEffect(() => {
    _listeners.push(addToast);
    return () => {
      _listeners = _listeners.filter((fn) => fn !== addToast);
    };
  }, [addToast]);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 left-1/2 z-[200] flex -translate-x-1/2 flex-col gap-2"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.variant];
        return (
          <div
            key={toast.id}
            className={`flex min-w-[260px] max-w-sm items-center gap-3 rounded-panel border px-4 py-3 shadow-overlay ${STYLES[toast.variant]}`}
            role="status"
          >
            <Icon size={16} aria-hidden="true" className="shrink-0" />
            <p className="flex-1 text-body">{toast.message}</p>
            <button
              type="button"
              className="shrink-0 opacity-60 hover:opacity-100"
              aria-label="Dismiss notification"
              onClick={() => dismiss(toast.id)}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
