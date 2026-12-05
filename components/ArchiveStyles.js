const CSS = `
.ar-hero{text-align:center;padding:2.2rem 1rem;border:1px solid rgba(212,168,83,.45);border-radius:22px;background:radial-gradient(circle at 50% 0,rgba(212,168,83,.2),transparent 70%),#0F0F11}
.ar-kicker{color:#D4A853;letter-spacing:.25em;font-size:.75rem;font-weight:700;text-transform:uppercase}
.ar-hero h1{margin:.4rem 0}
.ar-btns{display:flex;flex-wrap:wrap;gap:.7rem;justify-content:center;margin-top:1rem}
.ar-btn{padding:.7rem 1.2rem;border-radius:999px;border:1px solid #D4A853;color:#D4A853;text-decoration:none;font-weight:700}
.ar-btn.fill{background:#D4A853;color:#111}
.ar-note{color:var(--muted);font-size:.82rem;margin-top:1rem}
.ar-years{position:sticky;top:0;z-index:5;display:flex;gap:.5rem;overflow-x:auto;padding:.8rem 0;background:var(--bg)}
.ar-years a{flex:none;padding:.4rem 1rem;border-radius:999px;border:1px solid var(--line);color:var(--text);text-decoration:none;font-weight:700}
.ar-year{scroll-margin-top:70px;margin-top:2rem}
.ar-year h2{font-size:3rem;margin:0;color:#D4A853;border-bottom:1px solid rgba(212,168,83,.35)}
.ar-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:.9rem;margin-top:1rem}
.ar-card{display:block;padding:1rem;border-radius:16px;background:#121215;border:1px solid var(--line);color:var(--text);text-decoration:none;transition:.2s}
.ar-card:hover{border-color:#D4A853;transform:translateY(-3px)}
.ar-meta{display:flex;justify-content:space-between;color:var(--muted);font-size:.75rem;text-transform:uppercase}
.ar-score{display:flex;justify-content:space-between;margin-top:.5rem;font-size:1.15rem}
.ar-score.win{color:var(--or);font-weight:700}
.ar-res{margin-top:.6rem;padding-top:.6rem;border-top:1px dashed var(--line);font-size:.85rem}
.ar-sheet{margin-top:1.2rem;border-radius:16px;overflow:hidden;background:#F7F1E3;color:#1F2430}
.ar-head{display:flex;justify-content:space-between;padding:.8rem 1rem;background:#21374C;color:#fff;font-weight:700}
.ar-scroll{overflow-x:auto;padding:.4rem .8rem}
.ar-sheet table{width:100%;border-collapse:collapse;font-size:.85rem}
.ar-sheet th,.ar-sheet td{padding:.45rem .3rem;text-align:right;border-bottom:1px solid #E3DAC4;color:#1F2430}
.ar-sheet th:first-child,.ar-sheet td:first-child{text-align:left}
.ar-how{display:block;font-size:.72rem;color:#6B6B6B}
.ar-foot{padding:.5rem 1rem 1rem;font-size:.8rem}
.ar-nav{display:flex;justify-content:space-between;margin-top:1.4rem}
`;
export default function ArchiveStyles() { return <style dangerouslySetInnerHTML={{ __html: CSS }} />; }
