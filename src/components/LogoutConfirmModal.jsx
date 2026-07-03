import { LogOut, X } from 'lucide-react';

export default function LogoutConfirmModal({ open, userName, onClose, onConfirm }) {
  if (!open) return null;

  return (
    <div className="admin-modal-overlay logout-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="admin-modal logout-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-modal-title"
      >
        <div className="logout-modal__header">
          <h2 id="logout-modal-title">Se déconnecter ?</h2>
          <button
            type="button"
            className="logout-modal__close"
            onClick={onClose}
            aria-label="Fermer"
          >
            <X size={16} />
          </button>
        </div>

        <p className="logout-modal__text">
          {userName ? (
            <>Quitter la session de <strong>{userName}</strong> ?</>
          ) : (
            'Voulez-vous vous déconnecter ?'
          )}
        </p>

        <div className="logout-modal__actions">
          <button type="button" className="btn btn--outline btn--sm" onClick={onClose}>
            Annuler
          </button>
          <button type="button" className="btn btn--danger btn--sm" onClick={onConfirm}>
            <LogOut size={14} />
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  );
}
