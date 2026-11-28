/**
 * The page's side of the background worker (background.worker.ts): started the first time
 * something needs it and kept for the whole visit. Where there are no Web Workers (the tests'
 * jsdom), the same functions run on the page, with the same promises.
 */
import { type Endpoint, type Remote, wrap } from "comlink";
import { type BackgroundApi, backgroundApi } from "./api";

/** The worker's functions, every one answering with a promise. */
export type Background = Remote<BackgroundApi>;

const spawn = (): Endpoint =>
  new Worker(new URL("./background.worker.ts", import.meta.url), {
    type: "module",
    name: "piano-background",
  });

/** The API on this thread, answering with promises like the worker. */
const onThisThread: Background = {
  passwordKey: (username, password) => backgroundApi.passwordKey(username, password),
  buildSegments: async (notes, gapBeats) => backgroundApi.buildSegments(notes, gapBeats),
} as Background;

let createEndpoint: (() => Endpoint) | null = typeof Worker === "undefined" ? null : spawn;
let remote: Background | null = null;

/** The background worker (started on first use), or the same functions here without workers. */
export const background = (): Background =>
  (remote ??= createEndpoint ? wrap<BackgroundApi>(createEndpoint()) : onThisThread);

/** Tests: talk to whatever `factory` returns (one end of a MessageChannel), or, with null, run here. */
export function connectBackground(factory: (() => Endpoint) | null): void {
  createEndpoint = factory;
  remote = null;
}
