import { t, type Lang } from "../shared/locales";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrandCard } from "../shared/Brand";
import { GlassBackground } from "../shared/Glass";
import { PREVIEW_TOTAL_FRAMES } from "../app-store-preview/scenes/Preview";
import { clamp } from "../shared/theme";

const ChapterCard = ({ id, lang }: { id: string; lang: Lang }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const rise = interpolate(frame, [0, 0.4 * fps], [18, 0], clamp);
  const opacity = interpolate(
    frame,
    [0, 0.4 * fps, durationInFrames - 0.3 * fps, durationInFrames],
    [0, 1, 1, 0],
    clamp,
  );

  // The original 4:2:0 overlay aligned each layer's top left to an even pixel.
  const labelStyle = (centerOffset: number): React.CSSProperties => ({
    position: "absolute",
    left: "50%",
    top: "50%",
    transform: `translate(round(down, -50%, 2px), round(down, calc(-50% + ${centerOffset + rise}px), 2px))`,
    opacity,
  });
  return (
    <AbsoluteFill>
      <Img
        src={staticFile("setup-titles/background.png")}
        style={{ width: "100%", height: "100%" }}
      />
      <Img
        src={staticFile(`media/setup/${lang}/setup-heading.png`)}
        style={labelStyle(-42)}
      />
      <Img
        src={staticFile(`media/setup/${lang}/subtitle-${id}.png`)}
        style={labelStyle(58)}
      />
    </AbsoluteFill>
  );
};

export const SetupTitle = ({ id, lang }: { id: string; lang: Lang }) => {
  const { durationInFrames } = useVideoConfig();
  if (id === "09") {
    // The setup guide originally used the final 45 frames of the App Store preview.
    const offset = PREVIEW_TOTAL_FRAMES - durationInFrames;
    return (
      <>
        <Sequence
          name="Preview background"
          from={-offset}
          durationInFrames={PREVIEW_TOTAL_FRAMES}
        >
          <GlassBackground />
        </Sequence>
        <BrandCard tagline={t(lang, "brand_tagline")} end />
      </>
    );
  }
  return <ChapterCard id={id} lang={lang} />;
};
