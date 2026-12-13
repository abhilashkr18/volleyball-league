import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { fetchAuction, rupee } from '@/lib/auction';
import { createAuction, startAuction } from '../../auction-actions';
import AuctionRoom from '@/components/AuctionRoom';
import { AX_CSS, AUCTION_ERRORS } from '@/lib/gzTheme';

export const dynamic = 'force-dynamic';

export default async function AdminAuction({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,sport_id,sports(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  const { data: a } = await sb.from('gz_auctions').select('*').eq('competition_id', comp.id).maybeSingle();
  const id = comp.id;

  const top = (
    <>
      <style dangerouslySetInnerHTML={{ __html: AX_CSS }} />
      <div className="ax-bg" />
      <div className="ax-top">
        <Link href="/admin/auctions">← Auctions</Link>
        <Link href={`/admin/competitions/${id}`}>Competition</Link>
        <Link href="/admin/registrations">Registrations</Link>
        {a && <Link href={`/auction/${id}`}>Public live page</Link>}
      </div>
      {searchParams.error && <div className="err">{AUCTION_ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      {searchParams.ok && <div className="warn">{searchParams.imported ? `${searchParams.imported} registered players pool me aa gaye.` : 'Saved.'}</div>}
    </>
  );

  if (!a) {
    return (
      <main className="ax" style={{ '--a': '#FFD60A', '--b': '#FF2D95', '--bd': '#6b4a00' }}>
        {top}
        <p className="ax-kick">{comp.sports?.name} · NEW AUCTION</p>
        <h1 className="ax-h1">{comp.name}</h1>
        <form action={createAuction} className="ax-card">
          <h3>Create auction</h3>
          <input type="hidden" name="competition_id" value={id} />
          <div className="row">
            <div><label htmlFor="sport_pool">Money pool (₹)</label><input id="sport_pool" name="sport_pool" type="number" min="0" defaultValue="0" required /></div>
            <div><label htmlFor="max_squad">Max players per team</label><input id="max_squad" name="max_squad" type="number" min="1" defaultValue="11" required /></div>
          </div>
          <div className="row">
            <div><label htmlFor="default_base">Default base price (₹)</label><input id="default_base" name="default_base" type="number" min="0" defaultValue="500" required /></div>
            <div><label htmlFor="max_bid">Highest price allowed (₹, optional)</label><input id="max_bid" name="max_bid" type="number" min="0" /></div>
          </div>
          <label htmlFor="reserve_per_slot">Reserve per empty slot (₹)</label>
          <input id="reserve_per_slot" name="reserve_per_slot" type="number" min="0" defaultValue="0" />
          <p><button type="submit">🔥 Create auction</button></p>
        </form>
      </main>
    );
  }

  // ----- running / finished: live console -----
  if (a.status !== 'setup') {
    const initial = await fetchAuction(sb, a.id);
    return (
      <main className="wrap">
        {top}
        <div className="ax-steps" style={{ marginBottom: '1rem' }}>
          <Link href={`/admin/auctions/${id}/players`}>👥 Players</Link>
          <Link href={`/admin/auctions/${id}/commentary`}>🎙 Commentary intro</Link>
          {a.status === 'paused' && <Link href={`/admin/auctions/${id}/rules`}>⚙️ Rules</Link>}
        </div>
            {a.status === 'completed' && <Link href={/admin/tournament/${id}}>🏆 Start Tournament</Link>}
        <AuctionRoom auctionId={a.id} initial={initial} compName={comp.name} sportName={comp.sports?.name} isAdmin />
      </main>
    );
  }

  // ----- setup: step hub -----
  const [{ data: aTeams }, { data: lots }, { count: regReady }] = await Promise.all([
    sb.from('gz_auction_teams').select('id,purse').eq('auction_id', a.id),
    sb.from('gz_auction_lots').select('id').eq('auction_id', a.id),
    sb.from('registrations').select('id', { count: 'exact', head: true }).eq('competition_id', String(id)).eq('status', 'approved').is('lot_id', null),
  ]);
  const nT = (aTeams || []).length, nL = (lots || []).length;
  const allocated = (aTeams || []).reduce((n, t) => n + Number(t.purse || 0), 0);
  const ready = nT >= 2 && (aTeams || []).every((t) => Number(t.purse) > 0) && nL > 0;
  const tiles = [
    { k: 'rules', n: '01', i: '⚙️', t: 'Rules', s: `${rupee(a.sport_pool)} pool · ${a.max_squad} per team · base ${rupee(a.default_base)}`, a: '#FFD60A', b: '#FF6A00', bd: '#6b4a00' },
    { k: 'teams', n: '02', i: '🛡️', t: 'Teams & Owners', s: `${nT} teams · ${rupee(allocated)} of ${rupee(a.sport_pool)} given`, a: '#22D3EE', b: '#7C3AED', bd: '#064a57' },
    { k: 'commentary', n: '03', i: '🎙️', t: 'Commentary', s: a.intro ? 'Custom intro set ✓' : 'Default intro (trophy line add kar sakte ho)', a: '#FF2D95', b: '#FFD60A', bd: '#5a0a35' },
    { k: 'players', n: '04', i: '👥', t: 'Players', s: `${nL} in pool · ${regReady || 0} registrations waiting`, a: '#22E58B', b: '#22D3EE', bd: '#0a5a37' },
  ];

  return (
    <main className="ax">
      {top}
      <p className="ax-kick">{comp.sports?.name} · AUCTION SETUP</p>
      <h1 className="ax-h1">{comp.name}</h1>
      <p className="ax-sub">Chaar step poore karo, phir auction shuru karo.</p>
      <div className="ax-grid">
        {tiles.map((x) => (
          <Link key={x.k} href={`/admin/auctions/${id}/${x.k}`} className="ax-tile" style={{ '--a': x.a, '--b': x.b }}>
            <span className="n">{x.n}</span>
            <span className="i">{x.i}</span>
            <h4>{x.t}</h4>
            <p>{x.s}</p>
            <span className="go">KHOLO →</span>
          </Link>
        ))}
      </div>

      <form action={startAuction} className="ax-tile ax-start" style={{ cursor: 'default' }}>
        <input type="hidden" name="auction_id" value={a.id} />
        <input type="hidden" name="competition_id" value={id} />
        <span className="n">05</span>
        <span className="i">🔨</span>
        <h4>Start Auction</h4>
        <p>{nT} teams · {nL} players · {ready ? 'sab ready hai, shuru karo!' : 'kam se kam 2 teams (purse ke saath) aur 1 player chahiye.'}</p>
        <p style={{ marginTop: '.8rem' }}><button type="submit" disabled={!ready}>🔨 START AUCTION</button></p>
      </form>
    </main>
  );
}
