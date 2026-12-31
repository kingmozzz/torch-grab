================================================================================
MYRO EDUCATIONAL PLATFORM — LOCAL PC DISTRIBUTION PACKAGE
================================================================================

This package contains the complete, production-grade source code, live database,
and operational management suite for the Myro Educational Platform.

LOCATION ON YOUR PC:
Downloads Folder: C:\Users\Mo\Downloads\Myro-Education-Platform
Zip Archive:     C:\Users\Mo\Downloads\Myro-Education-Platform.zip

--------------------------------------------------------------------------------
1. QUICK START INSTRUCTIONS
--------------------------------------------------------------------------------
Option A (Easiest):
  1. Open this folder in Windows File Explorer.
  2. Double-click "START_MYRO.bat".
  3. A console window will open showing the server active on port 3030.
  4. Open your web browser and visit: http://localhost:3030

Option B (Terminal / Command Prompt):
  1. Open Command Prompt or PowerShell in this directory.
  2. Run: node server.js
  3. Visit: http://localhost:3030

--------------------------------------------------------------------------------
2. PLATFORM PORTALS & URL DIRECTORY
--------------------------------------------------------------------------------
• Main Homepage & Registration:
  http://localhost:3030

• School Student Portal (Plan A: $7.50 / KES 950/mo):
  http://localhost:3030/app

• Independent Learner Portal (Plan B: $12.50 / KES 1,600/mo):
  http://localhost:3030/independent

• Classroom Teacher Portal (Free Verified Faculty):
  http://localhost:3030/teacher

• School Headteacher Portal (Free Institutional Leadership):
  http://localhost:3030/admin

• Dedicated Parent Portal (Linked Learner Progress):
  http://localhost:3030/parent

• Authorised Owner Control Centre & Database Intelligence:
  http://localhost:3030/owner

--------------------------------------------------------------------------------
3. OWNER CREDENTIALS
--------------------------------------------------------------------------------
  Username: kingmo
  Password: Password123!
  Role:     Platform Owner (Authorised Super-Admin)

--------------------------------------------------------------------------------
4. WHAT IS INCLUDED IN THIS PACKAGE
--------------------------------------------------------------------------------
• server.js: Main Node.js server kernel and all 130+ API endpoints.
• data/db.json: Authoritative database containing all 302 registered accounts,
  curriculum mappings, XP ledgers, and audit events.
• Myro-Owner-Records/: Automated PC database backups (AES-256-GCM encrypted
  snapshots, cryptographic SHA-256 manifests, and verification logs).
• owner.html: Complete 9-view Owner Control Centre & Account Intelligence Inspector.
• curriculum_data.js: Authoritative Kenyan CBC / CBE curriculum (PP1 to Grade 12).
• questions_bank.js: Kenya CBC question banks for interactive topic practice.
• independent_engine.js: Daily Review, Mistake Notebook, and Flashcard SRS engines.
• progression_engine.js: Verified XP calculation, level progression, and badges.
• backup_service.js: Local PC automated backup and test restoration engine.
• integrity_engine.js: Self-healing database anomaly scanner and auto-repair.
• audit_ledger_service.js: Central append-only operational event ledger.
• export_service.js: Formula-injection shielded CSV and JSON report exporters.
• test_owner_control_centre_full.js: Complete 11-category audit test runner.
• START_MYRO.bat: One-click launcher script for Windows.
================================================================================
