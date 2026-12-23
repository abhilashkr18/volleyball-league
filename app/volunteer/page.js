import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol, CAN, CANT } from '@/lib/volunteerData';
import { volLogout } from './actions';
import VolStyles from '@/components/VolStyles';
import { Avatar, Pill, ProfileForm } from '@/components/VolForms';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'My volunteer profile | Ground Zero Muri' };

const when = (s) => { try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };

export default async function VolunteerHome() {
  const me = await getVol(supabaseServer());
  if (!me) redirect('/volunteer/login');
  return (
    <main className="wrap vl">
      <VolStyles />
      <section className="vl-hero">
        <div style={{ display: 'flex', justifyContent: 'center' }}><Avatar name={me.name} photo={me.photo} size={96} /></div>
        <h1 style={{ marginTop: '.6rem' }}>{me.name}</h1>
        <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
          <Pill kind={me.kind} /><span className="muted" style={{ fontWeight: 800, letterSpacing: '.08em' }}>{me.code}</span>
        </div>
        {me.village ? <p className="muted" style={{ margin: '.5rem 0 0' }}>📍 {me.village}</p> : null}
        {me.bio ? <p style={{ margin: '.6rem 0 0' }}>{me.bio}</p> : null}
        <p className="muted" style={{ margin: '.6rem 0 0', fontSize: '.8rem' }}>Logged in since {when(me.logged_in_at)}</p>
      </section>

      <section className="vl-box b">
        <h3>What you can do</h3>
        <ul className="vl-can">{me.perms.map((p) => <li key={p}>{CAN[p] || p}</li>)}</ul>
        <p className="muted" style={{ fontSize: '.85rem', margin: '.7rem 0 0' }}>{CANT}</p>
      </section>

      <section className="vl-box p">
        <h3>🧰 My tools</h3>
        <Link href="/volunteer/ground" className="vl-btn alt" style={{ marginBottom: '.5rem' }}>🏟 Ground status, diary and equipment</Link>
        {me.perms.includes('khabar') ? <Link href="/volunteer/khabar" className="vl-btn" style={{ marginBottom: '.5rem' }}>📰 Write Khabar stories</Link> : null}
        {me.perms.includes('events') ? <Link href="/volunteer/events" className="vl-btn" style={{ marginBottom: '.5rem' }}>📅 Add events</Link> : null}
        {me.kind === 'VP' ? <Link href="/volunteer/academy" className="vl-btn alt" style={{ marginBottom: '.5rem' }}>🎓 Academy: attendance and skills</Link> : null}
        {me.perms.includes('score') ? <Link href="/volunteer/score" className="vl-btn" style={{ marginBottom: '.5rem' }}>🎯 Score matches</Link> : null}
      </section>

      <ProfileForm me={me} />

      <section className="vl-box g">
        <h3>Log out</h3>
        <p className="muted" style={{ marginTop: 0 }}>Your profile can be open on only one phone or browser at a time. Log out here before you open it on another phone.</p>
        <form action={volLogout}><button className="vl-btn line">Log out</button></form>
      </section>
    </main>
  );
}
