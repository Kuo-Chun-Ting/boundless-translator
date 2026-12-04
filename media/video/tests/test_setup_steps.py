import json
from pathlib import Path

import pytest

from media.video import setup_steps


@pytest.fixture
def stub_setup(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    timeline = [{"id": "intro", "chapter": "setup", "frames": 60},
                {"id": "screen", "frames": 30}]
    steps = [{"id": "open", "clip": "screen", "from": 0, "until": 1}]
    (tmp_path / "timeline.json").write_text(json.dumps(timeline))
    (tmp_path / "steps.json").write_text(json.dumps(steps))
    (tmp_path / "captions").mkdir()
    monkeypatch.setattr(setup_steps, "SETUP", tmp_path)
    return tmp_path


def test_subtitles_when_new_locale_has_long_text_then_rows_and_cues_keep_the_step_time(stub_setup: Path) -> None:
    # Arrange
    text = "Öffne die Systemeinstellungen und wähle Boundless Translator aus."
    (stub_setup / "captions/de.json").write_text(json.dumps({"open": text}))

    # Act
    vtt = setup_steps.subtitles("de")
    rows = setup_steps.step_rows("de")

    # Assert
    assert f"00:00:02.000 --> 00:00:02.033 line:-2\n{text}" in vtt
    assert 'data-start="2.000" data-end="2.033"' in rows[0]
    assert f'<span class="text">{text}</span>' in rows[0]


@pytest.mark.parametrize("captions", [{}, {"open": "  "}])
def test_chapters_when_translation_missing_then_reject_step(stub_setup: Path, captions: dict[str, str]) -> None:
    # Arrange
    (stub_setup / "captions/de.json").write_text(json.dumps(captions))

    # Act & Assert
    with pytest.raises(ValueError, match="open"):
        setup_steps.chapters("de")


@pytest.mark.parametrize(("start", "end"), [(0, 0), (2, 1), (-1, 1), (0, 31)])
def test_chapters_when_timestamp_invalid_then_reject_step(stub_setup: Path, start: int, end: int) -> None:
    # Arrange
    step = {"id": "open", "clip": "screen", "from": start, "until": end}
    (stub_setup / "steps.json").write_text(json.dumps([step]))
    (stub_setup / "captions/de.json").write_text(json.dumps({"open": "Öffnen"}))

    # Act & Assert
    with pytest.raises(ValueError):
        setup_steps.chapters("de")


def test_chapters_when_steps_overlap_then_reject_second_step(stub_setup: Path) -> None:
    # Arrange
    steps = [{"id": "open", "clip": "screen", "from": 0, "until": 15},
             {"id": "select", "clip": "screen", "from": 14, "until": 30}]
    (stub_setup / "steps.json").write_text(json.dumps(steps))
    (stub_setup / "captions/de.json").write_text(json.dumps({"open": "Öffnen", "select": "Wählen"}))

    # Act & Assert
    with pytest.raises(ValueError, match="select"):
        setup_steps.chapters("de")
