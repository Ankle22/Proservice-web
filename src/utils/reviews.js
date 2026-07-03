import { pushUserNotification } from './notifications';

const REVIEWS_KEY = 'proservice_reviews';

function loadReviews() {
  try {
    return JSON.parse(localStorage.getItem(REVIEWS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveReviews(reviews) {
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

function roundRating(value) {
  return Math.round(value * 10) / 10;
}

function aggregateRating(baseRating, baseCount, items) {
  const extra = items.length;
  if (!extra) {
    return { rating: baseRating, reviews: baseCount };
  }

  const extraSum = items.reduce((sum, item) => sum + item.rating, 0);
  const total = baseCount + extra;
  const rating = roundRating((baseRating * baseCount + extraSum) / total);

  return { rating, reviews: total };
}

export function getAllReviews() {
  return loadReviews();
}

export function getReviewByRequestId(requestId) {
  if (!requestId) return null;
  return loadReviews().find((review) => review.requestId === requestId) || null;
}

export function getReviewsForProfessional(professionalId, { limit } = {}) {
  if (!professionalId) return [];

  const list = loadReviews()
    .filter((review) => review.professionalId === professionalId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return limit ? list.slice(0, limit) : list;
}

export function getReviewsForGroup(groupId, { limit } = {}) {
  if (!groupId) return [];

  const list = loadReviews()
    .filter((review) => review.groupId === groupId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return limit ? list.slice(0, limit) : list;
}

export function enrichProfessional(pro) {
  if (!pro) return pro;

  const stored = getReviewsForProfessional(pro.id);
  const stats = aggregateRating(pro.rating, pro.reviews, stored);

  return {
    ...pro,
    rating: stats.rating,
    reviews: stats.reviews,
    recentReviews: stored.slice(0, 3),
  };
}

export function enrichGroup(group) {
  if (!group) return group;

  const stored = getReviewsForGroup(group.id);
  const stats = aggregateRating(group.rating, group.reviews || 0, stored);

  return {
    ...group,
    rating: stats.rating,
    reviews: stats.reviews,
    recentReviews: stored.slice(0, 3),
  };
}

export function submitReview({
  requestId,
  professionalId,
  professionalName,
  groupId = null,
  groupName = null,
  clientEmail,
  clientName,
  rating,
  comment = '',
}) {
  const stars = Number(rating);
  if (!requestId || !professionalId || !clientEmail) {
    return { error: 'Informations de mission manquantes.' };
  }
  if (!Number.isFinite(stars) || stars < 1 || stars > 5) {
    return { error: 'Choisissez une note entre 1 et 5 étoiles.' };
  }

  const reviews = loadReviews();
  if (reviews.some((review) => review.requestId === requestId)) {
    return { error: 'Cette mission a déjà été notée.' };
  }

  const review = {
    id: `rev-${Date.now()}`,
    requestId,
    professionalId,
    professionalName: professionalName || '',
    groupId,
    groupName,
    clientEmail: clientEmail.trim().toLowerCase(),
    clientName: clientName?.trim() || 'Client',
    rating: stars,
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };

  reviews.unshift(review);
  saveReviews(reviews);

  pushUserNotification(clientEmail, {
    id: `notif-review-${review.id}`,
    title: 'Merci pour votre avis',
    message: `Votre note pour ${professionalName || 'le professionnel'} a bien été enregistrée.`,
    type: 'success',
    link: `/demandes/${requestId}`,
    createdAt: review.createdAt,
  });

  return { review };
}
