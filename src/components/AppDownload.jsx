import { Smartphone, Bell, MessageCircle, CalendarCheck } from 'lucide-react';
import StoreBadges from './StoreBadges';
import AppMobileMock from './AppMobileMock';

const APP_FEATURES = [
  { icon: Smartphone, text: 'Recherche de professionnels en quelques secondes' },
  { icon: CalendarCheck, text: 'Réservation et suivi de vos interventions' },
  { icon: MessageCircle, text: 'Messagerie directe avec les professionnels' },
  { icon: Bell, text: 'Notifications en temps réel (devis, rappels)' },
];

export default function AppDownload() {
  return (
    <section className="app-download" id="telecharger-app">
      <div className="container app-download__grid">
        <div className="app-download__content">
          <span className="app-download__tag">APPLICATION MOBILE</span>
          <h2 className="section-title section-title--left">
            Emportez ProService partout avec vous
          </h2>
          <p className="app-download__text">
            Téléchargez l&apos;application ProService sur Android ou iOS pour trouver
            un professionnel, publier une demande, recevoir des devis et gérer vos
            réservations depuis votre smartphone.
          </p>

          <ul className="app-download__features">
            {APP_FEATURES.map(({ icon: Icon, text }) => (
              <li key={text}>
                <Icon size={20} />
                <span>{text}</span>
              </li>
            ))}
          </ul>

          <StoreBadges />
        </div>

        <div className="app-download__visual">
          <AppMobileMock />
        </div>
      </div>
    </section>
  );
}
