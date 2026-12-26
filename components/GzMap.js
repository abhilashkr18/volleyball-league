'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// SAT_TILE_MAX: satellite photos for a village usually exist only up to this zoom; beyond it we just enlarge them
const SAT_TILE_MAX = 17;
const VIEW_MAX = 20;
const HOME = { lat: 23.36, lng: 85.88 };
const LAYERS = {
  map: { url: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`, max: 19, credit: '© OpenStreetMap contributors' },
  sat: { url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`, max: SAT_TILE_MAX, credit: 'Imagery © Esri, Maxar, Earthstar Geographics' },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mx = (lng, z) => ((lng + 180) / 360) * 256 * 2 ** z;
const my = (lat, z) => {
  const s = Math.sin((clamp(lat, -85, 85) * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256 * 2 ** z;
};
const ux = (x, z) => (x / (256 * 2 ** z)) * 360 - 180;
const uy = (y, z) => {
  const n = Math.PI - (2 * Math.PI * y) / (256 * 2 ** z);
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
};

function fitView(pins, w, h) {
  if (!pins.length) return { lat: HOME.lat, lng: HOME.lng, zoom: 15 };
  const la = pins.map((p) => p.lat), lo = pins.map((p) => p.lng);
  const c = { lat: (Math.min(...la) + Math.max(...la)) / 2, lng: (Math.min(...lo) + Math.max(...lo)) / 2 };
  for (let z = 18; z >= 3; z -= 0.5) {
    const dx = Math.abs(mx(Math.max(...lo), z) - mx(Math.min(...lo), z));
    const dy = Math.abs(my(Math.min(...la), z) - my(Math.max(...la), z));
    if (dx < w - 120 && dy < h - 150) return { ...c, zoom: z };
  }
  return { ...c, zoom: 3 };
}

export default function GzMap({ pins = [], mode = 'view', picked = null, onPick, height = '70vh', flyTo = null }) {
  const box = useRef(null);
  const [size, setSize] = useState({ w: 360, h: 480 });
  const [view, setView] = useState({ lat: HOME.lat, lng: HOME.lng, zoom: 15 });
  const [layer, setLayer] = useState(mode === 'pick' ? 'sat' : 'map');
  const [sel, setSel] = useState(null);
  const [tileErr, setTileErr] = useState(false);
  const fitted = useRef(false);
  const view_ = useRef(view); view_.current = view;
  const ptrs = useRef(new Map());
  const drag = useRef(null);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (fitted.current || !size.w) return;
    fitted.current = true;
    setView(fitView(pins, size.w, size.h));
  }, [size, pins]);
  useEffect(() => {
    if (!flyTo) return;
    setView((v) => ({ lat: flyTo.lat, lng: flyTo.lng, zoom: Math.max(v.zoom, flyTo.zoom || 17.5) }));
    if (flyTo.code) setSel(flyTo.code);
  }, [flyTo]);

  const L = LAYERS[layer];
  const maxZ = VIEW_MAX;
  const tz = clamp(Math.floor(view.zoom), 2, L.max);
  const s = 2 ** (view.zoom - tz);
  const cx = mx(view.lng, tz), cy = my(view.lat, tz);
  const sx = (px) => (px - cx) * s + size.w / 2;
  const sy = (py) => (py - cy) * s + size.h / 2;

  const tiles = useMemo(() => {
    const out = [];
    const n = 2 ** tz;
    const x0 = Math.floor((cx - size.w / 2 / s) / 256), x1 = Math.floor((cx + size.w / 2 / s) / 256);
    const y0 = Math.floor((cy - size.h / 2 / s) / 256), y1 = Math.floor((cy + size.h / 2 / s) / 256);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= n) continue;
      out.push({ x, y, wx: ((x % n) + n) % n });
    }
    return out;
  }, [tz, cx, cy, s, size]);

  const zoomAt = useCallback((dz, px, py) => {
    setView((v) => {
      const nz = clamp(v.zoom + dz, 3, maxZ);
      if (nz === v.zoom) return v;
      // keep the point under the finger fixed
      const c0x = mx(v.lng, v.zoom), c0y = my(v.lat, v.zoom);
      const gx = c0x + (px - size.w / 2), gy = c0y + (py - size.h / 2);
      const k = 2 ** (nz - v.zoom);
      const ncx = gx * k - (px - size.w / 2), ncy = gy * k - (py - size.h / 2);
      return { zoom: nz, lng: ux(ncx, nz), lat: uy(ncy, nz) };
    });
  }, [size, maxZ]);

  function down(e) {
    if (e.button && e.button !== 0) return;
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = box.current.getBoundingClientRect();
    drag.current = { moved: 0, x: e.clientX, y: e.clientY, d: null, rx: r.left, ry: r.top };
    if (ptrs.current.size === 2) { const [a, b] = [...ptrs.current.values()]; drag.current.d = Math.hypot(a.x - b.x, a.y - b.y); }
    const mv = (ev) => {
      if (!ptrs.current.has(ev.pointerId)) return;
      const prev = ptrs.current.get(ev.pointerId);
      ptrs.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      const d = drag.current; if (!d) return;
      if (ptrs.current.size >= 2) {
        const [a, b] = [...ptrs.current.values()];
        const nd = Math.hypot(a.x - b.x, a.y - b.y);
        if (d.d) zoomAt(Math.log2(nd / d.d), (a.x + b.x) / 2 - d.rx, (a.y + b.y) / 2 - d.ry);
        d.d = nd; d.moved = 99; return;
      }
      const dx = ev.clientX - prev.x, dy = ev.clientY - prev.y;
      d.moved += Math.abs(dx) + Math.abs(dy);
      if (d.moved > 6) setView((v) => ({ ...v, lng: ux(mx(v.lng, v.zoom) - dx, v.zoom), lat: uy(my(v.lat, v.zoom) - dy, v.zoom) }));
    };
    const up = (ev) => {
      const d = drag.current;
      ptrs.current.delete(ev.pointerId);
      if (ptrs.current.size === 0) {
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (d && d.moved <= 6 && ev.type === 'pointerup') tap(ev.clientX - d.rx, ev.clientY - d.ry);
        drag.current = null;
      }
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  function tap(px, py) {
    const v = view_.current;
    if (mode === 'pick' && onPick) {
      const lat = uy(my(v.lat, v.zoom) + (py - size.h / 2), v.zoom);
      const lng = ux(mx(v.lng, v.zoom) + (px - size.w / 2), v.zoom);
      onPick(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
    } else setSel(null);
  }
  function wheel(e) {
    e.preventDefault();
    const r = box.current.getBoundingClientRect();
    zoomAt(e.deltaY < 0 ? 0.5 : -0.5, e.clientX - r.left, e.clientY - r.top);
  }
  useEffect(() => {
    const el = box.current; if (!el) return;
    const f = (e) => wheel(e);
    el.addEventListener('wheel', f, { passive: false });
    return () => el.removeEventListener('wheel', f);
    // eslint-disable-next-line
  }, [zoomAt]);

  function locate() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((p) => setView((v) => ({ ...v, lat: p.coords.latitude, lng: p.coords.longitude, zoom: Math.max(v.zoom, 18) })), () => {}, { enableHighAccuracy: true, timeout: 10000 });
  }

  const showNames = view.zoom >= 16;
  const av = Math.round(clamp(20 + (view.zoom - 14) * 7, 24, 46));
  const list = [...pins].sort((a, b) => b.lat - a.lat).map((p) => ({ ...p, X: sx(mx(p.lng, tz)), Y: sy(my(p.lat, tz)) }));
  const selPin = sel ? list.find((p) => p.code === sel) : null;

  return (
    <div className={'gm' + (mode === 'pick' ? ' gm-pickmode' : '')} style={{ height }}>
      <div ref={box} className="gm-box" onPointerDown={down} onDoubleClick={(e) => { const r = box.current.getBoundingClientRect(); zoomAt(1, e.clientX - r.left, e.clientY - r.top); }}>
        {tiles.map((t) => (
          <img key={layer + tz + '/' + t.x + '/' + t.y} className="gm-t" alt="" draggable={false}
            src={L.url(tz, t.wx, t.y)}
            style={{ left: (t.x * 256 - cx) * s + size.w / 2, top: (t.y * 256 - cy) * s + size.h / 2, width: 256 * s + 0.6, height: 256 * s + 0.6 }}
            onError={() => setTileErr(true)} />
        ))}

        {list.map((p) => {
          if (p.X < -80 || p.X > size.w + 80 || p.Y < -80 || p.Y > size.h + 120) return null;
          const on = sel === p.code;
          return (
            <div key={p.code} className={'gm-pin' + (on ? ' on' : '')} style={{ left: p.X, top: p.Y, zIndex: on ? 999 : Math.round(p.Y), '--av': av + 'px' }}
              onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setSel(on ? null : p.code); }}>
              <div className="gm-av">{p.photo ? <img src={p.photo} alt="" draggable={false} /> : <span>{(p.name || '?')[0]}</span>}</div>
              <i />
              {(showNames || on) && <div className="gm-nm">{p.name}</div>}
            </div>
          );
        })}

        {mode === 'pick' && picked && (
          <div className="gm-pk" style={{ left: sx(mx(picked.lng, tz)), top: sy(my(picked.lat, tz)) }}>📍</div>
        )}
      </div>

      <div className="gm-ctl">
        <button onClick={() => zoomAt(1, size.w / 2, size.h / 2)} aria-label="zoom in">+</button>
        <button onClick={() => zoomAt(-1, size.w / 2, size.h / 2)} aria-label="zoom out">−</button>
        <button onClick={() => setView(fitView(pins, size.w, size.h))} aria-label="sab dikhao">⤢</button>
        <button onClick={locate} aria-label="meri location">◎</button>
      </div>
      <div className="gm-lay">
        <button className={layer === 'map' ? 'on' : ''} onClick={() => setLayer('map')}>🗺️ Map</button>
        <button className={layer === 'sat' ? 'on' : ''} onClick={() => setLayer('sat')}>🛰️ Satellite</button>
      </div>
      {tileErr && <div className="gm-err">Map ke tiles load nahi ho rahe. Internet check karo (ya site ka security setting map ko block kar rha h).</div>}
      {selPin && (
        <a className="gm-card" href={`/players/${selPin.code}`}>
          {selPin.photo ? <img src={selPin.photo} alt="" /> : <span className="gm-ca">{(selPin.name || '?')[0]}</span>}
          <div><b>{selPin.name}</b><small>{selPin.note || selPin.code}</small></div>
          <span>Profile ›</span>
        </a>
      )}
      <div className="gm-cr">{L.credit}</div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </div>
  );
}

const CSS = `
.gm{position:relative;border-radius:20px;overflow:hidden;border:3px solid #22D3EE;box-shadow:0 6px 0 #083344,0 0 30px rgba(34,211,238,.2);background:#0b1220;touch-action:none;user-select:none}
.gm-box{position:absolute;inset:0;overflow:hidden;cursor:grab;touch-action:none}
.gm-t{position:absolute;max-width:none;pointer-events:none}
.gm-pin{position:absolute;transform:translate(-50%,-100%);cursor:pointer;display:flex;flex-direction:column;align-items:center}
.gm-av{width:var(--av,42px);height:var(--av,42px);border-radius:50%;border:3px solid #22D3EE;background:#0b1220;overflow:hidden;box-shadow:0 0 0 2px #0b1220,0 0 14px rgba(34,211,238,.9);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900}
.gm-av img{width:100%;height:100%;object-fit:cover;pointer-events:none}
.gm-pin i{width:0;height:0;border:7px solid transparent;border-top:9px solid #22D3EE;margin-top:-1px}
.gm-pin.on .gm-av{border-color:#FBBF24;box-shadow:0 0 0 2px #0b1220,0 0 18px #FBBF24;transform:scale(1.2)}
.gm-nm{margin-top:2px;background:rgba(5,10,25,.88);border:2px solid #22D3EE;color:#fff;font-weight:900;font-size:.72rem;padding:.1rem .45rem;border-radius:99px;white-space:nowrap;max-width:140px;overflow:hidden;text-overflow:ellipsis}
.gm-pickmode .gm-pin{pointer-events:none}
.gm-pk{position:absolute;transform:translate(-50%,-100%);font-size:2.2rem;filter:drop-shadow(0 3px 4px #000);pointer-events:none;z-index:2000}
.gm-ctl{position:absolute;right:10px;top:10px;display:grid;gap:6px;z-index:3000}
.gm-ctl button,.gm-lay button{width:42px;height:42px;border-radius:12px;border:2px solid #22D3EE;background:rgba(5,10,25,.9);color:#fff;font-size:1.3rem;font-weight:900;cursor:pointer}
.gm-lay{position:absolute;left:10px;top:10px;display:flex;gap:6px;z-index:3000}
.gm-lay button{width:auto;padding:0 .7rem;font-size:.85rem}
.gm-lay button.on{background:#0e7490}
.gm-err{position:absolute;left:10px;right:60px;bottom:34px;background:#7f1d1d;color:#fff;border-radius:10px;padding:.4rem .6rem;font-size:.78rem;font-weight:800;z-index:3000}
.gm-card{position:absolute;left:10px;right:10px;bottom:30px;display:flex;align-items:center;gap:.7rem;background:rgba(5,10,25,.95);border:3px solid #FBBF24;border-radius:16px;padding:.5rem .7rem;color:#fff;text-decoration:none;z-index:3000}
.gm-card img,.gm-ca{width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid #FBBF24;flex:none}
.gm-ca{display:flex;align-items:center;justify-content:center;background:#334155;font-weight:900}
.gm-card div{flex:1;min-width:0}.gm-card b{display:block}.gm-card small{color:#94a3b8}
.gm-card>span:last-child{font-weight:900;color:#FBBF24}
.gm-cr{position:absolute;right:6px;bottom:4px;font-size:.62rem;color:#fff;background:rgba(0,0,0,.55);padding:0 .35rem;border-radius:6px;z-index:3000}
`;
