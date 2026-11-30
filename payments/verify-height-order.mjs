const liveProducts = {
  hp: { link: 'plink_1UhS2zR0MwOfIYZSCf0MCjZO', amount: 480 },
  ga: { link: 'plink_1UhS31R0MwOfIYZSxqoYO90K', amount: 480 },
  both: { link: 'plink_1UhS34R0MwOfIYZSKQT3LsdP', amount: 800 }
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = { 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (origin !== (env.SITE_ORIGIN || 'https://sjqlab.top')) {
      return Response.json({ error: 'origin' }, { status: 403, headers });
    }

    headers['Access-Control-Allow-Origin'] = origin;
    const respond = (data, status) => Response.json(data, { status, headers });
    if (new URL(request.url).pathname !== '/verify-height-order') return respond({ error: 'route' }, 404);
    if (request.method === 'OPTIONS') {
      headers['Access-Control-Allow-Methods'] = 'POST';
      headers['Access-Control-Allow-Headers'] = 'Content-Type';
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') return respond({ error: 'method' }, 405);
    if (!env.STRIPE_RESTRICTED_KEY) return respond({ error: 'unavailable' }, 503);

    const body = await request.json().catch(() => null);
    const { sessionId, reference } = body || {};
    const live = env.STRIPE_MODE !== 'test';
    const expectedSession = live ? /^cs_live_[A-Za-z0-9]{10,250}$/ : /^cs_test_[A-Za-z0-9]{10,250}$/;
    if (typeof sessionId !== 'string' || !expectedSession.test(sessionId) ||
        typeof reference !== 'string' || !/^[a-f0-9-]{36}$/.test(reference)) {
      return respond({ error: 'request' }, 400);
    }

    try {
      const response = await fetch('https://api.stripe.com/v1/checkout/sessions/' + sessionId, {
        headers: { Authorization: 'Bearer ' + env.STRIPE_RESTRICTED_KEY },
        signal: AbortSignal.timeout(8000)
      });
      if (response.status === 404) return respond({ error: 'order' }, 404);
      if (!response.ok) return respond({ error: 'unavailable' }, 502);

      const order = await response.json();
      const product = Object.keys(liveProducts).find(key => {
        const expected = liveProducts[key];
        const link = live ? expected.link : env['TEST_LINK_' + key.toUpperCase()];
        return link && order.payment_link === link && order.amount_total === expected.amount;
      });
      if (!product || order.id !== sessionId || order.client_reference_id !== reference ||
          order.livemode !== live || order.mode !== 'payment' || order.currency !== 'usd') {
        return respond({ error: 'order' }, 403);
      }
      if (order.status !== 'complete' || order.payment_status !== 'paid') {
        return respond({ error: 'pending' }, 409);
      }
      return respond({ product }, 200);
    } catch (_) {
      return respond({ error: 'unavailable' }, 502);
    }
  }
};
