import { WarningFilled } from "@ant-design/icons";
import { appAssetUrl } from "../../appBaseUrl";
import { FuseeEnergyBar } from "./FuseeEnergyBar";
import type { FuseeDecorTheme, FuseeDestinationPlanet } from "../../math/fusee/fuseeTypes";
import {
  altitudeDisplayPercent,
  asteroidZoneTopPercent,
  cruiseAltitudePercent,
  isInAsteroidField,
} from "../../math/fusee/fuseeAltitude";
import { decorClassForTheme } from "../../math/fusee/fuseeLevels";

const SPACE_BG = appAssetUrl("space-quest/space-bg.png");
const ROCKET_IMG = appAssetUrl("space-quest/rocket.png");
const ASTEROIDS_IMG = appAssetUrl("space-quest/asteroids.png");
const PLANETS_IMG = appAssetUrl("space-quest/planets.png");

/** Opacité / échelle planète : invisible au départ, pleine taille vers 75 % du parcours. */
function planetRevealProgress(routePct: number, ended: boolean): number {
  if (ended) return 1;
  return Math.min(1, Math.max(0, (routePct - 10) / 65));
}

/** Max scroll : track = 300 % du viewport → au-delà de 66 % le fond défile dans le vide. */
const FUSEE_MAX_SCROLL_PCT = 66;

/** Pan horizontal pour amener la planète (≈93 % du track) dans le viewport. */
export function fuseeScrollPctForRoute(routePct: number): number {
  return Math.min(FUSEE_MAX_SCROLL_PCT, Math.round(routePct * 0.66));
}

type PlanetProps = {
  destinationLabel: string;
  destinationPlanet: FuseeDestinationPlanet;
  opacity: number;
  scale: number;
  arrived?: boolean;
};

function FuseeDestinationPlanet({
  destinationLabel,
  destinationPlanet,
  opacity,
  scale,
  arrived = false,
}: PlanetProps) {
  return (
    <span
      className={`lexigo-fusee-destination${arrived ? " lexigo-fusee-destination--arrived" : ""}`}
      role="img"
      aria-label={destinationLabel}
    >
      <span
        className={`lexigo-fusee-destination-planet lexigo-fusee-destination-planet--${destinationPlanet}${arrived ? " lexigo-fusee-destination-planet--arrived" : ""}`}
        style={arrived ? undefined : { opacity, transform: `scale(${scale})` }}
      >
        <span className="lexigo-fusee-destination-planet-view">
          <img className="lexigo-fusee-destination-planet-img" src={PLANETS_IMG} alt="" />
        </span>
      </span>
    </span>
  );
}

type FuseeVoyageStageProps = {
  decorTheme: FuseeDecorTheme;
  destinationLabel: string;
  destinationPlanet: FuseeDestinationPlanet;
  routePct: number;
  altitude: number;
  isPlaying: boolean;
  advance: boolean;
  descend: boolean;
  shake: boolean;
  energy: number;
  viewportTitle?: string | null;
  viewportTitleTone?: "won" | "lost";
};

export function FuseeVoyageStage({
  decorTheme,
  destinationLabel,
  destinationPlanet,
  routePct,
  altitude,
  isPlaying,
  advance,
  descend,
  shake,
  energy,
  viewportTitle = null,
  viewportTitleTone = "won",
}: FuseeVoyageStageProps) {
  const altitudePct = altitudeDisplayPercent(altitude);
  const cruisePct = cruiseAltitudePercent();
  const asteroidTopPct = asteroidZoneTopPercent();
  const inBelt = isInAsteroidField(altitude);
  const shipBottom = `${8 + altitudePct * 0.52}%`;
  const ended = Boolean(viewportTitle);
  const won = ended && viewportTitleTone === "won";
  const planetReveal = planetRevealProgress(routePct, ended);
  const effectiveRoutePct = ended ? 100 : routePct;
  const effectiveScrollPct = fuseeScrollPctForRoute(effectiveRoutePct);
  const trackTransform = `translateX(-${effectiveScrollPct}%)`;
  const planetScale = 0.4 + planetReveal * 0.6;
  const showPlanetOnTrack = !won && planetReveal > 0;

  return (
    <div
      className={`lexigo-fusee-voyage ${decorClassForTheme(decorTheme)}${isPlaying ? " lexigo-fusee-voyage--active" : ""}${ended ? ` lexigo-fusee-voyage--ended lexigo-fusee-voyage--${viewportTitleTone}` : ""}`}
      aria-label={viewportTitle ?? `Voyage vers ${destinationLabel}`}
    >
      <div className="lexigo-fusee-altitude-axis" aria-hidden>
        <span
          className="lexigo-fusee-altitude-cruise"
          style={{ bottom: `${cruisePct}%` }}
          title="Altitude de croisière"
        />
        <span
          className="lexigo-fusee-altitude-asteroid-line"
          style={{ bottom: `${asteroidTopPct}%` }}
          title="Champ d'astéroïdes"
        />
        <span className="lexigo-fusee-altitude-fill" style={{ height: `${altitudePct}%` }} />
        <span className="lexigo-fusee-altitude-label">Alt.</span>
      </div>

      <div
        className={`lexigo-fusee-voyage-viewport${ended ? " lexigo-fusee-voyage-viewport--ended" : ""}${won ? " lexigo-fusee-voyage-viewport--won" : ""}`}
      >
        {!ended ? (
          <div className="lexigo-fusee-voyage-energy">
            <FuseeEnergyBar percent={energy} />
            {inBelt ? (
              <span className="lexigo-fusee-voyage-energy-warn">
                Champ d&apos;astéroïdes : dégâts
              </span>
            ) : null}
          </div>
        ) : null}

        {ended ? (
          <div
            className="lexigo-fusee-voyage-layer lexigo-fusee-voyage-layer--space lexigo-fusee-voyage-layer--ended-bg"
            style={{ backgroundImage: `url(${SPACE_BG})` }}
            aria-hidden
          />
        ) : (
          <div
            className="lexigo-fusee-voyage-track"
            style={{ transform: trackTransform }}
            aria-hidden
          >
            <div
              className="lexigo-fusee-voyage-layer lexigo-fusee-voyage-layer--space"
              style={{ backgroundImage: `url(${SPACE_BG})` }}
            />
          </div>
        )}

        {!ended ? (
          <div
            className="lexigo-fusee-destination-track"
            style={{ transform: trackTransform }}
            aria-hidden={!showPlanetOnTrack}
          >
            {showPlanetOnTrack ? (
              <FuseeDestinationPlanet
                destinationLabel={destinationLabel}
                destinationPlanet={destinationPlanet}
                opacity={planetReveal}
                scale={planetScale}
              />
            ) : null}
          </div>
        ) : null}

        {won ? (
          <div className="lexigo-fusee-destination-arrived" role="img" aria-label={destinationLabel}>
            <div
              className={`lexigo-fusee-destination-planet lexigo-fusee-destination-planet--${destinationPlanet} lexigo-fusee-destination-planet--arrived`}
            >
              <div className="lexigo-fusee-destination-planet-view">
                <img className="lexigo-fusee-destination-planet-img" src={PLANETS_IMG} alt="" />
              </div>
            </div>
          </div>
        ) : null}

        <div
          className={`lexigo-fusee-asteroid-zone${inBelt ? " lexigo-fusee-asteroid-zone--active" : ""}`}
          aria-hidden
        >
          <div className="lexigo-fusee-asteroid-scroll">
            <div className="lexigo-fusee-asteroid-strip">
              <img className="lexigo-fusee-asteroids-img" src={ASTEROIDS_IMG} alt="" />
              <img className="lexigo-fusee-asteroids-img" src={ASTEROIDS_IMG} alt="" />
            </div>
          </div>
          <WarningFilled className="lexigo-fusee-asteroid-warning-icon" />
        </div>

        <div
          className={`lexigo-fusee-ship-wrap${
            won
              ? " lexigo-fusee-ship-wrap--landing"
              : `${advance ? " lexigo-fusee-ship-wrap--advance" : ""}${descend ? " lexigo-fusee-ship-wrap--descend" : ""}${shake ? " lexigo-fusee-ship-wrap--shake" : ""}${inBelt ? " lexigo-fusee-ship-wrap--belt" : ""}`
          }`}
          style={won ? undefined : { bottom: shipBottom }}
          aria-label="Vaisseau"
        >
          <span
            className={`lexigo-fusee-ship-flame${isPlaying ? " lexigo-fusee-ship-flame--on" : ""}`}
            aria-hidden
          />
          <img
            className="lexigo-fusee-ship-sprite"
            src={ROCKET_IMG}
            alt=""
            aria-hidden
          />
        </div>

        {viewportTitle ? (
          <div className="lexigo-fusee-voyage-end-banner" role="status">
            <h3 className="lexigo-fusee-voyage-end-title">{viewportTitle}</h3>
          </div>
        ) : null}
      </div>
    </div>
  );
}
