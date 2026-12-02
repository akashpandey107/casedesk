/* 138 Case Desk — service worker
 * App ki files phone me rakhta hai (tez khulta hai, internet na ho to bhi app khulta hai).
 * index.html hamesha pehle internet se laata hai -> code badalte hi naya version dikhta hai.
 * Data (Apps Script) kabhi cache nahi hota.
 */
const CACHE = 'casedesk-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'];

self.addEventListener('install', (e) => {
  // ek-ek file cache karo: koi file na mile to bhi baaki chal jaaye
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                         // Apps Script POST: seedha internet
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;               // fonts / google: browser khud sambhale
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html')) {
    // pehle internet (naya code), na mile to phone me rakha hua
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone(); caches.open(CACHE).then((c) => c.put('index.html', copy)); return res;
    }).catch(() => caches.match('index.html')));
    return;
  }
  // icons etc: phone se turant, peeche se taaza
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; }).catch(() => hit);
    return hit || net;
  }));
});
