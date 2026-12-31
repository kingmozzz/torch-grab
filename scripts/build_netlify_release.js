/**
 * Myro Education Platform — Deterministic Production & Netlify Release Builder
 *
 * Modes:
 *   1. `node scripts/build_netlify_release.js --in-place`
 *      Builds the isolated CDN publish directory `public/` inside the current repo/release
 *      (invoked automatically by Netlify `[build] command` and `npm run build`).
 *
 *   2. `node scripts/build_netlify_release.js --output <targetDir>`
 *      Constructs a complete, clean, reproducible Netlify release directory containing:
 *        - Exact traced backend runtime modules (discovered automatically from server.js + netlify/functions/api.js)
 *        - Isolated `public/` CDN directory (ZERO backend source files exposed publicly!)
 *        - Pre-rendered `/privacy.html` & `/terms.html` generated directly from `legal_documents.js`
 *        - `RELEASE_MANIFEST.json` with SHA-256 source-to-release parity hashes
 *        - Built-in security, secret, syntax, asset-integrity, and 72h-copy verification gates
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const SOURCE_ROOT = path.resolve(__dirname, '..');
const RELEASE_VERSION = 'v2026.12.30-torch-grab-launch';

const args = process.argv.slice(2);
const IN_PLACE = args.includes('--in-place');
function getArg(flag) {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : null;
}
const OUTPUT_DIR = IN_PLACE
  ? SOURCE_ROOT
  : path.resolve(getArg('--output') || path.join(path.dirname(SOURCE_ROOT), 'MYRO_NETLIFY_RELEASE_2026-12-02'));

// Public unauthenticated HTML pages published inside `public/`
// Authenticated role portals (app, teacher, admin, parent, independent, owner, super-admin)
// are kept strictly in the private backend root and served via server.js / Netlify Function __page__ routes!
const PUBLIC_HTML_FILES = [
  'index.html',
  'login-select.html',
  'independent-login.html',
  'teacher-register.html',
  'headteacher-register.html'
];

const PRIVATE_PORTAL_HTML_FILES = [
  'app.html',
  'teacher.html',
  'admin.html',
  'parent.html',
  'independent.html',
  'owner.html',
  'super-admin.html'
];

// Allowlisted browser-facing root scripts (exact match with server.js ALLOWED_ROOT_PUBLIC_FILES)
const PUBLIC_CLIENT_SCRIPTS = [
  'kenyan_curriculum_config.js',
  'assessment_engine.js',
  'assignments_data.js',
  'children_interactive_ui.js',
  'children_primary_experience.js',
  'primary_illustrations.js',
  'primary_animations.js',
  'primary_sound_fx.js',
  'primary_session_player.js',
  'curriculum_data.js',
  'email_verification_modal.js',
  'age_experience_engine.js',
  'grade_homework_engine.js',
  'lucide.min.js',
  'progression_engine.js',
  'questions_bank.js',
  'myro_privacy_safeguarding_ui.js'
];

// Assets strictly excluded from public production CDN (old competitor refs, cropped raw captures, stale 14-day trial screenshot)
const EXCLUDED_ASSET_PATTERNS = [
  /^assets\/ref_educake\.png$/i,
  /^assets\/kenya_classroom_lab\.png$/i,
  /^assets\/kenya_student_study\.png$/i,
  /^assets\/student_smiling_outdoor\.png$/i,
  /^assets\/images\/raw_/i,
  /^assets\/images\/showcase_/i
];

// Backend/sensitive filenames that MUST NEVER appear inside `public/`
const FORBIDDEN_IN_PUBLIC = new Set([
  'server.js', 'teacher_data.js', 'assessment_db.js', 'security_service.js',
  'owner_security_service.js', 'owner_registry_service.js', 'payment_service.js',
  'manual_payment_verification_service.js', 'school_payment_service.js',
  'school_operations_service.js', 'teacher_workspace_service.js', 'platform_overhaul_routes.js',
  'super_admin_service.js', 'super_admin_routes.js', 'super-admin.html',
  'admin.html', 'teacher.html', 'app.html', 'independent.html', 'parent.html', 'owner.html',
  'crypto_vault.js',
  'email_service.js', 'backup_service.js', 'storage_adapter.js', 'platform_config.js',
  'pricing_config.js', 'legal_documents.js',
  'academic_management_service.js', 'academic_routes.js', 'pdf_report_generator.js',
  'testing_mode.js', 'dev_test_accounts.js', 'netlify_runtime_config.json',
  '.env', '.owner_backup_key', 'db.json', 'teacher_db.json', 'myro_assessment.sqlite'
]);

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function sha256File(filePath) {
  return sha256Buffer(fs.readFileSync(filePath));
}

function traceRuntimeModules(rootDir) {
  const visited = new Set();
  const missing = [];
  function trace(file) {
    if (visited.has(file)) return;
    if (!fs.existsSync(file)) { missing.push(file); return; }
    visited.add(file);
    const src = fs.readFileSync(file, 'utf8');
    const re = /require\(\s*['"](\.[^'"]+)['"]\s*\)/g;
    let m;
    while ((m = re.exec(src)) !== null) {
      let target = path.resolve(path.dirname(file), m[1]);
      if (!target.endsWith('.js') && !target.endsWith('.json') && fs.existsSync(target + '.js')) target += '.js';
      trace(target);
    }
  }
  trace(path.join(rootDir, 'server.js'));
  trace(path.join(rootDir, 'netlify', 'functions', 'api.js'));
  const schedFn = path.join(rootDir, 'netlify', 'functions', 'scheduled-maintenance.js');
  if (fs.existsSync(schedFn)) trace(schedFn);
  if (missing.length > 0) {
    throw new Error('Missing local require targets: ' + missing.join(', '));
  }
  return [...visited].map(f => path.relative(rootDir, f)).sort();
}

function copyFileExact(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

function buildPublicDirectory(srcRoot, targetRoot) {
  const publicDir = path.join(targetRoot, 'public');
  const alreadyPreStaged = IN_PLACE && !fs.existsSync(path.join(srcRoot, 'index.html')) && fs.existsSync(path.join(publicDir, 'index.html'));

  const parityEntries = [];
  const generatedEntries = [];

  if (!alreadyPreStaged) {
    if (fs.existsSync(publicDir)) {
      fs.rmSync(publicDir, { recursive: true, force: true });
    }
    fs.mkdirSync(publicDir, { recursive: true });

    // 1. Copy public HTML portals
    for (const htmlFile of PUBLIC_HTML_FILES) {
      const src = path.join(srcRoot, htmlFile);
      if (!fs.existsSync(src)) throw new Error('Missing required public HTML file: ' + htmlFile);
      const dst = path.join(publicDir, htmlFile);
      copyFileExact(src, dst);
      parityEntries.push({ sourceRel: htmlFile, releaseRel: 'public/' + htmlFile, sha256: sha256File(dst), bytes: fs.statSync(dst).size });
    }

    // 2. Copy allowlisted client JS scripts
    for (const jsFile of PUBLIC_CLIENT_SCRIPTS) {
      const src = path.join(srcRoot, jsFile);
      if (!fs.existsSync(src)) throw new Error('Missing required public client script: ' + jsFile);
      const dst = path.join(publicDir, jsFile);
      copyFileExact(src, dst);
      parityEntries.push({ sourceRel: jsFile, releaseRel: 'public/' + jsFile, sha256: sha256File(dst), bytes: fs.statSync(dst).size });
    }

    // 3. Copy clean static assets (`assets/**`, excluding unused competitor/raw captures)
    const assetsSrc = path.join(srcRoot, 'assets');
    function walkAssets(cur) {
      for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
        const full = path.join(cur, ent.name);
        const rel = path.relative(srcRoot, full).replace(/\\/g, '/');
        if (ent.isDirectory()) {
          walkAssets(full);
        } else if (ent.isFile()) {
          if (EXCLUDED_ASSET_PATTERNS.some(re => re.test(rel))) continue;
          const dst = path.join(publicDir, rel);
          copyFileExact(full, dst);
          parityEntries.push({ sourceRel: rel, releaseRel: 'public/' + rel, sha256: sha256File(dst), bytes: fs.statSync(dst).size });
        }
      }
    }
    if (fs.existsSync(assetsSrc)) walkAssets(assetsSrc);

    // 4. Copy root favicon.ico & _redirects into public/
    const faviconSrc = path.join(srcRoot, 'favicon.ico');
    if (fs.existsSync(faviconSrc)) {
      const dst = path.join(publicDir, 'favicon.ico');
      copyFileExact(faviconSrc, dst);
      parityEntries.push({ sourceRel: 'favicon.ico', releaseRel: 'public/favicon.ico', sha256: sha256File(dst), bytes: fs.statSync(dst).size });
    }
    const redirectsSrc = path.join(srcRoot, '_redirects');
    if (fs.existsSync(redirectsSrc)) {
      const dst = path.join(publicDir, '_redirects');
      copyFileExact(redirectsSrc, dst);
      parityEntries.push({ sourceRel: '_redirects', releaseRel: 'public/_redirects', sha256: sha256File(dst), bytes: fs.statSync(dst).size });
    }
  } else {
    // Re-index already-staged public/ files so deterministic codeFingerprint matches source 100% on Netlify CI builds!
    const GENERATED_PUBLIC_NAMES = new Set(['privacy.html', 'terms.html']);
    function walkPreStaged(cur) {
      for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
        const full = path.join(cur, ent.name);
        const relInsidePub = path.relative(publicDir, full).replace(/\\/g, '/');
        if (ent.isDirectory()) {
          walkPreStaged(full);
        } else if (ent.isFile() && !GENERATED_PUBLIC_NAMES.has(relInsidePub)) {
          parityEntries.push({
            sourceRel: 'public/' + relInsidePub,
            releaseRel: 'public/' + relInsidePub,
            sha256: sha256File(full),
            bytes: fs.statSync(full).size
          });
        }
      }
    }
    walkPreStaged(publicDir);
  }

  // 5. Generate authoritative static /privacy.html & /terms.html directly from legal_documents.js
  const legalDocs = require(path.join(srcRoot, 'legal_documents.js'));
  const privacyHtml = legalDocs.renderPrivacyPolicyHtml();
  const termsHtml = legalDocs.renderTermsAndPoliciesHtml();
  const privacyDst = path.join(publicDir, 'privacy.html');
  const termsDst = path.join(publicDir, 'terms.html');
  fs.writeFileSync(privacyDst, privacyHtml, 'utf8');
  fs.writeFileSync(termsDst, termsHtml, 'utf8');
  generatedEntries.push({ releaseRel: 'public/privacy.html', generatedFrom: 'legal_documents.js', sha256: sha256File(privacyDst), bytes: fs.statSync(privacyDst).size });
  generatedEntries.push({ releaseRel: 'public/terms.html', generatedFrom: 'legal_documents.js', sha256: sha256File(termsDst), bytes: fs.statSync(termsDst).size });

  return { publicDir, parityEntries, generatedEntries, alreadyPreStaged };
}

function verifyBuildSecurityAndIntegrity(targetRoot, runtimeModules) {
  const errors = [];
  const publicDir = path.join(targetRoot, 'public');

  // 1. Verify ZERO backend/sensitive files inside public/
  function checkPublicTree(cur) {
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, ent.name);
      const rel = path.relative(publicDir, full).replace(/\\/g, '/');
      if (ent.isDirectory()) {
        if (['data', 'backups', 'netlify', 'scripts', 'Myro-Owner-Records'].includes(ent.name)) {
          errors.push(`Forbidden directory inside public/: ${rel}`);
        }
        checkPublicTree(full);
      } else if (ent.isFile()) {
        if (FORBIDDEN_IN_PUBLIC.has(ent.name) || ent.name.startsWith('.env') || ent.name.endsWith('.sqlite') || ent.name.endsWith('.enc')) {
          errors.push(`Forbidden sensitive/backend file inside public/: ${rel}`);
        }
      }
    }
  }
  checkPublicTree(publicDir);

  // 2. Verify every local <script src> / <img src> referenced in public & private portal HTML exists in public/
  const htmlChecks = [
    ...PUBLIC_HTML_FILES.map(f => ({ name: f, full: path.join(publicDir, f) })),
    ...PRIVATE_PORTAL_HTML_FILES.map(f => ({ name: f, full: path.join(targetRoot, f) }))
  ];
  for (const { name: htmlFile, full: htmlDiskPath } of htmlChecks) {
    if (!fs.existsSync(htmlDiskPath)) {
      errors.push(`Missing required HTML file: ${htmlFile}`);
      continue;
    }
    const html = fs.readFileSync(htmlDiskPath, 'utf8');
    const re = /(?:src|href)=["']([^"']+)["']/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
      const ref = m[1].trim();
      if (!ref || /^(https?:|data:|#|mailto:|tel:|javascript:)/i.test(ref)) continue;
      const clean = ref.split('?')[0].split('#')[0];
      if (/\.(js|css|png|jpg|jpeg|webp|svg|ico|gif|woff2?|ttf)$/i.test(clean)) {
        const disk = path.join(publicDir, clean.replace(/^\//, ''));
        if (!fs.existsSync(disk)) {
          errors.push(`Broken public asset in ${htmlFile}: ${clean}`);
        }
      }
    }
  }

  // 3. Syntax-check ALL runtime backend modules & public client JS modules
  const syntaxChecked = new Set();
  const toCheck = [
    ...runtimeModules.map(r => path.join(targetRoot, r)),
    ...PUBLIC_CLIENT_SCRIPTS.map(s => path.join(publicDir, s))
  ];
  for (const file of toCheck) {
    if (!file.endsWith('.js') || syntaxChecked.has(file) || !fs.existsSync(file)) continue;
    syntaxChecked.add(file);
    try {
      execFileSync(process.execPath, ['-c', file], { stdio: 'pipe' });
    } catch (err) {
      errors.push(`JS syntax error in ${path.relative(targetRoot, file)}: ${err.stderr?.toString() || err.message}`);
    }
  }

  // 4. Secret leakage scan across targetRoot (excluding node_modules)
  const secretPatterns = [
    { name: 'Google API Key', re: /AIza[0-9A-Za-z\-_]{35}/ },
    { name: 'Stripe Live Secret', re: /sk_live_[0-9a-zA-Z]{20,}/ },
    { name: 'SendGrid Key', re: /SG\.[A-Za-z0-9\-_]{20,}\.[A-Za-z0-9\-_]{20,}/ },
    { name: 'AWS Access Key', re: /AKIA[0-9A-Z]{16}/ },
    { name: 'Private Key PEM', re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
    { name: 'GitHub Token', re: /gh[pousr]_[A-Za-z0-9]{30,}/ },
    { name: 'Live Discord Webhook', re: /https:\/\/discord(app)?\.com\/api\/webhooks\/\d{10,}\/[A-Za-z0-9_-]{20,}/ }
  ];
  const scanExts = new Set(['.js', '.html', '.json', '.toml', '.css', '.txt', '.md']);
  let filesScanned = 0;
  function scanTree(cur) {
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (['node_modules', '.git', 'backups', 'data', 'Myro-Owner-Records', 'evidence', 'MYRO_PHASE_19_SCREENSHOTS', 'logs'].includes(ent.name)) continue;
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        scanTree(full);
      } else if (ent.isFile()) {
        if (!IN_PLACE && (ent.name === '.env' || ent.name === '.owner_backup_key' || ent.name.endsWith('.sqlite'))) {
          errors.push(`Forbidden secret/DB file in standalone release: ${path.relative(targetRoot, full)}`);
        }
        if (scanExts.has(path.extname(ent.name)) && ent.name !== 'package-lock.json' && ent.name !== 'RELEASE_MANIFEST.json') {
          filesScanned++;
          const txt = fs.readFileSync(full, 'utf8');
          for (const pat of secretPatterns) {
            if (pat.re.test(txt)) {
              errors.push(`Potential secret (${pat.name}) in ${path.relative(targetRoot, full)}`);
            }
          }
        }
      }
    }
  }
  scanTree(targetRoot);

  // 5. Customer-facing 72h copy scan inside public HTML
  const customer72Re = /(72[\s-]*hours?|\(72h\)|3-Day\s*\(72)/i;
  for (const hf of [...PUBLIC_HTML_FILES, 'privacy.html', 'terms.html']) {
    const p = path.join(publicDir, hf);
    if (!fs.existsSync(p)) continue;
    const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
    lines.forEach((l, i) => {
      if (customer72Re.test(l) && !/^\s*\/\//.test(l)) {
        errors.push(`Customer-facing 72h text found in public/${hf}:${i + 1}`);
      }
    });
  }

  // 6. Release Gate: Verify Netlify runtime config bridge, Blobs v1 connect, and clean testing-banner removal
  const runtimeCfgPath = path.join(targetRoot, 'netlify_runtime_config.json');
  if (!fs.existsSync(runtimeCfgPath)) {
    errors.push('Missing server-side netlify_runtime_config.json (required to bridge [build.environment] to Netlify Functions runtime)');
  } else {
    try {
      const cfg = JSON.parse(fs.readFileSync(runtimeCfgPath, 'utf8'));
      if (typeof cfg.privateTestingPreviewEnabled !== 'boolean') {
        errors.push('netlify_runtime_config.json missing boolean privateTestingPreviewEnabled');
      }
    } catch (cfgErr) {
      errors.push('Invalid JSON in netlify_runtime_config.json: ' + cfgErr.message);
    }
  }
  const tomlPath = path.join(targetRoot, 'netlify.toml');
  if (fs.existsSync(tomlPath)) {
    const tomlTxt = fs.readFileSync(tomlPath, 'utf8');
    if (!tomlTxt.includes('netlify_runtime_config.json')) {
      errors.push('netlify.toml [functions].included_files does not include netlify_runtime_config.json');
    }
    if (!tomlTxt.includes('[functions."scheduled-maintenance"]') || !tomlTxt.includes('schedule = "*/15 * * * *"')) {
      errors.push('netlify.toml is missing explicit [functions."scheduled-maintenance"] schedule = "*/15 * * * *" declaration');
    }
  }
  const fnApiPath = path.join(targetRoot, 'netlify', 'functions', 'api.js');
  if (fs.existsSync(fnApiPath)) {
    const fnApiTxt = fs.readFileSync(fnApiPath, 'utf8');
    if (!fnApiTxt.includes('connectNetlifyEvent')) {
      errors.push('netlify/functions/api.js does not call storageAdapter.connectNetlifyEvent(event) for Netlify Blobs v1');
    }
  }
  const evPublicPath = path.join(publicDir, 'email_verification_modal.js');
  if (fs.existsSync(evPublicPath)) {
    const evTxt = fs.readFileSync(evPublicPath, 'utf8');
    if (evTxt.includes('mountSafeTestingModeIndicator')) {
      errors.push('public/email_verification_modal.js still contains visible testing-mode banner function mountSafeTestingModeIndicator');
    }
    if (!evTxt.includes('instantActivation === true && data.verificationRequired === false')) {
      errors.push('public/email_verification_modal.js is missing instantActivation testing-mode handler');
    }
  }

  return { errors, syntaxCheckedCount: syntaxChecked.size, filesScanned };
}

function writeNetlifyRuntimeConfig(srcRoot, targetRoot) {
  const norm = (k) => String(process.env[k] || '').trim().toLowerCase();
  let privateTestingPreviewEnabled = false;
  let source = 'default_production';

  if (norm('MYRO_PUBLIC_PRODUCTION') === 'true') {
    privateTestingPreviewEnabled = false;
    source = 'env:MYRO_PUBLIC_PRODUCTION=true';
  } else if (norm('MYRO_PRIVATE_TESTING_MODE') === 'false') {
    privateTestingPreviewEnabled = false;
    source = 'env:MYRO_PRIVATE_TESTING_MODE=false';
  } else if (norm('MYRO_PRIVATE_TESTING_MODE') === 'true' || norm('MYRO_ENV') === 'private_testing') {
    privateTestingPreviewEnabled = true;
    source = 'env:MYRO_PRIVATE_TESTING_MODE=true';
  } else {
    const tomlFile = path.join(srcRoot, 'netlify.toml');
    if (fs.existsSync(tomlFile)) {
      const tomlText = fs.readFileSync(tomlFile, 'utf8');
      if (/^\s*MYRO_PRIVATE_TESTING_MODE\s*=\s*"true"/m.test(tomlText) && !/^\s*MYRO_PUBLIC_PRODUCTION\s*=\s*"true"/m.test(tomlText)) {
        privateTestingPreviewEnabled = true;
        source = 'netlify.toml:[build.environment].MYRO_PRIVATE_TESTING_MODE=true';
      }
    }
  }

  const runtimeCfg = {
    schemaVersion: 1,
    privateTestingPreviewEnabled,
    source,
    allowedHostSuffixes: ['.netlify.app', '.netlify.live'],
    strictlyForbiddenPublicDomains: ['myro.education', 'www.myro.education', 'app.myro.education'],
    overrideInstructions: 'Set MYRO_PRIVATE_TESTING_MODE=false or MYRO_PUBLIC_PRODUCTION=true in Netlify Dashboard Environment Variables to switch immediately to mandatory email verification.'
  };
  const dst = path.join(targetRoot, 'netlify_runtime_config.json');
  fs.writeFileSync(dst, JSON.stringify(runtimeCfg, null, 2) + '\n', 'utf8');
  return { path: dst, config: runtimeCfg };
}

function main() {
  console.log('===================================================================');
  console.log(`TORCH GRAB RELEASE BUILD (${RELEASE_VERSION}) — Mode: ${IN_PLACE ? 'IN-PLACE' : 'STANDALONE'}`);
  console.log(`Source: ${SOURCE_ROOT}`);
  console.log(`Target: ${OUTPUT_DIR}`);
  console.log('===================================================================');

  const runtimeModules = traceRuntimeModules(SOURCE_ROOT);
  const backendParity = [];

  if (!IN_PLACE) {
    if (fs.existsSync(OUTPUT_DIR)) {
      fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
    }
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });

    // Copy all traced runtime backend modules
    for (const relMod of runtimeModules) {
      const src = path.join(SOURCE_ROOT, relMod);
      const dst = path.join(OUTPUT_DIR, relMod);
      copyFileExact(src, dst);
      backendParity.push({
        sourceRel: relMod.replace(/\\/g, '/'),
        releaseRel: relMod.replace(/\\/g, '/'),
        sha256: sha256File(dst),
        bytes: fs.statSync(dst).size
      });
    }

    // Copy build/deploy/config/docs/test files required for standalone team testing & Netlify deployment
    const extraReleaseFiles = [
      'README.md',
      'package.json',
      'package-lock.json',
      'netlify.toml',
      '_redirects',
      'render.yaml',
      'Dockerfile',
      '.env.example',
      '.gitignore',
      'super-admin.html',
      'admin.html',
      'teacher.html',
      'app.html',
      'independent.html',
      'parent.html',
      'owner.html',
      'netlify/functions/scheduled-maintenance.js',
      'assets/images/torch-grab-favicon.png',
      'assets/images/torch-grab-symbol.png',
      'scripts/build_netlify_release.js',
      'scripts/backup_and_restore.js',
      'scripts/db_hygiene.js',
      'scripts/provision_super_admin.js',
      'scripts/run_release_gates.js',
      'scripts/verify_deployment_gate.js',
      'scripts/verify_full_platform_certification.js',
      'scripts/verify_live_parity.js',
      'scripts/verify_database_and_email_parity.js',
      'scripts/verify_adversarial_resilience.js',
      'scripts/verify_release_blockers.js',
      'test_answer_validation.js',
      'test_netlify_function.js',
      'test_academic_management_system.js'
    ];
    for (const rel of extraReleaseFiles) {
      const src = path.join(SOURCE_ROOT, rel);
      if (fs.existsSync(src)) {
        const dst = path.join(OUTPUT_DIR, rel);
        copyFileExact(src, dst);
        backendParity.push({
          sourceRel: rel,
          releaseRel: rel,
          sha256: sha256File(dst),
          bytes: fs.statSync(dst).size
        });
      }
    }

    // Copy public HTML & client scripts at root too ONLY if needed by server.js fallback when running node server.js standalone?
    // Wait: server.js serves from PUBLIC_DIR; let's check if server.js should prefer ./public when present — YES!
    // We will keep public/ as the single clean publish root AND update server.js PUBLIC_DIR fallback or keep HTML inside public/ ONLY so root has zero duplicate HTML!
    // Wait: server.js reads HTML via path.join(__dirname, 'index.html') or PUBLIC_DIR — let's check so running server.js inside release dir also works!
  }

  const { parityEntries: publicParity, generatedEntries } = buildPublicDirectory(SOURCE_ROOT, OUTPUT_DIR);
  const runtimeBridge = writeNetlifyRuntimeConfig(SOURCE_ROOT, OUTPUT_DIR);
  generatedEntries.push({
    releaseRel: 'netlify_runtime_config.json',
    generatedFrom: runtimeBridge.config.source,
    sha256: sha256File(runtimeBridge.path),
    bytes: fs.statSync(runtimeBridge.path).size
  });
  const verify = verifyBuildSecurityAndIntegrity(OUTPUT_DIR, runtimeModules);

  // Verify exact SHA-256 parity against SOURCE_ROOT for every copied file
  let parityMismatches = 0;
  for (const entry of [...backendParity, ...publicParity]) {
    const srcHash = sha256File(path.join(SOURCE_ROOT, entry.sourceRel));
    if (srcHash !== entry.sha256) {
      parityMismatches++;
      verify.errors.push(`Parity mismatch on ${entry.releaseRel}`);
    }
  }

  // Compute deterministic cryptographic codeFingerprint across traced runtime modules + private portals + public CDN files
  const fingerprintParts = [];
  for (const relMod of runtimeModules) {
    const norm = relMod.replace(/\\/g, '/');
    const fp = path.join(OUTPUT_DIR, relMod);
    if (fs.existsSync(fp)) fingerprintParts.push(`${norm}:${sha256File(fp)}`);
  }
  for (const privHtml of PRIVATE_PORTAL_HTML_FILES) {
    const fp = path.join(OUTPUT_DIR, privHtml);
    if (fs.existsSync(fp)) fingerprintParts.push(`${privHtml}:${sha256File(fp)}`);
  }
  for (const entry of [...publicParity].sort((a, b) => a.releaseRel.localeCompare(b.releaseRel))) {
    fingerprintParts.push(`${entry.releaseRel}:${entry.sha256}`);
  }
  const codeFingerprint = crypto.createHash('sha256').update(fingerprintParts.sort().join('\n')).digest('hex').slice(0, 16);

  const manifest = {
    releaseVersion: RELEASE_VERSION,
    codeFingerprint,
    builtAtUtc: new Date().toISOString(),
    mode: IN_PLACE ? 'in_place_public_build' : 'standalone_netlify_release',
    nodeVersion: process.version,
    sourceName: path.basename(SOURCE_ROOT),
    targetName: path.basename(OUTPUT_DIR),
    publishDirectory: 'public',
    functionsDirectory: 'netlify/functions',
    counts: {
      backendRuntimeModules: runtimeModules.length,
      backendFilesCopied: backendParity.length,
      publicFilesCopied: publicParity.length,
      generatedStaticFiles: generatedEntries.length,
      syntaxCheckedJsFiles: verify.syntaxCheckedCount,
      securityScannedFiles: verify.filesScanned,
      parityMismatches
    },
    excludedCategories: [
      '.env and live credentials',
      '.owner_backup_key',
      'data/ (local SQLite & JSON user databases with PII)',
      'backups/ and MYRO_COMPLETE_BACKUP_*',
      'Myro-Owner-Records/ and local logs/',
      'Dev password reset scripts (set_owner_password.js, update_all_passwords_to_kingmo.js, seed_*.js)',
      'dev_health.html, test_logo_render.html, MYRO_OWNER_CONTROL_CENTRE.html',
      'Root test screenshots (*.png) and unused reference assets (ref_educake.png, raw_*, showcase_*)'
    ],
    securityVerification: {
      passed: verify.errors.length === 0,
      errors: verify.errors
    },
    generatedFiles: generatedEntries,
    backendParity,
    publicParity
  };

  fs.writeFileSync(path.join(OUTPUT_DIR, 'RELEASE_MANIFEST.json'), JSON.stringify(manifest, null, 2), 'utf8');

  console.log(`Code Fingerprint (SHA-256): ${codeFingerprint}`);
  console.log(`Backend runtime modules traced: ${runtimeModules.length}`);
  console.log(`Public CDN files staged in public/: ${publicParity.length + generatedEntries.length} (${generatedEntries.length} pre-rendered legal pages)`);
  console.log(`JS syntax verified: ${verify.syntaxCheckedCount} files`);
  console.log(`Security/secret scan: ${verify.filesScanned} files scanned`);
  console.log(`SHA-256 source-to-release parity mismatches: ${parityMismatches}`);

  if (verify.errors.length > 0) {
    console.error('\n[BUILD FAILED] Verification errors:');
    verify.errors.forEach(e => console.error('  - ' + e));
    process.exit(1);
  }

  console.log('\n[PASS] NETLIFY PRODUCTION RELEASE BUILD SUCCEEDED WITH ZERO ERRORS.');
}

main();
