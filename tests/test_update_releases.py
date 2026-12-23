import json
import os
import sys
import threading
import urllib.error
from http.server import BaseHTTPRequestHandler, HTTPServer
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


PUBLIC = {"full_name": "o/a", "visibility": "public"}
PRIVATE = {"full_name": "o/a", "visibility": "private"}
LATEST = {"tag_name": "v9", "html_url": "https://github.com/o/a/releases/tag/v9", "published_at": "2026-12-08T07:54:19Z"}
REPO, RELEASE = "/o/a", "/o/a/releases/latest"


class GitHub:
    """A local stand-in for the API. Each path has a list of answers; the last one repeats.

    An answer is a JSON record, an HTTP error code, or a path to redirect to.
    """

    def __init__(self):
        self.asked = []
        self.answers = {
            REPO: [PUBLIC],
            RELEASE: [LATEST],
            "/o/b": [{"full_name": "o/b", "visibility": "public"}],
            "/o/b/releases/latest": [LATEST],
        }


@pytest.fixture
def github(monkeypatch):
    fake = GitHub()

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            fake.asked.append(self.path)
            answers = fake.answers[self.path]
            answer = answers.pop(0) if len(answers) > 1 else answers[0]
            self.send_response(answer if isinstance(answer, int) else 301 if isinstance(answer, str) else 200)
            if isinstance(answer, str):
                self.send_header("Location", answer)
            self.end_headers()
            if isinstance(answer, dict):
                self.wfile.write(json.dumps(answer).encode())

        def log_message(self, *args):
            pass

    monkeypatch.setenv("no_proxy", "*")
    with HTTPServer(("127.0.0.1", 0), Handler) as server:
        threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.01}, daemon=True).start()
        monkeypatch.setattr(ur, "API", f"http://127.0.0.1:{server.server_port}/")
        yield fake
        server.shutdown()


@pytest.fixture
def readme(tmp_path):
    path = tmp_path / "README.md"
    path.write_text(README)
    return path


def run(readme):
    return ur.main(readme, lambda _: ur.fetch_latest("o/a", "token"))


@pytest.mark.parametrize("full_name", ["o/a", "O/A"])
def test_public_repo_release_is_fetched(github, full_name):
    github.answers[REPO] = [{**PUBLIC, "full_name": full_name}]
    assert ur.fetch_latest("o/a", "token") == {"tag": "v9", "url": LATEST["html_url"], "date": LATEST["published_at"]}


@pytest.mark.parametrize("repo", [PRIVATE, {**PUBLIC, "visibility": "internal"}, 404])
def test_repo_that_is_not_public_is_left_out(github, repo):
    github.answers[REPO] = [repo]
    assert ur.fetch_latest("o/a", "token") is None
    assert github.asked == [REPO]


@pytest.mark.parametrize(
    "repo", [{"full_name": "o/a"}, {**PUBLIC, "visibility": None}, {**PUBLIC, "visibility": "secret"}, 403, 500]
)
def test_unknown_visibility_stops_the_run_and_leaves_the_readme_alone(github, readme, repo):
    github.answers[REPO] = [repo]
    with pytest.raises((ValueError, urllib.error.HTTPError)):
        run(readme)
    assert readme.read_text() == README
    assert github.asked == [REPO]


@pytest.mark.parametrize("path, target", [(REPO, "/o/b"), (RELEASE, "/o/b/releases/latest")])
def test_redirect_stops_the_run_and_names_the_listed_repo(github, readme, path, target):
    github.answers[path] = [target]
    with pytest.raises(ValueError, match="o/a"):
        run(readme)
    assert readme.read_text() == README
    assert target not in github.asked


@pytest.mark.parametrize("repo", [{**PUBLIC, "full_name": "o/b"}, {"visibility": "public"}])
def test_answer_for_another_repo_stops_the_run(github, readme, repo):
    github.answers[REPO] = [repo]
    with pytest.raises(ValueError, match="o/a"):
        run(readme)
    assert readme.read_text() == README
    assert github.asked == [REPO]


@pytest.mark.parametrize("later", [PRIVATE, 404])
def test_repo_that_stops_being_public_during_the_run_is_left_out(github, later):
    github.answers[REPO] = [PUBLIC, later]
    assert ur.fetch_latest("o/a", "token") is None


def test_failed_write_keeps_the_old_readme_and_leaves_no_temporary_file(github, readme, monkeypatch):
    def fail(source, target):
        assert Path(source).parent == readme.parent
        raise OSError("disk trouble")

    monkeypatch.setattr(os, "replace", fail)
    with pytest.raises(OSError, match="disk trouble"):
        run(readme)
    assert readme.read_text() == README
    assert list(readme.parent.iterdir()) == [readme]


def test_write_replaces_the_file_and_keeps_its_permissions(github, readme):
    readme.chmod(0o640)
    before = readme.stat()
    assert run(readme) == 0
    after = readme.stat()
    assert "[v9]" in readme.read_text()
    assert after.st_ino != before.st_ino
    assert after.st_mode == before.st_mode
