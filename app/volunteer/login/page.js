import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol, getCode, safeCode } from '@/lib/volunteerData';
import VolStyles from '@/components/VolStyles';
import { LoginForm } from '@/components/VolForms';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Volunteer login | Ground Zero Muri' };

export default async function VolunteerLogin({ searchParams }) {
  if (await getVol(supabaseServer())) redirect('/volunteer');
  const code = safeCode(searchParams && searchParams.code) || getCode();
  return (
    <main className="wrap vl">
      <VolStyles />
      <section className="vl-hero">
        <h1>Volunteer login</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Use the ID and PIN the admin gave you.</p>
      </section>
      <LoginForm code={code} msg={searchParams && searchParams.msg} />
    </main>
  );
}
