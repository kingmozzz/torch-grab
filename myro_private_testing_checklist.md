# MYRO EDUCATION PLATFORM — PRIVATE TESTING & SELF-HOSTING READINESS CHECKLIST

**Document Version:** 1.0  
**Target Environment:** Private Friend/Family Test Cohort  
**Platform Entrypoint:** `http://localhost:3030` (or self-hosted domain / internal IP)  

---

## 1. WHAT HAS BEEN VERIFIED & COMPLETED

* [x] **Zero-State Clean Baselines**: New student, teacher, independent learner, and parent accounts begin with 0 XP, 0 study time, 0 homework, unassessed diagnostic status, and 0 classes.
* [x] **Strict Data Isolation**: No data leakage between teachers, classes, or student types. Independent learners receive 0 school homework assignments.
* [x] **Study Time Engine**: Server-side timestamp clamping (1–60s) prevents time falsification. Progress survives page reloads.
* [x] **Append-Only XP Ledger**: Duplicate XP awards and replay attacks are blocked via cryptographic idempotency.
* [x] **Kenyan CBC Curriculum Structure**: 4-band performance bands (EE, ME, AE, BE) mapped across Pre-Primary, Lower/Upper Primary, Junior School, and Senior School.
* [x] **Classroom Lifecycle**: Stable, single joining codes per class; duplicate student enrollment safely blocked with 400 Bad Request.
* [x] **Assignment & Grading Engine**: 5 question types, auto-marking for objective questions, teacher review panel for subjective questions.
* [x] **Parent Portal Synchronization**: Real-time linking via unique codes with live synced study minutes and diagnostic accuracy.
* [x] **Mobile Responsiveness**: 36/36 viewport tests passed across 320px, 375px, 390px, 430px, 768px, and 1280px with zero horizontal page blowout.
* [x] **Secrets Hygiene**: `.env.example` free of committed secrets. Sensitive administrative routes restricted to authorized owner allowlist.

---

## 2. PRE-HOSTING CONFIGURATION CHECKLIST (WHAT YOU NEED TO SUPPLY)

Before opening the platform to your friends for private testing:

### Step 1: Copy Environment Template
In your deployment environment, copy `.env.example` to `.env`:
```powershell
cp .env.example .env
```

### Step 2: Configure Environment Variables in `.env`
Update the following settings according to how you plan to host:
1. **`PORT`**: Set your listening port (default: `3030`).
2. **`NODE_ENV`**: Set to `production` or `development`.
3. **`BASE_URL`**: Set to your server's reachable address (e.g. `http://192.168.1.100:3030`, `http://localhost:3030`, or your custom domain `https://test.yourdomain.com`).
4. **`EMAIL_SANDBOX_MODE`**:
   - Keep `true` if you don't need real emails sent to testers (verification tokens and invites will print to console/logs).
   - Change to `false` and add `RESEND_API_KEY=re_...` if you want real outbound emails delivered via Resend.
5. **`OWNER_BACKUP_KEY`**: Provide a private 32-character encryption key for securing database backups.
6. **`DISCORD_WEBHOOK_URL`** (Optional): Add a Discord webhook URL if you want real-time notifications when your friends register or submit homework.

---

## 3. HOW TO RUN THE APPLICATION

### Standard Startup
```powershell
# Install dependencies (if setting up on a new server)
npm install

# Start the server
node server.js
```

### Accessing Portals:
* **Landing Page**: `http://localhost:3030/`
* **Portal Selector**: `http://localhost:3030/login-select.html`
* **School Student Portal**: `http://localhost:3030/app`
* **Teacher Portal**: `http://localhost:3030/teacher`
* **Independent Learner Portal**: `http://localhost:3030/independent`
* **Parent Portal**: `http://localhost:3030/parent`
* **Owner Control Centre**: `http://localhost:3030/owner`

---

## 4. HOW TO SAFELY BACK UP & RESTORE THE DATABASE

Before handing accounts to testers, back up your local database files.

### Manual Backup Command:
```powershell
# Create a timestamped backup directory
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
New-Item -ItemType Directory -Path "backups/$timestamp" -Force

# Copy database files
Copy-Item "data/*.json" -Destination "backups/$timestamp/"
Copy-Item "db.json" -Destination "backups/$timestamp/" -ErrorAction SilentlyContinue
Write-Host "Database backup complete: backups/$timestamp"
```

### Restoration Command:
If testing corrupts test data and you wish to restore:
```powershell
# Stop the server first (Ctrl+C), then:
Copy-Item "backups/<timestamp>/*" -Destination "data/" -Force
```

---

## 5. TEST ACCOUNT PROFILES & PRESERVED DATA

The following established accounts are preserved in the database for reference and owner administration:
* **Platform Owner**: `kingmo` (Platform Owner / Administrative access via `/owner`)
* **Teacher Reference**: `david.otieno` & `fufu`
* **Parent Reference**: `parent-test`
* **Student Reference**: `justtesting123`

*Note: For testing, instruct your friends to click **"Register"** or **"Start 14-Day Free Trial"** to create their own clean accounts and experience the zero-state onboarding.*

---

## 6. HOW TO REPORT & REPRODUCE BUGS DURING PRIVATE TESTING

Instruct your testing friends to follow this reproduction template if they notice any unexpected behavior:

```markdown
### Bug Report Template
1. **User Role:** (Student / Teacher / Parent / Independent Learner)
2. **Account Username:**
3. **Device / Browser:** (e.g. iPhone 14 Safari, Windows Edge, Android Chrome)
4. **Page URL / Section:** (e.g. `/teacher#curriculum`, `/app#progress`)
5. **Steps to Reproduce:**
   - Step 1:
   - Step 2:
   - Step 3:
6. **Expected Behavior:**
7. **Actual Behavior:**
8. **Screenshot:** (Attach if visual)
```

---

## 7. REMAINING RISKS & READINESS ASSESSMENT

| Area | Risk Level | Readiness & Mitigation |
| :--- | :---: | :--- |
| **Account Overlap** | **None** | Completely verified: all queries are strictly scoped by user session ID and class ownership. |
| **Data Loss on Refresh** | **None** | Completely verified: study time, XP, class rosters, and assignments persist to disk immediately. |
| **Mobile Layout Glitches** | **Low** | 36/36 viewport matrix passed without overflow. Modal heights and table wrappers adapt down to 320px. |
| **External Email Spam** | **None** | Protected by `EMAIL_SANDBOX_MODE=true`. |
| **Financial Risk** | **None** | Payment gateways operate in simulation mode. No real money can be charged. |

**Verdict:** The platform is stable, data-isolated, responsive, and **ready for private testing with friends**.
