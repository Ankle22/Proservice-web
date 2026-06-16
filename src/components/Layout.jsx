import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Seo from './Seo';
import { ScrollToHash } from '../utils/navigation';
import { getMetaForPath } from '../seo/routesMeta';
import { CATEGORY_BY_ID } from '../constants/categories';

function usePageSeo() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const meta = { ...getMetaForPath(pathname) };

  if (pathname === '/recherche') {
    const ville = searchParams.get('ville')?.trim();
    const service = searchParams.get('service')?.trim();
    const categorie = searchParams.get('categorie')?.trim();
    const categorieLabel = categorie ? CATEGORY_BY_ID[categorie]?.label : '';

    if (ville || service || categorieLabel) {
      const parts = [categorieLabel, service, ville].filter(Boolean);
      const label = parts.join(' — ');
      meta.title = `${label} | ProService`;
      meta.description = `Trouvez un professionnel${ville ? ` à ${ville}` : ''}${categorieLabel ? ` en ${categorieLabel.toLowerCase()}` : ''}. Comparez les profils, avis et tarifs sur ProService.`;
    }
  }

  return { meta, path: pathname };
}

export default function Layout() {
  const { meta, path } = usePageSeo();

  return (
    <div className="app">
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
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
