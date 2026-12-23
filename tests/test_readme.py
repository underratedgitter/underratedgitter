"""Checks that README.md, its artwork and scripts/build_art.mjs stay in step."""

import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
README = (ROOT / "README.md").read_text(encoding="utf-8")
BUILD_ART = (ROOT / "scripts" / "build_art.mjs").read_text(encoding="utf-8")


def test_every_referenced_artwork_file_exists():
    referenced = set(re.findall(r'(?:src|srcset)="([^"]+)"', README))
    assert referenced
    assert [path for path in sorted(referenced) if not (ROOT / path).is_file()] == []


def test_alt_text_and_artwork_script_agree_on_test_counts():
    date, rows = re.search(r'const TESTS = \{ date: "([^"]+)", rows: \[(.+)\] \};', BUILD_ART).groups()
    counts = re.findall(r'\["([^"]+)", (\d+), "([^"]+)"\]', rows)
    assert len(counts) == 3
    # Each bar's length and its printed label are separate values in the script.
    assert [int(re.sub(r"\D", "", shown)) for _, _, shown in counts] == [int(count) for _, count, _ in counts]
    listed = ", ".join(f"{name} {shown}" for name, _, shown in counts)
    assert f'alt="Automated tests gating CI, as of {date}: {listed}."' in README


def test_every_project_card_is_a_link_with_a_real_target():
    cards = re.findall(r'^(<a href="([^"]+)">)?<picture>.*src="assets/work-', README, re.MULTILINE)
    assert len(cards) == 4
    for _, href in cards:
        assert href, "a project card has no link"
        if href.startswith("#"):
            assert f'id="{href[1:]}"' in README
