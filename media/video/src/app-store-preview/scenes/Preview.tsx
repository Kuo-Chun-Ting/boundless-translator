import type React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { t, type Lang } from "../../shared/locales";
import { GlassBackground } from "../../shared/Glass";
import { Music } from "../components/Music";
import { BrandCard } from "../../shared/Brand";
import timing from "../../shared/film-timing.json";
import { MENU_FRAMES, ScreenshotDemo } from "./ScreenshotDemo";
import { PREVIEW_FRAMES, SelectedTextDemo } from "./SelectedTextDemo";

// No opening brand card: each demo opens on its feature name, and the brand
// closes the preview.
const SELECTED_FROM = 0;
const SCREENSHOT_FROM = SELECTED_FROM + PREVIEW_FRAMES;
export const ENDING_FROM = SCREENSHOT_FROM + MENU_FRAMES;

export const previewSound = { cardSound: "sfx/kenney/card-shoo.wav", cardLead: 3 };
export const PREVIEW_TOTAL_FRAMES = ENDING_FROM + timing.endingFrames;

// Both demos share the background and music; each screenshot translation
// card plays the selected sound.
export const Preview: React.FC<{
  readonly lang?: Lang;
  readonly cardSound: string;
  readonly cardLead: number;
}> = ({ lang = "en", cardSound, cardLead }) => (
  <AbsoluteFill lang={lang}>
    <GlassBackground frames={PREVIEW_TOTAL_FRAMES} />
    <Sequence
      name="Selected text"
      from={SELECTED_FROM}
      durationInFrames={PREVIEW_FRAMES}
    >
      <SelectedTextDemo lang={lang} />
    </Sequence>
    <Sequence
      name="Screenshot"
      from={SCREENSHOT_FROM}
      durationInFrames={MENU_FRAMES}
    >
      <ScreenshotDemo lang={lang} cardSound={cardSound} cardLead={cardLead} />
    </Sequence>
    <Sequence name="Ending" from={ENDING_FROM} durationInFrames={timing.endingFrames}>
      <BrandCard tagline={t(lang, "brand_tagline")} end />
    </Sequence>
    <Music frames={PREVIEW_TOTAL_FRAMES} />
  </AbsoluteFill>
);
