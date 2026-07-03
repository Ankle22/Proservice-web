import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import Logo from './Logo';
import StoreBadges from './StoreBadges';
import { AppLink } from './AppLink';
import { getSession, subscribeAuthChange } from '../utils/auth';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  
  CONTACT_ADDRESS,
} from '../constants/locale';

const PUBLIC_LEGAL_LINKS = [
  { to: '/confidentialite', label: 'Politique de confidentialité' },
  { to: '/cgv', label: 'Conditions générales (CGV)' },
  { to: '/aide', label: 'Aide & FAQ' },
  { to: '/contact', label: 'Nous contacter' },
];

const PUBLIC_ACCESS_LINKS = [
  { to: '/connexion', label: 'Se connecter' },
  { to: '/inscription', label: "Créer un compte client" },
  { to: '/devenir-professionnel', label: 'Devenir professionnel' },
];

const APP_LEGAL_LINKS = [
  { to: '/aide', label: 'Aide' },
  { to: '/confidentialite', label: 'Confidentialité' },
  { to: '/cgv', label: 'CGV' },
  { to: '/contact', label: 'Contact' },
];

function VisitorFooter() {
  return (
    <footer className="footer footer--public">
      <div className="container footer__public-grid">
        <div className="footer__public-brand">
          <div className="footer__public-logo">
            <Logo showText={false} size={32} variant="footer" />
            <span className="footer__public-name">
              <span className="footer__logo-pro">Pro</span>
              <span className="footer__logo-service">Service</span>
            </span>
          </div>
          
          <div className="footer__public-stores">
            <p className="footer__public-stores-label">Application mobile</p>
            <StoreBadges compact />
          </div>
        </div>

        <div className="footer__public-block">
          <h4>Contact ProService</h4>
          <ul className="footer__public-contact">
            <li>
              <Mail size={15} aria-hidden />
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </li>
            <li>
              <Phone size={15} aria-hidden />
              <a href={`tel:${CONTACT_PHONE_TEL}`}>{CONTACT_PHONE}</a>
            </li>
            <li>
              <MapPin size={15} aria-hidden />
              <span>{CONTACT_ADDRESS}</span>
            </li>
            
          </ul>
        </div>

        <div className="footer__public-block">
          <h4>Mentions légales</h4>
          <ul className="footer__public-links">
            {PUBLIC_LEGAL_LINKS.map((link) => (
              <li key={link.to}>
                <AppLink to={link.to}>{link.label}</AppLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__public-block">
          <h4>Accès rapide</h4>
          <ul className="footer__public-links">
            {PUBLIC_ACCESS_LINKS.map((link) => (
              <li key={link.to}>
                <AppLink to={link.to}>{link.label}</AppLink>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer__public-bottom">
        <div className="container footer__public-bottom-inner">
          <p>&copy; {new Date().getFullYear()} ProService. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}

function ConnectedFooter() {
  return (
    <footer className="footer footer--app">
      <div className="container footer__connected">
        <div className="footer__connected-row">
          <div className="footer__connected-brand">
            <Logo showText={false} size={26} variant="footer" />
            <span className="footer__connected-name">
              <span className="footer__logo-pro">Pro</span>
              <span className="footer__logo-service">Service</span>
            </span>
          </div>

          <div className="footer__connected-stores">
            <span className="footer__connected-stores-label">Télécharger l&apos;app</span>
            <StoreBadges compact transparentBg />
          </div>

          <nav className="footer__connected-legal" aria-label="Assistance et légal">
            <ul>
              {APP_LEGAL_LINKS.map((link) => (
                <li key={link.to}>
                  <AppLink to={link.to}>{link.label}</AppLink>
                </li>
              ))}
            </ul>
          </nav>

          <p className="footer__connected-copy">
            &copy; {new Date().getFullYear()} ProService
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function Footer() {
  const location = useLocation();
  const [session, setSession] = useState(() => getSession());

  useEffect(() => {
    setSession(getSession());
  }, [location.pathname]);

  useEffect(() => subscribeAuthChange(() => setSession(getSession())), []);

  if (session) {
    return <ConnectedFooter />;
  }

  return <VisitorFooter />;
}
