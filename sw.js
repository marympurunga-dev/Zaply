const CACHE = 'zanply-v59';
const PREFS = 'zanply-prefs';
const MEDIA = 'zaply-media'; // downloaded photos, videos, audio and files: never removed by an app update
const SHELL = ['/', '/manifest.json', '/icon-192.png', '/icon-512.png', '/core.js?v=3', '/shared.js?v=1', '/clearfiles.js?v=1', '/offlinemedia.js?v=1', '/privacyfix.js?v=1', '/polish.js?v=1', '/log.js?v=1', '/newintro.js?v=3', '/introstyle.js?v=1', '/chatlook.js?v=1', '/voicefix.js?v=1', '/safety.js?v=1', '/patchone.js?v=2', '/group.js?v=4', '/chats.js?v=4', '/channel.js?v=3', '/status.js?v=1', '/setting.js?v=1', '/devices.js?v=1', '/account.js?v=1', '/privacy.js?v=2', '/appearance.js?v=1', '/notifications.js?v=1', '/storage.js?v=1', '/accessibility.js?v=1', '/language.js?v=1', '/invite.js?v=1', '/premium.js?v=1', '/verification.js?v=1', '/business.js?v=1', '/help.js?v=1', '/feedback.js?v=1', '/terms.js?v=1', '/appinfo.js?v=1', '/profile.js?v=1', '/home.js?v=2', '/call.js?v=2', '/zanai.js?v=2', '/wallet.js?v=1', '/explore.js?v=1', '/notificationbell.js?v=1', '/contacts.js?v=2', '/auth.js?v=2', '/countries.js?v=2', '/editor.js?v=2', '/videoeditor.js?v=1', '/voice.js?v=2', '/location.js?v=1', '/games.js?v=2', '/stats.js?v=1', '/accounts.js?v=1', '/block.js?v=2', '/push.js?v=1', '/native.js?v=1', '/install.js?v=1', '/i18n.js?v=1', '/viewer.js?v=2', '/media.js?v=6', '/composer.js?v=3', '/myprofile.js?v=1', '/chatlock.js?v=1', '/chatselect.js?v=1', '/forward.js?v=1', '/chatmenu.js?v=1', '/attach.js?v=11', '/chatinfo.js?v=1', '/msgmenu.js?v=7', '/applock.js?v=1'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== PREFS && k !== MEDIA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  // live data (messages, profiles, codes) always goes to the network; the app handles being offline itself
  if (same && url.pathname.startsWith('/api/')) return;
  // profile pictures: keep a copy so they still show with no internet
  if (!same) {
    // wallpaper pictures: once a picture has loaded, keep it so it opens instantly and works offline
    if (url.hostname === 'image.pollinations.ai' && req.destination === 'image') {
      e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }))));
      return;
    }
    if (url.hostname === 'res.cloudinary.com' && req.destination === 'image') {
      e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => {
        const net = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      })));
    }
    return;
  }
  const isPage = req.mode === 'navigate';
  const key = isPage ? '/' : req;
  // the app page: ask the network first (so a new version shows up straight away), fall back to the saved copy
  // when there is no internet or the connection is too slow
  if (isPage) {
    e.respondWith(caches.open(CACHE).then((c) => {
      const net = fetch(req).then((res) => { if (res.ok && res.type === 'basic') c.put(key, res.clone()); return res; });
      const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 3500));
      return Promise.race([net, timeout]).catch(() => c.match(key, { ignoreSearch: true }).then((hit) => hit || net.catch(() => caches.match('/'))));
    }));
    return;
  }
  // other files: open straight from the saved copy and refresh it in the background
  e.respondWith(caches.open(CACHE).then((c) => c.match(key).then((hit) => {
    const net = fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') c.put(key, res.clone());
      return res;
    });
    if (hit) { net.catch(() => {}); return hit; }
    return net.catch(() => caches.match('/'));
  })));
});

function readPrefs() {
  return caches.open(PREFS).then((c) => c.match('/__prefs')).then((r) => (r ? r.json() : {})).catch(() => ({}));
}
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch (x) {}
  e.waitUntil(
    Promise.all([self.clients.matchAll({ type: 'window', includeUncontrolled: true }), readPrefs()]).then(([cs, P]) => {
      if (cs.some((c) => c.visibilityState === 'visible')) return; // app is open: no popup needed
      if (P.popup === 'off') return;
      return self.registration.showNotification(d.title || 'Zanply', {
        body: d.body || 'New message',
        icon: '/icon-192.png', badge: '/icon-badge.png',
        tag: d.tag || 'zaply', renotify: true,
        vibrate: Array.isArray(P.vib) ? P.vib : [200, 100, 200],
        silent: !!P.silent, requireInteraction: false, data: { from: d.from || '' },
      });
    })
  );
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const from = (e.notification.data && e.notification.data.from) || '';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
      if (cs.length) { cs[0].postMessage({ openChat: from }); return cs[0].focus(); }
      return self.clients.openWindow('/?chat=' + encodeURIComponent(from));
    })
  );
});
