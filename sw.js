// Mystic Wizard offline: speichert das Spiel beim ersten Besuch auf dem Gerät.
// - Seite und Gestaltung kommen zuerst aus dem Netz, damit neue Versionen sofort da sind.
//   Ohne Internet oder bei sehr langsamem Netz springt die gespeicherte Fassung ein.
// - Bilder, Schriften und Programmteile kommen sofort vom Gerät und werden im Hintergrund aufgefrischt.
// - Fremde Server (Werbung, Mehrspieler-Vermittlung) fasst dieses Skript nicht an.
const CACHE = 'mystic-wizard-1';
const FILES = [
    "./",
    "datenschutz.html",
    "manifest.webmanifest",
    "icon-192.png",
    "assets/3d/jester-bg.webp",
    "assets/3d/jester-fig.webp",
    "assets/3d/suit-blue-bg.webp",
    "assets/3d/suit-blue-fig.webp",
    "assets/3d/suit-green-bg.webp",
    "assets/3d/suit-green-fig.webp",
    "assets/3d/suit-red-bg.webp",
    "assets/3d/suit-red-fig.webp",
    "assets/3d/suit-yellow-bg.webp",
    "assets/3d/suit-yellow-fig.webp",
    "assets/3d/wizard-bg.webp",
    "assets/3d/wizard-fig.webp",
    "assets/background.webp",
    "assets/fonts/almendra-latin-400-normal.woff2",
    "assets/fonts/almendra-latin-700-normal.woff2",
    "assets/fonts/cinzel-decorative-latin-700-normal.woff2",
    "assets/fonts/cinzel-decorative-latin-900-normal.woff2",
    "assets/suit-blue-klein.webp",
    "assets/suit-green-klein.webp",
    "assets/suit-red-klein.webp",
    "assets/suit-yellow-klein.webp",
    "assets/tailwind.css",
    "assets/vendor/peerjs-1.5.4.min.js"
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE)
        .then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
        .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
    event.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k.startsWith('mystic-wizard-') && k !== CACHE).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});

// Netzantwort holen und merken
async function refresh(request, key) {
    const answer = await fetch(request, { cache: 'no-cache' });
    if (answer.ok) (await caches.open(CACHE)).put(key, answer.clone());
    return answer;
}
async function networkFirst(event, key) {
    const saved = await caches.match(key), net = refresh(event.request.mode === 'navigate' ? event.request.url : event.request, key);
    if (!saved) return net;
    event.waitUntil(net.catch(() => {}));
    const late = new Promise(done => setTimeout(() => done(saved), 4000));
    return Promise.race([net.then(a => a.ok ? a : saved, () => saved), late]);
}
async function savedFirst(event) {
    const saved = await caches.match(event.request), net = refresh(event.request, event.request);
    if (!saved) return net;
    event.waitUntil(net.catch(() => {}));
    return saved;
}
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url), home = new URL('./', self.location).pathname;
    if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(home)) return;
    const path = url.pathname.slice(home.length);
    // ?room=… gehört nicht in den Schlüssel, es ist immer dieselbe Seite
    if (path === '' || path === 'index.html') event.respondWith(networkFirst(event, home));
    else if (path === 'datenschutz.html' || path.endsWith('.css')) event.respondWith(networkFirst(event, url.pathname));
    else if (path.startsWith('assets/') || path === 'icon-192.png' || path === 'manifest.webmanifest') event.respondWith(savedFirst(event));
});
