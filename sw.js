// ใช้แอปออฟไลน์ได้: หน้าแอปโหลดจากเน็ตก่อนเสมอ ถ้าไม่มีเน็ตหรือช้าเกิน 4 วินาทีจึงใช้สำเนาในเครื่อง
// ถ้าเปลี่ยนไฟล์ใน ASSET_FILES ให้เพิ่มเลขเวอร์ชันของ ASSETS
const PREFIX = 'zodiacx-';
const SHELL = PREFIX + 'shell-v1';
const ASSETS = PREFIX + 'assets-v1';
const SHELL_FILES = [
  './',
  'pwa.js',
  'manifest.webmanifest',
  'temple/2570.json',
  'fonts/fonts.css'
];
const ASSET_FILES = [
  'icons/icon-180.png',
  'icons/icon-192.png',
  'fonts/prompt-thai-400.woff2',
  'fonts/prompt-latin-400.woff2',
  'fonts/prompt-thai-600.woff2',
  'fonts/prompt-latin-600.woff2',
  'fonts/sarabun-thai-400.woff2',
  'fonts/sarabun-latin-400.woff2',
  'fonts/sarabun-thai-600.woff2',
  'fonts/sarabun-latin-600.woff2'
];
// ไฟล์จากภายนอกที่เก็บไว้ในเครื่อง (ระบุเวอร์ชันใน URL แล้ว)
const REMOTE_FILES = [];
const REMOTE_PATHS = [
  'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/'
];
// เก็บเพิ่มเมื่อติดตั้งแอปแล้ว
const SAVE_ALL = [];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await (await caches.open(SHELL)).addAll(SHELL_FILES.map(f => new Request(f, { cache: 'reload' })));
    await (await caches.open(ASSETS)).addAll(ASSET_FILES);
    // ไฟล์ภายนอกโหลดไม่ได้ ไม่ควรทำให้ติดตั้งไม่สำเร็จ
    await Promise.allSettled(REMOTE_FILES.map(f => cacheFirst(f)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // โดเมน github.io ใช้ร่วมกับแอปอื่น จึงลบเฉพาะแคชของแอปนี้
    const old = (await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== SHELL && k !== ASSETS);
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'save-all') event.waitUntil((async () => {
    for (const file of SAVE_ALL) await cacheFirst(file).catch(() => {});
  })());
});

async function cacheFirst(url) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(url);
  if (hit) return hit;
  // ขอแบบ CORS เสมอ เพื่อให้ตรวจได้ว่าโหลดสำเร็จจริงก่อนเก็บ
  const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (response.status === 200) await cache.put(url, response.clone());
  return response;
}

async function networkFirst(request, key) {
  const cache = await caches.open(SHELL);
  const network = fetch(request).then(async response => {
    if (response.ok && !response.redirected) await cache.put(key, response.clone());
    return response;
  });
  network.catch(() => {});
  const cached = await cache.match(key);
  if (!cached) return network;
  const slow = new Promise(resolve => setTimeout(resolve, 4000, cached));
  return Promise.race([network.catch(() => cached), slow]);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (REMOTE_PATHS.some(p => url.href.startsWith(p))) { event.respondWith(cacheFirst(url.href)); return; }
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path = url.pathname.slice(scope.pathname.length);
  if (path === '' || path === 'index.html') event.respondWith(networkFirst(request, './'));
  else if (SHELL_FILES.includes(path) || /^temple\/\d{4}\.json$/.test(path)) event.respondWith(networkFirst(request, path));
  else if (/^(fonts|icons|images)\//.test(path)) event.respondWith(cacheFirst(url.href));
});
