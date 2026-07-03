import { SERVICE_CATEGORIES, CATEGORY_BY_LABEL, CATEGORY_BY_ID } from './categories';
import { formatHourlyRate } from './locale';
import { coordsForDistrict } from './mockGeo';
import { resolveProCoords } from '../utils/geo';
import { enrichProfessional, enrichGroup } from '../utils/reviews';

export { CATEGORY_BY_ID };

export const PRO_TYPES = {
  TECHNICIAN: 'technician',
  ENTERPRISE: 'enterprise',
};

/**
 * Techniciens mock avec positions géographiques distinctes pour tester la proximité.
 * Concentration à Douala (quartiers proches → éloignés) + autres villes.
 */
const RAW_PROFESSIONALS = [
  {
    id: '1',
    name: 'Ibrahim Aboubakar',
    category: 'plomberie',
    city: 'Douala',
    district: 'Akwa',
    lat: 4.05,
    lng: 9.758,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.9,
    reviews: 127,
    hourlyRate: 5000,
    available: true,
    verified: true,
    available24h: true,
    groupId: 'grp-plomberie-express',
  },
  {
    id: '2',
    name: 'Grace Ewane',
    category: 'electricite',
    city: 'Yaoundé',
    district: 'Bastos',
    lat: 3.866,
    lng: 11.518,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.8,
    reviews: 89,
    hourlyRate: 6000,
    available: true,
    verified: true,
    available24h: true,
    groupId: 'grp-elec-cm',
  },
  {
    id: '3',
    name: 'Samuel Nkeng',
    category: 'peinture',
    city: 'Douala',
    district: 'Bonapriso',
    lat: 4.0195,
    lng: 9.7085,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.7,
    reviews: 64,
    hourlyRate: 4500,
    available: false,
    verified: true,
    available24h: false,
  },
  {
    id: '4',
    name: 'Amina Fotso',
    category: 'nettoyage',
    city: 'Yaoundé',
    district: 'Mvan',
    lat: 3.835,
    lng: 11.512,
    type: PRO_TYPES.TECHNICIAN,
    rating: 5,
    reviews: 203,
    hourlyRate: 3500,
    available: true,
    verified: true,
    available24h: false,
  },
  {
    id: '5',
    name: 'Paul Mbarga',
    category: 'menuiserie',
    city: 'Bafoussam',
    district: 'Centre-ville',
    lat: 5.4778,
    lng: 10.4176,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.6,
    reviews: 41,
    hourlyRate: 7000,
    available: true,
    verified: true,
    available24h: false,
  },
  {
    id: '6',
    name: 'Chantal Ndjike',
    category: 'climatisation',
    city: 'Douala',
    district: 'Makepe',
    lat: 4.082,
    lng: 9.764,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.8,
    reviews: 72,
    hourlyRate: 8000,
    available: true,
    verified: true,
    available24h: true,
  },
  {
    id: '7',
    name: 'Marc Tchinda',
    category: 'plomberie',
    city: 'Yaoundé',
    district: 'Essos',
    lat: 3.852,
    lng: 11.528,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.5,
    reviews: 38,
    hourlyRate: 5000,
    available: true,
    verified: false,
    available24h: true,
  },
  {
    id: '8',
    name: 'Julie Ngo',
    category: 'jardinage',
    city: 'Limbe',
    district: 'Down Beach',
    lat: 4.0236,
    lng: 9.2065,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.9,
    reviews: 56,
    hourlyRate: 4000,
    available: true,
    verified: true,
    available24h: false,
  },
  {
    id: '9',
    name: 'TechServices SARL',
    category: 'plomberie',
    city: 'Douala',
    district: 'Bonanjo',
    lat: 4.0515,
    lng: 9.7685,
    type: PRO_TYPES.ENTERPRISE,
    rating: 4.7,
    reviews: 94,
    hourlyRate: 7500,
    available: true,
    verified: true,
    available24h: true,
    groupId: 'grp-plomberie-express',
  },
  {
    id: '10',
    name: 'ÉlecPro Cameroun',
    category: 'electricite',
    city: 'Yaoundé',
    district: 'Odza',
    lat: 3.828,
    lng: 11.545,
    type: PRO_TYPES.ENTERPRISE,
    rating: 4.6,
    reviews: 61,
    hourlyRate: 6500,
    available: true,
    verified: true,
    available24h: false,
    groupId: 'grp-elec-cm',
  },
  {
    id: '11',
    name: 'Fatou Nje',
    category: 'plomberie',
    city: 'Douala',
    district: 'Logpom',
    lat: 4.072,
    lng: 9.81,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.6,
    reviews: 33,
    hourlyRate: 4800,
    available: true,
    verified: true,
    available24h: false,
    groupId: 'grp-plomberie-express',
  },
  {
    id: '12',
    name: 'Eric Mbock',
    category: 'electricite',
    city: 'Douala',
    district: 'New Bell',
    lat: 4.038,
    lng: 9.752,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.4,
    reviews: 29,
    hourlyRate: 5500,
    available: true,
    verified: true,
    available24h: true,
    groupId: 'grp-elec-cm',
  },
  {
    id: '13',
    name: 'Joseph Etoa',
    category: 'nettoyage',
    city: 'Douala',
    district: 'Bali',
    lat: 4.062,
    lng: 9.792,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.7,
    reviews: 51,
    hourlyRate: 3200,
    available: true,
    verified: true,
    available24h: false,
  },
  {
    id: '14',
    name: 'Vanessa Kam',
    category: 'climatisation',
    city: 'Douala',
    district: 'Kotto',
    lat: 4.098,
    lng: 9.785,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.5,
    reviews: 44,
    hourlyRate: 7500,
    available: true,
    verified: false,
    available24h: false,
  },
  {
    id: '15',
    name: 'Patrick Owona',
    category: 'menuiserie',
    city: 'Douala',
    district: 'Deido',
    lat: 4.0545,
    lng: 9.734,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.8,
    reviews: 67,
    hourlyRate: 6800,
    available: true,
    verified: true,
    available24h: false,
  },
  {
    id: '16',
    name: 'Luc Mbia',
    category: 'plomberie',
    city: 'Douala',
    district: 'Bonanjo',
    lat: 4.049,
    lng: 9.766,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.7,
    reviews: 45,
    hourlyRate: 5200,
    available: true,
    verified: true,
    available24h: true,
    groupId: 'grp-plomberie-express',
  },
  {
    id: '17',
    name: 'Stéphane Owona',
    category: 'electricite',
    city: 'Yaoundé',
    district: 'Mendong',
    lat: 3.84,
    lng: 11.52,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.5,
    reviews: 37,
    hourlyRate: 5800,
    available: true,
    verified: true,
    available24h: false,
    groupId: 'grp-elec-cm',
  },
  {
    id: '18',
    name: 'Clarisse Nana',
    category: 'electricite',
    city: 'Yaoundé',
    district: 'Nkolbisson',
    lat: 3.89,
    lng: 11.48,
    type: PRO_TYPES.TECHNICIAN,
    rating: 4.6,
    reviews: 28,
    hourlyRate: 5400,
    available: true,
    verified: true,
    available24h: true,
    groupId: 'grp-elec-cm',
  },
];

export const MOCK_PROFESSIONALS = RAW_PROFESSIONALS.map((pro) => {
  const coords = resolveProCoords(pro);
  return {
    ...pro,
    ...coords,
    price: formatHourlyRate(pro.hourlyRate),
  };
});

export const TECHNICIAN_GROUPS = [
  {
    id: 'grp-plomberie-express',
    name: 'Équipe Plomberie Express',
    city: 'Douala',
    category: 'plomberie',
    memberCount: 4,
    rating: 4.8,
    reviews: 36,
    description: 'Équipe coordonnée pour interventions plomberie résidentielle et commerciale.',
    price: 'À partir de 7 500 FCFA/h',
    available24h: true,
    ...coordsForDistrict('Douala', 'Bonanjo'),
  },
  {
    id: 'grp-elec-cm',
    name: 'Réseau ÉlecPro Cameroun',
    city: 'Yaoundé',
    category: 'electricite',
    memberCount: 5,
    rating: 4.7,
    reviews: 28,
    description: 'Entreprise multi-techniciens pour installations et dépannages électriques.',
    price: 'À partir de 6 500 FCFA/h',
    available24h: false,
    ...coordsForDistrict('Yaoundé', 'Odza'),
  },
];

function normalizeCategory(input) {
  const value = input.trim().toLowerCase();
  if (!value) return '';

  const fromLabel = CATEGORY_BY_LABEL[value];
  if (fromLabel) return fromLabel.id;

  const match = SERVICE_CATEGORIES.find(
    (c) =>
      c.id.includes(value) ||
      c.label.toLowerCase().includes(value) ||
      value.includes(c.id)
  );
  return match?.id || '';
}

export function resolveSearchQuery(query = '') {
  const trimmed = query.trim();
  if (!trimmed) return { service: '', categorie: '' };

  const categorieId = normalizeCategory(trimmed);
  if (categorieId && CATEGORY_BY_ID[categorieId]) {
    return { service: '', categorie: categorieId };
  }

  return { service: trimmed, categorie: '' };
}

export function filterProfessionals({ service = '', categorie = '' }) {
  if (categorie) {
    const categorieId = normalizeCategory(categorie);
    if (!categorieId) return MOCK_PROFESSIONALS.map(enrichProfessional);

    return MOCK_PROFESSIONALS.filter(
    (pro) => pro.category === categorieId || pro.category.includes(categorieId)
    ).map(enrichProfessional);
  }

  const serviceQuery = service.trim();
  if (!serviceQuery) return MOCK_PROFESSIONALS.map(enrichProfessional);

  const fromCategory = normalizeCategory(serviceQuery);
  if (fromCategory && CATEGORY_BY_ID[fromCategory]) {
    return MOCK_PROFESSIONALS.filter(
      (pro) => pro.category === fromCategory || pro.category.includes(fromCategory)
    ).map(enrichProfessional);
  }

  const q = serviceQuery.toLowerCase();
  return MOCK_PROFESSIONALS.filter((pro) => {
    const categoryLabel = CATEGORY_BY_ID[pro.category]?.label || '';
    const haystack = [pro.name, pro.city, pro.district, pro.category, categoryLabel]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  }).map(enrichProfessional);
}

export function getGroupById(id) {
  const group = TECHNICIAN_GROUPS.find((g) => g.id === id) || null;
  return group ? enrichGroup(group) : null;
}

export function getGroupMembers(groupId) {
  return MOCK_PROFESSIONALS
    .filter((p) => p.groupId === groupId)
    .map(enrichProfessional);
}

export function filterGroups({ categorie = '' }) {
  const categorieId = normalizeCategory(categorie);

  if (categorieId === 'groupe-personnes') {
    return TECHNICIAN_GROUPS.map(enrichGroup);
  }

  return TECHNICIAN_GROUPS.filter((group) => {
    const matchCategorie = !categorieId || group.category === categorieId;
    return matchCategorie;
  }).map(enrichGroup);
}

export function getSosProfessionals() {
  return MOCK_PROFESSIONALS
    .filter((p) => p.available24h && p.available)
    .map(enrichProfessional);
}

export function getProfessionalById(id) {
  const pro = MOCK_PROFESSIONALS.find((item) => item.id === id);
  return pro ? enrichProfessional(pro) : null;
}
