// The background worker (src/worker): its functions, through Comlink as the page calls them, and on
// this thread where there are no workers.
import { expose } from "comlink";
import { afterEach, describe, expect, it } from "vitest";
import { passwordKey } from "@/lib/credentials";
import { buildSegments } from "@/lib/timeline";
import { backgroundApi } from "@/worker/api";
import { background, connectBackground } from "@/worker/client";

const notes = [
  { id: 1, p: 60, s: 0, d: 2 },
  { id: 2, p: 64, s: 1, d: 2 },
];

describe("the background worker", () => {
  afterEach(() => connectBackground(null));

  it("answers through Comlink with what the page would compute itself", async () => {
    const { port1, port2 } = new MessageChannel();
    expose(backgroundApi, port1);
    connectBackground(() => port2);
    expect(await background().passwordKey("ana", "secret1")).toBe(await passwordKey("ana", "secret1"));
    const segments = await background().buildSegments(notes, 0);
    expect(segments).toEqual(buildSegments(notes, 0));
    expect(segments[1]!.ids).toEqual(new Set([1, 2])); // a Set survives the trip
    port1.close();
    port2.close();
  });

  it("runs on this thread where there are no workers", async () => {
    connectBackground(null);
    expect(await background().buildSegments(notes, 0)).toEqual(buildSegments(notes, 0));
  });
});
