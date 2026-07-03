import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Users, MapPin, Star, Clock, Navigation, Handshake, ArrowLeft } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import { coordsForDistrict } from '../constants/mockGeo';
import { filterGroups, getGroupMembers } from '../constants/professionals';
import { CATEGORY_BY_ID } from '../constants/categories';
import {
  getUserLocation,
  requestUserLocation,
  attachDistance,
  sortByDistance,
  formatDistance,
  resolveSearchLocation,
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

export default function GroupsPage() {
  const [searchParams] = useSearchParams();
  const categorie = searchParams.get('categorie') || '';

  const [userLocation, setUserLocationState] = useState(() => getUserLocation());
  const [locating, setLocating] = useState(true);

  useEffect(() => {
    let cancelled = false;
    resolveSearchLocation(profileLocationFromSession).then((loc) => {
      if (!cancelled) setUserLocationState(loc);
    }).finally(() => {
      if (!cancelled) setLocating(false);
    });
    return () => { cancelled = true; };
  }, []);

  const groups = useMemo(() => {
    const filtered = filterGroups({ categorie });
    return sortByDistance(attachDistance(filtered, userLocation));
  }, [categorie, userLocation]);

  const handleLocate = async () => {
    setLocating(true);
    const loc = await requestUserLocation();
    setUserLocationState(loc);
    setLocating(false);
  };

  return (
    <div className="page page--groups">
      <header className="group-booking-hero groups-page-hero">
        <div className="container group-booking-hero__inner">
          <Link to="/recherche" className="group-booking-hero__back">
            <ArrowLeft size={16} />
            Retour à la recherche
          </Link>
          <div className="group-booking-hero__main">
            <div className="group-booking-hero__icon" aria-hidden>
              <Users size={28} />
            </div>
            <div>
              <p className="group-booking-hero__eyebrow">Réservation équipe</p>
              <h1>Groupes de techniciens</h1>
              <p className="group-booking-hero__meta groups-page-hero__desc">
                Réservez une équipe coordonnée pour les chantiers importants ou les
                interventions nécessitant plusieurs compétences.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--outline btn--sm groups-page-hero__locate"
            onClick={handleLocate}
            disabled={locating}
          >
            <Navigation size={16} />
            {locating ? 'Localisation…' : 'Actualiser ma position'}
          </button>
        </div>
      </header>

      <div className="container container--wide">
        <SearchBar
          initialCategorie={categorie}
          className="search-bar--page"
          buttonLabel="Filtrer"
        />

        <p className="search-geo-hint">
          <MapPin size={14} />
          {userLocation ? (
            <>Autour de <strong>{userLocation.label}</strong> · {groups.length} équipe{groups.length > 1 ? 's' : ''}</>
          ) : (
            <>Activez la géolocalisation pour trier les équipes par proximité.</>
          )}
        </p>

        {groups.length === 0 ? (
          <div className="groups-empty">
            <Users size={36} />
            <h2>Aucune équipe disponible</h2>
            <p>Modifiez la catégorie ou revenez plus tard.</p>
            <Link to="/recherche" className="btn btn--outline">Rechercher un professionnel</Link>
          </div>
        ) : (
          <div className="groups-grid">
            {groups.map((group) => {
              const members = getGroupMembers(group.id);
              const memberCount = members.length || group.memberCount;
              const preview = members.slice(0, 4);

              return (
                <article key={group.id} className="group-card group-card--enhanced">
                  <div className="group-card__head">
                    <div className="group-card__icon" aria-hidden>
                      <Users size={22} />
                    </div>
                    <div>
                      <h2>{group.name}</h2>
                      <p className="group-card__meta">
                        {CATEGORY_BY_ID[group.category]?.label}
                        {' · '}
                        {group.city}
                        {group.distanceKm != null && ` · ${formatDistance(group.distanceKm)}`}
                      </p>
                    </div>
                  </div>

                  <p className="group-card__desc">{group.description}</p>

                  {preview.length > 0 && (
                    <ul className="group-card__members" aria-label="Membres de l'équipe">
                      {preview.map((m) => (
                        <li key={m.id} className="group-card__member" title={m.name}>
                          {m.name.charAt(0)}
                        </li>
                      ))}
                      {memberCount > preview.length && (
                        <li className="group-card__member group-card__member--more">
                          +{memberCount - preview.length}
                        </li>
                      )}
                    </ul>
                  )}

                  <div className="group-card__stats">
                    <span><Users size={14} /> {memberCount} technicien{memberCount > 1 ? 's' : ''}</span>
                    <span><Star size={14} fill="#FFB800" stroke="#FFB800" /> {group.rating}</span>
                    <span>{group.price}</span>
                    {group.available24h && (
                      <span className="group-card__sos"><Clock size={14} /> 24h/24</span>
                    )}
                  </div>

                  <div className="group-card__actions">
                    <Link
                      to={`/groupe/reservation?groupId=${group.id}&mode=mediation`}
                      className="btn btn--primary btn--sm"
                    >
                      <Handshake size={14} />
                      Réserver via médiation
                    </Link>
                    <Link
                      to={`/groupe/reservation?groupId=${group.id}&mode=direct`}
                      className="btn btn--outline btn--sm"
                    >
                      Accès direct
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
