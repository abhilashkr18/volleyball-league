import { supabaseServer } from '@/lib/supabase/server';

const CSS = `
.h2-h{font-family:var(--font-head),Impact,sans-serif;font-style:italic;text-transform:uppercase;font-size:1.5rem;margin:1.6rem 0 .5rem;color:#F472B6;text-shadow:0 0 16px rgba(236,72,153,.5)}
.h2-card{padding:1rem;border-radius:20px;margin:.7rem 0;border:1.5px solid color-mix(in srgb,var(--c) 55%,transparent);border-top:4px solid var(--c);background:linear-gradient(160deg,color-mix(in srgb,var(--c) 18%,#081423),#070F1D 75%);box-shadow:0 0 24px color-mix(in srgb,var(--c) 22%,transparent)}
.h2-card h3{margin:0 0 .6rem;color:var(--c);font-size:1.3rem}
.h2-line{display:flex;justify-content:space-between;gap:.6rem;padding:.3rem 0;border-top:1px solid rgba(103,232,249,.12)}
.h2-line b{font-family:var(--font-head),Impact,sans-serif;font-size:1.2rem}
.h2-split{display:flex;height:12px;border-radius:99px;overflow:hidden;margin:.4rem 0;background:rgba(103,232,249,.12)}
`;
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

export default async function HeadToHead({ a, b, an, bn }) {
  const [lo, hi] = a < b ? [a, b] : [b, a];
  const { data } = await supabaseServer().from('head_to_head').select('*').eq('a', lo).eq('b', hi);
  const rows = (data || []).filter((r) => r.together + r.against > 0);
  if (rows.length === 0) return null;
  const flip = a > b;
  return (
    <section>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="h2-h">🤝 Head to Head</div>
      {rows.map((r) => {
        const aw = flip ? r.b_wins : r.a_wins;
        const bw = flip ? r.a_wins : r.b_wins;
        const draws = r.against - aw - bw;
        const cricket = r.sport === 'cricket';
        return (
          <div key={r.sport} className="h2-card" style={{ '--c': cricket ? '#4ADE80' : '#FB923C' }}>
            <h3>{cricket ? '🏏 Cricket' : '🏐 Volleyball'}</h3>
            <div className="h2-line"><span>Played in the same team</span><b>{r.together.toLocaleString('en-IN')}</b></div>
            <div className="h2-line"><span>Won together</span><b>{r.together_wins.toLocaleString('en-IN')} ({pct(r.together_wins, r.together)}%)</b></div>
            <div className="h2-line"><span>Played against each other</span><b>{r.against.toLocaleString('en-IN')}</b></div>
            {r.against > 0 && (
              <>
                <div className="h2-split">
                  <i style={{ width: `${pct(aw, r.against)}%`, background: '#F472B6' }} />
                  <i style={{ width: `${pct(draws, r.against)}%`, background: '#334155' }} />
                  <i style={{ width: `${pct(bw, r.against)}%`, background: '#22D3EE' }} />
                </div>
                <div className="h2-line" style={{ border: 0 }}>
                  <span style={{ color: '#F472B6' }}>{an} won <b>{aw.toLocaleString('en-IN')}</b></span>
                  <span style={{ color: '#22D3EE' }}>{bn} won <b>{bw.toLocaleString('en-IN')}</b></span>
                </div>
              </>
            )}
          </div>
        );
      })}
      <p className="muted" style={{ textAlign: 'center' }}>Based on estimated match archive records.</p>
    </section>
  );
}
