import { CheckCircleFilled } from "@ant-design/icons";

/** Couleurs d’accent pour les grands numéros des cartes catalogue maths. */
const MATH_CATALOG_ACCENT_PALETTE = [
  "#6161FF",
  "#579BFC",
  "#A25DDC",
  "#FDAB3D",
  "#00C875",
  "#1668DC",
  "#E2445C",
  "#579BFC",
  "#6161FF",
] as const;

export function mathCatalogAccentColor(indexFromZero: number): string {
  const i =
    ((indexFromZero % MATH_CATALOG_ACCENT_PALETTE.length) + MATH_CATALOG_ACCENT_PALETTE.length) %
    MATH_CATALOG_ACCENT_PALETTE.length;
  return MATH_CATALOG_ACCENT_PALETTE[i]!;
}

export type MathCatalogAccentTone = "active" | "locked" | "success";

type MathCatalogCardAccentProps = {
  value: number | string;
  tone?: MathCatalogAccentTone;
  color?: string;
  /** Coche verte à droite du chiffre (table / niveau terminé). */
  showCheck?: boolean;
};

export function MathCatalogCardAccent({
  value,
  tone = "active",
  color,
  showCheck = false,
}: MathCatalogCardAccentProps) {
  return (
    <span className="lexigo-math-catalog-card-accent-wrap" aria-hidden>
      <span
        className={`lexigo-math-catalog-card-accent lexigo-math-catalog-card-accent--${tone}`}
        style={color && tone === "active" ? { color } : undefined}
      >
        {value}
      </span>
      {showCheck ? (
        <CheckCircleFilled className="lexigo-math-catalog-card-accent-check" aria-hidden />
      ) : null}
    </span>
  );
}
