"""Checks that README.md and the artwork it shows stay in step."""

import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
README = (ROOT / "README.md").read_text(encoding="utf-8")


def test_every_referenced_artwork_file_exists():
    referenced = set(re.findall(r'(?:src|srcset)="([^"]+)"', README))
    local = sorted(path for path in referenced if not path.startswith("https://"))
    assert local
    assert [path for path in local if not (ROOT / path).is_file()] == []
