import { useMemo, useState } from 'react';
import { History, Search, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAdminStore } from '../../context/AdminStoreContext';
import { AdminDrawer } from '../components/AdminDrawer';
import { UpdateTypeBadge } from '../components/StatusBadge';
import type { StockHistoryEntry, StockUpdateType } from '../types';
import { daysSinceIso, formatDateTime, getTodayIso } from '../utils';

type DatePreset = 'all' | '7d' | '30d' | 'custom';

export function StockHistoryPage() {
  const { stockHistory, getMedicineById } = useAdminStore();
  const [searchParams] = useSearchParams();

  const initialMedicineName = (() => {
    const medId = searchParams.get('medicine');
    if (medId) {
      const med = getMedicineById(medId);
      if (med) return med.name;
    }
    return searchParams.get('q') ?? '';
  })();

  const [searchQuery, setSearchQuery] = useState(initialMedicineName);
  const [typeFilter, setTypeFilter] = useState<StockUpdateType | 'All'>('All');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<StockHistoryEntry | null>(null);

  const todayIso = getTodayIso();

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...stockHistory]
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .filter((entry) => {
        if (typeFilter !== 'All' && entry.updateType !== typeFilter) return false;
        const entryDate = entry.timestamp.slice(0, 10);

        if (datePreset === '7d' && daysSinceIso(entryDate, todayIso) > 7) return false;
        if (datePreset === '30d' && daysSinceIso(entryDate, todayIso) > 30) return false;
        if (datePreset === 'custom') {
          if (fromDate && entryDate < fromDate) return false;
          if (toDate && entryDate > toDate) return false;
        }

        if (!q) return true;
        return (
          entry.medicineName.toLowerCase().includes(q) ||
          entry.remarks.toLowerCase().includes(q)
        );
      });
  }, [stockHistory, searchQuery, typeFilter, datePreset, fromDate, toDate, todayIso]);

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setDatePreset('all');
    setFromDate('');
    setToDate('');
  };

  return (
    <div>
      <div className="va-page-intro">
        <div>
          <span className="va-eyebrow">Immutable Audit Log</span>
          <p className="va-intro-desc">
            Read-only record of every stock addition, reduction, and reconciliation. To
            adjust quantities, use Stock Management.
          </p>
        </div>
        <div className="va-intro-actions">
          <Link to="/admin/stock" className="va-btn va-btn-primary">
            Go to Stock Management
          </Link>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="va-toolbar">
        <div className="va-toolbar-group" style={{ flex: '1 1 280px' }}>
          <div className="va-search-field">
            <Search size={14} aria-hidden="true" />
            <label htmlFor="history-search" className="sr-only">
              Search history by medicine
            </label>
            <input
              id="history-search"
              type="search"
              className="va-input"
              placeholder="Search by medicine or remark…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="va-header-search-clear"
                aria-label="Clear history search"
                onClick={() => setSearchQuery('')}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by update type"
            className="va-select va-select-inline"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as StockUpdateType | 'All')}
          >
            <option value="All">All Update Types</option>
            <option value="stock_added">Stock Added</option>
            <option value="stock_reduced">Stock Reduced</option>
            <option value="correction">Correction</option>
          </select>

          <select
            aria-label="Filter by date range"
            className="va-select va-select-inline"
            value={datePreset}
            onChange={(e) => setDatePreset(e.target.value as DatePreset)}
          >
            <option value="all">All Dates</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="custom">Custom Range</option>
          </select>

          {datePreset === 'custom' && (
            <div className="va-flex-row" style={{ gap: '0.4rem' }}>
              <input
                type="date"
                aria-label="From date"
                className="va-input"
                style={{ width: 142, minHeight: 36, fontSize: '0.8rem' }}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
              <span style={{ fontSize: '0.78rem', color: 'var(--va-muted)' }}>to</span>
              <input
                type="date"
                aria-label="To date"
                className="va-input"
                style={{ width: 142, minHeight: 36, fontSize: '0.8rem' }}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          )}
        </div>

        <span style={{ fontSize: '0.78rem', color: 'var(--va-muted)', whiteSpace: 'nowrap' }}>
          {filteredHistory.length} of {stockHistory.length} entries
        </span>
      </div>

      {/* History Ledger Table */}
      <div className="va-panel">
        {filteredHistory.length > 0 ? (
          <div className="va-table-scroll">
            <table className="va-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Medicine Name</th>
                  <th>Previous</th>
                  <th>Changed</th>
                  <th>New Qty</th>
                  <th>Update Type</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((entry) => (
                  <tr
                    key={entry.id}
                    className="is-clickable"
                    onClick={() => setSelectedEntry(entry)}
                  >
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--va-muted)' }}>
                      {formatDateTime(entry.timestamp)}
                    </td>
                    <td>
                      <span className="va-med-name">{entry.medicineName}</span>
                    </td>
                    <td className="va-tabular">{entry.previousQuantity}</td>
                    <td>
                      <span
                        className={`va-delta ${
                          entry.quantityChanged > 0
                            ? 'is-pos'
                            : entry.quantityChanged < 0
                            ? 'is-neg'
                            : 'is-zero'
                        }`}
                      >
                        {entry.quantityChanged > 0
                          ? `+${entry.quantityChanged}`
                          : entry.quantityChanged}
                      </span>
                    </td>
                    <td className="va-tabular" style={{ fontWeight: 700 }}>
                      {entry.newQuantity}
                    </td>
                    <td>
                      <UpdateTypeBadge type={entry.updateType} />
                    </td>
                    <td
                      style={{
                        maxWidth: 280,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: 'var(--va-muted)',
                      }}
                    >
                      {entry.remarks}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="va-empty">
            <div className="va-empty-icon">
              <History size={20} />
            </div>
            <h3>No history records match your filters</h3>
            <p>Broaden your date window or clear the search filter to view past stock changes.</p>
            <button
              type="button"
              className="va-btn va-btn-secondary va-btn-sm"
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Individual Record Details Drawer */}
      <AdminDrawer
        open={selectedEntry !== null}
        title="Stock Record Details"
        subtitle={selectedEntry ? `Entry ID: ${selectedEntry.id}` : ''}
        onClose={() => setSelectedEntry(null)}
        footer={
          selectedEntry && (
            <>
              <button
                type="button"
                className="va-btn va-btn-secondary"
                onClick={() => setSelectedEntry(null)}
              >
                Close
              </button>
              {getMedicineById(selectedEntry.medicineId) && (
                <Link
                  to={`/admin/stock?medicine=${encodeURIComponent(selectedEntry.medicineId)}`}
                  className="va-btn va-btn-primary"
                >
                  Open in Stock Management
                </Link>
              )}
            </>
          )
        }
      >
        {selectedEntry && (
          <div className="va-stack" style={{ gap: '1.25rem' }}>
            <div className="va-stock-calc-box">
              <div className="va-stock-calc-cell">
                <span>Previous Qty</span>
                <strong>{selectedEntry.previousQuantity}</strong>
              </div>
              <div className="va-stock-calc-cell">
                <span>Quantity Changed</span>
                <strong
                  style={{
                    color:
                      selectedEntry.quantityChanged > 0
                        ? 'var(--va-forest)'
                        : selectedEntry.quantityChanged < 0
                        ? 'var(--va-earth)'
                        : 'var(--va-muted)',
                  }}
                >
                  {selectedEntry.quantityChanged > 0
                    ? `+${selectedEntry.quantityChanged}`
                    : selectedEntry.quantityChanged}
                </strong>
              </div>
              <div className="va-stock-calc-cell">
                <span>New Qty</span>
                <strong>{selectedEntry.newQuantity}</strong>
              </div>
            </div>

            <dl className="va-kv-grid">
              <div className="va-kv-item is-span-2">
                <dt>Medicine Name</dt>
                <dd>{selectedEntry.medicineName}</dd>
              </div>
              <div className="va-kv-item">
                <dt>Update Type</dt>
                <dd>
                  <UpdateTypeBadge type={selectedEntry.updateType} />
                </dd>
              </div>
              <div className="va-kv-item">
                <dt>Recorded By</dt>
                <dd>{selectedEntry.updatedBy}</dd>
              </div>
              <div className="va-kv-item is-span-2">
                <dt>Date &amp; Time</dt>
                <dd>{formatDateTime(selectedEntry.timestamp)}</dd>
              </div>
              <div className="va-kv-item is-span-2">
                <dt>Remarks</dt>
                <dd style={{ fontWeight: 400, color: 'var(--va-ink)' }}>
                  {selectedEntry.remarks}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
