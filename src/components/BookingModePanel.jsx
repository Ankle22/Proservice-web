import { Handshake, Shield, Unlink } from 'lucide-react';

export const BOOKING_MODE_CONFIG = {
  mediation: {
    icon: Handshake,
    label: 'Médiation ProService',
    title: 'Via médiation ProService',
    description:
      'ProService accompagne la mission : suivi du dossier, médiation en cas de litige et cadre de confiance.',
    perks: ['Suivi plateforme', 'Médiation incluse', 'Paiement sécurisé'],
    accent: 'mediation',
  },
  direct: {
    icon: Unlink,
    label: 'Accès direct',
    title: 'En accès direct',
    description:
      'Mise en relation directe. ProService n\'intervient pas dans la négociation ni le paiement entre les parties.',
    perks: ['Contact direct', 'Sans frais plateforme', 'Liberté contractuelle'],
    accent: 'direct',
  },
};

export function ModeTabs({ mode, onChange }) {
  return (
    <div className="group-mode-tabs" role="tablist" aria-label="Mode de contact">
      {Object.entries(BOOKING_MODE_CONFIG).map(([key, cfg]) => {
        const Icon = cfg.icon;
        const active = mode === key;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            className={`group-mode-tabs__btn group-mode-tabs__btn--${cfg.accent}${active ? ' group-mode-tabs__btn--active' : ''}`}
            onClick={() => onChange(key)}
          >
            <Icon size={18} />
            <span>{cfg.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ModeBanner({ mode }) {
  const cfg = BOOKING_MODE_CONFIG[mode];
  const Icon = cfg.icon;

  return (
    <div className={`group-mode-banner group-mode-banner--${cfg.accent}`}>
      <div className="group-mode-banner__icon" aria-hidden>
        <Icon size={22} />
      </div>
      <div>
        <h2>{cfg.title}</h2>
        <p>{cfg.description}</p>
        <ul className="group-mode-banner__perks">
          {cfg.perks.map((perk) => (
            <li key={perk}>
              <Shield size={12} />
              {perk}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
