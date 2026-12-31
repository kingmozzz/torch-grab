/**
 * Torch Grab — Authorised Super Admin Provisioning CLI
 *
 * Authorised Super Admin Accounts:
 *   1. kingmo.zzz   (Primary Super Admin)
 *   2. Collins.998  (Secondary Super Admin — identical authorised permissions)
 *
 * Security Rules:
 *   - NEVER hardcodes, invents, prints, or logs any plaintext password.
 *   - Supports interactive masked-password terminal entry (recommended):
 *       node scripts/provision_super_admin.js Collins.998
 *   - Or secure non-interactive environment variable provisioning:
 *       TG_SUPER_ADMIN_USER=Collins.998 TG_SUPER_ADMIN_PASS=... node scripts/provision_super_admin.js
 *   - Enforces strong password policy (>= 12 chars, upper + lower + digit + symbol)
 *     and stores ONLY a memory-hard salted hash (Argon2id or scrypt N=32768,r=8,p=1).
 */

'use strict';

const readline = require('readline');
const superAdminService = require('../super_admin_service');

function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const origWrite = rl._writeToOutput;
    rl._writeToOutput = function (str) {
      if (str.includes(question)) {
        origWrite.call(rl, str);
      } else if (str === '\r\n' || str === '\n' || str === '\r') {
        origWrite.call(rl, '\n');
      } else {
        origWrite.call(rl, '*');
      }
    };
    rl.question(question, (answer) => {
      rl.close();
      resolve(String(answer || ''));
    });
  });
}

async function main() {
  const cliArgUser = process.argv[2] && !process.argv[2].startsWith('-') ? String(process.argv[2]).trim() : '';
  const username = cliArgUser || String(process.env.TG_SUPER_ADMIN_USER || '').trim();
  const displayName = String(process.env.TG_SUPER_ADMIN_NAME || '').trim() || undefined;

  if (!username) {
    console.error('Usage:');
    console.error('  Interactive (masked password): node scripts/provision_super_admin.js Collins.998');
    console.error('  Env-based:                     TG_SUPER_ADMIN_USER=Collins.998 TG_SUPER_ADMIN_PASS=<secret> node scripts/provision_super_admin.js');
    process.exit(1);
  }

  let password = String(process.env.TG_SUPER_ADMIN_PASS || '');
  if (!password) {
    if (!process.stdin.isTTY) {
      console.error('ERROR: No password provided via TG_SUPER_ADMIN_PASS and stdin is not an interactive terminal.');
      process.exit(1);
    }
    const p1 = await promptHidden(`Enter strong password for Super Admin "${username}" (>=12 chars, upper/lower/digit/symbol): `);
    const p2 = await promptHidden(`Confirm password for Super Admin "${username}": `);
    if (p1 !== p2) {
      console.error('ERROR: Passwords do not match. Aborting without changes.');
      process.exit(1);
    }
    password = p1;
  }

  try {
    const result = superAdminService.provisionExclusiveSuperAdmin({ username, password, displayName });
    const accounts = superAdminService.listAuthorizedSuperAdmins();
    console.log(JSON.stringify({
      success: true,
      id: result.id,
      username: result.username,
      role: 'super_admin',
      status: 'active',
      created: Boolean(result.created),
      updated: Boolean(result.updated),
      hashAlgorithm: result.algorithm || 'memory-hard-kdf',
      capabilityCount: result.capabilities ? result.capabilities.length : 0,
      authorizedSuperAdminsInDb: accounts.accounts.map(a => ({ id: a.id, username: a.username, role: a.role, status: a.status }))
    }, null, 2));
  } catch (err) {
    console.error('PROVISIONING ERROR:', err.message);
    process.exit(1);
  }
}

main();
