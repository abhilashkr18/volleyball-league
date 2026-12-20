'use client';
import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { volAdminPin } from '@/app/admin/volunteers-actions';

function Go({ children, alt }) {
  const { pending } = useFormStatus();
  return <button className={`vl-btn${alt ? ' alt' : ''}`} style={{ width: 'auto', padding: '.6rem 1rem' }} disabled={pending}>{pending ? 'Please wait…' : children}</button>;
}

// Gives or resets a PIN. Empty box = a random PIN. The PIN is shown once.
export function PinBox({ id, kind, name, reset }) {
  const [st, act] = useFormState(volAdminPin, null);
  const need = kind === 'VP' ? 12 : 10;
  const [copied, setCopied] = useState(false);
  async function copy() { try { await navigator.clipboard.writeText(st.pin); setCopied(true); } catch {} }
  return (
    <form action={act} className="vl-form" style={{ marginTop: '.5rem' }}>
      <input type="hidden" name="id" value={id} />
      {st && st.ok ? (
        <div className="vl-msg">
          PIN for {name}: <span className="vl-id" style={{ display: 'block', letterSpacing: '.15em' }}>{st.pin}</span>
          Tell it to the volunteer now. It is not shown again.
          <div style={{ marginTop: '.5rem' }}><button type="button" className="vl-btn line" style={{ width: 'auto', padding: '.4rem .9rem' }} onClick={copy}>{copied ? 'Copied ✔' : 'Copy PIN'}</button></div>
        </div>
      ) : null}
      {st && st.error ? <div className="vl-msg bad">{st.error === 'pin_len' ? `The PIN must be exactly ${need} digits.` : 'Could not save. Try again.'}</div> : null}
      <label>{reset ? 'New PIN' : 'PIN'} <small>(leave empty for a random {need} digit PIN, or type your own {need} digits)</small></label>
      <input type="text" name="pin" inputMode="numeric" maxLength={need} placeholder={'•'.repeat(need)} autoComplete="off" />
      <Go alt={!reset}>{reset ? 'Reset PIN' : '✔ Approve and give PIN'}</Go>
    </form>
  );
}

// Asks "are you sure" before a risky button.
export function Sure({ text, children, className }) {
  return <button className={className} onClick={(e) => { if (!window.confirm(text)) e.preventDefault(); }}>{children}</button>;
}
