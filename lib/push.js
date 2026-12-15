import { sendWebPush } from '@/lib/webpush';

// Send one notification to everybody who switched alerts on.
// Call it from an admin server action. It never throws, so it can not break the action that calls it.
export async function notifyAll(sb, n) {
  try {
    const subs = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('push_subscriptions').select('endpoint,p256dh,auth').range(from, from + 999);
      if (error || !data) break;
      subs.push(...data);
      if (data.length < 1000) break;
    }
    if (!subs.length) return { sent: 0, total: 0 };
    const payload = {
      title: String(n.title || 'Ground Zero Muri').slice(0, 80),
      body: String(n.body || '').slice(0, 200),
      url: n.url || '/',
      tag: n.tag || undefined,
      renotify: n.renotify !== false,
    };
    let sent = 0;
    const dead = [];
    for (let i = 0; i < subs.length; i += 25) {
      const res = await Promise.all(subs.slice(i, i + 25).map((s) => sendWebPush(s, payload, { ttl: n.ttl || 3600 })));
      res.forEach((st, j) => { if (st >= 200 && st < 300) sent += 1; else if (st === 404 || st === 410) dead.push(subs[i + j].endpoint); });
    }
    if (dead.length) await sb.from('push_subscriptions').delete().in('endpoint', dead);
    if (n.log !== false) await sb.from('push_log').insert({ kind: n.kind || null, title: payload.title, body: payload.body, url: payload.url });
    return { sent, total: subs.length };
  } catch {
    return { sent: 0, total: 0, error: true };
  }
}

// Wait for the send, but never keep the scorer / auctioneer waiting more than a few seconds.
export function notifyFast(sb, n, ms = 3500) {
  return Promise.race([notifyAll(sb, n), new Promise((r) => setTimeout(() => r({ sent: 0, total: 0, slow: true }), ms))]);
}
