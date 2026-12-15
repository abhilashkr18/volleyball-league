'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { makeQr } from '@/lib/qrPosterCode';

const THEMES = {
  neon: { name: '🌈 Neon Night', bg1: '#0b1230', bg2: '#04060f', acc: '#22d3ee', acc2: '#f472b6', text: '#ffffff', muted: '#9fb3d9', frame: ['#22d3ee', '#a855f7', '#f472b6', '#facc15', '#22d3ee'] },
  orange: { name: '🔥 Ground Orange', bg1: '#2a1204', bg2: '#070707', acc: '#ff6a00', acc2: '#ffb36b', text: '#ffffff', muted: '#d8b090', frame: ['#ff6a00', '#ffb36b', '#ff6a00', '#ffb36b', '#ff6a00'] },
  gold: { name: '🥇 Gold Classic', bg1: '#17120a', bg2: '#050505', acc: '#f5c451', acc2: '#fff1b8', text: '#ffffff', muted: '#c9b27a', frame: ['#f5c451', '#a8741a', '#fff1b8', '#a8741a', '#f5c451'] },
};
const KINDS = [
  { k: 'match', label: '🔴 Live match', head: 'SCAN FOR LIVE SCORE' },
  { k: 'team', label: '🛡 Team page', head: 'MEET THE TEAM' },
  { k: 'comp', label: '🏆 League / tournament', head: 'SCAN FOR THE LEAGUE' },
  { k: 'register', label: '📝 Register / join', head: 'REGISTER NOW' },
  { k: 'home', label: '🏠 Website home', head: 'SCAN TO VISIT' },
  { k: 'custom', label: '🔗 Any page', head: 'SCAN ME' },
];
const W = 1500, H = 2121;

function fit(ctx, text, fam, start, min, maxW) { let s = start; for (; s > min; s -= 4) { ctx.font = `${s}px ${fam}`; if (ctx.measureText(text).width <= maxW) break; } return s; }
function grad(ctx, x0, y0, x1, y1, cols) { const g = ctx.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); return g; }
function cover(ctx, img, cx, cy, r) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); const sc = Math.max((r * 2) / img.width, (r * 2) / img.height); ctx.drawImage(img, cx - (img.width * sc) / 2, cy - (img.height * sc) / 2, img.width * sc, img.height * sc); ctx.restore(); }

function contain(ctx, img, cx, cy, r) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#000'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); const sc = Math.min((r * 1.96) / img.width, (r * 1.96) / img.height); ctx.drawImage(img, cx - (img.width * sc) / 2, cy - (img.height * sc) / 2, img.width * sc, img.height * sc); ctx.restore(); }

function drawPoster(canvas, d, logo, fonts) {
  const T = THEMES[d.theme] || THEMES.neon;
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  const bg = ctx.createRadialGradient(W / 2, H * 0.35, 120, W / 2, H / 2, H * 0.8);
  bg.addColorStop(0, T.bg1); bg.addColorStop(1, T.bg2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.05; ctx.strokeStyle = T.acc; ctx.lineWidth = 2;
  for (let i = -H; i < W; i += 46) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke(); }
  ctx.restore();
  const fr = grad(ctx, 0, 0, W, H, T.frame);
  ctx.save(); ctx.shadowColor = T.acc; ctx.shadowBlur = 30; ctx.strokeStyle = fr; ctx.lineWidth = 14; ctx.strokeRect(44, 44, W - 88, H - 88); ctx.restore();
  ctx.strokeStyle = fr; ctx.lineWidth = 3; ctx.strokeRect(76, 76, W - 152, H - 152);

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const CX = W / 2;
  // logo
  ctx.save(); ctx.shadowColor = T.acc2; ctx.shadowBlur = 28; ctx.lineWidth = 12; ctx.strokeStyle = T.acc; ctx.beginPath(); ctx.arc(CX, 250, 118, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  if (logo) contain(ctx, logo, CX, 250, 106);
  ctx.fillStyle = T.acc; ctx.font = `74px ${fonts.head}`; ctx.letterSpacing = '12px'; ctx.fillText('GROUND ZERO MURI', CX, 450);
  ctx.fillStyle = T.muted; ctx.font = `600 28px ${fonts.body}`; ctx.letterSpacing = '9px'; ctx.fillText('KASIGODA GROUND · MURI, JHARKHAND', CX, 500); ctx.letterSpacing = '0px';
  // headline
  const head = (d.head || '').toUpperCase();
  const hs = fit(ctx, head, fonts.head, 210, 70, 1260);
  ctx.save(); ctx.shadowColor = T.acc; ctx.shadowBlur = 40; ctx.font = `${hs}px ${fonts.head}`; ctx.fillStyle = grad(ctx, 0, 560, 0, 560 + hs, [T.acc2, T.acc]); const hy = 560 + hs * 0.9; ctx.fillText(head, CX, hy); ctx.restore();
  // sub
  let y = hy + 40;
  if (d.sub) { const ss = fit(ctx, d.sub, fonts.head, 92, 40, 1260); ctx.font = `${ss}px ${fonts.head}`; ctx.fillStyle = T.text; y += ss * 0.85; ctx.fillText(d.sub, CX, y); y += 14; }
  if (d.line) { ctx.font = `600 38px ${fonts.body}`; ctx.fillStyle = T.acc2; y += 50; ctx.fillText(d.line, CX, y); }
  // QR card
  const m = d.matrix; const quiet = 4; const n = m.length + quiet * 2;
  const cardS = 880; const cardX = CX - cardS / 2; const cardY = Math.max(y + 60, 880);
  ctx.save(); ctx.shadowColor = T.acc; ctx.shadowBlur = 50; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(cardX, cardY, cardS, cardS, 44); ctx.fill(); ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = fr; ctx.beginPath(); ctx.roundRect(cardX - 18, cardY - 18, cardS + 36, cardS + 36, 58); ctx.stroke();
  const cell = Math.floor((cardS - 40) / n); const qs = cell * n; const qx = cardX + (cardS - qs) / 2; const qy = cardY + (cardS - qs) / 2;
  ctx.fillStyle = '#000';
  for (let r = 0; r < m.length; r++) for (let c = 0; c < m.length; c++) if (m[r][c]) ctx.fillRect(qx + (c + quiet) * cell, qy + (r + quiet) * cell, cell, cell);
  // below card
  let by = cardY + cardS + 100;
  ctx.fillStyle = T.text; ctx.font = `700 46px ${fonts.body}`; ctx.fillText('📱 Point your phone camera here', CX, by);
  ctx.fillStyle = T.muted; ctx.font = `600 32px ${fonts.body}`;
  const short = d.url.replace(/^https?:\/\//, '');
  ctx.fillText(short.length > 56 ? short.slice(0, 55) + '…' : short, CX, by + 62);
  ctx.fillStyle = T.acc; ctx.font = `40px ${fonts.head}`; ctx.letterSpacing = '8px';
  ctx.fillText('PLAY HARD. DREAM BIG.', CX, H - 130); ctx.letterSpacing = '0px';
}

const loadImg = (src) => new Promise((res) => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const fmtDate = (s) => { try { return new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return ''; } };

export default function QrPosterMaker({ matches, teams, comps }) {
  const [kind, setKind] = useState('match');
  const [theme, setTheme] = useState('neon');
  const [origin, setOrigin] = useState('');
  const [matchId, setMatchId] = useState(matches[0] ? matches[0].id : '');
  const [teamCode, setTeamCode] = useState(teams[0] ? teams[0].team_code : '');
  const [compId, setCompId] = useState(comps[0] ? comps[0].id : '');
  const [path, setPath] = useState('/register');
  const [head, setHead] = useState('');
  const [sub, setSub] = useState('');
  const [msg, setMsg] = useState('');
  const cv = useRef(null); const logoRef = useRef(null);
  useEffect(() => { setOrigin(window.location.origin); }, []);
  const K = KINDS.find((x) => x.k === kind);

  const info = useMemo(() => {
    if (kind === 'match') { const m = matches.find((x) => x.id === matchId); return m ? { p: `/matches/${m.id}`, sub: `${m.a} vs ${m.b}`, line: [m.comp, m.when].filter(Boolean).join(' · ') } : { p: '/', sub: '', line: '' }; }
    if (kind === 'team') { const t = teams.find((x) => x.team_code === teamCode); return t ? { p: `/teams/${t.team_code}`, sub: t.name, line: t.team_code } : { p: '/', sub: '', line: '' }; }
    if (kind === 'comp') { const c = comps.find((x) => x.id === compId); return c ? { p: `/competitions/${c.id}`, sub: c.name, line: 'Fixtures · scores · teams' } : { p: '/', sub: '', line: '' }; }
    if (kind === 'register') return { p: path || '/register', sub: 'JOIN GROUND ZERO MURI', line: 'Players, teams and volunteers welcome' };
    if (kind === 'home') return { p: '/', sub: 'GROUND ZERO MURI', line: 'Scores · players · events · archive' };
    return { p: path || '/', sub: '', line: '' };
  }, [kind, matchId, teamCode, compId, path, matches, teams, comps]);

  const url = /^https?:\/\//.test(info.p) ? info.p : `${(origin || '').replace(/\/$/, '')}${info.p.startsWith('/') ? '' : '/'}${info.p}`;
  const fileBase = `QR ${K.label.replace(/[^A-Za-z0-9 ]/g, '').trim()} ${info.sub || ''}`.replace(/[^A-Za-z0-9 ._-]/g, '').trim();

  useEffect(() => {
    let dead = false;
    (async () => {
      const fonts = { head: 'Impact, sans-serif', body: 'system-ui, sans-serif' };
      try {
        const cs = getComputedStyle(document.body); const g = (v) => (cs.getPropertyValue(v) || '').trim();
        if (g('--font-head')) fonts.head = `${g('--font-head')}, Impact, sans-serif`;
        if (g('--font-body')) fonts.body = `${g('--font-body')}, system-ui, sans-serif`;
        await Promise.race([Promise.all([document.fonts.load(`100px ${fonts.head}`), document.fonts.load(`600 30px ${fonts.body}`)]), new Promise((r) => setTimeout(r, 1500))]);
      } catch {}
      if (!logoRef.current) logoRef.current = await loadImg('/logo.jpg');
      if (dead || !cv.current) return;
      let matrix; try { matrix = makeQr(url); } catch { setMsg('This link is too long for a QR code.'); return; }
      drawPoster(cv.current, { theme, head: head || K.head, sub: sub || info.sub, line: info.line, url, matrix }, logoRef.current, fonts);
    })();
    return () => { dead = true; };
  }, [theme, head, sub, info, url, K]);

  const blob = () => new Promise((r) => cv.current.toBlob(r, 'image/png'));
  const download = async () => { const b = await blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${fileBase || 'QR poster'}.png`; document.body.appendChild(a); a.click(); a.remove(); setMsg('Saved to your downloads.'); };
  const share = async () => {
    try { const f = new File([await blob()], `${fileBase || 'QR poster'}.png`, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Ground Zero QR' }); setMsg('Shared.'); } else setMsg('Sharing is not supported here. Use Download.'); }
    catch (e) { if (e && e.name !== 'AbortError') setMsg('Could not share. Try Download.'); }
  };
  const print = async () => {
    const u = URL.createObjectURL(await blob()); const w = window.open('', '_blank');
    if (!w) { setMsg('Allow pop-ups to print.'); return; }
    w.document.write(`<!doctype html><title>QR poster</title><style>@page{size:A4;margin:0}html,body{margin:0;background:#000}img{width:100vw;height:auto;display:block}</style><img src="${u}" onload="setTimeout(()=>print(),300)">`); w.document.close();
  };
  const copy = async () => { try { await navigator.clipboard.writeText(url); setMsg('Link copied.'); } catch { setMsg(url); } };

  const box = { padding: '.9rem', borderRadius: 16, border: '1px solid rgba(255,255,255,.14)', background: 'rgba(8,12,22,.6)', marginBottom: '1rem' };
  return (
    <div>
      <div style={box}>
        <div className="row">
          <div><label>What should the QR open?</label><select value={kind} onChange={(e) => { setKind(e.target.value); setHead(''); setSub(''); }}>{KINDS.map((x) => <option key={x.k} value={x.k}>{x.label}</option>)}</select></div>
          <div><label>Style</label><select value={theme} onChange={(e) => setTheme(e.target.value)}>{Object.entries(THEMES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select></div>
        </div>
        {kind === 'match' && <div><label>Match</label><select value={matchId} onChange={(e) => setMatchId(e.target.value)}>{matches.map((m) => <option key={m.id} value={m.id}>{m.live ? '🔴 ' : ''}{m.a} vs {m.b}{m.when ? ` · ${m.when}` : ''}</option>)}</select></div>}
        {kind === 'team' && <div><label>Team</label><select value={teamCode} onChange={(e) => setTeamCode(e.target.value)}>{teams.map((t) => <option key={t.team_code} value={t.team_code}>{t.name} ({t.team_code})</option>)}</select></div>}
        {kind === 'comp' && <div><label>League or tournament</label><select value={compId} onChange={(e) => setCompId(e.target.value)}>{comps.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>}
        {(kind === 'register' || kind === 'custom') && <div><label>{kind === 'register' ? 'Registration page link' : 'Page link'}</label><input value={path} onChange={(e) => setPath(e.target.value)} placeholder="/register" /><p className="muted" style={{ margin: '.3rem 0 0' }}>Write the part after your website name, like /register. A full https link also works.</p></div>}
        <div className="row">
          <div><label>Big heading (optional)</label><input value={head} onChange={(e) => setHead(e.target.value)} placeholder={K.head} maxLength={32} /></div>
          <div><label>Second line (optional)</label><input value={sub} onChange={(e) => setSub(e.target.value)} placeholder={info.sub} maxLength={48} /></div>
        </div>
        <div><label>Website address used in the QR</label><input value={origin} onChange={(e) => setOrigin(e.target.value)} /><p className="muted" style={{ margin: '.3rem 0 0' }}>Opens: {url}</p></div>
      </div>
      <div style={{ ...box, padding: '.6rem' }}>
        <canvas ref={cv} style={{ width: '100%', maxWidth: 520, height: 'auto', display: 'block', margin: '0 auto', borderRadius: 10, aspectRatio: `${W} / ${H}` }} />
        <p style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', margin: '.8rem 0 0' }}>
          <button type="button" onClick={download}>⬇ Download poster</button>
          <button type="button" className="btn-line" onClick={share}>📤 Share</button>
          <button type="button" className="btn-line" onClick={print}>🖨 Print / PDF</button>
          <button type="button" className="btn-line" onClick={copy}>🔗 Copy link</button>
        </p>
        {msg && <p className="muted" style={{ margin: '.5rem 0 0' }}>{msg}</p>}
      </div>
    </div>
  );
}
