/// <reference lib="webworker" />
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

/*
 * Service worker. It precaches the app shell, code, and bundled lesson content
 * so the app opens offline. Nothing else is cached: user data stays in
 * IndexedDB, and external links are never stored.
 */
declare const self: ServiceWorkerGlobalScope

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// Client-side routes (e.g. /knowledge/…) load the cached app shell when offline.
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))

// A waiting update activates only when the page asks for it ("Update now").
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting()
})
