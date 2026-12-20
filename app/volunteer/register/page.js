import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol, getLimits } from '@/lib/volunteerData';
import VolStyles from '@/components/VolStyles';
import { RegisterForm } from '@/components/VolForms';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Become a volunteer | Ground Zero Muri' };

export default async function VolunteerRegister() {
  const sb = supabaseServer();
  if (await getVol(sb)) redirect('/volunteer');
  const limits = await getLimits(sb);
  return (
    <main className="wrap vl">
      <VolStyles />
      <section className="vl-hero">
        <h1>Volunteer</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Help run Ground Zero Muri. Pick V or V+ and send your request.</p>
      </section>
      <RegisterForm limits={limits} />
      <div className="vl-links"><Link href="/volunteer/login">Already registered? Log in</Link></div>
    </main>
  );
}
