import { ADMIN_STOCK_STATUS_META, STOCK_UPDATE_TYPE_META } from '../utils';
import type { AdminStockStatus, StockUpdateType } from '../types';

export function StockStatusBadge({ status }: { status: AdminStockStatus }) {
  const meta = ADMIN_STOCK_STATUS_META[status];
  return (
    <span className={`va-status ${meta.className}`}>
      <span className="va-status-dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function UpdateTypeBadge({ type }: { type: StockUpdateType }) {
  const meta = STOCK_UPDATE_TYPE_META[type];
  return <span className={`va-status ${meta.className}`}>{meta.label}</span>;
}
