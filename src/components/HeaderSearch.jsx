import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ACCOUNT_TYPES } from '../constants/accounts';
import { getHeaderSearchConfig } from '../constants/appNavigation';
import { resolveSearchQuery } from '../constants/professionals';
import { getSearchQueryFromPath } from '../utils/search';

export default function HeaderSearch({ accountType }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const { placeholder, ariaLabel } = getHeaderSearchConfig(accountType);

  useEffect(() => {
    setQuery(getSearchQueryFromPath(pathname, searchParams, accountType));
  }, [pathname, searchParams, accountType]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();

    if (accountType === ACCOUNT_TYPES.CLIENT) {
      const params = new URLSearchParams();
      const { service, categorie } = resolveSearchQuery(q);
      if (service) params.set('service', service);
      if (categorie) params.set('categorie', categorie);
      params.set('tri', 'proximite');
      navigate(`/recherche?${params.toString()}`);
      return;
    }

    if (accountType === ACCOUNT_TYPES.ADMIN) {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      navigate(params.toString() ? `/admin?${params.toString()}` : '/admin');
      return;
    }

    const params = new URLSearchParams();
    if (q) params.set('q', q);
    navigate(params.toString() ? `/demandes?${params.toString()}` : '/demandes');
  };

  return (
    <form className="header-search glass-input-wrap" onSubmit={handleSubmit} role="search">
      <Search size={18} className="header-search__icon" aria-hidden />
      <input
        type="search"
        className="header-search__input"
        placeholder={placeholder}
        aria-label={ariaLabel}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        enterKeyHint="search"
      />
    </form>
  );
}
