import { describe, expect, it } from "vitest";
import { isLive, isPage, isWorkerScript, withRequestUrl, type RequestInfo } from "@/sw/requests";

const info = (path: string, mode: string, sameOrigin = true): RequestInfo => ({
  url: new URL(path, "https://piano-esp32.duckdns.org"),
  request: { mode: mode as RequestMode, destination: "" as RequestDestination },
  sameOrigin,
});

describe("the service worker's routing", () => {
  it("never caches live data: the API, Better Auth, the board's files", () => {
    for (const path of [
      "/api/melodies",
      "/api/auth/get-session",
      "/board/abc/main.py",
      "/internal/accounts/find",
    ])
      expect(isLive(info(path, "cors"))).toBe(true);
    expect(isLive(info("/_next/static/chunks/a.js", "no-cors"))).toBe(false);
    expect(isLive(info("/api/melodies", "cors", false))).toBe(false);
  });

  it("treats navigations as the page", () => {
    expect(isPage(info("/#studio", "navigate"))).toBe(true);
    expect(isPage(info("/", "navigate", false))).toBe(false);
    expect(isPage(info("/icon.svg", "no-cors"))).toBe(false);
  });

  it("gives a worker's script, even a cached one, the URL it was asked for (Turbopack's #params)", async () => {
    const as = (destination: string) => ({
      request: { mode: "same-origin" as RequestMode, destination: destination as RequestDestination },
    });
    expect(isWorkerScript(as("worker"))).toBe(true);
    expect(isWorkerScript(as("script"))).toBe(false);
    const cached = new Response("importScripts()", {
      status: 200,
      headers: { "Content-Type": "text/javascript" },
    });
    Object.defineProperty(cached, "url", {
      value: "https://piano-esp32.duckdns.org/_next/static/chunks/w.js",
    });
    const copy = withRequestUrl(cached);
    expect(copy.url).toBe("");
    expect(copy.headers.get("Content-Type")).toBe("text/javascript");
    expect(await copy.text()).toBe("importScripts()");
  });
});
