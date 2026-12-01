"""Prepare and render the support film. Publish only a completed, new file."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

PROJECT = Path(__file__).resolve().parent
SETUP = PROJECT / "src/first-time-setup"
DESTINATION = PROJECT.parent / "assets/recording"


def chapter_metadata(parts):
    chapters = []
    cursor = 0
    for part in parts:
        if "chapter" in part:
            chapters.append((cursor, part["chapter"]))
        cursor += part["frames"]
    lines = [";FFMETADATA1"]
    for (start, name), end in zip(chapters, [n for n, _ in chapters[1:]] + [cursor]):
        lines.extend(["[CHAPTER]", "TIMEBASE=1/30", f"START={start}", f"END={end}", f"title={name}"])
    return "\n".join(lines) + "\n"


def check_recording_lengths(parts):
    for part in parts:
        if "chapter" in part or part["id"] == "09":
            continue
        proxy = PROJECT / "public/media/setup" / (part["id"] + ".mp4")
        actual = int(subprocess.check_output([
            "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
            "stream=nb_frames", "-of", "csv=p=0", proxy,
        ]))
        hold = part.get("hold")
        expected = hold["sourceFrames"] if hold else part["frames"]
        if actual != expected:
            raise ValueError(f"{proxy.name} contains {actual} frames; the timeline expects {expected}.")
        if hold and (not 0 < hold["at"] < actual or part["frames"] < actual):
            raise ValueError(f"Invalid hold in scene {part['id']}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("filename", nargs="?", default="first-time-setup-remotion.mp4")
    parser.add_argument("--prepare-only", action="store_true")
    args = parser.parse_args()
    if Path(args.filename).name != args.filename or not args.filename.endswith(".mp4"):
        parser.error("Pass an MP4 filename without a directory.")
    output = DESTINATION / args.filename
    if not args.prepare_only and (args.filename == "first-time-setup.mp4" or output.exists()):
        parser.error(f"Choose a new filename. {output} is reserved or already exists.")
    for folder in ("footage", "titles", "audio"):
        subprocess.run([sys.executable, SETUP / "prepare" / folder / "prepare.py"], cwd=PROJECT, check=True)
    timeline = json.loads((SETUP / "timeline.json").read_text())
    check_recording_lengths(timeline)
    if args.prepare_only:
        return

    with TemporaryDirectory(prefix=".setup-render-", dir=DESTINATION) as directory:
        work = Path(directory)
        chapters = work / "chapters.txt"
        chapters.write_text(chapter_metadata(timeline))
        video = work / "video.mp4"
        subprocess.run([
            PROJECT / "node_modules/.bin/remotion", "render", "src/index.ts", "FirstTimeSetup",
            video, "--muted", "--image-format=png", "--color-space=bt709", "--crf=14", "--concurrency=3",
        ], cwd=PROJECT, check=True)
        candidate = work / "complete.mp4"
        subprocess.run([
            "ffmpeg", "-v", "error", "-n", "-i", video, "-i", PROJECT / "public/media/setup/mix.m4a",
            "-f", "ffmetadata", "-i", chapters, "-map", "0:v:0", "-map", "1:a:0", "-map_chapters", "2",
            # Match the approved film's sRGB display curve in ColorSync/QuickTime.
            "-c", "copy", "-bsf:v", "h264_metadata=transfer_characteristics=13",
            "-color_trc", "iec61966-2-1", "-movflags", "+faststart", candidate,
        ], check=True)
        os.link(candidate, output)  # Atomic and fails if another render created the same name.
    print(output)


if __name__ == "__main__":
    main()
