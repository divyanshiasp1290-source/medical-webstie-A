import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  ClipboardList,
  IndianRupee,
  MessageSquareText,
  MessagesSquare,
  PackageCheck,
  PhoneCall,
  Pill,
  Repeat2,
  Search,
  ThermometerSnowflake,
} from 'lucide-react';
import { BotanicalWatermark } from '../components/BotanicalWatermark';
import { PageHeader } from '../components/PageHeader';
import {
  COUNTER_STEPS,
  PHARMACY_PILLARS,
  PHARMACY_SERVICES,
  SITE_MEDIA,
} from '../config/pharmacy';
import { useAdminStore } from '../context/AdminStoreContext';

const PILLAR_ICONS = [
  PackageCheck,
  ThermometerSnowflake,
  MessageSquareText,
  IndianRupee,
];

const STEP_ICONS = [Search, PhoneCall, PackageCheck];

const SERVICE_ICONS = [
  ClipboardList,
  Pill,
  Repeat2,
  ThermometerSnowflake,
  CalendarCheck2,
  MessagesSquare,
];

export function AboutPage() {
  const { pharmacy: PHARMACY_INFO, primaryPharmacist: PHARMACIST_PROFILE } = useAdminStore();
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Our Pharmacy"
        title="About Us"
        intro="Dependable neighbourhood pharmacy service focused on genuine medicines, proper storage, and clear guidance."
        imageUrl={SITE_MEDIA.heroBanner}
        imageAlt={SITE_MEDIA.heroBannerAlt}
      />

      {/* 1. Store Introduction + Arch Editorial Image */}
      <section className="band band-bg">
        <div className="container editorial-split">
          <div className="editorial-copy">
            <span className="section-eyebrow">Who We Are</span>
            <h2 className="section-title">{PHARMACY_INFO.name}</h2>
            <p className="lead">{PHARMACY_INFO.aboutSummary}</p>
            <p>{PHARMACY_INFO.aboutDetails}</p>
            <div className="editorial-actions">
              <Link to="/medicines" className="btn btn-primary btn-sm">
                Explore Medicines
              </Link>
              <Link to="/licence" className="inline-link">
                Licence &amp; Pharmacist
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="editorial-image-wrap">
            <div className="editorial-image-frame is-arch-soft">
              <img
                src={SITE_MEDIA.shelvesImage}
                alt={SITE_MEDIA.shelvesAlt}
                width={900}
                height={675}
                loading="eager"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Upgraded Four Core Pillars */}
      <section className="band band-white">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Our Standards</span>
              <h2 className="section-title">What You Can Expect</h2>
              <p className="section-subtitle">
                Everyday retail pharmacy practices followed at our store counter.
              </p>
            </div>
          </div>

          <div className="pillars-grid">
            {PHARMACY_PILLARS.map((pillar, index) => {
              const Icon = PILLAR_ICONS[index] ?? PackageCheck;
              return (
                <article key={pillar.title} className="pillar-card">
                  <div className="pillar-card-top">
                    <span className="pillar-icon-wrap" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.9} />
                    </span>
                    <span className="pillar-index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="pillar-title">{pillar.title}</h3>
                  <p className="pillar-text">{pillar.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Services Offered on Lush Sage Band */}
      <section className="band band-sage has-watermark">
        <BotanicalWatermark className="sage-watermark" />
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">What We Provide</span>
              <h2 className="section-title">Pharmacy Services</h2>
              <p className="section-subtitle">
                Practical retail pharmacy services provided at our store counter.
              </p>
            </div>
          </div>

          <div className="services-grid">
            {PHARMACY_SERVICES.map((service, index) => {
              const Icon = SERVICE_ICONS[index] ?? ClipboardList;
              return (
                <article key={service.title} className="service-tile">
                  <span className="service-tile-icon" aria-hidden="true">
                    <Icon size={24} strokeWidth={1.7} />
                  </span>
                  <div className="service-tile-body">
                    <div className="service-tile-head">
                      <h3 className="service-tile-title">{service.title}</h3>
                      <span className="service-tile-num" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="service-tile-text">{service.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Store Profile + Dispensing Image */}
      <section className="band band-white">
        <div className="container about-profile-split">
          <div className="about-profile-photo">
            <img
              src={SITE_MEDIA.dispensingImage}
              alt={SITE_MEDIA.dispensingAlt}
              width={720}
              height={540}
              loading="lazy"
            />
          </div>

          <div>
            <span className="section-eyebrow">Store Profile</span>
            <h2 className="section-title" style={{ marginBottom: '1rem' }}>
              Pharmacy Information
            </h2>
            <p className="section-subtitle" style={{ marginBottom: '1.75rem' }}>
              Key store profile details. Placeholder values are shown until actual
              records are supplied.
            </p>

            <div className="about-kv-list">
              <div className="about-kv-row">
                <span className="detail-label">Store Name</span>
                <span className="detail-value">{PHARMACY_INFO.name}</span>
              </div>
              <div className="about-kv-row">
                <span className="detail-label">Premises Type</span>
                <span className="detail-value">{PHARMACY_INFO.premisesType}</span>
              </div>
              <div className="about-kv-row">
                <span className="detail-label">Licence Holder</span>
                <span className="detail-value">{PHARMACY_INFO.licenceHolderName}</span>
              </div>
              <div className="about-kv-row">
                <span className="detail-label">Registered Pharmacist</span>
                <span className="detail-value">
                  {PHARMACIST_PROFILE.fullName}, {PHARMACIST_PROFILE.qualification}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Redesigned Forest Showcase: How Our Counter Works */}
      <section className="band band-bg">
        <div className="container">
          <div className="process-showcase">
            <BotanicalWatermark className="process-watermark" />

            <div className="process-showcase-head">
              <div>
                <span className="process-eyebrow">Simple Process</span>
                <h2 className="process-showcase-title">How Our Counter Works</h2>
                <p className="process-showcase-sub">
                  Three straightforward steps from checking weekly stock to collecting
                  medicines at our store counter.
                </p>
              </div>
              <Link to="/medicines" className="btn btn-white btn-sm">
                Explore Medicines
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

            <div className="process-track">
              {COUNTER_STEPS.map((item, index) => {
                const Icon = STEP_ICONS[index] ?? PackageCheck;
                return (
                  <article key={item.step} className="process-step-card">
                    <div className="process-step-top">
                      <span className="process-step-icon" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.8} />
                      </span>
                      <span className="process-step-num">{item.step}</span>
                    </div>
                    <h3 className="process-step-title">{item.title}</h3>
                    <p className="process-step-text">{item.description}</p>
                    {index < COUNTER_STEPS.length - 1 && (
                      <span className="process-connector" aria-hidden="true">
                        <ArrowRight size={16} />
                      </span>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
