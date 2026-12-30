import { Link } from 'react-router-dom';
import { BotanicalWatermark } from './BotanicalWatermark';
import { NAV_ITEMS } from '../config/pharmacy';
import { useAdminStore } from '../context/AdminStoreContext';
import { LogoMark } from './LogoMark';

export function Footer() {
  const { pharmacy, contact } = useAdminStore();
  const { premisesAddress } = pharmacy;
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <BotanicalWatermark className="footer-watermark" />
      <div className="container footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand-link" aria-label={pharmacy.name}>
              {pharmacy.logoUrl ? (
                <span className="brand-mark" aria-hidden="true">
                  <img
                    src={pharmacy.logoUrl}
                    alt=""
                    width={44}
                    height={44}
                    style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 12 }}
                  />
                </span>
              ) : (
                <LogoMark />
              )}
              <span className="brand-text">
                <span className="brand-name">{pharmacy.shortName}</span>
                <span className="brand-sub">Medical Store</span>
              </span>
            </Link>
            <p className="footer-address">
              {premisesAddress.line1}, {premisesAddress.city}, {premisesAddress.state}{' '}
              {premisesAddress.pincode}
            </p>
          </div>

          <div>
            <h2 className="footer-heading">Navigation</h2>
            <nav className="footer-nav" aria-label="Footer navigation">
              {NAV_ITEMS.map((item) => (
                <Link key={item.to} to={item.to}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h2 className="footer-heading">Store Details</h2>
            <div className="footer-contact-list">
              <a href={`tel:${contact.phoneHref}`}>{contact.phoneDisplay}</a>
              {contact.openingHours.map((entry) => (
                <span key={entry.days}>
                  {entry.days}: {entry.hours}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {year} {pharmacy.name}. All rights reserved.
          </p>
          <p>Informational preview website · Demo placeholders in use.</p>
        </div>
      </div>
    </footer>
  );
}
