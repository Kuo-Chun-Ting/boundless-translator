"""Prepare the six silent redacted recordings and dictionary artwork for Remotion."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import subprocess
import tempfile
import sys

sys.dont_write_bytecode = True
from masks import accessibility_masks, language_masks, screen_recording_masks

HERE = Path(__file__).resolve().parent
SETUP = HERE.parent.parent
VIDEO = SETUP.parents[1]
MEDIA = VIDEO.parent
LOCALES = VIDEO / "src/shared/locales"
RAW = MEDIA / "assets/recording"
OUTPUT = VIDEO / "public/media/setup"
SCREEN = "screenshot translation permission setting.mov"

# The final live frame of 08 is limited by the decoded input, as in the published edit.
CLIPS = [
    ("01", "language setting.mov", 0, 10.02, language_masks()),
    ("03", "selected translation permission setting.mov", 0, 26.43, accessibility_masks()),
    ("05", SCREEN, 4.05, 12.5, screen_recording_masks(25.6)),
    ("06", SCREEN, 13.3, 25.8, screen_recording_masks(25.16)),
    ("07", SCREEN, 25.8, 35.85, screen_recording_masks(25.6)),
    ("08", SCREEN, 42.05, 53.65, screen_recording_masks(25.6)),
]


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", *map(str, args)], check=True)


def prepare_clip(clip):
    name, source, start, end, masks = clip
    dest = OUTPUT / f"{name}.mp4"
    dependencies = [RAW / source, HERE / "masks.py", Path(__file__)]
    if dest.exists() and all(dest.stat().st_mtime > dep.stat().st_mtime for dep in dependencies):
        return
    graph = (
        "[0:v]fps=30,scale=1662:1080,setsar=1,split=2[clean][small];"
        "[small]gblur=sigma=5,scale=290:188:flags=area,scale=1662:1080:flags=neighbor[px];"
        "color=black:size=1662x1080:rate=30,format=gray"
    )
    for x, y, width, height, first, last, color in masks:
        if last < start or first > end:
            continue
        graph += (
            f",drawbox=x={round(x * 1.662)}:y={round(y * 1.662)}:"
            f"w={round(width * 1.662)}:h={round(height * 1.662)}:color={color}:t=fill:"
            f"enable='between(t,{first - start:.3f},{last - start:.3f})'"
        )
    graph += (
        "[mask];[px][mask]alphamerge[redact];"
        "[clean][redact]overlay=shortest=1,pad=1920:1080:(ow-iw)/2:0:black[v]"
    )
    with tempfile.TemporaryDirectory(prefix=".setup-clip-", dir=VIDEO) as work:
        staged = Path(work) / dest.name
        ffmpeg("-ss", start, "-i", RAW / source, "-filter_complex_threads", 2,
               "-filter_complex", graph, "-map", "[v]", "-t", round(end - start, 4),
               "-an", "-c:v", "libx264", "-preset", "veryfast", "-threads", 3, "-crf", 16,
               "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709",
               "-colorspace", "bt709", staged)
        # The VFR input can put the first 30 fps frame slightly after the trim
        # boundary. Preserve the exact selected frames, then start the proxy at zero
        # so Studio, Chromium and the final mux agree on clip-local frame numbers.
        if name in ("05", "08"):
            zero_based = Path(work) / "zero-based.mp4"
            ffmpeg("-i", staged, "-c:v", "copy", "-an", zero_based)
            staged = zero_based
        staged.replace(dest)
    print(f"Prepared {dest.name}", flush=True)


def prepare_artwork(work):
    cue_file = HERE / "cues.json"
    renderer = HERE / "CueArtwork.swift"
    cues = json.loads(cue_file.read_text())
    # These assets control the preview still sampled for the two dictionary covers.
    preview_sources = [VIDEO / "src/Root.tsx", VIDEO / "public/media/preview-selected.mp4"]
    for folder in ("app-store-preview", "shared"):
        preview_sources.extend(p for p in (VIDEO / "src" / folder).rglob("*") if p.is_file())
    cue_renderer = work / "render-cue"
    for locale in sorted(LOCALES.glob("*.json")):
        lang = locale.stem
        dest = OUTPUT / lang
        dest.mkdir(exist_ok=True)
        strings = json.loads(locale.read_text())
        latest = max(p.stat().st_mtime for p in (cue_file, renderer, locale, Path(__file__)))
        if any(not (dest / f"{name}.png").exists() or
               (dest / f"{name}.png").stat().st_mtime < latest for name in cues):
            translated = {name: {**cue, "text": strings[cue["text"]]} for name, cue in cues.items()}
            if not cue_renderer.exists():
                subprocess.run(["swiftc", "-module-cache-path", work / "swift-cache", renderer, "-o", cue_renderer],
                               check=True)
            source = work / "cues.json"
            source.write_text(json.dumps(translated, ensure_ascii=False))
            subprocess.run([cue_renderer, source, work, lang], check=True)
            for name in cues:
                (work / f"{name}.png").replace(dest / f"{name}.png")

        sizes = [("03", 368, 132), ("08", 356, 156)]
        latest = max(p.stat().st_mtime for p in [*preview_sources, locale, Path(__file__)])
        if all((dest / f"dictionary-{name}.png").exists() and
               (dest / f"dictionary-{name}.png").stat().st_mtime >= latest for name, _, _ in sizes):
            continue

        # Both original covers hold the last frame of the 10.00–10.75 s preview excerpt.
        still = work / "dictionary.png"
        subprocess.run([
            VIDEO / "node_modules/.bin/remotion", "still", "src/index.ts", "PreviewShoo", still,
            "--frame=322", "--props=" + json.dumps({"lang": lang}),
        ], cwd=VIDEO, check=True)
        for name, width, height in sizes:
            graph = (
                f"crop=608:224:556:430,scale={width}:{height}:force_original_aspect_ratio=increase,"
                f"crop={width}:{height},format=rgba,"
                "geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*min(1,min(min(X,W-1-X),min(Y,H-1-Y))/6)',"
                "format=rgba"
            )
            staged = work / f"dictionary-{name}.png"
            ffmpeg("-i", still, "-vf", graph, "-frames:v", 1, staged)
            staged.replace(dest / staged.name)


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    subprocess.run([VIDEO / "prepare-media.sh"], cwd=VIDEO, check=True)
    with tempfile.TemporaryDirectory(prefix=".setup-artwork-", dir=VIDEO) as directory:
        prepare_artwork(Path(directory))
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(prepare_clip, CLIPS))
