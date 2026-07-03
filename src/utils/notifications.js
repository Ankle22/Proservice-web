import { ACCOUNT_TYPES, ADMIN_ROLES } from '../constants/accounts';

const NOTIFICATIONS_KEY = 'proservice_notifications';
const SEEDED_KEY = 'proservice_notifications_seeded';

const DEFAULT_BY_TYPE = {
  [ACCOUNT_TYPES.CLIENT]: [
    {
      id: 'notif-client-1',
      title: 'Devis reçu',
      message: 'Un professionnel vous a envoyé un devis pour votre demande de plomberie.',
      type: 'info',
      link: '/messages',
      read: false,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'notif-client-2',
      title: 'Rappel de rendez-vous',
      message: 'Intervention prévue demain à 10h. Pensez à confirmer votre disponibilité.',
      type: 'warning',
      link: '/demandes',
      read: false,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'notif-client-3',
      title: 'Nouveau message',
      message: 'Un professionnel a répondu à votre demande de devis.',
      type: 'info',
      link: '/messages/conv-1',
      read: true,
      createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
  ],
  [ACCOUNT_TYPES.TECHNICIAN]: [
    {
      id: 'notif-tech-1',
      title: 'Nouvelle demande',
      message: 'Un client recherche un technicien disponible à Douala, Akwa.',
      type: 'info',
      link: '/demandes',
      read: false,
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      id: 'notif-tech-2',
      title: 'Devis accepté',
      message: 'Votre devis pour la mission #1247 a été accepté par le client.',
      type: 'success',
      link: '/demandes',
      read: false,
      createdAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: 'notif-tech-3',
      title: 'Profil consulté',
      message: 'Votre profil a été consulté 5 fois cette semaine.',
      type: 'info',
      link: '/profil',
      read: true,
      createdAt: new Date(Date.now() - 259200000).toISOString(),
    },
  ],
  [ACCOUNT_TYPES.ENTERPRISE]: [
    {
      id: 'notif-ent-1',
      title: 'Nouvelle demande entreprise',
      message: 'Un client souhaite une intervention pour une équipe complète.',
      type: 'info',
      link: '/demandes',
      read: false,
      createdAt: new Date(Date.now() - 2400000).toISOString(),
    },
    {
      id: 'notif-ent-2',
      title: 'Contrat partenaire',
      message: 'Un nouveau contrat partenaire est disponible à consulter.',
      type: 'info',
      link: '/ressources',
      read: false,
      createdAt: new Date(Date.now() - 10800000).toISOString(),
    },
    {
      id: 'notif-ent-3',
      title: 'Mission terminée',
      message: 'La mission #892 a été clôturée avec succès.',
      type: 'success',
      link: '/demandes',
      read: true,
      createdAt: new Date(Date.now() - 345600000).toISOString(),
    },
  ],
  [ACCOUNT_TYPES.ADMIN]: [
    {
      id: 'notif-admin-1',
      title: 'Dossier KYC en attente',
      message: 'Un nouveau compte professionnel attend votre validation.',
      type: 'warning',
      link: '/admin',
      read: false,
      createdAt: new Date(Date.now() - 1200000).toISOString(),
    },
    {
      id: 'notif-admin-2',
      title: 'Réclamation ouverte',
      message: 'Un professionnel a déposé une réclamation sur son statut de compte.',
      type: 'warning',
      link: '/admin',
      read: false,
      createdAt: new Date(Date.now() - 5400000).toISOString(),
    },
    {
      id: 'notif-admin-3',
      title: 'Compte validé',
      message: 'Le dossier KYC de TechServices SARL a été approuvé avec succès.',
      type: 'success',
      link: '/admin',
      read: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ],
};

const SUPER_ADMIN_EXTRA = {
  id: 'notif-admin-super-1',
  title: 'Gestion de l\'équipe',
  message: 'Pensez à vérifier les accès administrateurs de la plateforme.',
  type: 'info',
  link: '/admin/equipe',
  read: false,
  createdAt: new Date(Date.now() - 900000).toISOString(),
};

/** Liens par défaut pour les notifications seed / anciennes sans `link`. */
const LINK_FALLBACKS = {
  'notif-client-1': '/messages',
  'notif-client-2': '/demandes',
  'notif-client-3': '/messages/conv-1',
  'notif-tech-1': '/demandes',
  'notif-tech-2': '/demandes',
  'notif-tech-3': '/profil',
  'notif-ent-1': '/demandes',
  'notif-ent-3': '/demandes',
};

function withResolvedLink(notification) {
  if (!notification) return notification;

  let link = notification.link || LINK_FALLBACKS[notification.id] || null;

  if (!link && notification.id?.startsWith('notif-req-')) {
    const requestId = notification.id.replace('notif-req-', '');
    if (requestId) link = `/demandes/${requestId}`;
  }

  return link === notification.link ? notification : { ...notification, link };
}

function loadStore() {
  try {
    return JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveStore(store) {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(store));
}

function loadSeeded() {
  try {
    return JSON.parse(localStorage.getItem(SEEDED_KEY) || '{}');
  } catch {
    return {};
  }
}

export function seedNotificationsIfNeeded(email, accountType, adminRole = null) {
  if (!email || !DEFAULT_BY_TYPE[accountType]) return;

  const seeded = loadSeeded();
  if (seeded[email]) return;

  const store = loadStore();
  const notifications = DEFAULT_BY_TYPE[accountType].map((n) => ({ ...n }));

  if (accountType === ACCOUNT_TYPES.ADMIN && adminRole === ADMIN_ROLES.SUPER) {
    notifications.unshift({ ...SUPER_ADMIN_EXTRA });
  }

  store[email] = notifications;
  saveStore(store);

  seeded[email] = true;
  localStorage.setItem(SEEDED_KEY, JSON.stringify(seeded));
}

export function getNotifications(email, accountType, adminRole = null) {
  if (!email) return [];
  seedNotificationsIfNeeded(email, accountType, adminRole);
  return (loadStore()[email] || []).map(withResolvedLink);
}

export function getUnreadCount(email, accountType, adminRole = null) {
  return getNotifications(email, accountType, adminRole).filter((n) => !n.read).length;
}

export function markNotificationRead(email, id) {
  const store = loadStore();
  const list = store[email];
  if (!list) return;

  store[email] = list.map((n) =>
    n.id === id ? { ...n, read: true } : n
  );
  saveStore(store);
}

export function markAllNotificationsRead(email) {
  const store = loadStore();
  const list = store[email];
  if (!list) return;

  store[email] = list.map((n) => ({ ...n, read: true }));
  saveStore(store);
}

export function pushUserNotification(email, notification) {
  if (!email || !notification?.id) return;

  const store = loadStore();
  const list = store[email] || [];
  if (list.some((n) => n.id === notification.id)) return;

  store[email] = [{ ...notification, read: false }, ...list];
  saveStore(store);
}

export function notifyComplaintResolved(complaint, adminNote) {
  pushUserNotification(complaint.userEmail, {
    id: `notif-complaint-resolved-${complaint.id}`,
    title: 'Réclamation traitée',
    message:
      adminNote?.trim() ||
      'Votre réclamation a été examinée par l\'équipe ProService.',
    type: 'success',
    link: '/reclamation?tab=history',
    createdAt: new Date().toISOString(),
  });
}

export function shouldShowNotifications(session) {
  if (!session) return false;
  return [
    ACCOUNT_TYPES.CLIENT,
    ACCOUNT_TYPES.TECHNICIAN,
    ACCOUNT_TYPES.ENTERPRISE,
    ACCOUNT_TYPES.ADMIN,
  ].includes(session.accountType);
}
