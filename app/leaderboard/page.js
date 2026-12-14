import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Leaderboard | Ground Zero Muri' };

const BOARDS = {
  runs: ['🏏 Runs', (c) => c.stats?.Runs],
  wickets: ['🎯 Wickets', (c) => c.stats?.Wickets],
  sixes: ['💥 Sixes', (c) => c.stats?.Sixes],
  highest: ['🔥 Highest score', (c) => c.stats?.['Highest score']],
  catches: ['🧤 Catches', (c) => c.stats?.Catches],
  matches: ['📅 Matches', (c) => c.stats?.Matches],
  goals: ['⚽ Goals', (c) => c.other?.Football?.Goals],
};

const CSS = `
body:has(.lbx){background:radial-gradient(circle at 0 0,rgba(34,211,238,.16),transparent 40%),radial-gradient(circle at 100% 25%,rgba(236,72,153,.14),transparent 40%),radial-gradient(circle at 15% 90%,rgba(168,85,247,.14),transparent 45%),#050B16}
.lbx{color:#E0F2FE;--soft:#8FB8D0;--ink:#04121C}
.lbx-title{margin:.2rem 0 .8rem;text-align:center;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(2.4rem,11vw,4rem);color:#67E8F9;text-shadow:1px 1px 0 #22D3EE,2px 2px 0 #0891B2,3px 3px 0 #BE185D,4px 4px 0 #9D174D,5px 5px 0 #4C1D95,6px 12px 20px rgba(2,6,23,.8)}
.lbx-tabs{display:flex;gap:.55rem;overflow-x:auto;padding:.8rem .5rem 1rem}
.lbx-tabs a{--t:#22D3EE;flex:none;padding:.6rem 1.1rem;border-radius:12px;border:2px solid var(--t);border-bottom-width:4px;color:var(--t);font-weight:800;text-decoration:none;transform:skewX(-8deg);background:color-mix(in srgb,var(--t) 12%,#061423);transition:transform .2s}
.lbx-tabs a:nth-child(6n+2){--t:#F472B6}.lbx-tabs a:nth-child(6n+3){--t:#4ADE80}.lbx-tabs a:nth-child(6n+4){--t:#FB923C}.lbx-tabs a:nth-child(6n+5){--t:#C084FC}.lbx-tabs a:nth-child(6n+6){--t:#60A5FA}
.lbx-tabs a:hover{transform:skewX(-8deg) translateY(-3px)}
.lbx-tabs a.on{background:var(--t);color:var(--ink);transform:skewX(-8deg) translateY(-2px) scale(1.05);animation:lbx-glow 1.6s ease-in-out infinite}
.lbx-board{display:flex;align-items:center;gap:.7rem;margin:.2rem 0 .3rem;font-size:1.7rem;font-style:italic;text-transform:uppercase;color:#F472B6;text-shadow:0 0 16px rgba(236,72,153,.5)}
.lbx-board:before{content:"";width:8px;height:1.9rem;border-radius:4px;background:linear-gradient(180deg,#22D3EE,#EC4899);box-shadow:0 0 14px rgba(34,211,238,.7)}
.lbx-note{color:var(--soft);font-size:.8rem;margin:0 0 1rem}
.lbx-pod{display:flex;align-items:flex-end;justify-content:center;gap:.6rem;margin:2.6rem 0 1.4rem}
.lbx-p{--k:#22D3EE;position:relative;flex:1;min-width:0;max-width:230px;text-align:center;padding:1.7rem .4rem 1rem;border-radius:22px;border:2px solid var(--k);border-bottom-width:6px;color:inherit;text-decoration:none;background:radial-gradient(circle at 50% 0,color-mix(in srgb,var(--k) 38%,transparent),transparent 65%),#081423;box-shadow:0 0 28px color-mix(in srgb,var(--k) 35%,transparent);transition:transform .2s}
.lbx-p:hover{transform:translateY(-5px)}
.lbx-p.r1{--k:#F472B6;padding:2.3rem .4rem 1.3rem;margin-bottom:.8rem;animation:lbx-glow 2s ease-in-out infinite}
.lbx-p.r3{--k:#C084FC}
.lbx-badge{position:absolute;top:-18px;left:50%;transform:translateX(-50%);width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.1rem;color:var(--ink);background:var(--k);box-shadow:0 0 18px var(--k)}
.lbx-crown{position:absolute;top:-52px;left:50%;font-size:2rem;transform:translateX(-50%);animation:lbx-float 2s ease-in-out infinite;filter:drop-shadow(0 0 10px #EC4899)}
.lbx-av{width:60px;height:60px;border-radius:50%;object-fit:cover;object-position:top;display:flex;align-items:center;justify-content:center;margin:0 auto;font-weight:800;font-size:1.4rem;color:var(--k,#22D3EE);background:#0B2236;border:3px solid var(--k,#22D3EE);box-shadow:0 0 18px color-mix(in srgb,var(--k,#22D3EE) 60%,transparent)}
.lbx-p.r1 .lbx-av{width:88px;height:88px;font-size:2rem}
.lbx-pn{margin-top:.6rem;font-weight:800;font-size:.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lbx-pv{margin-top:.2rem;font-size:1.35rem;font-weight:900;color:var(--k);text-shadow:0 0 16px color-mix(in srgb,var(--k) 60%,transparent)}
.lbx-p.r1 .lbx-pv{font-size:1.8rem}
.lbx-list{display:flex;flex-direction:column;gap:.55rem}
.lbx-row{--k:#22D3EE;display:grid;grid-template-columns:2.4rem 50px minmax(0,1fr) auto;align-items:center;gap:.8rem;padding:.7rem .9rem;border-radius:16px;border:1.5px solid color-mix(in srgb,var(--k) 40%,transparent);border-left:5px solid var(--k);color:inherit;text-decoration:none;background:linear-gradient(100deg,color-mix(in srgb,var(--k) 14%,#081423),#070F1D 70%);transition:transform .2s,box-shadow .2s;animation:lbx-in .5s var(--d,0ms) both}
.lbx-row:nth-child(6n+2){--k:#F472B6}.lbx-row:nth-child(6n+3){--k:#4ADE80}.lbx-row:nth-child(6n+4){--k:#FB923C}.lbx-row:nth-child(6n+5){--k:#C084FC}.lbx-row:nth-child(6n+6){--k:#60A5FA}
.lbx-row:hover{transform:translateX(5px);box-shadow:0 10px 24px -10px color-mix(in srgb,var(--k) 70%,transparent)}
.lbx-rank{text-align:center;font-weight:900;font-size:1.35rem;color:var(--k);text-shadow:0 0 12px color-mix(in srgb,var(--k) 55%,transparent)}
.lbx-row .lbx-av{width:46px;height:46px;font-size:1.1rem;border-width:2px;margin:0;--k:inherit}
.lbx-who{min-width:0;display:flex;flex-direction:column;gap:.35rem}
.lbx-who b{font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lbx-who i{display:block;height:5px;border-radius:3px;background:linear-gradient(90deg,var(--k) var(--w),rgba(103,232,249,.12) 0);box-shadow:0 0 8px color-mix(in srgb,var(--k) 40%,transparent)}
.lbx-val{font-size:1.25rem;font-weight:900;color:var(--k);text-shadow:0 0 14px color-mix(in srgb,var(--k) 50%,transparent)}
@keyframes lbx-glow{0%,100%{box-shadow:0 0 14px color-mix(in srgb,var(--t,var(--k)) 40%,transparent)}50%{box-shadow:0 0 34px color-mix(in srgb,var(--t,var(--k)) 90%,transparent)}}
@keyframes lbx-float{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-6px)}}
@keyframes lbx-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.lbx *{animation:none!important}}
`;

export default async function Leaderboard({ searchParams }) {
  const key = Object.hasOwn(BOARDS, searchParams?.c ?? '') ? searchParams.c : 'runs';
  const [title, pick] = BOARDS[key];
  const sb = supabaseServer();
  const [{ data: players }, { data: careers }] = await Promise.all([
    sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active'),
    sb.from('player_career').select('player_code,stats,other,is_estimate'),
  ]);
  const byCode = new Map((players || []).map((p) => [p.player_code, p]));
  const rows = (careers || [])
    .map((c) => ({ ...byCode.get(c.player_code), value: pick(c), estimate: c.is_estimate }))
    .filter((r) => r.full_name && r.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 20);
  const top = rows[0]?.value || 1;
  const podium = [1, 0, 2].filter((i) => rows[i]);
  const avatar = (r) => (r.photo_url ? <Avatar className="lbx-av" src={r.photo_url} alt="" /> : <span className="lbx-av">{r.full_name[0]}</span>);
  return (
    <main className="wrap lbx" style={{ maxWidth: 720 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <StatsTabs active="/leaderboard" />
      <h1 className="lbx-title">🏆 Leaderboard</h1>
      <nav className="lbx-tabs">
        {Object.entries(BOARDS).map(([k, [label]]) => (
          <Link key={k} href={`/leaderboard?c=${k}`} className={k === key ? 'on' : ''}>{label}</Link>
        ))}
      </nav>
      <h2 className="lbx-board">{title}</h2>
      {rows.some((r) => r.estimate) && <p className="lbx-note">Includes estimated figures, not official records.</p>}
      {rows.length === 0 && <p className="lbx-note">No stats yet.</p>}
      {podium.length > 0 && (
        <div className="lbx-pod">
          {podium.map((i) => {
            const r = rows[i];
            return (
              <Link key={r.player_code} href={`/players/${r.player_code}`} className={`lbx-p r${i + 1}`}>
                {i === 0 && <span className="lbx-crown">👑</span>}
                <span className="lbx-badge">{i + 1}</span>
                {avatar(r)}
                <div className="lbx-pn">{r.full_name}</div>
                <div className="lbx-pv">{r.value.toLocaleString('en-IN')}</div>
              </Link>
            );
          })}
        </div>
      )}
      <div className="lbx-list">
        {rows.slice(3).map((r, j) => (
          <Link key={r.player_code} href={`/players/${r.player_code}`} className="lbx-row" style={{ '--d': `${j * 45}ms` }}>
            <span className="lbx-rank">{j + 4}</span>
            {avatar(r)}
            <span className="lbx-who"><b>{r.full_name}</b><i style={{ '--w': `${Math.max(4, Math.round((r.value / top) * 100))}%` }} /></span>
            <span className="lbx-val">{r.value.toLocaleString('en-IN')}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
