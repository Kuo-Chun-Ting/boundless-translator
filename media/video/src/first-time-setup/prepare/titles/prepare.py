"""Build the transparent chapter lettering used by the Remotion title cards."""

import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
SETUP = HERE.parent.parent
VIDEO = SETUP.parents[1]
TIMELINE = SETUP / "timeline.json"
OUTPUT = VIDEO / "public/media/setup"
TITLE = "First-Time Setup"


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=OUTPUT) as directory:
        work = Path(directory)
        renderer = work / "render-title"
        subprocess.run([
            "swiftc", "-module-cache-path", work / "swift-cache",
            HERE / "TitleArtwork.swift", "-o", renderer,
        ], check=True)
        heading = work / "setup-heading.png"
        subprocess.run([renderer, TITLE, heading], check=True)
        heading.replace(OUTPUT / heading.name)
        for scene in json.loads(TIMELINE.read_text()):
            if "chapter" not in scene:
                continue
            subtitle = work / "subtitle.png"
            layer = work / f"subtitle-{scene['id']}.png"
            subprocess.run([renderer, scene["chapter"], subtitle], check=True)
            subprocess.run([
                "ffmpeg", "-loglevel", "error", "-i", subtitle,
                "-vf", "scale=iw*0.62:-1:flags=lanczos,format=rgba", "-frames:v", "1", layer,
            ], check=True)
            layer.replace(OUTPUT / layer.name)


if __name__ == "__main__":
    main()
