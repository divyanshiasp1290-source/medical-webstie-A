import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useAdminStore } from '../../context/AdminStoreContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useAdminStore();
  if (toasts.length === 0) return null;

  return (
    <div className="va-toasts" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`va-toast${
            toast.tone === 'error'
              ? ' is-error'
              : toast.tone === 'info'
              ? ' is-info'
              : ''
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle size={16} color="var(--va-danger)" style={{ flexShrink: 0, marginTop: 2 }} />
          ) : toast.tone === 'info' ? (
            <Info size={16} color="var(--va-olive)" style={{ flexShrink: 0, marginTop: 2 }} />
          ) : (
            <CheckCircle2 size={16} color="var(--va-forest)" style={{ flexShrink: 0, marginTop: 2 }} />
          )}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => dismissToast(toast.id)}
            style={{ color: 'var(--va-subtle)', padding: 2, cursor: 'pointer' }}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
