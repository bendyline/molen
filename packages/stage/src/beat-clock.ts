// The beat clock: how a set piece moves through its beats and shots, whoever draws it. A player (on
// its own canvas, or on location in the Earth view) calls `tick(dt)` each frame and gets the
// camera pose of the moment; the clock starts each beat's acts when their time comes (through the
// player's `BeatActs`), finishes the acts of a beat moved on early, says which shot is on, and ends
// the piece. The host sets the pace: `auto` moves on when a beat's time is up, `tap` holds a line
// until `advance()` (after its least time). Pure: no DOM, no three.js, so it is tested alone.

import { type SetPieceCameraPose, type SetPieceShot, shotPose } from './director';
import type { PlannedAct, PlannedBeat, SetPiecePlan } from './set-piece';

/** How a set piece ended. */
export type SetPieceOutcome = 'completed' | 'skipped' | 'cancelled';

/** A set piece playing: what a host steers. */
export interface SetPiecePlayback {
  readonly state: 'playing' | 'paused' | SetPieceOutcome;
  /** The beat playing (an index into the plan's beats). */
  readonly beat: number;
  /** Seconds into the beat. */
  readonly time: number;
  /** Settles when the piece ends however it ends; never rejects. */
  readonly finished: Promise<SetPieceOutcome>;
  /** Move on from this beat (held until its least time has passed): a tap, a key. */
  advance(): void;
  /** End the piece now. */
  skip(): void;
  pause(): void;
  resume(): void;
  /** A line lasts this long (a host that speaks it knows how long it takes); undefined restores it. */
  setBeatSeconds(beat: number, seconds: number | undefined): void;
}

/** What a player does with the acts the clock hands it. */
export interface BeatActs {
  /** Start an act of beat `beat`; `clock` is the piece's time, seconds. */
  start(act: PlannedAct, beat: number, clock: number): void;
  /** Bring every act of `beat` still running to its end at once (the beat was moved on early). */
  finish(beat: number): void;
  /** Step running acts to the piece's time, seconds. */
  step(clock: number): void;
}

/** What the clock tells as it goes. */
export interface BeatClockEvents {
  beat?(index: number, beat: PlannedBeat): void;
  cue?(name: string, beat: number): void;
  shot?(shot: SetPieceShot): void;
  end?(outcome: SetPieceOutcome): void;
}

export interface BeatClockOptions {
  /** The cut (read each tick: a player may shoot it again for a new frame shape). */
  shots(): readonly SetPieceShot[];
  acts: BeatActs;
  /** `auto` (default) or `tap`. */
  pace?: 'auto' | 'tap';
  /** `still` holds each shot at its opening framing: only cuts move the eye (reduced motion). */
  motion?: 'full' | 'still';
  on?: BeatClockEvents;
}

/** A playback the player drives: `start()` once, then `tick(dt)` every frame. */
export interface BeatClock extends SetPiecePlayback {
  /** Begin with the first beat. */
  start(): void;
  /** Advance by `dt` seconds (none while paused) and return this moment's camera, if any. */
  tick(dt: number): SetPieceCameraPose | undefined;
  /** End as `cancelled` (the host took the stage away). */
  cancel(): void;
}

/** A clock for `plan`: see the file comment. */
export function createBeatClock(plan: SetPiecePlan, options: BeatClockOptions): BeatClock {
  const pace = options.pace ?? 'auto';
  const acts = options.acts;
  const on = options.on ?? {};
  let state: SetPiecePlayback['state'] = 'playing';
  let index = -1;
  let beatTime = 0;
  let clock = 0;
  let advanceWanted = false;
  let currentShot: SetPieceShot | undefined;
  let lastCamera: SetPieceCameraPose | undefined;
  /** Acts waiting for their moment on the piece's clock. */
  let pending: { act: PlannedAct; beat: number; at: number }[] = [];
  const overrides = new Map<number, number>();
  let settle: (outcome: SetPieceOutcome) => void = () => undefined;
  const finished = new Promise<SetPieceOutcome>((resolve) => {
    settle = resolve;
  });

  const beatSeconds = (b: PlannedBeat): number => overrides.get(b.index) ?? b.seconds;
  const over = (): boolean => state === 'completed' || state === 'skipped' || state === 'cancelled';
  const end = (outcome: SetPieceOutcome): void => {
    if (over()) return;
    state = outcome;
    on.end?.(outcome);
    settle(outcome);
  };
  const startBeat = (i: number): void => {
    // A beat moved on before its time finishes what it started (nobody is left mid-stride, or
    // walking through the next shot); a beat that does not wait for its acts leaves them going.
    const leaving = plan.beats[index];
    if (leaving !== undefined && beatSeconds(leaving) > 0 && beatTime < beatSeconds(leaving)) {
      acts.finish(index);
      for (const p of pending.filter((p) => p.beat === index)) acts.start(p.act, p.beat, clock);
      pending = pending.filter((p) => p.beat !== index);
    }
    index = i;
    beatTime = 0;
    advanceWanted = false;
    const beat = plan.beats[i];
    if (beat === undefined) {
      end('completed');
      return;
    }
    for (const act of beat.acts) {
      if (act.at <= 0) acts.start(act, i, clock);
      else pending.push({ act, beat: i, at: clock + act.at });
    }
    on.beat?.(i, beat);
    if (beat.cue !== undefined) on.cue?.(beat.cue, i);
    // A beat with no time of its own starts its acts and gives way at once.
    if (beatSeconds(beat) <= 0) startBeat(i + 1);
  };
  const shotAt = (beat: number, t: number): { shot: SetPieceShot; u: number } | undefined => {
    const list = options.shots().filter((s) => s.beat === beat);
    if (list.length === 0) return undefined;
    let current = list[0] as SetPieceShot;
    for (const s of list) if (s.at <= t) current = s;
    const next = list.find((s) => s.at > current.at);
    const b = plan.beats[beat] as PlannedBeat;
    const endAt = next?.at ?? Math.max(current.at + 0.5, b.seconds);
    return { shot: current, u: (t - current.at) / Math.max(0.1, endAt - current.at) };
  };

  return {
    get state() {
      return state;
    },
    get beat() {
      return index;
    },
    get time() {
      return beatTime;
    },
    finished,
    start() {
      if (index === -1 && !over()) startBeat(0);
    },
    tick(dt) {
      if (over() || index === -1) return lastCamera;
      if (state === 'paused') return lastCamera;
      const step = Math.max(0, Number.isFinite(dt) ? dt : 0);
      beatTime += step;
      clock += step;
      const due = pending.filter((p) => p.at <= clock);
      pending = pending.filter((p) => p.at > clock);
      for (const p of due) acts.start(p.act, p.beat, clock);
      acts.step(clock);
      const beat = plan.beats[index];
      if (beat === undefined) return lastCamera;
      const at = shotAt(index, beatTime);
      if (at !== undefined) {
        if (at.shot !== currentShot) {
          currentShot = at.shot;
          on.shot?.(at.shot);
        }
        lastCamera = shotPose(at.shot, options.motion === 'still' ? 0 : at.u);
      }
      const seconds = beatSeconds(beat);
      const waitsForTap = pace === 'tap' && beat.kind === 'line';
      const done = waitsForTap
        ? beatTime >= beat.minSeconds && advanceWanted
        : beatTime >= seconds || (advanceWanted && beatTime >= beat.minSeconds);
      if (done) startBeat(index + 1);
      return lastCamera;
    },
    advance() {
      if (state === 'playing') advanceWanted = true;
    },
    skip() {
      end('skipped');
    },
    pause() {
      if (state === 'playing') state = 'paused';
    },
    resume() {
      if (state === 'paused') state = 'playing';
    },
    setBeatSeconds(beat, seconds) {
      if (seconds === undefined) overrides.delete(beat);
      else overrides.set(beat, Math.max(0.3, seconds));
    },
    cancel() {
      end('cancelled');
    },
  };
}
