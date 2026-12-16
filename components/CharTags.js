import Link from 'next/link';

export const CHAR_CSS = `
.gc-box{margin-top:1rem;padding:1.1rem 1.1rem 1.2rem;border:3px solid #ffffff26;background:linear-gradient(135deg,#0a0a16,#17102b 60%,#0a0a16);
 clip-path:polygon(0 0,calc(100% - 20px) 0,100% 20px,100% 100%,20px 100%,0 calc(100% - 20px));position:relative}
.gc-box h3{margin:0 0 .8rem;font-size:1.05rem;letter-spacing:.14em;text-transform:uppercase;display:flex;gap:.6rem;align-items:center;flex-wrap:wrap}
.gc-rar{font-size:.68rem;letter-spacing:.2em;padding:.2rem .55rem;border:2px solid currentColor;font-weight:900}
.gc-row{display:grid;gap:.8rem;grid-template-columns:1.4fr 1fr 1fr}
@media(max-width:700px){.gc-row{grid-template-columns:1fr}}
.gc-b{--c1:#fff;--c2:#333;position:relative;padding:.9rem 1rem;border:3px solid var(--c1);
 background:linear-gradient(135deg,color-mix(in srgb,var(--c2) 55%,#000),#07070f 85%);
 box-shadow:0 0 20px color-mix(in srgb,var(--c1) 40%,transparent),6px 6px 0 var(--c1);
 clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%);overflow:hidden}
.gc-b:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(120deg,transparent 0 14px,#ffffff08 14px 16px);pointer-events:none}
.gc-b .e{font-size:2.3rem;line-height:1;filter:drop-shadow(0 0 10px var(--c1))}
.gc-b.big .e{font-size:3rem}
.gc-b .u{font-size:.68rem;letter-spacing:.22em;text-transform:uppercase;color:var(--c1);margin-top:.3rem;font-weight:800}
.gc-b .nm{font-size:1.25rem;font-weight:900;letter-spacing:.04em;text-transform:uppercase;text-shadow:0 0 14px var(--c1);margin-top:.1rem}
.gc-b.big .nm{font-size:1.7rem}
.gc-b .why{margin-top:.4rem;font-size:.82rem;opacity:.85}
.gc-b .man{position:absolute;top:.4rem;right:.9rem;font-size:.6rem;letter-spacing:.15em;opacity:.7}
.gc-link{display:inline-block;margin-top:.9rem}
`;

export default function CharTags({ code, data, name }) {
  const { chars, rarity } = data;
  return (
    <section className="gc-box">
      <style>{CHAR_CSS}</style>
      <h3>🎭 GZ Characters <span className="gc-rar" style={{ color: rarity.c }}>{rarity.name}</span></h3>
      <div className="gc-row">
        {chars.map((c, i) => (
          <div key={c.id} className={`gc-b${i === 0 ? ' big' : ''}`} style={{ '--c1': c.c1, '--c2': c.c2 }}>
            {c.manual && <span className="man">★ PICK</span>}
            <div className="e">{c.e}</div>
            <div className="u">{c.uni}</div>
            <div className="nm">{c.name}</div>
            <div className="why">{c.reason}</div>
          </div>
        ))}
      </div>
      <Link className="btn gc-link" href={`/players/${code}/character`}>📤 {name.split(' ')[0]} ka Character Card dekho & share karo</Link>
    </section>
  );
}
