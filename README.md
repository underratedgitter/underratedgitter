## Hey, I'm Suraj 👋

Final-year CSE student from Gujarat, and I'm aiming at DevOps / cloud / SRE. I like the behind-the-scenes stuff: shipping code safely, noticing when it breaks, and working out why.

Right now I'm a software & solutions trainee at [D-Tech](https://dtechindia.com) in Bharuch, looking after two live sites, [dtechindia.com](https://dtechindia.com) and [bccibharuch.in](https://bccibharuch.in). Servers, deploys, backups, uptime, all of it.

### DevOps work

| Project | The DevOps part |
|---|---|
| [Terraform ECS platform](https://github.com/underratedgitter/terraform-aws-ecs-platform) | AWS under a containerised service: VPC, ECS on EC2, ALB, ECR. Remote state in S3 with locking, plan-on-PR through GitHub OIDC (no long-lived keys), tflint and a Trivy config scan in CI |
| [Aegis](https://github.com/underratedgitter/Aegis) | AI SRE copilot: groups noisy alerts into one incident and suggests a fix, but a human has to approve. Prometheus, Grafana, Loki and Promtail in Compose, Kubernetes manifests tested on kind in CI, CodeQL, Dependabot |
| [SocietyOS](https://github.com/underratedgitter/SocietyOS) | Gate access for housing societies (PIN/QR passes, guard console, biometric terminals). Production Compose stack behind Nginx, liveness and readiness probes, container images built in CI |
| [Mailroom](https://github.com/underratedgitter/Mailroom-) | Newsletter sender that runs from your own mailbox, no tracking pixels. Tagged releases publish a Docker image to GHCR (the tag must match the package version), health endpoint, Dependabot |
| [Drift](https://github.com/underratedgitter/drift) | Send files between your Macs over your own network, encrypted and checked on arrival (Rust + Tauri). CI builds a universal macOS app, checks both architectures are inside, and publishes a GitHub Release |

### How I ship

- **Infra as code, reviewed like code.** Plans run on every pull request and nothing holds a static cloud key ([terraform-aws-ecs-platform](https://github.com/underratedgitter/terraform-aws-ecs-platform)).
- **Observable by default.** Metrics, logs and dashboards come with the project, not as an afterthought ([Aegis](https://github.com/underratedgitter/Aegis)).
- **Safe changes.** Remediation stays behind an allowlist and a human approval, and releases are tied to version tags ([Aegis](https://github.com/underratedgitter/Aegis), [Mailroom](https://github.com/underratedgitter/Mailroom-)).
- **Supply chain hygiene.** Actions pinned by SHA and Dependabot in [Mailroom](https://github.com/underratedgitter/Mailroom-), CodeQL and Dependabot in [Aegis](https://github.com/underratedgitter/Aegis), an `npm audit` gate in [Portfolio](https://github.com/underratedgitter/Portfolio).
- **Boring deploys.** Push to `main`, CI lints, builds and audits, then ships to my own VPS ([Portfolio](https://github.com/underratedgitter/Portfolio)).

### Other things I've built

- [RAG teaching assistant](https://github.com/underratedgitter/RAG-teaching-assistant): ask a lecture video a question, get the answer and the timestamp, fully offline
- [Text-to-audio generator](https://github.com/underratedgitter/text-to-audio-generator): MP3 voiceovers from a CLI or a small desktop window, free engines, no API key
- For fun: [Event Horizon](https://underratedgitter.github.io/Event-Horizon/) (gravity and flight simulator) and [Meridian Chronometer](https://underratedgitter.github.io/Meridian-Chronometer/) (astronomical clock), both running in the browser and deployed to GitHub Pages by CI
- The source for [thepatelsuraj.dev](https://thepatelsuraj.dev) is in [Portfolio](https://github.com/underratedgitter/Portfolio) (React, TypeScript, Tailwind)

**Usually working with** AWS, Terraform, Docker, Kubernetes, GitHub Actions, Prometheus, Grafana, Loki, Linux, Nginx, Python, TypeScript, Rust

Looking for DevOps / cloud / SRE roles. Say hi: [thepatelsuraj.dev](https://thepatelsuraj.dev) · [LinkedIn](https://linkedin.com/in/thepatelsuraj) · [email](mailto:23se02cs076@gmail.com)
