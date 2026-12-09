import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const CRICKET = ['Matches', 'Runs', 'Highest score', 'Wickets', 'Catches', 'Fours', 'Sixes', 'Run-outs'];
const OTHER = {
  Volleyball: ['Matches', 'Wins', 'Smash points', 'Service aces', 'Defensive saves', 'Setting assists', 'Player of Match', 'Service points', 'Attacks', 'Blocks', 'Digs'],
  Football: ['Matches', 'Goals', 'Assists', 'Wins', 'Losses', 'Training sessions'],
  Badminton: ['Matches', 'Wins', 'Losses'],
  Kabaddi: ['Matches', 'Wins', 'Losses'],
};

// Starts from the saved values so keys that are not on this form are kept.
// A blank field removes that one key; an invalid value keeps the old one.
function read(formData, prefix, keys, previous = {}) {
  const out = { ...(previous || {}) };
  keys.forEach((k) => {
    const v = String(formData.get(`${prefix}|${k}`) ?? '').trim();
    if (v === '') delete out[k];
    else if (Number.isInteger(Number(v)) && Number(v) >= 0) out[k] = Number(v);
  });
  return out;
}

async function saveStats(formData) {
  'use server';
  const sb = supabaseServer();
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) redirect('/login');
  const code = String(formData.get('code'));
  const { data: old } = await sb.from('player_career').select('stats,other').eq('player_code', code).maybeSingle();
  const other = { ...(old?.other || {}) };
  Object.entries(OTHER).forEach(([sport, keys]) => {
    const values = read(formData, sport, keys, old?.other?.[sport]);
    if (Object.keys(values).length) other[sport] = values;
    else delete other[sport];
  });
  const { error } = await sb.from('player_career').upsert({
    player_code: code,
    stats: read(formData, 'Cricket', CRICKET, old?.stats),
    other,
    story: String(formData.get('story') || '').trim() || null,
    is_estimate: formData.get('estimate') === 'on',
  }, { onConflict: 'player_code' });
  revalidatePath(`/players/${code}`);
  revalidatePath('/leaderboard');
  revalidatePath('/hall-of-fame');
  revalidatePath('/compare');
  redirect(`/admin/players/${code}/stats?${error ? 'error=1' : 'saved=1'}`);
}

function Fields({ sport, keys, values }) {
  return (
    <div className="panel">
      <h2>{sport}</h2>
      <div className="grid">
        {keys.map((k) => (
          <label key={k}>{k}
            <input type="number" min="0" step="1" inputMode="numeric" name={`${sport}|${k}`} defaultValue={values?.[k] ?? ''} />
          </label>
        ))}
      </div>
    </div>
  );
}

export default async function EditStats({ params, searchParams }) {
  const sb = supabaseServer();
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) redirect('/login');
  const code = params.code.toUpperCase();
  const { data: p } = await sb.from('players').select('player_code,full_name').eq('player_code', code).maybeSingle();
  if (!p) notFound();
  const { data: c } = await sb.from('player_career').select('stats,other,story,is_estimate').eq('player_code', code).maybeSingle();
  return (
    <main className="wrap" style={{ maxWidth: 640 }}>
      <p><Link href={`/players/${code}`}>← Back to profile</Link></p>
      <h1>Edit stats</h1>
      <p className="muted">{p.full_name} · {code}</p>
      {searchParams?.saved && <p className="panel">✅ Saved</p>}
      {searchParams?.error && <p className="err">Could not save. Please try again.</p>}
      <form action={saveStats}>
        <input type="hidden" name="code" value={code} />
        <Fields sport="Cricket" keys={CRICKET} values={c?.stats} />
        {Object.entries(OTHER).map(([sport, keys]) => <Fields key={sport} sport={sport} keys={keys} values={c?.other?.[sport]} />)}
        <div className="panel">
          <h2>Player story</h2>
          <textarea name="story" rows={4} defaultValue={c?.story ?? ''} style={{ width: '100%', font: 'inherit' }} />
          <label style={{ display: 'block', marginTop: '.8rem' }}>
            <input type="checkbox" name="estimate" defaultChecked={c?.is_estimate ?? true} style={{ width: 'auto', marginRight: '.5rem' }} />
            Show these figures as estimated
          </label>
        </div>
        <button type="submit">Save stats</button>
      </form>
    </main>
  );
}
