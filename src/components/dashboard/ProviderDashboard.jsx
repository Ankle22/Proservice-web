import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Users,
  MessageSquare,
  Megaphone,
  FileText,
  Lock,
  MessageSquareWarning,
  CheckCircle2,
  Building2,
  User,
  Clock,
  FileSignature,
  CreditCard,
} from 'lucide-react';
import ValidationBadge from '../ValidationBadge';
import {
  ACCOUNT_TYPES,
  ACCOUNT_TYPE_LABELS,
  VALIDATION_STATUS,
} from '../../constants/accounts';
import { CATEGORY_BY_ID } from '../../constants/categories';
import { canPerformKeyActions } from '../../utils/auth';
import {
  hasActiveSubscription,
  getSubscriptionSummary,
} from '../../utils/subscriptions';
import { formatSubscriptionPrice } from '../../constants/subscriptions';

function ActionCard({ icon: Icon, title, description, disabled, disabledReason, to }) {
  const content = (
    <>
      <div className="pro-action-card__icon">
        <Icon size={22} />
        {disabled && <Lock size={14} className="pro-action-card__lock" />}
      </div>
      <div>
        <h3>{title}</h3>
        <p>{disabled ? disabledReason : description}</p>
      </div>
    </>
  );

  if (disabled || !to) {
    return <div className={`pro-action-card ${disabled ? 'pro-action-card--disabled' : ''}`}>{content}</div>;
  }

  return (
    <Link to={to} className="pro-action-card pro-action-card--link">
      {content}
    </Link>
  );
}

const PROVIDER_CONFIG = {
  [ACCOUNT_TYPES.TECHNICIAN]: {
    icon: User,
    eyebrow: 'Technicien indépendant',
    subtitle: 'Gérez vos demandes, devis et interventions.',
    stats: [
      { icon: Users, label: 'Demandes reçues', value: '3' },
      { icon: MessageSquare, label: 'Devis en attente', value: '2' },
      { icon: Briefcase, label: 'Missions en cours', value: '1' },
    ],
  },
  [ACCOUNT_TYPES.ENTERPRISE]: {
    icon: Building2,
    eyebrow: 'Entreprise',
    subtitle: 'Pilotez votre activité et votre équipe sur ProService.',
    stats: [
      { icon: Users, label: 'Demandes équipe', value: '8' },
      { icon: MessageSquare, label: 'Devis en attente', value: '4' },
      { icon: Building2, label: 'Techniciens actifs', value: '5' },
    ],
  },
};

export default function ProviderDashboard({ user }) {
  const [searchParams] = useSearchParams();
  const kycSubmitted = searchParams.get('kyc') === 'submitted';
  const config = PROVIDER_CONFIG[user.accountType] || PROVIDER_CONFIG[ACCOUNT_TYPES.TECHNICIAN];
  const TypeIcon = config.icon;

  const canAct = canPerformKeyActions(user);
  const hasSub = hasActiveSubscription(user);
  const subSummary = getSubscriptionSummary(user);
  const isPending = user.validationStatus === VALIDATION_STATUS.PENDING;
  const isRejected = user.validationStatus === VALIDATION_STATUS.REJECTED;
  const isValidated = user.validationStatus === VALIDATION_STATUS.VALIDATED;

  let disabledReason = 'En attente de validation par l\'administrateur.';
  if (isRejected) {
    disabledReason = 'Compte non validé — action indisponible.';
  } else if (isValidated && !hasSub) {
    disabledReason = 'Abonnement actif requis — souscrivez pour débloquer vos actions.';
  }

  return (
    <div className="pro-dashboard">
      <header className="dash-hero dash-hero--provider">
        <div className="dash-hero__icon-wrap">
          <TypeIcon size={28} />
        </div>
        <div>
          <p className="dash-hero__eyebrow">
            {config.eyebrow}
            {user.businessName ? ` · ${user.businessName}` : ''}
          </p>
          <h1>Bonjour, {user.name}</h1>
          <p>{config.subtitle}</p>
          <ValidationBadge status={user.validationStatus} />
        </div>
      </header>

      {kycSubmitted && isPending && (
        <div className="pro-alert pro-alert--success">
          <CheckCircle2 size={20} />
          <p>
            Votre dossier KYC a été soumis
            {hasSub ? ' et votre abonnement est actif' : ''}.
            {' '}Un administrateur va l&apos;examiner sous 48 h.
          </p>
        </div>
      )}

      {!hasSub && (
        <div className="pro-alert pro-alert--warning">
          <CreditCard size={20} />
          <p>
            <strong>Abonnement requis.</strong>
            {' '}
            Souscrivez un accès mensuel, semestriel ou annuel pour utiliser la plateforme
            une fois votre compte validé.
          </p>
          <Link to="/abonnement" className="btn btn--primary btn--sm">
            Voir les tarifs
          </Link>
        </div>
      )}

      {hasSub && !canAct && isValidated === false && isPending && (
        <div className="pro-alert pro-alert--info">
          <p>
            Abonnement <strong>{subSummary.planLabel}</strong> actif
            {subSummary.expiresAt && (
              <> jusqu&apos;au {new Date(subSummary.expiresAt).toLocaleDateString('fr-FR')}</>
            )}
            . En attente de validation KYC pour débloquer toutes les actions.
          </p>
        </div>
      )}

      {isPending && (
        <div className="pro-alert pro-alert--info">
          <p>
            <strong>Compte en lecture seule.</strong> Consultez votre espace en attendant la validation.
          </p>
          <Link to="/reclamation" className="btn btn--outline btn--sm">
            <MessageSquareWarning size={16} />
            Déposer une réclamation
          </Link>
          <Link to="/reclamation?tab=history" className="complaint-link-history">
            Voir l&apos;historique
          </Link>
        </div>
      )}

      {isRejected && (
        <div className="pro-alert pro-alert--error">
          <p>
            <strong>Compte non validé.</strong>
            {user.rejectionReason ? ` Motif : ${user.rejectionReason}.` : ''}
          </p>
          <Link to="/reclamation" className="btn btn--outline btn--sm">
            <MessageSquareWarning size={16} />
            Déposer une réclamation
          </Link>
          <Link to="/reclamation?tab=history" className="complaint-link-history">
            Voir l&apos;historique
          </Link>
        </div>
      )}

      <div className={`pro-dashboard__stats ${!canAct ? 'pro-dashboard__stats--locked' : ''}`}>
        {config.stats.map((stat) => {
          const StatIcon = stat.icon;
          return (
            <div key={stat.label} className="stat-card">
              <StatIcon size={24} />
              <strong>{canAct ? stat.value : '—'}</strong>
              <span>{stat.label}</span>
            </div>
          );
        })}
      </div>

      <h2 className="pro-section-title">Actions rapides</h2>
      <div className="pro-actions-grid">
        <ActionCard
          icon={Megaphone}
          title="Publier mon service"
          description="Créez votre annonce visible par les clients."
          disabled={!canAct}
          disabledReason={disabledReason}
        />
        <ActionCard
          icon={FileText}
          title="Répondre aux demandes"
          description="Consultez et envoyez des devis."
          to="/demandes"
          disabled={!canAct}
          disabledReason={disabledReason}
        />
        <ActionCard
          icon={MessageSquare}
          title="Messagerie clients"
          description="Échangez avec vos clients."
          to="/messages"
          disabled={!canAct}
          disabledReason={disabledReason}
        />
        {user.accountType === ACCOUNT_TYPES.ENTERPRISE && (
          <>
            <ActionCard
              icon={Users}
              title="Gérer mon équipe"
              description="Coordonnez vos techniciens sur la plateforme."
              disabled={!canAct}
              disabledReason={disabledReason}
            />
            <ActionCard
              icon={FileSignature}
              title="Assistance contrat"
              description="Modèles et aide pour vos contrats partenaires."
              to="/assistance-contrat"
              disabled={!canAct}
              disabledReason={disabledReason}
            />
          </>
        )}
        <ActionCard
          icon={CreditCard}
          title="Mon abonnement"
          description={
            hasSub
              ? `${subSummary.planLabel} — ${formatSubscriptionPrice(subSummary.amount)}`
              : 'Tarifs mensuel, semestriel et annuel.'
          }
          to="/abonnement"
        />
      </div>

      <h2 className="pro-section-title">Mon profil</h2>
      <div className="pro-profile-preview">
        <dl>
          <dt>Type de compte</dt>
          <dd>{ACCOUNT_TYPE_LABELS[user.accountType]}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Téléphone</dt>
          <dd>{user.phone}</dd>
          <dt>Zone</dt>
          <dd>{user.city}{user.district ? `, ${user.district}` : ''}</dd>
          <dt>Spécialité</dt>
          <dd>{CATEGORY_BY_ID[user.specialty]?.label || user.specialty || '—'}</dd>
          {user.employeeCount && (
            <>
              <dt>Effectif</dt>
              <dd>{user.employeeCount} personnes</dd>
            </>
          )}
        </dl>
        <Link to="/profil" className="btn btn--outline btn--sm" style={{ marginTop: 16 }}>
          Voir mon profil complet
        </Link>
      </div>
    </div>
  );
}
