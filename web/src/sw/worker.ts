/// <reference lib="webworker" />
/**
 * The service worker (Serwist), built by src/app/serwist/[path]/route.ts into /serwist/sw.js and
 * registered by components/ui/ServiceWorker.tsx, so the page opens without a connection — a phone
 * that has lost the classroom's WiFi, or the online site without internet — and the piano, the
 * Studio and its draft keep working on the phone's own sound:
 *
 * - at install it precaches the build (the page's scripts and styles) and the page itself;
 * - the page: network first (an update shows up at once), the cached copy without a connection;
 * - the API, Better Auth and the board's files: always the network (the class, accounts and
 *   melodies need the PC or the internet);
 * - the rest: Serwist's defaults for Next.js;
 * - a Web Worker's script, wherever it comes from, keeps the URL it was asked for (requests.ts,
 *   withRequestUrl): Turbopack's workers read their configuration from it.
 */
import { defaultCache } from "@serwist/turbopack/worker";
import {
  CacheFirst,
  NetworkFirst,
  NetworkOnly,
  Serwist,
  type PrecacheEntry,
  type SerwistGlobalConfig,
  type SerwistPlugin,
} from "serwist";
import { isLive, isPage, isWorkerScript, withRequestUrl } from "./requests";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const PAGES = "pages";

/** Gives a worker's script, cached or not, the URL it was asked for (requests.ts, withRequestUrl). */
const workerScripts: SerwistPlugin = {
  handlerWillRespond: async ({ request, response }) =>
    isWorkerScript({ request }) ? withRequestUrl(response) : response,
};

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: { plugins: [workerScripts] },
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    { matcher: isLive, handler: new NetworkOnly() },
    {
      matcher: isPage,
      handler: new NetworkFirst({
        cacheName: PAGES,
        networkTimeoutSeconds: 4,
        matchOptions: { ignoreSearch: true },
      }),
    },
    // Precached scripts go through the precache's plugin above; any other worker script, through this.
    { matcher: isWorkerScript, handler: new CacheFirst({ cacheName: "workers", plugins: [workerScripts] }) },
    ...defaultCache,
  ],
});

// The page itself, so it opens offline even before it's reloaded once
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(PAGES).then((cache) => cache.add("/"))),
);
serwist.addEventListeners();
