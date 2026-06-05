import { appAssetUrl } from "../../appBaseUrl";

type FuseeEnergyBarProps = {
  percent: number;
};

/** Barre d’énergie — Figma node 12751:3473 (dégradé rouge → orange → vert + éclair). */
export function FuseeEnergyBar({ percent }: FuseeEnergyBarProps) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div
      className="lexigo-fusee-energy-bar"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Énergie ${value} %`}
    >
      <div className="lexigo-fusee-energy-bar-track">
        <div className="lexigo-fusee-energy-bar-fill" style={{ width: `${value}%` }} />
      </div>
      <img
        className="lexigo-fusee-energy-bar-icon"
        src={appAssetUrl("space-quest/energy-thunderbolt-outlined.svg")}
        alt=""
        aria-hidden
      />
    </div>
  );
}
