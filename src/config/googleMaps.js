import { setOptions, importLibrary } from '@googlemaps/js-api-loader';

export function getGoogleMapsApiKey() {
  if (process.env.REACT_APP_GOOGLE_MAPS_API_KEY) {
    return process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
  }

  if (typeof window !== 'undefined' && window.__PROSERVICE_MAPS_CONFIG__?.googleMapsApiKey) {
    return window.__PROSERVICE_MAPS_CONFIG__.googleMapsApiKey;
  }

  return '';
}

let googleMapsOptionsSet = false;

/** À appeler au démarrage (index.js), avant le rendu React. */
export function initGoogleMapsOptions() {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey || googleMapsOptionsSet) return false;

  setOptions({
    key: apiKey,
    v: 'weekly',
    language: 'fr',
    region: 'CM',
    authReferrerPolicy: 'origin',
  });
  googleMapsOptionsSet = true;
  return true;
}

/** Charge l'API Google Maps (js-api-loader v2 : setOptions + importLibrary). */
export async function loadGoogleMaps() {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    throw new Error('missing-key');
  }

  initGoogleMapsOptions();

  await Promise.all([importLibrary('maps'), importLibrary('marker')]);
  return window.google;
}
