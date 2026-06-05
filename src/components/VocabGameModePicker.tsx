import { Link } from "react-router-dom";
import { Button, Typography } from "antd";
import { vocabGamePath, vocabGamesByCategory, type VocabPlayModeKey } from "../gameCatalog";

type Props = {
  listId: string;
  onNavigate?: () => void;
  /** Mode mis en avant (bouton primary). Défaut : WordChest (tester). */
  primaryMode?: VocabPlayModeKey;
  className?: string;
};

export function VocabGameModePicker({
  listId,
  onNavigate,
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
              to={vocabGamePath(listId, game.key)}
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
