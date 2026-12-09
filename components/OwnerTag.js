import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

// Permanent owner stamp in the footer. The name links to the owner's player profile.
// If you know the exact Ground Zero ID, put it here (example: 'GZM0001'). Leave empty to find him by name.
const OWNER_CODE = '';
const OWNER_NAME = 'Abhilash';

async function ownerHref() {
  try {
    const sb = supabaseServer();
    if (OWNER_CODE) return `/players/${OWNER_CODE.toUpperCase()}`;
    const { data } = await sb.from('players').select('player_code').ilike('full_name', `${OWNER_NAME}%`).order('player_code').limit(1);
    if (data && data[0]) return `/players/${data[0].player_code}`;
  } catch {}
  return '/about';
}

export default async function OwnerTag() {
  const href = await ownerHref();
  return (
    <div className="ot-wrap">
      <style>{CSS}</style>
      <div className="ot">
        <img className="ot-logo" src="/logo.jpg" alt="Ground Zero Muri" />
        <div className="ot-txt">
          <span className="ot-k">Website owner · Founder</span>
          <Link href={href} className="ot-name" aria-label={`${OWNER_NAME}, owner of Ground Zero Muri. Open profile`}>{OWNER_NAME.toUpperCase()}</Link>
        </div>
        <span className="ot-star" aria-hidden="true">★</span>
      </div>
    </div>
  );
}

const CSS = `
.ot-wrap{display:flex;justify-content:center;margin:1.4rem 0 0}
.ot{position:relative;display:flex;align-items:center;gap:.7rem;padding:.55rem 1.1rem .55rem .6rem;border-radius:12px;transform:rotate(-1.2deg);
  background:
   repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 1px,transparent 1px 3px),
   repeating-linear-gradient(-45deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px),
   linear-gradient(160deg,#35588a,#1f3a63 60%,#18304f);
  box-shadow:0 0 0 1px #0b1b33,0 6px 18px rgba(0,0,0,.55),0 0 22px rgba(255,106,0,.28),inset 0 1px 0 rgba(255,255,255,.18);overflow:hidden}
.ot::before{content:"";position:absolute;inset:4px;border:2px dashed #ffb347;border-radius:9px;opacity:.9;pointer-events:none}
.ot::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.22),transparent);transform:skewX(-18deg);animation:otshine 5s ease-in-out infinite}
@keyframes otshine{0%,60%{left:-60%}100%{left:130%}}
.ot-logo{width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid #ffb347;background:#000;position:relative;z-index:1;margin-left:.2rem}
.ot-txt{display:flex;flex-direction:column;position:relative;z-index:1;line-height:1.1}
.ot-k{font-size:.62rem;letter-spacing:.14em;text-transform:uppercase;color:#cfe0ff;opacity:.9}
.foot a.ot-name{display:inline-block;padding:0;font-family:var(--font-head),Impact,sans-serif;font-size:1.55rem;letter-spacing:.06em;color:#fff;text-shadow:0 2px 0 #0b1b33,0 0 12px rgba(255,179,71,.55)}
.foot a.ot-name:hover{color:#ffb347}
.ot-star{position:relative;z-index:1;color:#ffb347;font-size:1.1rem;text-shadow:0 0 10px rgba(255,179,71,.8)}
@media (prefers-reduced-motion:reduce){.ot::after{animation:none}}
`;
