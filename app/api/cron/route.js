import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { sendWebPush } from '@/lib/webpush';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const IST = (d) => new Date(new Date(d).getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
const when = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

// Vercel Cron calls this once a day (Authorization: Bearer CRON_SECRET).
export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'no' }, { status: 401 });
  const sb = supabaseServer();
  const now = Date.now();
  const day = IST(now);
  const jobs = [];

  const { data: wins } = await sb.from('reg_windows').select('competition_id,is_open,closes_at,auction_at');
  const ids = [...new Set((wins || []).map((w) => w.competition_id))];
  const { data: comps } = ids.length ? await sb.from('competitions').select('id,name').in('id', ids) : { data: [] };
  const nm = (id) => (comps || []).find((c) => String(c.id) === String(id))?.name || 'Registration';
  for (const w of wins || []) {
    if (w.is_open && w.closes_at) {
      const left = new Date(w.closes_at).getTime() - now;
      if (left > 0 && left < 72 * 3600e3) jobs.push({ kind: `reg-${w.competition_id}-${day}`, title: `⏰ ${nm(w.competition_id)} registration`, body: `Registration ${when(w.closes_at)} ko band ho rahi hai. Abhi register karo!`, url: `/register/${w.competition_id}` });
    }
    if (w.auction_at) {
      const left = new Date(w.auction_at).getTime() - now;
      if (left > 0 && left < 36 * 3600e3) jobs.push({ kind: `auc-${w.competition_id}-${day}`, title: `🔨 ${nm(w.competition_id)} auction`, body: `Auction ${when(w.auction_at)} ko hai. Live dekhna mat bhoolna!`, url: `/auction/${w.competition_id}` });
    }
  }
  const { data: evs } = await sb.from('events').select('id,title,starts_at').gte('starts_at', new Date(now).toISOString()).lte('starts_at', new Date(now + 36 * 3600e3).toISOString());
  for (const e of evs || []) jobs.push({ kind: `ev-${e.id}-${day}`, title: `📅 ${e.title}`, body: `${when(e.starts_at)} ko hai. Aana mat bhoolna!`, url: `/events/${e.id}` });

  const sent = [];
  let subs = null;
  for (const j of jobs) {
    const { data: fresh } = await sb.rpc('push_cron_mark', { p_secret: secret, p_kind: j.kind, p_title: j.title, p_body: j.body, p_url: j.url });
    if (!fresh) continue; // already sent today
    if (!subs) subs = (await sb.rpc('push_cron_targets', { p_secret: secret })).data || [];
    const dead = [];
    let ok = 0;
    for (let i = 0; i < subs.length; i += 25) {
      const res = await Promise.all(subs.slice(i, i + 25).map((s) => sendWebPush(s, { title: j.title, body: j.body, url: j.url, tag: j.kind, renotify: true }, { ttl: 6 * 3600 })));
      res.forEach((st, k) => { if (st >= 200 && st < 300) ok += 1; else if (st === 404 || st === 410) dead.push(subs[i + k].endpoint); });
    }
    if (dead.length) await sb.rpc('push_cron_prune', { p_secret: secret, p_endpoints: dead });
    sent.push({ kind: j.kind, ok, total: subs.length });
  }
  return NextResponse.json({ jobs: jobs.length, sent });
}
