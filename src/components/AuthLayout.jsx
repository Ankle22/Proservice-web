import {
  ShieldCheck,
  MapPin,
  Handshake,
  UserPlus,
  Briefcase,
  FileText,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import Logo from './Logo';
import AuthPanelVisual from './AuthPanelVisual';
import { DEFAULT_CITY, COUNTRY } from '../constants/locale';

const PANEL_COPY = {
  login: {
    title: 'Votre espace ProService',
    text: 'Clients, professionnels et équipes admin : retrouvez vos demandes, messages et dossiers en un seul endroit.',
    perks: [
      { icon: ShieldCheck, label: 'Connexion sécurisée' },
      { icon: MapPin, label: `Interventions à ${DEFAULT_CITY} et partout au ${COUNTRY}` },
      { icon: Handshake, label: 'Médiation ou accès direct' },
    ],
  },
  signup: {
    title: 'Rejoignez la communauté',
    text: 'Publiez vos besoins, comparez les profils vérifiés et réservez un professionnel près de chez vous.',
    perks: [
      { icon: UserPlus, label: 'Inscription gratuite' },
      { icon: ShieldCheck, label: 'Professionnels vérifiés (KYC)' },
      { icon: CheckCircle2, label: 'Paiement en FCFA' },
    ],
  },
  pro: {
    title: 'Développez votre activité',
    text: 'Techniciens et entreprises : recevez des demandes qualifiées et gérez vos missions depuis ProService.',
    perks: [
      { icon: Briefcase, label: 'Visibilité locale' },
      { icon: Handshake, label: 'Deux modes : médiation ou direct' },
      { icon: CheckCircle2, label: 'Abonnement flexible' },
    ],
  },
  kyc: {
    title: 'Validation de votre profil',
    text: 'Un dossier complet accélère votre mise en ligne. L’équipe ProService vérifie votre identité sous 48 h.',
    perks: [
      { icon: FileText, label: 'Documents sécurisés' },
      { icon: ShieldCheck, label: 'Badge profil vérifié' },
      { icon: Clock, label: 'Validation sous 48 h' },
    ],
  },
};

export default function AuthLayout({
  context = 'login',
  cardClassName = '',
  pageClassName = '',
  children,
}) {
  const panel = PANEL_COPY[context] || PANEL_COPY.login;

  return (
    <div className={`page page--auth ${pageClassName}`.trim()}>
      <div className="auth-shell">
        <aside className="auth-shell__panel">
          <AuthPanelVisual />
          <div className="auth-shell__panel-overlay" aria-hidden />
          <div className="auth-shell__brand" aria-label="ProService">
            <Logo showText={false} variant="auth" height={40} />
            <span className="auth-shell__brand-name">
              <span className="auth-shell__brand-pro">Pro</span>
              <span className="auth-shell__brand-service">Service</span>
            </span>
          </div>
          <div className="auth-shell__panel-inner">
            <div className="auth-shell__panel-copy">
              <h2 className="auth-shell__title">{panel.title}</h2>
              <p className="auth-shell__text">{panel.text}</p>
              <ul className="auth-shell__perks">
                {panel.perks.map(({ icon: Icon, label }) => (
                  <li key={label}>
                    <span className="auth-shell__perk-icon">
                      <Icon size={18} />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <div className="auth-shell__main">
          <div className={`auth-card ${cardClassName}`.trim()}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
