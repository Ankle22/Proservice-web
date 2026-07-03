import { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { changePassword } from '../utils/auth';

export default function ChangePasswordForm({ email }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    const result = changePassword(email, currentPassword, newPassword);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setMessage('Mot de passe mis à jour avec succès.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const inputType = showPasswords ? 'text' : 'password';

  return (
    <section className="profile-panel profile-panel--security">
      <header className="profile-panel__header">
        <h2>
          <Lock size={20} />
          Sécurité du compte
        </h2>
        <p>Modifiez votre mot de passe pour protéger votre accès.</p>
      </header>

      {message && <p className="form-success">{message}</p>}
      {error && <p className="form-error">{error}</p>}

      <form className="profile-password-form" onSubmit={handleSubmit}>
        <label>
          Mot de passe actuel
          <input
            type={inputType}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="••••••••"
          />
        </label>
        <label>
          Nouveau mot de passe
          <input
            type={inputType}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="Minimum 6 caractères"
          />
        </label>
        <label>
          Confirmer le nouveau mot de passe
          <input
            type={inputType}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="Répétez le mot de passe"
          />
        </label>

        <div className="profile-password-form__footer">
          <button
            type="button"
            className="btn btn--outline btn--sm profile-password-toggle"
            onClick={() => setShowPasswords((v) => !v)}
          >
            {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
            {showPasswords ? 'Masquer' : 'Afficher'} les mots de passe
          </button>
          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? 'Mise à jour…' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </section>
  );
}
