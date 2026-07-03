import { Clock, CheckCircle2, XCircle } from 'lucide-react';
import { VALIDATION_STATUS, VALIDATION_STATUS_LABELS } from '../constants/accounts';

const CONFIG = {
  [VALIDATION_STATUS.PENDING]: {
    icon: Clock,
    className: 'validation-badge--pending',
  },
  [VALIDATION_STATUS.VALIDATED]: {
    icon: CheckCircle2,
    className: 'validation-badge--validated',
  },
  [VALIDATION_STATUS.REJECTED]: {
    icon: XCircle,
    className: 'validation-badge--rejected',
  },
};

export default function ValidationBadge({ status, size = 'md' }) {
  const config = CONFIG[status];
  if (!config) return null;

  const Icon = config.icon;
  const label = VALIDATION_STATUS_LABELS[status];

  return (
    <span className={`validation-badge ${config.className} validation-badge--${size}`}>
      <Icon size={size === 'sm' ? 12 : 14} />
      {label}
    </span>
  );
}
