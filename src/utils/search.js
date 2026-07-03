import { ACCOUNT_TYPES } from '../constants/accounts';

/**
 * Filtre texte simple (insensible à la casse).
 */
export function matchesTextQuery(query, ...values) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return true;
  return values.some((value) => String(value ?? '').toLowerCase().includes(q));
}

/**
 * Lit la requête de recherche depuis l’URL selon le contexte.
 */
export function getSearchQueryFromPath(pathname, searchParams, accountType) {
  const q = (searchParams.get('q') || '').trim();

  if (accountType === ACCOUNT_TYPES.CLIENT && pathname.startsWith('/recherche')) {
    return (searchParams.get('service') || searchParams.get('categorie') || '').trim();
  }

  if (accountType === ACCOUNT_TYPES.ADMIN && pathname.startsWith('/admin')) {
    return q;
  }

  if (pathname.startsWith('/demandes')) {
    return q;
  }

  return '';
}
