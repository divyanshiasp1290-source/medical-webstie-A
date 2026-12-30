import { formatINR, formatShortDate } from '../../utils/format';
import { formatAddressString } from '../utils';
import type { AdminMedicine, PharmacistRecord } from '../types';
import type { PharmacyInfo, StoreContact } from '../../types';

export function PharmacyPublicPreview({
  pharmacy,
  contact,
}: {
  pharmacy: PharmacyInfo;
  contact: StoreContact;
}) {
  const fullAddress = formatAddressString(pharmacy);
  return (
    <div className="va-preview-frame">
      <div className="va-preview-banner">
        <div className="va-flex-row" style={{ gap: '0.85rem' }}>
          {pharmacy.logoUrl && (
            <img
              src={pharmacy.logoUrl}
              alt={pharmacy.name}
              style={{
                width: 44,
                height: 44,
                objectFit: 'cover',
                borderRadius: 6,
                border: '1px solid rgba(255,255,255,0.28)',
              }}
            />
          )}
          <div>
            <span
              style={{
                fontSize: '0.62rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#c6d4b3',
                fontWeight: 700,
              }}
            >
              Public Store Preview
            </span>
            <h4>{pharmacy.name || 'Unnamed Pharmacy'}</h4>
            <p>{pharmacy.tagline}</p>
          </div>
        </div>
      </div>

      <div className="va-preview-card">
        <dl className="va-kv-grid">
          <div className="va-kv-item">
            <dt>Contact Number</dt>
            <dd>{contact.phoneDisplay || '—'}</dd>
          </div>
          <div className="va-kv-item">
            <dt>Email Address</dt>
            <dd>{contact.email || '—'}</dd>
          </div>
          <div className="va-kv-item is-span-2">
            <dt>Licensed Premises Address</dt>
            <dd>{fullAddress || '—'}</dd>
          </div>
          <div className="va-kv-item">
            <dt>Licence Holder</dt>
            <dd>{pharmacy.licenceHolderName || '—'}</dd>
          </div>
          <div className="va-kv-item">
            <dt>Registered Forms</dt>
            <dd>
              {pharmacy.drugLicences.length > 0
                ? pharmacy.drugLicences.map((l) => l.form).join(' & ')
                : '—'}
            </dd>
          </div>
        </dl>

        {pharmacy.drugLicences.length > 0 && (
          <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(23,75,50,0.12)', paddingTop: '0.85rem' }}>
            {pharmacy.drugLicences.map((lic, idx) => (
              <div
                key={`${lic.form}-${idx}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  fontSize: '0.8rem',
                  paddingBlock: '0.28rem',
                  flexWrap: 'wrap',
                }}
              >
                <span>
                  <strong style={{ color: '#174b32' }}>{lic.form}</strong> · {lic.type}
                </span>
                <span className="va-tabular" style={{ color: '#455148' }}>
                  {lic.number} ({lic.validUntil})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function PharmacistPublicPreview({ pharmacist }: { pharmacist: PharmacistRecord }) {
  return (
    <div className="va-preview-frame">
      <div className="va-preview-banner">
        <span
          style={{
            fontSize: '0.62rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: '#c6d4b3',
            fontWeight: 700,
          }}
        >
          Licence &amp; Pharmacist Page Preview
        </span>
        <h4>Supervising Pharmacist</h4>
      </div>

      <div className="va-preview-card">
        <div style={{ display: 'flex', gap: '1.1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <img
            src={pharmacist.photoUrl}
            alt={pharmacist.photoAlt}
            style={{
              width: 84,
              height: 100,
              objectFit: 'cover',
              borderRadius: '42px 42px 4px 4px',
              border: '1px solid rgba(23,75,50,0.18)',
            }}
          />
          <div style={{ flex: 1, minWidth: 180 }}>
            <h4
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.18rem',
                color: '#0e3321',
              }}
            >
              {pharmacist.fullName}, {pharmacist.qualification}
            </h4>
            <p style={{ fontSize: '0.82rem', color: '#267447', fontWeight: 600 }}>
              {pharmacist.role}
            </p>
            <p style={{ fontSize: '0.8rem', color: '#58655b', marginTop: 4 }}>
              {pharmacist.summary}
            </p>
          </div>
        </div>

        <dl
          className="va-kv-grid"
          style={{ marginTop: '1rem', borderTop: '1px solid rgba(23,75,50,0.12)', paddingTop: '0.9rem' }}
        >
          <div className="va-kv-item">
            <dt>Registration Number</dt>
            <dd className="va-tabular">{pharmacist.registrationNumber}</dd>
          </div>
          <div className="va-kv-item">
            <dt>Authority</dt>
            <dd>{pharmacist.registrationAuthority}</dd>
          </div>
          <div className="va-kv-item">
            <dt>Counter Hours</dt>
            <dd>{pharmacist.counterHours}</dd>
          </div>
          <div className="va-kv-item">
            <dt>Languages</dt>
            <dd>{pharmacist.languages.join(' · ') || '—'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function MedicinePublicPreview({ medicine }: { medicine: AdminMedicine }) {
  const isAvailable = medicine.stockStatus === 'in_stock';
  return (
    <div className="va-preview-frame">
      <div className="va-preview-card" style={{ maxWidth: 320, margin: '0 auto' }}>
        <div
          style={{
            aspectRatio: '4 / 3',
            overflow: 'hidden',
            marginBottom: '0.85rem',
            background: '#eef3ed',
            border: '1px solid rgba(23,75,50,0.1)',
          }}
        >
          <img
            src={medicine.imageUrl}
            alt={medicine.imageAlt}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <span
          style={{
            fontSize: '0.68rem',
            textTransform: 'uppercase',
            letterSpacing: '0.09em',
            color: '#267447',
            fontWeight: 700,
          }}
        >
          {medicine.category}
        </span>
        <h4
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1rem',
            color: '#1b241d',
            marginTop: 2,
          }}
        >
          {medicine.name}
        </h4>
        <p style={{ fontSize: '0.78rem', color: '#58655b' }}>{medicine.manufacturer}</p>
        <p style={{ fontSize: '0.78rem', color: '#707d73', marginTop: 2 }}>
          {medicine.strength} · {medicine.packSize}
        </p>

        <div
          className="va-flex-between"
          style={{
            marginTop: '0.85rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid rgba(23,75,50,0.12)',
          }}
        >
          <div>
            <span style={{ display: 'block', fontSize: '0.65rem', color: '#707d73' }}>MRP</span>
            <strong className="va-tabular" style={{ color: '#0e3321', fontSize: '1rem' }}>
              {formatINR(medicine.mrp)}
            </strong>
          </div>
          <span className={`va-status ${isAvailable ? 'is-available' : 'is-out'}`}>
            <span className="va-status-dot" />
            {isAvailable ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>
        <p style={{ fontSize: '0.7rem', color: '#707d73', marginTop: 6 }}>
          Updated {formatShortDate(medicine.lastUpdated)}
        </p>
      </div>
    </div>
  );
}
