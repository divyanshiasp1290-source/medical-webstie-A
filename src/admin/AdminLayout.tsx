import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  ChevronRight,
  ExternalLink,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  RotateCcw,
  Search,
  UserRoundCheck,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BotanicalWatermark } from '../components/BotanicalWatermark';
import { LogoMark } from '../components/LogoMark';
import { useAdminStore } from '../context/AdminStoreContext';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastContainer } from './components/ToastContainer';
import './admin.css';

interface RouteMeta {
  title: string;
  breadcrumb: string;
  searchPlaceholder?: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/admin': {
    title: 'Overview Ledger',
    breadcrumb: 'Dashboard',
    searchPlaceholder: 'Search catalogue…',
  },
  '/admin/pharmacy': {
    title: 'Pharmacy Profile',
    breadcrumb: 'Pharmacy Profile',
  },
  '/admin/pharmacist': {
    title: 'Pharmacist Management',
    breadcrumb: 'Pharmacist Management',
  },
  '/admin/medicines': {
    title: 'Medicine Catalogue',
    breadcrumb: 'Medicine Catalogue',
    searchPlaceholder: 'Search medicines…',
  },
  '/admin/stock': {
    title: 'Stock Management',
    breadcrumb: 'Stock Management',
    searchPlaceholder: 'Filter stock ledger…',
  },
  '/admin/stock-history': {
    title: 'Stock History',
    breadcrumb: 'Stock History',
    searchPlaceholder: 'Search history…',
  },
};

export function AdminLayout() {
  const {
    pharmacy,
    primaryPharmacist,
    metrics,
    isSignedOut,
    setIsSignedOut,
    resetDemoData,
    pushToast,
  } = useAdminStore();

  const location = useLocation();
  const navigate = useNavigate();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');

  const profileRef = useRef<HTMLDivElement>(null);

  const meta = useMemo<RouteMeta>(() => {
    return ROUTE_META[location.pathname] ?? ROUTE_META['/admin'];
  }, [location.pathname]);

  useEffect(() => {
    setIsMobileOpen(false);
    setIsProfileOpen(false);
    const params = new URLSearchParams(location.search);
    setHeaderSearch(params.get('q') ?? '');
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const attentionCount = metrics.lowStockMedicines + metrics.outOfStockMedicines;

  const navItems = [
    {
      label: 'Dashboard',
      to: '/admin',
      end: true,
      icon: LayoutDashboard,
      group: 'Overview',
    },
    {
      label: 'Pharmacy Profile',
      to: '/admin/pharmacy',
      icon: Building2,
      group: 'Store & Compliance',
    },
    {
      label: 'Pharmacist Management',
      to: '/admin/pharmacist',
      icon: UserRoundCheck,
      group: 'Store & Compliance',
    },
    {
      label: 'Medicine Catalogue',
      to: '/admin/medicines',
      icon: Pill,
      group: 'Inventory',
    },
    {
      label: 'Stock Management',
      to: '/admin/stock',
      icon: ArrowLeftRight,
      badge: attentionCount > 0 ? attentionCount : undefined,
      group: 'Inventory',
    },
    {
      label: 'Stock History',
      to: '/admin/stock-history',
      icon: History,
      group: 'Inventory',
    },
  ];

  const handleHeaderSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = headerSearch.trim();
    const targetPath =
      location.pathname === '/admin/stock' ||
      location.pathname === '/admin/stock-history' ||
      location.pathname === '/admin/medicines'
        ? location.pathname
        : '/admin/medicines';

    if (trimmed) {
      navigate(`${targetPath}?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(targetPath);
    }
  };

  if (isSignedOut) {
    return (
      <div className="vana-admin">
        <div className="va-signout-screen">
          <div className="va-signout-card">
            <div
              className="va-brand-mark-wrap"
              style={{ width: 52, height: 52, margin: '0 auto 1.15rem', background: '#143726' }}
            >
              {pharmacy.logoUrl ? (
                <img src={pharmacy.logoUrl} alt={pharmacy.name} />
              ) : (
                <LogoMark />
              )}
            </div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: '0.45rem' }}>Signed Out</h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--va-muted)', marginBottom: '1.5rem' }}>
              You have exited the {pharmacy.name} administration workspace. This is a
              frontend-only demo session with local state.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <button
                type="button"
                className="va-btn va-btn-primary"
                onClick={() => {
                  setIsSignedOut(false);
                  pushToast('Welcome back to Vana Medical Store Admin.', 'info');
                }}
              >
                Re-enter Admin Panel
              </button>
              <Link to="/" className="va-btn va-btn-secondary">
                Return to Public Storefront
              </Link>
            </div>
          </div>
        </div>
        <ToastContainer />
      </div>
    );
  }

  let lastGroup = '';

  return (
    <div
      className={`vana-admin${isCollapsed ? ' is-collapsed' : ''}${
        isMobileOpen ? ' is-mobile-open' : ''
      }`}
    >
      <div
        className="va-mobile-backdrop"
        aria-hidden="true"
        onClick={() => setIsMobileOpen(false)}
      />

      <aside className="va-sidebar" aria-label="Admin sidebar navigation">
        <BotanicalWatermark className="va-sidebar-watermark" />

        <div className="va-sidebar-brand">
          <div className="va-brand-mark-wrap">
            {pharmacy.logoUrl ? (
              <img src={pharmacy.logoUrl} alt={pharmacy.name} />
            ) : (
              <LogoMark />
            )}
          </div>
          <div className="va-brand-copy">
            <span className="va-brand-title">{pharmacy.shortName}</span>
            <span className="va-brand-sub">Store Ledger</span>
          </div>
          <button
            type="button"
            className="va-sidebar-close-btn"
            aria-label="Close navigation sidebar"
            onClick={() => setIsMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="va-sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const showGroup = item.group !== lastGroup;
            const addDivider = showGroup && lastGroup !== '';
            lastGroup = item.group;

            return (
              <div key={item.to}>
                {showGroup && (
                  <div className={`va-nav-group-label${addDivider ? ' va-nav-divider' : ''}`}>
                    {item.group}
                  </div>
                )}
                <NavLink
                  to={item.to}
                  end={item.end}
                  title={isCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `va-nav-link${isActive ? ' is-active' : ''}`
                  }
                >
                  <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                  <span className="va-nav-label">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="va-nav-count" title="Low & out-of-stock medicines">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </div>
            );
          })}
        </nav>

        <div className="va-sidebar-footer">
          <Link to="/" className="va-sidebar-store-link" title="Open public Vana Medical Store website">
            <ExternalLink size={14} aria-hidden="true" />
            <span className="va-sidebar-footer-text">View Public Store</span>
          </Link>
        </div>
      </aside>

      <div className="va-main-wrap">
        <header className="va-header">
          <div className="va-header-left">
            <button
              type="button"
              className="va-icon-btn va-mobile-menu-trigger"
              aria-label="Open navigation sidebar"
              onClick={() => setIsMobileOpen(true)}
            >
              <Menu size={17} />
            </button>

            <button
              type="button"
              className="va-icon-btn va-desktop-collapse-btn"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => setIsCollapsed((value) => !value)}
            >
              {isCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>

            <div className="va-header-titles">
              <nav className="va-breadcrumbs" aria-label="Breadcrumb">
                <Link to="/admin">Vana Admin</Link>
                {location.pathname !== '/admin' && (
                  <>
                    <ChevronRight size={11} aria-hidden="true" />
                    <span className="is-current">{meta.breadcrumb}</span>
                  </>
                )}
                {location.pathname === '/admin' && (
                  <>
                    <ChevronRight size={11} aria-hidden="true" />
                    <span className="is-current">Dashboard</span>
                  </>
                )}
              </nav>
              <h1 className="va-page-title">{meta.title}</h1>
            </div>
          </div>

          <div className="va-header-right">
            {meta.searchPlaceholder && (
              <form className="va-header-search" onSubmit={handleHeaderSearchSubmit}>
                <Search size={14} aria-hidden="true" />
                <label htmlFor="va-global-search" className="sr-only">
                  {meta.searchPlaceholder}
                </label>
                <input
                  id="va-global-search"
                  type="search"
                  placeholder={meta.searchPlaceholder}
                  value={headerSearch}
                  onChange={(event) => setHeaderSearch(event.target.value)}
                />
                {headerSearch && (
                  <button
                    type="button"
                    className="va-header-search-clear"
                    aria-label="Clear search"
                    onClick={() => {
                      setHeaderSearch('');
                      if (location.search.includes('q=')) {
                        navigate(location.pathname);
                      }
                    }}
                  >
                    <X size={13} />
                  </button>
                )}
              </form>
            )}

            <span className="va-header-divider" aria-hidden="true" />

            <div className="va-profile-wrap" ref={profileRef}>
              <button
                type="button"
                className="va-profile-btn"
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
                onClick={() => setIsProfileOpen((open) => !open)}
              >
                <img
                  src={primaryPharmacist.photoUrl}
                  alt=""
                  className="va-profile-avatar"
                />
                <div className="va-profile-meta">
                  <span className="va-profile-name">{primaryPharmacist.fullName}</span>
                  <span className="va-profile-role">Store Admin</span>
                </div>
              </button>

              {isProfileOpen && (
                <div className="va-profile-menu" role="menu">
                  <div className="va-profile-menu-head">
                    <strong>{primaryPharmacist.fullName}</strong>
                    <span>{primaryPharmacist.registrationNumber}</span>
                  </div>
                  <Link
                    to="/admin/pharmacy"
                    className="va-menu-item"
                    role="menuitem"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <Building2 size={14} />
                    Pharmacy Profile
                  </Link>
                  <Link
                    to="/admin/pharmacist"
                    className="va-menu-item"
                    role="menuitem"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <UserRoundCheck size={14} />
                    Pharmacist Details
                  </Link>
                  <Link
                    to="/"
                    className="va-menu-item"
                    role="menuitem"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <ExternalLink size={14} />
                    Open Public Website
                  </Link>
                  <div className="va-menu-sep" />
                  <button
                    type="button"
                    className="va-menu-item"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(false);
                      setShowResetConfirm(true);
                    }}
                  >
                    <RotateCcw size={14} />
                    Reset Demo Data
                  </button>
                  <button
                    type="button"
                    className="va-menu-item is-danger"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(false);
                      setShowLogoutConfirm(true);
                    }}
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="va-content">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={showLogoutConfirm}
        title="Sign Out of Admin Panel"
        message="You are about to sign out of the Vana Medical Store frontend demo session. Your local changes will remain available when you re-enter."
        confirmLabel="Sign Out"
        tone="primary"
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={() => {
          setShowLogoutConfirm(false);
          setIsSignedOut(true);
        }}
      />

      <ConfirmDialog
        open={showResetConfirm}
        title="Reset Demo Data"
        message="This will restore all medicines, stock history records, pharmacy profile fields, and pharmacist information back to their initial sample state."
        confirmLabel="Reset Defaults"
        tone="danger"
        onCancel={() => setShowResetConfirm(false)}
        onConfirm={() => {
          setShowResetConfirm(false);
          resetDemoData();
        }}
      />

      <ToastContainer />
    </div>
  );
}
