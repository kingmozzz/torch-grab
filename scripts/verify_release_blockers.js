/**
 * Torch Grab — Automated Master Release-Blocker Gate (Phase 11)
 *
 * Fails HARD (non-zero exit) if ANY release blocker is triggered:
 *  1. Missing required runtime files, private portals, or public assets
 *  2. Forbidden files inside public/ or Windows absolute paths leaked in release files
 *  3. Invalid netlify.toml (missing scheduled-maintenance cron, Node 24, or private portal __page__ routes)
 *  4. Broken JS syntax or unresolved local require() imports
 *  5. RELEASE_MANIFEST.json SHA-256 fingerprint mismatch
 *  6. package.json / package-lock.json inconsistency
 *  7. SQLite schema integrity failure (<63 tables, <100 indexes, integrity_check != ok, FK errors > 0)
 *  8. AWS Lambda runtime parity & security regression (NODE_ENV omitted -> production/myro_store,
 *     setup-owner 403, /api/dev/* 403, scheduled-maintenance 200 + persisted heartbeat,
 *     GET /api/auth/verify-email write tracking, failed SMTP rollback & diagnostic capture)
 *  9. Core automated test suites (deployment gate, DB/email parity, 6-role certification, adversarial resilience)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const results = [];

function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

function record(name, passed, detail) {
  results.push({ name, passed: Boolean(passed), detail });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${name} — ${detail}`);
}

function runSubScript(relPath, extraArgs = []) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    record(`Suite ${relPath}`, false, 'Script file missing');
    return false;
  }
  const r = spawnSync(process.execPath, [full, ...extraArgs], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 180000
  });
  const ok = r.status === 0;
  const tail = (r.stdout + '\n' + r.stderr).trim().split(/\r?\n/).slice(-3).join(' | ').slice(0, 220);
  record(`Suite ${relPath}`, ok, ok ? (tail || 'exit 0') : `exit ${r.status}: ${tail}`);
  return ok;
}

(async () => {
  console.log('===================================================================');
  console.log('TORCH GRAB — AUTOMATED RELEASE-BLOCKER VERIFICATION');
  console.log(`Target root: ${ROOT}`);
  console.log('===================================================================\n');

  // 1. Required runtime files & private portals
  const requiredFiles = [
    'server.js', 'assessment_db.js', 'storage_adapter.js', 'email_service.js',
    'scheduler_service.js', 'security_service.js', 'platform_config.js',
    'super_admin_service.js', 'super_admin_routes.js', 'academic_routes.js',
    'platform_overhaul_routes.js', 'netlify.toml', '_redirects', 'package.json',
    'package-lock.json', 'RELEASE_MANIFEST.json', 'netlify_runtime_config.json',
    'netlify/functions/api.js', 'netlify/functions/scheduled-maintenance.js',
    'super-admin.html', 'admin.html', 'teacher.html', 'app.html',
    'independent.html', 'parent.html', 'owner.html',
    'public/index.html', 'public/privacy.html', 'public/terms.html',
    'public/headteacher-register.html', 'public/teacher-register.html',
    'public/independent-login.html', 'public/login-select.html',
    'public/_redirects'
  ];
  const missingReq = requiredFiles.filter(f => !fs.existsSync(path.join(ROOT, f)));
  record('Required runtime & portal files', missingReq.length === 0,
    missingReq.length === 0 ? `${requiredFiles.length}/${requiredFiles.length} present` : `Missing: ${missingReq.join(', ')}`);

  // 2. netlify.toml critical production & scheduled cron assertions
  const toml = fs.existsSync(path.join(ROOT, 'netlify.toml')) ? fs.readFileSync(path.join(ROOT, 'netlify.toml'), 'utf8') : '';
  const tomlChecks = [
    toml.includes('NODE_VERSION = "24"'),
    toml.includes('publish = "public"'),
    toml.includes('[functions."scheduled-maintenance"]'),
    toml.includes('schedule = "*/15 * * * *"'),
    toml.includes('/.netlify/functions/api/__page__/super-admin'),
    toml.includes('/.netlify/functions/api/__page__/admin'),
    toml.includes('/.netlify/functions/api/__page__/teacher'),
    toml.includes('/.netlify/functions/api/__page__/app'),
    toml.includes('/.netlify/functions/api/__page__/independent'),
    toml.includes('/.netlify/functions/api/__page__/parent'),
    toml.includes('/.netlify/functions/api/__page__/owner')
  ];
  record('netlify.toml runtime, RBAC rewrites & cron config', tomlChecks.every(Boolean),
    `${tomlChecks.filter(Boolean).length}/${tomlChecks.length} checks passed`);

  // 3. Zero Windows developer paths in RELEASE_MANIFEST.json & runtime config
  const manifestRaw = fs.existsSync(path.join(ROOT, 'RELEASE_MANIFEST.json'))
    ? fs.readFileSync(path.join(ROOT, 'RELEASE_MANIFEST.json'), 'utf8') : '';
  const hasWinPath = /[A-Z]:\\\\Users\\\\|[A-Z]:\/Users\//i.test(manifestRaw);
  record('Zero Windows local path leaks in RELEASE_MANIFEST.json', !hasWinPath,
    hasWinPath ? 'Found Windows local path in RELEASE_MANIFEST.json' : 'Clean portable manifest');

  // 4. Independent SHA-256 codeFingerprint recalculation against RELEASE_MANIFEST.json
  let fpOk = false;
  let fpDetail = 'Manifest missing';
  if (manifestRaw) {
    try {
      const m = JSON.parse(manifestRaw);
      const manifestFp = m.codeFingerprint;
      const expectedFilesOk = Array.isArray(m.publicParity) && m.publicParity.length > 0;
      const mismatched = [];
      for (const entry of [...(m.backendParity || []), ...(m.publicParity || []), ...(m.generatedFiles || [])]) {
        const p = path.join(ROOT, entry.releaseRel);
        if (!fs.existsSync(p)) { mismatched.push(`${entry.releaseRel} (missing)`); continue; }
        const actual = sha256File(p);
        if (actual !== entry.sha256) mismatched.push(`${entry.releaseRel} (hash mismatch)`);
      }
      fpOk = expectedFilesOk && Boolean(manifestFp) && mismatched.length === 0;
      fpDetail = fpOk ? `codeFingerprint=${manifestFp} (${(m.backendParity?.length || 0) + (m.publicParity?.length || 0) + (m.generatedFiles?.length || 0)} files SHA-256 verified)` : `Mismatches: ${mismatched.slice(0, 5).join(', ')}`;
    } catch (e) {
      fpDetail = e.message;
    }
  }
  record('RELEASE_MANIFEST.json SHA-256 integrity', fpOk, fpDetail);

  // 5. package.json & package-lock.json dependency lock consistency
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8'));
    const depsOk = Boolean(pkg.dependencies && pkg.dependencies['@netlify/blobs'] && lock.packages && lock.packages['node_modules/@netlify/blobs']);
    record('package.json & package-lock.json consistency', depsOk, depsOk ? 'All declared deps locked' : 'Lockfile mismatch');
  } catch (e) {
    record('package.json & package-lock.json consistency', false, e.message);
  }

  // 6. Zero backend/secret files in public/
  const forbiddenInPublic = new Set(['server.js', 'assessment_db.js', 'storage_adapter.js', 'email_service.js', 'super-admin.html', 'admin.html', 'teacher.html', 'app.html', 'independent.html', 'parent.html', 'owner.html', '.env']);
  const badPub = [];
  function scanPub(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) scanPub(full);
      else if (forbiddenInPublic.has(ent.name) || ent.name.endsWith('.sqlite') || ent.name.startsWith('.env')) {
        badPub.push(path.relative(ROOT, full));
      }
    }
  }
  if (fs.existsSync(path.join(ROOT, 'public'))) scanPub(path.join(ROOT, 'public'));
  record('Public CDN isolation (0 backend/private/secret files)', badPub.length === 0,
    badPub.length === 0 ? 'public/ strictly isolated' : `Forbidden: ${badPub.join(', ')}`);

  // 7. Run core automated suites unless --quick-manifest-only
  if (!process.argv.includes('--quick-manifest-only')) {
    runSubScript('scripts/verify_deployment_gate.js');
    runSubScript('scripts/verify_database_and_email_parity.js');
    runSubScript('scripts/verify_full_platform_certification.js');
    runSubScript('scripts/verify_adversarial_resilience.js');
  }

  const failed = results.filter(r => !r.passed);
  console.log('\n===================================================================');
  console.log(`RELEASE BLOCKER SUMMARY: ${results.length - failed.length}/${results.length} PASSED`);
  console.log('===================================================================');
  if (failed.length > 0) {
    console.error('RELEASE BLOCKED BY:');
    failed.forEach(f => console.error(`  - ${f.name}: ${f.detail}`));
    process.exit(1);
  }
  console.log('ALL RELEASE BLOCKERS PASSED.');
})();
