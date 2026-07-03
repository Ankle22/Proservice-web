import { KYC_DOCUMENTS, ACCOUNT_TYPES } from '../constants/accounts';

export const MAX_KYC_FILE_SIZE = 2 * 1024 * 1024;

export function normalizeKycDocument(value) {
  if (!value) return null;
  if (typeof value === 'string') {
    return { fileName: value, mimeType: null, dataUrl: null };
  }
  return value;
}

export function getDocumentFileName(doc) {
  return normalizeKycDocument(doc)?.fileName || null;
}

export function hasKycDocument(documents, id) {
  return !!getDocumentFileName(documents?.[id]);
}

export function getKycDocumentList(accountType) {
  if (accountType === ACCOUNT_TYPES.ENTERPRISE) return KYC_DOCUMENTS.enterprise;
  if (accountType === ACCOUNT_TYPES.TECHNICIAN) return KYC_DOCUMENTS.technician;
  return [];
}

export function isImageDocument(doc) {
  const normalized = normalizeKycDocument(doc);
  if (!normalized) return false;
  if (normalized.mimeType?.startsWith('image/')) return true;
  return /\.(jpe?g|png|gif|webp)$/i.test(normalized.fileName || '');
}

export function isPdfDocument(doc) {
  const normalized = normalizeKycDocument(doc);
  if (!normalized) return false;
  if (normalized.mimeType === 'application/pdf') return true;
  return /\.pdf$/i.test(normalized.fileName || '');
}

export function canPreviewDocument(doc) {
  const normalized = normalizeKycDocument(doc);
  return !!(normalized?.dataUrl && (isImageDocument(doc) || isPdfDocument(doc)));
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Impossible de lire le fichier.'));
    reader.readAsDataURL(file);
  });
}

function compressImage(file, maxWidth = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(mimeType, quality);
      resolve(dataUrl);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Impossible de traiter l\'image.'));
    };

    img.src = url;
  });
}

export async function readKycFile(file) {
  if (file.size > MAX_KYC_FILE_SIZE) {
    throw new Error('Fichier trop volumineux (max. 2 Mo).');
  }

  let dataUrl;
  if (file.type.startsWith('image/')) {
    try {
      dataUrl = await compressImage(file);
    } catch {
      dataUrl = await readFileAsDataUrl(file);
    }
  } else {
    dataUrl = await readFileAsDataUrl(file);
  }

  return {
    fileName: file.name,
    mimeType: file.type || (isPdfDocument({ fileName: file.name }) ? 'application/pdf' : ''),
    dataUrl,
    uploadedAt: new Date().toISOString(),
  };
}

export function getDocumentPreviewUrl(doc) {
  const normalized = normalizeKycDocument(doc);
  if (!normalized?.dataUrl) return null;

  if (isPdfDocument(doc) && normalized.dataUrl.startsWith('data:')) {
    try {
      const [header, base64] = normalized.dataUrl.split(',');
      const mime = header.match(/:(.*?);/)?.[1] || 'application/pdf';
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mime });
      return URL.createObjectURL(blob);
    } catch {
      return normalized.dataUrl;
    }
  }

  return normalized.dataUrl;
}
