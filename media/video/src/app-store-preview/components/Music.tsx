import { Audio } from "@remotion/media";
import type React from "react";
import { interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Easy Lemon under the interface sounds; its peaks stay well below theirs.
const MUSIC_VOLUME = 0.25;

export const Music: React.FC<{ readonly frames?: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const total = frames ?? durationInFrames;
  return (
    <Audio
      name="Music: Easy Lemon"
      src={staticFile("audio/easy-lemon.mp3")}
      durationInFrames={total}
      volume={
        MUSIC_VOLUME *
        interpolate(frame, [0, 0.6 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
        interpolate(frame, [total - 1.5 * fps, total], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
  );
};
