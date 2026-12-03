import type React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { GlassBackground } from "../../shared/Glass";
import { t, type Lang } from "../../shared/locales";
import { BrandCard } from "../../shared/Brand";
import timing from "../../shared/film-timing.json";
import { Music } from "../../app-store-preview/components/Music";

// Frame shared by every homepage feature video: the Glass background, one
// demo scene, then the brand end card with the music credit, under Easy Lemon.
// The homepage names the feature beside the video, so there is no opening title.
export const filmFrames = (sceneFrames: number) => sceneFrames + timing.endingFrames;

export const WebsiteFilm: React.FC<{
  readonly lang: Lang;
  readonly sceneFrames: number;
  readonly children: React.ReactNode;
}> = ({ lang, sceneFrames, children }) => (
  <AbsoluteFill lang={lang}>
    <GlassBackground />
    <Sequence name="Demo" durationInFrames={sceneFrames}>
      {children}
    </Sequence>
    <Sequence name="Ending" from={sceneFrames} durationInFrames={timing.endingFrames}>
      <BrandCard tagline={t(lang, "brand_tagline")} end />
    </Sequence>
    <Music />
  </AbsoluteFill>
);
