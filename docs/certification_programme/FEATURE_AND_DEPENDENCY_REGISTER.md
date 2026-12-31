# MYRO EDUCATION PLATFORM — SYSTEM DEPENDENCY MAP & COMPLETE FEATURE VERIFICATION REGISTER

**Certification Programme Baseline:** 2026-12-01  
**Target Workspace:** `C:\Users\Mo\Downloads\Myro-Education-Platform`  
**Runtime:** Node.js `v24.22.0` (single-process HTTP server, `http://localhost:3030`)  
**Repository Footprint:** `118` JS modules, `14` HTML pages, `134` test scripts, `1` external production npm package (`@netlify/blobs`, `0` known CVEs per `npm audit`).

---

## 1. System Architecture & Dependency Map (Section B1)

```text
[Browser Clients: Desktop 1440x900 / Tablet 768x1024 / Mobile 390x844]
  ├── Public Marketing & Auth: /, /pricing, /trial, /login-select, /teacher-register
  ├── Student Portal (/app — Grades 1–5 Playful UI, Grades 6–12 Scholar UI)
  ├── Independent Learner Portal (/independent — Grades 1–12 + Socratic Study Copilot)
  ├── Teacher Portal (/teacher — Classes, Assignments, Assessments, Question Gen, Marking)
  ├── Head Teacher Portal (/admin — Free Institutional Oversight, Faculty, Performance, Audit)
  ├── Parent / Guardian Portal (/parent — Linked Child Progress, Attendance, Weekly Reports)
  └── Owner Console (/owner — Platform Health, Security, Backups, Testing Controls)
            │
            ▼ (HTTP/1.1 + gzip + ETag + CSP + X-Frame-Options: DENY + HttpOnly Session Cookies)
[Core Application Server: server.js]
  ├── Auth, RBAC, Rate-Limiting & Guardrails:
  │     ├── testing_mode.js (dev-only email bypass; hard-refused under NODE_ENV=production)
  │     ├── security_service.js (scrypt salted hashes, token rotation, breach lockouts)
  │     └── safeguarding_service.js (child safety audit logging & content policies)
  ├── Curriculum & Assessment Engines:
  │     ├── curriculum_data.js (Kenyan CBC Grades 1–12 + 3 Senior School Pathways)
  │     ├── kicd_quiz_bank.js (1,576 unified static questions — 0 dupes / 0 bad keys)
  │     ├── curriculum_lesson_content.js (392 structured lessons; 254/254 G6–12 bank-backed)
  │     ├── intelligent_question_engine.js (adaptive selection, anti-repetition, G1–12)
  │     ├── answer_evaluator.js (44/44 unit-verified numeric/fraction/text/MCQ/rubric grading)
  │     ├── academic_engine.js (competency bands, class/school averages, mark-correction sync)
  │     ├── independent_engine.js (memoized grade subjects, local Socratic AI Copilot + safety guards)
  │     └── grade_homework_engine.js & progression_engine.js (XP, streaks, 24h cooldowns)
  ├── Role & Institutional Services:
  │     ├── teacher_data.js (schools, faculty, classes, versioned assignments, assessments, marks)
  │     ├── parent_progress_service.js (child linking, numeric score reports, isolation)
  │     ├── pricing_config.js (Authoritative $5 Student / $10 Indep / Free Teacher/HT/Parent / 72h Trial)
  │     └── payment_service.js (PCI-safe abstraction; raw card/CVV rejection; Stripe/M-Pesa adapters)
  ├── Operations, Reliability & Background Workers:
  │     ├── scheduler_service.js (20s job loop: deadline alerts from real teacher_db, 6h backups)
  │     ├── reliability_engine.js (consistent atomic backups, SHA-256 manifests, isolated restore drill)
  │     ├── email_service.js (Gmail SMTP TLSv1.3 transport; suppressed locally in dev testing mode)
  │     └── discord_bot.js / discord_webhook.js (owner operational telemetry — standby if unconfigured)
            │
            ▼
[Persistence Layer (Localhost Single-Node)]
  ├── data/myro_assessment.sqlite (SQLite WAL — 29 tables, PRAGMA integrity_check=ok, 0 FK errors, 7.79 MB)
  ├── data/db.json (Users, sessions, student progress, parent links, tokens — compacted 1.80 MB)
  ├── data/teacher_db.json (Schools, classes, versioned assignments, submissions, audit logs — 2.42 MB)
  └── data/platform_settings.json (Platform configuration)
```

### External Service & Infrastructure Dependencies

| External Dependency | Current Localhost Status | Impact When Absent | Production Requirement |
| :--- | :--- | :--- | :--- |
| **Stripe Billing & Webhooks** | `UNCONFIGURED` (keys absent) | Paid checkout/renewals return truthful unconfigured status; raw card payloads rejected `400`; unsigned webhooks rejected `503`. | Required before paid launch (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`). |
| **Safaricom M-Pesa Daraja API** | `UNCONFIGURED` (keys absent) | M-Pesa STK Push checkout unavailable; handled safely without fake activation. | Required before Kenyan mobile-money paid launch. |
| **Transactional Email (Gmail SMTP / Postmark / SES)** | `SUPPRESSED LOCALLY` (`DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=true`); TLSv1.3 handshake to `automyro@gmail.com` previously verified. | Instant account creation works locally without inbox roundtrip. | Must toggle bypass `false` & supply dedicated production SMTP credentials for pilot/launch. |
| **Cloud HTTPS Reverse Proxy (Nginx / Caddy / Cloudflare)** | `LOCALHOST HTTP ONLY` | `HSTS` and `Secure` cookie suffix auto-enable only under HTTPS/`NODE_ENV=production`. | Required for pilot and production deployment. |
| **Offsite Encrypted Backup Bucket (S3 / R2)** | `LOCAL SNAPSHOTS ONLY` | Local consistent snapshots + isolated restore drill verified; no offsite cloud copy yet. | Required for production DR compliance. |
| **Managed PostgreSQL + Redis Cluster** | `NOT PROVISIONED` | Single-node verified cleanly to **200 simultaneous in-flight requests / 121 RPS (`0%` error)**; not certified for 2,500–10,000 concurrent users. | Required before national multi-school scale (> 1,000 active learners). |
| **Discord Bot Gateway** | `STANDBY` (`DISCORD_BOT_TOKEN` unset) | Non-blocking; platform operates normally without bot token. | Optional owner ops telemetry. |

---

## 2. Complete Feature Verification Register (Section B2)

Classification definitions:
- **`IMPLEMENTED & VERIFIED`**: Tested end-to-end post-final-edit with direct empirical evidence.
- **`IMPLEMENTED — PARTIAL / NEEDS SPECIALIST REVIEW`**: Functional and verified technically, but requires Kenyan CBC academic specialist review or content expansion.
- **`BLOCKED (EXTERNAL CREDENTIALS / INFRA)`**: Code/abstraction implemented and safely guarded, but real external provider or cloud environment is not connected on localhost.

| Domain | Feature / Capability | Status | Verification Evidence |
| :--- | :--- | :--- | :--- |
| **Pricing & Trials** | Exact Pricing Matrix (`$5` Student, `$10` Independent, `Free` Teacher / Head Teacher / Parent) | **IMPLEMENTED & VERIFIED** | Verified via `GET /api/pricing`, zero-drift scan (`0` `$45`/`1,500` hits), and headless Chrome on `/`, `/pricing`, `/admin`. |
| **Pricing & Trials** | Exact 3-Day (`72.0000h`) Free Trial Policy & Copy + Anti-Trial-Abuse (`409` on repeat trial) | **IMPLEMENTED & VERIFIED** | Verified exact `72h` expiry, cancellation blocks paid AI (`403`), repeat trial denied (`409`), exact trial copy on `/`, `/pricing`, `/trial`. |
| **Authentication** | Scrypt Password Hashing, HttpOnly Session Cookies, Password-Change Token Revocation | **IMPLEMENTED & VERIFIED** | Verified `56/56` users use salted `scrypt`; password change immediately returns `401` on old tokens (`extreme_edge_case_suite.js`). |
| **Authentication** | Local Dev Email Bypass (`DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=true`) + Production Refusal | **IMPLEMENTED & VERIFIED** | Instant fake-email registration works locally; `NODE_ENV=production` with bypass=`true` or missing/weak `MYRO_SESSION_SECRET` hard-refuses (`exit 1`). |
| **Security / RBAC** | Role Isolation Across All 6 Portals + Case-Sensitivity Path Protection | **IMPLEMENTED & VERIFIED** | All 6 portals (`/Admin.html`, `/Teacher.html`, `/App.html`, `/Parent.html`, `/Independent.html`, `/Owner.html`) return `302` unauthenticated; API RBAC returns `401`/`403`. |
| **Security / HTTP** | CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, IP Rate Limit | **IMPLEMENTED & VERIFIED** | Verified live HTTP headers on `/` + per-IP & per-account login brute-force lockouts (`server.js`). |
| **Security / Supply Chain** | Lockfile Integrity & Dependency CVE Audit | **IMPLEMENTED & VERIFIED** | Generated `package-lock.json`; `npm audit --json` reports **`0` vulnerabilities** (`0` critical/high/moderate/low). |
| **Student Experience** | Grades 1–5 Playful UI & Grades 6–12 Scholar UI (No Wrong-Grade First-Load Flash) | **IMPLEMENTED & VERIFIED** | Verified Grade 1–5 child experience, Grade 8 scholar UI (`teststudent`), and all 12 grades registered & rendered cleanly. |
| **Curriculum (CBC)** | Full Grades 1–12 Coverage + Senior School 3 Pathways (STEM, Social Sciences, Arts & Sports) | **IMPLEMENTED — PARTIAL / NEEDS SPECIALIST REVIEW** | All 12 grades unblocked (`1,576` valid bank Qs, `254/254` non-tautological G6–12 lessons); G6–9 static depth, G10 Core subjects, IRE/HRE, and Senior technical electives flagged for KICD specialist review. |
| **Curriculum (KNEC)** | Classroom Competency Rubric (`EE` / `ME` / `AE` / `BE`) vs KNEC 8-Sublevel (`EE1`–`BE2`) | **IMPLEMENTED — PARTIAL / NEEDS SPECIALIST REVIEW** | Current 4-band (`80/65/50`) rubric works accurately end-to-end; academic policy decision required on optional KNEC 8-band scale. |
| **Answer Grading** | Multi-Format Answer Evaluation (MCQ, Numeric, Fractions, Units, Multi-Select, Short Answer, Rubrics) | **IMPLEMENTED & VERIFIED** | `test_answer_validation.js`: **`44 / 44` PASSED (`100%`)** including Kiswahili True/False and malformed input rejection. |
| **Independent Learning** | Independent Portal, Profile Validation, Grade Promotion (`gradeHistory[]`), 24h Cooldown | **IMPLEMENTED & VERIFIED** | Invalid email (`400`), duplicate email (`409`), invalid grade (`400`), Grade `8->9` archives `gradeHistory[]`; exact `86,400,000 ms` 24h cooldown across devices; brand-new user starts at genuine `0` XP/streak. |
| **AI Study Copilot** | Local Socratic CBC Tutor, Role/Trial Gate, 50/day Quota, Prompt-Injection & Childline 116 Guard | **IMPLEMENTED & VERIFIED** | Local deterministic engine (`$0` API cost, zero PII sent externally); Student & expired trials blocked (`403`); prompt-injection blocked; distress redirects to **Childline Kenya 116**; CBC Calculus/Biology/Devolution accurate. |
| **Teacher Workflow** | School Link, Class Creation, Join Codes, Draft/Publish Assignments, Non-Repeating Quiz Generator | **IMPLEMENTED & VERIFIED** | Full Head Teacher -> Teacher -> Class -> Student workflow verified; 2 consecutive G8 Math quiz generations returned `0` overlap + G12 unlocked + independent validation report. |
| **Marking & Versioning** | Auto + Manual Marking, Mark Correction Propagation, Content Versioning (`v1->v2`), Late Flags | **IMPLEMENTED & VERIFIED** | Revised marks (`7->9/10`) propagate cleanly across submission, audit trail, student, class (`90%`), parent (`9/10`), and school (`90% EE`) with zero duplicate XP; editing post-submission increments `version` & preserves historical student score (`10/10`); past-due flagged `isLate=true`; assessment marks persist cleanly (`DEF-007` fixed). |
| **Head Teacher Portal** | Free Institutional Dashboard, Faculty Connect/Disconnect, Live School Analytics, School-Scoped Audit | **IMPLEMENTED & VERIFIED** | Renders `Free ($0.00 / month USD)`, real zero/live enrolment, zero fake Grace Kariuki data, teacher disconnect removes from active roster, notification preferences persist on reload, school-isolated audit logs. |
| **Parent Portal** | Code-Based Child Linking, Revocation, Clean Numeric Score Reports, Unrelated-Parent Isolation | **IMPLEMENTED & VERIFIED** | Unlinked & unrelated parents blocked (`403`); linked parent views exact `9/10 (90%)` without `NaN` or double-score corruption; link revocation immediately enforces `403`. |
| **Background Scheduler** | Real Assignment/Assessment Deadline Reminders & Automated 6h Backups | **IMPLEMENTED & VERIFIED** | Reads real `teacher_db.json` items, notifies only unsubmitted enrolled learners in user timezone, skips invalid dates cleanly (`400` on creation; fallback to `Africa/Nairobi` on invalid query tz). |
| **Data Integrity & DR** | SQLite WAL Integrity, JSON Compaction Hygiene (`db_hygiene.js`), Consistent Backup & Isolated Restore Drill | **IMPLEMENTED & VERIFIED** | `PRAGMA integrity_check=ok`, `0` FK errors; `db.json` compacted `-43.4%`; isolated restore drill verified `29/29` SQLite tables + SHA-256 checksums + canary (`canaryPassed: true`). |
| **Performance & Caching** | `gzip` Compression, `ETag` (`304`), Dirty-Write Guards, Memoized Subjects, Load-Tested Single Node | **IMPLEMENTED & VERIFIED** | `/` wire size `-82.5%` (`244.6 KB -> 42.9 KB`), `304` verified; isolated 12-endpoint benchmark certified **200 concurrent in-flight requests / 112–121 RPS (`0%` error, `0` 5xx, `0` timeouts)** (8.4× improvement). |
| **Accessibility & Responsive** | WCAG 2.2 AA Baseline (Landmarks, Skip Links, `:focus-visible`, Labels) + Desktop/Tablet/Mobile Fit | **IMPLEMENTED & VERIFIED** | All 6 portals verified with `.myro-skip-link`, `:focus-visible`, `<main>`/`#main-content`, `0` missing `alt`, `0` unlabeled visible inputs, `0px` horizontal overflow on `390×844` mobile & `768×1024` tablet. |
| **CI / Release Gates** | Automated Release-Gate Script (`scripts/run_release_gates.js`) + GitHub Actions Workflow | **IMPLEMENTED & VERIFIED** | `12 / 12` automated release gates passed cleanly; `.github/workflows/ci-release-gates.yml` configured to block merges on failure. |
| **Live Payment Checkout** | Real Stripe Card / M-Pesa STK Push Billing & Signed Webhook Activation | **BLOCKED (EXTERNAL CREDENTIALS)** | Requires live/sandbox Stripe & M-Pesa Daraja credentials before enabling paid subscriptions. |
| **National Multi-Node Scale** | 2,500 – 10,000 Simultaneous Active Users on Cloud HA Cluster | **BLOCKED (CLOUD INFRASTRUCTURE)** | Requires Managed PostgreSQL + Redis + multi-node load-balanced cluster (architectural migration plan documented in `OPERATIONS_DR_AND_COST_PLAYBOOK.md`). |
| **Legal & Regulatory** | Kenya Data Protection Act 2019 Privacy Policy, Child Parental Consent & ODPC Registration | **BLOCKED (LEGAL COUNSEL REVIEW)** | Technical child-safeguarding, encryption/scrypt, and parent-linking controls implemented; formal Kenyan legal counsel sign-off required prior to public launch. |
