import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ExternalLink,
  Eye,
  Pencil,
  Pill,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAdminStore } from '../../context/AdminStoreContext';
import type { MedicineCategory } from '../../types';
import { formatINR, formatShortDate } from '../../utils/format';
import { AdminDrawer } from '../components/AdminDrawer';
import { AdminModal } from '../components/AdminModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ImageUploader } from '../components/ImageUploader';
import { MedicinePublicPreview } from '../components/PublicPreviews';
import { StockStatusBadge } from '../components/StatusBadge';
import {
  deriveStockStatuses,
  type AdminMedicine,
  type AdminStockStatus,
  type MedicineFormInput,
} from '../types';

type SortOption =
  | 'name_asc'
  | 'name_desc'
  | 'mrp_asc'
  | 'mrp_desc'
  | 'qty_asc'
  | 'qty_desc'
  | 'updated_desc';

const EMPTY_FORM: MedicineFormInput = {
  name: '',
  category: 'Pain & Fever',
  manufacturer: '',
  description: '',
  strength: '',
  packSize: '',
  mrp: 0,
  imageUrl: '/images/med-001-paracetamol.jpg',
  imageAlt: '',
  availableQuantity: 20,
  minStockLevel: 10,
  requiresPrescription: false,
  featured: false,
};

function medicineToForm(med: AdminMedicine): MedicineFormInput {
  return {
    name: med.name,
    category: med.category,
    manufacturer: med.manufacturer,
    description: med.description,
    strength: med.strength,
    packSize: med.packSize,
    mrp: med.mrp,
    imageUrl: med.imageUrl,
    imageAlt: med.imageAlt,
    availableQuantity: med.availableQuantity,
    minStockLevel: med.minStockLevel,
    requiresPrescription: Boolean(med.requiresPrescription),
    featured: Boolean(med.featured),
  };
}

export function AdminMedicinesPage() {
  const {
    medicines,
    categories,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    getHistoryForMedicine,
    pushToast,
  } = useAdminStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') ?? '');
  const [categoryFilter, setCategoryFilter] = useState<MedicineCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<AdminStockStatus | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('updated_desc');

  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingMed, setEditingMed] = useState<AdminMedicine | null>(null);
  const [form, setForm] = useState<MedicineFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [viewingMed, setViewingMed] = useState<AdminMedicine | null>(null);
  const [deletingMed, setDeletingMed] = useState<AdminMedicine | null>(null);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearchQuery(q);
    if (searchParams.get('action') === 'add') {
      setEditingMed(null);
      setForm(EMPTY_FORM);
      setErrors({});
      setModalMode('add');
      const next = new URLSearchParams(searchParams);
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = medicines.filter((med) => {
      if (categoryFilter !== 'All' && med.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && med.adminStockStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        med.name.toLowerCase().includes(q) ||
        med.manufacturer.toLowerCase().includes(q) ||
        med.strength.toLowerCase().includes(q) ||
        med.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'name_desc':
          return b.name.localeCompare(a.name);
        case 'mrp_asc':
          return a.mrp - b.mrp;
        case 'mrp_desc':
          return b.mrp - a.mrp;
        case 'qty_asc':
          return a.availableQuantity - b.availableQuantity;
        case 'qty_desc':
          return b.availableQuantity - a.availableQuantity;
        case 'updated_desc':
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });
  }, [medicines, searchQuery, categoryFilter, statusFilter, sortBy]);

  const openAdd = () => {
    setEditingMed(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalMode('add');
  };

  const openEdit = (med: AdminMedicine) => {
    setEditingMed(med);
    setForm(medicineToForm(med));
    setErrors({});
    setModalMode('edit');
  };

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Medicine name is required.';
    if (!form.manufacturer.trim()) next.manufacturer = 'Manufacturer is required.';
    if (!form.strength.trim()) next.strength = 'Strength is required.';
    if (!form.packSize.trim()) next.packSize = 'Pack size is required.';
    if (!Number.isFinite(form.mrp) || form.mrp <= 0) {
      next.mrp = 'Enter a valid MRP greater than ₹0.';
    }
    if (!Number.isFinite(form.availableQuantity) || form.availableQuantity < 0) {
      next.availableQuantity = 'Quantity cannot be negative.';
    }
    if (!Number.isFinite(form.minStockLevel) || form.minStockLevel < 0) {
      next.minStockLevel = 'Minimum stock level cannot be negative.';
    }
    return next;
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      pushToast('Please check the highlighted medicine fields.', 'error');
      return;
    }

    if (modalMode === 'add') {
      const created = addMedicine(form);
      pushToast(`${created.name} added to catalogue and stock ledger.`);
    } else if (modalMode === 'edit' && editingMed) {
      const result = updateMedicine(editingMed.id, form);
      if (!result.ok) {
        pushToast(result.error ?? 'Could not update medicine.', 'error');
        return;
      }
      pushToast(`${form.name.trim()} updated across catalogue and storefront.`);
    }

    setModalMode(null);
    setEditingMed(null);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setStatusFilter('All');
    setSortBy('updated_desc');
  };

  const computedPreview = deriveStockStatuses(form.availableQuantity, form.minStockLevel);
  const viewingHistory = viewingMed ? getHistoryForMedicine(viewingMed.id).slice(0, 4) : [];

  return (
    <div>
      <div className="va-page-intro">
        <div>
          <span className="va-eyebrow">Catalogue Register</span>
          <p className="va-intro-desc">
            {medicines.length} formulations listed. Additions, edits, and deletions sync
            directly with Stock Management, Dashboard, and the public Medicines page.
          </p>
        </div>
        <div className="va-intro-actions">
          <Link to="/medicines" className="va-btn va-btn-ghost">
            <ExternalLink size={14} />
            Public Catalogue
          </Link>
          <button type="button" className="va-btn va-btn-primary" onClick={openAdd}>
            <Plus size={15} />
            Add Medicine
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="va-toolbar">
        <div className="va-toolbar-group" style={{ flex: '1 1 280px' }}>
          <div className="va-search-field">
            <Search size={14} aria-hidden="true" />
            <label htmlFor="med-search" className="sr-only">
              Search medicines
            </label>
            <input
              id="med-search"
              type="search"
              className="va-input"
              placeholder="Search name, manufacturer, strength…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="va-header-search-clear"
                aria-label="Clear medicine search"
                onClick={() => setSearchQuery('')}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by category"
            className="va-select va-select-inline"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as MedicineCategory | 'All')}
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by stock status"
            className="va-select va-select-inline"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AdminStockStatus | 'All')}
          >
            <option value="All">All Statuses</option>
            <option value="in_stock">Available</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>

        <div className="va-toolbar-group">
          <select
            aria-label="Sort medicines"
            className="va-select va-select-inline"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
          >
            <option value="updated_desc">Recently Updated</option>
            <option value="name_asc">Name (A–Z)</option>
            <option value="name_desc">Name (Z–A)</option>
            <option value="mrp_asc">MRP (Low–High)</option>
            <option value="mrp_desc">MRP (High–Low)</option>
            <option value="qty_asc">Quantity (Low–High)</option>
            <option value="qty_desc">Quantity (High–Low)</option>
          </select>
          <span style={{ fontSize: '0.78rem', color: 'var(--va-muted)', whiteSpace: 'nowrap' }}>
            {filteredMedicines.length} of {medicines.length}
          </span>
        </div>
      </div>

      {/* Catalogue Table */}
      <div className="va-panel" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
        {filteredMedicines.length > 0 ? (
          <div className="va-table-scroll">
            <table className="va-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Manufacturer</th>
                  <th>Strength / Pack</th>
                  <th>MRP</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map((med) => (
                  <tr key={med.id}>
                    <td>
                      <div className="va-med-cell">
                        <img
                          src={med.imageUrl}
                          alt={med.imageAlt}
                          className="va-med-thumb"
                        />
                        <div>
                          <span className="va-med-name">{med.name}</span>
                          <span className="va-med-sub">
                            {med.category}
                            {med.requiresPrescription && (
                              <span className="va-tag is-rx">Rx</span>
                            )}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--va-ink)' }}>{med.manufacturer}</td>
                    <td>
                      <span style={{ display: 'block', fontWeight: 500 }}>{med.strength}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--va-muted)' }}>
                        {med.packSize}
                      </span>
                    </td>
                    <td className="va-tabular" style={{ fontWeight: 600 }}>
                      {formatINR(med.mrp)}
                    </td>
                    <td className="va-tabular">
                      <strong>{med.availableQuantity}</strong>
                      <span style={{ fontSize: '0.72rem', color: 'var(--va-muted)' }}>
                        {' '}
                        (min {med.minStockLevel})
                      </span>
                    </td>
                    <td>
                      <StockStatusBadge status={med.adminStockStatus} />
                    </td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--va-muted)' }}>
                      {formatShortDate(med.lastUpdated)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="va-cell-actions">
                        <button
                          type="button"
                          className="va-icon-btn"
                          aria-label={`View ${med.name}`}
                          title="View Details"
                          onClick={() => setViewingMed(med)}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="va-icon-btn"
                          aria-label={`Edit ${med.name}`}
                          title="Edit Medicine"
                          onClick={() => openEdit(med)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="va-icon-btn"
                          aria-label={`Delete ${med.name}`}
                          title="Delete Medicine"
                          style={{ color: 'var(--va-danger)' }}
                          onClick={() => setDeletingMed(med)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="va-empty">
            <div className="va-empty-icon">
              <Pill size={20} />
            </div>
            <h3>No medicines match your filters</h3>
            <p>Adjust your search phrase, category, or stock status filter to see records.</p>
            <button
              type="button"
              className="va-btn va-btn-secondary va-btn-sm"
              onClick={handleResetFilters}
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Medicine Modal */}
      <AdminModal
        open={modalMode !== null}
        title={modalMode === 'add' ? 'Add New Medicine' : 'Edit Medicine'}
        subtitle="Changes automatically sync with stock management and the public storefront."
        onClose={() => setModalMode(null)}
        footer={
          <>
            <button
              type="button"
              className="va-btn va-btn-secondary"
              onClick={() => setModalMode(null)}
            >
              Cancel
            </button>
            <button type="submit" form="medicine-form" className="va-btn va-btn-primary">
              {modalMode === 'add' ? 'Add Medicine' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="medicine-form" onSubmit={handleSave} noValidate>
          {/* Basic Details */}
          <h4
            style={{
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--va-olive)',
              marginBottom: '0.65rem',
            }}
          >
            Basic Details
          </h4>
          <div className="va-form-grid" style={{ marginBottom: '1.25rem' }}>
            <div className="va-field va-field-span-2">
              <label htmlFor="med-name" className="va-label">
                Medicine Name <span className="va-required">*</span>
              </label>
              <input
                id="med-name"
                className={`va-input${errors.name ? ' is-invalid' : ''}`}
                placeholder="e.g. Azithromycin Tablets IP"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
              {errors.name && <span className="va-error">{errors.name}</span>}
            </div>

            <div className="va-field">
              <label htmlFor="med-cat" className="va-label">
                Category
              </label>
              <select
                id="med-cat"
                className="va-select"
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    category: e.target.value as MedicineCategory,
                  }))
                }
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="va-field">
              <label htmlFor="med-mfg" className="va-label">
                Manufacturer <span className="va-required">*</span>
              </label>
              <input
                id="med-mfg"
                className={`va-input${errors.manufacturer ? ' is-invalid' : ''}`}
                value={form.manufacturer}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, manufacturer: e.target.value }))
                }
              />
              {errors.manufacturer && (
                <span className="va-error">{errors.manufacturer}</span>
              )}
            </div>

            <div className="va-field va-field-span-2">
              <label htmlFor="med-desc" className="va-label">
                Description
              </label>
              <textarea
                id="med-desc"
                className="va-textarea"
                placeholder="Brief formulation, usage, and storage notes…"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Product Information */}
          <h4
            style={{
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--va-olive)',
              marginBottom: '0.65rem',
            }}
          >
            Product Information
          </h4>
          <div className="va-form-grid" style={{ marginBottom: '1.25rem' }}>
            <div className="va-field">
              <label htmlFor="med-str" className="va-label">
                Strength <span className="va-required">*</span>
              </label>
              <input
                id="med-str"
                className={`va-input${errors.strength ? ' is-invalid' : ''}`}
                placeholder="e.g. 500 mg"
                value={form.strength}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, strength: e.target.value }))
                }
              />
              {errors.strength && <span className="va-error">{errors.strength}</span>}
            </div>
            <div className="va-field">
              <label htmlFor="med-pack" className="va-label">
                Pack Size <span className="va-required">*</span>
              </label>
              <input
                id="med-pack"
                className={`va-input${errors.packSize ? ' is-invalid' : ''}`}
                placeholder="e.g. Strip of 10 tablets"
                value={form.packSize}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, packSize: e.target.value }))
                }
              />
              {errors.packSize && <span className="va-error">{errors.packSize}</span>}
            </div>
            <div className="va-field">
              <label htmlFor="med-mrp" className="va-label">
                MRP (₹ INR) <span className="va-required">*</span>
              </label>
              <input
                id="med-mrp"
                type="number"
                min="0"
                step="0.01"
                className={`va-input va-tabular${errors.mrp ? ' is-invalid' : ''}`}
                value={form.mrp || ''}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, mrp: Number(e.target.value) }))
                }
              />
              {errors.mrp && <span className="va-error">{errors.mrp}</span>}
            </div>
            <div className="va-field" style={{ justifyContent: 'center', gap: '0.5rem' }}>
              <label className="va-checkbox-row">
                <input
                  type="checkbox"
                  checked={form.requiresPrescription}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      requiresPrescription: e.target.checked,
                    }))
                  }
                />
                Prescription Required (Rx)
              </label>
              <label className="va-checkbox-row">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, featured: e.target.checked }))
                  }
                />
                Feature on public homepage
              </label>
            </div>
            <div className="va-field-span-2">
              <ImageUploader
                label="Medicine Image"
                value={form.imageUrl}
                onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
              />
            </div>
          </div>

          {/* Inventory Information */}
          <h4
            style={{
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--va-olive)',
              marginBottom: '0.65rem',
            }}
          >
            Inventory Information
          </h4>
          <div className="va-form-grid">
            <div className="va-field">
              <label htmlFor="med-qty" className="va-label">
                Available Quantity
              </label>
              <input
                id="med-qty"
                type="number"
                min="0"
                step="1"
                className={`va-input va-tabular${
                  errors.availableQuantity ? ' is-invalid' : ''
                }`}
                value={form.availableQuantity}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    availableQuantity: Number(e.target.value),
                  }))
                }
              />
              {errors.availableQuantity && (
                <span className="va-error">{errors.availableQuantity}</span>
              )}
            </div>
            <div className="va-field">
              <label htmlFor="med-min" className="va-label">
                Minimum Stock Level
              </label>
              <input
                id="med-min"
                type="number"
                min="0"
                step="1"
                className={`va-input va-tabular${
                  errors.minStockLevel ? ' is-invalid' : ''
                }`}
                value={form.minStockLevel}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    minStockLevel: Number(e.target.value),
                  }))
                }
              />
              {errors.minStockLevel && (
                <span className="va-error">{errors.minStockLevel}</span>
              )}
            </div>
            <div className="va-field va-field-span-2">
              <div
                className="va-flex-between"
                style={{
                  padding: '0.7rem 0.9rem',
                  border: '1px solid var(--va-border)',
                  background: 'var(--va-ivory)',
                }}
              >
                <div>
                  <span className="va-label" style={{ display: 'block' }}>
                    Auto-Calculated Stock Status
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--va-muted)' }}>
                    Determined from Available Quantity vs Minimum Stock Level.
                  </span>
                </div>
                <StockStatusBadge status={computedPreview.adminStockStatus} />
              </div>
            </div>
          </div>
        </form>
      </AdminModal>

      {/* View Medicine Details Drawer */}
      <AdminDrawer
        open={viewingMed !== null}
        title={viewingMed?.name ?? 'Medicine Details'}
        subtitle={viewingMed ? `${viewingMed.category} · ${viewingMed.manufacturer}` : ''}
        onClose={() => setViewingMed(null)}
        footer={
          viewingMed && (
            <>
              <Link
                to={`/admin/stock?medicine=${encodeURIComponent(viewingMed.id)}`}
                className="va-btn va-btn-secondary"
              >
                <ArrowLeftRight size={14} />
                Update Stock
              </Link>
              <button
                type="button"
                className="va-btn va-btn-primary"
                onClick={() => {
                  const target = viewingMed;
                  setViewingMed(null);
                  openEdit(target);
                }}
              >
                <Pencil size={14} />
                Edit Medicine
              </button>
            </>
          )
        }
      >
        {viewingMed && (
          <div className="va-stack" style={{ gap: '1.25rem' }}>
            <MedicinePublicPreview medicine={viewingMed} />

            <dl className="va-kv-grid">
              <div className="va-kv-item">
                <dt>Available Quantity</dt>
                <dd className="va-tabular">{viewingMed.availableQuantity} units</dd>
              </div>
              <div className="va-kv-item">
                <dt>Minimum Stock Level</dt>
                <dd className="va-tabular">{viewingMed.minStockLevel} units</dd>
              </div>
              <div className="va-kv-item">
                <dt>Admin Stock Status</dt>
                <dd>
                  <StockStatusBadge status={viewingMed.adminStockStatus} />
                </dd>
              </div>
              <div className="va-kv-item">
                <dt>Prescription Type</dt>
                <dd>{viewingMed.requiresPrescription ? 'Schedule H / Rx' : 'OTC'}</dd>
              </div>
              <div className="va-kv-item is-span-2">
                <dt>Description</dt>
                <dd style={{ fontWeight: 400, color: 'var(--va-ink)' }}>
                  {viewingMed.description || 'No description added.'}
                </dd>
              </div>
            </dl>

            <div style={{ borderTop: '1px solid var(--va-border)', paddingTop: '1rem' }}>
              <div className="va-flex-between" style={{ marginBottom: '0.6rem' }}>
                <h4 style={{ fontSize: '0.82rem', color: 'var(--va-forest-deep)' }}>
                  Recent Stock Ledger Entries
                </h4>
                <Link
                  to={`/admin/stock-history?medicine=${encodeURIComponent(viewingMed.id)}`}
                  className="va-text-link"
                >
                  Full History
                </Link>
              </div>
              {viewingHistory.length > 0 ? (
                viewingHistory.map((h) => (
                  <div
                    key={h.id}
                    className="va-flex-between"
                    style={{
                      paddingBlock: '0.45rem',
                      borderBottom: '1px solid var(--va-border)',
                      fontSize: '0.8rem',
                    }}
                  >
                    <span style={{ color: 'var(--va-muted)' }}>
                      {formatShortDate(h.timestamp.slice(0, 10))}
                    </span>
                    <span
                      className={`va-delta ${
                        h.quantityChanged > 0
                          ? 'is-pos'
                          : h.quantityChanged < 0
                          ? 'is-neg'
                          : 'is-zero'
                      }`}
                    >
                      {h.quantityChanged > 0 ? `+${h.quantityChanged}` : h.quantityChanged}
                    </span>
                    <span className="va-tabular">→ {h.newQuantity}</span>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: '0.8rem', color: 'var(--va-muted)' }}>
                  No stock adjustments logged yet.
                </p>
              )}
            </div>
          </div>
        )}
      </AdminDrawer>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deletingMed !== null}
        title="Delete Medicine from Catalogue?"
        message={
          deletingMed
            ? `Are you sure you want to remove "${deletingMed.name}" from the catalogue? Historical stock ledger entries will remain preserved.`
            : ''
        }
        confirmLabel="Delete Medicine"
        tone="danger"
        onCancel={() => setDeletingMed(null)}
        onConfirm={() => {
          if (!deletingMed) return;
          const name = deletingMed.name;
          deleteMedicine(deletingMed.id);
          setDeletingMed(null);
          pushToast(`${name} removed from catalogue.`, 'info');
        }}
      />
    </div>
  );
}
