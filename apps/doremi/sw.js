/* doremi © 2026 My Little Studio. PolyForm Noncommercial 1.0.0, voir LICENSE. */
/* doremi : service worker (fonctionnement hors ligne)
 * Stratégie « stale-while-revalidate » : l'app s'ouvre tout de suite depuis le cache,
 * puis les fichiers sont mis à jour en arrière-plan. Une nouvelle version publiée
 * apparaît donc au 2e lancement. Changer VERSION force un nettoyage complet du cache.
 * Rien d'autre n'est stocké : uniquement les fichiers de l'app.
 */
const VERSION = 'doremi-v16';

// Fichiers indispensables (l'installation échoue s'il en manque un)
const CORE = [
  './',
  'index.html',
  'style.css',
  'i18n.js',
  'script.js',
  'icon.svg',
  'images/little-musician.png',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];
// Fichiers facultatifs (la police n'est peut-être pas encore ajoutée)
const OPTIONAL = ['fonts/Nunito-VariableFont_wght.ttf'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(CORE);
    await Promise.all(OPTIONAL.map((url) => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('doremi-') && n !== VERSION).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // rien d'extérieur n'est mis en cache

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    // Page d'accueil : même réponse quelle que soit l'adresse (avec ou sans « index.html », paramètres…)
    const key = req.mode === 'navigate' ? './' : req;
    const cached = await cache.match(key, { ignoreSearch: true });

    const network = fetch(req)
      .then((res) => {
        if (res.ok && res.type === 'basic') cache.put(key, res.clone());
        return res;
      })
      .catch(() => null);

    if (cached) {
      event.waitUntil(network);   // mise à jour en arrière-plan
      return cached;
    }
    const res = await network;
    return res || new Response('', { status: 504, statusText: 'Hors ligne' });
  })());
});
