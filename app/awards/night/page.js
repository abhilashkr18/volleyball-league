import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';
import NightReveal from '@/components/NightReveal';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'GZ Awards Night | Ground Zero Muri' };

async function vote(fd) {
  'use server';
  const cat = Number(fd.get('cat'));
  const code = String(fd.get('code') || '').slice(0, 40);
  const jar = cookies();
  let v = jar.get('gz_arena')?.value;
  if (!v) {
    v = crypto.randomUUID();
    jar.set('gz_arena', v, { httpOnly: true, sameSite: 'lax', secure: true, path: '/', maxAge: 60 * 60 * 24 * 365 });
  }
  const sb = supabaseServer();
  const { data, error } = await sb.rpc('night_vote', { p_cat: cat, p_code: code, p_voter: v });
  revalidatePath('/awards/night');
  redirect(`/awards/night?v=${error ? 'bad' : data}#c${cat}`);
}

const MSG = {
  ok: '✅ Tumhara vote lag gaya!',
  dup: 'Is category me tum pehle hi vote de chuke ho.',
  closed: 'Is category ki voting band hai.',
  bad: 'Vote nahi lag paya, dobara try karo.',
};

const CSS = `
body:has(.nt){background:radial-gradient(ellipse at 50% -10%,rgba(250,204,21,.22),transparent 55%),radial-gradient(circle at 0 60%,rgba(124,58,237,.28),transparent 45%),radial-gradient(circle at 100% 80%,rgba(190,24,93,.25),transparent 45%),#07030F}
.nt{color:#FDF6DC;--gold:#F5C542;--soft:#C9B98A}
.nt-hero{position:relative;overflow:hidden;text-align:center;padding:2.4rem 1rem 2.1rem;border-radius:30px;margin-bottom:1.4rem;border:2px solid rgba(245,197,66,.65);border-bottom-width:7px;background:radial-gradient(circle at 50% 0,rgba(245,197,66,.35),transparent 60%),linear-gradient(180deg,#1A0B33,#0A0418);box-shadow:0 0 50px rgba(245,197,66,.22)}
.nt-beam{position:absolute;top:-40px;width:150px;height:420px;opacity:.5;transform-origin:50% 0;background:linear-gradient(180deg,rgba(255,236,160,.75),transparent 85%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);animation:nt-sway 5s ease-in-out infinite}
.nt-beam.l{left:8%;--r:-14deg}.nt-beam.r{right:8%;--r:14deg;animation-delay:-2.5s}
.nt-hero>*:not(.nt-beam){position:relative;z-index:1}
.nt-script{font-family:var(--font-script),cursive;color:#F9A8D4;font-size:1.6rem;text-shadow:0 0 14px rgba(244,114,182,.7)}
.nt-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:.95;font-size:clamp(2.4rem,11vw,4.4rem);color:#FDE68A;background:none;-webkit-text-fill-color:#FDE68A;text-shadow:2px 2px 0 #F5C542,4px 4px 0 #B45309,6px 6px 0 #5B21B6,8px 16px 26px rgba(0,0,0,.85)}
.nt-hero p{margin:.4rem 0 0;color:var(--soft)}
.nt-msg{padding:.7rem 1rem;border-radius:14px;margin:0 0 1rem;font-weight:700;border:1.5px solid var(--gold);background:rgba(245,197,66,.12)}
.nt-cat{--a:#F5C542;position:relative;margin:1.3rem 0;padding:1.2rem 1rem 1.3rem;border-radius:26px;border:2.5px solid var(--a);border-bottom-width:7px;background:radial-gradient(circle at 50% 0,color-mix(in srgb,var(--a) 22%,transparent),transparent 62%),linear-gradient(165deg,color-mix(in srgb,var(--a) 10%,#10061F),#08030F 80%);scroll-margin-top:80px}
.nt-ch{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap;margin-bottom:.8rem}
.nt-ci{font-size:2rem;filter:drop-shadow(0 0 12px var(--a))}
.nt-ct{flex:1;min-width:0;margin:0;font-style:italic;text-transform:uppercase;font-size:1.55rem;color:var(--a);text-shadow:0 0 16px color-mix(in srgb,var(--a) 60%,transparent)}
.nt-st{padding:.25rem .8rem;border-radius:999px;font-size:.72rem;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#07030F;background:var(--a)}
.nt-st.off{background:transparent;color:var(--soft);border:1.5px solid var(--soft)}
.nt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.8rem}
.nt-n{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.45rem;padding:.9rem .6rem;border-radius:20px;border:1.5px solid color-mix(in srgb,var(--a) 45%,transparent);background:rgba(10,4,24,.75)}
.nt-n.mine{border-color:var(--a);box-shadow:0 0 28px color-mix(in srgb,var(--a) 65%,transparent)}
.nt-n img,.nt-n .ph{width:86px;height:86px;border-radius:50%;object-fit:cover;object-position:top;display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:800;color:var(--a);background:#1B0E33;border:3px solid var(--a);box-shadow:0 0 22px color-mix(in srgb,var(--a) 55%,transparent)}
.nt-n b{font-size:.95rem;line-height:1.15}
.nt-n .note{font-size:.75rem;color:var(--soft)}
.nt-vb{cursor:pointer;width:100%;padding:.5rem .6rem;border-radius:12px;font-weight:900;font-size:.82rem;text-transform:uppercase;letter-spacing:.06em;color:#07030F;background:var(--a);border:0;border-bottom:4px solid color-mix(in srgb,var(--a) 55%,#000);transition:transform .15s}
.nt-vb:hover{transform:translateY(-2px)}
.nt-vb:disabled{opacity:.35;cursor:default;transform:none}
.nt-tick{font-size:.8rem;font-weight:900;color:var(--a)}
.nt-hint{color:var(--soft);font-size:.9rem;margin:.2rem 0 .8rem}
.nt-env{text-align:center;padding:1.4rem 1rem;border-radius:20px;border:2px dashed var(--a);background:rgba(10,4,24,.6)}
.nt-seal{font-size:3rem;animation:nt-float 2s ease-in-out infinite;filter:drop-shadow(0 0 16px var(--a))}
.nt-q{font-family:var(--font-script),cursive;font-size:1.7rem;color:var(--a);margin:.3rem 0 .8rem}
.nt-btn{cursor:pointer;padding:.75rem 1.5rem;border-radius:14px;border:0;border-bottom:5px solid color-mix(in srgb,var(--a) 50%,#000);font-weight:900;font-size:1rem;text-transform:uppercase;letter-spacing:.06em;color:#07030F;background:var(--a);box-shadow:0 0 26px color-mix(in srgb,var(--a) 60%,transparent)}
.nt-btn.small{padding:.5rem 1.1rem;font-size:.82rem;margin-top:.9rem}
.nt-env.drum{padding:2.2rem 1rem}
.nt-count{font-family:var(--font-head),Impact,sans-serif;font-size:6rem;line-height:1;color:var(--a);text-shadow:0 0 30px var(--a);animation:nt-pop .8s ease-out}
.nt-win{position:relative;overflow:hidden;text-align:center;padding:1.5rem 1rem;border-radius:22px;border:2px solid var(--a);background:radial-gradient(circle at 50% 0,color-mix(in srgb,var(--a) 38%,transparent),transparent 65%),#0B0518;animation:nt-in .7s cubic-bezier(.2,1.3,.4,1)}
.nt-win>*:not(.nt-conf){position:relative;z-index:1}
.nt-crown{font-size:2.3rem;animation:nt-float 2s ease-in-out infinite;filter:drop-shadow(0 0 14px var(--a))}
.nt-wav{display:flex;align-items:center;justify-content:center;width:150px;height:150px;border-radius:50%;object-fit:cover;object-position:top;margin:.4rem auto;font-size:3.4rem;font-weight:800;color:var(--a);background:#1B0E33;border:4px solid var(--a);box-shadow:0 0 0 7px color-mix(in srgb,var(--a) 25%,transparent),0 0 56px color-mix(in srgb,var(--a) 80%,transparent)}
.nt-wname{font-family:var(--font-head),Impact,sans-serif;font-style:italic;text-transform:uppercase;font-size:2.2rem;line-height:1.05;color:var(--a);text-shadow:0 0 20px color-mix(in srgb,var(--a) 70%,transparent)}
.nt-wsub{color:var(--soft);font-weight:700;margin-top:.2rem}
.nt-bars{max-width:380px;margin:1rem auto 0;text-align:left}
.nt-bar{display:grid;grid-template-columns:90px 1fr 38px;gap:.5rem;align-items:center;font-size:.8rem;margin:.3rem 0;color:var(--soft)}
.nt-bar div{height:8px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}
.nt-bar b{display:block;height:100%;background:var(--a);border-radius:99px}
.nt-bar em{font-style:normal;text-align:right}
.nt-bar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nt-conf{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.nt-conf i{position:absolute;top:-24px;font-style:normal;font-size:1.2rem;animation:nt-fall linear infinite}
@keyframes nt-sway{0%,100%{transform:rotate(calc(var(--r) * -1))}50%{transform:rotate(var(--r))}}
@keyframes nt-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes nt-pop{0%{transform:scale(2.4);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes nt-in{0%{transform:scale(.7);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes nt-fall{to{transform:translateY(520px) rotate(360deg);opacity:.2}}
@media (prefers-reduced-motion:reduce){.nt *,.nt *:before{animation:none!important}}
`;

export default async function Night({ searchParams }) {
  const sb = supabaseServer();
  const voter = cookies().get('gz_arena')?.value || '';
  const [{ data: cats }, { data: isAdmin }] = await Promise.all([
    sb.from('gz_night_cats').select('*').order('sort').order('id'),
    sb.rpc('is_admin'),
  ]);
  const list = cats || [];
  const ids = list.map((c) => c.id);
  const { data: noms } = ids.length ? await sb.from('gz_night_noms').select('*').in('cat_id', ids) : { data: [] };
  const codes = [...new Set((noms || []).map((n) => n.player_code))];
  const { data: players } = codes.length ? await sb.from('players').select('player_code,full_name,photo_url').in('player_code', codes) : { data: [] };
  const P = new Map((players || []).map((p) => [p.player_code, p]));
  const mine = new Map();
  if (voter) {
    const { data: mv } = await sb.rpc('night_my_votes', { p_voter: voter });
    (mv || []).forEach((r) => mine.set(r.cat_id, r.player_code));
  }
  const results = new Map();
  for (const c of list.filter((x) => x.status === 'revealed')) {
    const { data: r } = await sb.rpc('night_results', { p_cat: c.id });
    results.set(c.id, r || []);
  }
  const msg = MSG[searchParams?.v];

  return (
    <main className="wrap nt" style={{ maxWidth: 860 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="nt-hero">
        <span className="nt-beam l" /><span className="nt-beam r" />
        <div className="nt-script">The Red Carpet Night</div>
        <h1>GZ Awards<br />Night</h1>
        <p>Apne favourite ko vote do, phir winner reveal dekho 🏆</p>
        <p style={{ marginTop: '.9rem' }}>
          <Link href="/awards" className="muted">← Player Awards</Link>
          {isAdmin && <> · <Link href="/admin/awards-night" className="muted">Manage</Link></>}
        </p>
      </section>
      {msg && <div className="nt-msg">{msg}</div>}
      {list.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>Awards Night jald aa rahi hai… 🎬</p>}
      {list.map((c) => {
        const cn = (noms || []).filter((n) => n.cat_id === c.id);
        const my = mine.get(c.id);
        const label = { voting: 'Voting ON', closed: 'Voting band', revealed: 'Winner' }[c.status];
        let body;
        if (c.status === 'revealed') {
          const rs = results.get(c.id) || [];
          const total = rs.reduce((s, r) => s + Number(r.nvotes), 0);
          const nm = (code) => P.get(code)?.full_name || code;
          const wcode = c.winner_code || rs[0]?.pcode;
          const wv = rs.find((r) => r.pcode === wcode);
          body = wcode ? (
            <NightReveal
              cat={{ id: c.id, title: c.title, icon: c.icon, color: c.color }}
              winner={{ code: wcode, name: nm(wcode), photo: P.get(wcode)?.photo_url || '', votes: Number(wv?.nvotes || 0) }}
              others={rs.filter((r) => r.pcode !== wcode).map((r) => ({ code: r.pcode, name: nm(r.pcode), votes: Number(r.nvotes) }))}
              total={total}
            />
          ) : <p className="nt-hint">Winner jald announce hoga.</p>;
        } else {
          body = (
            <>
              <p className="nt-hint">
                {c.status === 'voting'
                  ? (my ? 'Tumhara vote lag chuka hai. Shukriya! 🙌' : 'Ek vote do. Ek category me ek hi vote lagta hai.')
                  : 'Voting band ho gayi. Winner reveal jald!'}
              </p>
              <div className="nt-grid">
                {cn.map((n) => {
                  const p = P.get(n.player_code);
                  const isMine = my === n.player_code;
                  return (
                    <form key={n.id} action={vote} className={`nt-n${isMine ? ' mine' : ''}`}>
                      <input type="hidden" name="cat" value={c.id} />
                      <input type="hidden" name="code" value={n.player_code} />
                      {p?.photo_url ? <Avatar src={p.photo_url} alt="" /> : <span className="ph">{(p?.full_name || '?')[0]}</span>}
                      <b>{p?.full_name || n.player_code}</b>
                      {n.note && <span className="note">{n.note}</span>}
                      {isMine && <span className="nt-tick">✓ TUMHARA VOTE</span>}
                      {c.status === 'voting' && <button className="nt-vb" disabled={!!my}>{isMine ? 'Voted' : 'Vote'}</button>}
                    </form>
                  );
                })}
              </div>
            </>
          );
        }
        return (
          <section key={c.id} id={`c${c.id}`} className="nt-cat" style={{ '--a': c.color }}>
            <div className="nt-ch">
              <span className="nt-ci">{c.icon}</span>
              <h2 className="nt-ct">{c.title}</h2>
              <span className={`nt-st${c.status === 'closed' ? ' off' : ''}`}>{label}</span>
            </div>
            {body}
          </section>
        );
      })}
    </main>
  );
}
