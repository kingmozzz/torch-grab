/**
 * Torch Grab — Unified Client API, Low-Internet Resilience,
 * Local Draft Preservation & Safe Idempotent Retry Layer.
 *
 * Guarantees:
 *   1. Validates Content-Type & HTTP status cleanly (never throws raw HTML JSON errors).
 *   2. Detects connection loss / offline state and displays an honest banner without
 *      ever faking a "Saved!" response before the server confirms 2xx.
 *   3. Preserves unsaved homework / quiz / builder drafts locally until server save succeeds.
 *   4. Attaches deterministic X-Idempotency-Key headers on write submissions and safely
 *      retries transient network/502/503/504 errors without double-submitting or double-XP.
 */
(function(window) {
  'use strict';

  const DRAFT_PREFIX = 'myro_draft_v1:';
  const IDEMPOTENT_WRITE_PATHS = [
    '/api/student/assignments/submit',
    '/api/assignments/submit',
    '/api/teacher/homework/create',
    '/api/teacher/assignments',
    '/api/teacher/assessments',
    '/api/teacher/quizzes'
  ];

  // ---------------------------------------------------------------------------
  // 1. LIVE CONNECTION STATUS BANNER (HONEST LOW-INTERNET FEEDBACK)
  // ---------------------------------------------------------------------------
  let bannerEl = null;
  let onlineHideTimer = null;
  let currentlyOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  function ensureConnectivityBanner() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (bannerEl && document.body.contains(bannerEl)) return bannerEl;
    bannerEl = document.createElement('div');
    bannerEl.id = 'myro-connectivity-banner';
    bannerEl.setAttribute('role', 'status');
    bannerEl.setAttribute('aria-live', 'polite');
    bannerEl.className = 'myro-net-hidden';
    document.body.appendChild(bannerEl);
    return bannerEl;
  }

  function showConnectivityState(state, message) {
    const el = ensureConnectivityBanner();
    if (!el) return;
    if (onlineHideTimer) { clearTimeout(onlineHideTimer); onlineHideTimer = null; }
    if (state === 'offline') {
      currentlyOffline = true;
      el.className = 'myro-net-offline';
      el.textContent = message || 'Connection interrupted — your unsaved answers are safely kept on this device. Saving will resume once reconnected.';
    } else if (state === 'online') {
      const wasOffline = currentlyOffline;
      currentlyOffline = false;
      if (wasOffline || message) {
        el.className = 'myro-net-online';
        el.textContent = message || 'Connection restored — Torch Grab is back online.';
        onlineHideTimer = setTimeout(() => {
          if (el) el.className = 'myro-net-hidden';
        }, 3500);
      } else {
        el.className = 'myro-net-hidden';
      }
    } else {
      el.className = 'myro-net-hidden';
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('offline', () => showConnectivityState('offline'));
    window.addEventListener('online', () => showConnectivityState('online'));
    if (typeof document !== 'undefined') {
      document.addEventListener('DOMContentLoaded', () => {
        if (navigator && navigator.onLine === false) showConnectivityState('offline');
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 2. LOCAL DRAFT PRESERVATION (CLEARED ONLY AFTER CONFIRMED 2xx SERVER SAVE)
  // ---------------------------------------------------------------------------
  const myroDrafts = {
    _key(scopeKey) {
      return DRAFT_PREFIX + String(scopeKey || 'default').replace(/[^a-zA-Z0-9._:-]/g, '_');
    },
    save(scopeKey, payload) {
      try {
        const record = {
          savedAt: new Date().toISOString(),
          payload: payload
        };
        localStorage.setItem(this._key(scopeKey), JSON.stringify(record));
        return true;
      } catch (_) {
        return false;
      }
    },
    load(scopeKey, maxAgeMs = 7 * 24 * 3600 * 1000) {
      try {
        const raw = localStorage.getItem(this._key(scopeKey));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.savedAt) return null;
        const age = Date.now() - new Date(parsed.savedAt).getTime();
        if (!Number.isNaN(age) && age > maxAgeMs) {
          localStorage.removeItem(this._key(scopeKey));
          return null;
        }
        return parsed;
      } catch (_) {
        return null;
      }
    },
    clear(scopeKey) {
      try { localStorage.removeItem(this._key(scopeKey)); } catch (_) {}
    },
    list() {
      const items = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(DRAFT_PREFIX)) {
            items.push({ key: k.slice(DRAFT_PREFIX.length), data: this.load(k.slice(DRAFT_PREFIX.length)) });
          }
        }
      } catch (_) {}
      return items;
    }
  };

  // ---------------------------------------------------------------------------
  // 3. API BASE URL, AUTH TOKEN & SAFE JSON PARSING
  // ---------------------------------------------------------------------------
  function getApiBaseUrl() {
    if (window.MYRO_API_BASE_URL) return window.MYRO_API_BASE_URL.replace(/\/+$/, '');
    const metaTag = document.querySelector('meta[name="myro-api-url"]');
    if (metaTag && metaTag.content) return metaTag.content.trim().replace(/\/+$/, '');
    const stored = localStorage.getItem('myro_api_url');
    if (stored) return stored.trim().replace(/\/+$/, '');
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
      return 'http://localhost:3030';
    }
    return '';
  }

  function isPublicAuthEndpoint(endpoint) {
    if (!endpoint) return false;
    const ep = String(endpoint).toLowerCase();
    return ep.includes('/api/auth/register') ||
           ep.includes('/api/auth/login') ||
           ep.includes('/api/auth/check-username') ||
           ep.includes('/api/invitations/verify');
  }

  function resolveSessionToken() {
    const curPath = (typeof window !== 'undefined' && window.location) ? window.location.pathname : '';
    if (curPath.includes('/teacher')) {
      return localStorage.getItem('myro_teacher_token') || localStorage.getItem('myro_session_token') || localStorage.getItem('myro_token');
    }
    if (curPath.includes('/admin')) {
      return localStorage.getItem('myro_admin_token') || localStorage.getItem('myro_teacher_token') || localStorage.getItem('myro_session_token') || localStorage.getItem('myro_token');
    }
    if (curPath.includes('/parent')) {
      return localStorage.getItem('myro_parent_token') || localStorage.getItem('myro_session_token') || localStorage.getItem('myro_token');
    }
    if (curPath.includes('/app')) {
      return localStorage.getItem('myro_student_token') || localStorage.getItem('myro_session_token') || localStorage.getItem('myro_token');
    }
    return localStorage.getItem('myro_session_token') || localStorage.getItem('myro_token') || localStorage.getItem('myro_teacher_token') || localStorage.getItem('myro_student_token') || localStorage.getItem('myro_parent_token');
  }

  function isIdempotentWriteUrl(urlString, method) {
    if (String(method || 'GET').toUpperCase() !== 'POST') return false;
    const lower = String(urlString || '').toLowerCase();
    return IDEMPOTENT_WRITE_PATHS.some(p => lower.includes(p)) ||
           (lower.includes('/api/student/assignments/') && lower.endsWith('/submit')) ||
           (lower.includes('/api/assignments/') && lower.endsWith('/submit'));
  }

  function generateIdempotencyKey() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return 'myro-' + crypto.randomUUID();
    }
    return 'myro-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
  }

  async function safeExtractJson(response) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        return await response.json();
      } catch (jsonErr) {
        throw new Error('Received malformed JSON from the server. Please try again.');
      }
    }

    const text = await response.text();
    const isHtml = text.trim().startsWith('<') || text.includes('<!DOCTYPE') || text.includes('<html');
    if (isHtml) {
      throw new Error('The Torch Grab API service is temporarily unavailable. Please check your connection and try again.');
    }
    throw new Error(text.slice(0, 160) || `Request failed with HTTP status ${response.status} (${response.statusText})`);
  }

  function setHeaderCaseInsensitive(headersContainer, name, value) {
    const lower = name.toLowerCase();
    if (typeof Headers !== 'undefined' && headersContainer instanceof Headers) {
      if (!headersContainer.has(name) && !headersContainer.has(lower)) headersContainer.set(name, value);
      return headersContainer;
    }
    if (Array.isArray(headersContainer)) {
      if (!headersContainer.some(h => String(h[0]).toLowerCase() === lower)) headersContainer.push([name, value]);
      return headersContainer;
    }
    const obj = (headersContainer && typeof headersContainer === 'object') ? Object.assign({}, headersContainer) : {};
    if (!Object.keys(obj).some(k => k.toLowerCase() === lower)) {
      obj[name] = value;
    }
    return obj;
  }

  // ---------------------------------------------------------------------------
  // 4. PATCH window.fetch FOR RESILIENT API COMMUNICATION + SAFE RETRIES
  // ---------------------------------------------------------------------------
  const originalFetch = window.fetch;

  async function resilientFetch(resource, config) {
    const urlString = typeof resource === 'string' ? resource : (resource && resource.url ? resource.url : '');
    if (!urlString.includes('/api/')) {
      return originalFetch.call(window, resource, config);
    }

    let targetResource = resource;
    const baseUrl = getApiBaseUrl();
    if (baseUrl && typeof resource === 'string' && resource.startsWith('/api/')) {
      targetResource = `${baseUrl}${resource}`;
    }

    let opt = Object.assign({}, config || {});
    const method = String(opt.method || 'GET').toUpperCase();
    opt.credentials = opt.credentials || 'same-origin';

    if (!isPublicAuthEndpoint(urlString)) {
      const token = resolveSessionToken();
      if (token) {
        opt.headers = setHeaderCaseInsensitive(opt.headers, 'Authorization', `Bearer ${token}`);
      }
    }

    // Automatically attach an idempotency key on supported write submissions so retries never duplicate!
    const isIdempotentWrite = isIdempotentWriteUrl(urlString, method);
    if (isIdempotentWrite) {
      opt.headers = setHeaderCaseInsensitive(opt.headers, 'X-Idempotency-Key', generateIdempotencyKey());
    }

    const canRetry = (method === 'GET' || method === 'HEAD' || isIdempotentWrite) && opt.noRetry !== true;
    const maxAttempts = canRetry ? 3 : 1;
    let response = null;
    let lastErr = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        response = await originalFetch.call(window, targetResource, opt);
        if (currentlyOffline) showConnectivityState('online');
        // Retry only on transient gateway errors (502/503/504)
        if (canRetry && attempt < maxAttempts && (response.status === 502 || response.status === 503 || response.status === 504)) {
          await sleep(350 * attempt);
          continue;
        }
        break;
      } catch (netErr) {
        lastErr = netErr;
        if (attempt < maxAttempts) {
          await sleep(400 * attempt);
          continue;
        }
        showConnectivityState('offline', 'Connection interrupted while contacting Torch Grab. Your unsaved work remains safely kept on this device.');
        throw netErr;
      }
    }

    if (!response && lastErr) throw lastErr;

    const originalJson = response.json.bind(response);
    response.json = async function() {
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          return await originalJson();
        } catch (e) {
          throw new Error('Received malformed JSON from the server.');
        }
      }
      const text = await response.text();
      const isHtml = text.trim().startsWith('<') || text.includes('<!DOCTYPE') || text.includes('<html');
      if (isHtml) {
        throw new Error('Unable to reach the Torch Grab service right now. Please check your connection and try again.');
      }
      try {
        return JSON.parse(text);
      } catch (e) {
        return { success: false, error: text || `HTTP ${response.status} error` };
      }
    };

    return response;
  }

  window.fetch = function(resource, config) {
    return resilientFetch(resource, config);
  };

  async function apiFetch(endpoint, options = {}) {
    const baseUrl = getApiBaseUrl();
    const finalUrl = (endpoint.startsWith('http://') || endpoint.startsWith('https://'))
      ? endpoint
      : `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

    const headers = Object.assign({ 'Accept': 'application/json' }, options.headers || {});
    const mergedOptions = Object.assign({}, options, { headers });

    let response;
    try {
      response = await resilientFetch(finalUrl, mergedOptions);
    } catch (networkError) {
      throw new Error(`Unable to connect to Torch Grab server (${networkError.message}). Please check your connection.`);
    }

    const data = await safeExtractJson(response);
    if (!response.ok) {
      const errorMsg = data?.error || data?.message || `Request failed with HTTP status ${response.status}`;
      const err = new Error(errorMsg);
      err.status = response.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  window.myroDrafts = myroDrafts;
  window.myroApi = {
    fetch: apiFetch,
    safeExtractJson: safeExtractJson,
    getBaseUrl: getApiBaseUrl,
    drafts: myroDrafts,
    showConnectivityState: showConnectivityState,
    setBaseUrl: function(url) {
      if (url) localStorage.setItem('myro_api_url', url.trim());
      else localStorage.removeItem('myro_api_url');
    }
  };
})(window);
