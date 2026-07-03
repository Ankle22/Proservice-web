import { Navigate, useLocation } from 'react-router-dom';
import { getSession } from '../utils/auth';
import { ACCOUNT_TYPES } from '../constants/accounts';

export default function RequireAuth({ children, accountTypes = null }) {
  const location = useLocation();
  const session = getSession();

  if (!session) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/connexion?redirect=${redirect}`} replace />;
  }

  if (accountTypes && !accountTypes.includes(session.accountType)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export const CLIENT_ONLY = [ACCOUNT_TYPES.CLIENT];
export const MESSAGING_ACCOUNTS = [
  ACCOUNT_TYPES.CLIENT,
  ACCOUNT_TYPES.TECHNICIAN,
  ACCOUNT_TYPES.ENTERPRISE,
];
