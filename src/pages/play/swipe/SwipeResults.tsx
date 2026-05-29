import { SWIPE_LIGHTNING_IMG, SWIPE_LOGO_IMG, SWIPE_STAR_IMG } from "./swipeAssets";
import { SwipeResultsBrains } from "./SwipeResultsBrains";
import { pctOrZero, retentionColor } from "./swipeMetrics";

type SwipeResultsProps = {
  knownCount: number;
  unknownCount: number;
  streak: number;
  xp: number;
  /** Mots uniques rencontrés (= dénominateur de la rétention 1ʳᵉ tentative). */
  firstAttemptSeen: number;
  /** Mots connus dès leur première présentation. */
  firstAttemptKnown: number;
  /** Cerveau « connu » : swipes droite sur toute la liste (sinon = knownCount). */
  brainsKnownCount?: number;
  /** Cerveau « raté » (sinon = unknownCount). */
  brainsUnknownCount?: number;
};

export function SwipeResults({
  knownCount,
  unknownCount,
  streak,
  xp,
  firstAttemptSeen,
  firstAttemptKnown,
  brainsKnownCount,
  brainsUnknownCount,
}: SwipeResultsProps) {
  const totalSwipes = knownCount + unknownCount;
  const retentionPct = pctOrZero(firstAttemptKnown, firstAttemptSeen);
  const rawAccuracyPct = pctOrZero(knownCount, totalSwipes);

  return (
    <div className="lexigo-play-swipe-results">
      <img
        src={SWIPE_LOGO_IMG}
        alt="Swipe"
        className="lexigo-play-swipe-logo lexigo-play-swipe-logo--summary"
      />
      <div className="lexigo-play-swipe-hud-strip" role="status">
        <span className="lexigo-play-swipe-hud-strip-item">
          <img
            src={SWIPE_LIGHTNING_IMG}
            alt=""
            className="lexigo-play-swipe-hud-strip-icon"
            aria-hidden
          />
          <span>Streaks: {streak}</span>
        </span>
        <span className="lexigo-play-swipe-hud-strip-item">
          <img
            src={SWIPE_STAR_IMG}
            alt=""
            className="lexigo-play-swipe-hud-strip-icon"
            aria-hidden
          />
          <span
            className={
              xp < 0 ? "lexigo-play-swipe-hud-xp lexigo-play-swipe-hud-xp--negative" : "lexigo-play-swipe-hud-xp"
            }
          >
            XP : {xp}
          </span>
        </span>
      </div>

      <div className="lexigo-play-swipe-results-metrics" role="group" aria-label="Indicateurs">
        <div className="lexigo-play-swipe-results-metric">
          <span className="lexigo-play-swipe-results-metric-label">Rétention 1ʳᵉ tentative</span>
          <span
            className="lexigo-play-swipe-results-metric-value"
            style={{ color: retentionColor(retentionPct) }}
          >
            {retentionPct}%
            <span className="lexigo-play-swipe-results-metric-sub">
              {" "}
              ({firstAttemptKnown}/{firstAttemptSeen})
            </span>
          </span>
        </div>
        <div className="lexigo-play-swipe-results-metric">
          <span className="lexigo-play-swipe-results-metric-label">Précision globale</span>
          <span
            className="lexigo-play-swipe-results-metric-value"
            style={{ color: retentionColor(rawAccuracyPct) }}
          >
            {rawAccuracyPct}%
            <span className="lexigo-play-swipe-results-metric-sub">
              {" "}
              ({knownCount}/{totalSwipes})
            </span>
          </span>
        </div>
      </div>

      <SwipeResultsBrains
        knownCount={brainsKnownCount ?? knownCount}
        unknownCount={brainsUnknownCount ?? unknownCount}
      />
    </div>
  );
}
