import { Shield, Clock, ThumbsUp, Lock } from 'lucide-react';

const FEATURES = [
  {
    icon: Shield,
    title: 'Professionnels qualifiés',
    description:
      'Tous nos professionnels sont vérifiés et certifiés pour garantir un service de qualité.',
  },
  {
    icon: Clock,
    title: 'Intervention rapide',
    description:
      'Trouvez un professionnel disponible rapidement, même en urgence.',
  },
  {
    icon: ThumbsUp,
    title: 'Avis fiables',
    description:
      'Consultez les avis authentiques laissés par de vrais clients.',
  },
  {
    icon: Lock,
    title: 'Paiement sécurisé',
    description:
      'Payez en toute sécurité directement depuis la plateforme.',
  },
];

export default function Features() {
  return (
    <section className="features" id="a-propos">
      <div className="container">
        <div className="features__grid">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <article key={title} className="feature-card">
              <div className="feature-card__icon">
                <Icon size={28} />
              </div>
              <h3 className="feature-card__title">{title}</h3>
              <p className="feature-card__text">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
