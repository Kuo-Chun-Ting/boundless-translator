import { AbsoluteFill, Html5Audio, Series, staticFile } from "remotion";
import { t, type Lang } from "../shared/locales";
import timeline from "./timeline.json";
import { Recording } from "./Recording";
import { SetupTitle } from "./Titles";

export const SETUP_FRAMES = timeline.reduce(
  (total, part) => total + part.frames,
  0,
);

export const FirstTimeSetup: React.FC<{ lang?: Lang }> = ({ lang = "en" }) => (
  <AbsoluteFill lang={lang} style={{ backgroundColor: "black" }}>
    <Series>
      {timeline.map(({ id, name, chapter, frames }) => (
        <Series.Sequence
          key={id}
          name={chapter ? t(lang, chapter as Parameters<typeof t>[1]) : name}
          durationInFrames={frames}
        >
          {chapter || id === "09" ? (
            <SetupTitle id={id} lang={lang} />
          ) : (
            <Recording id={id} lang={lang} />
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
