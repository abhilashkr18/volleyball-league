import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sports | Ground Zero Muri' };

const ICON = { volleyball: '🏐', cricket: '🏏', football: '⚽', badminton: '🏸', kabaddi: '🤼' };
const LINE = {
  cricket: 'Where Ground Zero began. Thousands of matches, one passion.',
  football: 'Fast, fierce and full of young talent.',
  volleyball: 'Spikes, blocks and the sound of the net.',
  badminton: 'Quick hands, sharper reflexes.',
  kabaddi: 'Raw strength, pure nerve.',
};

const CSS = `
@property --spg{syntax:'<angle>';inherits:false;initial-value:0deg}
.sp-hero{position:relative;isolation:isolate;text-align:center;padding:2.4rem 1rem 2rem;border-radius:24px;margin:.6rem 0 1.4rem;border:1px solid #ffffff22;background:linear-gradient(115deg,transparent 62%,rgba(245,184,32,.2) 62% 66%,transparent 66% 69%,rgba(245,184,32,.1) 69% 71%,transparent 71%),radial-gradient(circle at 20% 0,#2A2A30,#08080A 72%);box-shadow:0 0 30px rgba(255,106,0,.18)}
.sp-hero::before{content:"";position:absolute;inset:-3px;border-radius:27px;padding:3px;z-index:-1;background:conic-gradient(from var(--spg),#ff6a00,#ffd000,#2bff88,#22d3ee,#c77dff,#ff2e63,#ff6a00);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:spSpin 4s linear infinite;pointer-events:none}
.sp-hero h1{font-size:clamp(2.8rem,9vw,5.2rem);letter-spacing:.05em;margin:0}
.sp-hero h1 em{font-style:italic;background:linear-gradient(90deg,#ff6a00,#ffd000,#2bff88,#22d3ee,#c77dff,#ff2e63,#ff6a00);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:spFlow 6s linear infinite}
.sp-hero p{margin:.4rem 0 0;letter-spacing:.12em;text-transform:uppercase;font-weight:700;font-size:.9rem}
.sp-stats{display:flex;justify-content:center;gap:1rem;flex-wrap:wrap;margin-top:1.4rem}
.sp-stats>div{--c:#ffd000;min-width:8.5rem;padding:.8rem 1.2rem;border-radius:16px;border:2px solid var(--c);background:#0a0a0f;box-shadow:0 0 14px var(--c);animation:spPulse 2.6s ease-in-out infinite}
.sp-stats>div:nth-child(2){--c:#22d3ee;animation-delay:-.9s}.sp-stats>div:nth-child(3){--c:#ff2e63;animation-delay:-1.7s}
.sp-stats b{display:block;font:400 2.4rem var(--font-head),Impact,sans-serif;color:var(--c);text-shadow:0 0 16px var(--c);line-height:1}
.sp-stats small{color:#cfcfd8;text-transform:uppercase;letter-spacing:.14em;font-weight:700;font-size:.72rem}

.sp-label{display:flex;align-items:center;gap:.7rem;margin:.2rem 0 .2rem;font:400 1.25rem var(--font-head),Impact,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#fff}
.sp-label::before{content:"";width:7px;height:1.1em;border-radius:4px;background:linear-gradient(#ff6a00,#ff2e63);box-shadow:0 0 12px #ff6a00}
.sp-jump{display:flex;flex-wrap:wrap;gap:.9rem .8rem;padding:.9rem .3rem 1.3rem}
.sp-jump a{--c:#ff6a00;position:relative;display:inline-flex;align-items:center;gap:.5rem;text-decoration:none;color:#fff;font:400 1.02rem var(--font-head),Impact,sans-serif;letter-spacing:.09em;text-transform:uppercase;padding:.7rem 1.2rem;border-radius:13px;background:linear-gradient(180deg,#1a1a26,#08080d);box-shadow:0 0 10px var(--c);text-shadow:0 0 8px var(--c);animation:spPulse 2.4s ease-in-out infinite;transition:transform .15s}
.sp-jump a::before{content:"";position:absolute;inset:-3px;border-radius:16px;padding:3px;background:conic-gradient(from var(--spg),#ff6a00,#ffd000,#ff2e63,#c77dff,#22d3ee,#2bff88,#ff6a00);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:spSpin 3s linear infinite;pointer-events:none}
.sp-jump a:nth-child(7n+2){--c:#ffd000;animation-delay:-.4s}.sp-jump a:nth-child(7n+3){--c:#2bff88;animation-delay:-.8s}.sp-jump a:nth-child(7n+4){--c:#22d3ee;animation-delay:-1.2s}.sp-jump a:nth-child(7n+5){--c:#c77dff;animation-delay:-1.6s}.sp-jump a:nth-child(7n+6){--c:#ff2e63;animation-delay:-2s}.sp-jump a:nth-child(7n+7){--c:#ff9a3d;animation-delay:-.6s}
.sp-jump a:hover,.sp-jump a:active{transform:translateY(-3px) scale(1.05)}

.sp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.4rem;padding:.6rem .3rem 1rem}
.sp-card{--c:#ff6a00;--c2:#ffd000;--c3:#ff2e63;--cg:rgba(255,106,0,.45);position:relative;isolation:isolate;display:block;padding:1.4rem;border-radius:22px;border:1px solid #ffffff1f;background:linear-gradient(165deg,#17171f,#08080b 78%);color:inherit;text-decoration:none;box-shadow:0 10px 30px rgba(0,0,0,.55),0 0 18px var(--cg);animation:spPulse 3s ease-in-out infinite;transition:transform .18s}
.sp-card:nth-child(5n+2){--c:#22d3ee;--c2:#c77dff;--c3:#2bff88;--cg:rgba(34,211,238,.4)}.sp-card:nth-child(5n+3){--c:#2bff88;--c2:#22d3ee;--c3:#ffd000;--cg:rgba(43,255,136,.4)}.sp-card:nth-child(5n+4){--c:#ff2e63;--c2:#ff6a00;--c3:#c77dff;--cg:rgba(255,46,99,.4)}.sp-card:nth-child(5n+5){--c:#c77dff;--c2:#ff2e63;--c3:#22d3ee;--cg:rgba(199,125,255,.4)}
.sp-card.s-cricket{--c:#ff6a00;--c2:#ffd000;--c3:#ff2e63;--cg:rgba(255,106,0,.45)}
.sp-card.s-volleyball{--c:#ffd000;--c2:#ff6a00;--c3:#2bff88;--cg:rgba(255,208,0,.4)}
.sp-card.s-football{--c:#2bff88;--c2:#22d3ee;--c3:#ffd000;--cg:rgba(43,255,136,.4)}
.sp-card.s-badminton{--c:#22d3ee;--c2:#c77dff;--c3:#2bff88;--cg:rgba(34,211,238,.4)}
.sp-card.s-kabaddi{--c:#ff2e63;--c2:#ff6a00;--c3:#c77dff;--cg:rgba(255,46,99,.4)}
.sp-card::before{content:"";position:absolute;inset:-3px;border-radius:25px;padding:3px;z-index:-1;background:conic-gradient(from var(--spg),var(--c),var(--c2),var(--c3),var(--c));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:spSpin 4.5s linear infinite;pointer-events:none}
.sp-card:hover{transform:translateY(-5px)}.sp-card:hover::before{animation-duration:1.6s}
.sp-clip{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1}
.sp-ic{position:absolute;right:-6px;top:-12px;font-size:6.6rem;opacity:.16;filter:saturate(1.3)}
.sp-card h3{font-size:2.15rem;color:#fff;margin:0;letter-spacing:.05em;text-shadow:0 0 18px var(--c)}
.sp-tag{color:#b9b9c4;min-height:2.6em;margin:.5rem 0 0}
.sp-faces{display:flex;margin:.9rem 0}
.sp-faces img,.sp-faces span{width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:top;border:3px solid var(--c);margin-left:-12px;background:#262630;display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px var(--cg)}
.sp-faces :first-child{margin-left:0}
.sp-foot{display:flex;justify-content:space-between;align-items:center;gap:.6rem}
.sp-foot>span:first-child{min-width:0;font-size:.95rem}.sp-foot>span:first-child b{font:400 1.7rem var(--font-head),Impact,sans-serif;color:var(--c);text-shadow:0 0 12px var(--c);margin-right:.2rem}
.sp-go{flex:none;white-space:nowrap;padding:.6rem 1.15rem;border-radius:12px;background:linear-gradient(180deg,#fff9,var(--c) 45%);color:#0a0a0f;font-weight:900;letter-spacing:.06em;text-transform:uppercase;font-size:.82rem;border-bottom:4px solid #0006;box-shadow:0 0 16px var(--cg)}
.sp-card:hover .sp-go{filter:brightness(1.15)}

@keyframes spSpin{to{--spg:360deg}}
@keyframes spFlow{to{background-position:300% 0}}
@keyframes spPulse{0%,100%{box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 10px var(--cg,var(--c))}50%{box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 30px var(--cg,var(--c)),0 0 46px var(--cg,var(--c))}}
@media (max-width:640px){.sp-grid{grid-template-columns:1fr}.sp-stats>div{min-width:6.6rem;padding:.7rem .8rem}.sp-jump a{font-size:.95rem;padding:.65rem 1rem}}
@media (prefers-reduced-motion:reduce){.sp-hero::before,.sp-hero h1 em,.sp-stats>div,.sp-jump a,.sp-jump a::before,.sp-card,.sp-card::before{animation:none}}
`;

const JUMP = [
  ['🏆', 'KPL', '/kpl'], ['📅', 'Today', '/today'], ['📊', 'Leaderboard', '/leaderboard'], ['🥇', 'Competitions', '/competitions'],
  ['🏅', 'Trophy Room', '/trophies'], ['👑', 'Hall of Fame', '/hall-of-fame'], ['⚔️', 'Compare', '/compare'], ['📜', 'Archive', '/archive'],
];

export default async function Sports() {
  const sb = supabaseServer();
  const [{ data: sports }, { data: rows }, { count: archive }] = await Promise.all([
    sb.from('sports').select('id,slug,name').eq('is_active', true).order('id'),
    sb.from('player_sports').select('sport_id,players(full_name,photo_url,status)'),
    sb.from('archive_matches').select('no', { count: 'exact', head: true }),
  ]);
  const by = {};
  (rows || []).filter((r) => r.players?.status === 'active').forEach((r) => { (by[r.sport_id] ||= []).push(r.players); });
  const totalPlayers = new Set((rows || []).filter((r) => r.players?.status === 'active').map((r) => r.players.full_name)).size;
  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="sp-hero">
        <h1>Our <em>Sports</em></h1>
        <p className="muted">Multiple Games. One Community.</p>
        <div className="sp-stats">
          <div><b>{(sports || []).length}</b><small>Sports</small></div>
          <div><b>{totalPlayers}</b><small>Players</small></div>
          <div><b>{(archive ?? 0).toLocaleString('en-IN')}</b><small>Archive matches</small></div>
        </div>
      </section>
      <h2 className="sp-label">Quick jump</h2>
      <nav className="sp-jump" aria-label="Sports links">
        {JUMP.map(([ic, name, href]) => <Link key={href} href={href}><span aria-hidden="true">{ic}</span>{name}</Link>)}
      </nav>
      <h2 className="sp-label">Pick your game</h2>
      <div className="sp-grid">
        {(sports || []).map((s) => {
          const list = by[s.id] || [];
          const faces = list.filter((p) => p.photo_url).slice(0, 5);
          return (
            <Link key={s.slug} href={`/sports/${s.slug}`} className={`sp-card s-${s.slug}`}>
              <div className="sp-clip"><div className="sp-ic">{ICON[s.slug] || '🏆'}</div></div>
              <h3>{ICON[s.slug] || '🏆'} {s.name}</h3>
              <p className="sp-tag">{LINE[s.slug] || 'Part of the Ground Zero family.'}</p>
              <div className="sp-faces">
                {faces.map((p) => <Avatar thumb="sm" key={p.full_name} src={p.photo_url} alt="" />)}
                {list.length > faces.length && <span className="muted" style={{ fontSize: '.75rem' }}>+{list.length - faces.length}</span>}
              </div>
              <div className="sp-foot">
                <span><b>{list.length}</b> <span className="muted">players{s.slug === 'cricket' && archive ? ` · ${archive.toLocaleString('en-IN')} matches` : ''}</span></span>
                <span className="sp-go">Explore →</span>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
