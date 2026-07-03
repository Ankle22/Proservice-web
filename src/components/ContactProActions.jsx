import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FilePlus, Handshake, ChevronDown, LogIn, UserPlus, Lock } from 'lucide-react';
import { getSession } from '../utils/auth';
import { ACCOUNT_TYPES } from '../constants/accounts';

function buildRequestPath(proId, mode) {
  const params = new URLSearchParams({ proId, mode });
  return `/demande/nouvelle?${params}`;
}

function getContactAuthState() {
  const session = getSession();
  if (!session) {
    return { allowed: false, reason: 'guest' };
  }
  if (session.accountType !== ACCOUNT_TYPES.CLIENT) {
    return { allowed: false, reason: 'not-client' };
  }
  return { allowed: true, reason: null };
}

export default function ContactProActions({ proId, proName, className = '' }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [authPrompt, setAuthPrompt] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open && !authPrompt) return undefined;

    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setAuthPrompt(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open, authPrompt]);

  const goToRequest = (mode) => {
    const path = buildRequestPath(proId, mode);
    const auth = getContactAuthState();

    if (!auth.allowed) {
      if (auth.reason === 'guest') {
        navigate(`/connexion?redirect=${encodeURIComponent(path)}`);
      } else {
        setAuthPrompt(true);
        setOpen(false);
      }
      return;
    }

    setOpen(false);
    setAuthPrompt(false);
    navigate(path);
  };

  const handleToggle = () => {
    const auth = getContactAuthState();
    if (!auth.allowed) {
      setAuthPrompt((v) => !v);
      setOpen(false);
      return;
    }
    setAuthPrompt(false);
    setOpen((v) => !v);
  };

  const signupRedirect = encodeURIComponent(buildRequestPath(proId, 'direct'));
  const loginRedirect = encodeURIComponent(buildRequestPath(proId, 'direct'));

  return (
    <div className={`contact-pro-actions ${className}`} ref={ref}>
      <button
        type="button"
        className="btn btn--primary btn--sm contact-pro-actions__toggle"
        onClick={handleToggle}
        aria-expanded={open || authPrompt}
        aria-haspopup="true"
      >
        <FilePlus size={16} />
        Contacter
        <ChevronDown size={14} />
      </button>

      {authPrompt && (
        <div className="contact-pro-actions__auth" role="dialog" aria-label="Connexion requise">
          <div className="contact-pro-actions__auth-icon">
            <Lock size={18} />
          </div>
          <p className="contact-pro-actions__auth-title">Connexion requise</p>
          <p className="contact-pro-actions__auth-text">
            {getContactAuthState().reason === 'not-client' ? (
              <>
                Seuls les <strong>comptes clients</strong> peuvent contacter un professionnel.
                Connectez-vous avec un compte client ou créez-en un.
              </>
            ) : (
              <>
                Connectez-vous pour contacter <strong>{proName}</strong> et envoyer une demande de service.
              </>
            )}
          </p>
          <div className="contact-pro-actions__auth-actions">
            <Link
              to={`/connexion?redirect=${loginRedirect}`}
              className="btn btn--primary btn--sm btn--full"
              onClick={() => setAuthPrompt(false)}
            >
              <LogIn size={16} />
              Se connecter
            </Link>
            <Link
              to={`/inscription?redirect=${signupRedirect}`}
              className="btn btn--outline btn--sm btn--full"
              onClick={() => setAuthPrompt(false)}
            >
              <UserPlus size={16} />
              Créer un compte client
            </Link>
          </div>
        </div>
      )}

      {open && (
        <div className="contact-pro-actions__menu" role="menu">
          <button
            type="button"
            className="contact-pro-actions__item"
            role="menuitem"
            onClick={() => goToRequest('direct')}
          >
            <FilePlus size={16} />
            <div>
              <strong>Demander un service</strong>
              <span>Créer un dossier mission (statut, lieu, description)</span>
            </div>
          </button>
          <button
            type="button"
            className="contact-pro-actions__item contact-pro-actions__item--mediation"
            role="menuitem"
            onClick={() => goToRequest('mediation')}
          >
            <Handshake size={16} />
            <div>
              <strong>Via médiation ProService</strong>
              <span>Dossier mission supervisé par ProService</span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
