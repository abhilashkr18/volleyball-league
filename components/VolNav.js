'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

// Small profile icon next to Home. It shows up once this phone has registered or logged in as a volunteer.
// Tapping it opens the profile (or the login page if the session ended).
export default function VolNav() {
  const [v, setV] = useState(null);
  useEffect(() => {
    try {
      const m = document.cookie.match(/(?:^|;\s*)gz_volcode=([^;]+)/);
      const code = m ? decodeURIComponent(m[1]).toUpperCase() : '';
      if (!/^(V|VP)-\d{3,6}$/.test(code)) return;
      let pic = '';
      try { const s = JSON.parse(localStorage.getItem('gzVolPic') || 'null'); if (s && s.code === code && typeof s.pic === 'string' && s.pic.startsWith('data:image/')) pic = s.pic; } catch {}
      setV({ code, plus: code.startsWith('VP'), pic });
    } catch {}
  }, []);
  if (!v) return null;
  return (
    <>
    <style>{`
.menu a.gzvn.gzvn{order:-2;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:.05rem .3rem;margin:0;line-height:1;text-decoration:none;flex:0 0 auto;background:none;border:0;border-radius:12px;box-shadow:none;transform:none;animation:none;color:inherit;font-size:1rem}
.menu a.gzvn.gzvn:hover,.menu a.gzvn.gzvn:active{background:none;transform:none;box-shadow:none;color:inherit}
.menu a.gzvn.gzvn:before{content:none}
.gzvn-ic{width:30px;height:30px;border-radius:50%;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;font-size:16px;background:#0f172a;border:2px solid #38bdf8;box-shadow:0 0 10px rgba(56,189,248,.7);animation:gzvnp 2.2s ease-in-out infinite}
.gzvn-ic.p{border-color:#f472b6;box-shadow:0 0 10px rgba(244,114,182,.7)}
.gzvn-ic img{width:100%;height:100%;object-fit:cover;display:block}
.gzvn-t{font-weight:900;font-style:italic;font-size:.62rem;letter-spacing:.06em;color:#7dd3fc}
.gzvn-t.p{color:#f9a8d4}
.gzvn-t small{font-size:.8em;margin-left:1px}
@keyframes gzvnp{50%{filter:brightness(1.3)}}
      `}</style>
    <Link href="/volunteer" className="gzvn" aria-label={`Volunteer profile ${v.code}`} title={`Volunteer ${v.code}`}>
      <span className={`gzvn-ic${v.plus ? ' p' : ''}`}>{v.pic ? <img src={v.pic} alt="" /> : '👤'}</span>
      <span className={`gzvn-t${v.plus ? ' p' : ''}`}>V{v.plus ? <small>+</small> : null}</span>
    </Link>
    </>
  );
}
