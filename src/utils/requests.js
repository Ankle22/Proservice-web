import { pushUserNotification } from './notifications';
import {
  getOrCreateConversation,
  appendMessage,
  updateConversationMeta,
} from './messages';
import { CATEGORY_BY_ID } from '../constants/categories';
import { getGroupById, getGroupMembers, getProfessionalById } from '../constants/professionals';

const REQUESTS_KEY = 'proservice_requests';
const SEEDED_KEY = 'proservice_requests_seeded';

export const REQUEST_TABS = [
  { id: 'in_progress', label: 'En cours' },
  { id: 'completed', label: 'Terminées' },
  { id: 'cancelled', label: 'Annulées' },
];

const SEED_BY_EMAIL = {
  'demo@client.cm': [
    {
      id: 'req-1',
      clientEmail: 'demo@client.cm',
      clientName: 'Amélie Fotso',
      professionalId: '1',
      professionalName: 'Ibrahim Aboubakar',
      mode: 'direct',
      title: 'Fuite sous l\'évier',
      category: 'plomberie',
      location: 'Douala, Akwa',
      description: 'Fuite d\'eau sous l\'évier de la cuisine, besoin d\'une intervention rapide.',
      urgency: 'urgent',
      preferredDate: null,
      status: 'in_progress',
      statusLabel: 'En attente de réponse',
      conversationId: 'conv-1',
      quotesCount: 0,
      createdAt: '2026-06-14T10:00:00.000Z',
    },
    {
      id: 'req-demo-completed',
      clientEmail: 'demo@client.cm',
      clientName: 'Amélie Fotso',
      professionalId: '2',
      professionalName: 'Grace Ewane',
      mode: 'mediation',
      title: 'Installation prises cuisine',
      category: 'electricite',
      location: 'Yaoundé, Bastos',
      description: 'Ajout de 4 prises et mise aux normes du circuit cuisine.',
      urgency: 'normal',
      preferredDate: null,
      status: 'completed',
      statusLabel: 'Terminée',
      conversationId: 'conv-demo-completed',
      quotesCount: 1,
      quote: {
        amount: 45000,
        currency: 'FCFA',
        note: 'Fourniture et pose, déplacement inclus.',
        createdAt: '2026-06-10T09:00:00.000Z',
        proName: 'Grace Ewane',
      },
      quoteAcceptedAt: '2026-06-10T11:00:00.000Z',
      missionStartedAt: '2026-06-12T08:30:00.000Z',
      completedAt: '2026-06-12T14:00:00.000Z',
      createdAt: '2026-06-09T16:00:00.000Z',
    },
  ],
};

function loadStore() {
  try {
    return JSON.parse(localStorage.getItem(REQUESTS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveStore(store) {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(store));
}

function loadSeeded() {
  try {
    return JSON.parse(localStorage.getItem(SEEDED_KEY) || '{}');
  } catch {
    return {};
  }
}

export function seedRequestsIfNeeded(email) {
  if (!email) return;

  const seed = SEED_BY_EMAIL[email];
  if (!seed?.length) {
    const seeded = loadSeeded();
    if (!seeded[email]) {
      seeded[email] = true;
      localStorage.setItem(SEEDED_KEY, JSON.stringify(seeded));
    }
    return;
  }

  const store = loadStore();
  const list = [...(store[email] || [])];
  const existingIds = new Set(list.map((r) => r.id));
  let changed = false;

  seed.forEach((item) => {
    if (!existingIds.has(item.id)) {
      list.push({ ...item });
      changed = true;
    }
  });

  if (changed) {
    store[email] = list;
    saveStore(store);
  }

  const seeded = loadSeeded();
  seeded[email] = true;
  localStorage.setItem(SEEDED_KEY, JSON.stringify(seeded));
}

export function getClientRequests(email) {
  if (!email) return [];
  seedRequestsIfNeeded(email);
  return loadStore()[email] || [];
}

export function getAllRequests() {
  const store = loadStore();
  return Object.values(store).flat();
}

export function getRequestById(email, id) {
  return getClientRequests(email).find((r) => r.id === id)
    || getAllRequests().find((r) => r.id === id);
}

export function getRequestByConversationId(conversationId) {
  if (!conversationId) return null;
  return getAllRequests().find((r) => r.conversationId === conversationId) || null;
}

export function getIncomingRequestsForProfessional(professionalId) {
  if (!professionalId) return [];
  const pro = getProfessionalById(professionalId);
  return getAllRequests()
    .filter((r) => {
      if (r.professionalId === professionalId) return true;
      if (r.requestType === 'group' && pro?.groupId && r.groupId === pro.groupId) return true;
      return false;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function filterRequestsByStatus(email, status) {
  return getClientRequests(email).filter((r) => r.status === status);
}

function formatLocation(pro) {
  if (!pro) return '';
  return [pro.city, pro.district].filter(Boolean).join(', ');
}

export function createServiceRequest(clientEmail, clientName, payload) {
  const {
    professionalId,
    professionalName,
    mode = 'direct',
    title,
    category,
    location,
    description,
    urgency = 'normal',
    preferredDate = '',
    requestType = 'individual',
    groupId = null,
    groupName = null,
    memberCount = null,
    isSos = false,
    surgeRate = null,
    assignedProfessionalName = null,
  } = payload;

  const requestId = `req-${Date.now()}`;
  const now = new Date().toISOString();
  const conversation = getOrCreateConversation(clientEmail, {
    professionalId,
    proName: professionalName,
    requestId,
    requestTitle: title,
  });

  const mediationNote = mode === 'mediation' ? ' (via médiation ProService)' : '';
  const groupNote = requestType === 'group' ? ' — réservation équipe' : '';
  const sosNote = isSos ? ' — intervention SOS' : '';

  appendMessage(conversation.id, {
    sender: 'client',
    text: `Demande ouverte : « ${title} »${mediationNote}${groupNote}${sosNote}. Consultez le dossier dans Demandes pour le détail complet.`,
  });

  const firstName = clientName.trim().split(/\s+/)[0] || 'Bonjour';
  const proReplyName = requestType === 'group' ? `L'équipe ${professionalName}` : professionalName;
  appendMessage(conversation.id, {
    sender: 'pro',
    text: `Bonjour ${firstName}, votre dossier « ${title} » est bien enregistré. On peut en discuter ici si vous avez des questions.`,
  });

  updateConversationMeta(conversation.id, clientEmail, {
    lastMessage: `Bonjour ${firstName}, votre dossier « ${title} » est bien enregistré. On peut en discuter ici si vous avez des questions.`,
    unread: 1,
  });

  let statusLabel = mode === 'mediation' ? 'En médiation' : 'En attente de réponse';
  if (isSos) statusLabel = 'SOS — Intervention urgente';
  if (requestType === 'group') statusLabel = 'Équipe assignée — En attente';

  const request = {
    id: requestId,
    clientEmail,
    clientName,
    professionalId,
    professionalName,
    mode,
    title,
    category,
    location,
    description,
    urgency,
    preferredDate: preferredDate || null,
    status: 'in_progress',
    statusLabel,
    conversationId: conversation.id,
    quotesCount: 0,
    createdAt: now,
    requestType,
    groupId,
    groupName,
    memberCount,
    isSos: Boolean(isSos),
    surgeRate: surgeRate || null,
    assignedProfessionalName: assignedProfessionalName || null,
  };

  const store = loadStore();
  const list = store[clientEmail] || [];
  store[clientEmail] = [request, ...list];
  saveStore(store);

  const notifTitle = isSos
    ? 'Demande SOS envoyée'
    : requestType === 'group'
      ? 'Réservation équipe envoyée'
      : 'Demande envoyée';

  const notifMessage = isSos
    ? `${assignedProfessionalName || professionalName} a été alerté pour une intervention urgente.`
    : requestType === 'group'
      ? `Votre demande a été transmise à l'équipe ${professionalName}.`
      : `Votre demande a été transmise à ${professionalName}.`;

  pushUserNotification(clientEmail, {
    id: `notif-req-${requestId}`,
    title: notifTitle,
    message: notifMessage,
    type: isSos ? 'warning' : 'success',
    link: `/demandes/${requestId}`,
    createdAt: now,
  });

  pushUserNotification(clientEmail, {
    id: `notif-msg-${conversation.id}-${Date.now()}`,
    title: 'Conversation ouverte',
    message: `${proReplyName} peut échanger avec vous dans Messages.`,
    type: 'info',
    link: `/messages/${conversation.id}`,
    createdAt: now,
  });

  return { request, conversationId: conversation.id };
}

export function createSosRequest(clientEmail, clientName, payload) {
  const {
    professionalId,
    professionalName,
    category,
    location,
    description,
    surgeRate = 1.25,
  } = payload;

  const categoryLabel = CATEGORY_BY_ID[category]?.label || 'Urgence';
  const title = `SOS — ${categoryLabel}`;

  return createServiceRequest(clientEmail, clientName, {
    professionalId,
    professionalName,
    mode: 'mediation',
    title,
    category: category || 'plomberie',
    location,
    description,
    urgency: 'sos',
    preferredDate: '',
    isSos: true,
    surgeRate,
    assignedProfessionalName: professionalName,
  });
}

export function createGroupRequest(clientEmail, clientName, payload) {
  const {
    groupId,
    mode = 'mediation',
    title,
    category,
    location,
    description,
    urgency = 'normal',
    preferredDate = '',
  } = payload;

  const group = getGroupById(groupId);
  if (!group) {
    return { error: 'Équipe introuvable.' };
  }

  const members = getGroupMembers(groupId);
  const lead = members[0] || { id: group.id, name: group.name };

  return createServiceRequest(clientEmail, clientName, {
    professionalId: lead.id,
    professionalName: group.name,
    mode,
    title,
    category: category || group.category,
    location,
    description,
    urgency,
    preferredDate,
    requestType: 'group',
    groupId: group.id,
    groupName: group.name,
    memberCount: members.length || group.memberCount,
  });
}

export const REQUEST_STATUS = {
  IN_PROGRESS: 'in_progress',
  QUOTE_SENT: 'quote_sent',
  QUOTE_ACCEPTED: 'quote_accepted',
  IN_MISSION: 'in_mission',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const REQUEST_STATUS_LABELS = {
  in_progress: 'En attente de réponse',
  quote_sent: 'Devis envoyé',
  quote_accepted: 'Devis accepté',
  in_mission: 'Mission en cours',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

function patchRequest(requestId, patch) {
  const store = loadStore();
  let updated = null;

  Object.keys(store).forEach((email) => {
    const list = store[email];
    const idx = list.findIndex((r) => r.id === requestId);
    if (idx !== -1) {
      list[idx] = {
        ...list[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      updated = list[idx];
    }
  });

  if (updated) saveStore(store);
  return updated;
}

export function submitQuote(requestId, { amount, note, proName }) {
  const quote = {
    amount: Number(amount),
    currency: 'FCFA',
    note: note?.trim() || '',
    createdAt: new Date().toISOString(),
    proName: proName || '',
  };

  const updated = patchRequest(requestId, {
    status: REQUEST_STATUS.QUOTE_SENT,
    statusLabel: REQUEST_STATUS_LABELS.quote_sent,
    quote,
    quotesCount: 1,
  });

  if (updated) {
    pushUserNotification(updated.clientEmail, {
      id: `notif-quote-${requestId}`,
      title: 'Devis reçu',
      message: `${proName || 'Le professionnel'} vous a envoyé un devis de ${quote.amount.toLocaleString('fr-FR')} FCFA.`,
      type: 'info',
      link: `/demandes/${requestId}`,
      createdAt: quote.createdAt,
    });
  }

  return updated;
}

export function acceptQuote(requestId) {
  const updated = patchRequest(requestId, {
    status: REQUEST_STATUS.QUOTE_ACCEPTED,
    statusLabel: REQUEST_STATUS_LABELS.quote_accepted,
    quoteAcceptedAt: new Date().toISOString(),
  });

  if (updated?.quote?.proName) {
    pushUserNotification(updated.clientEmail, {
      id: `notif-quote-accepted-${requestId}`,
      title: 'Devis accepté',
      message: 'Le client a accepté votre devis. Vous pouvez démarrer la mission.',
      type: 'success',
      link: `/demandes/${requestId}`,
      createdAt: new Date().toISOString(),
    });
  }

  return updated;
}

export function rejectQuote(requestId) {
  return patchRequest(requestId, {
    status: REQUEST_STATUS.IN_PROGRESS,
    statusLabel: 'Devis refusé — en attente',
    quote: null,
    quotesCount: 0,
  });
}

export function startMission(requestId) {
  return patchRequest(requestId, {
    status: REQUEST_STATUS.IN_MISSION,
    statusLabel: REQUEST_STATUS_LABELS.in_mission,
    missionStartedAt: new Date().toISOString(),
  });
}

export function completeMission(requestId) {
  const updated = patchRequest(requestId, {
    status: REQUEST_STATUS.COMPLETED,
    statusLabel: REQUEST_STATUS_LABELS.completed,
    completedAt: new Date().toISOString(),
  });

  if (updated?.clientEmail) {
    pushUserNotification(updated.clientEmail, {
      id: `notif-complete-${requestId}`,
      title: 'Mission terminée',
      message: `Votre mission « ${updated.title} » est terminée. Notez ${updated.professionalName} pour aider la communauté.`,
      type: 'info',
      link: `/demandes/${requestId}`,
      createdAt: new Date().toISOString(),
    });
  }

  return updated;
}

export function cancelRequest(requestId) {
  return patchRequest(requestId, {
    status: REQUEST_STATUS.CANCELLED,
    statusLabel: REQUEST_STATUS_LABELS.cancelled,
    cancelledAt: new Date().toISOString(),
  });
}

export function buildDefaultLocation(user, pro) {
  if (user?.city) {
    return [user.city, user.district].filter(Boolean).join(', ');
  }
  return formatLocation(pro);
}
