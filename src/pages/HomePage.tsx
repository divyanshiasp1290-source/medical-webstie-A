import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Globe, MessageCircle, ShieldCheck } from 'lucide-react';
import { BotanicalWatermark } from '../components/BotanicalWatermark';
import { MedicineCard } from '../components/MedicineCard';
import { SITE_MEDIA } from '../config/pharmacy';
import { useAdminStore } from '../context/AdminStoreContext';
import { buildWhatsAppUrl } from '../utils/format';

export function HomePage() {
  const { pharmacy, contact, primaryPharmacist, medicines } = useAdminStore();
  const PHARMACY_INFO = pharmacy;
  const STORE_CONTACT = contact;
  const PHARMACIST_PROFILE = primaryPharmacist;
  const featuredList = medicines.filter((item) => item.featured);
  const featuredMedicines = (featuredList.length > 0 ? featuredList : medicines).slice(0, 4);
  const whatsappHref = buildWhatsAppUrl(
    STORE_CONTACT.whatsappNumber,
    STORE_CONTACT.whatsappMessage
  );

  return (
    <div className="page-enter">
      {/* 1. Full-Bleed Photographic Organic Green Hero */}
      <section className="hero-banner">
        <img
          src={SITE_MEDIA.heroBanner}
          alt={SITE_MEDIA.heroBannerAlt}
          className="hero-bg-img"
          loading="eager"
        />
        <div className="hero-bg-scrim" aria-hidden="true" />

        <div className="container hero-layout">
          <div className="hero-banner-content">
            <span className="hero-eyebrow">{PHARMACY_INFO.foundedNote}</span>
            <h1 className="hero-title">Your Trusted Neighbourhood Pharmacy</h1>
            <p className="hero-description">
              Genuine medicines, transparent weekly stock updates, and attentive
              guidance from a licensed local pharmacy.
            </p>

            <div className="hero-actions">
              <Link to="/medicines" className="btn btn-white">
                Explore Medicines
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn btn-ghost-light">
                Contact Store
              </Link>
            </div>
          </div>

          <aside className="hero-glass-note" aria-label="Dispensing standard">
            <span className="hero-glass-label">Our Commitment</span>
            <p className="hero-glass-text">
              Authorised sourcing, proper cold-chain storage, and clear counter guidance.
            </p>
          </aside>
        </div>
      </section>

      {/* 2. Floating Compact Pharmacy Highlights Card Strip */}
      <section className="info-strip-wrapper" aria-label="Pharmacy highlights">
        <div className="container">
          <div className="info-strip-card">
            <div className="info-strip-item">
              <span className="info-strip-label">Drug Licence</span>
              <span className="info-strip-value">
                {PHARMACY_INFO.drugLicences.map((item) => item.form).join(' & ')}
              </span>
              <span className="info-strip-sub">Demo placeholder details</span>
            </div>

            <div className="info-strip-item">
              <span className="info-strip-label">Registered Pharmacist</span>
              <span className="info-strip-value">
                {PHARMACIST_PROFILE.fullName}, {PHARMACIST_PROFILE.qualification}
              </span>
              <span className="info-strip-sub">{PHARMACIST_PROFILE.role}</span>
            </div>

            <div className="info-strip-item">
              <span className="info-strip-label">Premises Location</span>
              <span className="info-strip-value">
                {PHARMACY_INFO.premisesAddress.city}, {PHARMACY_INFO.premisesAddress.state}
              </span>
              <span className="info-strip-sub">
                {PHARMACY_INFO.premisesAddress.line1}
              </span>
            </div>

            <div>
              <Link to="/licence" className="inline-link">
                View licence details
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Medicines (4 items) */}
      <section className="band band-bg">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Medicine Catalogue</span>
              <h2 className="section-title">Featured Medicines</h2>
              <p className="section-subtitle">
                Sample stocked essentials with indicative MRP in INR and availability
                status.
              </p>
            </div>
            <Link to="/medicines" className="inline-link">
              View all medicines
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="medicines-grid-4">
            {featuredMedicines.map((medicine) => (
              <MedicineCard key={medicine.id} medicine={medicine} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Rich Sage Editorial Pharmacy Introduction */}
      <section className="band band-sage has-watermark">
        <BotanicalWatermark className="sage-watermark" />
        <div className="container editorial-split">
          <div className="editorial-image-wrap">
            <div className="editorial-image-frame">
              <img
                src={SITE_MEDIA.dispensingImage}
                alt={SITE_MEDIA.dispensingAlt}
                width={900}
                height={675}
                loading="lazy"
              />
            </div>
          </div>

          <div className="editorial-copy">
            <span className="section-eyebrow">About Our Store</span>
            <h2 className="section-title">Built around careful, honest pharmacy care</h2>
            <p className="lead">{PHARMACY_INFO.aboutSummary}</p>
            <p>{PHARMACY_INFO.aboutDetails}</p>
            <div className="editorial-highlights">
              <span>Authorised Distributors</span>
              <span>Temperature-Controlled Storage</span>
            </div>
            <Link to="/about" className="inline-link">
              About our pharmacy
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Pharmacist Showcase Editorial Split Card */}
      <section className="band band-bg">
        <div className="container">
          <div className="pharmacist-showcase">
            <div className="pharmacist-showcase-visual">
              <BotanicalWatermark className="pharmacist-panel-watermark" />
              <div className="pharmacist-portrait-card">
                <img
                  src={PHARMACIST_PROFILE.photoUrl}
                  alt={PHARMACIST_PROFILE.photoAlt}
                  width={460}
                  height={540}
                  loading="lazy"
                />
                <div className="pharmacist-portrait-badge">
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>Verified Dispensing Lead</span>
                </div>
              </div>
            </div>

            <div className="pharmacist-showcase-content">
              <div className="pharmacist-showcase-top">
                <span className="pharmacist-role-pill">{PHARMACIST_PROFILE.role}</span>
                <span className="pharmacist-counter-tag">
                  <span className="pharmacist-live-dot" aria-hidden="true" />
                  Counter Supervision
                </span>
              </div>

              <div className="pharmacist-name-row">
                <h2 className="pharmacist-showcase-name">{PHARMACIST_PROFILE.fullName}</h2>
                <span className="pharmacist-qual-badge">{PHARMACIST_PROFILE.qualification}</span>
              </div>

              <p className="pharmacist-showcase-summary">{PHARMACIST_PROFILE.summary}</p>

              <div className="pharmacist-meta-grid">
                <div className="pharmacist-meta-item pharmacist-meta-wide">
                  <span className="pharmacist-meta-label">
                    <ShieldCheck size={14} aria-hidden="true" />
                    Registration No.
                  </span>
                  <strong className="pharmacist-meta-value">
                    {PHARMACIST_PROFILE.registrationNumber}
                  </strong>
                  <span className="pharmacist-meta-sub">
                    {PHARMACIST_PROFILE.registrationAuthority}
                  </span>
                </div>

                <div className="pharmacist-meta-item">
                  <span className="pharmacist-meta-label">
                    <Clock size={14} aria-hidden="true" />
                    Counter Hours
                  </span>
                  <strong className="pharmacist-meta-value">
                    {PHARMACIST_PROFILE.counterHours}
                  </strong>
                </div>

                <div className="pharmacist-meta-item">
                  <span className="pharmacist-meta-label">
                    <Globe size={14} aria-hidden="true" />
                    Languages
                  </span>
                  <div className="pharmacist-lang-list">
                    {PHARMACIST_PROFILE.languages.map((lang) => (
                      <span key={lang} className="pharmacist-lang-chip">
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pharmacist-showcase-actions">
                <Link to="/licence" className="btn btn-primary">
                  Licence &amp; Pharmacist
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/contact" className="inline-link">
                  Visit Store Counter
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Deep Forest Contact CTA Band */}
      <section className="band band-forest has-watermark">
        <BotanicalWatermark className="cta-watermark-left" />
        <BotanicalWatermark className="cta-watermark-right" />
        <div className="container cta-band-inner">
          <div>
            <h2 className="cta-band-title">Need to check medicine availability?</h2>
            <p className="cta-band-subtitle">
              Call our counter or message us on WhatsApp before visiting the store.
            </p>
          </div>

          <div className="cta-band-actions">
            <Link to="/contact" className="btn btn-white">
              Contact Store
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost-light"
            >
              <MessageCircle size={18} aria-hidden="true" />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
