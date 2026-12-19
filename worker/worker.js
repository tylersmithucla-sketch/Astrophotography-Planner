/* Thule print shop relay: a Cloudflare Worker that sits between the app and Prodigi.
   It holds the Prodigi keys so they never reach the phone. Paste this whole file into a Worker.
   Bindings it needs (see README.md):
     KV namespace  ART            temporary print files Prodigi downloads
     Secret        APP_TOKEN      a long random password the app sends
     Secret        PRODIGI_LIVE_KEY, PRODIGI_SANDBOX_KEY
     Variable      ALLOW_ORIGIN   e.g. https://tylersmithucla-sketch.github.io
     Variable      ALLOW_LIVE     "1" only when you are ready to be charged for real
     Variable      MAX_ORDER_USD  optional spending cap per order (default 400)
     Secret        ASTROMETRY_KEY optional: an astrometry.net API key, for labelling objects on photos */

const BASE = { live: 'https://api.prodigi.com/v4.0', test: 'https://api.sandbox.prodigi.com/v4.0' };

/* Estimated US sales tax: combined state + average local rate, in percent. Prodigi adds the real
   tax when it charges you, so the app labels this an estimate. Check it against your first invoice. */
const TAX = { AL: 9.46, AK: 1.82, AZ: 8.4, AR: 9.46, CA: 8.85, CO: 7.78, CT: 6.35, DE: 0, DC: 6, FL: 7.02, GA: 7.4, HI: 4.44, ID: 6.02, IL: 8.82, IN: 7, IA: 6.94, KS: 8.69, KY: 6, LA: 9.56, ME: 5.5, MD: 6, MA: 6.25, MI: 6, MN: 7.46, MS: 7.06, MO: 8.3, MT: 0, NE: 6.97, NV: 8.24, NH: 0, NJ: 6.6, NM: 7.72, NY: 8.52, NC: 6.99, ND: 6.97, OH: 7.24, OK: 8.99, OR: 0, PA: 6.34, RI: 7, SC: 7.43, SD: 6.11, TN: 9.55, TX: 8.19, UT: 7.19, VT: 6.36, VA: 5.75, WA: 9.43, WV: 6.5, WI: 5.7, WY: 5.36 };

const json = (o, status, h) => new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json', ...h } });
const money = v => Math.round(v * 100) / 100;
const sameKey = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0 };

function cors(req, env) {
  const o = req.headers.get('origin') || '', ok = (env.ALLOW_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
  const allow = ok.includes('*') ? '*' : ok.includes(o) ? o : '';
  return allow ? { 'access-control-allow-origin': allow, 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'GET,POST,OPTIONS', vary: 'origin' } : {};
}

async function prodigi(env, mode, path, init) {
  const key = mode === 'live' ? env.PRODIGI_LIVE_KEY : env.PRODIGI_SANDBOX_KEY;
  if (!key) throw new Error(`The ${mode === 'live' ? 'live' : 'sandbox'} Prodigi key is not set on the Worker`);
  const r = await fetch(BASE[mode] + path, { ...init, headers: { 'X-API-Key': key, 'content-type': 'application/json', ...(init && init.headers) } });
  const t = await r.text();
  let j; try { j = JSON.parse(t) } catch (e) { j = { raw: t.slice(0, 300) } }
  return { status: r.status, j };
}

/* Object labels: astrometry.net works out exactly where in the sky a photo points and names what is in it.
   The app sends a small JPEG; this passes it on with your key (kept here, not on the phone) and relays the answer. */
const NOVA = 'https://nova.astrometry.net/api';
async function nova(path, form) {
  const r = await fetch(NOVA + path, form ? { method: 'POST', body: form } : {});
  const t = await r.text();
  try { return JSON.parse(t) } catch (e) { throw new Error('astrometry.net replied: ' + t.slice(0, 120)) }
}
async function novaSession(env) {
  if (!env.ASTROMETRY_KEY) throw new Error('The astrometry.net key is not set on the Worker (ASTROMETRY_KEY)');
  const f = new FormData(); f.append('request-json', JSON.stringify({ apikey: env.ASTROMETRY_KEY }));
  const j = await nova('/login', f);
  if (j.status !== 'success' || !j.session) throw new Error('astrometry.net did not accept the key');
  return j.session;
}

const itemOf = p => ({ sku: String(p.sku || ''), copies: 1, attributes: p.attrs && typeof p.attrs === 'object' ? p.attrs : {}, assets: [{ printArea: 'default' }] });
const okSku = s => /^GLOBAL-[A-Z]+-\d{1,2}X\d{1,2}$/.test(s);

/* an all-in price: items + shipping from Prodigi's quote, plus our tax estimate */
async function priceOf(env, mode, p) {
  if (!okSku(p.sku)) throw new Error('Unknown product');
  const st = String(p.state || '').toUpperCase().slice(0, 2), rate = TAX[st];
  let last;
  for (const method of ['Budget', 'Standard']) {
    const { j } = await prodigi(env, mode, '/quotes', { method: 'POST', body: JSON.stringify({ shippingMethod: method, destinationCountryCode: 'US', currencyCode: 'USD', items: [itemOf(p)] }) });
    last = j;
    const q = j.quotes && j.quotes[0];
    if (q) {
      const c = q.costSummary, items = +c.items.amount, ship = +c.shipping.amount;
      const rt = rate == null ? 8 : rate, tax = money((items + ship) * rt / 100);
      return { items, shipping: ship, tax, taxRate: rt, taxGuess: rate == null, total: money(items + ship + tax), method, carrier: q.shipments && q.shipments[0] && q.shipments[0].carrier ? q.shipments[0].carrier.service : '' };
    }
  }
  const why = (last && last.issues && last.issues[0] && last.issues[0].description) || (last && last.outcome) || 'no price';
  throw new Error('Prodigi could not price this: ' + why);
}

function recipientOf(r) {
  const s = k => String(r && r[k] || '').trim();
  if (!s('name') || !s('line1') || !s('city') || !s('state') || !s('zip')) throw new Error('The shipping address is incomplete');
  return { name: s('name'), email: s('email') || undefined, phoneNumber: s('phone') || undefined, address: { line1: s('line1'), line2: s('line2') || undefined, postalOrZipCode: s('zip'), countryCode: 'US', townOrCity: s('city'), stateOrCounty: s('state').toUpperCase().slice(0, 2) } };
}

export default {
  async fetch(req, env) {
    const h = cors(req, env), url = new URL(req.url), path = url.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    try {
      let m;
      /* Prodigi downloads the print file from here, so it is public, but the id is unguessable */
      if (req.method === 'GET' && (m = path.match(/^\/asset\/([a-f0-9]{48})$/))) {
        const b = await env.ART.get('a:' + m[1], 'arrayBuffer');
        return b ? new Response(b, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=3600' } }) : new Response('gone', { status: 404 });
      }
      if (req.method === 'GET' && path === '/') return json({ ok: true, name: 'thule-shop' }, 200, h);
      const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
      if (!sameKey(tok, env.APP_TOKEN || '')) return json({ error: 'Wrong or missing app password' }, 401, h);

      if (req.method === 'GET' && path === '/status') return json({ ok: true, live: !!env.PRODIGI_LIVE_KEY, sandbox: !!env.PRODIGI_SANDBOX_KEY, liveOrders: env.ALLOW_LIVE === '1', labels: !!env.ASTROMETRY_KEY }, 200, h);

      if (req.method === 'POST' && path === '/solve') {
        const b = await req.arrayBuffer();
        if (!b.byteLength || b.byteLength > 8 * 1048576) return json({ error: 'The photo for labelling must be under 8 MB' }, 413, h);
        const q = url.searchParams, num = k => { const v = parseFloat(q.get(k)); return Number.isFinite(v) ? v : null };
        const rj = { session: await novaSession(env), publicly_visible: 'n', allow_commercial_use: 'n', allow_modifications: 'n' };
        // hints from the app (where the scope pointed, how many arcseconds a pixel covers) make solving much quicker
        const ra = num('ra'), dec = num('dec'), sc = num('scale');
        if (ra != null && dec != null) Object.assign(rj, { center_ra: ra, center_dec: dec, radius: 5 });
        if (sc != null && sc > 0) Object.assign(rj, { scale_units: 'arcsecperpix', scale_type: 'ev', scale_est: sc, scale_err: 50 });
        const f = new FormData(); f.append('request-json', JSON.stringify(rj)); f.append('file', new Blob([b], { type: 'image/jpeg' }), 'photo.jpg');
        const j = await nova('/upload', f);
        if (j.status !== 'success' || !j.subid) return json({ error: 'astrometry.net did not take the photo: ' + (j.errormessage || j.status || 'no reason given') }, 502, h);
        return json({ id: j.subid }, 200, h);
      }

      if (req.method === 'GET' && (m = path.match(/^\/solve\/(\d{1,12})$/))) {
        const sub = await nova('/submissions/' + m[1]);
        const job = (sub.jobs || []).filter(Boolean)[0];
        if (!job) return json({ state: 'queued' }, 200, h);
        const js = await nova('/jobs/' + job);
        if (js.status === 'failure') return json({ state: 'failed' }, 200, h);
        if (js.status !== 'success') return json({ state: 'solving' }, 200, h);
        const [an, cal] = await Promise.all([nova('/jobs/' + job + '/annotations/'), nova('/jobs/' + job + '/calibration/')]);
        return json({ state: 'done', annotations: an.annotations || [], calibration: cal }, 200, h);
      }

      if (req.method === 'POST' && path === '/asset') {
        const b = await req.arrayBuffer();
        if (!b.byteLength || b.byteLength > 24 * 1048576) return json({ error: 'The print file must be under 24 MB' }, 413, h);
        const id = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join('');
        await env.ART.put('a:' + id, b, { expirationTtl: 60 * 86400 });
        return json({ id }, 200, h);
      }

      if (req.method === 'POST' && path === '/quote') {
        const p = await req.json();
        // prices always come from the live catalogue, so what you see is what you will pay
        const mode = env.PRODIGI_LIVE_KEY ? 'live' : 'test';
        return json({ ...(await priceOf(env, mode, p)), estimate: true }, 200, h);
      }

      if (req.method === 'POST' && path === '/order') {
        const p = await req.json(), mode = p.mode === 'live' ? 'live' : 'test';
        if (mode === 'live' && env.ALLOW_LIVE !== '1') return json({ error: 'Real orders are switched off on the Worker (set ALLOW_LIVE to 1)' }, 403, h);
        if (!/^[a-f0-9]{48}$/.test(p.assetId || '')) return json({ error: 'No print file' }, 400, h);
        if (!(await env.ART.get('a:' + p.assetId, 'arrayBuffer'))) return json({ error: 'The print file has expired; try again' }, 410, h);
        const quoteMode = env.PRODIGI_LIVE_KEY ? 'live' : 'test', pr = await priceOf(env, quoteMode, { ...p, state: (p.recipient && p.recipient.state) || p.state });
        if (Math.abs(pr.total - +p.expectedTotal) > 0.009) return json({ error: 'The price changed', price: pr }, 409, h);
        if (pr.total > (+env.MAX_ORDER_USD || 400)) return json({ error: 'Over the order limit set on the Worker' }, 403, h);
        const body = {
          merchantReference: 'thule-' + Date.now(), idempotencyKey: String(p.key || '').slice(0, 64) || undefined,
          shippingMethod: pr.method, recipient: recipientOf(p.recipient),
          items: [{ ...itemOf(p), merchantReference: 'print', sizing: 'fillPrintArea', assets: [{ printArea: 'default', url: `${url.origin}/asset/${p.assetId}` }] }]
        };
        const { status, j } = await prodigi(env, mode, '/orders', { method: 'POST', body: JSON.stringify(body) });
        const o = j.order;
        if (!o) return json({ error: 'Prodigi did not accept the order: ' + ((j.issues && j.issues[0] && j.issues[0].description) || j.outcome || status), detail: j }, 502, h);
        return json({ id: o.id, mode, stage: o.status && o.status.stage, price: pr }, 200, h);
      }

      if (req.method === 'GET' && (m = path.match(/^\/order\/([\w-]{3,40})$/))) {
        const mode = url.searchParams.get('mode') === 'live' ? 'live' : 'test';
        const { status, j } = await prodigi(env, mode, '/orders/' + m[1], { method: 'GET' });
        const o = j.order;
        if (!o) return json({ error: 'Order not found', status }, 404, h);
        const sh = (o.shipments || []).map(s => ({ carrier: s.carrier && (s.carrier.name || s.carrier.service) || '', number: s.tracking && s.tracking.number || '', url: s.tracking && s.tracking.url || '', status: s.status || '' }));
        const issues = ((o.status && o.status.issues) || []).map(i => i.description || i.errorCode).filter(Boolean);
        return json({ id: o.id, stage: o.status && o.status.stage, issues, shipments: sh }, 200, h);
      }
      return json({ error: 'Not found' }, 404, h);
    } catch (e) { return json({ error: String(e && e.message || e) }, 500, h) }
  }
};
