const http = require('http');
const req = http.request({
  hostname: 'localhost',
  port: 3030,
  path: '/api/auth/login',
  method: 'POST',
  headers: { 'Content-Type': 'application/json' }
}, (res) => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => {
    console.log('STATUS:', res.statusCode);
    console.log('RESPONSE:', body);
  });
});
req.write(JSON.stringify({ username: 'kingmo', password: 'wrongpassword' }));
req.end();
