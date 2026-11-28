/**
 * Where the Studio gets the playback timeline of its melody (lib/timeline.ts, buildSegments). The
 * engine asks for it whenever the notes change and plays with the answer: in the browser it's
 * computed in the background worker, so a long melody edited while it plays doesn't cost the page
 * a frame; where there are no workers (the tests), it's computed at once.
 */
import { buildSegments, type Segment, type TimedNote } from "@/lib/timeline";
import { background } from "@/worker/client";

export interface TimelineSource {
  /** Ask for the timeline of these notes; the latest request is the one that counts. */
  request(notes: readonly TimedNote[], gapBeats: number): void;
  /** The timeline of the latest request, or null while it's being computed. */
  current(): Segment[] | null;
}

/** Computes each timeline at once, on this thread. */
export function immediateTimeline(): TimelineSource {
  let segments: Segment[] | null = null;
  return {
    request: (notes, gapBeats) => void (segments = buildSegments(notes, gapBeats)),
    current: () => segments,
  };
}

/** Computes each timeline with `build` (the background worker); an answer to an older request is dropped. */
export function deferredTimeline(
  build: (notes: TimedNote[], gapBeats: number) => Promise<Segment[]>,
): TimelineSource {
  let requested = 0;
  let latest: { version: number; segments: Segment[] } | null = null;
  return {
    request(notes, gapBeats) {
      const version = ++requested;
      // Plain copies: what's posted to the worker is cloned, and the editor's notes carry extra fields.
      const plain = notes.map(({ id, p, s, d }) => ({ id, p, s, d }));
      build(plain, gapBeats).then(
        (segments) => {
          if (version === requested) latest = { version, segments };
        },
        (error: unknown) => console.error("The playback timeline could not be computed", error),
      );
    },
    current: () => (latest?.version === requested ? latest.segments : null),
  };
}

/** The background worker's timeline in the browser; an immediate one without workers. */
export const defaultTimeline = (): TimelineSource =>
  typeof Worker === "undefined"
    ? immediateTimeline()
    : deferredTimeline((notes, gapBeats) => background().buildSegments(notes, gapBeats));
