import Link from 'next/link';
import { notFound } from 'next/navigation';
import matches from '@/content/vol01.json';
import ArchiveStyles from '@/components/ArchiveStyles';

export default function Scorecard({ params }) {
  const m = matches.find((x) => x.no === Number(params.no));
  if (!m) notFound();
  return (
    <main className="wrap">
      <ArchiveStyles />
      <p><Link href={`/archive#y${m.year}`}>← All matches</Link></p>
      <section className="ar-hero">
        <div className="ar-kicker">{m.year} · {m.season} · {m.overs} overs</div>
        <h1>Team {m.winner} {m.result.toLowerCase()}</h1>
        <p>⭐ Player of the Match: <b>{m.pom}</b></p>
        <p className="ar-note">{m.toss} Reconstructed from member recollections.</p>
      </section>
      {m.innings.map((i) => (
        <section key={i.team} className="ar-sheet">
          <div className="ar-head"><span>Team {i.team}</span><span>{i.runs}/{i.wkts} ({i.overs} ov)</span></div>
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
          <div className="ar-foot">Extras: {i.extras} ({i.extraText})</div>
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
          <div className="ar-foot">Over by over: {i.obo.join(' · ')}</div>
        </section>
      ))}
      <div className="ar-nav">
        {m.no > 1 ? <Link className="ar-btn" href={`/archive/${m.no - 1}`}>← Previous</Link> : <span />}
        {m.no < matches.length ? <Link className="ar-btn" href={`/archive/${m.no + 1}`}>Next →</Link> : <span />}
      </div>
    </main>
  );
}
