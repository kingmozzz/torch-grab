const http = require('http');

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(body); } catch (e) {}
        resolve({ statusCode: res.statusCode, body, json });
      });
    });
    if (postData) req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    req.end();
  });
}

async function debug() {
  const kingmo = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/auth/login', method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'kingmo', password: 'kingmo123' });
  console.log('kingmo user object:', kingmo.json.user);
  console.log('kingmo profile object:', kingmo.json.profile ? kingmo.json.profile.subscriptionPlan : null);

  const mohamed = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/auth/login', method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'mohamed', password: 'Myro2026!' });
  const mohamedTutor = await makeRequest({
    hostname: 'localhost', port: 3030, path: '/api/independent/ai/tutor', method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + mohamed.json.token }
  }, { message: 'hi' });
  console.log('mohamed tutor response status:', mohamedTutor.statusCode, mohamedTutor.body);
}

debug();
