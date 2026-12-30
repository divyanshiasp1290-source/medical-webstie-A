import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdminStore } from '../../context/AdminStoreContext';
import type { DrugLicence, PharmacyInfo, StoreContact } from '../../types';
import { AdminDrawer } from '../components/AdminDrawer';
import { ImageUploader } from '../components/ImageUploader';
import { PharmacyPublicPreview } from '../components/PublicPreviews';
import { formatAddressString } from '../utils';

interface DraftState {
  pharmacy: PharmacyInfo;
  contact: StoreContact;
}

type FormErrors = Record<string, string>;

export function PharmacyProfilePage() {
  const { pharmacy, contact, profileCompletion, updatePharmacyProfile, pushToast } =
    useAdminStore();

  const [isEditing, setIsEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [draft, setDraft] = useState<DraftState>(() => ({
    pharmacy: {
      ...pharmacy,
      drugLicences: pharmacy.drugLicences.map((l) => ({ ...l })),
      premisesAddress: { ...pharmacy.premisesAddress },
    },
    contact: { ...contact, openingHours: contact.openingHours.map((h) => ({ ...h })) },
  }));
  const [errors, setErrors] = useState<FormErrors>({});

  const startEditing = () => {
    setDraft({
      pharmacy: {
        ...pharmacy,
        drugLicences: pharmacy.drugLicences.map((l) => ({ ...l })),
        premisesAddress: { ...pharmacy.premisesAddress },
      },
      contact: { ...contact, openingHours: contact.openingHours.map((h) => ({ ...h })) },
    });
    setErrors({});
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setErrors({});
    setIsEditing(false);
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!draft.pharmacy.name.trim()) next.name = 'Pharmacy name is required.';
    if (!draft.contact.phoneDisplay.trim()) {
      next.phone = 'Contact number is required.';
    } else if (draft.contact.phoneDisplay.replace(/\D/g, '').length < 10) {
      next.phone = 'Enter a valid contact number (at least 10 digits).';
    }
    if (!draft.contact.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contact.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!draft.pharmacy.licenceHolderName.trim()) {
      next.licenceHolderName = 'Licence holder name is required.';
    }
    draft.pharmacy.drugLicences.forEach((lic, i) => {
      if (!lic.number.trim()) next[`licence_num_${i}`] = 'Licence number is required.';
      if (!lic.type.trim()) next[`licence_type_${i}`] = 'Licence type is required.';
    });
    if (!draft.pharmacy.premisesAddress.line1.trim()) {
      next.line1 = 'Complete street address is required.';
    }
    if (!draft.pharmacy.premisesAddress.city.trim()) next.city = 'City is required.';
    if (!draft.pharmacy.premisesAddress.state.trim()) next.state = 'State is required.';
    if (!/^\d{6}$/.test(draft.pharmacy.premisesAddress.pincode.trim())) {
      next.pincode = 'Enter a valid 6-digit pincode.';
    }
    return next;
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      pushToast('Please fix the highlighted fields before saving.', 'error');
      return;
    }

    const updatedShort = draft.pharmacy.name.trim().split(' ')[0] || draft.pharmacy.shortName;
    updatePharmacyProfile(
      {
        ...draft.pharmacy,
        shortName: updatedShort,
        isDemoData: false,
      },
      draft.contact
    );
    setIsEditing(false);
    setErrors({});
    pushToast('Pharmacy profile updated and synced to public website.');
  };

  const updateLicence = (idx: number, patch: Partial<DrugLicence>) => {
    setDraft((prev) => ({
      ...prev,
      pharmacy: {
        ...prev.pharmacy,
        drugLicences: prev.pharmacy.drugLicences.map((lic, i) =>
          i === idx ? { ...lic, ...patch } : lic
        ),
      },
    }));
  };

  const addLicenceRow = () => {
    setDraft((prev) => ({
      ...prev,
      pharmacy: {
        ...prev.pharmacy,
        drugLicences: [
          ...prev.pharmacy.drugLicences,
          { form: '', type: 'Retail Sale', number: '', validUntil: '' },
        ],
      },
    }));
  };

  const removeLicenceRow = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      pharmacy: {
        ...prev.pharmacy,
        drugLicences: prev.pharmacy.drugLicences.filter((_, i) => i !== idx),
      },
    }));
  };

  const activePharmacy = isEditing ? draft.pharmacy : pharmacy;
  const activeContact = isEditing ? draft.contact : contact;

  return (
    <div>
      <div className="va-page-intro">
        <div>
          <span className="va-eyebrow">Official Store Information</span>
          <p className="va-intro-desc">
            Changes saved here immediately reflect on the public About, Licence &amp;
            Pharmacist, and Contact pages via shared frontend state.
          </p>
        </div>
        <div className="va-intro-actions">
          <button
            type="button"
            className="va-btn va-btn-secondary"
            onClick={() => setShowPreview(true)}
          >
            <Eye size={15} />
            Preview Public Info
          </button>
          <Link to="/licence" className="va-btn va-btn-ghost">
            <ExternalLink size={14} />
            Public Page
          </Link>
          {!isEditing ? (
            <button type="button" className="va-btn va-btn-primary" onClick={startEditing}>
              <Pencil size={14} />
              Edit Information
            </button>
          ) : (
            <button type="button" className="va-btn va-btn-secondary" onClick={cancelEditing}>
              Cancel Changes
            </button>
          )}
        </div>
      </div>

      {/* Completion Strip */}
      <section className="va-panel" style={{ marginBottom: '1.5rem' }}>
        <div className="va-panel-body">
          <div className="va-flex-between" style={{ marginBottom: '0.55rem', flexWrap: 'wrap' }}>
            <div>
              <strong
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.84rem',
                  color: 'var(--va-forest-deep)',
                }}
              >
                Profile Completion — {profileCompletion.completedCount} of{' '}
                {profileCompletion.totalCount} fields verified
              </strong>
              <p style={{ fontSize: '0.76rem', color: 'var(--va-muted)' }}>
                Upload a custom logo and replace placeholder validity dates to reach 100%.
              </p>
            </div>
            <strong
              className="va-tabular"
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.5rem',
                color: 'var(--va-forest-deep)',
              }}
            >
              {profileCompletion.percentage}%
            </strong>
          </div>
          <div className="va-meter-track">
            <div
              className="va-meter-fill"
              style={{ width: `${profileCompletion.percentage}%` }}
            />
          </div>
          <div
            className="va-flex-row"
            style={{ gap: '0.75rem 1.25rem', flexWrap: 'wrap', marginTop: '0.8rem' }}
          >
            {profileCompletion.items
              .filter((i) => !i.complete)
              .map((item) => (
                <span key={item.id} className="va-check-item is-missing">
                  <AlertCircle size={13} />
                  Missing: {item.label}
                </span>
              ))}
            {profileCompletion.percentage === 100 && (
              <span className="va-check-item">
                <CheckCircle2 size={14} color="var(--va-forest)" />
                All official store profile fields are complete.
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Main Structured Form / View Panel */}
      <form className="va-panel" onSubmit={handleSave} noValidate>
        {/* 1. Basic Information */}
        <section className="va-form-section">
          <div className="va-form-section-grid">
            <div className="va-form-section-aside">
              <h3>Basic Information</h3>
              <p>
                Store identity, logo mark, and primary contact lines displayed on the
                storefront header, footer, and contact page.
              </p>
            </div>

            {isEditing ? (
              <div className="va-form-grid">
                <div className="va-field va-field-span-2">
                  <label htmlFor="pharm-name" className="va-label">
                    Pharmacy Name <span className="va-required">*</span>
                  </label>
                  <input
                    id="pharm-name"
                    className={`va-input${errors.name ? ' is-invalid' : ''}`}
                    value={draft.pharmacy.name}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        pharmacy: { ...prev.pharmacy, name: e.target.value },
                      }))
                    }
                  />
                  {errors.name && <span className="va-error">{errors.name}</span>}
                </div>

                <div className="va-field-span-2">
                  <ImageUploader
                    label="Pharmacy Logo"
                    value={draft.pharmacy.logoUrl}
                    clearLabel="Use Default Leaf Mark"
                    onChange={(dataUrl) =>
                      setDraft((prev) => ({
                        ...prev,
                        pharmacy: { ...prev.pharmacy, logoUrl: dataUrl },
                      }))
                    }
                    onClear={() =>
                      setDraft((prev) => ({
                        ...prev,
                        pharmacy: { ...prev.pharmacy, logoUrl: undefined },
                      }))
                    }
                  />
                </div>

                <div className="va-field">
                  <label htmlFor="pharm-phone" className="va-label">
                    Contact Number <span className="va-required">*</span>
                  </label>
                  <input
                    id="pharm-phone"
                    type="tel"
                    className={`va-input${errors.phone ? ' is-invalid' : ''}`}
                    value={draft.contact.phoneDisplay}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, phoneDisplay: e.target.value },
                      }))
                    }
                  />
                  {errors.phone && <span className="va-error">{errors.phone}</span>}
                </div>

                <div className="va-field">
                  <label htmlFor="pharm-email" className="va-label">
                    Email Address <span className="va-required">*</span>
                  </label>
                  <input
                    id="pharm-email"
                    type="email"
                    className={`va-input${errors.email ? ' is-invalid' : ''}`}
                    value={draft.contact.email}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, email: e.target.value },
                      }))
                    }
                  />
                  {errors.email && <span className="va-error">{errors.email}</span>}
                </div>

                <div className="va-field va-field-span-2">
                  <label htmlFor="pharm-tagline" className="va-label">
                    Tagline / Premises Description
                  </label>
                  <input
                    id="pharm-tagline"
                    className="va-input"
                    value={draft.pharmacy.tagline}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        pharmacy: { ...prev.pharmacy, tagline: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            ) : (
              <dl className="va-kv-grid">
                <div className="va-kv-item">
                  <dt>Pharmacy Name</dt>
                  <dd>{pharmacy.name}</dd>
                </div>
                <div className="va-kv-item">
                  <dt>Pharmacy Logo</dt>
                  <dd>
                    {pharmacy.logoUrl ? (
                      <div className="va-flex-row">
                        <img
                          src={pharmacy.logoUrl}
                          alt={pharmacy.name}
                          style={{
                            width: 36,
                            height: 36,
                            objectFit: 'cover',
                            border: '1px solid var(--va-border-strong)',
                          }}
                        />
                        <span>Custom logo uploaded</span>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--va-muted)' }}>
                        Default Vana botanical mark
                      </span>
                    )}
                  </dd>
                </div>
                <div className="va-kv-item">
                  <dt>Contact Number</dt>
                  <dd className="va-tabular">{contact.phoneDisplay}</dd>
                </div>
                <div className="va-kv-item">
                  <dt>Email Address</dt>
                  <dd>{contact.email}</dd>
                </div>
              </dl>
            )}
          </div>
        </section>

        {/* 2. Licence Information */}
        <section className="va-form-section">
          <div className="va-form-section-grid">
            <div className="va-form-section-aside">
              <h3>Licence Information</h3>
              <p>
                Retail drug licence numbers, holder name, and validity period shown on the
                public compliance page.
              </p>
            </div>

            {isEditing ? (
              <div>
                <div className="va-form-grid" style={{ marginBottom: '1rem' }}>
                  <div className="va-field va-field-span-2">
                    <label htmlFor="pharm-holder" className="va-label">
                      Licence Holder Name <span className="va-required">*</span>
                    </label>
                    <input
                      id="pharm-holder"
                      className={`va-input${errors.licenceHolderName ? ' is-invalid' : ''}`}
                      value={draft.pharmacy.licenceHolderName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          pharmacy: {
                            ...prev.pharmacy,
                            licenceHolderName: e.target.value,
                          },
                        }))
                      }
                    />
                    {errors.licenceHolderName && (
                      <span className="va-error">{errors.licenceHolderName}</span>
                    )}
                  </div>
                </div>

                {draft.pharmacy.drugLicences.map((lic, idx) => (
                  <div key={idx} className="va-licence-entry">
                    <div className="va-flex-between" style={{ marginBottom: '0.75rem' }}>
                      <strong
                        style={{
                          fontSize: '0.76rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.09em',
                          color: 'var(--va-olive)',
                        }}
                      >
                        Licence Entry #{idx + 1}
                      </strong>
                      {draft.pharmacy.drugLicences.length > 1 && (
                        <button
                          type="button"
                          className="va-btn va-btn-danger-outline va-btn-sm"
                          onClick={() => removeLicenceRow(idx)}
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="va-form-grid">
                      <div className="va-field">
                        <label className="va-label">Form Code</label>
                        <input
                          className="va-input"
                          placeholder="e.g. Form 20"
                          value={lic.form}
                          onChange={(e) => updateLicence(idx, { form: e.target.value })}
                        />
                      </div>
                      <div className="va-field">
                        <label className="va-label">
                          Drug Licence Number <span className="va-required">*</span>
                        </label>
                        <input
                          className={`va-input${errors[`licence_num_${idx}`] ? ' is-invalid' : ''}`}
                          value={lic.number}
                          onChange={(e) => updateLicence(idx, { number: e.target.value })}
                        />
                        {errors[`licence_num_${idx}`] && (
                          <span className="va-error">{errors[`licence_num_${idx}`]}</span>
                        )}
                      </div>
                      <div className="va-field">
                        <label className="va-label">
                          Licence Type <span className="va-required">*</span>
                        </label>
                        <input
                          className={`va-input${errors[`licence_type_${idx}`] ? ' is-invalid' : ''}`}
                          value={lic.type}
                          onChange={(e) => updateLicence(idx, { type: e.target.value })}
                        />
                        {errors[`licence_type_${idx}`] && (
                          <span className="va-error">{errors[`licence_type_${idx}`]}</span>
                        )}
                      </div>
                      <div className="va-field">
                        <label className="va-label">Validity Date</label>
                        <input
                          className="va-input"
                          placeholder="e.g. 31 Dec 2029"
                          value={lic.validUntil}
                          onChange={(e) => updateLicence(idx, { validUntil: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  className="va-btn va-btn-secondary va-btn-sm"
                  style={{ marginTop: '0.5rem' }}
                  onClick={addLicenceRow}
                >
                  <Plus size={14} />
                  Add Licence Form
                </button>
              </div>
            ) : (
              <div>
                <dl className="va-kv-grid" style={{ marginBottom: '1rem' }}>
                  <div className="va-kv-item is-span-2">
                    <dt>Licence Holder Name</dt>
                    <dd>{pharmacy.licenceHolderName}</dd>
                  </div>
                </dl>

                {pharmacy.drugLicences.map((lic, idx) => (
                  <div key={`${lic.form}-${idx}`} className="va-licence-entry">
                    <dl className="va-kv-grid">
                      <div className="va-kv-item">
                        <dt>Form / Licence Type</dt>
                        <dd>
                          <strong>{lic.form || 'Licence'}</strong> — {lic.type}
                        </dd>
                      </div>
                      <div className="va-kv-item">
                        <dt>Drug Licence Number</dt>
                        <dd className="va-tabular">{lic.number}</dd>
                      </div>
                      <div className="va-kv-item">
                        <dt>Validity</dt>
                        <dd>{lic.validUntil || 'Not specified'}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 3. Address Information */}
        <section className="va-form-section">
          <div className="va-form-section-grid">
            <div className="va-form-section-aside">
              <h3>Address Information</h3>
              <p>
                Licensed premises location printed in the footer, About page, Licence
                page, and Contact map card.
              </p>
            </div>

            {isEditing ? (
              <div className="va-form-grid">
                <div className="va-field va-field-span-2">
                  <label htmlFor="addr-line1" className="va-label">
                    Complete Address (Line 1) <span className="va-required">*</span>
                  </label>
                  <input
                    id="addr-line1"
                    className={`va-input${errors.line1 ? ' is-invalid' : ''}`}
                    value={draft.pharmacy.premisesAddress.line1}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        pharmacy: {
                          ...prev.pharmacy,
                          premisesAddress: {
                            ...prev.pharmacy.premisesAddress,
                            line1: e.target.value,
                          },
                        },
                      }))
                    }
                  />
                  {errors.line1 && <span className="va-error">{errors.line1}</span>}
                </div>

                <div className="va-field va-field-span-2">
                  <label htmlFor="addr-line2" className="va-label">
                    Area / Landmark (Line 2)
                  </label>
                  <input
                    id="addr-line2"
                    className="va-input"
                    value={draft.pharmacy.premisesAddress.line2}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        pharmacy: {
                          ...prev.pharmacy,
                          premisesAddress: {
                            ...prev.pharmacy.premisesAddress,
                            line2: e.target.value,
                          },
                        },
                      }))
                    }
                  />
                </div>

                <div className="va-field">
                  <label htmlFor="addr-city" className="va-label">
                    City <span className="va-required">*</span>
                  </label>
                  <input
                    id="addr-city"
                    className={`va-input${errors.city ? ' is-invalid' : ''}`}
                    value={draft.pharmacy.premisesAddress.city}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        pharmacy: {
                          ...prev.pharmacy,
                          premisesAddress: {
                            ...prev.pharmacy.premisesAddress,
                            city: e.target.value,
                          },
                        },
                      }))
                    }
                  />
                  {errors.city && <span className="va-error">{errors.city}</span>}
                </div>

                <div className="va-field">
                  <label htmlFor="addr-state" className="va-label">
                    State <span className="va-required">*</span>
                  </label>
                  <input
                    id="addr-state"
                    className={`va-input${errors.state ? ' is-invalid' : ''}`}
                    value={draft.pharmacy.premisesAddress.state}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        pharmacy: {
                          ...prev.pharmacy,
                          premisesAddress: {
                            ...prev.pharmacy.premisesAddress,
                            state: e.target.value,
                          },
                        },
                      }))
                    }
                  />
                  {errors.state && <span className="va-error">{errors.state}</span>}
                </div>

                <div className="va-field">
                  <label htmlFor="addr-pin" className="va-label">
                    Pincode <span className="va-required">*</span>
                  </label>
                  <input
                    id="addr-pin"
                    className={`va-input${errors.pincode ? ' is-invalid' : ''}`}
                    maxLength={6}
                    value={draft.pharmacy.premisesAddress.pincode}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        pharmacy: {
                          ...prev.pharmacy,
                          premisesAddress: {
                            ...prev.pharmacy.premisesAddress,
                            pincode: e.target.value.replace(/\D/g, ''),
                          },
                        },
                      }))
                    }
                  />
                  {errors.pincode && <span className="va-error">{errors.pincode}</span>}
                </div>
              </div>
            ) : (
              <dl className="va-kv-grid">
                <div className="va-kv-item is-span-2">
                  <dt>Complete Address</dt>
                  <dd>{formatAddressString(pharmacy)}</dd>
                </div>
                <div className="va-kv-item">
                  <dt>City</dt>
                  <dd>{pharmacy.premisesAddress.city}</dd>
                </div>
                <div className="va-kv-item">
                  <dt>State</dt>
                  <dd>{pharmacy.premisesAddress.state}</dd>
                </div>
                <div className="va-kv-item">
                  <dt>Pincode</dt>
                  <dd className="va-tabular">{pharmacy.premisesAddress.pincode}</dd>
                </div>
              </dl>
            )}
          </div>
        </section>

        {isEditing && (
          <div
            className="va-dialog-foot"
            style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}
          >
            <span style={{ fontSize: '0.78rem', color: 'var(--va-muted)' }}>
              Changes sync immediately to all public preview screens.
            </span>
            <div className="va-flex-row">
              <button type="button" className="va-btn va-btn-secondary" onClick={cancelEditing}>
                Cancel Changes
              </button>
              <button type="submit" className="va-btn va-btn-primary">
                Save Changes
              </button>
            </div>
          </div>
        )}
      </form>

      <AdminDrawer
        open={showPreview}
        title="Public Website Preview"
        subtitle="Live rendering of your pharmacy information using shared state."
        onClose={() => setShowPreview(false)}
        footer={
          <>
            <Link to="/contact" className="va-btn va-btn-secondary">
              <ExternalLink size={14} />
              Open Contact Page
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
        <PharmacyPublicPreview pharmacy={activePharmacy} contact={activeContact} />
      </AdminDrawer>
    </div>
  );
}
