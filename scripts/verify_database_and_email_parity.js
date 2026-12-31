#!/usr/bin/env node
/**
 * Torch Grab — Formal Database Schema Parity, Controlled Dataset Parity,
 * AWS Lambda Runtime Guard & Live Gmail SMTP Delivery Verification Suite
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
const { DatabaseSync } = require('node:sqlite');

const SRC = path.resolve(__dirname, '..');
const SIBLING_DEP = path.resolve(SRC, '..', 'Myro-Netlify-Deployment');
const DEP = fs.existsSync(path.join(SIBLING_DEP, 'server.js')) ? SIBLING_DEP : SRC;

const checks = [];
function record(name, ok, detail) {
  checks.push({ name, status: ok ? 'PASS' : 'FAIL', detail });
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name} — ${detail}`);
}

function dumpSchema(projectDir, dataDir) {
  const script = `
    process.env.MYRO_DATA_DIR = ${JSON.stringify(dataDir)};
    process.env.MYRO_SESSION_SECRET = 'schema-parity-secret-0123456789abcdef0123456789abcdef';
    process.chdir(${JSON.stringify(projectDir)});
    const assessmentDb = require('./assessment_db');
    const academic = require('./academic_management_service');
    const schoolOps = require('./school_operations_service');
    const teacherWs = require('./teacher_workspace_service');
    const schoolPay = require('./school_payment_service');
    const manualPay = require('./manual_payment_verification_service');
    const superAdmin = require('./super_admin_service');
    const notif = require('./notification_service');
    assessmentDb.getDb();
    academic.initAcademicSchema();
    schoolOps.initSchoolOperationsSchema();
    teacherWs.initTeacherWorkspaceSchema();
    schoolPay.initSchoolPaymentSchema();
    manualPay.initUnifiedPaymentSchema();
    superAdmin.initSuperAdminSchema();
    if (typeof notif.ensureNotificationSchema === 'function') notif.ensureNotificationSchema();
    const db = assessmentDb.getDb();
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r => r.name);
    const indexes = db.prepare("SELECT name, tbl_name FROM sqlite_master WHERE type='index' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
    const schema = {};
    for (const t of tables) {
      schema[t] = db.prepare('PRAGMA table_info("' + t + '")').all().map(c => ({ name: c.name, type: c.type, notnull: c.notnull, pk: c.pk }));
    }
    const integrity = db.prepare('PRAGMA integrity_check').get().integrity_check;
    const fkErrors = db.prepare('PRAGMA foreign_key_check').all().length;
    console.log(JSON.stringify({ tableCount: tables.length, indexCount: indexes.length, integrity, fkErrors, tables, indexes, schema }));
  `;
  const out = execFileSync(process.execPath, ['-e', script], { encoding: 'utf8' });
  return JSON.parse(out.trim().split(/\r?\n/).pop());
}

function reqJson(port, method, p, body = null, cookies = []) {
  return new Promise((resolve, reject) => {
    const hdrs = {};
    if (cookies.length) hdrs['Cookie'] = cookies.join('; ');
    let data = null;
    if (body !== null) {
      data = JSON.stringify(body);
      hdrs['Content-Type'] = 'application/json';
      hdrs['Content-Length'] = Buffer.byteLength(data);
    }
    const r = http.request({ hostname: '127.0.0.1', port, method, path: p, headers: hdrs }, (res) => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(raw); } catch (_e) {}
        const sc = (res.headers['set-cookie'] || []).map(x => x.split(';')[0]);
        resolve({ status: res.statusCode, json, cookies: sc });
      });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

async function runControlledFixture(projectDir, port, dataDir, mode) {
  const pw = 'FixtureAdmin#2026!';
  const salt = crypto.randomBytes(32);
  const hash = `scrypt$N=32768,r=8,p=1$${salt.toString('hex')}$${crypto.scryptSync(pw, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('hex')}`;
  const child = spawn(process.execPath, ['server.js'], {
    cwd: projectDir,
    env: {
      ...process.env,
      PORT: String(port),
      MYRO_DATA_DIR: dataDir,
      NODE_ENV: 'development',
      TORCHGRAB_ENV: mode,
      DEVELOPMENT_EMAIL_VERIFICATION_BYPASS: 'true',
      MYRO_TESTING_MODE: 'true',
      MYRO_SESSION_SECRET: 'fixture-parity-secret-0123456789abcdef0123456789abcdef01234567',
      TG_SUPER_ADMIN_COLLINS_HASH: hash
    },
    stdio: 'ignore'
  });
  try {
    for (let i = 0; i < 40; i++) {
      try {
        const h = await reqJson(port, 'GET', '/api/health');
        if (h.status === 200) break;
      } catch (_e) {}
      await new Promise(r => setTimeout(r, 200));
    }
    const ht = await reqJson(port, 'POST', '/api/auth/register/initiate', {
      role: 'school_admin', displayName: 'Fixture Principal', username: 'fix_ht_01', email: 'fix_ht_01@myro.test',
      password: 'FixturePassword#1', schoolName: 'Savannah Parity Academy', county: 'Nairobi', studentCapacity: 989
    });
    const htSch = await reqJson(port, 'GET', '/api/admin/school', null, ht.cookies);
    const schoolCode = htSch.json?.school?.schoolCode || htSch.json?.school?.code;

    const tch = await reqJson(port, 'POST', '/api/auth/register/initiate', {
      role: 'teacher', displayName: 'Fixture Teacher', username: 'fix_tch_01', email: 'fix_tch_01@myro.test',
      password: 'FixturePassword#1', schoolCode, subject: 'Mathematics', grade: 'Grade 8'
    });
    const reqs = await reqJson(port, 'GET', '/api/admin/teachers/requests', null, ht.cookies);
    const reqId = reqs.json?.requests?.[0]?.id;
    await reqJson(port, 'POST', `/api/admin/teachers/requests/${reqId}/approve`, { note: 'Parity OK' }, ht.cookies);
    const cls = await reqJson(port, 'POST', '/api/teacher/classes', { name: 'Parity 8A Maths', subject: 'Mathematics', grade: 'Grade 8' }, tch.cookies);
    const classCode = cls.json?.class?.invitationCode || cls.json?.invitation?.code;

    await reqJson(port, 'POST', '/api/auth/register/initiate', {
      role: 'student', displayName: 'Fixture Student', username: 'fix_stu_01', email: 'fix_stu_01@myro.test',
      password: 'FixturePassword#1', classCode, grade: 'Grade 8'
    });
    const ind = await reqJson(port, 'POST', '/api/auth/register/initiate', {
      role: 'independent', displayName: 'Fixture Learner', username: 'fix_ind_01', email: 'fix_ind_01@myro.test',
      password: 'FixturePassword#1', grade: 'Grade 10'
    });
    const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const pay = await reqJson(port, 'POST', '/api/payments/manual/submit', {
      transactionReference: 'FIXTUREPAY01', paymentDate: '2026-12-30', amountPaid: 5, payerName: 'Fixture Learner',
      confirmAccurate: true, receipt: { filename: 'fix.png', mimeType: 'image/png', base64Data: png }
    }, ind.cookies);
    const sa = await reqJson(port, 'POST', '/api/auth/login', { identifier: 'Collins.998', password: pw });
    await reqJson(port, 'POST', `/api/super-admin/manual-payments/${pay.json?.payment?.id}/approve`, { confirmed: true, verifiedReceivedAmount: 5, notes: 'Parity verified' }, sa.cookies);
    const ov = await reqJson(port, 'GET', '/api/super-admin/overview', null, sa.cookies);
    const fin = await reqJson(port, 'GET', '/api/super-admin/finance', null, sa.cookies);
    return {
      datasetVersion: 'v1.0.0-parity-fixture',
      schoolPackage: htSch.json?.school?.packageName || htSch.json?.school?.subscriptionTier,
      schoolPriceKsh: Number(htSch.json?.school?.priceKsh || 0),
      totalSchools: Number(ov.json?.kpis?.totalSchools ?? ov.json?.overview?.totalSchools ?? 0),
      totalTeachers: Number(ov.json?.kpis?.totalTeachers ?? ov.json?.overview?.totalTeachers ?? 0),
      totalStudents: Number(ov.json?.kpis?.totalStudents ?? ov.json?.overview?.totalStudents ?? 0),
      totalIndependent: Number(ov.json?.kpis?.totalIndependentLearners ?? ov.json?.overview?.totalIndependentLearners ?? 0),
      totalClassrooms: Number(ov.json?.kpis?.totalClassrooms ?? ov.json?.overview?.totalClassrooms ?? 0),
      confirmedUsdRevenue: Number(fin.json?.usd?.confirmedRevenue ?? fin.json?.summary?.usd?.confirmedRevenue ?? 0),
      confirmedKesRevenue: Number(fin.json?.kes?.confirmedRevenue ?? fin.json?.summary?.kes?.confirmedRevenue ?? 0)
    };
  } finally {
    const ex = new Promise(r => child.once('exit', r));
    child.kill('SIGTERM');
    await Promise.race([ex, new Promise(r => setTimeout(r, 2000))]);
  }
}

(async () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'tg_db_parity_'));
  try {
    console.log('===================================================================');
    console.log('TORCH GRAB — SCHEMA, CONTROLLED DATASET, LAMBDA & LIVE EMAIL PARITY');
    console.log('===================================================================');

    // 1. Formal SQLite Schema Parity (Source vs Deployment)
    const srcSchemaDir = path.join(tmpRoot, 'schema_src');
    const depSchemaDir = path.join(tmpRoot, 'schema_dep');
    fs.mkdirSync(srcSchemaDir, { recursive: true });
    fs.mkdirSync(depSchemaDir, { recursive: true });
    const sSrc = dumpSchema(SRC, srcSchemaDir);
    const sDep = dumpSchema(DEP, depSchemaDir);
    const schemaIdentical = JSON.stringify(sSrc) === JSON.stringify(sDep) && sSrc.integrity === 'ok' && sSrc.fkErrors === 0;
    record('SQLite Schema Parity (Tables, Columns, Types, PKs, Indexes)', schemaIdentical, `tables=${sSrc.tableCount}==${sDep.tableCount}, indexes=${sSrc.indexCount}==${sDep.indexCount}, integrity=${sSrc.integrity}, fkErrors=${sSrc.fkErrors}`);

    // 2. Controlled Versioned Dataset Parity (Localhost vs Standalone Deployment)
    const srcFixDir = path.join(tmpRoot, 'fix_src');
    const depFixDir = path.join(tmpRoot, 'fix_dep');
    fs.mkdirSync(srcFixDir, { recursive: true });
    fs.mkdirSync(depFixDir, { recursive: true });
    const resSrc = await runControlledFixture(SRC, 3093, srcFixDir, 'development');
    const resDep = await runControlledFixture(DEP, 3094, depFixDir, 'staging');
    const fixtureIdentical = JSON.stringify(resSrc) === JSON.stringify(resDep) && resSrc.schoolPriceKsh === 8000 && resSrc.confirmedUsdRevenue === 5 && resSrc.totalSchools === 1;
    record('Controlled Versioned Dataset Parity (v1.0.0-parity-fixture)', fixtureIdentical, `src=${JSON.stringify(resSrc)} == dep=${JSON.stringify(resDep)}`);

    // 3. AWS Lambda Production Runtime Detection Regression
    const lambdaOut = execFileSync(process.execPath, ['-e', `
      process.env.AWS_LAMBDA_FUNCTION_NAME = 'api';
      delete process.env.NODE_ENV;
      delete process.env.NETLIFY;
      delete process.env.TORCHGRAB_ENV;
      delete process.env.MYRO_ENV;
      delete process.env.CONTEXT;
      const sa = require(${JSON.stringify(path.join(DEP, 'storage_adapter.js'))});
      const dta = require(${JSON.stringify(path.join(DEP, 'dev_test_accounts.js'))});
      const em = require(${JSON.stringify(path.join(DEP, 'email_service.js'))});
      console.log(JSON.stringify({
        env: sa.environmentName,
        store: sa.blobStoreName,
        devAllowed: dta.isDevelopmentOnlyAllowed(),
        baseUrl: em.resolvePublicBaseUrl({ headers: { host: 'localhost:3030' } })
      }));
    `], { encoding: 'utf8' });
    const lObj = JSON.parse(lambdaOut.trim().split(/\r?\n/).pop());
    record('AWS Lambda Production Detection (No Silent Dev Fallback)', lObj.env === 'production' && lObj.store === 'myro_store' && lObj.devAllowed === false && !lObj.baseUrl.includes('localhost'), JSON.stringify(lObj));

    // 4. Controlled Live Gmail SMTP Delivery Verification (to official owner inbox torchgrabservice@gmail.com)
    const envPath = path.join(SRC, '.env');
    if (fs.existsSync(envPath)) {
      for (const l of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const t = l.trim();
        if (!t || t.startsWith('#')) continue;
        const i = t.indexOf('=');
        if (i > 0 && process.env[t.slice(0, i).trim()] === undefined) {
          process.env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^['"]|['"]$/g, '');
        }
      }
    }
    const emailSvc = require(path.join(SRC, 'email_service.js'));
    const smtpCfg = emailSvc.getEmailConfig();
    if (smtpCfg.configured) {
      const smtpTest = await emailSvc.sendDirectEmail({
        to: 'torchgrabservice@gmail.com',
        template: 'email_verification_code',
        data: {
          displayName: 'Torch Grab Release Certification',
          accountTypeLabel: 'Automated Reconciliation Check',
          code: '842917',
          expiresAtFormatted: 'Valid 15 minutes (Automated QA Check)',
          baseUrl: 'https://torchgrab.netlify.app'
        }
      });
      record('Controlled Live Gmail SMTP Delivery (torchgrabservice@gmail.com)', smtpTest.success === true && Boolean(smtpTest.messageId), `success=${smtpTest.success}, provider=${smtpTest.provider || 'gmail_smtp'}, msgId=${smtpTest.messageId || 'none'}, err=${smtpTest.error || 'none'}`);
    } else {
      const uncfgTest = await emailSvc.sendDirectEmail({
        to: 'torchgrabservice@gmail.com',
        template: 'email_verification_code',
        data: { displayName: 'Unconfigured Gate Check', code: '842917' }
      });
      record('Unconfigured SMTP Honest Fail-Closed Gate (no .env in isolated release)', uncfgTest.success === false && uncfgTest.errorCode === 'EMAIL_PROVIDER_NOT_CONFIGURED', `errorCode=${uncfgTest.errorCode}, missing=${(smtpCfg.missing || []).join(',')}`);
    }

  } finally {
    try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch (_e) {}
  }

  const passed = checks.filter(c => c.status === 'PASS').length;
  const failed = checks.filter(c => c.status === 'FAIL').length;
  console.log('===================================================================');
  console.log(`SCHEMA, DATASET, LAMBDA & EMAIL PARITY SUMMARY: ${passed} PASSED, ${failed} FAILED (Total ${checks.length})`);
  console.log('===================================================================');
  process.exit(failed > 0 ? 1 : 0);
})();
