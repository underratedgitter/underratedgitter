# Profile Asset Generators

Deterministic SVG generators for the [`underratedgitter`](https://github.com/underratedgitter/underratedgitter) profile README. All generated SVGs are committed under `assets/` so GitHub renders them directly with zero runtime dependencies.

## Scripts

### `node tools/build-assets.mjs`

Generates the static editorial hero masthead and verification schematic in dark/light and desktop (`846px`) / mobile (`360px`) variants:

- `assets/hero-dark.svg`, `assets/hero-light.svg`
- `assets/hero-mobile-dark.svg`, `assets/hero-mobile-light.svg`
- `assets/fig-ship-dark.svg`, `assets/fig-ship-light.svg`
- `assets/fig-ship-mobile-dark.svg`, `assets/fig-ship-mobile-light.svg`

Requires `npm ci` (pinned `opentype.js` and `wawoff2` devDependencies) so `Akira Expanded` and `Instrument Serif` display typography can be converted into exact `<path>` outlines for cross-browser rendering, including Safari and GitHub Mobile.

### `node tools/build-shipped.mjs`

Zero-dependency Node (>= 20) generator that queries the GitHub REST API for `underratedgitter`'s public non-fork repositories (excluding the profile repo itself) and latest releases, selects the 5 most recent ships (releases first, then recent pushes), and writes:

- `assets/shipped-dark.svg`, `assets/shipped-light.svg`
- `assets/shipped-mobile-dark.svg`, `assets/shipped-mobile-light.svg`

Uses `GITHUB_TOKEN` (or `GH_TOKEN`) when present, falling back to unauthenticated requests. Output is sorted deterministically and uses the latest item activity date rather than wall-clock run time, so `.github/workflows/refresh-profile.yml` only commits when repository activity changes.
