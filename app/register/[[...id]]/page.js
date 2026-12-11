import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { skillsFor } from '@/lib/auction';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Registration | Ground Zero Muri' };

const ERR = {
  closed: 'Registration abhi band hai.',
  name: 'Poora naam likho (2 se 60 letters).',
  phone: 'Phone number 10 digit ka sahi likho.',
  code: 'Ye GZM ID nahi mili. Sahi ID likho ya khali chhod do.',
  dup: 'Is phone number se pehle hi registration ho chuka hai.',
  full: 'Registration full ho gaya.',
  x: 'Kuch gadbad hui. Dobara try karo.',
};
const ist = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'long', timeStyle: 'short' });

async function submit(fd) {
  'use server';
  const sb = supabaseServer();
  const comp = String(fd.get('comp') || '');
  const { data } = await sb.rpc('reg_submit', {
    p_comp: comp, p_name: String(fd.get('name') || ''), p_phone: String(fd.get('phone') || ''),
    p_skill: String(fd.get('skill') || ''), p_code: String(fd.get('code') || ''),
  });
  if (data && data.id) redirect(`/register/${comp}?done=${data.id}&o=${data.outside ? 1 : 0}`);
  redirect(`/register/${comp}?error=${(data && data.error) || 'x'}`);
}

const CSS = `
.rg{--a:#FF2D55;--b:#FF9A3D}
.rg h1{font-size:clamp(2.2rem,10vw,3.6rem);margin:.2rem 0;background:linear-gradient(180deg,#fff,var(--b) 55%,var(--a));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #000) drop-shadow(0 0 16px rgba(255,45,85,.4))}
.rg-box{background:linear-gradient(160deg,rgba(255,45,85,.12),rgba(255,255,255,.03));border:1px solid rgba(255,45,85,.5);border-radius:16px;padding:1rem;margin:1rem 0;box-shadow:0 12px 30px -14px #000}
.rg-date{display:inline-block;background:#000;border:1px solid var(--a);border-radius:12px;padding:.5rem .9rem;font-weight:800}
.rg-tag{display:inline-block;font-size:.68rem;font-weight:900;letter-spacing:.08em;padding:.1rem .5rem;border-radius:99px;background:#38BDF8;color:#04202e;margin-left:.4rem;vertical-align:middle}
.rg-go{font:inherit;font-weight:900;letter-spacing:.05em;width:100%;padding:.9rem;border-radius:14px;border:0;background:linear-gradient(180deg,#ff4468,#b3001f);color:#fff;box-shadow:0 6px 0 #5e0010,0 0 22px rgba(255,45,85,.5);cursor:pointer;margin-top:1rem}
.rg-ok{border-color:#22E58B;background:linear-gradient(160deg,rgba(34,229,139,.15),rgba(255,255,255,.03))}
.rg-li{display:flex;justify-content:space-between;gap:.5rem;padding:.5rem 0;border-bottom:1px solid var(--line)}
`;

export default async function Register({ params, searchParams }) {
  const sb = supabaseServer();
  const id = params.id && params.id[0];

  if (!id) {
    const { data: wins } = await sb.from('reg_windows').select('competition_id,closes_at,auction_at').eq('is_open', true);
    const live = (wins || []).filter((w) => !w.closes_at || new Date(w.closes_at) > new Date());
    const ids = live.map((w) => w.competition_id);
    const [{ data: comps }, { data: counts }] = await Promise.all([
      ids.length ? sb.from('competitions').select('id,name,sports(name)').in('id', ids) : Promise.resolve({ data: [] }),
      sb.rpc('reg_counts'),
    ]);
    return (
      <main className="wrap rg" style={{ maxWidth: 720 }}>
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        <h1>REGISTRATION</h1>
        {(comps || []).length === 0 && <p className="muted">Abhi koi registration open nahi hai. Jald hi khulega.</p>}
        {(comps || []).map((c) => (
          <Link key={c.id} href={`/register/${c.id}`} className="rg-box" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
            <p className="muted" style={{ margin: 0 }}>{c.sports?.name}</p>
            <h3 style={{ margin: '.2rem 0' }}>{c.name}</h3>
            <span className="code">{(counts || {})[c.id] || 0} registered · Register karo →</span>
          </Link>
        ))}
      </main>
    );
  }

  const [{ data: w }, { data: comp }, { data: pub }] = await Promise.all([
    sb.from('reg_windows').select('*').eq('competition_id', id).maybeSingle(),
    sb.from('competitions').select('id,name,sports(name)').eq('id', id).maybeSingle(),
    sb.rpc('reg_public', { p_comp: id }),
  ]);
  if (!comp) return <main className="wrap"><p className="muted">Ye registration page nahi mila.</p></main>;
  const now = new Date();
  const open = !!w && w.is_open && (!w.opens_at || new Date(w.opens_at) <= now) && (!w.closes_at || new Date(w.closes_at) >= now);
  const approved = (pub && pub.approved) || [];
  const days = w?.auction_at ? Math.ceil((new Date(w.auction_at) - now) / 86400000) : null;
  const skills = skillsFor(comp.sports?.name);

  return (
    <main className="wrap rg" style={{ maxWidth: 720 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <p><Link href="/auction">← Auction</Link></p>
      <p className="muted" style={{ margin: 0 }}>{comp.sports?.name} · Player registration</p>
      <h1>{comp.name}</h1>

      {w?.auction_at && (
        <p><span className="rg-date">🔨 Auction: {ist(w.auction_at)}{days !== null && days >= 0 ? ` · ${days === 0 ? 'Aaj!' : `${days} din baaki`}` : ''}</span> <span className="muted">(date badal sakti hai)</span></p>
      )}
      {w?.note && <p>{w.note}</p>}

      {searchParams.done ? (
        <div className="rg-box rg-ok">
          <h3>✅ Registration ho gaya!</h3>
          <p>Tumhara registration number: <b>#{searchParams.done}</b></p>
          <p className="muted">{searchParams.o === '1' ? 'Tum "OUTSIDE" player ke roop me register hue ho. ' : ''}Admin approve karega to tumhara naam neeche list me aa jayega. Is page ka screenshot rakh lo.</p>
        </div>
      ) : open ? (
        <form action={submit} className="rg-box">
          {searchParams.error && <div className="err">{ERR[searchParams.error] || ERR.x}</div>}
          <input type="hidden" name="comp" value={id} />
          <label htmlFor="name">Poora naam</label>
          <input id="name" name="name" required minLength={2} maxLength={60} autoComplete="name" />
          <label htmlFor="phone">Phone number</label>
          <input id="phone" name="phone" type="tel" inputMode="numeric" required minLength={10} maxLength={15} autoComplete="tel" />
          <label htmlFor="skill">Tum kya ho?</label>
          <input id="skill" name="skill" list="rg-skills" maxLength={40} placeholder="Batsman, Bowler, All-rounder..." />
          <datalist id="rg-skills">{skills.map((s) => <option key={s} value={s} />)}</datalist>
          <label htmlFor="code">GZM ID (agar hai)</label>
          <input id="code" name="code" maxLength={20} placeholder="rohan5736GZM" autoCapitalize="none" />
          <p className="muted" style={{ margin: '.3rem 0 0' }}>ID nahi hai to khali chhod do. Tab tum <b>OUTSIDE player</b> ke roop me register hoge, koi dikkat nahi.</p>
          <button type="submit" className="rg-go">📝 REGISTER KARO</button>
        </form>
      ) : (
        <div className="rg-box"><h3>Registration abhi band hai</h3><p className="muted">{w?.opens_at && new Date(w.opens_at) > now ? `Ye ${ist(w.opens_at)} se khulega.` : 'Ya to abhi khula nahi, ya time khatam ho gaya.'}</p></div>
      )}

      <h3>Registered players ({approved.length})</h3>
      <p className="muted">Ye woh players hain jinhe admin ne approve kar diya hai. Auction me yahi aayenge.{pub ? ` Abhi tak kul ${pub.total} registrations.` : ''}</p>
      {approved.length === 0 && <p className="muted">Abhi koi approved player nahi.</p>}
      {approved.map((p, i) => (
        <div key={i} className="rg-li">
          <span><b>{p.name}</b>{p.outside && <span className="rg-tag">OUTSIDE</span>}</span>
          <span className="muted">{[p.skill, p.cat].filter(Boolean).join(' · ')}</span>
        </div>
      ))}
    </main>
  );
}
