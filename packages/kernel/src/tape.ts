/**
 * A tape of a `World`'s entities over time, for looking back at what happened (a replay camera,
 * a video of the last half minute) when re-simulating from inputs is not an option. A world whose
 * systems read clocks or streamed data cannot be stepped again to the same place, so the tape
 * records state, not inputs.
 *
 * It costs little because the world never changes a stored object: `set`, `patch` and `spawn`
 * always install a new one (see the aliasing rule on `WorldOptions`). A capture therefore compares
 * each stored reference with the last one it kept and keeps only the new ones, by reference, with
 * no cloning. A component that does not change between captures costs nothing after its first.
 * The world's own dirty tracking and delta stream are left untouched.
 *
 * The contract a host signs is the world's: never mutate what you read. An object changed in
 * place changes the tape's history with it.
 *
 * `slice` freezes a span for playback, and `WorldTapeSlice.applyTo` puts the state at any tick
 * into another world (a passive one nobody steps), adopting the recorded objects by reference, so
 * code that reads a live world draws a recorded one unchanged.
 *
 * A slice can leave the process: `slice.toData()` is its content as plain data (the recorded
 * objects themselves, by reference, so a writer can store an object shared across ticks once),
 * and `worldTapeSliceFromData` makes a slice of such data again (molen-earth's clip files).
 */

import type { EngineEvent, EntityId, JsonObject, JsonValue } from '@bendyline/molen-schema';
import type { World } from './world';

/** `createWorldTape` options. */
export interface WorldTapeOptions {
  /**
   * Leave an entity off the tape: asked once when an entity is first captured (and again if its
   * id is destroyed and spawned anew). A host records some entities its own way (packed poses
   * for crowds, say) and skips them here.
   */
  skipEntity?: (id: EntityId, world: World) => boolean;
  /** Record events the world emits (default true). */
  events?: boolean;
}

/** An event the world emitted, with the tick of the state it belongs to. */
export interface WorldTapeEvent {
  /** The tick whose state first follows the event (an event in step `t` belongs to `t + 1`). */
  tick: number;
  event: EngineEvent;
}

/** The recorded entities of a world, captured at the ticks a host chooses. */
export interface WorldTape {
  /**
   * Record the world's state as of `tick` (default `world.tick`). Ticks must increase. Inside a
   * system, pass `ctx.tick + 1`: the state a system leaves is the state of the next tick, which is
   * the tick the world reports once the step returns. Never throws on world content.
   */
  capture(tick?: number): void;
  /** The first tick whose state can be reconstructed, or undefined before the first capture. */
  readonly first: number | undefined;
  /** The last captured tick, or undefined before the first capture. */
  readonly last: number | undefined;
  /** Ticks captured, oldest first (after trimming, the first may be earlier than `first`). */
  captures(): readonly number[];
  /**
   * Forget what is only needed for ticks before `tick`. The state at `tick` and later stays
   * reconstructible; `first` becomes `tick` when it was earlier.
   */
  trim(tick: number): void;
  /** Freeze the span `[from, to]` (default everything kept) for playback. */
  slice(from?: number, to?: number): WorldTapeSlice;
  /** An estimate of the heap the tape holds, in bytes (shared component objects included). */
  readonly bytes: number;
  /** Change entries kept (one per component per change, plus entity lifetimes). */
  readonly entries: number;
  /** Forget everything; the next capture starts afresh. */
  clear(): void;
  /** Stop listening to the world's events. The tape stays readable. */
  dispose(): void;
}

/** Options for `WorldTapeSlice.applyTo`. */
export interface WorldTapeApplyOptions {
  /** Set the target world's tick to the applied tick (default true). */
  setTick?: boolean;
}

/** A frozen span of a tape: later captures and trims of the tape do not change it. */
export interface WorldTapeSlice {
  readonly first: number;
  readonly last: number;
  readonly tickRate: number;
  /** Ticks captured within the span, oldest first. */
  readonly captures: readonly number[];
  /** Entity ids alive at `tick`, in the order they were first captured. */
  entitiesAt(tick: number): EntityId[];
  /** A component of an entity at `tick` (the recorded object itself: do not mutate it). */
  get(id: EntityId, component: string, tick: number): Readonly<JsonObject> | undefined;
  /** Every component of an entity at `tick`, or undefined when it is not alive then. */
  componentsAt(id: EntityId, tick: number): Record<string, Readonly<JsonObject>> | undefined;
  /** Events whose tick is in `(from, to]`, in emission order. */
  events(from: number, to: number): WorldTapeEvent[];
  /**
   * Make `world` hold the recorded state at `tick` for every entity the slice knows: alive ones
   * get exactly their recorded components (adopted by reference), ones not alive then are
   * destroyed. Entities the slice never saw are left alone, so a host can keep its own beside the
   * recording. Meant for a passive world nobody steps; the world's dirty tracking is not touched.
   */
  applyTo(world: World, tick: number, options?: WorldTapeApplyOptions): void;
  /** An estimate of the heap the slice holds, in bytes. */
  readonly bytes: number;
  /**
   * The slice as plain data (see the file comment): its recorded objects by reference, for a
   * writer to store, and `worldTapeSliceFromData` to read back.
   */
  toData(): WorldTapeData;
}

/** A slice's content as plain data (`WorldTapeSlice.toData`). */
export interface WorldTapeData {
  first: number;
  last: number;
  tickRate: number;
  captures: number[];
  events: WorldTapeEvent[];
  lives: WorldTapeLifeData[];
  /** Each component's estimated size in bytes (for `bytes`). */
  sizes: [string, number][];
}

/** One entity life in `WorldTapeData`. */
export interface WorldTapeLifeData {
  id: EntityId;
  seq: number;
  born: number;
  died: number;
  tracks: { name: string; ticks: number[]; values: (JsonObject | null)[] }[];
}

/** A slice of data from `WorldTapeSlice.toData` (read from a file, say). */
export function worldTapeSliceFromData(data: WorldTapeData): WorldTapeSlice {
  const lives: Life[] = data.lives.map((life) => ({
    id: life.id,
    seq: life.seq,
    born: life.born,
    died: life.died,
    skip: false,
    seen: 0,
    tracks: new Map(
      life.tracks.map((track) => [
        track.name,
        {
          name: track.name,
          ticks: [...track.ticks],
          // null stands for a removal (JSON has no undefined).
          values: track.values.map((value) => (value === null ? undefined : value)),
          head: 0,
          seen: 0,
        },
      ]),
    ),
  }));
  return createSlice(
    lives,
    data.first,
    data.last,
    data.tickRate,
    [...data.captures],
    [...data.events],
    new Map(data.sizes),
  );
}

/** One component of one entity life: its value from each change on. */
interface Track {
  readonly name: string;
  ticks: number[];
  /** `undefined` from a tick on means the component was removed. */
  values: (JsonObject | undefined)[];
  head: number;
  /** Capture serial that last saw the component present. */
  seen: number;
  /**
   * The estimated size of this entity's component, measured from its first value: an entity's
   * own, since one name's values differ by entity (a train's lead keeps a trail of track a
   * thousand points long that its cars' states lack).
   */
  size?: number;
}

/** One lifetime of an entity id: from the first capture it was alive to the first it was not. */
interface Life {
  readonly id: EntityId;
  /** Discovery order, so entity order follows creation order. */
  readonly seq: number;
  readonly born: number;
  died: number;
  readonly skip: boolean;
  readonly tracks: Map<string, Track>;
  /** Capture serial that last saw the entity alive. */
  seen: number;
}

/** Rough heap cost of a tick/value pair in a track (two array slots). */
const ENTRY_BYTES = 16;
const LIFE_BYTES = 160;
const TRACK_BYTES = 96;
const EVENT_BYTES = 48;

/**
 * Start a tape of `world`. Capture when you like (each tick, every other tick, each frame);
 * `createWorldTape` itself only listens for events.
 */
export function createWorldTape(world: World, options: WorldTapeOptions = {}): WorldTape {
  const internal = world._internal();
  const skipEntity = options.skipEntity;
  /** Every life kept, in discovery order (dead ones until trimmed away). */
  let lives: Life[] = [];
  /** The current life of each id the world holds. */
  const current = new Map<EntityId, Life>();
  let captureTicks: number[] = [];
  let captureHead = 0;
  let events: WorldTapeEvent[] = [];
  let eventHead = 0;
  let first: number | undefined;
  let last: number | undefined;
  let serial = 0;
  let seq = 0;
  let entries = 0;
  let valueBytes = 0;
  const sizes = new Map<string, number>();

  /**
   * A track's value size, measured once from its first value. Measured once per component name
   * instead, a 40-car train counted each car's small state at its lead's size, 25 times too much,
   * and a recorder cut the take short at its byte cap. `sizes` keeps the first size per name for
   * slices.
   */
  const sizeOf = (track: Track, value: JsonObject): number => {
    if (track.size === undefined) {
      track.size = estimateJsonBytes(value, 6);
      if (!sizes.has(track.name)) sizes.set(track.name, track.size);
    }
    return track.size;
  };

  const push = (track: Track, tick: number, value: JsonObject | undefined): void => {
    track.ticks.push(tick);
    track.values.push(value);
    entries++;
    valueBytes += ENTRY_BYTES + (value === undefined ? 0 : sizeOf(track, value));
  };

  const unsubscribe =
    options.events === false
      ? undefined
      : world.on('*', (event, ctx) => {
          events.push({ tick: ctx.tick + 1, event });
        });

  const tape: WorldTape = {
    capture(tick = world.tick) {
      if (last !== undefined && tick <= last) {
        throw new Error(`tape capture ticks must increase: ${tick} after ${last}`);
      }
      serial++;
      // Lives: who is alive now. Pending spawns (inside a system) count from their flush.
      for (const id of internal.entities) {
        let life = current.get(id);
        if (life === undefined) {
          let skip = false;
          try {
            skip = skipEntity?.(id, world) === true;
          } catch {
            // A host predicate that throws must not fault the world it runs inside.
            skip = false;
          }
          life = { id, seq: seq++, born: tick, died: Infinity, skip, tracks: new Map(), seen: 0 };
          current.set(id, life);
          lives.push(life);
          entries++;
          valueBytes += LIFE_BYTES;
        }
        life.seen = serial;
      }
      if (current.size !== internal.entities.size) {
        for (const [id, life] of current) {
          if (life.seen === serial) continue;
          life.died = tick;
          current.delete(id);
        }
      }
      // Components: keep each reference that changed since the last capture.
      for (const [name, store] of internal.stores) {
        for (const [id, data] of store) {
          const life = current.get(id);
          if (life === undefined || life.skip || life.seen !== serial) continue;
          let track = life.tracks.get(name);
          if (track === undefined) {
            track = { name, ticks: [], values: [], head: 0, seen: serial };
            life.tracks.set(name, track);
            valueBytes += TRACK_BYTES;
            push(track, tick, data);
            continue;
          }
          track.seen = serial;
          if (track.values[track.values.length - 1] !== data) push(track, tick, data);
        }
      }
      // Components removed from a live entity since the last capture.
      for (const life of current.values()) {
        if (life.skip) continue;
        for (const track of life.tracks.values()) {
          if (track.seen === serial) continue;
          if (track.values[track.values.length - 1] !== undefined) push(track, tick, undefined);
        }
      }
      captureTicks.push(tick);
      if (first === undefined) first = tick;
      last = tick;
    },

    get first() {
      return first;
    },
    get last() {
      return last;
    },

    captures() {
      return captureTicks.slice(captureHead);
    },

    trim(tick) {
      if (first === undefined || last === undefined || tick <= first) return;
      const keep = Math.min(tick, last);
      // Lives that ended by `keep` are not needed for any tick from `keep` on.
      let dropped = 0;
      for (const life of lives) {
        if (life.died <= keep) {
          dropped++;
          entries -= 1 + trackEntries(life);
          valueBytes -= LIFE_BYTES + lifeBytes(life, sizes);
          continue;
        }
        for (const track of life.tracks.values()) {
          // Keep the last change at or before `keep` as the baseline.
          const index = lastAtOrBefore(track.ticks, track.head, keep);
          if (index <= track.head) continue;
          const removed = index - track.head;
          entries -= removed;
          valueBytes -= removed * ENTRY_BYTES + countValues(track, track.head, index, sizes);
          track.head = index;
          if (track.head > 32 && track.head * 2 > track.ticks.length) {
            track.ticks = track.ticks.slice(track.head);
            track.values = track.values.slice(track.head);
            track.head = 0;
          }
        }
      }
      if (dropped > 0) lives = lives.filter((life) => life.died > keep);
      while (captureHead < captureTicks.length && (captureTicks[captureHead] as number) < keep) {
        captureHead++;
      }
      if (captureHead > 64 && captureHead * 2 > captureTicks.length) {
        captureTicks = captureTicks.slice(captureHead);
        captureHead = 0;
      }
      while (eventHead < events.length && (events[eventHead] as WorldTapeEvent).tick <= keep) {
        eventHead++;
      }
      if (eventHead > 64 && eventHead * 2 > events.length) {
        events = events.slice(eventHead);
        eventHead = 0;
      }
      first = keep;
    },

    slice(from = first, to = last) {
      if (from === undefined || to === undefined || first === undefined) {
        throw new Error('the tape has no captures to slice');
      }
      if (to < from) throw new Error(`slice end ${to} is before its start ${from}`);
      const start = Math.max(from, first);
      const sliced: Life[] = [];
      for (const life of lives) {
        if (life.skip || life.born > to || life.died <= start) continue;
        const tracks = new Map<string, Track>();
        for (const [name, track] of life.tracks) {
          const lo = Math.max(track.head, lastAtOrBefore(track.ticks, track.head, start));
          let hi = lastAtOrBefore(track.ticks, track.head, to);
          if (hi < lo) hi = lo;
          // A track whose first change is after `to` has nothing in the span.
          if ((track.ticks[lo] as number) > to) continue;
          tracks.set(name, {
            name,
            ticks: track.ticks.slice(lo, hi + 1),
            values: track.values.slice(lo, hi + 1),
            head: 0,
            seen: 0,
          });
        }
        sliced.push({
          id: life.id,
          seq: life.seq,
          born: life.born,
          died: life.died,
          skip: false,
          tracks,
          seen: 0,
        });
      }
      const spanEvents = events.slice(eventHead).filter((e) => e.tick > start && e.tick <= to);
      const spanCaptures = captureTicks.slice(captureHead).filter((t) => t >= start && t <= to);
      return createSlice(sliced, start, to, world.tickRate, spanCaptures, spanEvents, sizes);
    },

    get bytes() {
      return valueBytes + (events.length - eventHead) * EVENT_BYTES;
    },
    get entries() {
      return entries + (events.length - eventHead);
    },

    clear() {
      lives = [];
      current.clear();
      captureTicks = [];
      captureHead = 0;
      events = [];
      eventHead = 0;
      first = undefined;
      last = undefined;
      entries = 0;
      valueBytes = 0;
    },

    dispose() {
      unsubscribe?.();
    },
  };
  return tape;
}

function createSlice(
  lives: Life[],
  first: number,
  last: number,
  tickRate: number,
  captures: number[],
  events: WorldTapeEvent[],
  sizes: ReadonlyMap<string, number>,
): WorldTapeSlice {
  const byId = new Map<EntityId, Life[]>();
  for (const life of lives) {
    const list = byId.get(life.id);
    if (list === undefined) byId.set(life.id, [life]);
    else list.push(life);
  }
  let bytes = events.length * EVENT_BYTES;
  for (const life of lives) bytes += LIFE_BYTES + lifeBytes(life, sizes);
  /** The life each target world holds for each id, so a reborn id drops its old components. */
  const applied = new WeakMap<World, Map<EntityId, Life>>();

  const lifeAt = (id: EntityId, tick: number): Life | undefined => {
    for (const life of byId.get(id) ?? []) {
      if (life.born <= tick && tick < life.died) return life;
    }
    return undefined;
  };

  return {
    first,
    last,
    tickRate,
    captures: Object.freeze(captures),
    bytes,

    entitiesAt(tick) {
      const out: EntityId[] = [];
      for (const life of lives) if (life.born <= tick && tick < life.died) out.push(life.id);
      return out;
    },

    get(id, component, tick) {
      const track = lifeAt(id, tick)?.tracks.get(component);
      return track === undefined ? undefined : valueAt(track, tick);
    },

    componentsAt(id, tick) {
      const life = lifeAt(id, tick);
      if (life === undefined) return undefined;
      const out: Record<string, Readonly<JsonObject>> = {};
      for (const [name, track] of life.tracks) {
        const value = valueAt(track, tick);
        if (value !== undefined) out[name] = value;
      }
      return out;
    },

    events(from, to) {
      return events.filter((e) => e.tick > from && e.tick <= to);
    },

    toData() {
      return {
        first,
        last,
        tickRate,
        captures: [...captures],
        events: events.map((event) => ({ tick: event.tick, event: event.event })),
        sizes: [...sizes],
        lives: lives.map((life) => ({
          id: life.id,
          seq: life.seq,
          born: life.born,
          died: life.died,
          tracks: [...life.tracks.values()].map((track) => ({
            name: track.name,
            ticks: track.ticks.slice(track.head),
            values: track.values.slice(track.head).map((value) => value ?? null),
          })),
        })),
      };
    },

    applyTo(world, tick, options = {}) {
      const internal = world._internal();
      let held = applied.get(world);
      if (held === undefined) {
        held = new Map();
        applied.set(world, held);
      }
      let structure = false;
      const store = (name: string): Map<EntityId, JsonObject> => {
        let s = internal.stores.get(name);
        if (s === undefined) {
          s = new Map();
          internal.stores.set(name, s);
        }
        return s;
      };
      const removeEntity = (id: EntityId): void => {
        for (const s of internal.stores.values()) if (s.delete(id)) structure = true;
        if (internal.entities.delete(id)) structure = true;
      };
      for (const [id, list] of byId) {
        let alive: Life | undefined;
        for (const life of list) {
          if (life.born <= tick && tick < life.died) {
            alive = life;
            break;
          }
        }
        const previous = held.get(id);
        if (alive === undefined) {
          if (previous !== undefined || internal.entities.has(id)) removeEntity(id);
          held.delete(id);
          continue;
        }
        if (previous !== alive) {
          // Another life (or something else) held the id: start from no components.
          if (previous !== undefined || internal.entities.has(id)) removeEntity(id);
          held.set(id, alive);
        }
        if (!internal.entities.has(id)) {
          internal.entities.add(id);
          structure = true;
        }
        for (const [name, track] of alive.tracks) {
          const value = valueAt(track, tick);
          const s = store(name);
          const now = s.get(id);
          if (value === undefined) {
            if (now !== undefined) {
              s.delete(id);
              structure = true;
            }
          } else if (now !== value) {
            s.set(id, value);
            if (now === undefined) structure = true;
          }
        }
      }
      if (structure) internal.bumpStructure();
      if (options.setTick !== false) internal.setTick(tick);
    },
  };
}

/** The value of a track at `tick`: its last change at or before it. */
function valueAt(track: Track, tick: number): JsonObject | undefined {
  const index = lastAtOrBefore(track.ticks, track.head, tick);
  if (index < track.head || (track.ticks[index] as number) > tick) return undefined;
  return track.values[index];
}

/** Index of the last entry at or before `tick` in `ticks[head..]`, or `head - 1` when none is. */
function lastAtOrBefore(ticks: readonly number[], head: number, tick: number): number {
  let lo = head;
  let hi = ticks.length - 1;
  let found = head - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if ((ticks[mid] as number) <= tick) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

function trackEntries(life: Life): number {
  let n = 0;
  for (const track of life.tracks.values()) n += track.ticks.length - track.head;
  return n;
}

function lifeBytes(life: Life, sizes: ReadonlyMap<string, number>): number {
  let bytes = 0;
  for (const track of life.tracks.values()) {
    bytes +=
      TRACK_BYTES +
      (track.ticks.length - track.head) * ENTRY_BYTES +
      countValues(track, track.head, track.ticks.length, sizes);
  }
  return bytes;
}

function countValues(
  track: Track,
  from: number,
  to: number,
  sizes: ReadonlyMap<string, number>,
): number {
  const size = track.size ?? sizes.get(track.name) ?? 0;
  let n = 0;
  for (let i = from; i < to; i++) if (track.values[i] !== undefined) n++;
  return n * size;
}

/**
 * A rough heap size for a JSON value: V8 object and array headers, 8 bytes a number, two a string
 * character. Deep values are cut off at `depth` and counted as one small object.
 */
export function estimateJsonBytes(value: JsonValue, depth = 8): number {
  if (value === null || typeof value === 'boolean') return 8;
  if (typeof value === 'number') return 8;
  if (typeof value === 'string') return 16 + value.length * 2;
  if (depth <= 0) return 32;
  if (Array.isArray(value)) {
    let bytes = 16 + value.length * 8;
    for (const item of value) {
      if (item !== null && typeof item === 'object') bytes += estimateJsonBytes(item, depth - 1);
      else if (typeof item === 'string') bytes += 16 + item.length * 2;
    }
    return bytes;
  }
  let bytes = 24;
  for (const key of Object.keys(value)) {
    const item = (value as Record<string, JsonValue>)[key] as JsonValue;
    bytes += 8;
    if (item !== null && typeof item === 'object') bytes += estimateJsonBytes(item, depth - 1);
    else if (typeof item === 'string') bytes += 16 + item.length * 2;
  }
  return bytes;
}
