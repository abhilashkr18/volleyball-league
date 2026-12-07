import Link from 'next/link';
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
.pv-hero{text-align:center;padding:1.8rem 1rem;border-radius:24px;margin-bottom:1rem;border:1px solid rgba(236,72,153,.5);background:radial-gradient(circle at 12% 0,rgba(236,72,153,.3),transparent 50%),radial-gradient(circle at 92% 100%,rgba(245,184,32,.22),transparent 50%),#0A0A0D}
.pv-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.4rem}
.pv-hero h1{font-size:clamp(2.1rem,8vw,3.3rem);margin:.1rem 0;background:linear-gradient(90deg,#fff,#EC4899 55%,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent}
.pv-msg{text-align:center;padding:.7rem;border-radius:14px;margin-bottom:1rem;font-weight:700;border:1px solid #22C55E;background:rgba(34,197,94,.12)}
.pv-msg.bad{border-color:#FF3B3B;background:rgba(255,59,59,.12)}
.pv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1rem}
.pv-card{overflow:hidden;border-radius:20px;border:1px solid rgba(255,255,255,.12);background:#101014}
.pv-card.lead{border-color:#F5B820;box-shadow:0 0 24px rgba(245,184,32,.3)}
.pv-card.mine{border-color:#EC4899}
.pv-img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#222}
.pv-body{padding:.8rem}
.pv-bar{height:8px;border-radius:99px;background:#1c1c22;overflow:hidden;margin:.5rem 0}
.pv-bar i{display:block;height:100%;background:linear-gradient(90deg,#EC4899,#F5B820)}
.pv-row{display:flex;justify-content:space-between;align-items:center;gap:.5rem}
.pv-n{font-family:var(--font-head),Impact,sans-serif;font-size:1.6rem;color:#F5B820}
.pv-btn{width:100%;padding:.7rem;border-radius:12px;border:0;font-weight:800;font-size:1rem;color:#fff;cursor:pointer;background:linear-gradient(90deg,#EC4899,#FF6A00)}
.pv-done{text-align:center;font-weight:800;color:#EC4899;padding:.6rem}
.pv-h{font-family:var(--font-head),Impact,sans-serif;font-size:1.7rem;margin:1.6rem 0 .6rem;color:#F5B820}
.pv-win{position:relative}
.pv-win span{position:absolute;left:.6rem;top:.6rem;padding:.2rem .7rem;border-radius:999px;background:#F5B820;color:#111;font-weight:800;font-size:.75rem}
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
    <main className="wrap">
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
              <img className="pv-img" src={p.image_url} alt={p.caption || 'Ground Zero photo'} />
              <div className="pv-body">
                {p.caption && <div className="muted" style={{ fontSize: '.88rem' }}>{p.caption}</div>}
                <div className="pv-bar"><i style={{ width: `${total ? (v / total) * 100 : 0}%` }} /></div>
                <div className="pv-row"><span className="pv-n">{v} <small style={{ fontSize: '.8rem', color: '#B4B4BE', fontFamily: 'inherit' }}>votes</small></span>{v > 0 && v === top && <span>👑 Leading</span>}</div>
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
                <img className="pv-img" src={ph.get(x.id).image_url} alt="" />
                <div className="pv-body"><b>{x.v} votes</b></div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

