import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ProfileStyles from '@/components/ProfileStyles';
import ProfileMilestones from '@/components/ProfileMilestones';
import ProfileKpl from '@/components/ProfileKpl';
import ProfileRating from '@/components/ProfileRating';
import { getPlayerKpl } from '@/lib/kplPlayer';
import PlayerIntroVoice from '@/components/PlayerIntroVoice';
import { makeIntroFacts } from '@/lib/playerIntro';
import CharTags from '@/components/CharTags';
import LevelCard from '@/components/LevelCard';
import { resolveChars } from '@/lib/characters';

export const dynamic = 'force-dynamic';

const ICONS = { Cricket: '🏏', Volleyball: '🏐', Football: '⚽', Badminton: '🏸', Kabaddi: '🤼', KPL: '🏆' };
const num = (v) => v?.toLocaleString('en-IN') ?? '-';

function Cards({ items }) {
  return (
    <div className="pf-grid">
      {items.map(([label, value]) => (
        <div key={label} className="pf-card"><b>{num(value)}</b><small>{label}</small></div>
      ))}
    </div>
  );
}

export default async function Profile({ params }) {
  const sb = supabaseServer();
  const { data: isAdmin } = await sb.rpc('is_admin');
  const { data: p } = await sb.from('players')
    .select('player_code,full_name,photo_url,height_cm,dominant_hand,village,player_sports(position,preferred_jersey,sports(name))')
    .eq('player_code', params.code.toUpperCase()).maybeSingle();
  if (!p) notFound();
  const { data: career } = await sb.from('player_career')
    .select('stats,other,story,is_estimate,archive,card').eq('player_code', p.player_code).maybeSingle();

  const { data: charRow } = await sb.from('gz_player_chars').select('chars').eq('player_code', p.player_code).maybeSingle();
  const kpl = await getPlayerKpl(sb, p.player_code).catch(() => null);
  const { data: seva } = await sb.from('gz_seva_log').select('coins').eq('player_code', p.player_code);
  const sevaCoins = (seva || []).reduce((n, r) => n + r.coins, 0);
  const joined = p.player_sports || [];
  const hasCricket = career?.stats?.Matches > 0 || career?.archive;
  const order = Object.keys(ICONS);
  const rank = (s) => (order.indexOf(s) + 1) || 99;
  const sports = [...new Set([...(hasCricket ? ['Cricket'] : []), ...joined.map((s) => s.sports.name), ...(career?.other?.Football ? ['Football'] : []), ...(kpl ? ['KPL'] : [])])]
    .sort((a, b) => rank(a) - rank(b));
  const a = career?.archive;
  const { data: auc } = await sb.from('gz_auction_lots')
    .select('sold_price,skill,resolved_at,players!inner(player_code),sold_team:teams!gz_auction_lots_sold_team_fkey(name,team_code),auctions:gz_auctions(competition_id,competitions(id,name))')
    .eq('status', 'sold').eq('players.player_code', p.player_code).order('resolved_at', { ascending: false });

  return (
    <main className="wrap pf">
      <ProfileStyles count={sports.length} />
      <PlayerIntroVoice facts={makeIntroFacts({ p, career, auc, kpl })} />
      <section className="pf-hero" style={{ paddingTop: '3.6rem' }}>
        <Link href={`/players/${p.player_code}/seva`} aria-label={`Seva coin ${sevaCoins}, record dekho`} style={{ position: 'absolute', top: 12, right: 12, zIndex: 2, textDecoration: 'none', padding: '.4rem .8rem', borderRadius: 999, border: '2px solid #FFC83D', background: '#1a1203', color: '#FFC83D', fontWeight: 900, boxShadow: '0 0 16px #FFC83D88' }}>🪙 {sevaCoins} <small>SEVA ›</small></Link>
        {p.photo_url ? <Avatar thumb="md" className="pf-photo" src={p.photo_url} alt={p.full_name} /> : <div className="pf-photo pf-initial">{p.full_name[0]}</div>}
        <div className="pf-id">
          <div style={{ fontSize: '2rem' }}>👑</div>
          <h1>{p.full_name}</h1>
          <div className="pf-code">{p.player_code}</div>
            <div style={{ marginTop: '.8rem' }}><Link className="btn" href={`/players/${p.player_code}/card`}>🃏 Player Card</Link>{' '}<Link className="btn" href={`/players/${p.player_code}/wrapped`}>✨ GZ Wrapped</Link>{' '}<Link className="btn" href={`/players/${p.player_code}/pass`}>🎫 Player Pass</Link>{' '}<Link className="btn" href={`/players/${p.player_code}/rpg`}>⚔️ RPG Profile</Link></div>
        </div>
        <div className="pf-facts">
          <div className="pf-fact"><small>📍 Village / area</small><b>{p.village || 'Not set'}</b></div>
          <div className="pf-fact"><small>📏 Height</small><b>{p.height_cm ? `${p.height_cm} cm` : 'Not set'}</b></div>
          <div className="pf-fact"><small>✋ Dominant hand</small><b>{p.dominant_hand || 'Not set'}</b></div>
        </div>
      </section>
      <ProfileRating code={p.player_code} />
      <LevelCard career={career} />
      <CharTags code={p.player_code} name={p.full_name} data={resolveChars(p.player_code, career, charRow?.chars)} />
      {isAdmin && <p style={{ marginTop: '1rem', display: 'flex', gap: '.6rem', flexWrap: 'wrap' }}><Link className="btn" href={`/admin/players/${p.player_code}/edit`}>Edit player</Link><Link className="btn" href={`/admin/players/${p.player_code}/stats`}>Edit stats</Link><Link className="btn" href={`/admin/players/${p.player_code}/characters`}>🎭 Characters</Link></p>}
      {career?.story && (
        <section className="pf-box" style={{ marginTop: '1rem' }}>
          <h3>⭐ Why {p.full_name} stands out</h3>
          <p style={{ margin: 0 }}>{career.story}</p>
        </section>
      )}

      {(auc || []).length > 0 && (
        <section className="pf-box" style={{ marginTop: '1rem' }}>
          <h3>🔨 Auction history</h3>
          {auc.map((x, i) => (
            <Link key={i} className="pf-recent" href={`/competitions/${x.auctions?.competitions?.id}`}>
              <span>{x.auctions?.competitions?.name} · {x.sold_team?.name}{x.skill ? ` · ${x.skill}` : ''}</span>
              <span>₹{Number(x.sold_price).toLocaleString('en-IN')} →</span>
            </Link>
          ))}
        </section>
      )}

      <ProfileMilestones code={p.player_code} />

      <div>
        {sports.map((name, i) => (
          <input key={name} className="pf-radio" type="radio" name="pf-sport" id={`pf-tab${i}`} defaultChecked={i === 0} />
        ))}
        <div className="pf-tabs">
          {sports.map((name, i) => <label key={name} htmlFor={`pf-tab${i}`}>{ICONS[name] || '🏅'} {name}</label>)}
        </div>
        {sports.map((name, i) => {
          const s = joined.find((x) => x.sports.name === name);
          const other = career?.other?.[name];
          const cricket = name === 'Cricket';
          return (
            <div key={name} className={`pf-pane pf-pane${i}`}>
              <h2 className="pf-title">{name === 'KPL' ? 'Kasigoda Premier League' : `${name} Career`}</h2>
              {name === 'KPL' && kpl && <ProfileKpl data={kpl} />}
              {s && (
                <section className="pf-box">
                  <h3>Player Overview</h3>
                  <Cards items={[['Position', s.position || 'Not set'], ['Preferred jersey', s.preferred_jersey ? `#${s.preferred_jersey}` : 'Not set']]} />
                </section>
              )}
              {cricket && career?.stats?.Matches > 0 && (
                <section className="pf-box">
                  <h3>Cricket Stats (All Time)</h3>
                  {career.is_estimate && <p className="pf-note">Estimated figures, not official scorecards.</p>}
                  <Cards items={['Matches', 'Runs', 'Highest score', 'Wickets', 'Catches', 'Fours', 'Sixes', 'Run-outs'].map((k) => [k, career.stats[k]])} />
                </section>
              )}
              {cricket && a && (
                <>
                  <section className="pf-box">
                    <h3>🏆 Match Archive Record</h3>
                    <p className="pf-note">Estimated reconstructed matches. Batting and bowling use the {num(a.cards)} matches with scorecards.</p>
                    <Cards items={[['Matches', a.matches], ['Runs', a.runs], ['Best score', a.highest], ['Wickets', a.wkts], ['Best bowling', a.best], ['Fours', a.fours], ['Sixes', a.sixes], ['Player of Match', a.potm]]} />
                <p style={{ marginTop: '.8rem' }}><Link className="btn" href={`/players/${p.player_code}/potm?sport=cricket`}>⭐ Man of the Match list ({num(a.potm)})</Link></p>
                  </section>
                  <section className="pf-box">
                    <h3>Year by Year</h3>
                    <p className="pf-note">Runs and wickets count only matches with scorecards.</p>
                    <table className="pf-table">
                      <thead><tr><th>Year</th><th>Matches</th><th>Runs</th><th>Wickets</th></tr></thead>
                      <tbody>
                        {Object.entries(a.years).map(([year, [m, r, w]]) => (
                          <tr key={year}><td>{year}</td><td>{num(m)}</td><td>{num(r)}</td><td>{num(w)}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                  <section className="pf-box">
                    <h3>Recent Scorecards</h3>
                    {a.recent.map(([no, date, bat, bowl]) => (
                      <Link key={no} className="pf-recent" href={`/archive/${no}`}><span>{date} · Match {no}</span><span>Bat {bat} · Bowl {bowl} →</span></Link>
                    ))}
                  </section>
                </>
              )}
              {!cricket && name !== 'KPL' && (
                <section className="pf-box">
                  <h3>{name} Stats</h3>
                  {other ? (
                    <>
                      {career.is_estimate && <p className="pf-note">Estimated figures, not official scorecards.</p>}
                      <Cards items={Object.entries(other)} />
                    {name === 'Volleyball' && <p style={{ marginTop: '.8rem' }}><Link className="btn" href={`/players/${p.player_code}/potm?sport=volleyball`}>⭐ Man of the Match list ({other['Player of Match']})</Link></p>}
                    </>
                  ) : <p className="pf-note">Match stats will appear here after this player's first recorded match.</p>}
                </section>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}
