import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ArchiveByDate from '@/components/ArchiveByDate';

export const dynamic = 'force-dynamic';

const dt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : null);

function PlayerRow({ r, price }) {
  const p = r.players;
  return (
    <li>
      <Link href={`/players/${p.player_code}`}>
        {p.photo_url ? <Avatar className="av" src={p.photo_url} alt="" /> : <span className="av">{p.full_name[0]}</span>}
        <span><b>{p.full_name}</b><br /><span className="muted">{p.player_code}</span></span>
        {r.jersey_number !== null && <span className="code" style={{ marginLeft: 'auto', fontSize: '1.6rem' }}>#{r.jersey_number}</span>}
        {price != null && <span className="code" style={{ marginLeft: r.jersey_number !== null ? '.6rem' : 'auto', fontSize: '1.1rem' }}>₹{Number(price).toLocaleString('en-IN')}</span>}
      </Link>
    </li>
  );
}

export default async function CompetitionPage({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: c } = await sb.from('competitions').select('id,name,format,status,venue,description,start_date,end_date,sports(name,slug),categories(name)').eq('id', params.id).maybeSingle();
  if (!c) notFound();
   const { data: teams } = await sb.from('teams').select('id,name,team_code,logo_url').eq('competition_id', c.id).order('created_at'); 
    const { data: matches } = await sb.from('matches')
    .select('id,round_label,scheduled_at,venue,best_of,status,team_a:teams!matches_team_a_id_fkey(name,team_code),team_b:teams!matches_team_b_id_fkey(name,team_code)')
    .eq('competition_id', c.id).order('scheduled_at', { ascending: true, nullsFirst: false });
  const when2 = (d) => (d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : 'Time to be announced');
  const { data: regs } = await sb.from('competition_players').select('team_id,jersey_number,players(player_code,full_name,photo_url)').eq('competition_id', c.id).order('jersey_number', { ascending: true, nullsFirst: false });
  const rows = (regs || []).filter((r) => r.players);
  const { data: auc } = await sb.from('gz_auctions').select('id,status').eq('competition_id', c.id).maybeSingle();
  const { data: aLots } = auc ? await sb.from('gz_auction_lots').select('sold_price,sold_team_id,is_foreign,foreign_name,skill,players(player_code)').eq('auction_id', auc.id).eq('status', 'sold') : { data: [] };
  const price = Object.fromEntries((aLots || []).filter((l) => l.players).map((l) => [l.players.player_code, l.sold_price]));
  const guests = (aLots || []).filter((l) => l.is_foreign);
  const solo = rows.filter((r) => !r.team_id);
  const when = [dt(c.start_date), dt(c.end_date)].filter(Boolean).join(' to ');

  return (
    <main className="wrap">
      <p><Link href={`/sports/${c.sports?.slug}`}>← {c.sports?.name}</Link></p>
      <h1>{c.name}</h1>
      <p className="muted">{c.categories?.name} · {c.sports?.name} · {c.format.replace('_', ' ')} · {c.status}</p>
      <p className="muted">{[when, c.venue].filter(Boolean).join(' · ')}</p>
      {c.description && <p>{c.description}</p>}
      {auc && <p><Link className="btn" href={`/auction/${c.id}`}>🔨 {auc.status === 'live' ? 'Watch the live auction' : 'Auction'}</Link></p>}

              {c.name === 'Daily Matches' && <ArchiveByDate competitionId={c.id} year={searchParams?.ay} month={searchParams?.am} />}
              <div className="sec-title" style={{ textAlign: 'left' }}><h2>Matches <em>({(matches || []).length})</em></h2></div>
      {(matches || []).length === 0 && <p className="muted">The match schedule will be announced soon.</p>}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', marginBottom: '1.5rem' }}>
        {(matches || []).map((m) => (
          <div className="box" key={m.id}>
            <p className="muted" style={{ margin: 0 }}>{m.round_label ? `${m.round_label} · ` : ''}Best of {m.best_of} · {m.status}</p>
                        <h3 style={{ margin: '.3rem 0' }}><Link href={`/matches/${m.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>{m.team_a?.name} <em>vs</em> {m.team_b?.name}</Link></h3>
            <p className="muted" style={{ margin: 0 }}>{when2(m.scheduled_at)}{m.venue ? ` · ${m.venue}` : ''}</p>
          </div>
        ))}
      </div>
      <div className="sec-title" style={{ textAlign: 'left' }}><h2>Teams <em>({(teams || []).length})</em></h2></div>
      {(teams || []).length === 0 && <p className="muted">Teams will be announced soon.</p>}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))' }}>
        {(teams || []).map((t) => {
          const mine = rows.filter((r) => r.team_id === t.id);
          const myGuests = guests.filter((g) => String(g.sold_team_id) === String(t.id));
          return (
            <section className="box" key={t.id}>
                            <div className="hd"><Link href={`/teams/${t.team_code}`} style={{ display: 'flex', alignItems: 'center', gap: '.6rem', textDecoration: 'none', color: 'inherit' }}>{t.logo_url ? <Avatar className="av" src={t.logo_url} alt="" style={{ borderRadius: 12 }} /> : <span className="av" style={{ borderRadius: 12 }}>{t.name[0]}</span>}<div><h3 style={{ margin: 0 }}>{t.name}</h3><span className="code">{t.team_code}</span></div></Link><span className="muted">{mine.length} players</span></div>
              {mine.length === 0 && myGuests.length === 0 && <p className="muted">No players yet.</p>}
              <ul className="plist">{mine.map((r) => <PlayerRow key={r.players.player_code} r={r} price={price[r.players.player_code]} />)}{myGuests.map((g, i) => <li key={`g${i}`}><span className="av">{g.foreign_name[0]}</span><span><b>{g.foreign_name}</b><br /><span className="muted">Guest{g.skill ? ` · ${g.skill}` : ''}</span></span><span className="code" style={{ marginLeft: 'auto', fontSize: '1.1rem' }}>₹{Number(g.sold_price).toLocaleString('en-IN')}</span></li>)}</ul>
            </section>
          );
        })}
      </div>

      {solo.length > 0 && (
        <section className="box" style={{ marginTop: '1rem' }}>
          <div className="hd"><h3>Registered players</h3><span className="muted">{solo.length} waiting for a team</span></div>
          <ul className="plist">{solo.map((r) => <PlayerRow key={r.players.player_code} r={r} />)}</ul>
        </section>
      )}
    </main>
  );
          }
