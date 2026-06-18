import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Briefcase, MapPin } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../constants/categories';

export default function SignupProPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    city: '',
    specialty: '',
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

    if (!form.specialty) {
      setError('Veuillez sélectionner une spécialité.');
      return;
    }
    if (form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));

    const users = JSON.parse(localStorage.getItem('proservice_users') || '[]');
    if (users.some((u) => u.email === form.email.trim())) {
      setLoading(false);
      setError('Un compte existe déjà avec cet email.');
      return;
    }

    const newUser = {
      name: form.name.trim(),
      businessName: form.businessName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      specialty: form.specialty,
      password: form.password,
      role: 'pro',
    };

    users.push(newUser);
    localStorage.setItem('proservice_users', JSON.stringify(users));
    localStorage.setItem('proservice_session', JSON.stringify({
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    }));

    setLoading(false);
    navigate('/espace-pro');
  };

  return (
    <div className="page page--auth">
      <div className="auth-card auth-card--wide">
        <h1>Devenir professionnel</h1>
        <p className="auth-card__subtitle">
          Rejoignez ProService et recevez des demandes de clients près de chez vous
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="form-field">
              <span>Nom complet</span>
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
              <span>Nom de l&apos;entreprise</span>
              <div className="form-field__input-wrap">
                <Briefcase size={18} />
                <input
                  type="text"
                  name="businessName"
                  value={form.businessName}
                  onChange={handleChange}
                  required
                />
              </div>
            </label>
          </div>

          <div className="form-row">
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
              <span>Téléphone</span>
              <div className="form-field__input-wrap">
                <Phone size={18} />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </label>
          </div>

          <div className="form-row">
            <label className="form-field">
              <span>Ville d&apos;intervention</span>
              <div className="form-field__input-wrap">
                <MapPin size={18} />
                <input
                  type="text"
                  name="city"
                  placeholder="Douala, Yaoundé, Bafoussam..."
                  value={form.city}
                  onChange={handleChange}
                  required
                />
              </div>
            </label>

            <label className="form-field">
              <span>Spécialité principale</span>
              <div className="form-field__input-wrap">
                <Briefcase size={18} />
                <select
                  name="specialty"
                  value={form.specialty}
                  onChange={handleChange}
                  required
                  className="form-select"
                >
                  <option value="">Choisir...</option>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </label>
          </div>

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
                  required
                />
              </div>
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Inscription en cours...' : 'Rejoindre ProService'}
          </button>
        </form>

        <p className="auth-card__footer">
          Vous êtes client ? <Link to="/inscription">Créer un compte client</Link>
        </p>
      </div>
    </div>
  );
}
