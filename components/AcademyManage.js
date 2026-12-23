import Link from 'next/link';
import { Sure } from '@/components/VolAdmin';
import RunTimer from '@/components/RunTimer';
import { LEVEL_NAME, RATING_NAME, SPORT_ORDER, SPORT_ICON, PLAY_SPORTS, groupDefs, kidName, todayIST } from '@/lib/academy';
import { batchSave, batchDelete, kidSave, kidToggle, kidDelete, sessionSave, sessionDelete, attendanceSave, skillsSave, skillDefSave, skillDefToggle, perfSave } from '@/app/academy-actions';

const ERR = {
  name: 'Please write a batch name.', save: 'Could not save. Please sign in again and retry.', kid: 'Please write the first name (or give a GZM ID).',
  date: 'Please pick a date.', admin: 'Only the admin can delete.', gzm: 'No player found with that GZM ID. Check the ID, or leave it empty and write the name for a guest kid.',
  dupkid: 'This GZM ID is already added in a batch.', skillname: 'Please write the skill name.', dupskill: 'This skill already exists.',
  run: 'Nothing to save. Start the timer and tap the kids first.', perf: 'Pick a rating for at least one kid.',
};
const field = { padding: '.6rem', borderRadius: 10, border: '2px solid rgba(255,255,255,.25)', background: '#0b1220', color: '#fff', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box', margin: '.2rem 0 .7rem', fontSize: '1rem' };
const two = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.6rem' };
const fmt = (d) => { try { return new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch { return d; } };
const num = (v) => { const x = parseInt(v, 10); return Number.isInteger(x) && x > 0 ? x : 0; };
const smallBtn = { width: 'auto', padding: '.5rem .8rem' };

function BatchForm({ back, b }) {
  const v = b || { name: '', sport: 'Football', age_min: 6, age_max: 14, days: '', time_text: '', coach: '', about: '', active: true };
  return (
    <form action={batchSave} className="vl-form">
      <input type="hidden" name="back" value={back} />
      {b ? <input type="hidden" name="id" value={b.id} /> : null}
      <label>Batch name</label>
      <input type="text" name="name" defaultValue={v.name} maxLength={60} required placeholder="Morning Juniors" style={field} />
      <div style={two}>
        <div><label>Main sport</label><input type="text" name="sport" defaultValue={v.sport} maxLength={30} style={field} /></div>
        <div><label>Coach</label><input type="text" name="coach" defaultValue={v.coach || ''} maxLength={60} style={field} /></div>
      </div>
      <div style={two}>
        <div><label>Days</label><input type="text" name="days" defaultValue={v.days || ''} maxLength={60} placeholder="Mon, Wed, Fri" style={field} /></div>
        <div><label>Time</label><input type="text" name="time_text" defaultValue={v.time_text || ''} maxLength={40} placeholder="6:00 to 7:30 AM" style={field} /></div>
      </div>
      <div style={two}>
        <div><label>Age from</label><input type="number" name="age_min" min={3} max={25} defaultValue={v.age_min} style={field} /></div>
        <div><label>Age to</label><input type="number" name="age_max" min={3} max={25} defaultValue={v.age_max} style={field} /></div>
      </div>
      <label>About this batch (optional)</label>
      <textarea name="about" defaultValue={v.about || ''} maxLength={300} rows={2} style={field} />
      {b ? <label style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}><input type="checkbox" name="active" defaultChecked={v.active} style={{ width: 'auto', margin: 0 }} /> Batch is running</label> : null}
      <button className="vl-btn">{b ? 'Save batch' : 'Add batch'}</button>
    </form>
  );
}

function SportSelect({ name, value }) {
  const list = [...SPORT_ORDER];
  return <select name={name} defaultValue={value || 'Football'} style={field}>{list.map((s) => <option key={s} value={s}>{SPORT_ICON[s] || ''} {s}</option>)}</select>;
}

function SkillForm({ back, batchId }) {
  return (
    <form action={skillDefSave} className="vl-form">
      <input type="hidden" name="back" value={back} />
      {batchId ? <input type="hidden" name="batch_id" value={batchId} /> : null}
      <div style={two}>
        <div><label>Sport</label><SportSelect name="sport" /></div>
        <div><label>Icon</label><input type="text" name="icon" maxLength={4} placeholder="⚽" style={field} /></div>
      </div>
      <label>New skill name</label>
      <input type="text" name="name" maxLength={40} required placeholder="Nutmeg trick" style={field} />
      <button className="vl-btn alt">Add skill</button>
    </form>
  );
}

export default async function AcademyManage({ sb, base, searchParams }) {
  const sp = searchParams || {};
  const bid = num(sp.b), sid = num(sp.s), kid = num(sp.k);
  const isAdmin = base === '/admin/academy';
  const msg = sp.err ? <div className="vl-msg bad">{ERR[sp.err] || 'Something went wrong.'}</div> : sp.ok ? <div className="vl-msg">{sp.ok === 'runs' ? 'Times saved ✔' : 'Saved ✔'}</div> : null;
  const H = ({ extra }) => (<><input type="hidden" name="back" value={base} /><input type="hidden" name="batch_id" value={bid} />{extra}</>);
  const backTo = (label, q) => <p><Link className="vl-btn line" href={`${base}${q ? '?' + q : ''}`}>← {label}</Link></p>;

  // Skill catalogue
  if (sp.c) {
    const { data } = await sb.from('gz_ac_skilldefs').select('*').order('name');
    const groups = groupDefs(data);
    return (
      <>
        {msg}
        {backTo(bid ? 'Batch' : 'All batches', bid ? `b=${bid}` : '')}
        <section className="vl-box p"><h3>Add a new skill</h3><SkillForm back={base} batchId={bid} /></section>
        <section className="vl-box b">
          <h3>Skill list ({(data || []).filter((d) => d.active).length})</h3>
          {groups.map(([sport, list]) => (
            <details key={sport} style={{ marginBottom: '.5rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800 }}>{SPORT_ICON[sport] || '🏅'} {sport} ({list.length})</summary>
              {list.map((d) => (
                <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', padding: '.3rem 0', opacity: d.active ? 1 : 0.45 }}>
                  <span style={{ flex: 1 }}>{d.icon} {d.name}</span>
                  <form action={skillDefToggle}><input type="hidden" name="back" value={base} /><input type="hidden" name="id" value={d.id} /><input type="hidden" name="to" value={d.active ? '0' : '1'} /><button className="vl-btn line" style={smallBtn}>{d.active ? 'Hide' : 'Show'}</button></form>
                </div>
              ))}
            </details>
          ))}
        </section>
      </>
    );
  }

  if (!bid) {
    const { data } = await sb.from('gz_ac_batches').select('*').order('created_at', { ascending: false });
    const { data: kids } = await sb.from('gz_ac_kids').select('batch_id').eq('active', true);
    const cnt = {}; (kids || []).forEach((k) => { cnt[k.batch_id] = (cnt[k.batch_id] || 0) + 1; });
    return (
      <>
        {msg}
        <section className="vl-box b">
          <h3>Batches</h3>
          {(data || []).length === 0 ? <p className="muted">No batch yet. Add the first one below.</p> : null}
          {(data || []).map((b) => (
            <Link key={b.id} href={`${base}?b=${b.id}`} className="vl-btn line" style={{ marginBottom: '.5rem', textAlign: 'left', textTransform: 'none' }}>
              {b.active ? '🟢' : '⚪'} {b.name} · {b.sport} · {cnt[b.id] || 0} kids
            </Link>
          ))}
          <Link href={`${base}?c=1`} className="vl-btn alt" style={{ marginTop: '.6rem' }}>➕ Skill list (add new skills)</Link>
        </section>
        <section className="vl-box p"><h3>Add a batch</h3><BatchForm back={base} /></section>
      </>
    );
  }

  const { data: b } = await sb.from('gz_ac_batches').select('*').eq('id', bid).maybeSingle();
  if (!b) return <>{msg}{backTo('All batches')}</>;
  const [{ data: kids }, { data: sess }] = await Promise.all([
    sb.from('gz_ac_kids').select('*').eq('batch_id', bid).order('first_name'),
    sb.from('gz_ac_sessions').select('*').eq('batch_id', bid).order('session_date', { ascending: false }).limit(12),
  ]);
  const list = kids || [];
  const active = list.filter((k) => k.active);

  // Attendance + skills taught in one class
  if (sid) {
    const s = (sess || []).find((x) => x.id === sid) || (await sb.from('gz_ac_sessions').select('*').eq('id', sid).maybeSingle()).data;
    const [{ data: att }, { data: defs }, { data: tg }] = await Promise.all([
      sb.from('gz_ac_att').select('kid_id,present').eq('session_id', sid),
      sb.from('gz_ac_skilldefs').select('*').eq('active', true).order('name'),
      sb.from('gz_ac_taught').select('skill').eq('session_id', sid),
    ]);
    const has = new Map((att || []).map((a) => [a.kid_id, a.present]));
    const taught = new Set((tg || []).map((x) => x.skill));
    const groups = groupDefs(defs);
    return (
      <>
        {msg}
        {backTo(b.name, `b=${bid}`)}
        <section className="vl-box g">
          <h3>Class · {s ? fmt(s.session_date) : ''}</h3>
          {s?.topic ? <p className="muted" style={{ marginTop: 0 }}>Topic: {s.topic}</p> : null}
          <form action={attendanceSave} className="vl-form">
            <H extra={<input type="hidden" name="session_id" value={sid} />} />
            <h3 style={{ marginTop: 0 }}>1. Who came?</h3>
            {active.length === 0 ? <p className="muted">Add kids to this batch first.</p> : active.map((k) => (
              <label key={k.id} style={{ display: 'flex', gap: '.7rem', alignItems: 'center', padding: '.7rem', margin: '0 0 .4rem', borderRadius: 14, border: '2px solid rgba(255,255,255,.15)', fontSize: '1.05rem' }}>
                <input type="checkbox" name={`p_${k.id}`} defaultChecked={has.has(k.id) ? has.get(k.id) : true} style={{ width: 26, height: 26, margin: 0 }} />
                {kidName(k)} <small>{k.age ? `· ${k.age} yrs` : ''}</small>
              </label>
            ))}
            <h3 style={{ margin: '1rem 0 .4rem' }}>2. What was taught today?</h3>
            <p className="muted" style={{ margin: '0 0 .5rem' }}>Every kid who came gets these skills in their profile.</p>
            {groups.map(([sport, ds], gi) => (
              <details key={sport} open={gi === 0 || ds.some((d) => taught.has(d.name))} style={{ marginBottom: '.4rem' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 800 }}>{SPORT_ICON[sport] || '🏅'} {sport}</summary>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem', marginTop: '.4rem' }}>
                  {ds.map((d) => (
                    <label key={d.id} style={{ display: 'inline-flex', gap: '.35rem', alignItems: 'center', padding: '.45rem .7rem', margin: 0, borderRadius: 999, border: '2px solid rgba(255,255,255,.2)' }}>
                      <input type="checkbox" name={`t_${d.id}`} defaultChecked={taught.has(d.name)} style={{ width: 18, height: 18, margin: 0 }} /> {d.icon} {d.name}
                    </label>
                  ))}
                </div>
              </details>
            ))}
            <label style={{ marginTop: '.8rem' }}>Something new today? Write it here <small>(it is added to the skill list too)</small></label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem' }}>
              <input type="text" name="new_skill" maxLength={40} placeholder="Rabona kick" style={field} />
              <SportSelect name="new_sport" value={b.sport} />
            </div>
            <button className="vl-btn">Save class</button>
          </form>
        </section>
      </>
    );
  }

  // Skill levels for one kid
  if (kid) {
    const k = list.find((x) => x.id === kid);
    const [{ data: sk }, { data: defs }] = await Promise.all([
      sb.from('gz_ac_skills').select('skill,level').eq('kid_id', kid),
      sb.from('gz_ac_skilldefs').select('*').eq('active', true).order('name'),
    ]);
    const lv = Object.fromEntries((sk || []).map((x) => [x.skill, x.level]));
    const groups = groupDefs(defs);
    return (
      <>
        {msg}
        {backTo(b.name, `b=${bid}`)}
        <section className="vl-box y">
          <h3>Skills · {k ? kidName(k) : ''}</h3>
          <form action={skillsSave} className="vl-form">
            <H extra={<input type="hidden" name="kid_id" value={kid} />} />
            {groups.map(([sport, ds], gi) => (
              <details key={sport} open={gi === 0 || ds.some((d) => lv[d.name] > 0)} style={{ marginBottom: '.5rem' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 800 }}>{SPORT_ICON[sport] || '🏅'} {sport}</summary>
                {ds.map((d) => (
                  <div key={d.id}>
                    <label>{d.icon} {d.name}</label>
                    <select name={`s_${d.id}`} defaultValue={lv[d.name] || 0} style={field}>
                      {LEVEL_NAME.map((n, i) => <option key={i} value={i}>{i} · {n}</option>)}
                    </select>
                  </div>
                ))}
              </details>
            ))}
            <button className="vl-btn">Save skills</button>
          </form>
        </section>
      </>
    );
  }

  // Stopwatch for running
  if (sp.r) {
    return (
      <>
        {msg}
        {backTo(b.name, `b=${bid}`)}
        <section className="vl-box g">
          <h3>🏃 Running timer</h3>
          {active.length === 0 ? <p className="muted">Add kids to this batch first.</p> : <RunTimer kids={active.map((k) => ({ id: k.id, name: kidName(k) }))} back={base} batchId={bid} today={todayIST()} />}
        </section>
      </>
    );
  }

  // How the kids played after training
  if (sp.p) {
    return (
      <>
        {msg}
        {backTo(b.name, `b=${bid}`)}
        <section className="vl-box y">
          <h3>🎮 How did they play?</h3>
          <p className="muted" style={{ marginTop: 0 }}>After the skill training the kids play a game. Rate each kid who played (leave "—" for the others).</p>
          <form action={perfSave} className="vl-form">
            <H />
            <div style={two}>
              <div><label>Sport played</label><select name="sport" defaultValue={PLAY_SPORTS.includes(b.sport) ? b.sport : 'Football'} style={field}>{PLAY_SPORTS.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label>Date</label><input type="date" name="perf_date" defaultValue={todayIST()} style={field} /></div>
            </div>
            <label>Short note (optional)</label>
            <input type="text" name="note" maxLength={120} placeholder="5-a-side, won 3 to 2" style={field} />
            {active.map((k) => (
              <div key={k.id} style={{ display: 'grid', gridTemplateColumns: '1.3fr 1.5fr .8fr', gap: '.4rem', alignItems: 'center', marginBottom: '.2rem' }}>
                <b>{kidName(k)}</b>
                <select name={`r_${k.id}`} defaultValue="0" style={{ ...field, margin: '.2rem 0' }}>
                  <option value="0">—</option>
                  {RATING_NAME.map((n, i) => (i ? <option key={i} value={i}>{i} · {n}</option> : null))}
                </select>
                <input type="number" name={`g_${k.id}`} min={0} max={999} placeholder="Goals" style={{ ...field, margin: '.2rem 0' }} />
              </div>
            ))}
            <p className="muted" style={{ margin: '.2rem 0 .8rem' }}>Third box = goals / runs / points (optional).</p>
            <button className="vl-btn">Save performance</button>
          </form>
        </section>
      </>
    );
  }

  // One batch
  return (
    <>
      {msg}
      {backTo('All batches')}
      <section className="vl-box b">
        <h3>{b.name}</h3>
        <p className="muted" style={{ margin: 0 }}>{b.sport} · ages {b.age_min} to {b.age_max}{b.days ? ` · ${b.days}` : ''}{b.time_text ? ` · ${b.time_text}` : ''}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem', marginTop: '.8rem' }}>
          <Link href={`${base}?b=${bid}&r=1`} className="vl-btn">🏃 Running timer</Link>
          <Link href={`${base}?b=${bid}&p=1`} className="vl-btn alt">🎮 Match rating</Link>
        </div>
        <Link href={`${base}?b=${bid}&c=1`} className="vl-btn line" style={{ marginTop: '.5rem' }}>➕ Add a new skill</Link>
      </section>

      <section className="vl-box g">
        <h3>Take a class</h3>
        <form action={sessionSave} className="vl-form">
          <H />
          <div style={two}>
            <div><label>Date</label><input type="date" name="session_date" defaultValue={todayIST()} required style={field} /></div>
            <div><label>Topic (optional)</label><input type="text" name="topic" maxLength={100} placeholder="Dribbling day" style={field} /></div>
          </div>
          <button className="vl-btn">Open attendance and skills</button>
        </form>
        {(sess || []).map((x) => (
          <div key={x.id} style={{ display: 'flex', gap: '.5rem', alignItems: 'center', marginTop: '.5rem' }}>
            <Link href={`${base}?b=${bid}&s=${x.id}`} className="vl-btn line" style={{ textAlign: 'left', textTransform: 'none' }}>📋 {fmt(x.session_date)}{x.topic ? ` · ${x.topic}` : ''}</Link>
            {isAdmin ? <form action={sessionDelete}><H extra={<input type="hidden" name="id" value={x.id} />} /><Sure text="Delete this class and its attendance?" className="vl-btn line">🗑</Sure></form> : null}
          </div>
        ))}
      </section>

      <section className="vl-box y">
        <h3>Kids ({active.length})</h3>
        {list.length === 0 ? <p className="muted">No kids yet. Add below.</p> : null}
        {list.map((k) => (
          <div key={k.id} style={{ display: 'flex', gap: '.4rem', alignItems: 'center', marginBottom: '.5rem', opacity: k.active ? 1 : 0.5 }}>
            <span style={{ flex: 1, fontWeight: 800 }}>{kidName(k)} <small className="muted">{k.age ? `${k.age} yrs` : ''}{k.player_code ? ` · ${k.player_code}` : ' · guest'}{k.active ? '' : ' · stopped'}</small></span>
            {k.active ? <Link href={`${base}?b=${bid}&k=${k.id}`} className="vl-btn" style={smallBtn}>Skills</Link> : null}
            <form action={kidToggle}><H extra={<><input type="hidden" name="id" value={k.id} /><input type="hidden" name="to" value={k.active ? '0' : '1'} /></>} /><button className="vl-btn line" style={smallBtn}>{k.active ? 'Stop' : 'Resume'}</button></form>
            {isAdmin ? <form action={kidDelete}><H extra={<input type="hidden" name="id" value={k.id} />} /><Sure text="Delete this kid and all their records?" className="vl-btn line">🗑</Sure></form> : null}
          </div>
        ))}
        <form action={kidSave} className="vl-form" style={{ marginTop: '.8rem' }}>
          <H />
          <h3 style={{ margin: '0 0 .4rem' }}>Add a kid</h3>
          <label>Registered player? Write the GZM ID <small>(name is taken from the profile)</small></label>
          <input type="text" name="gzm" maxLength={20} placeholder="GZM-000123" style={field} />
          <p className="muted" style={{ margin: '-.3rem 0 .6rem' }}>Not on the site (guest or foreign kid)? Leave the ID empty and write the name:</p>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr', gap: '.5rem' }}>
            <div><label>First name</label><input type="text" name="first_name" maxLength={30} style={field} /></div>
            <div><label>Surname</label><input type="text" name="last_name" maxLength={30} style={field} /></div>
          </div>
          <label>Age</label>
          <input type="number" name="age" min={3} max={25} style={field} />
          <p className="muted" style={{ margin: '-.3rem 0 .7rem' }}>The site shows only the first name and the first letter of the surname.</p>
          <button className="vl-btn alt">Add kid</button>
        </form>
      </section>

      {isAdmin ? (
        <>
          <section className="vl-box p"><h3>Edit batch</h3><BatchForm back={base} b={b} /></section>
          <form action={batchDelete}><H extra={<input type="hidden" name="id" value={bid} />} /><Sure text="Delete this whole batch with all kids and attendance?" className="vl-btn line">Delete batch</Sure></form>
        </>
      ) : null}
    </>
  );
}
