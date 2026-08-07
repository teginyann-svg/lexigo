import { Link } from "react-router-dom";
import { Button, Typography } from "antd";
import { vocabGamePath, vocabGamesByCategory, type VocabPlayModeKey } from "../gameCatalog";
import type { PlayTrack } from "../tracks";

type Props = {
  listId: string;
  onNavigate?: () => void;
  /** Filière transmise au jeu (Défi / Swipe) via ?track= */
  playTrack?: PlayTrack | null;
  /** Mode mis en avant (bouton primary). Défaut : WordChest (tester). */
  primaryMode?: VocabPlayModeKey;
  className?: string;
};

export function VocabGameModePicker({
  listId,
  onNavigate,
  playTrack = null,
  primaryMode = "defi",
  className,
}: Props) {
  const sections = vocabGamesByCategory();

  return (
    <div
      className={className}
      style={{ display: "flex", flexDirection: "column", gap: 16 }}
    >
      {sections.map((section) => (
        <section key={section.category} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Typography.Text type="secondary" style={{ fontSize: 12, fontWeight: 600 }}>
            {section.label}
          </Typography.Text>
          {section.games.map((game) => (
            <Link
              key={game.key}
              to={vocabGamePath(listId, game.key, playTrack)}
              onClick={onNavigate}
            >
              <Button
                type={game.key === primaryMode ? "primary" : "default"}
                block
                size="large"
              >
                {game.label}
              </Button>
            </Link>
          ))}
        </section>
      ))}
    </div>
  );
}
