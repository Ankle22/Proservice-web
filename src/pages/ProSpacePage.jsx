import { Navigate } from 'react-router-dom';
import { getSession, isProvider } from '../utils/auth';

export default function ProSpacePage() {
  const session = getSession();

  if (session && isProvider(session.accountType)) {
    return <Navigate to="/" replace />;
  }

  return <Navigate to="/connexion" replace />;
}
