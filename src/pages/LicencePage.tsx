import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Globe,
  Phone,
  ShieldCheck,
  ThermometerSnowflake,
} from 'lucide-react';
import { BotanicalWatermark } from '../components/BotanicalWatermark';
import { PageHeader } from '../components/PageHeader';
import {
  COMPLIANCE_CHECKLIST,
  SITE_MEDIA,
} from '../config/pharmacy';
import { useAdminStore } from '../context/AdminStoreContext';
import { formatAddressString } from '../admin/utils';

export function LicencePage() {
  const {
    pharmacy: PHARMACY_INFO,
    primaryPharmacist: PHARMACIST_PROFILE,
    contact: STORE_CONTACT,
  } = useAdminStore();
  const fullAddress = formatAddressString(PHARMACY_INFO);

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Compliance"
        title="Licence & Pharmacist"
        intro="Retail drug licence information and registered pharmacist details for transparency."
        imageUrl={SITE_MEDIA.dispensingImage}
        imageAlt={SITE_MEDIA.dispensingAlt}
        aside={<strong>Demo Placeholders</strong>}
      />

      {/* Primary Balanced Two-Column Compliance Cards */}
      <section className="band band-bg">
        <div className="container">
          <div className="credentials-grid">
            {/* Drug Licence Card */}
            <article className="surface-card credential-card">
              <div className="credential-card-head">
                <BotanicalWatermark className="card-head-watermark" />
                <div className="credential-head-row">
                  <div>
                    <span className="credential-card-label">
                      Drug Licence Information
                    </span>
                    <h2 className="credential-card-title">{PHARMACY_INFO.name}</h2>
                  </div>
                  <span className="credential-head-icon" aria-hidden="true">
                    <ShieldCheck size={22} strokeWidth={1.8} />
                  </span>
                </div>
              </div>

              <div className="credential-card-body">
                <div className="licence-block-group">
                  <span className="detail-group-title">
                    <FileCheck2 size={15} aria-hidden="true" />
                    Drug Licence Numbers (Demo Placeholders)
                  </span>

                  <div className="licence-cards-row">
                    {PHARMACY_INFO.drugLicences.map((licence) => (
                      <div key={licence.form} className="licence-entry">
                        <span className="licence-form-tag">{licence.form}</span>
                        <span className="licence-type">{licence.type}</span>
                        <span className="licence-num">{licence.number}</span>
                        <span className="licence-validity">
                          Validity: {licence.validUntil}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <dl className="credential-kv-list">
                  <div className="credential-kv-row">
                    <dt className="detail-label">Licence Holder</dt>
                    <dd className="detail-value">{PHARMACY_INFO.licenceHolderName}</dd>
                  </div>

                  <div className="credential-kv-row">
                    <dt className="detail-label">Licence Type</dt>
                    <dd className="detail-value">
                      Retail Sale Drug Licence (Forms 20 &amp; 21)
                    </dd>
                  </div>

                  <div className="credential-kv-row">
                    <dt className="detail-label">Licensed Premises</dt>
                    <dd className="detail-value">{fullAddress}</dd>
                  </div>
                </dl>

                {PHARMACY_INFO.isDemoData && (
                  <p className="demo-footnote">
                    Demo placeholders shown above. Replace with actual licence numbers,
                    holder name, validity dates, and premises address before publishing.
                  </p>
                )}
              </div>
            </article>

            {/* Registered Pharmacist Card */}
            <article className="surface-card credential-card">
              <div className="credential-card-head is-primary">
                <BotanicalWatermark className="card-head-watermark" />
                <div className="credential-head-row">
                  <div>
                    <span className="credential-card-label">Registered Pharmacist</span>
                    <h2 className="credential-card-title">Supervising Pharmacist</h2>
                  </div>
                  <span className="credential-head-icon" aria-hidden="true">
                    <ClipboardCheck size={22} strokeWidth={1.8} />
                  </span>
                </div>
              </div>

              <div className="credential-card-body">
                <div className="pharmacist-body">
                  <div className="pharmacist-photo-wrap is-arch">
                    <img
                      src={PHARMACIST_PROFILE.photoUrl}
                      alt={PHARMACIST_PROFILE.photoAlt}
                      width={340}
                      height={382}
                      loading="eager"
                    />
                  </div>

                  <div className="pharmacist-info">
                    <div>
                      <h3 className="pharmacist-name">
                        {PHARMACIST_PROFILE.fullName}, {PHARMACIST_PROFILE.qualification}
                      </h3>
                      <p className="pharmacist-role">{PHARMACIST_PROFILE.role}</p>
                      <p className="pharmacist-summary">{PHARMACIST_PROFILE.summary}</p>
                    </div>
                  </div>
                </div>

                <div className="pharmacist-reg-grid">
                  <div className="licence-entry">
                    <span className="detail-label">Registration Number</span>
                    <span className="licence-num">
                      {PHARMACIST_PROFILE.registrationNumber}
                    </span>
                  </div>
                  <div className="licence-entry">
                    <span className="detail-label">Registration Authority</span>
                    <span className="detail-value">
                      {PHARMACIST_PROFILE.registrationAuthority}
                    </span>
                  </div>
                </div>

                <div className="pharmacist-meta-list">
                  <div className="pharmacist-meta-row">
                    <span className="pharmacist-meta-label">
                      <Clock size={15} aria-hidden="true" />
                      Counter Availability
                    </span>
                    <span className="detail-value">
                      {PHARMACIST_PROFILE.counterHours}
                    </span>
                  </div>
                  <div className="pharmacist-meta-row">
                    <span className="pharmacist-meta-label">
                      <Globe size={15} aria-hidden="true" />
                      Languages Spoken
                    </span>
                    <span className="detail-value">
                      {PHARMACIST_PROFILE.languages.join(' · ')}
                    </span>
                  </div>
                </div>

                <div className="pharmacist-actions">
                  <a
                    href={`tel:${STORE_CONTACT.phoneHref}`}
                    className="btn btn-secondary btn-sm"
                  >
                    <Phone size={15} aria-hidden="true" />
                    Call Counter
                  </a>
                  <Link to="/contact" className="btn btn-primary btn-sm">
                    Contact Store
                  </Link>
                </div>

                {PHARMACIST_PROFILE.isDemoData && (
                  <p className="demo-footnote">
                    Demo profile and portrait placeholder. Update with actual pharmacist
                    photo, full name, and Pharmacy Council registration details.
                  </p>
                )}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Regulatory Practices & Checklist Band */}
      <section className="band band-sage has-watermark">
        <BotanicalWatermark className="sage-watermark" />
        <div className="container">
          <div className="compliance-checklist-layout">
            <div>
              <span className="section-eyebrow">Store Standards</span>
              <h2 className="section-title">Premises &amp; Dispensing Checklist</h2>
              <p className="section-subtitle">
                Everyday compliance practices followed at the pharmacy premises. No
                government logos or approval seals are implied on this demo page.
              </p>
            </div>

            <ul className="checklist-grid">
              {COMPLIANCE_CHECKLIST.map((item) => (
                <li key={item} className="checklist-card">
                  <CheckCircle2
                    size={19}
                    className="checklist-icon"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Clean Notice Band */}
      <section className="band band-white band-tight">
        <div className="container compliance-cards-3">
          <div className="notice-pillar">
            <FileCheck2 size={20} className="notice-icon" aria-hidden="true" />
            <h3>Counter Display</h3>
            <p>
              Original drug licence and pharmacist registration certificates are kept on
              display inside the store premises.
            </p>
          </div>
          <div className="notice-pillar">
            <ClipboardCheck size={20} className="notice-icon" aria-hidden="true" />
            <h3>Prescription Protocol</h3>
            <p>
              Schedule H and H1 medicines are dispensed strictly against a valid doctor’s
              prescription.
            </p>
          </div>
          <div className="notice-pillar">
            <ThermometerSnowflake size={20} className="notice-icon" aria-hidden="true" />
            <h3>Safe Storage</h3>
            <p>
              Temperature-sensitive medicines are maintained under manufacturer-specified
              refrigeration guidelines.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
