import { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { FacebookIcon, InstagramIcon, LinkedinIcon } from './SocialIcons';
import Logo from './Logo';
import StoreBadges from './StoreBadges';
import { AppLink } from './AppLink';

const USEFUL_LINKS = [
  { to: '/#accueil', label: 'Accueil' },
  { to: '/#a-propos', label: 'À propos' },
  { to: '/#services', label: 'Nos services' },
  { to: '/#comment-ca-marche', label: 'Comment ça marche' },
  { to: '/#telecharger-app', label: 'Application mobile' },
  { to: '/contact', label: 'Contact' },
];

const CLIENT_LINKS = [
  { to: '/connexion', label: 'Se connecter' },
  { to: '/inscription', label: "S'inscrire" },
  { to: '/aide', label: 'Aide / FAQ' },
  { to: '/confidentialite', label: 'Politique de confidentialité' },
];

const PRO_LINKS = [
  { to: '/devenir-professionnel', label: 'Devenir professionnel' },
  { to: '/espace-pro', label: 'Espace pro' },
  { to: '/ressources', label: 'Ressources' },
  { to: '/cgv', label: 'Conditions générales' },
];

export default function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;

    const subscribers = JSON.parse(localStorage.getItem('proservice_newsletter') || '[]');
    if (!subscribers.includes(newsletterEmail.trim())) {
      subscribers.push(newsletterEmail.trim());
      localStorage.setItem('proservice_newsletter', JSON.stringify(subscribers));
    }

    setNewsletterSent(true);
    setNewsletterEmail('');
  };

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <div className="footer__logo">
            <Logo showText={false} size={36} />
            <span className="footer__logo-text">
              <span className="footer__logo-pro">Pro</span>
              <span className="footer__logo-service">Service</span>
            </span>
          </div>
          <p className="footer__desc">
            ProService est la plateforme qui connecte les clients avec des
            professionnels qualifiés pour tous vos besoins de services à domicile.
          </p>
          <div className="footer__stores">
            <p>Téléchargez l&apos;application</p>
            <StoreBadges compact />
          </div>
          <div className="footer__social">
            <a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noreferrer">
              <FacebookIcon size={20} />
            </a>
            <a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noreferrer">
              <InstagramIcon size={20} />
            </a>
            <a href="https://linkedin.com" aria-label="LinkedIn" target="_blank" rel="noreferrer">
              <LinkedinIcon size={20} />
            </a>
          </div>
        </div>

        <div className="footer__col">
          <h4>Liens utiles</h4>
          <ul>
            {USEFUL_LINKS.map((link) => (
              <li key={link.to}>
                <AppLink to={link.to}>{link.label}</AppLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h4>Pour les clients</h4>
          <ul>
            {CLIENT_LINKS.map((link) => (
              <li key={link.to}>
                <AppLink to={link.to}>{link.label}</AppLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h4>Pour les professionnels</h4>
          <ul>
            {PRO_LINKS.map((link) => (
              <li key={link.to}>
                <AppLink to={link.to}>{link.label}</AppLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__newsletter">
          <h4>Newsletter</h4>
          <p>Recevez nos actualités et offres exclusives.</p>
          {newsletterSent ? (
            <p className="newsletter-success">
              <CheckCircle size={16} />
              Merci pour votre inscription !
            </p>
          ) : (
            <form className="newsletter-form" onSubmit={handleNewsletter}>
              <input
                type="email"
                placeholder="Votre email"
                aria-label="Email newsletter"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
              />
              <button type="submit" className="btn btn--primary btn--sm">
                S&apos;abonner
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container">
          <p>&copy; 2024 ProService. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
