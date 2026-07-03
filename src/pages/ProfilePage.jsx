import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Users,
  Shield,
  Search,
  FileText,
  MessageSquareWarning,
  HelpCircle,
  Building2,
  Wrench,
  User,
  Calendar,
  ChevronRight,
  CreditCard,
} from 'lucide-react';
import ValidationBadge from '../components/ValidationBadge';
import ChangePasswordForm from '../components/ChangePasswordForm';
import {
  ACCOUNT_TYPE_LABELS,
  ACCOUNT_TYPES,
  ADMIN_ROLE_LABELS,
  ADMIN_ROLES,
} from '../constants/accounts';
import { CATEGORY_BY_ID } from '../constants/categories';
import {
  getSession,
  findUserByEmail,
  isProvider,
  canPerformKeyActions,
  isAdmin,
  isSuperAdmin,
} from '../utils/auth';
import { getInitials } from '../utils/profile';

function formatMemberSince(dateStr) {
  if (!dateStr) return null;
  try {
    return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(
      new Date(dateStr)
    );
  } catch {
    return null;
  }
}

function ProfileInfoItem({ icon: Icon, label, value }) {
  return (
    <div className="profile-info-item">
      <div className="profile-info-item__icon" aria-hidden>
        <Icon size={18} />
      </div>
      <div className="profile-info-item__body">
        <span className="profile-info-item__label">{label}</span>
        <span className="profile-info-item__value">{value}</span>
      </div>
    </div>
  );
}

function ProfileShortcut({ to, icon: Icon, title, description }) {
  return (
    <Link to={to} className="profile-shortcut">
      <div className="profile-shortcut__icon" aria-hidden>
        <Icon size={20} />
      </div>
      <div className="profile-shortcut__body">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      <ChevronRight size={18} className="profile-shortcut__arrow" aria-hidden />
    </Link>
  );
}

function getRoleIcon(user) {
  if (isAdmin(user)) return Shield;
  if (user.accountType === ACCOUNT_TYPES.CLIENT) return User;
  if (user.accountType === ACCOUNT_TYPES.ENTERPRISE) return Building2;
  return Wrench;
}

function getShortcuts(user) {
  const shortcuts = [];

  if (isAdmin(user)) {
    shortcuts.push({
      to: '/admin',
      icon: Shield,
      title: 'Validation KYC',
      description: 'Examiner et valider les dossiers professionnels',
    });
    if (isSuperAdmin(user)) {
      shortcuts.push({
        to: '/admin/equipe',
        icon: Users,
        title: 'Équipe admin',
        description: 'Créer et gérer les comptes administrateurs',
      });
    }
    return shortcuts;
  }

  if (user.accountType === ACCOUNT_TYPES.CLIENT) {
    shortcuts.push(
      {
        to: '/recherche',
        icon: Search,
        title: 'Rechercher un pro',
        description: 'Trouver un professionnel près de chez vous',
      },
      {
        to: '/reclamation',
        icon: MessageSquareWarning,
        title: 'Réclamation',
        description: 'Signaler un problème sur une mission',
      },
      {
        to: '/aide',
        icon: HelpCircle,
        title: 'Aide & FAQ',
        description: 'Questions fréquentes et assistance',
      }
    );
    return shortcuts;
  }

  shortcuts.push({
    to: '/ressources',
    icon: FileText,
    title: 'Ressources pro',
    description: 'Guides, modèles et bonnes pratiques',
  });

  shortcuts.push({
    to: '/abonnement',
    icon: CreditCard,
    title: 'Mon abonnement',
    description: 'Tarifs d\'accès mensuel, semestriel ou annuel',
  });

  if (!canPerformKeyActions(user)) {
    shortcuts.push({
      to: '/reclamation',
      icon: MessageSquareWarning,
      title: 'Mes réclamations',
      description: 'Déposer ou suivre une demande auprès de l\'administration',
    });
  }

  return shortcuts;
}

export default function ProfilePage() {
  const session = getSession();
  const user = session ? findUserByEmail(session.email) : null;

  if (!session || !user) {
    return (
      <div className="page page--profile">
        <div className="container">
          <div className="empty-state empty-state--profile">
            <div className="empty-state__icon" aria-hidden>
              <User size={32} />
            </div>
            <h2>Mon profil</h2>
            <p>Connectez-vous pour consulter et gérer votre compte.</p>
            <Link to="/connexion" className="btn btn--primary">Se connecter</Link>
          </div>
        </div>
      </div>
    );
  }

  const RoleIcon = getRoleIcon(user);
  const memberSince = formatMemberSince(user.createdAt);
  const roleLabel = isAdmin(user) && user.adminRole
    ? ADMIN_ROLE_LABELS[user.adminRole]
    : ACCOUNT_TYPE_LABELS[user.accountType];
  const shortcuts = getShortcuts(user);

  return (
    <div className="page page--profile">
      <header className="profile-hero">
        <div className="container profile-hero__inner">
          <div className="profile-hero__avatar" aria-hidden>
            {getInitials(user.name)}
          </div>
          <div className="profile-hero__content">
            <p className="profile-hero__eyebrow">
              <RoleIcon size={14} />
              Mon compte
            </p>
            <h1>{user.name}</h1>
            <div className="profile-hero__badges">
              <span
                className={`profile-role-pill profile-role-pill--${
                  isAdmin(user)
                    ? user.adminRole === ADMIN_ROLES.SUPER ? 'super' : 'admin'
                    : user.accountType
                }`}
              >
                {roleLabel}
              </span>
              {isProvider(user.accountType) && (
                <ValidationBadge status={user.validationStatus} />
              )}
            </div>
            {memberSince && (
              <p className="profile-hero__meta">
                <Calendar size={14} />
                Membre depuis {memberSince}
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="container profile-layout">
        <div className="profile-layout__main">
          <section className="profile-panel">
            <header className="profile-panel__header">
              <h2>Informations personnelles</h2>
              <p>Coordonnées et détails associés à votre compte.</p>
            </header>

            <div className="profile-info-grid">
              <ProfileInfoItem icon={Mail} label="Email" value={user.email} />
              <ProfileInfoItem
                icon={Phone}
                label="Téléphone"
                value={user.phone || 'Non renseigné'}
              />
              {(user.city || user.district) && (
                <ProfileInfoItem
                  icon={MapPin}
                  label="Zone d'intervention"
                  value={[user.city, user.district].filter(Boolean).join(', ')}
                />
              )}
              {user.specialty && (
                <ProfileInfoItem
                  icon={Wrench}
                  label="Spécialité"
                  value={CATEGORY_BY_ID[user.specialty]?.label || user.specialty}
                />
              )}
              {user.businessName && (
                <ProfileInfoItem
                  icon={Building2}
                  label="Entreprise"
                  value={user.businessName}
                />
              )}
            </div>
          </section>

          {isProvider(user.accountType) && !canPerformKeyActions(user) && (
            <div className="profile-alert">
              <MessageSquareWarning size={20} />
              <div>
                <strong>Compte en attente de validation</strong>
                <p>
                  Certaines fonctionnalités restent limitées tant que votre dossier
                  KYC n&apos;est pas approuvé par l&apos;équipe ProService.
                </p>
              </div>
            </div>
          )}

          {shortcuts.length > 0 && (
            <section className="profile-panel">
              <header className="profile-panel__header">
                <h2>Accès rapides</h2>
                <p>Liens utiles selon votre type de compte.</p>
              </header>
              <div className="profile-shortcuts">
                {shortcuts.map((item) => (
                  <ProfileShortcut key={item.to} {...item} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="profile-layout__aside">
          <ChangePasswordForm email={user.email} />
        </aside>
      </div>
    </div>
  );
}
