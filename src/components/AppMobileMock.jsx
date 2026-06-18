import {
  MapPin,
  Search,
  Droplets,
  Zap,
  Paintbrush,
  Sparkles,
  Home,
  MessageCircle,
  User,
  Star,
  Bell,
} from 'lucide-react';

const CATEGORIES = [
  { icon: Droplets, label: 'Plomberie', color: '#1DA1F2' },
  { icon: Zap, label: 'Électricité', color: '#F59E0B' },
  { icon: Paintbrush, label: 'Peinture', color: '#8B5CF6' },
  { icon: Sparkles, label: 'Nettoyage', color: '#10B981' },
];

const FEATURED_PROS = [
  { name: 'Ibrahim A.', job: 'Plombier', rating: 4.9, city: 'Douala' },
  { name: 'Grace E.', job: 'Électricienne', rating: 4.8, city: 'Yaoundé' },
];

export default function AppMobileMock() {
  return (
    <div className="phone-mockup" aria-hidden="true">
      <div className="phone-mockup__notch" />
      <div className="phone-mockup__screen app-mock">
        {/* Barre de statut */}
        <div className="app-mock__status">
          <span>9:41</span>
          <div className="app-mock__status-icons">
            <span className="app-mock__signal" />
            <span className="app-mock__battery" />
          </div>
        </div>

        {/* En-tête */}
        <div className="app-mock__top">
          <div className="app-mock__location">
            <MapPin size={11} />
            <span>Douala, Akwa</span>
          </div>
          <button type="button" className="app-mock__notif" aria-hidden="true">
            <Bell size={14} />
            <span className="app-mock__notif-dot" />
          </button>
        </div>

        <p className="app-mock__greeting">
          Bonjour 👋<br />
          <strong>Quel service cherchez-vous ?</strong>
        </p>

        {/* Recherche */}
        <div className="app-mock__search">
          <Search size={13} />
          <span>Plombier, électricien...</span>
        </div>

        {/* Bannière promo */}
        <div className="app-mock__banner">
          <div>
            <span className="app-mock__banner-tag">OFFRE</span>
            <p>-20% sur votre 1ère réservation</p>
          </div>
        </div>

        {/* Catégories */}
        <p className="app-mock__section-title">Catégories populaires</p>
        <div className="app-mock__categories">
          {CATEGORIES.map(({ icon: Icon, label, color }) => (
            <div key={label} className="app-mock__cat">
              <div className="app-mock__cat-icon" style={{ color }}>
                <Icon size={14} strokeWidth={2} />
              </div>
              <span>{label}</span>
            </div>
          ))}
        </div>

        {/* Pros mis en avant */}
        <p className="app-mock__section-title">Professionnels à proximité</p>
        <div className="app-mock__pros">
          {FEATURED_PROS.map((pro) => (
            <div key={pro.name} className="app-mock__pro-card">
              <div className="app-mock__pro-avatar">{pro.name.charAt(0)}</div>
              <div className="app-mock__pro-info">
                <strong>{pro.name}</strong>
                <span>{pro.job} · {pro.city}</span>
                <span className="app-mock__pro-rating">
                  <Star size={9} fill="#FFB800" stroke="#FFB800" />
                  {pro.rating}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation basse */}
        <nav className="app-mock__tabbar">
          <div className="app-mock__tab app-mock__tab--active">
            <Home size={16} />
            <span>Accueil</span>
          </div>
          <div className="app-mock__tab">
            <Search size={16} />
            <span>Recherche</span>
          </div>
          <div className="app-mock__tab">
            <MessageCircle size={16} />
            <span>Messages</span>
          </div>
          <div className="app-mock__tab">
            <User size={16} />
            <span>Profil</span>
          </div>
        </nav>
      </div>
    </div>
  );
}
