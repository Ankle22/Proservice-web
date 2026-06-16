import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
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

    const users = JSON.parse(localStorage.getItem('proservice_users') || '[]');
    const user = users.find(
      (u) => u.email === form.email.trim() && u.password === form.password
    );

    setLoading(false);

    if (!user) {
      setError('Email ou mot de passe incorrect.');
      return;
    }

    localStorage.setItem('proservice_session', JSON.stringify({
      email: user.email,
      name: user.name,
      role: user.role,
    }));

    navigate(user.role === 'pro' ? '/espace-pro' : '/');
  };

  return (
    <div className="page page--auth">
      <div className="auth-card">
        <h1>Se connecter</h1>
        <p className="auth-card__subtitle">
          Accédez à votre espace client ou professionnel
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

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p className="auth-card__footer">
          Pas encore de compte ?{' '}
          <Link to="/inscription">Créer un compte</Link>
        </p>
      </div>
    </div>
  );
}
