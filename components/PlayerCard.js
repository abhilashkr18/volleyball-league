'use client';
import { useEffect, useRef, useState } from 'react';

const W = 1080, GOLD = '#F5B820';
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

function fit(x, text, size, family, max, weight = '') {
  do { x.font = `${weight} ${size}px ${family}`.trim(); size -= 2; } while (x.measureText(text).width > max && size > 14);
}

function spaced(x, px) { try { x.letterSpacing = px + 'px'; } catch {} }

function rbox(x, X, Y, w, h, r) {
  x.beginPath();
  x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}

const n = (v) => (typeof v === 'number' ? v.toLocaleString('en-IN') : v);

function boxes(card) {
  const out = [];
  const k = card.kpl;
  if (k) {
    const l1 = `${k.seasons} SEASON${k.seasons > 1 ? 'S' : ''}${k.titles ? ` · ${k.titles} TITLE${k.titles > 1 ? 'S' : ''}` : ''}`;
    out.push(['KPL', l1, `${n(k.runs)} RUNS · ${n(k.wkts)} WKTS${k.motm ? ` · ${k.motm} MOM` : ''}`]);
  }
  const v = card.vb;
  if (v) out.push(['VOLLEYBALL', `${n(v.matches)} MATCHES · ${n(v.wins)} WINS`, `${v.rate ? v.rate + ' WIN RATE' : ''}${v.potm ? ` · ${n(v.potm)} POTM` : ''}`.replace(/^ · /, '')]);
  return out;
}

export function cardHeight(card) { return boxes(card).length ? 1800 : 1660; }

function draw(x, card, img) {
  const H = cardHeight(card);
  const bg = x.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#26262E'); bg.addColorStop(0.5, '#0B0B0E'); bg.addColorStop(1, '#000');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  poly(x, [[700, 0], [880, 0], [360, 1100], [180, 1100]], 'rgba(245,184,32,.20)');
  poly(x, [[920, 0], [975, 0], [455, 1100], [400, 1100]], 'rgba(245,184,32,.55)');
  poly(x, [[1010, 0], [1030, 0], [510, 1100], [490, 1100]], 'rgba(255,106,0,.7)');

  if (img) {
    const s = Math.max(W / img.width, 1040 / img.height);
    x.save(); x.beginPath(); x.rect(0, 80, W, 1040); x.clip();
    x.drawImage(img, (W - img.width * s) / 2, 80, img.width * s, img.height * s);
    x.restore();
  } else {
    x.textAlign = 'center'; x.fillStyle = GOLD; x.font = `520px ${HEAD}`;
    x.fillText(card.name[0], W / 2, 760);
  }
  const fade = x.createLinearGradient(0, 700, 0, 1120);
  fade.addColorStop(0, 'rgba(5,5,7,0)'); fade.addColorStop(1, '#050507');
  x.fillStyle = fade; x.fillRect(0, 700, W, 422);
  x.fillStyle = '#050507'; x.fillRect(0, 1120, W, H - 1120);

  const top = x.createLinearGradient(0, 0, 0, 220);
  top.addColorStop(0, 'rgba(0,0,0,.85)'); top.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = top; x.fillRect(0, 0, W, 220);
  x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `60px ${HEAD}`;
  x.fillText('GROUND ZERO', 60, 110);
  x.fillStyle = GOLD; x.font = `700 30px ${BODY}`; x.fillText('MURI', 62, 150);
  x.textAlign = 'right'; x.font = `700 34px ${BODY}`; x.fillText(card.code, W - 60, 110);

  x.textAlign = 'center';
  if (card.title) {
    fit(x, card.title.toUpperCase(), 40, HEAD, 760);
    const w = x.measureText(card.title.toUpperCase()).width + 80;
    poly(x, [[W / 2 - w / 2 + 20, 920], [W / 2 + w / 2 + 20, 920], [W / 2 + w / 2 - 20, 988], [W / 2 - w / 2 - 20, 988]], GOLD);
    x.fillStyle = '#111'; x.fillText(card.title.toUpperCase(), W / 2, 970);
  }
  fit(x, card.name.toUpperCase(), 104, HEAD, W - 140);
  x.fillStyle = '#fff'; x.shadowColor = GOLD; x.shadowBlur = 24;
  x.fillText(card.name.toUpperCase(), W / 2, 1140);
  x.shadowBlur = 0;
  x.fillStyle = GOLD; x.fillRect(300, 1166, 480, 4);

  // sports + playing since
  if (card.sports?.length) {
    x.fillStyle = '#fff'; spaced(x, 5);
    fit(x, card.sports.join('  •  ').toUpperCase(), 26, BODY, W - 140, '700');
    x.fillText(card.sports.join('  •  ').toUpperCase(), W / 2, 1226);
  }
  if (card.since) {
    x.fillStyle = GOLD; x.font = `700 22px ${BODY}`; spaced(x, 5);
    x.fillText(`PLAYING SINCE ${card.since}`, W / 2, 1266);
  }
  spaced(x, 0);
  x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(140, 1298, W - 280, 2);

  // main stats
  card.stats.slice(0, 6).forEach(([label, value], i) => {
    const cx = 220 + (i % 3) * 320, cy = 1378 + Math.floor(i / 3) * 112;
    x.fillStyle = GOLD; fit(x, value, 58, HEAD, 270); x.fillText(value, cx, cy);
    x.fillStyle = '#A8A8B3'; x.font = `700 20px ${BODY}`; spaced(x, 2); x.fillText(label.toUpperCase(), cx, cy + 32); spaced(x, 0);
  });

  // KPL + Volleyball boxes
  const bs = boxes(card);
  bs.forEach(([head, l1, l2], i) => {
    const bw = bs.length === 1 ? W - 120 : 470, bx = bs.length === 1 ? 60 : 60 + i * 490, by = 1570, bh = 124;
    rbox(x, bx, by, bw, bh, 18);
    const g = x.createLinearGradient(bx, by, bx, by + bh);
    g.addColorStop(0, 'rgba(245,184,32,.16)'); g.addColorStop(1, 'rgba(245,184,32,.04)');
    x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(245,184,32,.6)'; x.lineWidth = 2; x.stroke();
    const mx = bx + bw / 2;
    x.fillStyle = GOLD; x.font = `700 20px ${BODY}`; spaced(x, 6); x.fillText(head, mx, by + 34); spaced(x, 0);
    x.fillStyle = '#fff'; fit(x, l1, 28, BODY, bw - 40, '700'); x.fillText(l1, mx, by + 76);
    if (l2) { x.fillStyle = '#C4C4CD'; fit(x, l2, 24, BODY, bw - 40, '600'); x.fillText(l2, mx, by + 108); }
  });

  if (card.tagline) { x.fillStyle = '#fff'; fit(x, `“${card.tagline}”`, 32, BODY, W - 160); x.fillText(`“${card.tagline}”`, W / 2, H - 78); }
  if (card.estimate) { x.fillStyle = '#8A8A93'; x.font = `22px ${BODY}`; x.fillText('Estimated figures, not official records', W / 2, H - 48); }
  x.strokeStyle = GOLD; x.lineWidth = 8; x.strokeRect(24, 24, W - 48, H - 48);
  x.lineWidth = 2; x.strokeRect(40, 40, W - 80, H - 80);
}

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

  return (
    <div style={{ textAlign: 'center' }}>
      <canvas ref={ref} width={W} height={cardHeight(card)} style={{ width: '100%', maxWidth: 420, borderRadius: 18 }} />
      {noPhoto && <p className="err">Photo could not be loaded.</p>}
      <p><button type="button" onClick={download} disabled={!ready}>⬇ Download card</button></p>
    </div>
  );
}
