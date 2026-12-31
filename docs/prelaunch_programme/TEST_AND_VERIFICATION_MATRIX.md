# Myro Pre-Launch Verification & Test Matrix

All counts below are exact observed results recorded after final edits on `http://localhost:3030`:

| Suite / Check Area | Total Cases | Passed | Failed | Notes & Verified Evidence |
| :--- | :---: | :---: | :---: | :--- |
| **Circular Dependency Check (`questions_bank.js` ↔ `primary_question_bank.js`)** | 2 | 2 | 0 | Verified zero Node circular property warnings in both `require` load orders. |
| **Curriculum & Static Pool Quality Audit (Grades 1–12)** | 1,776 items audited | 1,776 valid items | 0 invalid items | Deduplicated Grade 4 Kiswahili methali `ke-g4x-kis-03`; 9 written items rely on `modelAnswer` + `rubric`; 2 capitalization MCQs intentionally case-differentiated. |
| **Answer Evaluation & Academic Truth (`test_answer_validation.js`)** | 44 | 44 | 0 | Fractions, tolerance decimals, MCQ, T/F (English + Kiswahili), multi-select, short-answer, matching, ordering, rubrics. |
| **OWASP Security, RBAC/IDOR, Static Guard & Load (`test_phase3_4_security_and_readiness.js`)** | 51 | 51 | 0 | `.env`/DB/source 403 block, security headers, CORS allowlist, session revocation on password change, full RBAC matrix, SQLi/XSS rejection, 25-req concurrency. |
| **Headless Chrome/Edge Multi-Role Browser E2E (`browser_e2e_qa.js`)** | 24 | 24 | 0 | Homepage, `/pricing` (desktop 1440px, mobile 390px, tablet 768px — 0 overflow), `/privacy`, `/terms`, live browser logins & UI verification for `teststudent`, `testindependent`, `testteacher`, `testheadteacher`, `testparent`; Safeguarding/DPA UI & WCAG skip link verified on all 5 portals; 0 console/runtime errors, 0 5xx responses. |
| **Live Gmail SMTP STARTTLS Verification (`verifySmtpConnection()`)** | 1 | 1 | 0 | Connected & authenticated TLSv1.3 via `smtp.gmail.com:587` as `automyro@gmail.com`. Outgoing consumer emails remain suppressed during localhost testing mode; consumer inbox spam placement outside localhost was not tested (`Not Performed`). |
| **Enterprise Compliance, Payments, Trial 72h, Backup & Load (`enterprise_qa_suite.js`)** | 36 | 35 (36 in isolated run 1) | 1 threshold exceedance in combined back-to-back run | 35/35 functional checks passed (`teststudent`, `testindependent`, `testteacher`, `testheadteacher`, `testparent`, `kingmo`, `tunde` intact; 72h trial window + 48h reminder + 72h expiry lock; `$5/$10/Free` pricing; password reset & change; payment pending_integration + raw card rejection + HMAC webhook signature/idempotency; Safeguarding + Kenya DPA export/erasure; Grades 1–12 quiz isolation; isolated backup/restore verification; 10-way concurrent XP idempotency). In the combined back-to-back run all `60/60` parallel mixed API requests returned HTTP `200`, with `P50=1460.7ms`, `P95=3171.0ms` (exceeding `3000ms` assertion threshold vs `P50=1243.1ms`, `P95=2697.3ms` in the isolated benchmark run). |

## Cleanup & Preservation Verification
- Confirmed `backups/pre_enterprise_programme_20261130_200822` exists and restored cleanly in isolated temp directory.
- Verified zero leftover `qa_*` test users or outbox rows remain.
- Verified permanent/dev test accounts preserved intact: `teststudent`, `testindependent`, `testteacher`, `testheadteacher`, `testparent`, `kingmo`, `tunde`.
- Verified `PRAGMA integrity_check` returns `ok`.
