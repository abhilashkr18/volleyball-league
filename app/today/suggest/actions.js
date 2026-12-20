import Link from 'next/link';
import { suggestEvent } from './actions';
import { SPORTS, LEVELS } from '@/lib/eventsCal';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Send an event | Ground Zero Muri' };

export default function SuggestEvent({ searchParams }) {
  return (
    <main className="wrap" style={{ maxWidth: 640 }}>
      <p><Link href="/today#coming-up">← Today</Link></p>
      <h1>Send an event</h1>
      <p className="muted">Jharkhand mein kahin tournament ya match ho raha hai? Yahan bhejo. Hum dekh ke calendar mein jodenge.</p>
      {searchParams.sent && <div className="warn">Shukriya! Aapka event mil gaya. Check karke jald hi calendar mein jod diya jaayega.</div>}
      {searchParams.err && <div className="err">{searchParams.err}</div>}
      <form action={suggestEvent} className="panel">
        <label htmlFor="title">Event ka naam</label><input id="title" name="title" required maxLength={140} placeholder="e.g. Muri Panchayat Cricket Cup" />
        <div className="row">
          <div><label htmlFor="sport">Khel</label><select id="sport" name="sport" required defaultValue="">{[<option key="" value="" disabled>Chuno</option>, ...SPORTS.map((s) => <option key={s[0]} value={s[0]}>{s[2]} {s[1]}</option>)]}</select></div>
          <div><label htmlFor="level">Level</label><select id="level" name="level" required defaultValue="">{[<option key="" value="" disabled>Chuno</option>, ...LEVELS.map((l) => <option key={l[0]} value={l[0]}>{l[1]}</option>)]}</select></div>
        </div>
        <div className="row">
          <div><label htmlFor="start_date">Shuru hone ki tareekh</label><input id="start_date" name="start_date" type="date" required /></div>
          <div><label htmlFor="end_date">Aakhri tareekh (optional)</label><input id="end_date" name="end_date" type="date" /></div>
        </div>
        <div className="row">
          <div><label htmlFor="venue">Jagah (optional)</label><input id="venue" name="venue" maxLength={120} /></div>
          <div><label htmlFor="district">Zila (optional)</label><input id="district" name="district" maxLength={60} /></div>
        </div>
        <label htmlFor="link">Link (optional)</label><input id="link" name="link" type="url" maxLength={300} placeholder="https://" />
        <label htmlFor="note">Aur kuch batana ho (optional)</label><input id="note" name="note" maxLength={400} />
        <label htmlFor="contact">Aapka naam / number (optional, sirf hum dekhenge)</label><input id="contact" name="contact" maxLength={80} />
        <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true"><label htmlFor="website">Leave this empty</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
        <p><button type="submit">Bhejo</button></p>
      </form>
    </main>
  );
}
