import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  icon: Icon,
  ...props
}) {
  const isDisabled = disabled || loading;

  const baseClasses = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    isDisabled ? 'btn--disabled' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type={props.type || 'button'}
      disabled={isDisabled}
      aria-busy={loading}
      className={baseClasses}
      {...props}
    >
      {loading && <Loader2 size={size === 'sm' ? 16 : 20} className="btn__loader" />}
      {!loading && Icon && <Icon size={size === 'sm' ? 16 : 20} />}
      {children}
    </button>
  );
}
