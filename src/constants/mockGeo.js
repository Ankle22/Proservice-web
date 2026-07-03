/** Positions utilisateur de démo pour tester le tri par proximité */
export const DEMO_USER_LOCATIONS = [
  {
    id: 'douala-bonanjo',
    label: 'Douala, Bonanjo (centre)',
    lat: 4.0511,
    lng: 9.7679,
  },
  {
    id: 'douala-akwa',
    label: 'Douala, Akwa',
    lat: 4.048,
    lng: 9.704,
  },
  {
    id: 'douala-makepe',
    label: 'Douala, Makepe',
    lat: 4.082,
    lng: 9.764,
  },
  {
    id: 'yaounde-bastos',
    label: 'Yaoundé, Bastos',
    lat: 3.866,
    lng: 11.518,
  },
];

/** Coordonnées réelles approximatives par quartier (Cameroun) */
export const DISTRICT_COORDS = {
  'Douala|Bonanjo': { lat: 4.0511, lng: 9.7679 },
  'Douala|Akwa': { lat: 4.05, lng: 9.758 },
  'Douala|Bonapriso': { lat: 4.0195, lng: 9.7085 },
  'Douala|Deido': { lat: 4.0545, lng: 9.734 },
  'Douala|Makepe': { lat: 4.082, lng: 9.764 },
  'Douala|Logpom': { lat: 4.072, lng: 9.81 },
  'Douala|New Bell': { lat: 4.038, lng: 9.752 },
  'Douala|Kotto': { lat: 4.098, lng: 9.785 },
  'Douala|Bali': { lat: 4.062, lng: 9.792 },
  'Yaoundé|Bastos': { lat: 3.866, lng: 11.518 },
  'Yaoundé|Mvan': { lat: 3.835, lng: 11.512 },
  'Yaoundé|Essos': { lat: 3.852, lng: 11.528 },
  'Yaoundé|Odza': { lat: 3.828, lng: 11.545 },
  'Bafoussam|Centre-ville': { lat: 5.4778, lng: 10.4176 },
  'Bafoussam|Djeleng': { lat: 5.469, lng: 10.405 },
  'Limbe|Down Beach': { lat: 4.0236, lng: 9.2065 },
};

export function coordsForDistrict(city, district) {
  const key = `${city}|${district}`;
  return DISTRICT_COORDS[key] || null;
}
