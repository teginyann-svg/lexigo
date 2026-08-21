import { Button } from "antd";
import { appAssetUrl } from "../../appBaseUrl";

type SpaceQuestHomeHeroProps = {
  badge: string;
  missionLabel?: string;
  onStart: () => void;
};

/** Carte hero Space Quest — Figma node 12720:1704 (900×556). */
export function SpaceQuestHomeHero({ badge, missionLabel, onStart }: SpaceQuestHomeHeroProps) {
  return (
    <section className="lexigo-space-quest-home" aria-labelledby="space-quest-home-title">
      <div className="lexigo-space-quest-home-scaler">
        <div className="lexigo-space-quest-home-card">
          <div className="lexigo-space-quest-home-bg-wrap" aria-hidden>
            <img
              className="lexigo-space-quest-home-bg"
              src={appAssetUrl("space-quest/hero-bg.png")}
              alt=""
            />
          </div>

          <div className="lexigo-space-quest-home-panel">
            <p className="lexigo-space-quest-home-badge">{badge}</p>
            <div className="lexigo-space-quest-home-texts">
              <h1 id="space-quest-home-title" className="lexigo-space-quest-home-title">
                Space Quest
              </h1>
              <p className="lexigo-space-quest-home-lead">
                Réponds aux questions pour amener ton vaisseau à bon port. Attention au carburant
                et aux crashs !
              </p>
              {missionLabel ? (
                <p className="lexigo-space-quest-home-mission">{missionLabel}</p>
              ) : null}
            </div>
            <Button type="primary" block className="lexigo-space-quest-home-cta" onClick={onStart}>
              Commencer
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
