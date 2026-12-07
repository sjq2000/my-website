const reportOffers = {
  zh: { amount: 1900, currency: 'cny' },
  en: { amount: 900, currency: 'usd' }
};

function configuredOffers(env) {
  return Object.fromEntries(Object.entries(reportOffers).flatMap(([language, offer]) => {
    const suffix = language.toUpperCase();
    const linkId = env['GENE_' + suffix + '_LINK_ID'];
    const checkout = env['GENE_' + suffix + '_CHECKOUT_URL'];
    if (!/^plink_[A-Za-z0-9]+$/.test(linkId || '') ||
        !/^https:\/\/buy\.stripe\.com\/(?:test_)?[A-Za-z0-9]+$/.test(checkout || '')) return [];
    return [[language, { ...offer, linkId, checkout }]];
  }));
}

export default {
  async fetch(request, env) {
    const headers = { 'Cache-Control': 'no-store', Vary: 'Origin' };
    const respond = (data, status = 200) => Response.json(data, { status, headers });
    const origin = request.headers.get('Origin');
    if (origin !== (env.SITE_ORIGIN || 'https://sjqlab.top')) return respond({ error: 'origin' }, 403);
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';

    const path = new URL(request.url).pathname;
    if (path !== '/gene-checkout' && path !== '/verify-gene-order') return respond({ error: 'route' }, 404);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const offers = configuredOffers(env);
    if (!env.STRIPE_RESTRICTED_KEY || !offers.zh || !offers.en) return respond({ error: 'unavailable' }, 503);

    if (path === '/gene-checkout' && request.method === 'GET') {
      const publicOffers = Object.fromEntries(Object.entries(offers).map(([language, { amount, currency, checkout }]) =>
        [language, { amount, currency, checkout }]));
      return respond({ offers: publicOffers });
    }
    if (path !== '/verify-gene-order' || request.method !== 'POST') return respond({ error: 'method' }, 405);

    const body = await request.json().catch(() => null);
    const { sessionId, reference } = body || {};
    const live = env.STRIPE_MODE !== 'test';
    const expectedSession = live ? /^cs_live_[A-Za-z0-9]{10,250}$/ : /^cs_test_[A-Za-z0-9]{10,250}$/;
    if (typeof sessionId !== 'string' || !expectedSession.test(sessionId) ||
        typeof reference !== 'string' || !/^gene_[a-f0-9]{64}$/.test(reference)) {
      return respond({ error: 'request' }, 400);
    }

    try {
      const url = new URL('https://api.stripe.com/v1/checkout/sessions/' + sessionId);
      url.searchParams.append('expand[]', 'payment_intent.latest_charge');
      const result = await fetch(url, {
        headers: { Authorization: 'Bearer ' + env.STRIPE_RESTRICTED_KEY },
        signal: AbortSignal.timeout(8000)
      });
      if (result.status === 404) return respond({ error: 'order' }, 404);
      if (!result.ok) return respond({ error: 'unavailable' }, 502);
      const order = await result.json();
      const offer = Object.values(offers).find(candidate => candidate.linkId === order.payment_link);
      if (!offer || order.id !== sessionId || order.client_reference_id !== reference ||
          order.livemode !== live || order.mode !== 'payment' || order.amount_total !== offer.amount ||
          order.currency !== offer.currency || order.status === 'expired') {
        return respond({ error: 'order' }, 403);
      }
      if (order.payment_status !== 'paid' || order.status !== 'complete') {
        return respond({ error: 'pending' }, 409);
      }
      const charge = order.payment_intent?.latest_charge;
      if (!charge?.paid || charge.refunded || charge.amount_refunded !== 0 || charge.disputed) {
        return respond({ error: 'order' }, 403);
      }
      return respond({ unlocked: true });
    } catch {
      return respond({ error: 'unavailable' }, 502);
    }
  }
};
