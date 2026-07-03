import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Send,
  Star,
  Clock,
  Info,
  User,
} from 'lucide-react';
import RequireAuth, { CLIENT_ONLY } from '../components/RequireAuth';
import { ModeTabs, ModeBanner, BOOKING_MODE_CONFIG } from '../components/BookingModePanel';
import { getSession, findUserByEmail } from '../utils/auth';
import { getProfessionalById } from '../constants/professionals';
import { getReviewsForProfessional } from '../utils/reviews';
import ProReviewsList from '../components/ProReviewsList';
import { SERVICE_CATEGORIES, CATEGORY_BY_ID } from '../constants/categories';
import { createServiceRequest, buildDefaultLocation } from '../utils/requests';

function ServiceRequestForm() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const proId = searchParams.get('proId') || '';
  const mode = searchParams.get('mode') === 'direct' ? 'direct' : 'mediation';
  const modeCfg = BOOKING_MODE_CONFIG[mode];
  const ModeIcon = modeCfg.icon;

  const session = getSession();
  const user = findUserByEmail(session.email);
  const pro = getProfessionalById(proId);
  const proReviews = pro ? getReviewsForProfessional(pro.id, { limit: 4 }) : [];

  const [form, setForm] = useState({
    title: '',
    category: pro?.category || '',
    location: buildDefaultLocation(user, pro),
    description: pro
      ? `Bonjour ${pro.name}, je souhaite faire appel à vos services.`
      : '',
    urgency: 'normal',
    preferredDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleModeChange = (nextMode) => {
    setSearchParams({ proId, mode: nextMode });
  };

  if (!pro) {
    return (
      <div className="page page--group-request">
        <div className="container container--narrow">
          <div className="group-booking-empty">
            <User size={40} />
            <h2>Professionnel introuvable</h2>
            <p>Retournez à la carte pour sélectionner un professionnel.</p>
            <Link to="/recherche" className="btn btn--primary">Retour à la recherche</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim() || !form.category) {
      setError('Veuillez remplir le titre, la catégorie et la description.');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));

    const { request, conversationId } = createServiceRequest(session.email, user.name, {
      professionalId: pro.id,
      professionalName: pro.name,
      mode,
      title: form.title.trim(),
      category: form.category,
      location: form.location.trim(),
      description: form.description.trim(),
      urgency: form.urgency,
      preferredDate: form.preferredDate,
    });

    setLoading(false);
    navigate(`/demandes/${request.id}?sent=1&chat=${conversationId}`);
  };

  return (
    <div className="page page--group-request">
      <header className="group-booking-hero">
        <div className="container group-booking-hero__inner">
          <Link to="/recherche" className="group-booking-hero__back">
            <ArrowLeft size={16} />
            Retour à la carte
          </Link>
          <div className="group-booking-hero__main">
            <div className="group-booking-hero__icon" aria-hidden>
              <User size={28} />
            </div>
            <div>
              <p className="group-booking-hero__eyebrow">Demande individuelle</p>
              <h1>{pro.name}</h1>
              <p className="group-booking-hero__meta">
                {CATEGORY_BY_ID[pro.category]?.label}
                {' · '}
                <MapPin size={14} />
                {pro.city}{pro.district ? `, ${pro.district}` : ''}
                {' · '}
                <Star size={14} fill="#FFB800" stroke="#FFB800" /> {pro.rating}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container container--wide group-booking-body">
        <ModeTabs mode={mode} onChange={handleModeChange} />
        <ModeBanner mode={mode} />

        <div className="group-booking-layout">
          <aside className="group-booking-sidebar">
            <section className="group-team-showcase">
              <div className="group-team-showcase__head">
                <div className="group-team-showcase__badge group-team-showcase__badge--solo">
                  {pro.name.charAt(0)}
                </div>
                <div>
                  <h2>{pro.name}</h2>
                  <p>
                    {CATEGORY_BY_ID[pro.category]?.label} — professionnel vérifié
                    {pro.verified ? '' : ' (en cours de validation)'}
                  </p>
                </div>
              </div>

              <dl className="group-team-showcase__stats">
                <div>
                  <dt>Note</dt>
                  <dd><Star size={14} fill="#FFB800" stroke="#FFB800" /> {pro.rating}</dd>
                </div>
                <div>
                  <dt>Avis</dt>
                  <dd>{pro.reviews} avis</dd>
                </div>
                <div>
                  <dt>Tarif</dt>
                  <dd>{pro.price}</dd>
                </div>
                <div>
                  <dt>Disponibilité</dt>
                  <dd>
                    {pro.available24h ? (
                      <><Clock size={14} /> 24h/24</>
                    ) : (
                      'Horaires standards'
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="group-team-showcase pro-reviews-card">
              <h3>Avis clients</h3>
              <ProReviewsList
                reviews={proReviews}
                emptyLabel="Soyez le premier à noter ce professionnel après une mission."
              />
            </section>

            <div className="group-booking-note">
              <Info size={16} />
              <p>
                Le dossier mission ci-contre constitue la référence officielle.
                Les échanges libres se poursuivent ensuite dans Messages.
              </p>
            </div>
          </aside>

          <section className="group-booking-form-panel">
            <header className="group-booking-form-panel__head">
              <h2>Dossier mission</h2>
              <p>Décrivez votre besoin pour que {pro.name} puisse vous répondre rapidement.</p>
            </header>

            <form className="group-booking-form" onSubmit={handleSubmit}>
              <label className="form-field">
                <span>Titre de la demande *</span>
                <input
                  type="text"
                  name="title"
                  className="form-input-standalone"
                  placeholder="Ex. Fuite sous l'évier"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="form-field">
                <span>Catégorie *</span>
                <select
                  name="category"
                  className="form-input-standalone"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choisir…</option>
                  {SERVICE_CATEGORIES.filter((c) => c.id !== 'groupe-personnes').map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Lieu d&apos;intervention</span>
                <div className="form-field__input-wrap">
                  <MapPin size={18} />
                  <input
                    type="text"
                    name="location"
                    placeholder="Ville, quartier"
                    value={form.location}
                    onChange={handleChange}
                  />
                </div>
              </label>

              <label className="form-field">
                <span>Description *</span>
                <textarea
                  name="description"
                  rows={5}
                  placeholder="Décrivez le problème ou le service souhaité…"
                  value={form.description}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="form-row">
                <label className="form-field">
                  <span>Urgence</span>
                  <select name="urgency" className="form-input-standalone" value={form.urgency} onChange={handleChange}>
                    <option value="normal">Normale</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </label>
                <label className="form-field">
                  <span>Date souhaitée</span>
                  <input
                    type="date"
                    name="preferredDate"
                    className="form-input-standalone"
                    value={form.preferredDate}
                    onChange={handleChange}
                  />
                </label>
              </div>

              {error && <p className="form-error">{error}</p>}

              <div className="group-booking-form__footer">
                <p className="group-booking-form__mode-recap">
                  <ModeIcon size={14} />
                  Mode sélectionné : <strong>{modeCfg.label}</strong>
                </p>
                <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
                  <Send size={18} />
                  {loading ? 'Envoi…' : 'Envoyer la demande'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function ServiceRequestPage() {
  return (
    <RequireAuth accountTypes={CLIENT_ONLY}>
      <ServiceRequestForm />
    </RequireAuth>
  );
}
