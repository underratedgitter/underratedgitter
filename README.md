<p>
  <a href="https://thepatelsuraj.dev"><picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/hero-mobile-dark.svg"><source media="(max-width: 600px)" srcset="assets/hero-mobile.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg"><img src="assets/hero.svg" width="100%" alt="Suraj Patel. DevOps, cloud and site reliability. I like my deploys gated, backed up and boring."></picture></a>
</p>

<p>
  <a href="https://thepatelsuraj.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/button-portfolio-dark.svg"><img src="assets/button-portfolio-light.svg" alt="Portfolio"></picture></a>&nbsp;
  <a href="https://thepatelsuraj.dev/Suraj_Patel_Resume.pdf"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/button-resume-dark.svg"><img src="assets/button-resume-light.svg" alt="Résumé"></picture></a>
</p>

Final-year CSE student in Bharuch, India, and IAM Intern at North Star Identity. Open to **DevOps, cloud and SRE roles**.

Before that, as an intern at D-Tech Solution Integrators, I ran the servers, deploys and backups for [D-Tech](https://www.dtechindia.com) and [BCCI Bharuch](https://bccibharuch.in). I build the tooling I would want on call.

[LinkedIn](https://linkedin.com/in/thepatelsuraj) &nbsp;&nbsp; [Email](mailto:23se02cs076@gmail.com) &nbsp;&nbsp; [X](https://x.com/thepatelsuraj)

## What I do

<p>
  <picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/capabilities-mobile-dark.svg"><source media="(max-width: 600px)" srcset="assets/capabilities-mobile.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/capabilities-dark.svg"><img src="assets/capabilities.svg" width="100%" alt="Production infra and deploys: ran two production systems at D-Tech, with health-checked rollouts that roll back on their own when a check fails. Docker, Nginx, Linux, GitHub Actions; also AWS, Terraform, Kubernetes. Observability and incident response: built Aegis, with one incident per root cause, a fix that waits for a named approver, then a second look at the signal. Prometheus, Grafana, Loki. Identity and access: IAM Intern at North Star Identity; in Aegis, single sign-on maps a team’s OIDC groups onto four roles. Learning Okta, Saviynt, PingOne, Entra ID. AI inference: Aegis can investigate with a local Ollama model, and does the whole job with no model at all. Learning vLLM, KServe, Triton."></picture>
</p>

I write Python, TypeScript and Rust, and work with PostgreSQL and Redis.

## Selected work

<p>
<a href="https://github.com/underratedgitter/Aegis"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/work-aegis-dark.svg"><img src="assets/work-aegis.svg" width="410" alt="Aegis: an SRE copilot that folds a burst of alerts into one incident and proposes a fix. Nothing runs until a named person approves it."></picture></a>
<a href="https://github.com/underratedgitter/Mailroom-"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/work-mailroom-dark.svg"><img src="assets/work-mailroom.svg" width="410" alt="Mailroom: newsletters from your own mailbox over your own SMTP. Interrupted sends resume where they stopped, with no tracking pixels."></picture></a>
<a href="https://bccibharuch.in"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/work-bcci-dark.svg"><img src="assets/work-bcci.svg" width="410" alt="BCCI membership portal (private repo): OTP sign-in, approvals, renewals, QR credentials and event tickets. Built at D-Tech."></picture></a>
<a href="#societyos-notes"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/work-societyos-dark.svg"><img src="assets/work-societyos.svg" width="410" alt="SocietyOS (private repo): gate access for housing societies. Every pass is verified on the server, spent once and written to an append-only log."></picture></a>
</p>

Aegis is source-available: free to evaluate, with a commercial licence for production. Mailroom is open source under the MIT licence.

Two of these repos are private, so here is how they run.

<details>
<summary><b>BCCI membership portal</b>: operational notes</summary>

- **Hosting:** runs on Vercel or Docker, with Redis or Postgres behind it.
- **Deploys:** more than 675 automated tests gate CI. Rollouts are health-checked and roll back automatically on failure.
- **Backups:** nightly, AES-256 encrypted and off-site, with a scripted restore.
- **Security:** hash-based CSP, `HttpOnly` and `SameSite=Strict` sessions, rate limiting, file-signature checks on uploads, and signed URLs that expire.

</details>

<details id="societyos-notes">
<summary><b>SocietyOS</b>: operational notes</summary>

- **Passes:** each PIN or QR is HMAC-hashed at rest and shown once. A single conditional `UPDATE` spends it, so two scans at the same moment cannot both get in.
- **Gate commands:** sent over MQTT, HMAC-signed, tied to a nonce and expired after 30 seconds.
- **Running it:** containers behind Nginx, with Prometheus, Grafana, Alertmanager and an ops runbook.
- **CI:** tests run against real Postgres, Redis and Mosquitto. The release workflow pushes images with SBOMs to GHCR.

</details>

### More public work

- [terraform-aws-ecs-platform](https://github.com/underratedgitter/terraform-aws-ecs-platform): Terraform for a containerised service on AWS. CI tests every module against a mocked AWS provider, with no credentials.
- [secure-pipeline-lab](https://github.com/underratedgitter/secure-pipeline-lab): a Flask app with three planted security flaws. Its policy gate blocked [this pull request](https://github.com/underratedgitter/secure-pipeline-lab/pull/3) until all three were fixed.

## Proof

<p>
  <picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/tests-mobile-dark.svg"><source media="(max-width: 600px)" srcset="assets/tests-mobile.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/tests-dark.svg"><img src="assets/tests.svg" width="100%" alt="Automated tests gating CI, as of 23 Dec 2026: Aegis 2,018, BCCI portal 675+, Mailroom 374."></picture>
</p>

Merged upstream in [Bindu](https://github.com/GetBindu/Bindu):

| Pull request | Change | Merged |
| --- | --- | --- |
| [#272](https://github.com/GetBindu/Bindu/pull/272) | Replace broad exception catches with specific types | 26 Feb 2026 |
| [#255](https://github.com/GetBindu/Bindu/pull/255) | Add the API key prerequisite to the Hindi README | 25 Feb 2026 |

### Latest releases

<!-- RELEASES:START -->
- **Aegis** [v2.3.0](https://github.com/underratedgitter/Aegis/releases/tag/v2.3.0) · 8 Dec 2026
- **Mailroom** [v2.1.0](https://github.com/underratedgitter/Mailroom-/releases/tag/v2.1.0) · 29 Nov 2026
<!-- RELEASES:END -->

<sub>Refreshed weekly by a GitHub Action.</sub>
