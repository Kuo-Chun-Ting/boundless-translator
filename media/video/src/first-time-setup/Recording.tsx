import type { Lang } from "../shared/locales";
import timeline from "./timeline.json";
import { Video } from "@remotion/media";
import { AbsoluteFill, Freeze, Img, Sequence, staticFile } from "remotion";

const artwork = (lang: Lang, name: string) => staticFile(`media/setup/${lang}/${name}.png`);

type Hold = { at: number; frames: number };

// A hold freezes the frame before source frame `at` so the current step's subtitle stays
// readable. Times here, in steps.json and in the audio cue sheet are source frames.
const holdsOf = (id: string): Hold[] =>
  timeline.find((part) => part.id === id)?.holds ?? [];

const outputFrame = (id: string, source: number) =>
  source + holdsOf(id).reduce((sum, hold) => sum + (source >= hold.at ? hold.frames : 0), 0);

// Source frames where the dictionary cover appears.
const veils: Record<string, { from: number; left: number; top: number }> = {
  "03": { from: 724, left: 920, top: 484 },
  "08": { from: 281, left: 686, top: 650 },
};

function Clip({ id, trimBefore = 0 }: { id: string; trimBefore?: number }) {
  return (
    <Video
      src={staticFile(`media/setup/${id}.mp4`)}
      muted
      trimBefore={trimBefore}
      style={{ width: 1920, height: 1080 }}
    />
  );
}

function HeldClip({ id }: { id: string }) {
  const holds = holdsOf(id);
  const frames = timeline.find((part) => part.id === id)!.frames;
  const sourceFrames = frames - holds.reduce((sum, hold) => sum + hold.frames, 0);
  const pieces = [];
  let source = 0;
  for (const hold of holds) {
    pieces.push(
      <Sequence key={`play-${source}`} from={outputFrame(id, source)} durationInFrames={hold.at - source}>
        <Clip id={id} trimBefore={source} />
      </Sequence>,
      <Sequence
        key={`hold-${hold.at}`}
        from={outputFrame(id, hold.at) - hold.frames}
        durationInFrames={hold.frames}
        name="Hold"
      >
        <Freeze frame={0}>
          <Clip id={id} trimBefore={hold.at - 1} />
        </Freeze>
      </Sequence>,
    );
    source = hold.at;
  }
  if (source < sourceFrames) {
    pieces.push(
      <Sequence key={`play-${source}`} from={outputFrame(id, source)}>
        <Clip id={id} trimBefore={source} />
      </Sequence>,
    );
  }
  return <>{pieces}</>;
}

export function Recording({ id, lang }: { id: string; lang: Lang }) {
  const veil = veils[id];
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <HeldClip id={id} />
      {veil ? (
        <Sequence from={outputFrame(id, veil.from)} name="Dictionary cover">
          <Img
            src={artwork(lang, `dictionary-${id}`)}
            style={{ position: "absolute", top: veil.top, left: veil.left }}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
}
