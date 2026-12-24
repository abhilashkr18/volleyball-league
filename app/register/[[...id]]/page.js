import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { skillsFor } from '@/lib/auction';
import RegisterForm from '@/components/RegisterForm';
import OwnerForm from '@/components/OwnerForm';
import { REG_CSS } from '@/lib/gzTheme';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Registration | Ground Zero Muri' };

const ERR = {
  closed: 'Registration is Closed Now.',
  name: 'Write your Full Name(2-60 letters).',
  phone: 'Please enter a valid 10-digit phone number or leave this field blank..',
  emergency: 'Please enter a valid 10-digit emergency contact number or leave this field blank..',
  dob: 'Date of birth sahi daalo.',
  required: 'Please answer all required questions. Fields marked as required must not be left blank..',
  kpl: 'If you have played in KPL, please select at least one KPL number..',
  declare: 'Neeche Declaration par tick karna zaroori hai.',
  code: 'This Ground Zero ID was not found. Please check your profile and enter the correct ID (e.g., GZM-000052)..',
  dup: 'This person is already registered (same name and date of birth, or same Ground Zero ID).',
  dup_person: 'Is naam aur date of birth se registration pehle hi ho chuki hai. Check karo ki ye bacha pehle register to nahi hua. Naam ya DOB galat likha ho to sahi karke dobara bharo.',
  dup_code: 'Is Ground Zero ID se registration pehle hi ho chuki hai. Ho sakta hai ID galat likhi ho. Profile me dekh ke sahi ID daalo.',
  dup_phone: 'Is mobile number se registration pehle hi ho chuki hai.',
  full: 'Registration is now full. No more registrations are being accepted..',
  x: 'Something went wrong. Please try again..',
};
const ist = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'long', timeStyle: 'short' });

async function submit(fd) {
  'use server';
  const sb = supabaseServer();
  const comp = String(fd.get('comp') || '');
  const g = (k) => String(fd.get(k) || '');
  const kplq = g('kplq');
  const nums = fd.getAll('kplnum').map(String).filter((n) => /^[1-9]$/.test(n));
  const kpl = kplq === 'no' ? 'none' : kplq === 'yes' ? [...new Set(nums)].join(',') : '';
  const payload = {
    member: g('member'), name: g('name'), nickname: g('nickname'), dob: g('dob'), about: g('about'), place: g('place'),
    code: g('code'), phone: g('phone'), role: g('role'), bat: g('bat'), bowl: g('bowl'), keeper: g('keeper'), exp: g('exp'),
    kpl, avail: g('avail'), emergency: g('emergency'), extra: g('extra'), declared: g('declared'),
  };
  const { data } = await sb.rpc('reg_submit', { p_comp: comp, p: payload });
  if (data && data.id) redirect(`/register/${comp}?done=${data.id}&o=${data.outside ? 1 : 0}`);
  const err = data && data.error ? String(data.error) : 'x';
  const key = err === 'dup' && data.field ? `dup_${String(data.field).replace(/[^a-z]/g, '')}` : err;
  redirect(`/register/${comp}?error=${key}#rf-form`);
}

const Marq = ({ text }) => (
  <div className="rg-marq" aria-hidden="true"><div>{Array.from({ length: 12 }).map((_, i) => <span key={i}>{text}</span>)}</div></div>
);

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
      <main className="rg">
        <style dangerouslySetInnerHTML={{ __html: REG_CSS }} />
        <div className="rg-bg" />
        <Marq text="🔥 REGISTRATIONS OPEN • GROUND ZERO MURI •" />
        <section className="rg-hero">
          <p className="rg-kick">GROUND ZERO MURI</p>
          <h1 className="rg-title">Registration</h1>
        </section>
        {(comps || []).length === 0 && <p className="rg-note">Abhi koi registration open nahi hai. Jald hi khulega. 🔥</p>}
        {(comps || []).map((c) => (
          <Link key={c.id} href={`/register/${c.id}`} className="rg-card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
            <p className="rg-kick">{c.sports?.name}</p>
            <h2 className="rg-h" style={{ margin: '.2rem 0' }}>{c.name}</h2>
            <span className="rg-chip hot">{(counts || {})[c.id] || 0} REGISTERED · REGISTER KARO →</span>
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
  const sport = comp.sports?.name || '';

  return (
    <main className="rg">
      <style dangerouslySetInnerHTML={{ __html: REG_CSS }} />
      <div className="rg-bg" />
      <Marq text={open ? `🔥 REGISTRATION OPEN • ${comp.name.toUpperCase()} • GROUND ZERO MURI •` : `⏳ ${comp.name.toUpperCase()} • GROUND ZERO MURI •`} />
      <p style={{ margin: '1rem 0 0' }}><Link href="/auction">← Auction</Link></p>

      <section className="rg-hero">
        <p className="rg-kick">{sport} · {searchParams.as === 'owner' ? 'TEAM OWNER' : 'PLAYER'} REGISTRATION</p>
        <h1 className="rg-title">{comp.name}</h1>
        <div className="rg-info">
          <div>{open ? '🟢 Registration chalu hai' : '🔴 Registration band hai'}</div>
          {w?.auction_at && <div>🔨 Auction: {ist(w.auction_at)}{days !== null && days >= 0 ? ` (${days === 0 ? 'aaj!' : `${days} din baaki`})` : ''}</div>}
          <div>👥 {pub ? pub.total : 0} player registered</div>
          {w?.auction_at && <small>Auction ki date badal sakti hai</small>}
        </div>
        {w?.note && <p className="rg-note">{w.note}</p>}
      </section>

      {open && !searchParams.done && /cricket/i.test(sport) && (
        <nav className="rg-tabs">
          {[['', '🏏 PLAYER', '#22D3EE'], ['owner', '👑 TEAM OWNER', '#FF2D95']].map(([as, label, c]) => {
            const on = (searchParams.as === 'owner') === (as === 'owner');
            return (
              <Link key={label} href={as ? `/register/${id}?as=${as}` : `/register/${id}`} className={on ? 'rg-tab on' : 'rg-tab'} style={{ '--c': c }} aria-current={on ? 'page' : undefined}>
                <i />{label}
              </Link>
            );
          })}
        </nav>
      )}
      {open && searchParams.as === 'owner' && /cricket/i.test(sport) ? (
        <OwnerForm comp={id} />
      ) : searchParams.done ? (
        <div className="rg-ticket">
          <p className="big">✅ REGISTRATION DONE!</p>
          <p style={{ margin: '.3rem 0 0' }}>Tumhara registration number</p>
          <p className="no">#{searchParams.done}</p>
          <p className="muted" style={{ margin: 0 }}>{searchParams.o === '1' ? 'Tum OUTSIDE player ke roop me register hue ho. ' : ''}Admin approve karega to tumhara naam neeche list me aa jayega. Is page ka screenshot rakh lo. 📸</p>
        </div>
      ) : open ? (
        <RegisterForm action={submit} comp={id} cricket={/cricket/i.test(sport)} skills={skills} error={searchParams.error} errors={ERR} />
      ) : (
        <div className="rg-card"><h2 className="rg-h" style={{ marginTop: 0 }}>Registration abhi band hai</h2><p className="muted" style={{ margin: 0 }}>{w?.opens_at && new Date(w.opens_at) > now ? `Ye ${ist(w.opens_at)} se khulega.` : 'Ya to abhi khula nahi, ya time khatam ho gaya.'}</p></div>
      )}

      <h2 className="rg-h">Registered players ({approved.length})</h2>
      <p className="muted" style={{ marginTop: 0 }}>Jinhe admin ne approve kar diya hai. Auction me yahi aayenge.</p>
      {approved.length === 0 && <p className="muted">Abhi koi approved player nahi.</p>}
      <div className="rg-grid">
        {approved.map((p, i) => (
          <div key={i} className="rg-pl">
            <i>{String(p.name || '?')[0]}</i>
            <span><b>{p.name}{p.outside && <span className="rg-tag">OUTSIDE</span>}</b><small>{[p.skill, p.cat].filter(Boolean).join(' · ')}</small></span>
          </div>
        ))}
      </div>
    </main>
  );
}
