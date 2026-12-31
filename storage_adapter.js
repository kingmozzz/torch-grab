/**
 * Myro Educational Platform — Authoritative Storage Adapter
 * 
 * Provides unified, multi-tier data persistence across:
 * Tier 1: Netlify Blobs (shared serverless object store across multi-container Netlify functions)
 * Tier 2: External REST / KV Database URL (Supabase, Upstash Redis REST, DynamoDB REST, etc.)
 * Tier 3: Local file storage (data/db.json & data/teacher_db.json) with atomic writes
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

let netlifyBlobsSdk = null;
try {
  netlifyBlobsSdk = require('@netlify/blobs');
} catch (e) {
  // @netlify/blobs not installed locally; will use REST fallback
}

class StorageAdapter {
  constructor() {
    this.primaryDataDir = process.env.MYRO_DATA_DIR || path.join(__dirname, 'data');
    this.fallbackDataDir = path.join(os.tmpdir(), 'myro_data');
    this.environmentName = this.resolveEnvironmentName();
    this.blobStoreName = this.resolveBlobStoreName(this.environmentName);
    this.blobsContext = this.parseNetlifyBlobsContext();
    this.externalDbUrl = process.env.MYRO_DATABASE_URL || process.env.MYRO_STORAGE_URL || null;
    this.externalDbToken = process.env.MYRO_DATABASE_TOKEN || process.env.MYRO_STORAGE_TOKEN || null;
    this.blobStore = null;

    this.pendingWrites = new Map(); // key -> Promise
    this.cacheInvalidators = [];
    this.lastSyncTimestamp = null;
    this.lastSyncSuccess = null;
    this.lastSyncError = null;
    this.isProductionServerless = !!(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);

    // Determine active persistence mode
    if (this.externalDbUrl) {
      this.persistenceMode = 'external_rest';
    } else if (this.blobsContext && this.blobsContext.token && this.blobsContext.siteID) {
      this.persistenceMode = 'netlify_blobs';
    } else {
      this.persistenceMode = 'filesystem';
    }
  }

  registerCacheInvalidator(fn) {
    if (typeof fn === 'function') {
      this.cacheInvalidators.push(fn);
    }
  }

  invalidateCaches() {
    for (const fn of this.cacheInvalidators) {
      try { fn(); } catch (e) {}
    }
  }

  isPersistentStorageConfigured() {
    return this.persistenceMode === 'netlify_blobs' || this.persistenceMode === 'external_rest';
  }

  /**
   * Connects Netlify Functions v1 Lambda `event.blobs` context on each invocation
   * so `@netlify/blobs` and REST Blobs storage work seamlessly across Lambda cold starts.
   */
  connectNetlifyEvent(event) {
    if (!event || typeof event !== 'object') return false;
    let connected = false;

    // 1. Official @netlify/blobs Lambda v1 bridge (sets global/env Blobs context from event.blobs)
    if (event.blobs && netlifyBlobsSdk && typeof netlifyBlobsSdk.connectLambda === 'function') {
      try {
        netlifyBlobsSdk.connectLambda(event);
        connected = true;
      } catch (err) {
        console.warn('[StorageAdapter] connectLambda notice:', err.message);
      }
    }

    // 2. Re-parse process.env.NETLIFY_BLOBS_CONTEXT OR decode event.blobs directly
    let ctx = this.parseNetlifyBlobsContext();
    if ((!ctx || !ctx.token) && typeof event.blobs === 'string' && event.blobs.trim()) {
      try {
        const raw = event.blobs.trim();
        const parsed = raw.startsWith('{')
          ? JSON.parse(raw)
          : JSON.parse(Buffer.from(raw, 'base64').toString('utf8'));
        if (parsed && parsed.token) {
          ctx = {
            token: parsed.token,
            siteID: parsed.siteID || process.env.SITE_ID || process.env.NETLIFY_SITE_ID || null,
            edgeURL: parsed.url || parsed.edgeURL || null,
            apiURL: parsed.apiURL || 'https://api.netlify.com'
          };
        }
      } catch (_e) {}
    }

    if (ctx && ctx.token) {
      const changed = !this.blobsContext || this.blobsContext.token !== ctx.token || this.blobsContext.siteID !== ctx.siteID;
      this.blobsContext = ctx;
      this.environmentName = this.resolveEnvironmentName();
      this.blobStoreName = this.resolveBlobStoreName(this.environmentName);
      if (changed) this.blobStore = null; // refresh SDK store with latest invocation token
      if (!this.externalDbUrl) {
        this.persistenceMode = 'netlify_blobs';
      }
      connected = true;
    }

    return connected;
  }

  resolveEnvironmentName() {
    const explicit = String(process.env.TORCHGRAB_ENV || process.env.MYRO_ENV || '').trim().toLowerCase();
    if (['development', 'staging', 'production'].includes(explicit)) return explicit;
    if (String(process.env.CONTEXT || '').toLowerCase() === 'deploy-preview' || String(process.env.CONTEXT || '').toLowerCase() === 'branch-deploy') {
      return 'staging';
    }
    if (
      String(process.env.NODE_ENV || '').toLowerCase() === 'production' ||
      Boolean(process.env.NETLIFY) ||
      Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
      Boolean(process.env.NETLIFY_BLOBS_CONTEXT) ||
      Boolean(process.env.RENDER) ||
      Boolean(this.blobsContext && this.blobsContext.token)
    ) {
      return 'production';
    }
    return 'development';
  }

  resolveBlobStoreName(envName) {
    if (process.env.TORCHGRAB_BLOB_STORE) return String(process.env.TORCHGRAB_BLOB_STORE).trim();
    if (envName === 'staging') return 'myro_store_staging';
    if (envName === 'development') return 'myro_store_dev';
    // Preserve 'myro_store' for production so existing production records are NEVER orphaned
    return 'myro_store';
  }

  getNetlifyBlobStore() {
    if (this.blobStore) return this.blobStore;
    if (!netlifyBlobsSdk || typeof netlifyBlobsSdk.getStore !== 'function') return null;
    try {
      const opts = { name: this.blobStoreName || 'myro_store' };
      if (this.blobsContext && this.blobsContext.siteID && this.blobsContext.token) {
        opts.siteID = this.blobsContext.siteID;
        opts.token = this.blobsContext.token;
        if (this.blobsContext.edgeURL) opts.edgeURL = this.blobsContext.edgeURL;
        if (this.blobsContext.apiURL) opts.apiURL = this.blobsContext.apiURL;
      }
      this.blobStore = netlifyBlobsSdk.getStore(opts);
      return this.blobStore;
    } catch (err) {
      console.warn('[StorageAdapter] Could not initialize @netlify/blobs store:', err.message);
      return null;
    }
  }

  parseNetlifyBlobsContext() {
    try {
      const raw = process.env.NETLIFY_BLOBS_CONTEXT;
      if (!raw) {
        if (process.env.NETLIFY_BLOBS_TOKEN && process.env.NETLIFY_SITE_ID) {
          return {
            token: process.env.NETLIFY_BLOBS_TOKEN,
            siteID: process.env.NETLIFY_SITE_ID,
            apiURL: process.env.NETLIFY_BLOBS_API_URL || 'https://api.netlify.com'
          };
        }
        return null;
      }
      if (raw.startsWith('{')) {
        return JSON.parse(raw);
      }
      const decoded = Buffer.from(raw, 'base64').toString('utf8');
      return JSON.parse(decoded);
    } catch (e) {
      return null;
    }
  }

  resolveLocalPath(filename) {
    if (!this._pathCache) this._pathCache = new Map();
    if (this._pathCache.has(filename)) return this._pathCache.get(filename);
    const primaryFile = path.join(this.primaryDataDir, filename);
    try {
      if (!fs.existsSync(this.primaryDataDir)) {
        fs.mkdirSync(this.primaryDataDir, { recursive: true });
      }
      const testFile = path.join(this.primaryDataDir, `.test_write_${Date.now()}_${Math.random()}`);
      fs.writeFileSync(testFile, 'ok', 'utf8');
      fs.unlinkSync(testFile);
      const res = { path: primaryFile, readOnly: false };
      this._pathCache.set(filename, res);
      return res;
    } catch (e) {
      if (!fs.existsSync(this.fallbackDataDir)) {
        try { fs.mkdirSync(this.fallbackDataDir, { recursive: true }); } catch(err){}
      }
      const fallbackFile = path.join(this.fallbackDataDir, filename);
      if (!fs.existsSync(fallbackFile) && fs.existsSync(primaryFile)) {
        try { fs.copyFileSync(primaryFile, fallbackFile); } catch(err){}
      }
      const res = { path: fallbackFile, readOnly: true };
      this._pathCache.set(filename, res);
      return res;
    }
  }

  // Crash-safe atomic file write using unique temporary swap file + fsync + Windows rename retry
  atomicWriteFile(targetPath, data) {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
    }
    const randSuffix = crypto.randomBytes(6).toString('hex');
    const tmpPath = `${targetPath}.tmp.${process.pid}.${Date.now()}.${randSuffix}`;
    const payload = typeof data === 'string' ? data : JSON.stringify(data);
    try {
      const fd = fs.openSync(tmpPath, 'w');
      try {
        fs.writeSync(fd, payload, 0, 'utf8');
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }

      // Retry rename briefly on Windows EPERM/EBUSY lock contention
      let renamed = false;
      let lastErr = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          fs.renameSync(tmpPath, targetPath);
          renamed = true;
          break;
        } catch (renErr) {
          lastErr = renErr;
          if (renErr && (renErr.code === 'EPERM' || renErr.code === 'EBUSY' || renErr.code === 'EACCES')) {
            const waitUntil = Date.now() + (10 * (attempt + 1));
            while (Date.now() < waitUntil) { /* brief synchronous backoff */ }
          } else {
            break;
          }
        }
      }
      if (!renamed) throw lastErr || new Error('Atomic rename failed');
      return true;
    } catch (err) {
      // Clean up temp file if still present; never leave corrupted half-written target
      try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch (_) {}
      console.error(`[StorageAdapter] Atomic write failed for ${targetPath}:`, err.message);
      return false;
    }
  }

  // Enqueue remote persistence on write
  enqueueRemoteSync(key, data) {
    if (this.persistenceMode === 'filesystem') return;

    const promise = (async () => {
      try {
        if (this.persistenceMode === 'netlify_blobs') {
          await this.saveToNetlifyBlobs(key, data);
        } else if (this.persistenceMode === 'external_rest') {
          await this.saveToExternalRest(key, data);
        }
        this.lastSyncSuccess = true;
        this.lastSyncTimestamp = new Date().toISOString();
      } catch (err) {
        this.lastSyncSuccess = false;
        this.lastSyncError = err.message;
        console.error(`[StorageAdapter] Remote sync failed for ${key}:`, err.message);
      } finally {
        this.pendingWrites.delete(key);
      }
    })();

    this.pendingWrites.set(key, promise);
  }

  // Flush all pending writes (awaited before serverless function returns)
  async flush() {
    if (this.pendingWrites.size === 0) return { success: true, count: 0 };
    const entries = Array.from(this.pendingWrites.entries());
    const results = await Promise.allSettled(entries.map(([, p]) => p));
    let allSucceeded = true;
    const errors = [];
    results.forEach((res, idx) => {
      if (res.status === 'rejected') {
        allSucceeded = false;
        errors.push(`${entries[idx][0]}: ${res.reason?.message || 'rejected'}`);
      }
    });
    return { success: allSucceeded, count: entries.length, errors };
  }

  // Synchronise SQLite database (`myro_assessment.sqlite`) across Netlify Blobs / External REST containers
  async syncSqliteFromRemote() {
    if (this.persistenceMode !== 'netlify_blobs' && this.persistenceMode !== 'external_rest') return false;
    try {
      const remoteObj = this.persistenceMode === 'netlify_blobs'
        ? await this.fetchFromNetlifyBlobs('sqlite_assessment_b64')
        : await this.fetchFromExternalRest('sqlite_assessment_b64');
      if (remoteObj && typeof remoteObj.b64 === 'string' && remoteObj.b64.length > 100) {
        const { path: localSqlitePath } = this.resolveLocalPath('myro_assessment.sqlite');
        const buf = Buffer.from(remoteObj.b64, 'base64');
        const dir = path.dirname(localSqlitePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        try {
          const assessmentDb = require('./assessment_db');
          if (typeof assessmentDb.closeAndReset === 'function') assessmentDb.closeAndReset();
        } catch (_rstErr) {}
        // Remove any stale WAL/SHM sidecar files before atomic swap so SQLite never replays stale WAL pages
        for (const suffix of ['-wal', '-shm']) {
          try {
            if (fs.existsSync(localSqlitePath + suffix)) fs.unlinkSync(localSqlitePath + suffix);
          } catch (_walErr) {}
        }
        const tmpPath = `${localSqlitePath}.sync.${process.pid}.${Date.now()}.tmp`;
        fs.writeFileSync(tmpPath, buf);
        fs.renameSync(tmpPath, localSqlitePath);
        return true;
      }
    } catch (err) {
      console.warn('[StorageAdapter] syncSqliteFromRemote warning:', err.message);
    }
    return false;
  }

  async saveSqliteToRemote() {
    if (this.persistenceMode !== 'netlify_blobs' && this.persistenceMode !== 'external_rest') return false;
    try {
      const { path: localSqlitePath } = this.resolveLocalPath('myro_assessment.sqlite');
      if (!fs.existsSync(localSqlitePath)) return false;
      try {
        const assessmentDb = require('./assessment_db');
        assessmentDb.getDb().exec('PRAGMA wal_checkpoint(TRUNCATE);');
      } catch (_chkErr) {}
      const buf = fs.readFileSync(localSqlitePath);
      if (buf.length > 0 && buf.length < 15 * 1024 * 1024) {
        const payload = {
          b64: buf.toString('base64'),
          bytes: buf.length,
          updatedAt: new Date().toISOString()
        };
        if (this.persistenceMode === 'netlify_blobs') {
          await this.saveToNetlifyBlobs('sqlite_assessment_b64', payload);
        } else {
          await this.saveToExternalRest('sqlite_assessment_b64', payload);
        }
        return true;
      }
    } catch (err) {
      console.warn('[StorageAdapter] saveSqliteToRemote warning:', err.message);
    }
    return false;
  }

  // Synchronize authoritative state from remote store into local memory/files
  async syncFromRemote() {
    if (this.persistenceMode === 'filesystem') return;

    try {
      let hasUpdates = false;
      const keys = ['db', 'teacher_db'];
      for (const key of keys) {
        let remoteData = null;
        if (this.persistenceMode === 'netlify_blobs') {
          remoteData = await this.fetchFromNetlifyBlobs(key);
        } else if (this.persistenceMode === 'external_rest') {
          remoteData = await this.fetchFromExternalRest(key);
        }

        if (remoteData && typeof remoteData === 'object') {
          const filename = key === 'db' ? 'db.json' : 'teacher_db.json';
          const { path: localPath } = this.resolveLocalPath(filename);
          this.atomicWriteFile(localPath, remoteData);
          hasUpdates = true;
        }
      }
      if (hasUpdates) {
        this.invalidateCaches();
      }
      this.lastSyncSuccess = true;
      this.lastSyncTimestamp = new Date().toISOString();
    } catch (err) {
      this.lastSyncSuccess = false;
      this.lastSyncError = err.message;
      console.warn('[StorageAdapter] syncFromRemote warning:', err.message);
    }
  }

  // Netlify Blobs SDK & REST operations
  async fetchFromNetlifyBlobs(key) {
    // 1. Try official @netlify/blobs SDK if available
    const store = this.getNetlifyBlobStore();
    if (store && typeof store.get === 'function') {
      try {
        const sdkData = await store.get(key, { type: 'json' });
        if (sdkData !== null && sdkData !== undefined) {
          return sdkData;
        }
      } catch (err) {
        console.warn(`[StorageAdapter] @netlify/blobs SDK get failed for ${key}:`, err.message);
      }
    }

    // 2. Fallback to direct REST API
    if (!this.blobsContext || !globalThis.fetch) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const storeName = encodeURIComponent(this.blobStoreName || 'myro_store');
      const url = `${this.blobsContext.apiURL || 'https://api.netlify.com'}/api/v1/blobs/${this.blobsContext.siteID}/${storeName}/${key}`;
      const res = await globalThis.fetch(url, {
        signal: controller.signal,
        headers: {
          'Authorization': `Bearer ${this.blobsContext.token}`
        }
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn(`[StorageAdapter] Netlify Blobs REST fetch failed for ${key}:`, err.message);
    } finally {
      clearTimeout(timer);
    }
    return null;
  }

  async saveToNetlifyBlobs(key, data) {
    // 1. Try official @netlify/blobs SDK if available
    const store = this.getNetlifyBlobStore();
    if (store && typeof store.setJSON === 'function') {
      try {
        await store.setJSON(key, data);
        return true;
      } catch (err) {
        console.warn(`[StorageAdapter] @netlify/blobs SDK setJSON failed for ${key}:`, err.message);
      }
    }

    // 2. Fallback to direct REST API
    if (!this.blobsContext || !globalThis.fetch) return false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const storeName = encodeURIComponent(this.blobStoreName || 'myro_store');
      const url = `${this.blobsContext.apiURL || 'https://api.netlify.com'}/api/v1/blobs/${this.blobsContext.siteID}/${storeName}/${key}`;
      const res = await globalThis.fetch(url, {
        method: 'PUT',
        signal: controller.signal,
        headers: {
          'Authorization': `Bearer ${this.blobsContext.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res.ok;
    } catch (err) {
      console.warn(`[StorageAdapter] Netlify Blobs REST save failed for ${key}:`, err.message);
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  // External REST / KV operations (Tier 2)
  async fetchFromExternalRest(key) {
    if (!this.externalDbUrl || !globalThis.fetch) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const baseUrl = this.externalDbUrl.replace(/\/+$/, '');
      const url = `${baseUrl}/${key}`;
      const headers = { 'Accept': 'application/json' };
      if (this.externalDbToken) {
        headers['Authorization'] = `Bearer ${this.externalDbToken}`;
      }
      const res = await globalThis.fetch(url, { signal: controller.signal, headers });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn(`[StorageAdapter] External DB fetch failed for ${key}:`, err.message);
    } finally {
      clearTimeout(timer);
    }
    return null;
  }

  async saveToExternalRest(key, data) {
    if (!this.externalDbUrl || !globalThis.fetch) return false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const baseUrl = this.externalDbUrl.replace(/\/+$/, '');
      const url = `${baseUrl}/${key}`;
      const headers = { 'Content-Type': 'application/json' };
      if (this.externalDbToken) {
        headers['Authorization'] = `Bearer ${this.externalDbToken}`;
      }
      const res = await globalThis.fetch(url, {
        method: 'PUT',
        signal: controller.signal,
        headers,
        body: JSON.stringify(data)
      });
      return res.ok;
    } catch (err) {
      console.warn(`[StorageAdapter] External DB save failed for ${key}:`, err.message);
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  getStatus() {
    const isConfigured = this.isPersistentStorageConfigured();
    const hasWarning = this.isProductionServerless && !isConfigured;
    return {
      environment: this.environmentName || 'development',
      blobStoreName: this.blobStoreName || 'myro_store',
      persistenceMode: this.persistenceMode,
      isProductionServerless: this.isProductionServerless,
      persistentStorageConfigured: isConfigured,
      blobsEnabled: !!(this.blobsContext && this.blobsContext.token),
      blobsSiteId: this.blobsContext?.siteID || null,
      externalDbConfigured: !!this.externalDbUrl,
      externalDbUrl: this.externalDbUrl ? this.externalDbUrl.split('?')[0] : null,
      pendingWritesCount: this.pendingWrites.size,
      lastSyncTimestamp: this.lastSyncTimestamp,
      lastSyncSuccess: this.lastSyncSuccess,
      lastSyncError: this.lastSyncError,
      localDir: this.primaryDataDir,
      tmpFallback: this.fallbackDataDir,
      warning: hasWarning
        ? 'CRITICAL: Running in serverless production without persistent storage (Netlify Blobs or MYRO_DATABASE_URL). Data written to ephemeral /tmp will not survive container recycles.'
        : null
    };
  }
}

const storageAdapter = new StorageAdapter();
module.exports = storageAdapter;
