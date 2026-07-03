import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CreditCard,
  Shield,
  Sparkles,
  Calendar,
  Building2,
  User,
} from 'lucide-react';
import SubscriptionPaymentModal from '../components/SubscriptionPaymentModal';
import { getSession, findUserByEmail, isProvider } from '../utils/auth';
import { ACCOUNT_TYPES, ACCOUNT_TYPE_LABELS } from '../constants/accounts';
import {
  getPlansForAccountType,
  getTierForAccountType,
  formatSubscriptionPrice,
  getPlanById,
} from '../constants/subscriptions';
import {
  activateSubscription,
  hasActiveSubscription,
  getSubscriptionSummary,
} from '../utils/subscriptions';
import {
  getPendingRegistration,
  completeSignupWithSubscription,
} from '../utils/pendingRegistration';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateStr));
}

function defaultPaymentPhone(source) {
  if (!source?.phone) return '';
  return source.phone.replace(/^\+237\s?/, '').trim();
}

export default function SubscriptionPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const signupFlow = searchParams.get('signup') === '1';

  const pending = getPendingRegistration();
  const signupMode = signupFlow && !!pending;

  const session = getSession();
  const user = session ? findUserByEmail(session.email) : null;
  const renewMode = !signupMode && user && isProvider(user.accountType);

  const accountType = signupMode
    ? pending.accountType
    : user?.accountType;

  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentError, setPaymentError] = useState('');

  const tier = accountType ? getTierForAccountType(accountType) : null;
  const plans = accountType ? getPlansForAccountType(accountType) : [];
  const summary = renewMode ? getSubscriptionSummary(user) : null;
  const isActive = renewMode ? hasActiveSubscription(user) : false;
  const currentPlanId = isActive
    ? (
      summary?.planId
      || user?.subscription?.planId
      || (
        user?.subscription?.tierId && user?.subscription?.periodId
          ? `${user.subscription.tierId}_${user.subscription.periodId}`
          : null
      )
    )
    : null;
  const selectedPlan = selectedPlanId ? getPlanById(selectedPlanId) : null;
  const isUpgradeMode = renewMode && isActive;

  if (signupFlow && !pending) {
    return (
      <div className="page page--subscription">
        <div className="container">
          <div className="empty-state">
            <CreditCard size={40} />
            <h2>Session d&apos;inscription expirée</h2>
            <p>
              Votre dossier KYC n&apos;a pas été trouvé ou a expiré. Aucun compte n&apos;a été créé.
              Recommencez l&apos;inscription depuis le début.
            </p>
            <Link to="/devenir-professionnel" className="btn btn--primary">Devenir professionnel</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!signupMode && !renewMode) {
    return (
      <div className="page page--subscription">
        <div className="container">
          <div className="empty-state">
            <CreditCard size={40} />
            <h2>Abonnement professionnel</h2>
            <p>Connectez-vous avec un compte technicien ou entreprise pour gérer votre accès.</p>
            <Link to="/devenir-professionnel" className="btn btn--primary">Devenir professionnel</Link>
          </div>
        </div>
      </div>
    );
  }

  const TierIcon = accountType === ACCOUNT_TYPES.ENTERPRISE ? Building2 : User;
  const paymentPhoneSource = signupMode ? pending : user;
  const kycType = accountType === ACCOUNT_TYPES.ENTERPRISE ? 'enterprise' : 'technician';

  const openPaymentModal = () => {
    if (!selectedPlanId) {
      setError('Choisissez une formule d\'abonnement.');
      return;
    }
    if (isUpgradeMode && selectedPlanId === currentPlanId) {
      setError('Vous êtes déjà abonné à cette formule. Choisissez une autre offre.');
      return;
    }
    setError('');
    setPaymentError('');
    setPaymentModalOpen(true);
  };

  const handleConfirmPayment = async ({ paymentMethod, paymentPhone }) => {
    setLoading(true);
    setPaymentError('');
    await new Promise((r) => setTimeout(r, 1200));

    const result = signupMode
      ? completeSignupWithSubscription(pending, selectedPlanId, { paymentMethod, paymentPhone })
      : activateSubscription(user.email, selectedPlanId, { paymentMethod, paymentPhone });

    setLoading(false);

    if (result.error) {
      setPaymentError(result.error);
      return;
    }

    setPaymentModalOpen(false);
    navigate(signupMode ? '/?kyc=submitted&subscribed=1&created=1' : '/?kyc=submitted&subscribed=1');
  };

  return (
    <div className="page page--subscription">
      <header className="subscription-hero">
        <div className="container subscription-hero__inner">
          <Link
            to={signupMode ? `/inscription-pro/kyc?type=${kycType}` : '/'}
            className="subscription-hero__back"
          >
            <ArrowLeft size={16} />
            {signupMode ? 'Retour au dossier KYC' : 'Mon espace'}
          </Link>
          <div className="subscription-hero__main">
            <div className="subscription-hero__icon" aria-hidden>
              <CreditCard size={28} />
            </div>
            <div>
              <p className="subscription-hero__eyebrow">
                {signupMode ? 'Finalisation inscription' : 'Tarifs d\'accès plateforme'}
              </p>
              <h1>
                {signupMode ? 'Paiement obligatoire' : `Abonnement ${tier.label}`}
              </h1>
              <p>
                {signupMode ? (
                  <>
                    Dernière étape pour <strong>{pending.name}</strong> ({pending.email}).
                    Choisissez votre formule et payez par MoMo ou Orange Money.
                    <strong> Sans paiement, aucun compte ne sera créé.</strong>
                  </>
                ) : (
                  <>
                    {tier.description}
                    {' '}
                    Choisissez la durée qui vous convient, puis payez par MTN MoMo ou Orange Money.
                  </>
                )}
              </p>
              <div className="subscription-hero__meta">
                <TierIcon size={14} />
                <span>{ACCOUNT_TYPE_LABELS[accountType]}</span>
                <span>·</span>
                <span>À partir de {formatSubscriptionPrice(tier.monthlyPrice)}/mois</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container container--wide subscription-body">
        {signupMode && (
          <div className="pro-alert pro-alert--warning subscription-welcome">
            <CreditCard size={20} />
            <p>
              <strong>Paiement requis.</strong> Votre dossier KYC est enregistré temporairement.
              Le compte professionnel sera créé uniquement après confirmation du paiement.
            </p>
          </div>
        )}

        {renewMode && isActive && (
          <div className="subscription-current profile-panel">
            <header className="profile-panel__header">
              <h2>Abonnement en cours</h2>
              <p>Votre accès est actif jusqu&apos;au {formatDate(summary.expiresAt)}.</p>
            </header>
            <dl className="subscription-current__dl">
              <div>
                <dt>Formule</dt>
                <dd>{summary.planLabel}</dd>
              </div>
              <div>
                <dt>Montant payé</dt>
                <dd>{formatSubscriptionPrice(summary.amount)}</dd>
              </div>
              <div>
                <dt>Statut</dt>
                <dd><span className="subscription-status subscription-status--active">Actif</span></dd>
              </div>
            </dl>
            <p className="subscription-current__hint">
              Vous pouvez passer à une autre formule ci-dessous. Votre offre actuelle n&apos;est pas sélectionnable.
            </p>
          </div>
        )}

        <div className="subscription-perks">
          <article>
            <Shield size={20} />
            <strong>Visibilité clients</strong>
            <span>Profil référencé sur la carte et dans les recherches</span>
          </article>
          <article>
            <Calendar size={20} />
            <strong>Demandes & devis</strong>
            <span>Réception des dossiers mission et envoi de devis</span>
          </article>
          <article>
            <Sparkles size={20} />
            <strong>Formules flexibles</strong>
            <span>Mensuel, semestriel ou annuel avec remises</span>
          </article>
        </div>

        <h2 className="subscription-plans-title">
          {signupMode
            ? 'Choisissez votre abonnement pour créer le compte'
            : isUpgradeMode
              ? 'Changer de formule'
              : 'Choisir votre formule'}
        </h2>

        <div className="subscription-plans">
          {plans.map((plan) => {
            const selected = selectedPlanId === plan.id;
            const isCurrentPlan = isUpgradeMode && plan.id === currentPlanId;
            const isRecommended = plan.periodId === 'annual' && !isCurrentPlan;

            return (
              <article
                key={plan.id}
                className={`subscription-plan${selected ? ' subscription-plan--selected' : ''}${isRecommended ? ' subscription-plan--recommended' : ''}${isCurrentPlan ? ' subscription-plan--current' : ''}`}
              >
                {isCurrentPlan && (
                  <span className="subscription-plan__current">Votre formule actuelle</span>
                )}
                {!isCurrentPlan && plan.badge && (
                  <span className="subscription-plan__badge">{plan.badge}</span>
                )}
                {isRecommended && (
                  <span className="subscription-plan__recommended">Recommandé</span>
                )}

                <h3>{plan.periodLabel}</h3>
                <p className="subscription-plan__duration">{plan.shortLabel}</p>

                <p className="subscription-plan__price">
                  {formatSubscriptionPrice(plan.price)}
                </p>
                <p className="subscription-plan__per-month">
                  soit {formatSubscriptionPrice(plan.pricePerMonth)}/mois
                </p>

                <ul className="subscription-plan__features">
                  <li><Check size={14} /> Accès complet plateforme</li>
                  <li><Check size={14} /> Messagerie & demandes</li>
                  {accountType === ACCOUNT_TYPES.ENTERPRISE && (
                    <li><Check size={14} /> Assistance contrat incluse</li>
                  )}
                  {plan.discountPercent > 0 && (
                    <li><Check size={14} /> Économie de {plan.discountPercent} %</li>
                  )}
                </ul>

                <button
                  type="button"
                  className={`btn btn--full${selected ? ' btn--primary' : ' btn--outline'}`}
                  disabled={isCurrentPlan}
                  onClick={() => {
                    if (isCurrentPlan) return;
                    setSelectedPlanId(plan.id);
                    setError('');
                  }}
                >
                  {isCurrentPlan
                    ? 'Déjà souscrit'
                    : selected
                      ? 'Formule sélectionnée'
                      : 'Choisir cette formule'}
                </button>
              </article>
            );
          })}
        </div>

        {error && <p className="form-error subscription-error">{error}</p>}

        <div className="subscription-checkout">
          <p className="subscription-checkout__note">
            <CreditCard size={16} />
            Paiement par <strong>MTN MoMo</strong> ou <strong>Orange Money</strong>
            {signupMode ? ' — le compte sera créé après confirmation.' : ' — simulation en démo.'}
          </p>
          <button
            type="button"
            className="btn btn--primary btn--lg"
            disabled={!selectedPlanId}
            onClick={openPaymentModal}
          >
            {signupMode
              ? 'Payer et créer mon compte'
              : isUpgradeMode
                ? 'Passer à la formule sélectionnée'
                : 'Activer mon abonnement'}
          </button>
        </div>

        <p className="subscription-legal">
          Tarifs TTC en FCFA. L&apos;abonnement est renouvelable à chaque échéance.
          {' '}
          <Link to="/cgv">Voir les CGV</Link>
        </p>
      </div>

      <SubscriptionPaymentModal
        open={paymentModalOpen}
        plan={selectedPlan}
        defaultPhone={defaultPaymentPhone(paymentPhoneSource)}
        loading={loading}
        error={paymentError}
        onClose={() => {
          if (!loading) setPaymentModalOpen(false);
        }}
        onConfirm={handleConfirmPayment}
      />
    </div>
  );
}
