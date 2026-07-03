import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  MessageCircle,
  MapPin,
  Clock,
  Handshake,
  CheckCircle,
  FileText,
  ClipboardList,
  Users,
  AlertTriangle,
  Zap,
  Banknote,
  Play,
  XCircle,
  Check,
  Star,
} from 'lucide-react';
import RequireAuth, { MESSAGING_ACCOUNTS } from '../components/RequireAuth';
import StarRatingInput, { StarRatingDisplay } from '../components/StarRatingInput';
import { getSession, findUserByEmail } from '../utils/auth';
import { ACCOUNT_TYPES } from '../constants/accounts';
import { CATEGORY_BY_ID } from '../constants/categories';
import {
  getRequestById,
  submitQuote,
  acceptQuote,
  rejectQuote,
  startMission,
  completeMission,
  cancelRequest,
  REQUEST_STATUS,
} from '../utils/requests';
import { getReviewByRequestId, submitReview } from '../utils/reviews';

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

function formatAmount(amount) {
  if (amount == null) return '—';
  return `${Number(amount).toLocaleString('fr-FR')} FCFA`;
}

function RequestDetailContent() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const justSent = searchParams.get('sent') === '1';
  const chatId = searchParams.get('chat');

  const session = getSession();
  const user = findUserByEmail(session.email);
  const isPro =
    user.accountType === ACCOUNT_TYPES.TECHNICIAN ||
    user.accountType === ACCOUNT_TYPES.ENTERPRISE;

  const [, setRefreshTick] = useState(0);
  const [quoteForm, setQuoteForm] = useState({ amount: '', note: '' });
  const [quoteError, setQuoteError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [ratingError, setRatingError] = useState('');
  const [ratingLoading, setRatingLoading] = useState(false);

  const request = getRequestById(session.email, id);
  const existingReview = request ? getReviewByRequestId(request.id) : null;

  const conversationId = request?.conversationId || chatId;
  const isSos = searchParams.get('sos') === '1' || request?.isSos;

  if (!request) {
    return (
      <div className="page page--request-detail">
        <div className="container container--narrow">
          <Link to="/demandes" className="page-back-link">
            <ArrowLeft size={18} />
            Mes demandes
          </Link>
          <div className="requests-empty">
            <h2>Demande introuvable</h2>
            <Link to="/demandes" className="btn btn--primary">Retour à la liste</Link>
          </div>
        </div>
      </div>
    );
  }

  const canSubmitQuote =
    isPro &&
    (request.status === REQUEST_STATUS.IN_PROGRESS || request.status === 'in_progress') &&
    !request.quote;

  const canRespondQuote =
    !isPro && request.status === REQUEST_STATUS.QUOTE_SENT && request.quote;

  const canStartMission =
    isPro && request.status === REQUEST_STATUS.QUOTE_ACCEPTED;

  const canComplete =
    request.status === REQUEST_STATUS.IN_MISSION;

  const canCancel =
    request.status !== REQUEST_STATUS.COMPLETED &&
    request.status !== REQUEST_STATUS.CANCELLED;

  const canRate =
    !isPro &&
    request.status === REQUEST_STATUS.COMPLETED &&
    !existingReview;

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!ratingValue) {
      setRatingError('Sélectionnez une note entre 1 et 5 étoiles.');
      return;
    }

    setRatingLoading(true);
    await new Promise((r) => setTimeout(r, 300));

    const result = submitReview({
      requestId: request.id,
      professionalId: request.professionalId,
      professionalName: request.professionalName,
      groupId: request.requestType === 'group' ? request.groupId : null,
      groupName: request.requestType === 'group' ? request.groupName : null,
      clientEmail: session.email,
      clientName: user.name,
      rating: ratingValue,
      comment: ratingComment,
    });

    setRatingLoading(false);

    if (result.error) {
      setRatingError(result.error);
      return;
    }

    setRatingError('');
    setRefreshTick((k) => k + 1);
  };

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    const amount = Number(quoteForm.amount);
    if (!amount || amount <= 0) {
      setQuoteError('Indiquez un montant valide en FCFA.');
      return;
    }
    setActionLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    submitQuote(request.id, {
      amount,
      note: quoteForm.note,
      proName: user.name,
    });
    setActionLoading(false);
    setRefreshTick((k) => k + 1);
  };

  const runAction = async (fn) => {
    setActionLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    fn(request.id);
    setActionLoading(false);
    setRefreshTick((k) => k + 1);
  };

  return (
    <div className="page page--request-detail">
      <div className="container container--narrow">
        <Link to="/demandes" className="page-back-link">
          <ArrowLeft size={18} />
          {isPro ? 'Demandes reçues' : 'Mes demandes'}
        </Link>

        {justSent && (
          <div className={`request-sent-banner${isSos ? ' request-sent-banner--sos' : ''}`}>
            <CheckCircle size={20} />
            <div>
              <strong>{isSos ? 'Intervention SOS lancée' : 'Dossier mission créé'}</strong>
              <p>
                {isSos
                  ? `${request.assignedProfessionalName || request.professionalName} a été alerté. Restez joignable.`
                  : (
                    <>
                      Le détail de votre demande est enregistré ici. Utilisez{' '}
                      <strong>Messages</strong> pour échanger avec {request.professionalName}.
                    </>
                  )}
              </p>
            </div>
          </div>
        )}

        <header className="request-detail-header">
          <p className="request-detail-header__eyebrow">
            <ClipboardList size={14} />
            Dossier mission
          </p>
          <span className={`request-card__status request-card__status--${request.status}`}>
            {request.statusLabel}
          </span>
          <h1>{request.title}</h1>
          <p className="request-detail-header__meta">
            {CATEGORY_BY_ID[request.category]?.label}
            {' · '}
            <MapPin size={14} />
            {request.location}
          </p>
        </header>

        <div className="request-detail-grid">
          <section className="request-detail-card request-detail-card--mission">
            <h2><FileText size={18} /> Informations mission</h2>
            <dl className="request-detail-dl">
              <div>
                <dt>Professionnel</dt>
                <dd>
                  {request.requestType === 'group' ? (
                    <><Users size={14} /> Équipe {request.groupName || request.professionalName}</>
                  ) : (
                    request.professionalName
                  )}
                </dd>
              </div>
              {request.requestType === 'group' && request.memberCount && (
                <div>
                  <dt>Taille de l&apos;équipe</dt>
                  <dd>{request.memberCount} techniciens</dd>
                </div>
              )}
              {!isPro && (
                <div>
                  <dt>Mode de contact</dt>
                  <dd>
                    {request.mode === 'mediation' ? (
                      <><Handshake size={14} /> Médiation ProService</>
                    ) : (
                      'Accès direct'
                    )}
                  </dd>
                </div>
              )}
              {isPro && (
                <div>
                  <dt>Client</dt>
                  <dd>{request.clientName}</dd>
                </div>
              )}
              <div>
                <dt>Urgence</dt>
                <dd>
                  {request.urgency === 'sos' ? (
                    <><AlertTriangle size={14} /> SOS — Intervention urgente</>
                  ) : request.urgency === 'urgent' ? (
                    'Urgente'
                  ) : (
                    'Normale'
                  )}
                </dd>
              </div>
              {request.isSos && request.surgeRate && (
                <div>
                  <dt>Majoration SOS</dt>
                  <dd><Zap size={14} /> +{Math.round((request.surgeRate - 1) * 100)} %</dd>
                </div>
              )}
              {request.preferredDate && (
                <div>
                  <dt>Date souhaitée</dt>
                  <dd>{request.preferredDate}</dd>
                </div>
              )}
              <div>
                <dt>Créée le</dt>
                <dd><Clock size={14} /> {formatDate(request.createdAt)}</dd>
              </div>
            </dl>

            <div className="request-detail-description">
              <h3>Description complète</h3>
              <p>{request.description}</p>
            </div>
          </section>

          <div className="request-detail-side">
            {(request.quote || canSubmitQuote || canRespondQuote) && (
              <section className="request-detail-card request-quote-panel">
                <h2><Banknote size={18} /> Devis</h2>

                {request.quote ? (
                  <div className="request-quote-display">
                    <p className="request-quote-display__amount">
                      {formatAmount(request.quote.amount)}
                    </p>
                    {request.quote.note && (
                      <p className="request-quote-display__note">{request.quote.note}</p>
                    )}
                    <p className="request-quote-display__meta">
                      Proposé par {request.quote.proName || request.professionalName}
                      {' · '}
                      {formatDate(request.quote.createdAt)}
                    </p>
                  </div>
                ) : (
                  <p className="request-quote-panel__empty">
                    Aucun devis pour le moment. Le professionnel peut en proposer un ci-dessous.
                  </p>
                )}

                {canSubmitQuote && (
                  <form className="request-quote-form" onSubmit={handleSubmitQuote}>
                    <label className="form-field">
                      <span>Montant (FCFA) *</span>
                      <input
                        type="number"
                        min="1"
                        step="500"
                        className="form-input-standalone"
                        value={quoteForm.amount}
                        onChange={(e) => {
                          setQuoteForm((p) => ({ ...p, amount: e.target.value }));
                          setQuoteError('');
                        }}
                        placeholder="Ex. 25000"
                        required
                      />
                    </label>
                    <label className="form-field">
                      <span>Commentaire</span>
                      <textarea
                        rows={3}
                        value={quoteForm.note}
                        onChange={(e) => setQuoteForm((p) => ({ ...p, note: e.target.value }))}
                        placeholder="Détail des prestations, délais, conditions…"
                      />
                    </label>
                    {quoteError && <p className="form-error">{quoteError}</p>}
                    <button type="submit" className="btn btn--primary btn--full" disabled={actionLoading}>
                      {actionLoading ? 'Envoi…' : 'Envoyer le devis'}
                    </button>
                  </form>
                )}

                {canRespondQuote && (
                  <div className="request-quote-actions">
                    <button
                      type="button"
                      className="btn btn--primary"
                      disabled={actionLoading}
                      onClick={() => runAction(acceptQuote)}
                    >
                      <Check size={16} />
                      Accepter le devis
                    </button>
                    <button
                      type="button"
                      className="btn btn--outline"
                      disabled={actionLoading}
                      onClick={() => runAction(rejectQuote)}
                    >
                      <XCircle size={16} />
                      Refuser
                    </button>
                  </div>
                )}
              </section>
            )}

            {(canStartMission || canComplete || canCancel) && (
              <section className="request-detail-card request-mission-actions">
                <h2><Play size={18} /> Suivi mission</h2>
                <div className="request-mission-actions__btns">
                  {canStartMission && (
                    <button
                      type="button"
                      className="btn btn--primary btn--full"
                      disabled={actionLoading}
                      onClick={() => runAction(startMission)}
                    >
                      <Play size={16} />
                      Démarrer la mission
                    </button>
                  )}
                  {canComplete && (
                    <button
                      type="button"
                      className="btn btn--primary btn--full"
                      disabled={actionLoading}
                      onClick={() => runAction(completeMission)}
                    >
                      <CheckCircle size={16} />
                      Marquer comme terminée
                    </button>
                  )}
                  {canCancel && (
                    <button
                      type="button"
                      className="btn btn--outline btn--full"
                      disabled={actionLoading}
                      onClick={() => {
                        if (window.confirm('Annuler cette demande ?')) {
                          runAction(cancelRequest);
                        }
                      }}
                    >
                      <XCircle size={16} />
                      Annuler la demande
                    </button>
                  )}
                </div>
              </section>
            )}

            {!isPro && request.status === REQUEST_STATUS.COMPLETED && (
              <section className="request-detail-card request-rating-panel">
                <h2><Star size={18} /> Évaluation</h2>

                {existingReview ? (
                  <div className="request-rating-summary">
                    <p className="request-rating-summary__thanks">
                      <CheckCircle size={18} />
                      Merci, votre avis a été publié.
                    </p>
                    <div className="request-rating-summary__score">
                      <StarRatingDisplay rating={existingReview.rating} size={18} />
                      <strong>{existingReview.rating}/5</strong>
                    </div>
                    {existingReview.comment && (
                      <p className="request-rating-summary__comment">{existingReview.comment}</p>
                    )}
                  </div>
                ) : canRate ? (
                  <form className="request-rating-form" onSubmit={handleSubmitReview}>
                    <p className="request-rating-form__intro">
                      Comment s&apos;est passée la mission avec{' '}
                      <strong>{request.professionalName}</strong> ?
                    </p>
                    <StarRatingInput
                      value={ratingValue}
                      onChange={(stars) => {
                        setRatingValue(stars);
                        setRatingError('');
                      }}
                      disabled={ratingLoading}
                    />
                    <label className="form-field">
                      <span>Commentaire (optionnel)</span>
                      <textarea
                        rows={3}
                        value={ratingComment}
                        onChange={(e) => setRatingComment(e.target.value)}
                        placeholder="Ponctualité, qualité du travail, communication…"
                        disabled={ratingLoading}
                      />
                    </label>
                    {ratingError && <p className="form-error">{ratingError}</p>}
                    <button
                      type="submit"
                      className="btn btn--primary btn--full"
                      disabled={ratingLoading || !ratingValue}
                    >
                      {ratingLoading ? 'Publication…' : 'Publier mon avis'}
                    </button>
                  </form>
                ) : null}
              </section>
            )}

            <section className="request-detail-card request-detail-card--comms">
              <h2><MessageCircle size={18} /> Communication</h2>
              <p className="request-detail-comms__text">
                Les échanges avec {isPro ? request.clientName : request.professionalName} se font
                dans la messagerie. Le dossier mission reste la référence pour le suivi.
              </p>
              {conversationId ? (
                <Link to={`/messages/${conversationId}`} className="btn btn--primary btn--full">
                  <MessageCircle size={18} />
                  Ouvrir la conversation
                </Link>
              ) : (
                <p className="request-detail-comms__muted">Aucune conversation liée.</p>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RequestDetailPage() {
  return (
    <RequireAuth accountTypes={MESSAGING_ACCOUNTS}>
      <RequestDetailContent />
    </RequireAuth>
  );
}
