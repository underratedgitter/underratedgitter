"""Rewrite the "Latest releases" section of README.md from each repository's newest GitHub release.

Standard library only. Set GITHUB_TOKEN to avoid the unauthenticated rate limit,
which GitHub's shared runners can exhaust.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import sys
import tempfile
import urllib.error
import urllib.request
from collections.abc import Callable
from datetime import datetime
from pathlib import Path

REPOS = [
    ("Aegis", "underratedgitter/Aegis"),
    ("Mailroom", "underratedgitter/Mailroom-"),
]
API = "https://api.github.com/repos/"
START, END = "<!-- RELEASES:START -->", "<!-- RELEASES:END -->"

Release = dict[str, str]
Fetch = Callable[[str], Release | None]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    """Leave redirects unfollowed, so urllib raises them as an HTTPError."""

    def redirect_request(self, *args: object, **kwargs: object) -> None:
        return None


def get_json(repo: str, token: str | None, endpoint: str = "") -> dict[str, object] | None:
    """The API's answer for a repository, or None if it is not found (HTTP 404)."""
    request = urllib.request.Request(
        API + repo + endpoint,
        headers={"Accept": "application/vnd.github+json", "User-Agent": "profile-readme-updater"},
    )
    if token:
        request.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.build_opener(NoRedirect).open(request, timeout=20) as response:
            data: dict[str, object] = json.load(response)
            return data
    except urllib.error.HTTPError as error:
        if error.code == 404:
            return None
        if 300 <= error.code < 400:
            raise ValueError(f"{repo} has moved (HTTP {error.code}); update its name in REPOS") from error
        raise


def is_public(repo: str, token: str | None) -> bool:
    """Whether the repo is public. Raises unless GitHub gives a clear answer about this exact repo."""
    details = get_json(repo, token)
    if details is None:
        return False
    if str(details.get("full_name")).lower() != repo.lower():
        raise ValueError(f"GitHub's answer for {repo} is about a different repository")
    visibility = details.get("visibility")
    if visibility not in ("public", "private", "internal"):
        raise ValueError(f"GitHub gave an unexpected visibility for {repo}: {visibility!r}")
    return visibility == "public"


def fetch_latest(repo: str, token: str | None = None) -> Release | None:
    """The repo's latest published release, or None if it has none or is not public.

    The token may be able to read private repositories and the README is public, so visibility is checked
    before asking for the release and again after, in case it changed in between.
    """
    if not is_public(repo, token):
        return None
    data = get_json(repo, token, "/releases/latest")
    if data is None or not is_public(repo, token):
        return None
    return {"tag": str(data["tag_name"]), "url": str(data["html_url"]), "date": str(data["published_at"])}


def render(releases: list[tuple[str, Release]]) -> str:
    if not releases:
        return "No releases published yet."
    lines = []
    for name, release in releases:
        day = datetime.fromisoformat(release["date"].replace("Z", "+00:00")).strftime("%-d %b %Y")
        lines.append(f"- **{name}** [{release['tag']}]({release['url']}) · {day}")
    return "\n".join(lines)


def replace_section(readme: str, body: str) -> str:
    pattern = re.compile(re.escape(START) + r".*?" + re.escape(END), re.DOTALL)
    if len(pattern.findall(readme)) != 1:
        raise ValueError(f"README must contain exactly one {START} … {END} block")
    return pattern.sub(lambda _: f"{START}\n{body}\n{END}", readme)


def update(readme: str, fetch: Fetch, repos: list[tuple[str, str]] = REPOS) -> str:
    releases = [(name, release) for name, repo in repos if (release := fetch(repo)) is not None]
    # Newest first, so the list reads as an activity feed.
    releases.sort(key=lambda item: item[1]["date"], reverse=True)
    return replace_section(readme, render(releases))


def replace_file(path: Path, text: str) -> None:
    """Swap in the new text in one step, so a failure never leaves a half-written file."""
    descriptor, temporary = tempfile.mkstemp(dir=path.parent)
    try:
        with open(descriptor, "w", encoding="utf-8") as file:
            file.write(text)
        shutil.copymode(path, temporary)
        os.replace(temporary, path)
    except BaseException:
        os.unlink(temporary)
        raise


def main(path: Path = Path("README.md"), fetch: Fetch | None = None) -> int:
    token = os.environ.get("GITHUB_TOKEN")
    current = path.read_text(encoding="utf-8")
    updated = update(current, fetch or (lambda repo: fetch_latest(repo, token)))
    if updated != current:
        replace_file(path, updated)
        print("README.md updated")
    else:
        print("README.md already up to date")
    return 0


if __name__ == "__main__":
    sys.exit(main())
