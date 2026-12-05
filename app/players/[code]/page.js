import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function Profile({ params }) {
    const { data: isAdmin } = await supabaseServer().rpc('is_admin');
  const { data: p } = await supabaseServer().from('players')
    .select('player_code,full_name,photo_url,height_cm,dominant_hand,village,player_sports(position,preferred_jersey,sports(name))')
    .eq('player_code', params.code.toUpperCase()).maybeSingle();
  if (!p) notFound();
  const { data: career } = await supabaseServer().from('player_career')
  .select('stats,other,story,is_estimate,archive').eq('player_code', p.player_code).maybeSingle();
  return (
    <main className="wrap">
      <div className="profile">
        {p.photo_url ? <img className="av" src={p.photo_url} alt={p.full_name} /> : <span className="av">{p.full_name[0]}</span>}
        <div><h1>{p.full_name}</h1><div className="code">{p.player_code}</div></div>
      </div>
        {isAdmin && <p style={{ marginTop: '1rem' }}><Link className="btn" href={`/admin/players/${p.player_code}/edit`}>Edit player</Link></p>}
      <div className="panel" style={{ marginTop: '1.25rem' }}>
        <h2>Details</h2>
        <dl>
          <dt>Village / area</dt><dd>{p.village || 'Not set'}</dd>
          <dt>Height</dt><dd>{p.height_cm ? `${p.height_cm} cm` : 'Not set'}</dd>
          <dt>Dominant hand</dt><dd>{p.dominant_hand || 'Not set'}</dd>
        </dl>
      </div>
      {career?.story && (
        <div className="panel">
          <h2>Player Story</h2>
          <p>{career.story}</p>
        </div>
      )}
      {career?.stats?.Matches > 0 && (
        <div className="panel">
          <h2>Cricket Career</h2>
          {career.is_estimate && <p className="muted">Estimated figures, not official scorecards.</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '.75rem' }}>
            {['Matches', 'Runs', 'Highest score', 'Wickets', 'Catches', 'Fours', 'Sixes', 'Run-outs'].map((k) => (
              <div key={k} style={{ border: '1px solid var(--orline)', borderRadius: 12, padding: '.8rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--or)' }}>{career.stats[k]?.toLocaleString('en-IN') ?? '-'}</div>
                <div className="muted">{k}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      {career?.archive && (
        <div className="panel">
          <h2>Match Archive Record</h2>
          <p className="muted">From estimated reconstructed matches. Batting and bowling figures use the {career.archive.cards.toLocaleString('en-IN')} matches that have scorecards.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '.75rem' }}>
            {[['Matches', 'matches'], ['Runs', 'runs'], ['Best score', 'highest'], ['Wickets', 'wkts'], ['Best bowling', 'best'], ['Fours', 'fours'], ['Sixes', 'sixes'], ['Player of Match', 'potm']].map(([label, key]) => (
              <div key={key} style={{ border: '1px solid var(--orline)', borderRadius: 12, padding: '.8rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--or)' }}>{career.archive[key].toLocaleString('en-IN')}</div>
                <div className="muted">{label}</div>
              </div>
            ))}
          </div>
          <h3>Year by year</h3>
          <table style={{ width: '100%', textAlign: 'right' }}>
            <thead><tr><th style={{ textAlign: 'left' }}>Year</th><th>Matches</th><th>Runs</th><th>Wickets</th></tr></thead>
            <tbody>
              {Object.entries(career.archive.years).map(([year, [matches, runs, wickets]]) => (
                <tr key={year}><td style={{ textAlign: 'left' }}>{year}</td><td>{matches}</td><td>{runs}</td><td>{wickets}</td></tr>
              ))}
            </tbody>
          </table>
          <h3>Recent scorecards</h3>
          {career.archive.recent.map(([no, date, bat, bowl]) => (
            <p key={no}><Link href={`/archive/${no}`}>{date} · Match {no}</Link> · Bat {bat} · Bowl {bowl}</p>
          ))}
        </div>
      )}

      {(p.player_sports || []).map((s) => (
        <div className="panel" key={s.sports.name}>
          <h2>{s.sports.name}</h2>
          <dl><dt>Position</dt><dd>{s.position || 'Not set'}</dd><dt>Preferred jersey</dt><dd>{s.preferred_jersey ? `#${s.preferred_jersey}` : 'Not set'}</dd></dl>
          {career?.other?.[s.sports.name] ? (
            <>
              {career.is_estimate && <p className="muted">Estimated figures, not official scorecards.</p>}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '.75rem' }}>
                {Object.entries(career.other[s.sports.name]).map(([k, v]) => (
                  <div key={k} style={{ border: '1px solid var(--orline)', borderRadius: 12, padding: '.8rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--or)' }}>{v.toLocaleString('en-IN')}</div>
                    <div className="muted">{k}</div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="muted">Match stats will appear here after this player's first recorded match.</p>
          )}
        </div>
      ))}
    </main>
  );
            }
