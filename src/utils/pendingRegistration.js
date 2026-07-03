import { ACCOUNT_TYPES, VALIDATION_STATUS } from '../constants/accounts';
import {
  registerUser,
  findUserByEmail,
  setSession,
  buildSessionFromUser,
} from './auth';
import { activateSubscription } from './subscriptions';

const PENDING_KEY = 'proservice_pending_registration';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function savePendingRegistration(payload) {
  const entry = {
    ...payload,
    savedAt: new Date().toISOString(),
  };
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(entry));
  return entry;
}

export function getPendingRegistration() {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw);
    if (!data?.email || !data?.accountType) return null;

    if (data.savedAt) {
      const age = Date.now() - new Date(data.savedAt).getTime();
      if (age > MAX_AGE_MS) {
        clearPendingRegistration();
        return null;
      }
    }

    return data;
  } catch {
    return null;
  }
}

export function clearPendingRegistration() {
  sessionStorage.removeItem(PENDING_KEY);
}

export function buildRegistrationPayload(pending) {
  const {
    accountType,
    name,
    email,
    phone,
    password,
    city,
    district,
    specialty,
    bio,
    available24h,
    documents,
    businessName,
    rccm,
    address,
    employeeCount,
  } = pending;

  return {
    name: name?.trim(),
    email: email?.trim(),
    phone: phone?.trim(),
    password,
    accountType,
    validationStatus: VALIDATION_STATUS.PENDING,
    kycCompleted: true,
    city: city?.trim(),
    district: district?.trim(),
    specialty,
    bio: bio?.trim(),
    available24h: Boolean(available24h),
    documents: documents || {},
    rejectionReason: null,
    ...(accountType === ACCOUNT_TYPES.ENTERPRISE && {
      businessName: businessName?.trim(),
      rccm: rccm?.trim(),
      address: address?.trim(),
      employeeCount: employeeCount?.trim(),
    }),
  };
}

/**
 * Crée le compte uniquement après paiement réussi de l'abonnement.
 */
export function completeSignupWithSubscription(pending, planId, payment = {}) {
  if (!pending?.email) {
    return { error: 'Dossier d\'inscription introuvable. Recommencez le parcours KYC.' };
  }

  if (findUserByEmail(pending.email)) {
    clearPendingRegistration();
    return { error: 'Un compte existe déjà avec cet email.' };
  }

  const userPayload = buildRegistrationPayload(pending);
  const registerResult = registerUser(userPayload);

  if (registerResult.error) {
    return { error: registerResult.error };
  }

  const subResult = activateSubscription(registerResult.user.email, planId, payment);

  if (subResult.error) {
    return { error: subResult.error };
  }

  setSession(buildSessionFromUser(subResult.user));
  clearPendingRegistration();

  return { user: subResult.user, subscription: subResult.subscription };
}
