// Stadium sound for Ground Zero Muri: crowd, dhol, whistle, brass (all made in the browser, no files needed)
// plus a natural-sounding commentary voice (best female voice the phone or laptop has).
// If you drop an mp3 named like the cue into public/sounds/ (six.mp3, four.mp3, wicket.mp3 ...) it is used instead.

const KEY = { on: 'gzSound', gender: 'gzVoiceGender', name: 'gzVoiceName' };
const SERVER = { on: true, unlocked: false, voiceBlocked: false, gender: 'f', voiceName: '' };

let state = { ...SERVER };
const subs = new Set();
let ac = null;
let master = null;
let booted = false;
let pending = 0;
const lastAt = {};
const clips = {};
const seen = {};

function emit() { state = { ...state }; subs.forEach((f) => { try { f(); } catch (e) { /* ignore */ } }); }
export const subscribe = (f) => { subs.add(f); return () => { subs.delete(f); }; };
export const getState = () => state;
export const getServerState = () => SERVER;

// true only the first time a key is seen in this page session (used for the one-time hello)
export function once(k) { if (seen[k]) return false; seen[k] = 1; return true; }

const ls = {
  get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
};

// ---------------------------------------------------------------- sound effects
const noiseCache = new WeakMap();
function noise(a, secs) {
  let m = noiseCache.get(a);
  if (!m) { m = {}; noiseCache.set(a, m); }
  if (m[secs]) return m[secs];
  const len = Math.ceil(a.sampleRate * secs);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
  m[secs] = buf;
  return buf;
}
const ramp = (g, t0, pts) => {
  g.gain.setValueAtTime(0.0001, t0);
  pts.forEach(([dt, v]) => g.gain.linearRampToValueAtTime(Math.max(v, 0.0001), t0 + dt));
};

// crowd noise that swells and fades, with a little wobble so it sounds like many voices
function crowd(a, out, t0, { dur = 2.6, peak = 0.5, lo = 500, hi = 2400, rise = 0.35 } = {}) {
  const src = a.createBufferSource();
  src.buffer = noise(a, 3);
  src.loop = true;
  const bp = a.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 0.6;
  bp.frequency.setValueAtTime(lo, t0);
  bp.frequency.linearRampToValueAtTime(hi, t0 + dur * 0.4);
  bp.frequency.linearRampToValueAtTime((lo + hi) / 2, t0 + dur);
  const g = a.createGain();
  ramp(g, t0, [[rise, peak], [dur * 0.6, peak * 0.8], [dur, 0.0001]]);
  const lfo = a.createOscillator();
  lfo.frequency.value = 6.5;
  const lg = a.createGain();
  lg.gain.value = peak * 0.12;
  lfo.connect(lg); lg.connect(g.gain);
  src.connect(bp); bp.connect(g); g.connect(out);
  src.start(t0); src.stop(t0 + dur + 0.1);
  lfo.start(t0); lfo.stop(t0 + dur + 0.1);
}

// one dhol hit: deep (dagga) or sharp (tilli)
function dhol(a, out, t, { deep = true, vol = 0.9 } = {}) {
  const o = a.createOscillator();
  o.type = deep ? 'sine' : 'triangle';
  const f0 = deep ? 150 : 360;
  const f1 = deep ? 52 : 190;
  const len = deep ? 0.32 : 0.14;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.7);
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g); g.connect(out);
  o.start(t); o.stop(t + len + 0.05);
  const n = a.createBufferSource();
  n.buffer = noise(a, 1);
  const hp = a.createBiquadFilter();
  hp.type = 'highpass'; hp.frequency.value = deep ? 900 : 2200;
  const ng = a.createGain();
  ng.gain.setValueAtTime(vol * 0.35, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  n.connect(hp); hp.connect(ng); ng.connect(out);
  n.start(t); n.stop(t + 0.08);
}
// a bhangra style loop: deep, sharp, sharp, deep ...
function dholBeat(a, out, t0, hits = 8, gap = 0.19, vol = 0.8) {
  for (let i = 0; i < hits; i += 1) dhol(a, out, t0 + i * gap, { deep: i % 4 === 0 || i % 4 === 3, vol: i === 0 ? vol : vol * 0.85 });
}

// referee whistle (pea whistle: pure tone with a fast trill and a bit of breath)
function whistle(a, out, t0, { dur = 0.9, f = 2900 } = {}) {
  const o = a.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(f, t0);
  const lfo = a.createOscillator();
  lfo.frequency.value = 36;
  const lg = a.createGain();
  lg.gain.value = 160;
  lfo.connect(lg); lg.connect(o.frequency);
  const g = a.createGain();
  ramp(g, t0, [[0.03, 0.32], [dur - 0.12, 0.3], [dur, 0.0001]]);
  o.connect(g); g.connect(out);
  const n = a.createBufferSource();
  n.buffer = noise(a, 1);
  n.loop = true;
  const bp = a.createBiquadFilter();
  bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 4;
  const ng = a.createGain();
  ramp(ng, t0, [[0.03, 0.16], [dur - 0.12, 0.14], [dur, 0.0001]]);
  n.connect(bp); bp.connect(ng); ng.connect(out);
  [o, lfo, n].forEach((x) => { x.start(t0); x.stop(t0 + dur + 0.05); });
}

// brass section: notes = [[hz, startSec, lengthSec], ...]
function brass(a, out, t0, notes, vol = 0.22) {
  notes.forEach(([hz, at, len]) => {
    [-7, 7].forEach((cents) => {
      const o = a.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = hz;
      o.detune.value = cents;
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass'; lp.Q.value = 2;
      lp.frequency.setValueAtTime(500, t0 + at);
      lp.frequency.linearRampToValueAtTime(2600, t0 + at + 0.08);
      lp.frequency.linearRampToValueAtTime(1400, t0 + at + len);
      const g = a.createGain();
      ramp(g, t0 + at, [[0.03, vol], [Math.max(0.05, len - 0.08), vol * 0.8], [len, 0.0001]]);
      o.connect(lp); lp.connect(g); g.connect(out);
      o.start(t0 + at); o.stop(t0 + at + len + 0.05);
    });
  });
}

// hands clapping: lots of tiny bursts
function claps(a, out, t0, { dur = 1.4, n = 22, vol = 0.35 } = {}) {
  for (let i = 0; i < n; i += 1) {
    const t = t0 + Math.random() * dur;
    const s = a.createBufferSource();
    s.buffer = noise(a, 1);
    const bp = a.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1400 + Math.random() * 1800; bp.Q.value = 0.9;
    const g = a.createGain();
    g.gain.setValueAtTime(vol * (0.5 + Math.random() * 0.5), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    s.connect(bp); bp.connect(g); g.connect(out);
    s.start(t, Math.random() * 0.5); s.stop(t + 0.09);
  }
}

// a falling "oooh" from the crowd
function ooh(a, out, t0, vol = 0.1) {
  const o = a.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(420, t0);
  o.frequency.exponentialRampToValueAtTime(190, t0 + 1.0);
  const v = a.createOscillator();
  v.frequency.value = 5.5;
  const vg = a.createGain();
  vg.gain.value = 9;
  v.connect(vg); vg.connect(o.frequency);
  const g = a.createGain();
  ramp(g, t0, [[0.15, vol], [0.7, vol * 0.8], [1.1, 0.0001]]);
  o.connect(g); g.connect(out);
  o.start(t0); o.stop(t0 + 1.2); v.start(t0); v.stop(t0 + 1.2);
}

const G = [392, 494, 587, 784]; // G major notes for the fanfares

export const CUES = {
  six: { len: 3.4, fn: (a, o, t) => { crowd(a, o, t, { dur: 3.2, peak: 0.55, lo: 600, hi: 2800 }); dholBeat(a, o, t, 10, 0.17); brass(a, o, t + 0.05, [[587, 0, 0.22], [784, 0.24, 0.8]], 0.2); } },
  four: { len: 2.2, fn: (a, o, t) => { crowd(a, o, t, { dur: 2, peak: 0.42, lo: 500, hi: 2200 }); dholBeat(a, o, t, 6, 0.18); claps(a, o, t + 0.2, { dur: 1.2, n: 14, vol: 0.25 }); } },
  wicket: { len: 2.2, fn: (a, o, t) => { crowd(a, o, t, { dur: 1.6, peak: 0.3, lo: 300, hi: 1200, rise: 0.12 }); ooh(a, o, t, 0.1); dhol(a, o, t, { deep: true, vol: 1 }); dhol(a, o, t + 0.28, { deep: true, vol: 0.8 }); } },
  win: { len: 5.4, fn: (a, o, t) => { crowd(a, o, t, { dur: 5, peak: 0.55, lo: 500, hi: 3000, rise: 0.6 }); brass(a, o, t, [[G[0], 0, 0.2], [G[0], 0.22, 0.2], [G[1], 0.44, 0.2], [G[2], 0.66, 0.5], [G[3], 1.2, 1.6], [G[1], 1.2, 1.6], [G[2], 1.2, 1.6]], 0.2); dholBeat(a, o, t + 1.2, 14, 0.2, 0.8); claps(a, o, t + 1.5, { dur: 3, n: 40, vol: 0.28 }); } },
  setwin: { len: 3.2, fn: (a, o, t) => { whistle(a, o, t, { dur: 0.7 }); crowd(a, o, t + 0.3, { dur: 2.5, peak: 0.45 }); brass(a, o, t + 0.3, [[G[2], 0, 0.2], [G[3], 0.22, 0.9]], 0.18); dholBeat(a, o, t + 0.4, 8, 0.2, 0.7); } },
  start: { len: 3.4, fn: (a, o, t) => { whistle(a, o, t, { dur: 0.5 }); whistle(a, o, t + 0.65, { dur: 0.9 }); crowd(a, o, t + 0.2, { dur: 3, peak: 0.4, rise: 1 }); dholBeat(a, o, t + 1.4, 8, 0.15, 0.7); } },
  whistle: { len: 1, fn: (a, o, t) => { whistle(a, o, t, { dur: 0.8 }); } },
  clap: { len: 1.5, fn: (a, o, t) => { claps(a, o, t, { dur: 1.1, n: 16, vol: 0.3 }); } },
  cheer: { len: 2, fn: (a, o, t) => { crowd(a, o, t, { dur: 1.8, peak: 0.4, lo: 600, hi: 2400 }); claps(a, o, t + 0.1, { dur: 1.2, n: 14, vol: 0.25 }); dhol(a, o, t, { deep: true, vol: 0.7 }); } },
  block: { len: 1.8, fn: (a, o, t) => { dhol(a, o, t, { deep: true, vol: 0.8 }); dhol(a, o, t + 0.01, { deep: false, vol: 0.45 }); crowd(a, o, t + 0.1, { dur: 1.5, peak: 0.4 }); } },
  on: { len: 0.6, fn: (a, o, t) => { whistle(a, o, t, { dur: 0.3, f: 3100 }); } },
};
export const PRIORITY = ['win', 'setwin', 'six', 'wicket', 'four', 'block', 'cheer', 'whistle', 'clap'];
export const topCue = (list) => {
  let best = null;
  list.forEach((c) => { if (c && c.cue && (best === null || PRIORITY.indexOf(c.cue) < PRIORITY.indexOf(best))) best = c.cue; });
  return best;
};

// used by tests: draw a cue into any audio context (also an offline one)
export function renderCue(name, a, out, t0 = 0) { const c = CUES[name]; if (!c) return 0; c.fn(a, out, t0); return c.len; }

// ---------------------------------------------------------------- engine
function ensureCtx() {
  if (ac) return ac;
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ac = new AC();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.2;
    master = ac.createGain();
    master.gain.value = 0.9;
    master.connect(comp); comp.connect(ac.destination);
    ac.addEventListener('statechange', () => { if (ac.state === 'running' && !state.unlocked) { state.unlocked = true; emit(); } });
  } catch (e) { ac = null; }
  return ac;
}

async function loadClip(name) {
  if (clips[name] !== undefined) return;
  clips[name] = false;
  try {
    const r = await fetch(`/sounds/${name}.mp3`);
    if (!r.ok || !/audio|octet/i.test(r.headers.get('content-type') || '')) return;
    const buf = await r.arrayBuffer();
    clips[name] = await new Promise((res, rej) => ensureCtx().decodeAudioData(buf, res, rej));
  } catch (e) { clips[name] = false; }
}

const GESTURES = ['pointerup', 'touchend', 'mousedown', 'keydown', 'click'];
// a tap on the SOUND button itself is handled by the button (so the first tap does not switch it off again)
function onGesture(e) {
  if (e && e.target && e.target.closest && e.target.closest('.gzs')) return;
  unlock();
}
function unlock() {
  const a = ensureCtx();
  try { if (a && a.state !== 'running') a.resume(); } catch (e) { /* ignore */ }
  try {
    if (a) {
      const o = a.createOscillator(); const g = a.createGain();
      g.gain.value = 0.0001; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.05);
    }
  } catch (e) { /* ignore */ }
  try {
    const s = window.speechSynthesis;
    if (s) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; s.speak(u); }
  } catch (e) { /* ignore */ }
  if (!state.unlocked || state.voiceBlocked) { state.unlocked = true; state.voiceBlocked = false; emit(); }
  GESTURES.forEach((e) => window.removeEventListener(e, onGesture, true));
  Object.keys(CUES).forEach((n) => { loadClip(n); });
}

export function boot() {
  if (booted || typeof window === 'undefined') return;
  booted = true;
  if (ls.get(KEY.on) === 'off') state.on = false;
  const g = ls.get(KEY.gender); if (g === 'm' || g === 'f') state.gender = g;
  const n = ls.get(KEY.name); if (n) state.voiceName = n;
  ensureCtx();
  GESTURES.forEach((e) => window.addEventListener(e, onGesture, true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ac && ac.state !== 'running' && state.unlocked) { try { ac.resume(); } catch (e) { /* ignore */ } } });
  emit();
}

export function enableByTap() { unlock(); playCue('on'); }
export function setOn(v) {
  state.on = !!v; ls.set(KEY.on, v ? 'on' : 'off');
  if (!v) { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } pending = 0; }
  emit();
  if (v) { unlock(); playCue('on'); }
}
export const toggle = () => setOn(!state.on);
export function setGender(g) { state.gender = g === 'm' ? 'm' : 'f'; ls.set(KEY.gender, state.gender); voiceCache = {}; emit(); }
export function setVoiceName(n) { state.voiceName = n || ''; ls.set(KEY.name, state.voiceName); emit(); }

export function playCue(name, { force = false } = {}) {
  if (!force && (!state.on || !state.unlocked)) return false;
  const a = ensureCtx();
  if (!a || !CUES[name]) return false;
  const now = Date.now();
  if (lastAt[name] && now - lastAt[name] < 1500) return false;
  lastAt[name] = now;
  try {
    if (a.state !== 'running') a.resume();
    const t = a.currentTime + 0.02;
    const clip = clips[name];
    if (clip) {
      const s = a.createBufferSource(); s.buffer = clip;
      const g = a.createGain(); g.gain.value = 1;
      s.connect(g); g.connect(master); s.start(t);
    } else CUES[name].fn(a, master, t);
    return true;
  } catch (e) { return false; }
}

// ---------------------------------------------------------------- voice
const FEM = /female|woman|swara|kalpana|neerja|lekha|heera|aditi|priya|veena|kajal|hia\b|zira|samantha|karen|tessa|moira|fiona|aria|jenny|google (हिन्दी|hindi)/i;
const MAL = /(^|[^e])male\b|hemant|madhur|ravi\b|prabhat|kunal|rishi|sagar|rajesh|arjun|david|mark\b|george|james|guy\b/i;

export function scoreVoice(v, want, gender) {
  const n = v.name || '';
  const l = String(v.lang || '').replace('_', '-');
  let s = 0;
  if (l.toLowerCase() === want.toLowerCase()) s += 20;
  else if (l.toLowerCase().startsWith(want.split('-')[0].toLowerCase())) s += 10;
  else return -1;
  if (/natural|neural|wavenet|studio/i.test(n)) s += 50;
  if (/online|network/i.test(n) || v.localService === false) s += 15;
  if (/google|microsoft/i.test(n)) s += 10;
  if (/compact|espeak|festival/i.test(n)) s -= 25;
  const f = FEM.test(n); const m = MAL.test(n) && !f;
  if (gender === 'f') { if (f) s += 30; if (m) s -= 30; } else { if (m) s += 30; if (f) s -= 30; }
  return s;
}
let voiceCache = {};
export function pickVoice(want, gender = state.gender, chosen = state.voiceName) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return { voice: null, picked: false };
  const vs = window.speechSynthesis.getVoices();
  if (chosen) {
    const c = vs.find((v) => v.name === chosen && String(v.lang).toLowerCase().startsWith(want.split('-')[0].toLowerCase()));
    if (c) return { voice: c, picked: true };
  }
  const ck = `${want}|${gender}|${vs.length}`;
  if (voiceCache[ck] !== undefined) return { voice: voiceCache[ck], picked: false };
  let best = null; let bs = -1;
  vs.forEach((v) => { const s = scoreVoice(v, want, gender); if (s > bs) { bs = s; best = v; } });
  voiceCache[ck] = best;
  return { voice: best, picked: false };
}
export function listVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  return window.speechSynthesis.getVoices().filter((v) => /^(hi|en)/i.test(v.lang)).map((v) => ({ name: v.name, lang: v.lang }));
}

// mood presets: how fast and how high the voice goes
export const TONES = {
  hype: { rate: 1.12, pitch: 1.22 },
  fun: { rate: 1.06, pitch: 1.14 },
  serious: { rate: 0.93, pitch: 0.93 },
  calm: { rate: 1, pitch: 1.04 },
};

export function speak(text, { lang = 'hi-IN', tone = 'calm', delay = 0, gender, voiceName } = {}) {
  if (!state.on || !state.unlocked || !text || typeof window === 'undefined') return false;
  const s = window.speechSynthesis;
  if (!s) return false;
  const t = TONES[tone] || TONES.calm;
  const line = tone === 'hype' ? String(text).replace(/[.।]+\s*$/, '!') : String(text);
  const fire = () => {
    if (!state.on) return;
    try {
      const u = new SpeechSynthesisUtterance(line);
      const { voice, picked } = pickVoice(lang, gender || state.gender, voiceName === undefined ? state.voiceName : voiceName);
      u.lang = voice ? voice.lang : lang;
      if (voice) u.voice = voice;
      const g = (gender || state.gender) === 'm' ? 0.88 : 1;
      u.rate = picked ? 1 + (t.rate - 1) * 0.5 : t.rate;
      u.pitch = picked ? 1 + (t.pitch - 1) * 0.5 : t.pitch * g;
      u.volume = 1;
      const done = (e) => {
        pending = Math.max(0, pending - 1);
        if (e && e.error === 'not-allowed' && !state.voiceBlocked) { state.voiceBlocked = true; emit(); }
      };
      u.onend = done; u.onerror = done;
      if (pending >= 3) { s.cancel(); pending = 0; }
      pending += 1;
      s.resume();
      s.speak(u);
    } catch (e) { /* ignore */ }
  };
  if (delay) setTimeout(fire, delay); else fire();
  return true;
}
