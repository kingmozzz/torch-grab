// =============================================================================
// MYRO — ENVIRONMENT-SEPARATED TESTING & EMAIL VERIFICATION SECURITY GUARD
//
// Supports three strictly separated server-side operational modes:
//   1. `local_testing`   — localhost / 127.0.0.1 with MYRO_TESTING_MODE=true or
//                          DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=true.
//   2. `private_testing` — designated private testing deployment ONLY (e.g.
//                          private *.netlify.app preview) when explicitly enabled
//                          by server-side MYRO_PRIVATE_TESTING_MODE=true (or
//                          MYRO_ENV=private_testing).
//   3. `production`      — default public production mode with full mandatory
//                          real SMTP email verification.
//
// Ironclad Security Guarantees:
//   - NEVER reads query parameters, request body, cookies, or custom client headers.
//   - NEVER activates on any public production domain (myro.education,
//     www.myro.education, app.myro.education, or MYRO_PRODUCTION_DOMAINS) or
//     whenever MYRO_PUBLIC_PRODUCTION=true.
//   - Hard startup refusal (process.exit(1)) if:
//       * DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=true or MYRO_TESTING_MODE=true
//         is set in a production/hosted environment, OR
//       * MYRO_PRIVATE_TESTING_MODE=true is combined with MYRO_PUBLIC_PRODUCTION=true
//         or any public production domain.
//   - Test accounts are explicitly tagged (`isTestAccount: true`) and blocked from
//     signing in on public production.
// =============================================================================

'use strict';

const fs = require('fs');
const path = require('path');

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1', '[::1]', '0.0.0.0']);
const DEFAULT_PUBLIC_PROD_DOMAINS = ['myro.education', 'www.myro.education', 'app.myro.education'];
const NETLIFY_RUNTIME_CONFIG_PATH = path.join(__dirname, 'netlify_runtime_config.json');

let _cachedRuntimeConfig = undefined;
function loadNetlifyRuntimeConfig() {
  if (_cachedRuntimeConfig !== undefined) return _cachedRuntimeConfig;
  try {
    if (fs.existsSync(NETLIFY_RUNTIME_CONFIG_PATH)) {
      const raw = JSON.parse(fs.readFileSync(NETLIFY_RUNTIME_CONFIG_PATH, 'utf8'));
      if (raw && typeof raw === 'object') {
        _cachedRuntimeConfig = raw;
        return _cachedRuntimeConfig;
      }
    }
  } catch (_e) {}
  _cachedRuntimeConfig = null;
  return null;
}

function normEnv(key) {
  return String(process.env[key] || '').trim().toLowerCase();
}

function extractHostname(rawHostOrUrl) {
  const s = String(rawHostOrUrl || '').trim().toLowerCase();
  if (!s) return '';
  try {
    if (s.includes('://')) {
      return new URL(s).hostname.toLowerCase();
    }
    // Strip port from Host header (handle IPv6 [::1]:3030 and host:port)
    if (s.startsWith('[')) {
      const end = s.indexOf(']');
      return end > 0 ? s.slice(0, end + 1) : s;
    }
    return s.split(':')[0].trim();
  } catch (_e) {
    return s.split(':')[0].trim();
  }
}

function isLocalHostname(hostname) {
  const clean = extractHostname(hostname);
  return LOCAL_HOSTNAMES.has(clean);
}

function getConfiguredProductionDomains() {
  const extra = String(process.env.MYRO_PRODUCTION_DOMAINS || '')
    .split(',')
    .map(extractHostname)
    .filter(Boolean);
  return new Set([...DEFAULT_PUBLIC_PROD_DOMAINS, ...extra]);
}

function isPublicProductionHostname(hostname) {
  const h = extractHostname(hostname);
  if (!h) return false;
  const prodDomains = getConfiguredProductionDomains();
  if (prodDomains.has(h)) return true;
  if (h === 'myro.education' || h.endsWith('.myro.education')) return true;
  return false;
}

function isAllowedPrivateTestingHostname(hostname) {
  const h = extractHostname(hostname);
  if (!h) return false;
  if (isPublicProductionHostname(h)) return false;
  if (isLocalHostname(h)) return true;
  if (h.endsWith('.netlify.app') || h.endsWith('.netlify.live')) return true;

  const customAllowed = String(process.env.MYRO_PRIVATE_TESTING_HOSTS || '')
    .split(',')
    .map(extractHostname)
    .filter(Boolean);
  return customAllowed.includes(h);
}

/**
 * Returns true if the process is running in a production or hosted deployment environment.
 */
function isProductionEnvironment() {
  const envVars = [
    normEnv('NODE_ENV'),
    normEnv('MYRO_ENV'),
    normEnv('APP_ENV'),
    normEnv('CONTEXT'),
    normEnv('VERCEL_ENV'),
    normEnv('RAILWAY_ENVIRONMENT')
  ];
  if (envVars.some(v => v === 'production' || v === 'prod')) {
    return true;
  }

  if (
    normEnv('NETLIFY') === 'true' ||
    normEnv('VERCEL') === '1' ||
    normEnv('VERCEL') === 'true' ||
    normEnv('RENDER') === 'true' ||
    Boolean(process.env.FLY_APP_NAME) ||
    Boolean(process.env.HEROKU_APP_NAME) ||
    Boolean(process.env.K_SERVICE) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(process.env.CF_PAGES)
  ) {
    return true;
  }

  return false;
}

/**
 * Verifies the server is strictly running in a permitted local development environment.
 */
function isPermittedLocalEnvironment() {
  if (isProductionEnvironment()) {
    return false;
  }

  const baseUrl = String(process.env.BASE_URL || '').trim();
  if (baseUrl) {
    try {
      const parsed = new URL(baseUrl);
      if (!isLocalHostname(parsed.hostname)) {
        return false;
      }
    } catch (_e) {
      return false;
    }
  }

  const host = String(process.env.HOST || '').trim();
  if (host && !isLocalHostname(host)) {
    return false;
  }

  return true;
}

function isLocalTestingModeRequested() {
  return (
    normEnv('DEVELOPMENT_EMAIL_VERIFICATION_BYPASS') === 'true' ||
    normEnv('MYRO_TESTING_MODE') === 'true'
  );
}

function isExplicitPrivateTestingEnvRequested() {
  return (
    normEnv('MYRO_PRIVATE_TESTING_MODE') === 'true' ||
    normEnv('MYRO_ENV') === 'private_testing'
  );
}

function isPrivateTestingModeRequested() {
  // Runtime Dashboard env vars ALWAYS take absolute precedence over any build-time manifest
  if (normEnv('MYRO_PUBLIC_PRODUCTION') === 'true') return false;
  if (normEnv('MYRO_PRIVATE_TESTING_MODE') === 'false') return false;
  if (isExplicitPrivateTestingEnvRequested()) return true;

  // On Netlify Functions runtime, `[build.environment]` from netlify.toml is build-time only.
  // Bridge the explicit non-secret netlify_runtime_config.json ONLY when running on Netlify
  // (still strictly restricted by isPermittedPrivateTestingEnvironment to *.netlify.app / *.netlify.live).
  const isNetlifyRuntime = normEnv('NETLIFY') === 'true' || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (isNetlifyRuntime) {
    const runtimeCfg = loadNetlifyRuntimeConfig();
    if (runtimeCfg && runtimeCfg.privateTestingPreviewEnabled === true) {
      return true;
    }
  }
  return false;
}

function isPublicProductionLocked() {
  if (normEnv('MYRO_PUBLIC_PRODUCTION') === 'true') return true;
  const envUrls = [process.env.URL, process.env.DEPLOY_PRIME_URL, process.env.BASE_URL, process.env.HOST];
  if (envUrls.some(u => isPublicProductionHostname(u))) return true;
  return false;
}

function isPermittedPrivateTestingEnvironment(req = null) {
  if (isPublicProductionLocked()) return false;

  // Check incoming HTTP request host first when available
  if (req && req.headers) {
    const reqHost = req.headers['x-forwarded-host'] || req.headers.host || '';
    if (reqHost) {
      if (isPublicProductionHostname(reqHost)) return false;
      if (!isAllowedPrivateTestingHostname(reqHost)) return false;
    }
  }

  // Check configured deployment URLs when present
  const deployUrls = [process.env.DEPLOY_PRIME_URL, process.env.URL, process.env.BASE_URL].filter(Boolean);
  for (const u of deployUrls) {
    if (isPublicProductionHostname(u)) return false;
    if (!isAllowedPrivateTestingHostname(u)) return false;
  }

  // When running on Netlify or localhost (or explicit MYRO_PRIVATE_TESTING_HOSTS), allow
  const isNetlify = normEnv('NETLIFY') === 'true' || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
  const hasCustomHosts = Boolean(String(process.env.MYRO_PRIVATE_TESTING_HOSTS || '').trim());
  const reqHostAllowed = Boolean(req && req.headers && isAllowedPrivateTestingHostname(req.headers['x-forwarded-host'] || req.headers.host || ''));
  return isNetlify || hasCustomHosts || reqHostAllowed || isPermittedLocalEnvironment();
}

function isTestingModeRequested() {
  return isLocalTestingModeRequested() || isPrivateTestingModeRequested();
}

function isPrivateTestingModeActive(req = null) {
  return isPrivateTestingModeRequested() && isPermittedPrivateTestingEnvironment(req);
}

function isLocalTestingModeActive() {
  return isLocalTestingModeRequested() && isPermittedLocalEnvironment();
}

/**
 * Authoritative runtime check for email-verification testing mode
 * (either Local Testing Mode on localhost OR Private Testing Mode on an
 * explicitly authorized non-public testing deployment).
 * NEVER accepts frontend flags or query parameters.
 */
function isTestingModeActive(req = null) {
  return isLocalTestingModeActive() || isPrivateTestingModeActive(req);
}

function isEmailVerificationBypassActive(req = null) {
  return isTestingModeActive(req);
}

function getActiveTestingModeLabel(req = null) {
  if (isLocalTestingModeActive()) return 'local_testing';
  if (isPrivateTestingModeActive(req)) return 'private_testing';
  return 'production';
}

/**
 * Must be invoked at server startup BEFORE listening on any port.
 * Refuses startup if:
 *  1. Local dev bypass flags (DEVELOPMENT_EMAIL_VERIFICATION_BYPASS / MYRO_TESTING_MODE)
 *     are set in a production/hosted environment.
 *  2. MYRO_PRIVATE_TESTING_MODE=true is combined with MYRO_PUBLIC_PRODUCTION=true
 *     or a public production domain (myro.education).
 */
function assertSafeTestingModeOnStartup() {
  if (isLocalTestingModeRequested() && !isPermittedLocalEnvironment()) {
    const reasons = [];
    if (isProductionEnvironment()) reasons.push('production/hosted environment detected');
    if (process.env.BASE_URL) reasons.push(`BASE_URL=${process.env.BASE_URL}`);
    if (process.env.HOST) reasons.push(`HOST=${process.env.HOST}`);
    console.error('=========================================================================');
    console.error('[SECURITY FATAL] DEVELOPMENT_EMAIL_VERIFICATION_BYPASS / MYRO_TESTING_MODE IS STRICTLY FORBIDDEN HERE!');
    console.error(`Refusing to start server (${reasons.join('; ') || 'non-local environment'}).`);
    console.error('Set DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=false and MYRO_TESTING_MODE=false before starting.');
    console.error('=========================================================================');
    process.exit(1);
  }

  if (isExplicitPrivateTestingEnvRequested() && isPublicProductionLocked()) {
    console.error('=========================================================================');
    console.error('[SECURITY FATAL] MYRO_PRIVATE_TESTING_MODE IS STRICTLY FORBIDDEN ON PUBLIC PRODUCTION!');
    console.error('Public production lock or myro.education domain detected. Refusing to start.');
    console.error('Set MYRO_PRIVATE_TESTING_MODE=false before deploying to public production.');
    console.error('=========================================================================');
    process.exit(1);
  }

  return getTestingModeStatus();
}

function getTestingModeStatus(req = null) {
  const localActive = isLocalTestingModeActive();
  const privateActive = isPrivateTestingModeActive(req);
  const active = localActive || privateActive;
  const mode = localActive ? 'local_testing' : (privateActive ? 'private_testing' : 'production');
  return {
    active,
    emailVerificationBypass: active,
    localTestingActive: localActive,
    privateTestingActive: privateActive,
    requested: isTestingModeRequested(),
    permittedLocal: isPermittedLocalEnvironment(),
    isProduction: isProductionEnvironment(),
    mode,
    bannerText: null
  };
}

module.exports = {
  isProductionEnvironment,
  isPermittedLocalEnvironment,
  isPermittedPrivateTestingEnvironment,
  isPublicProductionHostname,
  isAllowedPrivateTestingHostname,
  isPublicProductionLocked,
  isLocalTestingModeRequested,
  isPrivateTestingModeRequested,
  isTestingModeRequested,
  isLocalTestingModeActive,
  isPrivateTestingModeActive,
  isTestingModeActive,
  isEmailVerificationBypassActive,
  getActiveTestingModeLabel,
  assertSafeTestingModeOnStartup,
  getTestingModeStatus
};
