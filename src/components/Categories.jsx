import {
  Droplets,
  Zap,
  Paintbrush,
  Sparkles,
  Hammer,
  Wind,
  LayoutGrid,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SERVICE_CATEGORIES } from '../constants/categories';

const ICONS = {
  plomberie: Droplets,
  electricite: Zap,
  peinture: Paintbrush,
  nettoyage: Sparkles,
  menuiserie: Hammer,
  climatisation: Wind,
};

const DISPLAY_CATEGORIES = SERVICE_CATEGORIES.slice(0, 6);

export default function Categories() {
  const navigate = useNavigate();

  const handleCategoryClick = (categoryId) => {
    navigate(`/recherche?categorie=${categoryId}`);
  };

  const handleVoirPlus = () => {
    navigate('/recherche');
  };

  return (
    <section className="categories" id="services">
      <div className="container">
        <h2 className="section-title">Nos catégories populaires</h2>
        <div className="categories__grid">
          {DISPLAY_CATEGORIES.map(({ id, label }) => {
            const Icon = ICONS[id] || LayoutGrid;
            return (
              <button
                key={id}
                type="button"
                className="category-card"
                onClick={() => handleCategoryClick(id)}
              >
                <div className="category-card__icon">
                  <Icon size={32} strokeWidth={1.5} />
                </div>
                <span className="category-card__label">{label}</span>
              </button>
            );
          })}
          <button
            type="button"
            className="category-card category-card--more"
            onClick={handleVoirPlus}
          >
            <div className="category-card__icon">
              <LayoutGrid size={32} strokeWidth={1.5} />
            </div>
            <span className="category-card__label">Voir plus</span>
          </button>
        </div>
      </div>
    </section>
  );
}
