import Link from 'next/link';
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
const MEDALS = ['🥇', '🥈', '🥉'];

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
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .lb-tabs{display:flex;gap:.5rem;overflow-x:auto;padding:.4rem 0 1rem}
        .lb-tabs a{flex:none;padding:.5rem 1rem;border-radius:999px;border:1px solid rgba(245,184,32,.4);color:inherit;text-decoration:none;font-weight:700}
        .lb-tabs a.on{background:#F5B820;color:#111}
        .lb-row{display:flex;align-items:center;gap:.8rem;padding:.7rem .9rem;margin-bottom:.5rem;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:#101013;color:inherit;text-decoration:none}
        .lb-row.top{border-color:#F5B820;background:linear-gradient(100deg,rgba(245,184,32,.22),#101013 70%);padding:1rem .9rem}
        .lb-rank{width:2rem;text-align:center;font-weight:800;font-size:1.2rem}
        .lb-av{width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:top;background:#222;display:flex;align-items:center;justify-content:center;flex:none}
        .lb-name{flex:1;min-width:0;font-weight:700}
        .lb-val{font-size:1.3rem;font-weight:800;color:#F5B820}
      ` }} />
  <StatsTabs active="/leaderboard" />
      <h1>🏆 Leaderboard</h1>
      <nav className="lb-tabs">
        {Object.entries(BOARDS).map(([k, [label]]) => (
          <Link key={k} href={`/leaderboard?c=${k}`} className={k === key ? 'on' : ''}>{label}</Link>
        ))}
      </nav>
      <h2>{title}</h2>
      {rows.some((r) => r.estimate) && <p className="muted">Includes estimated figures, not official records.</p>}
      {rows.length === 0 && <p className="muted">No stats yet.</p>}
      {rows.map((r, i) => (
        <Link key={r.player_code} href={`/players/${r.player_code}`} className={`lb-row${i < 3 ? ' top' : ''}`}>
          <span className="lb-rank">{MEDALS[i] || i + 1}</span>
          {r.photo_url ? <img className="lb-av" src={r.photo_url} alt="" /> : <span className="lb-av">{r.full_name[0]}</span>}
          <span className="lb-name">{r.full_name}</span>
          <span className="lb-val">{r.value.toLocaleString('en-IN')}</span>
        </Link>
      ))}
    </main>
  );
}
