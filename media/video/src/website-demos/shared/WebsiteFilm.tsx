import type React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { GlassBackground } from "../../shared/Glass";
import { BrandCard } from "../../shared/Brand";
import { Music } from "../../app-store-preview/components/Music";

// Frame shared by every homepage feature video: the Glass background, one
// demo scene, then the brand end card with the music credit, under Easy Lemon.
// The homepage names the feature beside the video, so there is no opening title.
const ENDING = 45;

export const filmFrames = (sceneFrames: number) => sceneFrames + ENDING;

export const WebsiteFilm: React.FC<{
  readonly sceneFrames: number;
  readonly children: React.ReactNode;
}> = ({ sceneFrames, children }) => (
  <AbsoluteFill>
    <GlassBackground />
    <Sequence name="Demo" durationInFrames={sceneFrames}>
      {children}
    </Sequence>
    <Sequence name="Ending" from={sceneFrames} durationInFrames={ENDING}>
      <BrandCard tagline="Translate in any app or website." end />
    </Sequence>
    <Music />
  </AbsoluteFill>
);
