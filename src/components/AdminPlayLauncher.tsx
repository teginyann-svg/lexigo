import { useState } from "react";
import { Button, Modal, Radio, Space, Typography } from "antd";
import { VocabGameModePicker } from "./VocabGameModePicker";
import { setAdminPlayTrack } from "../auth/adminPlayTrackStorage";
import { PLAY_TRACK_OPTIONS, type PlayTrack } from "../tracks";

type TrackChoice = PlayTrack | "all";

type Props = {
  listId: string;
  listTitle: string;
  open: boolean;
  onClose: () => void;
};

export function AdminPlayLauncher({ listId, listTitle, open, onClose }: Props) {
  const [trackChoice, setTrackChoice] = useState<TrackChoice>("all");
  const [step, setStep] = useState<"track" | "mode">("track");

  const handleClose = () => {
    setStep("track");
    setTrackChoice("all");
    onClose();
  };

  const confirmTrack = () => {
    setAdminPlayTrack(trackChoice === "all" ? null : trackChoice);
    setStep("mode");
  };

  return (
    <Modal
      title={step === "track" ? `Jouer — ${listTitle || "liste"}` : "Choisir un mode"}
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnClose
    >
      {step === "track" ? (
        <Space direction="vertical" size={16} style={{ display: "flex", width: "100%" }}>
          <Typography.Text type="secondary">
            Filière pour filtrer les mots (VG1, VG2, VP). « Toutes » = aucun filtre.
          </Typography.Text>
          <Radio.Group
            value={trackChoice}
            onChange={(e) => setTrackChoice(e.target.value as TrackChoice)}
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
          >
            <Radio value="all">Toutes les filières</Radio>
            {PLAY_TRACK_OPTIONS.map((opt) => (
              <Radio key={opt.value} value={opt.value}>
                {opt.label} seulement
              </Radio>
            ))}
          </Radio.Group>
          <Button type="primary" block onClick={confirmTrack}>
            Continuer
          </Button>
        </Space>
      ) : (
        <VocabGameModePicker
          listId={listId}
          playTrack={trackChoice === "all" ? null : trackChoice}
          onNavigate={handleClose}
        />
      )}
    </Modal>
  );
}
