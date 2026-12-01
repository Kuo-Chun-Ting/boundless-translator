import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./shared/theme";
import { PREVIEW_TOTAL_FRAMES, Preview } from "./app-store-preview/scenes/Preview";
import { FirstTimeSetup, SETUP_FRAMES } from "./first-time-setup/FirstTimeSetup";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PreviewShoo" component={Preview} defaultProps={{ cardSound: "sfx/kenney/card-shoo.wav", cardLead: 3 }} durationInFrames={PREVIEW_TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="FirstTimeSetup" component={FirstTimeSetup} durationInFrames={SETUP_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
