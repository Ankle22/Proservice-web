import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  MessageSquareWarning,
  CheckCircle2,
  ArrowLeft,
  Clock,
  Inbox,
  PlusCircle,
  Paperclip,
  X,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import ValidationBadge from '../components/ValidationBadge';
import {
  getSession,
  findUserByEmail,
  saveComplaint,
  getComplaintsByUser,
  isProvider,
} from '../utils/auth';
import { ACCOUNT_TYPES, ACCOUNT_TYPE_LABELS, VALIDATION_STATUS } from '../constants/accounts';
import { getClientRequests } from '../utils/requests';
import { readKycFile, isImageDocument } from '../utils/kycDocuments';

const COMPLAINT_TYPE_LABELS = {
  kyc: 'Validation KYC',
  client: 'Mission / service',
};

const CLIENT_CATEGORIES = [
  { value: 'qualite', label: 'Qualité de la prestation' },
  { value: 'retard', label: 'Retard ou absence' },
  { value: 'paiement', label: 'Litige paiement' },
  { value: 'comportement', label: 'Comportement' },
  { value: 'autre', label: 'Autre' },
];

const MAX_ATTACHMENTS = 3;

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
}

function AttachmentList({ attachments, readonly = false, onRemove }) {
  if (!attachments?.length) return null;

  return (
    <ul className="complaint-attachments">
      {attachments.map((att, index) => (
        <li key={`${att.fileName}-${index}`} className="complaint-attachment">
          {isImageDocument(att) ? <ImageIcon size={14} /> : <FileText size={14} />}
          <span>{att.fileName}</span>
          {!readonly && onRemove && (
            <button
              type="button"
              className="complaint-attachment__remove"
              onClick={() => onRemove(index)}
              aria-label={`Retirer ${att.fileName}`}
            >
              <X size={14} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function ComplaintHistoryItem({ complaint }) {
  const isOpen = complaint.status === 'open';
  const categoryLabel = CLIENT_CATEGORIES.find((c) => c.value === complaint.category)?.label;

  return (
    <article className={`complaint-history-item${isOpen ? ' complaint-history-item--open' : ''}`}>
      <div className="complaint-history-item__head">
        <div>
          <h3>{complaint.subject}</h3>
          <time>{formatDate(complaint.createdAt)}</time>
        </div>
        <span className={`complaint-status complaint-status--${complaint.status}`}>
          {isOpen ? 'Ouverte' : 'Traitée'}
        </span>
      </div>

      <p className="complaint-history-item__type">
        {COMPLAINT_TYPE_LABELS[complaint.complaintType] || 'Réclamation'}
        {categoryLabel ? ` · ${categoryLabel}` : ''}
      </p>

      <p className="complaint-history-item__message">{complaint.message}</p>

      <AttachmentList attachments={complaint.attachments} readonly />

      {!isOpen && complaint.adminResponse && (
        <div className="complaint-history-item__response">
          <strong>Réponse de l&apos;administration</strong>
          <p>{complaint.adminResponse}</p>
          {complaint.resolvedAt && (
            <time>Traité le {formatDate(complaint.resolvedAt)}</time>
          )}
        </div>
      )}

      {!isOpen && !complaint.adminResponse && complaint.resolvedAt && (
        <p className="complaint-history-item__resolved-meta">
          <CheckCircle2 size={14} />
          Traitée le {formatDate(complaint.resolvedAt)}
        </p>
      )}
    </article>
  );
}

export default function ComplaintPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const session = getSession();
  const user = session ? findUserByEmail(session.email) : null;

  const isClient = user?.accountType === ACCOUNT_TYPES.CLIENT;
  const isProUser = user && isProvider(user.accountType);

  const canFileKyc =
    isProUser &&
    (user.validationStatus === VALIDATION_STATUS.PENDING ||
      user.validationStatus === VALIDATION_STATUS.REJECTED);

  const canFile = isClient || canFileKyc;

  const [form, setForm] = useState({
    subject: '',
    message: '',
    category: 'qualite',
    relatedRequestId: '',
  });
  const [attachments, setAttachments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const clientRequests = isClient ? getClientRequests(user.email) : [];

  const activeTab = searchParams.get('tab') === 'history' || !canFile ? 'history' : 'new';

  useEffect(() => {
    if (user?.email) {
      setHistory(getComplaintsByUser(user.email));
    }
  }, [user?.email, activeTab]);

  const refreshHistory = () => {
    if (user?.email) setHistory(getComplaintsByUser(user.email));
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';

    if (attachments.length + files.length > MAX_ATTACHMENTS) {
      setError(`Maximum ${MAX_ATTACHMENTS} pièces jointes.`);
      return;
    }

    try {
      const loaded = await Promise.all(files.map((f) => readKycFile(f)));
      setAttachments((prev) => [...prev, ...loaded]);
      setError('');
    } catch (err) {
      setError(err.message || 'Impossible de charger le fichier.');
    }
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));

    saveComplaint({
      userEmail: user.email,
      userName: user.name,
      accountType: user.accountType,
      complaintType: isClient ? 'client' : 'kyc',
      validationStatus: user.validationStatus || null,
      subject: form.subject.trim(),
      message: form.message.trim(),
      category: isClient ? form.category : null,
      relatedRequestId: isClient && form.relatedRequestId ? form.relatedRequestId : null,
      attachments,
    });

    setForm({ subject: '', message: '', category: 'qualite', relatedRequestId: '' });
    setAttachments([]);
    setLoading(false);
    refreshHistory();
    setSearchParams({ tab: 'history' });
  };

  if (!session || !user) {
    return (
      <div className="page page--complaint">
        <div className="container">
          <div className="empty-state empty-state--profile">
            <div className="empty-state__icon" aria-hidden>
              <MessageSquareWarning size={32} />
            </div>
            <h2>Connexion requise</h2>
            <p>Connectez-vous pour consulter ou déposer une réclamation.</p>
            <Link to="/connexion" className="btn btn--primary">Se connecter</Link>
          </div>
        </div>
      </div>
    );
  }

  const openCount = history.filter((c) => c.status === 'open').length;

  return (
    <div className="page page--complaint">
      <header className="complaint-hero">
        <div className="container complaint-hero__inner">
          <Link to="/profil" className="complaint-hero__back">
            <ArrowLeft size={16} />
            Mon profil
          </Link>
          <div className="complaint-hero__main">
            <div className="complaint-hero__icon" aria-hidden>
              <MessageSquareWarning size={26} />
            </div>
            <div>
              <h1>Mes réclamations</h1>
              <p>
                {isClient
                  ? 'Signalez un problème sur une mission ou un service. Notre équipe vous répond sous 48 h ouvrées.'
                  : 'Contestez le statut de votre compte ou suivez vos demandes auprès de l\'équipe ProService.'}
              </p>
              {isProUser && (
                <div className="complaint-hero__meta">
                  <ValidationBadge status={user.validationStatus} size="sm" />
                  <span>{ACCOUNT_TYPE_LABELS[user.accountType]}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container container--narrow">
        <div className="complaint-tabs">
          {canFile && (
            <button
              type="button"
              className={`complaint-tab${activeTab === 'new' ? ' complaint-tab--active' : ''}`}
              onClick={() => setSearchParams({})}
            >
              <PlusCircle size={16} />
              Nouvelle réclamation
            </button>
          )}
          <button
            type="button"
            className={`complaint-tab${activeTab === 'history' ? ' complaint-tab--active' : ''}`}
            onClick={() => setSearchParams({ tab: 'history' })}
          >
            <Inbox size={16} />
            Historique
            {openCount > 0 && <span className="complaint-tab__badge">{openCount}</span>}
          </button>
        </div>

        {activeTab === 'new' && canFile ? (
          <div className="profile-panel complaint-form-panel">
            <header className="profile-panel__header">
              <h2>Déposer une réclamation</h2>
              <p>
                Décrivez précisément votre situation. Vous pouvez joindre jusqu&apos;à{' '}
                {MAX_ATTACHMENTS} fichiers (photos, PDF — max. 2 Mo chacun).
              </p>
            </header>

            <form className="auth-form" onSubmit={handleSubmit}>
              {isClient && (
                <>
                  <label className="form-field">
                    <span>Catégorie</span>
                    <select
                      name="category"
                      className="form-input-standalone"
                      value={form.category}
                      onChange={handleChange}
                    >
                      {CLIENT_CATEGORIES.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </label>

                  {clientRequests.length > 0 && (
                    <label className="form-field">
                      <span>Mission concernée (optionnel)</span>
                      <select
                        name="relatedRequestId"
                        className="form-input-standalone"
                        value={form.relatedRequestId}
                        onChange={handleChange}
                      >
                        <option value="">Aucune mission liée</option>
                        {clientRequests.map((req) => (
                          <option key={req.id} value={req.id}>
                            {req.title} — {req.professionalName}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </>
              )}

              <label className="form-field">
                <span>Sujet *</span>
                <input
                  className="form-input-standalone"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder={
                    isClient
                      ? 'Ex. Prestation incomplète, retard important…'
                      : 'Ex. Délai de validation, document manquant…'
                  }
                  required
                />
              </label>

              <label className="form-field">
                <span>Message détaillé *</span>
                <textarea
                  name="message"
                  rows={6}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Expliquez votre réclamation avec le maximum de détails…"
                  required
                />
              </label>

              <div className="complaint-upload">
                <label className="complaint-upload__btn">
                  <Paperclip size={16} />
                  Ajouter une pièce jointe
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    multiple
                    hidden
                    onChange={handleFileChange}
                    disabled={attachments.length >= MAX_ATTACHMENTS}
                  />
                </label>
                <AttachmentList attachments={attachments} onRemove={removeAttachment} />
              </div>

              {error && <p className="form-error">{error}</p>}

              <div className="complaint-card__actions">
                <button type="button" className="btn btn--outline" onClick={() => navigate(-1)}>
                  Annuler
                </button>
                <button type="submit" className="btn btn--primary" disabled={loading}>
                  {loading ? 'Envoi…' : 'Envoyer la réclamation'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="complaint-history">
            {history.length === 0 ? (
              <div className="profile-panel complaint-empty">
                <Clock size={32} />
                <h2>Aucune réclamation</h2>
                <p>
                  {canFile
                    ? 'Vous n\'avez pas encore déposé de réclamation.'
                    : isProUser
                      ? 'Votre compte est validé — les réclamations KYC ne sont plus nécessaires.'
                      : 'Aucune réclamation enregistrée.'}
                </p>
                {canFile && (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => setSearchParams({})}
                  >
                    Déposer une réclamation
                  </button>
                )}
              </div>
            ) : (
              history.map((complaint) => (
                <ComplaintHistoryItem key={complaint.id} complaint={complaint} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
