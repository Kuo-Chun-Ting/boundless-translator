"""Write the First-Time Setup subtitles and step rows to the website.

Run after publishing a new film, or after changing step text or times. The rows and the
subtitles come from the same steps, so the page always matches the film it plays.
"""
from pathlib import Path
import re

from setup_steps import chapter_starts, step_rows, subtitles

DOCS = Path(__file__).resolve().parents[2] / "docs"
LANGS = ("en", "zh-TW", "zh-CN", "ja", "ko", "vi", "th", "fr")


def chapter_button(match, start):
    second = int(start + 1e-9)
    time = f"{start:.6f}".rstrip("0").rstrip(".")
    return f"{match[1]}{time}{match[2]}{second // 60}:{second % 60:02d}{match[3]}"


def main():
    # Build every file first so a failed check leaves the website unchanged.
    files = {}
    for lang in LANGS:
        suffix = "" if lang == "en" else "-" + lang.lower()
        files[DOCS / f"assets/first-time-setup{suffix}.vtt"] = subtitles(lang)
        page = DOCS / lang.lower() / "setup.md"
        rows = step_rows(lang)
        text = page.read_text()
        if len(re.findall(r"<ol>\n.*?\n</ol>", text, flags=re.S)) != len(rows):
            raise ValueError(f"{page} needs one step list per chapter.")
        text = re.sub(r"<ol>\n.*?\n</ol>", lambda _: rows.pop(0), text, flags=re.S)
        # Each chapter heading's button jumps to that chapter's title card.
        starts = chapter_starts()
        pattern = r'(<summary[^>]*>[^<]*<button type="button" data-start=")[\d.]+(" aria-controls="setup-video">)[\d:]+(</button>)'
        if len(re.findall(pattern, text)) != len(starts):
            raise ValueError(f"{page} needs one button per chapter heading.")
        files[page] = re.sub(pattern, lambda m: chapter_button(m, starts.pop(0)), text)
    for path, content in files.items():
        path.write_text(content)
        print(path)


if __name__ == "__main__":
    main()
