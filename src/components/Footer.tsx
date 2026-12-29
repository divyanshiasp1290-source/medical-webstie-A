import { Link } from 'react-router-dom';
import { BotanicalWatermark } from './BotanicalWatermark';
import { NAV_ITEMS, PHARMACY_INFO, STORE_CONTACT } from '../config/pharmacy';
import { LogoMark } from './LogoMark';

export function Footer() {
  const { premisesAddress } = PHARMACY_INFO;
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <BotanicalWatermark className="footer-watermark" />
      <div className="container footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand-link" aria-label={PHARMACY_INFO.name}>
              <LogoMark />
              <span className="brand-text">
                <span className="brand-name">{PHARMACY_INFO.shortName}</span>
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
              <a href={`tel:${STORE_CONTACT.phoneHref}`}>{STORE_CONTACT.phoneDisplay}</a>
              {STORE_CONTACT.openingHours.map((entry) => (
                <span key={entry.days}>
                  {entry.days}: {entry.hours}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {year} {PHARMACY_INFO.name}. All rights reserved.
          </p>
          <p>Informational preview website · Demo placeholders in use.</p>
        </div>
      </div>
    </footer>
  );
}
