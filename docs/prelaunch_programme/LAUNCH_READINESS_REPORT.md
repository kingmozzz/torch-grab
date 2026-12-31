# Myro Enterprise Pre-Launch Engineering & Readiness Report

## 1. Executive Decision
**Launch-Readiness Decision: `CONDITIONALLY READY (NOT YET READY FOR UNATTENDED PUBLIC PRODUCTION ROLLOUT)`**

The Myro localhost engineering build (`http://localhost:3030`) has resolved its identified architectural circular dependency, error-message leaks, pricing/trial inconsistencies, missing payment abstraction, broken password-change/invoice buttons, safeguarding/DPA 2019 gaps, SEO indexing holes, and duplicate/accessibility issues.

However, **four non-engineering / infrastructure blockers** must be closed before commercial public launch:
1. **Live Payment Provider Integration (`pending_integration`)**: Stripe & M-Pesa API/webhook secrets are not configured; real paid checkouts cannot execute until credentials are connected in a TLS/HTTPS staging/production environment.
2. **Independent Curriculum Specialist Review**: Grades 11–12 Senior School items and newly authored lower/upper primary Kiswahili & Religious Education items require independent KICD/KNEC subject-expert pedagogical sign-off.
3. **Legal & Data Protection Officer Sign-Off**: Formal Kenya DPA 2019 (ODPC registration & Section 33 DPIA for minors) and UK GDPR Children's Code review of parental-consent mechanisms and cross-border SMTP transfers.
4. **Concurrency & Horizontal Scale Migration**: Under heavy 60-way simultaneous burst load across all JSON-backed endpoints, latency reached `P95=3171.0ms` in combined regression testing (`P95=2697.3ms` isolated) because legacy JSON stores (`db.json` ~3.0MB, `teacher_db.json` ~3.66MB) still live outside SQLite for several dashboard queries.

---

## 2. Major Remediations Implemented
1. **Architecture & Reliability**:
   - Eliminated Node circular dependency warnings between `questions_bank.js`, `kicd_quiz_bank.js`, and `primary_question_bank.js`.
   - Removed raw `err.message` / `e.message` HTTP 500 error leakage in `server.js` and added a global unhandled async rejection guard around `http.createServer(handleRequest)`.
   - Removed redundant `loadDb(true)` synchronous 3MB disk reload on `GET /api/independent/overview`.
2. **Authoritative Single-Source Pricing & 3-Day (72-Hour) Free Trial**:
   - Standardized `platform_config.js`, `pricing_config.js`, `time_service.js`, `assessment_db.js`, `server.js`, `email_service.js`, `legal_documents.js`, `discord_monitoring_service.js`, `backup_service.js`, `dev_test_accounts.js`, `owner_registry_service.js`, `index.html`, `independent.html`, `login-select.html`, `independent-login.html`, and `owner.html` onto **`$5.00 / month` Student**, **`$10.00 / month` Independent Learner**, **`Free` Teacher / Head Teacher / Parent**, and **strictly `3 days (72 hours UTC)` free trial**.
   - Preserved legitimate learning milestone streaks (such as `"14-Day Study Streak"` / `"Consistent Learner"`).
3. **Payments & Transactional Email Hardening**:
   - Built `payment_service.js` + SQLite `payment_transactions` & `payment_webhook_events` tables, raw card/PIN blocking (`400`), truthful `501 pending_integration` checkout status, timing-safe HMAC webhook verification, and atomic idempotency.
   - Upgraded `email_service.js` with persistent SQLite `email_outbox`, deduplication via `reference_key`, exponential backoff retries, and live verified TLSv1.3 Gmail SMTP STARTTLS handshake readiness (`automyro@gmail.com`).
4. **Safeguarding, Kenya DPA 2019 / GDPR, UI Bug Fixes & SEO**:
   - Built `safeguarding_service.js` + shared `/myro_privacy_safeguarding_ui.js` controls across portals (`/app`, `/independent`, `/teacher`, `/parent`, `/admin`) with self-service JSON Data Export, Safeguarding Report submission, Erasure Request logging, keyboard focus-visible rings, and WCAG skip-to-main navigation links.
   - Replaced dead/fake UI actions: fixed Student Settings (`app.html`) & Teacher Settings (`teacher.html`) password forms to execute real authenticated `/api/auth/change-password` calls instead of fake toasts; replaced `admin.html`'s fake "Download Latest Invoice" toast with truthful Free-tier disclosure.
   - Added `robots.txt`, `sitemap.xml`, and `X-Robots-Tag: noindex, nofollow, noarchive` on private portal, auth, dev, and API routes.
5. **Curriculum & Accessibility Quality**:
   - Resolved Grade 4 Kiswahili duplicate proverb (`ke-g4x-kis-03`) across 1,776 static questions (`Grades 1–12`).
   - Verified zero uncaught JavaScript errors, zero HTTP 500s, and zero horizontal overflow on desktop/tablet/mobile viewports.

## 3. Operational Runbook Notes (Localhost & Staging)
- Pre-programme baseline backup preserved at: `backups/pre_enterprise_programme_20261130_200822`.
- Server runs cleanly on `http://localhost:3030` (`MYRO_TESTING_MODE=true` preserved locally; `isDevelopmentOnlyAllowed()` strictly blocks testing routes under `NODE_ENV=production`).
- Permanent & test accounts verified working: `teststudent`, `testindependent`, `testteacher`, `testheadteacher`, `testparent`, `kingmo`, `tunde`.
