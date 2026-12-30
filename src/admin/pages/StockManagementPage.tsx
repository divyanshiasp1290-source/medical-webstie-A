import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, History, Search, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAdminStore } from '../../context/AdminStoreContext';
import { formatShortDate } from '../../utils/format';
import { AdminDrawer } from '../components/AdminDrawer';
import { StockStatusBadge } from '../components/StatusBadge';
import { deriveStockStatuses, type AdminMedicine, type StockUpdateType } from '../types';
import { daysSinceIso, getTodayIso } from '../utils';

type StockFilter = 'all' | 'low' | 'out' | 'attention';

export function StockManagementPage() {
  const {
    medicines,
    metrics,
    recordStockUpdate,
    getHistoryForMedicine,
    pushToast,
  } = useAdminStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState<StockFilter>(() => {
    const f = searchParams.get('filter');
    if (f === 'low' || f === 'out' || f === 'attention') return f;
    return 'all';
  });
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') ?? '');

  const [selectedMedId, setSelectedMedId] = useState<string>('');
  const [showUpdateDrawer, setShowUpdateDrawer] = useState(false);
  const [detailMed, setDetailMed] = useState<AdminMedicine | null>(null);

  const [updateType, setUpdateType] = useState<StockUpdateType>('stock_added');
  const [quantityInput, setQuantityInput] = useState<string>('10');
  const [updateDate, setUpdateDate] = useState<string>(getTodayIso);
  const [remarks, setRemarks] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const medParam = searchParams.get('medicine');
    if (medParam && medicines.some((m) => m.id === medParam)) {
      setSelectedMedId(medParam);
      setUpdateType('stock_added');
      setQuantityInput('10');
      setUpdateDate(getTodayIso());
      setRemarks('');
      setFormError(null);
      setShowUpdateDrawer(true);
      const next = new URLSearchParams(searchParams);
      next.delete('medicine');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, medicines, setSearchParams]);

  const todayIso = getTodayIso();

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return medicines
      .filter((med) => {
        if (filter === 'low' && med.adminStockStatus !== 'low_stock') return false;
        if (filter === 'out' && med.adminStockStatus !== 'out_of_stock') return false;
        if (
          filter === 'attention' &&
          med.adminStockStatus === 'in_stock' &&
          daysSinceIso(med.lastUpdated, todayIso) <= 7
        ) {
          return false;
        }
        if (!q) return true;
        return (
          med.name.toLowerCase().includes(q) ||
          med.category.toLowerCase().includes(q) ||
          med.manufacturer.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const order = (s: AdminMedicine['adminStockStatus']) =>
          s === 'out_of_stock' ? 0 : s === 'low_stock' ? 1 : 2;
        const diff = order(a.adminStockStatus) - order(b.adminStockStatus);
        if (diff !== 0) return diff;
        return a.name.localeCompare(b.name);
      });
  }, [medicines, filter, searchQuery, todayIso]);

  const activeMedicine =
    medicines.find((m) => m.id === selectedMedId) ?? medicines[0] ?? null;

  const openUpdateFor = (med?: AdminMedicine) => {
    const target = med ?? activeMedicine;
    if (!target) return;
    setSelectedMedId(target.id);
    setUpdateType(target.adminStockStatus === 'out_of_stock' ? 'stock_added' : 'stock_added');
    setQuantityInput(target.adminStockStatus === 'out_of_stock' ? '15' : '10');
    setUpdateDate(getTodayIso());
    setRemarks('');
    setFormError(null);
    setShowUpdateDrawer(true);
  };

  const parsedQty = Number(quantityInput);
  const previewResult = useMemo(() => {
    if (!activeMedicine || quantityInput === '' || !Number.isFinite(parsedQty)) {
      return { valid: false, nextQty: 0, delta: 0, status: null as ReturnType<typeof deriveStockStatuses> | null };
    }
    const whole = Math.floor(parsedQty);
    if (whole < 0) return { valid: false, nextQty: 0, delta: 0, status: null };

    if (updateType === 'stock_added') {
      const nextQty = activeMedicine.availableQuantity + whole;
      return {
        valid: whole > 0,
        nextQty,
        delta: whole,
        status: deriveStockStatuses(nextQty, activeMedicine.minStockLevel),
      };
    }
    if (updateType === 'stock_reduced') {
      const nextQty = activeMedicine.availableQuantity - whole;
      return {
        valid: whole > 0 && nextQty >= 0,
        nextQty,
        delta: -whole,
        status: nextQty >= 0 ? deriveStockStatuses(nextQty, activeMedicine.minStockLevel) : null,
      };
    }
    const nextQty = whole;
    return {
      valid: true,
      nextQty,
      delta: nextQty - activeMedicine.availableQuantity,
      status: deriveStockStatuses(nextQty, activeMedicine.minStockLevel),
    };
  }, [activeMedicine, quantityInput, parsedQty, updateType]);

  const handleSubmitUpdate = (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeMedicine) return;
    setFormError(null);

    if (quantityInput.trim() === '' || !Number.isFinite(parsedQty)) {
      setFormError('Please enter a valid quantity.');
      return;
    }

    const result = recordStockUpdate({
      medicineId: activeMedicine.id,
      updateType,
      quantityInput: Math.floor(parsedQty),
      updateDate,
      remarks,
    });

    if (!result.ok) {
      setFormError(result.error ?? 'Could not record stock update.');
      return;
    }

    pushToast(
      `Stock updated for ${activeMedicine.name} (${result.entry?.previousQuantity} → ${result.entry?.newQuantity}). History record created.`
    );
    setShowUpdateDrawer(false);
  };

  return (
    <div>
      <div className="va-page-intro">
        <div>
          <span className="va-eyebrow">Availability Control</span>
          <p className="va-intro-desc">
            Every stock update automatically recalculates availability status, updates
            dashboard statistics, and creates an immutable entry in Stock History.
          </p>
        </div>
        <div className="va-intro-actions">
          <Link to="/admin/stock-history" className="va-btn va-btn-secondary">
            <History size={15} />
            View Stock History
          </Link>
          <button
            type="button"
            className="va-btn va-btn-primary"
            onClick={() => openUpdateFor()}
          >
            <ArrowLeftRight size={15} />
            Update Stock
          </button>
        </div>
      </div>

      {/* Current Stock Overview Strip */}
      <section className="va-ledger-strip" aria-label="Current stock overview">
        <div className="va-ledger-row">
          <div className="va-ledger-cell">
            <span className="va-ledger-label">Total Tracked</span>
            <strong className="va-ledger-value">{metrics.totalMedicines}</strong>
            <span className="va-ledger-foot">
              {metrics.availableMedicines} comfortably stocked
            </span>
          </div>
          <div className="va-ledger-cell">
            <span className="va-ledger-label">Low Stock Medicines</span>
            <strong className="va-ledger-value is-earth">
              {metrics.lowStockMedicines}
            </strong>
            <span className="va-ledger-foot">At or below minimum level</span>
          </div>
          <div className="va-ledger-cell">
            <span className="va-ledger-label">Out of Stock Medicines</span>
            <strong className="va-ledger-value is-danger">
              {metrics.outOfStockMedicines}
            </strong>
            <span className="va-ledger-foot">Hidden as Out of Stock publicly</span>
          </div>
          <div className="va-ledger-cell">
            <span className="va-ledger-label">Requiring Updates</span>
            <strong className="va-ledger-value">{metrics.requiringUpdates.length}</strong>
            <span className="va-ledger-foot">Low, out, or &gt; 7 days stale</span>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <div className="va-toolbar">
        <div className="va-filter-tabs" role="tablist" aria-label="Filter stock records">
          {(
            [
              { id: 'all', label: `All (${medicines.length})` },
              { id: 'attention', label: `Requiring Updates (${metrics.requiringUpdates.length})` },
              { id: 'low', label: `Low Stock (${metrics.lowStockMedicines})` },
              { id: 'out', label: `Out of Stock (${metrics.outOfStockMedicines})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              className={`va-filter-tab${filter === tab.id ? ' is-active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="va-search-field">
          <Search size={14} aria-hidden="true" />
          <label htmlFor="stock-search" className="sr-only">
            Search stock list
          </label>
          <input
            id="stock-search"
            type="search"
            className="va-input"
            placeholder="Filter by medicine name…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="va-header-search-clear"
              aria-label="Clear stock search"
              onClick={() => setSearchQuery('')}
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Stock Listing Table */}
      <div className="va-panel">
        {filteredMedicines.length > 0 ? (
          <div className="va-table-scroll">
            <table className="va-table">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Current Qty</th>
                  <th>Min Level</th>
                  <th>Stock Status</th>
                  <th>Updated</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map((med) => {
                  const isStale = daysSinceIso(med.lastUpdated, todayIso) > 7;
                  return (
                    <tr key={med.id}>
                      <td>
                        <span className="va-med-name">{med.name}</span>
                        <span className="va-med-sub">
                          {med.category} · {med.strength}
                        </span>
                      </td>
                      <td className="va-tabular" style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                        {med.availableQuantity}
                      </td>
                      <td className="va-tabular" style={{ color: 'var(--va-muted)' }}>
                        {med.minStockLevel}
                      </td>
                      <td>
                        <div className="va-flex-row" style={{ gap: '0.4rem', flexWrap: 'wrap' }}>
                          <StockStatusBadge status={med.adminStockStatus} />
                          {isStale && <span className="va-tag is-stale">Review due</span>}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--va-muted)' }}>
                        {formatShortDate(med.lastUpdated)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="va-cell-actions">
                          <button
                            type="button"
                            className="va-btn va-btn-primary va-btn-sm"
                            onClick={() => openUpdateFor(med)}
                          >
                            Update
                          </button>
                          <button
                            type="button"
                            className="va-btn va-btn-secondary va-btn-sm"
                            onClick={() => setDetailMed(med)}
                          >
                            Details
                          </button>
                          <Link
                            to={`/admin/stock-history?medicine=${encodeURIComponent(med.id)}`}
                            className="va-btn va-btn-ghost va-btn-sm"
                          >
                            History
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="va-empty">
            <h3>No stock entries found</h3>
            <p>Try switching filter tabs or clearing your search query.</p>
            <button
              type="button"
              className="va-btn va-btn-secondary va-btn-sm"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
            >
              Show All Medicines
            </button>
          </div>
        )}
      </div>

      {/* Stock Update Drawer */}
      <AdminDrawer
        open={showUpdateDrawer}
        title="Update Medicine Stock"
        subtitle="Automatically logs a corresponding entry in Stock History."
        onClose={() => setShowUpdateDrawer(false)}
        footer={
          <>
            <button
              type="button"
              className="va-btn va-btn-secondary"
              onClick={() => setShowUpdateDrawer(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="stock-update-form"
              className="va-btn va-btn-primary"
              disabled={!activeMedicine}
            >
              Apply Stock Update
            </button>
          </>
        }
      >
        {activeMedicine && (
          <form id="stock-update-form" className="va-stack" style={{ gap: '1.1rem' }} onSubmit={handleSubmitUpdate} noValidate>
            <div className="va-field">
              <label htmlFor="stock-med-select" className="va-label">
                Select Medicine
              </label>
              <select
                id="stock-med-select"
                className="va-select"
                value={activeMedicine.id}
                onChange={(e) => {
                  setSelectedMedId(e.target.value);
                  setFormError(null);
                }}
              >
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.strength}) — Qty: {m.availableQuantity}
                  </option>
                ))}
              </select>
            </div>

            <div className="va-field">
              <span className="va-label">Update Type</span>
              <div className="va-radio-group" role="radiogroup" aria-label="Update type">
                {(
                  [
                    { id: 'stock_added', label: 'Stock Added' },
                    { id: 'stock_reduced', label: 'Stock Reduced' },
                    { id: 'correction', label: 'Correction' },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={updateType === option.id}
                    className={`va-radio-option${
                      updateType === option.id ? ' is-active' : ''
                    }`}
                    onClick={() => {
                      setUpdateType(option.id);
                      setFormError(null);
                      if (option.id === 'correction') {
                        setQuantityInput(String(activeMedicine.availableQuantity));
                      }
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="va-form-grid">
              <div className="va-field">
                <label htmlFor="stock-qty-input" className="va-label">
                  {updateType === 'stock_added'
                    ? 'Quantity to Add'
                    : updateType === 'stock_reduced'
                    ? 'Quantity to Reduce'
                    : 'Corrected Total Quantity'}
                </label>
                <input
                  id="stock-qty-input"
                  type="number"
                  min="0"
                  step="1"
                  className={`va-input va-tabular${formError ? ' is-invalid' : ''}`}
                  value={quantityInput}
                  onChange={(e) => {
                    setQuantityInput(e.target.value);
                    setFormError(null);
                  }}
                />
              </div>

              <div className="va-field">
                <label htmlFor="stock-date-input" className="va-label">
                  Update Date
                </label>
                <input
                  id="stock-date-input"
                  type="date"
                  className="va-input"
                  value={updateDate}
                  onChange={(e) => setUpdateDate(e.target.value)}
                />
              </div>
            </div>

            {/* Live Calculation Preview */}
            <div className="va-stock-calc-box" aria-live="polite">
              <div className="va-stock-calc-cell">
                <span>Current Qty</span>
                <strong>{activeMedicine.availableQuantity}</strong>
              </div>
              <div className="va-stock-calc-cell">
                <span>Net Change</span>
                <strong className={previewResult.nextQty < 0 ? 'is-err' : undefined}>
                  {previewResult.delta > 0
                    ? `+${previewResult.delta}`
                    : previewResult.delta}
                </strong>
              </div>
              <div className="va-stock-calc-cell">
                <span>Updated Qty</span>
                <strong className={previewResult.nextQty < 0 ? 'is-err' : undefined}>
                  {previewResult.nextQty}
                </strong>
              </div>
            </div>

            <div
              className="va-flex-between"
              style={{
                padding: '0.6rem 0.85rem',
                border: '1px solid var(--va-border)',
                background: 'var(--va-ivory)',
              }}
            >
              <span style={{ fontSize: '0.78rem', color: 'var(--va-muted)' }}>
                Resulting status (min {activeMedicine.minStockLevel})
              </span>
              {previewResult.status ? (
                <StockStatusBadge status={previewResult.status.adminStockStatus} />
              ) : (
                <span style={{ fontSize: '0.78rem', color: 'var(--va-danger)' }}>
                  Invalid quantity
                </span>
              )}
            </div>

            <div className="va-field">
              <label htmlFor="stock-remarks" className="va-label">
                Remarks
              </label>
              <textarea
                id="stock-remarks"
                className="va-textarea"
                placeholder="Batch note, distributor invoice, or physical count reason…"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>

            {formError && (
              <div
                role="alert"
                style={{
                  padding: '0.65rem 0.85rem',
                  background: 'var(--va-danger-soft)',
                  border: '1px solid var(--va-danger-border)',
                  color: 'var(--va-danger)',
                  fontSize: '0.82rem',
                }}
              >
                {formError}
              </div>
            )}
          </form>
        )}
      </AdminDrawer>

      {/* Stock Details Drawer */}
      <AdminDrawer
        open={detailMed !== null}
        title={detailMed?.name ?? 'Stock Details'}
        subtitle={detailMed ? `${detailMed.strength} · ${detailMed.packSize}` : ''}
        onClose={() => setDetailMed(null)}
        footer={
          detailMed && (
            <>
              <Link
                to={`/admin/stock-history?medicine=${encodeURIComponent(detailMed.id)}`}
                className="va-btn va-btn-secondary"
              >
                View Full History
              </Link>
              <button
                type="button"
                className="va-btn va-btn-primary"
                onClick={() => {
                  const target = detailMed;
                  setDetailMed(null);
                  openUpdateFor(target);
                }}
              >
                Update Stock
              </button>
            </>
          )
        }
      >
        {detailMed && (
          <div className="va-stack" style={{ gap: '1.25rem' }}>
            <dl className="va-kv-grid">
              <div className="va-kv-item">
                <dt>Current Quantity</dt>
                <dd className="va-tabular" style={{ fontSize: '1.2rem' }}>
                  {detailMed.availableQuantity}
                </dd>
              </div>
              <div className="va-kv-item">
                <dt>Minimum Stock Level</dt>
                <dd className="va-tabular">{detailMed.minStockLevel}</dd>
              </div>
              <div className="va-kv-item">
                <dt>Current Status</dt>
                <dd>
                  <StockStatusBadge status={detailMed.adminStockStatus} />
                </dd>
              </div>
              <div className="va-kv-item">
                <dt>Last Updated</dt>
                <dd>{formatShortDate(detailMed.lastUpdated)}</dd>
              </div>
            </dl>

            <div style={{ borderTop: '1px solid var(--va-border)', paddingTop: '1rem' }}>
              <h4 style={{ fontSize: '0.82rem', marginBottom: '0.6rem', color: 'var(--va-forest-deep)' }}>
                Recent Updates
              </h4>
              {getHistoryForMedicine(detailMed.id).slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    paddingBlock: '0.6rem',
                    borderBottom: '1px solid var(--va-border)',
                    fontSize: '0.81rem',
                  }}
                >
                  <div className="va-flex-between">
                    <strong>{formatShortDate(entry.timestamp.slice(0, 10))}</strong>
                    <span
                      className={`va-delta ${
                        entry.quantityChanged > 0
                          ? 'is-pos'
                          : entry.quantityChanged < 0
                          ? 'is-neg'
                          : 'is-zero'
                      }`}
                    >
                      {entry.previousQuantity} → {entry.newQuantity} (
                      {entry.quantityChanged > 0
                        ? `+${entry.quantityChanged}`
                        : entry.quantityChanged}
                      )
                    </span>
                  </div>
                  <p style={{ color: 'var(--va-muted)', marginTop: 2 }}>{entry.remarks}</p>
                </div>
              ))}
              {getHistoryForMedicine(detailMed.id).length === 0 && (
                <p style={{ fontSize: '0.82rem', color: 'var(--va-muted)' }}>
                  No history entries recorded yet for this medicine.
                </p>
              )}
            </div>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
