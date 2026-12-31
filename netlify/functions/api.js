/**
 * Myro Educational Platform — Netlify Serverless API Gateway Function
 * Bridges Netlify Functions (AWS Lambda Proxy 1.0) to Myro's backend request handler.
 *
 * Security & Compatibility Hardening (2026-12-02):
 *  - Never defaults AUTH_TEST_MODE or EMAIL_SANDBOX_MODE to 'true' in production.
 *  - Strict CORS origin allowlist (zero wildcard '*' with credentials).
 *  - Implements EventEmitter on `res` so server.js `res.on('finish', ...)` works identically to Node HTTP.
 *  - Returns AWS Lambda Go-decoder-safe string-only `headers` + `multiValueHeaders['Set-Cookie']`.
 *  - Enforces fail-safe `REQUIRE_PERSISTENT_STORAGE=true` gate against ephemeral `/tmp` data loss.
 */
'use strict';

const { EventEmitter } = require('events');

const IS_PROD =
  String(process.env.NODE_ENV || '').toLowerCase() === 'production' ||
  Boolean(process.env.NETLIFY) ||
  Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
if (IS_PROD && process.env.AUTH_TEST_MODE === undefined) {
  process.env.AUTH_TEST_MODE = 'false';
}
if (IS_PROD && process.env.EMAIL_SANDBOX_MODE === undefined) {
  process.env.EMAIL_SANDBOX_MODE = 'false';
}

let serverModule = null;
let storageAdapter = null;
let assessmentDb = null;
let loadError = null;
try {
  serverModule = require('../../server.js');
  storageAdapter = require('../../storage_adapter.js');
  assessmentDb = require('../../assessment_db.js');
} catch (e) {
  loadError = e;
  console.error('[Netlify Function] Error importing server.js / storage_adapter.js:', e);
}

function resolveAllowedOrigin(event) {
  const headers = event && event.headers ? event.headers : {};
  const rawOrigin = String(headers.origin || headers.Origin || '').trim().replace(/\/+$/, '');
  const host = String(headers.host || headers.Host || '').trim();
  const proto = String(headers['x-forwarded-proto'] || headers['X-Forwarded-Proto'] || 'https').trim();
  const sameOrigin = host ? `${proto}://${host}` : '';

  const extra = String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const allowed = new Set([
    sameOrigin,
    process.env.ALLOWED_ORIGIN,
    process.env.BASE_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    ...extra,
    ...(IS_PROD ? [] : ['http://localhost:3030', 'http://127.0.0.1:3030', 'http://localhost:8888'])
  ].filter(Boolean).map(s => String(s).trim().replace(/\/+$/, '')));

  if (rawOrigin && allowed.has(rawOrigin)) return rawOrigin;
  if (!rawOrigin && sameOrigin) return sameOrigin;
  return null;
}

function buildCorsHeaders(event) {
  const allowedOrigin = resolveAllowedOrigin(event);
  const out = {
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Correlation-Id, X-Idempotency-Key',
    'Access-Control-Allow-Credentials': 'true',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  };
  if (allowedOrigin) {
    out['Access-Control-Allow-Origin'] = allowedOrigin;
  }
  return out;
}

exports.handler = async function(event, context) {
  const baseCors = buildCorsHeaders(event);

  // CORS Preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: baseCors,
      body: ''
    };
  }

  // Connect Netlify Functions v1 Lambda Blobs context (`event.blobs`) before syncing remote state
  if (storageAdapter && typeof storageAdapter.connectNetlifyEvent === 'function') {
    try {
      storageAdapter.connectNetlifyEvent(event);
    } catch (blobErr) {
      console.warn('[Netlify Function] Blobs Lambda connect notice:', blobErr.message);
    }
  }

  // Hydrate persistent state from remote store if configured (Netlify Blobs / External REST)
  if (storageAdapter && typeof storageAdapter.syncFromRemote === 'function') {
    try {
      await storageAdapter.syncFromRemote();
      if (typeof storageAdapter.syncSqliteFromRemote === 'function') {
        await storageAdapter.syncSqliteFromRemote();
      }
    } catch (syncErr) {
      console.warn('[Netlify Function] Storage pre-sync warning:', syncErr.message);
    }
  }

  // Fail-safe gate: refuse silent fallback to ephemeral /tmp when REQUIRE_PERSISTENT_STORAGE=true
  if (process.env.REQUIRE_PERSISTENT_STORAGE === 'true' && storageAdapter && !storageAdapter.isPersistentStorageConfigured()) {
    console.error('[Netlify Function] PERSISTENT_STORAGE_REQUIRED: Neither Netlify Blobs nor MYRO_DATABASE_URL is configured.');
    return {
      statusCode: 503,
      headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, baseCors),
      body: JSON.stringify({
        success: false,
        error: 'Persistent storage is unconfigured. Enable Netlify Blobs or configure MYRO_DATABASE_URL / external Node backend before serving production traffic.',
        code: 'PERSISTENT_STORAGE_REQUIRED'
      })
    };
  } else if (storageAdapter && storageAdapter.isProductionServerless && !storageAdapter.isPersistentStorageConfigured()) {
    console.warn('[Netlify Function] Warning: Running in serverless production without persistent storage (Netlify Blobs / MYRO_DATABASE_URL).');
  }

  if (!serverModule || typeof serverModule.handleRequest !== 'function') {
    return {
      statusCode: 500,
      headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, baseCors),
      body: JSON.stringify({
        success: false,
        error: 'Server handler initialization error.',
        detail: IS_PROD ? undefined : (loadError ? loadError.message : 'Missing handleRequest')
      })
    };
  }

  // Normalize pathname:
  //  - `/.netlify/functions/api/__page__/<route>` -> server-rendered/authenticated HTML page (`/super-admin`, `/admin`, `/teacher`, `/app`, `/independent`, `/parent`, `/owner`, `/accept-invite`, `/forgot-password`, `/reset-password`)
  //  - `/.netlify/functions/api/<splat>`          -> API endpoint (`/api/<splat>`, including `/api/super-admin/*`)
  let normalizedPath = event.path || '';
  const SERVER_PAGE_ROUTES = new Set([
    '/super-admin', '/admin', '/teacher', '/app', '/independent', '/parent', '/owner',
    '/accept-invite', '/forgot-password', '/reset-password', '/privacy', '/terms'
  ]);
  if (normalizedPath.startsWith('/.netlify/functions/api/__page__/')) {
    normalizedPath = '/' + normalizedPath.slice('/.netlify/functions/api/__page__/'.length);
  } else if (normalizedPath.startsWith('/.netlify/functions/api')) {
    const stripped = normalizedPath.slice('/.netlify/functions/api'.length) || '/';
    normalizedPath = stripped.startsWith('/api')
      ? stripped
      : '/api' + (stripped.startsWith('/') ? '' : '/') + stripped;
  } else if (!normalizedPath.startsWith('/api') && !SERVER_PAGE_ROUTES.has(normalizedPath.toLowerCase())) {
    normalizedPath = '/api' + (normalizedPath.startsWith('/') ? '' : '/') + normalizedPath;
  }

  // Build query string
  let queryString = '';
  if (event.rawQuery) {
    queryString = '?' + event.rawQuery;
  } else if (event.queryStringParameters && Object.keys(event.queryStringParameters).length > 0) {
    const params = new URLSearchParams(event.queryStringParameters);
    queryString = '?' + params.toString();
  }

  // IncomingMessage-compatible request object
  const req = new EventEmitter();
  req.method = event.httpMethod || 'GET';
  req.url = normalizedPath + queryString;
  req.headers = {};
  if (event.headers) {
    for (const [k, v] of Object.entries(event.headers)) {
      if (v !== undefined && v !== null) {
        req.headers[k.toLowerCase()] = String(v);
      }
    }
  }
  if (!req.headers['x-forwarded-proto'] && IS_PROD) {
    req.headers['x-forwarded-proto'] = 'https';
  }
  req.socket = {
    remoteAddress: req.headers['x-nf-client-connection-ip'] || req.headers['client-ip'] || req.headers['x-forwarded-for'] || '127.0.0.1'
  };

  // Decode body data
  let rawBody = '';
  if (event.body) {
    rawBody = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  }
  req.body = rawBody;

  // Snapshot SQLite total_changes before handling request so even mutating GET routes
  // (e.g. GET /api/auth/verify-email or unauthorized audit logs) persist cleanly to remote Blobs!
  const sqlChangesBefore = (assessmentDb && typeof assessmentDb.getTotalWriteChanges === 'function')
    ? assessmentDb.getTotalWriteChanges()
    : 0;

  // ServerResponse-compatible EventEmitter (supports res.on('finish', ...) in server.js!)
  return new Promise((resolve) => {
    const res = new EventEmitter();
    res.statusCode = 200;
    res.headersSent = false;
    res.writableEnded = false;

    const resHeaders = {};
    const bodyChunks = [];
    let resolved = false;

    res.writeHead = function(statusCode, headers = {}) {
      res.statusCode = Number(statusCode) || 200;
      res.headersSent = true;
      if (headers && typeof headers === 'object') {
        for (const [hk, hv] of Object.entries(headers)) {
          resHeaders[hk] = hv;
        }
      }
      return res;
    };

    res.setHeader = function(name, value) {
      resHeaders[name] = value;
      return res;
    };

    res.getHeader = function(name) {
      const target = String(name || '').toLowerCase();
      for (const [k, v] of Object.entries(resHeaders)) {
        if (k.toLowerCase() === target) return v;
      }
      return undefined;
    };

    res.removeHeader = function(name) {
      const target = String(name || '').toLowerCase();
      for (const k of Object.keys(resHeaders)) {
        if (k.toLowerCase() === target) delete resHeaders[k];
      }
    };

    res.write = function(chunk) {
      if (chunk !== undefined && chunk !== null) {
        bodyChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8'));
      }
      return true;
    };

    res.end = function(chunk) {
      if (resolved) return res;
      resolved = true;
      res.headersSent = true;
      res.writableEnded = true;
      if (chunk !== undefined && chunk !== null) {
        bodyChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8'));
      }
      try { res.emit('finish'); } catch (_e) {}

      const safeHeaders = Object.assign({}, baseCors);
      const multiValueHeaders = {};

      for (const [hk, hv] of Object.entries(resHeaders)) {
        if (!hk) continue;
        const lowerKey = hk.toLowerCase();
        if (lowerKey === 'set-cookie') {
          const cookieArr = Array.isArray(hv) ? hv.map(String) : [String(hv)];
          multiValueHeaders['Set-Cookie'] = cookieArr;
        } else if (Array.isArray(hv)) {
          safeHeaders[hk] = hv.map(String).join(', ');
        } else if (hv !== undefined && hv !== null) {
          safeHeaders[hk] = String(hv);
        }
      }

      const fullBuf = Buffer.concat(bodyChunks);
      const isGzip = String(safeHeaders['Content-Encoding'] || safeHeaders['content-encoding'] || '').toLowerCase() === 'gzip';
      const contentTypeLower = String(safeHeaders['Content-Type'] || safeHeaders['content-type'] || '').toLowerCase();
      const isBinary = isGzip ||
        contentTypeLower.includes('application/pdf') ||
        contentTypeLower.startsWith('image/') ||
        contentTypeLower.includes('application/octet-stream');
      const responseObj = {
        statusCode: Number(res.statusCode) || 200,
        headers: safeHeaders,
        body: isBinary ? fullBuf.toString('base64') : fullBuf.toString('utf8'),
        isBase64Encoded: isBinary
      };

      if (Object.keys(multiValueHeaders).length > 0) {
        responseObj.multiValueHeaders = multiValueHeaders;
      }

      // Flush pending remote storage writes (including SQLite snapshot whenever ANY request mutated SQLite)
      const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(String(req.method || 'GET').toUpperCase());
      const sqlChangesAfter = (assessmentDb && typeof assessmentDb.getTotalWriteChanges === 'function')
        ? assessmentDb.getTotalWriteChanges()
        : sqlChangesBefore;
      const sqliteWasModified = sqlChangesAfter > sqlChangesBefore || normalizedPath === '/api/auth/verify-email';
      const persistWork = async () => {
        if (storageAdapter && typeof storageAdapter.flush === 'function') {
          const flushResult = await storageAdapter.flush();
          if (flushResult && !flushResult.success) {
            console.error('[Netlify Function] Storage flush failure:', flushResult.errors);
          }
        }
        if ((isMutating || sqliteWasModified) && storageAdapter && typeof storageAdapter.saveSqliteToRemote === 'function') {
          await storageAdapter.saveSqliteToRemote();
        }
      };
      persistWork().catch((err) => {
        console.warn('[Netlify Function] Storage flush error:', err.message);
      }).finally(() => {
        resolve(responseObj);
      });
      return res;
    };

    try {
      const handlerPromise = serverModule.handleRequest(req, res);
      if (rawBody) {
        req.emit('data', Buffer.from(rawBody, 'utf8'));
      }
      req.emit('end');

      if (handlerPromise && typeof handlerPromise.catch === 'function') {
        handlerPromise.catch((asyncErr) => {
          console.error('[Netlify Function] Async handler execution error:', asyncErr);
          if (!resolved) {
            resolved = true;
            resolve({
              statusCode: 500,
              headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, baseCors),
              body: JSON.stringify({ success: false, error: 'Internal server error.' })
            });
          }
        });
      }
    } catch (handlerErr) {
      console.error('[Netlify Function] Handler execution error:', handlerErr);
      if (!resolved) {
        resolved = true;
        resolve({
          statusCode: 500,
          headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, baseCors),
          body: JSON.stringify({ success: false, error: 'Internal server error.' })
        });
      }
    }
  });
};
