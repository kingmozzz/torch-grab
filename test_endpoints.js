const http = require('http');

function post(url, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const data = JSON.stringify(body);
    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        ...headers
      }
    }, res => {
      let buf = '';
      res.on('data', d => buf += d);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: buf }));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname,
      method: 'GET',
      headers: headers
    }, res => {
      let buf = '';
      res.on('data', d => buf += d);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: buf }));
    });
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  console.log('Testing independent learner endpoints...');
  // 1. Login as justtesting123
  const loginRes = await post('http://localhost:3030/api/auth/login', {
    identifier: 'justtesting123',
    password: 'Password123!' // Let's check password or session
  });
  console.log('Login status:', loginRes.status, loginRes.body);

  const cookie = loginRes.headers['set-cookie'] ? loginRes.headers['set-cookie'][0].split(';')[0] : '';
  console.log('Cookie:', cookie);

  const endpoints = [
    '/api/independent/overview',
    '/api/independent/analytics',
    '/api/independent/subjects',
    '/api/independent/practice/questions',
    '/api/independent/flashcards',
    '/api/independent/mistakes',
    '/api/independent/achievements'
  ];

  for (const ep of endpoints) {
    const res = await get('http://localhost:3030' + ep, { Cookie: cookie });
    console.log(`Endpoint ${ep}: status=${res.status}, body length=${res.body.length}`);
    try {
      const json = JSON.parse(res.body);
      console.log(`   success=${json.success}, keys=${Object.keys(json).join(', ')}`);
      if (ep === '/api/independent/flashcards') {
        console.log(`   flashcards count: ${json.flashcards ? json.flashcards.length : 0}`);
      }
      if (ep === '/api/independent/overview') {
        console.log(`   overview totalXp: ${json.profile ? json.profile.totalXp : 'no profile'}`);
      }
    } catch (e) {
      console.log(`   JSON parse error or raw body: ${res.body.slice(0, 100)}`);
    }
  }
}

run().catch(console.error);
