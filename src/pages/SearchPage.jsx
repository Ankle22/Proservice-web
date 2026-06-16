import { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Star, MapPin, ShieldCheck, MessageCircle } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import { filterProfessionals } from '../constants/professionals';
import { CATEGORY_BY_ID } from '../constants/categories';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const ville = searchParams.get('ville') || '';
  const service = searchParams.get('service') || '';
  const categorie = searchParams.get('categorie') || '';

  const results = useMemo(
    () => filterProfessionals({ ville, service, categorie }),
    [ville, service, categorie]
  );

  const hasFilters = ville || service || categorie;

  return (
    <div className="page page--search">
      <div className="container">
        <div className="page__header">
          <h1>Résultats de recherche</h1>
          <p>
            {hasFilters
              ? `Professionnels correspondant à votre recherche`
              : 'Parcourez tous nos professionnels disponibles'}
          </p>
        </div>

        <SearchBar
          initialVille={ville}
          initialService={service || categorie}
          className="search-bar--page"
        />

        {categorie && (
          <p className="search-filters">
            Catégorie : <strong>{CATEGORY_BY_ID[categorie]?.label || categorie}</strong>
            {' · '}
            <Link to="/recherche">Effacer les filtres</Link>
          </p>
        )}

        {results.length === 0 ? (
          <div className="empty-state">
            <h2>Aucun professionnel trouvé</h2>
            <p>Essayez d&apos;élargir votre zone de recherche ou de modifier le service recherché.</p>
            <Link to="/" className="btn btn--primary">
              Retour à l&apos;accueil
            </Link>
          </div>
        ) : (
          <div className="results-grid">
            {results.map((pro) => (
              <article key={pro.id} className="pro-card">
                <div className="pro-card__avatar">
                  {pro.name.charAt(0)}
                </div>
                <div className="pro-card__body">
                  <div className="pro-card__top">
                    <h3>{pro.name}</h3>
                    {pro.verified && (
                      <span className="pro-card__badge" title="Professionnel vérifié">
                        <ShieldCheck size={14} />
                        Vérifié
                      </span>
                    )}
                  </div>
                  <p className="pro-card__category">
                    {CATEGORY_BY_ID[pro.category]?.label || pro.category}
                  </p>
                  <div className="pro-card__meta">
                    <span>
                      <Star size={14} fill="#FFB800" stroke="#FFB800" />
                      {pro.rating} ({pro.reviews} avis)
                    </span>
                    <span>
                      <MapPin size={14} />
                      {pro.city}
                    </span>
                  </div>
                  <p className="pro-card__price">{pro.price}</p>
                  <span className={`pro-card__status ${pro.available ? 'pro-card__status--ok' : ''}`}>
                    {pro.available ? 'Disponible' : 'Indisponible'}
                  </span>
                </div>
                <Link
                  to={`/contact?pro=${encodeURIComponent(pro.name)}`}
                  className="btn btn--primary btn--sm pro-card__btn"
                >
                  <MessageCircle size={16} />
                  Contacter
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
