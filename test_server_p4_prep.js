const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Utility to create password hash
function hashPassword(password, salt = null) {
  if (!salt) {
    salt = crypto.randomBytes(16).toString('hex');
  }
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

// Generate secure initial hashes for demo student accounts and kingmo
const mohamedCreds = hashPassword('Myro2026!');
const alexCreds = hashPassword('Myro2026!');
const kingmoCreds = hashPassword('Kingmo2026!'); // Initial secure setup hash for kingmo

console.log('Generated cryptographically salted scrypt hashes.');

// Read server.js
const serverPath = path.join(__dirname, 'server.js');
let serverCode = fs.readFileSync(serverPath, 'utf8');

// Backup server.js
fs.writeFileSync(path.join(__dirname, 'server.js.bak_p4'), serverCode, 'utf8');

// We will construct the Phase 4 server.js incorporating:
// - Crypto password hashing
// - User management (db.users)
// - Sessions (db.sessions)
// - Endpoints: /api/auth/login, /api/auth/register, /api/auth/logout, /api/auth/session, /api/auth/setup-owner
// - Route serving: /app serves app.html, / serves index.html (public website)
// - 14-day trial state management
console.log('Original server.js length:', serverCode.length);
