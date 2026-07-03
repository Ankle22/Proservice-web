import {
  Star,
  MapPin,
  Navigation,
  ShieldCheck,
  Building2,
  User,
  X,
} from 'lucide-react';
import ContactProActions from './ContactProActions';
import { CATEGORY_BY_ID } from '../constants/categories';
import { PRO_TYPES } from '../constants/professionals';
import { formatDistance } from '../utils/geo';

export default function MapProPopover({ pro, onClose }) {
  if (!pro) return null;

  const categoryLabel = CATEGORY_BY_ID[pro.category]?.label || pro.category;
  const isEnterprise = pro.type === PRO_TYPES.ENTERPRISE;

  return (
    <article
      className="map-pro-popover"
      role="dialog"
      aria-label={`Fiche ${pro.name}`}
    >
      <button type="button" className="map-pro-popover__close" onClick={onClose} aria-label="Fermer">
        <X size={16} />
      </button>

      <div className="map-pro-popover__header">
        <div className="map-pro-popover__avatar">{pro.name.charAt(0)}</div>
        <div>
          <h3>{pro.name}</h3>
          <p className="map-pro-popover__type">
            {isEnterprise ? (
              <><Building2 size={12} /> Entreprise</>
            ) : (
              <><User size={12} /> Technicien</>
            )}
            {pro.verified && (
              <span className="map-pro-popover__verified">
                <ShieldCheck size={12} /> Vérifié
              </span>
            )}
          </p>
        </div>
      </div>

      <p className="map-pro-popover__category">{categoryLabel}</p>

      <div className="map-pro-popover__meta">
        <span>
          <Star size={13} fill="#FFB800" stroke="#FFB800" />
          {pro.rating} ({pro.reviews} avis)
        </span>
        {pro.distanceKm != null && (
          <span>
            <Navigation size={13} />
            {formatDistance(pro.distanceKm)}
          </span>
        )}
        <span>
          <MapPin size={13} />
          {pro.city}{pro.district ? `, ${pro.district}` : ''}
        </span>
      </div>

      <p className="map-pro-popover__price">{pro.price}</p>

      <div className="map-pro-popover__tags">
        <span className={`map-pro-popover__status ${pro.available ? 'map-pro-popover__status--ok' : ''}`}>
          {pro.available ? 'Disponible' : 'Indisponible'}
        </span>
        {pro.available24h && <span className="map-pro-popover__sos">24h/24 SOS</span>}
      </div>

      <ContactProActions proId={pro.id} proName={pro.name} className="map-pro-popover__contact" />
    </article>
  );
}
