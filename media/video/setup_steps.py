"""First-Time Setup steps: one source for the film's subtitles and the website's step rows."""
import html
import json
from pathlib import Path
import re

SETUP = Path(__file__).resolve().parent / "src/first-time-setup"
FPS = 30
# Netflix Timed Text Style Guide limits for adult programs.
CHARACTERS_PER_SECOND = {"en": 20, "zh-TW": 9, "zh-CN": 9}
MINIMUM_SECONDS = 5 / 6


def output_frame(part, source):
    """Film frame within a part for a source frame; holds before it delay it."""
    return source + sum(hold["frames"] for hold in part.get("holds", []) if source >= hold["at"])


def chapters(lang):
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

    def frame(clip, source):
        return starts[clip] + output_frame(parts[clip], source)

    grouped = [[] for _ in range(chapter + 1)]
    for step, following in zip(steps, steps[1:] + [None]):
        # A chapter's last step ends at its own "until"; the others last until the next step.
        end = frame(step["clip"], step["until"]) if "until" in step else frame(following["clip"], following["from"])
        start = frame(step["clip"], step["from"])
        grouped[chapter_of[step["clip"]]].append((start / FPS, end / FPS, text[step["id"]], "until" in step))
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


def reading_seconds(lang, text):
    """Site rule for Chinese: skip whitespace, count ASCII letters and digits as half, all else as one."""
    if lang == "en":
        count = len(text)
    else:
        latin = len(re.findall(r"[A-Za-z0-9]", text))
        count = len(re.sub(r"[A-Za-z0-9\s]", "", text)) + latin / 2
    return max(MINIMUM_SECONDS, count / CHARACTERS_PER_SECOND[lang])


def check_reading_time(lang):
    """Fail when a subtitle leaves the screen before it can be read; add a hold in timeline.json."""
    short = [f"{text} ({end - start:.2f}s < {reading_seconds(lang, text):.2f}s)"
             for chapter in chapters(lang) for start, end, text, _ in chapter
             if end - start < reading_seconds(lang, text) - 0.5 / FPS]
    if short:
        raise ValueError(f"Subtitles too short to read in {lang}:\n" + "\n".join(short))


def subtitles(lang):
    """WebVTT step subtitles; the website shows them as browser subtitles over the film."""
    def clock(seconds):
        seconds = round(seconds, 3)
        return f"{int(seconds // 3600):02d}:{int(seconds % 3600 // 60):02d}:{seconds % 60:06.3f}"

    check_reading_time(lang)
    cues = ["WEBVTT", ""]
    for start, end, text, _ in (step for chapter in chapters(lang) for step in chapter):
        # Counting lines keeps the browser free to lift the cue above its controls.
        cues += [f"{clock(start)} --> {clock(end)} line:-2", text, ""]
    return "\n".join(cues)


def step_rows(lang):
    """Each chapter's <ol> for the Get Started page; rows repeat the subtitles word for word."""
    def row(start, end, text, ends_chapter):
        second = int(start + 1e-9)  # The label shows when the step starts, like the player's clock.
        until = f' data-end="{end:.3f}"' if ends_chapter else ""
        label = re.sub(r"⌘ ⇧ (\d)", r"<code>⌘ ⇧ \1</code>", html.escape(text, quote=False))
        # Clicking a row starts its step, so the subtitle and the lit row change at once.
        return (f'<li><button type="button" class="row" data-start="{start:.3f}"{until} '
                f'aria-controls="setup-video"><span class="text">{label}</span>'
                f'<span class="time">{second // 60}:{second % 60:02d}</span></button></li>')

    check_reading_time(lang)
    return ["<ol>\n" + "\n".join(row(*step) for step in chapter) + "\n</ol>" for chapter in chapters(lang)]
