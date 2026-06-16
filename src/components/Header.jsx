import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Menu, X, LogOut, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { AppLink } from './AppLink';

const NAV_LINKS = [
  { to: '/#accueil', label: 'Accueil' },
  { to: '/#a-propos', label: 'À propos' },
  { to: '/#services', label: 'Nos services' },
  { to: '/#comment-ca-marche', label: 'Comment ça marche' },
  { to: '/devenir-professionnel', label: 'Devenir professionnel' },
  { to: '/contact', label: 'Contact' },
];

function getSession() {
  try {
    return JSON.parse(localStorage.getItem('proservice_session') || 'null');
  } catch {
    return null;
  }
}

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [session, setSession] = useState(getSession);

  useEffect(() => {
    setSession(getSession());
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    localStorage.removeItem('proservice_session');
    setSession(null);
    closeMenu();
    navigate('/');
  };

  const mobileActions = session ? (
    <>
      <span className="header__user">
        <User size={16} />
        {session.name}
      </span>
      <button type="button" className="btn btn--outline btn--sm" onClick={handleLogout}>
        <LogOut size={16} />
        Déconnexion
      </button>
    </>
  ) : (
    <>
      <AppLink to="/connexion" className="header__login" onClick={closeMenu}>
        Se connecter
      </AppLink>
      <AppLink to="/inscription" className="btn btn--primary btn--sm" onClick={closeMenu}>
        S&apos;inscrire
      </AppLink>
    </>
  );

  const mobileMenu = (
    <nav
      className={`header__nav header__nav--mobile ${menuOpen ? 'header__nav--open' : ''}`}
      aria-hidden={!menuOpen}
    >
      <div className="header__nav-inner container">
        <ul className="header__links">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <AppLink to={link.to} onClick={closeMenu}>
                {link.label}
              </AppLink>
            </li>
          ))}
        </ul>
        <div className="header__actions header__actions--mobile">{mobileActions}</div>
      </div>
    </nav>
  );

  return (
    <header className="header">
      <div className="container header__inner">
        <AppLink to="/" className="header__brand" onClick={closeMenu}>
          <Logo height={56} />
        </AppLink>

        <nav className="header__nav header__nav--desktop">
          <ul className="header__links">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <AppLink to={link.to}>{link.label}</AppLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__actions header__actions--desktop">
          {session ? (
            <>
              <span className="header__user">
                <User size={16} />
                {session.name}
              </span>
              <button type="button" className="btn btn--outline btn--sm" onClick={handleLogout}>
                <LogOut size={16} />
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <AppLink to="/connexion" className="header__login">
                Se connecter
              </AppLink>
              <AppLink to="/inscription" className="btn btn--primary btn--sm">
                S&apos;inscrire
              </AppLink>
            </>
          )}
        </div>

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

      {createPortal(mobileMenu, document.body)}
    </header>
  );
}
