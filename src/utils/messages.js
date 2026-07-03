import { ACCOUNT_TYPES } from '../constants/accounts';

const CONVERSATIONS_KEY = 'proservice_conversations';
const MESSAGES_KEY = 'proservice_chat_messages';
const SEEDED_KEY = 'proservice_messaging_seeded';

const CLIENT_SEED_CONVERSATIONS = [
  {
    id: 'conv-1',
    professionalId: '1',
    proName: 'Ibrahim Aboubakar',
    requestId: 'req-1',
    requestTitle: 'Fuite sous l\'évier',
    lastMessage: 'Je peux passer demain à 14h, ça vous convient ?',
    timestamp: '10:32',
    unread: 2,
  },
  {
    id: 'conv-2',
    professionalId: '2',
    proName: 'Grace Ewane',
    requestId: null,
    requestTitle: null,
    lastMessage: 'Le devis est prêt, vous pouvez le consulter.',
    timestamp: 'Hier',
    unread: 0,
  },
];

const CLIENT_SEED_MESSAGES = {
  'conv-1': [
    { id: 'm1', sender: 'pro', text: 'Bonjour, j\'ai bien reçu votre demande pour la fuite.', time: '09:15', createdAt: '2026-06-17T09:15:00.000Z' },
    { id: 'm2', sender: 'client', text: 'Bonjour Ibrahim, oui c\'est assez urgent.', time: '09:18', createdAt: '2026-06-17T09:18:00.000Z' },
    { id: 'm3', sender: 'pro', text: 'Je peux passer demain à 14h, ça vous convient ?', time: '10:32', createdAt: '2026-06-17T10:32:00.000Z' },
  ],
  'conv-2': [
    { id: 'm1', sender: 'pro', text: 'Bonjour, je prépare votre devis.', time: '14:00', createdAt: '2026-06-16T14:00:00.000Z' },
    { id: 'm2', sender: 'pro', text: 'Le devis est prêt, vous pouvez le consulter.', time: '16:30', createdAt: '2026-06-16T16:30:00.000Z' },
  ],
};

const PRO_SEED_CONVERSATIONS = [
  {
    id: 'pro-conv-1',
    clientName: 'Amélie Fotso',
    requestTitle: 'Fuite sous l\'évier',
    lastMessage: 'Bonjour, est-ce que vous êtes disponible demain ?',
    timestamp: '10:32',
    unread: 1,
  },
  {
    id: 'pro-conv-2',
    clientName: 'Jean Mbarga',
    requestTitle: 'Réparation robinet',
    lastMessage: 'Merci pour le devis, je valide.',
    timestamp: 'Hier',
    unread: 0,
  },
];

const PRO_SEED_MESSAGES = {
  'pro-conv-1': [
    { id: 'm1', sender: 'client', text: 'Bonjour, est-ce que vous êtes disponible demain ?', time: '10:32', createdAt: '2026-06-17T10:32:00.000Z' },
  ],
  'pro-conv-2': [
    { id: 'm1', sender: 'client', text: 'Merci pour le devis, je valide.', time: 'Hier', createdAt: '2026-06-16T18:00:00.000Z' },
  ],
};

function loadConversationsStore() {
  try {
    return JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveConversationsStore(store) {
  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(store));
}

function loadMessagesStore() {
  try {
    return JSON.parse(localStorage.getItem(MESSAGES_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveMessagesStore(store) {
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(store));
}

function loadSeeded() {
  try {
    return JSON.parse(localStorage.getItem(SEEDED_KEY) || '{}');
  } catch {
    return {};
  }
}

function formatChatTime(date = new Date()) {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function isProAccount(accountType) {
  return accountType === ACCOUNT_TYPES.TECHNICIAN || accountType === ACCOUNT_TYPES.ENTERPRISE;
}

export function seedMessagingIfNeeded(email, accountType) {
  if (!email || loadSeeded()[email]) return;

  const convStore = loadConversationsStore();
  const msgStore = loadMessagesStore();

  if (isProAccount(accountType)) {
    if (!convStore[email]?.length) {
      convStore[email] = PRO_SEED_CONVERSATIONS.map((c) => ({ ...c }));
      Object.entries(PRO_SEED_MESSAGES).forEach(([id, msgs]) => {
        if (!msgStore[id]) msgStore[id] = msgs.map((m) => ({ ...m }));
      });
    }
  } else if (!convStore[email]?.length) {
    convStore[email] = CLIENT_SEED_CONVERSATIONS.map((c) => ({ ...c }));
    Object.entries(CLIENT_SEED_MESSAGES).forEach(([id, msgs]) => {
      if (!msgStore[id]) msgStore[id] = msgs.map((m) => ({ ...m }));
    });
  }

  saveConversationsStore(convStore);
  saveMessagesStore(msgStore);

  const seeded = loadSeeded();
  seeded[email] = true;
  localStorage.setItem(SEEDED_KEY, JSON.stringify(seeded));
}

export function getConversationsForUser(email, accountType) {
  if (!email) return [];
  seedMessagingIfNeeded(email, accountType);
  return loadConversationsStore()[email] || [];
}

export function getConversationById(email, id, accountType) {
  return getConversationsForUser(email, accountType).find((c) => c.id === id);
}

export function getMessagesForConversation(conversationId) {
  return loadMessagesStore()[conversationId] || [];
}

export function getOrCreateConversation(clientEmail, { professionalId, proName, requestId, requestTitle }) {
  const convStore = loadConversationsStore();
  const list = convStore[clientEmail] || [];

  const existing = list.find((c) => c.professionalId === professionalId);
  if (existing) {
    if (requestId) {
      existing.requestId = requestId;
      existing.requestTitle = requestTitle;
      saveConversationsStore(convStore);
    }
    return existing;
  }

  const id = `conv-${professionalId}-${Date.now()}`;
  const conversation = {
    id,
    professionalId,
    proName,
    requestId: requestId || null,
    requestTitle: requestTitle || null,
    lastMessage: '',
    timestamp: 'Maintenant',
    unread: 0,
  };

  convStore[clientEmail] = [conversation, ...list];
  saveConversationsStore(convStore);
  saveMessagesStore({ ...loadMessagesStore(), [id]: [] });

  return conversation;
}

export function appendMessage(conversationId, { sender, text }) {
  const msgStore = loadMessagesStore();
  const messages = msgStore[conversationId] || [];
  const message = {
    id: `m-${Date.now()}-${messages.length}`,
    sender,
    text,
    time: formatChatTime(),
    createdAt: new Date().toISOString(),
  };
  msgStore[conversationId] = [...messages, message];
  saveMessagesStore(msgStore);
  return message;
}

export function updateConversationMeta(conversationId, email, { lastMessage, unread }) {
  const convStore = loadConversationsStore();
  const list = convStore[email];
  if (!list) return;

  convStore[email] = list.map((c) =>
    c.id === conversationId
      ? {
          ...c,
          lastMessage: lastMessage ?? c.lastMessage,
          unread: unread ?? c.unread,
          timestamp: 'Maintenant',
        }
      : c
  );
  saveConversationsStore(convStore);
}

export function markConversationRead(email, conversationId, accountType) {
  const convStore = loadConversationsStore();
  const list = convStore[email];
  if (!list) return;

  convStore[email] = list.map((c) =>
    c.id === conversationId ? { ...c, unread: 0 } : c
  );
  saveConversationsStore(convStore);
  seedMessagingIfNeeded(email, accountType);
}

export function sendMessageAsUser(email, conversationId, accountType, text) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const sender = isProAccount(accountType) ? 'pro' : 'client';
  const message = appendMessage(conversationId, { sender, text: trimmed });

  updateConversationMeta(conversationId, email, {
    lastMessage: trimmed,
    unread: 0,
  });

  return message;
}

export function getUnreadMessagesCount(email, accountType) {
  return getConversationsForUser(email, accountType).reduce((sum, c) => sum + (c.unread || 0), 0);
}

export function getConversationDisplayName(conversation, accountType) {
  if (isProAccount(accountType)) {
    return conversation.clientName || 'Client';
  }
  return conversation.proName || 'Professionnel';
}
