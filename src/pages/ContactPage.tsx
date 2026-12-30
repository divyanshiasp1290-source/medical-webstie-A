import { MessageCircle, Phone } from 'lucide-react';
import { ContactEnquiryForm } from '../components/ContactEnquiryForm';
import { MapCard } from '../components/MapCard';
import { PageHeader } from '../components/PageHeader';
import { SITE_MEDIA } from '../config/pharmacy';
import { useAdminStore } from '../context/AdminStoreContext';
import { formatAddressString } from '../admin/utils';
import { buildWhatsAppUrl } from '../utils/format';

export function ContactPage() {
  const { pharmacy: PHARMACY_INFO, contact: STORE_CONTACT } = useAdminStore();
  const fullAddress = formatAddressString(PHARMACY_INFO);
  const whatsappHref = buildWhatsAppUrl(
    STORE_CONTACT.whatsappNumber,
    STORE_CONTACT.whatsappMessage
  );

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Get in Touch"
        title="Contact"
        intro="Call the store, reach us on WhatsApp, or send a quick enquiry about medicine availability."
        imageUrl={SITE_MEDIA.botanicalBanner}
        imageAlt={SITE_MEDIA.botanicalBannerAlt}
      />

      <section className="band band-bg">
        <div className="container contact-layout">
          <div className="contact-info-column">
            <h2 className="contact-store-heading">{PHARMACY_INFO.name}</h2>

            <div className="contact-item">
              <span className="contact-item-label">Complete Address</span>
              <p className="contact-item-value">{fullAddress}</p>
            </div>

            <div className="contact-item">
              <span className="contact-item-label">Phone Number</span>
              <a
                href={`tel:${STORE_CONTACT.phoneHref}`}
                className="contact-item-value contact-phone-link"
              >
                {STORE_CONTACT.phoneDisplay}
              </a>
            </div>

            <div className="contact-item">
              <span className="contact-item-label">Opening Hours</span>
              <div className="hours-list">
                {STORE_CONTACT.openingHours.map((entry) => (
                  <div key={entry.days} className="hours-row">
                    <span className="hours-days">{entry.days}</span>
                    <span className="hours-time">{entry.hours}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="contact-actions">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={18} aria-hidden="true" />
                Chat on WhatsApp
              </a>
              <a href={`tel:${STORE_CONTACT.phoneHref}`} className="btn btn-secondary">
                <Phone size={18} aria-hidden="true" />
                Call Store
              </a>
            </div>
          </div>

          <ContactEnquiryForm />
        </div>
      </section>

      <section className="band band-white">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Directions</span>
              <h2 className="section-title">Store Location</h2>
              <p className="section-subtitle">
                Map placeholder ready to be replaced with an embedded Google Maps link.
              </p>
            </div>
          </div>
          <MapCard />
        </div>
      </section>
    </div>
  );
}
