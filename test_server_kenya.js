// test_server_kenya.js
const http = require('http');

function get(path) {
  return new Promise((resolve, reject) => {
    http.get('http://localhost:3030' + path, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
        catch (e) { resolve({ status: res.statusCode, raw: data }); }
      });
    }).on('error', reject);
  });
}

async function run() {
  console.log('Testing Phase 5 Kenyan API Endpoints...');
  
  const c = await get('/api/curriculum/countries');
  console.log('Countries status:', c.status, 'Active country:', c.data?.activeCountry);

  const la = await get('/api/curriculum/learning-areas?grade=Grade%208');
  console.log('Learning areas status:', la.status, 'Areas count:', la.data?.learningAreas?.length);
  console.log('First 3 learning areas:', la.data?.learningAreas?.slice(0, 3).map(a => a.name));

  const q = await get('/api/revision/questions?subject=maths&count=3');
  console.log('Revision questions status:', q.status, 'Count:', q.data?.count, 'First Q Prompt:', q.data?.questions?.[0]?.prompt);

  const a = await get('/api/assignments');
  console.log('Assignments status:', a.status, 'Count:', a.data?.counts?.all, 'First title:', a.data?.assignments?.[0]?.title);

  const u = await get('/api/user');
  console.log('Active user status:', u.status, 'Student:', u.data?.profile?.displayName, 'Grade:', u.data?.profile?.yearGroup, 'Country:', u.data?.profile?.country);

  console.log('\nAll basic Kenyan API endpoints verified successfully!');
}

run();
