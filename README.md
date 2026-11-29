<a href="https://thepatelsuraj.dev">
  <picture>
    <source media="(max-width: 900px) and (prefers-color-scheme: dark)" srcset="assets/hero-mobile-dark.svg">
    <source media="(max-width: 900px) and (prefers-color-scheme: light)" srcset="assets/hero-mobile-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/hero-light.svg">
    <img alt="Suraj Patel — DevOps, Cloud, SRE. Open to DevOps / cloud / SRE roles. I build the pipelines that ship code, the telemetry that says it broke, and the systems that work out why." src="assets/hero-dark.svg" width="100%">
  </picture>
</a>

<p align="center">
  <samp>
    <a href="https://thepatelsuraj.dev">thepatelsuraj.dev</a> &nbsp;·&nbsp;
    <a href="https://thepatelsuraj.dev/Suraj_Patel_Resume.pdf">Résumé</a> &nbsp;·&nbsp;
    <a href="https://linkedin.com/in/thepatelsuraj">LinkedIn</a> &nbsp;·&nbsp;
    <a href="mailto:23se02cs076@gmail.com">Email</a> &nbsp;·&nbsp;
    <a href="https://x.com/thepatelsuraj">X</a>
  </samp>
</p>

Final-year CSE student. Since August 2026 I've been a Software & Solutions Architect Intern at [D-Tech Solution Integrators](https://www.dtechindia.com) in Bharuch, looking after [dtechindia.com](https://www.dtechindia.com) and [bccibharuch.in](https://bccibharuch.in): servers, deploys, backups.

### <sup>(01)</sup> Shipped lately

<picture>
  <source media="(max-width: 900px) and (prefers-color-scheme: dark)" srcset="assets/shipped-mobile-dark.svg">
  <source media="(max-width: 900px) and (prefers-color-scheme: light)" srcset="assets/shipped-mobile-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/shipped-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/shipped-light.svg">
  <img alt="Shipped lately log of recent releases and pushes across public non-fork repositories." src="assets/shipped-dark.svg" width="100%">
</picture>

Releases: [Aegis v1.0.1](https://github.com/underratedgitter/Aegis/releases/tag/v1.0.1) (wheel/sdist + multi-arch GHCR image) · [Mailroom v2.1.0](https://github.com/underratedgitter/Mailroom-/releases/tag/v2.1.0) (GHCR image) · [Drift v0.3.0](https://github.com/underratedgitter/drift/releases/tag/v0.3.0) (universal macOS DMG)

<sub>Refreshed daily from public non-fork repositories via GitHub Actions.</sub>

### <sup>(02)</sup> DevOps work

**01 · [`terraform-aws-ecs-platform`](https://github.com/underratedgitter/terraform-aws-ecs-platform)** — `Terraform` · `AWS ECS` · `OIDC` · `Trivy`  
ECS on EC2 behind an ALB in a two-AZ VPC, with ECR, CloudWatch alarms and S3 state locked in DynamoDB. CI runs `fmt`, `validate`, `tflint` and a non-blocking Trivy SARIF scan, and plans PRs through GitHub OIDC once the AWS role and state bucket are configured. A reference stack, applied by hand.

**02 · [`Aegis`](https://github.com/underratedgitter/Aegis)** — `Python` · `FastAPI` · `Prometheus` · `Grafana` · `Loki` · `Kustomize`  
An SRE copilot run against a demo checkout service: it correlates anomalies into one incident, investigates with telemetry and runbooks, and proposes an allowlisted fix that a human approves. Works offline with no API key. Kustomize overlays are smoke-tested nightly on `kind`, CodeQL and Dependabot are on, and tags publish a wheel plus a multi-arch GHCR image ([v1.0.1](https://github.com/underratedgitter/Aegis/releases/tag/v1.0.1)).

**03 · [`SocietyOS`](https://github.com/underratedgitter/SocietyOS)** — `Next.js` · `NestJS` · `PostgreSQL` · `MQTT` · `Nginx`  
Gate access for housing societies: PIN/QR passes, guard console, kiosk and signed MQTT gate commands. CI runs unit, MQTT integration and Playwright tests against real Postgres, Redis and Mosquitto, builds the API and web images, and pins every action to a full SHA. Production Compose sits behind Nginx with liveness and readiness probes.

**04 · [`Mailroom`](https://github.com/underratedgitter/Mailroom-)** — `Node.js` · `Nodemailer` · `Docker` · `GHCR`  
Newsletters from your own mailbox, with no tracking pixels. CI typechecks, lints, audits and boots Compose until `/api/ready` answers. A SHA-pinned workflow publishes to GHCR only when the tag matches `package.json` ([v2.1.0](https://github.com/underratedgitter/Mailroom-/releases/tag/v2.1.0)).

**05 · [`Drift`](https://github.com/underratedgitter/drift)** — `Rust` · `Tauri` · `BLAKE3` · `TLS`  
Mac-to-Mac file transfer over your own network: paired devices, TLS, BLAKE3 checks on arrival and resumable transfers. CI builds a universal app, confirms both architectures with `lipo` and attaches the DMG to the GitHub Release on tags ([v0.3.0](https://github.com/underratedgitter/drift/releases/tag/v0.3.0)).

### <sup>(03)</sup> How I ship

<picture>
  <source media="(max-width: 900px) and (prefers-color-scheme: dark)" srcset="assets/fig-ship-mobile-dark.svg">
  <source media="(max-width: 900px) and (prefers-color-scheme: light)" srcset="assets/fig-ship-mobile-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/fig-ship-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/fig-ship-light.svg">
  <img alt="Fig. 02 — Verification before release: CI checks, security scans, tag verification, and bounded human-approved incident remediation." src="assets/fig-ship-dark.svg" width="100%">
</picture>

- **No long-lived cloud keys.** PR plans get short-lived AWS credentials through OIDC, and state is locked. <sub>[terraform-aws-ecs-platform](https://github.com/underratedgitter/terraform-aws-ecs-platform)</sub>
- **Telemetry ships with the service.** Metrics, logs and dashboards come up with the stack, not after the first outage. <sub>[Aegis](https://github.com/underratedgitter/Aegis)</sub>
- **Automation stays bounded.** Fixes come from an allowlist and wait for a human to approve them. <sub>[Aegis](https://github.com/underratedgitter/Aegis)</sub>
- **Releases are gated.** An image publishes only if its tag matches the package version, and a DMG ships only after both CPU architectures are confirmed inside it. <sub>[Mailroom](https://github.com/underratedgitter/Mailroom-) · [Drift](https://github.com/underratedgitter/drift)</sub>
- **Pinned supply chain.** Actions pinned to full commit SHAs, and Dependabot where it's set up to bump them. <sub>Pins: [SocietyOS](https://github.com/underratedgitter/SocietyOS) · [Mailroom](https://github.com/underratedgitter/Mailroom-) publish · this profile. Dependabot: [Mailroom](https://github.com/underratedgitter/Mailroom-) · [Aegis](https://github.com/underratedgitter/Aegis) · this profile</sub>
- **Boring deploys.** Lint, build and `npm audit` on `main`, then rsync to the VPS. <sub>[Portfolio](https://github.com/underratedgitter/Portfolio)</sub>

### <sup>(04)</sup> Merged pull requests

- [`GetBindu/Bindu#255`](https://github.com/GetBindu/Bindu/pull/255) — Hindi setup documentation
- [`GetBindu/Bindu#272`](https://github.com/GetBindu/Bindu/pull/272) — Narrowed broad exception handling to specific error types
- [`bccibharuch/BCCI#1`](https://github.com/bccibharuch/BCCI/pull/1) · [`#2`](https://github.com/bccibharuch/BCCI/pull/2) — BCCI Bharuch site: membership form and Postgres backend option, then security, renewal and event fixes and a self-hosted QR library

<details>
<summary><b>Also built</b> — local RAG, TTS, browser instruments, and portfolio source</summary>

- [`RAG teaching assistant`](https://github.com/underratedgitter/RAG-teaching-assistant) — Local lecture-video Q&A returning grounded passages and timestamps via FFmpeg, `faster-whisper`, and Ollama (runs locally once models are downloaded).
- [`Text-to-audio generator`](https://github.com/underratedgitter/text-to-audio-generator) — Python CLI and Tkinter desktop window generating MP3 voiceovers with `edge-tts` or `gTTS` (no API key).
- [`Event Horizon`](https://underratedgitter.github.io/Event-Horizon/) ([source](https://github.com/underratedgitter/Event-Horizon)) & [`Meridian Chronometer`](https://underratedgitter.github.io/Meridian-Chronometer/) ([source](https://github.com/underratedgitter/Meridian-Chronometer)) — Zero-dependency Canvas 2D astrodynamics sandbox and astronomical clock, live on GitHub Pages with Pages deployment workflows.
- [`Portfolio`](https://github.com/underratedgitter/Portfolio) — Source for [thepatelsuraj.dev](https://thepatelsuraj.dev) (React 19, TypeScript, Tailwind CSS, Motion).

</details>

### <sup>(05)</sup> Toolkit

<kbd>AWS</kbd> <kbd>Terraform</kbd> <kbd>Docker</kbd> <kbd>Kubernetes</kbd> <kbd>GitHub Actions</kbd> <kbd>Prometheus</kbd> <kbd>Grafana</kbd> <kbd>Loki</kbd> <kbd>Linux</kbd> <kbd>Nginx</kbd> <kbd>Python</kbd> <kbd>TypeScript</kbd> <kbd>Rust</kbd>

---

Open to DevOps, cloud, and SRE roles · [thepatelsuraj.dev](https://thepatelsuraj.dev) · [Résumé](https://thepatelsuraj.dev/Suraj_Patel_Resume.pdf) · [LinkedIn](https://linkedin.com/in/thepatelsuraj) · [23se02cs076@gmail.com](mailto:23se02cs076@gmail.com) · [X](https://x.com/thepatelsuraj)
