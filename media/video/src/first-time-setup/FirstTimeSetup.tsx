import { AbsoluteFill, Html5Audio, Series, staticFile } from "remotion";
import timeline from "./timeline.json";
import { Recording } from "./Recording";
import { SetupTitle } from "./Titles";

export const SETUP_FRAMES = timeline.reduce(
  (total, part) => total + part.frames,
  0,
);

export const FirstTimeSetup: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Series>
      {timeline.map(({ id, name, chapter, frames }) => (
        <Series.Sequence
          key={id}
          name={chapter ?? name}
          durationInFrames={frames}
        >
          {chapter || id === "09" ? (
            <SetupTitle id={id} />
          ) : (
            <Recording id={id} />
          )}
        </Series.Sequence>
      ))}
    </Series>
    <Html5Audio
      src={staticFile("media/setup/mix.m4a")}
      name="Music and interface sounds"
    />
  </AbsoluteFill>
);
