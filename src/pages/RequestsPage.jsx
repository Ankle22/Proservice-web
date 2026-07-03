import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FileText,
  MessageCircle,
  MapPin,
  Clock,
  Handshake,
  ClipboardList,
  Users,
  AlertTriangle,
  Banknote,
  Star,
} from 'lucide-react';
import RequireAuth, { MESSAGING_ACCOUNTS } from '../components/RequireAuth';
import { getSession, findUserByEmail } from '../utils/auth';
import { ACCOUNT_TYPES } from '../constants/accounts';
import { CATEGORY_BY_ID } from '../constants/categories';
import {
  REQUEST_TABS,
  filterRequestsByStatus,
  getIncomingRequestsForProfessional,
  REQUEST_STATUS,
} from '../utils/requests';
import { MOCK_PROFESSIONALS } from '../constants/professionals';
import { getReviewByRequestId } from '../utils/reviews';
import { matchesTextQuery } from '../utils/search';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateStr));
}

function resolveProfessionalIdForUser(user) {
  const byName = MOCK_PROFESSIONALS.find((p) => p.name === user.name);
  if (byName) return byName.id;
  if (user.specialty) {
    const match = MOCK_PROFESSIONALS.find((p) => p.category === user.specialty);
    if (match) return match.id;
  }
  return MOCK_PROFESSIONALS[0]?.id || null;
}

function RequestCard({ request, isProView }) {
  const needsRating =
    !isProView &&
    request.status === REQUEST_STATUS.COMPLETED &&
    !getReviewByRequestId(request.id);

  return (
    <article className="request-card">
      <div className="request-card__head">
        <div>
          <h3>{request.title}</h3>
          <p className="request-card__meta">
            {CATEGORY_BY_ID[request.category]?.label || request.category}
            {' · '}
            <MapPin size={12} />
            {request.location}
          </p>
        </div>
        <span className={`request-card__status request-card__status--${request.status}`}>
          {request.statusLabel}
        </span>
      </div>

      <p className="request-card__desc">
        {request.description.length > 120
          ? `${request.description.slice(0, 120)}…`
          : request.description}
      </p>

      <div className="request-card__footer">
        <span><Clock size={13} /> {formatDate(request.createdAt)}</span>
        {isProView ? (
          <span>Client : {request.clientName}</span>
        ) : (
          <span>Pro : {request.professionalName}</span>
        )}
        {request.urgency === 'urgent' && (
          <span className="request-card__urgent">Urgent</span>
        )}
        {request.urgency === 'sos' && (
          <span className="request-card__sos"><AlertTriangle size={12} /> SOS</span>
        )}
        {request.requestType === 'group' && (
          <span className="request-card__group"><Users size={12} /> Équipe</span>
        )}
        {request.quote && (
          <span className="request-card__quote">
            <Banknote size={12} />
            {Number(request.quote.amount).toLocaleString('fr-FR')} FCFA
          </span>
        )}
        {request.mode === 'mediation' && (
          <span className="request-card__mediation"><Handshake size={12} /> Médiation</span>
        )}
      </div>

      <div className="request-card__actions">
        <Link to={`/demandes/${request.id}`} className="btn btn--primary btn--sm">
          <FileText size={14} />
          Voir le dossier
        </Link>
        {needsRating && (
          <Link to={`/demandes/${request.id}`} className="btn btn--outline btn--sm request-card__rate-btn">
            <Star size={14} />
            Noter
          </Link>
        )}
        {request.conversationId && (
          <Link to={`/messages/${request.conversationId}`} className="btn btn--outline btn--sm">
            <MessageCircle size={14} />
            Messages
          </Link>
        )}
      </div>
    </article>
  );
}

function RequestsContent() {
  const session = getSession();
  const user = findUserByEmail(session.email);
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get('q') || '').trim();
  const isPro =
    user.accountType === ACCOUNT_TYPES.TECHNICIAN ||
    user.accountType === ACCOUNT_TYPES.ENTERPRISE;

  const [activeTab, setActiveTab] = useState('in_progress');

  const requests = useMemo(() => {
    const list = isPro
      ? getIncomingRequestsForProfessional(resolveProfessionalIdForUser(user))
      : filterRequestsByStatus(session.email, activeTab);

    return list.filter((request) =>
      matchesTextQuery(
        searchQuery,
        request.title,
        request.description,
        request.location,
        request.professionalName,
        request.clientName,
        request.statusLabel,
        CATEGORY_BY_ID[request.category]?.label,
        request.category
      )
    );
  }, [isPro, user, session.email, activeTab, searchQuery]);

  return (
    <div className="page page--requests">
      <div className="container">
        <header className="page__header">
          <div>
            <h1>{isPro ? 'Demandes reçues' : 'Mes demandes'}</h1>
            <p>
              {isPro
                ? 'Dossiers de mission : statut, lieu, urgence et description complète.'
                : 'Suivez vos missions : statut, lieu, dates. Pour discuter, utilisez Messages.'}
            </p>
          </div>
          {!isPro && (
            <Link to="/recherche" className="btn btn--primary btn--sm">
              Nouvelle demande
            </Link>
          )}
        </header>

        {searchQuery && (
          <p className="search-results-hint">
            Résultats pour « <strong>{searchQuery}</strong> »
            {' · '}
            {requests.length} demande{requests.length > 1 ? 's' : ''}
          </p>
        )}

        <div className="requests-scope-hint">
          <ClipboardList size={18} />
          <p>
            <strong>Demandes</strong> = dossier officiel de la mission.
            {' '}
            <strong>Messages</strong> = échanges libres avec le professionnel.
          </p>
        </div>

        {!isPro && (
          <div className="request-tabs">
            {REQUEST_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`request-tabs__btn${activeTab === tab.id ? ' request-tabs__btn--active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {requests.length === 0 ? (
          <div className="requests-empty">
            <FileText size={40} />
            <h2>Aucune demande</h2>
            <p>
              {isPro
                ? 'Les dossiers mission apparaîtront ici quand un client vous contactera depuis la carte.'
                : searchQuery
                  ? 'Aucune demande ne correspond à votre recherche.'
                  : 'Créez une demande depuis la carte. La discussion se fera ensuite dans Messages.'}
            </p>
            {!isPro && (
              <Link to="/recherche" className="btn btn--primary">Voir la carte</Link>
            )}
          </div>
        ) : (
          <div className="requests-list">
            {requests.map((request) => (
              <RequestCard key={request.id} request={request} isProView={isPro} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function RequestsPage() {
  return (
    <RequireAuth accountTypes={MESSAGING_ACCOUNTS}>
      <RequestsContent />
    </RequireAuth>
  );
}
