'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useFormState, useFormStatus } from 'react-dom';
import { fantasyLogin, fantasyRegisterGzm, fantasyRegisterGuest } from '@/app/fantasy/actions';
import { ERR } from '@/components/FantasyStyles';

const AVATARS = ['🦁', '🐯', '🐺', '🦅', '🐉', '⚡', '🔥', '👑', '🏏', '🏐', '🎯', '🚀'];

function Go({ children, alt }) {
  const { pending } = useFormStatus();
  return <button className={`fx-btn${alt ? ' alt' : ''}`} disabled={pending}>{pending ? 'Please wait…' : children}</button>;
}
function Err({ s }) { return s && s.error ? <div className="fx-msg bad">{ERR[s.error] || ERR.fail}</div> : null; }
function AvatarPick() {
  const [v, setV] = useState(AVATARS[0]);
  return (
    <>
      <label>Pick your avatar <small>(GZM players show their ground photo instead)</small></label>
      <div className="fx-avs">
        {AVATARS.map((a) => (
          <label key={a} className={`fx-avp${v === a ? ' on' : ''}`}><input type="radio" name="avatar" value={a} checked={v === a} onChange={() => setV(a)} />{a}</label>
        ))}
      </div>
    </>
  );
}
const PinFields = () => (
  <div className="two">
    <div><label>Make a PIN <small>(4 to 6 digits)</small></label>
      <input name="pin" type="password" inputMode="numeric" pattern="[0-9]{4,6}" minLength={4} maxLength={6} required placeholder="••••" autoComplete="new-password" /></div>
    <div><label>Repeat the PIN</label>
      <input name="pin2" type="password" inputMode="numeric" pattern="[0-9]{4,6}" minLength={4} maxLength={6} required placeholder="••••" autoComplete="new-password" /></div>
  </div>
);

function GzmForm({ next }) {
  const [st, act] = useFormState(fantasyRegisterGzm, null);
  return (
    <form action={act} className="fx-box g fx-form">
      <input type="hidden" name="next" value={next} />
      <h3>✅ I am a GZM player</h3>
      <p className="fx-hint">We check your GZM ID with your date of birth saved by the club. One GZM ID can make only one account.</p>
      <Err s={st} />
      <div className="two">
        <div><label>Your GZM ID</label><input name="code" required maxLength={20} placeholder="e.g. GZM0012" autoComplete="off" autoCapitalize="characters" /></div>
        <div><label>Date of birth</label><input name="dob" type="date" required /></div>
      </div>
      <label>Choose a gamer tag <small>(shown on the ranking)</small></label>
      <input name="tag" required minLength={3} maxLength={20} placeholder="e.g. Raza King" autoComplete="off" />
      <AvatarPick />
      <PinFields />
      <Go>Join the game · get 500 🪙</Go>
    </form>
  );
}

function GuestForm({ next }) {
  const [st, act] = useFormState(fantasyRegisterGuest, null);
  return (
    <form action={act} className="fx-box p fx-form">
      <input type="hidden" name="next" value={next} />
      <h3>🙋 I am not a GZM player (yet)</h3>
      <p className="fx-hint">Real details only. The admin checks every guest before prizes can be claimed. One mobile number and one email can make only one account.</p>
      <Err s={st} />
      <label>Full name</label>
      <input name="name" required minLength={3} maxLength={40} placeholder="Your real name" autoComplete="name" />
      <div className="two">
        <div><label>Mobile number</label><input name="phone" type="tel" inputMode="numeric" required maxLength={14} placeholder="10 digit number" autoComplete="tel" /></div>
        <div><label>Email</label><input name="email" type="email" required maxLength={80} placeholder="you@gmail.com" autoComplete="email" /></div>
      </div>
      <div className="two">
        <div><label>Village / area</label><input name="village" required maxLength={40} placeholder="e.g. Muri" /></div>
        <div><label>Who knows you?</label><input name="ref" required maxLength={60} placeholder="A GZM player's name or ID" /></div>
      </div>
      <label>Choose a gamer tag <small>(shown on the ranking)</small></label>
      <input name="tag" required minLength={3} maxLength={20} placeholder="e.g. Muri Tiger" autoComplete="off" />
      <AvatarPick />
      <PinFields />
      <Go alt>Join the game · get 500 🪙</Go>
    </form>
  );
}

export function RegisterForm({ next = '/fantasy' }) {
  const [tab, setTab] = useState('gzm');
  return (
    <div>
      <div className="fx-tabs2">
        <button type="button" className={tab === 'gzm' ? 'on' : ''} onClick={() => setTab('gzm')}>✅ GZM player<small>I have a GZM ID</small></button>
        <button type="button" className={tab === 'guest' ? 'on' : ''} onClick={() => setTab('guest')}>🙋 Guest<small>I do not have an ID</small></button>
      </div>
      {tab === 'gzm' ? <GzmForm next={next} /> : <GuestForm next={next} />}
      <p className="muted" style={{ textAlign: 'center' }}>Already have an account? <Link href={`/fantasy/login${next !== '/fantasy' ? `?next=${next}` : ''}`}>Log in</Link></p>
    </div>
  );
}

export function LoginForm({ next = '/fantasy' }) {
  const [st, act] = useFormState(fantasyLogin, null);
  return (
    <div>
      <form action={act} className="fx-box p fx-form">
        <input type="hidden" name="next" value={next} />
        <h3>🔐 Log in</h3>
        <Err s={st} />
        <label>Gamer tag, GZM ID, email or mobile</label>
        <input name="id" required maxLength={80} autoComplete="username" autoCapitalize="none" />
        <label>Your PIN</label>
        <input name="pin" type="password" inputMode="numeric" pattern="[0-9]{4,6}" minLength={4} maxLength={6} required placeholder="••••" autoComplete="current-password" />
        <Go alt>Log in</Go>
      </form>
      <p className="muted" style={{ textAlign: 'center' }}>New here? <Link href={`/fantasy/register${next !== '/fantasy' ? `?next=${next}` : ''}`}>Register free</Link></p>
    </div>
  );
}
