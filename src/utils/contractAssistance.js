import { pushUserNotification } from './notifications';

const CONTRACT_KEY = 'proservice_contract_requests';

export const CONTRACT_STATUS_LABELS = {
  open: 'En cours d\'examen',
  in_review: 'En cours d\'examen',
  resolved: 'Traitée',
};

function loadAll() {
  try {
    return JSON.parse(localStorage.getItem(CONTRACT_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveAll(list) {
  localStorage.setItem(CONTRACT_KEY, JSON.stringify(list));
}

export function getContractRequestsByUser(email) {
  if (!email) return [];
  return loadAll()
    .filter((r) => r.userEmail === email)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getContractRequestById(id) {
  return loadAll().find((r) => r.id === id) || null;
}

export function saveContractRequest(payload) {
  const entry = {
    id: `ctr-${Date.now()}`,
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    adminResponse: null,
    resolvedAt: null,
    ...payload,
  };

  const list = loadAll();
  list.unshift(entry);
  saveAll(list);

  pushUserNotification(payload.userEmail, {
    id: `notif-contract-${entry.id}`,
    title: 'Demande d\'assistance enregistrée',
    message: 'Notre équipe partenaires examine votre dossier sous 48 h ouvrées.',
    type: 'info',
    link: '/assistance-contrat?tab=history',
    createdAt: entry.createdAt,
  });

  return entry;
}

export function getAllContractRequests() {
  return loadAll();
}

export function resolveContractRequest(id, adminNote) {
  const list = loadAll();
  const target = list.find((r) => r.id === id);
  if (!target) return null;

  const updated = list.map((r) =>
    r.id === id
      ? {
          ...r,
          status: 'resolved',
          adminResponse: adminNote?.trim() || 'Votre demande a été traitée par l\'équipe ProService.',
          resolvedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      : r
  );
  saveAll(updated);

  const resolved = updated.find((r) => r.id === id);
  pushUserNotification(resolved.userEmail, {
    id: `notif-contract-resolved-${id}`,
    title: 'Assistance contrat traitée',
    message: resolved.adminResponse,
    type: 'success',
    link: '/assistance-contrat?tab=history',
    createdAt: resolved.resolvedAt,
  });

  return resolved;
}
