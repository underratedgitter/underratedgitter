// Fetches public non-fork repositories & latest releases for underratedgitter via GitHub REST API
// and writes deterministic assets/shipped-{dark,light}.svg + mobile variants.
// Zero runtime dependencies (Node >= 20). Usage: node tools/build-shipped.mjs
import { writeFileSync } from "node:fs";
import {
  ROOT_DIR,
  THEMES,
  cross,
  esc,
  hline,
  svgShell,
  vline,
} from "./lib/svg-kit.mjs";

const OWNER = "underratedgitter";
const MAX_ROWS = 5;
const API_BASE = "https://api.github.com";

function buildHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": `${OWNER}-profile-readme`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function fetchJson(path, headers) {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const err = new Error(`GitHub API ${res.status} for ${url}: ${body.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

function truncate(text, maxChars) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 12 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

// Repo slugs that read badly as titles.
const DISPLAY_NAMES = { "Mailroom-": "Mailroom", drift: "Drift" };

function displayName(name) {
  return DISPLAY_NAMES[name] ?? name;
}

// Keep the headline clause of a description ("X: details" or "X. More") so the card never cuts mid-thought.
function headline(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  const [first] = clean.split(/(?<=\S)[:.;](?:\s|$)/);
  return first || clean;
}

function summarizeRelease(repo, release) {
  const title = (release.name || "").trim();
  const tag = (release.tag_name || "").trim();
  // If release title is just the tag/repo name, fall back to the repository description.
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!title || norm(title) === norm(tag) || norm(title) === norm(`${repo.name} ${tag}`)) {
    return headline(repo.description) || `Release ${tag}`;
  }
  return headline(title);
}

async function loadShips() {
  const headers = buildHeaders();
  const repos = await fetchJson(`/users/${OWNER}/repos?type=owner&per_page=100&sort=pushed`, headers);

  const ownRepos = repos
    .filter((r) => !r.fork && !r.private && r.name.toLowerCase() !== OWNER.toLowerCase())
    .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at) || a.name.localeCompare(b.name));

  // Query latest release per candidate repo in parallel (bounded to own non-fork repos).
  const releaseChecks = await Promise.all(
    ownRepos.map(async (repo) => {
      try {
        const list = await fetchJson(`/repos/${OWNER}/${encodeURIComponent(repo.name)}/releases?per_page=5`, headers);
        const published = list
          .filter((rel) => !rel.draft)
          .sort((a, b) => (b.published_at || b.created_at).localeCompare(a.published_at || a.created_at));
        return published.length ? { repo, release: published[0] } : null;
      } catch (err) {
        // A repo without releases is fine; any other failure must abort so a degraded card is never committed.
        if (err.status === 404) return null;
        throw err;
      }
    }),
  );

  const releases = releaseChecks
    .filter(Boolean)
    .map(({ repo, release }) => {
      const date = (release.published_at || release.created_at).slice(0, 10);
      const iso = release.published_at || release.created_at;
      return {
        kind: "REL",
        repo: displayName(repo.name),
        what: summarizeRelease(repo, release),
        ref: release.tag_name,
        date,
        iso,
      };
    })
    .sort((a, b) => b.iso.localeCompare(a.iso) || a.repo.localeCompare(b.repo));

  const releasedSet = new Set(releaseChecks.filter(Boolean).map(({ repo }) => repo.name));
  const pushes = ownRepos
    .filter((repo) => !releasedSet.has(repo.name))
    .map((repo) => ({
      kind: "PUSH",
      repo: displayName(repo.name),
      what: headline(repo.description) || `Updated ${repo.default_branch} branch`,
      ref: repo.default_branch || "main",
      date: repo.pushed_at.slice(0, 10),
      iso: repo.pushed_at,
    }))
    .sort((a, b) => b.iso.localeCompare(a.iso) || a.repo.localeCompare(b.repo));

  return [...releases, ...pushes].slice(0, MAX_ROWS);
}

function renderShippedDesktop(theme, ships, latestDate) {
  const W = 846;
  const headerH = 42;
  const colHeaderH = 30;
  const rowH = 38;
  const footerH = 34;
  const H = headerH + colHeaderH + ships.length * rowH + footerH;

  const colKind = 114;
  const colRepo = 188;
  const colWhat = 318;
  const colRef = 754;

  return svgShell({
    width: W,
    height: H,
    theme,
    label: `Shipped lately for ${OWNER}: ${ships.map((s) => `${s.date} ${s.kind} ${s.repo} ${s.ref}`).join("; ")}`,
    body: (t) => {
      const rowsTop = headerH + colHeaderH;
      const footerY = H - footerH;

      const rows = ships
        .map((s, i) => {
          const y = rowsTop + i * rowH;
          const textY = y + 23;
          const isRel = s.kind === "REL";
          const badge = isRel
            ? `<rect x="${colKind + 13}" y="${y + 9}" width="48" height="20" rx="2" fill="${t.pillBg}"/><text class="mono" x="${colKind + 37}" y="${y + 23}" font-size="11" fill="${t.pillFg}" text-anchor="middle">${s.kind}</text>`
            : `<rect x="${colKind + 13}" y="${y + 9}" width="48" height="20" rx="2" fill="${t.chip}" stroke="${t.border}" stroke-width="1"/><text class="mono dim" x="${colKind + 37}" y="${y + 23}" font-size="11" text-anchor="middle">${s.kind}</text>`;

          return `${i ? hline(t, y, 0, W) : ""}
<text class="mono dim" x="20" y="${textY}" font-size="11.5">${esc(s.date)}</text>
${badge}
<text class="mono fg" x="${colRepo + 14}" y="${textY}" font-size="12">${esc(truncate(s.repo, 14))}</text>
<text class="mono soft" x="${colWhat + 14}" y="${textY}" font-size="11.5">${esc(truncate(s.what, 52))}</text>
<text class="mono ${isRel ? "fg" : "dim"}" x="${W - 20}" y="${textY}" font-size="11.5" text-anchor="end">${esc(truncate(s.ref, 10))}</text>`;
        })
        .join("");

      return `
<text class="mono fg" x="20" y="26" font-size="11.5">SHIPPED LATELY</text>
<text class="mono dim" x="${W - 20}" y="26" font-size="11" text-anchor="end">RELEASES FIRST · RECENT PUSHES</text>
${hline(t, headerH, 0, W)}

<!-- Column header row -->
<rect x="1" y="${headerH + 1}" width="${W - 2}" height="${colHeaderH - 2}" fill="${t.chip}"/>
<text class="mono dim" x="20" y="${headerH + 19}" font-size="11">DATE</text>
<text class="mono dim" x="${colKind + 14}" y="${headerH + 19}" font-size="11">KIND</text>
<text class="mono dim" x="${colRepo + 14}" y="${headerH + 19}" font-size="11">REPOSITORY</text>
<text class="mono dim" x="${colWhat + 14}" y="${headerH + 19}" font-size="11">SUMMARY</text>
<text class="mono dim" x="${W - 20}" y="${headerH + 19}" font-size="11" text-anchor="end">REF</text>
${hline(t, rowsTop, 0, W)}

<!-- Vertical column rules across table -->
${[colKind, colRepo, colWhat, colRef].map((cx) => vline(t, cx, headerH, footerY)).join("")}
${[colKind, colRepo, colWhat, colRef].map((cx) => cross(t, cx, headerH, 4)).join("")}
${[colKind, colRepo, colWhat, colRef].map((cx) => cross(t, cx, rowsTop, 4)).join("")}

${rows}

${hline(t, footerY, 0, W)}
${[colKind, colRepo, colWhat, colRef].map((cx) => cross(t, cx, footerY, 4)).join("")}
<text class="mono dim" x="20" y="${footerY + 21}" font-size="11">SOURCE: GITHUB REST API · PUBLIC NON-FORK REPOS</text>
<text class="mono dim" x="${W - 20}" y="${footerY + 21}" font-size="11" text-anchor="end">LATEST ACTIVITY ${esc(latestDate)}</text>`;
    },
  });
}

function renderShippedMobile(theme, ships, latestDate) {
  const W = 360;
  const headerH = 44;
  const rowH = 72;
  const footerH = 38;
  const H = headerH + ships.length * rowH + footerH;

  return svgShell({
    width: W,
    height: H,
    theme,
    label: `Shipped lately for ${OWNER}: ${ships.map((s) => `${s.date} ${s.kind} ${s.repo} ${s.ref}`).join("; ")}`,
    body: (t) => {
      const footerY = H - footerH;
      const rows = ships
        .map((s, i) => {
          const y = headerH + i * rowH;
          const isRel = s.kind === "REL";
          return `${i ? hline(t, y, 0, W) : ""}
<text class="mono fg" x="16" y="${y + 23}" font-size="13">${esc(truncate(s.repo, 18))}</text>
<text class="mono ${isRel ? "fg" : "dim"}" x="${W - 16}" y="${y + 23}" font-size="13" text-anchor="end">${esc(s.kind)} · ${esc(truncate(s.ref, 10))}</text>
<text class="mono soft" x="16" y="${y + 43}" font-size="13">${esc(truncate(s.what, 36))}</text>
<text class="mono dim" x="16" y="${y + 61}" font-size="13">${esc(s.date)}</text>`;
        })
        .join("");

      return `
<text class="mono fg" x="16" y="27" font-size="13">SHIPPED LATELY</text>
<text class="mono dim" x="${W - 16}" y="27" font-size="13" text-anchor="end">${esc(latestDate)}</text>
${hline(t, headerH, 0, W)}
${rows}
${hline(t, footerY, 0, W)}
<text class="mono dim" x="16" y="${footerY + 24}" font-size="13">GITHUB API · NON-FORK REPOS</text>`;
    },
  });
}

const ships = await loadShips();
if (!ships.length) {
  throw new Error("No public non-fork repositories returned from GitHub API");
}
const latestDate = ships.reduce((max, s) => (s.date > max ? s.date : max), ships[0].date);

for (const theme of Object.keys(THEMES)) {
  writeFileSync(`${ROOT_DIR}assets/shipped-${theme}.svg`, renderShippedDesktop(theme, ships, latestDate));
  writeFileSync(`${ROOT_DIR}assets/shipped-mobile-${theme}.svg`, renderShippedMobile(theme, ships, latestDate));
}

console.log(
  `shipped cards written (${ships.length} entries; latest ${latestDate}): ${ships.map((s) => `${s.repo}@${s.ref}`).join(", ")}`,
);
