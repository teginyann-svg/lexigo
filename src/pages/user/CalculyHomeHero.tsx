import { Button } from "antd";

type CalculyHomeHeroProps = {
  badge: string;
  onStart: () => void;
};

/** Carte hero Calculy — Figma decor 12726:1371 (897×~528, flex gauche/droite). */
export function CalculyHomeHero({ badge, onStart }: CalculyHomeHeroProps) {
  return (
    <section className="lexigo-calculy-home" aria-labelledby="calculy-home-title">
      <div className="lexigo-calculy-home-scaler">
        <div className="lexigo-calculy-home-card">
          <div className="lexigo-calculy-home-bg-wrap" aria-hidden>
            <img className="lexigo-calculy-home-bg" src="/calculy/hero-bg.png" alt="" />
          </div>

          <div className="lexigo-calculy-home-layout">
            <div className="lexigo-calculy-home-panel">
              <div className="lexigo-calculy-home-texts">
                <h1 id="calculy-home-title" className="lexigo-calculy-home-title">
                  Calculy
                </h1>
                <p className="lexigo-calculy-home-lead">
                  Calculy, notre robot multiplicateur ne se sent pas bien... Aide-nous à le
                  réparer !
                </p>
              </div>
              <Button type="primary" block className="lexigo-calculy-home-cta" onClick={onStart}>
                Commencer
              </Button>
            </div>

            <div className="lexigo-calculy-home-aside">
              <p className="lexigo-calculy-home-badge">{badge}</p>
              <img
                className="lexigo-calculy-home-robot"
                src="/calculy/robot.png"
                alt=""
                aria-hidden
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
