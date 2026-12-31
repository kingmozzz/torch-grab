const fs = require('fs');

// 1. app.html
let appHtml = fs.readFileSync('app.html', 'utf8');
const oldAppInit = `async function initUserFromServer() {
      try {
        const res = await fetch('/api/user');`;

const newAppInit = `async function initUserFromServer() {
      try {
        const token = localStorage.getItem('myro_session_token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/user', { headers });`;

if (appHtml.includes(oldAppInit)) {
  appHtml = appHtml.replace(oldAppInit, newAppInit);
  fs.writeFileSync('app.html', appHtml, 'utf8');
  console.log('✓ Updated initUserFromServer in app.html with Bearer token');
} else {
  console.log('! oldAppInit not found in app.html');
}

// 2. teacher.html
let teacherHtml = fs.readFileSync('teacher.html', 'utf8');
teacherHtml = teacherHtml.replace(
  "var res = await fetch('/api/teacher/invitations');",
  "var token = localStorage.getItem('myro_session_token');\n        var headers = token ? { 'Authorization': 'Bearer ' + token } : {};\n        var res = await fetch('/api/teacher/invitations', { headers: headers });"
);
teacherHtml = teacherHtml.replace(
  "headers: { 'Content-Type': 'application/json' },",
  "headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + (localStorage.getItem('myro_session_token') || '') },"
);
fs.writeFileSync('teacher.html', teacherHtml, 'utf8');
console.log('✓ Updated teacher.html invitations with Bearer token');

// 3. admin.html
let adminHtml = fs.readFileSync('admin.html', 'utf8');
adminHtml = adminHtml.replace(
  "var res = await fetch('/api/admin/invitations');",
  "var token = localStorage.getItem('myro_session_token');\n        var headers = token ? { 'Authorization': 'Bearer ' + token } : {};\n        var res = await fetch('/api/admin/invitations', { headers: headers });"
);
adminHtml = adminHtml.replace(
  "headers: { 'Content-Type': 'application/json' },",
  "headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + (localStorage.getItem('myro_session_token') || '') },"
);
fs.writeFileSync('admin.html', adminHtml, 'utf8');
console.log('✓ Updated admin.html invitations with Bearer token');

// 4. parent.html
let parentHtml = fs.readFileSync('parent.html', 'utf8');
const oldParentDash = `        const res = await fetch('/api/parent/dashboard');`;
const newParentDash = `        const token = localStorage.getItem('myro_session_token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/parent/dashboard', { headers });`;

if (parentHtml.includes(oldParentDash)) {
  parentHtml = parentHtml.replace(oldParentDash, newParentDash);
  fs.writeFileSync('parent.html', parentHtml, 'utf8');
  console.log('✓ Updated parent.html with Bearer token');
}

console.log('All files patched with Bearer token support.');
