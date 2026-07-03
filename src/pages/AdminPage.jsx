import { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Shield,
  CheckCircle2,
  XCircle,
  Eye,
  MessageSquareWarning,
  RotateCcw,
  FileSignature,
  Paperclip,
} from 'lucide-react';
import ValidationBadge from '../components/ValidationBadge';
import KycDocumentViewer from '../components/KycDocumentViewer';
import {
  ACCOUNT_TYPES,
  ACCOUNT_TYPE_LABELS,
  VALIDATION_STATUS,
} from '../constants/accounts';
import { CATEGORY_BY_ID } from '../constants/categories';
import {
  getSession,
  getUsers,
  findUserByEmail,
  updateUser,
  getComplaints,
  resolveComplaint,
  reopenComplaint,
  isProvider,
} from '../utils/auth';
import { notifyComplaintResolved } from '../utils/notifications';
import { migrateInlineKycDocuments } from '../utils/kycStorage';
import { getSubscriptionSummary } from '../utils/subscriptions';
import { formatSubscriptionPrice } from '../constants/subscriptions';
import {
  getAllContractRequests,
  resolveContractRequest,
  CONTRACT_STATUS_LABELS,
} from '../utils/contractAssistance';
import { isImageDocument } from '../utils/kycDocuments';
import { matchesTextQuery } from '../utils/search';

const COMPLAINT_TYPE_LABELS = {
  kyc: 'Validation KYC',
  client: 'Mission / service',
};

const TABS = [
  { id: 'pending', label: 'En attente' },
  { id: 'validated', label: 'Validés' },
  { id: 'rejected', label: 'Refusés' },
  { id: 'complaints', label: 'Réclamations' },
  { id: 'contracts', label: 'Assistance contrat' },
];

function UserDetailModal({ user, onClose, onValidate, onReject, onMigrateDocuments }) {
  const [hydrated, setHydrated] = useState({});

  useEffect(() => {
    if (!user) return;
    const result = migrateInlineKycDocuments(user);
    setHydrated(result.hydrated);
    if (result.meta && onMigrateDocuments) {
      onMigrateDocuments(user.email, result.meta);
    }
  }, [user, onMigrateDocuments]);

  if (!user) return null;

  const displayUser = { ...user, documents: hydrated };
  const subSummary = getSubscriptionSummary(displayUser);

  return (
    <div className="admin-modal-overlay" onClick={onClose} role="presentation">
      <div className="admin-modal admin-modal--wide" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal__header">
          <h2>{displayUser.name}</h2>
          <ValidationBadge status={displayUser.validationStatus} />
        </div>

        <dl className="admin-detail-list">
          <dt>Type</dt>
          <dd>{ACCOUNT_TYPE_LABELS[displayUser.accountType]}</dd>
          <dt>Email</dt>
          <dd>{displayUser.email}</dd>
          <dt>Téléphone</dt>
          <dd>{displayUser.phone}</dd>
          <dt>Ville</dt>
          <dd>{displayUser.city}{displayUser.district ? `, ${displayUser.district}` : ''}</dd>
          <dt>Spécialité</dt>
          <dd>{CATEGORY_BY_ID[displayUser.specialty]?.label || displayUser.specialty}</dd>
          {displayUser.businessName && (
            <>
              <dt>Entreprise</dt>
              <dd>{displayUser.businessName}</dd>
            </>
          )}
          {displayUser.rccm && (
            <>
              <dt>RCCM</dt>
              <dd>{displayUser.rccm}</dd>
            </>
          )}
          {displayUser.available24h && (
            <>
              <dt>Disponibilité SOS</dt>
              <dd>Oui — 24h/24</dd>
            </>
          )}
          {subSummary.planLabel && (
            <>
              <dt>Abonnement</dt>
              <dd>
                {subSummary.planLabel}
                {' — '}
                <span className={subSummary.active ? 'subscription-status subscription-status--active' : 'subscription-status subscription-status--expired'}>
                  {subSummary.label}
                </span>
                {subSummary.amount != null && (
                  <><br /><small>{formatSubscriptionPrice(subSummary.amount)}</small></>
                )}
                {subSummary.expiresAt && (
                  <><br /><small>Échéance : {new Date(subSummary.expiresAt).toLocaleDateString('fr-FR')}</small></>
                )}
              </dd>
            </>
          )}
        </dl>

        <KycDocumentViewer accountType={displayUser.accountType} documents={hydrated} />

        {displayUser.rejectionReason && (
          <p className="admin-modal__rejection">
            <strong>Motif de refus :</strong> {displayUser.rejectionReason}
          </p>
        )}

        <div className="admin-modal__actions">
          {displayUser.validationStatus === VALIDATION_STATUS.PENDING && (
            <>
              <button type="button" className="btn btn--primary" onClick={() => onValidate(displayUser.email)}>
                <CheckCircle2 size={18} />
                Valider le compte
              </button>
              <button type="button" className="btn btn--danger" onClick={() => onReject(displayUser.email)}>
                <XCircle size={18} />
                Refuser
              </button>
            </>
          )}
          <button type="button" className="btn btn--outline" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

function ComplaintAttachments({ attachments }) {
  if (!attachments?.length) return null;

  return (
    <div className="complaint-detail-attachments">
      <h3>
        <Paperclip size={14} />
        Pièces jointes ({attachments.length})
      </h3>
      <ul className="complaint-attachments">
        {attachments.map((att, index) => (
          <li key={`${att.fileName}-${index}`} className="complaint-attachment">
            <span>{att.fileName}</span>
            {att.dataUrl && (
              <a
                href={att.dataUrl}
                download={att.fileName}
                className="btn btn--outline btn--sm"
                target="_blank"
                rel="noopener noreferrer"
              >
                {isImageDocument(att) ? 'Voir' : 'Télécharger'}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ComplaintDetailModal({ complaint, onClose, onViewKyc, onResolved, onReopened }) {
  const [adminNote, setAdminNote] = useState('');
  const session = getSession();

  useEffect(() => {
    setAdminNote(complaint?.adminResponse || '');
  }, [complaint]);

  if (!complaint) return null;

  const linkedUser = findUserByEmail(complaint.userEmail);
  const isOpen = complaint.status === 'open';

  const handleResolve = () => {
    const resolved = resolveComplaint(complaint.id, {
      adminEmail: session?.email,
      adminName: session?.name,
      adminNote,
    });
    if (resolved) {
      notifyComplaintResolved(resolved, adminNote);
      onResolved();
      onClose();
    }
  };

  const handleReopen = () => {
    reopenComplaint(complaint.id);
    onReopened();
    onClose();
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose} role="presentation">
      <div className="admin-modal admin-modal--wide" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal__header">
          <h2>{complaint.subject}</h2>
          <span className={`complaint-status complaint-status--${complaint.status}`}>
            {isOpen ? 'Ouverte' : 'Traitée'}
          </span>
        </div>

        <dl className="admin-detail-list">
          <dt>Date</dt>
          <dd>{new Date(complaint.createdAt).toLocaleString('fr-FR')}</dd>
          <dt>Compte</dt>
          <dd>
            {complaint.userName}
            <br />
            <small>{complaint.userEmail}</small>
          </dd>
          <dt>Type de réclamation</dt>
          <dd>{COMPLAINT_TYPE_LABELS[complaint.complaintType] || '—'}</dd>
          {complaint.category && (
            <>
              <dt>Catégorie</dt>
              <dd>{complaint.category}</dd>
            </>
          )}
          <dt>Type de compte</dt>
          <dd>{ACCOUNT_TYPE_LABELS[complaint.accountType] || '—'}</dd>
          {complaint.validationStatus && (
            <>
              <dt>Statut KYC au dépôt</dt>
              <dd><ValidationBadge status={complaint.validationStatus} size="sm" /></dd>
            </>
          )}
        </dl>

        <div className="complaint-detail-message">
          <h3>
            {complaint.complaintType === 'client' ? 'Message du client' : 'Message du professionnel'}
          </h3>
          <p>{complaint.message}</p>
        </div>

        <ComplaintAttachments attachments={complaint.attachments} />

        {linkedUser && complaint.complaintType === 'kyc' && (
          <button
            type="button"
            className="btn btn--outline btn--sm complaint-detail-kyc-link"
            onClick={() => {
              onViewKyc(linkedUser);
              onClose();
            }}
          >
            <Eye size={14} />
            Voir le dossier KYC
          </button>
        )}

        {isOpen ? (
          <label className="form-field complaint-detail-note">
            <span>Réponse à envoyer au professionnel (optionnel)</span>
            <textarea
              rows={4}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Expliquez la décision ou les prochaines étapes..."
            />
          </label>
        ) : (
          <>
            {complaint.adminResponse && (
              <div className="complaint-detail-response">
                <h3>Réponse envoyée</h3>
                <p>{complaint.adminResponse}</p>
              </div>
            )}
            {complaint.resolvedAt && (
              <p className="complaint-detail-meta">
                Traitée le {new Date(complaint.resolvedAt).toLocaleString('fr-FR')}
                {complaint.resolvedByName ? ` par ${complaint.resolvedByName}` : ''}
              </p>
            )}
          </>
        )}

        <div className="admin-modal__actions">
          {isOpen ? (
            <button type="button" className="btn btn--primary" onClick={handleResolve}>
              <CheckCircle2 size={18} />
              Marquer comme traitée
            </button>
          ) : (
            <button type="button" className="btn btn--outline" onClick={handleReopen}>
              <RotateCcw size={18} />
              Rouvrir
            </button>
          )}
          <button type="button" className="btn btn--outline" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

function ContractDetailModal({ contract, onClose, onResolved }) {
  const [adminNote, setAdminNote] = useState('');
  const isOpen = contract?.status !== 'resolved';

  useEffect(() => {
    setAdminNote(contract?.adminResponse || '');
  }, [contract]);

  if (!contract) return null;

  const handleResolve = () => {
    const resolved = resolveContractRequest(contract.id, adminNote);
    if (resolved) {
      onResolved();
      onClose();
    }
  };

  const requestTypeLabels = {
    partenariat: 'Convention de partenariat',
    prestation: 'Contrat de prestation',
    avenant: 'Avenant / modification',
    autre: 'Autre demande juridique',
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose} role="presentation">
      <div className="admin-modal admin-modal--wide" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal__header">
          <h2>{contract.subject}</h2>
          <span className={`complaint-status complaint-status--${isOpen ? 'open' : 'resolved'}`}>
            {CONTRACT_STATUS_LABELS[contract.status] || contract.status}
          </span>
        </div>

        <dl className="admin-detail-list">
          <dt>Date</dt>
          <dd>{new Date(contract.createdAt).toLocaleString('fr-FR')}</dd>
          <dt>Entreprise</dt>
          <dd>
            {contract.userName}
            <br />
            <small>{contract.userEmail}</small>
          </dd>
          <dt>Type de demande</dt>
          <dd>{requestTypeLabels[contract.requestType] || contract.requestType}</dd>
          {contract.partnerName && (
            <>
              <dt>Partenaire / client</dt>
              <dd>{contract.partnerName}</dd>
            </>
          )}
        </dl>

        <div className="complaint-detail-message">
          <h3>Détail de la demande</h3>
          <p>{contract.message}</p>
        </div>

        {isOpen ? (
          <label className="form-field complaint-detail-note">
            <span>Réponse à envoyer (optionnel)</span>
            <textarea
              rows={4}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Conseils, modèle adapté, prochaines étapes…"
            />
          </label>
        ) : (
          contract.adminResponse && (
            <div className="complaint-detail-response">
              <h3>Réponse envoyée</h3>
              <p>{contract.adminResponse}</p>
            </div>
          )
        )}

        <div className="admin-modal__actions">
          {isOpen ? (
            <button type="button" className="btn btn--primary" onClick={handleResolve}>
              <CheckCircle2 size={18} />
              Marquer comme traitée
            </button>
          ) : null}
          <button type="button" className="btn btn--outline" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const session = getSession();
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get('q') || '').trim();
  const [tab, setTab] = useState('pending');
  const [users, setUsers] = useState(() => getUsers());
  const [complaints, setComplaints] = useState(() => getComplaints());
  const [contracts, setContracts] = useState(() => getAllContractRequests());
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [selectedContract, setSelectedContract] = useState(null);
  const [complaintFilter, setComplaintFilter] = useState('all');
  const [contractFilter, setContractFilter] = useState('open');

  const refresh = () => {
    setUsers(getUsers());
    setComplaints(getComplaints());
    setContracts(getAllContractRequests());
  };

  const providers = useMemo(
    () => users.filter((u) => isProvider(u.accountType)),
    [users]
  );

  const filteredUsers = useMemo(() => {
    if (tab === 'complaints' || tab === 'contracts') return [];
    return providers
      .filter((u) => u.validationStatus === tab)
      .filter((u) =>
        matchesTextQuery(
          searchQuery,
          u.name,
          u.email,
          u.phone,
          u.city,
          u.district,
          u.businessName,
          u.rccm,
          CATEGORY_BY_ID[u.specialty]?.label,
          u.specialty
        )
      );
  }, [providers, tab, searchQuery]);

  const filteredComplaints = useMemo(() => {
    let list = complaints;
    if (complaintFilter === 'open') {
      list = list.filter((c) => c.status === 'open');
    } else if (complaintFilter === 'resolved') {
      list = list.filter((c) => c.status === 'resolved');
    } else if (complaintFilter === 'client') {
      list = list.filter((c) => c.complaintType === 'client');
    } else if (complaintFilter === 'kyc') {
      list = list.filter((c) => !c.complaintType || c.complaintType === 'kyc');
    }
    return list.filter((c) =>
      matchesTextQuery(
        searchQuery,
        c.userName,
        c.userEmail,
        c.subject,
        c.message,
        COMPLAINT_TYPE_LABELS[c.complaintType]
      )
    );
  }, [complaints, complaintFilter, searchQuery]);

  const filteredContracts = useMemo(() => {
    let list = contracts;
    if (contractFilter === 'open') {
      list = list.filter((c) => c.status !== 'resolved');
    } else if (contractFilter === 'resolved') {
      list = list.filter((c) => c.status === 'resolved');
    }
    return list.filter((c) =>
      matchesTextQuery(
        searchQuery,
        c.userName,
        c.userEmail,
        c.subject,
        c.partnerName,
        c.message,
        c.requestType,
        CONTRACT_STATUS_LABELS[c.status]
      )
    );
  }, [contracts, contractFilter, searchQuery]);

  const handleMigrateDocuments = useCallback((email, meta) => {
    updateUser(email, { documents: meta });
  }, []);

  if (!session || session.accountType !== ACCOUNT_TYPES.ADMIN) {
    return (
      <div className="page page--admin">
        <div className="container">
          <div className="empty-state">
            <Shield size={48} />
            <h2>Espace administrateur</h2>
            <p>Connectez-vous avec un compte administrateur pour accéder à cette zone.</p>
            <p className="admin-hint">
              Démo : <code>admin@proservice.cm</code> / <code>admin123</code>
            </p>
            <Link to="/connexion" className="btn btn--primary">Se connecter</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleValidate = (email) => {
    updateUser(email, {
      validationStatus: VALIDATION_STATUS.VALIDATED,
      rejectionReason: null,
      validatedAt: new Date().toISOString(),
    });
    setSelectedUser(null);
    refresh();
  };

  const handleReject = (email) => {
    const reason = window.prompt('Motif du refus (visible par le professionnel) :');
    if (!reason?.trim()) return;
    updateUser(email, {
      validationStatus: VALIDATION_STATUS.REJECTED,
      rejectionReason: reason.trim(),
    });
    setSelectedUser(null);
    refresh();
  };

  const pendingCount = providers.filter((u) => u.validationStatus === VALIDATION_STATUS.PENDING).length;
  const openComplaints = complaints.filter((c) => c.status === 'open').length;
  const openContracts = contracts.filter((c) => c.status !== 'resolved').length;

  return (
    <div className="page page--admin">
      <div className="container">
        <div className="admin-header">
          <div>
            <p className="admin-header__eyebrow">Administration ProService</p>
            <h1>Validation des comptes</h1>
            <p>Gérez les dossiers KYC, validez ou refusez les inscriptions professionnelles.</p>
          </div>
        </div>

        <div className="admin-stats">
          <div className="admin-stat-card admin-stat-card--pending">
            <strong>{pendingCount}</strong>
            <span>En attente</span>
          </div>
          <div className="admin-stat-card">
            <strong>{providers.filter((u) => u.validationStatus === VALIDATION_STATUS.VALIDATED).length}</strong>
            <span>Validés</span>
          </div>
          <div className="admin-stat-card">
            <strong>{openComplaints}</strong>
            <span>Réclamations ouvertes</span>
          </div>
          <div className="admin-stat-card">
            <strong>{openContracts}</strong>
            <span>Demandes contrat</span>
          </div>
        </div>

        {searchQuery && (
          <p className="search-results-hint">
            Résultats pour « <strong>{searchQuery}</strong> »
          </p>
        )}

        <div className="admin-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`admin-tab ${tab === t.id ? 'admin-tab--active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {t.id === 'pending' && pendingCount > 0 && (
                <span className="admin-tab__badge">{pendingCount}</span>
              )}
              {t.id === 'complaints' && openComplaints > 0 && (
                <span className="admin-tab__badge">{openComplaints}</span>
              )}
              {t.id === 'contracts' && openContracts > 0 && (
                <span className="admin-tab__badge">{openContracts}</span>
              )}
            </button>
          ))}
        </div>

        {tab === 'complaints' ? (
          <>
            <div className="complaint-admin-filters">
              {[
                { id: 'all', label: 'Toutes' },
                { id: 'open', label: 'Ouvertes' },
                { id: 'resolved', label: 'Traitées' },
                { id: 'client', label: 'Clients' },
                { id: 'kyc', label: 'KYC pro' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`complaint-filter-btn${complaintFilter === f.id ? ' complaint-filter-btn--active' : ''}`}
                  onClick={() => setComplaintFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="admin-table-wrap">
              {filteredComplaints.length === 0 ? (
                <p className="admin-empty">Aucune réclamation dans cette catégorie.</p>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Compte</th>
                      <th>Type</th>
                      <th>Sujet</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredComplaints.map((c) => (
                      <tr key={c.id}>
                        <td>{new Date(c.createdAt).toLocaleDateString('fr-FR')}</td>
                        <td>
                          {c.userName}
                          <br />
                          <small>{c.userEmail}</small>
                        </td>
                        <td>
                          <small>{COMPLAINT_TYPE_LABELS[c.complaintType] || 'KYC'}</small>
                          {c.attachments?.length > 0 && (
                            <><br /><small><Paperclip size={10} /> {c.attachments.length} PJ</small></>
                          )}
                        </td>
                        <td>
                          <strong>{c.subject}</strong>
                          <br />
                          <small className="admin-table__excerpt">
                            {c.message.length > 80 ? `${c.message.slice(0, 80)}…` : c.message}
                          </small>
                        </td>
                        <td>
                          <span className={`complaint-status complaint-status--${c.status}`}>
                            {c.status === 'open' ? 'Ouverte' : 'Traitée'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn--sm btn--outline"
                            onClick={() => setSelectedComplaint(c)}
                          >
                            <MessageSquareWarning size={14} />
                            Détails
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        ) : tab === 'contracts' ? (
          <>
            <div className="complaint-admin-filters">
              {[
                { id: 'open', label: 'En cours' },
                { id: 'resolved', label: 'Traitées' },
                { id: 'all', label: 'Toutes' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`complaint-filter-btn${contractFilter === f.id ? ' complaint-filter-btn--active' : ''}`}
                  onClick={() => setContractFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="admin-table-wrap">
              {filteredContracts.length === 0 ? (
                <p className="admin-empty">Aucune demande d&apos;assistance contrat.</p>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Entreprise</th>
                      <th>Sujet</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContracts.map((ctr) => (
                      <tr key={ctr.id}>
                        <td>{new Date(ctr.createdAt).toLocaleDateString('fr-FR')}</td>
                        <td>
                          {ctr.userName}
                          <br />
                          <small>{ctr.userEmail}</small>
                        </td>
                        <td>
                          <strong>{ctr.subject}</strong>
                          {ctr.partnerName && (
                            <><br /><small>Partenaire : {ctr.partnerName}</small></>
                          )}
                        </td>
                        <td>
                          <span className={`complaint-status complaint-status--${ctr.status === 'resolved' ? 'resolved' : 'open'}`}>
                            {CONTRACT_STATUS_LABELS[ctr.status] || ctr.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn--sm btn--outline"
                            onClick={() => setSelectedContract(ctr)}
                          >
                            <FileSignature size={14} />
                            Détails
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        ) : (
          <div className="admin-table-wrap">
            {filteredUsers.length === 0 ? (
              <p className="admin-empty">Aucun compte dans cette catégorie.</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Type</th>
                    <th>Email</th>
                    <th>Ville</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.email}>
                      <td>
                        <strong>{user.name}</strong>
                        {user.businessName && <><br /><small>{user.businessName}</small></>}
                      </td>
                      <td>{ACCOUNT_TYPE_LABELS[user.accountType]}</td>
                      <td>{user.email}</td>
                      <td>{user.city}</td>
                      <td><ValidationBadge status={user.validationStatus} size="sm" /></td>
                      <td className="admin-table__actions">
                        <button type="button" className="btn btn--sm btn--outline" onClick={() => setSelectedUser(user)}>
                          <Eye size={14} />
                          Détails
                        </button>
                        {user.validationStatus === VALIDATION_STATUS.PENDING && (
                          <>
                            <button type="button" className="btn btn--sm btn--primary" onClick={() => handleValidate(user.email)}>
                              Valider
                            </button>
                            <button type="button" className="btn btn--sm btn--danger" onClick={() => handleReject(user.email)}>
                              Refuser
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {selectedContract && (
          <ContractDetailModal
            contract={selectedContract}
            onClose={() => setSelectedContract(null)}
            onResolved={refresh}
          />
        )}

        {selectedComplaint && (
          <ComplaintDetailModal
            complaint={selectedComplaint}
            onClose={() => setSelectedComplaint(null)}
            onViewKyc={setSelectedUser}
            onResolved={refresh}
            onReopened={refresh}
          />
        )}

        {selectedUser && (
          <UserDetailModal
            user={selectedUser}
            onClose={() => setSelectedUser(null)}
            onValidate={handleValidate}
            onReject={handleReject}
            onMigrateDocuments={handleMigrateDocuments}
          />
        )}
      </div>
    </div>
  );
}
