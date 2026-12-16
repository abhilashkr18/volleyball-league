import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import StatsTabs from '@/components/StatsTabs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Photo of the Week | Ground Zero Muri' };

// Monday of the current week in Indian time, as YYYY-MM-DD
function thisWeek() {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
const wl = (w) => 'Week of ' + new Date(w + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

async function vote(fd) {
  'use server';
  const week = thisWeek();
  const photo = String(fd.get('photo'));
  const jar = cookies();
  if (jar.get('gz_vote')?.value?.startsWith(week + ':')) redirect('/photo-vote?msg=already');
  const sb = supabaseServer();
  const { data: entry } = await sb.from('photo_contest_entries').select('id').eq('week_start', week).eq('photo_id', photo).maybeSingle();
  if (!entry) redirect('/photo-vote?msg=error');
  let voter = jar.get('gz_voter')?.value;
  if (!voter) voter = crypto.randomUUID();
  const { error } = await sb.from('photo_votes').insert({ week_start: week, photo_id: photo, voter_id: voter });
  const opts = { maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: 'lax', path: '/' };
  jar.set('gz_voter', voter, opts);
  if (!error || error.code === '23505') jar.set('gz_vote', `${week}:${photo}`, { ...opts, maxAge: 60 * 60 * 24 * 8 });
  revalidatePath('/photo-vote');
  redirect(`/photo-vote?msg=${error && error.code !== '23505' ? 'error' : error ? 'already' : 'thanks'}`);
}

const CSS = `
body:has(.pvx){background:radial-gradient(circle at 0 0,rgba(244,114,182,.18),transparent 42%),radial-gradient(circle at 100% 25%,rgba(34,211,238,.16),transparent 42%),radial-gradient(circle at 30% 100%,rgba(168,85,247,.16),transparent 48%),#050B16}
.pvx{color:#E0F2FE;--soft:#8FB8D0;--ink:#04121C}
.pv-hero{position:relative;overflow:hidden;text-align:center;padding:2rem 1rem 1.7rem;border-radius:28px;margin-bottom:1.2rem;border:2px solid rgba(244,114,182,.65);border-bottom-width:6px;background:linear-gradient(115deg,transparent 56%,rgba(34,211,238,.32) 56% 60%,transparent 60% 63%,rgba(244,114,182,.3) 63% 65%,transparent 65%),radial-gradient(circle at 10% 0,rgba(244,114,182,.5),transparent 55%),radial-gradient(circle at 95% 100%,rgba(34,211,238,.4),transparent 55%),repeating-linear-gradient(90deg,rgba(103,232,249,.05) 0 1px,transparent 1px 46px),#061423;box-shadow:0 0 44px rgba(244,114,182,.25)}
.pv-script{font-family:var(--font-script),cursive;color:#67E8F9;font-size:1.5rem;text-shadow:0 0 14px rgba(34,211,238,.7)}
.pv-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:1;font-size:clamp(2rem,9vw,3.5rem);color:#67E8F9;background:none;-webkit-text-fill-color:#67E8F9;text-shadow:2px 2px 0 #22D3EE,4px 4px 0 #BE185D,6px 6px 0 #4C1D95,8px 14px 22px rgba(2,6,23,.8)}
.pv-hero .muted{color:var(--soft)}
.pv-msg{text-align:center;padding:.8rem;border-radius:16px;margin-bottom:1rem;font-weight:800;border:2px solid #4ADE80;background:rgba(74,222,128,.12);box-shadow:0 0 18px rgba(74,222,128,.3)}
.pv-msg.bad{border-color:#F43F5E;background:rgba(244,63,94,.13);box-shadow:0 0 18px rgba(244,63,94,.3)}
.pv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1.1rem}
.pv-card{position:relative;overflow:hidden;border-radius:24px;border:2px solid rgba(103,232,249,.4);border-bottom-width:6px;background:linear-gradient(160deg,#0A1A2C,#070F1D);transition:transform .2s}
.pv-card:hover{transform:translateY(-5px)}
.pv-card.lead{border-color:#F472B6;animation:pv-glow 2s ease-in-out infinite}
.pv-card.mine{border-color:#22D3EE;box-shadow:0 0 26px rgba(34,211,238,.5)}
.pv-img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#0B2236}
.pv-body{padding:.9rem}
.pv-body .muted{color:var(--soft)}
.pv-bar{height:10px;border-radius:99px;background:rgba(103,232,249,.12);overflow:hidden;margin:.6rem 0}
.pv-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#22D3EE,#A855F7,#F472B6);box-shadow:0 0 12px rgba(244,114,182,.6)}
.pv-row{display:flex;justify-content:space-between;align-items:center;gap:.5rem;font-weight:800}
.pv-row>span:last-child{color:#F472B6;text-shadow:0 0 12px rgba(244,114,182,.6)}
.pv-n{font-family:var(--font-head),Impact,sans-serif;font-size:1.8rem;color:#67E8F9;text-shadow:0 0 14px rgba(34,211,238,.6)}
.pv-btn{width:100%;margin-top:.5rem;padding:.8rem;border-radius:14px;border:0;font-weight:900;font-size:1rem;letter-spacing:.06em;text-transform:uppercase;color:#FDF2F8;cursor:pointer;background:linear-gradient(100deg,transparent 35%,rgba(224,242,254,.4) 50%,transparent 65%) no-repeat -120% 0/60% 100%,linear-gradient(90deg,#EC4899,#A855F7 55%,#06B6D4);box-shadow:0 0 20px rgba(168,85,247,.5),0 4px 0 #4C1D95;animation:pv-shine 2.8s ease-in-out infinite}
.pv-btn:active{transform:scale(.97)}
.pv-done{text-align:center;font-weight:900;color:#22D3EE;padding:.6rem;text-shadow:0 0 12px rgba(34,211,238,.6)}
.pv-h{display:flex;align-items:center;gap:.7rem;margin:1.9rem 0 .8rem;font-family:var(--font-head),Impact,sans-serif;font-style:italic;text-transform:uppercase;font-size:1.7rem;color:#F472B6;text-shadow:0 0 16px rgba(236,72,153,.5)}
.pv-h:before{content:"";width:8px;height:1.8rem;border-radius:4px;background:linear-gradient(180deg,#22D3EE,#EC4899);box-shadow:0 0 14px rgba(34,211,238,.7)}
.pv-win{border-color:rgba(168,85,247,.6)}
.pv-win span{position:absolute;z-index:1;left:.6rem;top:.6rem;padding:.3rem .9rem;background:linear-gradient(90deg,#EC4899,#A855F7);color:#FDF2F8;font-weight:900;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;transform:skewX(-10deg);box-shadow:0 0 14px rgba(236,72,153,.6)}
@keyframes pv-glow{0%,100%{box-shadow:0 0 14px rgba(244,114,182,.4)}50%{box-shadow:0 0 38px rgba(244,114,182,.95)}}
@keyframes pv-shine{0%{background-position:-120% 0,0 0}60%,100%{background-position:230% 0,0 0}}
@media (prefers-reduced-motion:reduce){.pvx *{animation:none!important}}
`;

export default async function PhotoVote({ searchParams }) {
  const sb = supabaseServer();
  const week = thisWeek();
  const [{ data: entries }, { data: counts }, { data: isAdmin }] = await Promise.all([
    sb.from('photo_contest_entries').select('week_start,photo_id').order('week_start', { ascending: false }).limit(400),
    sb.from('photo_vote_counts').select('week_start,photo_id,votes').limit(2000),
    sb.rpc('is_admin'),
  ]);
  const ids = [...new Set((entries || []).map((e) => e.photo_id))];
  const { data: photos } = ids.length ? await sb.from('photos').select('id,image_url,caption').in('id', ids) : { data: [] };
  const ph = new Map((photos || []).map((p) => [String(p.id), p]));
  const cnt = new Map((counts || []).map((c) => [`${c.week_start}|${c.photo_id}`, c.votes]));
  const votesOf = (w, id) => cnt.get(`${w}|${id}`) || 0;
  const mine = cookies().get('gz_vote')?.value || '';
  const myPhoto = mine.startsWith(week + ':') ? mine.split(':')[1] : null;
  const now = (entries || []).filter((e) => e.week_start === week).map((e) => e.photo_id).filter((id) => ph.has(id));
  const total = now.reduce((a, id) => a + votesOf(week, id), 0);
  const top = Math.max(0, ...now.map((id) => votesOf(week, id)));
  const past = {};
  (entries || []).filter((e) => e.week_start !== week && ph.has(e.photo_id)).forEach((e) => { (past[e.week_start] = past[e.week_start] || []).push(e.photo_id); });
  const winners = Object.entries(past).map(([w, list]) => {
    const best = list.map((id) => [id, votesOf(w, id)]).sort((a, b) => b[1] - a[1])[0];
    return { w, id: best[0], v: best[1] };
  }).filter((x) => x.v > 0).sort((a, b) => (a.w < b.w ? 1 : -1)).slice(0, 12);
  const msg = searchParams?.msg;
  return (
    <main className="wrap pvx">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <StatsTabs active="/photo-vote" />
      <section className="pv-hero">
        <div className="pv-script">📸 Your vote, your pick</div>
        <h1>Photo of the Week</h1>
        <p className="muted" style={{ margin: 0 }}>{wl(week)} · one vote per person, per week</p>
        {isAdmin && <p style={{ marginTop: '.8rem' }}><Link className="btn" href="/admin/photo-contest">Manage contest</Link></p>}
      </section>
      {msg === 'thanks' && <div className="pv-msg">Thanks for voting! ❤️</div>}
      {msg === 'already' && <div className="pv-msg bad">You have already voted this week.</div>}
      {msg === 'error' && <div className="pv-msg bad">Could not save your vote. Please try again.</div>}
      {now.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>This week&apos;s photos will be announced soon. Check back!</p>}
      <div className="pv-grid">
        {now.map((id) => {
          const p = ph.get(id); const v = votesOf(week, id);
          return (
            <div key={id} className={`pv-card${v > 0 && v === top ? ' lead' : ''}${myPhoto === id ? ' mine' : ''}`}>
              <Avatar thumb="md" className="pv-img" src={p.image_url} alt={p.caption || 'Ground Zero photo'} />
              <div className="pv-body">
                {p.caption && <div className="muted" style={{ fontSize: '.88rem' }}>{p.caption}</div>}
                <div className="pv-bar"><i style={{ width: `${total ? (v / total) * 100 : 0}%` }} /></div>
                <div className="pv-row"><span className="pv-n">{v} <small style={{ fontSize: '.8rem', color: '#8FB8D0', fontFamily: 'inherit' }}>votes</small></span>{v > 0 && v === top && <span>👑 Leading</span>}</div>
                {myPhoto === id ? <div className="pv-done">✓ Your vote</div> : myPhoto ? null : (
                  <form action={vote}><input type="hidden" name="photo" value={id} /><button className="pv-btn" type="submit">❤️ Vote</button></form>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {winners.length > 0 && (
        <>
          <div className="pv-h">🏆 Past Winners</div>
          <div className="pv-grid">
            {winners.map((x) => (
              <div key={x.w} className="pv-card pv-win">
                <span>{wl(x.w)}</span>
                <Avatar thumb="md" className="pv-img" src={ph.get(x.id).image_url} alt="" />
                <div className="pv-body"><b>{x.v} votes</b></div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

