"""Prepare and render the support film. Publish only a completed, new file."""
import argparse
import fcntl
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from setup_steps import subtitles

PROJECT = Path(__file__).resolve().parent
SETUP = PROJECT / "src/first-time-setup"
DESTINATION = PROJECT.parent / "assets/recording"


def load_locales():
    locales = {
        path.stem: json.loads(path.read_text())
        for path in (PROJECT / "src/shared/locales").glob("*.json")
    }
    for lang, strings in locales.items():
        for key in locales["en"]:
            value = strings.get(key)
            if not isinstance(value, str) or not value.strip():
                raise ValueError(f"Missing video translation: {lang}/{key}")
        unknown = strings.keys() - locales["en"].keys()
        if unknown:
            raise ValueError(f"Unknown video translations in {lang}: {', '.join(sorted(unknown))}")
    return locales


def chapter_metadata(parts, strings):
    chapters = []
    cursor = 0
    for part in parts:
        if "chapter" in part:
            chapters.append((cursor, strings[part["chapter"]]))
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
        holds = part.get("holds", [])
        expected = part["frames"] - sum(hold["frames"] for hold in holds)
        if actual != expected:
            raise ValueError(f"{proxy.name} contains {actual} frames; the timeline expects {expected}.")
        # A hold may sit after the last frame to freeze it, but not before the first.
        if any(not 0 < hold["at"] <= actual or hold["frames"] <= 0 for hold in holds):
            raise ValueError(f"Invalid hold in scene {part['id']}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("filename", nargs="?")
    locales = load_locales()
    parser.add_argument("--lang", choices=sorted(locales),
                        help="Write the film and poster into out/localized for this language.")
    parser.add_argument("--prepare-only", action="store_true")
    args = parser.parse_args()
    lang = args.lang or "en"
    dest = PROJECT / "out/localized" if args.lang else DESTINATION
    suffix = "" if lang == "en" else "-" + lang.lower()
    filename = args.filename or (f"first-time-setup{suffix}.mp4" if args.lang else "first-time-setup-remotion.mp4")
    if Path(filename).name != filename or not filename.endswith(".mp4"):
        parser.error("Pass an MP4 filename without a directory.")
    output = dest / filename
    poster = output.with_suffix(".jpg") if args.lang else None
    # Languages with step captions get a WebVTT file beside the film.
    track = output.with_suffix(".vtt") if (SETUP / "captions" / f"{lang}.json").exists() else None
    if not args.prepare_only and (output == DESTINATION / "first-time-setup.mp4" or output.exists()
                                  or (poster and poster.exists()) or (track and track.exists())):
        parser.error(f"Choose a new filename. {output} or its poster is reserved or already exists.")
    timeline = json.loads((SETUP / "timeline.json").read_text())
    (PROJECT / "out").mkdir(exist_ok=True)
    with (PROJECT / "out/.setup-prepare.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        for folder in ("footage", "titles", "audio"):
            subprocess.run([sys.executable, SETUP / "prepare" / folder / "prepare.py"], cwd=PROJECT, check=True)
        check_recording_lengths(timeline)
    if args.prepare_only:
        return

    # Check reading time before the long render.
    captions = subtitles(lang) if track else None
    dest.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix=".setup-render-", dir=dest) as directory:
        work = Path(directory)
        chapters = work / "chapters.txt"
        chapters.write_text(chapter_metadata(timeline, locales[lang]))
        video = work / "video.mp4"
        subprocess.run([
            PROJECT / "node_modules/.bin/remotion", "render", "src/index.ts", "FirstTimeSetup",
            video, "--props=" + json.dumps({"lang": lang}), "--muted", "--image-format=png", "--color-space=bt709", "--crf=14", "--concurrency=3",
        ], cwd=PROJECT, check=True)
        candidate = work / "complete.mp4"
        subprocess.run([
            "ffmpeg", "-v", "error", "-n", "-i", video, "-i", PROJECT / "public/media/setup/mix.m4a",
            "-f", "ffmetadata", "-i", chapters, "-map", "0:v:0", "-map", "1:a:0", "-map_chapters", "2",
            # Match the approved film's sRGB display curve in ColorSync/QuickTime.
            "-c", "copy", "-bsf:v", "h264_metadata=transfer_characteristics=13",
            "-color_trc", "iec61966-2-1", "-movflags", "+faststart", candidate,
        ], check=True)
        still = work / "poster.jpg"
        if poster:
            subprocess.run([
                "ffmpeg", "-v", "error", "-i", candidate, "-vf", "select=eq(n\\,30),scale=1280:720",
                "-frames:v", "1", "-q:v", "3", still,
            ], check=True)
        if track:
            (work / "captions.vtt").write_text(captions)
        # Each link is atomic and fails if another render created the same name. If one fails,
        # remove what this run already published so the same filename can be retried.
        published = []
        try:
            for source, target in ((candidate, output), (work / "captions.vtt", track), (still, poster)):
                if target:
                    os.link(source, target)
                    published.append(target)
        except OSError:
            for target in published:
                target.unlink()
            raise
    print(output)


if __name__ == "__main__":
    main()
