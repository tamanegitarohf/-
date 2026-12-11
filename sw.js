/* 通信がなくても開けるように、アプリ一式を端末に保存しておく。
 * ファイルを直して公開し直したら、下の VERSION の数字を上げる。 */
const VERSION = 'hb-match-1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('hb-match-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  // スプレッドシートへの送信など、アプリ以外の通信には手を出さない
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 保存してあるものをすぐ返す（電波の弱い会場でも待たされない）
  e.respondWith(caches.open(VERSION).then(c =>
    c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req))));
});
