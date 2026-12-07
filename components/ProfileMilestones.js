import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

const CSS = `
.ms-box{margin:1rem 0;padding:1rem;border-radius:18px;border:1px solid rgba(245,184,32,.45);background:linear-gradient(160deg,rgba(245,184,32,.12),#0b0b0e 70%)}
.ms-box h2{margin:0 0 .6rem}
.ms-sp{font-family:var(--font-head),Impact,sans-serif;font-size:1.2rem;margin:.8rem 0 .3rem;color:var(--c)}
.ms-streak{display:flex;gap:.5rem;flex-wrap:wrap}
.ms-s{flex:1;min-width:120px;text-align:center;padding:.6rem;border-radius:14px;background:#121216;border:1px solid rgba(255,255,255,.1)}
.ms-s b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:1.7rem;font-weight:400;color:var(--c)}
.ms-s small{color:#A9A9B2;text-transform:uppercase;letter-spacing:.08em;font-size:.68rem}
.ms-badges{display:flex;gap:.45rem;flex-wrap:wrap;margin-top:.6rem}
.ms-b{padding:.35rem .8rem;border-radius:999px;font-weight:700;font-size:.85rem;color:inherit;text-decoration:none;border:1px solid var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}
`;
const SP = [['cricket', '🏏 Cricket', '#22C55E', (no) => `/archive/${no}`], ['volleyball', '🏐 Volleyball', '#FF6A00', (no) => `/volleyball-archive/${no}`]];

export default async function ProfileMilestones({ code }) {
  const { data } = await supabaseServer().from('player_career').select('extras').eq('player_code', code).maybeSingle();
  const ex = data?.extras;
  if (!ex || (!ex.cricket && !ex.volleyball)) return null;
  return (
    <div className="ms-box">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2>🔥 Milestones &amp; Streaks</h2>
      {SP.map(([k, title, color, href]) => {
        const e = ex[k];
        if (!e) return null;
        const last = [...(e.milestones || [])].reverse();
        return (
          <div key={k} style={{ '--c': color }}>
            <div className="ms-sp">{title}</div>
            <div className="ms-streak">
              <div className="ms-s"><b>{e.best_win_streak}</b><small>Best win streak</small></div>
              <div className="ms-s"><b>{e.current_win_streak}</b><small>Current win streak</small></div>
              <div className="ms-s"><b>{(e.milestones || []).length}</b><small>Milestones</small></div>
            </div>
            {last.length > 0 && (
              <div className="ms-badges">
                {last.slice(0, 12).map(([label, no, date]) => (
                  <Link key={label} href={href(no)} className="ms-b" title={`Reached in match ${no} · ${date}`}>🏅 {label}</Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <p className="muted" style={{ margin: '.8rem 0 0', fontSize: '.82rem' }}>From the estimated match archive. Tap a badge to see the match where it was reached.</p>
    </div>
  );
}
