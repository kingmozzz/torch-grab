const http = require('http');
const server = require('./server.js');

// We know server creates tokens with createSignedSessionToken
const token = server.createSignedSessionToken ? server.createSignedSessionToken('sdfsd', 'teacher') : null;
console.log('Signed token for sdfsd:', token);

function makeReq(path, cookie) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path: path,
      method: 'GET',
      headers: {
        'Cookie': `myro_session=${cookie}; myro_teacher_session=${cookie}`
      }
    }, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

(async () => {
  if (!token) {
    console.error('No token generator found');
    return;
  }
  const meRes = await makeReq('/api/teacher/me', token);
  console.log('/api/teacher/me status:', meRes.status);
  console.log('/api/teacher/me body:', meRes.body);

  const classesRes = await makeReq('/api/teacher/classes', token);
  console.log('/api/teacher/classes status:', classesRes.status);
  console.log('/api/teacher/classes body:', classesRes.body);
})();
