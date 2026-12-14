import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Search | Ground Zero Muri' };

const CSS = `
.sr-hero{text-align:center;padding:1.6rem 1rem;border-radius:24px;margin-bottom:1rem;border:1px solid rgba(56,189,248,.5);background:radial-gradient(circle at 12% 0,rgba(56,189,248,.28),transparent 50%),radial-gradient(circle at 92% 100%,rgba(168,85,247,.24),transparent 50%),#0A0A0D}
.sr-hero h1{font-size:clamp(2.2rem,8vw,3.2rem);margin:.1rem 0 .8rem;background:linear-gradient(90deg,#fff,#38BDF8 55%,#A855F7);-webkit-background-clip:text;background-clip:text;color:transparent}
.sr-form{display:flex;gap:.5rem}
.sr-form input{flex:1;min-width:0;font-size:1.05rem;padding:.8rem 1rem;border-radius:14px}
.sr-chips{display:flex;gap:.45rem;flex-wrap:wrap;justify-content:center;margin-top:.8rem}
.sr-chips a{padding:.3rem .9rem;border-radius:999px;border:1px solid #38BDF8;color:#38BDF8;text-decoration:none;font-weight:700;font-size:.9rem}
.sr-h{font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;margin:1.4rem 0 .4rem;color:var(--a)}
.sr-row{display:flex;align-items:center;gap:.7rem;padding:.6rem .8rem;margin:.4rem 0;border-radius:14px;color:inherit;text-decoration:none;border:1px solid rgba(255,255,255,.1);border-left:5px solid var(--a);background:#101014}
.sr-row:hover{border-color:var(--a)}
.sr-row .av{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:top;background:#222;display:flex;align-items:center;justify-content:center;font-weight:800;flex:none}
.sr-row .n{flex:1;min-width:0}
`;
const SUGGEST = ['2026', '2019', 'KPL', 'Barun', 'Don', 'Chutu', 'Volleyball'];

function Section({ title, color, children }) {
  const items = Array.isArray(children) ? children.flat().filter(Boolean) : children ? [children] : [];
  if (items.length === 0) return null;
  return (
    <section style={{ '--a': color }}>
      <div className="sr-h">{title}</div>
      {items}
    </section>
  );
}
const Row = ({ href, color, left, title, sub }) => (
  <Link href={href} className="sr-row" style={{ '--a': color }}>
    {left}
    <span className="n"><b>{title}</b>{sub && <><br /><span className="muted">{sub}</span></>}</span>
    <span>→</span>
  </Link>
);

export default async function Search({ searchParams }) {
  const raw = String(searchParams?.q || '').trim().slice(0, 60);
  const q = raw.replace(/[%_,()\\]/g, ' ').replace(/\s+/g, ' ').trim();
  const sb = supabaseServer();
  let players = [], comps = [], events = [], motm = [], quick = [];
  if (q.length >= 2 || /^\d+$/.test(q)) {
    const num = /^\d{1,6}$/.test(q) ? Number(q) : null;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : null;
    const [p, c, e, m, cm, vm, dc, dv] = await Promise.all([
      q.length >= 2 ? sb.from('players').select('player_code,full_name,photo_url,village').eq('is_guest', false).or(`full_name.ilike.%${q}%,player_code.ilike.%${q}%`).limit(12) : { data: [] },
      q.length >= 2 ? sb.from('competitions').select('id,name,status,sports(name)').ilike('name', `%${q}%`).limit(8) : { data: [] },
      q.length >= 2 ? sb.from('events').select('id,title,starts_at').ilike('title', `%${q}%`).limit(8) : { data: [] },
      q.length >= 3 ? sb.from('archive_matches').select('no,year,match_date,pom,result').ilike('pom', `%${q}%`).order('no', { ascending: false }).limit(8) : { data: [] },
      num ? sb.from('archive_matches').select('no,year,match_date,score,winner,result').eq('no', num).maybeSingle() : { data: null },
      num ? sb.from('volleyball_matches').select('no,match_date,sets,winner').eq('no', num).maybeSingle() : { data: null },
      date ? sb.from('archive_matches').select('no,score,winner,result').eq('match_date', date).order('no').limit(10) : { data: [] },
      date ? sb.from('volleyball_matches').select('no,sets,winner').eq('match_date', date).order('no').limit(10) : { data: [] },
    ]);
    players = p.data || []; comps = c.data || []; events = e.data || []; motm = m.data || [];
    if (cm.data) quick.push(<Row key="cm" href={`/archive/${cm.data.no}`} color="#22C55E" left={<span>🏏</span>} title={`Cricket match ${cm.data.no}`} sub={`${(cm.data.score || []).map((i) => `${i.runs}/${i.wkts}`).join(' vs ')} · ${cm.data.match_date || cm.data.year}`} />);
    if (vm.data) quick.push(<Row key="vm" href={`/volleyball-archive/${vm.data.no}`} color="#FF6A00" left={<span>🏐</span>} title={`Volleyball match ${vm.data.no}`} sub={`${vm.data.sets.map((s) => s.join('-')).join(' | ')} · ${vm.data.match_date}`} />);
    if (num && num >= 2005 && num <= 2026) quick.push(<Row key="cy" href={`/archive/year/${num}`} color="#22C55E" left={<span>🏏</span>} title={`Cricket matches of ${num}`} />);
    if (num && num >= 2023 && num <= 2026) quick.push(<Row key="vy" href={`/volleyball-archive?y=${num}`} color="#FF6A00" left={<span>🏐</span>} title={`Volleyball matches of ${num}`} />);
    (dc.data || []).forEach((x) => quick.push(<Row key={`dc${x.no}`} href={`/archive/${x.no}`} color="#22C55E" left={<span>🏏</span>} title={`Match ${x.no} · ${(x.score || []).map((i) => `${i.runs}/${i.wkts}`).join(' vs ')}`} sub={x.result} />));
    (dv.data || []).forEach((x) => quick.push(<Row key={`dv${x.no}`} href={`/volleyball-archive/${x.no}`} color="#FF6A00" left={<span>🏐</span>} title={`Match ${x.no} · ${x.sets.map((s) => s.join('-')).join(' | ')}`} sub={`${x.winner} won`} />));
  }
  const total = players.length + comps.length + events.length + motm.length + quick.length;
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="sr-hero">
        <h1>🔍 Search</h1>
        <form method="get" className="sr-form">
          <input name="q" defaultValue={raw} placeholder="Player, match no., year, date (2019-05-21), KPL..." autoFocus />
          <button className="btn" type="submit">Go</button>
        </form>
        <div className="sr-chips">{SUGGEST.map((s) => <Link key={s} href={`/search?q=${encodeURIComponent(s)}`}>{s}</Link>)}</div>
      </section>
      {raw && total === 0 && <p className="muted" style={{ textAlign: 'center' }}>Nothing found for &quot;{raw}&quot;. Try a player name, a match number or a year.</p>}
      <Section title="⚡ Quick results" color="#38BDF8">{quick}</Section>
      <Section title="👤 Players" color="#F5B820">
        {players.map((p) => <Row key={p.player_code} href={`/players/${p.player_code}`} color="#F5B820" left={p.photo_url ? <Avatar className="av" src={p.photo_url} alt="" /> : <span className="av">{p.full_name[0]}</span>} title={p.full_name} sub={`${p.player_code}${p.village ? ` · ${p.village}` : ''}`} />)}
      </Section>
      <Section title="🏆 Competitions" color="#A855F7">
        {comps.map((c) => <Row key={c.id} href={`/competitions/${c.id}`} color="#A855F7" left={<span>🏆</span>} title={c.name} sub={`${c.sports?.name || ''} · ${c.status}`} />)}
      </Section>
      <Section title="📅 Events" color="#EC4899">
        {events.map((e) => <Row key={e.id} href="/events" color="#EC4899" left={<span>📅</span>} title={e.title} sub={e.starts_at ? new Date(e.starts_at).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : ''} />)}
      </Section>
      <Section title="⭐ Man of the Match" color="#22C55E">
        {motm.map((m) => <Row key={m.no} href={`/archive/${m.no}`} color="#22C55E" left={<span>⭐</span>} title={`${m.pom} · Match ${m.no}`} sub={`${m.match_date || m.year} · ${m.result}`} />)}
      </Section>
    </main>
  );
}
