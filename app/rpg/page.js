import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { computeRatings } from '@/lib/playerRating';
import { totals, xpOf, levelOf, rankOf, classOf } from '@/lib/rpg';
import RpgStyles from '@/components/RpgStyles';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Level Board | Ground Zero Muri' };

export default async function LevelBoard() {
  const sb = supabaseServer();
  const [{ data: career }, { data: players }] = await Promise.all([
    sb.from('player_career').select('player_code,stats,other,archive'),
    sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active'),
  ]);
  const rows = career || [];
  const ratings = computeRatings(rows);
  const byCode = Object.fromEntries((players || []).map((p) => [p.player_code, p]));
  const list = rows
    .filter((c) => byCode[c.player_code])
    .map((c) => {
      const xp = xpOf(totals(c));
      const lv = levelOf(xp).level;
      const r = ratings.get(c.player_code);
      return { p: byCode[c.player_code], xp, lv, rank: rankOf(lv), cls: classOf(r && r.attrs, r && r.ovr != null) };
    })
    .filter((x) => x.xp > 0)
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 50);

  return (
    <main className="wrap rpg">
      <RpgStyles />
      <div className="rpg-nav"><Link href="/players">← All players</Link></div>
      <section className="rpg-hero" style={{ '--c': '#F472B6' }}>
        <h1 style={{ margin: 0, fontStyle: 'italic', fontSize: 'clamp(2rem,9vw,3rem)' }}>🏆 Level Board</h1>
        <p className="muted" style={{ margin: '.4rem 0 0' }}>Every player has a level. Play more, score more, win more, and climb.</p>
      </section>
      <h2 className="rpg-sec">Top <em>players</em></h2>
      {list.length ? list.map((x, i) => (
        <Link key={x.p.player_code} href={`/players/${x.p.player_code}/rpg`} className="rpg-row" style={{ '--k': x.rank[2] }}>
          <span className="no">{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
          {x.p.photo_url ? <img src={x.p.photo_url} alt="" /> : <span className="ph">{x.p.full_name[0]}</span>}
          <div><b>{x.p.full_name}</b><small>{x.cls.icon} {x.cls.name} · {x.rank[1]} · {x.xp.toLocaleString('en-IN')} XP</small></div>
          <div className="lv"><small>LEVEL</small>{x.lv}</div>
        </Link>
      )) : <p className="muted">No levels yet. Add matches and they will show up here.</p>}
    </main>
  );
}
