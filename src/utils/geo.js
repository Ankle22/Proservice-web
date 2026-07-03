import { coordsForDistrict } from '../constants/mockGeo';

const GEO_KEY = 'proservice_user_location';

export const DEFAULT_SEARCH_RADIUS_KM = 50;

export const CITY_COORDS = {
  Douala: { lat: 4.0511, lng: 9.7679 },
  Yaoundé: { lat: 3.848, lng: 11.5021 },
  Bafoussam: { lat: 5.4778, lng: 10.4176 },
  Limbe: { lat: 4.0236, lng: 9.2065 },
};

const DEFAULT_LOCATION = { lat: 4.0511, lng: 9.7679, label: 'Douala' };

export function getUserLocation() {
  try {
    return JSON.parse(localStorage.getItem(GEO_KEY) || 'null');
  } catch {
    return null;
  }
}

export function setUserLocation(location) {
  if (location) {
    localStorage.setItem(GEO_KEY, JSON.stringify(location));
  } else {
    localStorage.removeItem(GEO_KEY);
  }
}

export function requestUserLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      const loc = { ...DEFAULT_LOCATION, label: 'Douala (approx.)' };
      setUserLocation(loc);
      resolve(loc);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Ma position',
        };
        setUserLocation(loc);
        resolve(loc);
      },
      () => {
        const loc = { ...DEFAULT_LOCATION, label: 'Douala (approx.)' };
        setUserLocation(loc);
        resolve(loc);
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  });
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km) {
  if (km == null || Number.isNaN(km)) return null;
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

export function coordsForCity(city, index = 0) {
  const base = CITY_COORDS[city];
  if (!base) return { lat: DEFAULT_LOCATION.lat, lng: DEFAULT_LOCATION.lng };
  const offset = index * 0.012;
  return { lat: base.lat + offset * 0.3, lng: base.lng + offset * 0.2 };
}

export function resolveProCoords(pro) {
  if (pro.lat != null && pro.lng != null) {
    return { lat: pro.lat, lng: pro.lng };
  }
  return (
    coordsForDistrict(pro.city, pro.district) ||
    coordsForCity(pro.city, 0)
  );
}

export function attachDistance(professionals, userLocation) {
  if (!userLocation) return professionals.map((p) => ({ ...p, distanceKm: null }));

  return professionals.map((p) => ({
    ...p,
    distanceKm: haversineKm(userLocation.lat, userLocation.lng, p.lat, p.lng),
  }));
}

export function sortByDistance(professionals) {
  return [...professionals].sort((a, b) => {
    if (a.distanceKm == null) return 1;
    if (b.distanceKm == null) return -1;
    return a.distanceKm - b.distanceKm;
  });
}

export function filterByRadius(professionals, userLocation, maxKm = DEFAULT_SEARCH_RADIUS_KM) {
  if (!userLocation || maxKm == null) return professionals;

  return professionals.filter((pro) => {
    if (pro.distanceKm == null) return true;
    return pro.distanceKm <= maxKm;
  });
}

/** GPS → profil utilisateur → position en cache → défaut Douala */
export async function resolveSearchLocation(getProfileCoords) {
  const cached = getUserLocation();
  if (cached?.label === 'Ma position') return cached;

  const gps = await new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Ma position',
        };
        setUserLocation(loc);
        resolve(loc);
      },
      () => resolve(null),
      { timeout: 8000, maximumAge: 120000 }
    );
  });

  if (gps) return gps;

  const profileLoc = getProfileCoords?.();
  if (profileLoc) {
    setUserLocation(profileLoc);
    return profileLoc;
  }

  if (cached) return cached;

  const fallback = { ...DEFAULT_LOCATION, label: 'Douala (approx.)' };
  setUserLocation(fallback);
  return fallback;
}
