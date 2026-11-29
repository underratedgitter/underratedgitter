<div align="center">

<h1>Suraj Patel</h1>

<samp>DevOps · Cloud · SRE</samp>

<p><i>I build the pipelines that ship code, the telemetry that says it broke,<br>and the systems that work out why.</i></p>

<p><a href="https://thepatelsuraj.dev">thepatelsuraj.dev</a> · <a href="https://thepatelsuraj.dev/Suraj_Patel_Resume.pdf">Résumé</a> · <a href="https://linkedin.com/in/thepatelsuraj">LinkedIn</a> · <a href="mailto:23se02cs076@gmail.com">Email</a> · <a href="https://x.com/thepatelsuraj">X</a></p>

</div>

```console
suraj@github:~$ whoami
┌─────────────────────────────────────────────┐
│ role     DevOps · Cloud · SRE               │
│ now      Architect Intern @ D-Tech, Bharuch │
│ study    Final-year CSE                     │
│ builds   Terraform · Kubernetes · Actions   │
│ watches  Prometheus · Grafana · Loki        │
│ status   open to DevOps / cloud / SRE roles │
└─────────────────────────────────────────────┘
```

> [!TIP]
> **Hiring for DevOps, cloud or SRE?** I'm open to roles. Here's my [résumé](https://thepatelsuraj.dev/Suraj_Patel_Resume.pdf), or [email me](mailto:23se02cs076@gmail.com).

## Now

Since August 2026 I've been a Software & Solutions Architect Intern at [D-Tech Solution Integrators](https://www.dtechindia.com), where I run the servers, deploys and backups for [dtechindia.com](https://www.dtechindia.com) and [bccibharuch.in](https://bccibharuch.in).

## Selected work

| Project | What it proves |
| :--- | :--- |
| **[terraform-aws-ecs-platform](https://github.com/underratedgitter/terraform-aws-ecs-platform)**<br><sub>Terraform · AWS ECS · tflint · Trivy</sub> | ECS on EC2 behind an ALB across two AZs, with state locked in S3 and DynamoDB. Once the AWS role is configured, GitHub OIDC plans each PR, so there are no long-lived keys. Applied by hand. |
| **[Aegis](https://github.com/underratedgitter/Aegis)**<br><sub>Python · FastAPI · Prometheus · Grafana · Loki</sub> | An SRE copilot that turns anomalies into one incident and proposes an allowlisted fix for a human to approve. Kustomize overlays are smoke-tested nightly on `kind`. |
| **[SocietyOS](https://github.com/underratedgitter/SocietyOS)**<br><sub>Next.js · NestJS · PostgreSQL · MQTT</sub> | Gate access for housing societies. CI runs unit, MQTT integration and Playwright tests against real Postgres, Redis and Mosquitto, and every action is pinned to a full SHA. |
| **[Mailroom](https://github.com/underratedgitter/Mailroom-)**<br><sub>Node.js · Docker · GHCR</sub> | Newsletters from your own mailbox, with no tracking pixels. It publishes to GHCR only when the tag matches `package.json`. |
| **[Drift](https://github.com/underratedgitter/drift)**<br><sub>Rust · Tauri · BLAKE3</sub> | Mac-to-Mac file transfer over TLS that can resume. CI checks both CPU architectures with `lipo` before it ships the DMG. |

### Latest releases

```diff
+ Aegis     v1.0.1   wheel + sdist + multi-arch GHCR image
+ Mailroom  v2.1.0   GHCR image, gated on tag == package.json
+ Drift     v0.3.0   universal macOS DMG, both archs verified
```

<sub>[Aegis v1.0.1](https://github.com/underratedgitter/Aegis/releases/tag/v1.0.1) · [Mailroom v2.1.0](https://github.com/underratedgitter/Mailroom-/releases/tag/v2.1.0) · [Drift v0.3.0](https://github.com/underratedgitter/drift/releases/tag/v0.3.0)</sub>

## How I ship

**Delivery gate**

```mermaid
flowchart LR
  A[PR / push] --> B[lint · typecheck · test] --> C[scan · OIDC plan] --> D{tag == version?}
  D -->|yes| E[release]
```

**Incident loop**

```mermaid
flowchart LR
  F[metrics + logs] --> G[correlate] --> H[runbook allowlist] --> I[human approves fix]
```

<sub>This combines the pipelines of the repos above; no single repo runs every step.</sub>

- **No long-lived cloud keys.** PR plans get short-lived AWS credentials through OIDC, and Terraform state is locked.
- **Telemetry ships with the service.** Metrics, logs and dashboards come up with the stack, not after the first outage.
- **Automation stays bounded.** Fixes come from an allowlist and wait for a human to approve them.
- **Releases are gated.** An image is published only if its tag matches the version, and a DMG ships only once both architectures are confirmed.

## Toolkit

| Area | Tools |
| :--- | :--- |
| Cloud & IaC | `AWS` `Terraform` |
| Containers & CI/CD | `Docker` `Kubernetes` `Kustomize` `GitHub Actions` `GHCR` |
| Observability | `Prometheus` `Grafana` `Loki` |
| Systems | `Linux` `Nginx` |
| Languages | `Python` `TypeScript` `Rust` |

## Merged pull requests

- [GetBindu/Bindu#255](https://github.com/GetBindu/Bindu/pull/255): Hindi setup docs
- [GetBindu/Bindu#272](https://github.com/GetBindu/Bindu/pull/272): narrower exception handling
- [bccibharuch/BCCI#1](https://github.com/bccibharuch/BCCI/pull/1) and [#2](https://github.com/bccibharuch/BCCI/pull/2): membership form, a Postgres backend option and security fixes

<details>
<summary><b>More projects</b></summary>

<br>

- **[RAG teaching assistant](https://github.com/underratedgitter/RAG-teaching-assistant)**: local Q&A over lecture videos, with timestamps. <sub>FFmpeg · faster-whisper · Ollama</sub>
- **[Text-to-audio generator](https://github.com/underratedgitter/text-to-audio-generator)**: a CLI and desktop app for MP3 voiceovers. <sub>Python · edge-tts · gTTS</sub>
- **[Event Horizon](https://underratedgitter.github.io/Event-Horizon/)** and **[Meridian Chronometer](https://underratedgitter.github.io/Meridian-Chronometer/)**: an astrodynamics sandbox and an astronomical clock, both live. <sub>Canvas 2D · GitHub Pages</sub>
- **[Portfolio](https://github.com/underratedgitter/Portfolio)**: the source for thepatelsuraj.dev. <sub>React · TypeScript · Tailwind</sub>

</details>
