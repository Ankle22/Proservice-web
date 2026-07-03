export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || '?';
}

export function getProfilePath(session) {
  if (!session) return '/connexion';
  return '/profil';
}

export function getDashboardPath(session) {
  if (!session) return '/connexion';
  return '/';
}
