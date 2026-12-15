'use client';
import { useEffect, useState } from 'react';
import { savePush, removePush } from '@/app/push-actions';

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const toKey = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...b].map((c) => c.charCodeAt(0))); };

export default function PushBell() {
  const [st, setSt] = useState('init'); // init | unsupported | ios | ask | on | blocked | busy
  const [msg, setMsg] = useState('');

  const clearBadge = () => {
    try { navigator.clearAppBadge && navigator.clearAppBadge(); } catch (e) {}
    try { navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage('clear-badge'); } catch (e) {}
  };

  useEffect(() => {
    const ua = navigator.userAgent || '';
    const ios = /iPad|iPhone|iPod/.test(ua);
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const ok = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && KEY;
    if (!ok) { setSt(ios && !standalone ? 'ios' : 'unsupported'); return; }
    if (Notification.permission === 'denied') { setSt('blocked'); return; }
    navigator.serviceWorker.register('/sw.js').then(async (reg) => {
      const sub = await reg.pushManager.getSubscription();
      if (sub && Notification.permission === 'granted') { setSt('on'); savePush(sub.toJSON(), navigator.userAgent); } else setSt('ask');
    }).catch(() => setSt('unsupported'));
    clearBadge();
    const vis = () => { if (document.visibilityState === 'visible') clearBadge(); };
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, []);

  async function enable() {
    setSt('busy');
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { setSt(perm === 'denied' ? 'blocked' : 'ask'); return; }
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(KEY) }));
      const r = await savePush(sub.toJSON(), navigator.userAgent);
      if (r && r.error) { setMsg('Save nahi hua, dobara try karo.'); setSt('ask'); return; }
      setSt('on');
      try { reg.showNotification('🔔 Alerts ON!', { body: 'Ab auction, match aur khabar ke alerts milte rahenge.', icon: '/pwa-icon?s=192', tag: 'welcome' }); } catch (e) {}
    } catch (e) { setMsg('Alerts on nahi ho paye.'); setSt('ask'); }
  }
  async function disable() {
    try {
      const reg = await navigator.serviceWorker.getRegistration('/sw.js');
      const sub = reg && (await reg.pushManager.getSubscription());
      if (sub) { await removePush(sub.endpoint); await sub.unsubscribe(); }
    } catch (e) {}
    setSt('ask');
  }

  if (st === 'init' || st === 'unsupported') return null;
  const label = { ask: '🔔 ALERTS ON KARO', busy: '… WAIT', on: '🔔 ALERTS ✓', blocked: '🔕 BLOCKED', ios: '🔔 ALERTS' }[st];
  const click = st === 'ask' ? enable : st === 'on' ? () => { if (confirm('Alerts band kar du?')) disable(); } : st === 'blocked' ? () => alert('Browser/phone settings me is site ke Notifications ko Allow karo.') : () => alert('iPhone par alerts ke liye pehle Safari me Share → "Add to Home Screen" karo, phir app kholkar ye button dabao.');
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `.pb{font-family:var(--font-head),Impact,sans-serif;letter-spacing:.08em;font-size:.95rem;padding:.55rem .9rem;border-radius:2px;border:2px solid #FFD60A;border-bottom-width:5px;color:#FFD60A;background:rgba(8,5,22,.92);cursor:pointer;white-space:nowrap;box-shadow:0 4px 0 rgba(0,0,0,.5),0 0 12px rgba(255,214,10,.4);animation:pbp 2.2s ease-in-out infinite}.pb.on{border-color:#22E58B;color:#22E58B;animation:none;box-shadow:0 4px 0 rgba(0,0,0,.5)}.pb.blocked{border-color:#777;color:#aaa;animation:none}@keyframes pbp{50%{box-shadow:0 4px 0 rgba(0,0,0,.5),0 0 22px rgba(255,214,10,.85)}}` }} />
      <button type="button" className={`pb ${st === 'on' ? 'on' : st === 'blocked' ? 'blocked' : ''}`} onClick={click} disabled={st === 'busy'} title={msg || ''}>{label}</button>
    </>
  );
}
