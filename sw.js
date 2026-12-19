/**
 * sw.js – Service Worker (Offline-Fähigkeit)
 * ------------------------------------------------------------------
 * - App-Dateien: "Netzwerk zuerst, sonst Cache" → Updates kommen sofort an,
 *   ohne Netz (Funkloch, Flugmodus) läuft trotzdem alles.
 * - Leaflet & Schriften (CDN): "Cache zuerst" (feste Versionen).
 * - Kartenkacheln (OpenStreetMap): einmal gesehene Kacheln bleiben im
 *   Cache (max. ca. 600), damit die Karte auch offline grob funktioniert.
 * - Wetter (Open-Meteo) wird nicht angefasst; die App merkt sich selbst
 *   die letzte Vorhersage.
 *
 * Bei Änderungen an der App: CACHE_VERSION hochzählen.
 * ------------------------------------------------------------------
 */

const CACHE_VERSION = 'v10';
const APP_CACHE = `rom-app-${CACHE_VERSION}`;
const CDN_CACHE = 'rom-cdn-v1';
const KACHEL_CACHE = 'rom-kacheln-v1';
const MAX_KACHELN = 600;

const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './fotos.js',
  './daten/reise.js',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

const CDN_FILES = [
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const appCache = await caches.open(APP_CACHE);
    await appCache.addAll(APP_SHELL);
    try {
      const cdn = await caches.open(CDN_CACHE);
      await cdn.addAll(CDN_FILES);
    } catch (err) {
      console.warn('[SW] Leaflet konnte nicht vorgeladen werden:', err);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const behalten = [APP_CACHE, CDN_CACHE, KACHEL_CACHE];
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('rom-') && !behalten.includes(k)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function netzZuerst(request) {
  const cache = await caches.open(APP_CACHE);
  try {
    // 'no-cache': beim Server nachfragen, ob es eine neue Version gibt (sonst hält der
    // Browser die Dateien bis zu 10 Minuten fest und Änderungen kommen verspätet an)
    const antwort = await fetch(request, { cache: 'no-cache' });
    if (antwort.ok) cache.put(request, antwort.clone());
    return antwort;
  } catch {
    return (await cache.match(request, { ignoreSearch: true }))
      || (request.mode === 'navigate' ? cache.match('./index.html') : Response.error());
  }
}

async function cacheZuerst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const treffer = await cache.match(request);
  if (treffer) return treffer;
  const antwort = await fetch(request);
  if (antwort.ok || antwort.type === 'opaque') cache.put(request, antwort.clone());
  return antwort;
}

async function kachel(request) {
  const cache = await caches.open(KACHEL_CACHE);
  const treffer = await cache.match(request);
  if (treffer) return treffer;
  try {
    const antwort = await fetch(request);
    if (antwort.ok) {
      await cache.put(request, antwort.clone());
      const keys = await cache.keys();
      if (keys.length > MAX_KACHELN) await Promise.all(keys.slice(0, keys.length - MAX_KACHELN).map((k) => cache.delete(k)));
    }
    return antwort;
  } catch {
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) { event.respondWith(netzZuerst(request)); return; }
  if (url.hostname.endsWith('tile.openstreetmap.org')) { event.respondWith(kachel(request)); return; }
  if (url.hostname === 'unpkg.com' || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheZuerst(request, CDN_CACHE));
  }
});
