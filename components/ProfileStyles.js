const CSS = `
.pf{position:relative;min-width:0;overflow-x:clip;--g:#F5B820;--edge:rgba(245,184,32,.4)}
.pf-hero{position:relative;overflow:hidden;border:1px solid var(--edge);border-radius:22px;padding:1.6rem 1.2rem;display:flex;flex-wrap:wrap;gap:1.4rem;align-items:center;justify-content:center;background:linear-gradient(115deg,transparent 62%,rgba(245,184,32,.28) 62% 66%,transparent 66% 69%,rgba(245,184,32,.14) 69% 71%,transparent 71%),radial-gradient(circle at 20% 20%,#2A2A30,#08080A 70%)}
.pf-photo{width:200px;height:240px;object-fit:cover;object-position:top;border-radius:18px;border:2px solid var(--g);box-shadow:0 0 34px rgba(245,184,32,.35)}
.pf-initial{display:flex;align-items:center;justify-content:center;font-size:5rem;color:var(--g);background:#141418}
.pf-id{flex:1;min-width:220px;text-align:center}
.pf-id h1{margin:0;font-style:italic;text-transform:uppercase;line-height:1.05;font-size:clamp(2.4rem,10vw,4.4rem);background:linear-gradient(#fff 45%,#B9BCC4);-webkit-background-clip:text;background-clip:text;color:transparent}
.pf-code{display:inline-block;margin-top:.6rem;padding:.3rem 1.4rem;background:var(--g);color:#111;font-weight:800;transform:skewX(-12deg)}
.pf-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;width:100%}
.pf-fact{padding:.6rem;border:1px solid var(--edge);border-radius:12px;background:rgba(0,0,0,.5);text-align:center}
.pf-fact small,.pf-card small{display:block;color:#A9A9B2;font-size:.75rem}
.pf-radio{position:absolute;left:0;width:1px;height:1px;margin:0;opacity:0;pointer-events:none}
.pf-tabs{max-width:100%;padding:0 .4rem;display:flex;overflow-x:auto;gap:.4rem;margin:1.2rem 0}
.pf-tabs label{flex:1 0 auto;text-align:center;padding:.75rem 1.1rem;cursor:pointer;font-weight:800;border:1px solid var(--edge);background:#101013;transform:skewX(-10deg)}
.pf-pane{display:none}
.pf-title{margin:0 0 1rem;font-style:italic;text-transform:uppercase;border-left:6px solid var(--g);padding-left:.7rem}
.pf-box{border:1px solid var(--edge);border-radius:18px;padding:1rem;margin-bottom:1rem;background:linear-gradient(160deg,#15151A,#0A0A0C)}
.pf-box h3{margin:0 0 .8rem;color:var(--g);font-style:italic;text-transform:uppercase}
.pf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.6rem}
.pf-card{text-align:center;padding:.85rem .4rem;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:#0D0D10}
.pf-card b{display:block;font-size:1.55rem;color:var(--g)}
.pf-table{width:100%;border-collapse:collapse;text-align:right}
.pf-table th,.pf-table td{padding:.45rem .2rem;border-bottom:1px solid rgba(255,255,255,.08)}
.pf-table th:first-child,.pf-table td:first-child{text-align:left}
.pf-table th{color:var(--g)}
.pf-recent{display:flex;justify-content:space-between;gap:.5rem;padding:.55rem 0;border-bottom:1px solid rgba(255,255,255,.08);color:inherit;text-decoration:none;font-size:.9rem}
.pf-note{color:#A9A9B2;font-size:.8rem;margin:0 0 .8rem}
`;
export default function ProfileStyles({ count }) {
  const tabs = Array.from({ length: count }, (_, i) => `
#pf-tab${i}:checked~.pf-tabs label[for=pf-tab${i}]{background:var(--g);color:#111}
#pf-tab${i}:focus-visible~.pf-tabs label[for=pf-tab${i}]{outline:2px solid #fff}
#pf-tab${i}:checked~.pf-pane${i}{display:block}`).join('');
  return <style dangerouslySetInnerHTML={{ __html: CSS + tabs }} />;
}
