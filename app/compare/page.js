import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';
import HeadToHead from '@/components/HeadToHead';
import CompareRadar from '@/components/CompareRadar';
import { computeRatings } from '@/lib/playerRating';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Compare Players | Ground Zero Muri' };

const GROUPS = [
  ['🏏 Cricket (player stats)', '#4ADE80', [
    ['Matches', (c) => c.stats?.Matches], ['Runs', (c) => c.stats?.Runs], ['Highest score', (c) => c.stats?.['Highest score']],
    ['Wickets', (c) => c.stats?.Wickets], ['Catches', (c) => c.stats?.Catches], ['Fours', (c) => c.stats?.Fours], ['Sixes', (c) => c.stats?.Sixes],
  ]],
  ['📚 Cricket (match archive)', '#C084FC', [
    ['Matches', (c) => c.archive?.matches], ['Runs', (c) => c.archive?.runs], ['Wickets', (c) => c.archive?.wkts],
    ['Fours', (c) => c.archive?.fours], ['Sixes', (c) => c.archive?.sixes], ['Man of the Match', (c) => c.archive?.potm],
  ]],
  ['🏐 Volleyball', '#FB923C', [
    ['Matches', (c) => c.other?.Volleyball?.Matches], ['Wins', (c) => c.other?.Volleyball?.Wins],
    ['Win rate %', (c) => parseFloat(c.other?.Volleyball?.['Win rate'])], ['Smash points', (c) => c.other?.Volleyball?.['Smash points']],
    ['Service aces', (c) => c.other?.Volleyball?.['Service aces']], ['Defensive saves', (c) => c.other?.Volleyball?.['Defensive saves']],
    ['Setting assists', (c) => c.other?.Volleyball?.['Setting assists']], ['Man of the Match', (c) => c.other?.Volleyball?.['Player of Match']],
  ]],
];
const A = '#F472B6';
const B = '#22D3EE';
const CSS = `
body:has(.cmx){background:radial-gradient(circle at 0 0,rgba(244,114,182,.16),transparent 40%),radial-gradient(circle at 100% 25%,rgba(34,211,238,.16),transparent 40%),radial-gradient(circle at 50% 100%,rgba(168,85,247,.14),transparent 45%),#050B16}
.cmx{color:#E0F2FE;--soft:#8FB8D0;--ink:#04121C}
.cm-hero{position:relative;overflow:hidden;text-align:center;padding:1.8rem 1rem;border-radius:26px;margin-bottom:1.2rem;border:2px solid rgba(168,85,247,.6);border-bottom-width:6px;background:linear-gradient(115deg,transparent 49%,rgba(168,85,247,.9) 49% 51%,transparent 51%),radial-gradient(circle at 0 50%,rgba(244,114,182,.4),transparent 55%),radial-gradient(circle at 100% 50%,rgba(34,211,238,.4),transparent 55%),#061423;box-shadow:0 0 40px rgba(168,85,247,.3)}
.cm-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(2.2rem,9vw,3.6rem);color:#67E8F9;background:none;-webkit-text-fill-color:#67E8F9;text-shadow:2px 2px 0 #22D3EE,4px 4px 0 #BE185D,6px 6px 0 #4C1D95,8px 14px 22px rgba(2,6,23,.8)}
.cm-hero .muted{color:var(--soft)}
.cm-form{display:grid;grid-template-columns:1fr auto 1fr;gap:.7rem;align-items:end;margin:1.2rem 0}
.cm-form label{font-weight:800;font-size:.8rem;text-transform:uppercase;letter-spacing:.1em;color:var(--c,#22D3EE)}
.cm-form label:nth-child(1){--c:#F472B6}.cm-form label:nth-child(3){--c:#22D3EE}
.cm-form select{width:100%;margin-top:.3rem;padding:.75rem .6rem;border-radius:12px;color:#E0F2FE;background:#061423;border:2px solid var(--c);box-shadow:0 0 16px color-mix(in srgb,var(--c) 35%,transparent);font-weight:700}
.cm-vs{display:flex;align-items:center;justify-content:center;width:3rem;height:3rem;border-radius:50%;font-family:var(--font-head),Impact,sans-serif;font-size:1.2rem;color:var(--ink);background:conic-gradient(from 200deg,#F472B6,#A855F7,#22D3EE,#F472B6);box-shadow:0 0 22px rgba(168,85,247,.7);animation:cm-pulse 1.8s ease-in-out infinite}
.cm-form .cm-vs{margin-bottom:.15rem}
.cm-form .btn.cm-btn{grid-column:1/-1;border:0;border-radius:999px;color:#FDF2F8;font-weight:900;letter-spacing:.08em;text-transform:uppercase;background:linear-gradient(90deg,#EC4899,#A855F7 50%,#06B6D4);box-shadow:0 0 24px rgba(168,85,247,.5),0 4px 0 #4C1D95}
.cm-pdf{position:relative;display:flex;align-items:center;justify-content:center;gap:.9rem;margin:1.2rem 0 .4rem;padding:1.05rem 1.2rem;border-radius:18px;border:2.5px solid #F0ABFC;border-bottom-width:6px;text-decoration:none;color:#FDF2F8;text-align:left;background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.4) 50%,transparent 65%) no-repeat -120% 0/60% 100%,linear-gradient(90deg,#EC4899,#A855F7 50%,#06B6D4);transform:skewX(-4deg);animation:cm-pdfglow 1.6s ease-in-out infinite,cm-pdfshine 2.6s ease-in-out infinite;transition:transform .2s}
.cm-pdf:hover{transform:skewX(-4deg) translateY(-3px) scale(1.02)}
.cm-pdf:active{transform:skewX(-4deg) scale(.97)}
.cm-pdf-i{font-size:2.2rem;line-height:1;filter:drop-shadow(0 0 10px rgba(253,242,248,.8))}
.cm-pdf-t{display:flex;flex-direction:column}
.cm-pdf-t b{font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;font-style:italic;letter-spacing:.06em;text-transform:uppercase;line-height:1.05;text-shadow:0 0 14px rgba(2,6,23,.6)}
.cm-pdf-t small{margin-top:.15rem;font-size:.75rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#FDF2F8;opacity:.9}
.cm-head{display:grid;grid-template-columns:1fr auto 1fr;gap:.6rem;align-items:center;text-align:center;margin:1.4rem 0}
.cm-p{display:flex;flex-direction:column;align-items:center;gap:.5rem;color:inherit;text-decoration:none;transition:transform .2s}
.cm-p:hover{transform:translateY(-4px)}
.cm-av{width:96px;height:96px;border-radius:50%;object-fit:cover;object-position:top;display:flex;align-items:center;justify-content:center;font-size:2.2rem;font-weight:800;color:var(--c);background:#0B2236;border:3px solid var(--c);box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 30%,transparent),0 0 34px color-mix(in srgb,var(--c) 70%,transparent)}
.cm-p b{font-size:1.15rem;color:var(--c);text-shadow:0 0 14px color-mix(in srgb,var(--c) 60%,transparent)}
.cm-g{display:flex;align-items:center;gap:.6rem;margin:1.5rem 0 .4rem;font-family:var(--font-head),Impact,sans-serif;font-style:italic;text-transform:uppercase;font-size:1.5rem;color:var(--c);text-shadow:0 0 16px color-mix(in srgb,var(--c) 55%,transparent)}
.cm-g:before{content:"";width:7px;height:1.6rem;border-radius:4px;background:var(--c);box-shadow:0 0 14px var(--c)}
.cm-row{padding:.55rem .2rem;border-top:1px solid rgba(103,232,249,.12)}
.cm-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:.6rem;font-weight:800}
.cm-top span:first-child{text-align:left;color:var(--soft)}.cm-top span:last-child{text-align:right;color:var(--soft)}
.cm-top span:first-child.w{color:#F472B6;font-size:1.2rem;text-shadow:0 0 14px rgba(244,114,182,.6)}
.cm-top span:last-child.w{color:#22D3EE;font-size:1.2rem;text-shadow:0 0 14px rgba(34,211,238,.6)}
.cm-top em{font-style:normal;color:var(--soft);font-size:.78rem;text-transform:uppercase;letter-spacing:.1em;text-align:center}
.cm-bars{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:.35rem}
.cm-bar{height:10px;border-radius:99px;background:rgba(103,232,249,.12);display:flex}
.cm-bar i{display:block;height:100%;border-radius:99px;box-shadow:0 0 10px currentColor}
.cm-bar.l{justify-content:flex-end}
.cm-score{text-align:center;margin:1.2rem 0;padding:1.1rem;border-radius:20px;border:2px solid rgba(168,85,247,.55);border-bottom-width:5px;background:radial-gradient(circle at 0 50%,rgba(244,114,182,.2),transparent 55%),radial-gradient(circle at 100% 50%,rgba(34,211,238,.2),transparent 55%),#081423}
.cm-score b{font-family:var(--font-head),Impact,sans-serif;font-size:3.4rem;line-height:1}
.cm-score b span{text-shadow:0 0 22px currentColor}
.cm-score .muted{color:var(--soft);margin-top:.3rem}
@keyframes cm-pulse{0%,100%{box-shadow:0 0 14px rgba(168,85,247,.5)}50%{box-shadow:0 0 36px rgba(168,85,247,1)}}
@keyframes cm-pdfglow{0%,100%{box-shadow:0 0 0 0 transparent,0 0 18px rgba(168,85,247,.55)}50%{box-shadow:0 0 0 6px rgba(240,171,252,.25),0 0 42px rgba(236,72,153,.95)}}
@keyframes cm-pdfshine{0%{background-position:-120% 0,0 0}60%,100%{background-position:230% 0,0 0}}
@media (prefers-reduced-motion:reduce){.cmx *{animation:none!important}}
`;
const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString('en-IN') : '-');

export default async function Compare({ searchParams }) {
  const sb = supabaseServer();
  const { data: players } = await sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active').order('full_name');
  const list = players || [];
  const pa = list.find((p) => p.player_code === (searchParams?.a || '').toUpperCase());
  const pb = list.find((p) => p.player_code === (searchParams?.b || '').toUpperCase());
  let ca = null, cb = null, ra = null, rb = null;
  if (pa && pb) {
    const { data } = await sb.from('player_career').select('player_code,stats,other,archive').in('player_code', [pa.player_code, pb.player_code]);
    ca = (data || []).find((c) => c.player_code === pa.player_code) || {};
    cb = (data || []).find((c) => c.player_code === pb.player_code) || {};
    const { data: everyone } = await sb.from('player_career').select('player_code,stats,other,archive');
    const ratings = computeRatings(everyone);
    ra = ratings.get(pa.player_code);
    rb = ratings.get(pb.player_code);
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
      {p.photo_url ? <Avatar className="cm-av" src={p.photo_url} alt="" /> : <span className="cm-av">{p.full_name[0]}</span>}
      <b>{p.full_name}</b>
    </Link>
  );
  return (
    <main className="wrap cmx" style={{ maxWidth: 760 }}>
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
          <a className="cm-pdf" href={`/compare/pdf?a=${pa.player_code}&b=${pb.player_code}`} download>
            <span className="cm-pdf-i">📄</span>
            <span className="cm-pdf-t"><b>Download PDF report</b><small>{pa.full_name} vs {pb.full_name}</small></span>
          </a>
          <div className="cm-head"><Av p={pa} c={A} /><span className="cm-vs">VS</span><Av p={pb} c={B} /></div>
          <div className="cm-score">
            <b><span style={{ color: A }}>{winA}</span> - <span style={{ color: B }}>{winB}</span></b>
            <div className="muted">categories won · {winA > winB ? pa.full_name : winB > winA ? pb.full_name : 'Level'}{winA !== winB ? ' leads' : ''}</div>
          </div>
{ra?.ovr != null && rb?.ovr != null && <CompareRadar a={{ name: pa.full_name, ...ra }} b={{ name: pb.full_name, ...rb }} />}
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
                    <div className="cm-bar l"><i style={{ width: `${r.pa}%`, background: A, color: A }} /></div>
                    <div className="cm-bar"><i style={{ width: `${r.pb}%`, background: B, color: B }} /></div>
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
