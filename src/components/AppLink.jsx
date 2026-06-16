import { Link, useLocation, useNavigate } from 'react-router-dom';
import { scrollToSection } from '../utils/navigation';

export function AppLink({ to, children, className = '', onClick, ...props }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionClick = (e, sectionId) => {
    e.preventDefault();
    onClick?.(e);

    if (location.pathname === '/') {
      scrollToSection(sectionId);
      window.history.replaceState(null, '', `/#${sectionId}`);
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  if (to.startsWith('/#')) {
    const sectionId = to.slice(2);
    return (
      <a
        href={to}
        className={className}
        onClick={(e) => handleSectionClick(e, sectionId)}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={to} className={className} onClick={onClick} {...props}>
      {children}
    </Link>
  );
}
