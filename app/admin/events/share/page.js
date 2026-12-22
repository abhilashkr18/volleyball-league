import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { kindOf, fetchPages } from '@/lib/events';
import EventShareCards from '@/components/EventShareCards';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Event share cards | Admin' };

export default async function ShareCards({ searchParams }) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const { data } = await sb.from('events').select('id,title,description,venue,starts_at,image_url,sports(name)').order('starts_at');
  const pages = await fetchPages(sb);
  const now = Date.now() - 3 * 3600e3;
  const list = (data || []).map((e) => {
    const p = pages[String(e.id)];
    return {
      id: e.id, title: e.title, description: e.description || '', venue: e.venue || '', starts_at: e.starts_at, image_url: e.image_url || '',
      sport: e.sports?.name || '', kind: p?.kind ? kindOf(p.kind).label : '',
      upcoming: new Date(e.starts_at).getTime() >= now,
      when: new Date(e.starts_at).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }),
    };
  });
  const one = searchParams?.e ? list.filter((e) => String(e.id) === String(searchParams.e)) : null;
  const up = list.filter((e) => e.upcoming);
  const past = list.filter((e) => !e.upcoming).reverse().slice(0, 40);
  return (
    <main className="wrap">
      <p><Link href="/admin/events">← Events</Link></p>
      <h1>Event share cards</h1>
      <p className="muted">Har event ka Instagram card yahin bana hai. "Instagram par share" dabao (phone me share menu khulega) ya PNG download karo. Rang aur Story/Post size badal sakte ho.</p>
      {one && one.length > 0 && <><p><Link href="/admin/events/share">Sab events ke cards dekho →</Link></p><EventShareCards events={one} /></>}
      {one && one.length === 0 && <p className="muted">Ye event nahi mila.</p>}
      {list.length === 0 && <p className="muted">Abhi koi event nahi.</p>}
      {!one && up.length > 0 && <><h2>Upcoming ({up.length})</h2><EventShareCards events={up} /></>}
      {!one && past.length > 0 && <><h2 style={{ marginTop: '2rem' }}>Past ({past.length})</h2><EventShareCards events={past} /></>}
    </main>
  );
}
