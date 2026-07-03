export const COUNTRY = 'Cameroun';
export const CURRENCY = 'FCFA';
export const PHONE_COUNTRY_CODE = '+237';
export const PHONE_PLACEHOLDER = '6 71 23 45 67';
export const DEFAULT_CITY = 'Douala';
export const DEFAULT_DISTRICT = 'Akwa';
export const DEFAULT_LOCATION = `${DEFAULT_CITY}, ${DEFAULT_DISTRICT}`;
export const CONTACT_EMAIL = 'contact@proservice.cm';
export const CONTACT_PHONE = `${PHONE_COUNTRY_CODE} ${PHONE_PLACEHOLDER}`;
export const CONTACT_PHONE_TEL = `${PHONE_COUNTRY_CODE}${PHONE_PLACEHOLDER.replace(/\s/g, '')}`;
export const CONTACT_ADDRESS = `${DEFAULT_CITY}, ${COUNTRY}`;
export const DEMO_EMAIL = 'demo@client.cm';

export const CAMEROON_CITIES = [
  'Douala',
  'Yaoundé',
  'Bafoussam',
  'Garoua',
  'Bamenda',
  'Maroua',
  'Limbe',
  'Kribi',
  'Buea',
  'Ngaoundéré',
];

export function formatFCFA(amount) {
  return `${Number(amount).toLocaleString('fr-FR')} FCFA`;
}

export function formatHourlyRate(amount) {
  return `À partir de ${formatFCFA(amount)}/h`;
}
