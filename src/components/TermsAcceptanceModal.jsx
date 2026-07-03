import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import TermsOfUseContent from './TermsOfUseContent';

export default function TermsAcceptanceModal({ open, onClose, onAccept }) {
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (open) {
      setAccepted(false);
    }
  }, [open]);

  if (!open) return null;

  const handleContinue = () => {
    if (!accepted) return;
    onAccept();
  };

  return (
    <div className="admin-modal-overlay terms-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="admin-modal admin-modal--wide terms-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-modal-title"
      >
        <div className="terms-modal__header">
          <h2 id="terms-modal-title">Conditions générales d&apos;utilisation</h2>
          <button
            type="button"
            className="terms-modal__close"
            onClick={onClose}
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="terms-modal__body">
          <TermsOfUseContent />
        </div>

        <label className="terms-modal__checkbox">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          <span>
            J&apos;accepte les conditions générales d&apos;utilisation de ProService
          </span>
        </label>

        <div className="terms-modal__actions">
          <button type="button" className="btn btn--outline" onClick={onClose}>
            Annuler
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleContinue}
            disabled={!accepted}
          >
            Continuer
          </button>
        </div>
      </div>
    </div>
  );
}
