const CACHE = 'jpbox-e2e61088';
const ARCHIVOS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,500;1,900&display=swap",
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('jpbox-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
const guardar = (req, res) => {
  if (res.ok || res.type === 'opaque') { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
  return res;
};
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith('http')) return;
  // La página se pide primero a la red para recibir actualizaciones; lo demás sale de la copia guardada
  e.respondWith(req.mode === 'navigate'
    ? fetch(req).then(r => guardar(req, r)).catch(() => caches.match('index.html'))
    : caches.match(req).then(r => r || fetch(req).then(x => guardar(req, x))));
});
