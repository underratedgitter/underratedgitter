<a href="https://thepatelsuraj.dev">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/hero-mobile-dark.svg">
    <source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="assets/hero-mobile-light.svg">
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

I'm a final-year CSE student and Software & Solutions Architect Intern at [D-Tech Solution Integrators](https://www.dtechindia.com) in Bharuch since Aug 2026, looking after [dtechindia.com](https://www.dtechindia.com) and [bccibharuch.in](https://bccibharuch.in) — servers, deploys, and backups.

### <sup>(01)</sup> Shipped lately

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/shipped-mobile-dark.svg">
  <source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="assets/shipped-mobile-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/shipped-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/shipped-light.svg">
  <img alt="Shipped lately log of recent releases and pushes across public non-fork repositories." src="assets/shipped-dark.svg" width="100%">
</picture>

Releases: [Aegis v1.0.1](https://github.com/underratedgitter/Aegis/releases/tag/v1.0.1) (wheel/sdist + multi-arch GHCR image) · [Mailroom v2.1.0](https://github.com/underratedgitter/Mailroom-/releases/tag/v2.1.0) (GHCR image) · [Drift v0.3.0](https://github.com/underratedgitter/drift/releases/tag/v0.3.0) (universal macOS DMG)

<sub>Refreshed daily from public non-fork repositories via GitHub Actions.</sub>

### <sup>(02)</sup> DevOps work

**01 · [`terraform-aws-ecs-platform`](https://github.com/underratedgitter/terraform-aws-ecs-platform)** — `Terraform` · `AWS ECS` · `VPC` · `OIDC` · `Trivy`  
Two-AZ VPC, ECS on EC2 capacity provider, ALB, ECR scan-on-push, CloudWatch alarms, S3 remote state with DynamoDB lock, and scoped GitHub OIDC IAM. CI runs `terraform fmt`/`validate`, `tflint`, and a non-blocking Trivy SARIF scan, plus OIDC plan-on-PR when the AWS role and state-bucket variables are configured (reference dev environment with manual apply; not deployed).

**02 · [`Aegis`](https://github.com/underratedgitter/Aegis)** — `Python` · `FastAPI` · `Prometheus` · `Grafana` · `Loki` · `Kustomize`  
Offline-capable SRE incident-response copilot for a demo checkout/inventory service (works without an external LLM key; optional OpenAI path). Correlates metric anomalies into incidents, investigates with telemetry and runbooks, and proposes bounded, allowlisted fixes behind human approval and dry-run verification. Ships Prometheus, Grafana, Loki, and Promtail in Compose, Kustomize overlays smoke-tested nightly on `kind` in CI, CodeQL, Dependabot, and [v1.0.1](https://github.com/underratedgitter/Aegis/releases/tag/v1.0.1) wheel/sdist + multi-arch GHCR releases.

**03 · [`SocietyOS`](https://github.com/underratedgitter/SocietyOS)** — `Next.js` · `NestJS` · `PostgreSQL` · `Redis` · `MQTT` · `Nginx`  
Multi-tenant housing society access and management platform (PIN/QR passes, guard console, kiosk, Expo app, signed MQTT gate commands, biometric endpoints, and edge connector). CI runs PostgreSQL/Redis/Mosquitto integration, unit, and Playwright Chromium tests, builds API/web images (`push: false`), and pins all actions to full commit SHAs; production Compose sits behind Nginx with liveness/readiness probes.

**04 · [`Mailroom`](https://github.com/underratedgitter/Mailroom-)** — `Node.js` · `Nodemailer` · `Docker` · `GHCR`  
Self-hosted newsletter sender over your own SMTP mailbox or relay, with template previews, scheduled/resumable sends, suppression and bounce webhooks, and no tracking pixels. CI runs typecheck, ESLint, production `npm audit`, package smoke check, and Compose verification against `/api/ready`; a SHA-pinned workflow pushes GHCR images on `v*` tags matching `package.json` ([v2.1.0](https://github.com/underratedgitter/Mailroom-/releases/tag/v2.1.0)), with Dependabot enabled.

**05 · [`Drift`](https://github.com/underratedgitter/drift)** — `Rust` · `Tauri` · `BLAKE3` · `TLS`  
Mac-to-Mac local-network file transfer app with 6-digit pairing, rustls TLS transport, BLAKE3 arrival verification, and resumption. CI validates Rust (`rustfmt`, Clippy, Cargo tests), TypeScript, and a two-engine Playwright test, builds an ad-hoc-signed universal macOS app verified across both architectures with `lipo`, and publishes the DMG to GitHub Releases on tags ([v0.3.0](https://github.com/underratedgitter/drift/releases/tag/v0.3.0)).

### <sup>(03)</sup> How I ship

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/fig-ship-mobile-dark.svg">
  <source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="assets/fig-ship-mobile-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/fig-ship-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/fig-ship-light.svg">
  <img alt="Fig. 02 — Verification before release: CI checks, security scans, tag verification, and bounded human-approved incident remediation." src="assets/fig-ship-dark.svg" width="100%">
</picture>

- **Review infrastructure without static cloud keys.** S3 remote state with DynamoDB locking, `tflint`, non-blocking Trivy SARIF scans, and OIDC plan-on-PR when AWS role and state-bucket variables are configured ([terraform-aws-ecs-platform](https://github.com/underratedgitter/terraform-aws-ecs-platform)).
- **Ship telemetry with the service; keep remediation gated.** Prometheus, Grafana, Loki, and Promtail ship in Compose while automated remediation remains bounded, allowlisted, and behind human approval ([Aegis](https://github.com/underratedgitter/Aegis)).
- **Verify protocols, readiness, and binaries before a release moves.** Playwright + MQTT integration tests and CI image builds in [SocietyOS](https://github.com/underratedgitter/SocietyOS); Compose `/api/ready` checks and tag-to-`package.json` verification before GHCR publish in [Mailroom](https://github.com/underratedgitter/Mailroom-); `lipo` dual-architecture checks before publishing the macOS DMG in [Drift](https://github.com/underratedgitter/drift).
- **Pin supply-chain edges where workflows run.** Full-SHA action pinning across [SocietyOS](https://github.com/underratedgitter/SocietyOS) CI and [Mailroom](https://github.com/underratedgitter/Mailroom-)'s image-publish workflow, CodeQL + Dependabot in [Aegis](https://github.com/underratedgitter/Aegis), and Dependabot in [Mailroom](https://github.com/underratedgitter/Mailroom-).
- **Gate static deploys before they touch the host.** `oxlint`, TypeScript/Vite builds, and `npm audit` pass on `main` before rsyncing `dist/` over SSH to the VPS ([Portfolio](https://github.com/underratedgitter/Portfolio)).

### <sup>(04)</sup> Open source

- [`GetBindu/Bindu#255`](https://github.com/GetBindu/Bindu/pull/255) — Hindi setup documentation
- [`GetBindu/Bindu#272`](https://github.com/GetBindu/Bindu/pull/272) — Narrowed broad exception handling to specific error types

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
