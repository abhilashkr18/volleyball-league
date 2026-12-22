'use client';
import { useEffect, useRef, useState } from 'react';
import { getCommentary } from '@/app/auction/commentary-actions';
import { playerLines, introLines, bidLine, finalLine, soldLine, unsoldLine } from '@/lib/commentary';

const nameOf = (l) => l.players?.full_name || l.foreign_name || 'Player';

export default function AuctionCommentary({ a, teams, lots, lot, bids, teamBy, compName, sportName }) {
  const [on, setOn] = useState(false);
  const [noHi, setNoHi] = useState(false);
  const onRef = useRef(false);
  const q = useRef([]);
  const busy = useRef(false);
  const wake = useRef(null);
  const last = useRef({ lot: null, bid: null, fin: null, status: null, res: {} });

  function voice() {
    const vs = window.speechSynthesis.getVoices();
    return vs.find((v) => /^hi/i.test(v.lang) && /google|hindi|lekha/i.test(v.name)) || vs.find((v) => /^hi/i.test(v.lang)) || vs.find((v) => /en-IN/i.test(v.lang)) || null;
  }
  function pump() {
    if (busy.current || !q.current.length || !onRef.current) return;
    const it = q.current.shift();
    const u = new SpeechSynthesisUtterance(it.text);
    const v = voice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'hi-IN';
    u.rate = 0.95; u.pitch = 1; u.volume = 1;
    busy.current = true;
    const next = () => { busy.current = false; pump(); };
    u.onend = next; u.onerror = next;
    window.speechSynthesis.speak(u);
  }
  function say(lines, kind) {
    if (!onRef.current) return;
    if (kind === 'bid') q.current = q.current.filter((i) => i.kind !== 'bid');
    (Array.isArray(lines) ? lines : [lines]).forEach((t) => q.current.push({ text: t, kind }));
    pump();
  }

  function snapshot() {
    last.current = {
      lot: lot ? lot.id : null,
      bid: bids[0] ? bids[0].id : null,
      fin: null,
      status: a.status,
      res: Object.fromEntries(lots.map((l) => [l.id, l.status])),
    };
  }
  async function toggle() {
    if (on) {
      onRef.current = false; setOn(false); q.current = [];
      try { window.speechSynthesis.cancel(); } catch (e) {}
      busy.current = false;
      try { wake.current && wake.current.release(); } catch (e) {}
      return;
    }
    if (typeof window === 'undefined' || !window.speechSynthesis) { alert('Is browser me voice support nahi hai.'); return; }
    window.speechSynthesis.getVoices();
    onRef.current = true; setOn(true); snapshot();
    try { if (navigator.wakeLock) wake.current = await navigator.wakeLock.request('screen'); } catch (e) {}
    setTimeout(() => { setNoHi(!window.speechSynthesis.getVoices().some((v) => /^hi/i.test(v.lang))); }, 400);
    say('कमेंट्री चालू हो गई है।', 'sys');
  }
  function intro() {
    if (!on) return;
    say(introLines({ compName, sportName, teams, maxSquad: a.max_squad, lots: lots.length, extra: a.intro }), 'intro');
  }

  // new player on the block
  useEffect(() => {
    if (!onRef.current || !lot || last.current.lot === lot.id) return;
    last.current.lot = lot.id; last.current.bid = null;
    const id = lot.id;
    (async () => {
      let d = {};
      try { d = (await getCommentary(String(id))) || {}; } catch (e) {}
      if (last.current.lot !== id) return;
      say(playerLines(nameOf(lot), d, lot.base_price, lot.skill, lot.order_no || 0), 'lot');
    })();
  }, [lot?.id]);

  // new bid, final call, sold/unsold, auction start
  useEffect(() => {
    if (!onRef.current) return;
    const L = last.current;
    const b = bids[0];
    if (lot && b && b.lot_id === lot.id && L.bid !== b.id) {
      L.bid = b.id;
      say(bidLine(teamBy[String(b.team_id)]?.teams?.name || 'टीम', b.amount), 'bid');
    }
    if (lot && lot.current_bid != null && lot.turn_team_id == null) {
      const k = `${lot.id}-${lot.current_bid}`;
      if (L.fin !== k) { L.fin = k; say(finalLine(teamBy[String(lot.leader_team_id)]?.teams?.name || 'टीम', lot.current_bid), 'bid'); }
    }
    for (const l of lots) {
      const was = L.res[l.id];
      if (was && was !== l.status && (l.status === 'sold' || l.status === 'unsold')) {
        q.current = q.current.filter((i) => i.kind !== 'bid');
        say(l.status === 'sold' ? soldLine(nameOf(l), teamBy[String(l.sold_team_id)]?.teams?.name || 'टीम', l.sold_price) : unsoldLine(nameOf(l)), 'res');
      }
      if (was === 'sold' && l.status === 'sold' && l.rtm_from && L.rtm?.[l.id] !== l.rtm_from) {
        say(`रुकिए रुकिए! आर टी एम लग गया! ${teamBy[String(l.sold_team_id)]?.teams?.name || 'टीम'} ने अपने पुराने सिपाही ${nameOf(l)} को वापस छीन लिया!`, 'res');
      }
      L.rtm = { ...L.rtm, [l.id]: l.rtm_from };
      L.res[l.id] = l.status;
    }
    if (L.status === 'setup' && a.status === 'live') say(introLines({ compName, sportName, teams, maxSquad: a.max_squad, lots: lots.length, extra: a.intro }), 'intro');
    if (L.status === 'live' && a.status === 'completed') say('नीलामी पूरी हुई! सभी टीमों को ढेर सारी बधाई। ग्राउंड ज़ीरो मुरी के साथ बने रहिए।', 'sys');
    L.status = a.status;
  }, [bids, lots, a.status, lot?.current_bid, lot?.turn_team_id]);

  useEffect(() => () => { try { window.speechSynthesis.cancel(); } catch (e) {} }, []);

  return (
    <div className="cm">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <button type="button" className={`cm-b${on ? ' on' : ''}`} onClick={toggle}>{on ? '🔊 Commentary ON' : '🔇 Commentary OFF'}</button>
      {on && <button type="button" className="cm-b" onClick={intro}>🎙 Intro</button>}
      {on && noHi && <span className="cm-n">Is device me Hindi voice nahi mili. Chrome (Android/PC) ya iPhone Safari me chalao.</span>}
    </div>
  );
}

const CSS = `.cm{position:fixed;right:10px;bottom:10px;z-index:50;display:flex;gap:.4rem;flex-wrap:wrap;justify-content:flex-end;max-width:90vw}
.cm-b{font:inherit;font-weight:800;font-size:.85rem;padding:.55rem .9rem;border-radius:999px;border:1px solid #FF2D55;background:#111;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.6);cursor:pointer}
.cm-b.on{background:linear-gradient(135deg,#FF9A3D,#FF2D55);color:#111;border-color:transparent}
.cm-n{flex-basis:100%;text-align:right;font-size:.72rem;color:#FFC4C4;background:#000c;padding:.3rem .5rem;border-radius:8px}`;
