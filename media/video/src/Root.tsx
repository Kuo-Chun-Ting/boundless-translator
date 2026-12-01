import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./shared/theme";
import { PREVIEW_TOTAL_FRAMES, Preview } from "./app-store-preview/scenes/Preview";
import { FirstTimeSetup, SETUP_FRAMES } from "./first-time-setup/FirstTimeSetup";
import { PIN_FILM_FRAMES, PinWindowFilm } from "./website-demos/pin-window/PinWindowDemo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PreviewShoo" component={Preview} defaultProps={{ cardSound: "sfx/kenney/card-shoo.wav", cardLead: 3 }} durationInFrames={PREVIEW_TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="FirstTimeSetup" component={FirstTimeSetup} durationInFrames={SETUP_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="website-pin-window" component={PinWindowFilm} durationInFrames={PIN_FILM_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
