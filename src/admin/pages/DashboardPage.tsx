import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdminStore } from '../../context/AdminStoreContext';
import { formatINR, formatShortDate } from '../../utils/format';
import { StockStatusBadge } from '../components/StatusBadge';
import { daysSinceIso, getTodayIso } from '../utils';

interface WeeklyBucket {
  isoDate: string;
  label: string;
  added: number;
  reduced: number;
  correction: number;
  total: number;
}

export function DashboardPage() {
  const {
    pharmacy,
    primaryPharmacist,
    medicines,
    stockHistory,
    metrics,
    profileCompletion,
  } = useAdminStore();

  const [activityTab, setActivityTab] = useState<'updated' | 'added'>('updated');

  const todayIso = getTodayIso();

  const weeklyBuckets = useMemo<WeeklyBucket[]>(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    const buckets: WeeklyBucket[] = [];

    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(base);
      d.setDate(base.getDate() - offset);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(d.getDate()).padStart(2, '0')}`;
      const label = new Intl.DateTimeFormat('en-IN', {
        weekday: 'short',
        day: 'numeric',
      }).format(d);

      const entries = stockHistory.filter((item) => item.timestamp.slice(0, 10) === iso);
      const added = entries.filter((e) => e.updateType === 'stock_added').length;
      const reduced = entries.filter((e) => e.updateType === 'stock_reduced').length;
      const correction = entries.filter((e) => e.updateType === 'correction').length;

      buckets.push({
        isoDate: iso,
        label,
        added,
        reduced,
        correction,
        total: added + reduced + correction,
      });
    }
    return buckets;
  }, [stockHistory]);

  const maxBucket = Math.max(2, ...weeklyBuckets.map((b) => b.total));
  const totalForPct = Math.max(1, metrics.totalMedicines);
  const availPct = (metrics.availableMedicines / totalForPct) * 100;
  const lowPct = (metrics.lowStockMedicines / totalForPct) * 100;
  const outPct = (metrics.outOfStockMedicines / totalForPct) * 100;

  const weeklyAddedUnits = useMemo(
    () =>
      stockHistory
        .filter(
          (entry) =>
            daysSinceIso(entry.timestamp, todayIso) <= 6 && entry.quantityChanged > 0
        )
        .reduce((sum, entry) => sum + entry.quantityChanged, 0),
    [stockHistory, todayIso]
  );

  const weeklyReducedUnits = useMemo(
    () =>
      stockHistory
        .filter(
          (entry) =>
            daysSinceIso(entry.timestamp, todayIso) <= 6 && entry.quantityChanged < 0
        )
        .reduce((sum, entry) => sum + Math.abs(entry.quantityChanged), 0),
    [stockHistory, todayIso]
  );

  const tabItems =
    activityTab === 'updated' ? metrics.recentlyUpdated : metrics.recentlyAdded;

  return (
    <div>
      {/* Editorial Intro */}
      <div className="va-page-intro">
        <div>
          <span className="va-eyebrow">Daily Dispensary Snapshot</span>
          <p className="va-intro-desc">
            Live overview of <strong>{pharmacy.name}</strong> — calculated directly from
            shared catalogue, stock ledger, and compliance records.
          </p>
        </div>
        <div className="va-intro-actions">
          <Link to="/admin/stock" className="va-btn va-btn-secondary">
            Update Stock
          </Link>
          <Link to="/admin/medicines?action=add" className="va-btn va-btn-primary">
            Add Medicine
          </Link>
        </div>
      </div>

      {/* Inventory Overview — Single Editorial Ledger Strip */}
      <section className="va-ledger-strip" aria-label="Inventory overview">
        <div className="va-ledger-row">
          <div className="va-ledger-cell">
            <span className="va-ledger-label">Total Medicines</span>
            <strong className="va-ledger-value">{metrics.totalMedicines}</strong>
            <span className="va-ledger-foot">
              Across {new Set(medicines.map((m) => m.category)).size} categories
            </span>
          </div>

          <div className="va-ledger-cell">
            <span className="va-ledger-label">
              <span
                className="va-ledger-swatch"
                style={{ background: 'var(--va-forest)' }}
              />
              Available Medicines
            </span>
            <strong className="va-ledger-value">{metrics.availableMedicines}</strong>
            <span className="va-ledger-foot">Above minimum threshold</span>
          </div>

          <div className="va-ledger-cell">
            <span className="va-ledger-label">
              <span
                className="va-ledger-swatch"
                style={{ background: 'var(--va-earth)' }}
              />
              Low Stock
            </span>
            <strong className="va-ledger-value is-earth">
              {metrics.lowStockMedicines}
            </strong>
            <span className="va-ledger-foot">At or below reorder level</span>
          </div>

          <div className="va-ledger-cell">
            <span className="va-ledger-label">
              <span
                className="va-ledger-swatch"
                style={{ background: 'var(--va-danger)' }}
              />
              Out of Stock
            </span>
            <strong className="va-ledger-value is-danger">
              {metrics.outOfStockMedicines}
            </strong>
            <span className="va-ledger-foot">Needs replenishment</span>
          </div>
        </div>

        <div
          className="va-composition-bar"
          role="img"
          aria-label={`${metrics.availableMedicines} available, ${metrics.lowStockMedicines} low stock, ${metrics.outOfStockMedicines} out of stock`}
        >
          <span
            className="va-composition-seg is-available"
            style={{ width: `${availPct}%` }}
          />
          <span
            className="va-composition-seg is-low"
            style={{ width: `${lowPct}%` }}
          />
          <span
            className="va-composition-seg is-out"
            style={{ width: `${outPct}%` }}
          />
        </div>
      </section>

      {/* Main Asymmetric Editorial Spread */}
      <div className="va-dashboard-spread">
        {/* Left Primary Column */}
        <div className="va-stack">
          {/* Weekly Stock Update Summary */}
          <section className="va-panel">
            <div className="va-panel-head">
              <div>
                <h2 className="va-panel-title">Weekly Stock Update Summary</h2>
                <p className="va-panel-sub">
                  {metrics.weeklyUpdatesCount} recorded updates over the last 7 days
                </p>
              </div>
              <div className="va-chart-legend">
                <span className="va-legend-item">
                  <span
                    className="va-legend-swatch"
                    style={{ background: 'var(--va-forest)' }}
                  />
                  Added
                </span>
                <span className="va-legend-item">
                  <span
                    className="va-legend-swatch"
                    style={{ background: 'var(--va-earth)' }}
                  />
                  Reduced
                </span>
                <span className="va-legend-item">
                  <span
                    className="va-legend-swatch"
                    style={{ background: 'var(--va-olive)' }}
                  />
                  Correction
                </span>
              </div>
            </div>

            <div className="va-panel-body">
              <div className="va-chart-wrap">
                <svg
                  viewBox="0 0 640 185"
                  style={{ width: '100%', height: 'auto', display: 'block', minWidth: 440 }}
                  role="img"
                  aria-label="Bar chart of weekly stock updates by day"
                >
                  {[0, 0.5, 1].map((ratio) => {
                    const y = 140 - ratio * 112;
                    return (
                      <line
                        key={ratio}
                        x1="28"
                        x2="626"
                        y1={y}
                        y2={y}
                        stroke="#e3dccb"
                        strokeDasharray={ratio === 0 ? undefined : '3 4'}
                      />
                    );
                  })}

                  {weeklyBuckets.map((bucket, idx) => {
                    const slotW = 588 / 7;
                    const xCenter = 36 + idx * slotW + slotW / 2;
                    const barW = 30;
                    const unitH = 110 / maxBucket;
                    const hAdded = bucket.added * unitH;
                    const hReduced = bucket.reduced * unitH;
                    const hCorr = bucket.correction * unitH;
                    let yCursor = 140;

                    return (
                      <g key={bucket.isoDate}>
                        {hAdded > 0 && (
                          <rect
                            x={xCenter - barW / 2}
                            y={(yCursor -= hAdded)}
                            width={barW}
                            height={hAdded}
                            fill="#174b32"
                          />
                        )}
                        {hReduced > 0 && (
                          <rect
                            x={xCenter - barW / 2}
                            y={(yCursor -= hReduced)}
                            width={barW}
                            height={hReduced}
                            fill="#856145"
                          />
                        )}
                        {hCorr > 0 && (
                          <rect
                            x={xCenter - barW / 2}
                            y={(yCursor -= hCorr)}
                            width={barW}
                            height={hCorr}
                            fill="#6f7f46"
                          />
                        )}
                        {bucket.total === 0 && (
                          <rect
                            x={xCenter - barW / 2}
                            y={137}
                            width={barW}
                            height={3}
                            fill="#e2dac8"
                          />
                        )}
                        {bucket.total > 0 && (
                          <text
                            x={xCenter}
                            y={yCursor - 6}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="600"
                            fill="#103523"
                            fontFamily="Inter, sans-serif"
                          >
                            {bucket.total}
                          </text>
                        )}
                        <text
                          x={xCenter}
                          y="162"
                          textAnchor="middle"
                          fontSize="10.5"
                          fill="#626a62"
                          fontFamily="Inter, sans-serif"
                        >
                          {bucket.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="va-weekly-summary-note">
                <div className="va-flex-row" style={{ gap: '1.25rem', flexWrap: 'wrap' }}>
                  <span>
                    Units Added:{' '}
                    <strong className="va-tabular" style={{ color: 'var(--va-forest)' }}>
                      +{weeklyAddedUnits}
                    </strong>
                  </span>
                  <span>
                    Units Reduced:{' '}
                    <strong className="va-tabular" style={{ color: 'var(--va-earth)' }}>
                      −{weeklyReducedUnits}
                    </strong>
                  </span>
                </div>
                <Link to="/admin/stock-history" className="va-text-link">
                  View full stock history
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </section>

          {/* Medicines Requiring Stock Updates */}
          <section className="va-panel">
            <div className="va-panel-head">
              <div>
                <h2 className="va-panel-title">Medicines Requiring Stock Updates</h2>
                <p className="va-panel-sub">
                  Low stock, out of stock, or not reviewed in over 7 days
                </p>
              </div>
              <Link to="/admin/stock?filter=attention" className="va-text-link">
                Open stock sheet
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="va-panel-body is-flush">
              {metrics.requiringUpdates.length > 0 ? (
                <div className="va-table-scroll">
                  <table className="va-table">
                    <thead>
                      <tr>
                        <th>Medicine</th>
                        <th>Qty / Min</th>
                        <th>Status</th>
                        <th>Last Updated</th>
                        <th style={{ textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.requiringUpdates.slice(0, 6).map((med) => {
                        const isStale = daysSinceIso(med.lastUpdated, todayIso) > 7;
                        return (
                          <tr key={med.id}>
                            <td>
                              <span className="va-med-name">{med.name}</span>
                              <span className="va-med-sub">
                                {med.strength} · {med.packSize}
                              </span>
                            </td>
                            <td className="va-tabular">
                              <strong>{med.availableQuantity}</strong>{' '}
                              <span style={{ color: 'var(--va-muted)' }}>
                                / {med.minStockLevel}
                              </span>
                            </td>
                            <td>
                              <div className="va-flex-row" style={{ gap: '0.35rem', flexWrap: 'wrap' }}>
                                <StockStatusBadge status={med.adminStockStatus} />
                                {isStale && med.adminStockStatus === 'in_stock' && (
                                  <span className="va-tag is-stale">Review due</span>
                                )}
                              </div>
                            </td>
                            <td style={{ whiteSpace: 'nowrap', color: 'var(--va-muted)' }}>
                              {formatShortDate(med.lastUpdated)}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <Link
                                to={`/admin/stock?medicine=${encodeURIComponent(med.id)}`}
                                className="va-btn va-btn-secondary va-btn-sm"
                              >
                                Update
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="va-empty">
                  <div className="va-empty-icon">
                    <CheckCircle2 size={20} />
                  </div>
                  <h3>All stock levels look healthy</h3>
                  <p>Every medicine is above its minimum threshold and recently reviewed.</p>
                </div>
              )}
            </div>
          </section>

          {/* Recently Updated / Added Register */}
          <section className="va-panel">
            <div className="va-panel-head" style={{ paddingBottom: 0, borderBottom: 'none' }}>
              <h2 className="va-panel-title">Catalogue Activity</h2>
              <Link to="/admin/medicines" className="va-text-link">
                Manage catalogue
                <ArrowRight size={13} />
              </Link>
            </div>
            <div className="va-tabs" style={{ paddingInline: '1.35rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                className={`va-tab${activityTab === 'updated' ? ' is-active' : ''}`}
                onClick={() => setActivityTab('updated')}
              >
                Recently Updated
              </button>
              <button
                type="button"
                className={`va-tab${activityTab === 'added' ? ' is-active' : ''}`}
                onClick={() => setActivityTab('added')}
              >
                Recently Added
              </button>
            </div>
            <div className="va-panel-body is-flush">
              <div className="va-table-scroll">
                <table className="va-table">
                  <thead>
                    <tr>
                      <th>Medicine</th>
                      <th>Category</th>
                      <th>MRP</th>
                      <th>Qty</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tabItems.map((med) => (
                      <tr key={med.id}>
                        <td>
                          <span className="va-med-name">{med.name}</span>
                          <span className="va-med-sub">{med.manufacturer}</span>
                        </td>
                        <td style={{ color: 'var(--va-muted)' }}>{med.category}</td>
                        <td className="va-tabular">{formatINR(med.mrp)}</td>
                        <td className="va-tabular">{med.availableQuantity}</td>
                        <td>
                          <StockStatusBadge status={med.adminStockStatus} />
                        </td>
                        <td style={{ whiteSpace: 'nowrap', color: 'var(--va-muted)' }}>
                          {formatShortDate(
                            activityTab === 'updated' ? med.lastUpdated : med.createdAt
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>

        {/* Right Editorial Rail */}
        <div className="va-stack">
          {/* Quick Actions Ledger */}
          <section className="va-panel">
            <div className="va-panel-head">
              <div>
                <h2 className="va-panel-title">Quick Actions</h2>
                <p className="va-panel-sub">Common counter management tasks</p>
              </div>
            </div>
            <div className="va-action-ledger">
              <Link to="/admin/medicines?action=add" className="va-action-row">
                <span className="va-action-num">01</span>
                <div className="va-action-copy">
                  <strong>Add Medicine</strong>
                  <span>Register a new formulation in the catalogue</span>
                </div>
                <ArrowRight size={15} className="va-action-arrow" />
              </Link>
              <Link to="/admin/stock" className="va-action-row">
                <span className="va-action-num">02</span>
                <div className="va-action-copy">
                  <strong>Update Stock</strong>
                  <span>Record incoming batches or dispensed quantities</span>
                </div>
                <ArrowRight size={15} className="va-action-arrow" />
              </Link>
              <Link to="/admin/pharmacy" className="va-action-row">
                <span className="va-action-num">03</span>
                <div className="va-action-copy">
                  <strong>Edit Pharmacy Profile</strong>
                  <span>Update store contact, address, and drug licences</span>
                </div>
                <ArrowRight size={15} className="va-action-arrow" />
              </Link>
              <Link to="/admin/pharmacist" className="va-action-row">
                <span className="va-action-num">04</span>
                <div className="va-action-copy">
                  <strong>Manage Pharmacist</strong>
                  <span>Maintain supervising pharmacist credentials</span>
                </div>
                <ArrowRight size={15} className="va-action-arrow" />
              </Link>
            </div>
          </section>

          {/* Pharmacy Profile Completion */}
          <section className="va-panel">
            <div className="va-panel-head">
              <div>
                <h2 className="va-panel-title">Pharmacy Profile</h2>
                <p className="va-panel-sub">Official public information readiness</p>
              </div>
              <strong
                className="va-tabular"
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.35rem',
                  color: 'var(--va-forest-deep)',
                }}
              >
                {profileCompletion.percentage}%
              </strong>
            </div>
            <div className="va-panel-body">
              <div className="va-meter-track" aria-label={`Profile ${profileCompletion.percentage}% complete`}>
                <div
                  className="va-meter-fill"
                  style={{ width: `${profileCompletion.percentage}%` }}
                />
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--va-muted)', marginTop: '0.55rem' }}>
                {profileCompletion.completedCount} of {profileCompletion.totalCount}{' '}
                profile fields verified for public display.
              </p>

              <div className="va-checklist-compact">
                {profileCompletion.items.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className={`va-check-item${item.complete ? '' : ' is-missing'}`}
                  >
                    {item.complete ? (
                      <CheckCircle2 size={13} color="var(--va-forest)" />
                    ) : (
                      <AlertCircle size={13} color="var(--va-earth)" />
                    )}
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '1.1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--va-border)' }}>
                <Link to="/admin/pharmacy" className="va-text-link">
                  Complete pharmacy profile
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </section>

          {/* Pharmacist Information Status */}
          <section className="va-panel">
            <div className="va-panel-head">
              <div>
                <h2 className="va-panel-title">Pharmacist Status</h2>
                <p className="va-panel-sub">Synced with Licence &amp; Pharmacist page</p>
              </div>
              <span className="va-tag is-primary">Active</span>
            </div>
            <div className="va-panel-body">
              <div className="va-pharmacist-folio">
                <img
                  src={primaryPharmacist.photoUrl}
                  alt={primaryPharmacist.photoAlt}
                  className="va-folio-photo"
                />
                <div className="va-folio-info">
                  <h4>
                    {primaryPharmacist.fullName}, {primaryPharmacist.qualification}
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: 'var(--va-muted)' }}>
                    {primaryPharmacist.role}
                  </p>
                  <p className="va-folio-reg">{primaryPharmacist.registrationNumber}</p>
                </div>
              </div>

              <div
                style={{
                  marginTop: '1rem',
                  paddingTop: '0.85rem',
                  borderTop: '1px solid var(--va-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                  fontSize: '0.79rem',
                  color: 'var(--va-ink)',
                }}
              >
                <div className="va-flex-row">
                  <ShieldCheck size={14} color="var(--va-olive)" />
                  <span>{primaryPharmacist.registrationAuthority}</span>
                </div>
                <div className="va-flex-row">
                  <Clock size={14} color="var(--va-olive)" />
                  <span>{primaryPharmacist.counterHours}</span>
                </div>
                <div className="va-flex-row">
                  <ClipboardCheck size={14} color="var(--va-olive)" />
                  <span>
                    {primaryPharmacist.isDemoData
                      ? 'Using placeholder registration record'
                      : 'Verified registration details'}
                  </span>
                </div>
              </div>

              <div style={{ marginTop: '1rem' }}>
                <Link to="/admin/pharmacist" className="va-text-link">
                  Edit pharmacist details
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
