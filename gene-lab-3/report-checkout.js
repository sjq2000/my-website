(function () {
  'use strict';

  const orderKey = 'gl2-gene-report-orders';
  const returnKey = 'gl2-gene-report-return-session';
  const sessionPattern = /^cs_(live|test)_[A-Za-z0-9]{10,250}$/;
  const encoder = new TextEncoder();

  async function digest(value) {
    const buffer = await crypto.subtle.digest('SHA-256', encoder.encode(value));
    return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function read(storage, key, fallback) {
    try {
      return JSON.parse(storage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function recordOrder(fingerprint, order) {
    const orders = read(localStorage, orderKey, {});
    localStorage.setItem(orderKey, JSON.stringify({ ...orders, [fingerprint]: order }));
  }

  function normalizeEndpoint(api) {
    try {
      if (!api) return null;
      const endpoint = new URL(api);
      const local = endpoint.hostname === 'localhost' || endpoint.hostname === '127.0.0.1';
      if (endpoint.protocol !== 'https:' && !(endpoint.protocol === 'http:' && local)) return null;
      return endpoint;
    } catch {
      return null;
    }
  }

  function normalizeRecovered(sample) {
    if (!sample || typeof sample.name !== 'string' || !Array.isArray(sample.v) || sample.v.length !== 25) return null;
    if (!sample.v.every(x => typeof x === 'number' && Number.isFinite(x))) return null;
    return { name: sample.name.trim() || 'sample', v: sample.v.slice(), src: 'paid' };
  }

  function verifyOutcome(response, result) {
    if (response.ok && result && result.unlocked === true) return 'paid';
    if (response.status === 409 && result && result.code === 'pending') return 'pending';
    if (response.status === 409 || [400, 403, 404].includes(response.status)) return 'order';
    return 'unavailable';
  }

  function create(api, onChange) {
    const endpoint = normalizeEndpoint(api);
    let checkoutStatus = { ready: Boolean(endpoint), unlocked: false, status: '' };
    let generation = 0;
    let returnSessionId = null;

    try {
      const fromUrl = new URL(location.href).searchParams.get('session_id');
      if (fromUrl && sessionPattern.test(fromUrl)) {
        returnSessionId = fromUrl;
        sessionStorage.setItem(returnKey, fromUrl);
      } else {
        const saved = sessionStorage.getItem(returnKey);
        if (saved && sessionPattern.test(saved)) returnSessionId = saved;
      }
    } catch {}

    function publish(next) {
      const ready = Boolean(endpoint);
      const changed = checkoutStatus.ready !== ready || checkoutStatus.unlocked !== next.unlocked || checkoutStatus.status !== next.status;
      checkoutStatus = { ...next, ready };
      if (changed) onChange();
    }

    function clearReturnSession() {
      returnSessionId = null;
      try { sessionStorage.removeItem(returnKey); } catch {}
    }

    async function verify(sessionId) {
      const response = await fetch(new URL('/verify-gene-order', endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
        signal: AbortSignal.timeout(12000)
      });
      let result = {};
      try { result = await response.json(); } catch {}
      return { response, result };
    }

    async function finishPaid(sessionId, result, currentFingerprint, request) {
      if (result && result.sample) {
        const recovered = normalizeRecovered(result.sample);
        if (!recovered) return { status: 'order' };
        const recoveredFingerprint = await digest(JSON.stringify(recovered.v));
        if (request !== generation) return null;
        try {
          recordOrder(recoveredFingerprint, { fingerprint: recoveredFingerprint, sessionId });
        } catch {
          return { status: 'storage' };
        }
        if (recoveredFingerprint !== currentFingerprint) {
          let saved = false;
          try { saved = Boolean(window.SJQGeneSample && window.SJQGeneSample.write(recovered)); } catch {}
          if (!saved) return { status: 'storage' };
          clearReturnSession();
          location.reload();
          return null;
        }
        clearReturnSession();
        return { status: 'paid' };
      }
      // Sessions paid before this Worker existed have no sample metadata.
      if (currentFingerprint) {
        const receipt = read(localStorage, orderKey, {})[currentFingerprint];
        if (receipt && receipt.sessionId === sessionId) {
          clearReturnSession();
          return { status: 'paid' };
        }
      }
      return { status: 'sample' };
    }

    async function sync(sample) {
      const request = ++generation;
      publish({ unlocked: false, status: '' });
      if (!endpoint) return;
      let fingerprint = '';
      if (sample && Array.isArray(sample.v)) fingerprint = await digest(JSON.stringify(sample.v)).catch(() => '');
      if (request !== generation) return;

      if (returnSessionId) {
        publish({ unlocked: false, status: 'checking' });
        let verified;
        try { verified = await verify(returnSessionId); }
        catch { if (request === generation) publish({ unlocked: false, status: 'unavailable' }); return; }
        if (request !== generation) return;
        if (verified.response.ok && verified.result && verified.result.unlocked === true) {
          const outcome = await finishPaid(returnSessionId, verified.result, fingerprint, request);
          if (outcome && request === generation) publish({ unlocked: outcome.status === 'paid', status: outcome.status });
          return;
        }
        if (request === generation) publish({ unlocked: false, status: verifyOutcome(verified.response, verified.result) });
        return;
      }

      const receipt = fingerprint && read(localStorage, orderKey, {})[fingerprint];
      if (!receipt || typeof receipt.sessionId !== 'string' || !sessionPattern.test(receipt.sessionId)) {
        publish({ unlocked: false, status: '' });
        return;
      }
      publish({ unlocked: false, status: 'checking' });
      let verified;
      try { verified = await verify(receipt.sessionId); }
      catch { if (request === generation) publish({ unlocked: false, status: 'unavailable' }); return; }
      if (request !== generation) return;
      if (verified.response.ok && verified.result && verified.result.unlocked === true) {
        const outcome = await finishPaid(receipt.sessionId, verified.result, fingerprint, request);
        if (outcome && request === generation) publish({ unlocked: outcome.status === 'paid', status: outcome.status });
        return;
      }
      if (request === generation) publish({ unlocked: false, status: verifyOutcome(verified.response, verified.result) });
    }

    async function openCheckout(sample, language) {
      clearReturnSession();
      const request = ++generation;
      publish({ unlocked: false, status: 'opening' });
      try {
        const response = await fetch(new URL('/create-gene-checkout', endpoint), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lang: language === 'en' ? 'en' : 'zh', sample: { name: sample.name, v: sample.v } }),
          signal: AbortSignal.timeout(15000)
        });
        const result = await response.json().catch(() => ({}));
        if (request !== generation) return;
        if (!response.ok || typeof result.url !== 'string') throw new Error('checkout create failed');
        location.assign(result.url);
      } catch {
        if (request === generation) publish({ unlocked: false, status: 'unavailable' });
      }
    }

    async function start(sample, language) {
      if (!sample || !endpoint || checkoutStatus.unlocked || checkoutStatus.status === 'opening' || checkoutStatus.status === 'checking') return;
      if (checkoutStatus.status === 'pending' || checkoutStatus.status === 'unavailable') {
        await sync(sample);
        if (checkoutStatus.unlocked || checkoutStatus.status === 'pending' || checkoutStatus.status === 'unavailable' || checkoutStatus.status === 'checking') return;
      }
      await openCheckout(sample, language);
    }

    // Explicit escape hatch for an abandoned unpaid Checkout. It is only exposed
    // as a separate button after verification has shown status === 'pending';
    // normal retry/sync and paid orders stay untouched.
    async function restart(sample, language) {
      if (!sample || !endpoint || checkoutStatus.unlocked || checkoutStatus.status === 'opening' || checkoutStatus.status === 'checking') return;
      await openCheckout(sample, language);
    }

    return { get status() { return checkoutStatus; }, sync, start, restart };
  }

  window.SJQGeneCheckout = Object.freeze({ create });
})();
