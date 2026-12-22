import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { computeRatings, ATTRS } from '@/lib/playerRating';
import { totals, xpOf, buildRpg } from '@/lib/rpg';
import RpgStyles from '@/components/RpgStyles';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) {
  return { title: `${String(params.code).toUpperCase()} RPG profile | Ground Zero Muri` };
}

const SKILL_COLOR = { BAT: '#22D3EE', BOWL: '#F472B6', FIELD: '#4ADE80', POW: '#FB923C', EXP: '#A855F7', IMP: '#FDE68A' };
const num = (v) => Number(v || 0).toLocaleString('en-IN');

export default async function PlayerRpg({ params }) {
  const sb = supabaseServer();
  const code = String(params.code).toUpperCase();
  const { data: p } = await sb.from('players').select('player_code,full_name,photo_url').eq('player_code', code).maybeSingle();
  if (!p) notFound();
  const { data: everyone } = await sb.from('player_career').select('player_code,stats,other,archive');
  const rows = everyone || [];
  const mine = rows.find((r) => r.player_code === code) || null;
  const rating = computeRatings(rows).get(code) || null;
  const allXp = rows.map((r) => xpOf(totals(r)));
  const r = buildRpg(mine, rating, allXp);
  const shown = r.unlocked.slice(0, 40);

  return (
    <main className="wrap rpg" style={{ '--c': r.rankColor }}>
      <RpgStyles />
      <div className="rpg-nav">
        <Link href={`/players/${code}`}>← Profile</Link>
        <Link href="/rpg">🏆 Level Board</Link>
      </div>

      <section className="rpg-hero">
        <div className="rpg-top">
          {p.photo_url ? <img className="rpg-av" src={p.photo_url} alt={p.full_name} /> : <div className="rpg-av">{p.full_name[0]}</div>}
          <div className="rpg-hex"><i /><b><small>LEVEL</small>{r.level}</b></div>
          <div className="rpg-id">
            <h1>{p.full_name}</h1>
            <div className="rpg-code">{p.player_code} · {r.rankName.toUpperCase()}</div>
            {r.active ? <span className="rpg-title">{r.active.icon} {r.active.name}</span> : null}
            <div className="rpg-class">{r.cls.icon} {r.cls.name} · {r.cls.line}</div>
          </div>
        </div>
        <div className="rpg-xp">
          <div className="rpg-xp-row"><span><b>{num(r.xp)}</b> XP</span><span>{r.level >= 99 ? 'MAX LEVEL' : `${num(r.need)} XP to Level ${r.level + 1}`}</span></div>
          <div className="rpg-bar"><i style={{ width: `${r.pct}%` }} /></div>
        </div>
        {r.position ? <div className="rpg-rank">🏆 Rank <b>#{r.position}</b> of {r.total} on the Level Board</div> : null}
      </section>

      <h2 className="rpg-sec">Career <em>stats</em></h2>
      <div className="rpg-stats">
        {[['Matches', r.t.matches, '#22D3EE'], ['Runs', r.t.runs, '#F472B6'], ['Wickets', r.t.wkts, '#4ADE80'], ['Sixes', r.t.sixes, '#FB923C'], ['Catches', r.t.catches, '#A855F7'], ['Match awards', r.t.potm, '#FDE68A']].map(([l, v, k]) => (
          <div key={l} className="rpg-stat" style={{ '--k': k }}><b>{num(v)}</b><span>{l}</span></div>
        ))}
      </div>

      <h2 className="rpg-sec">Skill <em>tree</em></h2>
      {r.attrs ? ATTRS.map(([k, label]) => (
        <div key={k} className="rpg-skill" style={{ '--k': SKILL_COLOR[k] }}>
          <span>{label}</span><div className="t"><i style={{ width: `${r.attrs[k]}%` }} /></div><b>{r.attrs[k]}</b>
        </div>
      )) : <p className="muted">Play a few matches and your skills will appear here.</p>}

      {r.quest ? (
        <>
          <h2 className="rpg-sec">Next <em>quest</em></h2>
          <div className="rpg-quest">
            <span className="ic">{r.quest.icon}</span>
            <div>
              <small>Unlock title</small>
              <b>{r.quest.name}</b>
              <span>{r.quest.need}. You are at {Math.floor(Math.min(r.quest.current, r.quest.target))} / {r.quest.target}.</span>
            </div>
          </div>
        </>
      ) : null}

      <h2 className="rpg-sec">Titles <em>unlocked</em> ({r.unlocked.length}/{r.titles.length})</h2>
      <div className="rpg-badges">
        {shown.map((x) => (<div key={x.id} className="rpg-b on"><div className="ic">{x.icon}</div><b>{x.name}</b><span>{x.need}</span></div>))}
        {r.locked.map((x) => (
          <div key={x.id} className="rpg-b off"><div className="ic">{x.icon}</div><b>{x.name}</b><span>{x.need}</span><div className="mini"><i style={{ width: `${x.pct}%` }} /></div></div>
        ))}
      </div>
      <p className="muted" style={{ marginTop: '1.2rem', fontSize: '.8rem' }}>XP comes from matches, runs, wickets, catches, run-outs, sixes, fours, goals, wins and match awards. It grows by itself as new matches are added.</p>
    </main>
  );
}
