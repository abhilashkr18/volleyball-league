import Link from 'next/link';
import Tilt from '@/components/Tilt';

export const metadata = { title: 'GZ Arena | Ground Zero Muri' };

// Flip "ready" to true as each game goes live.
const GAMES = [
  { href: '/arena/packs', ready: true, i: '🎁', t: 'Card Packs', d: 'Roz ek free pack kholo. Dost-players ke Bronze, Silver, Gold aur Icon cards collect karo.', c: '#c77dff', c2: '#38BDF8' },
  { href: '/arena/characters', ready: true, i: '🎭', t: 'Character Packs', d: 'Roz free pack kholo aur Marvel, GoT, Dark ke 200+ characters collect karo. Mythic nikalo!', c: '#FF3D00', c2: '#FFD54A' },
  { href: '/arena/roast', ready: true, i: '🔥', t: 'Roast & Toast', d: 'Stats se Hinglish roast ya toast card. Dosto ko tag karo.', c: '#FF6A00', c2: '#FF3B6B' },
  { href: '/arena/guess', ready: true, i: '🕵️', t: 'Guess The Player', d: 'Clues dekho aur pehchano ye kaun hai. Kam clue, zyada points.', c: '#38BDF8', c2: '#22E58B' },
  { href: '/arena/time-machine', ready: true, i: '⏳', t: 'Time Machine', d: '2005 se aaj tak, Ground Zero ki poori kahani cinematic scroll mein.', c: '#F5B820', c2: '#FF6A00' },
];

const CSS = `
.ar{--v:#c77dff}
.ar-hero{position:relative;overflow:hidden;text-align:center;padding:2.8rem 1rem 2.3rem;border-radius:28px;margin-bottom:1.4rem;border:2px solid rgba(199,125,255,.6);border-bottom:6px solid #4b1fa3;background:radial-gradient(circle at 12% 0,rgba(199,125,255,.45),transparent 50%),radial-gradient(circle at 92% 100%,rgba(56,189,248,.35),transparent 50%),linear-gradient(115deg,transparent 60%,rgba(245,184,32,.2) 60% 63%,transparent 63% 66%,rgba(199,125,255,.2) 66% 68%,transparent 68%),#09061a;box-shadow:0 24px 50px -16px rgba(0,0,0,.85),0 0 40px rgba(199,125,255,.25)}
.ar-hero:after{content:"🎮";position:absolute;right:4%;top:6%;font-size:7rem;opacity:.12;transform:rotate(12deg)}
.ar-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.6rem;transform:rotate(-3deg);display:inline-block}
.ar-hero h1{font-size:clamp(3rem,13vw,5.6rem);line-height:.92;margin:.2rem 0;font-style:italic;color:#fff;background:none;-webkit-text-fill-color:#fff;text-shadow:1px 1px 0 #f1e3ff,2px 2px 0 #d3a6ff,3px 3px 0 #a25ef0,4px 4px 0 #6b2bd9,5px 5px 0 #3a1585,6px 14px 22px rgba(0,0,0,.7)}
.ar-hero p{margin:0;color:#cfc4ee}
.ar-grid{display:grid;gap:1.1rem;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));perspective:1100px}
.ar-card{position:relative;overflow:hidden;display:block;padding:1.5rem 1.3rem 1.2rem 1.6rem;border-radius:24px;color:inherit;text-decoration:none;border:1.5px solid color-mix(in srgb,var(--a) 65%,transparent);border-bottom:7px solid color-mix(in srgb,var(--a) 70%,#000);background:linear-gradient(160deg,color-mix(in srgb,var(--a) 30%,#131317),#09090B 70%);box-shadow:0 22px 36px -14px rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.25) inset;min-height:210px}
.ar-card:before{content:"";position:absolute;left:0;top:0;bottom:0;width:9px;background:linear-gradient(180deg,var(--a),var(--b))}
.ar-card:hover{border-color:var(--a);box-shadow:0 18px 48px color-mix(in srgb,var(--a) 45%,transparent)}
.ar-big{position:absolute;right:-6px;top:-14px;font-size:8rem;opacity:.16;transform:rotate(10deg)}
.ar-ic{font-size:3rem;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6));transform:translateZ(40px)}
.ar-card h3{font-size:2.3rem;margin:.3rem 0 .4rem;color:#fff;font-style:italic;text-shadow:0 4px 0 rgba(0,0,0,.55);transform:translateZ(30px)}
.ar-card p{color:#c8c8d6;margin:0 0 .9rem;line-height:1.4}
.ar-go{display:flex;justify-content:space-between;font-family:var(--font-head),Impact,sans-serif;font-size:1.15rem;letter-spacing:.08em;text-transform:uppercase;color:var(--a)}
.ar-soon{opacity:.55;pointer-events:none;filter:grayscale(.4)}
.ar-tag{position:absolute;right:14px;top:14px;z-index:3;padding:.2rem .7rem;border-radius:99px;font-weight:900;font-size:.7rem;letter-spacing:.15em;background:#fff;color:#111}
`;

export default function Arena() {
  return (
    <main className="wrap ar">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="ar-hero">
        <div className="ar-script">Khelo, jeeto, hasao</div>
        <h1>GZ Arena</h1>
        <p>Ground Zero ke fun games, ek hi jagah</p>
      </section>
      <div className="ar-grid">
        {GAMES.map((g) => {
          const card = (
            <Link href={g.href} className={`ar-card ${g.ready ? '' : 'ar-soon'}`} style={{ '--a': g.c, '--b': g.c2 }}>
              <div className="ar-big">{g.i}</div>
              {!g.ready && <span className="ar-tag">COMING SOON</span>}
              <div className="ar-ic">{g.i}</div>
              <h3>{g.t}</h3>
              <p>{g.d}</p>
              <div className="ar-go"><span>{g.ready ? 'Play now' : 'Soon'}</span><span>→</span></div>
            </Link>
          );
          return g.ready ? <Tilt key={g.href} max={9}>{card}</Tilt> : <div key={g.href}>{card}</div>;
        })}
      </div>
    </main>
  );
}
