import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface AdminModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  size?: 'default' | 'sm';
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

export function AdminModal({
  open,
  title,
  subtitle,
  size = 'default',
  onClose,
  footer,
  children,
}: AdminModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="va-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="va-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`va-modal${size === 'sm' ? ' is-sm' : ''}`}>
        <div className="va-dialog-head">
          <div>
            <h2 id="va-modal-title">{title}</h2>
            {subtitle && (
              <p style={{ fontSize: '0.82rem', color: 'var(--va-muted)', marginTop: 3 }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            className="va-icon-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>
        <div className="va-dialog-body">{children}</div>
        {footer && <div className="va-dialog-foot">{footer}</div>}
      </div>
    </div>
  );
}
