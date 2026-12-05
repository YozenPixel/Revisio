/* Service worker de Revisio.
 *
 * Ce fichier n'est pas servi tel quel : scripts/postbuild.mjs le copie dans
 * dist/client/sw.js en remplissant ses deux marqueurs par les valeurs exactes
 * du build. Il n'est enregistré qu'en production (voir src/main.tsx), donc le
 * serveur de développement et son rechargement à chaud restent intacts.
 *
 * Stratégie :
 *   - pages  : réseau d'abord, puis la dernière coquille connue hors ligne ;
 *   - fichiers : cache d'abord, puisque leur nom contient déjà leur empreinte.
 */

const VERSION = '__VERSION__'
const CACHE = `revisio-${VERSION}`
const SHELL = '/index.html'
const PRECACHE = __PRECACHE__

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      // Chaque fichier est mis en cache séparément : un fichier manquant ne
      // doit pas faire échouer toute l'installation.
      await Promise.all(
        PRECACHE.map(async (url) => {
          try {
            const response = await fetch(new Request(url, { cache: 'reload' }))
            if (response.ok) await cache.put(url, response)
          } catch {
            // Déjà hors ligne : le gestionnaire de fetch comblera les trous.
          }
        }),
      )
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => (key.startsWith('revisio-') || key.startsWith('mianatra-')) && key !== CACHE)
          .map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})

async function cachedOrNetworked(request) {
  const cache = await caches.open(CACHE)
  const hit = await cache.match(request)
  if (hit) return hit
  const response = await fetch(request)
  if (response.ok && response.type === 'basic') await cache.put(request, response.clone())
  return response
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/api/')) return

  // Une page : on prend la version fraîche quand le réseau répond, sinon la
  // dernière coquille mise en cache. Toutes les routes de l'application
  // retombent sur index.html, donc une seule coquille suffit hors ligne.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request)
          if (response.ok) {
            const cache = await caches.open(CACHE)
            await cache.put(SHELL, response.clone())
          }
          return response
        } catch {
          const cached = await caches.match(SHELL)
          if (cached) return cached
          return new Response(
            '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Hors ligne</title>' +
              '<body style="font:16px system-ui;padding:2rem;text-align:center">' +
              '<h1>Hors ligne</h1><p>Ouvre l’application une fois avec du réseau pour qu’elle se garde en mémoire.</p></body></html>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
          )
        }
      })(),
    )
    return
  }

  // Les fichiers portent leur empreinte dans leur nom : ils ne changent jamais
  // sous la même URL, donc le cache d'abord est sûr et instantané.
  event.respondWith(
    cachedOrNetworked(request).catch(async () => (await caches.match(request)) || Response.error()),
  )
})
