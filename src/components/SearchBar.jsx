import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, LayoutGrid } from 'lucide-react';

export default function SearchBar({
  initialVille = '',
  initialService = '',
  className = '',
  buttonLabel = 'Rechercher',
}) {
  const navigate = useNavigate();
  const [ville, setVille] = useState(initialVille);
  const [service, setService] = useState(initialService);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (ville.trim()) params.set('ville', ville.trim());
    if (service.trim()) params.set('service', service.trim());
    navigate(`/recherche?${params.toString()}`);
  };

  return (
    <form className={`search-bar ${className}`} onSubmit={handleSubmit}>
      <div className="search-bar__field">
        <MapPin size={20} className="search-bar__icon" />
        <input
          type="text"
          placeholder="Ville, quartier..."
          aria-label="Localisation"
          value={ville}
          onChange={(e) => setVille(e.target.value)}
        />
      </div>
      <div className="search-bar__divider" />
      <div className="search-bar__field">
        <LayoutGrid size={20} className="search-bar__icon" />
        <input
          type="text"
          placeholder="Quel service cherchez-vous ?"
          aria-label="Type de service"
          value={service}
          onChange={(e) => setService(e.target.value)}
          list="service-suggestions"
        />
        <datalist id="service-suggestions">
          <option value="Plomberie" />
          <option value="Électricité" />
          <option value="Peinture" />
          <option value="Nettoyage" />
          <option value="Menuiserie" />
          <option value="Climatisation" />
        </datalist>
      </div>
      <button type="submit" className="btn btn--primary search-bar__btn">
        {buttonLabel}
      </button>
    </form>
  );
}
