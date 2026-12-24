(function () {
  'use strict';

  const orderKey = 'gl2-gene-report-orders';
  const checkoutKey = 'gl2-gene-report-current-order';
  const sessionPattern = /^cs_(live|test)_[A-Za-z0-9]{10,250}$/;
  const encoder = new TextEncoder();
  const prices = { zh: { amount: 1400, currency: 'cny' }, en: { amount: 900, currency: 'usd' } };
  const frontEndOffers = {
    zh: { ...prices.zh, checkout: 'https://buy.stripe.com/28E6oJ1I91ER00t8Of3ZK0j' },
    en: { ...prices.en, checkout: 'https://buy.stripe.com/28E5kF5Yp0AN8wZ6G73ZK0e' }
  };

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

  function receiptFromReturn() {
    const url = new URL(location.href);
    const sessionId = url.searchParams.get('session_id');
    if (sessionId === null) return null;
    let pending = read(sessionStorage, checkoutKey, null);
    if (!pending) pending = read(localStorage, checkoutKey + '-backup', null);
    if (sessionPattern.test(sessionId) && pending && /^[a-f0-9]{64}$/.test(pending.fingerprint)) {
      try {
        recordOrder(pending.fingerprint, { ...pending, sessionId });
        sessionStorage.removeItem(checkoutKey);
        localStorage.removeItem(checkoutKey + '-backup');
      } catch {
        return { status: 'storage' };
      }
      return { fingerprint: pending.fingerprint };
    }
    return { status: 'order' };
  }

  function create(api, onChange) {
    const endpoint = api && new URL(api);
    let offers = endpoint ? null : frontEndOffers;
    let optionsRequest;
    let checkoutStatus = { ready: Boolean(offers), unlocked: false, status: '' };
    let generation = 0;
    let returned = receiptFromReturn();

    function publish(next) {
      const ready = Boolean(offers);
      const changed = checkoutStatus.ready !== ready || checkoutStatus.unlocked !== next.unlocked || checkoutStatus.status !== next.status;
      checkoutStatus = { ...next, ready };
      if (changed) onChange();
    }

    function requestOptions() {
      if (!endpoint || endpoint.protocol !== 'https:') return Promise.resolve();
      if (offers) return Promise.resolve();
      if (!optionsRequest) {
        optionsRequest = fetch(new URL('/gene-checkout', endpoint), { cache: 'no-store', signal: AbortSignal.timeout(6000) })
          .then(async response => {
            if (!response.ok) return;
            const data = await response.json();
            const matching = Object.entries(prices).every(([lang, price]) => {
              const offer = data.offers?.[lang];
              return offer?.amount === price.amount && offer.currency === price.currency &&
                /^https:\/\/buy\.stripe\.com\/(?:test_)?[A-Za-z0-9]+$/.test(offer.checkout || '');
            });
            if (matching) offers = data.offers;
          }).catch(() => {}).finally(() => { optionsRequest = null; });
      }
      return optionsRequest;
    }

    async function sync(sample) {
      const request = ++generation;
      const receiptReturn = returned;
      returned = null;
      publish({ unlocked: false, status: '' });
      const fingerprint = sample && await digest(JSON.stringify(sample.v)).catch(() => '');
      if (request !== generation) return;
      const receipt = fingerprint && read(localStorage, orderKey, {})[fingerprint];
      publish({
        unlocked: false,
        status: receipt?.sessionId ? 'checking' : (receiptReturn?.status || (receiptReturn?.fingerprint ? 'sample' : ''))
      });
      await requestOptions();
      if (request !== generation) return;
      if (!receipt?.sessionId) {
        publish(checkoutStatus);
        return;
      }

      let status = 'unavailable';
      if (offers) {
        try {
          const reference = 'gene_' + await digest(receipt.salt + ':' + JSON.stringify(sample.v));
          if (reference !== receipt.reference || !sessionPattern.test(receipt.sessionId)) {
            status = 'order';
          } else if (!endpoint) {
            // This mode restores access from the checkout return in the purchasing browser.
            status = receipt.sessionId.startsWith('cs_live_') ? 'returned' : 'order';
          } else {
            const response = await fetch(new URL('/verify-gene-order', endpoint), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sessionId: receipt.sessionId, reference }),
              signal: AbortSignal.timeout(10000)
            });
            const result = await response.json().catch(() => ({}));
            if (response.ok && result.unlocked === true) status = 'paid';
            else if (response.status === 409) status = 'pending';
            else if ([400, 403, 404].includes(response.status)) status = 'order';
          }
        } catch {
          status = 'unavailable';
        }
      }
      if (request === generation) publish({ unlocked: status === 'paid' || status === 'returned', status });
    }

    async function start(sample, language) {
      if (!sample || !offers || checkoutStatus.unlocked || checkoutStatus.status === 'opening' || checkoutStatus.status === 'checking') return;
      if (checkoutStatus.status === 'pending' || checkoutStatus.status === 'unavailable') {
        await sync(sample);
        return;
      }
      const request = ++generation;
      publish({ unlocked: false, status: 'opening' });
      try {
        const input = JSON.stringify(sample.v);
        const salt = crypto.randomUUID();
        const [fingerprint, binding] = await Promise.all([digest(input), digest(salt + ':' + input)]);
        if (request !== generation) return;
        const reference = 'gene_' + binding;
        sessionStorage.setItem(checkoutKey, JSON.stringify({ fingerprint, salt, reference }));
        try { localStorage.setItem(checkoutKey + '-backup', sessionStorage.getItem(checkoutKey)); } catch {}
        const destination = new URL(offers[language].checkout);
        destination.searchParams.set('client_reference_id', reference);
        destination.searchParams.set('locale', language);
        location.assign(destination);
      } catch {
        if (request === generation) publish({ unlocked: false, status: 'storage' });
      }
    }

    return { get status() { return checkoutStatus; }, sync, start };
  }

  window.SJQGeneCheckout = Object.freeze({ create });
})();
