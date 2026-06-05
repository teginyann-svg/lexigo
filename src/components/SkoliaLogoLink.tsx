import { Link } from "react-router-dom";
import { appAssetUrl } from "../appBaseUrl";
import { SKOLIA_NAME } from "../brand";

const LOGO_SRC = appAssetUrl("brand/skolia-logo.png");

type SkoliaLogoLinkProps = {
  to?: string;
  onClick?: () => void;
  className?: string;
};

export function SkoliaLogoLink({ to = "/", onClick, className }: SkoliaLogoLinkProps) {
  const linkClass = ["lexigo-brand-logo", className].filter(Boolean).join(" ");
  return (
    <Link to={to} className={linkClass} aria-label={`${SKOLIA_NAME} — accueil`} onClick={onClick}>
      <img
        className="lexigo-brand-logo-img"
        src={LOGO_SRC}
        alt={SKOLIA_NAME}
        decoding="async"
      />
    </Link>
  );
}
