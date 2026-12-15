// Ground Zero Muri service worker: push notifications + icon badge counter.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

async function getCount() {
  try { const c = await caches.open('gz-badge'); const r = await c.match('/__badge'); return r ? parseInt(await r.text(), 10) || 0 : 0; } catch (e) { return 0; }
}
async function setCount(n) {
  try { const c = await caches.open('gz-badge'); await c.put('/__badge', new Response(String(n))); } catch (e) {}
  try { if (n > 0) await self.navigator.setAppBadge(n); else await self.navigator.clearAppBadge(); } catch (e) {}
}

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { title: 'Ground Zero Muri', body: event.data ? event.data.text() : '' }; }
  event.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'Ground Zero Muri', {
      body: d.body || '',
      icon: '/pwa-icon?s=192',
      badge: '/pwa-icon?s=96',
      tag: d.tag || undefined,
      renotify: !!(d.tag && d.renotify),
      vibrate: [200, 100, 200],
      data: { url: d.url || '/' },
    });
    await setCount((await getCount()) + 1);
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil((async () => {
    await setCount(0);
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if ('focus' in c) { try { await c.navigate(url); } catch (e) {} return c.focus(); }
    }
    return self.clients.openWindow(url);
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'clear-badge') event.waitUntil(setCount(0));
});
