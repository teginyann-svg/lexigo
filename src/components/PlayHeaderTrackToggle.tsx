import { Segmented } from "antd";
import { PLAY_TRACK_OPTIONS, type PlayTrack } from "../tracks";

type Props = {
  value: PlayTrack;
  onChange: (track: PlayTrack) => void;
};

export function PlayHeaderTrackToggle({ value, onChange }: Props) {
  return (
    <Segmented
      className="lexigo-play-header-track-toggle"
      size="small"
      options={PLAY_TRACK_OPTIONS.map((o) => ({ label: o.label, value: o.value }))}
      value={value}
      onChange={(v) => onChange(v as PlayTrack)}
    />
  );
}
