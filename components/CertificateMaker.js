'use client';
import { useEffect, useMemo, useRef, useState } from 'react';

// ---------- certificate types ----------
const TYPES = [
  { k: 'potm', label: 'Player of the Match', title: 'PLAYER OF THE MATCH', pre: 'CERTIFICATE OF EXCELLENCE', cite: 'For an outstanding, match-winning performance on the ground.' },
  { k: 'pot', label: 'Player of the Tournament', title: 'PLAYER OF THE TOURNAMENT', pre: 'CERTIFICATE OF EXCELLENCE', cite: 'For being the standout player of the entire tournament.' },
  { k: 'champ', label: 'Champion Team', title: 'CHAMPIONS', pre: 'CERTIFICATE OF VICTORY', cite: 'For winning the title with courage, teamwork and spirit.', team: true },
  { k: 'runner', label: 'Runner-Up Team', title: 'RUNNERS-UP', pre: 'CERTIFICATE OF ACHIEVEMENT', cite: 'For a brave fight all the way to the final.', team: true },
  { k: 'bat', label: 'Best Batter', title: 'BEST BATTER', pre: 'CERTIFICATE OF ACHIEVEMENT', cite: 'For the most runs and the finest batting of the season.' },
  { k: 'bowl', label: 'Best Bowler', title: 'BEST BOWLER', pre: 'CERTIFICATE OF ACHIEVEMENT', cite: 'For the most wickets and the deadliest bowling of the season.' },
  { k: 'attack', label: 'Best Attacker', title: 'BEST ATTACKER', pre: 'CERTIFICATE OF ACHIEVEMENT', cite: 'For power, precision and the most kills at the net.' },
  { k: 'set', label: 'Best Setter', title: 'BEST SETTER', pre: 'CERTIFICATE OF ACHIEVEMENT', cite: 'For running the team with vision and perfect sets.' },
  { k: 'lib', label: 'Best Libero', title: 'BEST LIBERO', pre: 'CERTIFICATE OF ACHIEVEMENT', cite: 'For unbeatable defence and saving the impossible.' },
  { k: 'goal', label: 'Golden Boot / Best Striker', title: 'GOLDEN BOOT', pre: 'CERTIFICATE OF ACHIEVEMENT', cite: 'For the most goals and the sharpest finishing.' },
  { k: 'part', label: 'Participation', title: 'PARTICIPATION', pre: 'CERTIFICATE OF', cite: 'For taking part with great spirit and sportsmanship.' },
  { k: 'thanks', label: 'Appreciation', title: 'APPRECIATION', pre: 'CERTIFICATE OF', cite: 'With thanks for the support and hard work for the ground.' },
  { k: 'custom', label: 'Custom title', title: 'ACHIEVEMENT', pre: 'CERTIFICATE OF', cite: '' },
];

const THEMES = {
  gold: { name: '🥇 Gold Classic', bg1: '#17120a', bg2: '#050505', acc: '#f5c451', acc2: '#fff1b8', text: '#ffffff', muted: '#c9b27a', frame: ['#f5c451', '#a8741a', '#fff1b8', '#a8741a', '#f5c451'], glow: false },
  neon: { name: '🌈 Neon Night', bg1: '#0b1230', bg2: '#04060f', acc: '#22d3ee', acc2: '#f472b6', text: '#ffffff', muted: '#9fb3d9', frame: ['#22d3ee', '#a855f7', '#f472b6', '#facc15', '#22d3ee'], glow: true },
  orange: { name: '🔥 Ground Orange', bg1: '#2a1204', bg2: '#070707', acc: '#ff6a00', acc2: '#ffb36b', text: '#ffffff', muted: '#d8b090', frame: ['#ff6a00', '#ffb36b', '#ff6a00', '#ffb36b', '#ff6a00'], glow: true },
};

const W = 2000, H = 1414;

function wrap(ctx, text, maxW, maxLines) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { const keep = lines.slice(0, maxLines); keep[maxLines - 1] = keep[maxLines - 1].replace(/\s+\S*$/, '') + '…'; return keep; }
  return lines;
}
function fit(ctx, text, fam, start, min, maxW, weight = '') {
  let s = start;
  for (; s > min; s -= 4) { ctx.font = `${weight} ${s}px ${fam}`.trim(); if (ctx.measureText(text).width <= maxW) break; }
  return s;
}
function cover(ctx, img, cx, cy, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sc = Math.max((r * 2) / img.width, (r * 2) / img.height);
  const w = img.width * sc, h = img.height * sc;
  ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h); ctx.restore();
}
function contain(ctx, img, cx, cy, r) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#000'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); const sc = Math.min((r * 1.96) / img.width, (r * 1.96) / img.height); ctx.drawImage(img, cx - (img.width * sc) / 2, cy - (img.height * sc) / 2, img.width * sc, img.height * sc); ctx.restore(); }
function grad(ctx, x0, y0, x1, y1, cols) { const g = ctx.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); return g; }

export function drawCertificate(canvas, d, imgs, fonts) {
  const T = THEMES[d.theme] || THEMES.gold;
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  const head = fonts.head, script = fonts.script, body = fonts.body;
  const bg = ctx.createRadialGradient(W * 0.3, H * 0.4, 100, W / 2, H / 2, W * 0.75);
  bg.addColorStop(0, T.bg1); bg.addColorStop(1, T.bg2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // faint diagonal pattern
  ctx.save(); ctx.globalAlpha = 0.05; ctx.strokeStyle = T.acc; ctx.lineWidth = 2;
  for (let i = -H; i < W; i += 46) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke(); }
  ctx.restore();
  // frame
  const fr = grad(ctx, 0, 0, W, H, T.frame);
  ctx.save();
  if (T.glow) { ctx.shadowColor = T.acc; ctx.shadowBlur = 28; }
  ctx.strokeStyle = fr; ctx.lineWidth = 14; ctx.strokeRect(46, 46, W - 92, H - 92);
  ctx.restore();
  ctx.strokeStyle = fr; ctx.lineWidth = 3; ctx.strokeRect(78, 78, W - 156, H - 156);
  ctx.fillStyle = fr;
  [[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill(); });

  const LX = 400, LY = 700, LR = 230; // left column ring
  const hasPhoto = !!imgs.photo;
  // ring
  ctx.save();
  if (T.glow) { ctx.shadowColor = T.acc2; ctx.shadowBlur = 30; }
  ctx.lineWidth = 16; ctx.strokeStyle = grad(ctx, LX - LR, LY - LR, LX + LR, LY + LR, [T.acc, T.acc2, T.acc]);
  ctx.beginPath(); ctx.arc(LX, LY, LR + 18, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  if (hasPhoto) cover(ctx, imgs.photo, LX, LY, LR);
  else if (imgs.logo) contain(ctx, imgs.logo, LX, LY, LR);
  else { ctx.fillStyle = T.acc; ctx.beginPath(); ctx.arc(LX, LY, LR, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#000'; ctx.font = `200px ${head}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((d.name || '?')[0].toUpperCase(), LX, LY + 8); }
  // small logo badge when a photo is shown
  if (hasPhoto && imgs.logo) { contain(ctx, imgs.logo, LX + 160, LY + 175, 62); ctx.lineWidth = 6; ctx.strokeStyle = T.acc; ctx.beginPath(); ctx.arc(LX + 160, LY + 175, 64, 0, Math.PI * 2); ctx.stroke(); }
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
  if (d.code) {
    ctx.font = `34px ${head}`; const tw = ctx.measureText(d.code).width + 60;
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.strokeStyle = T.acc; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(LX - tw / 2, 1010, tw, 62, 31); ctx.fill(); ctx.stroke();
    ctx.fillStyle = T.acc2; ctx.fillText(d.code, LX, 1054);
  }
  if (d.sport) { ctx.fillStyle = T.muted; ctx.font = `600 30px ${body}`; ctx.fillText(d.sport.toUpperCase(), LX, d.code ? 1120 : 1040); }

  // right column
  const CX = 1290, CW = 1130;
  ctx.fillStyle = T.acc; ctx.font = `62px ${head}`; ctx.letterSpacing = '10px';
  ctx.fillText('GROUND ZERO MURI', CX, 210);
  ctx.fillStyle = T.muted; ctx.font = `600 26px ${body}`; ctx.letterSpacing = '8px';
  ctx.fillText('KASIGODA GROUND · MURI, JHARKHAND', CX, 262);
  ctx.letterSpacing = '12px'; ctx.fillStyle = T.text; ctx.font = `600 38px ${body}`;
  ctx.fillText(d.pre || 'CERTIFICATE OF', CX, 380);
  ctx.letterSpacing = '0px';
  const title = (d.title || '').toUpperCase();
  const ts = fit(ctx, title, head, 190, 70, CW);
  ctx.save();
  if (T.glow) { ctx.shadowColor = T.acc; ctx.shadowBlur = 36; }
  ctx.font = `${ts}px ${head}`;
  ctx.fillStyle = grad(ctx, 0, 440, 0, 440 + ts, [T.acc2, T.acc]);
  ctx.fillText(title, CX, 380 + 40 + ts * 0.82);
  ctx.restore();
  const ty = 380 + 40 + ts * 0.82;
  // divider
  const dy = ty + 50;
  ctx.strokeStyle = T.acc; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(CX - 330, dy); ctx.lineTo(CX - 40, dy); ctx.moveTo(CX + 40, dy); ctx.lineTo(CX + 330, dy); ctx.stroke();
  ctx.fillStyle = T.acc; ctx.save(); ctx.translate(CX, dy); ctx.rotate(Math.PI / 4); ctx.fillRect(-12, -12, 24, 24); ctx.restore();
  ctx.fillStyle = T.muted; ctx.font = `600 32px ${body}`; ctx.letterSpacing = '9px';
  ctx.fillText('PROUDLY PRESENTED TO', CX, dy + 70); ctx.letterSpacing = '0px';
  // name
  const name = d.name || 'Player Name';
  const ns = fit(ctx, name, script, 150, 56, CW);
  ctx.save();
  if (T.glow) { ctx.shadowColor = T.acc2; ctx.shadowBlur = 26; }
  ctx.font = `${ns}px ${script}`; ctx.fillStyle = T.text;
  const ny = dy + 70 + 40 + ns * 0.85;
  ctx.fillText(name, CX, ny); ctx.restore();
  ctx.strokeStyle = grad(ctx, CX - CW / 2, 0, CX + CW / 2, 0, [T.acc + '00', T.acc, T.acc + '00']); ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(CX - CW / 2, ny + 24); ctx.lineTo(CX + CW / 2, ny + 24); ctx.stroke();
  // citation
  ctx.fillStyle = T.text; ctx.font = `500 38px ${body}`;
  const lines = wrap(ctx, d.cite, CW - 60, 3);
  let cy = ny + 24 + 62;
  lines.forEach((l) => { ctx.fillText(l, CX, cy); cy += 52; });
  // event + date
  const ev = [d.event, d.date ? new Date(d.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : ''].filter(Boolean).join('  ·  ');
  if (ev) { ctx.fillStyle = T.acc2; ctx.font = `700 36px ${body}`; ctx.fillText(ev, CX, cy + 18); }
  // signatures
  const sy = 1205;
  const sig = (x, n, role) => {
    if (!n) return;
    ctx.strokeStyle = T.acc; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 190, sy); ctx.lineTo(x + 190, sy); ctx.stroke();
    ctx.fillStyle = T.text; ctx.font = `54px ${script}`; ctx.fillText(n, x, sy - 14);
    ctx.fillStyle = T.muted; ctx.font = `600 24px ${body}`; ctx.letterSpacing = '3px'; ctx.fillText((role || '').toUpperCase(), x, sy + 40); ctx.letterSpacing = '0px';
  };
  const two = d.sign2 && d.sign2.trim();
  sig(two ? CX - 270 : CX, d.sign1, d.role1);
  if (two) sig(CX + 270, d.sign2, d.role2);
  // id
  ctx.fillStyle = T.muted; ctx.globalAlpha = 0.8; ctx.font = `600 22px ${body}`; ctx.letterSpacing = '4px';
  ctx.fillText(`CERTIFICATE NO. ${d.cid}`, W / 2, H - 104); ctx.letterSpacing = '0px'; ctx.globalAlpha = 1;
}

const loadImg = (src, cors) => new Promise((res) => {
  if (!src) return res(null);
  const i = new Image();
  if (cors) i.crossOrigin = 'anonymous';
  i.onload = () => res(i); i.onerror = () => res(null); i.src = src;
});
const rid = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const today = () => new Date().toISOString().slice(0, 10);

export default function CertificateMaker({ players, teams }) {
  const [type, setType] = useState('potm');
  const [theme, setTheme] = useState('gold');
  const [who, setWho] = useState('');
  const [name, setName] = useState('');
  const [sport, setSport] = useState('');
  const [event, setEvent] = useState('');
  const [date, setDate] = useState(today());
  const [cite, setCite] = useState(TYPES[0].cite);
  const [citeEdited, setCiteEdited] = useState(false);
  const [title, setTitle] = useState('');
  const [sign1, setSign1] = useState('Abhilash');
  const [role1, setRole1] = useState('Founder, Ground Zero');
  const [sign2, setSign2] = useState('');
  const [role2, setRole2] = useState('Captain');
  const [cid, setCid] = useState(() => `GZ-${new Date().getFullYear()}-${rid()}`);
  const [msg, setMsg] = useState('');
  const [photoNote, setPhotoNote] = useState('');
  const cv = useRef(null);
  const logoRef = useRef(null);
  const T = TYPES.find((t) => t.k === type);

  const pl = useMemo(() => players.find((p) => `${p.full_name} (${p.player_code})` === who) || players.find((p) => p.full_name.toLowerCase() === who.trim().toLowerCase()) || null, [who, players]);
  const tm = useMemo(() => (T.team ? teams.find((t) => t.name.toLowerCase() === who.trim().toLowerCase()) || null : null), [who, teams, T]);

  useEffect(() => { if (!citeEdited) setCite(T.cite); }, [T, citeEdited]);
  useEffect(() => { setName(T.team ? (tm ? tm.name : who) : (pl ? pl.full_name : who)); }, [who, pl, tm, T]);

  const photoUrl = T.team ? (tm && tm.logo_url) : (pl && pl.photo_url);

  useEffect(() => {
    let dead = false;
    (async () => {
      const fonts = { head: 'Impact, sans-serif', script: 'cursive', body: 'system-ui, sans-serif' };
      try {
        const cs = getComputedStyle(document.body);
        const g = (v) => (cs.getPropertyValue(v) || '').trim();
        if (g('--font-head')) fonts.head = `${g('--font-head')}, Impact, sans-serif`;
        if (g('--font-script')) fonts.script = `${g('--font-script')}, cursive`;
        if (g('--font-body')) fonts.body = `${g('--font-body')}, system-ui, sans-serif`;
        await Promise.race([Promise.all([document.fonts.load(`100px ${fonts.head}`), document.fonts.load(`100px ${fonts.script}`), document.fonts.load(`600 30px ${fonts.body}`)]), new Promise((r) => setTimeout(r, 1500))]);
      } catch {}
      if (!logoRef.current) logoRef.current = await loadImg('/logo.jpg', false);
      let photo = null; let note = '';
      if (photoUrl) { photo = await loadImg(photoUrl, true); if (!photo) note = 'Photo could not be loaded for the image (the certificate is made without it).'; }
      if (dead || !cv.current) return;
      setPhotoNote(note);
      drawCertificate(cv.current, { theme, name, code: !T.team && pl ? pl.player_code : '', sport, title: type === 'custom' ? (title || 'ACHIEVEMENT') : T.title, pre: T.pre, cite, event, date, sign1, role1, sign2, role2, cid }, { photo, logo: logoRef.current }, fonts);
    })();
    return () => { dead = true; };
  }, [theme, name, pl, sport, type, T, title, cite, event, date, sign1, role1, sign2, role2, cid, photoUrl]);

  const blob = () => new Promise((res) => cv.current.toBlob(res, 'image/png'));
  const fileName = `Certificate ${name || 'Ground Zero'} ${T.label}`.replace(/[^A-Za-z0-9 ._-]/g, '').trim() + '.png';
  const download = async () => {
    try {
      const b = await blob(); const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
      setMsg('Saved to your downloads.');
    } catch { setMsg('Could not save. This certificate has a photo the browser blocked. Try again without the photo.'); }
  };
  const share = async () => {
    try {
      const b = await blob(); const f = new File([b], fileName, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Ground Zero certificate' }); setMsg('Shared.'); }
      else setMsg('Sharing is not supported on this device. Use Download.');
    } catch (e) { if (e && e.name !== 'AbortError') setMsg('Could not share. Try Download.'); }
  };
  const print = async () => {
    try {
      const url = URL.createObjectURL(await blob());
      const w = window.open('', '_blank');
      if (!w) { setMsg('Allow pop-ups to print.'); return; }
      w.document.write(`<!doctype html><title>Certificate</title><style>@page{size:A4 landscape;margin:0}html,body{margin:0;background:#000}img{width:100vw;height:auto;display:block}</style><img src="${url}" onload="setTimeout(()=>print(),300)">`);
      w.document.close();
    } catch { setMsg('Could not open print view.'); }
  };
  const again = () => { setCid(`GZ-${new Date().getFullYear()}-${rid()}`); setMsg('New certificate number made.'); };

  const box = { padding: '.9rem', borderRadius: 16, border: '1px solid rgba(255,255,255,.14)', background: 'rgba(8,12,22,.6)', marginBottom: '1rem' };
  return (
    <div>
      <div style={box}>
        <div className="row">
          <div><label>Certificate type</label>
            <select value={type} onChange={(e) => { setType(e.target.value); setCiteEdited(false); }}>{TYPES.map((t) => <option key={t.k} value={t.k}>{t.label}</option>)}</select></div>
          <div><label>Style</label>
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>{Object.entries(THEMES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select></div>
        </div>
        {type === 'custom' && <div><label>Title (shown big)</label><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. BEST FIELDER" maxLength={40} /></div>}
        <div><label>{T.team ? 'Team name (pick or type)' : 'Player (pick or type any name)'}</label>
          <input list="cm-list" value={who} onChange={(e) => setWho(e.target.value)} placeholder={T.team ? 'Team name' : 'Start typing a name'} />
          <datalist id="cm-list">
            {T.team ? teams.map((t) => <option key={t.name} value={t.name} />) : players.map((p) => <option key={p.player_code} value={`${p.full_name} (${p.player_code})`} />)}
          </datalist>
          {!T.team && !pl && who && <p className="muted" style={{ margin: '.3rem 0 0' }}>Not in the list, so this name is used as typed (no photo).</p>}
        </div>
        <div className="row">
          <div><label>Sport (optional)</label><input value={sport} onChange={(e) => setSport(e.target.value)} placeholder="Cricket" /></div>
          <div><label>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        </div>
        <div><label>Event or match</label><input value={event} onChange={(e) => setEvent(e.target.value)} placeholder="KPL Season 5 · Final" /></div>
        <div><label>Message</label><textarea rows={3} value={cite} onChange={(e) => { setCite(e.target.value); setCiteEdited(true); }} maxLength={180} /></div>
        <div className="row">
          <div><label>Signed by</label><input value={sign1} onChange={(e) => setSign1(e.target.value)} /></div>
          <div><label>Role</label><input value={role1} onChange={(e) => setRole1(e.target.value)} /></div>
        </div>
        <div className="row">
          <div><label>Second signature (optional)</label><input value={sign2} onChange={(e) => setSign2(e.target.value)} placeholder="Leave empty for one" /></div>
          <div><label>Role</label><input value={role2} onChange={(e) => setRole2(e.target.value)} /></div>
        </div>
      </div>

      <div style={{ ...box, padding: '.6rem' }}>
        <canvas ref={cv} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, aspectRatio: `${W} / ${H}` }} />
        {photoNote && <p className="muted" style={{ margin: '.5rem 0 0' }}>{photoNote}</p>}
        <p style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', margin: '.8rem 0 0' }}>
          <button type="button" onClick={download}>⬇ Download image</button>
          <button type="button" className="btn-line" onClick={share}>📤 Share</button>
          <button type="button" className="btn-line" onClick={print}>🖨 Print / PDF</button>
          <button type="button" className="btn-line" onClick={again}>🔁 New number</button>
        </p>
        {msg && <p className="muted" style={{ margin: '.5rem 0 0' }}>{msg}</p>}
      </div>
    </div>
  );
}
