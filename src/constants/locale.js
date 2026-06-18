export const COUNTRY = 'Cameroun';
export const CURRENCY = 'FCFA';
export const PHONE_COUNTRY_CODE = '+237';
export const CONTACT_EMAIL = 'contact@proservice.cm';
export const DEFAULT_CITY = 'Douala';
export const DEFAULT_DISTRICT = 'Akwa';
export const DEFAULT_LOCATION = `${DEFAULT_CITY}, ${DEFAULT_DISTRICT}`;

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
