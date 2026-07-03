export const SERVICE_CATEGORIES = [
  { id: 'plomberie', label: 'Plomberie' },
  { id: 'electricite', label: 'Électricité' },
  { id: 'peinture', label: 'Peinture' },
  { id: 'nettoyage', label: 'Nettoyage' },
  { id: 'menuiserie', label: 'Menuiserie' },
  { id: 'climatisation', label: 'Climatisation' },
  { id: 'jardinage', label: 'Jardinage' },
  { id: 'serrurerie', label: 'Serrurerie' },
  { id: 'maconnerie', label: 'Maçonnerie' },
  { id: 'demenagement', label: 'Déménagement' },
  { id: 'groupe-personnes', label: 'Groupe de personnes' },
];

export const CATEGORY_BY_ID = Object.fromEntries(
  SERVICE_CATEGORIES.map((c) => [c.id, c])
);

export const CATEGORY_BY_LABEL = Object.fromEntries(
  SERVICE_CATEGORIES.map((c) => [c.label.toLowerCase(), c])
);
