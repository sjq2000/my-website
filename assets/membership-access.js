(function () {
  'use strict';

  const TOKEN_KEY = 'sjq-gene-member-session';
  const CACHE_KEY = 'sjq-member-access-v1';
  const API = (document.querySelector('meta[name="gene-membership-api"]')?.content ||
    'https://gene-lab-checkout.sjqlab.workers.dev').replace(/\/+$/, '');
  const FRESH = 5 * 60 * 1000;
  const CACHE_GRACE = 30 * 60 * 1000;

  let token = '';
  let email = '';
  let expires = 0;
  let checked = 0;
  let pending = null;
  let lastEvent = '';

  function readToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (_) { return ''; }
  }

  function fingerprint(value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index++) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36) + ':' + value.length;
  }

  function readCache(value) {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (!cached || cached.token !== fingerprint(value)) return null;
      return cached;
    } catch (_) {
      return null;
    }
  }

  function hydrate() {
    token = readToken();
    if (!token) {
      email = '';
      expires = 0;
      checked = 0;
      return;
    }
    const cached = readCache(token);
    email = cached ? String(cached.email || '') : '';
    expires = cached ? Number(cached.expires) || 0 : 0;
    checked = cached ? Number(cached.checked) || 0 : 0;
  }

  const active = () => Boolean(token && expires > Date.now() && checked > Date.now() - CACHE_GRACE);

  function snapshot() {
    return { active: active(), email, expires, checked };
  }

  function emit(force) {
    const key = JSON.stringify(snapshot());
    if (!force && key === lastEvent) return;
    lastEvent = key;
    window.dispatchEvent(new CustomEvent('sjq-member-access-change', { detail: snapshot() }));
  }

  function persist() {
    if (!token) return;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        token: fingerprint(token), email, expires, checked
      }));
    } catch (_) {}
  }

  function clearToken(value) {
    if (value && readToken() !== value) return;
    try { localStorage.removeItem(TOKEN_KEY); } catch (_) {}
    try { localStorage.removeItem(CACHE_KEY); } catch (_) {}
    token = '';
    email = '';
    expires = 0;
    checked = 0;
    lastEvent = '';
    emit(true);
  }

  function loadCachedState() {
    const current = readToken();
    const before = JSON.stringify(snapshot());
    hydrate();
    if (JSON.stringify(snapshot()) !== before) {
      lastEvent = '';
      emit(true);
    }
    return current;
  }

  function parseResponse(response) {
    return response.json().catch(() => ({}));
  }

  async function ensure(force) {
    const current = loadCachedState();
    if (!token) return false;
    if (!force && checked > Date.now() - FRESH) return active();
    if (pending) return pending;
    const requestToken = token;
    pending = (async () => {
      try {
        const response = await fetch(new URL('/membership/status', API), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + requestToken
          },
          body: '{}',
          credentials: 'omit',
          cache: 'no-store',
          signal: AbortSignal.timeout(20000)
        });
        const data = await parseResponse(response);
        if (readToken() !== requestToken) return active();
        if (response.ok) {
          email = String(data.email || '');
          expires = Number(data.expires) || 0;
          checked = Date.now();
          persist();
          emit(false);
        } else if (response.status === 401) {
          clearToken(requestToken);
        }
      } catch (_) {
        // A temporary network failure must not revoke a locally verified,
        // unexpired membership. The cached verification has its own grace period.
      }
      return active();
    })();
    try { return await pending; } finally { pending = null; }
  }

  async function request(path, body) {
    const current = loadCachedState();
    if (!token) {
      const error = new Error('login');
      error.status = 401;
      throw error;
    }
    const response = await fetch(new URL('/membership/' + path, API), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify(body || {}),
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(25000)
    });
    const data = await parseResponse(response);
    if (response.status === 401) clearToken(current || token);
    if (!response.ok) {
      const error = new Error(data.error || 'unavailable');
      error.status = response.status;
      error.code = data.error || '';
      throw error;
    }
    return data;
  }

  hydrate();
  window.SJQMemberAccess = Object.freeze({
    isUnlocked: active,
    ensure,
    refresh: () => ensure(true),
    request,
    getState: snapshot
  });

  window.addEventListener('storage', event => {
    if (![TOKEN_KEY, CACHE_KEY, null].includes(event.key)) return;
    loadCachedState();
    if (token) ensure();
  });

  function refreshIfStale() {
    if (token && checked <= Date.now() - FRESH) ensure();
  }
  window.addEventListener('focus', refreshIfStale);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshIfStale();
  });

  Promise.resolve().then(() => {
    emit(true);
    if (token) ensure();
  });
})();
