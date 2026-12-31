const https = require('https');

function getLive(path) {
  return new Promise((resolve) => {
    https.get('https://luxury-pie-a2d95b.netlify.app' + path, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        resolve({ status: res.statusCode, headers: res.headers, body: data });
      });
    }).on('error', (err) => resolve({ error: err.message }));
  });
}

async function test() {
  console.log('Testing live site: https://luxury-pie-a2d95b.netlify.app');
  const health = await getLive('/api/health');
  console.log('Health:', health.status, health.body);
  const info = await getLive('/api/curriculum/grades');
  console.log('Curriculum:', info.status, info.body.substring(0, 100));
}

test();
