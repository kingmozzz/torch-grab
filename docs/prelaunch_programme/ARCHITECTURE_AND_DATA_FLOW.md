# Myro Education Platform — Architecture, Data Stores & Request Flow

## 1. Platform Runtime Overview
- **Runtime**: Node.js (`v24.22.0`), native `http` server (`server.js`), zero external runtime dependencies beyond `@netlify/blobs` (local mode stores atomically to `data/`).
- **Primary Port (Local Development)**: `http://localhost:3030`
- **Core Modules Verified**:
  - `server.js` — HTTP router, authentication, RBAC guards, SSR bootstrap injection (`injectLearnerBootstrapHtml`), security headers, `X-Robots-Tag: noindex, nofollow, noarchive` on private portals & APIs.
  - `platform_config.js` & `pricing_config.js` — Single source of truth for subscription plans (`$5.00/mo` Student, `$10.00/mo` Independent Learner, `Free` Teacher/Headteacher/Parent), `3-day (72-hour)` free trial policy, Academic Year, and KICD Grades 1–12 classification.
  - `assessment_db.js` — Node 24 built-in `node:sqlite` (`DatabaseSync`, WAL mode, `foreign_keys = ON`, `busy_timeout = 10000`) persisting authoritative transactional tables.
  - `payment_service.js` — Payment provider abstraction layer (`pending_integration` until live Stripe/M-Pesa credentials exist; HMAC webhook verification; SQLite idempotency; raw card/PIN rejection).
  - `safeguarding_service.js` — Child safeguarding concern reporting, adult-child boundary verification, self-service Kenya DPA 2019 / UK GDPR data export & deletion requests.
  - `email_service.js` — Native TLS/STARTTLS RFC 5321 Gmail SMTP client (`automyro@gmail.com`) with SQLite-backed `email_outbox`, deduplication, and exponential backoff (`30s`, `120s`, `600s`).
  - `scheduler_service.js` — Periodic worker (`20s` interval) handling email outbox retries, notification deliveries, 24h assignment alerts, 48h/72h trial reminders/expiry, and consistent database backups.

## 2. Database Architecture (`data/myro_assessment.sqlite` + Legacy JSON)
The SQLite WAL database hosts transactional and compliance tables including:
- Learning & Integrity: `primary_questions` (1,192 rows), `student_question_history`, `daily_activity_locks`, `active_assessment_sessions`, `xp_idempotency_ledger`, `student_lesson_progress`, `student_competency_mastery`, `active_study_intervals`.
- Identity, Consents & Lifecycle: `pending_registrations`, `registered_emails`, `registered_usernames`, `user_subscriptions`, `user_legal_consents`.
- Email, Payments & Compliance (Added in Pre-Launch Programme): `email_outbox`, `payment_transactions`, `payment_webhook_events`, `safeguarding_reports`, `user_data_requests`, `platform_audit_log`.

> [!NOTE]
> `data/db.json` and `data/teacher_db.json` continue storing legacy/structured account & classroom collections synchronized with SQLite identity/subscription registries. Eliminating synchronous `loadDb(true)` on `/api/independent/overview` improved 60-request concurrent P50/P95 latency by removing repeated 3MB disk reloads. Full long-term migration of remaining JSON collections to SQLite remains an architectural scale recommendation.
