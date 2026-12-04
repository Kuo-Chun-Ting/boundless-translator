from __future__ import annotations

import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import Iterator, NamedTuple


SETUP = Path(__file__).resolve().parents[2]
VIDEO = SETUP.parents[1]
PUBLIC = VIDEO / "public"
FPS = 30


class Sound(NamedTuple):
    start_ms: int
    file: str
    volume: float


def sounds_for_part(
    start_frame: int, frames: int, cues: dict[str, list[int]], holds: list[dict]
) -> Iterator[Sound]:
    # Cue times are on the source recording; each earlier hold delays them.
    def delay(source_frame):
        return sum(hold["frames"] for hold in holds if source_frame >= hold["at"])

    def output_frame(source_frame):
        return source_frame + delay(source_frame)

    def output_ms(source_ms):
        return source_ms + round(delay(source_ms * FPS / 1000) * 1000 / FPS)

    start_ms = round(start_frame * 1000 / FPS)
    for ms in map(output_ms, cues.get("shortcutMs", [])):
        if ms < frames * 1000 / FPS:
            for index, gain in enumerate((0.375, 0.350, 0.375)):
                yield Sound(start_ms + ms + 55 * index, f"ui/key-{index + 1}.wav", gain)
    for ms in map(output_ms, cues.get("shutterMs", [])):
        if ms < frames * 1000 / FPS:
            yield Sound(start_ms + ms, "ui/shutter-cc0.wav", 0.224)
    for source in cues.get("cardFrames", []):
        frame = output_frame(source)
        if frame < frames:
            # The transient in this recording comes 100 ms after its onset.
            yield Sound(round((start_frame + frame) * 1000 / FPS) - 100, "kenney/card-shoo.wav", 0.767)
    for source in cues.get("clickFrames", []):
        frame = output_frame(source)
        if frame < frames:
            yield Sound(round((start_frame + frame) * 1000 / FPS), "ui/click.wav", 0.282)


def render_mix(sounds: list[Sound], duration: float, destination: Path) -> None:
    inputs = ["-stream_loop", "-1", "-i", str(PUBLIC / "audio/easy-lemon.mp3")]
    filters = [
        "[0:a]aresample=48000,volume=0.25,afade=t=in:d=0.6,"
        f"afade=t=out:st={max(0, duration - 1.5)}:d=1.5[music]"
    ]
    labels = ["[music]"]
    for index, sound in enumerate(sounds, start=1):
        inputs.extend(["-i", str(PUBLIC / "sfx" / sound.file)])
        label = f"[sound{index}]"
        filters.append(
            f"[{index}:a]aresample=48000,volume={sound.volume},"
            f"adelay={sound.start_ms}:all=1{label}"
        )
        labels.append(label)
    filters.append(
        f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0,"
        "alimiter=limit=0.97:level=0[mix]"
    )
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *inputs,
        "-filter_complex", ";".join(filters), "-map", "[mix]", "-c:a", "aac",
        "-b:a", "256k", "-ar", "48000", "-t", str(duration),
        "-movflags", "+faststart", str(destination),
    ], check=True)


def main() -> None:
    parts = json.loads((SETUP / "timeline.json").read_text())
    cue_sheet = json.loads(Path(__file__).with_name("cues.json").read_text())
    sounds = []
    start = 0
    for part in parts:
        frames = part["frames"]
        sounds.extend(sounds_for_part(start, frames, cue_sheet.get(part["id"], {}), part.get("holds", [])))
        start += frames

    destination = PUBLIC / "media/setup/mix.m4a"
    destination.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix=".setup-audio-", dir=VIDEO) as temp:
        mix = Path(temp) / destination.name
        render_mix(sounds, start / FPS, mix)
        mix.replace(destination)
    print(f"Wrote {destination} ({start} frames, {len(sounds)} sound effects)")


if __name__ == "__main__":
    main()
