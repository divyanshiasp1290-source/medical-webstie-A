import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, PHARMACY_INFO } from '../config/pharmacy';
import { LogoMark } from './LogoMark';

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const primaryNavItems = NAV_ITEMS.filter((item) => item.to !== '/contact');

  return (
    <>
      <header className={`site-header${isScrolled ? ' is-scrolled' : ''}`}>
        <div className="container header-inner">
          <Link to="/" className="brand-link" aria-label={PHARMACY_INFO.name}>
            <LogoMark />
            <span className="brand-text">
              <span className="brand-name">{PHARMACY_INFO.shortName}</span>
              <span className="brand-sub">Medical Store</span>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {primaryNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <NavLink
              to="/contact"
              className="btn btn-primary btn-sm btn-contact-desktop"
            >
              Contact Us
            </NavLink>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMobileOpen((open) => !open)}
            >
              {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <nav
        id="mobile-navigation"
        className={`mobile-nav-panel${isMobileOpen ? ' is-open' : ''}`}
        aria-label="Mobile navigation"
      >
        {primaryNavItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
        <NavLink to="/contact" className="btn btn-primary mobile-nav-cta">
          Contact Us
        </NavLink>
      </nav>
    </>
  );
}
