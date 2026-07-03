import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link, Navigate } from 'react-router-dom';
import { MapPin, Navigation } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import SearchMap from '../components/SearchMap';
import { filterProfessionals } from '../constants/professionals';
import { coordsForDistrict, DEMO_USER_LOCATIONS } from '../constants/mockGeo';
import {
  getUserLocation,
  requestUserLocation,
  setUserLocation,
  attachDistance,
  sortByDistance,
  filterByRadius,
  resolveSearchLocation,
  DEFAULT_SEARCH_RADIUS_KM,
} from '../utils/geo';
import { getSession, findUserByEmail } from '../utils/auth';

function profileLocationFromSession() {
  const session = getSession();
  if (!session?.email) return null;

  const user = findUserByEmail(session.email);
  if (!user?.city) return null;

  const coords =
    coordsForDistrict(user.city, user.district || '') ||
    coordsForDistrict(user.city, 'Centre-ville');

  if (!coords) return null;

  return {
    ...coords,
    label: [user.city, user.district].filter(Boolean).join(', '),
  };
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const service = searchParams.get('service') || '';
  const categorie = searchParams.get('categorie') || '';
  const sort = searchParams.get('tri') || 'proximite';
  const radiusKm = Number(searchParams.get('rayon')) || DEFAULT_SEARCH_RADIUS_KM;

  const [userLocation, setUserLocationState] = useState(() => getUserLocation());
  const [locating, setLocating] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    resolveSearchLocation(profileLocationFromSession).then((loc) => {
      if (!cancelled) setUserLocationState(loc);
    }).finally(() => {
      if (!cancelled) setLocating(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const baseResults = useMemo(
    () => filterProfessionals({ service, categorie }),
    [service, categorie]
  );

  const results = useMemo(() => {
    const withDistance = attachDistance(baseResults, userLocation);
    const nearby = filterByRadius(withDistance, userLocation, radiusKm);

    if (sort === 'note') {
      return [...nearby].sort((a, b) => b.rating - a.rating);
    }
    return sortByDistance(nearby);
  }, [baseResults, userLocation, sort, radiusKm]);

  const hasFilters = service || categorie;

  const handleLocate = async () => {
    setLocating(true);
    const loc = await requestUserLocation();
    setUserLocationState(loc);
    setLocating(false);
    const params = new URLSearchParams(searchParams);
    params.set('tri', 'proximite');
    setSearchParams(params);
  };

  const handleDemoLocation = (demo) => {
    const loc = { lat: demo.lat, lng: demo.lng, label: demo.label };
    setUserLocation(loc);
    setUserLocationState(loc);
    const params = new URLSearchParams(searchParams);
    params.set('tri', 'proximite');
    setSearchParams(params);
  };

  const handleSortChange = (tri) => {
    const params = new URLSearchParams(searchParams);
    if (tri === 'proximite') params.set('tri', 'proximite');
    else params.delete('tri');
    if (tri === 'note') params.set('tri', 'note');
    setSearchParams(params);
  };

  const isDev = process.env.NODE_ENV === 'development';

  const emptyMessage =
    results.length === 0
      ? `Aucun professionnel dans un rayon de ${radiusKm} km. Modifiez la catégorie ou actualisez votre position.`
      : null;

  if (categorie === 'groupe-personnes') {
    return <Navigate to="/groupes?categorie=groupe-personnes" replace />;
  }

  return (
    <div className="page page--search">
      <div className="container container--wide">
        <div className="page__header search-page__header">
          <div>
            <h1>Professionnels près de vous</h1>
            <p>
              Cliquez sur un point de la carte pour afficher la fiche du professionnel et envoyer une demande.
            </p>
          </div>
          <button
            type="button"
            className="btn btn--outline btn--sm search-locate-btn"
            onClick={handleLocate}
            disabled={locating}
          >
            <Navigation size={16} />
            {locating ? 'Localisation…' : 'Actualiser ma position'}
          </button>
        </div>

        <SearchBar
          initialService={service}
          initialCategorie={categorie}
          className="search-bar--page"
        />

        <p className="search-geo-hint">
          <MapPin size={14} />
          {locating ? (
            <>Détection de votre position…</>
          ) : userLocation ? (
            <>
              Autour de <strong>{userLocation.label}</strong>
              {' · '}
              Rayon {radiusKm} km
              {' · '}
              {results.length} professionnel{results.length > 1 ? 's' : ''} affiché{results.length > 1 ? 's' : ''}
            </>
          ) : (
            <>Activez la géolocalisation pour voir les pros les plus proches.</>
          )}
        </p>

        {isDev && (
          <div className="search-demo-locations">
            <span className="search-demo-locations__label">Position de test (dev) :</span>
            {DEMO_USER_LOCATIONS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                className={`search-demo-locations__btn${
                  userLocation?.label === demo.label ? ' search-demo-locations__btn--active' : ''
                }`}
                onClick={() => handleDemoLocation(demo)}
              >
                {demo.label}
              </button>
            ))}
          </div>
        )}

        <div className="search-toolbar">
          <div className="search-sort">
            <span>Trier par :</span>
            <button
              type="button"
              className={`search-sort__btn${sort === 'proximite' ? ' search-sort__btn--active' : ''}`}
              onClick={() => handleSortChange('proximite')}
            >
              Proximité
            </button>
            <button
              type="button"
              className={`search-sort__btn${sort === 'note' ? ' search-sort__btn--active' : ''}`}
              onClick={() => handleSortChange('note')}
            >
              Meilleures notes
            </button>
          </div>
          {hasFilters && (
            <Link to="/recherche" className="search-clear-filters">
              Effacer les filtres
            </Link>
          )}
        </div>

        <div className="search-layout search-layout--map-only">
          <SearchMap
            professionals={results}
            userLocation={userLocation}
            selectedId={selectedId}
            onSelect={setSelectedId}
            emptyMessage={emptyMessage}
          />
        </div>
      </div>
    </div>
  );
}
