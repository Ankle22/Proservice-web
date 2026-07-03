import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../constants/categories';

export default function SearchBar({
  initialService = '',
  initialCategorie = '',
  className = '',
  buttonLabel = 'Rechercher',
}) {
  const navigate = useNavigate();
  const [categorie, setCategorie] = useState(initialCategorie);
  const [service, setService] = useState(initialService);

  useEffect(() => {
    setCategorie(initialCategorie);
    setService(initialService);
  }, [initialCategorie, initialService]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (categorie === 'groupe-personnes') {
      navigate('/groupes?categorie=groupe-personnes');
      return;
    }
    const params = new URLSearchParams();
    if (categorie) params.set('categorie', categorie);
    else if (service.trim()) params.set('service', service.trim());
    params.set('tri', 'proximite');
    navigate(`/recherche?${params.toString()}`);
  };

  return (
    <form className={`search-bar ${className}`} onSubmit={handleSubmit}>
      <div className="search-bar__field search-bar__field--select search-bar__field--grow">
        <LayoutGrid size={20} className="search-bar__icon" />
        <select
          aria-label="Catégorie de service"
          value={categorie}
          onChange={(e) => setCategorie(e.target.value)}
        >
          <option value="">Tous les services à proximité</option>
          {SERVICE_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.label}</option>
          ))}
        </select>
      </div>
      <div className="search-bar__divider search-bar__divider--optional" />
      <div className="search-bar__field search-bar__field--optional">
        <input
          type="text"
          placeholder="Mot-clé (optionnel)"
          aria-label="Mot-clé de recherche"
          value={service}
          onChange={(e) => setService(e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn--primary search-bar__btn">
        {buttonLabel}
      </button>
    </form>
  );
}
