// Where the Studio's playback timeline comes from: at once (tests) or deferred (the background worker).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { freqOf } from "@/lib/notes";
import { buildSegments, type Segment, type TimedNote } from "@/lib/timeline";
import { StudioEngine } from "@/studio/engine";
import { deferredTimeline, immediateTimeline } from "@/studio/timeline-source";

const notes: TimedNote[] = [
  { id: 1, p: 60, s: 0, d: 1 },
  { id: 2, p: 64, s: 1, d: 1 },
];

/** A deferred timeline whose answers the test releases one by one. */
function controlled() {
  const pending: { notes: TimedNote[]; resolve: (s: Segment[]) => void; reject: (e: Error) => void }[] = [];
  const source = deferredTimeline(
    (n) => new Promise<Segment[]>((resolve, reject) => pending.push({ notes: n, resolve, reject })),
  );
  return { source, pending };
}

describe("timeline sources", () => {
  it("an immediate one answers at once", () => {
    const source = immediateTimeline();
    expect(source.current()).toBeNull();
    source.request(notes, 0);
    expect(source.current()).toEqual(buildSegments(notes, 0));
  });

  it("a deferred one answers when the worker does, sends plain notes and drops older answers", async () => {
    const { source, pending } = controlled();
    source.request([{ ...notes[0]!, rec: false } as TimedNote], 0);
    expect(pending[0]!.notes).toEqual([notes[0]]);
    source.request(notes, 0);
    expect(source.current()).toBeNull();
    pending[1]!.resolve(buildSegments(notes, 0));
    pending[0]!.resolve([]);
    await Promise.resolve();
    expect(source.current()).toEqual(buildSegments(notes, 0));
  });

  it("logs a failure and keeps waiting", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { source, pending } = controlled();
    source.request(notes, 0);
    pending[0]!.reject(new Error("worker gone"));
    await Promise.resolve();
    await Promise.resolve();
    expect(source.current()).toBeNull();
    expect(error).toHaveBeenCalled();
  });
});

describe("the Studio with a deferred timeline", () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] }));
  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it("starts sounding once the timeline arrives", async () => {
    const { source, pending } = controlled();
    const outputs: number[] = [];
    let now = 0;
    const studio = new StudioEngine({
      sound: { output: (f) => outputs.push(f), unlockAudio() {}, click() {} },
      toast() {},
      now: () => now,
      timeline: source,
    });
    studio.attach(document.body.appendChild(document.createElement("div")));
    studio.setActive(true);
    studio.load({
      id: "m",
      name: "Song",
      bpm: 120,
      notes: [{ p: 60, s: 0, d: 1 }],
      public: false,
      owner: "ana",
    });
    studio.play();
    expect(outputs.filter((f) => f > 0)).toEqual([]); // silence while the timeline is computed
    pending.at(-1)!.resolve(buildSegments([{ id: 1, p: 60, s: 0, d: 1 }], 0));
    await Promise.resolve();
    now += 2;
    vi.advanceTimersByTime(2);
    expect(outputs.at(-1)).toBe(freqOf(60));
    studio.stop();
  });
});
