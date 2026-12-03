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
LOCALES = VIDEO / "src/shared/locales"


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix=".setup-titles-", dir=VIDEO) as directory:
        work = Path(directory)
        renderer = work / "render-title"
        subprocess.run([
            "swiftc", "-module-cache-path", work / "swift-cache",
            HERE / "TitleArtwork.swift", "-o", renderer,
        ], check=True)
        timeline = json.loads(TIMELINE.read_text())
        for locale in sorted(LOCALES.glob("*.json")):
            lang = locale.stem
            strings = json.loads(locale.read_text())
            dest = OUTPUT / lang
            dest.mkdir(exist_ok=True)
            heading = work / "setup-heading.png"
            subprocess.run([renderer, strings["first_time_setup"], heading, lang], check=True)
            heading.replace(dest / heading.name)
            for scene in timeline:
                if "chapter" not in scene:
                    continue
                subtitle = work / "subtitle.png"
                layer = work / f"subtitle-{scene['id']}.png"
                subprocess.run([renderer, strings[scene["chapter"]], subtitle, lang], check=True)
                subprocess.run([
                    "ffmpeg", "-loglevel", "error", "-i", subtitle,
                    "-vf", "scale=iw*0.62:-1:flags=lanczos,format=rgba", "-frames:v", "1", layer,
                ], check=True)
                layer.replace(dest / layer.name)


if __name__ == "__main__":
    main()
