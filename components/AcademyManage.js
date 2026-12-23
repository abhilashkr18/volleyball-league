import Link from 'next/link';
import { Sure } from '@/components/VolAdmin';
import { SKILLS, SKILL_ICON, LEVEL_NAME, kidName, todayIST } from '@/lib/academy';
import { batchSave, batchDelete, kidSave, kidToggle, kidDelete, sessionSave, sessionDelete, attendanceSave, skillsSave } from '@/app/academy-actions';

const ERR = { name: 'Please write a batch name.', save: 'Could not save. Please sign in again and retry.', kid: 'Please write the first name.', date: 'Please pick a date.', admin: 'Only the admin can delete.' };
const field = { padding: '.6rem', borderRadius: 10, border: '2px solid rgba(255,255,255,.25)', background: '#0b1220', color: '#fff', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box', margin: '.2rem 0 .7rem', fontSize: '1rem' };
const two = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.6rem' };
const fmt = (d) => { try { return new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch { return d; } };
const num = (v) => { const x = parseInt(v, 10); return Number.isInteger(x) && x > 0 ? x : 0; };

function BatchForm({ back, b }) {
  const v = b || { name: '', sport: 'Cricket', age_min: 6, age_max: 14, days: '', time_text: '', coach: '', about: '', active: true };
  return (
    <form action={batchSave} className="vl-form">
      <input type="hidden" name="back" value={back} />
      {b ? <input type="hidden" name="id" value={b.id} /> : null}
      <label>Batch name</label>
      <input type="text" name="name" defaultValue={v.name} maxLength={60} required placeholder="Morning Juniors" style={field} />
      <div style={two}>
        <div><label>Sport</label><input type="text" name="sport" defaultValue={v.sport} maxLength={30} style={field} /></div>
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

export default async function AcademyManage({ sb, base, searchParams }) {
  const sp = searchParams || {};
  const bid = num(sp.b), sid = num(sp.s), kid = num(sp.k);
  const msg = sp.err ? <div className="vl-msg bad">{ERR[sp.err] || 'Something went wrong.'}</div> : sp.ok ? <div className="vl-msg">Saved ✔</div> : null;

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
        </section>
        <section className="vl-box p"><h3>Add a batch</h3><BatchForm back={base} /></section>
      </>
    );
  }

  const { data: b } = await sb.from('gz_ac_batches').select('*').eq('id', bid).maybeSingle();
  if (!b) return <>{msg}<p><Link className="vl-btn line" href={base}>← All batches</Link></p></>;
  const [{ data: kids }, { data: sess }] = await Promise.all([
    sb.from('gz_ac_kids').select('*').eq('batch_id', bid).order('first_name'),
    sb.from('gz_ac_sessions').select('*').eq('batch_id', bid).order('session_date', { ascending: false }).limit(12),
  ]);
  const list = kids || [];
  const active = list.filter((k) => k.active);
  const H = ({ extra }) => (<><input type="hidden" name="back" value={base} /><input type="hidden" name="batch_id" value={bid} />{extra}</>);

  // Attendance sheet for one class
  if (sid) {
    const s = (sess || []).find((x) => x.id === sid) || (await sb.from('gz_ac_sessions').select('*').eq('id', sid).maybeSingle()).data;
    const { data: att } = await sb.from('gz_ac_att').select('kid_id,present').eq('session_id', sid);
    const has = new Map((att || []).map((a) => [a.kid_id, a.present]));
    return (
      <>
        {msg}
        <p><Link className="vl-btn line" href={`${base}?b=${bid}`}>← {b.name}</Link></p>
        <section className="vl-box g">
          <h3>Attendance · {s ? fmt(s.session_date) : ''}</h3>
          {s?.topic ? <p className="muted" style={{ marginTop: 0 }}>Topic: {s.topic}</p> : null}
          {active.length === 0 ? <p className="muted">Add kids to this batch first.</p> : (
            <form action={attendanceSave} className="vl-form">
              <H extra={<input type="hidden" name="session_id" value={sid} />} />
              {active.map((k) => (
                <label key={k.id} style={{ display: 'flex', gap: '.7rem', alignItems: 'center', padding: '.7rem', margin: '0 0 .4rem', borderRadius: 14, border: '2px solid rgba(255,255,255,.15)', fontSize: '1.05rem' }}>
                  <input type="checkbox" name={`p_${k.id}`} defaultChecked={has.has(k.id) ? has.get(k.id) : true} style={{ width: 26, height: 26, margin: 0 }} />
                  {kidName(k)} <small>{k.age ? `· ${k.age} yrs` : ''}</small>
                </label>
              ))}
              <p className="muted" style={{ margin: '.3rem 0 .8rem' }}>Tick = present.</p>
              <button className="vl-btn">Save attendance</button>
            </form>
          )}
        </section>
      </>
    );
  }

  // Skills for one kid
  if (kid) {
    const k = list.find((x) => x.id === kid);
    const { data: sk } = await sb.from('gz_ac_skills').select('skill,level').eq('kid_id', kid);
    const lv = Object.fromEntries((sk || []).map((x) => [x.skill, x.level]));
    return (
      <>
        {msg}
        <p><Link className="vl-btn line" href={`${base}?b=${bid}`}>← {b.name}</Link></p>
        <section className="vl-box y">
          <h3>Skills · {k ? kidName(k) : ''}</h3>
          <form action={skillsSave} className="vl-form">
            <H extra={<input type="hidden" name="kid_id" value={kid} />} />
            {SKILLS.map((sk2) => (
              <div key={sk2}>
                <label>{SKILL_ICON[sk2]} {sk2}</label>
                <select name={`s_${sk2}`} defaultValue={lv[sk2] || 0} style={field}>
                  {LEVEL_NAME.map((n, i) => <option key={i} value={i}>{i} · {n}</option>)}
                </select>
              </div>
            ))}
            <button className="vl-btn">Save skills</button>
          </form>
        </section>
      </>
    );
  }

  // One batch
  return (
    <>
      {msg}
      <p><Link className="vl-btn line" href={base}>← All batches</Link></p>
      <section className="vl-box b">
        <h3>{b.name}</h3>
        <p className="muted" style={{ margin: 0 }}>{b.sport} · ages {b.age_min} to {b.age_max}{b.days ? ` · ${b.days}` : ''}{b.time_text ? ` · ${b.time_text}` : ''}</p>
      </section>

      <section className="vl-box g">
        <h3>Take a class</h3>
        <form action={sessionSave} className="vl-form">
          <H />
          <div style={two}>
            <div><label>Date</label><input type="date" name="session_date" defaultValue={todayIST()} required style={field} /></div>
            <div><label>Topic (optional)</label><input type="text" name="topic" maxLength={100} placeholder="Fielding drills" style={field} /></div>
          </div>
          <button className="vl-btn">Open attendance sheet</button>
        </form>
        {(sess || []).map((x) => (
          <div key={x.id} style={{ display: 'flex', gap: '.5rem', alignItems: 'center', marginTop: '.5rem' }}>
            <Link href={`${base}?b=${bid}&s=${x.id}`} className="vl-btn line" style={{ textAlign: 'left', textTransform: 'none' }}>📋 {fmt(x.session_date)}{x.topic ? ` · ${x.topic}` : ''}</Link>
            {base === '/admin/academy' ? (
              <form action={sessionDelete}><H extra={<input type="hidden" name="id" value={x.id} />} /><Sure text="Delete this class and its attendance?" className="vl-btn line">🗑</Sure></form>
            ) : null}
          </div>
        ))}
      </section>

      <section className="vl-box y">
        <h3>Kids ({active.length})</h3>
        {list.length === 0 ? <p className="muted">No kids yet. Add below.</p> : null}
        {list.map((k) => (
          <div key={k.id} style={{ display: 'flex', gap: '.4rem', alignItems: 'center', marginBottom: '.5rem', opacity: k.active ? 1 : 0.5 }}>
            <span style={{ flex: 1, fontWeight: 800 }}>{kidName(k)} <small className="muted">{k.age ? `${k.age} yrs` : ''}{k.active ? '' : ' · stopped'}</small></span>
            {k.active ? <Link href={`${base}?b=${bid}&k=${k.id}`} className="vl-btn" style={{ width: 'auto', padding: '.5rem .8rem' }}>Skills</Link> : null}
            <form action={kidToggle}><H extra={<><input type="hidden" name="id" value={k.id} /><input type="hidden" name="to" value={k.active ? '0' : '1'} /></>} /><button className="vl-btn line" style={{ width: 'auto', padding: '.5rem .8rem' }}>{k.active ? 'Stop' : 'Resume'}</button></form>
            {base === '/admin/academy' ? <form action={kidDelete}><H extra={<input type="hidden" name="id" value={k.id} />} /><Sure text="Delete this kid and all their records?" className="vl-btn line">🗑</Sure></form> : null}
          </div>
        ))}
        <form action={kidSave} className="vl-form" style={{ marginTop: '.8rem' }}>
          <H />
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', gap: '.5rem' }}>
            <div><label>First name</label><input type="text" name="first_name" maxLength={30} required style={field} /></div>
            <div><label>Surname</label><input type="text" name="last_name" maxLength={30} style={field} /></div>
            <div><label>Age</label><input type="number" name="age" min={3} max={25} style={field} /></div>
          </div>
          <p className="muted" style={{ margin: '-.3rem 0 .7rem' }}>The site shows only the first name and the first letter of the surname.</p>
          <button className="vl-btn alt">Add kid</button>
        </form>
      </section>

      {base === '/admin/academy' ? (
        <>
          <section className="vl-box p"><h3>Edit batch</h3><BatchForm back={base} b={b} /></section>
          <form action={batchDelete}><H extra={<input type="hidden" name="id" value={bid} />} /><Sure text="Delete this whole batch with all kids and attendance?" className="vl-btn line">Delete batch</Sure></form>
        </>
      ) : null}
    </>
  );
}
