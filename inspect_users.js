const fs = require('fs');
const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
console.log('Total users:', Object.keys(db.users || {}).length);
for (const [k, u] of Object.entries(db.users || {})) {
  console.log(`User "${k}": role="${u.role}", username="${u.username}", email="${u.email}", plan="${u.plan}", subPlan="${u.subscriptionPlan}"`);
}
console.log('Sessions in DB:', Object.keys(db.sessions || {}).length);
for (const [tok, sess] of Object.entries(db.sessions || {}).slice(-5)) {
  console.log(`Session token "${tok}": user="${sess.username}", role="${sess.role}", expiresAt=${new Date(sess.expiresAt)}`);
}
