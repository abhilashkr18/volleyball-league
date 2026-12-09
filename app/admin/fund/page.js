import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const done = (err) => {
  revalidatePath('/fund');
  redirect('/admin/fund' + (err ? `?error=${encodeURIComponent(err)}` : '?saved=1'));
};
const t = (fd, k) => String(fd.get(k) || '').trim() || null;
const inr = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');

async function addEntry(fd) {
  'use server';
  const sb = await guard();
  const amount = Number(fd.get('amount'));
  if (!(amount > 0)) done('Enter an amount greater than 0.');
  const { error } = await sb.from('fund_entries').insert({
    kind: fd.get('kind') === 'out' ? 'out' : 'in',
    amount, entry_date: t(fd, 'entry_date') || new Date().toISOString().slice(0, 10),
    person: t(fd, 'person'), category: t(fd, 'category'), note: t(fd, 'note'),
  });
  done(error ? 'Could not save. Run fund.sql in Supabase first.' : null);
}
async function saveEntry(fd) {
  'use server';
  const sb = await guard();
  const amount = Number(fd.get('amount'));
  if (!(amount > 0)) done('Enter an amount greater than 0.');
  const { error } = await sb.from('fund_entries').update({
    kind: fd.get('kind') === 'out' ? 'out' : 'in', amount, entry_date: t(fd, 'entry_date'),
    person: t(fd, 'person'), category: t(fd, 'category'), note: t(fd, 'note'),
  }).eq('id', String(fd.get('id')));
  done(error ? 'Could not save. Please try again.' : null);
}
async function deleteEntry(fd) {
  'use server';
  const sb = await guard();
  await sb.from('fund_entries').delete().eq('id', String(fd.get('id')));
  done(null);
}
async function setGoal(fd) {
  'use server';
  const sb = await guard();
  const target = Number(fd.get('target'));
  const title = t(fd, 'title');
  if (!title || !(target > 0)) done('Goal needs a name and a target amount.');
  await sb.from('fund_goals').update({ active: false }).eq('active', true);
  const { error } = await sb.from('fund_goals').insert({ title, target, active: true });
  done(error ? 'Could not save the goal.' : null);
}
async function clearGoal() {
  'use server';
  const sb = await guard();
  await sb.from('fund_goals').update({ active: false }).eq('active', true);
  done(null);
}

const box = { width: '100%', font: 'inherit', padding: '.6rem', borderRadius: 8, border: '1px solid #3A3A40', background: '#0A0A0B', color: 'inherit' };

export default async function AdminFund({ searchParams }) {
  const sb = await guard();
  const [{ data: rows, error }, { data: goals }] = await Promise.all([
    sb.from('fund_entries').select('*').order('entry_date', { ascending: false }).order('id', { ascending: false }).limit(60),
    sb.from('fund_goals').select('*').eq('active', true).order('id', { ascending: false }).limit(1),
  ]);
  const goal = (goals || [])[0];
  const today = new Date().toISOString().slice(0, 10);
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <p><Link href="/admin">← Admin</Link> · <Link href="/fund">View public page</Link></p>
      <h1>Club Fund</h1>
      {searchParams?.saved && <div className="warn">Saved.</div>}
      {searchParams?.error && <div className="err">{searchParams.error}</div>}
      {error && <div className="err">Run the fund.sql file in Supabase first.</div>}

      <form action={addEntry} className="panel">
        <h3>Add an entry</h3>
        <label>Type</label>
        <select name="kind" defaultValue="in" style={box}><option value="in">Money IN (chanda / donation)</option><option value="out">Money OUT (expense)</option></select>
        <label>Amount (₹)</label><input name="amount" type="number" step="1" min="1" required />
        <label>Date</label><input name="entry_date" type="date" defaultValue={today} />
        <label>Person (who gave / who was paid. Write Anonymous to hide)</label><input name="person" maxLength={60} />
        <label>Category (e.g. Ball, Prize, Ground, Jersey, Chanda)</label>
        <input name="category" maxLength={40} list="cats" />
        <datalist id="cats"><option value="Chanda" /><option value="Ball / Equipment" /><option value="Prize" /><option value="Ground" /><option value="Jersey" /><option value="Food" /><option value="Other" /></datalist>
        <label>Note (optional)</label><input name="note" maxLength={120} />
        <p><button type="submit">Add entry</button></p>
      </form>

      <form action={setGoal} className="panel">
        <h3>Fund goal {goal && <small className="muted">(now: {goal.title}, {inr(goal.target)})</small>}</h3>
        <label>Goal name</label><input name="title" maxLength={60} placeholder="e.g. New jerseys for KPL 6" defaultValue={goal?.title || ''} />
        <label>Target (₹)</label><input name="target" type="number" min="1" defaultValue={goal?.target || ''} />
        <p style={{ display: 'flex', gap: '.6rem' }}><button type="submit">Set goal</button></p>
      </form>
      {goal && <form action={clearGoal}><button className="btn-line">Remove current goal</button></form>}

      <h3>Latest entries</h3>
      {(rows || []).length === 0 && <p className="muted">No entries yet.</p>}
      {(rows || []).map((r) => (
        <div className="panel" key={r.id}>
          <form action={saveEntry}>
            <input type="hidden" name="id" value={r.id} />
            <select name="kind" defaultValue={r.kind} style={box}><option value="in">Money IN</option><option value="out">Money OUT</option></select>
            <label>Amount (₹)</label><input name="amount" type="number" step="1" min="1" defaultValue={Number(r.amount)} required />
            <label>Date</label><input name="entry_date" type="date" defaultValue={r.entry_date} />
            <label>Person</label><input name="person" defaultValue={r.person || ''} />
            <label>Category</label><input name="category" defaultValue={r.category || ''} />
            <label>Note</label><input name="note" defaultValue={r.note || ''} />
            <p><button type="submit">Save</button></p>
          </form>
          <form action={deleteEntry}><input type="hidden" name="id" value={r.id} /><button className="btn-line">Delete</button></form>
        </div>
      ))}
    </main>
  );
}
