import { ACCOUNT_TYPES } from './accounts';

export const SUBSCRIPTION_TIERS = {
  [ACCOUNT_TYPES.TECHNICIAN]: {
    id: 'technician',
    label: 'Technicien',
    description: 'Accès individuel à la plateforme pour les professionnels indépendants.',
    monthlyPrice: 2500,
  },
  [ACCOUNT_TYPES.ENTERPRISE]: {
    id: 'enterprise',
    label: 'Entreprise',
    description: 'Accès multi-utilisateurs pour les sociétés et équipes coordonnées.',
    monthlyPrice: 10000,
  },
};

export const BILLING_PERIODS = [
  {
    id: 'monthly',
    label: 'Mensuel',
    shortLabel: '1 mois',
    months: 1,
    discountPercent: 0,
    badge: null,
  },
  {
    id: 'semiannual',
    label: 'Semestriel',
    shortLabel: '6 mois',
    months: 6,
    discountPercent: 10,
    badge: '-10 %',
  },
  {
    id: 'annual',
    label: 'Annuel',
    shortLabel: '12 mois',
    months: 12,
    discountPercent: 17,
    badge: '2 mois offerts',
  },
];

export function formatSubscriptionPrice(amount) {
  return `${Number(amount).toLocaleString('fr-FR')} FCFA`;
}

export function computePlanPrice(monthlyBase, period) {
  const raw = monthlyBase * period.months * (1 - period.discountPercent / 100);
  return Math.round(raw);
}

export function getPlansForAccountType(accountType) {
  const tier = SUBSCRIPTION_TIERS[accountType];
  if (!tier) return [];

  return BILLING_PERIODS.map((period) => {
    const price = computePlanPrice(tier.monthlyPrice, period);
    const pricePerMonth = Math.round(price / period.months);

    return {
      id: `${tier.id}_${period.id}`,
      tierId: tier.id,
      tierLabel: tier.label,
      periodId: period.id,
      periodLabel: period.label,
      shortLabel: period.shortLabel,
      months: period.months,
      price,
      pricePerMonth,
      discountPercent: period.discountPercent,
      badge: period.badge,
      monthlyBase: tier.monthlyPrice,
    };
  });
}

export function getPlanById(planId) {
  const [tierId] = (planId || '').split('_');
  const accountType =
    tierId === 'enterprise' ? ACCOUNT_TYPES.ENTERPRISE : ACCOUNT_TYPES.TECHNICIAN;

  return getPlansForAccountType(accountType).find((p) => p.id === planId) || null;
}

export function getTierForAccountType(accountType) {
  return SUBSCRIPTION_TIERS[accountType] || null;
}
