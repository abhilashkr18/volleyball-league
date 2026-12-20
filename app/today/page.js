import { Birthdays, OnThisDay, TODAY_CSS } from '@/components/TodayCards';
import { supabaseServer } from '@/lib/supabase/server';
import { upcoming, todayIST } from '@/lib/eventsCal';
import UpcomingEvents from '@/components/UpcomingEvents';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Today | Ground Zero Muri' };

const CSS = `
.tp-hero{text-align:center;padding:1.8rem 1rem;border-radius:24px;margin-bottom:.5rem;border:1px solid rgba(236,72,153,.5);background:radial-gradient(circle at 12% 0,rgba(236,72,153,.3),transparent 50%),radial-gradient(circle at 92% 100%,rgba(245,184,32,.24),transparent 50%),#0A0A0D}
.tp-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.4rem}
.tp-hero h1{font-size:clamp(2.2rem,8vw,3.4rem);margin:.1rem 0;background:linear-gradient(90deg,#fff,#EC4899 55%,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent}
`;

export default async function Today() {
  const date = new Date(Date.now() + 5.5 * 3600 * 1000).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const { data: evs } = await supabaseServer().from('events_calendar').select('id,title,sport,level,start_date,end_date,yearly,venue,district,link,note').eq('status', 'approved').order('start_date').limit(500);
  const events = upcoming(evs || [], todayIST());
  return (
    <main className="wrap" style={{ maxWidth: 820 }}>
      <style dangerouslySetInnerHTML={{ __html: TODAY_CSS + CSS }} />
      <section className="tp-hero">
        <div className="tp-script">🎉 Today at Ground Zero</div>
        <h1>Today</h1>
        <p className="muted" style={{ margin: 0 }}>{date}</p>
      </section>
      <UpcomingEvents events={events} />
      <Birthdays />
      <OnThisDay />
    </main>
  );
}
