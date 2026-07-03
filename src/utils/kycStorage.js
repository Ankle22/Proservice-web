import { normalizeKycDocument } from './kycDocuments';

const KYC_PREFIX = 'proservice_kyc';

function storageKey(email, docId) {
  return `${KYC_PREFIX}_${email.trim().toLowerCase()}_${docId}`;
}

export function saveKycDocumentsForUser(email, documents = {}) {
  const meta = {};

  Object.entries(documents).forEach(([docId, raw]) => {
    const doc = normalizeKycDocument(raw);
    if (!doc?.fileName) return;

    if (raw && typeof raw === 'object' && raw.dataUrl) {
      try {
        localStorage.setItem(storageKey(email, docId), JSON.stringify(raw));
      } catch {
        throw new Error(
          'Espace de stockage insuffisant. Réduisez la taille des fichiers (max. 2 Mo).'
        );
      }
    }

    meta[docId] = {
      fileName: doc.fileName,
      mimeType: doc.mimeType || null,
      uploadedAt: raw?.uploadedAt || new Date().toISOString(),
      stored: !!(raw && typeof raw === 'object' && raw.dataUrl),
    };
  });

  return meta;
}

export function loadKycDocument(email, docId) {
  try {
    const raw = localStorage.getItem(storageKey(email, docId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadKycDocumentsForUser(email, documentsMeta = {}) {
  const hydrated = {};

  Object.entries(documentsMeta).forEach(([docId, meta]) => {
    const stored = loadKycDocument(email, docId);
    if (stored?.dataUrl) {
      hydrated[docId] = stored;
      return;
    }

    if (meta && typeof meta === 'object' && meta.dataUrl) {
      hydrated[docId] = meta;
      try {
        localStorage.setItem(storageKey(email, docId), JSON.stringify(meta));
      } catch {
        /* quota */
      }
      return;
    }

    if (typeof meta === 'string') {
      hydrated[docId] = { fileName: meta, mimeType: null, dataUrl: null };
      return;
    }

    if (meta) {
      hydrated[docId] = { ...meta, dataUrl: null };
    }
  });

  return hydrated;
}

/** Charge les documents pour l'admin ; migre les anciens dossiers inline si besoin. */
export function migrateInlineKycDocuments(user) {
  if (!user?.email || !user.documents) return {};

  const hasInlineData = Object.values(user.documents).some(
    (doc) => doc && typeof doc === 'object' && doc.dataUrl
  );

  if (hasInlineData) {
    try {
      const meta = saveKycDocumentsForUser(user.email, user.documents);
      return { hydrated: loadKycDocumentsForUser(user.email, meta), meta };
    } catch {
      return { hydrated: user.documents, meta: null };
    }
  }

  return {
    hydrated: loadKycDocumentsForUser(user.email, user.documents),
    meta: null,
  };
}
