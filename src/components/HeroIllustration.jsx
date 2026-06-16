import { Star, MapPin } from 'lucide-react';

const HERO_WEBP = `${process.env.PUBLIC_URL}/images/hero-professionals.webp`;
const HERO_JPG = `${process.env.PUBLIC_URL}/images/hero-professionals.jpg`;

export default function HeroIllustration() {
  return (
    <div className="hero-illustration">
      <picture>
        <source srcSet={HERO_WEBP} type="image/webp" />
        <img
          src={HERO_JPG}
          alt="Équipe de professionnels ProService : nettoyage, bricolage, électricité et peinture"
          className="hero-illustration__image"
          width={560}
          height={373}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <div className="hero-illustration__badge">
        <MapPin size={14} className="hero-illustration__pin" />
        <div className="hero-illustration__stars">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={12} fill="#FFB800" stroke="#FFB800" />
          ))}
        </div>
        <span>4.9/5</span>
      </div>
    </div>
  );
}
