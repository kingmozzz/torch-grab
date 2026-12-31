#!/usr/bin/env node
/**
 * Torch Grab — Live Localhost vs Staging / Production Reconciliation & Parity Gate
 *
 * Usage:
 *   node scripts/verify_live_parity.js https://torchgrab.netlify.app
 *   node scripts/verify_live_parity.js http://localhost:3095 --local http://localhost:3030
 *
 * Read-only against target production URL (never creates users or modifies production DB).
 */
'use strict';

const http = require('http');
const https = require('https');
const crypto = require('crypto');

const args = process.argv.slice(2);
const targetBase = (args.find(a => /^https?:\/\//i.test(a)) || 'https://torchgrab.netlify.app').replace(/\/+$/, '');
const locIdx = args.indexOf('--local');
const localBase = (locIdx >= 0 && args[locIdx + 1] ? args[locIdx + 1] : 'http://127.0.0.1:3030').replace(/\/+$/, '');

function req(urlStr, opts = {}) {
  return new Promise((resolve) => {
    const u = new URL(urlStr);
    const lib = u.protocol === 'https:' ? https : http;
    const r = lib.request(u, { method: opts.method || 'GET', headers: opts.headers || {}, timeout: 15000 }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        const text = buf.toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (_e) {}
        resolve({
          status: res.statusCode,
          location: res.headers.location || null,
          sha: crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16),
          bytes: buf.length,
          headers: res.headers,
          json,
          text
        });
      });
    });
    r.on('error', e => resolve({ status: 0, error: e.message }));
    r.on('timeout', () => { r.destroy(); resolve({ status: 0, error: 'TIMEOUT' }); });
    if (opts.body) r.write(opts.body);
    r.end();
  });
}

(async () => {
  console.log('===================================================================');
  console.log('TORCH GRAB — LIVE LOCALHOST VS TARGET PARITY RECONCILIATION');
  console.log(`Localhost: ${localBase}`);
  console.log(`Target:    ${targetBase}`);
  console.log('===================================================================\n');

  const [locHealth, tgtHealth, locVer, tgtVer, locPrice, tgtPrice] = await Promise.all([
    req(localBase + '/api/health'),
    req(targetBase + '/api/health'),
    req(localBase + '/api/version'),
    req(targetBase + '/api/version'),
    req(localBase + '/api/pricing'),
    req(targetBase + '/api/pricing')
  ]);

  const publicRoutes = ['/', '/pricing', '/headteacher-register', '/teacher-register', '/independent-login', '/forgot-password', '/privacy', '/terms'];
  const pubResults = [];
  for (const p of publicRoutes) {
    const [l, t] = await Promise.all([req(localBase + p), req(targetBase + p)]);
    pubResults.push({ route: p, locStatus: l.status, tgtStatus: t.status, sameSha: l.sha === t.sha });
  }

  const privatePortals = ['/super-admin', '/admin', '/teacher', '/app', '/independent', '/parent', '/owner'];
  const portalResults = [];
  for (const p of privatePortals) {
    const [l, t] = await Promise.all([req(localBase + p), req(targetBase + p)]);
    portalResults.push({ route: p, locStatus: l.status, locLoc: l.location, tgtStatus: t.status, tgtLoc: t.location, match: l.status === 302 && t.status === 302 && l.location === t.location });
  }

  const [locCsrf, tgtCsrf] = await Promise.all([
    req(localBase + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil-csrf.example' }, body: JSON.stringify({ identifier: 'probe_000', password: 'x' }) }),
    req(targetBase + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil-csrf.example' }, body: JSON.stringify({ identifier: 'probe_000', password: 'x' }) })
  ]);

  const sameFp = Boolean(locVer.json?.codeFingerprint && tgtVer.json?.codeFingerprint && locVer.json.codeFingerprint === tgtVer.json.codeFingerprint);
  const allPublicMatch = pubResults.every(r => r.locStatus === 200 && r.tgtStatus === 200 && r.sameSha);
  const allPortalsMatch = portalResults.every(r => r.match);
  const locEmailOk = Boolean(locHealth.json?.productionReadiness?.providerConfigured);
  const tgtEmailOk = Boolean(tgtHealth.json?.productionReadiness?.providerConfigured);
  const pricingSame =
    locPrice.json?.pricing?.plans?.independent_learning?.priceMonthlyUSD === 5 &&
    tgtPrice.json?.pricing?.plans?.independent_learning?.priceMonthlyUSD === 5 &&
    JSON.stringify((locPrice.json?.pricing?.schoolPackages || []).map(x => x.priceKsh)) === JSON.stringify((tgtPrice.json?.pricing?.schoolPackages || []).map(x => x.priceKsh));
  const csrfSame = locCsrf.status === 403 && tgtCsrf.status === 403;

  console.log('| Requirement | Localhost | Target | Result |');
  console.log('|---|---|---|---|');
  console.log(`| Same application version (codeFingerprint) | ${locVer.json?.codeFingerprint || 'missing'} | ${tgtVer.json?.codeFingerprint || 'missing (old deploy)'} | ${sameFp ? 'PASS' : 'FAIL'} |`);
  console.log(`| Public routes byte-for-byte parity (${pubResults.filter(r => r.sameSha).length}/${pubResults.length}) | 200 OK | 200 OK | ${allPublicMatch ? 'PASS' : 'FAIL'} |`);
  console.log(`| Protected portals server-side auth (${portalResults.filter(r => r.match).length}/${portalResults.length}) | All 7 -> 302 | ${portalResults.filter(r => r.tgtStatus === 302).length}/7 -> 302 | ${allPortalsMatch ? 'PASS' : 'FAIL'} |`);
  console.log(`| Pricing & payment config parity | $5 USD + KSh 3.6k-10k | $5 USD + KSh 3.6k-10k | ${pricingSame ? 'PASS' : 'FAIL'} |`);
  console.log(`| Email SMTP provider configured | ${locEmailOk ? 'Configured' : 'Missing'} | ${tgtEmailOk ? 'Configured' : 'Missing: ' + (tgtHealth.json?.productionReadiness?.missingEnvVars || []).join(',')} | ${locEmailOk && tgtEmailOk ? 'PASS' : 'FAIL'} |`);
  console.log(`| Database persistence & counts | ${locHealth.json?.database?.persistenceMode} (users=${locHealth.json?.database?.usersCount}) | ${tgtHealth.json?.database?.persistenceMode} (users=${tgtHealth.json?.database?.usersCount}) | ${tgtHealth.json?.database?.healthy ? 'INFO' : 'FAIL'} |`);
  console.log(`| Cross-origin CSRF protection | HTTP ${locCsrf.status} | HTTP ${tgtCsrf.status} | ${csrfSame ? 'PASS' : 'FAIL'} |`);

  const criticalOk = sameFp && allPublicMatch && allPortalsMatch && pricingSame && locEmailOk && tgtEmailOk && csrfSame;
  console.log('\nOVERALL_LIVE_PARITY:', criticalOk ? 'PASS' : 'FAIL');
  process.exit(criticalOk ? 0 : 1);
})();
