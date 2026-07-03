import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FileSignature,
  Handshake,
  Shield,
  Download,
  Building2,
  Inbox,
  PlusCircle,
  Clock,
} from 'lucide-react';
import { getSession, findUserByEmail } from '../utils/auth';
import { ACCOUNT_TYPES } from '../constants/accounts';
import {
  saveContractRequest,
  getContractRequestsByUser,
  CONTRACT_STATUS_LABELS,
} from '../utils/contractAssistance';
import {
  CONTRACT_TEMPLATES,
  downloadContractTemplate,
} from '../utils/contractTemplates';

const CONTRACT_STEPS = [
  {
    icon: FileSignature,
    title: 'Modèles de contrats partenaires',
    description: 'Accédez à des modèles pré-rédigés pour vos missions avec des clients entreprises.',
  },
  {
    icon: Handshake,
    title: 'Accompagnement ProService',
    description: 'Notre équipe vous aide à négocier et formaliser vos partenariats.',
  },
  {
    icon: Shield,
    title: 'Sécurisation juridique',
    description: 'Clauses adaptées au contexte camerounais et à la prestation de services.',
  },
];

const REQUEST_TYPES = [
  { value: 'partenariat', label: 'Convention de partenariat' },
  { value: 'prestation', label: 'Contrat de prestation' },
  { value: 'avenant', label: 'Avenant / modification' },
  { value: 'autre', label: 'Autre demande juridique' },
];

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

function ContractHistoryItem({ item }) {
  const isOpen = item.status !== 'resolved';

  return (
    <article className={`contract-history-item${isOpen ? ' contract-history-item--open' : ''}`}>
      <div className="contract-history-item__head">
        <div>
          <h3>{item.subject}</h3>
          <time>{formatDate(item.createdAt)}</time>
        </div>
        <span className={`complaint-status complaint-status--${isOpen ? 'open' : 'resolved'}`}>
          {CONTRACT_STATUS_LABELS[item.status] || item.status}
        </span>
      </div>
      <p className="contract-history-item__type">
        {REQUEST_TYPES.find((t) => t.value === item.requestType)?.label || item.requestType}
        {item.partnerName ? ` · ${item.partnerName}` : ''}
      </p>
      <p className="contract-history-item__message">{item.message}</p>
      {!isOpen && item.adminResponse && (
        <div className="contract-history-item__response">
          <strong>Réponse ProService</strong>
          <p>{item.adminResponse}</p>
          {item.resolvedAt && <time>Traité le {formatDate(item.resolvedAt)}</time>}
        </div>
      )}
    </article>
  );
}

export default function ContractAssistancePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const session = getSession();
  const user = session ? findUserByEmail(session.email) : null;
  const isEnterprise = session?.accountType === ACCOUNT_TYPES.ENTERPRISE;

  const [form, setForm] = useState({
    requestType: 'partenariat',
    subject: '',
    partnerName: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const activeTab = searchParams.get('tab') === 'history' ? 'history' : 'new';

  useEffect(() => {
    if (user?.email) {
      setHistory(getContractRequestsByUser(user.email));
    }
  }, [user?.email, activeTab]);

  const refreshHistory = () => {
    if (user?.email) setHistory(getContractRequestsByUser(user.email));
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!session || !user) {
      setError('Connectez-vous pour déposer une demande.');
      return;
    }

    if (!form.subject.trim() || !form.message.trim()) {
      setError('Veuillez remplir le sujet et le message.');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));

    saveContractRequest({
      userEmail: user.email,
      userName: user.name,
      accountType: user.accountType,
      requestType: form.requestType,
      subject: form.subject.trim(),
      partnerName: form.partnerName.trim(),
      message: form.message.trim(),
    });

    setForm({ requestType: 'partenariat', subject: '', partnerName: '', message: '' });
    setLoading(false);
    refreshHistory();
    setSearchParams({ tab: 'history' });
  };

  const openCount = history.filter((h) => h.status !== 'resolved').length;

  return (
    <div className="page page--contract-assist">
      <header className="contract-assist-hero">
        <div className="container contract-assist-hero__inner">
          <div className="contract-assist-hero__icon" aria-hidden>
            <Building2 size={28} />
          </div>
          <div>
            <p className="contract-assist-hero__eyebrow">Espace entreprise</p>
            <h1>Assistance contrat partenaires</h1>
            <p>
              Formalisez vos collaborations avec les clients et sécurisez vos missions
              grâce à l&apos;accompagnement ProService.
            </p>
          </div>
        </div>
      </header>

      <div className="container container--narrow">
        {!isEnterprise && (
          <div className="pro-alert pro-alert--info contract-assist-notice">
            <p>
              Cette section est destinée aux <strong>comptes entreprise</strong>.
              Les techniciens indépendants peuvent consulter les ressources générales.
            </p>
            <Link to="/ressources" className="btn btn--outline btn--sm">Voir les ressources</Link>
          </div>
        )}

        <div className="contract-assist-steps">
          {CONTRACT_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article key={step.title} className="contract-assist-step">
                <div className="contract-assist-step__icon" aria-hidden>
                  <Icon size={22} />
                </div>
                <h2>{step.title}</h2>
                <p>{step.description}</p>
              </article>
            );
          })}
        </div>

        {isEnterprise && (
          <>
            <div className="complaint-tabs">
              <button
                type="button"
                className={`complaint-tab${activeTab === 'new' ? ' complaint-tab--active' : ''}`}
                onClick={() => setSearchParams({})}
              >
                <PlusCircle size={16} />
                Nouvelle demande
              </button>
              <button
                type="button"
                className={`complaint-tab${activeTab === 'history' ? ' complaint-tab--active' : ''}`}
                onClick={() => setSearchParams({ tab: 'history' })}
              >
                <Inbox size={16} />
                Mes demandes
                {openCount > 0 && <span className="complaint-tab__badge">{openCount}</span>}
              </button>
            </div>

            {activeTab === 'new' ? (
              <div className="profile-panel contract-form-panel">
                <header className="profile-panel__header">
                  <h2>Demander une assistance</h2>
                  <p>Décrivez votre besoin. Notre équipe partenaires vous répond sous 48 h ouvrées.</p>
                </header>

                {!session ? (
                  <div className="contract-assist-login">
                    <p>Connectez-vous avec un compte entreprise pour déposer une demande.</p>
                    <Link to="/connexion?redirect=%2Fassistance-contrat" className="btn btn--primary">
                      Se connecter
                    </Link>
                  </div>
                ) : (
                  <form className="auth-form" onSubmit={handleSubmit}>
                    <label className="form-field">
                      <span>Type de demande</span>
                      <select name="requestType" value={form.requestType} onChange={handleChange}>
                        {REQUEST_TYPES.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </label>

                    <label className="form-field">
                      <span>Sujet *</span>
                      <input
                        className="form-input-standalone"
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        placeholder="Ex. Contrat avec client B2B"
                        required
                      />
                    </label>

                    <label className="form-field">
                      <span>Partenaire / client concerné</span>
                      <input
                        className="form-input-standalone"
                        name="partnerName"
                        value={form.partnerName}
                        onChange={handleChange}
                        placeholder="Nom de l'entreprise ou du client"
                      />
                    </label>

                    <label className="form-field">
                      <span>Détail de la demande *</span>
                      <textarea
                        name="message"
                        rows={6}
                        value={form.message}
                        onChange={handleChange}
                        placeholder="Contexte, type de mission, délais souhaités…"
                        required
                      />
                    </label>

                    {error && <p className="form-error">{error}</p>}

                    <button type="submit" className="btn btn--primary" disabled={loading}>
                      <Handshake size={18} />
                      {loading ? 'Envoi…' : 'Envoyer la demande'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="contract-history">
                {history.length === 0 ? (
                  <div className="profile-panel contract-empty">
                    <Clock size={32} />
                    <h2>Aucune demande</h2>
                    <p>Vous n&apos;avez pas encore sollicité l&apos;assistance contrat.</p>
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => setSearchParams({})}
                    >
                      Déposer une demande
                    </button>
                  </div>
                ) : (
                  history.map((item) => (
                    <ContractHistoryItem key={item.id} item={item} />
                  ))
                )}
              </div>
            )}
          </>
        )}

        <section className="profile-panel contract-assist-templates">
          <header className="profile-panel__header">
            <h2>Modèles téléchargeables</h2>
            <p>Documents indicatifs — faites-vous accompagner pour les adapter à votre activité.</p>
          </header>

          <ul className="contract-template-list">
            {CONTRACT_TEMPLATES.map((tpl) => (
              <li key={tpl.id} className="contract-template-item">
                <FileSignature size={20} />
                <div>
                  <strong>{tpl.name}</strong>
                  <span>PDF · {tpl.size}</span>
                </div>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => downloadContractTemplate(tpl.id)}
                >
                  <Download size={14} />
                  Télécharger
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
