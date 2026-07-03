import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Button from '../components/Button';
import { useToast } from '../contexts/ToastContext';
import {
  findUserByEmail,
  setSession,
  buildSessionFromUser,
  getPostLoginPath,
} from '../utils/auth';
import { ACCOUNT_TYPES } from '../constants/accounts';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const redirectTo = searchParams.get('redirect');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    const user = findUserByEmail(form.email);
    setLoading(false);

    if (!user || user.password !== form.password) {
      setError('Email ou mot de passe incorrect.');
      return;
    }

    setSession(buildSessionFromUser(user));
    toast.success(`Bienvenue, ${user.name} !`);

    if (redirectTo && redirectTo.startsWith('/')) {
      if (
        redirectTo.startsWith('/demande/') &&
        user.accountType !== ACCOUNT_TYPES.CLIENT
      ) {
        setError('Seuls les comptes clients peuvent contacter un professionnel.');
        return;
      }
      navigate(redirectTo);
      return;
    }

    navigate(getPostLoginPath());
  };

  return (
    <AuthLayout context="login">
      <h1>Se connecter</h1>
      <p className="auth-card__subtitle">
        {redirectTo
          ? 'Connectez-vous pour contacter un professionnel et envoyer votre demande.'
          : 'Accédez à votre espace client, professionnel ou administrateur'}
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Email</span>
            <div className="form-field__input-wrap">
              <Mail size={18} />
              <input
                type="email"
                name="email"
                placeholder="votre@email.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
          </label>

          <label className="form-field">
            <span>Mot de passe</span>
            <div className="form-field__input-wrap">
              <Lock size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="form-field__toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Masquer' : 'Afficher'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && <p className="form-error">{error}</p>}

          <Button type="submit" className="btn--full" loading={loading}>
            Se connecter
          </Button>
        </form>

        <p className="auth-card__footer">
          Pas encore de compte ?{' '}
          <Link to={redirectTo ? `/inscription?redirect=${encodeURIComponent(redirectTo)}` : '/inscription'}>
            Créer un compte client
          </Link>
          {' · '}
          <Link to="/devenir-professionnel">Devenir professionnel</Link>
        </p>

      <p className="login-admin-hint">
        Comptes démo :{' '}
        <code>demo@client.cm</code> / <code>demo123</code>
        {' · '}
        <code>admin@proservice.cm</code> / <code>admin123</code>
      </p>
    </AuthLayout>
  );
}
