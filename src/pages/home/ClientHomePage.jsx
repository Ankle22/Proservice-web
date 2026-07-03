import { Link } from 'react-router-dom';
import { Search, FilePlus, Star, Users } from 'lucide-react';
import SearchBar from '../../components/SearchBar';
import { SERVICE_CATEGORIES } from '../../constants/categories';
import { MOCK_PROFESSIONALS } from '../../constants/professionals';
import { enrichProfessional } from '../../utils/reviews';

export default function ClientHomePage({ user }) {
  const firstName = user.name.trim().split(/\s+/)[0];
  const featured = MOCK_PROFESSIONALS.slice(0, 3).map(enrichProfessional);

  return (
    <div className="page page--dashboard page--client-home">
      <div className="container">
        <header className="dash-hero dash-hero--client">
          <div>
            <p className="dash-hero__eyebrow">Espace client</p>
            <h1>Bonjour, {firstName}</h1>
            <p>Quel service recherchez-vous aujourd&apos;hui ?</p>
          </div>
        </header>

        <div className="dash-search-block">
          <SearchBar className="search-bar--dashboard" />
        </div>

        <div className="dash-quick-actions">
          <Link to="/recherche" className="dash-action-card">
            <Search size={22} />
            <span>Rechercher un pro</span>
          </Link>
          <Link to="/recherche" className="dash-action-card">
            <FilePlus size={22} />
            <span>Publier une demande</span>
          </Link>
          <Link to="/groupes" className="dash-action-card">
            <Users size={22} />
            <span>Réserver une équipe</span>
          </Link>
        </div>

        <section className="dash-section">
          <div className="dash-section__header">
            <h2>Catégories populaires</h2>
            <Link to="/recherche">Voir tout</Link>
          </div>
          <div className="dash-categories">
            {SERVICE_CATEGORIES.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                to={`/recherche?categorie=${cat.id}`}
                className="dash-category-chip"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </section>

        <section className="dash-section">
          <h2>Professionnels recommandés</h2>
          <div className="dash-pro-list">
            {featured.map((pro) => (
              <Link key={pro.id} to="/recherche" className="dash-pro-item">
                <div className="dash-pro-item__avatar">{pro.name.charAt(0)}</div>
                <div>
                  <strong>{pro.name}</strong>
                  <span>{pro.city}</span>
                </div>
                <div className="dash-pro-item__rating">
                  <Star size={14} fill="#FFB800" stroke="#FFB800" />
                  {pro.rating}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
