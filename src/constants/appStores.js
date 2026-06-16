/** URLs des stores — à renseigner quand l'app sera publiée */
export const PLAY_STORE_URL = process.env.REACT_APP_PLAY_STORE_URL || '';
export const APP_STORE_URL = process.env.REACT_APP_APP_STORE_URL || '';

export const APP_STORES_READY = Boolean(PLAY_STORE_URL || APP_STORE_URL);
