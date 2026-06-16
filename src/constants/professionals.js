import { SERVICE_CATEGORIES, CATEGORY_BY_LABEL } from './categories';

export const MOCK_PROFESSIONALS = [
  {
    id: '1',
    name: 'Karim Benali',
    category: 'plomberie',
    city: 'Paris',
    rating: 4.9,
    reviews: 127,
    price: 'À partir de 45€/h',
    available: true,
    verified: true,
  },
  {
    id: '2',
    name: 'Sophie Martin',
    category: 'electricite',
    city: 'Lyon',
    rating: 4.8,
    reviews: 89,
    price: 'À partir de 50€/h',
    available: true,
    verified: true,
  },
  {
    id: '3',
    name: 'Thomas Dubois',
    category: 'peinture',
    city: 'Paris',
    rating: 4.7,
    reviews: 64,
    price: 'À partir de 35€/h',
    available: false,
    verified: true,
  },
  {
    id: '4',
    name: 'Amina Diallo',
    category: 'nettoyage',
    city: 'Marseille',
    rating: 5,
    reviews: 203,
    price: 'À partir de 28€/h',
    available: true,
    verified: true,
  },
  {
    id: '5',
    name: 'Lucas Petit',
    category: 'menuiserie',
    city: 'Bordeaux',
    rating: 4.6,
    reviews: 41,
    price: 'À partir de 55€/h',
    available: true,
    verified: true,
  },
  {
    id: '6',
    name: 'Émilie Rousseau',
    category: 'climatisation',
    city: 'Toulouse',
    rating: 4.8,
    reviews: 72,
    price: 'À partir de 60€/h',
    available: true,
    verified: true,
  },
  {
    id: '7',
    name: 'Marc Lefèvre',
    category: 'plomberie',
    city: 'Lyon',
    rating: 4.5,
    reviews: 38,
    price: 'À partir de 42€/h',
    available: true,
    verified: false,
  },
  {
    id: '8',
    name: 'Julie Moreau',
    category: 'jardinage',
    city: 'Nantes',
    rating: 4.9,
    reviews: 56,
    price: 'À partir de 30€/h',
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
