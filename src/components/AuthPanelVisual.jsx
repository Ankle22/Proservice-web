import { Drill, Hammer, Paintbrush, Wrench, Toolbox } from 'lucide-react';

const AUTH_PANEL_IMAGE = `${process.env.PUBLIC_URL}/images/auth-panel-hero.jpg`;

const GLYPHS = [
  { id: 'hammer', Icon: Hammer, className: 'auth-panel-glyph--hammer' },
  { id: 'wrench', Icon: Wrench, className: 'auth-panel-glyph--wrench' },
  { id: 'drill', Icon: Drill, className: 'auth-panel-glyph--drill' },
  { id: 'paintbrush', Icon: Paintbrush, className: 'auth-panel-glyph--brush' },
  { id: 'toolbox', Icon: Toolbox, className: 'auth-panel-glyph--toolbox' },
];

export default function AuthPanelVisual() {
  return (
    <div className="auth-panel-visual" aria-hidden="true">
      <img
        src={AUTH_PANEL_IMAGE}
        alt=""
        className="auth-panel-visual__photo"
      />
      <div className="auth-panel-glyphs">
        {GLYPHS.map(({ id, Icon, className }) => (
          <span key={id} className={`auth-panel-glyph ${className}`}>
            <Icon strokeWidth={1.5} />
          </span>
        ))}
      </div>
    </div>
  );
}
