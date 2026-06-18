import { SERVICE_CATEGORIES, CATEGORY_BY_LABEL } from './categories';
import { formatHourlyRate } from './locale';

export const MOCK_PROFESSIONALS = [
  {
    id: '1',
    name: 'Ibrahim Aboubakar',
    category: 'plomberie',
    city: 'Douala',
    rating: 4.9,
    reviews: 127,
    price: formatHourlyRate(5000),
    available: true,
    verified: true,
  },
  {
    id: '2',
    name: 'Grace Ewane',
    category: 'electricite',
    city: 'Yaoundé',
    rating: 4.8,
    reviews: 89,
    price: formatHourlyRate(6000),
    available: true,
    verified: true,
  },
  {
    id: '3',
    name: 'Samuel Nkeng',
    category: 'peinture',
    city: 'Douala',
    rating: 4.7,
    reviews: 64,
    price: formatHourlyRate(4500),
    available: false,
    verified: true,
  },
  {
    id: '4',
    name: 'Amina Fotso',
    category: 'nettoyage',
    city: 'Yaoundé',
    rating: 5,
    reviews: 203,
    price: formatHourlyRate(3500),
    available: true,
    verified: true,
  },
  {
    id: '5',
    name: 'Paul Mbarga',
    category: 'menuiserie',
    city: 'Bafoussam',
    rating: 4.6,
    reviews: 41,
    price: formatHourlyRate(7000),
    available: true,
    verified: true,
  },
  {
    id: '6',
    name: 'Chantal Ndjike',
    category: 'climatisation',
    city: 'Douala',
    rating: 4.8,
    reviews: 72,
    price: formatHourlyRate(8000),
    available: true,
    verified: true,
  },
  {
    id: '7',
    name: 'Marc Tchinda',
    category: 'plomberie',
    city: 'Yaoundé',
    rating: 4.5,
    reviews: 38,
    price: formatHourlyRate(5000),
    available: true,
    verified: false,
  },
  {
    id: '8',
    name: 'Julie Ngo',
    category: 'jardinage',
    city: 'Limbe',
    rating: 4.9,
    reviews: 56,
    price: formatHourlyRate(4000),
    available: true,
    verified: true,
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
  return match?.id || value;
}

export function filterProfessionals({ ville = '', service = '', categorie = '' }) {
  const villeLower = ville.trim().toLowerCase();
  const categorieId = normalizeCategory(categorie || service);

  return MOCK_PROFESSIONALS.filter((pro) => {
    const matchVille = !villeLower || pro.city.toLowerCase().includes(villeLower);
    const matchCategorie =
      !categorieId ||
      pro.category === categorieId ||
      pro.category.includes(categorieId);

    return matchVille && matchCategorie;
  });
}
