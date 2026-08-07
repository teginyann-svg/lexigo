import { Card, Flex, Segmented, Typography } from "antd";
import { PLAY_TRACK_OPTIONS, type PlayTrack } from "../tracks";

type Props = {
  value: PlayTrack | null;
  onChange: (track: PlayTrack) => void;
  /** Plein écran au premier accès ; compact dans le catalogue. */
  variant?: "screen" | "compact";
};

export function ChildTrackSelector({ value, onChange, variant = "compact" }: Props) {
  if (variant === "screen") {
    return (
      <Card className="lexigo-card" style={{ maxWidth: 420, margin: "0 auto" }}>
        <Flex vertical gap={16} align="center">
          <Typography.Title level={3} style={{ margin: 0, textAlign: "center" }}>
            Tu es en VG1, VG2 ou VP ?
          </Typography.Title>
          <Typography.Text type="secondary" style={{ textAlign: "center" }}>
            On affichera les mots adaptés à ta filière. Tu pourras changer plus tard.
          </Typography.Text>
          <Flex gap={12} wrap justify="center" style={{ width: "100%" }}>
            {PLAY_TRACK_OPTIONS.map((opt) => (
              <Card
                key={opt.value}
                hoverable
                role="button"
                tabIndex={0}
                onClick={() => onChange(opt.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") onChange(opt.value);
                }}
                style={{
                  flex: "1 1 140px",
                  minWidth: 140,
                  textAlign: "center",
                  borderColor: value === opt.value ? "#1668DC" : undefined,
                }}
              >
                <Typography.Text strong style={{ fontSize: 18 }}>
                  {opt.label}
                </Typography.Text>
              </Card>
            ))}
          </Flex>
        </Flex>
      </Card>
    );
  }

  return (
    <Flex align="center" gap={8} wrap>
      <Typography.Text type="secondary">Filière</Typography.Text>
      <Segmented
        options={PLAY_TRACK_OPTIONS.map((o) => ({ label: o.label, value: o.value }))}
        value={value ?? undefined}
        onChange={(v) => onChange(v as PlayTrack)}
      />
    </Flex>
  );
}
