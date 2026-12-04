"""First-Time Setup steps: one source for the film's subtitles and the website's step rows."""
import html
import json
from pathlib import Path
import re

SETUP = Path(__file__).resolve().parent / "src/first-time-setup"
FPS = 30


def output_frame(part, source):
    """Film frame within a part for a source frame; holds before it delay it."""
    return source + sum(hold["frames"] for hold in part.get("holds", []) if source >= hold["at"])


def chapters(lang: str) -> list[list[tuple[float, float, str, bool]]]:
    """Each chapter's steps as (start, end, text, ends_chapter), in seconds on the film's clock."""
    timeline = json.loads((SETUP / "timeline.json").read_text())
    steps = json.loads((SETUP / "steps.json").read_text())
    text = json.loads((SETUP / "captions" / f"{lang}.json").read_text())
    parts, starts, chapter_of, cursor, chapter = {}, {}, {}, 0, -1
    for part in timeline:
        if "chapter" in part:
            chapter += 1
        parts[part["id"]], starts[part["id"]], chapter_of[part["id"]] = part, cursor, chapter
        cursor += part["frames"]

    def frame(clip: str, source: int) -> int:
        offset = output_frame(parts[clip], source)
        if not 0 <= offset <= parts[clip]["frames"]:
            raise ValueError(f"Frame {source} is outside clip {clip}.")
        return starts[clip] + offset

    grouped = [[] for _ in range(chapter + 1)]
    previous_end = 0
    for step, following in zip(steps, steps[1:] + [None]):
        # A chapter's last step ends at its own "until"; the others last until the next step.
        end = frame(step["clip"], step["until"]) if "until" in step else frame(following["clip"], following["from"])
        start = frame(step["clip"], step["from"])
        if start < previous_end or start >= end:
            raise ValueError(f"Invalid caption interval for {step['id']}: frames {start}–{end}.")
        caption = text.get(step["id"])
        if not isinstance(caption, str) or not caption.strip():
            raise ValueError(f"Missing {lang} caption for {step['id']}.")
        grouped[chapter_of[step["clip"]]].append((start / FPS, end / FPS, caption, "until" in step))
        previous_end = end
    return grouped


def chapter_starts():
    """Seconds where each chapter's title card begins, as in the film's chapter metadata."""
    timeline = json.loads((SETUP / "timeline.json").read_text())
    starts, cursor = [], 0
    for part in timeline:
        if "chapter" in part:
            starts.append(cursor / FPS)
        cursor += part["frames"]
    return starts


def subtitles(lang: str) -> str:
    """WebVTT step subtitles; the website shows them as browser subtitles over the film."""
    def clock(seconds: float) -> str:
        seconds = round(seconds, 3)
        return f"{int(seconds // 3600):02d}:{int(seconds % 3600 // 60):02d}:{seconds % 60:06.3f}"

    cues = ["WEBVTT", ""]
    for start, end, text, _ in (step for chapter in chapters(lang) for step in chapter):
        # Counting lines keeps the browser free to lift the cue above its controls.
        cues += [f"{clock(start)} --> {clock(end)} line:-2", text, ""]
    return "\n".join(cues)


def step_rows(lang: str) -> list[str]:
    """Each chapter's <ol> for the Get Started page; rows repeat the subtitles word for word."""
    def row(start: float, end: float, text: str, ends_chapter: bool) -> str:
        second = int(start + 1e-9)  # The label shows when the step starts, like the player's clock.
        until = f' data-end="{end:.3f}"' if ends_chapter else ""
        label = re.sub(r"⌘ ⇧ (\d)", r"<code>⌘ ⇧ \1</code>", html.escape(text, quote=False))
        # Clicking a row starts its step, so the subtitle and the lit row change at once.
        return (f'<li><button type="button" class="row" data-start="{start:.3f}"{until} '
                f'aria-controls="setup-video"><span class="text">{label}</span>'
                f'<span class="time">{second // 60}:{second % 60:02d}</span></button></li>')

    return ["<ol>\n" + "\n".join(row(*step) for step in chapter) + "\n</ol>" for chapter in chapters(lang)]
