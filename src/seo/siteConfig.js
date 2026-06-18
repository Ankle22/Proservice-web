export const SITE_NAME = 'ProService';
export const SITE_TAGLINE = 'Trouvez le bon professionnel, au bon moment';
export const SITE_LOCALE = 'fr_FR';
export const SITE_LANGUAGE = 'fr';
export const DEFAULT_OG_IMAGE = '/images/hero-professionals.jpg';
export const TWITTER_HANDLE = '@proservice';

/** URL publique du site — à définir dans .env pour la production */
export const SITE_URL = (
  process.env.REACT_APP_SITE_URL || 'https://proservice-web.vercel.app'
).replace(/\/$/, '');

export function absoluteUrl(path = '/') {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}
