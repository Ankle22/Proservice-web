import { SITE_NAME, SITE_TAGLINE } from './siteConfig';

const DEFAULT_KEYWORDS =
  'ProService, professionnel, services à domicile, plombier, électricien, peinture, nettoyage, artisan, devis, réservation';

export const ROUTES_META = {
  '/': {
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      'ProService connecte les clients avec des professionnels qualifiés près de chez vous. Plomberie, électricité, peinture, nettoyage et plus. Devis rapides, avis vérifiés, paiement sécurisé.',
    keywords: DEFAULT_KEYWORDS,
    ogType: 'website',
    jsonLd: 'home',
  },
  '/recherche': {
    title: `Rechercher un professionnel | ${SITE_NAME}`,
    description:
      'Trouvez un professionnel qualifié près de chez vous. Filtrez par ville, service et catégorie sur ProService.',
    keywords: 'recherche professionnel, artisan près de moi, services à domicile',
    ogType: 'website',
    jsonLd: 'breadcrumb',
  },
  '/connexion': {
    title: `Se connecter | ${SITE_NAME}`,
    description: 'Connectez-vous à votre compte ProService client ou professionnel.',
    noindex: true,
  },
  '/inscription': {
    title: `Créer un compte client | ${SITE_NAME}`,
    description:
      'Inscrivez-vous sur ProService pour publier des demandes et réserver des professionnels de confiance.',
    keywords: 'inscription client, compte ProService',
  },
  '/devenir-professionnel': {
    title: `Devenir professionnel | ${SITE_NAME}`,
    description:
      'Rejoignez ProService en tant que professionnel. Recevez des demandes qualifiées et développez votre activité.',
    keywords: 'devenir professionnel, artisan indépendant, inscription pro',
    ogType: 'website',
  },
  '/contact': {
    title: `Contact | ${SITE_NAME}`,
    description:
      'Contactez l\'équipe ProService pour toute question, suggestion ou demande d\'assistance.',
    keywords: 'contact ProService, support, aide',
    jsonLd: 'breadcrumb',
  },
  '/aide': {
    title: `Aide & FAQ | ${SITE_NAME}`,
    description:
      'Questions fréquentes sur ProService : recherche, réservation, paiement, inscription professionnelle.',
    keywords: 'FAQ ProService, aide, questions fréquentes',
    jsonLd: 'faq',
  },
  '/confidentialite': {
    title: `Politique de confidentialité | ${SITE_NAME}`,
    description: 'Politique de confidentialité et protection des données personnelles sur ProService (RGPD).',
    noindex: true,
  },
  '/cgv': {
    title: `Conditions générales | ${SITE_NAME}`,
    description: 'Conditions générales d\'utilisation de la plateforme ProService.',
    noindex: true,
  },
  '/espace-pro': {
    title: `Espace professionnel | ${SITE_NAME}`,
    description: 'Accédez à votre espace professionnel ProService.',
    noindex: true,
  },
  '/profil': {
    title: `Mon profil | ${SITE_NAME}`,
    description: 'Consultez et gérez votre profil ProService.',
    noindex: true,
  },
  '/ressources': {
    title: `Ressources pour les professionnels | ${SITE_NAME}`,
    description:
      'Guides et conseils pour optimiser votre profil et votre activité sur ProService.',
    keywords: 'ressources professionnels, guides artisan',
    jsonLd: 'breadcrumb',
  },
};

export function getMetaForPath(pathname) {
  const path = pathname.split('?')[0] || '/';
  return ROUTES_META[path] || ROUTES_META['/'];
}

export function getBreadcrumbItems(pathname) {
  const path = pathname.split('?')[0];
  if (path === '/') return [];

  const meta = ROUTES_META[path];
  const label = meta?.title?.split(' | ')[0] || path;

  return [
    { name: 'Accueil', path: '/' },
    { name: label, path },
  ];
}
