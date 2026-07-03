import {
  Home,
  Search,
  Users,
  ClipboardList,
  MessageCircle,
  User,
  Shield,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import { ACCOUNT_TYPES } from './accounts';
import { isSuperAdmin, findUserByEmail } from '../utils/auth';
import { getProfilePath } from '../utils/profile';

const LOGOUT_TAB = {
  id: 'logout',
  label: 'Déconnexion',
  icon: LogOut,
  action: 'logout',
};

function withLogout(tabs) {
  return [...tabs, LOGOUT_TAB];
}

/**
 * Onglets de la barre inférieure (utilisateurs connectés).
 * La recherche vit dans le header — pas en onglet dupliqué pour le client
 * (l’onglet Recherche mène à /recherche).
 */
export function getBottomTabs(session) {
  if (!session) return [];

  switch (session.accountType) {
    case ACCOUNT_TYPES.CLIENT:
      return withLogout([
        { id: 'home', to: '/', label: 'Accueil', icon: Home },
        { id: 'search', to: '/recherche', label: 'Recherche', icon: Search },
        { id: 'groups', to: '/groupes', label: 'Équipes', icon: Users },
        { id: 'requests', to: '/demandes', label: 'Demandes', icon: ClipboardList },
        { id: 'messages', to: '/messages', label: 'Messages', icon: MessageCircle },
      ]);

    case ACCOUNT_TYPES.ADMIN: {
      const user = findUserByEmail(session.email);
      const tabs = [
        { id: 'home', to: '/', label: 'Accueil', icon: Home },
        { id: 'admin', to: '/admin', label: 'KYC', icon: Shield },
      ];
      if (isSuperAdmin(user)) {
        tabs.push({ id: 'team', to: '/admin/equipe', label: 'Équipe', icon: Users });
      }
      tabs.push({ id: 'profile', to: getProfilePath(session), label: 'Profil', icon: User });
      return withLogout(tabs);
    }

    case ACCOUNT_TYPES.TECHNICIAN:
    case ACCOUNT_TYPES.ENTERPRISE:
    default:
      return withLogout([
        { id: 'home', to: '/', label: 'Activité', icon: LayoutDashboard },
        { id: 'requests', to: '/demandes', label: 'Demandes', icon: ClipboardList },
        { id: 'messages', to: '/messages', label: 'Messages', icon: MessageCircle },
        { id: 'profile', to: getProfilePath(session), label: 'Profil', icon: User },
      ]);
  }
}

export function isBottomTabActive(pathname, tab) {
  if (tab.to === '/') {
    return pathname === '/';
  }
  if (tab.to === '/profil') {
    return pathname === '/profil';
  }
  return pathname === tab.to || pathname.startsWith(`${tab.to}/`);
}

export function getHeaderSearchConfig(accountType) {
  switch (accountType) {
    case ACCOUNT_TYPES.CLIENT:
      return {
        placeholder: 'Service, catégorie, ville…',
        ariaLabel: 'Rechercher un professionnel',
      };
    case ACCOUNT_TYPES.ADMIN:
      return {
        placeholder: 'Rechercher un dossier KYC…',
        ariaLabel: 'Rechercher dans l’administration',
      };
    case ACCOUNT_TYPES.TECHNICIAN:
    case ACCOUNT_TYPES.ENTERPRISE:
    default:
      return {
        placeholder: 'Rechercher une demande…',
        ariaLabel: 'Rechercher une demande',
      };
  }
}
