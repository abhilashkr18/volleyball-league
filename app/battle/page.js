import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import Avatar from '@/components/Avatar';
import CharShare from '@/components/CharShare';
import { CHAR_CSS, Fx, CharCard } from '@/components/CharTags';
import { resolveChars, metricsOf } from '@/lib/characters';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Character Battle | Ground Zero Muri' };

const CATS = [['power', '💥 Power'], ['bat', '🏏 Batting'], ['bowl', '🎯 Bowling'], ['field', '🧤 Fielding'], ['vet', '🛡️ Experience'], ['star', '⭐ Match Winner']];
const clean = (v) => String(v || '').trim().replace(/[%,()*]/g, '').slice(0, 40);

async function fighter(sb, code) {
  if (!code) return null;
  const { data: p } = await sb.from('players').select('player_code,full_name,photo_url').eq('player_code', String(code).toUpperCase()).maybeSingle();
  if (!p) return null;
  const { data: career } = await sb.from('player_career').select('stats,other,archive,card').eq('player_code', p.player_code).maybeSingle();
  const { data: as } = await sb.from('gz_player_chars').select('chars').eq('player_code', p.player_code).maybeSingle();
  const data = resolveChars(p.player_code, career, as?.chars);
  const m = metricsOf(data.x);
  const sc = Object.fromEntries(CATS.map(([k]) => [k, Math.round(m[k] * 100)]));
  return { p, data, sc, total: CATS.reduce((t, [k]) => t + sc[k], 0) };
}

function Slot({ side, a, b, qa, qb, res }) {
  const cur = side === 'a' ? a : b;
  const q = side === 'a' ? qa : qb;
  const keep = (extra) => { const u = new URLSearchParams(); if (a) u.set('a', a); if (b) u.set('b', b); Object.entries(extra).forEach(([k, v]) => v == null ? u.delete(k) : u.set(k, v)); return `/battle?${u}`; };
  if (cur) return null;
  return (
    <div className="panel">
      <b>{side === 'a' ? 'Player 1' : 'Player 2'} chuno</b>
      <form method="get" action="/battle" style={{ margin: '.5rem 0' }}>
        {a && <input type="hidden" name="a" value={a} />}{b && <input type="hidden" name="b" value={b} />}
        {side === 'b' && qa && <input type="hidden" name="qa" value={qa} />}{side === 'a' && qb && <input type="hidden" name="qb" value={qb} />}
        <input name={side === 'a' ? 'qa' : 'qb'} defaultValue={q} placeholder="Naam ya GZM ID likho" />{' '}<button type="submit">Dhundo</button>
      </form>
      {res.map((r) => <div key={r.player_code}><Link href={keep({ [side]: r.player_code, [side === 'a' ? 'qa' : 'qb']: null })}>{r.full_name} <small className="muted">{r.player_code}</small></Link></div>)}
      {q && res.length === 0 && <p className="muted">Koi nahi mila.</p>}
    </div>
  );
}

export default async function Battle({ searchParams }) {
  const sb = supabaseServer();
  const a = clean(searchParams?.a).toUpperCase(); const b = clean(searchParams?.b).toUpperCase();
  const qa = clean(searchParams?.qa); const qb = clean(searchParams?.qb);
  const [A, B] = await Promise.all([fighter(sb, a), fighter(sb, b)]);
  const find = async (q) => {
    if (!q) return [];
    const { data } = await sb.from('players').select('player_code,full_name').or(`full_name.ilike.%${q}%,player_code.ilike.%${q}%`).order('full_name').limit(8);
    return data || [];
  };
  const [resA, resB] = await Promise.all([A ? [] : find(qa), B ? [] : find(qb)]);
  const ready = A && B && A.p.player_code !== B.p.player_code;
  let wins = [0, 0];
  if (ready) CATS.forEach(([k]) => { if (A.sc[k] > B.sc[k]) wins[0]++; else if (B.sc[k] > A.sc[k]) wins[1]++; });
  const win = !ready ? null : wins[0] !== wins[1] ? (wins[0] > wins[1] ? A : B) : A.total !== B.total ? (A.total > B.total ? A : B) : null;
  const lose = win ? (win === A ? B : A) : null;
  const text = ready ? (win ? `⚔️ ${win.data.chars[0].e} ${win.data.chars[0].name} (${win.p.full_name}) ne ${lose.data.chars[0].name} (${lose.p.full_name}) ko haraya! 💀 Ground Zero Muri Character Battle` : `⚔️ ${A.p.full_name} vs ${B.p.full_name} — BARABAR ki takkar! Ground Zero Muri Character Battle`) : '';
  return (
    <main className="wrap bt" style={{ maxWidth: 760 }}>
      <style>{CHAR_CSS + `
.bt h1{letter-spacing:.12em;text-transform:uppercase;text-align:center;margin:.4rem 0 1rem;background:linear-gradient(90deg,#ff3d00,#ffd54a,#ff3d00);-webkit-background-clip:text;background-clip:text;color:transparent}
.bt-arena{display:grid;grid-template-columns:1fr auto 1fr;gap:1rem;align-items:center;padding-top:50px}
@media(max-width:640px){.bt-arena{grid-template-columns:1fr;row-gap:2.6rem}}
.bt-vs{font-size:2.6rem;font-weight:900;text-shadow:0 0 24px #ff3d00;text-align:center}
.bt-ph{width:84px;height:84px;object-fit:cover;border-radius:12px;border:3px solid var(--c1);display:block;margin:.8rem auto 0;box-shadow:0 0 16px var(--c1)}
.bt-ph.init{display:flex;align-items:center;justify-content:center;font-size:2rem;background:#0008}
.bt-pn{text-align:center;font-weight:800;margin-top:.4rem}
.bt-arena>div>div:first-child{margin-bottom:30px}
.bt-win{transform:scale(1.03)}
.bt-rows{margin:2.4rem 0 1rem;display:grid;gap:.5rem}
.bt-row{display:grid;grid-template-columns:1fr 150px 1fr;gap:.6rem;align-items:center;font-size:.85rem}
.bt-lab{text-align:center;font-weight:800;font-size:.78rem}
.bt-bar{height:14px;background:#ffffff12;border-radius:7px;overflow:hidden;display:flex}
.bt-bar i{display:block;height:100%;background:linear-gradient(90deg,#ff3d00,#ffd54a)}
.bt-bar.l{justify-content:flex-end}
.bt-bar.l i{background:linear-gradient(270deg,#ff3d00,#ffd54a)}
.bt-num{font-weight:900;margin:0 .4rem}
.bt-res{text-align:center;margin:1.4rem 0;padding:1.2rem;border:3px solid #ffd54a;border-radius:16px;background:linear-gradient(160deg,#2a1500,#0a0a14);box-shadow:0 0 36px #ff3d0066}
.bt-res b{display:block;font-size:1.5rem;letter-spacing:.08em;text-transform:uppercase}
.bt-res span{opacity:.8;font-size:.85rem}
`}</style>
      <p><Link href="/">← Home</Link></p>
      <h1>⚔️ Character Battle</h1>
      {!ready && (
        <>
          <p className="muted" style={{ textAlign: 'center' }}>Do players chuno. Unke characters aur stats ki takkar hogi!</p>
          {a && A && <p className="panel">Player 1: <b>{A.p.full_name}</b> ({A.data.chars[0].e} {A.data.chars[0].name}) · <Link href={`/battle?${b ? `b=${b}` : ''}`}>badlo</Link></p>}
          {b && B && <p className="panel">Player 2: <b>{B.p.full_name}</b> ({B.data.chars[0].e} {B.data.chars[0].name}) · <Link href={`/battle?${a ? `a=${a}` : ''}`}>badlo</Link></p>}
          {a && b && a === b && <p className="err">Dono alag players chuno.</p>}
          <Slot side="a" a={A ? a : ''} b={B ? b : ''} qa={qa} qb={qb} res={resA} />
          <Slot side="b" a={A ? a : ''} b={B ? b : ''} qa={qa} qb={qb} res={resB} />
        </>
      )}
      {ready && (
        <>
          <div className="bt-arena">
            {[A, B].map((F, i) => (
              <div key={F.p.player_code} style={i === 1 ? { order: 3 } : {}}>
                <div className={win === F ? 'bt-win' : ''}>
                  <Fx c={F.data.chars[0]} kind="lg"><CharCard c={F.data.chars[0]} main /></Fx>
                </div>
                {F.p.photo_url ? <Avatar thumb="md" className="bt-ph" src={F.p.photo_url} alt={F.p.full_name} /> : <div className="bt-ph init" style={{ '--c1': F.data.chars[0].c1 }}>{F.p.full_name[0]}</div>}
                <div className="bt-pn">{F.p.full_name}</div>
              </div>
            )).reduce((acc, el, i) => (i === 0 ? [el] : [...acc, <div key="vs" className="bt-vs" style={{ order: 2 }}>VS</div>, el]), [])}
          </div>
          <div className="bt-rows">
            {CATS.map(([k, l]) => (
              <div key={k} className="bt-row">
                <div className="bt-bar l"><i style={{ width: `${A.sc[k]}%`, opacity: A.sc[k] >= B.sc[k] ? 1 : .45 }} /></div>
                <div className="bt-lab"><span className="bt-num">{A.sc[k]}</span>{l}<span className="bt-num">{B.sc[k]}</span></div>
                <div className="bt-bar"><i style={{ width: `${B.sc[k]}%`, opacity: B.sc[k] >= A.sc[k] ? 1 : .45 }} /></div>
              </div>
            ))}
          </div>
          <div className="bt-res">
            {win ? (<><span>🏆 WINNER</span><b>{win.data.chars[0].e} {win.data.chars[0].name}</b><span>{win.p.full_name} · {Math.max(wins[0], wins[1])} / 6 category jeeti</span></>) : (<><span>🤝</span><b>Barabar ki takkar!</b><span>Dono ki power same</span></>)}
          </div>
          <CharShare text={text} />
          <p style={{ marginTop: '1rem', textAlign: 'center' }}><Link className="btn" href="/battle">⚔️ Nayi Battle</Link></p>
        </>
      )}
    </main>
  );
}
