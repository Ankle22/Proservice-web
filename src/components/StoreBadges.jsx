import { useState } from 'react';
import { PLAY_STORE_URL, APP_STORE_URL, APP_STORES_READY } from '../constants/appStores';

const BADGE_GOOGLE_WEBP = `${process.env.PUBLIC_URL}/images/badges/google-play-fr.webp`;
const BADGE_GOOGLE_PNG = `${process.env.PUBLIC_URL}/images/badges/google-play-fr.png`;
const BADGE_GOOGLE_TRANSPARENT = `${process.env.PUBLIC_URL}/images/badges/google-play-fr-transparent.png`;
const BADGE_APPLE_WEBP = `${process.env.PUBLIC_URL}/images/badges/app-store-fr.webp`;
const BADGE_APPLE_PNG = `${process.env.PUBLIC_URL}/images/badges/app-store-fr.png`;
const BADGE_APPLE_TRANSPARENT = `${process.env.PUBLIC_URL}/images/badges/app-store-fr-transparent.png`;

function StoreBadgeImage({ webp, png, alt, transparentBg = false }) {
  if (transparentBg) {
    return (
      <img
        src={png}
        alt={alt}
        className="store-badge__img"
        height={96}
        loading="lazy"
        decoding="async"
      />
    );
  }

  return (
    <picture>
      <source srcSet={webp} type="image/webp" />
      <img
        src={png}
        alt={alt}
        className="store-badge__img"
        height={96}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

function StoreLink({ href, label, webp, png, alt, onUnavailable, transparentBg }) {
  const content = (
    <StoreBadgeImage webp={webp} png={png} alt={alt} transparentBg={transparentBg} />
  );

  if (href) {
    return (
      <a
        href={href}
        className="store-badge"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      className="store-badge store-badge--soon"
      aria-label={`${label} — bientôt disponible`}
      onClick={onUnavailable}
    >
      {content}
    </button>
  );
}

export default function StoreBadges({ compact = false, transparentBg = false, className = '' }) {
  const [notice, setNotice] = useState('');

  const handleUnavailable = () => {
    setNotice(
      "L'application mobile ProService sera bientôt disponible sur l'App Store et Google Play."
    );
    setTimeout(() => setNotice(''), 5000);
  };

  return (
    <div className={`store-badges ${compact ? 'store-badges--compact' : ''} ${className}`.trim()}>
      <div className="store-badges__row">
        <StoreLink
          href={PLAY_STORE_URL}
          label="Télécharger ProService sur Google Play"
          webp={BADGE_GOOGLE_WEBP}
          png={transparentBg ? BADGE_GOOGLE_TRANSPARENT : BADGE_GOOGLE_PNG}
          alt="Disponible sur Google Play"
          onUnavailable={handleUnavailable}
          transparentBg={transparentBg}
        />
        <StoreLink
          href={APP_STORE_URL}
          label="Télécharger ProService sur l'App Store"
          webp={BADGE_APPLE_WEBP}
          png={transparentBg ? BADGE_APPLE_TRANSPARENT : BADGE_APPLE_PNG}
          alt="Télécharger dans l'App Store"
          onUnavailable={handleUnavailable}
          transparentBg={transparentBg}
        />
      </div>
      {!APP_STORES_READY && !compact && (
        <p className="store-badges__hint">Application mobile en cours de déploiement</p>
      )}
      {notice && <p className="store-badges__notice" role="status">{notice}</p>}
    </div>
  );
}
