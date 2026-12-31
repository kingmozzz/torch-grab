'use strict';

const assert = require('assert');
// Enable local testing mode for this isolated serverless handler verification test
process.env.MYRO_TESTING_MODE = 'true';
process.env.DEVELOPMENT_EMAIL_VERIFICATION_BYPASS = 'true';
if (!process.env.MYRO_SESSION_SECRET) {
  process.env.MYRO_SESSION_SECRET = 'netlify_fn_test_secret_64_chars_00000000000000000000000000000000';
}

const { handler } = require('./netlify/functions/api.js');

/**
 * Validates strict AWS API Gateway Proxy 1.0 / Netlify Functions schema compliance:
 * 1. statusCode must be a number.
 * 2. headers values MUST be strings (never arrays/objects).
 * 3. multi-cookie Set-Cookie headers MUST be in multiValueHeaders as string arrays.
 * 4. body must be a string.
 */
function validateLambdaResponseSchema(res, contextName) {
  assert.strictEqual(typeof res.statusCode, 'number', `${contextName}: statusCode must be a number`);
  assert.strictEqual(typeof res.body, 'string', `${contextName}: body must be a string`);
  assert.ok(res.headers, `${contextName}: headers object must be present`);

  for (const [key, val] of Object.entries(res.headers)) {
    assert.strictEqual(
      typeof val,
      'string',
      `${contextName}: headers['${key}'] must be a string, got ${typeof val}`
    );
  }
  assert.strictEqual(Array.isArray(res.headers['Set-Cookie']), false, `${contextName}: Set-Cookie must never be an array in headers`);

  if (res.multiValueHeaders) {
    for (const [key, val] of Object.entries(res.multiValueHeaders)) {
      assert.ok(Array.isArray(val), `${contextName}: multiValueHeaders['${key}'] must be an array`);
      for (const item of val) {
        assert.strictEqual(typeof item, 'string', `${contextName}: multiValueHeaders['${key}'] item must be a string`);
      }
    }
  }
}

async function testNetlifyFunction() {
  console.log('================================================================');
  console.log('TORCH GRAB — NETLIFY SERVERLESS FUNCTION & LAMBDA COMPLIANCE');
  console.log('================================================================\n');

  // Test 1: OPTIONS CORS Preflight
  const corsRes = await handler({ httpMethod: 'OPTIONS', path: '/api/auth/login' }, {});
  validateLambdaResponseSchema(corsRes, 'CORS Preflight');
  assert.strictEqual(corsRes.statusCode, 204, 'CORS preflight must return 204');
  console.log('PASS: CORS preflight returns 204 (Lambda schema compliant)');

  // Test 2: GET /api/auth/session (unauthenticated)
  const sessionRes = await handler({ httpMethod: 'GET', path: '/.netlify/functions/api/auth/session' }, {});
  validateLambdaResponseSchema(sessionRes, 'GET /api/auth/session');
  assert.strictEqual(sessionRes.statusCode, 200);
  assert.strictEqual(JSON.parse(sessionRes.body).authenticated, false);
  console.log('PASS: GET /api/auth/session returns authenticated: false');

  // Test 3: GET /api/pricing (Official Torch Grab KSh school packages)
  const pricingRes = await handler({ httpMethod: 'GET', path: '/api/pricing' }, {});
  validateLambdaResponseSchema(pricingRes, 'GET /api/pricing');
  assert.strictEqual(pricingRes.statusCode, 200);
  const pricingData = JSON.parse(pricingRes.body).pricing;
  const kshPrices = (pricingData.schoolPackages || []).map(p => p.priceKsh);
  assert.deepStrictEqual(kshPrices, [3600, 6000, 8000, 10000], 'School KSh packages must match official pricing');
  console.log('PASS: GET /api/pricing returns exact Torch Grab KSh school packages');

  // Test 4: POST /api/auth/login (invalid credentials -> 401 JSON)
  const loginRes = await handler({
    httpMethod: 'POST',
    path: '/api/auth/login',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'nonexistent_tester_123', password: 'wrongpassword' })
  }, {});
  validateLambdaResponseSchema(loginRes, 'POST /api/auth/login (Invalid)');
  assert.strictEqual(loginRes.statusCode, 401);
  assert.strictEqual(JSON.parse(loginRes.body).success, false);
  console.log('PASS: POST /api/auth/login returns structured 401 JSON');

  // Test 5: Unhandled API route returns 404 JSON (never HTML)
  const notFoundRes = await handler({ httpMethod: 'GET', path: '/api/nonexistent-endpoint-xyz' }, {});
  validateLambdaResponseSchema(notFoundRes, 'GET 404 Route');
  assert.strictEqual(notFoundRes.statusCode, 404);
  assert.ok(notFoundRes.headers['Content-Type'].includes('application/json'));
  console.log('PASS: Unmatched route returns structured 404 JSON');

  // Test 6: Direct /api/auth/register enforces mandatory email verification (403)
  const directRegRes = await handler({
    httpMethod: 'POST',
    path: '/api/auth/register',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'bypass_try', email: 'bypass@example.test', password: 'Password123!', role: 'student' })
  }, {});
  validateLambdaResponseSchema(directRegRes, 'POST /api/auth/register (Verification Gate)');
  assert.strictEqual(directRegRes.statusCode, 403, 'Direct register without verification must be rejected (403)');
  console.log('PASS: Direct /api/auth/register enforces email verification gate (403)');

  // Test 7: Invalid class code returns valid: false gracefully
  const invalidCodeRes = await handler({
    httpMethod: 'POST',
    path: '/api/invitations/verify',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code: 'BOGUS-XYZ-999' })
  }, {});
  validateLambdaResponseSchema(invalidCodeRes, 'POST /api/invitations/verify (Invalid)');
  assert.strictEqual(invalidCodeRes.statusCode, 200);
  assert.strictEqual(JSON.parse(invalidCodeRes.body).valid, false);
  console.log('PASS: Invalid class code handled cleanly without error');

  // Test 8: Head Teacher School Registration + Login + Multi-Cookie Lambda Schema + Binary PDF Export + Logout
  const ts = String(Date.now()).slice(-6);
  const htUser = `net_ht_${ts}`;
  const regRes = await handler({
    httpMethod: 'POST',
    path: '/api/auth/register/initiate',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      role: 'headteacher',
      firstName: 'Netlify',
      lastName: 'Principal',
      username: htUser,
      email: `${htUser}@example.test`,
      password: 'Password123!',
      schoolName: `Torch Grab Serverless Academy ${ts}`,
      schoolCategory: 'Junior School',
      county: 'Nairobi',
      studentCapacity: 450
    })
  }, {});
  validateLambdaResponseSchema(regRes, 'POST /api/auth/register/initiate (Head Teacher)');
  assert.ok([200, 201].includes(regRes.statusCode), `Head Teacher registration failed: ${regRes.statusCode} ${regRes.body}`);

  const htLogin = await handler({
    httpMethod: 'POST',
    path: '/api/auth/login',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: htUser, password: 'Password123!' })
  }, {});
  validateLambdaResponseSchema(htLogin, 'POST /api/auth/login (Head Teacher)');
  assert.strictEqual(htLogin.statusCode, 200);
  assert.ok(htLogin.multiValueHeaders && Array.isArray(htLogin.multiValueHeaders['Set-Cookie']), 'Set-Cookie array in multiValueHeaders');
  const token = JSON.parse(htLogin.body).token;
  assert.ok(token, 'Bearer token issued');
  console.log('PASS: Head Teacher school registration & login via Netlify handler + multiValueHeaders Set-Cookie');

  // Test 9: Binary PDF Timetable response returns base64-encoded valid %PDF-1.4..%%EOF!
  const pdfRes = await handler({
    httpMethod: 'GET',
    path: '/api/academic/examinations/timetable/export',
    queryStringParameters: { format: 'pdf' },
    headers: { authorization: `Bearer ${token}` }
  }, {});
  validateLambdaResponseSchema(pdfRes, 'GET /api/academic/examinations/timetable/export?format=pdf');
  assert.strictEqual(pdfRes.statusCode, 200);
  assert.strictEqual(pdfRes.isBase64Encoded, true, 'PDF response MUST be base64-encoded for Netlify/Lambda');
  const pdfBuf = Buffer.from(pdfRes.body, 'base64');
  assert.strictEqual(pdfBuf.slice(0, 8).toString('latin1'), '%PDF-1.4', 'Decoded PDF header must be %PDF-1.4');
  assert.ok(pdfBuf.toString('latin1').trim().endsWith('%%EOF'), 'Decoded PDF must end with %%EOF');
  console.log('PASS: Binary PDF streaming via Netlify Function returns valid base64 %PDF-1.4..%%EOF');

  // Test 10: Logout expires cookies properly in multiValueHeaders
  const logoutRes = await handler({
    httpMethod: 'POST',
    path: '/api/auth/logout',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }
  }, {});
  validateLambdaResponseSchema(logoutRes, 'POST /api/auth/logout');
  assert.strictEqual(logoutRes.statusCode, 200);
  assert.ok(logoutRes.multiValueHeaders['Set-Cookie'].some(c => c.includes('Expires=Thu, 01 Jan 1970')));
  console.log('PASS: Logout expires Set-Cookie headers cleanly');

  console.log('\n================================================================');
  console.log('ALL 10 NETLIFY SERVERLESS FUNCTION TESTS PASSED!');
  console.log('================================================================\n');
}

testNetlifyFunction().catch(err => {
  console.error('\nTEST FAILED:', err);
  process.exit(1);
});
