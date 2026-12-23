import io
import json
import sys
import urllib.error
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parent.parent / "scripts"))
import update_releases as ur  # noqa: E402

README = f"# Hi\n\n{ur.START}\nold\n{ur.END}\n\nfooter\n"
RELEASES = {
    "o/a": {"tag": "v1.0.0", "url": "https://github.com/o/a/releases/tag/v1.0.0", "date": "2026-12-08T07:54:19Z"},
    "o/b": {"tag": "v2.1.0", "url": "https://github.com/o/b/releases/tag/v2.1.0", "date": "2026-11-29T04:52:47Z"},
    "o/c": {"tag": "v0.3.0", "url": "https://github.com/o/c/releases/tag/v0.3.0", "date": "2026-12-20T01:00:00Z"},
}


def test_lists_newest_first_and_skips_repos_without_a_release():
    repos = [("A", "o/a"), ("B", "o/b"), ("None", "o/none"), ("C", "o/c")]
    out = ur.update(README, RELEASES.get, repos)
    lines = out.split(ur.START)[1].split(ur.END)[0].strip().splitlines()
    assert lines == [
        "- **C** [v0.3.0](https://github.com/o/c/releases/tag/v0.3.0) · 20 Dec 2026",
        "- **A** [v1.0.0](https://github.com/o/a/releases/tag/v1.0.0) · 8 Dec 2026",
        "- **B** [v2.1.0](https://github.com/o/b/releases/tag/v2.1.0) · 29 Nov 2026",
    ]
    assert out.startswith("# Hi\n") and out.endswith("footer\n")


def test_is_idempotent():
    once = ur.update(README, RELEASES.get, [("A", "o/a")])
    assert ur.update(once, RELEASES.get, [("A", "o/a")]) == once


def test_no_releases_says_so():
    assert "No releases published yet." in ur.update(README, lambda _: None, [("A", "o/a")])


@pytest.mark.parametrize("readme", ["no markers", f"{ur.START}{ur.END}{ur.START}{ur.END}", f"{ur.END} {ur.START}"])
def test_requires_exactly_one_marker_block(readme):
    with pytest.raises(ValueError):
        ur.replace_section(readme, "x")


def test_body_with_backslashes_is_inserted_literally():
    assert "a\\1b" in ur.replace_section(README, "a\\1b")


def test_main_rewrites_the_file_then_reports_no_change(tmp_path, capsys):
    path = tmp_path / "README.md"
    path.write_text(README)
    fetch = lambda repo: RELEASES["o/a"] if repo.endswith("Aegis") else None  # noqa: E731
    assert ur.main(path, fetch) == 0
    assert "- **Aegis** [v1.0.0]" in path.read_text()
    assert "updated" in capsys.readouterr().out
    assert ur.main(path, fetch) == 0
    assert "already up to date" in capsys.readouterr().out


def test_never_asks_for_releases_of_the_private_repo():
    asked = []
    ur.update(README, asked.append)
    assert asked == ["underratedgitter/Aegis", "underratedgitter/Mailroom-"]


API = "https://api.github.com/repos/o/a"
LATEST = {"tag_name": "v9", "html_url": "https://github.com/o/a/releases/tag/v9", "published_at": "2026-12-08T07:54:19Z"}


def serve(monkeypatch, repo):
    """Answer as GitHub does for a token that can read o/a. `repo` is its repository record, or an HTTP error code."""
    asked = []

    def urlopen(request, timeout):
        asked.append(request.full_url)
        body = {API: repo, f"{API}/releases/latest": LATEST}[request.full_url]
        if isinstance(body, int):
            raise urllib.error.HTTPError(request.full_url, body, "error", {}, None)
        return io.BytesIO(json.dumps(body).encode())

    monkeypatch.setattr(ur.urllib.request, "urlopen", urlopen)
    return asked


def test_public_repo_release_is_fetched(monkeypatch):
    serve(monkeypatch, {"visibility": "public"})
    assert ur.fetch_latest("o/a", "token") == {"tag": "v9", "url": LATEST["html_url"], "date": LATEST["published_at"]}


@pytest.mark.parametrize("repo", [{"visibility": "private"}, {"visibility": "internal"}, 404])
def test_repo_that_is_not_public_is_left_out(monkeypatch, repo):
    asked = serve(monkeypatch, repo)
    assert ur.fetch_latest("o/a", "token") is None
    assert asked == [API]


@pytest.mark.parametrize("repo", [{}, {"visibility": None}, 403, 500])
def test_unknown_visibility_stops_the_run_and_leaves_the_readme_alone(monkeypatch, tmp_path, repo):
    asked = serve(monkeypatch, repo)
    path = tmp_path / "README.md"
    path.write_text(README)
    with pytest.raises((ValueError, urllib.error.HTTPError)):
        ur.main(path, lambda _: ur.fetch_latest("o/a", "token"))
    assert path.read_text() == README
    assert asked == [API]
