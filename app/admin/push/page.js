import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { AX_CSS } from '@/lib/gzTheme';
import { sendAnnouncement } from '../push-admin-actions';

export const dynamic = 'force-dynamic';
const ERR = { 1: 'Admin login chahiye.', 2: 'Title likho.' };
const fmt = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

export default async function AdminPush({ searchParams }) {
  const sb = supabaseServer();
  const { count } = await sb.from('push_subscriptions').select('id', { count: 'exact', head: true });
  const { data: log } = await sb.from('push_log').select('id,title,body,url,created_at').order('created_at', { ascending: false }).limit(15);
  const keys = !!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && !!process.env.VAPID_PRIVATE_KEY;
  return (
    <main className="ax" style={{ '--a': '#FFD60A', '--b': '#FF2D95', '--bd': '#6b4a00' }}>
      <style dangerouslySetInnerHTML={{ __html: AX_CSS }} /><div className="ax-bg" />
      <div className="ax-top"><Link href="/admin">← Admin</Link></div>
      <p className="ax-kick">ALERTS</p>
      <h1 className="ax-h1">Notifications</h1>
      {!keys && <div className="err">Vercel me VAPID keys abhi set nahi hain. Notification nahi ja payega.</div>}
      {searchParams.error && <div className="err">{ERR[searchParams.error] || 'Kuch gadbad hui.'}</div>}
      {searchParams.ok !== undefined && <div className="warn">{searchParams.ok} logon ko bheja gaya (total {searchParams.of}).</div>}
      <div className="ax-card"><h3>{count ?? 0} log alerts ON kar chuke hain</h3><p className="muted">Menu me “ALERTS ON KARO” button se log subscribe karte hain.</p></div>
      <form action={sendAnnouncement} className="ax-card">
        <h3>Send announcement</h3>
        <label htmlFor="title">Title</label><input id="title" name="title" maxLength={80} required placeholder="Jaise: KPL 6 registration khul gayi!" />
        <label htmlFor="body">Message</label><input id="body" name="body" maxLength={200} placeholder="Chhota sa message" />
        <label htmlFor="url">Tap karne par kaunsa page khule</label>
        <select id="url" name="url" defaultValue="/">
          <option value="/">Home</option><option value="/events">Events</option><option value="/khabar">Kasigoda Khabar</option><option value="/auction">Auction</option><option value="/tournaments">Tournaments</option><option value="/kpl">KPL</option><option value="/register">Registration</option>
        </select>
        <label htmlFor="url_custom">ya apna link (optional, / se shuru)</label><input id="url_custom" name="url_custom" placeholder="/events/12" />
        <p><button type="submit">🔔 SAB KO BHEJO</button></p>
      </form>
      <div className="ax-card"><h3>Pichhle notifications</h3>
        {(log || []).length === 0 && <p className="muted">Abhi koi nahi.</p>}
        {(log || []).map((l) => <p key={l.id} style={{ margin: '.5rem 0', borderTop: '1px solid rgba(255,255,255,.1)', paddingTop: '.5rem' }}><b>{l.title}</b><br /><span className="muted">{l.body} · {fmt(l.created_at)}</span></p>)}
      </div>
    </main>
  );
}
