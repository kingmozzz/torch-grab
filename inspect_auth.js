const fs = require('fs');
const server = fs.readFileSync('server.js', 'utf8');

console.log('Server length:', server.length);
['/api/auth', 'password', 'login', 'logout', 'session'].forEach(k => {
  let count = 0, idx = 0;
  while ((idx = server.indexOf(k, idx)) !== -1) {
    count++;
    idx += k.length;
  }
  console.log(k, count);
});
