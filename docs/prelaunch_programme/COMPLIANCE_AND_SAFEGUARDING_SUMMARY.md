# Myro Compliance, Child Safeguarding & Data Protection Summary

## 1. Child Safeguarding & Role Isolation (`safeguarding_service.js`)
- **Reporting Channel**: Authenticated users (students, independent learners, parents, teachers, admins) can report safety/content/conduct concerns directly from portal Privacy & Safety settings (`POST /api/safeguarding/report`) and view their own submissions (`GET /api/safeguarding/my-reports`). Platform owner oversight routes (`GET /api/owner/safeguarding/reports`, `POST /api/owner/safeguarding/resolve`) manage triage.
- **Adult-to-Child Communication Boundaries**:
  - Teachers can manage and view only students enrolled in classes/schools belonging to their authorized `schoolId` / `teacherProfileId`.
  - Parents/guardians can view read-only progress strictly for learners linked via active, revocable `parentLinks` records (verified via `canAdultAccessLearnerRecord` and RBAC enforcement).
  - Unlinked Independent Learners are isolated from school classrooms and adult teacher access.
  - Private AI Study Assistant chat histories remain excluded from parent oversight summaries.

## 2. Kenya Data Protection Act 2019 & UK GDPR Controls
- **Self-Service Data Export (`GET /api/privacy/export-my-data`)**: Authenticated users can download a structured JSON archive of their profile, subscription lifecycle, legal consents, completed lessons, mastery records, question history counts, notifications, transactions, safeguarding reports, and data requests. Password hashes, salts, session tokens, and unrelated accounts are excluded.
- **Self-Service Erasure / Rectification Request (`POST /api/privacy/deletion-request`)**: Logs a verifiable formal request in `user_data_requests` (`pending_review`) for owner/administrator fulfillment without silently bypassing statutory school or security audit trails.
- **Consent Ledger (`user_legal_consents`)**: Persists accepted privacy policy (`2026.2-KE`), terms of service, and subscription terms versions with UTC timestamps.
- **Account Deletion**: `account_cancellation_confirmation` & `/api/trial/cancel` strictly deactivate paid/trial features while preserving learning records and explicitly require separate formal erasure submission for deletion.

## 3. Public Search Indexing & Static Asset Hygiene
- `robots.txt` permits public pages (`/`, `/why-myro`, `/learning-areas`, `/our-impact`, `/pricing`, `/trial`, `/privacy`, `/terms`) and disallows `/app`, `/independent`, `/teacher`, `/parent`, `/admin`, `/owner`, `/dev/`, and `/api/`.
- `sitemap.xml` lists canonical public routes.
- `server.js` emits `X-Robots-Tag: noindex, nofollow, noarchive` HTTP response headers across private portal, authentication, dev, and API routes.
- Path allowlisting blocks direct HTTP access (`403`) to `.env`, `.owner_backup_key`, `/data/`, `/backups/`, `/logs/`, server `.js` modules, and path-traversal attempts (`..%2f`).

## 4. Legal & Regulatory External Sign-Off Required
Technical controls are implemented and tested; however, full public launch requires **qualified external legal / Data Protection Officer review** covering:
- Kenya Office of the Data Protection Commissioner (ODPC) registration & Data Protection Impact Assessment (DPIA) for children's processing (KDPA Section 33).
- Age-appropriate parental consent verification procedures for Independent Learners under 18 (Kenya KDPA / UK Children's Code if serving UK residents).
- Cross-border transfer notices (Gmail SMTP / hosting regions).
