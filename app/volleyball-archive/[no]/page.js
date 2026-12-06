import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const PDF = '/Ground_Zero_Volleyball_Archive.pdf';
const CSS = `
.vm-hero{padding:1.6rem 1rem;border-radius:22px;margin:.6rem 0 1rem;text-align:center;border:1px solid rgba(255,106,0,.45);background:radial-gradient(circle at 10% 0,rgba(255,106,0,.25),transparent 50%),radial-gradient(circle at 95% 100%,rgba(56,189,248,.2),transparent 50%),#0A0A0D}
.vm-hero small{color:#A9A9B2;text-transform:uppercase;letter-spacing:.12em}
.vm-hero h1{font-size:clamp(1.8rem,7vw,2.8rem);margin:.2rem 0}
.vm-sets{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;margin:.8rem 0}
.vm-set{padding:.5rem 1rem;border-radius:14px;background:#15151a;border:1px solid rgba(255,255,255,.14);font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem}
.vm-set span{display:block;font-family:var(--font-body),sans-serif;font-size:.7rem;color:#A9A9B2;letter-spacing:.1em}
.vm-win{display:inline-block;margin-top:.4rem;padding:.35rem 1rem;border-radius:999px;font-weight:800;color:#111}
.vm-box{border-radius:18px;padding:1rem;margin:.9rem 0;background:#101014;border:1px solid rgba(255,255,255,.1);border-top:4px solid var(--a)}
.vm-box h3{margin:0 0 .6rem;color:var(--a);font-size:1.4rem}
.vm-tbl{width:100%;border-collapse:collapse;font-size:.92rem}
.vm-tbl th{color:#A9A9B2;text-align:right;font-weight:700;font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;padding:.3rem .4rem}
.vm-tbl th:first-child,.vm-tbl td:first-child{text-align:left}
.vm-tbl td{text-align:right;padding:.4rem;border-top:1px solid rgba(255,255,255,.07)}
.vm-pom{color:#F5B820;font-weight:800}
.vm-note{color:#B4B4BE;font-size:.82rem;text-align:center;margin:.6rem 0}
`;

function Team({ title, color, names, perf, winner, pom }) {
  if (!names?.length) return null;
  return (
    <section className="vm-box" style={{ '--a': color }}>
      <h3>{title}{winner ? ' 🏆' : ''}</h3>
      <table className="vm-tbl">
        <thead><tr><th>Player</th><th>Smash</th><th>Aces</th><th>Saves</th><th>Assists</th></tr></thead>
        <tbody>
          {names.map((n) => {
            const p = perf?.[n];
            return (
              <tr key={n}><td className={n === pom ? 'vm-pom' : ''}>{n}{n === pom ? ' ⭐' : ''}</td>{p ? p.map((v, i) => <td key={i}>{v}</td>) : <td colSpan={4} className="muted">-</td>}</tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export async function generateMetadata({ params }) {
  return { title: `Volleyball Match ${params.no} | Ground Zero Muri` };
}

export default async function VolleyballMatch({ params }) {
  const no = Number(params.no);
  if (!Number.isInteger(no)) notFound();
  const sb = supabaseServer();
  const { data: m } = await sb.from('volleyball_matches').select('*').eq('no', no).maybeSingle();
  if (!m) notFound();
  const [{ data: prev }, { data: next }] = await Promise.all([
    sb.from('volleyball_matches').select('no').lt('no', no).order('no', { ascending: false }).limit(1),
    sb.from('volleyball_matches').select('no').gt('no', no).order('no').limit(1),
  ]);
  const date = new Date(m.match_date + 'T00:00:00').toLocaleDateString('en-IN', { dateStyle: 'full' });
  const col = m.winner === 'Team A' ? '#FF6A00' : '#38BDF8';
  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Link href={`/volleyball-archive?y=${m.match_date.slice(0, 4)}&m=${Number(m.match_date.slice(5, 7))}`} className="muted">← Volleyball Archive</Link>
      <section className="vm-hero">
        <small>Match {m.no} · {m.session}</small>
        <h1>{date}</h1>
        <div className="vm-sets">
          {m.sets.map((s, i) => <div key={i} className="vm-set"><span>SET {i + 1}</span>{s[0]} - {s[1]}</div>)}
        </div>
        <div className="vm-win" style={{ background: col }}>🏆 {m.winner} won</div>
        <p style={{ margin: '.6rem 0 0' }}>⭐ Player of the Match: <b className="vm-pom">{m.pom}</b></p>
      </section>
      <Team title="Team A" color="#FF6A00" names={m.team_a} perf={m.perf} winner={m.winner === 'Team A'} pom={m.pom} />
      <Team title="Team B" color="#38BDF8" names={m.team_b} perf={m.perf} winner={m.winner === 'Team B'} pom={m.pom} />
      {m.third?.length > 0 && (
        <section className="vm-box" style={{ '--a': '#A855F7' }}>
          <h3>Third team</h3>
          <p style={{ margin: 0 }}>{m.third.join(', ')}</p>
        </section>
      )}
      <p className="vm-note">Reconstructed estimate, not an original scorebook entry.</p>
      <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {prev?.[0] && <Link className="btn btn-line" href={`/volleyball-archive/${prev[0].no}`}>← Match {prev[0].no}</Link>}
        <a className="btn" href={`${PDF}#page=${m.no + 1}`} target="_blank" rel="noopener">PDF page</a>
        {next?.[0] && <Link className="btn btn-line" href={`/volleyball-archive/${next[0].no}`}>Match {next[0].no} →</Link>}
      </div>
    </main>
  );
}
