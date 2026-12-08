import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { cUpdateCompetition } from '../../../competition-actions';
import CompSteps from '@/components/CompSteps';

export const dynamic = 'force-dynamic';

const ERRORS = {
  1: 'Competition name cannot be empty.',
  2: 'End date cannot be before the start date.',
  3: 'Could not save. Please try again.',
};

export default async function CompetitionDetails({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: comp } = await sb.from('competitions').select('id,name,format,status,venue,description,start_date,end_date,sports(name),categories(name)').eq('id', params.id).maybeSingle();
  if (!comp) notFound();
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin/competitions">← Competitions</Link></p>
      <h1>{comp.name}</h1>
      <p className="muted">{comp.sports?.name} · {comp.categories?.name}</p>
      <CompSteps cid={comp.id} step={1} />
      {searchParams.error && <div className="err">{ERRORS[searchParams.error] || 'Something went wrong.'}</div>}
      <form action={cUpdateCompetition} className="panel">
        <h3>Step 1: Competition details</h3>
        <input type="hidden" name="id" value={comp.id} />
        <label htmlFor="cname">Name</label><input id="cname" name="name" defaultValue={comp.name} required />
        <div className="row">
          <div><label htmlFor="cformat">Format</label>
            <select id="cformat" name="format" defaultValue={comp.format}>
              <option value="knockout">Knockout</option>
              <option value="round_robin">Round robin (league)</option>
              <option value="groups">Groups + knockout</option>
              <option value="single">Single match</option>
            </select></div>
          <div><label htmlFor="cstatus">Status</label>
            <select id="cstatus" name="status" defaultValue={comp.status}>
              <option value="upcoming">Upcoming</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
            </select></div>
        </div>
        <div className="row">
          <div><label htmlFor="cstart">Start date</label><input id="cstart" name="start_date" type="date" defaultValue={comp.start_date ?? ''} /></div>
          <div><label htmlFor="cend">End date</label><input id="cend" name="end_date" type="date" defaultValue={comp.end_date ?? ''} /></div>
        </div>
        <label htmlFor="cvenue">Venue</label><input id="cvenue" name="venue" defaultValue={comp.venue ?? ''} />
        <label htmlFor="cdesc">Description</label><input id="cdesc" name="description" defaultValue={comp.description ?? ''} />
        <p style={{ textAlign: 'center' }}><button type="submit" style={{ fontSize: '1.1rem', padding: '.8rem 2rem' }}>Save and next: Teams →</button></p>
      </form>
    </main>
  );
}
