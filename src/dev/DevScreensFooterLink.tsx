import { Link } from "react-router-dom";

/** Lien temporaire vers l’index des écrans — dev uniquement. */
export function DevScreensFooterLink() {
  if (!import.meta.env.DEV) return null;

  return (
    <>
      {" · "}
      <Link to="/dev/screens" className="lexigo-dev-screens-footer-link">
        /dev/screens
      </Link>
    </>
  );
}
