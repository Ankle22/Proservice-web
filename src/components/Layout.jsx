import { Outlet, useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import Header from './Header';
import Footer from './Footer';
import BottomTabBar from './BottomTabBar';
import LogoutConfirmModal from './LogoutConfirmModal';
import Seo from './Seo';
import SosFab from './SosFab';
import { useToast } from '../contexts/ToastContext';
import { ToastContainer } from './Toast';
import { ScrollToHash } from '../utils/navigation';
import { getMetaForPath } from '../seo/routesMeta';
import { CATEGORY_BY_ID } from '../constants/categories';
import { getSession, subscribeAuthChange, logoutAndGoToLogin } from '../utils/auth';
import { ACCOUNT_TYPES } from '../constants/accounts';
import { LogoutProvider } from '../context/LogoutContext';

function usePageSeo() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const meta = { ...getMetaForPath(pathname) };

  if (pathname === '/recherche') {
    const service = searchParams.get('service')?.trim();
    const categorie = searchParams.get('categorie')?.trim();
    const categorieLabel = categorie ? CATEGORY_BY_ID[categorie]?.label : '';

    if (service || categorieLabel) {
      const parts = [categorieLabel, service].filter(Boolean);
      const label = parts.join(' — ');
      meta.title = `${label} près de vous | ProService`;
      meta.description = `Trouvez un professionnel${categorieLabel ? ` en ${categorieLabel.toLowerCase()}` : ''} à proximité. Comparez les profils, distances et tarifs sur ProService.`;
    }
  }

  return { meta, path: pathname };
}

const AUTH_PATH_PREFIXES = ['/connexion', '/inscription', '/devenir-professionnel', '/inscription-pro'];

function isAuthPath(pathname) {
  return AUTH_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default function Layout() {
  const navigate = useNavigate();
  const { meta, path } = usePageSeo();
  const [session, setSession] = useState(() => getSession());
  const [logoutOpen, setLogoutOpen] = useState(false);
  const isConnected = Boolean(session);
  const isAuthPage = isAuthPath(path);
  const showSos = session?.accountType === ACCOUNT_TYPES.CLIENT;
  const outletKey = isConnected ? `user-${session.email}` : 'guest';
  const { toast } = useToast();

  useEffect(() => subscribeAuthChange(() => setSession(getSession())), []);

  useEffect(() => {
    setSession(getSession());
  }, [path]);

  const handleLogoutConfirm = useCallback(() => {
    setLogoutOpen(false);
    toast.info('Vous avez été déconnecté.');
    setTimeout(() => {
      logoutAndGoToLogin(navigate);
    }, 500);
  }, [navigate, toast]);

  return (
    <LogoutProvider requestLogout={() => setLogoutOpen(true)}>
      <div className={`app${isConnected ? ' app--connected' : ''}${isAuthPage ? ' app--auth' : ''}`}>
        <Seo
          title={meta.title}
          description={meta.description}
          keywords={meta.keywords}
          path={path}
          ogType={meta.ogType}
          noindex={meta.noindex}
          jsonLd={meta.jsonLd}
        />
        <ScrollToHash />
        <Header />
        <main id="main-content">
          <Outlet key={outletKey} />
        </main>
        {!isAuthPage && <Footer />}
        {isConnected && <BottomTabBar session={session} />}
        {showSos && <SosFab />}
        <LogoutConfirmModal
          open={logoutOpen}
          userName={session?.name}
          onClose={() => setLogoutOpen(false)}
          onConfirm={handleLogoutConfirm}
        />
        <ToastContainer />
      </div>
    </LogoutProvider>
  );
}
