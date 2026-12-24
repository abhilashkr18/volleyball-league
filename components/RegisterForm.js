'use client';
import { useState } from 'react';
import { FORM_CSS } from '@/lib/gzTheme';

const BAT = ['Right-Handed', 'Left-Handed'];
const BOWL = ['Right-arm Fast', 'Right-arm Medium', 'Right-arm Spin', 'Left-arm Fast', 'Left-arm Medium', 'Left-arm Spin', "Don't Bowl"];
const KEEP = ['Yes', 'No', 'Can Keep if Needed'];
const EXP = ['Beginner', '3–5 Years', '6–10 Years', '10+ Years'];
const AVAIL = ['Yes', 'No', 'Depends on Schedule'];
const ROLES_CRICKET = ['Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper'];

function Pick({ name, options, required = true, value, onChange }) {
  return (
    <div className="rf-opts">
      {options.map((o) => (
        <label key={o} className="rf-opt">
          <input type="radio" name={name} value={o} required={required} checked={value === undefined ? undefined : value === o} onChange={onChange ? () => onChange(o) : undefined} />
          <i />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );
}
const Q = ({ n, t, req = true }) => <p className="rf-q">{n && <b>{n}.</b>} {t} <small>{req ? '(Required)' : '(Optional)'}</small></p>;

export default function RegisterForm({ action, comp, cricket, skills, error, errors }) {
  const [member, setMember] = useState('');
  const [age, setAge] = useState('');
  const [kpl, setKpl] = useState('');
  const onDob = (e) => {
    const d = new Date(e.target.value);
    if (Number.isNaN(d.getTime())) return setAge('');
    const t = new Date(); let a = t.getFullYear() - d.getFullYear();
    if (t.getMonth() < d.getMonth() || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate())) a -= 1;
    setAge(a >= 0 ? String(a) : '');
  };
  return (
    <form id="rf-form" action={action} className="rf" style={{ scrollMarginTop: 70 }}>
      <style dangerouslySetInnerHTML={{ __html: FORM_CSS }} />
      {error && <div className="err" role="alert" style={{ fontWeight: 800, fontSize: '1.05rem', border: '3px solid #ff4d6d', padding: '.9rem' }}>❌ REGISTRATION NAHI HUI<br />{errors[error] || errors.x}</div>}
      <input type="hidden" name="comp" value={comp} />

      <div className="rf-sec s1">
      <h3 className="rf-h"><b>1</b>Personal Information</h3>
      <label htmlFor="name">Full Name <small>(Required)</small></label>
      <input id="name" name="name" required minLength={2} maxLength={60} autoComplete="name" />
      <label htmlFor="nickname">Playing Name / Nickname <small>(Optional)</small></label>
      <input id="nickname" name="nickname" maxLength={30} />
      <div className="row">
        <div><label htmlFor="dob">Date of Birth <small>(Required)</small></label><input id="dob" name="dob" type="date" required onChange={onDob} max={new Date().toISOString().slice(0, 10)} /></div>
        <div><label htmlFor="age">Age <small>(Required)</small></label><input id="age" value={age} readOnly required placeholder="Auto" /></div>
      </div>
      <label htmlFor="about">Apne baare me chhota sa description <small>(Optional, auction me bola jayega)</small></label>
      <textarea id="about" name="about" rows={3} maxLength={160} placeholder="Jaise: Muri ka tez gendbaaz, pressure me best khelta hai." />

      </div>
      <div className="rf-sec s2">
      <h3 className="rf-h"><b>2</b>Location</h3>
      <Q t="Tum kaun ho?" />
      <div className="rf-opts">
        <label className="rf-opt"><input type="radio" name="member" value="yes" required onChange={() => setMember('yes')} /><i /><span>Ground Zero Member</span></label>
        <label className="rf-opt"><input type="radio" name="member" value="no" required onChange={() => setMember('no')} /><i /><span>Outside Member</span></label>
      </div>
      {member === 'yes' && (
        <>
          <label htmlFor="code">Ground Zero ID <small>(Required, apni profile me dekho)</small></label>
          <input id="code" name="code" required maxLength={14} placeholder="GZM-000052" autoCapitalize="characters" />
        </>
      )}
      <label htmlFor="place">Gaon / Sheher <small>(Optional)</small></label>
      <input id="place" name="place" maxLength={40} placeholder="Muri" />
      <label htmlFor="phone">Mobile Number <small>(Optional)</small></label>
      <input id="phone" name="phone" type="tel" inputMode="numeric" maxLength={15} autoComplete="tel" />

      </div>
      <div className="rf-sec s3">
      <h3 className="rf-h"><b>3</b>{cricket ? 'Cricket' : 'Playing'} Information</h3>
      <Q n={1} t="Primary Playing Role" />
      <Pick name="role" options={cricket ? ROLES_CRICKET : skills} />
      {cricket && (
        <>
          <Q n={2} t="Batting Style" /><Pick name="bat" options={BAT} />
          <Q n={3} t="Bowling Style" /><Pick name="bowl" options={BOWL} />
          <Q n={4} t="Wicket-Keeper?" /><Pick name="keeper" options={KEEP} />
        </>
      )}
      <Q n={cricket ? 5 : 2} t="Previous Experience" /><Pick name="exp" options={EXP} />
      {cricket && (
        <>
          <Q n={6} t="Have you played KPL before?" req />
          <div className="rf-opts">
            <label className="rf-opt"><input type="radio" name="kplq" value="yes" required onChange={() => setKpl('yes')} /><i /><span>Yes</span></label>
            <label className="rf-opt"><input type="radio" name="kplq" value="no" required onChange={() => setKpl('no')} /><i /><span>No</span></label>
          </div>
          {kpl === 'yes' && (
            <>
              <p className="muted" style={{ margin: '.4rem 0 0' }}>Kaun kaun se KPL khele? (jitne khele sab tick karo)</p>
              <div className="rf-opts rf-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="rf-opt"><input type="checkbox" name="kplnum" value={n} /><i /><span>KPL {n}</span></label>
                ))}
              </div>
            </>
          )}
        </>
      )}

      </div>
      <div className="rf-sec s4">
      <h3 className="rf-h"><b>4</b>Tournament Information</h3>
      <Q n={1} t="Are you available for all match days?" />
      <Pick name="avail" options={AVAIL} />

      </div>
      <div className="rf-sec s5">
      <h3 className="rf-h"><b>5</b>Additional Information</h3>
      <label htmlFor="emergency">Emergency Contact Number <small>(Optional)</small></label>
      <input id="emergency" name="emergency" type="tel" inputMode="numeric" maxLength={15} />
      <label htmlFor="extra">Any additional information you want to share? <small>(Optional)</small></label>
      <textarea id="extra" name="extra" rows={3} maxLength={300} />

      </div>
      <div className="rf-sec s6">
      <h3 className="rf-h"><b>6</b>Declaration <small>(Required)</small></h3>
      <label className="rf-opt rf-decl"><input type="checkbox" name="declared" required /><i /><span>I confirm that the information provided above is correct and I agree to follow the tournament rules.</span></label>

      </div>
      <button type="submit" className="rg-go">🔥 REGISTER KARO</button>
    </form>
  );
}

