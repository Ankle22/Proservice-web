import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock } from 'lucide-react';

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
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

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    const users = JSON.parse(localStorage.getItem('proservice_users') || '[]');
    if (users.some((u) => u.email === form.email.trim())) {
      setLoading(false);
      setError('Un compte existe déjà avec cet email.');
      return;
    }

    const newUser = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      role: 'client',
    };

    users.push(newUser);
    localStorage.setItem('proservice_users', JSON.stringify(users));
    localStorage.setItem('proservice_session', JSON.stringify({
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    }));

    setLoading(false);
    navigate('/');
  };

  return (
    <div className="page page--auth">
      <div className="auth-card auth-card--wide">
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
                placeholder="Jean Dupont"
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
                placeholder="votre@email.com"
                value={form.email}
                onChange={handleChange}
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
                placeholder="06 12 34 56 78"
                value={form.phone}
                onChange={handleChange}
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
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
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
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Création...' : "S'inscrire"}
          </button>
        </form>

        <p className="auth-card__footer">
          Vous êtes professionnel ?{' '}
          <Link to="/devenir-professionnel">Rejoindre en tant que pro</Link>
          {' · '}
          <Link to="/connexion">Déjà inscrit ?</Link>
        </p>
      </div>
    </div>
  );
}
