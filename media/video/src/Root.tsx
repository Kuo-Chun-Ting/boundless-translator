import "./shared/video-fonts.css";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./shared/theme";
import { PREVIEW_TOTAL_FRAMES, Preview, previewSound } from "./app-store-preview/scenes/Preview";
import { FirstTimeSetup, SETUP_FRAMES } from "./first-time-setup/FirstTimeSetup";
import { PIN_FILM_FRAMES, PinWindowFilm } from "./website-demos/pin-window/PinWindowDemo";
import { excerptFrames, PreviewExcerpt } from "./website-demos/shared/PreviewExcerpt";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PreviewShoo" component={Preview} defaultProps={{ lang: "en", ...previewSound }} durationInFrames={PREVIEW_TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="FirstTimeSetup" component={FirstTimeSetup} defaultProps={{ lang: "en" }} durationInFrames={SETUP_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="website-selected" component={PreviewExcerpt} defaultProps={{ film: "selected", lang: "en" }} durationInFrames={excerptFrames("selected")} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="website-screenshot" component={PreviewExcerpt} defaultProps={{ film: "screenshot", lang: "en" }} durationInFrames={excerptFrames("screenshot")} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="website-pin-window" component={PinWindowFilm} defaultProps={{ lang: "en" }} durationInFrames={PIN_FILM_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
