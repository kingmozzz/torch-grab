/**
 * Myro Educational Platform — Transactional SQLite Assessment Database (WAL Mode)
 *
 * Uses Node.js 24 built-in `node:sqlite` (DatabaseSync) to provide:
 *   - Full ACID transactions (BEGIN IMMEDIATE / COMMIT / ROLLBACK)
 *   - Write-Ahead Logging (WAL) for high-concurrency simultaneous reads & writes
 *   - Composite B-Tree indexes for sub-millisecond queries on 10,000+ history rows
 *   - Database-enforced UNIQUE constraints preventing duplicate XP & submissions
 *   - Crash-safe assessment session persistence & recovery across server restarts
 *   - Privacy-safe structured system monitoring telemetry
 *
 * Preserves 100% of legacy db.json / teacher_db.json data via idempotent one-time import.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const platformConfig = require('./platform_config');
const cryptoVault = require('./crypto_vault');
let DatabaseSync;
try {
  ({ DatabaseSync } = require('node:sqlite'));
} catch (sqliteLoadErr) {
  throw new Error('Myro requires Node.js >= 22.13 / 24 LTS with built-in node:sqlite support: ' + sqliteLoadErr.message);
}

const PREFERRED_DATA_DIR = process.env.MYRO_DATA_DIR || path.join(__dirname, 'data');
const FALLBACK_TMP_DIR = path.join(os.tmpdir(), 'myro_data');

function resolveWritableDataDir() {
  try {
    if (!fs.existsSync(PREFERRED_DATA_DIR)) {
      fs.mkdirSync(PREFERRED_DATA_DIR, { recursive: true });
    }
    const probe = path.join(PREFERRED_DATA_DIR, `.write_probe_${process.pid}_${Date.now()}`);
    fs.writeFileSync(probe, 'ok', 'utf8');
    fs.unlinkSync(probe);
    return { dir: PREFERRED_DATA_DIR, ephemeralTmp: false };
  } catch (_e) {
    if (!fs.existsSync(FALLBACK_TMP_DIR)) {
      fs.mkdirSync(FALLBACK_TMP_DIR, { recursive: true });
    }
    console.warn('[AssessmentDB] Primary data directory is read-only; using ephemeral temp directory:', FALLBACK_TMP_DIR);
    return { dir: FALLBACK_TMP_DIR, ephemeralTmp: true };
  }
}

const RESOLVED_STORAGE = resolveWritableDataDir();
const DATA_DIR = RESOLVED_STORAGE.dir;
const IS_EPHEMERAL_SQLITE = RESOLVED_STORAGE.ephemeralTmp || Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
const SQLITE_DB_PATH = process.env.MYRO_ASSESSMENT_DB_PATH || path.join(DATA_DIR, 'myro_assessment.sqlite');
const LEGACY_DB_PATH = path.join(DATA_DIR, 'db.json');
const LEGACY_TEACHER_DB_PATH = path.join(DATA_DIR, 'teacher_db.json');

let _db = null;
let _stmtCache = new Map();
let _txDepth = 0;
let _initialized = false;
const _resetListeners = [];

function registerResetListener(fn) {
  if (typeof fn === 'function') _resetListeners.push(fn);
}

function getTotalWriteChanges() {
  if (!_db || !_initialized) return 0;
  try {
    const row = _db.prepare('SELECT total_changes() AS c').get();
    return Number(row && row.c) || 0;
  } catch (_e) {
    return 0;
  }
}

function setSchemaMeta(key, value) {
  const k = String(key || '').trim();
  if (!k) return false;
  const nowIso = new Date().toISOString();
  prepare(`
    INSERT INTO schema_meta (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(k, String(value ?? ''), nowIso);
  return true;
}

function getSchemaMeta(key) {
  const k = String(key || '').trim();
  if (!k) return null;
  const row = prepare('SELECT value FROM schema_meta WHERE key = ?').get(k);
  return row ? row.value : null;
}

function closeAndReset() {
  if (_db) {
    try { _db.close(); } catch (_e) {}
    _db = null;
  }
  _stmtCache.clear();
  _txDepth = 0;
  _initialized = false;
  for (const suffix of ['-wal', '-shm']) {
    try {
      const sidecar = SQLITE_DB_PATH + suffix;
      if (fs.existsSync(sidecar)) fs.unlinkSync(sidecar);
    } catch (_e) {}
  }
  for (const fn of _resetListeners) {
    try { fn(); } catch (_e) {}
  }
}

function sha256Short(str) {
  return crypto.createHash('sha256').update(String(str || '')).digest('hex').slice(0, 32);
}

function normPromptBasic(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s=+\-*/.^%]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getDb() {
  if (_db && _initialized) return _db;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  _db = new DatabaseSync(SQLITE_DB_PATH);
  _stmtCache.clear();

  // Production-hardened SQLite PRAGMAs
  _db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA busy_timeout = 10000;
    PRAGMA foreign_keys = ON;
    PRAGMA cache_size = -16000;
    PRAGMA temp_store = MEMORY;
    PRAGMA wal_autocheckpoint = 1000;
  `);

  initSchema(_db);
  _initialized = true;

  // Idempotent migration of existing legacy JSON records (never deletes legacy files)
  try {
    migrateLegacyJsonStoresIfNeeded();
  } catch (err) {
    console.warn('[AssessmentDB] Legacy migration notice:', err.message);
  }

  // Idempotent migration of existing schools, teachers, and students into v2 relational tables
  try {
    migrateLegacySchoolsToV2();
  } catch (err) {
    console.warn('[AssessmentDB] School v2 migration notice:', err.message);
  }

  return _db;
}

function prepare(sql) {
  const db = getDb();
  let stmt = _stmtCache.get(sql);
  if (!stmt) {
    stmt = db.prepare(sql);
    _stmtCache.set(sql, stmt);
  }
  return stmt;
}

function runTransaction(fn) {
  const db = getDb();
  const isOuter = _txDepth === 0;
  const savepointName = `sp_${_txDepth}`;
  _txDepth += 1;
  try {
    if (isOuter) {
      db.exec('BEGIN IMMEDIATE');
    } else {
      db.exec(`SAVEPOINT ${savepointName}`);
    }
    const result = fn(db);
    if (isOuter) {
      db.exec('COMMIT');
    } else {
      db.exec(`RELEASE SAVEPOINT ${savepointName}`);
    }
    return result;
  } catch (err) {
    try {
      if (isOuter) {
        db.exec('ROLLBACK');
      } else {
        db.exec(`ROLLBACK TO SAVEPOINT ${savepointName}`);
        db.exec(`RELEASE SAVEPOINT ${savepointName}`);
      }
    } catch (_) {}
    throw err;
  } finally {
    _txDepth -= 1;
  }
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- 1. Persistent Student Question Exposure & Completion Ledger
    CREATE TABLE IF NOT EXISTS student_question_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      template_id TEXT,
      variation_id TEXT,
      subject TEXT NOT NULL,
      canonical_subject TEXT NOT NULL,
      grade TEXT NOT NULL,
      strand TEXT,
      learning_objective TEXT,
      prompt TEXT,
      prompt_norm TEXT NOT NULL,
      prompt_hash TEXT NOT NULL,
      math_signature TEXT,
      semantic_tokens TEXT,
      assessment_id TEXT,
      is_correct INTEGER,
      submitted_answer TEXT,
      attempt_id TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      completed_at_ms INTEGER NOT NULL,
      UNIQUE(student_id, question_id, attempt_id)
    );

    CREATE INDEX IF NOT EXISTS idx_sqh_student_subj
      ON student_question_history(student_id, canonical_subject, completed_at_ms DESC);
    CREATE INDEX IF NOT EXISTS idx_sqh_student_qid
      ON student_question_history(student_id, question_id);
    CREATE INDEX IF NOT EXISTS idx_sqh_student_phash
      ON student_question_history(student_id, prompt_hash);
    CREATE INDEX IF NOT EXISTS idx_sqh_student_math
      ON student_question_history(student_id, math_signature);
    CREATE INDEX IF NOT EXISTS idx_sqh_student_tmpl
      ON student_question_history(student_id, template_id);

    -- 11. Centralised Platform Audit Log (Scrubbed — Never Stores Secrets/Codes)
    CREATE TABLE IF NOT EXISTS platform_audit_log (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      actor_username TEXT,
      actor_role TEXT,
      resource_type TEXT,
      resource_id TEXT,
      details_json TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_audit_event_type ON platform_audit_log(event_type);
    CREATE INDEX IF NOT EXISTS idx_audit_created_at ON platform_audit_log(created_at);

    -- 2. Authoritative 24-Hour Daily Activity Cooldown Locks
    CREATE TABLE IF NOT EXISTS daily_activity_locks (
      student_id TEXT NOT NULL,
      subject_key TEXT NOT NULL,
      raw_subject TEXT,
      session_id TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      completed_at_ms INTEGER NOT NULL,
      next_available_at TEXT NOT NULL,
      next_available_at_ms INTEGER NOT NULL,
      duration_ms INTEGER NOT NULL,
      score INTEGER,
      total_questions INTEGER,
      xp_earned INTEGER DEFAULT 0,
      PRIMARY KEY (student_id, subject_key)
    );

    CREATE INDEX IF NOT EXISTS idx_dal_student
      ON daily_activity_locks(student_id);
    CREATE INDEX IF NOT EXISTS idx_dal_next_avail
      ON daily_activity_locks(next_available_at_ms);

    -- 3. Crash-Safe Active & Completed Assessment Sessions (Recovery Engine)
    CREATE TABLE IF NOT EXISTS active_assessment_sessions (
      session_id TEXT UNIQUE NOT NULL,
      student_id TEXT NOT NULL,
      assessment_id TEXT NOT NULL,
      session_type TEXT NOT NULL,
      subject_key TEXT,
      grade TEXT,
      questions_json TEXT NOT NULL,
      saved_answers_json TEXT NOT NULL DEFAULT '{}',
      current_index INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'in_progress',
      attempt_number INTEGER NOT NULL DEFAULT 1,
      started_at TEXT NOT NULL,
      started_at_ms INTEGER NOT NULL,
      expires_at_ms INTEGER,
      last_saved_at TEXT NOT NULL,
      last_saved_at_ms INTEGER NOT NULL,
      submitted_at TEXT,
      submitted_at_ms INTEGER,
      result_json TEXT,
      version INTEGER NOT NULL DEFAULT 1,
      PRIMARY KEY (student_id, assessment_id, attempt_number)
    );

    CREATE INDEX IF NOT EXISTS idx_aas_student_status
      ON active_assessment_sessions(student_id, status, last_saved_at_ms DESC);
    CREATE INDEX IF NOT EXISTS idx_aas_session_id
      ON active_assessment_sessions(session_id);

    -- 4. Atomic XP Idempotency Ledger (Zero Duplicate XP Guarantee)
    CREATE TABLE IF NOT EXISTS xp_idempotency_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      reference_id TEXT NOT NULL,
      activity_type TEXT NOT NULL,
      amount INTEGER NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL,
      UNIQUE(student_id, reference_id)
    );

    CREATE INDEX IF NOT EXISTS idx_xp_student_time
      ON xp_idempotency_ledger(student_id, created_at_ms DESC);

    -- 5. Privacy-Safe System Monitoring & Anomaly Telemetry
    CREATE TABLE IF NOT EXISTS system_monitoring_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      severity TEXT NOT NULL,
      event_code TEXT NOT NULL,
      message TEXT NOT NULL,
      duration_ms REAL,
      actor_hash TEXT,
      metadata_json TEXT,
      created_at TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_mon_cat_time
      ON system_monitoring_events(category, created_at_ms DESC);
    CREATE INDEX IF NOT EXISTS idx_mon_sev_time
      ON system_monitoring_events(severity, created_at_ms DESC);
    CREATE INDEX IF NOT EXISTS idx_mon_time
      ON system_monitoring_events(created_at_ms DESC);

    -- 6. Real Verified Lesson & Learning Module Completion (Deduplicated)
    CREATE TABLE IF NOT EXISTS student_lesson_progress (
      student_id TEXT NOT NULL,
      subject_key TEXT NOT NULL,
      grade TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      lesson_title TEXT,
      strand_title TEXT,
      study_minutes INTEGER NOT NULL DEFAULT 5,
      completed_at TEXT NOT NULL,
      completed_at_ms INTEGER NOT NULL,
      PRIMARY KEY (student_id, subject_key, lesson_id)
    );

    CREATE INDEX IF NOT EXISTS idx_slp_student_subj
      ON student_lesson_progress(student_id, subject_key);

    -- 7. Verified Curriculum Competency Mastery (Separated from Lesson Participation)
    CREATE TABLE IF NOT EXISTS student_competency_mastery (
      student_id TEXT NOT NULL,
      subject_key TEXT NOT NULL,
      grade TEXT NOT NULL,
      competency_id TEXT NOT NULL,
      competency_title TEXT,
      status TEXT NOT NULL DEFAULT 'verified',
      evidence_type TEXT NOT NULL DEFAULT 'quiz',
      accuracy_pct INTEGER NOT NULL DEFAULT 0,
      verified_at TEXT NOT NULL,
      verified_at_ms INTEGER NOT NULL,
      PRIMARY KEY (student_id, subject_key, competency_id)
    );

    CREATE INDEX IF NOT EXISTS idx_scm_student_subj
      ON student_competency_mastery(student_id, subject_key);

    -- 8. Deduplicated Active Study Intervals (Prevents Double-Counting Multi-Device/Overlapping Tabs)
    CREATE TABLE IF NOT EXISTS active_study_intervals (
      interval_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      subject_key TEXT NOT NULL,
      activity_type TEXT NOT NULL,
      started_at_ms INTEGER NOT NULL,
      ended_at_ms INTEGER NOT NULL,
      duration_seconds INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_asi_student_time
      ON active_study_intervals(student_id, started_at_ms DESC);

    -- 9. Pending Email Verification Registrations (Hashed 6-digit single-use codes, 10m TTL, rate-limited)
    CREATE TABLE IF NOT EXISTS pending_registrations (
      id TEXT PRIMARY KEY,
      email_normalized TEXT NOT NULL UNIQUE,
      username_normalized TEXT NOT NULL,
      account_type TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      code_salt TEXT NOT NULL,
      expires_at_ms INTEGER NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER NOT NULL DEFAULT 5,
      resend_count INTEGER NOT NULL DEFAULT 0,
      last_sent_at_ms INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      consumed_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_pr_expires
      ON pending_registrations(expires_at_ms);

    -- 10. Global Case-Insensitive Unique Email Registry (Across ALL Account Types)
    CREATE TABLE IF NOT EXISTS registered_emails (
      email_normalized TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      username TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    -- 11. Authoritative Independent Learner 3-Day (72h) UTC Trial & Subscription Lifecycle
    CREATE TABLE IF NOT EXISTS user_subscriptions (
      username TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      email_normalized TEXT NOT NULL,
      role TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      plan_price TEXT NOT NULL,
      account_created_at TEXT NOT NULL,
      trial_started_at TEXT,
      trial_expires_at TEXT,
      trial_status TEXT NOT NULL DEFAULT 'none',
      subscription_status TEXT NOT NULL DEFAULT 'free',
      cancelled_at TEXT,
      reminder_24h_sent_at TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_usub_trial_exp
      ON user_subscriptions(trial_status, trial_expires_at);

    -- 12. Global Case-Insensitive Unique Username Registry (Database-Level Constraint Across ALL Account Types)
    CREATE TABLE IF NOT EXISTS registered_usernames (
      username_normalized TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      email_normalized TEXT NOT NULL,
      role TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL
    );

    -- 13. Verifiable Legal & Subscription Consent Ledger (KDPA 2019 & Subscription Terms)
    CREATE TABLE IF NOT EXISTS user_legal_consents (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      user_id TEXT NOT NULL,
      email_normalized TEXT NOT NULL,
      privacy_policy_version TEXT NOT NULL,
      terms_version TEXT NOT NULL,
      subscription_terms_version TEXT,
      guardian_consent_confirmed INTEGER NOT NULL DEFAULT 0,
      accepted_at TEXT NOT NULL,
      ip_hash TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_ulc_username
      ON user_legal_consents(username, accepted_at DESC);

    -- 14. Persistent Transactional Email Outbox (Deduplication & Exponential Backoff)
    CREATE TABLE IF NOT EXISTS email_outbox (
      id TEXT PRIMARY KEY,
      reference_key TEXT UNIQUE,
      to_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      template TEXT NOT NULL DEFAULT 'custom',
      payload_json TEXT,
      html_content TEXT,
      text_content TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      provider TEXT NOT NULL DEFAULT 'gmail_smtp',
      provider_message_id TEXT,
      attempts INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER NOT NULL DEFAULT 3,
      next_retry_at TEXT,
      error TEXT,
      suppressed_reason TEXT,
      created_at TEXT NOT NULL,
      last_attempt_at TEXT,
      sent_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_email_outbox_status
      ON email_outbox(status, next_retry_at);

    -- 15. Payment Provider Abstraction Ledger (Zero Card/PIN Storage — Reference IDs Only)
    CREATE TABLE IF NOT EXISTS payment_transactions (
      id TEXT PRIMARY KEY,
      idempotency_key TEXT UNIQUE,
      username TEXT NOT NULL,
      user_id TEXT,
      plan_id TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT 'pending_integration',
      provider_session_id TEXT,
      provider_payment_intent TEXT,
      amount_usd REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL DEFAULT 'pending_integration',
      metadata_json TEXT,
      refunded_amount_usd REAL NOT NULL DEFAULT 0,
      refund_reason TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_pay_tx_user
      ON payment_transactions(username, created_at DESC);

    -- 16. Idempotent Verified Payment Webhook Event Log
    CREATE TABLE IF NOT EXISTS payment_webhook_events (
      event_id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      event_type TEXT NOT NULL,
      signature_verified INTEGER NOT NULL DEFAULT 0,
      payload_hash TEXT NOT NULL,
      transaction_id TEXT,
      username TEXT,
      processed_status TEXT NOT NULL,
      error TEXT,
      received_at TEXT NOT NULL,
      processed_at TEXT
    );

    -- 17. Child Safeguarding & Abuse Concern Reports (KDPA 2019 & Online Safety)
    CREATE TABLE IF NOT EXISTS safeguarding_reports (
      id TEXT PRIMARY KEY,
      reporter_username TEXT NOT NULL,
      reporter_role TEXT NOT NULL,
      category TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'medium',
      subject_username TEXT,
      school_id TEXT,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      resolution_notes TEXT,
      reviewed_by TEXT,
      reviewed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sg_reporter
      ON safeguarding_reports(reporter_username, created_at DESC);

    -- 18. Data Protection Requests (Subject Access Export, Erasure, Rectification — KDPA 2019 / UK GDPR)
    CREATE TABLE IF NOT EXISTS user_data_requests (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      user_id TEXT NOT NULL,
      email_normalized TEXT NOT NULL,
      request_type TEXT NOT NULL,
      reason TEXT,
      status TEXT NOT NULL DEFAULT 'pending_review',
      details_json TEXT,
      reviewed_by TEXT,
      reviewed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_udr_user
      ON user_data_requests(username, created_at DESC);

    -- 19. Persistent Teacher & Assessment Question History (Phase 3.3 — Semantic Dedup & Audit)
    CREATE TABLE IF NOT EXISTS teacher_question_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      teacher_id TEXT NOT NULL,
      class_id TEXT,
      assessment_id TEXT,
      question_id TEXT NOT NULL,
      grade TEXT NOT NULL,
      subject TEXT NOT NULL,
      canonical_subject TEXT NOT NULL,
      topic TEXT,
      difficulty TEXT DEFAULT 'Standard',
      question_format TEXT DEFAULT 'multiple-choice',
      prompt_content TEXT NOT NULL,
      prompt_normalized TEXT NOT NULL,
      prompt_hash TEXT NOT NULL,
      math_signature TEXT,
      semantic_tokens_json TEXT,
      generation_source TEXT DEFAULT 'kicd_bank',
      question_version INTEGER NOT NULL DEFAULT 1,
      usage_count INTEGER NOT NULL DEFAULT 1,
      usage_history_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      last_used_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tqh_scope_hash
      ON teacher_question_history(teacher_id, grade, canonical_subject, prompt_hash);
    CREATE INDEX IF NOT EXISTS idx_tqh_class_scope
      ON teacher_question_history(class_id, grade, canonical_subject);
    CREATE INDEX IF NOT EXISTS idx_tqh_math_sig
      ON teacher_question_history(math_signature);
    CREATE INDEX IF NOT EXISTS idx_tqh_assessment
      ON teacher_question_history(assessment_id);
    CREATE INDEX IF NOT EXISTS idx_reg_emails_uid
      ON registered_emails(user_id);
    CREATE INDEX IF NOT EXISTS idx_reg_usernames_uid
      ON registered_usernames(user_id);

    -- 20. Request Idempotency Ledger (Network-Drop & Double-Submit Protection)
    CREATE TABLE IF NOT EXISTS request_idempotency_keys (
      scope_key TEXT PRIMARY KEY,
      actor_id TEXT NOT NULL,
      route TEXT NOT NULL,
      status_code INTEGER NOT NULL,
      response_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_req_idemp_expires
      ON request_idempotency_keys(expires_at);
    CREATE INDEX IF NOT EXISTS idx_pay_webhook_provider_ts
      ON payment_webhook_events(provider, received_at DESC);

    -- =========================================================================
    -- 21–28. SCHOOL REGISTRATION, SUBSCRIPTION, TEACHER APPROVAL & CAPACITY (V2)
    -- =========================================================================

    -- 21. Authoritative Schools & Shared School Subscription Ledger (KSh / Academic Term)
    CREATE TABLE IF NOT EXISTS schools (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      school_type TEXT NOT NULL DEFAULT 'Comprehensive (Grades 1-12)',
      knec_code TEXT,
      county TEXT NOT NULL DEFAULT 'Nairobi',
      location TEXT,
      phone TEXT,
      headteacher_user_id TEXT NOT NULL,
      headteacher_username TEXT NOT NULL,
      headteacher_name TEXT NOT NULL,
      headteacher_email TEXT NOT NULL,
      purchased_capacity INTEGER NOT NULL,
      package_tier TEXT NOT NULL,
      package_name TEXT NOT NULL,
      price_ksh INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'KES',
      billing_interval TEXT NOT NULL DEFAULT 'term',
      account_status TEXT NOT NULL DEFAULT 'active',
      subscription_status TEXT NOT NULL DEFAULT 'trial',
      trial_started_at TEXT NOT NULL,
      trial_expires_at TEXT NOT NULL,
      trial_reminder_24h_sent_at TEXT,
      trial_expired_email_sent_at TEXT,
      current_period_start TEXT,
      current_period_end TEXT,
      next_renewal_date TEXT,
      last_payment_at TEXT,
      last_payment_amount_ksh INTEGER,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_schools_ht_user
      ON schools(headteacher_user_id);
    CREATE INDEX IF NOT EXISTS idx_schools_ht_username
      ON schools(headteacher_username);
    CREATE INDEX IF NOT EXISTS idx_schools_sub_status
      ON schools(subscription_status, trial_expires_at);

    -- 22. Head Teacher School Connection Codes (Strictly For Teachers — Separate from Class Codes)
    CREATE TABLE IF NOT EXISTS school_connection_codes (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL REFERENCES schools(id),
      code TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'active',
      created_by_user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      revoked_at TEXT,
      revoked_by_user_id TEXT,
      revoke_reason TEXT
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_scc_one_active_per_school
      ON school_connection_codes(school_id) WHERE status = 'active';
    CREATE INDEX IF NOT EXISTS idx_scc_code_status
      ON school_connection_codes(code, status);

    -- 23. School Teacher Memberships & Head Teacher Approval Workflow
    CREATE TABLE IF NOT EXISTS school_teacher_memberships (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL REFERENCES schools(id),
      teacher_user_id TEXT NOT NULL,
      teacher_username TEXT NOT NULL,
      teacher_profile_id TEXT,
      teacher_name TEXT NOT NULL,
      teacher_email TEXT,
      teacher_subject TEXT,
      teacher_grade TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      connection_code_used TEXT,
      requested_at TEXT NOT NULL,
      reviewed_at TEXT,
      reviewed_by_user_id TEXT,
      review_note TEXT,
      removed_at TEXT,
      removed_by_user_id TEXT,
      removal_reason TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_stm_active_or_pending
      ON school_teacher_memberships(school_id, teacher_user_id) WHERE status IN ('pending', 'approved');
    CREATE INDEX IF NOT EXISTS idx_stm_teacher_user
      ON school_teacher_memberships(teacher_user_id, status);
    CREATE INDEX IF NOT EXISTS idx_stm_teacher_username
      ON school_teacher_memberships(teacher_username, status);
    CREATE INDEX IF NOT EXISTS idx_stm_teacher_profile
      ON school_teacher_memberships(teacher_profile_id, status);
    CREATE INDEX IF NOT EXISTS idx_stm_school_status
      ON school_teacher_memberships(school_id, status, requested_at DESC);

    -- 24. Central School Student Memberships (1 Unique Active Place Per Student Per School)
    CREATE TABLE IF NOT EXISTS school_student_memberships (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL REFERENCES schools(id),
      student_user_id TEXT NOT NULL,
      student_username TEXT NOT NULL,
      student_name TEXT NOT NULL,
      student_email TEXT,
      grade TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      enrolled_at TEXT NOT NULL,
      removed_at TEXT,
      removed_by_user_id TEXT,
      removal_reason TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_ssm_unique_active
      ON school_student_memberships(school_id, student_user_id) WHERE status = 'active';
    CREATE INDEX IF NOT EXISTS idx_ssm_school_status
      ON school_student_memberships(school_id, status, enrolled_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ssm_student_user
      ON school_student_memberships(student_user_id, status);
    CREATE INDEX IF NOT EXISTS idx_ssm_student_username
      ON school_student_memberships(student_username, status);

    -- 25. Multi-Class Subject Enrolments Under a Single School Student Membership
    CREATE TABLE IF NOT EXISTS school_class_enrolments (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL REFERENCES schools(id),
      class_id TEXT NOT NULL,
      class_name TEXT,
      subject TEXT,
      grade TEXT,
      teacher_user_id TEXT,
      teacher_username TEXT,
      student_user_id TEXT NOT NULL,
      student_username TEXT NOT NULL,
      school_membership_id TEXT REFERENCES school_student_memberships(id),
      class_code_used TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      enrolled_at TEXT NOT NULL,
      ended_at TEXT,
      ended_reason TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_sce_unique_active
      ON school_class_enrolments(class_id, student_user_id) WHERE status = 'active';
    CREATE INDEX IF NOT EXISTS idx_sce_school_student
      ON school_class_enrolments(school_id, student_user_id, status);
    CREATE INDEX IF NOT EXISTS idx_sce_school_class
      ON school_class_enrolments(school_id, class_id, status);
    CREATE INDEX IF NOT EXISTS idx_sce_student_username
      ON school_class_enrolments(student_username, status);

    -- 26. School Subscription & Capacity Audit History
    CREATE TABLE IF NOT EXISTS school_subscription_history (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL REFERENCES schools(id),
      event_type TEXT NOT NULL,
      previous_package_tier TEXT,
      new_package_tier TEXT NOT NULL,
      previous_capacity INTEGER,
      new_capacity INTEGER NOT NULL,
      previous_price_ksh INTEGER,
      new_price_ksh INTEGER NOT NULL,
      subscription_status TEXT NOT NULL,
      actor_user_id TEXT,
      actor_role TEXT,
      notes TEXT,
      metadata_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_ssh_school_time
      ON school_subscription_history(school_id, created_at DESC);

    -- 27. School Payment Transactions & Receipts (Kenyan Shillings — KSh Only)
    CREATE TABLE IF NOT EXISTS school_payment_transactions (
      id TEXT PRIMARY KEY,
      idempotency_key TEXT UNIQUE,
      school_id TEXT NOT NULL REFERENCES schools(id),
      headteacher_user_id TEXT NOT NULL,
      headteacher_username TEXT NOT NULL,
      transaction_type TEXT NOT NULL,
      package_tier TEXT NOT NULL,
      package_name TEXT NOT NULL,
      student_capacity INTEGER NOT NULL,
      amount_ksh INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'KES',
      provider TEXT NOT NULL DEFAULT 'pending_integration',
      provider_session_id TEXT,
      provider_reference TEXT,
      status TEXT NOT NULL DEFAULT 'pending_integration',
      receipt_number TEXT UNIQUE,
      period_start TEXT,
      period_end TEXT,
      failure_reason TEXT,
      metadata_json TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      paid_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_spt_school_time
      ON school_payment_transactions(school_id, created_at DESC);

    -- 28. School Membership & Enrolment Audit Trail (Teachers & Students)
    CREATE TABLE IF NOT EXISTS school_membership_history (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL REFERENCES schools(id),
      member_type TEXT NOT NULL,
      member_user_id TEXT NOT NULL,
      member_username TEXT NOT NULL,
      action TEXT NOT NULL,
      class_id TEXT,
      actor_user_id TEXT,
      actor_role TEXT,
      reason TEXT,
      metadata_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_smh_school_time
      ON school_membership_history(school_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_smh_member
      ON school_membership_history(member_type, member_user_id, created_at DESC);
  `);

  // Safe idempotent migration: add teacher_grade column to existing school_teacher_memberships tables
  try {
    const stmCols = db.prepare('PRAGMA table_info(school_teacher_memberships)').all().map(c => c.name);
    if (!stmCols.includes('teacher_grade')) {
      db.exec(`ALTER TABLE school_teacher_memberships ADD COLUMN teacher_grade TEXT DEFAULT ''`);
    }
  } catch (migErr) {
    console.warn('[AssessmentDB] Safe column migration notice (teacher_grade):', migErr.message);
  }

  // Safe additive column migrations on user_subscriptions (idempotent)
  const extraSubCols = [
    "ALTER TABLE user_subscriptions ADD COLUMN billing_frequency TEXT DEFAULT 'Monthly'",
    "ALTER TABLE user_subscriptions ADD COLUMN trial_used INTEGER DEFAULT 0",
    "ALTER TABLE user_subscriptions ADD COLUMN cancellation_reason TEXT",
    "ALTER TABLE user_subscriptions ADD COLUMN reactivated_at TEXT",
    "ALTER TABLE user_subscriptions ADD COLUMN payment_provider TEXT",
    "ALTER TABLE user_subscriptions ADD COLUMN provider_subscription_id TEXT"
  ];
  for (const ddl of extraSubCols) {
    try { db.exec(ddl); } catch (_e) { /* column already exists */ }
  }
}

function migrateLegacyJsonStoresIfNeeded() {
  const migratedRow = prepare(`SELECT value FROM schema_meta WHERE key = 'legacy_json_migrated_v1'`).get();
  if (migratedRow && migratedRow.value === 'true') return;

  runTransaction(() => {
    const nowIso = new Date().toISOString();

    // 1. Migrate studentQuestionHistory from teacher_db.json
    if (fs.existsSync(LEGACY_TEACHER_DB_PATH)) {
      try {
        const tdb = JSON.parse(fs.readFileSync(LEGACY_TEACHER_DB_PATH, 'utf8'));
        const hist = tdb.studentQuestionHistory || {};
        const ins = prepare(`
          INSERT OR IGNORE INTO student_question_history (
            student_id, question_id, template_id, variation_id, subject,
            canonical_subject, grade, strand, learning_objective, prompt,
            prompt_norm, prompt_hash, math_signature, semantic_tokens,
            assessment_id, is_correct, submitted_answer, attempt_id,
            completed_at, completed_at_ms
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const [studentKey, items] of Object.entries(hist)) {
          if (!Array.isArray(items)) continue;
          const sId = String(studentKey).trim().toLowerCase();
          items.forEach((item, idx) => {
            if (typeof item === 'string') {
              const pNorm = normPromptBasic(item);
              ins.run(
                sId, item, null, null, 'General', 'all', 'Grade 8', null, null,
                '', pNorm, sha256Short(item), null, null, null, null, null,
                `legacy-${idx}`, nowIso, Date.now()
              );
            } else if (item && typeof item === 'object') {
              const qId = String(item.questionId || item.id || `legacy-q-${idx}`);
              const promptStr = String(item.prompt || '');
              const pNorm = normPromptBasic(promptStr);
              const completedIso = item.completedAt || nowIso;
              const completedMs = new Date(completedIso).getTime() || Date.now();
              ins.run(
                sId,
                qId,
                item.templateId || null,
                item.variationId || null,
                item.subject || 'General',
                item.canonicalSubject || 'all',
                item.grade || 'Grade 8',
                item.strand || null,
                item.learningObjective || null,
                promptStr,
                pNorm,
                sha256Short(pNorm || qId),
                item.mathSignature || null,
                item.semanticTokens || null,
                item.assessmentId || null,
                item.isCorrect === true ? 1 : (item.isCorrect === false ? 0 : null),
                item.submittedAnswer !== undefined && item.submittedAnswer !== null ? String(item.submittedAnswer) : null,
                String(item.attemptId || `legacy-${idx}`),
                completedIso,
                completedMs
              );
            }
          });
        }
      } catch (e) {
        console.warn('[AssessmentDB] Legacy teacher_db history import skipped:', e.message);
      }
    }

    // 2. Migrate dailyActivityLocks from db.json
    if (fs.existsSync(LEGACY_DB_PATH)) {
      try {
        const dbJson = JSON.parse(fs.readFileSync(LEGACY_DB_PATH, 'utf8'));
        const locks = dbJson.dailyActivityLocks || {};
        const insLock = prepare(`
          INSERT OR IGNORE INTO daily_activity_locks (
            student_id, subject_key, raw_subject, session_id,
            completed_at, completed_at_ms, next_available_at, next_available_at_ms,
            duration_ms, score, total_questions, xp_earned
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const [lockKey, rec] of Object.entries(locks)) {
          if (!rec || typeof rec !== 'object') continue;
          const parts = lockKey.split(':');
          const sId = String(rec.studentId || parts[0] || '').trim().toLowerCase();
          const subKey = String(rec.subjectId || parts[1] || '').trim().toLowerCase();
          if (!sId || !subKey || sId === 'default') continue;
          const completedMs = new Date(rec.completedAt || nowIso).getTime() || Date.now();
          const nextMs = new Date(rec.nextAvailableAt || (completedMs + 86400000)).getTime() || (completedMs + 86400000);
          insLock.run(
            sId,
            subKey,
            rec.rawSubject || subKey,
            rec.sessionId || `legacy-lock-${completedMs}`,
            new Date(completedMs).toISOString(),
            completedMs,
            new Date(nextMs).toISOString(),
            nextMs,
            Number(rec.durationMs || (nextMs - completedMs) || 86400000),
            rec.score !== undefined && rec.score !== null ? Number(rec.score) : null,
            rec.totalQuestions !== undefined && rec.totalQuestions !== null ? Number(rec.totalQuestions) : null,
            Number(rec.xpEarned || 0)
          );
        }
      } catch (e) {
        console.warn('[AssessmentDB] Legacy db.json locks import skipped:', e.message);
      }
    }

    prepare(`INSERT OR REPLACE INTO schema_meta (key, value, updated_at) VALUES ('legacy_json_migrated_v1', 'true', ?)`).run(nowIso);
  });
}

// =============================================================================
// 1. STUDENT QUESTION HISTORY OPERATIONS
// =============================================================================

function recordQuestionExposuresBatch(studentId, entries = []) {
  if (!entries || entries.length === 0) return { inserted: 0 };
  const sId = String(studentId || 'default').trim().toLowerCase();
  const ins = prepare(`
    INSERT OR IGNORE INTO student_question_history (
      student_id, question_id, template_id, variation_id, subject,
      canonical_subject, grade, strand, learning_objective, prompt,
      prompt_norm, prompt_hash, math_signature, semantic_tokens,
      assessment_id, is_correct, submitted_answer, attempt_id,
      completed_at, completed_at_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let inserted = 0;
  runTransaction(() => {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (!e) continue;
      const qId = String(e.questionId || e.id || `q-${nowMs}-${i}`);
      const promptStr = String(e.prompt || '');
      const pNorm = e.promptNorm || normPromptBasic(promptStr);
      const pHash = e.promptHash || sha256Short(pNorm || qId);
      const completedMs = e.completedAtMs || (e.completedAt ? new Date(e.completedAt).getTime() : nowMs);
      const completedIso = e.completedAt || new Date(completedMs).toISOString() || nowIso;
      const attemptId = String(e.attemptId || `att-${completedMs}-${i}`);

      const info = ins.run(
        sId,
        qId,
        e.templateId || null,
        e.variationId || null,
        e.subject || 'General',
        e.canonicalSubject || 'all',
        e.grade || 'Grade 8',
        e.strand || null,
        e.learningObjective || null,
        promptStr,
        pNorm,
        pHash,
        e.mathSignature || null,
        e.semanticTokens || null,
        e.assessmentId || null,
        e.isCorrect === true ? 1 : (e.isCorrect === false ? 0 : null),
        e.submittedAnswer !== undefined && e.submittedAnswer !== null ? String(e.submittedAnswer) : null,
        attemptId,
        completedIso,
        completedMs
      );
      if (info && info.changes > 0) inserted += 1;
    }
  });
  return { inserted };
}

function getStudentQuestionHistory(studentId, canonicalSubject = null, limit = 5000) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const maxRows = Math.max(1, Math.min(50000, Number(limit || 5000)));
  let rows;
  if (canonicalSubject && canonicalSubject !== 'all') {
    rows = prepare(`
      SELECT question_id, template_id, variation_id, subject, canonical_subject,
             grade, strand, learning_objective, prompt, prompt_norm, prompt_hash,
             math_signature, semantic_tokens, assessment_id, is_correct,
             submitted_answer, attempt_id, completed_at, completed_at_ms
      FROM student_question_history
      WHERE student_id = ? AND (canonical_subject = ? OR canonical_subject = 'all')
      ORDER BY completed_at_ms DESC
      LIMIT ?
    `).all(sId, canonicalSubject, maxRows);
  } else {
    rows = prepare(`
      SELECT question_id, template_id, variation_id, subject, canonical_subject,
             grade, strand, learning_objective, prompt, prompt_norm, prompt_hash,
             math_signature, semantic_tokens, assessment_id, is_correct,
             submitted_answer, attempt_id, completed_at, completed_at_ms
      FROM student_question_history
      WHERE student_id = ?
      ORDER BY completed_at_ms DESC
      LIMIT ?
    `).all(sId, maxRows);
  }
  return rows;
}

function getStudentHistorySignatureSets(studentId, canonicalSubject = null) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const completedQuestionIds = new Set();
  const encounteredTemplateIds = new Set();
  const promptHashes = new Set();
  const mathSignatures = new Set();
  const recentRecords = [];

  // Fast indexed query returning compact columns needed for duplicate detection
  const rows = (canonicalSubject && canonicalSubject !== 'all')
    ? prepare(`
        SELECT question_id, template_id, prompt_hash, prompt_norm, math_signature,
               semantic_tokens, learning_objective, completed_at, completed_at_ms
        FROM student_question_history
        WHERE student_id = ? AND (canonical_subject = ? OR canonical_subject = 'all')
        ORDER BY completed_at_ms DESC
      `).all(sId, canonicalSubject)
    : prepare(`
        SELECT question_id, template_id, prompt_hash, prompt_norm, math_signature,
               semantic_tokens, learning_objective, completed_at, completed_at_ms
        FROM student_question_history
        WHERE student_id = ?
        ORDER BY completed_at_ms DESC
      `).all(sId);

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.question_id) completedQuestionIds.add(r.question_id);
    if (r.template_id) encounteredTemplateIds.add(r.template_id);
    if (r.prompt_hash) promptHashes.add(r.prompt_hash);
    if (r.math_signature) mathSignatures.add(r.math_signature);
    // Keep up to 500 most recent semantic token records for O(1)-bounded semantic similarity checks
    if (recentRecords.length < 500) {
      recentRecords.push({
        questionId: r.question_id,
        templateId: r.template_id,
        promptHash: r.prompt_hash,
        promptNorm: r.prompt_norm,
        mathSignature: r.math_signature,
        semanticTokens: r.semantic_tokens ? r.semantic_tokens.split('|').filter(Boolean) : [],
        learningObjective: r.learning_objective,
        completedAt: r.completed_at,
        completedAtMs: r.completed_at_ms
      });
    }
  }

  return {
    studentId: sId,
    completedQuestionIds,
    encounteredTemplateIds,
    promptHashes,
    mathSignatures,
    recentRecords,
    totalRecords: rows.length
  };
}

function countStudentHistory(studentId, canonicalSubject = null) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  if (canonicalSubject && canonicalSubject !== 'all') {
    const row = prepare(`SELECT COUNT(*) AS cnt FROM student_question_history WHERE student_id = ? AND canonical_subject = ?`).get(sId, canonicalSubject);
    return row ? Number(row.cnt) : 0;
  }
  const row = prepare(`SELECT COUNT(*) AS cnt FROM student_question_history WHERE student_id = ?`).get(sId);
  return row ? Number(row.cnt) : 0;
}

function purgeStudentHistoryForTesting(studentId) {
  const sId = String(studentId || '').trim().toLowerCase();
  if (!sId) return;
  prepare(`DELETE FROM student_question_history WHERE student_id = ?`).run(sId);
}

// =============================================================================
// 2. DAILY ACTIVITY LOCKS OPERATIONS (AUTHORITATIVE 24-HOUR UTC)
// =============================================================================

function getDailyLock(studentId, subjectKey) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const subKey = String(subjectKey || 'all').trim().toLowerCase();
  return prepare(`
    SELECT student_id, subject_key, raw_subject, session_id,
           completed_at, completed_at_ms, next_available_at, next_available_at_ms,
           duration_ms, score, total_questions, xp_earned
    FROM daily_activity_locks
    WHERE student_id = ? AND subject_key = ?
  `).get(sId, subKey) || null;
}

function getAllDailyLocks(studentId) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  return prepare(`
    SELECT student_id, subject_key, raw_subject, session_id,
           completed_at, completed_at_ms, next_available_at, next_available_at_ms,
           duration_ms, score, total_questions, xp_earned
    FROM daily_activity_locks
    WHERE student_id = ?
  `).all(sId);
}

/**
 * Atomically acquires/updates a 24-hour subject lock inside a BEGIN IMMEDIATE transaction.
 * If rejectIfActiveLocked is true and an unexpired lock already exists for a DIFFERENT session,
 * rejects with { alreadyLocked: true, existing } so completed activities cannot be re-submitted.
 */
function upsertDailyLockAtomic({
  studentId,
  subjectKey,
  rawSubject,
  sessionId,
  completedAtMs,
  durationMs = 86400000,
  score = null,
  totalQuestions = null,
  xpEarned = 0,
  rejectIfActiveLocked = false
}) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const subKey = String(subjectKey || 'all').trim().toLowerCase();

  return runTransaction(() => {
    const nowMs = (typeof completedAtMs === 'number' && Number.isFinite(completedAtMs))
      ? Math.floor(completedAtMs)
      : Date.now();

    const existing = prepare(`
      SELECT * FROM daily_activity_locks WHERE student_id = ? AND subject_key = ?
    `).get(sId, subKey);

    if (rejectIfActiveLocked && existing && nowMs < existing.next_available_at_ms) {
      return {
        acquired: false,
        alreadyLocked: true,
        sameSession: existing.session_id === sessionId,
        lock: existing
      };
    }

    const durMs = Math.max(1000, Math.round(Number(durationMs || 86400000)));
    const nextMs = nowMs + durMs;
    const completedIso = new Date(nowMs).toISOString();
    const nextIso = new Date(nextMs).toISOString();

    prepare(`
      INSERT INTO daily_activity_locks (
        student_id, subject_key, raw_subject, session_id,
        completed_at, completed_at_ms, next_available_at, next_available_at_ms,
        duration_ms, score, total_questions, xp_earned
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(student_id, subject_key) DO UPDATE SET
        raw_subject = excluded.raw_subject,
        session_id = excluded.session_id,
        completed_at = excluded.completed_at,
        completed_at_ms = excluded.completed_at_ms,
        next_available_at = excluded.next_available_at,
        next_available_at_ms = excluded.next_available_at_ms,
        duration_ms = excluded.duration_ms,
        score = excluded.score,
        total_questions = excluded.total_questions,
        xp_earned = excluded.xp_earned
    `).run(
      sId,
      subKey,
      rawSubject || subKey,
      sessionId || `sess-${nowMs}`,
      completedIso,
      nowMs,
      nextIso,
      nextMs,
      durMs,
      score !== undefined && score !== null ? Number(score) : null,
      totalQuestions !== undefined && totalQuestions !== null ? Number(totalQuestions) : null,
      Number(xpEarned || 0)
    );

    const saved = prepare(`
      SELECT * FROM daily_activity_locks WHERE student_id = ? AND subject_key = ?
    `).get(sId, subKey);

    return {
      acquired: true,
      alreadyLocked: false,
      lock: saved
    };
  });
}

function shiftDailyLockForTesting(studentId, subjectKey, msAhead) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const subKey = String(subjectKey || 'all').trim().toLowerCase();
  const existing = getDailyLock(sId, subKey);
  if (!existing) return null;
  const newCompMs = existing.completed_at_ms - msAhead;
  const newNextMs = existing.next_available_at_ms - msAhead;
  prepare(`
    UPDATE daily_activity_locks
    SET completed_at = ?, completed_at_ms = ?, next_available_at = ?, next_available_at_ms = ?
    WHERE student_id = ? AND subject_key = ?
  `).run(new Date(newCompMs).toISOString(), newCompMs, new Date(newNextMs).toISOString(), newNextMs, sId, subKey);
  return getDailyLock(sId, subKey);
}

function deleteDailyLockForTesting(studentId, subjectKey) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const subKey = String(subjectKey || 'all').trim().toLowerCase();
  prepare(`DELETE FROM daily_activity_locks WHERE student_id = ? AND subject_key = ?`).run(sId, subKey);
}

// =============================================================================
// 3. ACTIVE ASSESSMENT SESSIONS & CRASH-SAFE RECOVERY ENGINE
// =============================================================================

function getActiveSession(studentId, assessmentId) {
  const sId = String(studentId || '').trim().toLowerCase();
  const aId = String(assessmentId || '').trim();
  return prepare(`
    SELECT * FROM active_assessment_sessions
    WHERE student_id = ? AND assessment_id = ? AND status = 'in_progress'
    ORDER BY attempt_number DESC
    LIMIT 1
  `).get(sId, aId) || null;
}

function getLatestSession(studentId, assessmentId) {
  const sId = String(studentId || '').trim().toLowerCase();
  const aId = String(assessmentId || '').trim();
  return prepare(`
    SELECT * FROM active_assessment_sessions
    WHERE student_id = ? AND assessment_id = ?
    ORDER BY attempt_number DESC
    LIMIT 1
  `).get(sId, aId) || null;
}

function getSessionById(sessionId) {
  return prepare(`SELECT * FROM active_assessment_sessions WHERE session_id = ?`).get(String(sessionId || '')) || null;
}

function createOrResumeSession({
  studentId,
  assessmentId,
  sessionType = 'daily',
  subjectKey = null,
  grade = 'Grade 8',
  questionsFactory, // () => Array of authoritative questions (called ONLY if creating new!)
  timeLimitMinutes = null,
  maxAttempts = 1,
  allowRetake = false,
  abandonedAfterMs = 24 * 60 * 60 * 1000
}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const aId = String(assessmentId || '').trim();

  return runTransaction(() => {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();

    const latest = prepare(`
      SELECT * FROM active_assessment_sessions
      WHERE student_id = ? AND assessment_id = ?
      ORDER BY attempt_number DESC
      LIMIT 1
    `).get(sId, aId);

    // 1. Resume existing in_progress session if still valid
    if (latest && latest.status === 'in_progress') {
      const isUntimedAbandoned = !latest.expires_at_ms && (nowMs - latest.last_saved_at_ms > abandonedAfterMs);
      if (!isUntimedAbandoned) {
        return {
          resumed: true,
          created: false,
          session: parseSessionRow(latest)
        };
      }
      // Mark stale untimed abandoned session cleanly without penalizing student with a lock
      prepare(`
        UPDATE active_assessment_sessions
        SET status = 'abandoned', last_saved_at = ?, last_saved_at_ms = ?, version = version + 1
        WHERE session_id = ?
      `).run(nowIso, nowMs, latest.session_id);
    }

    // 2. Enforce maxAttempts on already completed/submitted sessions (for fixed assessments)
    const completedCountRow = prepare(`
      SELECT COUNT(*) AS cnt FROM active_assessment_sessions
      WHERE student_id = ? AND assessment_id = ? AND status IN ('submitted', 'completed')
    `).get(sId, aId);
    const completedAttempts = completedCountRow ? Number(completedCountRow.cnt) : 0;

    if (sessionType === 'quiz' && completedAttempts >= maxAttempts && !allowRetake) {
      return {
        resumed: false,
        created: false,
        maxAttemptsReached: true,
        completedAttempts,
        session: latest ? parseSessionRow(latest) : null
      };
    }

    // 3. Create new frozen session with freshly generated questions
    const questions = typeof questionsFactory === 'function' ? questionsFactory() : (Array.isArray(questionsFactory) ? questionsFactory : []);
    if (!questions || questions.length === 0) {
      throw new Error('Failed to materialize questions for new assessment session.');
    }

    const nextAttempt = latest ? (Number(latest.attempt_number) + 1) : 1;
    const sessionId = `${sessionType}-sess-${nowMs}-${crypto.randomBytes(4).toString('hex')}`;
    const expiresAtMs = (timeLimitMinutes && Number(timeLimitMinutes) > 0)
      ? nowMs + Math.round(Number(timeLimitMinutes) * 60 * 1000)
      : null;

    prepare(`
      INSERT INTO active_assessment_sessions (
        session_id, student_id, assessment_id, session_type, subject_key, grade,
        questions_json, saved_answers_json, current_index, status, attempt_number,
        started_at, started_at_ms, expires_at_ms, last_saved_at, last_saved_at_ms, version
      ) VALUES (?, ?, ?, ?, ?, ?, ?, '{}', 0, 'in_progress', ?, ?, ?, ?, ?, ?, 1)
    `).run(
      sessionId, sId, aId, sessionType, subjectKey, grade,
      JSON.stringify(questions), nextAttempt, nowIso, nowMs, expiresAtMs, nowIso, nowMs
    );

    const created = prepare(`SELECT * FROM active_assessment_sessions WHERE session_id = ?`).get(sessionId);
    return {
      resumed: false,
      created: true,
      session: parseSessionRow(created)
    };
  });
}

function saveSessionProgress({ studentId, assessmentId, sessionId = null, answers = {}, currentIndex = 0 }) {
  const sId = String(studentId || '').trim().toLowerCase();
  const aId = assessmentId ? String(assessmentId).trim() : null;

  return runTransaction(() => {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();

    const row = sessionId
      ? prepare(`SELECT * FROM active_assessment_sessions WHERE session_id = ? AND student_id = ?`).get(String(sessionId), sId)
      : prepare(`SELECT * FROM active_assessment_sessions WHERE student_id = ? AND assessment_id = ? AND status = 'in_progress' ORDER BY attempt_number DESC LIMIT 1`).get(sId, aId);

    if (!row) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'No active session found to save progress.' };
    }
    if (row.status !== 'in_progress') {
      return { success: false, code: 'SESSION_ALREADY_FINALIZED', error: `Assessment is already ${row.status} and cannot be modified.` };
    }

    // Merge saved answers defensively so partial network drops never wipe earlier answered questions
    let existingAnswers = {};
    try { existingAnswers = JSON.parse(row.saved_answers_json || '{}'); } catch (_) {}
    const mergedAnswers = { ...existingAnswers, ...(answers && typeof answers === 'object' ? answers : {}) };

    prepare(`
      UPDATE active_assessment_sessions
      SET saved_answers_json = ?, current_index = ?, last_saved_at = ?, last_saved_at_ms = ?, version = version + 1
      WHERE session_id = ?
    `).run(JSON.stringify(mergedAnswers), Number(currentIndex || 0), nowIso, nowMs, row.session_id);

    return {
      success: true,
      sessionId: row.session_id,
      savedAt: nowIso,
      savedAnswers: mergedAnswers,
      currentIndex: Number(currentIndex || 0),
      version: Number(row.version) + 1
    };
  });
}

function completeSessionAtomic({ studentId, sessionId = null, assessmentId = null, finalAnswers = {}, evaluatorFn }) {
  const sId = String(studentId || '').trim().toLowerCase();

  return runTransaction(() => {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();

    let row = null;
    if (sessionId) {
      row = prepare(`SELECT * FROM active_assessment_sessions WHERE session_id = ? AND student_id = ?`).get(String(sessionId), sId);
    } else if (assessmentId) {
      row = prepare(`SELECT * FROM active_assessment_sessions WHERE student_id = ? AND assessment_id = ? ORDER BY attempt_number DESC LIMIT 1`).get(sId, String(assessmentId));
    }

    if (!row) {
      return { success: false, code: 'SESSION_NOT_FOUND', error: 'Assessment session not found.' };
    }

    // Idempotent duplicate submission guard!
    if (row.status === 'submitted' || row.status === 'completed') {
      let cachedResult = null;
      try { cachedResult = row.result_json ? JSON.parse(row.result_json) : null; } catch (_) {}
      return {
        success: true,
        duplicateSubmission: true,
        alreadySubmitted: true,
        sessionId: row.session_id,
        submittedAt: row.submitted_at,
        result: cachedResult
      };
    }

    let savedAnswers = {};
    try { savedAnswers = JSON.parse(row.saved_answers_json || '{}'); } catch (_) {}
    const mergedAnswers = { ...savedAnswers, ...(finalAnswers && typeof finalAnswers === 'object' ? finalAnswers : {}) };
    const questions = JSON.parse(row.questions_json || '[]');

    const evalResult = typeof evaluatorFn === 'function'
      ? evaluatorFn({ session: parseSessionRow(row), questions, answers: mergedAnswers, nowMs })
      : { score: 0, totalQuestions: questions.length, xpEarned: 0 };

    const finalStatus = evalResult.status || 'completed';

    prepare(`
      UPDATE active_assessment_sessions
      SET saved_answers_json = ?, status = ?, submitted_at = ?, submitted_at_ms = ?,
          last_saved_at = ?, last_saved_at_ms = ?, result_json = ?, version = version + 1
      WHERE session_id = ?
    `).run(
      JSON.stringify(mergedAnswers),
      finalStatus,
      nowIso,
      nowMs,
      nowIso,
      nowMs,
      JSON.stringify(evalResult),
      row.session_id
    );

    return {
      success: true,
      duplicateSubmission: false,
      alreadySubmitted: false,
      sessionId: row.session_id,
      submittedAt: nowIso,
      questions,
      answers: mergedAnswers,
      result: evalResult
    };
  });
}

function parseSessionRow(row) {
  if (!row) return null;
  return {
    sessionId: row.session_id,
    studentId: row.student_id,
    assessmentId: row.assessment_id,
    sessionType: row.session_type,
    subjectKey: row.subject_key,
    grade: row.grade,
    questions: JSON.parse(row.questions_json || '[]'),
    savedAnswers: JSON.parse(row.saved_answers_json || '{}'),
    currentIndex: Number(row.current_index || 0),
    status: row.status,
    attemptNumber: Number(row.attempt_number || 1),
    startedAt: row.started_at,
    startedAtMs: Number(row.started_at_ms),
    expiresAtMs: row.expires_at_ms ? Number(row.expires_at_ms) : null,
    lastSavedAt: row.last_saved_at,
    lastSavedAtMs: Number(row.last_saved_at_ms),
    submittedAt: row.submitted_at || null,
    result: row.result_json ? JSON.parse(row.result_json) : null,
    version: Number(row.version || 1)
  };
}

function deleteSessionsForTesting(studentId) {
  const sId = String(studentId || '').trim().toLowerCase();
  if (!sId) return;
  prepare(`DELETE FROM active_assessment_sessions WHERE student_id = ?`).run(sId);
}

// =============================================================================
// 4. ATOMIC XP IDEMPOTENCY LEDGER
// =============================================================================

function recordXpAtomic({ studentId, referenceId, activityType = 'learning', amount = 0, description = '' }) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const refId = String(referenceId || '').trim();
  const xpAmount = Math.max(0, Math.min(2000, Math.floor(Number(amount || 0))));
  if (!refId || xpAmount <= 0) {
    return { awarded: false, duplicate: false, xpEarned: 0 };
  }
  const nowMs = Date.now();
  const info = prepare(`
    INSERT OR IGNORE INTO xp_idempotency_ledger (
      student_id, reference_id, activity_type, amount, description, created_at, created_at_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(sId, refId, activityType, xpAmount, String(description || '').slice(0, 200), new Date(nowMs).toISOString(), nowMs);

  if (info && info.changes > 0) {
    return { awarded: true, duplicate: false, xpEarned: xpAmount };
  }
  return { awarded: false, duplicate: true, xpEarned: 0 };
}

function getStudentLedgerXpTotal(studentId) {
  const sId = String(studentId || 'default').trim().toLowerCase();
  const row = prepare(`SELECT COALESCE(SUM(amount), 0) AS total FROM xp_idempotency_ledger WHERE student_id = ?`).get(sId);
  return row ? Number(row.total) : 0;
}

function deleteXpLedgerForTesting(studentId) {
  const sId = String(studentId || '').trim().toLowerCase();
  if (!sId) return;
  prepare(`DELETE FROM xp_idempotency_ledger WHERE student_id = ?`).run(sId);
}

// =============================================================================
// 5. SYSTEM MONITORING EVENTS
// =============================================================================

function insertMonitoringEvent({ category, severity = 'info', eventCode, message, durationMs = null, actorHash = null, metadata = null }) {
  const nowMs = Date.now();
  prepare(`
    INSERT INTO system_monitoring_events (
      category, severity, event_code, message, duration_ms, actor_hash, metadata_json, created_at, created_at_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(category || 'system'),
    String(severity || 'info'),
    String(eventCode || 'EVENT'),
    String(message || '').slice(0, 500),
    durationMs !== null && durationMs !== undefined ? Number(durationMs) : null,
    actorHash ? String(actorHash).slice(0, 32) : null,
    metadata ? JSON.stringify(metadata).slice(0, 2000) : null,
    new Date(nowMs).toISOString(),
    nowMs
  );
}

function queryMonitoringEvents({ category = null, severity = null, sinceMs = null, limit = 100 } = {}) {
  const clauses = [];
  const params = [];
  if (category) { clauses.push('category = ?'); params.push(category); }
  if (severity) { clauses.push('severity = ?'); params.push(severity); }
  if (sinceMs) { clauses.push('created_at_ms >= ?'); params.push(Number(sinceMs)); }
  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  params.push(Math.max(1, Math.min(500, Number(limit || 100))));

  const rows = getDb().prepare(`
    SELECT id, category, severity, event_code, message, duration_ms, actor_hash, metadata_json, created_at, created_at_ms
    FROM system_monitoring_events
    ${where}
    ORDER BY created_at_ms DESC
    LIMIT ?
  `).all(...params);

  return rows.map(r => ({
    id: r.id,
    category: r.category,
    severity: r.severity,
    eventCode: r.event_code,
    message: r.message,
    durationMs: r.duration_ms,
    actorHash: r.actor_hash,
    metadata: r.metadata_json ? JSON.parse(r.metadata_json) : null,
    createdAt: r.created_at
  }));
}

function getMonitoringSummary(windowMs = 24 * 60 * 60 * 1000) {
  const sinceMs = Date.now() - windowMs;
  const byCategory = prepare(`
    SELECT category, severity, COUNT(*) AS cnt
    FROM system_monitoring_events
    WHERE created_at_ms >= ?
    GROUP BY category, severity
  `).all(sinceMs);

  return {
    windowMs,
    since: new Date(sinceMs).toISOString(),
    breakdown: byCategory
  };
}

// =============================================================================
// 6. MAINTENANCE, INTEGRITY & BACKUP
// =============================================================================

function verifyIntegrity() {
  const db = getDb();
  const check = db.prepare('PRAGMA quick_check').get();
  const journal = db.prepare('PRAGMA journal_mode').get();
  return {
    ok: check && check.quick_check === 'ok',
    quickCheck: check ? check.quick_check : 'unknown',
    journalMode: journal ? journal.journal_mode : 'unknown',
    dbPath: SQLITE_DB_PATH,
    sizeBytes: fs.existsSync(SQLITE_DB_PATH) ? fs.statSync(SQLITE_DB_PATH).size : 0
  };
}

// =============================================================================
// 6B. REAL LESSON COMPLETION, COMPETENCY MASTERY & MERGED STUDY INTERVALS
// =============================================================================

function recordLessonCompletion({
  studentId,
  subjectKey,
  grade = 'Grade 8',
  lessonId,
  lessonTitle = '',
  strandTitle = '',
  studyMinutes = 5,
  completedAtMs = null
}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const subKey = String(subjectKey || '').trim().toLowerCase();
  const lId = String(lessonId || '').trim();
  if (!sId || !subKey || !lId) return { newlyCompleted: false, alreadyCompleted: false };

  const nowMs = (typeof completedAtMs === 'number' && Number.isFinite(completedAtMs)) ? Math.floor(completedAtMs) : Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const mins = Math.max(1, Math.min(180, Math.round(Number(studyMinutes || 5))));

  const info = prepare(`
    INSERT OR IGNORE INTO student_lesson_progress (
      student_id, subject_key, grade, lesson_id, lesson_title, strand_title,
      study_minutes, completed_at, completed_at_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(sId, subKey, String(grade || 'Grade 8'), lId, String(lessonTitle || ''), String(strandTitle || ''), mins, nowIso, nowMs);

  const newlyCompleted = Boolean(info && info.changes > 0);
  if (newlyCompleted) {
    recordActiveStudyInterval({
      intervalId: `lesson:${sId}:${subKey}:${lId}`,
      studentId: sId,
      subjectKey: subKey,
      activityType: 'lesson',
      startedAtMs: nowMs - (mins * 60 * 1000),
      endedAtMs: nowMs
    });
  }
  return { newlyCompleted, alreadyCompleted: !newlyCompleted, completedAt: nowIso };
}

function getStudentLessonProgress(studentId, subjectKey = null) {
  const sId = String(studentId || '').trim().toLowerCase();
  if (subjectKey) {
    const subKey = String(subjectKey).trim().toLowerCase();
    return prepare(`
      SELECT student_id, subject_key, grade, lesson_id, lesson_title, strand_title,
             study_minutes, completed_at, completed_at_ms
      FROM student_lesson_progress
      WHERE student_id = ? AND subject_key = ?
      ORDER BY completed_at_ms DESC
    `).all(sId, subKey);
  }
  return prepare(`
    SELECT student_id, subject_key, grade, lesson_id, lesson_title, strand_title,
           study_minutes, completed_at, completed_at_ms
    FROM student_lesson_progress
    WHERE student_id = ?
    ORDER BY completed_at_ms DESC
  `).all(sId);
}

function recordCompetencyMastery({
  studentId,
  subjectKey,
  grade = 'Grade 8',
  competencyId,
  competencyTitle = '',
  accuracyPct = 100,
  evidenceType = 'quiz',
  verifiedAtMs = null
}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const subKey = String(subjectKey || '').trim().toLowerCase();
  const cId = String(competencyId || '').trim();
  if (!sId || !subKey || !cId) return { newlyVerified: false };

  const acc = Math.max(0, Math.min(100, Math.round(Number(accuracyPct || 0))));
  const status = acc >= 70 ? 'verified' : 'developing';
  const nowMs = (typeof verifiedAtMs === 'number' && Number.isFinite(verifiedAtMs)) ? Math.floor(verifiedAtMs) : Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const existing = prepare(`
    SELECT status, accuracy_pct FROM student_competency_mastery
    WHERE student_id = ? AND subject_key = ? AND competency_id = ?
  `).get(sId, subKey, cId);

  if (!existing) {
    prepare(`
      INSERT INTO student_competency_mastery (
        student_id, subject_key, grade, competency_id, competency_title,
        status, evidence_type, accuracy_pct, verified_at, verified_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(sId, subKey, String(grade || 'Grade 8'), cId, String(competencyTitle || ''), status, String(evidenceType || 'quiz'), acc, nowIso, nowMs);
    return { newlyVerified: status === 'verified', status };
  }

  // Upgrade developing -> verified or higher accuracy, never downgrade verified mastery
  const nextStatus = (existing.status === 'verified' || status === 'verified') ? 'verified' : 'developing';
  const bestAcc = Math.max(Number(existing.accuracy_pct || 0), acc);
  prepare(`
    UPDATE student_competency_mastery
    SET status = ?, accuracy_pct = ?, evidence_type = ?, verified_at = ?, verified_at_ms = ?
    WHERE student_id = ? AND subject_key = ? AND competency_id = ?
  `).run(nextStatus, bestAcc, String(evidenceType || 'quiz'), nowIso, nowMs, sId, subKey, cId);

  return { newlyVerified: existing.status !== 'verified' && nextStatus === 'verified', status: nextStatus };
}

function getStudentCompetencyMastery(studentId, subjectKey = null) {
  const sId = String(studentId || '').trim().toLowerCase();
  if (subjectKey) {
    const subKey = String(subjectKey).trim().toLowerCase();
    return prepare(`
      SELECT student_id, subject_key, grade, competency_id, competency_title,
             status, evidence_type, accuracy_pct, verified_at, verified_at_ms
      FROM student_competency_mastery
      WHERE student_id = ? AND subject_key = ?
      ORDER BY verified_at_ms DESC
    `).all(sId, subKey);
  }
  return prepare(`
    SELECT student_id, subject_key, grade, competency_id, competency_title,
           status, evidence_type, accuracy_pct, verified_at, verified_at_ms
    FROM student_competency_mastery
    WHERE student_id = ?
    ORDER BY verified_at_ms DESC
  `).all(sId);
}

function recordActiveStudyInterval({
  intervalId = null,
  studentId,
  subjectKey = 'general',
  activityType = 'study',
  startedAtMs,
  endedAtMs
}) {
  const sId = String(studentId || '').trim().toLowerCase();
  if (!sId) return { recorded: false };
  const startMs = Number(startedAtMs || Date.now());
  const endMs = Math.max(startMs, Number(endedAtMs || startMs));
  // Cap a single continuous interval at 3 hours to prevent idle-tab inflation
  const clampedEndMs = Math.min(endMs, startMs + 3 * 60 * 60 * 1000);
  const durSec = Math.max(0, Math.round((clampedEndMs - startMs) / 1000));
  if (durSec <= 0) return { recorded: false };

  const id = intervalId || `int-${sId}-${startMs}-${Math.random().toString(36).slice(2, 6)}`;
  const info = prepare(`
    INSERT OR IGNORE INTO active_study_intervals (
      interval_id, student_id, subject_key, activity_type,
      started_at_ms, ended_at_ms, duration_seconds, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, sId, String(subjectKey || 'general').toLowerCase(), String(activityType || 'study'), startMs, clampedEndMs, durSec, new Date(clampedEndMs).toISOString());
  return { recorded: Boolean(info && info.changes > 0), durationSeconds: durSec };
}

/**
 * Computes exact non-overlapping study minutes by merging overlapping [started_at_ms, ended_at_ms]
 * intervals across devices/tabs so study time is NEVER double-counted!
 */
function getMergedStudyMinutes(studentId, { sinceMs = 0, untilMs = Date.now() + 60000 } = {}) {
  const sId = String(studentId || '').trim().toLowerCase();
  const rows = prepare(`
    SELECT started_at_ms, ended_at_ms
    FROM active_study_intervals
    WHERE student_id = ? AND ended_at_ms >= ? AND started_at_ms <= ?
    ORDER BY started_at_ms ASC
  `).all(sId, Number(sinceMs), Number(untilMs));

  if (!rows || rows.length === 0) return 0;

  let totalMs = 0;
  let curStart = Math.max(Number(sinceMs), Number(rows[0].started_at_ms));
  let curEnd = Math.min(Number(untilMs), Number(rows[0].ended_at_ms));

  for (let i = 1; i < rows.length; i++) {
    const s = Math.max(Number(sinceMs), Number(rows[i].started_at_ms));
    const e = Math.min(Number(untilMs), Number(rows[i].ended_at_ms));
    if (e <= s) continue;
    if (s <= curEnd) {
      curEnd = Math.max(curEnd, e);
    } else {
      totalMs += Math.max(0, curEnd - curStart);
      curStart = s;
      curEnd = e;
    }
  }
  totalMs += Math.max(0, curEnd - curStart);
  return Math.round(totalMs / 60000);
}

function getStudentAssessmentPerformanceBySubject(studentId) {
  const sId = String(studentId || '').trim().toLowerCase();
  const rows = prepare(`
    SELECT subject_key, result_json, submitted_at
    FROM active_assessment_sessions
    WHERE student_id = ? AND status IN ('completed', 'submitted') AND result_json IS NOT NULL
    ORDER BY submitted_at_ms DESC
  `).all(sId);

  const bySubj = {};
  for (const r of rows) {
    const subKey = String(r.subject_key || 'general').toLowerCase();
    try {
      const parsed = JSON.parse(r.result_json);
      if (parsed && typeof parsed.percentage === 'number') {
        if (!bySubj[subKey]) bySubj[subKey] = { count: 0, sumPct: 0, latestPct: parsed.percentage, latestAt: r.submitted_at };
        bySubj[subKey].count += 1;
        bySubj[subKey].sumPct += parsed.percentage;
      }
    } catch (_) {}
  }

  const out = {};
  for (const [k, v] of Object.entries(bySubj)) {
    out[k] = {
      assessmentsCompleted: v.count,
      averagePct: Math.round(v.sumPct / v.count),
      latestPct: v.latestPct,
      latestAt: v.latestAt
    };
  }
  return out;
}

function purgeStudentLearningRecordsForTesting(studentId) {
  const sId = String(studentId || '').trim().toLowerCase();
  if (!sId) return;
  prepare(`DELETE FROM student_lesson_progress WHERE student_id = ?`).run(sId);
  prepare(`DELETE FROM student_competency_mastery WHERE student_id = ?`).run(sId);
  prepare(`DELETE FROM active_study_intervals WHERE student_id = ?`).run(sId);
}

function getStats() {
  const counts = {
    questionHistoryRows: Number(prepare('SELECT COUNT(*) AS c FROM student_question_history').get().c),
    dailyLocksRows: Number(prepare('SELECT COUNT(*) AS c FROM daily_activity_locks').get().c),
    assessmentSessionsRows: Number(prepare('SELECT COUNT(*) AS c FROM active_assessment_sessions').get().c),
    xpLedgerRows: Number(prepare('SELECT COUNT(*) AS c FROM xp_idempotency_ledger').get().c),
    monitoringEventsRows: Number(prepare('SELECT COUNT(*) AS c FROM system_monitoring_events').get().c),
    lessonProgressRows: Number(prepare('SELECT COUNT(*) AS c FROM student_lesson_progress').get().c),
    competencyMasteryRows: Number(prepare('SELECT COUNT(*) AS c FROM student_competency_mastery').get().c),
    studyIntervalsRows: Number(prepare('SELECT COUNT(*) AS c FROM active_study_intervals').get().c)
  };
  return {
    ...verifyIntegrity(),
    counts
  };
}

function createBackup(destPath = null) {
  const db = getDb();
  // Flush WAL cleanly before snapshot copy
  db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  const backupDir = path.join(DATA_DIR, 'backups');
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
  const target = destPath || path.join(backupDir, `myro_assessment_${Date.now()}.sqlite`);
  fs.copyFileSync(SQLITE_DB_PATH, target);
  return {
    success: true,
    backupPath: target,
    sizeBytes: fs.statSync(target).size,
    createdAt: new Date().toISOString()
  };
}

function closeDbForTesting() {
  if (_db) {
    try { _db.close(); } catch (_) {}
    _db = null;
    _stmtCache.clear();
    _initialized = false;
  }
}

// =============================================================================
// EMAIL VERIFICATION, GLOBAL UNIQUE EMAIL & 3-DAY (72-HOUR) TRIAL LIFECYCLE (ACID)
// =============================================================================

const VERIFICATION_CODE_TTL_MS = 15 * 60 * 1000; // 15 minutes exact (900 seconds)
const VERIFICATION_MAX_ATTEMPTS = 5;
const VERIFICATION_RESEND_COOLDOWN_MS = 30 * 1000; // 30s between resends
const VERIFICATION_MAX_RESENDS = 5;
const TRIAL_DURATION_MS = 3 * 24 * 60 * 60 * 1000; // Exact 3 x 24 hours (72 hours)

function normalizeEmailAddr(email) {
  return String(email || '').trim().toLowerCase();
}

function normalizeUsername(username) {
  return String(username || '').trim().toLowerCase();
}

function isUsernameRegisteredInSqlite(username) {
  const norm = normalizeUsername(username);
  if (!norm) return null;
  return prepare(`SELECT username_normalized, user_id, email_normalized, role, status FROM registered_usernames WHERE username_normalized = ?`).get(norm) || null;
}

/**
 * Backfill existing active, cancelled, or retained accounts into SQLite unique registries
 * so database-level PRIMARY KEY constraints protect every existing identity too.
 */
function syncIdentityRegistries(usersMap = {}) {
  const nowIso = new Date().toISOString();
  runTransaction(() => {
    const insEmail = prepare(`
      INSERT OR IGNORE INTO registered_emails (email_normalized, user_id, username, role, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    const insUser = prepare(`
      INSERT OR IGNORE INTO registered_usernames (username_normalized, user_id, email_normalized, role, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const u of Object.values(usersMap || {})) {
      if (!u) continue;
      const uname = normalizeUsername(u.username);
      const email = normalizeEmailAddr(u.email);
      const uid = String(u.id || uname || email || 'legacy');
      const role = String(u.role || 'student');
      const status = (u.trial?.status === 'cancelled' || u.subscription?.status === 'cancelled') ? 'cancelled' : 'active';
      const created = u.createdAt || nowIso;
      if (email) insEmail.run(email, uid, uname || uid, role, created);
      if (uname) insUser.run(uname, uid, email || '', role, status, created);
    }
  });
}

/**
 * Atomically reserves BOTH email AND username inside a single IMMEDIATE SQLite transaction.
 * Makes concurrent duplicate email or duplicate username race conditions mathematically impossible.
 */
function reserveIdentityAtomic({ email, username, userId, role, createdAt = null }) {
  const normEmail = normalizeEmailAddr(email);
  const normUser = normalizeUsername(username);
  if (!normEmail) return { registered: false, duplicateField: 'email', error: 'Email address is required.' };
  if (!normUser) return { registered: false, duplicateField: 'username', error: 'Username is required.' };
  const nowIso = createdAt || new Date().toISOString();

  return runTransaction(() => {
    const existingEmail = prepare(`SELECT email_normalized FROM registered_emails WHERE email_normalized = ?`).get(normEmail);
    if (existingEmail) {
      return {
        registered: false,
        duplicate: true,
        duplicateField: 'email',
        error: 'This email address is already registered to an existing Myro account.'
      };
    }
    const existingUser = prepare(`SELECT username_normalized FROM registered_usernames WHERE username_normalized = ?`).get(normUser);
    if (existingUser) {
      return {
        registered: false,
        duplicate: true,
        duplicateField: 'username',
        error: 'This username is already taken. Please choose a different username.'
      };
    }
    prepare(`
      INSERT INTO registered_emails (email_normalized, user_id, username, role, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(normEmail, String(userId), normUser, String(role), nowIso);

    prepare(`
      INSERT INTO registered_usernames (username_normalized, user_id, email_normalized, role, status, created_at)
      VALUES (?, ?, ?, ?, 'active', ?)
    `).run(normUser, String(userId), normEmail, String(role), nowIso);

    return { registered: true, email: normEmail, username: normUser };
  });
}

function recordLegalConsent({
  username,
  userId,
  email,
  privacyPolicyVersion,
  termsVersion,
  subscriptionTermsVersion = null,
  guardianConsentConfirmed = false,
  ip = null
}) {
  const u = normalizeUsername(username);
  const id = `consent_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const acceptedAt = new Date().toISOString();
  const ipHash = ip ? crypto.createHash('sha256').update(String(ip)).digest('hex').slice(0, 24) : null;
  prepare(`
    INSERT INTO user_legal_consents (
      id, username, user_id, email_normalized,
      privacy_policy_version, terms_version, subscription_terms_version,
      guardian_consent_confirmed, accepted_at, ip_hash
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    u,
    String(userId || u),
    normalizeEmailAddr(email),
    String(privacyPolicyVersion || '2026.2-KE'),
    String(termsVersion || '2026.2-KE'),
    subscriptionTermsVersion ? String(subscriptionTermsVersion) : null,
    guardianConsentConfirmed ? 1 : 0,
    acceptedAt,
    ipHash
  );
  return { id, username: u, privacyPolicyVersion, termsVersion, subscriptionTermsVersion, acceptedAt };
}

function getUserLegalConsents(username) {
  const u = normalizeUsername(username);
  return prepare(`
    SELECT * FROM user_legal_consents
    WHERE username = ?
    ORDER BY accepted_at DESC
  `).all(u);
}

function hashVerificationCode(code, salt) {
  return crypto.createHash('sha256').update(`${salt}:${String(code)}`).digest('hex');
}

function generateSixDigitCode() {
  return String(crypto.randomInt(100000, 1000000));
}

function purgeExpiredPendingRegistrations(nowMs = Date.now(), { gracePeriodMs = 0 } = {}) {
  const cutoffMs = nowMs - Math.max(0, Number(gracePeriodMs) || 0);
  const info = prepare(`DELETE FROM pending_registrations WHERE expires_at_ms < ? OR (consumed_at IS NOT NULL AND expires_at_ms < ?)`).run(cutoffMs, cutoffMs);
  return Number(info?.changes || 0);
}

function isEmailRegisteredInSqlite(email) {
  const norm = normalizeEmailAddr(email);
  if (!norm) return false;
  const row = prepare(`SELECT email_normalized, username, role FROM registered_emails WHERE email_normalized = ?`).get(norm);
  return row || null;
}

function registerEmailAtomic({ email, userId, username, role, createdAt = null }) {
  const norm = normalizeEmailAddr(email);
  if (!norm) return { registered: false, error: 'Email required' };
  const nowIso = createdAt || new Date().toISOString();
  try {
    const info = prepare(`
      INSERT INTO registered_emails (email_normalized, user_id, username, role, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(norm, String(userId), String(username).toLowerCase(), String(role), nowIso);
    return { registered: Boolean(info && info.changes > 0), email: norm };
  } catch (err) {
    if (String(err.message || '').includes('UNIQUE') || String(err.message || '').includes('PRIMARY KEY')) {
      return { registered: false, duplicate: true, error: 'An account with this email address already exists.' };
    }
    throw err;
  }
}

function deleteRegisteredEmailForTesting(email, username = null) {
  const norm = normalizeEmailAddr(email);
  if (norm) {
    prepare(`DELETE FROM registered_emails WHERE email_normalized = ?`).run(norm);
    prepare(`DELETE FROM registered_usernames WHERE email_normalized = ?`).run(norm);
    prepare(`DELETE FROM pending_registrations WHERE email_normalized = ?`).run(norm);
    prepare(`DELETE FROM user_subscriptions WHERE email_normalized = ?`).run(norm);
    prepare(`DELETE FROM user_legal_consents WHERE email_normalized = ?`).run(norm);
  }
  if (username) {
    const u = normalizeUsername(username);
    prepare(`DELETE FROM registered_usernames WHERE username_normalized = ?`).run(u);
    prepare(`DELETE FROM user_subscriptions WHERE username = ?`).run(u);
    prepare(`DELETE FROM user_legal_consents WHERE username = ?`).run(u);
  }
}

function getVerificationCodeTtlMs() {
  const mins = Number(process.env.VERIFICATION_CODE_TTL_MINUTES || 15);
  const clamped = Number.isFinite(mins) ? Math.min(60, Math.max(1, mins)) : 15;
  return clamped * 60 * 1000;
}

function createOrReplacePendingRegistration({ email, username, accountType, payload, nowMs = Date.now() }) {
  const normEmail = normalizeEmailAddr(email);
  const normUser = String(username || '').trim().toLowerCase();
  purgeExpiredPendingRegistrations(nowMs);

  const existing = prepare(`SELECT * FROM pending_registrations WHERE email_normalized = ?`).get(normEmail);
  let nextResendCount = 0;
  if (existing && !existing.consumed_at && existing.expires_at_ms > nowMs) {
    const elapsedMs = nowMs - Number(existing.last_sent_at_ms || 0);
    if (elapsedMs < VERIFICATION_RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((VERIFICATION_RESEND_COOLDOWN_MS - elapsedMs) / 1000);
      return {
        success: false,
        rateLimited: true,
        retryAfterSeconds: waitSec,
        error: `Please wait ${waitSec} second${waitSec === 1 ? '' : 's'} before requesting another verification code.`
      };
    }
    nextResendCount = Number(existing.resend_count || 0) + 1;
    if (nextResendCount > VERIFICATION_MAX_RESENDS) {
      return {
        success: false,
        rateLimited: true,
        retryAfterSeconds: 900,
        error: 'Too many verification code requests. Please wait 15 minutes before trying again.'
      };
    }
  }

  const code = generateSixDigitCode();
  const salt = crypto.randomBytes(16).toString('hex');
  const codeHash = hashVerificationCode(code, salt);
  const id = `preg_${nowMs}_${crypto.randomBytes(4).toString('hex')}`;
  const ttlMs = getVerificationCodeTtlMs();
  const expiresAtMs = nowMs + ttlMs;
  const nowIso = new Date(nowMs).toISOString();

  runTransaction(() => {
    prepare(`DELETE FROM pending_registrations WHERE email_normalized = ?`).run(normEmail);
    prepare(`
      INSERT INTO pending_registrations (
        id, email_normalized, username_normalized, account_type, payload_json,
        code_hash, code_salt, expires_at_ms, attempts, max_attempts,
        resend_count, last_sent_at_ms, created_at, consumed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, NULL)
    `).run(
      id,
      normEmail,
      normUser,
      String(accountType || 'student'),
      cryptoVault.encryptJson(payload || {}),
      codeHash,
      salt,
      expiresAtMs,
      VERIFICATION_MAX_ATTEMPTS,
      nextResendCount,
      nowMs,
      nowIso
    );
  });

  return {
    success: true,
    pendingId: id,
    email: normEmail,
    code, // Caller emails this via SMTP and NEVER logs it
    expiresAt: new Date(expiresAtMs).toISOString(),
    expiresInSeconds: Math.round(ttlMs / 1000),
    isResend: nextResendCount > 0,
    resendCount: nextResendCount
  };
}

function getPendingRegistrationByEmail(email) {
  const norm = normalizeEmailAddr(email);
  return prepare(`SELECT * FROM pending_registrations WHERE email_normalized = ?`).get(norm) || null;
}

function rollbackPendingRegistrationById(pendingId) {
  const id = String(pendingId || '').trim();
  if (!id) return false;
  try {
    const info = prepare(`DELETE FROM pending_registrations WHERE id = ? AND consumed_at IS NULL`).run(id);
    return Number(info && info.changes) > 0;
  } catch (_e) {
    return false;
  }
}

function resendPendingRegistrationCode(email, { nowMs = Date.now(), bypassCooldown = false } = {}) {
  const normEmail = normalizeEmailAddr(email);
  const existing = prepare(`SELECT * FROM pending_registrations WHERE email_normalized = ?`).get(normEmail);
  if (!existing || existing.consumed_at) {
    return { success: false, code: 'NOT_FOUND', error: 'No pending registration found for this email. Please start registration again.' };
  }
  const isExpired = nowMs >= Number(existing.expires_at_ms || 0);
  const elapsedMs = nowMs - Number(existing.last_sent_at_ms || 0);
  if (!bypassCooldown && !isExpired && elapsedMs < VERIFICATION_RESEND_COOLDOWN_MS) {
    const waitSec = Math.ceil((VERIFICATION_RESEND_COOLDOWN_MS - elapsedMs) / 1000);
    return {
      success: false,
      rateLimited: true,
      retryAfterSeconds: waitSec,
      error: `Please wait ${waitSec} second${waitSec === 1 ? '' : 's'} before requesting a new code.`
    };
  }
  const nextResendCount = Number(existing.resend_count || 0) + 1;
  if (nextResendCount > VERIFICATION_MAX_RESENDS) {
    return {
      success: false,
      rateLimited: true,
      retryAfterSeconds: 600,
      error: 'Maximum verification code resend limit reached. Please try again later.'
    };
  }

  const code = generateSixDigitCode();
  const salt = crypto.randomBytes(16).toString('hex');
  const codeHash = hashVerificationCode(code, salt);
  const ttlMs = getVerificationCodeTtlMs();
  const expiresAtMs = nowMs + ttlMs;

  prepare(`
    UPDATE pending_registrations
    SET code_hash = ?, code_salt = ?, expires_at_ms = ?, attempts = 0,
        resend_count = ?, last_sent_at_ms = ?
    WHERE email_normalized = ? AND consumed_at IS NULL
  `).run(codeHash, salt, expiresAtMs, nextResendCount, nowMs, normEmail);

  const payload = cryptoVault.decryptJson(existing.payload_json, {});

  return {
    success: true,
    pendingId: existing.id,
    email: normEmail,
    payload,
    code,
    expiresAt: new Date(expiresAtMs).toISOString(),
    expiresInSeconds: Math.round(ttlMs / 1000),
    resendCount: nextResendCount
  };
}

function verifyAndConsumePendingRegistration({ email, code, nowMs = Date.now() }) {
  const normEmail = normalizeEmailAddr(email);
  const cleanCode = String(code || '').trim();
  if (!/^\d{6}$/.test(cleanCode)) {
    return { success: false, statusCode: 400, error: 'Please enter a valid 6-digit verification code.' };
  }

  return runTransaction(() => {
    const row = prepare(`SELECT * FROM pending_registrations WHERE email_normalized = ?`).get(normEmail);
    if (!row) {
      return { success: false, statusCode: 404, code: 'NOT_FOUND', error: 'No pending verification found for this email address. Please register again.' };
    }
    if (row.consumed_at) {
      return { success: false, statusCode: 409, code: 'ALREADY_USED', error: 'This verification code has already been used. Please sign in or request a new verification code.' };
    }
    if (nowMs >= Number(row.expires_at_ms)) {
      return { success: false, statusCode: 410, code: 'EXPIRED', error: 'This verification code has expired (15-minute validity limit). Please request a replacement code.' };
    }
    if (Number(row.attempts) >= Number(row.max_attempts || VERIFICATION_MAX_ATTEMPTS)) {
      return {
        success: false,
        statusCode: 429,
        code: 'MAX_ATTEMPTS_EXCEEDED',
        error: 'Too many incorrect verification attempts. Please request a new verification code.'
      };
    }

    const candidateHash = hashVerificationCode(cleanCode, row.code_salt);
    const expectedBuf = Buffer.from(String(row.code_hash), 'hex');
    const actualBuf = Buffer.from(candidateHash, 'hex');
    const matches = expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!matches) {
      const nextAttempts = Number(row.attempts) + 1;
      prepare(`UPDATE pending_registrations SET attempts = ? WHERE id = ?`).run(nextAttempts, row.id);
      const remaining = Math.max(0, Number(row.max_attempts || VERIFICATION_MAX_ATTEMPTS) - nextAttempts);
      return {
        success: false,
        statusCode: 400,
        code: 'INVALID_CODE',
        attemptsRemaining: remaining,
        error: remaining > 0
          ? `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
          : 'Incorrect verification code. Maximum attempts reached — please request a new code.'
      };
    }

    // Consume single-use verification atomically
    const nowIso = new Date(nowMs).toISOString();
    prepare(`UPDATE pending_registrations SET consumed_at = ? WHERE id = ?`).run(nowIso, row.id);

    const payload = cryptoVault.decryptJson(row.payload_json, {});

    return {
      success: true,
      pendingId: row.id,
      email: normEmail,
      accountType: row.account_type,
      payload,
      verifiedAt: nowIso
    };
  });
}

function expirePendingRegistrationForTesting(email) {
  const norm = normalizeEmailAddr(email);
  prepare(`UPDATE pending_registrations SET expires_at_ms = ? WHERE email_normalized = ?`).run(Date.now() - 60000, norm);
}

// =============================================================================
// AUTHORITATIVE 3-DAY (72-HOUR) UTC TRIAL & SUBSCRIPTION LIFECYCLE (SQLITE WAL)
// =============================================================================

function upsertUserSubscription({
  username,
  userId,
  email,
  role,
  planName,
  planPrice,
  billingFrequency = 'Monthly',
  accountCreatedAt = null,
  trialStartedAt = null,
  trialExpiresAt = null,
  trialStatus = 'none',
  subscriptionStatus = 'free',
  trialUsed = null,
  cancelledAt = null,
  cancellationReason = null,
  reminder24hSentAt = null
}) {
  const u = normalizeUsername(username);
  const nowIso = new Date().toISOString();
  const isTrialUsed = trialUsed !== null ? (trialUsed ? 1 : 0) : (trialStartedAt || trialStatus === 'active' || trialStatus === 'free_trial' ? 1 : 0);
  prepare(`
    INSERT INTO user_subscriptions (
      username, user_id, email_normalized, role, plan_name, plan_price, billing_frequency,
      account_created_at, trial_started_at, trial_expires_at,
      trial_status, subscription_status, trial_used, cancelled_at, cancellation_reason, reminder_24h_sent_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      plan_name = excluded.plan_name,
      plan_price = excluded.plan_price,
      billing_frequency = excluded.billing_frequency,
      trial_started_at = COALESCE(excluded.trial_started_at, user_subscriptions.trial_started_at),
      trial_expires_at = COALESCE(excluded.trial_expires_at, user_subscriptions.trial_expires_at),
      trial_status = excluded.trial_status,
      subscription_status = excluded.subscription_status,
      trial_used = MAX(user_subscriptions.trial_used, excluded.trial_used),
      cancelled_at = COALESCE(excluded.cancelled_at, user_subscriptions.cancelled_at),
      cancellation_reason = COALESCE(excluded.cancellation_reason, user_subscriptions.cancellation_reason),
      reminder_24h_sent_at = COALESCE(excluded.reminder_24h_sent_at, user_subscriptions.reminder_24h_sent_at),
      updated_at = excluded.updated_at
  `).run(
    u,
    String(userId || u),
    normalizeEmailAddr(email),
    String(role || 'student'),
    String(planName || 'Myro Plan'),
    String(planPrice || 'Free'),
    String(billingFrequency || 'Monthly'),
    accountCreatedAt || nowIso,
    trialStartedAt,
    trialExpiresAt,
    String(trialStatus),
    String(subscriptionStatus),
    isTrialUsed,
    cancelledAt,
    cancellationReason,
    reminder24hSentAt,
    nowIso
  );
  return getUserSubscription(u);
}

function getUserSubscription(username) {
  const u = normalizeUsername(username);
  if (!u) return null;
  return prepare(`SELECT * FROM user_subscriptions WHERE username = ?`).get(u) || null;
}

function cancelUserSubscriptionAtomic(username, nowIso = new Date().toISOString(), reason = null) {
  const u = normalizeUsername(username);
  const existing = getUserSubscription(u);
  if (!existing) return null;
  prepare(`
    UPDATE user_subscriptions
    SET trial_status = 'cancelled',
        subscription_status = 'cancelled',
        trial_used = 1,
        cancelled_at = COALESCE(cancelled_at, ?),
        cancellation_reason = COALESCE(?, cancellation_reason),
        updated_at = ?
    WHERE username = ?
  `).run(nowIso, reason ? String(reason).slice(0, 240) : null, nowIso, u);
  // Keep identity retained in registered_usernames (status='cancelled') so it can NEVER be reused by someone else
  prepare(`UPDATE registered_usernames SET status = 'cancelled' WHERE username_normalized = ?`).run(u);
  return getUserSubscription(u);
}

/**
 * Authoritative Reactivation for a previously cancelled or expired user.
 * - Never grants a second free trial (trial_used stays 1).
 * - Never falsely marks as active_paid without a verified payment provider callback.
 * - Records honest 'payment_pending' state awaiting configured Stripe/M-Pesa confirmation.
 */
function reactivateUserSubscriptionAtomic({
  username,
  planName,
  planPrice,
  billingFrequency = 'Monthly',
  paymentProviderConfigured = false
}) {
  const u = normalizeUsername(username);
  const existing = getUserSubscription(u);
  if (!existing) return { success: false, error: 'Subscription record not found for this account.' };
  const nowIso = new Date().toISOString();
  const nextSubStatus = paymentProviderConfigured ? 'payment_pending' : 'payment_pending';
  const nextTrialStatus = existing.trial_used ? 'trial_expired' : existing.trial_status;

  prepare(`
    UPDATE user_subscriptions
    SET plan_name = ?,
        plan_price = ?,
        billing_frequency = ?,
        trial_status = ?,
        subscription_status = ?,
        trial_used = 1,
        reactivated_at = ?,
        updated_at = ?
    WHERE username = ?
  `).run(
    String(planName || existing.plan_name),
    String(planPrice || existing.plan_price),
    String(billingFrequency || 'Monthly'),
    nextTrialStatus,
    nextSubStatus,
    nowIso,
    nowIso,
    u
  );
  prepare(`UPDATE registered_usernames SET status = 'active' WHERE username_normalized = ?`).run(u);
  return {
    success: true,
    secondFreeTrialGranted: false,
    subscription: getUserSubscription(u)
  };
}

function markTrialReminder24hSent(username, sentAtIso = new Date().toISOString()) {
  const u = String(username || '').trim().toLowerCase();
  prepare(`
    UPDATE user_subscriptions
    SET reminder_24h_sent_at = ?, updated_at = ?
    WHERE username = ?
  `).run(sentAtIso, sentAtIso, u);
}

function listTrialsNeeding24hReminder(nowMs = Date.now()) {
  const in24hIso = new Date(nowMs + 24 * 3600 * 1000).toISOString();
  const nowIso = new Date(nowMs).toISOString();
  return prepare(`
    SELECT * FROM user_subscriptions
    WHERE trial_status = 'active'
      AND subscription_status = 'trial'
      AND cancelled_at IS NULL
      AND reminder_24h_sent_at IS NULL
      AND trial_expires_at IS NOT NULL
      AND trial_expires_at > ?
      AND trial_expires_at <= ?
  `).all(nowIso, in24hIso);
}

function listExpiredActiveTrials(nowMs = Date.now()) {
  const nowIso = new Date(nowMs).toISOString();
  return prepare(`
    SELECT * FROM user_subscriptions
    WHERE trial_status = 'active'
      AND trial_expires_at IS NOT NULL
      AND trial_expires_at <= ?
  `).all(nowIso);
}

function markTrialExpiredAtomic(username, nowIso = new Date().toISOString()) {
  const u = String(username || '').trim().toLowerCase();
  prepare(`
    UPDATE user_subscriptions
    SET trial_status = 'expired',
        subscription_status = 'expired',
        updated_at = ?
    WHERE username = ? AND trial_status = 'active'
  `).run(nowIso, u);
}

function shiftTrialExpiryForTesting(username, newExpiresAtIso) {
  const u = String(username || '').trim().toLowerCase();
  prepare(`
    UPDATE user_subscriptions
    SET trial_expires_at = ?, updated_at = ?
    WHERE username = ?
  `).run(newExpiresAtIso, new Date().toISOString(), u);
}

// =============================================================================
// CENTRALISED PLATFORM AUDIT LOGGING (SCRUBBED — NEVER LOGS PASSWORDS OR CODES)
// =============================================================================

const SENSITIVE_AUDIT_KEYS = new Set(['password', 'passwordhash', 'passwordsalt', 'code', 'verificationcode', 'token', 'secret', 'smtp_password', 'email_service_password']);

function scrubAuditDetails(details) {
  if (!details || typeof details !== 'object') return {};
  const clean = {};
  for (const [k, v] of Object.entries(details)) {
    if (SENSITIVE_AUDIT_KEYS.has(String(k).toLowerCase())) continue;
    clean[k] = v;
  }
  return clean;
}

function recordAuditEvent({ eventType, actorUsername = null, actorRole = null, resourceType = null, resourceId = null, details = {} } = {}) {
  try {
    const id = `aud_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const createdAt = new Date().toISOString();
    const safeDetails = scrubAuditDetails(details);
    prepare(`
      INSERT INTO platform_audit_log (id, event_type, actor_username, actor_role, resource_type, resource_id, details_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      String(eventType || 'platform.event'),
      actorUsername ? normalizeUsername(actorUsername) : null,
      actorRole ? String(actorRole) : null,
      resourceType ? String(resourceType) : null,
      resourceId ? String(resourceId) : null,
      JSON.stringify(safeDetails),
      createdAt
    );
    return { id, eventType, createdAt };
  } catch (_e) {
    return null;
  }
}

function getRecentAuditEvents(limit = 50, eventType = null) {
  const lim = Math.max(1, Math.min(200, Number(limit) || 50));
  if (eventType) {
    return prepare(`SELECT * FROM platform_audit_log WHERE event_type = ? ORDER BY created_at DESC LIMIT ?`).all(String(eventType), lim);
  }
  return prepare(`SELECT * FROM platform_audit_log ORDER BY created_at DESC LIMIT ?`).all(lim);
}

// =============================================================================
// TRANSCATIONAL EMAIL OUTBOX, PAYMENT LEDGER & SAFEGUARDING / DPA HELPERS
// =============================================================================

function enqueueEmailOutboxSql({
  id,
  referenceKey = null,
  toEmail,
  subject,
  template = 'custom',
  payloadJson = '{}',
  htmlContent = '',
  textContent = '',
  status = 'pending',
  provider = 'gmail_smtp',
  maxAttempts = 3,
  suppressedReason = null,
  createdAt = new Date().toISOString()
}) {
  if (referenceKey) {
    const existing = prepare(`SELECT * FROM email_outbox WHERE reference_key = ?`).get(String(referenceKey));
    if (existing) return { deduplicated: true, record: existing };
  }
  prepare(`
    INSERT INTO email_outbox (
      id, reference_key, to_email, subject, template, payload_json,
      html_content, text_content, status, provider, attempts, max_attempts,
      next_retry_at, suppressed_reason, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
  `).run(
    String(id),
    referenceKey ? String(referenceKey) : null,
    normalizeEmailAddr(toEmail),
    String(subject || 'Myro Notification'),
    String(template || 'custom'),
    String(payloadJson || '{}'),
    String(htmlContent || ''),
    String(textContent || ''),
    String(status),
    String(provider),
    Number(maxAttempts) || 3,
    createdAt,
    suppressedReason ? String(suppressedReason) : null,
    createdAt
  );
  return { deduplicated: false, record: getEmailOutboxSqlById(id) };
}

function getEmailOutboxSqlById(id) {
  return prepare(`SELECT * FROM email_outbox WHERE id = ?`).get(String(id || '')) || null;
}

function listPendingEmailOutboxSql(limit = 20, nowIso = new Date().toISOString()) {
  const lim = Math.max(1, Math.min(100, Number(limit) || 20));
  return prepare(`
    SELECT * FROM email_outbox
    WHERE (status = 'pending' OR (status = 'retry_scheduled' AND attempts < max_attempts))
      AND (next_retry_at IS NULL OR next_retry_at <= ?)
    ORDER BY created_at ASC
    LIMIT ?
  `).all(nowIso, lim);
}

function updateEmailOutboxSqlAttempt({
  id,
  status,
  provider = 'gmail_smtp',
  providerMessageId = null,
  attempts,
  nextRetryAt = null,
  error = null,
  lastAttemptAt = new Date().toISOString(),
  sentAt = null
}) {
  prepare(`
    UPDATE email_outbox
    SET status = ?,
        provider = ?,
        provider_message_id = COALESCE(?, provider_message_id),
        attempts = ?,
        next_retry_at = ?,
        error = ?,
        last_attempt_at = ?,
        sent_at = COALESCE(?, sent_at)
    WHERE id = ?
  `).run(
    String(status),
    String(provider),
    providerMessageId ? String(providerMessageId) : null,
    Number(attempts) || 0,
    nextRetryAt,
    error ? String(error).slice(0, 500) : null,
    lastAttemptAt,
    sentAt,
    String(id)
  );
  return getEmailOutboxSqlById(id);
}

function getEmailOutboxStatsSql() {
  const rows = prepare(`SELECT status, COUNT(*) AS c FROM email_outbox GROUP BY status`).all();
  const counts = { total: 0, sent: 0, pending: 0, retryScheduled: 0, failed: 0, suppressed: 0 };
  for (const r of rows) {
    counts.total += Number(r.c || 0);
    if (r.status === 'sent') counts.sent = Number(r.c || 0);
    else if (r.status === 'pending') counts.pending += Number(r.c || 0);
    else if (r.status === 'retry_scheduled') counts.retryScheduled += Number(r.c || 0);
    else if (r.status === 'failed') counts.failed += Number(r.c || 0);
    else if (String(r.status).startsWith('suppressed')) counts.suppressed += Number(r.c || 0);
  }
  return counts;
}

function upsertPaymentTransactionSql({
  id,
  idempotencyKey = null,
  username,
  userId = null,
  planId,
  provider = 'pending_integration',
  providerSessionId = null,
  providerPaymentIntent = null,
  amountUsd = 0,
  currency = 'USD',
  status = 'pending_integration',
  metadata = {},
  createdAt = new Date().toISOString()
}) {
  const normU = normalizeUsername(username);
  if (idempotencyKey) {
    const existing = prepare(`SELECT * FROM payment_transactions WHERE idempotency_key = ?`).get(String(idempotencyKey));
    if (existing) return { idempotentReplay: true, transaction: existing };
  }
  prepare(`
    INSERT INTO payment_transactions (
      id, idempotency_key, username, user_id, plan_id, provider,
      provider_session_id, provider_payment_intent, amount_usd, currency,
      status, metadata_json, refunded_amount_usd, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `).run(
    String(id),
    idempotencyKey ? String(idempotencyKey) : null,
    normU,
    userId ? String(userId) : null,
    String(planId || 'student'),
    String(provider),
    providerSessionId ? String(providerSessionId) : null,
    providerPaymentIntent ? String(providerPaymentIntent) : null,
    Number(amountUsd) || 0,
    String(currency || 'USD'),
    String(status),
    JSON.stringify(metadata || {}),
    createdAt,
    createdAt
  );
  return { idempotentReplay: false, transaction: prepare(`SELECT * FROM payment_transactions WHERE id = ?`).get(String(id)) };
}

function getUserPaymentTransactionsSql(username) {
  const normU = normalizeUsername(username);
  if (!normU) return [];
  return prepare(`SELECT * FROM payment_transactions WHERE username = ? ORDER BY created_at DESC LIMIT 50`).all(normU);
}

function processPaymentWebhookEventAtomic({
  eventId,
  provider,
  eventType,
  signatureVerified,
  payloadHash,
  transactionId = null,
  username = null,
  planId = 'independent_learning',
  amountUsd = 0,
  targetSubStatus = null,
  refundAmountUsd = 0,
  refundReason = null
}) {
  return runTransaction(() => {
    const cleanId = String(eventId || '').trim();
    if (!cleanId) {
      return { accepted: false, reason: 'missing_event_id' };
    }
    const existing = prepare(`SELECT * FROM payment_webhook_events WHERE event_id = ?`).get(cleanId);
    if (existing) {
      return { accepted: true, duplicateEvent: true, event: existing };
    }

    const nowIso = new Date().toISOString();
    const normU = username ? normalizeUsername(username) : null;
    let processedStatus = signatureVerified ? 'processed' : 'rejected_invalid_signature';

    if (signatureVerified && normU && targetSubStatus) {
      const existingSub = getUserSubscription(normU);
      if (existingSub) {
        prepare(`
          UPDATE user_subscriptions
          SET subscription_status = ?,
              payment_provider = ?,
              updated_at = ?
          WHERE username = ?
        `).run(String(targetSubStatus), String(provider), nowIso, normU);
      }
      if (transactionId) {
        const tx = prepare(`SELECT * FROM payment_transactions WHERE id = ?`).get(String(transactionId));
        if (tx) {
          const nextTxStatus = refundAmountUsd > 0 ? 'refunded' : (targetSubStatus === 'active_paid' ? 'succeeded' : (targetSubStatus === 'payment_failed' ? 'failed' : targetSubStatus));
          prepare(`
            UPDATE payment_transactions
            SET status = ?,
                refunded_amount_usd = CASE WHEN ? > 0 THEN ? ELSE refunded_amount_usd END,
                refund_reason = COALESCE(?, refund_reason),
                updated_at = ?
            WHERE id = ?
          `).run(nextTxStatus, Number(refundAmountUsd), Number(refundAmountUsd), refundReason, nowIso, String(transactionId));
        } else {
          upsertPaymentTransactionSql({
            id: String(transactionId),
            idempotencyKey: `wh_${cleanId}`,
            username: normU,
            planId,
            provider,
            amountUsd,
            status: refundAmountUsd > 0 ? 'refunded' : (targetSubStatus === 'active_paid' ? 'succeeded' : targetSubStatus),
            createdAt: nowIso
          });
        }
      }
    }

    prepare(`
      INSERT INTO payment_webhook_events (
        event_id, provider, event_type, signature_verified, payload_hash,
        transaction_id, username, processed_status, received_at, processed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      cleanId,
      String(provider),
      String(eventType),
      signatureVerified ? 1 : 0,
      String(payloadHash),
      transactionId ? String(transactionId) : null,
      normU,
      processedStatus,
      nowIso,
      nowIso
    );

    return {
      accepted: Boolean(signatureVerified),
      duplicateEvent: false,
      event: prepare(`SELECT * FROM payment_webhook_events WHERE event_id = ?`).get(cleanId)
    };
  });
}

function createSafeguardingReportSql({
  id,
  reporterUsername,
  reporterRole,
  category,
  severity = 'medium',
  subjectUsername = null,
  schoolId = null,
  description
}) {
  const nowIso = new Date().toISOString();
  prepare(`
    INSERT INTO safeguarding_reports (
      id, reporter_username, reporter_role, category, severity,
      subject_username, school_id, description, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)
  `).run(
    String(id),
    normalizeUsername(reporterUsername),
    String(reporterRole || 'student'),
    String(category || 'safety_concern'),
    String(severity || 'medium'),
    subjectUsername ? normalizeUsername(subjectUsername) : null,
    schoolId ? String(schoolId) : null,
    String(description || '').slice(0, 2000),
    nowIso
  );
  return prepare(`SELECT * FROM safeguarding_reports WHERE id = ?`).get(String(id));
}

function listSafeguardingReportsSql({ reporterUsername = null, limit = 100 } = {}) {
  const lim = Math.max(1, Math.min(250, Number(limit) || 100));
  if (reporterUsername) {
    return prepare(`SELECT * FROM safeguarding_reports WHERE reporter_username = ? ORDER BY created_at DESC LIMIT ?`).all(normalizeUsername(reporterUsername), lim);
  }
  return prepare(`SELECT * FROM safeguarding_reports ORDER BY created_at DESC LIMIT ?`).all(lim);
}

function resolveSafeguardingReportSql({ id, status = 'resolved', resolutionNotes = '', reviewedBy }) {
  const nowIso = new Date().toISOString();
  prepare(`
    UPDATE safeguarding_reports
    SET status = ?, resolution_notes = ?, reviewed_by = ?, reviewed_at = ?
    WHERE id = ?
  `).run(String(status), String(resolutionNotes || '').slice(0, 1000), normalizeUsername(reviewedBy), nowIso, String(id));
  return prepare(`SELECT * FROM safeguarding_reports WHERE id = ?`).get(String(id)) || null;
}

function createUserDataRequestSql({
  id,
  username,
  userId,
  emailNormalized,
  requestType,
  reason = null,
  detailsJson = '{}'
}) {
  const nowIso = new Date().toISOString();
  prepare(`
    INSERT INTO user_data_requests (
      id, username, user_id, email_normalized, request_type, reason, status, details_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'pending_review', ?, ?)
  `).run(
    String(id),
    normalizeUsername(username),
    String(userId || username),
    normalizeEmailAddr(emailNormalized),
    String(requestType || 'erasure'),
    reason ? String(reason).slice(0, 1000) : null,
    String(detailsJson || '{}'),
    nowIso
  );
  return prepare(`SELECT * FROM user_data_requests WHERE id = ?`).get(String(id));
}

function listUserDataRequestsSql({ username = null, limit = 100 } = {}) {
  const lim = Math.max(1, Math.min(250, Number(limit) || 100));
  if (username) {
    return prepare(`SELECT * FROM user_data_requests WHERE username = ? ORDER BY created_at DESC LIMIT ?`).all(normalizeUsername(username), lim);
  }
  return prepare(`SELECT * FROM user_data_requests ORDER BY created_at DESC LIMIT ?`).all(lim);
}

function reviewUserDataRequestSql({ id, status = 'completed', reviewedBy }) {
  const nowIso = new Date().toISOString();
  prepare(`
    UPDATE user_data_requests
    SET status = ?, reviewed_by = ?, reviewed_at = ?
    WHERE id = ?
  `).run(String(status), normalizeUsername(reviewedBy), nowIso, String(id));
  return prepare(`SELECT * FROM user_data_requests WHERE id = ?`).get(String(id)) || null;
}

// -----------------------------------------------------------------------------
// 19. PERSISTENT TEACHER QUESTION HISTORY & SEMANTIC DEDUPLICATION (Phase 3.3)
// -----------------------------------------------------------------------------
function getTeacherQuestionHistorySql({ teacherId, classId = null, grade = null, canonicalSubject = null, limit = 250 } = {}) {
  const lim = Math.max(1, Math.min(500, Number(limit) || 250));
  const conds = [];
  const params = [];
  if (teacherId && classId) {
    conds.push('(teacher_id = ? OR class_id = ?)');
    params.push(String(teacherId), String(classId));
  } else if (teacherId) {
    conds.push('teacher_id = ?');
    params.push(String(teacherId));
  } else if (classId) {
    conds.push('class_id = ?');
    params.push(String(classId));
  }
  if (grade) {
    conds.push('grade = ?');
    params.push(String(grade));
  }
  if (canonicalSubject && canonicalSubject !== 'all') {
    conds.push('canonical_subject = ?');
    params.push(String(canonicalSubject).toLowerCase());
  }
  const where = conds.length ? ('WHERE ' + conds.join(' AND ')) : '';
  const rows = prepare(`
    SELECT * FROM teacher_question_history
    ${where}
    ORDER BY last_used_at DESC
    LIMIT ?
  `).all(...params, lim);

  return rows.map(r => ({
    id: r.id,
    teacherId: r.teacher_id,
    classId: r.class_id,
    assessmentId: r.assessment_id,
    questionId: r.question_id,
    grade: r.grade,
    subject: r.subject,
    canonicalSubject: r.canonical_subject,
    topic: r.topic,
    difficulty: r.difficulty,
    questionFormat: r.question_format,
    promptContent: r.prompt_content,
    promptNormalized: r.prompt_normalized,
    promptHash: r.prompt_hash,
    mathSignature: r.math_signature,
    semanticTokens: (() => { try { return JSON.parse(r.semantic_tokens_json || '[]'); } catch (_) { return []; } })(),
    generationSource: r.generation_source,
    questionVersion: r.question_version,
    usageCount: r.usage_count,
    usageHistory: (() => { try { return JSON.parse(r.usage_history_json || '[]'); } catch (_) { return []; } })(),
    createdAt: r.created_at,
    lastUsedAt: r.last_used_at
  }));
}

function recordTeacherQuestionHistoryBatchSql({ teacherId, classId = null, assessmentId = null, questions = [], source = 'teacher_generator' } = {}) {
  if (!teacherId || !Array.isArray(questions) || questions.length === 0) return { recorded: 0 };
  const nowIso = new Date().toISOString();
  let recorded = 0;

  runTransaction(() => {
    const findExisting = prepare(`
      SELECT id, usage_count, usage_history_json
      FROM teacher_question_history
      WHERE teacher_id = ? AND grade = ? AND prompt_hash = ?
      LIMIT 1
    `);
    const updateStmt = prepare(`
      UPDATE teacher_question_history
      SET usage_count = ?, usage_history_json = ?, last_used_at = ?, assessment_id = COALESCE(?, assessment_id), class_id = COALESCE(?, class_id)
      WHERE id = ?
    `);
    const insertStmt = prepare(`
      INSERT INTO teacher_question_history (
        teacher_id, class_id, assessment_id, question_id, grade, subject, canonical_subject,
        topic, difficulty, question_format, prompt_content, prompt_normalized, prompt_hash,
        math_signature, semantic_tokens_json, generation_source, question_version,
        usage_count, usage_history_json, created_at, last_used_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
    `);

    for (const q of questions) {
      if (!q || !q.prompt) continue;
      const qPrompt = String(q.prompt).trim();
      const pNorm = q.promptNormalized || normPromptBasic(qPrompt);
      const pHash = q.promptHash || sha256Short(pNorm);
      const qGrade = String(q.grade || 'Grade 8');
      const qSubject = String(q.subject || 'General');
      const qCanon = String(q.canonicalSubject || qSubject).toLowerCase();
      const usageEntry = { usedAt: nowIso, classId: classId || null, assessmentId: assessmentId || null, source };

      const existing = findExisting.get(String(teacherId), qGrade, pHash);
      if (existing) {
        let hist = [];
        try { hist = JSON.parse(existing.usage_history_json || '[]'); } catch (_) {}
        hist.push(usageEntry);
        if (hist.length > 50) hist = hist.slice(-50);
        updateStmt.run(
          Number(existing.usage_count || 1) + 1,
          JSON.stringify(hist),
          nowIso,
          assessmentId ? String(assessmentId) : null,
          classId ? String(classId) : null,
          existing.id
        );
      } else {
        insertStmt.run(
          String(teacherId),
          classId ? String(classId) : null,
          assessmentId ? String(assessmentId) : null,
          String(q.id || q.bankId || ('q-' + pHash.slice(0, 10))),
          qGrade,
          qSubject,
          qCanon,
          String(q.strand || q.topic || 'Core Strand'),
          String(q.difficulty || 'Standard'),
          String(q.format || q.type || 'multiple-choice'),
          qPrompt,
          pNorm,
          pHash,
          q.mathSignature ? String(q.mathSignature) : null,
          JSON.stringify(Array.isArray(q.semanticTokens) ? q.semanticTokens : []),
          String(q.generationSource || source),
          Number(q.version || 1),
          JSON.stringify([usageEntry]),
          nowIso,
          nowIso
        );
      }
      recorded += 1;
    }
  });

  return { recorded };
}

// =============================================================================
// REQUEST IDEMPOTENCY LEDGER (SAFE RETRY / ANTI-DOUBLE-SUBMIT PROTECTION)
// =============================================================================
function getIdempotentResponse(scopeKey) {
  const cleanKey = String(scopeKey || '').trim();
  if (!cleanKey) return null;
  try {
    const db = getDb();
    const nowIso = new Date().toISOString();
    const row = db.prepare(`
      SELECT status_code, response_json, expires_at
      FROM request_idempotency_keys
      WHERE scope_key = ?
    `).get(cleanKey);
    if (!row) return null;
    if (row.expires_at && row.expires_at < nowIso) {
      db.prepare('DELETE FROM request_idempotency_keys WHERE scope_key = ?').run(cleanKey);
      return null;
    }
    return {
      statusCode: Number(row.status_code || 200),
      body: JSON.parse(row.response_json || '{}')
    };
  } catch (_) {
    return null;
  }
}

function saveIdempotentResponse(scopeKey, { actorId = 'unknown', route = '', statusCode = 200, body = {}, ttlMs = 24 * 3600 * 1000 } = {}) {
  const cleanKey = String(scopeKey || '').trim();
  if (!cleanKey) return false;
  try {
    const db = getDb();
    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    const expiresIso = new Date(now + Math.max(60000, Number(ttlMs) || 86400000)).toISOString();
    db.prepare(`
      INSERT OR REPLACE INTO request_idempotency_keys
        (scope_key, actor_id, route, status_code, response_json, created_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(cleanKey, String(actorId), String(route), Number(statusCode || 200), JSON.stringify(body || {}), nowIso, expiresIso);
    // Opportunistically clean up expired keys
    db.prepare('DELETE FROM request_idempotency_keys WHERE expires_at < ?').run(nowIso);
    return true;
  } catch (_) {
    return false;
  }
}

// =============================================================================
// SCHOOL REGISTRATION, SUBSCRIPTION, TEACHER APPROVAL & CAPACITY SYSTEM (V2)
// =============================================================================

const SCHOOL_TRIAL_DURATION_MS = 3 * 24 * 60 * 60 * 1000; // Exact 72-hour shared school trial
const SCHOOL_TERM_DURATION_MS = 90 * 24 * 60 * 60 * 1000; // 90-day academic term period
const SCHOOL_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function normalizeCodeStr(code) {
  return String(code || '').trim().toUpperCase();
}

function generateSecureSchoolCode() {
  const bytes = crypto.randomBytes(12);
  let chars = '';
  for (let i = 0; i < 12; i++) {
    chars += SCHOOL_CODE_ALPHABET[bytes[i] % SCHOOL_CODE_ALPHABET.length];
  }
  return `SCH-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

function generateUniqueSchoolCodeInDb(db) {
  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = generateSecureSchoolCode();
    const exists = db.prepare('SELECT 1 FROM school_connection_codes WHERE code = ?').get(candidate);
    if (!exists) return candidate;
  }
  return `SCH-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
}

function generateReceiptNumber() {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const rnd = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MYRO-RCP-${ymd}-${rnd}`;
}

function formatSchoolRow(row) {
  if (!row) return null;
  const pkgInfo = platformConfig.calculateSchoolPackage(row.purchased_capacity);
  return {
    id: row.id,
    name: row.name,
    schoolType: row.school_type,
    knecCode: row.knec_code || '',
    county: row.county || 'Nairobi',
    location: row.location || '',
    phone: row.phone || '',
    headteacherUserId: row.headteacher_user_id,
    headteacherUsername: row.headteacher_username,
    headteacherName: row.headteacher_name,
    headteacherEmail: row.headteacher_email,
    purchasedCapacity: Number(row.purchased_capacity || 0),
    packageTier: row.package_tier,
    packageName: row.package_name,
    capacityRangeLabel: pkgInfo.valid ? pkgInfo.capacityRangeLabel : '',
    priceKsh: Number(row.price_ksh || 0),
    currency: row.currency || 'KES',
    currencySymbol: 'KSh',
    priceFormatted: platformConfig.formatKsh(row.price_ksh || 0),
    pricePerTermFormatted: `${platformConfig.formatKsh(row.price_ksh || 0)} / academic term`,
    billingInterval: row.billing_interval || 'term',
    accountStatus: row.account_status || 'active',
    subscriptionStatus: row.subscription_status || 'trial',
    trialStartedAt: row.trial_started_at,
    trialExpiresAt: row.trial_expires_at,
    trialReminder24hSentAt: row.trial_reminder_24h_sent_at || null,
    trialExpiredEmailSentAt: row.trial_expired_email_sent_at || null,
    currentPeriodStart: row.current_period_start || null,
    currentPeriodEnd: row.current_period_end || null,
    nextRenewalDate: row.next_renewal_date || null,
    lastPaymentAt: row.last_payment_at || null,
    lastPaymentAmountKsh: row.last_payment_amount_ksh !== null && row.last_payment_amount_ksh !== undefined
      ? Number(row.last_payment_amount_ksh)
      : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function getSchoolCapacityStats(schoolId) {
  const sId = String(schoolId || '').trim();
  if (!sId) return null;
  const schoolRow = prepare('SELECT purchased_capacity, package_tier, package_name, price_ksh FROM schools WHERE id = ?').get(sId);
  if (!schoolRow) return null;

  const activeStudentsRow = prepare(`
    SELECT COUNT(DISTINCT student_user_id) AS cnt
    FROM school_student_memberships
    WHERE school_id = ? AND status = 'active'
  `).get(sId);

  const activeTeachersRow = prepare(`
    SELECT COUNT(*) AS cnt
    FROM school_teacher_memberships
    WHERE school_id = ? AND status = 'approved'
  `).get(sId);

  const pendingTeachersRow = prepare(`
    SELECT COUNT(*) AS cnt
    FROM school_teacher_memberships
    WHERE school_id = ? AND status = 'pending'
  `).get(sId);

  const activeClassEnrolmentsRow = prepare(`
    SELECT COUNT(*) AS cnt
    FROM school_class_enrolments
    WHERE school_id = ? AND status = 'active'
  `).get(sId);

  const purchasedCapacity = Number(schoolRow.purchased_capacity || 0);
  const connectedStudents = Number(activeStudentsRow ? activeStudentsRow.cnt : 0);
  const remainingPlaces = Math.max(0, purchasedCapacity - connectedStudents);
  const utilizationPct = purchasedCapacity > 0
    ? Math.min(100, Math.round((connectedStudents / purchasedCapacity) * 100))
    : 0;

  return {
    schoolId: sId,
    purchasedCapacity,
    connectedStudents,
    remainingPlaces,
    utilizationPct,
    isAtCapacity: connectedStudents >= purchasedCapacity,
    connectedTeachers: Number(activeTeachersRow ? activeTeachersRow.cnt : 0),
    pendingTeacherRequests: Number(pendingTeachersRow ? pendingTeachersRow.cnt : 0),
    activeClassEnrolments: Number(activeClassEnrolmentsRow ? activeClassEnrolmentsRow.cnt : 0),
    packageTier: schoolRow.package_tier,
    packageName: schoolRow.package_name,
    priceKsh: Number(schoolRow.price_ksh || 0),
    priceFormatted: platformConfig.formatKsh(schoolRow.price_ksh || 0),
    pricePerTermFormatted: `${platformConfig.formatKsh(schoolRow.price_ksh || 0)} / academic term`
  };
}

function evaluateSchoolSubscriptionState(schoolId, nowMs = Date.now()) {
  const sId = String(schoolId || '').trim();
  if (!sId) return null;
  let row = prepare('SELECT * FROM schools WHERE id = ?').get(sId);
  if (!row) return null;

  const nowIso = new Date(nowMs).toISOString();
  const trialExpMs = row.trial_expires_at ? Date.parse(row.trial_expires_at) : 0;
  const periodEndMs = row.current_period_end ? Date.parse(row.current_period_end) : 0;

  // Automatic server-side expiration transition for trial
  if (row.subscription_status === 'trial' && trialExpMs && nowMs >= trialExpMs) {
    runTransaction((db) => {
      const fresh = db.prepare('SELECT * FROM schools WHERE id = ?').get(sId);
      if (fresh && fresh.subscription_status === 'trial' && Date.parse(fresh.trial_expires_at) <= nowMs) {
        db.prepare(`
          UPDATE schools
          SET subscription_status = 'trial_expired', updated_at = ?
          WHERE id = ?
        `).run(nowIso, sId);
        db.prepare(`
          INSERT INTO school_subscription_history (
            id, school_id, event_type, previous_package_tier, new_package_tier,
            previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
            subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
          ) VALUES (?, ?, 'trial_expired', ?, ?, ?, ?, ?, ?, 'trial_expired', 'system', 'system', ?, ?, ?)
        `).run(
          'ssh-' + crypto.randomBytes(8).toString('hex'),
          sId,
          fresh.package_tier,
          fresh.package_tier,
          fresh.purchased_capacity,
          fresh.purchased_capacity,
          fresh.price_ksh,
          fresh.price_ksh,
          'School 3-day free trial expired automatically.',
          JSON.stringify({ trialExpiresAt: fresh.trial_expires_at }),
          nowIso
        );
      }
    });
    row = prepare('SELECT * FROM schools WHERE id = ?').get(sId);
  } else if (row.subscription_status === 'active' && periodEndMs && nowMs >= periodEndMs) {
    runTransaction((db) => {
      const fresh = db.prepare('SELECT * FROM schools WHERE id = ?').get(sId);
      if (fresh && fresh.subscription_status === 'active' && fresh.current_period_end && Date.parse(fresh.current_period_end) <= nowMs) {
        db.prepare(`
          UPDATE schools
          SET subscription_status = 'expired', updated_at = ?
          WHERE id = ?
        `).run(nowIso, sId);
        db.prepare(`
          INSERT INTO school_subscription_history (
            id, school_id, event_type, previous_package_tier, new_package_tier,
            previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
            subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
          ) VALUES (?, ?, 'expired', ?, ?, ?, ?, ?, ?, 'expired', 'system', 'system', ?, ?, ?)
        `).run(
          'ssh-' + crypto.randomBytes(8).toString('hex'),
          sId,
          fresh.package_tier,
          fresh.package_tier,
          fresh.purchased_capacity,
          fresh.purchased_capacity,
          fresh.price_ksh,
          fresh.price_ksh,
          'School academic term subscription period ended.',
          JSON.stringify({ periodEnd: fresh.current_period_end }),
          nowIso
        );
      }
    });
    row = prepare('SELECT * FROM schools WHERE id = ?').get(sId);
  }

  const formatted = formatSchoolRow(row);
  let status = formatted.subscriptionStatus;
  const isAccountActive = formatted.accountStatus === 'active';

  // Authoritative Payment Verification Check:
  // A school must NEVER be classified as Active Paid without an actual verified payment record!
  let verifiedPaymentCount = 0;
  try {
    const mp = prepare(`SELECT COUNT(*) AS c FROM school_manual_payments WHERE school_id = ? AND status = 'approved'`).get(sId);
    verifiedPaymentCount += Number(mp?.c || 0);
  } catch (_e) {}
  try {
    const pt = prepare(`SELECT COUNT(*) AS c FROM school_payment_transactions WHERE school_id = ? AND LOWER(status) IN ('paid','succeeded','confirmed','completed')`).get(sId);
    verifiedPaymentCount += Number(pt?.c || 0);
  } catch (_e) {}
  const hasVerifiedPayment = verifiedPaymentCount > 0;

  // Guard against contradictory state: status='active' with ZERO verified payments cannot be Active Paid
  if (status === 'active' && !hasVerifiedPayment) {
    if (trialExpMs && nowMs < trialExpMs) {
      status = 'trial';
    } else {
      status = 'trial_expired';
    }
  }

  const isTrial = status === 'trial';
  const isPaidActive = status === 'active' && hasVerifiedPayment && (!periodEndMs || periodEndMs > nowMs);
  const isTrialExpired = status === 'trial_expired';
  const isActive = isAccountActive && (isTrial || isPaidActive);
  const trialRemainingMs = isTrial && trialExpMs ? Math.max(0, trialExpMs - nowMs) : 0;
  const trialRemainingHours = isTrial ? Math.ceil(trialRemainingMs / 3600000) : 0;
  const periodRemainingMs = isPaidActive && periodEndMs ? Math.max(0, periodEndMs - nowMs) : 0;
  const daysRemaining = isTrial
    ? Math.ceil(trialRemainingMs / 86400000)
    : (isPaidActive ? Math.ceil(periodRemainingMs / 86400000) : 0);

  let statusLabel = 'Active';
  if (!isAccountActive || status === 'suspended') statusLabel = 'Suspended';
  else if (isTrial) statusLabel = 'Trial Active';
  else if (isPaidActive) statusLabel = 'Active';
  else if (isTrialExpired) statusLabel = 'Trial Expired';
  else if (status === 'payment_rejected') statusLabel = 'Payment Rejected';
  else if (status === 'payment_failed') statusLabel = 'Payment Failed';
  else if (status === 'payment_pending') statusLabel = 'Payment Pending';
  else if (status === 'expired') statusLabel = 'Expired';
  else if (status === 'cancelled') statusLabel = 'Cancelled';

  const capacity = getSchoolCapacityStats(sId);
  const activeCodeRow = prepare(`
    SELECT id, code, status, created_at
    FROM school_connection_codes
    WHERE school_id = ? AND status = 'active'
    LIMIT 1
  `).get(sId);

  return {
    school: formatted,
    capacity,
    activeConnectionCode: activeCodeRow ? {
      id: activeCodeRow.id,
      code: activeCodeRow.code,
      status: activeCodeRow.status,
      createdAt: activeCodeRow.created_at
    } : null,
    subscription: {
      status,
      statusLabel,
      isActive,
      isTrial,
      isPaidActive,
      isTrialExpired,
      requiresRenewal: !isActive,
      packageTier: formatted.packageTier,
      packageName: formatted.packageName,
      capacityRangeLabel: formatted.capacityRangeLabel,
      purchasedCapacity: formatted.purchasedCapacity,
      priceKsh: formatted.priceKsh,
      currency: 'KES',
      currencySymbol: 'KSh',
      priceFormatted: formatted.priceFormatted,
      pricePerTermFormatted: formatted.pricePerTermFormatted,
      billingInterval: 'term',
      billingIntervalLabel: 'academic term',
      trialStartedAt: formatted.trialStartedAt,
      trialExpiresAt: formatted.trialExpiresAt,
      trialRemainingMs,
      trialRemainingHours,
      daysRemaining,
      currentPeriodStart: formatted.currentPeriodStart,
      currentPeriodEnd: formatted.currentPeriodEnd,
      nextRenewalDate: formatted.nextRenewalDate || (isTrial ? formatted.trialExpiresAt : formatted.currentPeriodEnd),
      lastPaymentAt: formatted.lastPaymentAt,
      lastPaymentAmountKsh: formatted.lastPaymentAmountKsh
    }
  };
}

function createSchoolAtomic({
  schoolId = null,
  name,
  schoolType = 'Comprehensive (Grades 1-12)',
  knecCode = '',
  county = 'Nairobi',
  location = '',
  phone = '',
  headteacherUserId,
  headteacherUsername,
  headteacherName,
  headteacherEmail,
  studentCapacity,
  initialSubscriptionStatus = 'trial',
  trialDurationMs = SCHOOL_TRIAL_DURATION_MS
}) {
  const cleanName = String(name || '').trim();
  if (cleanName.length < 2) {
    return { success: false, statusCode: 400, error: 'Official school name is required.' };
  }
  const calc = platformConfig.calculateSchoolPackage(studentCapacity);
  if (!calc.valid) {
    return { success: false, statusCode: 400, error: calc.error };
  }
  const htUserId = String(headteacherUserId || '').trim();
  const htUsername = String(headteacherUsername || '').trim().toLowerCase();
  if (!htUserId || !htUsername) {
    return { success: false, statusCode: 400, error: 'Valid Head Teacher account details are required.' };
  }

  const finalSchoolId = String(schoolId || ('school-' + crypto.randomBytes(5).toString('hex'))).trim();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const trialExpiresIso = new Date(nowMs + Math.max(60000, Number(trialDurationMs) || SCHOOL_TRIAL_DURATION_MS)).toISOString();
  const isPaidInitial = initialSubscriptionStatus === 'active';
  const periodStartIso = isPaidInitial ? nowIso : null;
  const periodEndIso = isPaidInitial ? new Date(nowMs + SCHOOL_TERM_DURATION_MS).toISOString() : null;

  const created = runTransaction((db) => {
    db.prepare(`
      INSERT INTO schools (
        id, name, school_type, knec_code, county, location, phone,
        headteacher_user_id, headteacher_username, headteacher_name, headteacher_email,
        purchased_capacity, package_tier, package_name, price_ksh, currency, billing_interval,
        account_status, subscription_status, trial_started_at, trial_expires_at,
        current_period_start, current_period_end, next_renewal_date,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'KES', 'term', 'active', ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      finalSchoolId,
      cleanName,
      String(schoolType || 'Comprehensive (Grades 1-12)').trim(),
      String(knecCode || '').trim(),
      String(county || 'Nairobi').trim(),
      String(location || '').trim(),
      String(phone || '').trim(),
      htUserId,
      htUsername,
      String(headteacherName || htUsername).trim(),
      String(headteacherEmail || '').trim().toLowerCase(),
      calc.studentCapacity,
      calc.tier,
      calc.packageName,
      calc.priceKsh,
      isPaidInitial ? 'active' : 'trial',
      nowIso,
      trialExpiresIso,
      periodStartIso,
      periodEndIso,
      isPaidInitial ? periodEndIso : trialExpiresIso,
      nowIso,
      nowIso
    );

    const code = generateUniqueSchoolCodeInDb(db);
    const codeId = 'scc-' + crypto.randomBytes(8).toString('hex');
    db.prepare(`
      INSERT INTO school_connection_codes (
        id, school_id, code, status, created_by_user_id, created_at
      ) VALUES (?, ?, ?, 'active', ?, ?)
    `).run(codeId, finalSchoolId, code, htUserId, nowIso);

    db.prepare(`
      INSERT INTO school_subscription_history (
        id, school_id, event_type, previous_package_tier, new_package_tier,
        previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
        subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
      ) VALUES (?, ?, 'registered', NULL, ?, NULL, ?, NULL, ?, ?, ?, 'headteacher', ?, ?, ?)
    `).run(
      'ssh-' + crypto.randomBytes(8).toString('hex'),
      finalSchoolId,
      calc.tier,
      calc.studentCapacity,
      calc.priceKsh,
      isPaidInitial ? 'active' : 'trial',
      htUserId,
      `School registered with ${calc.studentCapacity} student places (${calc.packageName} — ${calc.pricePerTermFormatted}).`,
      JSON.stringify({ trialStartedAt: nowIso, trialExpiresAt: trialExpiresIso, packageId: calc.packageId }),
      nowIso
    );

    return { codeId, code };
  });

  recordAuditEvent({
    eventType: 'school_registered',
    actorUsername: htUsername,
    actorRole: 'headteacher',
    resourceType: 'school',
    resourceId: finalSchoolId,
    details: {
      schoolName: cleanName,
      purchasedCapacity: calc.studentCapacity,
      packageTier: calc.tier,
      priceKsh: calc.priceKsh
    }
  });

  const evaluated = evaluateSchoolSubscriptionState(finalSchoolId);
  return {
    success: true,
    school: evaluated.school,
    subscription: evaluated.subscription,
    capacity: evaluated.capacity,
    connectionCode: {
      id: created.codeId,
      code: created.code,
      status: 'active',
      createdAt: nowIso
    }
  };
}

function getSchoolById(schoolId) {
  return evaluateSchoolSubscriptionState(schoolId);
}

function getSchoolByHeadteacher({ userId = null, username = null, schoolId = null } = {}) {
  let row = null;
  if (schoolId) {
    row = prepare('SELECT id FROM schools WHERE id = ?').get(String(schoolId).trim());
  }
  if (!row && userId) {
    row = prepare('SELECT id FROM schools WHERE headteacher_user_id = ? ORDER BY created_at DESC LIMIT 1').get(String(userId).trim());
  }
  if (!row && username) {
    row = prepare('SELECT id FROM schools WHERE LOWER(headteacher_username) = LOWER(?) ORDER BY created_at DESC LIMIT 1').get(String(username).trim());
  }
  if (!row) return null;
  return evaluateSchoolSubscriptionState(row.id);
}

function updateSchoolProfileSql(schoolId, updates = {}) {
  const sId = String(schoolId || '').trim();
  const existing = prepare('SELECT * FROM schools WHERE id = ?').get(sId);
  if (!existing) return { success: false, statusCode: 404, error: 'School not found.' };

  const nextName = updates.name !== undefined ? String(updates.name).trim() : existing.name;
  if (!nextName || nextName.length < 2) {
    return { success: false, statusCode: 400, error: 'School name must be at least 2 characters.' };
  }
  const nowIso = new Date().toISOString();
  prepare(`
    UPDATE schools
    SET name = ?, school_type = ?, knec_code = ?, county = ?, location = ?, phone = ?, updated_at = ?
    WHERE id = ?
  `).run(
    nextName,
    updates.schoolType !== undefined ? String(updates.schoolType).trim() : existing.school_type,
    updates.knecCode !== undefined ? String(updates.knecCode).trim() : existing.knec_code,
    updates.county !== undefined ? String(updates.county).trim() : existing.county,
    updates.location !== undefined ? String(updates.location).trim() : existing.location,
    updates.phone !== undefined ? String(updates.phone).trim() : existing.phone,
    nowIso,
    sId
  );
  return { success: true, ...evaluateSchoolSubscriptionState(sId) };
}

function listAllSchoolsSql() {
  const rows = prepare('SELECT id FROM schools ORDER BY created_at DESC').all();
  return rows.map(r => evaluateSchoolSubscriptionState(r.id)).filter(Boolean);
}

function shiftSchoolTrialExpiryForTesting(schoolId, offsetMs) {
  const sId = String(schoolId || '').trim();
  const row = prepare('SELECT * FROM schools WHERE id = ?').get(sId);
  if (!row) return { success: false, error: 'School not found' };
  const targetMs = Date.now() + Number(offsetMs || 0);
  const targetIso = new Date(targetMs).toISOString();
  const nowIso = new Date().toISOString();
  prepare(`
    UPDATE schools
    SET subscription_status = 'trial', trial_expires_at = ?, next_renewal_date = ?, updated_at = ?
    WHERE id = ?
  `).run(targetIso, targetIso, nowIso, sId);
  return { success: true, ...evaluateSchoolSubscriptionState(sId) };
}

function listSchoolsNeedingTrialReminder24h(nowMs = Date.now()) {
  const cutoffIso = new Date(nowMs + 24 * 3600 * 1000).toISOString();
  const nowIso = new Date(nowMs).toISOString();
  const rows = prepare(`
    SELECT * FROM schools
    WHERE subscription_status = 'trial'
      AND trial_reminder_24h_sent_at IS NULL
      AND trial_expires_at <= ?
      AND trial_expires_at > ?
  `).all(cutoffIso, nowIso);
  return rows.map(formatSchoolRow);
}

function markSchoolTrialReminderSent(schoolId) {
  prepare('UPDATE schools SET trial_reminder_24h_sent_at = ?, updated_at = ? WHERE id = ?')
    .run(new Date().toISOString(), new Date().toISOString(), String(schoolId || '').trim());
}

function markSchoolTrialExpiredEmailSent(schoolId) {
  prepare('UPDATE schools SET trial_expired_email_sent_at = ?, updated_at = ? WHERE id = ?')
    .run(new Date().toISOString(), new Date().toISOString(), String(schoolId || '').trim());
}

// --- School Connection Codes (Head Teacher Exclusive) ---

function getActiveSchoolConnectionCode(schoolId) {
  const sId = String(schoolId || '').trim();
  const row = prepare(`
    SELECT id, school_id, code, status, created_by_user_id, created_at
    FROM school_connection_codes
    WHERE school_id = ? AND status = 'active'
    LIMIT 1
  `).get(sId);
  if (!row) return null;
  return {
    id: row.id,
    schoolId: row.school_id,
    code: row.code,
    status: row.status,
    createdByUserId: row.created_by_user_id,
    createdAt: row.created_at
  };
}

function generateSchoolConnectionCodeAtomic({ schoolId, actorUserId, actorUsername = '', reason = 'regenerated_by_headteacher' }) {
  const sId = String(schoolId || '').trim();
  const schoolRow = prepare('SELECT id, name FROM schools WHERE id = ?').get(sId);
  if (!schoolRow) return { success: false, statusCode: 404, error: 'School not found.' };

  const nowIso = new Date().toISOString();
  const result = runTransaction((db) => {
    const prev = db.prepare(`
      SELECT id, code FROM school_connection_codes
      WHERE school_id = ? AND status = 'active'
    `).get(sId);

    if (prev) {
      db.prepare(`
        UPDATE school_connection_codes
        SET status = 'replaced', revoked_at = ?, revoked_by_user_id = ?, revoke_reason = ?
        WHERE id = ?
      `).run(nowIso, String(actorUserId || 'headteacher'), String(reason || 'replaced'), prev.id);
    }

    const code = generateUniqueSchoolCodeInDb(db);
    const id = 'scc-' + crypto.randomBytes(8).toString('hex');
    db.prepare(`
      INSERT INTO school_connection_codes (
        id, school_id, code, status, created_by_user_id, created_at
      ) VALUES (?, ?, ?, 'active', ?, ?)
    `).run(id, sId, code, String(actorUserId || 'headteacher'), nowIso);

    return {
      id,
      schoolId: sId,
      code,
      status: 'active',
      createdAt: nowIso,
      previousCodeRevoked: prev ? prev.code : null
    };
  });

  recordAuditEvent({
    eventType: 'school_connection_code_generated',
    actorUsername: actorUsername || String(actorUserId || ''),
    actorRole: 'headteacher',
    resourceType: 'school_connection_code',
    resourceId: sId,
    details: { replacedPrevious: Boolean(result.previousCodeRevoked), reason }
  });

  return { success: true, connectionCode: result };
}

function revokeSchoolConnectionCodeAtomic({ schoolId, actorUserId, actorUsername = '', reason = 'revoked_by_headteacher' }) {
  const sId = String(schoolId || '').trim();
  const nowIso = new Date().toISOString();
  const info = runTransaction((db) => {
    const prev = db.prepare(`
      SELECT id, code FROM school_connection_codes
      WHERE school_id = ? AND status = 'active'
    `).get(sId);
    if (!prev) return { revoked: false };
    db.prepare(`
      UPDATE school_connection_codes
      SET status = 'revoked', revoked_at = ?, revoked_by_user_id = ?, revoke_reason = ?
      WHERE id = ?
    `).run(nowIso, String(actorUserId || 'headteacher'), String(reason || 'revoked_by_headteacher'), prev.id);
    return { revoked: true, revokedCodeId: prev.id };
  });

  if (!info.revoked) {
    return { success: false, statusCode: 404, error: 'No active school connection code to revoke.' };
  }

  recordAuditEvent({
    eventType: 'school_connection_code_revoked',
    actorUsername: actorUsername || String(actorUserId || ''),
    actorRole: 'headteacher',
    resourceType: 'school_connection_code',
    resourceId: sId,
    details: { reason }
  });

  return { success: true, revoked: true, revokedAt: nowIso };
}

function verifySchoolConnectionCodeSql(rawCode) {
  const normalized = normalizeCodeStr(rawCode);
  if (!normalized || normalized.length < 4) {
    return { valid: false, code: 'INVALID_SCHOOL_CODE', error: 'Please enter a valid school connection code.' };
  }

  const row = prepare(`
    SELECT c.id AS code_id, c.school_id, c.code, c.status AS code_status, s.name AS school_name,
           s.county, s.school_type, s.headteacher_name, s.account_status
    FROM school_connection_codes c
    JOIN schools s ON s.id = c.school_id
    WHERE c.code = ?
    LIMIT 1
  `).get(normalized);

  if (!row) {
    return { valid: false, code: 'SCHOOL_CODE_NOT_FOUND', error: 'Invalid school connection code. Please request the current code from your Head Teacher.' };
  }
  if (row.code_status !== 'active') {
    return { valid: false, code: 'SCHOOL_CODE_REVOKED', error: 'This school connection code has been revoked or replaced. Please request the new code from your Head Teacher.' };
  }
  if (row.account_status !== 'active') {
    return { valid: false, code: 'SCHOOL_INACTIVE', error: 'This school account is currently inactive.' };
  }

  const evaluated = evaluateSchoolSubscriptionState(row.school_id);
  return {
    valid: true,
    codeId: row.code_id,
    code: row.code,
    schoolId: row.school_id,
    schoolName: row.school_name,
    county: row.county,
    schoolType: row.school_type,
    headteacherName: row.headteacher_name,
    subscriptionStatus: evaluated ? evaluated.subscription.status : 'trial',
    subscriptionActive: evaluated ? evaluated.subscription.isActive : false
  };
}

// --- Teacher School Connection & Approval Workflow ---

function formatTeacherMembershipRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    schoolId: row.school_id,
    teacherUserId: row.teacher_user_id,
    teacherUsername: row.teacher_username,
    teacherProfileId: row.teacher_profile_id || null,
    teacherName: row.teacher_name,
    teacherEmail: row.teacher_email || '',
    teacherSubject: row.teacher_subject || 'General CBC',
    teacherGrade: row.teacher_grade || '',
    status: row.status,
    connectionCodeUsed: row.connection_code_used || null,
    requestedAt: row.requested_at,
    reviewedAt: row.reviewed_at || null,
    reviewedByUserId: row.reviewed_by_user_id || null,
    reviewNote: row.review_note || '',
    removedAt: row.removed_at || null,
    removedByUserId: row.removed_by_user_id || null,
    removalReason: row.removal_reason || '',
    updatedAt: row.updated_at
  };
}

function submitTeacherSchoolRequestAtomic({
  schoolCode,
  teacherUserId,
  teacherUsername,
  teacherProfileId = null,
  teacherName,
  teacherEmail = '',
  teacherSubject = 'General CBC',
  teacherGrade = ''
}) {
  const normalizedCode = normalizeCodeStr(schoolCode);
  const tUserId = String(teacherUserId || '').trim();
  const tUsername = String(teacherUsername || '').trim().toLowerCase();
  const tProfileId = teacherProfileId ? String(teacherProfileId).trim() : null;

  if (!tUserId || !tUsername) {
    return { success: false, statusCode: 400, error: 'Valid teacher identity is required.' };
  }
  if (!normalizedCode) {
    return { success: false, statusCode: 400, error: 'School connection code is required.' };
  }

  const nowIso = new Date().toISOString();

  return runTransaction((db) => {
    const codeRow = db.prepare(`
      SELECT c.id, c.school_id, c.code, c.status, s.name AS school_name, s.account_status,
             s.headteacher_email, s.headteacher_name, s.headteacher_username
      FROM school_connection_codes c
      JOIN schools s ON s.id = c.school_id
      WHERE c.code = ?
      LIMIT 1
    `).get(normalizedCode);

    if (!codeRow) {
      return { success: false, statusCode: 404, code: 'SCHOOL_CODE_NOT_FOUND', error: 'Invalid school connection code. Please confirm the code with your Head Teacher.' };
    }
    if (codeRow.status !== 'active') {
      return { success: false, statusCode: 400, code: 'SCHOOL_CODE_REVOKED', error: 'This school connection code has been revoked or replaced by the Head Teacher.' };
    }
    if (codeRow.account_status !== 'active') {
      return { success: false, statusCode: 403, code: 'SCHOOL_INACTIVE', error: 'This school account is not currently active.' };
    }

    // Check if already approved at ANY school
    const existingApproved = db.prepare(`
      SELECT * FROM school_teacher_memberships
      WHERE status = 'approved'
        AND (teacher_user_id = ? OR LOWER(teacher_username) = LOWER(?) OR (? IS NOT NULL AND teacher_profile_id = ?))
      LIMIT 1
    `).get(tUserId, tUsername, tProfileId, tProfileId);

    if (existingApproved) {
      if (existingApproved.school_id === codeRow.school_id) {
        return {
          success: true,
          alreadyApproved: true,
          status: 'approved',
          membership: formatTeacherMembershipRow(existingApproved),
          schoolId: codeRow.school_id,
          schoolName: codeRow.school_name,
          message: `You are already connected and approved at ${codeRow.school_name}.`
        };
      }
      return {
        success: false,
        statusCode: 409,
        code: 'ALREADY_CONNECTED_ANOTHER_SCHOOL',
        error: 'Your teacher account is already connected to another school. You must be removed from your current school before connecting to a new one.'
      };
    }

    // Check if already pending for THIS school
    const existingPending = db.prepare(`
      SELECT * FROM school_teacher_memberships
      WHERE school_id = ? AND status = 'pending'
        AND (teacher_user_id = ? OR LOWER(teacher_username) = LOWER(?) OR (? IS NOT NULL AND teacher_profile_id = ?))
      LIMIT 1
    `).get(codeRow.school_id, tUserId, tUsername, tProfileId, tProfileId);

    if (existingPending) {
      return {
        success: true,
        alreadyPending: true,
        status: 'pending',
        membership: formatTeacherMembershipRow(existingPending),
        schoolId: codeRow.school_id,
        schoolName: codeRow.school_name,
        headteacherEmail: codeRow.headteacher_email,
        headteacherName: codeRow.headteacher_name,
        headteacherUsername: codeRow.headteacher_username,
        message: `Your connection request to ${codeRow.school_name} is already pending Head Teacher approval.`
      };
    }

    // Cancel any stale pending request to a different school before creating this one
    db.prepare(`
      UPDATE school_teacher_memberships
      SET status = 'rejected', reviewed_at = ?, review_note = 'Superseded by a new school request', updated_at = ?
      WHERE status = 'pending' AND school_id != ?
        AND (teacher_user_id = ? OR LOWER(teacher_username) = LOWER(?))
    `).run(nowIso, nowIso, codeRow.school_id, tUserId, tUsername);

    const reqId = 'stm-' + crypto.randomBytes(8).toString('hex');
    db.prepare(`
      INSERT INTO school_teacher_memberships (
        id, school_id, teacher_user_id, teacher_username, teacher_profile_id,
        teacher_name, teacher_email, teacher_subject, teacher_grade, status, connection_code_used,
        requested_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)
    `).run(
      reqId,
      codeRow.school_id,
      tUserId,
      tUsername,
      tProfileId,
      String(teacherName || tUsername).trim(),
      String(teacherEmail || '').trim().toLowerCase(),
      String(teacherSubject || 'General CBC').trim(),
      String(teacherGrade || '').trim(),
      codeRow.code,
      nowIso,
      nowIso
    );

    db.prepare(`
      INSERT INTO school_membership_history (
        id, school_id, member_type, member_user_id, member_username, action,
        actor_user_id, actor_role, reason, metadata_json, created_at
      ) VALUES (?, ?, 'teacher', ?, ?, 'requested', ?, 'teacher', ?, ?, ?)
    `).run(
      'smh-' + crypto.randomBytes(8).toString('hex'),
      codeRow.school_id,
      tUserId,
      tUsername,
      tUserId,
      'Teacher submitted connection request using Head Teacher school code.',
      JSON.stringify({ requestId: reqId, teacherSubject: String(teacherSubject || 'General CBC').trim(), teacherGrade: String(teacherGrade || '').trim() }),
      nowIso
    );

    const inserted = db.prepare('SELECT * FROM school_teacher_memberships WHERE id = ?').get(reqId);
    return {
      success: true,
      status: 'pending',
      membership: formatTeacherMembershipRow(inserted),
      schoolId: codeRow.school_id,
      schoolName: codeRow.school_name,
      headteacherEmail: codeRow.headteacher_email,
      headteacherName: codeRow.headteacher_name,
      headteacherUsername: codeRow.headteacher_username,
      message: `Connection request submitted to ${codeRow.school_name}. Waiting for Head Teacher approval.`
    };
  });
}

function getTeacherSchoolMembership({ teacherUserId = null, teacherUsername = null, teacherProfileId = null } = {}) {
  const tUserId = teacherUserId ? String(teacherUserId).trim() : null;
  const tUsername = teacherUsername ? String(teacherUsername).trim().toLowerCase() : null;
  const tProfileId = teacherProfileId ? String(teacherProfileId).trim() : null;
  if (!tUserId && !tUsername && !tProfileId) {
    return { status: 'unconnected', approved: false, membership: null, school: null, subscription: null };
  }

  const rows = prepare(`
    SELECT * FROM school_teacher_memberships
    WHERE (? IS NOT NULL AND teacher_user_id = ?)
       OR (? IS NOT NULL AND LOWER(teacher_username) = LOWER(?))
       OR (? IS NOT NULL AND teacher_profile_id = ?)
    ORDER BY
      CASE status
        WHEN 'approved' THEN 1
        WHEN 'pending' THEN 2
        WHEN 'removed' THEN 3
        WHEN 'rejected' THEN 4
        ELSE 5
      END,
      updated_at DESC
    LIMIT 1
  `).all(tUserId, tUserId, tUsername, tUsername, tProfileId, tProfileId);

  const row = rows[0] || null;
  if (!row) {
    return { status: 'unconnected', approved: false, membership: null, school: null, subscription: null };
  }

  const membership = formatTeacherMembershipRow(row);
  const evaluated = evaluateSchoolSubscriptionState(membership.schoolId);
  return {
    status: membership.status,
    approved: membership.status === 'approved',
    schoolId: membership.schoolId,
    membership,
    school: evaluated ? evaluated.school : null,
    subscription: evaluated ? evaluated.subscription : null,
    capacity: evaluated ? evaluated.capacity : null
  };
}

function isTeacherApprovedForSchool({ teacherUserId = null, teacherUsername = null, teacherProfileId = null, schoolId = null } = {}) {
  const state = getTeacherSchoolMembership({ teacherUserId, teacherUsername, teacherProfileId });
  if (!state || !state.approved || !state.membership) {
    return {
      approved: false,
      status: state ? state.status : 'unconnected',
      reason: state && state.status === 'pending'
        ? 'TEACHER_PENDING_APPROVAL'
        : (state && state.status === 'removed'
          ? 'TEACHER_REMOVED_FROM_SCHOOL'
          : (state && state.status === 'rejected' ? 'TEACHER_REQUEST_REJECTED' : 'SCHOOL_CONNECTION_REQUIRED')),
      membership: state ? state.membership : null,
      school: state ? state.school : null,
      subscription: state ? state.subscription : null,
      schoolSubscriptionActive: false
    };
  }

  if (schoolId && String(schoolId).trim() !== state.schoolId) {
    return {
      approved: false,
      status: 'wrong_school',
      reason: 'TEACHER_NOT_IN_TARGET_SCHOOL',
      membership: state.membership,
      school: state.school,
      subscription: state.subscription,
      schoolSubscriptionActive: Boolean(state.subscription && state.subscription.isActive)
    };
  }

  const subActive = Boolean(state.subscription && state.subscription.isActive);
  return {
    approved: true,
    status: 'approved',
    schoolId: state.schoolId,
    membership: state.membership,
    school: state.school,
    subscription: state.subscription,
    capacity: state.capacity,
    schoolSubscriptionActive: subActive,
    reason: subActive ? null : 'SCHOOL_SUBSCRIPTION_EXPIRED'
  };
}

function listSchoolTeacherMemberships(schoolId, { status = null } = {}) {
  const sId = String(schoolId || '').trim();
  let rows;
  if (status) {
    rows = prepare(`
      SELECT * FROM school_teacher_memberships
      WHERE school_id = ? AND status = ?
      ORDER BY requested_at DESC
    `).all(sId, String(status).trim());
  } else {
    rows = prepare(`
      SELECT * FROM school_teacher_memberships
      WHERE school_id = ?
      ORDER BY
        CASE status WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 WHEN 'rejected' THEN 3 ELSE 4 END,
        updated_at DESC
    `).all(sId);
  }
  return rows.map(formatTeacherMembershipRow);
}

function approveTeacherRequestAtomic({ schoolId, requestId, actorUserId, actorUsername = '', note = '' }) {
  const sId = String(schoolId || '').trim();
  const rId = String(requestId || '').trim();
  const nowIso = new Date().toISOString();

  const res = runTransaction((db) => {
    const reqRow = db.prepare(`
      SELECT * FROM school_teacher_memberships
      WHERE id = ? AND school_id = ?
      LIMIT 1
    `).get(rId, sId);

    if (!reqRow) {
      return { success: false, statusCode: 404, error: 'Teacher connection request not found for this school.' };
    }
    if (reqRow.status === 'approved') {
      return { success: false, statusCode: 409, code: 'REQUEST_ALREADY_APPROVED', alreadyApproved: true, error: 'This teacher connection request has already been approved.', membership: formatTeacherMembershipRow(reqRow) };
    }
    if (reqRow.status !== 'pending') {
      return { success: false, statusCode: 409, code: 'REQUEST_ALREADY_PROCESSED', error: `Cannot approve a request with status '${reqRow.status}'.` };
    }

    const otherApproved = db.prepare(`
      SELECT school_id FROM school_teacher_memberships
      WHERE status = 'approved' AND school_id != ?
        AND (teacher_user_id = ? OR LOWER(teacher_username) = LOWER(?))
      LIMIT 1
    `).get(sId, reqRow.teacher_user_id, reqRow.teacher_username);

    if (otherApproved) {
      return { success: false, statusCode: 409, error: 'This teacher is already actively connected to another school.' };
    }

    db.prepare(`
      UPDATE school_teacher_memberships
      SET status = 'approved', reviewed_at = ?, reviewed_by_user_id = ?, review_note = ?, updated_at = ?
      WHERE id = ?
    `).run(nowIso, String(actorUserId || 'headteacher'), String(note || '').trim(), nowIso, rId);

    db.prepare(`
      INSERT INTO school_membership_history (
        id, school_id, member_type, member_user_id, member_username, action,
        actor_user_id, actor_role, reason, metadata_json, created_at
      ) VALUES (?, ?, 'teacher', ?, ?, 'approved', ?, 'headteacher', ?, ?, ?)
    `).run(
      'smh-' + crypto.randomBytes(8).toString('hex'),
      sId,
      reqRow.teacher_user_id,
      reqRow.teacher_username,
      String(actorUserId || 'headteacher'),
      String(note || 'Approved by Head Teacher'),
      JSON.stringify({ requestId: rId }),
      nowIso
    );

    const updated = db.prepare('SELECT * FROM school_teacher_memberships WHERE id = ?').get(rId);
    return { success: true, membership: formatTeacherMembershipRow(updated) };
  });

  if (res.success && !res.alreadyApproved) {
    recordAuditEvent({
      eventType: 'teacher_connection_approved',
      actorUsername: actorUsername || String(actorUserId || ''),
      actorRole: 'headteacher',
      resourceType: 'school_teacher_membership',
      resourceId: rId,
      details: { schoolId: sId, teacherUsername: res.membership.teacherUsername }
    });
  }
  return res;
}

function rejectTeacherRequestAtomic({ schoolId, requestId, actorUserId, actorUsername = '', reason = '' }) {
  const sId = String(schoolId || '').trim();
  const rId = String(requestId || '').trim();
  const nowIso = new Date().toISOString();

  const res = runTransaction((db) => {
    const reqRow = db.prepare(`
      SELECT * FROM school_teacher_memberships
      WHERE id = ? AND school_id = ?
      LIMIT 1
    `).get(rId, sId);

    if (!reqRow) {
      return { success: false, statusCode: 404, error: 'Teacher connection request not found for this school.' };
    }
    if (reqRow.status !== 'pending') {
      return { success: false, statusCode: 409, code: 'REQUEST_ALREADY_PROCESSED', error: `Cannot reject a request with status '${reqRow.status}'.` };
    }

    db.prepare(`
      UPDATE school_teacher_memberships
      SET status = 'rejected', reviewed_at = ?, reviewed_by_user_id = ?, review_note = ?, updated_at = ?
      WHERE id = ?
    `).run(nowIso, String(actorUserId || 'headteacher'), String(reason || 'Declined by Head Teacher').trim(), nowIso, rId);

    db.prepare(`
      INSERT INTO school_membership_history (
        id, school_id, member_type, member_user_id, member_username, action,
        actor_user_id, actor_role, reason, metadata_json, created_at
      ) VALUES (?, ?, 'teacher', ?, ?, 'rejected', ?, 'headteacher', ?, ?, ?)
    `).run(
      'smh-' + crypto.randomBytes(8).toString('hex'),
      sId,
      reqRow.teacher_user_id,
      reqRow.teacher_username,
      String(actorUserId || 'headteacher'),
      String(reason || 'Declined by Head Teacher').trim(),
      JSON.stringify({ requestId: rId }),
      nowIso
    );

    const updated = db.prepare('SELECT * FROM school_teacher_memberships WHERE id = ?').get(rId);
    return { success: true, membership: formatTeacherMembershipRow(updated) };
  });

  if (res.success) {
    recordAuditEvent({
      eventType: 'teacher_connection_rejected',
      actorUsername: actorUsername || String(actorUserId || ''),
      actorRole: 'headteacher',
      resourceType: 'school_teacher_membership',
      resourceId: rId,
      details: { schoolId: sId, teacherUsername: res.membership.teacherUsername, reason }
    });
  }
  return res;
}

function removeTeacherFromSchoolAtomic({ schoolId, teacherIdentifier, actorUserId, actorUsername = '', reason = 'Removed from school by Head Teacher' }) {
  const sId = String(schoolId || '').trim();
  const ident = String(teacherIdentifier || '').trim();
  const identLower = ident.toLowerCase();
  const nowIso = new Date().toISOString();

  const res = runTransaction((db) => {
    const row = db.prepare(`
      SELECT * FROM school_teacher_memberships
      WHERE school_id = ? AND status IN ('approved', 'pending')
        AND (id = ? OR teacher_user_id = ? OR teacher_profile_id = ? OR LOWER(teacher_username) = ?)
      LIMIT 1
    `).get(sId, ident, ident, ident, identLower);

    if (!row) {
      return { success: false, statusCode: 404, error: 'Active teacher connection not found in this school.' };
    }

    db.prepare(`
      UPDATE school_teacher_memberships
      SET status = 'removed', removed_at = ?, removed_by_user_id = ?, removal_reason = ?, updated_at = ?
      WHERE id = ?
    `).run(nowIso, String(actorUserId || 'headteacher'), String(reason || '').trim(), nowIso, row.id);

    db.prepare(`
      INSERT INTO school_membership_history (
        id, school_id, member_type, member_user_id, member_username, action,
        actor_user_id, actor_role, reason, metadata_json, created_at
      ) VALUES (?, ?, 'teacher', ?, ?, 'removed', ?, 'headteacher', ?, ?, ?)
    `).run(
      'smh-' + crypto.randomBytes(8).toString('hex'),
      sId,
      row.teacher_user_id,
      row.teacher_username,
      String(actorUserId || 'headteacher'),
      String(reason || 'Removed from school by Head Teacher').trim(),
      JSON.stringify({ membershipId: row.id }),
      nowIso
    );

    const updated = db.prepare('SELECT * FROM school_teacher_memberships WHERE id = ?').get(row.id);
    return { success: true, membership: formatTeacherMembershipRow(updated) };
  });

  if (res.success) {
    recordAuditEvent({
      eventType: 'teacher_removed_from_school',
      actorUsername: actorUsername || String(actorUserId || ''),
      actorRole: 'headteacher',
      resourceType: 'school_teacher_membership',
      resourceId: res.membership.id,
      details: { schoolId: sId, teacherUsername: res.membership.teacherUsername, reason }
    });
  }
  return res;
}

// --- Central School Student Capacity & Multi-Class Enrolment (ACID Transaction-Safe) ---

function enrolStudentInSchoolClassAtomic({
  schoolId,
  classId,
  className = '',
  subject = 'General CBC',
  grade = 'Grade 8',
  teacherUserId = null,
  teacherUsername = null,
  teacherProfileId = null,
  studentUserId,
  studentUsername,
  studentName = '',
  studentEmail = '',
  classCodeUsed = null,
  bypassTeacherApprovalCheck = false
}) {
  const sId = String(schoolId || '').trim();
  const cId = String(classId || '').trim();
  const stUserId = String(studentUserId || '').trim();
  const stUsername = String(studentUsername || stUserId).trim().toLowerCase();

  if (!sId || !cId || !stUserId) {
    return { success: false, statusCode: 400, code: 'INVALID_ENROLMENT_PAYLOAD', error: 'School ID, class ID, and student ID are required.' };
  }

  // Evaluate trial/period expiration prior to entering the write lock
  const evaluated = evaluateSchoolSubscriptionState(sId);
  if (!evaluated) {
    return { success: false, statusCode: 404, code: 'SCHOOL_NOT_FOUND', error: 'School not found.' };
  }
  if (!evaluated.subscription.isActive) {
    return {
      success: false,
      statusCode: 403,
      code: 'SCHOOL_SUBSCRIPTION_EXPIRED',
      error: evaluated.subscription.isTrialExpired
        ? 'This school\'s 3-day free trial has expired. The Head Teacher must activate the school subscription before new students can join.'
        : 'This school\'s subscription is not currently active. Please contact your Head Teacher.'
    };
  }

  const nowIso = new Date().toISOString();

  return runTransaction((db) => {
    // Re-read school inside BEGIN IMMEDIATE lock to eliminate race conditions
    const schoolRow = db.prepare('SELECT * FROM schools WHERE id = ?').get(sId);
    if (!schoolRow || schoolRow.account_status !== 'active') {
      return { success: false, statusCode: 403, code: 'SCHOOL_INACTIVE', error: 'This school account is not active.' };
    }
    if (!['trial', 'active'].includes(schoolRow.subscription_status)) {
      return { success: false, statusCode: 403, code: 'SCHOOL_SUBSCRIPTION_EXPIRED', error: 'This school\'s subscription is not active.' };
    }

    // Verify class teacher is currently approved at this school (unless administrative bypass)
    if (!bypassTeacherApprovalCheck && (teacherUserId || teacherUsername || teacherProfileId)) {
      const tUser = teacherUserId ? String(teacherUserId).trim() : null;
      const tName = teacherUsername ? String(teacherUsername).trim().toLowerCase() : null;
      const tProf = teacherProfileId ? String(teacherProfileId).trim() : null;
      const isHeadteacher = (tUser && tUser === schoolRow.headteacher_user_id) ||
        (tName && tName === String(schoolRow.headteacher_username || '').toLowerCase());
      if (!isHeadteacher) {
        const tm = db.prepare(`
          SELECT id, status FROM school_teacher_memberships
          WHERE school_id = ? AND status = 'approved'
            AND ((? IS NOT NULL AND teacher_user_id = ?)
              OR (? IS NOT NULL AND LOWER(teacher_username) = ?)
              OR (? IS NOT NULL AND teacher_profile_id = ?))
          LIMIT 1
        `).get(sId, tUser, tUser, tName, tName, tProf, tProf);
        if (!tm) {
          return {
            success: false,
            statusCode: 403,
            code: 'TEACHER_NOT_APPROVED',
            error: 'This class code is no longer valid because the teacher is not currently connected and approved at this school.'
          };
        }
      }
    }

    // Check if student ALREADY has an active school membership in this school (1 seat across all classes!)
    let membership = db.prepare(`
      SELECT * FROM school_student_memberships
      WHERE school_id = ? AND status = 'active'
        AND (student_user_id = ? OR LOWER(student_username) = ?)
      LIMIT 1
    `).get(sId, stUserId, stUsername);

    const canonicalStudentUserId = membership ? membership.student_user_id : stUserId;

    // Check if already actively enrolled in this exact class
    const existingClassEnrol = db.prepare(`
      SELECT * FROM school_class_enrolments
      WHERE class_id = ? AND status = 'active'
        AND (student_user_id = ? OR LOWER(student_username) = ?)
      LIMIT 1
    `).get(cId, canonicalStudentUserId, stUsername);

    if (existingClassEnrol && membership) {
      const capAfter = getSchoolCapacityStats(sId);
      return {
        success: true,
        alreadyEnrolledInClass: true,
        consumedNewPlace: false,
        reusedExistingSchoolPlace: true,
        membershipId: membership.id,
        classEnrolmentId: existingClassEnrol.id,
        capacity: capAfter
      };
    }

    let consumedNewPlace = false;
    let reusedExistingSchoolPlace = false;

    if (membership) {
      reusedExistingSchoolPlace = true;
      // Keep student display info fresh if needed
      db.prepare(`
        UPDATE school_student_memberships
        SET grade = COALESCE(NULLIF(?, ''), grade), updated_at = ?
        WHERE id = ?
      `).run(String(grade || '').trim(), nowIso, membership.id);
    } else {
      // ATOMIC CENTRAL CAPACITY CHECK inside BEGIN IMMEDIATE write lock
      const countRow = db.prepare(`
        SELECT COUNT(DISTINCT student_user_id) AS cnt
        FROM school_student_memberships
        WHERE school_id = ? AND status = 'active'
      `).get(sId);
      const activeCount = Number(countRow ? countRow.cnt : 0);
      const purchasedCap = Number(schoolRow.purchased_capacity || 0);

      if (activeCount >= purchasedCap) {
        return {
          success: false,
          statusCode: 409,
          code: 'SCHOOL_CAPACITY_REACHED',
          error: `This school has reached its purchased student capacity (${purchasedCap} student places). Please ask your Head Teacher to upgrade the school subscription capacity.`,
          capacity: {
            purchasedCapacity: purchasedCap,
            connectedStudents: activeCount,
            remainingPlaces: 0
          }
        };
      }

      const memId = 'ssm-' + crypto.randomBytes(8).toString('hex');
      db.prepare(`
        INSERT INTO school_student_memberships (
          id, school_id, student_user_id, student_username, student_name,
          student_email, grade, status, enrolled_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
      `).run(
        memId,
        sId,
        stUserId,
        stUsername,
        String(studentName || stUsername).trim(),
        String(studentEmail || '').trim().toLowerCase(),
        String(grade || 'Grade 8').trim(),
        nowIso,
        nowIso
      );

      db.prepare(`
        INSERT INTO school_membership_history (
          id, school_id, member_type, member_user_id, member_username, action,
          class_id, actor_user_id, actor_role, reason, metadata_json, created_at
        ) VALUES (?, ?, 'student', ?, ?, 'enrolled', ?, ?, 'student', ?, ?, ?)
      `).run(
        'smh-' + crypto.randomBytes(8).toString('hex'),
        sId,
        stUserId,
        stUsername,
        cId,
        stUserId,
        'Student enrolled in school and allocated 1 student place.',
        JSON.stringify({ membershipId: memId, classId: cId, className }),
        nowIso
      );

      membership = db.prepare('SELECT * FROM school_student_memberships WHERE id = ?').get(memId);
      consumedNewPlace = true;
    }

    const enrolId = 'sce-' + crypto.randomBytes(8).toString('hex');
    db.prepare(`
      INSERT INTO school_class_enrolments (
        id, school_id, class_id, class_name, subject, grade,
        teacher_user_id, teacher_username, student_user_id, student_username,
        school_membership_id, class_code_used, status, enrolled_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
    `).run(
      enrolId,
      sId,
      cId,
      String(className || '').trim(),
      String(subject || 'General CBC').trim(),
      String(grade || 'Grade 8').trim(),
      teacherUserId ? String(teacherUserId).trim() : null,
      teacherUsername ? String(teacherUsername).trim().toLowerCase() : null,
      membership.student_user_id,
      membership.student_username,
      membership.id,
      classCodeUsed ? normalizeCodeStr(classCodeUsed) : null,
      nowIso,
      nowIso
    );

    db.prepare(`
      INSERT INTO school_membership_history (
        id, school_id, member_type, member_user_id, member_username, action,
        class_id, actor_user_id, actor_role, reason, metadata_json, created_at
      ) VALUES (?, ?, 'student', ?, ?, 'class_joined', ?, ?, 'student', ?, ?, ?)
    `).run(
      'smh-' + crypto.randomBytes(8).toString('hex'),
      sId,
      membership.student_user_id,
      membership.student_username,
      cId,
      membership.student_user_id,
      reusedExistingSchoolPlace
        ? 'Student joined additional class within the same school without consuming an extra place.'
        : 'Student joined class via teacher class code.',
      JSON.stringify({ classId: cId, className, subject, consumedNewPlace }),
      nowIso
    );

    const capAfter = getSchoolCapacityStats(sId);
    return {
      success: true,
      alreadyEnrolledInClass: false,
      consumedNewPlace,
      reusedExistingSchoolPlace,
      membershipId: membership.id,
      classEnrolmentId: enrolId,
      schoolId: sId,
      schoolName: schoolRow.name,
      capacity: capAfter
    };
  });
}

function removeStudentFromClassSql({ schoolId, classId, studentIdentifier, actorUserId = '', actorRole = 'teacher', reason = 'removed_from_class' }) {
  const sId = String(schoolId || '').trim();
  const cId = String(classId || '').trim();
  const ident = String(studentIdentifier || '').trim();
  const identLower = ident.toLowerCase();
  const nowIso = new Date().toISOString();

  return runTransaction((db) => {
    const row = db.prepare(`
      SELECT * FROM school_class_enrolments
      WHERE school_id = ? AND class_id = ? AND status = 'active'
        AND (student_user_id = ? OR LOWER(student_username) = ?)
      LIMIT 1
    `).get(sId, cId, ident, identLower);

    if (!row) {
      return { success: false, statusCode: 404, error: 'Active class enrolment not found for this student.' };
    }

    db.prepare(`
      UPDATE school_class_enrolments
      SET status = 'removed', ended_at = ?, ended_reason = ?, updated_at = ?
      WHERE id = ?
    `).run(nowIso, String(reason || 'removed_from_class'), nowIso, row.id);

    db.prepare(`
      INSERT INTO school_membership_history (
        id, school_id, member_type, member_user_id, member_username, action,
        class_id, actor_user_id, actor_role, reason, metadata_json, created_at
      ) VALUES (?, ?, 'student', ?, ?, 'class_removed', ?, ?, ?, ?, ?, ?)
    `).run(
      'smh-' + crypto.randomBytes(8).toString('hex'),
      sId,
      row.student_user_id,
      row.student_username,
      cId,
      String(actorUserId || ''),
      String(actorRole || 'teacher'),
      'Removed from single class; active school membership preserved.',
      JSON.stringify({ classId: cId, classEnrolmentId: row.id }),
      nowIso
    );

    const remainingClasses = db.prepare(`
      SELECT COUNT(*) AS cnt FROM school_class_enrolments
      WHERE school_id = ? AND student_user_id = ? AND status = 'active'
    `).get(sId, row.student_user_id);

    return {
      success: true,
      removedFromClass: true,
      freedSchoolPlace: false,
      remainingActiveClassesInSchool: Number(remainingClasses ? remainingClasses.cnt : 0),
      capacity: getSchoolCapacityStats(sId)
    };
  });
}

function transferStudentClassAtomic({
  schoolId,
  studentIdentifier,
  fromClassId = null,
  toClassId,
  toClassName = '',
  toSubject = 'General CBC',
  toGrade = 'Grade 8',
  toTeacherUserId = null,
  toTeacherUsername = null,
  actorUserId = '',
  actorRole = 'headteacher'
}) {
  const sId = String(schoolId || '').trim();
  const ident = String(studentIdentifier || '').trim();
  const identLower = ident.toLowerCase();
  const targetClassId = String(toClassId || '').trim();
  const nowIso = new Date().toISOString();

  return runTransaction((db) => {
    const membership = db.prepare(`
      SELECT * FROM school_student_memberships
      WHERE school_id = ? AND status = 'active'
        AND (student_user_id = ? OR LOWER(student_username) = ?)
      LIMIT 1
    `).get(sId, ident, identLower);

    if (!membership) {
      return { success: false, statusCode: 404, error: 'Student does not have an active membership in this school.' };
    }

    if (fromClassId) {
      db.prepare(`
        UPDATE school_class_enrolments
        SET status = 'transferred', ended_at = ?, ended_reason = 'transferred_within_school', updated_at = ?
        WHERE school_id = ? AND class_id = ? AND student_user_id = ? AND status = 'active'
      `).run(nowIso, nowIso, sId, String(fromClassId).trim(), membership.student_user_id);
    }

    const alreadyInTarget = db.prepare(`
      SELECT * FROM school_class_enrolments
      WHERE class_id = ? AND student_user_id = ? AND status = 'active'
      LIMIT 1
    `).get(targetClassId, membership.student_user_id);

    if (!alreadyInTarget) {
      db.prepare(`
        INSERT INTO school_class_enrolments (
          id, school_id, class_id, class_name, subject, grade,
          teacher_user_id, teacher_username, student_user_id, student_username,
          school_membership_id, class_code_used, status, enrolled_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'active', ?, ?)
      `).run(
        'sce-' + crypto.randomBytes(8).toString('hex'),
        sId,
        targetClassId,
        String(toClassName || '').trim(),
        String(toSubject || 'General CBC').trim(),
        String(toGrade || membership.grade || 'Grade 8').trim(),
        toTeacherUserId ? String(toTeacherUserId).trim() : null,
        toTeacherUsername ? String(toTeacherUsername).trim().toLowerCase() : null,
        membership.student_user_id,
        membership.student_username,
        membership.id,
        nowIso,
        nowIso
      );
    }

    db.prepare(`
      UPDATE school_student_memberships
      SET grade = COALESCE(NULLIF(?, ''), grade), updated_at = ?
      WHERE id = ?
    `).run(String(toGrade || '').trim(), nowIso, membership.id);

    db.prepare(`
      INSERT INTO school_membership_history (
        id, school_id, member_type, member_user_id, member_username, action,
        class_id, actor_user_id, actor_role, reason, metadata_json, created_at
      ) VALUES (?, ?, 'student', ?, ?, 'class_transferred', ?, ?, ?, ?, ?, ?)
    `).run(
      'smh-' + crypto.randomBytes(8).toString('hex'),
      sId,
      membership.student_user_id,
      membership.student_username,
      targetClassId,
      String(actorUserId || ''),
      String(actorRole || 'headteacher'),
      'Transferred student between classes within the same school (no extra capacity consumed).',
      JSON.stringify({ fromClassId, toClassId: targetClassId }),
      nowIso
    );

    return {
      success: true,
      consumedNewPlace: false,
      studentUserId: membership.student_user_id,
      studentUsername: membership.student_username,
      capacity: getSchoolCapacityStats(sId)
    };
  });
}

function removeStudentFromSchoolAtomic({ schoolId, studentIdentifier, actorUserId = '', actorUsername = '', actorRole = 'headteacher', reason = 'Removed from school by Head Teacher' }) {
  const sId = String(schoolId || '').trim();
  const ident = String(studentIdentifier || '').trim();
  const identLower = ident.toLowerCase();
  const nowIso = new Date().toISOString();

  const res = runTransaction((db) => {
    const membership = db.prepare(`
      SELECT * FROM school_student_memberships
      WHERE school_id = ? AND status = 'active'
        AND (id = ? OR student_user_id = ? OR LOWER(student_username) = ?)
      LIMIT 1
    `).get(sId, ident, ident, identLower);

    if (!membership) {
      return { success: false, statusCode: 404, error: 'Active student membership not found in this school.' };
    }

    db.prepare(`
      UPDATE school_student_memberships
      SET status = 'removed', removed_at = ?, removed_by_user_id = ?, removal_reason = ?, updated_at = ?
      WHERE id = ?
    `).run(nowIso, String(actorUserId || 'headteacher'), String(reason || '').trim(), nowIso, membership.id);

    const endedClasses = db.prepare(`
      SELECT class_id FROM school_class_enrolments
      WHERE school_id = ? AND student_user_id = ? AND status = 'active'
    `).all(sId, membership.student_user_id);

    db.prepare(`
      UPDATE school_class_enrolments
      SET status = 'removed', ended_at = ?, ended_reason = 'school_membership_ended', updated_at = ?
      WHERE school_id = ? AND student_user_id = ? AND status = 'active'
    `).run(nowIso, nowIso, sId, membership.student_user_id);

    db.prepare(`
      INSERT INTO school_membership_history (
        id, school_id, member_type, member_user_id, member_username, action,
        actor_user_id, actor_role, reason, metadata_json, created_at
      ) VALUES (?, ?, 'student', ?, ?, 'school_removed', ?, ?, ?, ?, ?)
    `).run(
      'smh-' + crypto.randomBytes(8).toString('hex'),
      sId,
      membership.student_user_id,
      membership.student_username,
      String(actorUserId || 'headteacher'),
      String(actorRole || 'headteacher'),
      String(reason || 'Removed from school by Head Teacher').trim(),
      JSON.stringify({ membershipId: membership.id, endedClassIds: endedClasses.map(c => c.class_id) }),
      nowIso
    );

    return {
      success: true,
      freedSchoolPlace: true,
      studentUserId: membership.student_user_id,
      studentUsername: membership.student_username,
      studentName: membership.student_name,
      endedClassIds: endedClasses.map(c => c.class_id),
      capacity: getSchoolCapacityStats(sId)
    };
  });

  if (res.success) {
    recordAuditEvent({
      eventType: 'student_removed_from_school',
      actorUsername: actorUsername || String(actorUserId || ''),
      actorRole,
      resourceType: 'school_student_membership',
      resourceId: sId,
      details: { studentUsername: res.studentUsername, freedSchoolPlace: true, reason }
    });
  }
  return res;
}

function listSchoolStudentsPaginated(schoolId, { search = '', grade = '', classId = '', page = 1, pageSize = 50, includeRemoved = false } = {}) {
  const sId = String(schoolId || '').trim();
  const safePage = Math.max(1, Number(page) || 1);
  const safePageSize = Math.max(1, Math.min(200, Number(pageSize) || 50));
  const offset = (safePage - 1) * safePageSize;
  const searchTrim = String(search || '').trim().toLowerCase();
  const gradeTrim = String(grade || '').trim();
  const classIdTrim = String(classId || '').trim();

  const where = ['m.school_id = ?'];
  const params = [sId];
  if (!includeRemoved) {
    where.push("m.status = 'active'");
  }
  if (searchTrim) {
    where.push('(LOWER(m.student_name) LIKE ? OR LOWER(m.student_username) LIKE ? OR LOWER(COALESCE(m.student_email, \'\')) LIKE ?)');
    const like = `%${searchTrim}%`;
    params.push(like, like, like);
  }
  if (gradeTrim) {
    where.push('m.grade = ?');
    params.push(gradeTrim);
  }
  if (classIdTrim) {
    where.push(`EXISTS (
      SELECT 1 FROM school_class_enrolments e
      WHERE e.school_id = m.school_id AND e.student_user_id = m.student_user_id
        AND e.class_id = ? AND e.status = 'active'
    )`);
    params.push(classIdTrim);
  }

  const whereSql = where.join(' AND ');
  const totalRow = prepare(`SELECT COUNT(*) AS cnt FROM school_student_memberships m WHERE ${whereSql}`).get(...params);
  const total = Number(totalRow ? totalRow.cnt : 0);

  const rows = prepare(`
    SELECT m.* FROM school_student_memberships m
    WHERE ${whereSql}
    ORDER BY m.enrolled_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, safePageSize, offset);

  const enrolStmt = prepare(`
    SELECT id, class_id, class_name, subject, grade, teacher_user_id, teacher_username, enrolled_at, status
    FROM school_class_enrolments
    WHERE school_id = ? AND student_user_id = ? AND status = 'active'
    ORDER BY enrolled_at ASC
  `);

  const students = rows.map(r => {
    const classes = enrolStmt.all(sId, r.student_user_id).map(c => ({
      enrolmentId: c.id,
      classId: c.class_id,
      className: c.class_name || c.class_id,
      subject: c.subject || 'General CBC',
      grade: c.grade || r.grade || '',
      teacherUserId: c.teacher_user_id,
      teacherUsername: c.teacher_username,
      enrolledAt: c.enrolled_at
    }));
    return {
      membershipId: r.id,
      schoolId: r.school_id,
      studentUserId: r.student_user_id,
      studentUsername: r.student_username,
      studentName: r.student_name,
      studentEmail: r.student_email || '',
      grade: r.grade || (classes[0] ? classes[0].grade : ''),
      status: r.status,
      enrolledAt: r.enrolled_at,
      removedAt: r.removed_at || null,
      classes,
      classCount: classes.length
    };
  });

  return {
    students,
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / safePageSize))
    },
    capacity: getSchoolCapacityStats(sId)
  };
}

function getStudentSchoolMemberships({ studentUserId = null, studentUsername = null } = {}) {
  const stUserId = studentUserId ? String(studentUserId).trim() : null;
  const stUsername = studentUsername ? String(studentUsername).trim().toLowerCase() : null;
  if (!stUserId && !stUsername) return { memberships: [], classes: [] };

  const memRows = prepare(`
    SELECT m.*, s.name AS school_name, s.county AS school_county, s.package_name, s.subscription_status
    FROM school_student_memberships m
    JOIN schools s ON s.id = m.school_id
    WHERE m.status = 'active'
      AND ((? IS NOT NULL AND m.student_user_id = ?) OR (? IS NOT NULL AND LOWER(m.student_username) = ?))
    ORDER BY m.enrolled_at DESC
  `).all(stUserId, stUserId, stUsername, stUsername);

  const classRows = prepare(`
    SELECT e.*, s.name AS school_name
    FROM school_class_enrolments e
    JOIN schools s ON s.id = e.school_id
    WHERE e.status = 'active'
      AND ((? IS NOT NULL AND e.student_user_id = ?) OR (? IS NOT NULL AND LOWER(e.student_username) = ?))
    ORDER BY e.enrolled_at ASC
  `).all(stUserId, stUserId, stUsername, stUsername);

  return {
    memberships: memRows.map(m => {
      const evaluated = evaluateSchoolSubscriptionState(m.school_id);
      return {
        membershipId: m.id,
        schoolId: m.school_id,
        schoolName: m.school_name,
        schoolCounty: m.school_county,
        grade: m.grade,
        status: m.status,
        enrolledAt: m.enrolled_at,
        subscriptionStatus: evaluated ? evaluated.subscription.status : m.subscription_status,
        subscriptionActive: evaluated ? evaluated.subscription.isActive : false
      };
    }),
    classes: classRows.map(c => ({
      enrolmentId: c.id,
      schoolId: c.school_id,
      schoolName: c.school_name,
      classId: c.class_id,
      className: c.class_name || c.class_id,
      subject: c.subject || 'General CBC',
      grade: c.grade || '',
      teacherUserId: c.teacher_user_id,
      teacherUsername: c.teacher_username,
      enrolledAt: c.enrolled_at
    }))
  };
}

// --- School Subscription Upgrades, Payments & Webhook Processing (KSh Only) ---

function upgradeSchoolCapacityOnTrialAtomic({ schoolId, newCapacity, actorUserId, actorUsername = '', actorRole = 'headteacher' }) {
  const sId = String(schoolId || '').trim();
  const calc = platformConfig.calculateSchoolPackage(newCapacity);
  if (!calc.valid) {
    return { success: false, statusCode: 400, code: 'INVALID_CAPACITY', error: calc.error };
  }

  const evaluated = evaluateSchoolSubscriptionState(sId);
  if (!evaluated) {
    return { success: false, statusCode: 404, code: 'SCHOOL_NOT_FOUND', error: 'School not found.' };
  }

  const nowIso = new Date().toISOString();

  const res = runTransaction((db) => {
    const school = db.prepare('SELECT * FROM schools WHERE id = ?').get(sId);
    const activeStudents = Number((db.prepare(`
      SELECT COUNT(DISTINCT student_user_id) AS cnt
      FROM school_student_memberships
      WHERE school_id = ? AND status = 'active'
    `).get(sId) || {}).cnt || 0);

    if (calc.studentCapacity < activeStudents) {
      return {
        success: false,
        statusCode: 400,
        code: 'CAPACITY_BELOW_ENROLLED',
        error: `Cannot reduce capacity to ${calc.studentCapacity} because ${activeStudents} active students are currently connected to this school.`
      };
    }

    // Outside trial, upgrades require verified payment confirmation
    if (school.subscription_status !== 'trial') {
      return {
        success: false,
        statusCode: 402,
        code: 'PAYMENT_REQUIRED_FOR_UPGRADE',
        requiresPayment: true,
        quotedPackage: calc,
        error: 'Capacity changes after the free trial require verified subscription payment confirmation.'
      };
    }

    db.prepare(`
      UPDATE schools
      SET purchased_capacity = ?, package_tier = ?, package_name = ?, price_ksh = ?, updated_at = ?
      WHERE id = ?
    `).run(calc.studentCapacity, calc.tier, calc.packageName, calc.priceKsh, nowIso, sId);

    db.prepare(`
      INSERT INTO school_subscription_history (
        id, school_id, event_type, previous_package_tier, new_package_tier,
        previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
        subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
      ) VALUES (?, ?, 'capacity_upgraded', ?, ?, ?, ?, ?, ?, 'trial', ?, ?, ?, ?, ?)
    `).run(
      'ssh-' + crypto.randomBytes(8).toString('hex'),
      sId,
      school.package_tier,
      calc.tier,
      school.purchased_capacity,
      calc.studentCapacity,
      school.price_ksh,
      calc.priceKsh,
      String(actorUserId || 'headteacher'),
      String(actorRole || 'headteacher'),
      `Updated student capacity during free trial from ${school.purchased_capacity} to ${calc.studentCapacity} (${calc.packageName} — ${calc.pricePerTermFormatted}).`,
      JSON.stringify({ previousCapacity: school.purchased_capacity, newCapacity: calc.studentCapacity }),
      nowIso
    );

    return {
      success: true,
      previousCapacity: Number(school.purchased_capacity),
      previousPackageName: school.package_name,
      previousPriceKsh: Number(school.price_ksh),
      newCapacity: calc.studentCapacity,
      newPackage: calc
    };
  });

  if (res.success) {
    recordAuditEvent({
      eventType: 'school_capacity_upgraded',
      actorUsername: actorUsername || String(actorUserId || ''),
      actorRole,
      resourceType: 'school',
      resourceId: sId,
      details: { previousCapacity: res.previousCapacity, newCapacity: res.newCapacity, priceKsh: calc.priceKsh }
    });
    return { ...res, ...evaluateSchoolSubscriptionState(sId) };
  }
  return res;
}

function createSchoolPaymentTransactionAtomic({
  idempotencyKey = null,
  schoolId,
  headteacherUserId,
  headteacherUsername,
  transactionType = 'renewal',
  studentCapacity,
  provider = 'pending_integration',
  status = 'pending_integration',
  providerSessionId = null,
  metadata = {}
}) {
  const sId = String(schoolId || '').trim();
  const calc = platformConfig.calculateSchoolPackage(studentCapacity);
  if (!calc.valid) {
    return { success: false, statusCode: 400, code: 'INVALID_CAPACITY', error: calc.error };
  }

  const nowIso = new Date().toISOString();

  return runTransaction((db) => {
    const school = db.prepare('SELECT * FROM schools WHERE id = ?').get(sId);
    if (!school) {
      return { success: false, statusCode: 404, error: 'School not found.' };
    }

    const activeStudents = Number((db.prepare(`
      SELECT COUNT(DISTINCT student_user_id) AS cnt
      FROM school_student_memberships
      WHERE school_id = ? AND status = 'active'
    `).get(sId) || {}).cnt || 0);

    if (calc.studentCapacity < activeStudents) {
      return {
        success: false,
        statusCode: 400,
        code: 'CAPACITY_BELOW_ENROLLED',
        error: `Purchased capacity (${calc.studentCapacity}) cannot be lower than currently connected students (${activeStudents}).`
      };
    }

    if (idempotencyKey) {
      const existing = db.prepare('SELECT * FROM school_payment_transactions WHERE idempotency_key = ?').get(String(idempotencyKey));
      if (existing) {
        return { success: true, idempotent: true, transaction: formatSchoolPaymentTx(existing) };
      }
    }

    const txId = 'stx-' + crypto.randomBytes(8).toString('hex');
    db.prepare(`
      INSERT INTO school_payment_transactions (
        id, idempotency_key, school_id, headteacher_user_id, headteacher_username,
        transaction_type, package_tier, package_name, student_capacity, amount_ksh,
        currency, provider, provider_session_id, status, metadata_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'KES', ?, ?, ?, ?, ?, ?)
    `).run(
      txId,
      idempotencyKey ? String(idempotencyKey) : null,
      sId,
      String(headteacherUserId || school.headteacher_user_id),
      String(headteacherUsername || school.headteacher_username).toLowerCase(),
      String(transactionType || 'renewal'),
      calc.tier,
      calc.packageName,
      calc.studentCapacity,
      calc.priceKsh,
      String(provider || 'pending_integration'),
      providerSessionId ? String(providerSessionId) : null,
      String(status || 'pending_integration'),
      JSON.stringify(metadata || {}),
      nowIso,
      nowIso
    );

    const row = db.prepare('SELECT * FROM school_payment_transactions WHERE id = ?').get(txId);
    return { success: true, idempotent: false, transaction: formatSchoolPaymentTx(row) };
  });
}

function formatSchoolPaymentTx(row) {
  if (!row) return null;
  let metadata = {};
  try { metadata = JSON.parse(row.metadata_json || '{}'); } catch (_) {}
  return {
    id: row.id,
    idempotencyKey: row.idempotency_key,
    schoolId: row.school_id,
    headteacherUserId: row.headteacher_user_id,
    headteacherUsername: row.headteacher_username,
    transactionType: row.transaction_type,
    packageTier: row.package_tier,
    packageName: row.package_name,
    studentCapacity: Number(row.student_capacity || 0),
    amountKsh: Number(row.amount_ksh || 0),
    currency: row.currency || 'KES',
    currencySymbol: 'KSh',
    amountFormatted: platformConfig.formatKsh(row.amount_ksh || 0),
    provider: row.provider,
    providerSessionId: row.provider_session_id,
    providerReference: row.provider_reference,
    status: row.status,
    receiptNumber: row.receipt_number || null,
    periodStart: row.period_start || null,
    periodEnd: row.period_end || null,
    failureReason: row.failure_reason || null,
    metadata,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    paidAt: row.paid_at || null
  };
}

function processSchoolPaymentWebhookAtomic({
  eventId,
  provider,
  eventType,
  signatureVerified,
  payloadHash,
  transactionId = null,
  schoolId = null,
  providerReference = null,
  outcome = 'pending',
  amountKsh = null,
  currency = 'KES',
  requestedCapacity = null,
  failureReason = null,
  rawMetadata = {}
}) {
  const evId = String(eventId || '').trim();
  if (!evId) return { success: false, statusCode: 400, error: 'Missing webhook event ID.' };
  const nowIso = new Date().toISOString();
  const nowMs = Date.now();

  return runTransaction((db) => {
    const existingEvent = db.prepare('SELECT * FROM payment_webhook_events WHERE event_id = ?').get(evId);
    if (existingEvent) {
      return {
        success: true,
        duplicate: true,
        processedStatus: existingEvent.processed_status,
        message: 'Duplicate webhook event ignored idempotently.'
      };
    }

    if (!signatureVerified) {
      db.prepare(`
        INSERT INTO payment_webhook_events (
          event_id, provider, event_type, signature_verified, payload_hash,
          transaction_id, username, processed_status, error, received_at, processed_at
        ) VALUES (?, ?, ?, 0, ?, ?, ?, 'rejected_invalid_signature', 'Invalid webhook signature', ?, ?)
      `).run(evId, String(provider || 'unknown'), String(eventType || 'unknown'), String(payloadHash || ''), transactionId, schoolId, nowIso, nowIso);
      return { success: false, statusCode: 401, code: 'INVALID_WEBHOOK_SIGNATURE', error: 'Webhook signature verification failed.' };
    }

    let tx = transactionId
      ? db.prepare('SELECT * FROM school_payment_transactions WHERE id = ?').get(String(transactionId))
      : null;

    const targetSchoolId = String(schoolId || (tx ? tx.school_id : '') || '').trim();
    const school = targetSchoolId ? db.prepare('SELECT * FROM schools WHERE id = ?').get(targetSchoolId) : null;
    if (!school) {
      db.prepare(`
        INSERT INTO payment_webhook_events (
          event_id, provider, event_type, signature_verified, payload_hash,
          transaction_id, username, processed_status, error, received_at, processed_at
        ) VALUES (?, ?, ?, 1, ?, ?, ?, 'ignored_school_not_found', 'School not found', ?, ?)
      `).run(evId, String(provider || 'unknown'), String(eventType || 'unknown'), String(payloadHash || ''), transactionId, targetSchoolId, nowIso, nowIso);
      return { success: false, statusCode: 404, error: 'Target school for payment webhook not found.' };
    }

    const effectiveCapacity = Number(requestedCapacity || (tx ? tx.student_capacity : school.purchased_capacity));
    const calc = platformConfig.calculateSchoolPackage(effectiveCapacity);
    if (!calc.valid) {
      return { success: false, statusCode: 400, error: calc.error };
    }

    // Strict currency & server-side price integrity check on succeeded webhooks
    const normCurrency = String(currency || 'KES').trim().toUpperCase();
    if (outcome === 'succeeded') {
      if (normCurrency !== 'KES' && normCurrency !== 'KSH') {
        db.prepare(`
          INSERT INTO payment_webhook_events (
            event_id, provider, event_type, signature_verified, payload_hash,
            transaction_id, username, processed_status, error, received_at, processed_at
          ) VALUES (?, ?, ?, 1, ?, ?, ?, 'rejected_currency_mismatch', ?, ?, ?)
        `).run(evId, String(provider), String(eventType), String(payloadHash || ''), transactionId, school.id, `Expected KES, got ${normCurrency}`, nowIso, nowIso);
        return { success: false, statusCode: 400, code: 'CURRENCY_MISMATCH', error: 'School subscription payments must be settled in KES (KSh).' };
      }
      const paidAmt = Number(amountKsh);
      if (!Number.isFinite(paidAmt) || Math.round(paidAmt) !== calc.priceKsh) {
        db.prepare(`
          INSERT INTO payment_webhook_events (
            event_id, provider, event_type, signature_verified, payload_hash,
            transaction_id, username, processed_status, error, received_at, processed_at
          ) VALUES (?, ?, ?, 1, ?, ?, ?, 'rejected_amount_mismatch', ?, ?, ?)
        `).run(evId, String(provider), String(eventType), String(payloadHash || ''), transactionId, school.id, `Expected KSh ${calc.priceKsh}, received ${paidAmt}`, nowIso, nowIso);
        return {
          success: false,
          statusCode: 400,
          code: 'AMOUNT_MISMATCH',
          error: `Payment amount mismatch: expected ${calc.priceFormatted} for ${calc.packageName} (${calc.studentCapacity} students).`
        };
      }
    }

    // Ensure transaction row exists
    if (!tx) {
      const newTxId = transactionId || ('stx-' + crypto.randomBytes(8).toString('hex'));
      db.prepare(`
        INSERT INTO school_payment_transactions (
          id, idempotency_key, school_id, headteacher_user_id, headteacher_username,
          transaction_type, package_tier, package_name, student_capacity, amount_ksh,
          currency, provider, provider_reference, status, metadata_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, 'renewal', ?, ?, ?, ?, 'KES', ?, ?, 'pending', ?, ?, ?)
      `).run(
        newTxId,
        'wh-' + evId,
        school.id,
        school.headteacher_user_id,
        school.headteacher_username,
        calc.tier,
        calc.packageName,
        calc.studentCapacity,
        calc.priceKsh,
        String(provider || 'mpesa'),
        providerReference ? String(providerReference) : evId,
        JSON.stringify(rawMetadata || {}),
        nowIso,
        nowIso
      );
      tx = db.prepare('SELECT * FROM school_payment_transactions WHERE id = ?').get(newTxId);
    }

    let processedStatus = 'processed_pending';
    let receiptNumber = tx.receipt_number || null;

    if (outcome === 'succeeded') {
      receiptNumber = receiptNumber || generateReceiptNumber();
      const baseStartMs = (school.subscription_status === 'active' && school.current_period_end && Date.parse(school.current_period_end) > nowMs)
        ? Date.parse(school.current_period_end)
        : nowMs;
      const periodStartIso = new Date(nowMs).toISOString();
      const periodEndIso = new Date(baseStartMs + SCHOOL_TERM_DURATION_MS).toISOString();

      db.prepare(`
        UPDATE school_payment_transactions
        SET status = 'succeeded', provider = ?, provider_reference = COALESCE(?, provider_reference),
            receipt_number = ?, period_start = ?, period_end = ?, paid_at = ?, updated_at = ?
        WHERE id = ?
      `).run(String(provider || tx.provider), providerReference, receiptNumber, periodStartIso, periodEndIso, nowIso, nowIso, tx.id);

      db.prepare(`
        UPDATE schools
        SET purchased_capacity = ?, package_tier = ?, package_name = ?, price_ksh = ?,
            subscription_status = 'active', current_period_start = ?, current_period_end = ?,
            next_renewal_date = ?, last_payment_at = ?, last_payment_amount_ksh = ?, updated_at = ?
        WHERE id = ?
      `).run(
        calc.studentCapacity,
        calc.tier,
        calc.packageName,
        calc.priceKsh,
        periodStartIso,
        periodEndIso,
        periodEndIso,
        nowIso,
        calc.priceKsh,
        nowIso,
        school.id
      );

      db.prepare(`
        INSERT INTO school_subscription_history (
          id, school_id, event_type, previous_package_tier, new_package_tier,
          previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
          subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
        ) VALUES (?, ?, 'payment_confirmed', ?, ?, ?, ?, ?, ?, 'active', 'payment_webhook', 'system', ?, ?, ?)
      `).run(
        'ssh-' + crypto.randomBytes(8).toString('hex'),
        school.id,
        school.package_tier,
        calc.tier,
        school.purchased_capacity,
        calc.studentCapacity,
        school.price_ksh,
        calc.priceKsh,
        `Verified ${provider} payment confirmed (${calc.priceFormatted}, Receipt ${receiptNumber}).`,
        JSON.stringify({ transactionId: tx.id, receiptNumber, eventId: evId, periodEndIso }),
        nowIso
      );

      processedStatus = 'processed_succeeded';
    } else if (outcome === 'failed') {
      db.prepare(`
        UPDATE school_payment_transactions
        SET status = 'failed', provider = ?, provider_reference = COALESCE(?, provider_reference),
            failure_reason = ?, updated_at = ?
        WHERE id = ?
      `).run(String(provider || tx.provider), providerReference, String(failureReason || 'Payment declined or failed.'), nowIso, tx.id);

      db.prepare(`
        INSERT INTO school_subscription_history (
          id, school_id, event_type, previous_package_tier, new_package_tier,
          previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
          subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
        ) VALUES (?, ?, 'payment_failed', ?, ?, ?, ?, ?, ?, ?, 'payment_webhook', 'system', ?, ?, ?)
      `).run(
        'ssh-' + crypto.randomBytes(8).toString('hex'),
        school.id,
        school.package_tier,
        school.package_tier,
        school.purchased_capacity,
        school.purchased_capacity,
        school.price_ksh,
        school.price_ksh,
        school.subscription_status,
        `Payment failed (${failureReason || 'Provider reported failure'}). Subscription was not modified.`,
        JSON.stringify({ transactionId: tx.id, eventId: evId, failureReason }),
        nowIso
      );
      processedStatus = 'processed_failed';
    } else {
      db.prepare(`
        UPDATE school_payment_transactions
        SET status = 'pending', provider = ?, provider_reference = COALESCE(?, provider_reference), updated_at = ?
        WHERE id = ?
      `).run(String(provider || tx.provider), providerReference, nowIso, tx.id);
      processedStatus = 'processed_pending';
    }

    db.prepare(`
      INSERT INTO payment_webhook_events (
        event_id, provider, event_type, signature_verified, payload_hash,
        transaction_id, username, processed_status, received_at, processed_at
      ) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?)
    `).run(evId, String(provider || 'unknown'), String(eventType || 'unknown'), String(payloadHash || ''), tx.id, school.headteacher_username, processedStatus, nowIso, nowIso);

    const updatedTx = db.prepare('SELECT * FROM school_payment_transactions WHERE id = ?').get(tx.id);
    return {
      success: true,
      duplicate: false,
      outcome,
      processedStatus,
      schoolId: school.id,
      receiptNumber,
      transaction: formatSchoolPaymentTx(updatedTx)
    };
  });
}

function listSchoolPaymentTransactions(schoolId, limit = 100) {
  const rows = prepare(`
    SELECT * FROM school_payment_transactions
    WHERE school_id = ?
    ORDER BY created_at DESC
    LIMIT ?
  `).all(String(schoolId || '').trim(), Math.max(1, Math.min(500, Number(limit) || 100)));
  return rows.map(formatSchoolPaymentTx);
}

function getSchoolPaymentTransactionById(schoolId, txId) {
  const row = prepare(`
    SELECT * FROM school_payment_transactions
    WHERE school_id = ? AND id = ?
    LIMIT 1
  `).get(String(schoolId || '').trim(), String(txId || '').trim());
  return formatSchoolPaymentTx(row);
}

function listSchoolSubscriptionHistory(schoolId, limit = 100) {
  const rows = prepare(`
    SELECT * FROM school_subscription_history
    WHERE school_id = ?
    ORDER BY created_at DESC
    LIMIT ?
  `).all(String(schoolId || '').trim(), Math.max(1, Math.min(500, Number(limit) || 100)));
  return rows.map(r => {
    let metadata = {};
    try { metadata = JSON.parse(r.metadata_json || '{}'); } catch (_) {}
    return {
      id: r.id,
      schoolId: r.school_id,
      eventType: r.event_type,
      previousPackageTier: r.previous_package_tier,
      newPackageTier: r.new_package_tier,
      previousCapacity: r.previous_capacity !== null ? Number(r.previous_capacity) : null,
      newCapacity: Number(r.new_capacity || 0),
      previousPriceKsh: r.previous_price_ksh !== null ? Number(r.previous_price_ksh) : null,
      newPriceKsh: Number(r.new_price_ksh || 0),
      newPriceFormatted: platformConfig.formatKsh(r.new_price_ksh || 0),
      subscriptionStatus: r.subscription_status,
      actorUserId: r.actor_user_id,
      actorRole: r.actor_role,
      notes: r.notes || '',
      metadata,
      createdAt: r.created_at
    };
  });
}

// --- Idempotent One-Time Migration of Legacy teacher_db.json & db.json Schools ---

function migrateLegacySchoolsToV2() {
  const migrated = prepare("SELECT value FROM schema_meta WHERE key = 'school_system_v2_migrated'").get();
  if (migrated && migrated.value === 'true') return;

  runTransaction((db) => {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const termEndIso = new Date(nowMs + SCHOOL_TERM_DURATION_MS).toISOString();
    const trialEndIso = new Date(nowMs + SCHOOL_TRIAL_DURATION_MS).toISOString();

    let dbJson = { users: {} };
    let tdb = { schools: {}, teachers: {}, classes: {}, students: {}, schoolConnectionCodes: {} };
    if (fs.existsSync(LEGACY_DB_PATH)) {
      try { dbJson = JSON.parse(fs.readFileSync(LEGACY_DB_PATH, 'utf8')); } catch (_) {}
    }
    if (fs.existsSync(LEGACY_TEACHER_DB_PATH)) {
      try { tdb = JSON.parse(fs.readFileSync(LEGACY_TEACHER_DB_PATH, 'utf8')); } catch (_) {}
    }

    const usersList = Object.entries(dbJson.users || {})
      .filter(([k, u]) => k && k !== 'undefined' && u && typeof u === 'object')
      .map(([k, u]) => ({ key: k, ...u }));

    const teachersMap = tdb.teachers || {};
    const classesMap = tdb.classes || {};
    const studentsMap = tdb.students || {};
    const schoolsMap = tdb.schools || {};

    // Ensure any school referenced by teachers/classes exists
    const knownSchoolIds = new Set(Object.keys(schoolsMap));
    for (const t of Object.values(teachersMap)) {
      if (t && t.schoolId && !knownSchoolIds.has(t.schoolId)) {
        knownSchoolIds.add(t.schoolId);
      }
    }

    for (const sId of knownSchoolIds) {
      const legacySchool = schoolsMap[sId] || { id: sId, name: sId };
      const existingRow = db.prepare('SELECT id FROM schools WHERE id = ?').get(sId);
      if (existingRow) continue;

      // Resolve Head Teacher user
      let htUser = usersList.find(u =>
        ['headteacher', 'school_admin'].includes(u.role) &&
        (u.schoolId === sId || (legacySchool.headteacherId && (u.teacherId === legacySchool.headteacherId || u.id === legacySchool.headteacherId)))
      );
      if (!htUser && sId === 'school-greenwood') {
        htUser = usersList.find(u => u.username === 'admin123' || u.username === 'admin-kamau' || u.id === 'user-admin-kamau');
      }
      const legacyHtTeacher = legacySchool.headteacherId ? teachersMap[legacySchool.headteacherId] : null;
      const htUserId = (htUser && htUser.id) || (legacyHtTeacher && legacyHtTeacher.id) || `ht-${sId}`;
      const htUsername = String((htUser && (htUser.username || htUser.key)) || (legacyHtTeacher && legacyHtTeacher.username) || `admin.${sId}`).toLowerCase();
      const htName = (htUser && htUser.name) || legacySchool.principalName || (legacyHtTeacher && legacyHtTeacher.name) || 'Head Teacher';
      const htEmail = String((htUser && htUser.email) || (legacyHtTeacher && legacyHtTeacher.email) || `${htUsername}@school.myro.africa`).toLowerCase();

      // Determine honest initial capacity without losing any legacy students
      const legacyStudentsInSchool = new Set();
      for (const cls of Object.values(classesMap)) {
        if (!cls) continue;
        const tObj = cls.teacherId ? teachersMap[cls.teacherId] : null;
        const clsSchoolId = cls.schoolId || (tObj && tObj.schoolId) || (cls.id === 'class-dev-g8' ? 'school-dev-myro' : null);
        if (clsSchoolId === sId && Array.isArray(cls.studentIds)) {
          cls.studentIds.forEach(stId => legacyStudentsInSchool.add(stId));
        }
      }
      const requestedCap = sId === 'school-greenwood'
        ? Math.max(620, legacyStudentsInSchool.size)
        : Math.max(100, Number(legacySchool.purchasedCapacity || legacySchool.totalStudents || 100), legacyStudentsInSchool.size);
      const calc = platformConfig.calculateSchoolPackage(requestedCap);

      db.prepare(`
        INSERT OR IGNORE INTO schools (
          id, name, school_type, knec_code, county, location, phone,
          headteacher_user_id, headteacher_username, headteacher_name, headteacher_email,
          purchased_capacity, package_tier, package_name, price_ksh, currency, billing_interval,
          account_status, subscription_status, trial_started_at, trial_expires_at,
          current_period_start, current_period_end, next_renewal_date,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'KES', 'term', 'active', 'trial', ?, ?, NULL, NULL, NULL, ?, ?)
      `).run(
        sId,
        String(legacySchool.name || sId).trim(),
        String(legacySchool.type || 'Comprehensive (Grades 1-12)').trim(),
        String(legacySchool.knecCenterNumber || legacySchool.knecCode || '').trim(),
        String(legacySchool.county || 'Nairobi').trim(),
        String(legacySchool.address || legacySchool.location || '').trim(),
        String(legacySchool.phone || '').trim(),
        htUserId,
        htUsername,
        htName,
        htEmail,
        calc.studentCapacity,
        calc.tier,
        calc.packageName,
        calc.priceKsh,
        legacySchool.createdAt || nowIso,
        trialEndIso,
        legacySchool.createdAt || nowIso,
        nowIso
      );

      // Migrate or generate active school connection code
      let legacyActiveCode = null;
      for (const [codeKey, codeObj] of Object.entries(tdb.schoolConnectionCodes || {})) {
        if (codeObj && codeObj.schoolId === sId && codeObj.isActive !== false && !codeObj.revoked) {
          legacyActiveCode = normalizeCodeStr(codeObj.code || codeKey);
          break;
        }
      }
      const existingCodeConflict = legacyActiveCode
        ? db.prepare('SELECT 1 FROM school_connection_codes WHERE code = ?').get(legacyActiveCode)
        : null;
      const finalCode = (legacyActiveCode && !existingCodeConflict) ? legacyActiveCode : generateUniqueSchoolCodeInDb(db);
      db.prepare(`
        INSERT OR IGNORE INTO school_connection_codes (
          id, school_id, code, status, created_by_user_id, created_at
        ) VALUES (?, ?, ?, 'active', ?, ?)
      `).run('scc-' + crypto.randomBytes(8).toString('hex'), sId, finalCode, htUserId, legacySchool.createdAt || nowIso);

      db.prepare(`
        INSERT INTO school_subscription_history (
          id, school_id, event_type, previous_package_tier, new_package_tier,
          previous_capacity, new_capacity, previous_price_ksh, new_price_ksh,
          subscription_status, actor_user_id, actor_role, notes, metadata_json, created_at
        ) VALUES (?, ?, 'migrated_v2', NULL, ?, NULL, ?, NULL, ?, 'active', 'system', 'system', ?, ?, ?)
      `).run(
        'ssh-' + crypto.randomBytes(8).toString('hex'),
        sId,
        calc.tier,
        calc.studentCapacity,
        calc.priceKsh,
        'Migrated legacy school record cleanly into v2 relational school subscription system.',
        JSON.stringify({ migratedStudentCount: legacyStudentsInSchool.size }),
        nowIso
      );
    }

    // Migrate existing teachers affiliated with migrated schools as 'approved' so zero existing teachers are disrupted
    const migratedTeachersSeen = new Set();
    const insertTeacherMembership = (sId, userId, username, profileId, name, email, subject) => {
      if (!sId || !userId) return;
      const schoolExists = db.prepare('SELECT 1 FROM schools WHERE id = ?').get(sId);
      if (!schoolExists) return;
      const key = `${sId}::${userId}`;
      if (migratedTeachersSeen.has(key)) return;
      migratedTeachersSeen.add(key);
      try {
        db.prepare(`
          INSERT OR IGNORE INTO school_teacher_memberships (
            id, school_id, teacher_user_id, teacher_username, teacher_profile_id,
            teacher_name, teacher_email, teacher_subject, status,
            requested_at, reviewed_at, reviewed_by_user_id, review_note, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?, 'system-migration', 'Migrated existing connected teacher', ?)
        `).run(
          'stm-' + crypto.randomBytes(8).toString('hex'),
          sId,
          String(userId),
          String(username || userId).toLowerCase(),
          profileId ? String(profileId) : null,
          String(name || username || userId),
          String(email || '').toLowerCase(),
          String(subject || 'General CBC'),
          nowIso,
          nowIso,
          nowIso
        );
      } catch (_) {}
    };

    for (const [tKey, tObj] of Object.entries(teachersMap)) {
      if (!tObj || !tObj.schoolId) continue;
      if (['headteacher', 'school_admin'].includes(tObj.role)) continue;
      const matchingUser = usersList.find(u =>
        u.role === 'teacher' &&
        (u.teacherId === tKey || u.id === tObj.userId || u.id === tKey ||
          (tObj.username && String(u.username || '').toLowerCase() === String(tObj.username).toLowerCase()) ||
          (tKey === 'teacher-grace' && (u.username === 'Teacher123' || u.username === 'teacher-grace')))
      );
      const userId = (matchingUser && matchingUser.id) || tObj.userId || tKey;
      const username = (matchingUser && (matchingUser.username || matchingUser.key)) || tObj.username || tKey;
      insertTeacherMembership(
        tObj.schoolId,
        userId,
        username,
        tKey,
        (matchingUser && matchingUser.name) || tObj.name || username,
        (matchingUser && matchingUser.email) || tObj.email || '',
        tObj.subject || 'General CBC'
      );
    }

    for (const u of usersList) {
      if (u.role === 'teacher' && u.schoolId) {
        insertTeacherMembership(u.schoolId, u.id || u.username, u.username || u.key, u.teacherId || null, u.name || u.username, u.email || '', u.subject || 'General CBC');
      }
    }

    // Migrate existing students enrolled in legacy classes (1 active school membership per student per school)
    for (const [cId, cls] of Object.entries(classesMap)) {
      if (!cls || !Array.isArray(cls.studentIds)) continue;
      const tObj = cls.teacherId ? teachersMap[cls.teacherId] : null;
      const sId = cls.schoolId || (tObj && tObj.schoolId) || (cId === 'class-dev-g8' ? 'school-dev-myro' : null);
      if (!sId) continue;
      const schoolExists = db.prepare('SELECT 1 FROM schools WHERE id = ?').get(sId);
      if (!schoolExists) continue;

      for (const rawStudentId of cls.studentIds) {
        const stObj = studentsMap[rawStudentId];
        const userObj = usersList.find(u =>
          u.role === 'student' &&
          (u.id === rawStudentId || u.studentId === rawStudentId ||
            (stObj && stObj.username && String(u.username || '').toLowerCase() === String(stObj.username).toLowerCase()))
        );
        const stUserId = (userObj && userObj.id) || rawStudentId;
        const stUsername = String((userObj && (userObj.username || userObj.key)) || (stObj && stObj.username) || rawStudentId).toLowerCase();
        const stName = (userObj && userObj.name) || (stObj ? `${stObj.firstName || ''} ${stObj.lastName || ''}`.trim() : '') || stUsername;
        const stEmail = String((userObj && userObj.email) || (stObj && stObj.email) || '').toLowerCase();
        const stGrade = (stObj && stObj.grade) || cls.grade || (userObj && userObj.grade) || 'Grade 8';

        let mem = db.prepare(`
          SELECT id FROM school_student_memberships
          WHERE school_id = ? AND status = 'active'
            AND (student_user_id = ? OR LOWER(student_username) = ?)
          LIMIT 1
        `).get(sId, stUserId, stUsername);

        if (!mem) {
          const memId = 'ssm-' + crypto.randomBytes(8).toString('hex');
          db.prepare(`
            INSERT OR IGNORE INTO school_student_memberships (
              id, school_id, student_user_id, student_username, student_name,
              student_email, grade, status, enrolled_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
          `).run(memId, sId, stUserId, stUsername, stName, stEmail, stGrade, nowIso, nowIso);
          mem = db.prepare(`
            SELECT id FROM school_student_memberships
            WHERE school_id = ? AND student_user_id = ? AND status = 'active'
            LIMIT 1
          `).get(sId, stUserId);
        }

        if (mem) {
          try {
            db.prepare(`
              INSERT OR IGNORE INTO school_class_enrolments (
                id, school_id, class_id, class_name, subject, grade,
                teacher_user_id, teacher_username, student_user_id, student_username,
                school_membership_id, status, enrolled_at, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
            `).run(
              'sce-' + crypto.randomBytes(8).toString('hex'),
              sId,
              cId,
              cls.name || cId,
              cls.subject || 'General CBC',
              cls.grade || stGrade,
              cls.teacherId || null,
              (tObj && tObj.username) ? String(tObj.username).toLowerCase() : null,
              stUserId,
              stUsername,
              mem.id,
              nowIso,
              nowIso
            );
          } catch (_) {}
        }
      }
    }

    db.prepare(`
      INSERT OR REPLACE INTO schema_meta (key, value, updated_at)
      VALUES ('school_system_v2_migrated', 'true', ?)
    `).run(nowIso);
  });
}

module.exports = {
  SQLITE_DB_PATH,
  TRIAL_DURATION_MS,
  VERIFICATION_CODE_TTL_MS,
  getDb,
  runTransaction,
  sha256Short,
  normPromptBasic,
  recordAuditEvent,
  getRecentAuditEvents,
  // History
  recordQuestionExposuresBatch,
  getStudentQuestionHistory,
  getStudentHistorySignatureSets,
  countStudentHistory,
  purgeStudentHistoryForTesting,
  // Locks
  getDailyLock,
  getAllDailyLocks,
  upsertDailyLockAtomic,
  shiftDailyLockForTesting,
  deleteDailyLockForTesting,
  // Assessment Sessions & Recovery
  getActiveSession,
  getLatestSession,
  getSessionById,
  createOrResumeSession,
  saveSessionProgress,
  completeSessionAtomic,
  deleteSessionsForTesting,
  // XP Idempotency
  recordXpAtomic,
  getStudentLedgerXpTotal,
  deleteXpLedgerForTesting,
  // Real Lesson Progress, Competency Mastery & Merged Study Time
  recordLessonCompletion,
  getStudentLessonProgress,
  recordCompetencyMastery,
  getStudentCompetencyMastery,
  recordActiveStudyInterval,
  getMergedStudyMinutes,
  getStudentAssessmentPerformanceBySubject,
  purgeStudentLearningRecordsForTesting,
  // Email Verification, Global Unique Email/Username, Legal Consents & 3-Day (72h) Trial Lifecycle
  normalizeEmailAddr,
  normalizeUsername,
  syncIdentityRegistries,
  purgeExpiredPendingRegistrations,
  isEmailRegisteredInSqlite,
  isUsernameRegisteredInSqlite,
  registerEmailAtomic,
  reserveIdentityAtomic,
  recordLegalConsent,
  getUserLegalConsents,
  deleteRegisteredEmailForTesting,
  createOrReplacePendingRegistration,
  getPendingRegistrationByEmail,
  resendPendingRegistrationCode,
  verifyAndConsumePendingRegistration,
  expirePendingRegistrationForTesting,
  upsertUserSubscription,
  getUserSubscription,
  cancelUserSubscriptionAtomic,
  reactivateUserSubscriptionAtomic,
  markTrialReminder24hSent,
  listTrialsNeeding24hReminder,
  listExpiredActiveTrials,
  markTrialExpiredAtomic,
  shiftTrialExpiryForTesting,
  // Monitoring
  insertMonitoringEvent,
  queryMonitoringEvents,
  getMonitoringSummary,
  // Outbox, Payments, Safeguarding & Privacy Data Requests
  enqueueEmailOutboxSql,
  getEmailOutboxSqlById,
  listPendingEmailOutboxSql,
  updateEmailOutboxSqlAttempt,
  getEmailOutboxStatsSql,
  upsertPaymentTransactionSql,
  getUserPaymentTransactionsSql,
  processPaymentWebhookEventAtomic,
  createSafeguardingReportSql,
  listSafeguardingReportsSql,
  resolveSafeguardingReportSql,
  createUserDataRequestSql,
  listUserDataRequestsSql,
  reviewUserDataRequestSql,
  // Persistent Teacher Question History (Phase 3.3)
  getTeacherQuestionHistorySql,
  recordTeacherQuestionHistoryBatchSql,
  // Request Idempotency Ledger
  getIdempotentResponse,
  saveIdempotentResponse,
  // School Registration, Subscription, Teacher Approval & Central Capacity System (V2)
  SCHOOL_TRIAL_DURATION_MS,
  SCHOOL_TERM_DURATION_MS,
  normalizeCodeStr,
  generateSecureSchoolCode,
  createSchoolAtomic,
  getSchoolById,
  getSchoolByHeadteacher,
  updateSchoolProfileSql,
  evaluateSchoolSubscriptionState,
  listAllSchoolsSql,
  shiftSchoolTrialExpiryForTesting,
  listSchoolsNeedingTrialReminder24h,
  markSchoolTrialReminderSent,
  markSchoolTrialExpiredEmailSent,
  getActiveSchoolConnectionCode,
  generateSchoolConnectionCodeAtomic,
  revokeSchoolConnectionCodeAtomic,
  verifySchoolConnectionCodeSql,
  submitTeacherSchoolRequestAtomic,
  getTeacherSchoolMembership,
  isTeacherApprovedForSchool,
  listSchoolTeacherMemberships,
  approveTeacherRequestAtomic,
  rejectTeacherRequestAtomic,
  removeTeacherFromSchoolAtomic,
  getSchoolCapacityStats,
  enrolStudentInSchoolClassAtomic,
  removeStudentFromClassSql,
  transferStudentClassAtomic,
  removeStudentFromSchoolAtomic,
  listSchoolStudentsPaginated,
  getStudentSchoolMemberships,
  upgradeSchoolCapacityOnTrialAtomic,
  createSchoolPaymentTransactionAtomic,
  processSchoolPaymentWebhookAtomic,
  listSchoolPaymentTransactions,
  getSchoolPaymentTransactionById,
  listSchoolSubscriptionHistory,
  // Maintenance
  verifyIntegrity,
  getStats,
  createBackup,
  closeDbForTesting,
  registerResetListener,
  closeAndReset,
  getTotalWriteChanges,
  setSchemaMeta,
  getSchemaMeta,
  rollbackPendingRegistrationById
};
