import { Audio } from "@remotion/media";
import type React from "react";
import { staticFile } from "remotion";
import { t, type Lang } from "../../shared/locales";
import { SceneFade } from "../../shared/Glass";
import { STAGE } from "../../shared/theme";
import { outFrame, Stage } from "../../app-store-preview/timeline/Stage";
import { type CamPos, timeline } from "../../app-store-preview/timeline/beats";
import { holdFor } from "../../app-store-preview/timeline/read";
import { GoldCard, GoldClick, GoldTarget } from "../../app-store-preview/components/Cues";
import { filmFrames, WebsiteFilm } from "../shared/WebsiteFilm";

// assets/recording/pin window.mov as media/pin-window.mp4 (30 fps). Source
// events (frames):
//   55–75 drag-select the sentence · 95 ⌘⇧1 · 98 translation window opens
//   120 translation shown · 146 click the pin (blue at 147)
//   170–180 swipe to the Safari desktop; the pinned window stays on top
//   212–220 swipe back to Preview · 264 click the pin again (grey at 269)
//   285 click outside the window, which closes it
// The window sits at x 1234–2354, y 472–974 for the whole recording.
// The film starts once the translation is shown: selecting and the shortcut
// are the selected-text video's job, so this one only shows pinning.
// The whole page, inset past the recorded window border, as in the
// selected-text demo; it also hides the menu bar.
const PAGE: CamPos = {
  x: 1512,
  y: 70 + (STAGE.h * 3008) / (2 * STAGE.w),
  w: 3008,
};
// The whole translation window, room above it for the cues, the pin and the
// spot clicked outside it (x 900–2520).
const WINDOW: CamPos = { x: 1710, y: 690, w: 1620 };

// Same rules as the selected-text demo: every cue gets the reading time of
// read.ts on a still frame before its action, counting the frames the next
// segments play before the action, and only pointer travel is sped up.
const T = timeline(WINDOW, [
  { at: 121, dur: 12, freeze: true }, // the window settles in before any cue
  // The pin cue reads while the pointer travels to the pin.
  { id: "card-pin", at: 121, dur: holdFor(t("en", "pin_window"), 0, 15), freeze: true },
  { id: "to-pin", at: 121, dur: 10, rate: 2 },
  { id: "pin", at: 141, dur: 11 }, // click at 146
  // Pull back to the whole screen, so the change of app is clear.
  { at: 152, dur: 16, move: PAGE },
  { id: "card-switch", at: 168, dur: holdFor(t("en", "switch_apps"), 0, 2), freeze: true },
  { id: "switch", at: 168, dur: 54 }, // to Safari and back; swipe starts at 170
  { id: "to-unpin", at: 222, dur: 22, rate: 1.5, move: WINDOW },
  { id: "card-unpin", at: 255, dur: holdFor(t("en", "unpin_to_close"), 0, 9), freeze: true },
  { id: "unpin", at: 255, dur: 16 }, // click at 264
  { id: "away", at: 271, dur: 17 }, // click outside at 285
  { at: 288, dur: 24, freeze: true }, // the window has closed
]);

export const PIN_FRAMES = T.total;
export const PIN_FILM_FRAMES = filmFrames(PIN_FRAMES);

const PIN_AT = { x: 2302, y: 512 };
const AWAY = { x: 2462, y: 466 };
// The top edge of the window, for cues placed above it.
const WINDOW_TOP = { x: 1794, y: 472 };

export const PinWindowDemo: React.FC<{ readonly lang?: Lang }> = ({ lang = "en" }) => {
  const { start } = T;
  const PIN_CLICK = outFrame(T.segments, 146);
  const SWIPE = outFrame(T.segments, 170);
  const UNPIN_CLICK = outFrame(T.segments, 264);
  const AWAY_CLICK = outFrame(T.segments, 285);
  return (
    <SceneFade fadeIn={8} fadeOut={6}>
      <Stage
        src="pin-window"
        segments={T.segments}
        cams={T.cams}
        stage={STAGE}
        overlay={(view) => (
          <>
            <GoldCard view={view} anchor={{ x: PIN_AT.x, y: 488 }} side="above" from={start("card-pin")} to={PIN_CLICK + 8} title={t(lang, "pin_window")} />
            <GoldTarget view={view} at={PIN_AT} from={start("card-pin")} to={PIN_CLICK} />
            <GoldClick view={view} at={PIN_AT} frame={PIN_CLICK} />

            <GoldCard view={view} anchor={WINDOW_TOP} side="above" from={start("card-switch")} to={SWIPE} title={t(lang, "switch_apps")} />

            <GoldCard view={view} anchor={{ x: PIN_AT.x, y: 488 }} side="above" from={start("card-unpin")} to={AWAY_CLICK} title={t(lang, "unpin_to_close")} />
            <GoldTarget view={view} at={PIN_AT} from={start("card-unpin")} to={UNPIN_CLICK} />
            <GoldClick view={view} at={PIN_AT} frame={UNPIN_CLICK} />
            <GoldClick view={view} at={AWAY} frame={AWAY_CLICK} />
          </>
        )}
      />
      <Audio name="Click pin" from={PIN_CLICK} src={staticFile("sfx/ui/click.wav")} volume={0.282} />
      <Audio name="Click unpin" from={UNPIN_CLICK} src={staticFile("sfx/ui/click.wav")} volume={0.282} />
      <Audio name="Click away" from={AWAY_CLICK} src={staticFile("sfx/ui/click.wav")} volume={0.282} />
    </SceneFade>
  );
};

export const PinWindowFilm: React.FC<{ readonly lang?: Lang }> = ({ lang = "en" }) => (
  <WebsiteFilm lang={lang} sceneFrames={PIN_FRAMES}>
    <PinWindowDemo lang={lang} />
  </WebsiteFilm>
);
