import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ArchiveStyles from '@/components/ArchiveStyles';

export const dynamic = 'force-dynamic';

export default async function Scorecard({ params }) {
  const no = Number(params.no);
  if (!Number.isInteger(no)) notFound();
  const sb = supabaseServer();
  const { data: m } = await sb.from('archive_matches').select('*').eq('no', no).maybeSingle();
  if (!m) notFound();
  const { data: next } = await sb.from('archive_matches').select('no').eq('no', no + 1).maybeSingle();
  return (
    <main className="wrap">
      <ArchiveStyles />
      <p><Link href={`/archive/year/${m.year}`}>← {m.year} matches</Link></p>
      <section className="ar-hero">
        <div className="ar-kicker">Match {String(m.no).padStart(3, '0')} · {m.match_date || `${m.year} ${m.season}`} · {m.overs} overs</div>
        <h1>{m.winner ? `${m.winner} ${m.result.toLowerCase()}` : m.result}</h1>
        <p>⭐ Player of the Match: <b>{m.pom}</b></p>
        <p className="ar-note">Estimated reconstruction, not an original scorebook.</p>
      </section>
      {m.data.squads && (
        <>
          <p className="muted">Full scorecard is not available for this match.</p>
          {Object.entries(m.data.squads).map(([team, players]) => (
            <section key={team} className="ar-sheet">
              <div className="ar-head"><span>{team}</span></div>
              <div className="ar-foot" style={{ paddingTop: '1rem' }}>{players.join(' · ')}</div>
            </section>
          ))}
        </>
      )}

      {m.data.innings.map((i) => (
        <section key={i.team} className="ar-sheet">
          <div className="ar-head"><span>{i.team}</span><span>{i.runs}/{i.wkts} ({i.overs} ov)</span></div>
          <div className="ar-scroll">
            <table>
              <thead><tr><th>Batter</th><th>R</th><th>B</th><th>4s</th><th>6s</th></tr></thead>
              <tbody>
                {i.bat.map(([name, r, b, f, s, how]) => (
                  <tr key={name}><td><b>{name}</b><span className="ar-how">{how}</span></td><td><b>{r}</b></td><td>{b}</td><td>{f}</td><td>{s}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ar-foot">Extras: {i.extras}{i.extraText && ` (${i.extraText})`}</div>
          <div className="ar-scroll">
            <table>
              <thead><tr><th>Bowler</th><th>O</th><th>R</th><th>W</th><th>Econ</th></tr></thead>
              <tbody>
                {i.bowl.map(([name, o, r, w, e]) => (
                  <tr key={name}><td><b>{name}</b></td><td>{o}</td><td>{r}</td><td><b>{w}</b></td><td>{e}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ar-foot">
            Over by over: {i.obo.join(' · ')}
            {i.fielding && <div>Fielding: {i.fielding}</div>}
          </div>
        </section>
      ))}
      <div className="ar-nav">
        {m.no > 1 ? <Link className="ar-btn" href={`/archive/${m.no - 1}`}>← Previous</Link> : <span />}
        {next ? <Link className="ar-btn" href={`/archive/${next.no}`}>Next →</Link> : <span />}
      </div>
    </main>
  );
}
