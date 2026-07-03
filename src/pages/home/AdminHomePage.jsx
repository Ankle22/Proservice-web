import { Link } from 'react-router-dom';
import { Shield, Users, MessageSquareWarning, CheckCircle2, UserPlus } from 'lucide-react';
import { getUsers, getComplaints, isProvider, isSuperAdmin } from '../../utils/auth';
import { VALIDATION_STATUS } from '../../constants/accounts';

export default function AdminHomePage({ user }) {
  const firstName = user.name.trim().split(/\s+/)[0];
  const users = getUsers();
  const providers = users.filter((u) => isProvider(u.accountType));
  const pendingCount = providers.filter((u) => u.validationStatus === VALIDATION_STATUS.PENDING).length;
  const validatedCount = providers.filter((u) => u.validationStatus === VALIDATION_STATUS.VALIDATED).length;
  const openComplaints = getComplaints().filter((c) => c.status === 'open').length;
  const superAdmin = isSuperAdmin(user);

  return (
    <div className="page page--dashboard page--admin-home">
      <div className="container">
        <header className="dash-hero dash-hero--admin">
          <div className="dash-hero__icon-wrap dash-hero__icon-wrap--admin">
            <Shield size={28} />
          </div>
          <div>
            <p className="dash-hero__eyebrow">Administration</p>
            <h1>Bonjour, {firstName}</h1>
            <p>Tableau de bord de supervision ProService.</p>
          </div>
        </header>

        <div className="admin-stats admin-stats--home">
          <div className="admin-stat-card admin-stat-card--pending">
            <strong>{pendingCount}</strong>
            <span>Comptes en attente</span>
          </div>
          <div className="admin-stat-card">
            <strong>{validatedCount}</strong>
            <span>Comptes validés</span>
          </div>
          <div className="admin-stat-card">
            <strong>{openComplaints}</strong>
            <span>Réclamations ouvertes</span>
          </div>
        </div>

        <div className="dash-quick-actions">
          <Link to="/admin" className="dash-action-card dash-action-card--primary">
            <Users size={22} />
            <span>Valider les comptes KYC</span>
          </Link>
          <Link to="/admin" className="dash-action-card">
            <MessageSquareWarning size={22} />
            <span>Traiter les réclamations</span>
          </Link>
          <Link to="/profil" className="dash-action-card">
            <CheckCircle2 size={22} />
            <span>Mon profil admin</span>
          </Link>
          {superAdmin && (
            <Link to="/admin/equipe" className="dash-action-card">
              <UserPlus size={22} />
              <span>Gérer l&apos;équipe admin</span>
            </Link>
          )}
        </div>

        {pendingCount > 0 && (
          <div className="pro-alert pro-alert--info">
            <p>
              <strong>{pendingCount} dossier{pendingCount > 1 ? 's' : ''}</strong> en attente de validation.
              Consultez les documents KYC avant d&apos;approuver.
            </p>
            <Link to="/admin" className="btn btn--primary btn--sm">
              Ouvrir la validation
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
