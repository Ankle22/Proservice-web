import { getSession, findUserByEmail } from '../utils/auth';
import { ACCOUNT_TYPES } from '../constants/accounts';
import PublicHomePage from './home/PublicHomePage';
import ClientHomePage from './home/ClientHomePage';
import AdminHomePage from './home/AdminHomePage';
import ProviderDashboard from '../components/dashboard/ProviderDashboard';

export default function HomePage() {
  const session = getSession();

  if (!session) {
    return <PublicHomePage />;
  }

  const user = findUserByEmail(session.email);
  if (!user) {
    return <PublicHomePage />;
  }

  switch (user.accountType) {
    case ACCOUNT_TYPES.ADMIN:
      return <AdminHomePage user={user} />;
    case ACCOUNT_TYPES.CLIENT:
      return <ClientHomePage user={user} />;
    case ACCOUNT_TYPES.TECHNICIAN:
    case ACCOUNT_TYPES.ENTERPRISE:
      return (
        <div className="page page--dashboard page--provider-home">
          <div className="container">
            <ProviderDashboard user={user} />
          </div>
        </div>
      );
    default:
      return <PublicHomePage />;
  }
}
