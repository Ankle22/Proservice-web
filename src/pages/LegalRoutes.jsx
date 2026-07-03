import { Link } from 'react-router-dom';
import LegalPage from './LegalPage';
import TermsOfUseContent from '../components/TermsOfUseContent';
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
    <LegalPage title="Conditions générales d'utilisation">
      <TermsOfUseContent />
    </LegalPage>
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
      <div className="resources-actions">
        <Link to="/assistance-contrat" className="btn btn--outline btn--sm">
          Assistance contrat partenaires
        </Link>
        <Link to="/devenir-professionnel" className="btn btn--primary btn--sm">
          Rejoindre la plateforme
        </Link>
      </div>
    </LegalPage>
  );
}
