'use client';
import { useState } from 'react';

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
    <form action={action} className="rf">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {error && <div className="err">{errors[error] || errors.x}</div>}
      <input type="hidden" name="comp" value={comp} />

      <h3 className="rf-h">1. Personal Information</h3>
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

      <h3 className="rf-h">2. Location</h3>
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

      <h3 className="rf-h">3. {cricket ? 'Cricket' : 'Playing'} Information</h3>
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

      <h3 className="rf-h">4. Tournament Information</h3>
      <Q n={1} t="Are you available for all match days?" />
      <Pick name="avail" options={AVAIL} />

      <h3 className="rf-h">5. Additional Information</h3>
      <label htmlFor="emergency">Emergency Contact Number <small>(Optional)</small></label>
      <input id="emergency" name="emergency" type="tel" inputMode="numeric" maxLength={15} />
      <label htmlFor="extra">Any additional information you want to share? <small>(Optional)</small></label>
      <textarea id="extra" name="extra" rows={3} maxLength={300} />

      <h3 className="rf-h">6. Declaration <small>(Required)</small></h3>
      <label className="rf-opt rf-decl"><input type="checkbox" name="declared" required /><i /><span>I confirm that the information provided above is correct and I agree to follow the tournament rules.</span></label>

      <button type="submit" className="rg-go">📝 REGISTER KARO</button>
    </form>
  );
}

const CSS = `
.rf label small,.rf-q small,.rf-h small{font-weight:600;opacity:.6;font-size:.72em}
.rf-h{margin:1.6rem 0 .3rem;padding-bottom:.3rem;border-bottom:2px solid var(--a);font-style:italic}
.rf textarea{width:100%;font:inherit;padding:.6rem;border:1px solid #3A3A40;border-radius:8px;background:#0A0A0B;color:var(--text)}
.rf-q{margin:1rem 0 .3rem;font-weight:700}
.rf-opts{display:grid;gap:.45rem;margin-top:.3rem}
.rf-row{grid-template-columns:repeat(auto-fill,minmax(110px,1fr))}
.rf-opt{display:flex;align-items:center;gap:.7rem;margin:0;padding:.65rem .8rem;border:1px solid #3A3A40;border-radius:12px;background:#0d0d10;cursor:pointer;font-weight:600}
.rf-opt input{position:absolute;opacity:0;width:1px;height:1px}
.rf-opt i{flex:none;width:22px;height:22px;border-radius:6px;border:2px solid #777;background:#000;display:grid;place-items:center}
.rf-opt i:after{content:"✓";font-style:normal;font-weight:900;color:#000;transform:scale(0);transition:transform .15s}
.rf-opt input:checked+i{background:linear-gradient(135deg,#FF9A3D,#FF2D55);border-color:#FF2D55}
.rf-opt input:checked+i:after{transform:scale(1)}
.rf-opt:has(input:checked){border-color:#FF2D55;background:rgba(255,45,85,.1)}
.rf-opt input:focus-visible+i{outline:3px solid var(--or2);outline-offset:2px}
.rf-decl{align-items:flex-start;margin-top:.5rem}
`;
