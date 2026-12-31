/**
 * Torch Grab — Standard AES-256-GCM Field-Level Encryption Vault
 *
 * Uses Node.js native OpenSSL `aes-256-gcm` with:
 *  - 256-bit key loaded exclusively from `process.env.TG_DATA_ENCRYPTION_KEY` (stored outside DB in .env)
 *  - Cryptographically random 96-bit (12-byte) IV per encrypted value
 *  - 128-bit GCM authentication tag (detects any tampering)
 *  - Transparent backward-compatible plaintext read fallback for legacy rows
 */

'use strict';

const crypto = require('crypto');

const PREFIX = 'enc:v1:';

function getEncryptionKeyBuffer() {
  const raw = String(process.env.TG_DATA_ENCRYPTION_KEY || '').trim();
  if (!raw) return null;
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, 'hex');
  }
  // Derive fixed 256-bit key cleanly if passphrase-style secret was supplied
  return crypto.createHash('sha256').update(raw, 'utf8').digest();
}

function isVaultConfigured() {
  return Boolean(getEncryptionKeyBuffer());
}

function encryptText(plaintext) {
  const str = String(plaintext ?? '');
  const key = getEncryptionKeyBuffer();
  if (!key) return str;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(str, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptText(stored) {
  const str = String(stored ?? '');
  if (!str.startsWith(PREFIX)) {
    return str; // Backward-compatible legacy plaintext
  }
  const key = getEncryptionKeyBuffer();
  if (!key) {
    throw new Error('TG_DATA_ENCRYPTION_KEY is required to decrypt stored sensitive records.');
  }
  const body = str.slice(PREFIX.length);
  const parts = body.split(':');
  if (parts.length !== 3) {
    throw new Error('Malformed encrypted vault payload.');
  }
  const iv = Buffer.from(parts[0], 'hex');
  const tag = Buffer.from(parts[1], 'hex');
  const ciphertext = Buffer.from(parts[2], 'hex');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}

function encryptJson(obj) {
  return encryptText(JSON.stringify(obj ?? {}));
}

function decryptJson(stored, fallback = {}) {
  try {
    const plain = decryptText(stored);
    return JSON.parse(plain || '{}');
  } catch (_err) {
    return fallback;
  }
}

module.exports = {
  isVaultConfigured,
  encryptText,
  decryptText,
  encryptJson,
  decryptJson
};
