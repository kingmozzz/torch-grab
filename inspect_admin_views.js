const fs = require('fs');
const html = fs.readFileSync('admin.html', 'utf8');
const ids = [...html.matchAll(/id="(view-[a-z0-9_-]+)"/g)].map(m => m[1]);
console.log('Admin views:', [...new Set(ids)]);
