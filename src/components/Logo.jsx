const LOGO_ICON_WEBP = `${process.env.PUBLIC_URL}/images/proservice-icon.webp`;
const LOGO_ICON_PNG = `${process.env.PUBLIC_URL}/images/proservice-icon.png`;
const LOGO_FULL_WEBP = `${process.env.PUBLIC_URL}/images/proservice-logo-full.webp`;
const LOGO_FULL_PNG = `${process.env.PUBLIC_URL}/images/proservice-logo-full.png`;

export default function Logo({
  size = 40,
  showText = true,
  className = '',
  height,
}) {
  if (showText) {
    const logoHeight = height || size * 1.1;
    return (
      <div className={`logo logo--full ${className}`}>
        <picture>
          <source srcSet={LOGO_FULL_WEBP} type="image/webp" />
          <img
            src={LOGO_FULL_PNG}
            alt="ProService"
            className="logo__full"
            height={logoHeight}
            style={{ height: logoHeight, width: 'auto' }}
            decoding="async"
          />
        </picture>
      </div>
    );
  }

  const iconHeight = height || size * 1.17;
  return (
    <div className={`logo logo--icon ${className}`}>
      <picture>
        <source srcSet={LOGO_ICON_WEBP} type="image/webp" />
        <img
          src={LOGO_ICON_PNG}
          alt="ProService"
          className="logo__icon"
          height={iconHeight}
          style={{ height: iconHeight, width: 'auto' }}
          decoding="async"
        />
      </picture>
    </div>
  );
}
