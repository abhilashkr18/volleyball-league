import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';
import HeadToHead from '@/components/HeadToHead';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Compare Players | Ground Zero Muri' };

const GROUPS = [
  ['🏏 Cricket (player stats)', '#22C55E', [
    ['Matches', (c) => c.stats?.Matches], ['Runs', (c) => c.stats?.Runs], ['Highest score', (c) => c.stats?.['Highest score']],
    ['Wickets', (c) => c.stats?.Wickets], ['Catches', (c) => c.stats?.Catches], ['Fours', (c) => c.stats?.Fours], ['Sixes', (c) => c.stats?.Sixes],
  ]],
  ['📚 Cricket (match archive)', '#F5B820', [
    ['Matches', (c) => c.archive?.matches], ['Runs', (c) => c.archive?.runs], ['Wickets', (c) => c.archive?.wkts],
    ['Fours', (c) => c.archive?.fours], ['Sixes', (c) => c.archive?.sixes], ['Man of the Match', (c) => c.archive?.potm],
  ]],
  ['🏐 Volleyball', '#FF6A00', [
    ['Matches', (c) => c.other?.Volleyball?.Matches], ['Wins', (c) => c.other?.Volleyball?.Wins],
    ['Win rate %', (c) => parseFloat(c.other?.Volleyball?.['Win rate'])], ['Smash points', (c) => c.other?.Volleyball?.['Smash points']],
    ['Service aces', (c) => c.other?.Volleyball?.['Service aces']], ['Defensive saves', (c) => c.other?.Volleyball?.['Defensive saves']],
    ['Setting assists', (c) => c.other?.Volleyball?.['Setting assists']], ['Man of the Match', (c) => c.other?.Volleyball?.['Player of Match']],
  ]],
];
const A = '#FF6A00';
const B = '#38BDF8';
const CSS = `
.cm-hero{text-align:center;padding:1.6rem 1rem;border-radius:24px;margin-bottom:1rem;border:1px solid rgba(56,189,248,.5);background:radial-gradient(circle at 10% 0,rgba(255,106,0,.28),transparent 50%),radial-gradient(circle at 92% 100%,rgba(56,189,248,.26),transparent 50%),#0A0A0D}
.cm-hero h1{font-size:clamp(2.2rem,8vw,3.4rem);margin:.1rem 0;background:linear-gradient(90deg,#FF6A00,#fff,#38BDF8);-webkit-background-clip:text;background-clip:text;color:transparent}
.cm-form{display:grid;grid-template-columns:1fr auto 1fr;gap:.6rem;align-items:end;margin:1rem 0}
.cm-form select{width:100%}
.cm-vs{font-family:var(--font-head),Impact,sans-serif;font-size:1.6rem;color:#F5B820;padding-bottom:.4rem}
.cm-btn{grid-column:1/-1}
.cm-head{display:grid;grid-template-columns:1fr auto 1fr;gap:.6rem;align-items:center;text-align:center;margin:1rem 0}
.cm-p{display:flex;flex-direction:column;align-items:center;gap:.4rem;color:inherit;text-decoration:none}
.cm-av{width:84px;height:84px;border-radius:50%;object-fit:cover;object-position:top;display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:800;background:#222;border:3px solid var(--c)}
.cm-p b{font-size:1.15rem}
.cm-g{margin:1.2rem 0 .4rem;font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;color:var(--c)}
.cm-row{padding:.5rem .2rem;border-top:1px solid rgba(255,255,255,.07)}
.cm-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:.6rem;font-weight:800}
.cm-top span:first-child{text-align:left;color:#B4B4BE}.cm-top span:last-child{text-align:right;color:#B4B4BE}
.cm-top span.w{color:#fff}
.cm-top em{font-style:normal;color:#A9A9B2;font-size:.78rem;text-transform:uppercase;letter-spacing:.08em;text-align:center}
.cm-bars{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:.3rem}
.cm-bar{height:9px;border-radius:99px;background:#1a1a1f;display:flex}
.cm-bar i{display:block;height:100%;border-radius:99px}
.cm-bar.l{justify-content:flex-end}
.cm-score{text-align:center;margin:1rem 0;padding:1rem;border-radius:18px;background:#121216;border:1px solid rgba(255,255,255,.1)}
.cm-score b{font-family:var(--font-head),Impact,sans-serif;font-size:2.2rem}
`;
const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString('en-IN') : '-');

export default async function Compare({ searchParams }) {
  const sb = supabaseServer();
  const { data: players } = await sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active').order('full_name');
  const list = players || [];
  const pa = list.find((p) => p.player_code === (searchParams?.a || '').toUpperCase());
  const pb = list.find((p) => p.player_code === (searchParams?.b || '').toUpperCase());
  let ca = null, cb = null;
  if (pa && pb) {
    const { data } = await sb.from('player_career').select('player_code,stats,other,archive').in('player_code', [pa.player_code, pb.player_code]);
    ca = (data || []).find((c) => c.player_code === pa.player_code) || {};
    cb = (data || []).find((c) => c.player_code === pb.player_code) || {};
  }
  let winA = 0, winB = 0;
  const groups = ca && cb ? GROUPS.map(([title, color, rows]) => {
    const out = rows.map(([label, pick]) => {
      const x = Number(pick(ca)); const y = Number(pick(cb));
      const a = Number.isFinite(x) ? x : NaN; const b = Number.isFinite(y) ? y : NaN;
      if (!(a > 0) && !(b > 0)) return null;
      const m = Math.max(a || 0, b || 0) || 1;
      if ((a || 0) > (b || 0)) winA++; else if ((b || 0) > (a || 0)) winB++;
      return { label, a, b, pa: ((a || 0) / m) * 100, pb: ((b || 0) / m) * 100 };
    }).filter(Boolean);
    return { title, color, rows: out };
  }).filter((g) => g.rows.length) : [];
  const Av = ({ p, c }) => (
    <Link href={`/players/${p.player_code}`} className="cm-p" style={{ '--c': c }}>
      {p.photo_url ? <img className="cm-av" src={p.photo_url} alt="" /> : <span className="cm-av">{p.full_name[0]}</span>}
      <b>{p.full_name}</b>
    </Link>
  );
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <StatsTabs active="/compare" />
      <section className="cm-hero">
        <h1>Player Compare</h1>
        <p className="muted" style={{ margin: 0 }}>Choose two players and see who is ahead.</p>
      </section>
      <form method="get" className="cm-form">
        <label>Player 1
          <select name="a" defaultValue={pa?.player_code || ''}>
            <option value="">Select</option>
            {list.map((p) => <option key={p.player_code} value={p.player_code}>{p.full_name}</option>)}
          </select>
        </label>
        <span className="cm-vs">VS</span>
        <label>Player 2
          <select name="b" defaultValue={pb?.player_code || ''}>
            <option value="">Select</option>
            {list.map((p) => <option key={p.player_code} value={p.player_code}>{p.full_name}</option>)}
          </select>
        </label>
        <button className="btn cm-btn" type="submit">Compare</button>
      </form>
      {pa && pb && (
        <>
          <div className="cm-head"><Av p={pa} c={A} /><span className="cm-vs">VS</span><Av p={pb} c={B} /></div>
          <div className="cm-score">
            <b><span style={{ color: A }}>{winA}</span> - <span style={{ color: B }}>{winB}</span></b>
            <div className="muted">categories won · {winA > winB ? pa.full_name : winB > winA ? pb.full_name : 'Level'}{winA !== winB ? ' leads' : ''}</div>
          </div>
<HeadToHead a={pa.player_code} b={pb.player_code} an={pa.full_name} bn={pb.full_name} />
          {groups.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>No stats available for these players yet.</p>}
          {groups.map((g) => (
            <section key={g.title}>
              <div className="cm-g" style={{ '--c': g.color }}>{g.title}</div>
              {g.rows.map((r) => (
                <div key={r.label} className="cm-row">
                  <div className="cm-top">
                    <span className={(r.a || 0) >= (r.b || 0) && r.a > 0 ? 'w' : ''}>{fmt(r.a)}</span>
                    <em>{r.label}</em>
                    <span className={(r.b || 0) >= (r.a || 0) && r.b > 0 ? 'w' : ''}>{fmt(r.b)}</span>
                  </div>
                  <div className="cm-bars">
                    <div className="cm-bar l"><i style={{ width: `${r.pa}%`, background: A }} /></div>
                    <div className="cm-bar"><i style={{ width: `${r.pb}%`, background: B }} /></div>
                  </div>
                </div>
              ))}
            </section>
          ))}
          <p className="muted" style={{ textAlign: 'center', marginTop: '1rem' }}>Includes estimated figures, not official records.</p>
        </>
      )}
    </main>
  );
}
