# MYRO EDUCATION PLATFORM — PRODUCTION RELEASE, NETLIFY DEPLOYMENT & ROLLBACK RUNBOOK

**Release Version:** `v2026.12.02`  
**Prepared:** `2026-12-02`  
**Three Isolated Project States:**
1. **Original Pre-Release Safety Backup (Untouched & Verified):**  
   `C:\Users\Mo\Downloads\MYRO_COMPLETE_BACKUP_2026-12-02_PRE_RELEASE`
2. **Active Localhost Development Application (`http://localhost:3030`):**  
   `C:\Users\Mo\Downloads\Myro-Education-Platform`
3. **Clean Verified Netlify Release Project:**  
   - Versioned Release: `C:\Users\Mo\Downloads\MYRO_NETLIFY_RELEASE_2026-12-02`
   - Synced Netlify Deployment Copy: `C:\Users\Mo\Downloads\Myro-Netlify-Deployment`

---

## 1. Architecture Summary & Backend Persistence Strategy

Myro's local application runs a zero-framework Node.js 24 HTTP server (`server.js`) using:
- Transactional SQLite WAL (`node:sqlite` in `assessment_db.js` -> `data/myro_assessment.sqlite`)
- Atomic JSON stores (`data/db.json`, `data/teacher_db.json`) with multi-tier `storage_adapter.js` (Netlify Blobs / external REST / local filesystem).

### Recommended Production Deployment Architecture
- **Frontend CDN (Netlify):** Deploy `MYRO_NETLIFY_RELEASE_2026-12-02` (or `Myro-Netlify-Deployment`). Netlify runs `node scripts/build_netlify_release.js --in-place` and publishes **strictly `public/`** (`57` verified browser assets + pre-rendered `privacy.html` & `terms.html`). Zero backend `.js` source files, `.env` files, backup keys, or user databases exist inside `public/`.
- **Production Backend (Durable Database — Recommended for Paid/School Launch):**
  - Host the Node.js 24 backend (`server.js`) on a persistent Node host (e.g., Render, Railway, Fly.io, or Linux VPS with persistent disk or managed PostgreSQL) and update `netlify.toml` `/api/*` rewrite destination to `https://<your-backend-host>/api/:splat`.
  - **Why:** Serverless AWS Lambda / Netlify Functions run on an ephemeral `/tmp` filesystem; persistent SQLite (`myro_assessment.sqlite`) MUST NOT rely on serverless `/tmp` for durable production student records.
- **Netlify Serverless Private Preview Mode (Supported with Fail-Safe Gate):**
  - `netlify/functions/api.js` bridges `/api/*` directly to `server.js` using Node.js 24 (`NODE_VERSION = "24"`), strict CORS origin allowlist, and `EventEmitter` response compatibility.
  - Enable **Netlify Blobs** and set `REQUIRE_PERSISTENT_STORAGE=true` in Netlify environment variables so JSON user/class data persists across containers and fails safely (`503 PERSISTENT_STORAGE_REQUIRED`) if unconfigured.

### Required Production Environment Variables (Never Commit to Git)
Configure strictly inside the Netlify / host Environment Variables dashboard:

| Variable | Value / Requirement | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Activates production startup security guards, HSTS, `; Secure` cookies, disables dev endpoints |
| `NODE_VERSION` | `24` | Required for native `node:sqlite` (`>=22.13.0`) |
| `MYRO_SESSION_SECRET` | Random 64-character hex string | Signs HMAC-SHA256 stateless session cookies (`server.js` refuses startup if weak/missing) |
| `AUTH_TEST_MODE` | `false` | Strictly disables dev password shortcuts (`server.js` refuses startup if `true` in production) |
| `MYRO_TESTING_MODE` | `false` | Strictly disables local dev testing mode |
| `DEVELOPMENT_EMAIL_VERIFICATION_BYPASS` | `false` | Enforces real 6-digit email verification (`server.js` refuses startup if `true` in production) |
| `REQUIRE_PERSISTENT_STORAGE` | `true` | Prevents silent serverless fallback to ephemeral `/tmp` |
| `BASE_URL` | `https://<your-domain>` | Used for transactional email CTA links & CORS allowlist |
| `ALLOWED_ORIGINS` | `https://<your-domain>` | Strict comma-separated CORS origin allowlist (zero wildcard `*`) |
| `EMAIL_SERVICE_HOST` / `PORT` / `USER` / `PASSWORD` | Authenticated SMTP credentials | Dispatches verification codes, 3-day trial notices, and password resets |
| `MYRO_OWNER_PASSWORD` | Strong private password | Sets owner credentials without hardcoding in source |
| `OWNER_BACKUP_KEY` | Random 32+ char secret | AES-256-GCM key for encrypted database backups |

---

## 2. Rebuilding & Verifying Parity Before Any Release

From `C:\Users\Mo\Downloads\Myro-Education-Platform`:
```bash
node scripts/build_netlify_release.js --output "C:\Users\Mo\Downloads\MYRO_NETLIFY_RELEASE_2026-12-02"
node scripts/run_release_gates.js
```
Inspect `RELEASE_MANIFEST.json` inside the release folder and confirm:
- `counts.parityMismatches === 0`
- `securityVerification.passed === true`
- `securityVerification.errors.length === 0`

---

## 3. Rollback & Recovery Procedures

> **Golden Rule:** NEVER overwrite, modify, or deploy from `C:\Users\Mo\Downloads\MYRO_COMPLETE_BACKUP_2026-12-02_PRE_RELEASE`.

### A. Roll Back a Netlify Deployment (Instant, Zero Data Loss)
1. Open your site in the **Netlify Dashboard -> Deploys**.
2. Locate the last known good production deploy.
3. Click **Options (...) -> Publish deploy** to restore the previous immutable CDN build and serverless bundle immediately.

### B. Verify & Restore the Pre-Release Safety Backup (Isolated Test First)
1. Verify all 645 SHA-256 checksums and test decryption + SQLite integrity inside an isolated temporary sandbox (zero effect on live files):
   ```bash
   node "C:\Users\Mo\Downloads\MYRO_COMPLETE_BACKUP_2026-12-02_PRE_RELEASE\restore_and_verify.js" ^
     --key-file "C:\Users\Mo\Downloads\Myro-Education-Platform\.owner_backup_key"
   ```
2. To restore into a clean recovery directory:
   ```bash
   node "C:\Users\Mo\Downloads\MYRO_COMPLETE_BACKUP_2026-12-02_PRE_RELEASE\restore_and_verify.js" ^
     --key-file "C:\Users\Mo\Downloads\Myro-Education-Platform\.owner_backup_key" ^
     --restore-to "C:\Users\Mo\Downloads\Myro-Restored-Recovery"
   ```
3. Inside the restored directory:
   ```bash
   npm ci --omit=dev
   node scripts/run_release_gates.js --offline
   node server.js
   ```

### C. Database-Only Rollback / Failed Migration Recovery
1. Stop the running Node server cleanly (`Ctrl+C` or process manager stop) so SQLite WAL flushes cleanly.
2. Copy the current `data/` directory to an incident snapshot folder (`data_incident_<timestamp>`) for forensics.
3. Restore the verified pre-change database snapshot (`data/myro_assessment.sqlite`, `data/db.json`, `data/teacher_db.json`, `data/platform_settings.json`) from the decrypted backup restore directory (delete stale `.sqlite-wal` and `.sqlite-shm` files when replacing `.sqlite` with a clean `VACUUM INTO` snapshot!).
4. Run `PRAGMA integrity_check;` and `PRAGMA foreign_key_check;` to confirm `ok` and `0` errors before restarting the server.

### D. Environment Configuration Recovery
- Local `.env` is preserved encrypted inside `encrypted_vault/dot_env.enc` (decrypted automatically during `--restore-to` with `--key-file`).
- For Netlify / cloud production, maintain a secure password-manager copy of all variables in Section 1 and re-apply via Netlify Dashboard -> Site Configuration -> Environment Variables -> Trigger Clear Cache & Redeploy.
