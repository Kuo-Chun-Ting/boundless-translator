import { Sequence } from "remotion";
import { TITLE_HOLD } from "../../app-store-preview/components/FeatureTitle";
import { PREVIEW_FRAMES } from "../../app-store-preview/scenes/SelectedTextDemo";
import { MENU_FRAMES } from "../../app-store-preview/scenes/ScreenshotDemo";
import { ENDING_FROM, PREVIEW_TOTAL_FRAMES, Preview, previewSound } from "../../app-store-preview/scenes/Preview";
import type { Lang } from "../../shared/locales";

const cuts = {
  selected: { start: TITLE_HOLD, frames: PREVIEW_FRAMES - TITLE_HOLD },
  screenshot: { start: PREVIEW_FRAMES + TITLE_HOLD, frames: MENU_FRAMES - TITLE_HOLD },
};

const endingFrames = PREVIEW_TOTAL_FRAMES - ENDING_FROM;
type Film = keyof typeof cuts;
export const excerptFrames = (film: Film) => cuts[film].frames + endingFrames;

// Both excerpts cut straight from the demo to the store ending. Keep the
// original clock on each side of the cut for the camera, music and fades.
export const PreviewExcerpt: React.FC<{ film: Film; lang?: Lang }> = ({
  film, lang = "en",
}) => {
  const { start, frames } = cuts[film];
  return (
    <>
      <Sequence name="Feature" durationInFrames={frames}>
        <Sequence from={-start}>
          <Preview lang={lang} {...previewSound} />
        </Sequence>
      </Sequence>
      <Sequence name="Brand" from={frames} durationInFrames={endingFrames}>
        <Sequence from={-ENDING_FROM}>
          <Preview lang={lang} {...previewSound} />
        </Sequence>
      </Sequence>
    </>
  );
};
