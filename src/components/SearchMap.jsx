import { useEffect, useRef, useState, useCallback } from 'react';
import { haversineKm } from '../utils/geo';
import { getGoogleMapsApiKey, loadGoogleMaps } from '../config/googleMaps';
import MapProPopover from './MapProPopover';

const DEFAULT_CENTER = { lat: 4.0511, lng: 9.7679 };

function isValidCoord(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng);
}

function prosForViewport(professionals, userLocation, maxKm = 35) {
  if (!userLocation || !isValidCoord(userLocation.lat, userLocation.lng)) {
    return professionals;
  }
  const nearby = professionals.filter(
    (p) =>
      isValidCoord(p.lat, p.lng) &&
      haversineKm(userLocation.lat, userLocation.lng, p.lat, p.lng) <= maxKm
  );
  return nearby.length >= 2 ? nearby : professionals;
}

function MapPlaceholder({ message, hint }) {
  const hasKey = !!getGoogleMapsApiKey();
  return (
    <div className="search-map search-map--placeholder">
      <div className="search-map__placeholder">
        <p>{message}</p>
        {hint && <p className="search-map__placeholder-hint">{hint}</p>}
        {!hasKey && <code>REACT_APP_GOOGLE_MAPS_API_KEY</code>}
      </div>
    </div>
  );
}

export default function SearchMap({
  professionals,
  userLocation,
  selectedId,
  onSelect,
  emptyMessage,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const [mapReady, setMapReady] = useState(false);
  const [error, setError] = useState(null);
  const [activePro, setActivePro] = useState(null);

  const showPro = useCallback(
    (pro) => {
      setActivePro((current) => {
        if (current?.id === pro.id) {
          onSelect?.(null);
          return null;
        }
        onSelect?.(pro.id);
        return pro;
      });
    },
    [onSelect]
  );

  const closePro = useCallback(() => {
    setActivePro(null);
    onSelect?.(null);
  }, [onSelect]);

  useEffect(() => {
    const apiKey = getGoogleMapsApiKey();
    if (!apiKey) {
      setError('missing-key');
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    loadGoogleMaps()
      .then((google) => {
        if (cancelled || !containerRef.current) return;

        const map = new google.maps.Map(containerRef.current, {
          center: DEFAULT_CENTER,
          zoom: 12,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          gestureHandling: 'cooperative',
        });

        map.addListener('click', closePro);

        mapRef.current = map;
        setMapReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          const code = err?.message;
          setError(code === 'missing-key' ? 'missing-key' : 'load-failed');
        }
      });

    return () => {
      cancelled = true;
      setMapReady(false);
      mapRef.current = null;
      markersRef.current = [];
    };
  }, [closePro]);

  useEffect(() => {
    const map = mapRef.current;
    const google = window.google;
    if (!mapReady || !map || !google?.maps) return;

    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    const bounds = new google.maps.LatLngBounds();
    let hasPoints = false;

    if (userLocation && isValidCoord(userLocation.lat, userLocation.lng)) {
      const marker = new google.maps.Marker({
        position: { lat: userLocation.lat, lng: userLocation.lng },
        map,
        title: userLocation.label || 'Ma position',
        zIndex: 1000,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#1da1f2',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        },
      });
      markersRef.current.push(marker);
      bounds.extend(marker.getPosition());
      hasPoints = true;
    }

    professionals.forEach((pro) => {
      if (!isValidCoord(pro.lat, pro.lng)) return;

      const isSelected = selectedId === pro.id;
      const marker = new google.maps.Marker({
        position: { lat: pro.lat, lng: pro.lng },
        map,
        title: pro.name,
        opacity: pro.available !== false ? 1 : 0.45,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: isSelected ? 11 : 8,
          fillColor: isSelected ? '#fbbf24' : '#003d5c',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        },
      });

      marker.addListener('click', (event) => {
        event.stop();
        showPro(pro);
      });

      markersRef.current.push(marker);
    });

    const viewportPros = prosForViewport(
      professionals.filter((p) => isValidCoord(p.lat, p.lng)),
      userLocation
    );

    if (userLocation && isValidCoord(userLocation.lat, userLocation.lng)) {
      bounds.extend({ lat: userLocation.lat, lng: userLocation.lng });
      hasPoints = true;
    }
    viewportPros.forEach((pro) => {
      bounds.extend({ lat: pro.lat, lng: pro.lng });
      hasPoints = true;
    });

    if (hasPoints) {
      if (viewportPros.length === 0 && userLocation) {
        map.setCenter({ lat: userLocation.lat, lng: userLocation.lng });
        map.setZoom(13);
      } else {
        map.fitBounds(bounds, { top: 48, right: 48, bottom: 48, left: 48 });
      }
    }
  }, [mapReady, professionals, userLocation, selectedId, showPro]);

  useEffect(() => {
    if (!activePro) return;
    const stillVisible = professionals.some((p) => p.id === activePro.id);
    if (!stillVisible) closePro();
  }, [professionals, activePro, closePro]);

  if (error === 'missing-key') {
    return (
      <MapPlaceholder message="Configurez votre clé API Google Maps pour afficher la carte." />
    );
  }

  if (error === 'load-failed') {
    return (
      <MapPlaceholder
        message="Impossible de charger Google Maps."
        hint="Vérifiez la clé API, les restrictions (localhost) et que la Maps JavaScript API est activée."
      />
    );
  }

  const count = professionals.length;

  return (
    <div className="search-map search-map--google search-map--expanded" aria-label="Carte Google Maps des professionnels">
      <div ref={containerRef} className="search-map__google" />
      {!mapReady && <div className="search-map__loading">Chargement de la carte…</div>}

      {mapReady && count === 0 && emptyMessage && (
        <div className="search-map__empty-overlay">
          <p>{emptyMessage}</p>
        </div>
      )}

      {mapReady && activePro && (
        <MapProPopover pro={activePro} onClose={closePro} />
      )}

      <div className="search-map__legend">
        <span><i className="search-map__dot search-map__dot--user" /> Vous</span>
        <span><i className="search-map__dot search-map__dot--pro" /> Professionnel</span>
        <span className="search-map__hint">Cliquez sur un point pour voir la fiche</span>
        <span className="search-map__count">{count} sur la carte</span>
        <span className="search-map__provider">Google Maps</span>
      </div>
    </div>
  );
}
