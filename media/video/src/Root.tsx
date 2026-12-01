import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./theme";
import { PREVIEW_TOTAL_FRAMES, Preview } from "./scenes/Preview";
import { FirstTimeSetup, SETUP_FRAMES } from "./setup/FirstTimeSetup";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PreviewShoo" component={Preview} defaultProps={{ cardSound: "sfx/kenney/card-shoo.wav", cardLead: 3 }} durationInFrames={PREVIEW_TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="FirstTimeSetup" component={FirstTimeSetup} durationInFrames={SETUP_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
