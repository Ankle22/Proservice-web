import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Send,
  Users,
  Star,
  Clock,
  Info,
} from 'lucide-react';
import RequireAuth, { CLIENT_ONLY } from '../components/RequireAuth';
import { ModeTabs, ModeBanner, BOOKING_MODE_CONFIG } from '../components/BookingModePanel';
import { getSession, findUserByEmail } from '../utils/auth';
import { getGroupById, getGroupMembers } from '../constants/professionals';
import { SERVICE_CATEGORIES, CATEGORY_BY_ID } from '../constants/categories';
import { createGroupRequest, buildDefaultLocation } from '../utils/requests';

function GroupRequestForm() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const groupId = searchParams.get('groupId') || '';
  const mode = searchParams.get('mode') === 'direct' ? 'direct' : 'mediation';
  const modeCfg = BOOKING_MODE_CONFIG[mode];
  const ModeIcon = modeCfg.icon;

  const session = getSession();
  const user = findUserByEmail(session.email);
  const group = getGroupById(groupId);
  const members = group ? getGroupMembers(group.id) : [];
  const displayMemberCount = members.length || group?.memberCount || 0;

  const [form, setForm] = useState({
    title: '',
    category: group?.category || '',
    location: buildDefaultLocation(user, null),
    description: group
      ? `Bonjour, je souhaite réserver l'équipe ${group.name} pour une intervention.`
      : '',
    urgency: 'normal',
    preferredDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleModeChange = (nextMode) => {
    setSearchParams({ groupId, mode: nextMode });
  };

  if (!group) {
    return (
      <div className="page page--group-request">
        <div className="container container--narrow">
          <div className="group-booking-empty">
            <Users size={40} />
            <h2>Équipe introuvable</h2>
            <p>Cette équipe n&apos;existe plus ou le lien est incorrect.</p>
            <Link to="/groupes" className="btn btn--primary">Voir les équipes</Link>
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

    const result = createGroupRequest(session.email, user.name, {
      groupId: group.id,
      mode,
      title: form.title.trim(),
      category: form.category,
      location: form.location.trim(),
      description: form.description.trim(),
      urgency: form.urgency,
      preferredDate: form.preferredDate,
    });

    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    navigate(`/demandes/${result.request.id}?sent=1&chat=${result.conversationId}`);
  };

  return (
    <div className="page page--group-request">
      <header className="group-booking-hero">
        <div className="container group-booking-hero__inner">
          <Link to="/groupes" className="group-booking-hero__back">
            <ArrowLeft size={16} />
            Retour aux équipes
          </Link>
          <div className="group-booking-hero__main">
            <div className="group-booking-hero__icon" aria-hidden>
              <Users size={28} />
            </div>
            <div>
              <p className="group-booking-hero__eyebrow">Réservation équipe</p>
              <h1>{group.name}</h1>
              <p className="group-booking-hero__meta">
                {CATEGORY_BY_ID[group.category]?.label}
                {' · '}
                <MapPin size={14} />
                {group.city}
                {' · '}
                {displayMemberCount} technicien{displayMemberCount > 1 ? 's' : ''}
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
                <div className="group-team-showcase__badge">
                  <Users size={20} />
                </div>
                <div>
                  <h2>{group.name}</h2>
                  <p>{group.description}</p>
                </div>
              </div>

              <dl className="group-team-showcase__stats">
                <div>
                  <dt>Note</dt>
                  <dd><Star size={14} fill="#FFB800" stroke="#FFB800" /> {group.rating}</dd>
                </div>
                <div>
                  <dt>Équipe</dt>
                  <dd>{displayMemberCount} membres</dd>
                </div>
                <div>
                  <dt>Tarif</dt>
                  <dd>{group.price}</dd>
                </div>
                <div>
                  <dt>Disponibilité</dt>
                  <dd>
                    {group.available24h ? (
                      <><Clock size={14} /> 24h/24</>
                    ) : (
                      'Horaires standards'
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            {members.length > 0 && (
              <section className="group-members-panel">
                <h3>
                  <Users size={16} />
                  Membres de l&apos;équipe
                </h3>
                <ul className="group-members-grid">
                  {members.map((member, index) => (
                    <li key={member.id} className="group-member-chip">
                      <span className="group-member-chip__avatar">{member.name.charAt(0)}</span>
                      <div className="group-member-chip__body">
                        <strong>
                          {member.name}
                          {index === 0 && (
                            <span className="group-member-chip__lead">Coordinateur</span>
                          )}
                        </strong>
                        <span>
                          {CATEGORY_BY_ID[member.category]?.label}
                          {' · '}
                          {member.city}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="group-booking-note">
              <Info size={16} />
              <p>
                Le coordinateur recevra votre dossier mission et pourra mobiliser
                l&apos;ensemble de l&apos;équipe selon vos besoins.
              </p>
            </div>
          </aside>

          <section className="group-booking-form-panel">
            <header className="group-booking-form-panel__head">
              <h2>Dossier mission</h2>
              <p>Décrivez votre besoin pour que l&apos;équipe puisse vous répondre rapidement.</p>
            </header>

            <form className="group-booking-form" onSubmit={handleSubmit}>
              <label className="form-field">
                <span>Titre de la mission *</span>
                <input
                  type="text"
                  name="title"
                  className="form-input-standalone"
                  placeholder="Ex. Rénovation salle de bain complète"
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
                  <option value="">Choisir une catégorie…</option>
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
                    placeholder="Ex. Akwa, Douala"
                    value={form.location}
                    onChange={handleChange}
                  />
                </div>
              </label>

              <label className="form-field">
                <span>Description détaillée *</span>
                <textarea
                  name="description"
                  rows={5}
                  placeholder="Nature des travaux, surface, contraintes d'accès, matériel nécessaire…"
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
                  {loading ? 'Envoi du dossier…' : 'Confirmer la réservation'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function GroupRequestPage() {
  return (
    <RequireAuth accountTypes={CLIENT_ONLY}>
      <GroupRequestForm />
    </RequireAuth>
  );
}
