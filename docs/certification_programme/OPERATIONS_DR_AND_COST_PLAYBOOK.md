# MYRO EDUCATION PLATFORM — OPERATIONS, DISASTER RECOVERY, INCIDENT RESPONSE, COST SUSTAINABILITY & ROLLOUT PLAYBOOK

**Version:** 1.0 (Certification Baseline — 2026-12-01)  
**Scope:** Covers Programme Parts 14 (Infrastructure & Deployment), 17 (Backups & DR), 18 (Monitoring & Incident Management), 21 (Cost Control & Financial Sustainability), and 28 (Controlled Production Rollout & Maintenance).

---

## 1. Environment Separation & Production Startup Guards (Part 14.1)

| Setting / Secret | Local Dev (`localhost:3030`) | Staging / Pilot | Production |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | `development` | `staging` or `production` | `production` (Mandatory) |
| `DEVELOPMENT_EMAIL_VERIFICATION_BYPASS` | `true` (local QA only) | `false` | `false` — **Hard-refused (`exit 1`) if `true`** |
| `MYRO_TESTING_MODE` | `true` (local QA only) | `false` | `false` — **Hard-refused (`exit 1`) if `true`** |
| `MYRO_SESSION_SECRET` | Local `.env` / dev fallback | Strong random `>= 64` chars | **Hard-refused (`exit 1`) if missing, `< 32` chars, or default fallback** |
| `Set-Cookie` flags | `HttpOnly; SameSite=Lax` | `HttpOnly; SameSite=Lax; Secure` | `HttpOnly; SameSite=Lax; Secure` (auto-enforced under `NODE_ENV=production` / HTTPS) |
| `Strict-Transport-Security` | Off (HTTP localhost) | `max-age=31536000; includeSubDomains` | `max-age=31536000; includeSubDomains` (auto-enforced) |
| `/api/dev/*` & `/dev/health` | Enabled | Disabled (`403`) | Disabled (`403`) |

---

## 2. Repeatable Deployment & Rollback Runbook (Part 14.2)

### Pre-Deployment Checklist (Mandatory)
1. Confirm clean git working tree and tag release version (`vX.Y.Z`).
2. Run offline release gates: `node scripts/run_release_gates.js --offline` (must exit `0`).
3. Create pre-deploy consistent backup snapshot via `reliabilityEngine.createConsistentBackupSnapshot({ label: 'pre_deploy_vX.Y.Z' })` and verify with `verifyBackupRestorationIsolated()`.
4. Confirm production `.env` variables (`NODE_ENV=production`, `MYRO_SESSION_SECRET`, `BASE_URL`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and Stripe/M-Pesa secrets when billing is enabled).

### Deployment & Smoke Test
1. Deploy release artifact to staging first; start process behind HTTPS reverse proxy (Nginx/Caddy/Cloudflare).
2. Run live release gates against staging: `MYRO_GATE_URL=https://staging.myro.education node scripts/run_release_gates.js`.
3. Promote identical artifact to production; verify `GET /api/health` returns `200 healthy` within 15 seconds.

### Immediate Rollback Procedure (Target < 5 minutes)
1. Stop unhealthy new release process.
2. Restore previous release commit/container image.
3. If schema or data corruption occurred, restore verified pre-deploy snapshot (`db.json`, `teacher_db.json`, `myro_assessment.sqlite`) from `backups/snapshot_pre_deploy_*` after checking SHA-256 checksums in `manifest.json`.
4. Start previous version and verify `GET /api/health` + permanent smoke login.

---

## 3. Disaster Recovery Plan & Verified Restore Evidence (Part 17)

- **Recovery Point Objective (RPO):** **<= 1 hour** for pilot/production (6-hour automated snapshots currently active locally via `scheduler_service.js`; increase to hourly incremental + daily encrypted offsite S3/R2 replication for production).
- **Recovery Time Objective (RTO):** **<= 30 minutes** for single-node pilot; **<= 15 minutes** for multi-node managed DB production.
- **Retention & Encryption:** Retain 7 daily, 4 weekly, and 3 monthly snapshots encrypted at rest (AES-256-GCM via `backup_service.js` / object-store SSE-KMS) in an offsite region separate from the application host.
- **Verified Isolated Restore Drill (2026-12-01):**
  - Executed `reliabilityEngine.createConsistentBackupSnapshot({ label: 'cert_restore_drill' })` -> `snapshot_cert_restore_drill_2026-12-01T23-23-31-892Z`.
  - Executed `verifyBackupRestorationIsolated()` into isolated temp target:
    - `allChecksumsValid`: **`true`** (`myro_assessment.sqlite`, `db.json`, `teacher_db.json`)
    - `sqliteIntegrityOk`: **`true`** (`PRAGMA integrity_check = ok`, `29/29` tables restored cleanly)
    - `canaryPassed`: **`true`**

---

## 4. Monitoring, Alerting & Incident Severity Levels (Part 18)

| Severity | Examples | Detection Target | Initial Response | Escalation & Action |
| :--- | :--- | :--- | :--- | :--- |
| **SEV-1 (Critical)** | Platform outage, data breach / unauthorized child data exposure, mass data corruption, auth bypass | < 2 min (`/api/health` uptime monitor + security alerts) | Immediate (< 10 min) | Rotate secrets/sessions (`globalTokensRevokedBefore`), isolate affected routes, activate Kenya ODPC 72-hour breach-notification workflow if personal data affected, notify Head Teachers. |
| **SEV-2 (High)** | Assignment submission failures, marking data mismatch, email verification outage, high 5xx rate (> 2%) | < 5 min (`reliability_engine` + Discord/webhook alerts) | < 30 min | Triage logs via `X-Correlation-Id`, rollback or hotfix, run `scripts/run_release_gates.js`, verify affected records. |
| **SEV-3 (Medium)** | Single subject quiz rendering glitch, slow report export, transient SMTP retry queue backlog | < 30 min | Same business day | Log defect in Defect Register, schedule patch in next release window. |
| **SEV-4 (Low)** | Minor copy typo, cosmetic alignment issue | User report / QA review | Planned sprint | Track in backlog and bundle into regular maintenance release. |

---

## 5. Financial Sustainability & Transparent Infrastructure Cost Model (Part 21)

**Revenue Baseline (Authoritative Approved Pricing):**
- Student Learner: `$5.00 / month` | Independent Learner: `$10.00 / month` | Teacher / Head Teacher / Parent: `Free` | Trial: `72 hours (3 days)`
- **AI Cost Architecture Note:** Myro's current Socratic Study Copilot (`independent_engine.js`) runs **100% locally and deterministically** (`$0.00` external LLM API token cost, zero third-party PII exposure, enforced 50 msg/day fair-usage quota). If an external LLM (e.g., Gemini Flash) is integrated in a future phase, model ~$0.15–$0.35 / active Independent Learner / month under the existing 50 msg/day quota.

| Scale Tier (Active Learners) | Recommended Architecture | Est. Monthly Infra + Email + Backup Cost (USD) | Paid Revenue Potential (at 60% Student / 40% Indep paying mix, avg $7/mo) | Est. Gross Infra Margin |
| :--- | :--- | :---: | :---: | :---: |
| **100 users** (Controlled Pilot) | 1× 2 vCPU / 4 GB VPS + SQLite WAL + Cloudflare Free + Offsite S3/R2 backups + Transactional SMTP | **~$25 – $45 / mo** | ~$700 / mo (if paid) | ~94% |
| **1,000 users** (Multi-School Pilot) | 2× 2 vCPU / 4 GB App Nodes behind LB + Managed PostgreSQL (Basic) + Managed Redis (Sessions/Rate-Limits) + R2 Backups + Dedicated SMTP (Postmark/SES) | **~$110 – $170 / mo** | ~$7,000 / mo | ~97% |
| **2,500 users** (Regional Launch) | 2–3× 4 vCPU / 8 GB App Nodes + Managed PostgreSQL (HA) + Managed Redis + CDN + Monitoring (Sentry/Grafana) | **~$260 – $380 / mo** | ~$17,500 / mo | ~98% |
| **5,000 users** (National Growth) | 4× 4 vCPU / 8 GB App Nodes (auto-scaling) + Managed PostgreSQL (Primary + Read Replica) + Redis + Dedicated Worker + SES/Postmark | **~$520 – $750 / mo** | ~$35,000 / mo | ~98% |
| **10,000 users** (National Scale) | 6–8× 4 vCPU / 8 GB App Nodes + Managed PostgreSQL (High-IOPS Primary + Replicas + PgBouncer) + Redis Cluster + CDN + Full APM + Support Desk | **~$1,050 – $1,550 / mo** | ~$70,000 / mo | ~98% |

*Cost Assumptions:* Excludes payment-gateway transaction fees (typically ~2.9% + $0.30 Stripe or ~1–2% M-Pesa), optional external LLM API tokens if enabled later, and human support/curriculum staff salaries.

---

## 6. Six-Stage Controlled Rollout & Post-Launch Maintenance Programme (Part 28)

1. **Stage 1 — Internal Testing (Current):** Localhost QA with permanent accounts (`DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=true`).
2. **Stage 2 — Small Controlled Pilot (1–2 schools, 50–150 learners):** Deploy on HTTPS staging/pilot VPS, set `DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=false` & `MYRO_TESTING_MODE=false`, configure real `MYRO_SESSION_SECRET`, enable hourly offsite backups, collect teacher/student/parent feedback.
3. **Stage 3 — Expanded Pilot (5–10 schools, 500–1,000 learners):** Complete KICD/KNEC specialist curriculum review & static bank expansion (G6–9, G10 Core, IRE/HRE); migrate JSON writes (`db.json`/`teacher_db.json`) fully into SQLite/PostgreSQL.
4. **Stage 4 — Limited Production Release (Paid Subscriptions Enabled):** Connect verified Stripe & M-Pesa production credentials + sandbox-tested webhooks; obtain formal Kenyan Data Protection Act 2019 legal counsel sign-off on privacy notices & parental consent workflow.
5. **Stage 5 — Wider National Launch (2,500–10,000+ learners):** Horizontal multi-node deployment with Managed PostgreSQL + Redis + re-certified 2,500–10,000 user load test.
6. **Stage 6 — Ongoing Maintenance Cadence:** Daily uptime/error-rate/backup verification; weekly `scripts/db_hygiene.js` & `npm audit` security patching; termly KICD/KNEC curriculum updates and regression gate runs.
