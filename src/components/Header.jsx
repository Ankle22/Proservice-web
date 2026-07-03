import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Menu, X } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import Logo from './Logo';
import { AppLink } from './AppLink';
import HeaderSearch from './HeaderSearch';
import { getSession, subscribeAuthChange } from '../utils/auth';
import { shouldShowNotifications } from '../utils/notifications';
import NotificationBell from './NotificationBell';
import { getInitials, getProfilePath } from '../utils/profile';

const PUBLIC_NAV = [
  { to: '/#accueil', label: 'Accueil' },
  { to: '/#a-propos', label: 'À propos' },
  { to: '/#services', label: 'Services' },
  { to: '/#comment-ca-marche', label: 'Comment ça marche' },
  { to: '/devenir-professionnel', label: 'Devenir pro' },
  { to: '/contact', label: 'Contact' },
];

function ProfileButton({ session, onNavigate, layout, compact = false }) {
  const profilePath = getProfilePath(session);
  const firstName = session.name.trim().split(/\s+/)[0];

  return (
    <Link
      to={profilePath}
      className={`header__profile header__profile--${layout}${compact ? ' header__profile--compact' : ''}`}
      onClick={onNavigate}
      title={`Profil de ${session.name}`}
    >
      <span className="header__avatar" aria-hidden>
        {getInitials(session.name)}
      </span>
      {!compact && <span className="header__profile-name">{firstName}</span>}
    </Link>
  );
}

function PublicSessionActions({ onNavigate, layout }) {
  return (
    <div className={`header__session header__session--${layout}`}>
      <AppLink to="/connexion" className="header__login" onClick={onNavigate}>
        Se connecter
      </AppLink>
      <AppLink to="/inscription" className="btn btn--primary btn--sm" onClick={onNavigate}>
        S&apos;inscrire
      </AppLink>
    </div>
  );
}

function AppSessionActions({ session, onNavigate, layout }) {
  return (
    <div className={`header__session header__session--app header__session--${layout}`}>
      {shouldShowNotifications(session) && (
        <NotificationBell
          email={session.email}
          accountType={session.accountType}
          adminRole={session.adminRole}
          layout={layout}
          onNavigate={onNavigate}
        />
      )}
      <ProfileButton session={session} onNavigate={onNavigate} layout={layout} compact />
    </div>
  );
}

function PublicHeader({ onNavigate, menuOpen, setMenuOpen }) {
  const closeMenu = () => setMenuOpen(false);

  const mobileMenu = menuOpen
    ? createPortal(
        <div className="header__overlay" onClick={closeMenu} role="presentation">
          <nav
            className="header__drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Menu principal"
          >
            <div className="header__drawer-inner container">
              <ul className="header__drawer-links">
                {PUBLIC_NAV.map((link) => (
                  <li key={link.to + link.label}>
                    <AppLink to={link.to} onClick={closeMenu}>
                      {link.label}
                    </AppLink>
                  </li>
                ))}
              </ul>
              <PublicSessionActions onNavigate={closeMenu} layout="mobile" />
            </div>
          </nav>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      <header className="header header--public">
        <div className="container header__inner">
          <AppLink to="/" className="header__brand" onClick={closeMenu}>
            <Logo height={56} />
          </AppLink>

          <nav className="header__nav header__nav--desktop" aria-label="Navigation principale">
            <ul className="header__links">
              {PUBLIC_NAV.map((link) => (
                <li key={link.to + link.label}>
                  <AppLink to={link.to}>{link.label}</AppLink>
                </li>
              ))}
            </ul>
          </nav>

          <PublicSessionActions onNavigate={closeMenu} layout="desktop" />

          <button
            type="button"
            className="header__burger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>
      {mobileMenu}
    </>
  );
}

function AppHeader({ session, onNavigate }) {
  return (
    <header className="header header--app glass-surface glass-surface--header">
      <div className="container header__inner header__inner--app">
        <AppLink to="/" className="header__brand header__brand--app" onClick={onNavigate}>
          <Logo height={48} />
        </AppLink>

        <HeaderSearch accountType={session.accountType} />

        <AppSessionActions session={session} onNavigate={onNavigate} layout="desktop" />
      </div>
    </header>
  );
}

export default function Header() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [session, setSession] = useState(() => getSession());

  const isAppShell = Boolean(session);

  useEffect(() => subscribeAuthChange(() => setSession(getSession())), []);

  useEffect(() => {
    setSession(getSession());
  }, [location.pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isAppShell) return undefined;
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen, isAppShell]);

  if (isAppShell) {
    return <AppHeader session={session} onNavigate={() => {}} />;
  }

  return (
    <PublicHeader
      onNavigate={() => setMenuOpen(false)}
      menuOpen={menuOpen}
      setMenuOpen={setMenuOpen}
    />
  );
}
