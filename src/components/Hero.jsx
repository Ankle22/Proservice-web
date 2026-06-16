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
          <span className="hero__tag">LA SOLUTION SIMPLE ET RAPIDE</span>
          <h1 className="hero__title">
            Trouvez le bon professionnel, au bon moment.
          </h1>
          <p className="hero__subtitle">
            ProService connecte les clients avec des professionnels qualifiés,
            rapides, fiables et sécurisés, près de chez vous. Réservez en quelques
            clics et profitez d&apos;un service de qualité.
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
