/**
 * What the background worker (background.worker.ts) computes off the page's main thread:
 *
 * - the key sent instead of the password: PBKDF2-SHA256 stretched 100 000 times, at every login
 *   and sign-up (lib/credentials.ts);
 * - the playback timeline of a melody: which notes sound from when to when and the buzzer's one
 *   frequency for each stretch (lib/timeline.ts), again after every edit while it plays.
 *
 * Plain functions, so the tests (and browsers without workers) call them directly.
 */
import { passwordKey } from "@/lib/credentials";
import { buildSegments, type Segment, type TimedNote } from "@/lib/timeline";

export const backgroundApi = {
  passwordKey: (username: string, password: string): Promise<string> => passwordKey(username, password),
  buildSegments: (notes: readonly TimedNote[], gapBeats: number): Segment[] => buildSegments(notes, gapBeats),
};

export type BackgroundApi = typeof backgroundApi;
