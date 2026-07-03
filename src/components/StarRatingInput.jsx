import { Star } from 'lucide-react';

export default function StarRatingInput({
  value = 0,
  onChange,
  name = 'rating',
  disabled = false,
  size = 28,
}) {
  return (
    <div className="star-rating-input" role="radiogroup" aria-label="Note sur 5 étoiles">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            className={`star-rating-input__star${active ? ' star-rating-input__star--active' : ''}`}
            onClick={() => onChange(star)}
            disabled={disabled}
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} étoile${star > 1 ? 's' : ''}`}
          >
            <Star
              size={size}
              fill={active ? '#FFB800' : 'transparent'}
              stroke={active ? '#FFB800' : 'currentColor'}
            />
          </button>
        );
      })}
      <input type="hidden" name={name} value={value || ''} readOnly />
    </div>
  );
}

export function StarRatingDisplay({ rating, size = 14 }) {
  const rounded = Math.round(rating * 2) / 2;

  return (
    <span className="star-rating-display" aria-label={`Note ${rounded} sur 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = rounded >= star;
        const half = !filled && rounded >= star - 0.5;
        return (
          <Star
            key={star}
            size={size}
            className={half ? 'star-rating-display__star--half' : undefined}
            fill={filled || half ? '#FFB800' : 'transparent'}
            stroke={filled || half ? '#FFB800' : 'currentColor'}
          />
        );
      })}
    </span>
  );
}
