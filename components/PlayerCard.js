'use client';
import { useEffect, useRef, useState } from 'react';

// Player Card: 1080 x 1620 neon card drawn on a canvas. Cyan, pink, green, orange, blue, violet on deep navy.
const W = 1080, H = 1620;
const CYAN = '#22D3EE', PINK = '#F472B6', VIOLET = '#A855F7', INK = '#04121C', SOFT = '#8FB8D0', PALE = '#E0F2FE';
const TILE = ['#22D3EE', '#F472B6', '#4ADE80', '#FB923C', '#60A5FA', '#C084FC'];
let HEAD = 'Impact, sans-serif';
let BODY = 'Arial, sans-serif';

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function poly(x, points, fill) {
  x.beginPath();
  points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
  x.fillStyle = fill;
  x.fill();
}

function rrect(x, px, py, w, h, r) {
  x.beginPath();
  x.moveTo(px + r, py);
  x.arcTo(px + w, py, px + w, py + h, r);
  x.arcTo(px + w, py + h, px, py + h, r);
  x.arcTo(px, py + h, px, py, r);
  x.arcTo(px, py, px + w, py, r);
  x.closePath();
}

function fit(x, text, size, family, max, style = '') {
  do { x.font = `${style}${size}px ${family}`; size -= 4; } while (x.measureText(text).width > max && size > 24);
}

function draw(x, card, img) {
  // background
  const bg = x.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0B1A33'); bg.addColorStop(0.5, '#060D1C'); bg.addColorStop(1, '#0E0722');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  [[0, 0, 'rgba(244,114,182,.38)'], [W, 420, 'rgba(34,211,238,.34)'], [200, H, 'rgba(168,85,247,.38)']].forEach(([gx, gy, c]) => {
    const g = x.createRadialGradient(gx, gy, 0, gx, gy, 760);
    g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  });
  poly(x, [[640, 0], [860, 0], [340, 1100], [120, 1100]], 'rgba(244,114,182,.20)');
  poly(x, [[900, 0], [960, 0], [440, 1100], [380, 1100]], 'rgba(244,114,182,.60)');
  poly(x, [[990, 0], [1016, 0], [496, 1100], [470, 1100]], 'rgba(34,211,238,.75)');

  // photo
  if (img) {
    const s = Math.max(W / img.width, 1040 / img.height);
    x.save(); x.beginPath(); x.rect(0, 80, W, 1040); x.clip();
    x.drawImage(img, (W - img.width * s) / 2, 80, img.width * s, img.height * s);
    x.restore();
  } else {
    x.textAlign = 'center'; x.fillStyle = CYAN; x.font = `520px ${HEAD}`;
    x.shadowColor = CYAN; x.shadowBlur = 50;
    x.fillText(card.name[0], W / 2, 760);
    x.shadowBlur = 0;
  }
  const tint = x.createLinearGradient(0, 80, W, 1120);
  tint.addColorStop(0, 'rgba(244,114,182,.16)'); tint.addColorStop(1, 'rgba(34,211,238,.16)');
  x.fillStyle = tint; x.fillRect(0, 80, W, 1040);
  const fade = x.createLinearGradient(0, 680, 0, 1125);
  fade.addColorStop(0, 'rgba(6,13,28,0)'); fade.addColorStop(1, '#060D1C');
  x.fillStyle = fade; x.fillRect(0, 680, W, 445);
  x.fillStyle = '#060D1C'; x.fillRect(0, 1120, W, H - 1120);

  // header
  const top = x.createLinearGradient(0, 0, 0, 230);
  top.addColorStop(0, 'rgba(3,8,20,.92)'); top.addColorStop(1, 'rgba(3,8,20,0)');
  x.fillStyle = top; x.fillRect(0, 0, W, 230);
  x.textAlign = 'left';
  x.shadowColor = CYAN; x.shadowBlur = 24;
  x.fillStyle = '#67E8F9'; x.font = `italic 64px ${HEAD}`; x.fillText('GROUND ZERO', 64, 112);
  x.shadowBlur = 0;
  x.fillStyle = PINK; x.font = `700 32px ${BODY}`; x.fillText('M U R I', 68, 156);
  x.textAlign = 'right'; x.fillStyle = PALE; x.font = `700 36px ${BODY}`; x.fillText(card.code, W - 64, 112);

  // OVR badge
  if (card.ovr != null) {
    const bx = 170, by = 330, r = 98, tc = card.tierColor || CYAN;
    x.beginPath(); x.arc(bx, by, r + 14, 0, Math.PI * 2); x.fillStyle = 'rgba(3,8,20,.55)'; x.fill();
    x.beginPath(); x.arc(bx, by, r, 0, Math.PI * 2); x.fillStyle = '#061423'; x.fill();
    x.lineWidth = 12; x.strokeStyle = 'rgba(103,232,249,.18)'; x.stroke();
    x.beginPath(); x.arc(bx, by, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * card.ovr) / 100);
    x.strokeStyle = tc; x.lineCap = 'round'; x.shadowColor = tc; x.shadowBlur = 28; x.stroke();
    x.shadowBlur = 0; x.lineCap = 'butt';
    x.textAlign = 'center'; x.fillStyle = tc; x.shadowColor = tc; x.shadowBlur = 22;
    x.font = `100px ${HEAD}`; x.fillText(String(card.ovr), bx, by + 28);
    x.shadowBlur = 0; x.fillStyle = SOFT; x.font = `800 24px ${BODY}`; x.fillText('O V R', bx, by + 64);
    if (card.tier) {
      const tw = 70 + card.tier.length * 20;
      poly(x, [[bx - tw / 2 + 12, by + r + 34], [bx + tw / 2 + 12, by + r + 34], [bx + tw / 2 - 12, by + r + 82], [bx - tw / 2 - 12, by + r + 82]], tc);
      x.fillStyle = INK; x.font = `34px ${HEAD}`; x.fillText(card.tier.toUpperCase(), bx, by + r + 70);
    }
  }

  // title ribbon
  x.textAlign = 'center';
  if (card.title) {
    fit(x, card.title.toUpperCase(), 42, HEAD, 760);
    const w = x.measureText(card.title.toUpperCase()).width + 90;
    const rb = x.createLinearGradient(W / 2 - w / 2, 0, W / 2 + w / 2, 0);
    rb.addColorStop(0, '#EC4899'); rb.addColorStop(0.55, VIOLET); rb.addColorStop(1, '#06B6D4');
    x.shadowColor = '#A855F7'; x.shadowBlur = 30;
    poly(x, [[W / 2 - w / 2 + 22, 920], [W / 2 + w / 2 + 22, 920], [W / 2 + w / 2 - 22, 990], [W / 2 - w / 2 - 22, 990]], rb);
    x.shadowBlur = 0;
    x.fillStyle = '#FDF2F8'; x.fillText(card.title.toUpperCase(), W / 2, 972);
  }

  // name with 3D neon shadow
  const name = card.name.toUpperCase();
  fit(x, name, 140, HEAD, W - 140, 'italic ');
  [['#4C1D95', 12], ['#BE185D', 8], ['#22D3EE', 4]].forEach(([c, o]) => { x.fillStyle = c; x.fillText(name, W / 2 + o, 1135 + o); });
  x.fillStyle = '#67E8F9'; x.shadowColor = CYAN; x.shadowBlur = 26;
  x.fillText(name, W / 2, 1135);
  x.shadowBlur = 0;
  const bar = x.createLinearGradient(240, 0, 840, 0);
  bar.addColorStop(0, CYAN); bar.addColorStop(0.5, VIOLET); bar.addColorStop(1, PINK);
  x.fillStyle = bar; x.shadowColor = VIOLET; x.shadowBlur = 16; x.fillRect(240, 1172, 600, 7); x.shadowBlur = 0;

  // stat tiles
  card.stats.slice(0, 6).forEach(([label, value], i) => {
    const tx = 60 + (i % 3) * 330, ty = 1205 + Math.floor(i / 3) * 140, c = TILE[i % TILE.length];
    const tg = x.createLinearGradient(tx, ty, tx + 300, ty + 118);
    tg.addColorStop(0, `${c}40`); tg.addColorStop(1, 'rgba(6,13,28,.85)');
    rrect(x, tx, ty, 300, 118, 22); x.fillStyle = tg; x.fill();
    x.lineWidth = 3; x.strokeStyle = c; x.shadowColor = c; x.shadowBlur = 14; x.stroke(); x.shadowBlur = 0;
    x.fillStyle = c; x.shadowColor = c; x.shadowBlur = 16;
    fit(x, value, 68, HEAD, 260); x.fillText(value, tx + 150, ty + 70);
    x.shadowBlur = 0;
    x.fillStyle = SOFT; x.font = `800 22px ${BODY}`; x.fillText(label.toUpperCase(), tx + 150, ty + 102);
  });

  if (card.tagline) { x.fillStyle = '#A5F3FC'; fit(x, `“${card.tagline}”`, 36, BODY, W - 160, 'italic '); x.fillText(`“${card.tagline}”`, W / 2, 1522); }
  if (card.estimate) { x.fillStyle = '#5E7C93'; x.font = `22px ${BODY}`; x.fillText('Estimated figures, not official records', W / 2, 1566); }

  // neon frame
  const fr = x.createLinearGradient(0, 0, W, H);
  fr.addColorStop(0, CYAN); fr.addColorStop(0.5, PINK); fr.addColorStop(1, VIOLET);
  x.strokeStyle = fr; x.lineWidth = 8; x.shadowColor = PINK; x.shadowBlur = 24;
  rrect(x, 24, 24, W - 48, H - 48, 30); x.stroke();
  x.shadowBlur = 0; x.lineWidth = 2; x.globalAlpha = 0.6;
  rrect(x, 42, 42, W - 84, H - 84, 22); x.stroke();
  x.globalAlpha = 1;
}

const CSS = `
.pc-wrap{position:relative;display:inline-block;width:100%;max-width:440px;border-radius:26px;overflow:hidden;box-shadow:0 0 0 3px rgba(34,211,238,.35),0 0 46px rgba(34,211,238,.45),0 0 90px rgba(244,114,182,.35);animation:pc-float 4s ease-in-out infinite}
.pc-wrap canvas{display:block;width:100%;height:auto}
.pc-shine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 40%,rgba(224,242,254,.28) 50%,transparent 60%) no-repeat -150% 0/70% 100%;animation:pc-shine 4.2s ease-in-out infinite}
.pc-btns{display:flex;gap:.7rem;justify-content:center;flex-wrap:wrap;margin:1.1rem 0 .4rem}
.pc-btn{padding:.85rem 1.5rem;border:0;border-radius:999px;font-weight:900;font-size:1rem;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;color:#FDF2F8;background:linear-gradient(90deg,#EC4899,#A855F7 55%,#06B6D4);box-shadow:0 0 22px rgba(168,85,247,.55),0 4px 0 #4C1D95}
.pc-btn.alt{color:#67E8F9;background:rgba(34,211,238,.1);border:2px solid #22D3EE;box-shadow:0 0 16px rgba(34,211,238,.35)}
.pc-btn:disabled{opacity:.5}
.pc-btn:active{transform:scale(.96)}
@keyframes pc-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes pc-shine{0%{background-position:-150% 0}55%,100%{background-position:250% 0}}
@media (prefers-reduced-motion:reduce){.pc-wrap,.pc-shine{animation:none}}
`;

export default function PlayerCard({ card }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  const [noPhoto, setNoPhoto] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      const img = await loadImage(card.photo);
      if (!live || !ref.current) return;
      const css = getComputedStyle(ref.current);
      HEAD = `${css.getPropertyValue('--font-head') || 'Anton'}, Impact, sans-serif`;
      BODY = `${css.getPropertyValue('--font-body') || 'Barlow'}, Arial, sans-serif`;
      try {
        await Promise.all([document.fonts.load(`80px ${HEAD}`), document.fonts.load(`700 30px ${BODY}`)]);
      } catch {}
      if (!live || !ref.current) return;
      draw(ref.current.getContext('2d'), card, img);
      setNoPhoto(Boolean(card.photo) && !img);
      setReady(true);
    })();
    return () => { live = false; };
  }, [card]);

  function download() {
    ref.current.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${card.code}-card.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }

  function share() {
    ref.current.toBlob(async (blob) => {
      const file = new File([blob], `${card.code}-card.png`, { type: 'image/png' });
      try {
        if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Ground Zero Muri' });
        else download();
      } catch (e) {
        if (e?.name !== 'AbortError') download();
      }
    }, 'image/png');
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="pc-wrap">
        <canvas ref={ref} width={W} height={H} />
        <div className="pc-shine" />
      </div>
      {noPhoto && <p className="err">Photo could not be loaded.</p>}
      <div className="pc-btns">
        <button type="button" className="pc-btn" onClick={download} disabled={!ready}>⬇ Download card</button>
        <button type="button" className="pc-btn alt" onClick={share} disabled={!ready}>📤 Share</button>
      </div>
    </div>
  );
}
