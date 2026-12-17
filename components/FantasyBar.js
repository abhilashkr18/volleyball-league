import Link from 'next/link';

// Round picture: the real photo for GZM players, an emoji for everybody else.
export function Avatar({ u, size = 40 }) {
  const initial = u && u.name ? String(u.name).trim().charAt(0).toUpperCase() : '?';
  return (
    <span className="fx-av" style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }}>
      {u && u.photo ? <img src={u.photo} alt="" /> : u && u.avatar ? u.avatar : initial}
    </span>
  );
}

// Top bar of every Fantasy page: coins and profile picture on the right.
export default function FantasyBar({ me }) {
  return (
    <div className="fx-bar">
      <Link href="/fantasy" className="fx-brand">🎯 <b>Fantasy</b></Link>
      <div className="fx-bar-r">
        {me ? (
          <>
            <Link href="/fantasy/me" className="fx-coin" title="My coins">🪙 <b>{me.coins}</b></Link>
            <Link href="/fantasy/me" className="fx-me" title="My profile"><span className="fx-me-n">{me.name}</span><Avatar u={me} size={44} /></Link>
          </>
        ) : (
          <>
            <Link href="/fantasy/login" className="fx-bar-btn">Login</Link>
            <Link href="/fantasy/register" className="fx-bar-btn hot">Register</Link>
          </>
        )}
      </div>
    </div>
  );
}
