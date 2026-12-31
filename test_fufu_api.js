const http = require('http');
const sessionId = 'myro_8771353bbc889436e255eb2cbd4720a6a0d77b80a23e3c6aae7b68c4ad94ce2b';

function testEndpoint(path) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 3030,
      path: path,
      method: 'GET',
      headers: {
        'Cookie': 'sessionId=' + sessionId + '; myro_session=' + sessionId
      }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  console.log('--- TESTING TEACHER FUFU API RESPONSES ---');
  const notifs = await testEndpoint('/api/teacher/notifications');
  console.log('1. Notifications: status =', notifs.status, 'count =', notifs.body.notifications?.length, 'unread =', notifs.body.unreadCount);

  const curric = await testEndpoint('/api/teacher/curriculum');
  console.log('2. Curriculum: status =', curric.status, 'curriculum subjects =', Object.keys(curric.body.curriculum || {}));
  if (curric.body.curriculum) {
    Object.values(curric.body.curriculum).forEach(c => {
      console.log('   -> Subject:', c.title, '| Grade:', c.grade, '| Coverage:', c.overallCoverage + '%', '| Strands:', c.strands?.length);
    });
  }

  const analytics = await testEndpoint('/api/teacher/analytics');
  console.log('3. Analytics: status =', analytics.status, 'empty =', analytics.body.empty, 'className =', analytics.body.className);

  const support = await testEndpoint('/api/teacher/support');
  console.log('4. Support: status =', support.status, 'recs count =', support.body.recommendations?.length);
}

run().catch(console.error);
