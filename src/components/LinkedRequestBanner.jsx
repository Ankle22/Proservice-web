import { Link } from 'react-router-dom';
import { FileText, MapPin, ChevronRight } from 'lucide-react';
import { CATEGORY_BY_ID } from '../constants/categories';

export default function LinkedRequestBanner({ request }) {
  if (!request) return null;

  return (
    <Link to={`/demandes/${request.id}`} className="linked-request-banner">
      <div className="linked-request-banner__icon">
        <FileText size={18} />
      </div>
      <div className="linked-request-banner__body">
        <span className="linked-request-banner__label">Dossier mission</span>
        <strong>{request.title}</strong>
        <span className="linked-request-banner__meta">
          {CATEGORY_BY_ID[request.category]?.label}
          {' · '}
          <MapPin size={11} />
          {request.location}
          {' · '}
          {request.statusLabel}
        </span>
      </div>
      <ChevronRight size={18} className="linked-request-banner__chevron" />
    </Link>
  );
}
