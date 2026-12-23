import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol } from '@/lib/volunteerData';
import VolStyles from '@/components/VolStyles';
import AcademyManage from '@/components/AcademyManage';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Academy | Ground Zero Muri' };

export default async function VolunteerAcademy({ searchParams }) {
  const sb = supabaseServer();
  const me = await getVol(sb);
  if (!me) redirect('/volunteer/login');
  if (me.kind !== 'VP') redirect('/volunteer');
  return (
    <main className="wrap vl">
      <VolStyles />
      <section className="vl-hero">
        <h1>Academy</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Take attendance and update skills</p>
      </section>
      <p><Link href="/volunteer" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem' }}>← My profile</Link></p>
      <AcademyManage sb={sb} base="/volunteer/academy" searchParams={searchParams} />
    </main>
  );
}
