# Torch Grab — Kenyan CBC Education & School Management Platform

Official Torch Grab web platform serving schools, Head Teachers, teachers, students, parents/guardians, and independent learners across **Kenyan Competency-Based Curriculum (CBC) Grades 1–12**, operating across the **United Kingdom and Kenya**.

- **Official Contact Email:** `torchgrabservice@gmail.com`
- **Runtime:** Node.js 22.13+ / Node.js 24 LTS (uses native `node:sqlite` WAL storage — minimal external dependencies)

---

## Key Platform Systems

1. **Public Website & Official Pricing (`/`, `/pricing`, `/privacy`, `/terms`)**
   - Torch Grab brand identity (Africa/TG symbol, Navy `#10243A` & Teal `#128F88`)
   - Automatic School Capacity Pricing Calculator in Kenyan Shillings (KSh):
     - **Starter** (1–399 students): `KSh 3,600` / academic term
     - **Growth** (400–799 students): `KSh 6,000` / academic term
     - **Advanced** (800–1,199 students): `KSh 8,000` / academic term
     - **Premium** (1,200+ students): `KSh 10,000` / academic term
   - Shared 3-day school free trial; separate Independent Learner USD subscription
   - UK GDPR / DPA 2018 & Kenya Data Protection Act 2019 Privacy Policy and Terms
2. **School Registration, Head Teacher Administration & Automatic Teacher Approval (`/headteacher-register`, `/teacher-register`, `/admin`)**
   - Centralised school student capacity shared across all classes/subjects (unique student counting with atomic SQLite transactions)
   - Head Teacher unique school connection code (view, copy, regenerate, revoke)
   - Mandatory school code during teacher registration with grouped CBC Grades 1–12 selector and automatic real-time approval (no second code entry)
3. **Teacher Classroom, Homework, Quiz & Marks Workspace (`/teacher`)**
   - Multi-class subject creation and class-specific student joining codes
   - Assignments, rubric marking, CBC curriculum question bank & quizzes
4. **Advanced School Academic Management System (`/api/academic/*`)**
   - **System 1:** Examination creation (single & multi-class), timetable conflict detection, CSV bulk marks import (validated preview + commit), formal submit → return/approve → publish workflow, and immutable post-publication audited amendments
   - **System 2:** Automated CBC Term Report Cards with configurable CA/Exam weighting, incomplete-record publication blocking, and native zero-dependency binary PDF downloads (individual & bulk class PDFs)
   - **System 3:** Central Student Academic Profiles, inline SVG subject/term charts, constructive Early Academic Support indicators & intervention logs, and Head Teacher School Academic Insights
5. **Student Portal (`/app`), Parent Progress Centre (`/parent`) & Independent Learner Portal (`/independent`)**
   - Strict role isolation; students and verified linked parents see only published examination results and officially published PDF report cards.

---

## Quick Start for Internal Team Testing

### 1. Prerequisites
- **Node.js `>= 22.13.0`** (Node.js 24 LTS recommended; check with `node -v`)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your local values (**never commit `.env`**):

```bash
cp .env.example .env
```

Recommended local team-testing `.env` settings (enables instant registration without external SMTP while keeping production secrets out of source code):

```env
PORT=3030
NODE_ENV=development
BASE_URL=http://localhost:3030
MYRO_SESSION_SECRET=replace_with_a_random_64_hex_secret_for_local_testing
MYRO_TESTING_MODE=true
DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=true
EMAIL_SERVICE_USER=torchgrabservice@gmail.com
EMAIL_FROM_NAME=Torch Grab
EMAIL_FROM_ADDRESS=torchgrabservice@gmail.com
```

> **Production / Staging Email Delivery:** Set `MYRO_TESTING_MODE=false`, `DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=false`, `NODE_ENV=production`, and provide a valid Gmail App Password in `EMAIL_SERVICE_PASSWORD`.

### 4. Start the Server
```bash
npm start
```
The server automatically initializes all SQLite WAL tables (including all 9 Academic Management tables) inside `./data/` on first startup — no manual migration commands are required.

- Public Website: `http://localhost:3030/`
- Head Teacher Login: `http://localhost:3030/admin-login`
- Teacher / Student Login: `http://localhost:3030/login`
- Parent Login: `http://localhost:3030/login?portal=parent`
- Independent Learner Login: `http://localhost:3030/independent-login`
- Health Check: `http://localhost:3030/api/health`

### 5. Run Automated Verification Tests
With the server running (default `http://localhost:3030`, or override via `TEST_BASE_URL`):

```bash
# Full Academic Management, Security, Calculation, PDF & Platform Regression Suite (21 tests)
npm run test:academic

# Netlify Serverless Function & AWS Lambda Proxy Schema Verification
npm run test:netlify

# Offline Release Security & Integrity Gates
npm run verify:release-gates:offline
```

> **Clean Database Note:** Running `test:academic` creates timestamped synthetic test records against the target server. To reset local test data cleanly during testing, stop the server and remove `./data/` before restarting (all tables re-initialize cleanly on startup).
