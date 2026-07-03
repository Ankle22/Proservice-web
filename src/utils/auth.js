import {
  ACCOUNT_TYPES,
  VALIDATION_STATUS,
  ADMIN_ROLES,
} from '../constants/accounts';
import { saveKycDocumentsForUser } from './kycStorage';

const USERS_KEY = 'proservice_users';
const SESSION_KEY = 'proservice_session';
const COMPLAINTS_KEY = 'proservice_complaints';
const ADMIN_SEED_KEY = 'proservice_admin_seeded';
const DEMO_CLIENT_SEED_KEY = 'proservice_demo_client_seeded';

const authListeners = new Set();

export function subscribeAuthChange(listener) {
  authListeners.add(listener);
  return () => authListeners.delete(listener);
}

function notifyAuthChange() {
  authListeners.forEach((listener) => listener());
}

const DEFAULT_ADMIN = {
  name: 'Super Administrateur ProService',
  email: 'admin@proservice.cm',
  password: 'admin123',
  phone: '+237 6 00 00 00 00',
  accountType: ACCOUNT_TYPES.ADMIN,
  adminRole: ADMIN_ROLES.SUPER,
  validationStatus: VALIDATION_STATUS.VALIDATED,
  createdAt: new Date().toISOString(),
};

const DEFAULT_DEMO_CLIENT = {
  name: 'Amélie Fotso',
  email: 'demo@client.cm',
  password: 'demo123',
  phone: '+237 6 77 00 00 01',
  accountType: ACCOUNT_TYPES.CLIENT,
  validationStatus: VALIDATION_STATUS.VALIDATED,
  city: 'Douala',
  district: 'Akwa',
  createdAt: new Date().toISOString(),
};

export function seedAdminIfNeeded() {
  if (localStorage.getItem(ADMIN_SEED_KEY)) return;

  const users = getUsers();
  if (!users.some((u) => u.accountType === ACCOUNT_TYPES.ADMIN)) {
    users.push({ ...DEFAULT_ADMIN });
    saveUsers(users);
  }
  localStorage.setItem(ADMIN_SEED_KEY, '1');
}

export function seedDemoClientIfNeeded() {
  if (localStorage.getItem(DEMO_CLIENT_SEED_KEY)) return;

  const users = getUsers();
  if (!users.some((u) => u.email === DEFAULT_DEMO_CLIENT.email)) {
    users.push({ ...DEFAULT_DEMO_CLIENT });
    saveUsers(users);
  }
  localStorage.setItem(DEMO_CLIENT_SEED_KEY, '1');
}

export function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function findUserByEmail(email) {
  return getUsers().find((u) => u.email === email.trim());
}

export function updateUser(email, patch) {
  const users = getUsers();
  const index = users.findIndex((u) => u.email === email);
  if (index === -1) return null;

  users[index] = { ...users[index], ...patch, updatedAt: new Date().toISOString() };
  saveUsers(users);

  const session = getSession();
  if (session?.email === email) {
    setSession(buildSessionFromUser(users[index]));
  }

  return users[index];
}

export function registerUser(userData) {
  const users = getUsers();
  if (users.some((u) => u.email === userData.email.trim())) {
    return { error: 'Un compte existe déjà avec cet email.' };
  }

  const { documents, ...rest } = userData;
  const email = userData.email.trim();
  let documentsMeta = {};

  try {
    if (documents && Object.keys(documents).length > 0) {
      documentsMeta = saveKycDocumentsForUser(email, documents);
    }
  } catch (err) {
    return { error: err.message || 'Impossible d\'enregistrer les documents KYC.' };
  }

  const user = {
    ...rest,
    email,
    documents: documentsMeta,
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  saveUsers(users);
  return { user };
}

export function buildSessionFromUser(user) {
  return {
    email: user.email,
    name: user.name,
    accountType: user.accountType,
    adminRole: user.adminRole || null,
    validationStatus: user.validationStatus,
    businessName: user.businessName || null,
  };
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

export function setSession(session) {
  if (session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
  notifyAuthChange();
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  notifyAuthChange();
}

/**
 * Déconnexion puis redirection vers le formulaire de connexion.
 */
export function logoutAndGoToLogin(navigate) {
  logout();
  navigate('/connexion', { replace: true });
}

export function isProvider(accountType) {
  return accountType === ACCOUNT_TYPES.TECHNICIAN || accountType === ACCOUNT_TYPES.ENTERPRISE;
}

export function isAdmin(user) {
  return user?.accountType === ACCOUNT_TYPES.ADMIN;
}

export function isSuperAdmin(user) {
  return isAdmin(user) && user.adminRole === ADMIN_ROLES.SUPER;
}

export function getAdminUsers() {
  return getUsers().filter((u) => u.accountType === ACCOUNT_TYPES.ADMIN);
}

export function changePassword(email, currentPassword, newPassword) {
  const user = findUserByEmail(email);
  if (!user) return { error: 'Compte introuvable.' };
  if (user.password !== currentPassword) {
    return { error: 'Mot de passe actuel incorrect.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { error: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' };
  }
  if (newPassword === currentPassword) {
    return { error: 'Le nouveau mot de passe doit être différent de l\'actuel.' };
  }

  updateUser(email, { password: newPassword });
  return { success: true };
}

export function createAdminAccount(creatorEmail, { name, email, phone, password }) {
  const creator = findUserByEmail(creatorEmail);
  if (!isSuperAdmin(creator)) {
    return { error: 'Seul un super administrateur peut créer des comptes admin.' };
  }

  const trimmedEmail = email.trim();
  if (!name?.trim() || !trimmedEmail || !password) {
    return { error: 'Nom, email et mot de passe sont obligatoires.' };
  }
  if (password.length < 6) {
    return { error: 'Le mot de passe doit contenir au moins 6 caractères.' };
  }
  if (getUsers().some((u) => u.email === trimmedEmail)) {
    return { error: 'Un compte existe déjà avec cet email.' };
  }

  const admin = {
    name: name.trim(),
    email: trimmedEmail,
    password,
    phone: phone?.trim() || '',
    accountType: ACCOUNT_TYPES.ADMIN,
    adminRole: ADMIN_ROLES.ADMIN,
    validationStatus: VALIDATION_STATUS.VALIDATED,
    createdAt: new Date().toISOString(),
    createdBy: creatorEmail,
  };

  const users = getUsers();
  users.push(admin);
  saveUsers(users);
  return { user: admin };
}

function providerHasActiveSubscription(user) {
  if (!user?.subscription) return false;
  if (user.subscription.status !== 'active') return false;
  if (!user.subscription.expiresAt) return true;
  return new Date(user.subscription.expiresAt) > new Date();
}

export function canPerformKeyActions(user) {
  if (!user) return false;
  if (user.accountType === ACCOUNT_TYPES.ADMIN) return true;
  if (user.accountType === ACCOUNT_TYPES.CLIENT) return true;
  if (isProvider(user.accountType)) {
    return (
      user.validationStatus === VALIDATION_STATUS.VALIDATED &&
      providerHasActiveSubscription(user)
    );
  }
  return false;
}

export function migrateLegacyUsers() {
  const users = getUsers().map((user) => {
    let migrated = user;

    if (!user.accountType) {
      if (user.role === 'pro') {
        migrated = {
          ...user,
          accountType: user.businessName
            ? ACCOUNT_TYPES.ENTERPRISE
            : ACCOUNT_TYPES.TECHNICIAN,
          validationStatus: VALIDATION_STATUS.PENDING,
          kycCompleted: false,
        };
      } else {
        migrated = {
          ...user,
          accountType: ACCOUNT_TYPES.CLIENT,
          validationStatus: VALIDATION_STATUS.VALIDATED,
        };
      }
    }

    if (migrated.accountType === ACCOUNT_TYPES.ADMIN && !migrated.adminRole) {
      migrated = {
        ...migrated,
        adminRole: migrated.email === DEFAULT_ADMIN.email
          ? ADMIN_ROLES.SUPER
          : ADMIN_ROLES.ADMIN,
      };
    }

    return migrated;
  });

  saveUsers(users);
}

export function getComplaints() {
  try {
    return JSON.parse(localStorage.getItem(COMPLAINTS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function getComplaintsByUser(email) {
  return getComplaints().filter((c) => c.userEmail === email);
}

export function getComplaintById(id) {
  return getComplaints().find((c) => c.id === id) || null;
}

export function saveComplaint(complaint) {
  const complaints = getComplaints();
  const entry = {
    id: `rec-${Date.now()}`,
    complaintType: complaint.complaintType || 'kyc',
    attachments: complaint.attachments || [],
    relatedRequestId: complaint.relatedRequestId || null,
    category: complaint.category || null,
    ...complaint,
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  complaints.unshift(entry);
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(complaints));
  return entry;
}

export function resolveComplaint(id, { adminEmail, adminName, adminNote }) {
  const complaints = getComplaints();
  const target = complaints.find((c) => c.id === id);
  if (!target || target.status === 'resolved') return null;

  const updated = complaints.map((c) =>
    c.id === id
      ? {
          ...c,
          status: 'resolved',
          resolvedAt: new Date().toISOString(),
          resolvedBy: adminEmail,
          resolvedByName: adminName,
          adminResponse: adminNote?.trim() || null,
          updatedAt: new Date().toISOString(),
        }
      : c
  );
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(updated));

  return updated.find((c) => c.id === id);
}

export function reopenComplaint(id) {
  const complaints = getComplaints().map((c) =>
    c.id === id
      ? {
          ...c,
          status: 'open',
          resolvedAt: null,
          resolvedBy: null,
          resolvedByName: null,
          adminResponse: null,
          updatedAt: new Date().toISOString(),
        }
      : c
  );
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(complaints));
  return complaints.find((c) => c.id === id) || null;
}

export function updateComplaintStatus(id, status) {
  if (status === 'resolved') {
    const session = getSession();
    return resolveComplaint(id, {
      adminEmail: session?.email || 'admin',
      adminName: session?.name || 'Administrateur',
      adminNote: null,
    });
  }

  const complaints = getComplaints().map((c) =>
    c.id === id ? { ...c, status, updatedAt: new Date().toISOString() } : c
  );
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(complaints));
  return complaints.find((c) => c.id === id) || null;
}

export function getPostLoginPath() {
  return '/';
}
