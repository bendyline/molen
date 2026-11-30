/**
 * The ambient lane of an Earth recording: traffic, pedestrians, trains, aircraft and boats as
 * packed poses. A crowd of a few hundred agents moves every tick, and keeping each tick's
 * component objects would hold hundreds of megabytes for two minutes; their poses packed into
 * typed arrays hold about 52 bytes an agent a sample.
 *
 * The ambient renderer draws an agent from its transform, its `speed`, `since` and `hidden`, and
 * fields fixed for its life (kind, type, colour, size, corridor, spawn tick), plus a pedestrian's
 * `figure`. Those fixed fields are kept by reference from the first object that carried them (and
 * again whenever one of them changes); the rest of an agent's state (lane, distance along it,
 * route) is not recorded, and a replayed agent carries what it had when it was first seen.
 *
 * Related: clip-recorder.ts (captures it), clip.ts (applies it).
 */

import { AmbientAgent, type AmbientAgentData } from '@bendyline/molen-ambient/kernel';
import {
  componentHandle,
  type JsonObject,
  Transform,
  type World,
} from '@bendyline/molen-kernel/world';

const Figure = componentHandle('figure');
const HIDDEN = 1;
/** Typed arrays plus two references per agent a sample, and the block's own objects. */
const AGENT_BYTES = 3 * 8 + 4 * 4 + 4 + 4 + 1 + 2 * 8;
const BLOCK_BYTES = 320;

/** One ambient agent's lifetime on the tape. */
interface AmbientLife {
  readonly id: string;
  /** The latest object whose fixed fields differ from the one before. */
  base: Readonly<AmbientAgentData>;
  /** Its `figure` (pedestrians), as first seen. */
  readonly figure: Readonly<JsonObject> | undefined;
  /** The last capture tick that saw it. */
  seen: number;
}

/** Every ambient agent at one capture. */
export interface AmbientBlock {
  readonly tick: number;
  readonly lives: readonly AmbientLife[];
  readonly bases: readonly Readonly<AmbientAgentData>[];
  readonly pos: Float64Array;
  readonly rot: Float32Array;
  readonly speed: Float32Array;
  readonly since: Int32Array;
  readonly flags: Uint8Array;
}

/** The ambient agents of a world over time. */
export class AmbientTape {
  private blocks: AmbientBlock[] = [];
  private head = 0;
  private readonly lives = new Map<string, AmbientLife>();
  private lastTick = Number.NEGATIVE_INFINITY;
  private heldBytes = 0;

  get bytes(): number {
    return this.heldBytes;
  }

  /** Record every ambient agent of `world` as of `tick`. */
  capture(world: World, tick: number): void {
    const rows = world.query(AmbientAgent, Transform);
    const count = rows.count();
    const lives: AmbientLife[] = [];
    const bases: Readonly<AmbientAgentData>[] = [];
    const pos = new Float64Array(count * 3);
    const rot = new Float32Array(count * 4);
    const speed = new Float32Array(count);
    const since = new Int32Array(count);
    const flags = new Uint8Array(count);
    let i = 0;
    for (const [id, a, t] of rows) {
      if (i >= count) break;
      const agent = a as Readonly<AmbientAgentData>;
      let life = this.lives.get(id);
      // An id not seen at the last capture is a new life (ids are not normally reused).
      if (life === undefined || life.seen !== this.lastTick) {
        life = { id, base: agent, figure: world.get(id, Figure), seen: tick };
        this.lives.set(id, life);
      } else if (!sameFixedFields(life.base, agent)) {
        life.base = agent;
      }
      life.seen = tick;
      lives.push(life);
      bases.push(life.base);
      pos[i * 3] = t.pos[0];
      pos[i * 3 + 1] = t.pos[1];
      pos[i * 3 + 2] = t.pos[2];
      rot[i * 4] = t.rot[0];
      rot[i * 4 + 1] = t.rot[1];
      rot[i * 4 + 2] = t.rot[2];
      rot[i * 4 + 3] = t.rot[3];
      speed[i] = agent.speed;
      since[i] = agent.since;
      flags[i] = agent.hidden === true ? HIDDEN : 0;
      i++;
    }
    const block: AmbientBlock = {
      tick,
      lives,
      bases,
      pos: i === count ? pos : pos.slice(0, i * 3),
      rot: i === count ? rot : rot.slice(0, i * 4),
      speed: i === count ? speed : speed.slice(0, i),
      since: i === count ? since : since.slice(0, i),
      flags: i === count ? flags : flags.slice(0, i),
    };
    this.blocks.push(block);
    this.heldBytes += ambientBlockBytes(block);
    this.lastTick = tick;
    // Forget lives that have left, so the map stays the size of the crowd.
    if (this.lives.size > lives.length) {
      for (const [id, life] of this.lives) if (life.seen !== tick) this.lives.delete(id);
    }
  }

  /** Forget blocks only needed before `tick` (the one in force at `tick` stays). */
  trim(tick: number): void {
    const keep = blockAtOrBefore(this.blocks, this.head, tick);
    while (this.head < keep) {
      this.heldBytes -= ambientBlockBytes(this.blocks[this.head] as AmbientBlock);
      this.head++;
    }
    if (this.head > 64 && this.head * 2 > this.blocks.length) {
      this.blocks = this.blocks.slice(this.head);
      this.head = 0;
    }
  }

  /** The blocks for `[from, to]`, starting with the one in force at `from`. */
  slice(from: number, to: number): AmbientBlock[] {
    const start = Math.max(this.head, blockAtOrBefore(this.blocks, this.head, from));
    const out: AmbientBlock[] = [];
    for (let i = start; i < this.blocks.length; i++) {
      const block = this.blocks[i] as AmbientBlock;
      if (block.tick > to) break;
      out.push(block);
    }
    return out;
  }

  clear(): void {
    this.blocks = [];
    this.head = 0;
    this.lives.clear();
    this.lastTick = Number.NEGATIVE_INFINITY;
    this.heldBytes = 0;
  }
}

/**
 * Put the ambient agents of the block in force at `tick` into `world`: spawn the ones it lacks,
 * pose the rest, and destroy ones an earlier apply added that this block does not hold.
 * `applied` is the set of ids the previous apply left in the world, updated in place.
 */
export function applyAmbientBlocks(
  blocks: readonly AmbientBlock[],
  world: World,
  tick: number,
  applied: Set<string>,
): void {
  const index = blockAtOrBefore(blocks, 0, tick);
  const block = index < 0 ? undefined : blocks[index];
  const present = new Set<string>();
  if (block !== undefined) {
    for (let i = 0; i < block.lives.length; i++) {
      const life = block.lives[i] as AmbientLife;
      const base = block.bases[i] as Readonly<AmbientAgentData>;
      const agent: AmbientAgentData = {
        ...base,
        speed: block.speed[i] as number,
        since: block.since[i] as number,
      };
      if (((block.flags[i] as number) & HIDDEN) !== 0) agent.hidden = true;
      else delete agent.hidden;
      const transform = {
        pos: [
          block.pos[i * 3] as number,
          block.pos[i * 3 + 1] as number,
          block.pos[i * 3 + 2] as number,
        ] as [number, number, number],
        rot: [
          block.rot[i * 4] as number,
          block.rot[i * 4 + 1] as number,
          block.rot[i * 4 + 2] as number,
          block.rot[i * 4 + 3] as number,
        ] as [number, number, number, number],
      };
      present.add(life.id);
      if (!world.exists(life.id)) {
        world.spawnRaw(
          {
            ambientAgent: agent,
            transform,
            ...(life.figure !== undefined ? { figure: life.figure as JsonObject } : {}),
          },
          life.id,
        );
      } else {
        world.set(life.id, AmbientAgent, agent);
        world.set(life.id, Transform, transform);
      }
    }
  }
  for (const id of applied) if (!present.has(id) && world.exists(id)) world.destroy(id);
  applied.clear();
  for (const id of present) applied.add(id);
}

/** Index of the last block at or before `tick` in `blocks[head..]`, or `head - 1` if none is. */
function blockAtOrBefore(blocks: readonly AmbientBlock[], head: number, tick: number): number {
  let lo = head;
  let hi = blocks.length - 1;
  let found = head - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if ((blocks[mid] as AmbientBlock).tick <= tick) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

/** An estimate of the heap a block holds, bytes. */
export function ambientBlockBytes(block: AmbientBlock): number {
  return BLOCK_BYTES + block.lives.length * AGENT_BYTES;
}

/** The fields the renderer reads that stay fixed for an agent's life. */
function sameFixedFields(a: Readonly<AmbientAgentData>, b: Readonly<AmbientAgentData>): boolean {
  return (
    a.kind === b.kind &&
    a.type === b.type &&
    a.color === b.color &&
    a.length === b.length &&
    a.width === b.width &&
    a.spawnedTick === b.spawnedTick &&
    a.consist === b.consist &&
    a.carIndex === b.carIndex &&
    a.air?.y0 === b.air?.y0 &&
    a.air?.y1 === b.air?.y1
  );
}
