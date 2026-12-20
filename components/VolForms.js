'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useFormState, useFormStatus } from 'react-dom';
import { volRegister, volLogin, volSaveProfile } from '@/app/volunteer/actions';
import { ERR } from '@/components/VolStyles';

function Go({ children, alt, disabled }) {
  const { pending } = useFormStatus();
  return <button className={`vl-btn${alt ? ' alt' : ''}`} disabled={pending || disabled}>{pending ? 'Please wait…' : children}</button>;
}
function Err({ s }) { return s && s.error ? <div className="vl-msg bad">{ERR[s.error] || ERR.fail}</div> : null; }

export const Pill = ({ kind }) => (
  <span className={`vl-pill${kind === 'VP' ? ' vp' : ''}`}>V{kind === 'VP' ? <small>+</small> : null}</span>
);
export function Avatar({ name, photo, size = 56 }) {
  const initial = String(name || '?').trim().charAt(0).toUpperCase();
  return <span className="vl-av" style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}>{photo ? <img src={photo} alt="" /> : initial}</span>;
}

// ---------- register ----------
export function RegisterForm({ limits }) {
  const [st, act] = useFormState(volRegister, null);
  const left = { V: Math.max(0, (limits.v.max || 0) - (limits.v.used || 0)), VP: Math.max(0, (limits.vp.max || 0) - (limits.vp.used || 0)) };
  const [kind, setKind] = useState(left.V > 0 ? 'V' : left.VP > 0 ? 'VP' : 'V');

  if (st && st.ok) {
    return (
      <section className="vl-box g">
        <h3>✅ Request sent</h3>
        <div className="vl-id">{st.code}</div>
        <p style={{ textAlign: 'center', margin: '.2rem 0 .8rem' }}>This is your volunteer ID. Write it down.</p>
        <p className="muted">Now ask the admin for your PIN. Your profile starts working only after the admin gives you the PIN. Then log in with this ID and that PIN.</p>
        <Link href={`/volunteer/login?code=${encodeURIComponent(st.code)}`} className="vl-btn">Go to login</Link>
      </section>
    );
  }
  return (
    <form action={act} className="vl-box b vl-form">
      <h3>🙋 Become a volunteer</h3>
      <Err s={st} />
      <label>Choose your type</label>
      <div className="vl-kinds">
        <label className={`vl-kind v${kind === 'V' ? ' on' : ''}${left.V ? '' : ' off'}`}>
          <input type="radio" name="kind" value="V" checked={kind === 'V'} disabled={!left.V} onChange={() => setKind('V')} />
          <b>V</b><span>Diary, ground status, equipment, own profile</span><em>{left.V ? `${left.V} places left` : 'Full'}</em>
        </label>
        <label className={`vl-kind vp${kind === 'VP' ? ' on' : ''}${left.VP ? '' : ' off'}`}>
          <input type="radio" name="kind" value="VP" checked={kind === 'VP'} disabled={!left.VP} onChange={() => setKind('VP')} />
          <b>V+</b><span>Everything in V, plus Khabar, events and live scoring</span><em>{left.VP ? `${left.VP} places left` : 'Full'}</em>
        </label>
      </div>
      <label>Full name</label>
      <input type="text" name="name" required minLength={3} maxLength={60} placeholder="Your real name" autoComplete="name" />
      <label>Mobile number</label>
      <input type="tel" name="mobile" inputMode="numeric" required maxLength={14} placeholder="10 digit number" autoComplete="tel" />
      <label>Village / area <small>(optional)</small></label>
      <input type="text" name="village" maxLength={60} placeholder="e.g. Muri" />
      <label>Who knows you at the ground? <small>(optional)</small></label>
      <input type="text" name="ref" maxLength={80} placeholder="A GZM player's name" />
      <p className="muted" style={{ fontSize: '.85rem', margin: '0 0 .8rem' }}>You do not make a PIN. The admin gives it to you after checking your request.</p>
      <Go disabled={!left.V && !left.VP}>Send request</Go>
    </form>
  );
}

// ---------- login ----------
export function LoginForm({ code, msg }) {
  const [st, act] = useFormState(volLogin, null);
  return (
    <form action={act} className="vl-box p vl-form">
      <h3>🔐 Volunteer login</h3>
      {msg === 'out' ? <div className="vl-msg">You are logged out.</div> : null}
      <Err s={st} />
      <label>Your volunteer ID</label>
      <input type="text" name="code" required defaultValue={code || ''} maxLength={10} placeholder="e.g. V-001 or VP-002" autoComplete="username" autoCapitalize="characters" />
      <label>PIN <small>(10 digits for V, 12 digits for V+)</small></label>
      <input type="password" name="pin" inputMode="numeric" required maxLength={12} minLength={10} placeholder="••••••••••" autoComplete="current-password" />
      <Go alt>Log in</Go>
      <div className="vl-links"><Link href="/volunteer/register">New volunteer? Register</Link></div>
    </form>
  );
}

// ---------- profile edit (photo is shrunk on the phone before it is saved) ----------
function shrink(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const S = 256;
      const c = document.createElement('canvas');
      c.width = S; c.height = S;
      const side = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad')); };
    img.src = url;
  });
}

export function ProfileForm({ me }) {
  const [st, act] = useFormState(volSaveProfile, null);
  const [photo, setPhoto] = useState('');
  const [bad, setBad] = useState(false);
  const shown = photo || me.photo || '';

  // keeps the small picture in the top menu up to date
  useEffect(() => {
    try { localStorage.setItem('gzVolPic', JSON.stringify({ code: me.code, pic: (st && st.ok && st.photo) || me.photo || '' })); } catch {}
  }, [me.code, me.photo, st]);

  async function pick(e) {
    const f = e.target.files && e.target.files[0];
    setBad(false);
    if (!f) return;
    try { setPhoto(await shrink(f)); } catch { setBad(true); }
  }
  return (
    <form action={act} className="vl-box y vl-form">
      <h3>✏️ My profile</h3>
      {st && st.ok ? <div className="vl-msg">Saved. ✅</div> : null}
      <Err s={st} />
      {bad ? <div className="vl-msg bad">That file is not a picture.</div> : null}
      <div className="vl-photo">
        <Avatar name={me.name} photo={shown} size={84} />
        <div>
          <label style={{ marginTop: 0 }}>My photo</label>
          <input type="file" accept="image/*" onChange={pick} />
        </div>
      </div>
      <input type="hidden" name="photo" value={photo} />
      <label>Name shown on the site</label>
      <input type="text" name="display" maxLength={40} defaultValue={me.name} placeholder="Your name" />
      <label>About me <small>(up to 300 characters)</small></label>
      <textarea name="bio" rows={3} maxLength={300} defaultValue={me.bio || ''} placeholder="A line or two about you and the ground" />
      <Go>Save profile</Go>
    </form>
  );
}
