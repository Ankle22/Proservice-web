import { useEffect, useState, useRef } from 'react';
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';

const TYPE_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

export function Toast({ toast }) {
  const { removeToast } = useToast();
  const [isExiting, setIsExiting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (toast.duration > 0) {
      timerRef.current = setTimeout(() => handleClose(), toast.duration);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [toast.duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => removeToast(toast.id), 300);
  };

  const Icon = TYPE_ICONS[toast.type] || Info;

  return (
    <div
      className={`toast toast--${toast.type}${isExiting ? ' toast--exiting' : ''}`}
      role="alert"
      aria-live="polite"
    >
      <div className="toast__icon" aria-hidden>
        <Icon size={20} />
      </div>
      <div className="toast__content">
        {toast.title && <strong className="toast__title">{toast.title}</strong>}
        <p className="toast__message">{toast.message}</p>
      </div>
      <button
        type="button"
        className="toast__close"
        onClick={handleClose}
        aria-label="Fermer la notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { toasts } = useToast();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="toast-container" aria-live="polite" aria-label="Notifications">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
