/* 138 Case Desk — service worker (v23: tez khulna)
 * App ki files phone me rakhta hai. index.html ab PHONE SE TURANT khulta hai (intezaar nahi),
 * aur peeche se internet se naya version le kar rakh leta hai -> naya code AGLI BAAR kholne pe dikhta hai.
 * Data (Apps Script) kabhi cache nahi hota (app khud aaj ka data phone me rakhta hai).
 */
const CACHE = 'casedesk-v3';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => null))))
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
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  const key = isPage ? 'index.html' : req;
  // phone me rakha hua turant do, peeche se internet se taaza le ke rakh lo
  e.respondWith(caches.open(CACHE).then((c) => c.match(key).then((hit) => {
    const net = fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res && res.ok) c.put(key, res.clone());
      return res;
    }).catch(() => hit);
    if (hit) { e.waitUntil(net.catch(() => null)); return hit; }
    return net;
  })));
});
