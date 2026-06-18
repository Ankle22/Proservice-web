import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, Users, MessageSquare } from 'lucide-react';
import LegalPage from './LegalPage';
import { CONTACT_EMAIL } from '../constants/locale';

export function PrivacyPage() {
  return (
    <LegalPage title="Politique de confidentialité">
      <p>
        ProService s&apos;engage à protéger vos données personnelles conformément au RGPD.
        Les informations collectées (nom, email, téléphone) sont utilisées uniquement pour
        la mise en relation entre clients et professionnels.
      </p>
      <p>
        Vous disposez d&apos;un droit d&apos;accès, de rectification et de suppression de vos données
        en nous contactant à {CONTACT_EMAIL}.
      </p>
    </LegalPage>
  );
}

export function TermsPage() {
  return (
    <LegalPage title="Conditions générales">
      <p>
        L&apos;utilisation de ProService implique l&apos;acceptation de nos conditions générales.
        La plateforme agit en tant qu&apos;intermédiaire entre clients et professionnels indépendants.
      </p>
      <p>
        Chaque prestation fait l&apos;objet d&apos;un accord entre le client et le professionnel.
        ProService n&apos;est pas responsable de la qualité des prestations réalisées.
      </p>
    </LegalPage>
  );
}

export default function ProSpacePage() {
  const navigate = useNavigate();
  const session = JSON.parse(localStorage.getItem('proservice_session') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('proservice_session');
    navigate('/connexion');
  };

  if (!session || session.role !== 'pro') {
    return (
      <div className="page page--pro-space">
        <div className="container">
          <div className="empty-state">
            <h2>Espace professionnel</h2>
            <p>Connectez-vous avec un compte professionnel pour accéder à cet espace.</p>
            <Link to="/connexion" className="btn btn--primary">
              Se connecter
            </Link>
            <p style={{ marginTop: 16 }}>
              <Link to="/devenir-professionnel">Pas encore inscrit ? Devenir professionnel</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page--pro-space">
      <div className="container">
        <div className="pro-dashboard">
          <div className="pro-dashboard__header">
            <div>
              <h1>Bonjour, {session.name}</h1>
              <p>Bienvenue dans votre espace professionnel</p>
            </div>
            <button type="button" className="btn btn--outline" onClick={handleLogout}>
              <LogOut size={18} />
              Déconnexion
            </button>
          </div>

          <div className="pro-dashboard__stats">
            <div className="stat-card">
              <Users size={24} />
              <strong>0</strong>
              <span>Demandes reçues</span>
            </div>
            <div className="stat-card">
              <MessageSquare size={24} />
              <strong>0</strong>
              <span>Devis en attente</span>
            </div>
            <div className="stat-card">
              <Briefcase size={24} />
              <strong>0</strong>
              <span>Missions en cours</span>
            </div>
          </div>

          <div className="pro-dashboard__info">
            <h2>Votre profil est en cours de validation</h2>
            <p>
              Notre équipe vérifie vos informations. Vous recevrez une notification dès que
              votre profil sera visible par les clients.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ResourcesPage() {
  return (
    <LegalPage title="Ressources pour les professionnels">
      <h2>Guides et conseils</h2>
      <ul className="resources-list">
        <li>Comment optimiser votre profil ProService</li>
        <li>Bonnes pratiques pour répondre aux demandes</li>
        <li>Gérer vos devis et votre planning</li>
        <li>Collecter des avis clients positifs</li>
      </ul>
      <p>
        <Link to="/devenir-professionnel" className="btn btn--primary btn--sm">
          Rejoindre la plateforme
        </Link>
      </p>
    </LegalPage>
  );
}
