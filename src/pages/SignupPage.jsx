import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Mail, Phone, Lock } from 'lucide-react';
import TermsAcceptanceModal from '../components/TermsAcceptanceModal';
import AuthLayout from '../components/AuthLayout';
import { ACCOUNT_TYPES, VALIDATION_STATUS } from '../constants/accounts';
import { PHONE_PLACEHOLDER } from '../constants/locale';
import { registerUser, setSession, buildSessionFromUser } from '../utils/auth';

export default function SignupPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const completeRegistration = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    const result = registerUser({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      accountType: ACCOUNT_TYPES.CLIENT,
      validationStatus: VALIDATION_STATUS.VALIDATED,
    });

    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSession(buildSessionFromUser(result.user));
    navigate(redirectTo && redirectTo.startsWith('/') ? redirectTo : '/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    if (!termsAccepted) {
      setTermsModalOpen(true);
      return;
    }

    await completeRegistration();
  };

  const handleTermsAccept = () => {
    setTermsAccepted(true);
    setTermsModalOpen(false);
    completeRegistration();
  };

  return (
    <AuthLayout context="signup" cardClassName="auth-card--signup" pageClassName="page--signup">
      <h1>Créer un compte client</h1>
        <p className="auth-card__subtitle">
          Inscrivez-vous pour publier des demandes et réserver des professionnels
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Nom complet</span>
            <div className="form-field__input-wrap">
              <User size={18} />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ex. Amélie Fotso"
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
                placeholder="votre@email.com"
                required
              />
            </div>
          </label>

          <label className="form-field">
            <span>Téléphone</span>
            <div className="form-field__input-wrap">
              <Phone size={18} />
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder={PHONE_PLACEHOLDER}
                required
              />
            </div>
          </label>

          <div className="form-row">
            <label className="form-field">
              <span>Mot de passe</span>
              <div className="form-field__input-wrap">
                <Lock size={18} />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="6 car. min."
                  required
                />
              </div>
            </label>

            <label className="form-field">
              <span>Confirmation</span>
              <div className="form-field__input-wrap">
                <Lock size={18} />
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirmer"
                  required
                />
              </div>
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <p className="auth-terms-hint">
            {termsAccepted ? (
              <>Conditions générales acceptées.{' '}</>
            ) : (
              <>Avant de créer votre compte, vous devez accepter nos conditions.{' '}</>
            )}
            <button
              type="button"
              className="auth-terms-hint__link"
              onClick={() => setTermsModalOpen(true)}
            >
              Lire les conditions générales
            </button>
          </p>

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Création...' : "S'inscrire"}
          </button>
        </form>

        <TermsAcceptanceModal
          open={termsModalOpen}
          onClose={() => setTermsModalOpen(false)}
          onAccept={handleTermsAccept}
        />

        <p className="auth-card__footer">
          Vous êtes professionnel ?{' '}
          <Link to="/devenir-professionnel">Parcours KYC technicien / entreprise</Link>
          {' · '}
          <Link to={redirectTo ? `/connexion?redirect=${encodeURIComponent(redirectTo)}` : '/connexion'}>
            Déjà inscrit ?
          </Link>
        </p>
    </AuthLayout>
  );
}
