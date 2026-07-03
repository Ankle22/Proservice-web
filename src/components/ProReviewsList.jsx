import { StarRatingDisplay } from './StarRatingInput';

function formatReviewDate(dateStr) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr));
}

export default function ProReviewsList({ reviews = [], emptyLabel = 'Aucun avis client pour le moment.' }) {
  if (!reviews.length) {
    return <p className="pro-reviews-list__empty">{emptyLabel}</p>;
  }

  return (
    <ul className="pro-reviews-list">
      {reviews.map((review) => (
        <li key={review.id} className="pro-reviews-list__item">
          <div className="pro-reviews-list__head">
            <strong>{review.clientName}</strong>
            <span className="pro-reviews-list__meta">
              <StarRatingDisplay rating={review.rating} size={13} />
              <span>{formatReviewDate(review.createdAt)}</span>
            </span>
          </div>
          {review.comment ? (
            <p className="pro-reviews-list__comment">{review.comment}</p>
          ) : (
            <p className="pro-reviews-list__comment pro-reviews-list__comment--muted">
              Avis sans commentaire.
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
