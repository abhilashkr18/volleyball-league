import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import VolStyles from '@/components/VolStyles';
import { setScoringAccess } from '../live-scoring-actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Live scoring access' };

const ist = (s) => { try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };
const small = { width: 'auto', padding: '.5rem 1rem', fontSize: '.8rem' };

function Row({ m, open, scorers }) {
  const cricket = !!m.cr_overs;
  const a = m.team_a && m.team_a.name ? m.team_a.name : 'Team A';
  const b = m.team_b && m.team_b.name ? m.team_b.name : 'Team B';
  return (
    <div style={{ padding: '.7rem 0', borderTop: '1px solid rgba(255,255,255,.12)' }}>
      <div style={{ display: 'flex', gap: '.6rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div style={{ minWidth: 0, flex: '1 1 200px' }}>
          <div style={{ fontWeight: 900 }}>{cricket ? '🏏' : '🏐'} {a} <span className="muted">vs</span> {b}</div>
          <div className="muted" style={{ fontSize: '.78rem' }}>
            {m.competitions && m.competitions.name ? `${m.competitions.name} · ` : ''}{m.round_label ? `${m.round_label} · ` : ''}{m.scheduled_at ? ist(m.scheduled_at) : 'no time set'} · {m.status === 'live' ? '🔴 LIVE' : m.status}
          </div>
        </div>
        <form action={setScoringAccess}>
          <input type="hidden" name="id" value={m.id} />
          <input type="hidden" name="open" value={open ? '0' : '1'} />
          <button className={open ? 'vl-btn line' : 'vl-btn'} style={small}>{open ? 'Close for V+' : 'Open for V+'}</button>
        </form>
      </div>
      {open && (
        <div style={{ marginTop: '.4rem', fontSize: '.8rem' }}>
          <span style={{ color: '#4ade80', fontWeight: 900 }}>● Open for V+ scoring</span>
          {scorers && scorers.length ? scorers.map((s, i) => (
            <div key={i} className="muted">⚡ {s.name} ({s.code}) · {s.items} entries · {s.undos} undo · last {ist(s.last_at)}</div>
          )) : <div className="muted">No V+ has scored yet.</div>}
        </div>
      )}
    </div>
  );
}

export default async function LiveScoringAdmin() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const [{ data: list }, { data: opened }] = await Promise.all([
    sb.from('matches')
      .select('id,status,round_label,scheduled_at,cr_overs,competitions(name),team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name)')
      .in('status', ['scheduled', 'live']).order('scheduled_at', { ascending: true }).limit(80),
    sb.rpc('gz_vs_admin_open_list'),
  ]);
  const openMap = {};
  for (const o of opened || []) openMap[String(o.match_id)] = o.scorers || [];
  const matches = list || [];
  const openNow = matches.filter((m) => openMap[String(m.id)] !== undefined);
  const rest = matches.filter((m) => openMap[String(m.id)] === undefined);

  return (
    <main className="wrap vl" style={{ maxWidth: 760 }}>
      <VolStyles />
      <section className="vl-hero">
        <h1>Live scoring access</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Choose which matches a V+ volunteer may score. Cricket and volleyball only.</p>
      </section>
      <p><Link href="/admin/volunteers" className="vl-btn line" style={{ ...small }}>← Volunteers</Link></p>

      <section className="vl-box y">
        <h3>🟢 Open for V+ ({openNow.length})</h3>
        {openNow.length ? openNow.map((m) => <Row key={m.id} m={m} open scorers={openMap[String(m.id)]} />)
          : <p className="muted" style={{ margin: 0 }}>No match is open. A V+ volunteer cannot score anything right now.</p>}
      </section>

      <section className="vl-box b">
        <h3>📋 Upcoming and live matches ({rest.length})</h3>
        {rest.length ? rest.map((m) => <Row key={m.id} m={m} open={false} />)
          : <p className="muted" style={{ margin: 0 }}>No other scheduled or live match.</p>}
        <p className="muted" style={{ fontSize: '.78rem', marginBottom: 0 }}>A V+ can score only while a match is open here. After the match ends, V+ can still undo for 15 minutes. Closing a match here stops V+ at once.</p>
      </section>
    </main>
  );
}
