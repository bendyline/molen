/**
 * Pleasure and work boats under way on open water near the camera: speedboats, sailboats, fishing
 * boats and the odd tug, wandering lakes, bays and sounds the map draws as water polygons with no
 * route on them (the ambient kernel's vessels keep to mapped ferry routes).
 *
 * Each boat holds a heading and steers by looking ahead along it through the clearance field the
 * harbor tiles keep (meters to the nearest shore, dock, building or moored boat): an open way ahead
 * lets it drift, a closed one turns it toward the nearest open bearing, and a boat with nowhere to
 * go slows and comes about. Boats appear on open water out of the camera's way, leave when it is
 * far behind, and keep clear of one another.
 *
 * A boat gives way to a swimmer: one in the water near it, or ahead of it within its stopping
 * distance, makes it heave to (stop, holding its heading, or turning away from one ahead too close
 * to stop short of) until they have swum clear, so it neither runs them down nor sails off as they
 * reach it. A boat `held` in {@link HarborCruising.step} (being boarded) stays where it is, and
 * {@link HarborCruising.remove} takes it away.
 *
 * Related: harbors.ts (tiles, drawing), harbor-moorings.ts.
 */

/** What the water is like at a point: its surface height and the open water around it. */
export interface HarborWaterSample {
  height: number;
  /** Meters to the nearest shore, dock, building or moored boat (0 off the water). */
  clearance: number;
}

/** Undefined where no harbor tile is known (treated as closed). */
export type HarborWaterSampler = (x: number, z: number) => HarborWaterSample | undefined;

export interface HarborCruisingKind {
  id: string;
  length: number;
  width: number;
  /** Cruising speed, m/s. */
  cruise: number;
  /** Fastest turn under way, rad/s. */
  turnRate: number;
  /** Open water it keeps around itself, meters. */
  clearance: number;
  weight: number;
  /** Heels under sail and shows its sails. */
  sails: boolean;
  /** Bow lifts at speed (planing hull). */
  planing: boolean;
  paints: readonly string[];
}

export interface HarborCruisingBoat {
  readonly id: number;
  readonly kind: HarborCruisingKind;
  x: number;
  y: number;
  z: number;
  /** Heading of the bow (0 faces +Z). */
  yaw: number;
  speed: number;
  /** Turn being made, rad/s (positive to port in X/Z): banks a planing hull. */
  turn: number;
  readonly paint?: string;
  /** 0..1, for bobbing out of step. */
  readonly phase: number;
  /** Heel to starboard (+1) or port (-1) under sail. */
  readonly tack: number;
  desired: number;
  target: number;
  wander: number;
  steerIn: number;
  stuck: number;
  lost: number;
  /** Stopped for a swimmer (see {@link SWIMMER_CLEAR}). */
  hoveTo: boolean;
  /** Turning away while it stops, from a swimmer ahead too close to stop short of: -1, 0 or 1. */
  dodge: number;
}

/** A person in the water the boats give way to, at X/Z. */
export interface HarborSwimmer {
  x: number;
  z: number;
}

export interface HarborCruisingBudget {
  /** Boats under way at once. */
  count: number;
  /** Spawn between these distances from the camera, meters. */
  near: number;
  far: number;
  /** Leave beyond this distance. */
  keep: number;
}

/** A small seeded generator (mulberry32). */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wrap = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));
/** Bearings tried, nearest first, when the way ahead is closed. */
const OFFSETS = [0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.5, 2.9];
/**
 * Meters of water between a boat's hull and a swimmer within which it heaves to: at least
 * {@link SWIMMER_NEAR}, more ahead of it at speed (what it takes to stop, plus
 * {@link SWIMMER_MARGIN}). It gets under way again once they are {@link SWIMMER_CLEAR} farther off.
 */
const SWIMMER_NEAR = 30;
const SWIMMER_MARGIN = 12;
const SWIMMER_CLEAR = 15;

/** A boat's braking, m/s² (as `steer` slows it). */
function braking(kind: HarborCruisingKind): number {
  return Math.max(0.25, kind.cruise / 7) * 1.6;
}

export class HarborCruising {
  readonly boats: HarborCruisingBoat[] = [];
  private readonly next: () => number;
  private spawnIn = 0;
  private serial = 0;

  /** `kinds`: the boats that may set out, the same everywhere or by the camera's X/Z. */
  constructor(
    private readonly kinds:
      | readonly HarborCruisingKind[]
      | ((x: number, z: number) => readonly HarborCruisingKind[]),
    seed = 0x5eab0a7,
  ) {
    this.next = random(seed);
  }

  /** Remove every boat (ambient life off, a new place). */
  clear(): void {
    this.boats.length = 0;
  }

  /** Whether the way from (x, z) along `yaw` is open for `distance` meters. */
  open(
    sample: HarborWaterSampler,
    x: number,
    z: number,
    yaw: number,
    distance: number,
    clearance: number,
  ): boolean {
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const step = Math.max(6, clearance * 0.6);
    for (let d = step; d <= distance + 1e-6; d += step) {
      const s = sample(x + fx * d, z + fz * d);
      if (s === undefined || s.clearance < clearance) return false;
    }
    return true;
  }

  /** Take boat `id` off the water (boarded and replaced by a drivable boat). */
  remove(id: number): void {
    const index = this.boats.findIndex((boat) => boat.id === id);
    if (index >= 0) this.boats.splice(index, 1);
  }

  /**
   * Move the boats `dt` seconds on, give way to `swimmers`, and let boats come and go around the
   * camera. A `held` boat (being boarded) neither moves nor leaves.
   */
  step(
    dt: number,
    camera: readonly [number, number, number],
    sample: HarborWaterSampler,
    budget: HarborCruisingBudget,
    swimmers: readonly HarborSwimmer[] = [],
    held?: (boat: HarborCruisingBoat) => boolean,
  ): void {
    if (dt <= 0) return;
    const boats = this.boats;
    for (let i = boats.length - 1; i >= 0; i--) {
      const boat = boats[i] as HarborCruisingBoat;
      if (held?.(boat) === true) continue;
      this.giveWay(boat, swimmers);
      this.steer(boat, dt, sample);
      const far = Math.hypot(boat.x - camera[0], boat.z - camera[2]) > budget.keep;
      if (far || boat.stuck > 8 || boat.lost > 4) boats.splice(i, 1);
    }
    // Over budget: the newest leave first, never one being boarded.
    for (let i = boats.length - 1; i >= 0 && boats.length > budget.count; i--)
      if (held?.(boats[i] as HarborCruisingBoat) !== true) boats.splice(i, 1);
    this.spawnIn -= dt;
    if (boats.length < budget.count && this.spawnIn <= 0) {
      this.spawnIn = 0.35;
      this.spawn(camera, sample, budget);
    }
  }

  private spawn(
    camera: readonly [number, number, number],
    sample: HarborWaterSampler,
    budget: HarborCruisingBudget,
  ): void {
    const kind = this.pickKind(
      typeof this.kinds === 'function' ? this.kinds(camera[0], camera[2]) : this.kinds,
    );
    if (kind === undefined) return;
    for (let attempt = 0; attempt < 10; attempt++) {
      const angle = this.next() * Math.PI * 2;
      // Uniform over the ring's area, so the far water is not left emptier than the near.
      const r = Math.sqrt(
        budget.near * budget.near +
          this.next() * (budget.far * budget.far - budget.near * budget.near),
      );
      const x = camera[0] + Math.sin(angle) * r;
      const z = camera[2] + Math.cos(angle) * r;
      const here = sample(x, z);
      if (here === undefined || here.clearance < kind.clearance * 1.6) continue;
      if (this.boats.some((b) => Math.hypot(b.x - x, b.z - z) < 60 + b.kind.length + kind.length))
        continue;
      const start = this.next() * Math.PI * 2;
      let yaw: number | undefined;
      for (let k = 0; k < 8 && yaw === undefined; k++) {
        const candidate = start + (k * Math.PI) / 4;
        if (this.open(sample, x, z, candidate, 60, kind.clearance)) yaw = candidate;
      }
      if (yaw === undefined) continue;
      const paint =
        kind.paints.length > 0
          ? kind.paints[Math.floor(this.next() * kind.paints.length) % kind.paints.length]
          : undefined;
      const speed = kind.cruise * (0.75 + this.next() * 0.35);
      this.boats.push({
        id: ++this.serial,
        kind,
        x,
        y: here.height,
        z,
        yaw,
        speed,
        turn: 0,
        ...(paint !== undefined ? { paint } : {}),
        phase: this.next(),
        tack: this.next() < 0.5 ? -1 : 1,
        desired: yaw,
        target: speed,
        wander: 0,
        steerIn: this.next() * 0.4,
        stuck: 0,
        lost: 0,
        hoveTo: false,
        dodge: 0,
      });
      return;
    }
  }

  private pickKind(kinds: readonly HarborCruisingKind[]): HarborCruisingKind | undefined {
    const total = kinds.reduce((sum, k) => sum + k.weight, 0);
    let left = this.next() * total;
    for (const kind of kinds) {
      left -= kind.weight;
      if (left < 0) return kind;
    }
    return kinds.at(-1);
  }

  /**
   * Heave to for a swimmer within reach of the hull (farther ahead of the bow at speed: what it
   * takes to stop, see {@link SWIMMER_NEAR}); get under way once every swimmer is clear.
   */
  private giveWay(boat: HarborCruisingBoat, swimmers: readonly HarborSwimmer[]): void {
    const kind = boat.kind;
    const fx = Math.sin(boat.yaw);
    const fz = Math.cos(boat.yaw);
    const stopping = (boat.speed * boat.speed) / (2 * braking(kind));
    let near = false;
    let clear = true;
    let dodge = 0;
    for (const swimmer of swimmers) {
      const dx = swimmer.x - boat.x;
      const dz = swimmer.z - boat.z;
      const forward = dx * fx + dz * fz;
      const lateral = dx * fz - dz * fx;
      // Water between the hull (its length by its width) and the swimmer.
      const water = Math.hypot(
        Math.max(0, Math.abs(forward) - kind.length / 2),
        Math.max(0, Math.abs(lateral) - kind.width / 2),
      );
      const ahead = forward > 0 && Math.abs(lateral) < kind.width / 2 + SWIMMER_MARGIN;
      const reach = Math.max(SWIMMER_NEAR, ahead ? stopping + SWIMMER_MARGIN : 0);
      if (water < reach) near = true;
      if (water < reach + SWIMMER_CLEAR) clear = false;
      // Ahead, closer than it can stop in: turn the bow away from their side (yaw turns it to +).
      if (ahead && water < stopping + kind.width) dodge = lateral >= 0 ? -1 : 1;
    }
    if (near) boat.hoveTo = true;
    else if (clear) boat.hoveTo = false;
    boat.dodge = boat.hoveTo ? dodge : 0;
  }

  private steer(boat: HarborCruisingBoat, dt: number, sample: HarborWaterSampler): void {
    const kind = boat.kind;
    if (boat.hoveTo) {
      // Stopped for a swimmer: it holds its heading (or turns away from one it would run down),
      // and steers afresh once they are clear.
      boat.desired = boat.yaw + boat.dodge * 0.8;
      boat.target = 0;
      boat.steerIn = 0;
    } else boat.steerIn -= dt;
    if (!boat.hoveTo && boat.steerIn <= 0) {
      boat.steerIn = 0.4 + this.next() * 0.25;
      const ahead = Math.max(40, Math.min(160, boat.speed * 10 + kind.length * 2));
      boat.wander = Math.max(-0.6, Math.min(0.6, boat.wander + (this.next() - 0.5) * 0.25));
      const cruise = kind.cruise * (0.85 + 0.15 * Math.sin(boat.phase * 9));
      if (this.open(sample, boat.x, boat.z, boat.yaw, ahead, kind.clearance)) {
        boat.desired = boat.yaw + boat.wander * 0.5;
        boat.target = cruise;
        boat.stuck = Math.max(0, boat.stuck - 1);
      } else {
        // Turn toward the nearest open bearing, favoring the side it was drifting to.
        const side = boat.wander >= 0 ? 1 : -1;
        let found: number | undefined;
        for (const offset of OFFSETS) {
          for (const sign of [side, -side]) {
            const yaw = boat.yaw + offset * sign;
            if (this.open(sample, boat.x, boat.z, yaw, ahead * 0.7, kind.clearance)) {
              found = yaw;
              break;
            }
          }
          if (found !== undefined) break;
        }
        if (found !== undefined) {
          boat.desired = found;
          boat.target = cruise * 0.7;
        } else {
          boat.desired = boat.yaw + Math.PI * side;
          boat.target = cruise * 0.25;
          boat.stuck += 0.5;
        }
      }
      // Give way to the boats ahead.
      const fx = Math.sin(boat.yaw);
      const fz = Math.cos(boat.yaw);
      for (const other of this.boats) {
        if (other === boat) continue;
        const dx = other.x - boat.x;
        const dz = other.z - boat.z;
        const forward = dx * fx + dz * fz;
        const lateral = dx * fz - dz * fx;
        const room = (kind.length + other.kind.length) * 2 + 20;
        if (forward > 0 && forward < room * 2 && Math.abs(lateral) < room * 0.6) {
          boat.desired += lateral > 0 ? -0.5 : 0.5;
          boat.target = Math.min(boat.target, other.speed * 0.9);
        }
      }
    }
    const delta = wrap(boat.desired - boat.yaw);
    const rate = kind.turnRate * Math.min(1, 0.35 + boat.speed / Math.max(0.1, kind.cruise));
    const turn = Math.max(-rate * dt, Math.min(rate * dt, delta));
    boat.yaw = wrap(boat.yaw + turn);
    boat.turn += (turn / dt - boat.turn) * Math.min(1, dt * 2);
    const sharp = Math.min(1, Math.abs(delta) / 1.4);
    const target = boat.target * (1 - 0.45 * sharp);
    const accel = Math.max(0.25, kind.cruise / 7) * dt;
    boat.speed += Math.max(-accel * 1.6, Math.min(accel, target - boat.speed));
    // At rest for a swimmer: lying where it stopped, whatever the water around it.
    if (boat.hoveTo && boat.speed === 0) return;
    const nx = boat.x + Math.sin(boat.yaw) * boat.speed * dt;
    const nz = boat.z + Math.cos(boat.yaw) * boat.speed * dt;
    const here = sample(nx, nz);
    if (here === undefined) {
      boat.lost += dt;
      return;
    }
    boat.lost = 0;
    if (here.clearance < Math.max(kind.width, 3)) {
      // Too close to the bank: hold position and come about.
      boat.speed *= 0.5;
      boat.stuck += dt;
      boat.desired = boat.yaw + Math.PI;
      return;
    }
    boat.x = nx;
    boat.z = nz;
    boat.y = here.height;
  }
}
