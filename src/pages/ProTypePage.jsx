import { Link } from 'react-router-dom';
import { User, Building2, ArrowRight } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { formatSubscriptionPrice } from '../constants/subscriptions';

const PRO_TYPES = [
  {
    id: 'technician',
    title: 'Technicien (particulier)',
    description:
      'Vous exercez en indépendant et proposez vos services directement aux clients.',
    icon: User,
    monthlyPrice: 2500,
  },
  {
    id: 'enterprise',
    title: 'Entreprise',
    description:
      'Vous représentez une société ou une équipe de techniciens sur la plateforme.',
    icon: Building2,
    monthlyPrice: 10000,
  },
];

export default function ProTypePage() {
  return (
    <AuthLayout context="pro" cardClassName="auth-card--wide">
      <h1>Rejoindre ProService</h1>
        <p className="auth-card__subtitle">
          Choisissez votre type de profil professionnel. Après le KYC, le <strong>paiement
          de l&apos;abonnement</strong> est obligatoire pour créer le compte.
        </p>

        <div className="pro-type-grid">
          {PRO_TYPES.map((type) => {
            const Icon = type.icon;
            return (
              <Link
                key={type.id}
                to={`/inscription-pro/kyc?type=${type.id}`}
                className="pro-type-card"
              >
                <div className="pro-type-card__icon">
                  <Icon size={28} />
                </div>
                <div className="pro-type-card__body">
                  <h2>{type.title}</h2>
                  <p>{type.description}</p>
                  <p className="pro-type-card__price">
                    Accès à partir de <strong>{formatSubscriptionPrice(type.monthlyPrice)}/mois</strong>
                    {' '}
                    <span className="pro-type-card__price-hint">(semestriel & annuel disponibles)</span>
                  </p>
                </div>
                <ArrowRight size={20} className="pro-type-card__arrow" />
              </Link>
            );
          })}
        </div>

        <p className="auth-card__footer">
          Vous êtes client ? <Link to="/inscription">Créer un compte client</Link>
          {' · '}
          <Link to="/connexion">Déjà inscrit ?</Link>
        </p>
    </AuthLayout>
  );
}
