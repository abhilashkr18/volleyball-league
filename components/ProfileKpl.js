import Link from 'next/link';
import KplLogo from '@/components/KplLogo';

const f1 = (n) => (Number.isFinite(n) ? n.toFixed(1) : '-');

function Cards({ items }) {
  return (
    <div className="pf-grid">
      {items.map(([label, value]) => (
        <div key={label} className="pf-card"><b>{value}</b><small>{label}</small></div>
      ))}
    </div>
  );
}

export default function ProfileKpl({ data }) {
  const T = data.reduce((a, d) => {
    const p = d.me;
    a.m += p.matches; a.runs += p.runs; a.balls += p.balls; a.wk += p.wk; a.s += p.s; a.f += p.f; a.ct += p.ct; a.motm += p.motm; a.fifties += p.fifties;
    a.hs = Math.max(a.hs, p.hs); a.bBalls += p.bBalls; a.bRuns += p.bRuns;
    if (p.bestW > a.bw || (p.bestW === a.bw && p.bestR < a.br)) { a.bw = p.bestW; a.br = p.bestR; }
    if (d.champion) a.titles++;
    return a;
  }, { m: 0, runs: 0, balls: 0, wk: 0, s: 0, f: 0, ct: 0, motm: 0, fifties: 0, hs: 0, bBalls: 0, bRuns: 0, bw: -1, br: 0, titles: 0 });
  return (
    <>
      <section className="pf-box" style={{ borderColor: 'rgba(245,184,32,.6)' }}>
        <h3>🏆 Kasigoda Premier League · Career</h3>
        <p className="pf-note">{data.length} season{data.length > 1 ? 's' : ''} played{T.titles ? ` · ${T.titles} title${T.titles > 1 ? 's' : ''}` : ''}. Impact appearances are counted too.</p>
        <Cards items={[
          ['Matches', T.m], ['Runs', T.runs], ['Highest score', T.hs], ['Strike rate', T.balls ? f1((T.runs * 100) / T.balls) : '-'],
          ['Sixes', T.s], ['Fours', T.f], ['Wickets', T.wk], ['Best bowling', T.bw >= 0 ? `${T.bw}-${T.br}` : '-'],
          ['Catches', T.ct], ['Man of the Match', T.motm],
        ]} />
        <p style={{ marginTop: '.8rem' }}><Link className="btn" href="/kpl">Open KPL →</Link></p>
      </section>
      {data.slice().reverse().map(({ season, me: p, sq, team, champion }) => (
        <section className="pf-box" key={season} style={team ? { borderTop: `4px solid ${team.color}` } : undefined}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.7rem', marginBottom: '.5rem' }}>
            {team && <KplLogo name={team.name} short={team.short} color={team.color} size={42} />}
            <div>
              <h3 style={{ margin: 0 }}>KPL {season}{champion ? ' · 🏆 Champion' : ''}</h3>
              <div className="pf-note" style={{ margin: 0 }}>
                {team?.name || p.team}{sq?.is_owner ? ' · Owner & Captain' : ''}{sq?.price_k != null ? ` · Auction ₹${sq.price_k}K` : ''}
              </div>
            </div>
          </div>
          <Cards items={[
            ['Matches', p.matches], ['Runs', p.runs], ['Best', p.inns ? `${p.hs}${p.hsNo ? '*' : ''}` : '-'], ['SR', p.balls ? f1(p.sr) : '-'],
            ['Sixes', p.s], ['Fours', p.f], ['Wickets', p.wk], ['Best bowling', p.bestW >= 0 ? `${p.bestW}-${p.bestR}` : '-'],
            ['Economy', p.bBalls ? f1(p.econ) : '-'], ['Catches', p.ct],
          ]} />
          <p style={{ marginTop: '.8rem' }}><Link className="btn btn-line" href={`/kpl?s=${season}`}>KPL {season} scorecards →</Link></p>
        </section>
      ))}
    </>
  );
}
