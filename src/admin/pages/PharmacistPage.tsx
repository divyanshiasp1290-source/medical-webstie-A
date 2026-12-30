import { useState } from 'react';
import {
  Camera,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  Mail,
  Pencil,
  Phone,
  Plus,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdminStore } from '../../context/AdminStoreContext';
import { formatShortDate } from '../../utils/format';
import { AdminDrawer } from '../components/AdminDrawer';
import { AdminModal } from '../components/AdminModal';
import { ImageUploader } from '../components/ImageUploader';
import { PharmacistPublicPreview } from '../components/PublicPreviews';
import type { PharmacistRecord } from '../types';
import { getTodayIso } from '../utils';

interface PharmacistFormState {
  fullName: string;
  qualification: string;
  role: string;
  summary: string;
  registrationNumber: string;
  registrationAuthority: string;
  registrationValidUntil: string;
  counterHours: string;
  languagesText: string;
  phone: string;
  email: string;
  photoUrl: string;
  isPrimary: boolean;
}

const EMPTY_FORM: PharmacistFormState = {
  fullName: '',
  qualification: '',
  role: 'Registered Pharmacist',
  summary: '',
  registrationNumber: '',
  registrationAuthority: 'State Pharmacy Council',
  registrationValidUntil: '',
  counterHours: 'Mon – Sat · 9:00 AM – 9:00 PM',
  languagesText: 'English, Hindi',
  phone: '',
  email: '',
  photoUrl: '/images/pharmacist-portrait.jpg',
  isPrimary: false,
};

function recordToForm(record: PharmacistRecord): PharmacistFormState {
  return {
    fullName: record.fullName,
    qualification: record.qualification,
    role: record.role,
    summary: record.summary,
    registrationNumber: record.registrationNumber,
    registrationAuthority: record.registrationAuthority,
    registrationValidUntil: record.registrationValidUntil ?? '',
    counterHours: record.counterHours,
    languagesText: record.languages.join(', '),
    phone: record.phone,
    email: record.email,
    photoUrl: record.photoUrl,
    isPrimary: record.isPrimary,
  };
}

export function PharmacistPage() {
  const {
    pharmacists,
    primaryPharmacist,
    addPharmacist,
    updatePharmacist,
    setPrimaryPharmacist,
    pushToast,
  } = useAdminStore();

  const [selectedId, setSelectedId] = useState<string>(primaryPharmacist.id);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [form, setForm] = useState<PharmacistFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [tempPhotoUrl, setTempPhotoUrl] = useState('');

  const selected =
    pharmacists.find((p) => p.id === selectedId) ?? primaryPharmacist;

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setModalMode('add');
  };

  const openEdit = (record: PharmacistRecord) => {
    setForm(recordToForm(record));
    setErrors({});
    setModalMode('edit');
  };

  const openPhotoUpdate = (record: PharmacistRecord) => {
    setTempPhotoUrl(record.photoUrl);
    setShowPhotoModal(true);
  };

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.qualification.trim()) next.qualification = 'Qualification is required.';
    if (!form.registrationNumber.trim()) {
      next.registrationNumber = 'Registration number is required.';
    }
    if (!form.registrationAuthority.trim()) {
      next.registrationAuthority = 'Registration authority is required.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    return next;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const languages = form.languagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (modalMode === 'add') {
      const created = addPharmacist({
        fullName: form.fullName.trim(),
        qualification: form.qualification.trim(),
        role: form.role.trim() || 'Registered Pharmacist',
        summary:
          form.summary.trim() ||
          'Supports prescription verification, safe dispensing, and counter counselling.',
        registrationNumber: form.registrationNumber.trim(),
        registrationAuthority: form.registrationAuthority.trim(),
        registrationValidUntil: form.registrationValidUntil.trim() || undefined,
        counterHours: form.counterHours.trim() || 'Mon – Sat · 9:00 AM – 9:00 PM',
        languages: languages.length > 0 ? languages : ['English'],
        phone: form.phone.trim(),
        email: form.email.trim(),
        photoUrl: form.photoUrl || '/images/pharmacist-portrait.jpg',
        photoAlt: `Portrait of ${form.fullName.trim()}`,
        joinedDate: getTodayIso(),
        isDemoData: false,
        isPrimary: form.isPrimary,
      });
      setSelectedId(created.id);
      pushToast(`Pharmacist ${created.fullName} added to roster.`);
    } else if (modalMode === 'edit') {
      updatePharmacist(selected.id, {
        fullName: form.fullName.trim(),
        qualification: form.qualification.trim(),
        role: form.role.trim() || 'Registered Pharmacist',
        summary: form.summary.trim(),
        registrationNumber: form.registrationNumber.trim(),
        registrationAuthority: form.registrationAuthority.trim(),
        registrationValidUntil: form.registrationValidUntil.trim() || undefined,
        counterHours: form.counterHours.trim(),
        languages: languages.length > 0 ? languages : ['English'],
        phone: form.phone.trim(),
        email: form.email.trim(),
        photoUrl: form.photoUrl || selected.photoUrl,
        photoAlt: `Portrait of ${form.fullName.trim()}`,
        isPrimary: form.isPrimary || selected.isPrimary,
        isDemoData: false,
      });
      pushToast('Pharmacist profile saved and synced.');
    }

    setModalMode(null);
  };

  return (
    <div>
      <div className="va-page-intro">
        <div>
          <span className="va-eyebrow">Registered Personnel</span>
          <p className="va-intro-desc">
            The supervising pharmacist designated as <strong>Primary</strong> is displayed
            live on the public Licence &amp; Pharmacist page.
          </p>
        </div>
        <div className="va-intro-actions">
          <button
            type="button"
            className="va-btn va-btn-secondary"
            onClick={() => setShowPreview(true)}
          >
            <Eye size={15} />
            Preview Public Card
          </button>
          <Link to="/licence" className="va-btn va-btn-ghost">
            <ExternalLink size={14} />
            Public Page
          </Link>
          <button type="button" className="va-btn va-btn-primary" onClick={openAdd}>
            <Plus size={15} />
            Add Pharmacist
          </button>
        </div>
      </div>

      <div className="va-pharmacist-layout">
        {/* Roster Rail */}
        <aside className="va-panel">
          <div className="va-panel-head">
            <div>
              <h2 className="va-panel-title">Roster</h2>
              <p className="va-panel-sub">
                {pharmacists.length} registered{' '}
                {pharmacists.length === 1 ? 'pharmacist' : 'pharmacists'}
              </p>
            </div>
          </div>
          <div className="va-roster-list">
            {pharmacists.map((person) => (
              <button
                key={person.id}
                type="button"
                className={`va-roster-item${
                  person.id === selected.id ? ' is-selected' : ''
                }`}
                onClick={() => setSelectedId(person.id)}
              >
                <img
                  src={person.photoUrl}
                  alt={person.photoAlt}
                  className="va-roster-photo"
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <strong
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.86rem',
                      color: 'var(--va-forest-deep)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {person.fullName}
                  </strong>
                  <span style={{ fontSize: '0.74rem', color: 'var(--va-muted)' }}>
                    {person.qualification}
                  </span>
                  {person.isPrimary && (
                    <div style={{ marginTop: 3 }}>
                      <span className="va-tag is-primary">Public Lead</span>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Active Pharmacist Editorial Profile */}
        <article className="va-panel">
          <div className="va-pharmacist-hero">
            <div>
              <div className="va-pharmacist-arch">
                <img src={selected.photoUrl} alt={selected.photoAlt} />
              </div>
              <button
                type="button"
                className="va-btn va-btn-secondary va-btn-sm"
                style={{ width: '100%', marginTop: '0.75rem' }}
                onClick={() => openPhotoUpdate(selected)}
              >
                <Camera size={14} />
                Update Photograph
              </button>
            </div>

            <div>
              <div
                className="va-flex-between"
                style={{ flexWrap: 'wrap', marginBottom: '0.5rem' }}
              >
                <div className="va-flex-row" style={{ flexWrap: 'wrap' }}>
                  <span className="va-tag is-primary">{selected.role}</span>
                  {selected.isPrimary && (
                    <span className="va-tag">Shown on Public Website</span>
                  )}
                </div>
                <div className="va-flex-row">
                  {!selected.isPrimary && (
                    <button
                      type="button"
                      className="va-btn va-btn-secondary va-btn-sm"
                      onClick={() => {
                        setPrimaryPharmacist(selected.id);
                        pushToast(
                          `${selected.fullName} is now displayed on the public Licence & Pharmacist page.`
                        );
                      }}
                    >
                      <Star size={13} />
                      Set as Primary
                    </button>
                  )}
                  <button
                    type="button"
                    className="va-btn va-btn-primary va-btn-sm"
                    onClick={() => openEdit(selected)}
                  >
                    <Pencil size={13} />
                    Edit Pharmacist
                  </button>
                </div>
              </div>

              <h2 style={{ fontSize: '1.85rem', marginBottom: '0.2rem' }}>
                {selected.fullName}, {selected.qualification}
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--va-muted)', maxWidth: '58ch' }}>
                {selected.summary}
              </p>

              <div
                className="va-flex-row"
                style={{
                  gap: '1.25rem',
                  flexWrap: 'wrap',
                  marginTop: '1.25rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--va-border)',
                  fontSize: '0.82rem',
                }}
              >
                <span className="va-flex-row" style={{ gap: '0.4rem' }}>
                  <Clock size={14} color="var(--va-olive)" />
                  {selected.counterHours}
                </span>
                <span className="va-flex-row" style={{ gap: '0.4rem' }}>
                  <Globe size={14} color="var(--va-olive)" />
                  {selected.languages.join(' · ')}
                </span>
              </div>
            </div>
          </div>

          {/* Personal Information Section */}
          <section className="va-form-section">
            <div className="va-form-section-grid">
              <div className="va-form-section-aside">
                <h3>Personal &amp; Contact</h3>
                <p>Counter availability, languages spoken, and direct contact details.</p>
              </div>
              <dl className="va-kv-grid">
                <div className="va-kv-item">
                  <dt>Full Name</dt>
                  <dd>{selected.fullName}</dd>
                </div>
                <div className="va-kv-item">
                  <dt>Qualification</dt>
                  <dd>{selected.qualification}</dd>
                </div>
                <div className="va-kv-item">
                  <dt>Contact Number</dt>
                  <dd className="va-tabular">
                    <span className="va-flex-row" style={{ gap: '0.35rem' }}>
                      <Phone size={13} color="var(--va-muted)" />
                      {selected.phone || 'Not provided'}
                    </span>
                  </dd>
                </div>
                <div className="va-kv-item">
                  <dt>Email Address</dt>
                  <dd>
                    <span className="va-flex-row" style={{ gap: '0.35rem' }}>
                      <Mail size={13} color="var(--va-muted)" />
                      {selected.email || 'Not provided'}
                    </span>
                  </dd>
                </div>
                <div className="va-kv-item">
                  <dt>Languages</dt>
                  <dd>{selected.languages.join(', ')}</dd>
                </div>
                <div className="va-kv-item">
                  <dt>Joined Store</dt>
                  <dd>{formatShortDate(selected.joinedDate)}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Registration Information Section */}
          <section className="va-form-section">
            <div className="va-form-section-grid">
              <div className="va-form-section-aside">
                <h3>Registration Credentials</h3>
                <p>
                  Official Pharmacy Council registration separated from personal contact
                  information.
                </p>
              </div>
              <div className="va-licence-entry">
                <div className="va-flex-row" style={{ marginBottom: '0.75rem' }}>
                  <ShieldCheck size={16} color="var(--va-forest)" />
                  <strong
                    style={{
                      fontSize: '0.78rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.09em',
                      color: 'var(--va-forest-deep)',
                    }}
                  >
                    Pharmacy Council Registration
                  </strong>
                </div>
                <dl className="va-kv-grid">
                  <div className="va-kv-item">
                    <dt>Registration Number</dt>
                    <dd
                      className="va-tabular"
                      style={{ fontSize: '1.02rem', color: 'var(--va-forest-deep)' }}
                    >
                      {selected.registrationNumber}
                    </dd>
                  </div>
                  <div className="va-kv-item">
                    <dt>Registration Validity</dt>
                    <dd>{selected.registrationValidUntil || 'Not specified'}</dd>
                  </div>
                  <div className="va-kv-item is-span-2">
                    <dt>Registration Authority</dt>
                    <dd>{selected.registrationAuthority}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>
        </article>
      </div>

      {/* Add / Edit Pharmacist Modal */}
      <AdminModal
        open={modalMode !== null}
        title={modalMode === 'add' ? 'Add Registered Pharmacist' : 'Edit Pharmacist Profile'}
        subtitle="Personal and council registration details."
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
            <button type="submit" form="pharmacist-form" className="va-btn va-btn-primary">
              {modalMode === 'add' ? 'Add Pharmacist' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="pharmacist-form" onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: '1.25rem' }}>
            <ImageUploader
              label="Pharmacist Photograph"
              variant="arch"
              value={form.photoUrl}
              onChange={(url) => setForm((prev) => ({ ...prev, photoUrl: url }))}
            />
          </div>

          <h4
            style={{
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--va-olive)',
              marginBottom: '0.65rem',
            }}
          >
            Personal Information
          </h4>
          <div className="va-form-grid" style={{ marginBottom: '1.25rem' }}>
            <div className="va-field">
              <label className="va-label">
                Full Name <span className="va-required">*</span>
              </label>
              <input
                className={`va-input${errors.fullName ? ' is-invalid' : ''}`}
                value={form.fullName}
                onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
              />
              {errors.fullName && <span className="va-error">{errors.fullName}</span>}
            </div>
            <div className="va-field">
              <label className="va-label">
                Qualification <span className="va-required">*</span>
              </label>
              <input
                className={`va-input${errors.qualification ? ' is-invalid' : ''}`}
                placeholder="e.g. B.Pharm, M.Pharm"
                value={form.qualification}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, qualification: e.target.value }))
                }
              />
              {errors.qualification && (
                <span className="va-error">{errors.qualification}</span>
              )}
            </div>
            <div className="va-field">
              <label className="va-label">Phone Number</label>
              <input
                className="va-input"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </div>
            <div className="va-field">
              <label className="va-label">Email Address</label>
              <input
                className={`va-input${errors.email ? ' is-invalid' : ''}`}
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              />
              {errors.email && <span className="va-error">{errors.email}</span>}
            </div>
            <div className="va-field">
              <label className="va-label">Counter Hours</label>
              <input
                className="va-input"
                value={form.counterHours}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, counterHours: e.target.value }))
                }
              />
            </div>
            <div className="va-field">
              <label className="va-label">Languages (comma-separated)</label>
              <input
                className="va-input"
                value={form.languagesText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, languagesText: e.target.value }))
                }
              />
            </div>
            <div className="va-field va-field-span-2">
              <label className="va-label">Profile Summary</label>
              <textarea
                className="va-textarea"
                value={form.summary}
                onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
              />
            </div>
          </div>

          <h4
            style={{
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--va-olive)',
              marginBottom: '0.65rem',
            }}
          >
            Registration Information
          </h4>
          <div className="va-form-grid">
            <div className="va-field">
              <label className="va-label">
                Registration Number <span className="va-required">*</span>
              </label>
              <input
                className={`va-input${errors.registrationNumber ? ' is-invalid' : ''}`}
                value={form.registrationNumber}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, registrationNumber: e.target.value }))
                }
              />
              {errors.registrationNumber && (
                <span className="va-error">{errors.registrationNumber}</span>
              )}
            </div>
            <div className="va-field">
              <label className="va-label">Valid Until</label>
              <input
                className="va-input"
                placeholder="e.g. 31 Dec 2029"
                value={form.registrationValidUntil}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    registrationValidUntil: e.target.value,
                  }))
                }
              />
            </div>
            <div className="va-field va-field-span-2">
              <label className="va-label">
                Registration Authority <span className="va-required">*</span>
              </label>
              <input
                className={`va-input${errors.registrationAuthority ? ' is-invalid' : ''}`}
                value={form.registrationAuthority}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    registrationAuthority: e.target.value,
                  }))
                }
              />
              {errors.registrationAuthority && (
                <span className="va-error">{errors.registrationAuthority}</span>
              )}
            </div>
            <div className="va-field-span-2">
              <label className="va-checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isPrimary}
                  disabled={modalMode === 'edit' && selected.isPrimary}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isPrimary: e.target.checked }))
                  }
                />
                Display as supervising pharmacist on the public Licence &amp; Pharmacist page
              </label>
            </div>
          </div>
        </form>
      </AdminModal>

      {/* Quick Update Photograph Modal */}
      <AdminModal
        open={showPhotoModal}
        title="Update Pharmacist Photograph"
        size="sm"
        onClose={() => setShowPhotoModal(false)}
        footer={
          <>
            <button
              type="button"
              className="va-btn va-btn-secondary"
              onClick={() => setShowPhotoModal(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="va-btn va-btn-primary"
              onClick={() => {
                updatePharmacist(selected.id, { photoUrl: tempPhotoUrl });
                setShowPhotoModal(false);
                pushToast('Pharmacist photograph updated.');
              }}
            >
              Save Photograph
            </button>
          </>
        }
      >
        <ImageUploader
          label="Portrait Photo"
          variant="arch"
          value={tempPhotoUrl}
          onChange={setTempPhotoUrl}
        />
      </AdminModal>

      {/* Public Preview Drawer */}
      <AdminDrawer
        open={showPreview}
        title="Public Pharmacist Preview"
        subtitle="How the primary supervising pharmacist appears on /licence."
        onClose={() => setShowPreview(false)}
        footer={
          <>
            <Link to="/licence" className="va-btn va-btn-secondary">
              <ExternalLink size={14} />
              Open Licence Page
            </Link>
            <button
              type="button"
              className="va-btn va-btn-primary"
              onClick={() => setShowPreview(false)}
            >
              Done
            </button>
          </>
        }
      >
        <PharmacistPublicPreview pharmacist={primaryPharmacist} />
      </AdminDrawer>
    </div>
  );
}
