import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  Shield,
  ArrowLeft,
  Users,
  Crown,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Calendar,
} from 'lucide-react';
import {
  getSession,
  findUserByEmail,
  isSuperAdmin,
  getAdminUsers,
  createAdminAccount,
} from '../utils/auth';
import { ADMIN_ROLE_LABELS, ADMIN_ROLES } from '../constants/accounts';
import { getInitials } from '../utils/profile';

function formatDate(dateStr) {
  if (!dateStr) return null;
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateStr));
  } catch {
    return null;
  }
}

function AdminMemberCard({ admin, isCurrentUser }) {
  const isSuper = admin.adminRole === ADMIN_ROLES.SUPER;
  const joined = formatDate(admin.createdAt);

  return (
    <li
      className={`admin-member-card${isCurrentUser ? ' admin-member-card--current' : ''}${
        isSuper ? ' admin-member-card--super' : ''
      }`}
    >
      <div
        className={`admin-member-card__avatar${isSuper ? ' admin-member-card__avatar--super' : ''}`}
        aria-hidden
      >
        {getInitials(admin.name)}
      </div>

      <div className="admin-member-card__body">
        <div className="admin-member-card__top">
          <strong>{admin.name}</strong>
          {isCurrentUser && <span className="admin-member-card__you">Vous</span>}
          <span
            className={`admin-role-badge admin-role-badge--${
              isSuper ? 'super' : 'admin'
            }`}
          >
            {isSuper ? <Crown size={11} /> : <Shield size={11} />}
            {ADMIN_ROLE_LABELS[admin.adminRole] || 'Administrateur'}
          </span>
        </div>

        <div className="admin-member-card__meta">
          <span>
            <Mail size={13} />
            {admin.email}
          </span>
          {admin.phone && (
            <span>
              <Phone size={13} />
              {admin.phone}
            </span>
          )}
          {joined && (
            <span>
              <Calendar size={13} />
              Depuis le {joined}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

export default function AdminTeamPage() {
  const session = getSession();
  const currentUser = session ? findUserByEmail(session.email) : null;

  const [admins, setAdmins] = useState(() => getAdminUsers());
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!session || !currentUser || !isSuperAdmin(currentUser)) {
    return (
      <div className="page page--admin-team">
        <div className="container">
          <div className="empty-state empty-state--profile">
            <div className="empty-state__icon" aria-hidden>
              <Shield size={32} />
            </div>
            <h2>Accès réservé</h2>
            <p>Seul le super administrateur peut gérer l&apos;équipe admin.</p>
            <Link to="/" className="btn btn--primary">Retour à l&apos;accueil</Link>
          </div>
        </div>
      </div>
    );
  }

  const superCount = admins.filter((a) => a.adminRole === ADMIN_ROLES.SUPER).length;
  const adminCount = admins.filter((a) => a.adminRole === ADMIN_ROLES.ADMIN).length;

  const handleCreate = (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const result = createAdminAccount(session.email, { name, email, phone, password });
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setAdmins(getAdminUsers());
    setSuccess(`Compte créé avec succès pour ${result.user.email}.`);
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setShowPassword(false);
  };

  return (
    <div className="page page--admin-team">
      <header className="admin-team-hero">
        <div className="container admin-team-hero__inner">
          <Link to="/" className="admin-team-hero__back">
            <ArrowLeft size={16} />
            Tableau de bord
          </Link>

          <div className="admin-team-hero__main">
            <div className="admin-team-hero__icon" aria-hidden>
              <Users size={28} />
            </div>
            <div>
              <p className="admin-team-hero__eyebrow">Super administration</p>
              <h1>Équipe d&apos;administration</h1>
              <p className="admin-team-hero__desc">
                Créez des comptes administrateurs et supervisez les accès à la plateforme.
              </p>
            </div>
          </div>

          <div className="admin-team-stats">
            <div className="admin-team-stat">
              <strong>{admins.length}</strong>
              <span>Total</span>
            </div>
            <div className="admin-team-stat admin-team-stat--super">
              <strong>{superCount}</strong>
              <span>Super admins</span>
            </div>
            <div className="admin-team-stat admin-team-stat--admin">
              <strong>{adminCount}</strong>
              <span>Administrateurs</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container admin-team-layout">
        <section className="profile-panel admin-team-panel admin-team-panel--form">
          <header className="profile-panel__header">
            <h2>
              <UserPlus size={20} />
              Nouvel administrateur
            </h2>
            <p>
              Le compte sera actif immédiatement. Communiquez le mot de passe initial
              de façon sécurisée.
            </p>
          </header>

          {error && <p className="form-error">{error}</p>}
          {success && <p className="form-success">{success}</p>}

          <form className="admin-team-form" onSubmit={handleCreate}>
            <div className="admin-team-form__grid">
              <label className="admin-team-field">
                <span className="admin-team-field__label">
                  <Users size={15} />
                  Nom complet
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Ex. Marie Nguema"
                />
              </label>

              <label className="admin-team-field">
                <span className="admin-team-field__label">
                  <Mail size={15} />
                  Email professionnel
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin2@proservice.cm"
                />
              </label>

              <label className="admin-team-field">
                <span className="admin-team-field__label">
                  <Phone size={15} />
                  Téléphone
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+237 6 XX XX XX XX"
                />
              </label>

              <label className="admin-team-field">
                <span className="admin-team-field__label">
                  <Lock size={15} />
                  Mot de passe initial
                </span>
                <div className="admin-team-field__password">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Minimum 6 caractères"
                  />
                  <button
                    type="button"
                    className="admin-team-field__toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>
            </div>

            <div className="admin-team-form__footer">
              <p className="admin-team-form__hint">
                L&apos;administrateur pourra modifier son mot de passe depuis son profil.
              </p>
              <button type="submit" className="btn btn--primary" disabled={loading}>
                <UserPlus size={18} />
                {loading ? 'Création…' : 'Créer le compte'}
              </button>
            </div>
          </form>
        </section>

        <section className="profile-panel admin-team-panel admin-team-panel--list">
          <header className="profile-panel__header">
            <h2>
              <Shield size={20} />
              Membres de l&apos;équipe
            </h2>
            <p>{admins.length} compte{admins.length > 1 ? 's' : ''} avec accès administration.</p>
          </header>

          <ul className="admin-member-list">
            {admins.map((admin) => (
              <AdminMemberCard
                key={admin.email}
                admin={admin}
                isCurrentUser={admin.email === session.email}
              />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
