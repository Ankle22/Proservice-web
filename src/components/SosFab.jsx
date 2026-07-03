import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { X, AlertTriangle, MapPin, Clock, Zap } from 'lucide-react';
import { SERVICE_CATEGORIES, CATEGORY_BY_ID } from '../constants/categories';
import { getSosProfessionals } from '../constants/professionals';
import { getSession, findUserByEmail } from '../utils/auth';
import { createSosRequest, buildDefaultLocation } from '../utils/requests';
import {
  getUserLocation,
  requestUserLocation,
  attachDistance,
  sortByDistance,
  formatDistance,
} from '../utils/geo';
import { formatHourlyRate } from '../constants/locale';

const SURGE_RATE = 1.25;

export default function SosFab() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(() => getUserLocation());
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const pros = sortByDistance(
    attachDistance(
      getSosProfessionals().filter((p) => !category || p.category === category),
      location
    )
  );

  const nearestPro = pros[0] || null;

  useEffect(() => {
    if (!open) {
      setDescription('');
      setError('');
      setSubmitting(false);
      return;
    }
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLocate = async () => {
    setLocating(true);
    const loc = await requestUserLocation();
    setLocation(loc);
    setLocating(false);
  };

  const handleOpen = () => {
    setOpen(true);
    if (!location) handleLocate();
  };

  const handleConfirm = async () => {
    const session = getSession();
    if (!session) {
      navigate(`/connexion?redirect=${encodeURIComponent('/?sos=1')}`);
      return;
    }

    if (!nearestPro) {
      setError('Aucun technicien SOS disponible pour le moment.');
      return;
    }

    if (!description.trim()) {
      setError('Décrivez brièvement votre urgence.');
      return;
    }

    const user = findUserByEmail(session.email);
    const interventionLocation = location?.label || buildDefaultLocation(user, nearestPro);

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));

    const { request, conversationId } = createSosRequest(session.email, user.name, {
      professionalId: nearestPro.id,
      professionalName: nearestPro.name,
      category: category || nearestPro.category,
      location: interventionLocation,
      description: description.trim(),
      surgeRate: SURGE_RATE,
    });

    setSubmitting(false);
    setOpen(false);
    navigate(`/demandes/${request.id}?sent=1&chat=${conversationId}&sos=1`);
  };

  const modal = open
    ? createPortal(
        <div className="sos-overlay" onClick={() => setOpen(false)} role="presentation">
          <div
            className="sos-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-labelledby="sos-title"
          >
            <header className="sos-modal__header">
              <div className="sos-modal__title-wrap">
                <span className="sos-modal__badge">URGENCE</span>
                <h2 id="sos-title">Intervention SOS</h2>
                <p>Techniciens disponibles 24h/24 les plus proches de vous.</p>
              </div>
              <button
                type="button"
                className="sos-modal__close"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
              >
                <X size={22} />
              </button>
            </header>

            <div className="sos-modal__surge">
              <Zap size={18} />
              <p>
                Tarif majoré de <strong>+25 %</strong> pour les interventions urgentes hors horaires
                standards.
              </p>
            </div>

            <label className="sos-modal__field">
              <span>Type d&apos;urgence</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Toutes les spécialités SOS</option>
                {SERVICE_CATEGORIES.filter((c) => c.id !== 'groupe-personnes').map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.label}</option>
                ))}
              </select>
            </label>

            <label className="sos-modal__field">
              <span>Décrivez l&apos;urgence *</span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setError('');
                }}
                placeholder="Ex. Fuite importante, coupure électique totale, porte bloquée…"
              />
            </label>

            <div className="sos-modal__location">
              <MapPin size={16} />
              <span>{location?.label || 'Position non définie'}</span>
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={handleLocate}
                disabled={locating}
              >
                {locating ? 'Localisation…' : 'Actualiser'}
              </button>
            </div>

            <ul className="sos-modal__list">
              {pros.length === 0 ? (
                <li className="sos-modal__empty">
                  Aucun technicien SOS disponible pour cette catégorie.
                </li>
              ) : (
                pros.slice(0, 5).map((pro, index) => {
                  const surgePrice = Math.round(pro.hourlyRate * SURGE_RATE);
                  return (
                    <li
                      key={pro.id}
                      className={`sos-modal__pro${index === 0 ? ' sos-modal__pro--assigned' : ''}`}
                    >
                      <div>
                        <strong>
                          {pro.name}
                          {index === 0 && <span className="sos-modal__pro-tag">Assigné en priorité</span>}
                        </strong>
                        <span>
                          {CATEGORY_BY_ID[pro.category]?.label} · {pro.city}
                          {pro.distanceKm != null && ` · ${formatDistance(pro.distanceKm)}`}
                        </span>
                        <span className="sos-modal__pro-price">
                          <Clock size={12} /> 24h/24 · {formatHourlyRate(surgePrice)} (majoration)
                        </span>
                      </div>
                    </li>
                  );
                })
              )}
            </ul>

            {error && <p className="form-error sos-modal__error">{error}</p>}

            <div className="sos-modal__actions">
              <button type="button" className="btn btn--outline" onClick={() => setOpen(false)}>
                Annuler
              </button>
              <button
                type="button"
                className="btn btn--danger"
                disabled={pros.length === 0 || submitting}
                onClick={handleConfirm}
              >
                <AlertTriangle size={18} />
                {submitting ? 'Envoi…' : 'Lancer l\'intervention SOS'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      <button
        type="button"
        className="sos-fab"
        onClick={handleOpen}
        aria-label="Urgence SOS — intervention rapide"
      >
        <span className="sos-fab__text">SOS</span>
      </button>
      {modal}
    </>
  );
}
