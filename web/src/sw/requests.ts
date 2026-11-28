/**
 * Which requests the service worker (worker.ts) handles how. Pure functions of the request, so they
 * are tested without a service worker.
 */

/** What Serwist gives each runtime-caching matcher (the part used here). */
export interface RequestInfo {
  url: URL;
  request: Pick<Request, "mode" | "destination">;
  sameOrigin: boolean;
}

/**
 * Live data: the REST API and Better Auth (/api), the board's updates (/board) and the PC's
 * internal API. Always the network, never a cached copy.
 */
export const isLive = ({ url, sameOrigin }: RequestInfo): boolean =>
  sameOrigin && /^\/(api|board|internal)\//.test(url.pathname);

/** Opening or reloading the page (#piano, #studio: one page). */
export const isPage = ({ request, sameOrigin }: RequestInfo): boolean =>
  sameOrigin && request.mode === "navigate";

/** A Web Worker's script (the background worker's, src/worker/). */
export const isWorkerScript = ({ request }: Pick<RequestInfo, "request">): boolean =>
  request.destination === "worker";

/**
 * A copy of a cached response with no URL of its own, so the page takes the request's. Turbopack
 * starts a worker from a bootstrap script whose configuration travels in the URL's fragment
 * (`turbopack-worker-….js#params=…`). A worker's location is its script's response URL; a cached
 * response keeps the URL it was stored under, which has no fragment, so the worker wouldn't find
 * its configuration ("Missing worker bootstrap config"). A response built here has an empty URL,
 * and then the browser uses the request's, fragment included.
 */
export const withRequestUrl = (response: Response): Response =>
  new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
