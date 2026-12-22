// Asking the room for a song. Your own player changes at once; the room is told a moment later.
// Pressing "Next song" several times sends only the last pick, and if the room turns a pick down
// (somebody else changed the song a second ago) we wait and ask again instead of snapping back.
export type RoomJb = { s: number; k: number; at: number; by: string; now: number };

export const OWN_GAP = 550; // the room takes a new pick from the same person after 500 ms
export const ROOM_GAP = 4100; // and from anyone else after 4 s (worker/src/hangout.js)
const TRIES = 4;
const STALE = 15000; // offline this long: the room's own song wins

export class SongAsk {
  private want: { s: number; k: number; since: number } | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private lastSent = 0;
  private tries = 0;
  /** post returns false when there is no connection. */
  private post: (s: number, k: number) => boolean;
  constructor(post: (s: number, k: number) => boolean) { this.post = post; }

  pick(s: number, k: number) {
    this.want = { s, k, since: Date.now() }; this.tries = 0;
    this.later(this.lastSent + OWN_GAP - Date.now());
  }
  /**
   * The room says what is playing. 'mine': our pick went through. 'wait': ours is still on its way,
   * keep playing it. 'room': play what the room plays.
   */
  heard(m: RoomJb, me: string): 'mine' | 'wait' | 'room' {
    const w = this.want;
    if (!w || Date.now() - w.since > STALE) { this.drop(); return 'room'; }
    const refused = m.now > m.at; // a change carries its own time; a refusal repeats the old one
    if (!refused && m.by === me && m.s === w.s && m.k === w.k) { this.drop(); return 'mine'; }
    if (refused && this.timer === undefined) {
      if (++this.tries >= TRIES) { this.drop(); return 'room'; }
      this.later(m.at + ROOM_GAP - m.now);
    }
    return 'wait';
  }
  private later(ms: number) {
    clearTimeout(this.timer);
    const go = () => { this.timer = undefined; const w = this.want; if (w && this.post(w.s, w.k)) this.lastSent = Date.now(); };
    if (ms <= 0) go(); else this.timer = setTimeout(go, ms);
  }
  private drop() { this.want = null; clearTimeout(this.timer); this.timer = undefined; }
}
