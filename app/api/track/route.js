// Records one page view. Called by components/PageTracker.js. Returns nothing.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless|pingdom|uptime|vercel|curl|wget|python|axios|node-fetch/i;
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);
const dec = (v) => { try { return decodeURIComponent(String(v || '')); } catch { return String(v || ''); } };

export async function POST(req) {
  const done = () => new Response(null, { status: 204 });
  try {
    const ua = req.headers.get('user-agent') || '';
    if (!ua || BOT.test(ua)) return done();
    const raw = await req.text();
    if (raw.length > 2000) return done();
    let b = {};
    try { b = JSON.parse(raw); } catch { return done(); }
    const device = /ipad|tablet/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop';
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return done();
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 4000);
    await fetch(`${url}/rest/v1/rpc/gz_track`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_vid: clean(b.vid, 64), p_path: clean(b.path, 120), p_ref: clean(b.ref, 80),
        p_city: clean(dec(req.headers.get('x-vercel-ip-city')), 60), p_region: clean(req.headers.get('x-vercel-ip-country-region'), 40),
        p_country: clean(req.headers.get('x-vercel-ip-country'), 8), p_device: device,
      }),
      signal: ctl.signal,
    }).catch(() => null);
    clearTimeout(timer);
  } catch {}
  return done();
}
