const fs = require('fs');

console.log('--- DB.JSON KEYS ---');
try {
  const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
  console.log('db.json keys:', Object.keys(db));
  if (db.users) {
    console.log('Users is array?', Array.isArray(db.users));
    console.log('Users keys/items:', Array.isArray(db.users) ? db.users.length : Object.keys(db.users));
    const userList = Array.isArray(db.users) ? db.users : Object.values(db.users);
    console.log('Users sample:', userList.map(u => ({ id: u.id, username: u.username, role: u.role, plan: u.subscriptionPlan, mode: u.learningMode })));
  }
} catch (e) {
  console.error('Error reading data/db.json:', e.message);
}

console.log('--- SERVER.JS SNIPPET ---');
try {
  const s = fs.readFileSync('server.js', 'utf8');
  console.log('Server file size:', s.length);
  console.log('Server first 500 chars:', s.substring(0, 500));
} catch (e) {
  console.error('Error reading server.js:', e.message);
}

console.log('--- TEACHER_DB.JSON KEYS ---');
try {
  const tdb = JSON.parse(fs.readFileSync('data/teacher_db.json', 'utf8'));
  console.log('teacher_db.json keys:', Object.keys(tdb));
  if (tdb.users) {
    console.log('Teacher_db users:', tdb.users.map(u => ({ id: u.id, username: u.username, role: u.role })));
  }
} catch (e) {
  console.error('Error reading data/teacher_db.json:', e.message);
}

console.log('--- SERVER.JS ROUTES ---');
try {
  const s = fs.readFileSync('server.js', 'utf8');
  const matches = [...s.matchAll(/app\.(get|post|put|delete)\(['"]([^'"]+)['"]/g)];
  console.log('Total routes:', matches.length);
  matches.forEach(m => console.log(`${m[1].toUpperCase()} ${m[2]}`));
} catch (e) {
  console.error('Error reading server.js:', e.message);
}
