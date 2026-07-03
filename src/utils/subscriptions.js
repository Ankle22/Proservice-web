import { ACCOUNT_TYPES } from '../constants/accounts';
import {
  getPlanById,
  BILLING_PERIODS,
} from '../constants/subscriptions';
import { updateUser, findUserByEmail, isProvider } from './auth';
import { pushUserNotification } from './notifications';

function addMonths(date, months) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

export function hasActiveSubscription(user) {
  if (!user?.subscription) return false;
  if (user.subscription.status !== 'active') return false;
  if (!user.subscription.expiresAt) return true;
  return new Date(user.subscription.expiresAt) > new Date();
}

export function getSubscriptionSummary(user) {
  const sub = user?.subscription;
  if (!sub) {
    return {
      active: false,
      label: 'Aucun abonnement',
      expiresAt: null,
      planLabel: null,
    };
  }

  const active = hasActiveSubscription(user);
  const periodLabel =
    BILLING_PERIODS.find((p) => p.id === sub.periodId)?.label || sub.periodLabel;

  return {
    active,
    label: active ? 'Actif' : 'Expiré',
    expiresAt: sub.expiresAt,
    planLabel: sub.planLabel || `${sub.tierLabel} — ${periodLabel}`,
    planId: sub.planId || null,
    amount: sub.amount,
    periodId: sub.periodId,
  };
}

export function activateSubscription(email, planId, payment = {}) {
  const user = findUserByEmail(email);
  if (!user || !isProvider(user.accountType)) {
    return { error: 'Compte professionnel introuvable.' };
  }

  const plan = getPlanById(planId);
  if (!plan) {
    return { error: 'Formule d\'abonnement invalide.' };
  }

  const expectedTier =
    user.accountType === ACCOUNT_TYPES.ENTERPRISE ? 'enterprise' : 'technician';
  if (plan.tierId !== expectedTier) {
    return { error: 'Cette formule ne correspond pas à votre type de compte.' };
  }

  if (hasActiveSubscription(user) && user.subscription?.planId === planId) {
    return { error: 'Vous êtes déjà abonné à cette formule. Choisissez une autre offre.' };
  }

  const now = new Date();
  const expiresAt = addMonths(now, plan.months);
  const paymentLabel =
    payment.paymentMethod === 'om' ? 'Orange Money' : 'MTN MoMo';

  const subscription = {
    planId: plan.id,
    tierId: plan.tierId,
    tierLabel: plan.tierLabel,
    periodId: plan.periodId,
    periodLabel: plan.periodLabel,
    planLabel: `${plan.tierLabel} — ${plan.periodLabel}`,
    amount: plan.price,
    currency: 'FCFA',
    status: 'active',
    startedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    paymentMethod: payment.paymentMethod || null,
    paymentPhone: payment.paymentPhone || null,
    paidAt: now.toISOString(),
  };

  const updated = updateUser(email, { subscription });

  pushUserNotification(email, {
    id: `notif-sub-${plan.id}-${Date.now()}`,
    title: 'Abonnement activé',
    message: `Paiement ${paymentLabel} confirmé. Votre accès ${plan.tierLabel} (${plan.periodLabel}) est actif jusqu'au ${expiresAt.toLocaleDateString('fr-FR')}.`,
    type: 'success',
    link: '/abonnement',
    createdAt: now.toISOString(),
  });

  return { user: updated, subscription };
}
