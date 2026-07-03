import { ShieldCheck, MessageSquare, CreditCard } from 'lucide-react';
import HeroIllustration from './HeroIllustration';
import SearchBar from './SearchBar';

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: 'Professionnels vérifiés' },
  { icon: MessageSquare, label: 'Avis clients authentiques' },
  { icon: CreditCard, label: 'Paiement sécurisé' },
];

export default function Hero() {
  return (
    <section className="hero" id="accueil">
      <div className="container hero__grid">
        <div className="hero__content">

          <h1 className="hero__title">
            Le professionnel le plus proche, en quelques clics.
          </h1>
          <p className="hero__subtitle">
            ProService géolocalise les techniciens et entreprises qualifiés près de
            chez vous à Douala, Yaoundé et dans tout le Cameroun. Comparez, réservez
            et payez en FCFA en toute sécurité.
          </p>

          <SearchBar />

          <ul className="hero__trust">
            {TRUST_ITEMS.map(({ icon: Icon, label }) => (
              <li key={label}>
                <Icon size={18} />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__visual">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}
