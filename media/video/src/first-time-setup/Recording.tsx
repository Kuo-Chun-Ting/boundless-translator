import type { Lang } from "../shared/locales";
import timeline from "./timeline.json";
import { Video } from "@remotion/media";
import {
  AbsoluteFill,
  Freeze,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

type Cue = {
  art: string;
  from: number;
  until: number;
  left: number | "center";
  top: number;
};

// Clip-local frames. Artwork text and keycaps are editable in prepare/footage/cues.json.
const cues: Record<string, Cue[]> = {
  "03": [
    { art: "select", from: 14, until: 106, left: 444, top: 284 },
    { art: "retry", from: 468, until: 543, left: 446, top: 284 },
    { art: "lookup", from: 582, until: 648, left: 960, top: 406 },
  ],
  "05": [{ art: "capture", from: 128, until: 162, left: 820, top: 302 }],
  "07": [
    { art: "capture", from: 2, until: 66, left: 812, top: 302 },
    { art: "hint", from: 141, until: 300, left: "center", top: 644 },
  ],
  "08": [
    { art: "hover", from: -3, until: 72, left: 734, top: 622 },
    { art: "drag", from: 103, until: 172, left: 452, top: 618 },
  ],
};

const artwork = (lang: Lang, name: string) => staticFile(`media/setup/${lang}/${name}.png`);

function Hint({ cue, lang }: { cue: Cue; lang: Lang }) {
  const frame = useCurrentFrame();
  const duration = cue.until - cue.from;
  const opacity = interpolate(
    frame,
    [0, 5, duration - 6, duration],
    [0, 1, 1, 0],
  );
  return (
    <Img
      src={artwork(lang, cue.art)}
      style={{
        position: "absolute",
        top: cue.top,
        opacity,
        left: cue.left === "center" ? "50%" : cue.left,
        transform:
          cue.left === "center"
            ? "translateX(round(down, -50%, 2px))"
            : undefined,
      }}
    />
  );
}

// The paragraph hold fills the difference between the live clip and its edited length.
const passage = timeline.find((part) => part.hold)!;
const holdFrom = passage.hold!.at;
const holdFrames = passage.frames - passage.hold!.sourceFrames;

const veils: Record<string, { from: number; left: number; top: number }> = {
  "03": { from: 724, left: 920, top: 484 },
  "08": { from: 281 + holdFrames, left: 686, top: 650 },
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

export function Recording({ id, lang }: { id: string; lang: Lang }) {
  const veil = veils[id];
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {id === passage.id ? (
        <>
          <Sequence durationInFrames={holdFrom}>
            <Clip id={id} />
          </Sequence>
          {holdFrames > 0 && (
            <Sequence
              from={holdFrom}
              durationInFrames={holdFrames}
              name="Hold translated passage"
            >
              <Freeze frame={0}>
                <Clip id={id} trimBefore={holdFrom - 1} />
              </Freeze>
            </Sequence>
          )}
          <Sequence from={holdFrom + holdFrames}>
            <Clip id={id} trimBefore={holdFrom} />
          </Sequence>
        </>
      ) : (
        <Clip id={id} />
      )}
      {cues[id]?.map((cue) => (
        <Sequence
          key={cue.from}
          from={cue.from}
          durationInFrames={cue.until - cue.from}
          name={cue.art}
        >
          <Hint cue={cue} lang={lang} />
        </Sequence>
      ))}
      {veil ? (
        <Sequence from={veil.from} name="Dictionary cover">
          <Img
            src={artwork(lang, `dictionary-${id}`)}
            style={{ position: "absolute", top: veil.top, left: veil.left }}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
}
