import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, User, MessageSquare, Send, CheckCircle, Handshake, AlertTriangle } from 'lucide-react';
import { CONTACT_EMAIL } from '../constants/locale';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const proName = searchParams.get('pro') || '';
  const mode = searchParams.get('mode') || 'direct';
  const isMediation = mode === 'mediation';
  const isSos = searchParams.get('sos') === '1';
  const subjectParam = searchParams.get('subject') || '';

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: subjectParam
      ? `Assistance contrat partenaires`
      : isSos
        ? 'Suivi demande SOS'
        : proName
          ? `${isMediation ? '[Médiation] ' : ''}Demande pour ${proName}`
          : '',
    message: subjectParam
      ? 'Bonjour, je souhaite être accompagné(e) pour un contrat partenaire.'
      : isSos
        ? 'Bonjour, je souhaite suivre ma demande d\'intervention SOS.'
        : proName
          ? isMediation
            ? `Bonjour, je souhaite contacter ${proName} via la médiation ProService.`
            : `Bonjour, je souhaite contacter ${proName} pour un service.`
          : '',
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));

    const messages = JSON.parse(localStorage.getItem('proservice_messages') || '[]');
    messages.push({ ...form, date: new Date().toISOString() });
    localStorage.setItem('proservice_messages', JSON.stringify(messages));

    setLoading(false);
    setSent(true);
  };

  if (sent) {
    return (
      <div className="page page--contact">
        <div className="container">
          <div className="success-card">
            <CheckCircle size={48} className="success-card__icon" />
            <h1>Message envoyé !</h1>
            <p>
              Merci pour votre message. Notre équipe vous répondra sous 24 à 48 heures
              {proName ? ` concernant ${proName}` : ''}.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page--contact" id="contact">
      <div className="container contact-grid">
        <div className="contact-info">
          <h1>Contactez-nous</h1>
          {isMediation && proName && (
            <div className="contact-mode-banner contact-mode-banner--mediation">
              <Handshake size={18} />
              <p>
                <strong>Médiation ProService</strong> — Votre demande sera traitée
                par notre équipe avant mise en relation avec {proName}.
              </p>
            </div>
          )}
          {isSos && (
            <div className="contact-mode-banner contact-mode-banner--sos">
              <AlertTriangle size={18} />
              <p><strong>Suivi SOS</strong> — Intervention urgente en cours de traitement.</p>
            </div>
          )}
          <p>
            Une question, une suggestion ou besoin d&apos;aide ? Remplissez le formulaire
            et nous vous répondrons rapidement.
          </p>
          <ul className="contact-info__list">
            <li>
              <Mail size={18} />
              {CONTACT_EMAIL}
            </li>
            <li>
              <MessageSquare size={18} />
              Support disponible du lundi au vendredi
            </li>
          </ul>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Nom</span>
            <div className="form-field__input-wrap">
              <User size={18} />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
          </label>

          <label className="form-field">
            <span>Email</span>
            <div className="form-field__input-wrap">
              <Mail size={18} />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
          </label>

          <label className="form-field">
            <span>Sujet</span>
            <input
              type="text"
              name="subject"
              className="form-input-standalone"
              value={form.subject}
              onChange={handleChange}
              required
            />
          </label>

          <label className="form-field">
            <span>Message</span>
            <textarea
              name="message"
              rows={5}
              value={form.message}
              onChange={handleChange}
              required
            />
          </label>

          <button type="submit" className="btn btn--primary" disabled={loading}>
            <Send size={18} />
            {loading ? 'Envoi...' : 'Envoyer le message'}
          </button>
        </form>
      </div>
    </div>
  );
}
