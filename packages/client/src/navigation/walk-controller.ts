import { boostSpeedMultiplier } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { Capsule } from 'three/addons/math/Capsule.js';
import type { WalkCollision } from './walk-collision';

export const WALK_EYE_HEIGHT: number = 1.7;
export const WALK_SPEED: number = 1.5;
export const RUN_SPEED: number = 4;
export const SWIM_SPEED: number = 1.2;
/**
 * How deep a swimmer's feet hang under the water's surface by default, meters: the eyes 45 cm above
 * it, clear of the default small swells. Water shallower than this (by `WALK_WATER_HYSTERESIS`) is
 * waded; deeper, swum. Hosts set `WalkController.swimDepth` from their figure's chest height.
 */
export const SWIM_DEPTH: number = WALK_EYE_HEIGHT - 0.45;
/**
 * How far a bed must rise above (or fall below) the swimmer's float level before a swimmer stands
 * up (or a wader swims), meters: along the depth where the two meet, nobody flickers between them.
 */
export const WALK_WATER_HYSTERESIS: number = 0.08;
/** Water up to this deep costs a wader nothing, meters; deeper it slows them. */
const WADE_FREE = 0.3;
/** Share of walking speed left to a wader in water as deep as `swimDepth`. */
const WADE_PACE_DEEP = 0.45;
/** Running fades to walking between these depths, meters (knee to thigh). */
const WADE_RUN_FROM = 0.3;
const WADE_RUN_TO = 0.6;
/**
 * In the water, speed follows the stick with this time constant, seconds: a swimmer glides on a
 * moment and comes up to speed, rather than starting and stopping dead.
 */
const WATER_GLIDE = 0.25;
/** A wader this far above a bed that falls away (walking out down it) still stands on it, meters. */
const BED_SNAP = 0.1;
/**
 * A wader climbs out over a bank, rather than jumping, only in water this deep, meters: shin-deep
 * in a creek, a jump press is a jump, not a haul onto the wall or the parked car beside it.
 */
const CLIMB_OUT_IMMERSION = 0.6;
/** A push into a bank from the water climbs ledges this far above the feet, meters. */
const CLIMB_OUT_PUSH_RISE = 0.1;
const BODY_HEIGHT = 1.8;
const BODY_RADIUS = 0.3;
/** `place` tries rings of landing spots this far apart, out to this many rings. */
const PLACEMENT_RING_SPACING = 2;
const PLACEMENT_RINGS = 8;
/**
 * How far from the requested spot `place` may land the body, including its radius: the ground a
 * host should have loaded (terrain and anything built on it) before calling `place`.
 */
export const WALK_PLACEMENT_RADIUS: number = PLACEMENT_RINGS * PLACEMENT_RING_SPACING + BODY_RADIUS;

/** How `WalkController.place` searches. */
export interface WalkPlaceOptions {
  /** Rings of spots to try, 2 m apart (default 8, out to 16 m). */
  rings?: number;
  /** False refuses a spot in water even where no dry one fits (default true). */
  water?: boolean;
  /** True stands the body on whatever is highest there: a roof, a deck, a dam (default false). */
  roofs?: boolean;
  /**
   * Only a spot with this many meters clear around it, in six of eight directions at least: room to
   * look around, and for a camera behind (default 0).
   */
  room?: number;
}

const STEP = 1 / 120;
const GRAVITY = 9.81;
const FLOOR_NORMAL = Math.cos(Math.PI / 3.6); // 50 degrees.
/**
 * How far above the water's surface a swimmer (or a wader) can climb out onto a jetty, a deck or
 * a boat, meters. The shore's own ground has no limit: a shore is often a wall from the water up
 * to the ground, taller than anyone afloat could jump (Earth view draws one wherever the bank
 * stands above the lake, metres high where the elevation data runs over a canopy), and nobody
 * should be kept in the water by it.
 */
export const CLIMB_OUT_RISE: number = 3;
/** How far ahead of the body's center a ledge to climb onto is looked for, meters, nearest first. */
const CLIMB_OUT_REACH = [0.65, 0.95, 1.35];
/** A push into a bank at least this square (cosine against its face) climbs it. */
const CLIMB_OUT_PUSH = 0.5;
/** A ledge this far under the surface still counts: the body stands on it in shallow water. */
const CLIMB_OUT_BELOW = 0.1;
/** Ground less than this above the feet is walked or jumped onto, not climbed, meters. */
const CLIMB_OUT_STEP = 0.5;
/** A ledge within this of the ground height there is the shore's ground (draped cover, a path). */
const CLIMB_OUT_GROUND = 0.75;
/** Surfaces looked through, top down, at one spot (a crown, a hedge, the ground under them). */
const CLIMB_OUT_LAYERS = 8;
/** After a push finds nothing to climb, steps before it looks again (a tenth of a second). */
const CLIMB_OUT_RETRY_STEPS = 12;
/**
 * The tallest step taken on foot without jumping, meters: a curb, a doorstep, a lawn's edge (a map's
 * surfaces are draped at heights of their own, a sidewalk 25 cm over the lawn beside it). A bench,
 * at 45 cm, is jumped onto.
 */
export const WALK_STEP_RISE = 0.35;
/** Of it the body is lifted this much each fixed step, so the eye rises rather than jumps, meters. */
const STEP_LIFT = 0.025;
/** How far past the body's own edge the top of a step is looked for, meters. */
const STEP_REACH = 0.08;
/** Between two lifts the body is free for a fixed step or so: still on its way up for this many. */
const STEP_HOLD = 4;
/** Less than this of the way one would have walked in a fixed step is being held up by something. */
const HELD_UP = 0.8;
const DOWN = new THREE.Vector3(0, -1, 0);
const UP = new THREE.Vector3(0, 1, 0);

export interface WalkInput {
  forward: number;
  right: number;
  yaw: number;
  sprint: boolean;
  jump: boolean;
}

/** Where the walker is with respect to water: on dry ground, standing in it, or afloat. */
export type WalkWater = 'dry' | 'wading' | 'swimming';

/**
 * First-person walking over streamed geometry: a 1.8 m capsule with gravity, jumping, wall
 * sliding and a 50° walkable-slope limit, integrated at a fixed 120 Hz so results agree across
 * frame rates. `feet` is the world position; put the camera `WALK_EYE_HEIGHT` above it. Missing
 * terrain pauses movement (it is never a bottomless pit) until coverage arrives. Set
 * `sampleWaterHeight` to float in deep water and automatically walk again in the shallows, and
 * `sampleWaterDepth` where the water has no bed to stand on, so the body wades out and back over a
 * made-up one. A wader slows with depth; in the water, speed glides rather than starting and
 * stopping dead. In deep water, pushing into a bank (or a jump press facing it) climbs out onto the walkable surface
 * ahead: the shore's ground however high its bank, or a jetty, deck or boat up to
 * `CLIMB_OUT_RISE` above the surface. The lowest such surface with room for the body is taken (the
 * ground under a crown overhanging the bank, not the crown), and nothing may be overhead, so a
 * bridge deck is climbed from its edge, never through it from below.
 */
export class WalkController {
  /** Four times walking/running/swimming speed; jump height and look response stay normal. */
  boostMode: boolean = false;
  readonly feet: THREE.Vector3 = new THREE.Vector3();
  readonly velocity: THREE.Vector3 = new THREE.Vector3();
  grounded: boolean = false;
  /** Afloat: held up by the water, not standing (a wader is not swimming). */
  swimming: boolean = false;
  /** How deep the feet hang under the surface afloat, meters (see `SWIM_DEPTH`). */
  swimDepth: number = SWIM_DEPTH;
  /** Water surface in world meters; null means dry, undefined means coverage is loading. */
  sampleWaterHeight?: (x: number, z: number) => number | null | undefined;
  /**
   * The depth of the bed under the water `sampleWaterHeight` gave at the same point, meters, for
   * water that has no bed to stand on (map water, whose ground is cut away): the body stands on it
   * where it is shallower than `swimDepth` and swims where it is deeper. Undefined where the water's
   * bed is real geometry (a model's pool), Infinity where it has none.
   */
  sampleWaterDepth?: (x: number, z: number) => number | undefined;
  /**
   * Share of walking and running speed left at the feet (world meters): what the ground costs,
   * such as deep snow (`snowWalkingPace`). Default 1; values are kept within 0.1–1, and swimming
   * ignores it.
   */
  paceAt?: (x: number, y: number, z: number) => number;
  ready: boolean = false;
  waitingForTerrain: boolean = false;
  private accumulator = 0;
  private jumpHeld = false;
  /** The water's surface at the feet while they are under it (swimming or wading), else undefined. */
  private surface: number | undefined;
  /** The made-up bed's depth at the feet when the last step had one (see `sampleWaterDepth`). */
  private bedDepth: number | undefined;
  /** Whether the last step ended held at the water's level: afloat, or standing on that bed. */
  private held = false;
  /**
   * The horizontal velocity the walker means to have (x, z), which glides toward the stick's in the
   * water: kept apart from `velocity`, which collision bends along slopes and walls each step.
   */
  private readonly drift = new THREE.Vector2();
  /** The horizontal normal of the wall the body last touched, cleared each step. */
  private readonly wall = new THREE.Vector2();
  private touchingWall = false;
  /** Steps left of being lifted up something: on the ground, though nothing is right under the feet. */
  private stepping = 0;
  /** Steps left before a push into a bank looks for a ledge again. */
  private climbWait = 0;
  private readonly capsule = new Capsule();

  /** The water's surface while the feet are under it (wading or swimming), meters. */
  get waterSurface(): number | undefined {
    return this.surface;
  }

  /** How deep the feet are under the water's surface, meters: 0 on dry ground. */
  get immersion(): number {
    return this.surface === undefined ? 0 : Math.max(0, this.surface - this.feet.y);
  }

  /** On dry ground, standing in water, or afloat. */
  get water(): WalkWater {
    return this.swimming ? 'swimming' : this.surface !== undefined ? 'wading' : 'dry';
  }

  reset(x: number, z: number): void {
    this.feet.set(x, 0, z);
    this.velocity.set(0, 0, 0);
    this.drift.set(0, 0);
    this.grounded = false;
    this.swimming = false;
    this.ready = false;
    this.waitingForTerrain = true;
    this.accumulator = 0;
    this.jumpHeld = false;
    this.surface = undefined;
    this.bedDepth = undefined;
    this.held = false;
    this.touchingWall = false;
    this.climbWait = 0;
  }

  /**
   * Stand the body on a floor the host knows is there, such as a lift's destination storey or a
   * deck the walker was carried to: `y` is the floor's height. Unlike `place`, nothing is
   * searched and an upper floor is accepted; the host makes sure the floor's collision is built
   * (and invalidates its own collision neighbourhood) before the next `update`.
   */
  stand(x: number, y: number, z: number): void {
    this.feet.set(x, y + 0.02, z);
    this.velocity.set(0, 0, 0);
    this.drift.set(0, 0);
    this.ready = true;
    this.grounded = true;
    this.swimming = false;
    this.waitingForTerrain = false;
    this.accumulator = 0;
    this.jumpHeld = false;
    this.surface = undefined;
    this.bedDepth = undefined;
    this.held = false;
    this.touchingWall = false;
    this.climbWait = 0;
  }

  /**
   * Put the body in water whose surface is at `level`, as off a boat's side: afloat, swimming, or
   * standing on the bed where `depth` (see `sampleWaterDepth`) is shallower than `swimDepth`.
   * Nothing is searched; the host knows there is water at X/Z.
   */
  float(x: number, z: number, level: number, depth?: number): void {
    if (depth !== undefined && depth < this.swimDepth) {
      this.stand(x, level - depth - 0.02, z);
      this.surface = level;
      this.bedDepth = depth;
      this.held = true;
      return;
    }
    this.stand(x, level - this.swimDepth - 0.02, z);
    this.grounded = false;
    this.swimming = true;
    this.surface = level;
    this.bedDepth = depth;
    this.held = true;
  }

  /**
   * Find supported open ground. A separate `groundCollision` can exclude vehicles from the
   * landing ray while `collision` still rejects body overlaps, placing people beside cars.
   * Deep water supports placement even when no solid lake bed is rendered. A walker asked onto dry
   * ground is not moved into water to make room: water nearby is used only when no dry spot fits.
   * False, with the feet where they were, when nothing in reach fits: the middle of a building
   * wider than the search, or ground under something high.
   */
  place(
    collision: WalkCollision,
    sampleHeight: (x: number, z: number) => number | undefined,
    groundCollision: WalkCollision = collision,
    { rings = PLACEMENT_RINGS, water: wet = true, roofs = false, room = 0 }: WalkPlaceOptions = {},
  ): boolean {
    const centerX = this.feet.x;
    const centerZ = this.feet.z;
    const dry = this.sampleWaterHeight?.(centerX, centerZ) === null;
    // Asked onto dry ground: dry spots first, then (only if none fits) the water.
    for (const pass of !wet
      ? (['dry'] as const)
      : dry
        ? (['dry', 'water'] as const)
        : (['any'] as const)) {
      for (let ring = 0; ring <= rings; ring++) {
        const count = ring === 0 ? 1 : ring * 8;
        for (let i = 0; i < count; i++) {
          const x = centerX + Math.cos((i / count) * Math.PI * 2) * ring * PLACEMENT_RING_SPACING;
          const z = centerZ + Math.sin((i / count) * Math.PI * 2) * ring * PLACEMENT_RING_SPACING;
          const ground = sampleHeight(x, z);
          const water = this.sampleWaterHeight?.(x, z);
          if (ground === undefined && water == null) continue;
          // Wading in the shallows is in the water too.
          if ((pass === 'dry' && water != null) || (pass === 'water' && water == null)) continue;
          const ray = new THREE.Ray(
            new THREE.Vector3(
              x - groundCollision.origin.x,
              Math.max(ground ?? -Infinity, water ?? -Infinity) + 10_000,
              z - groundCollision.origin.z,
            ),
            DOWN,
          );
          const hit = groundCollision.octree.rayIntersect(ray);
          const hitY = hit ? hit.position.y : -Infinity;
          // Map water's made-up bed (see sampleWaterDepth), or no bed at all.
          const depth = water != null ? this.sampleWaterDepth?.(x, z) : undefined;
          const bed = water != null && depth !== undefined ? water - depth : -Infinity;
          const floor = Math.max(hitY, bed);
          const afloat = water != null && floor < water - this.swimDepth;
          // Small offsets cover terrain-draped roads. Roofs require another landing position.
          if (
            !afloat &&
            (floor === -Infinity || (!roofs && hitY >= bed && hitY > (ground ?? water ?? 0) + 3))
          )
            continue;
          this.feet.set(
            x,
            afloat ? (water as number) - this.swimDepth : hitY >= bed ? hitY + 0.02 : bed,
            z,
          );
          this.setCapsule(collision);
          const overlap = collision.octree.capsuleIntersect(this.capsule);
          if (overlap && (overlap.normal.y < FLOOR_NORMAL || overlap.depth > 0.15)) continue;
          if (room > 0 && !this.hasRoom(collision, room)) continue;
          this.ready = true;
          this.waitingForTerrain = false;
          this.grounded = !afloat;
          this.swimming = afloat;
          this.surface = water != null && this.feet.y < water ? water : undefined;
          this.bedDepth = this.surface !== undefined ? depth : undefined;
          this.held = this.surface !== undefined && (afloat || hitY < bed);
          this.velocity.set(0, 0, 0);
          this.drift.set(0, 0);
          return true;
        }
      }
    }
    this.feet.set(centerX, 0, centerZ);
    return false;
  }

  /** Whether the body, where its feet are, has `room` meters clear of walls in most directions. */
  private hasRoom(collision: WalkCollision, room: number): boolean {
    const ray = new THREE.Ray();
    ray.origin.set(
      this.feet.x - collision.origin.x,
      this.feet.y + WALK_EYE_HEIGHT,
      this.feet.z - collision.origin.z,
    );
    let blocked = 0;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      ray.direction.set(Math.cos(angle), 0, Math.sin(angle));
      const hit = collision.octree.rayIntersect(ray);
      if (hit && hit.distance < room && ++blocked > 2) return false;
    }
    return true;
  }

  /**
   * For a suggested arrival without an authored heading, turn away from a wall within
   * three metres. Sample the existing collision tree once, at eye and waist height.
   * Never move the feet, and prefer the smallest turn with a clear ten metres.
   */
  openHeading(collision: WalkCollision, yaw: number): number {
    if (!this.ready || this.swimming) return yaw;
    const ray = new THREE.Ray();
    ray.origin.set(this.feet.x - collision.origin.x, this.feet.y, this.feet.z - collision.origin.z);
    const clear = (angle: number): number => {
      ray.direction.set(Math.cos(angle), 0, Math.sin(angle));
      let distance = 10;
      for (const height of [0.9, WALK_EYE_HEIGHT]) {
        ray.origin.y = this.feet.y + height;
        const hit = collision.octree.rayIntersect(ray);
        if (hit) distance = Math.min(distance, hit.distance);
      }
      return distance;
    };
    let best = clear(yaw);
    if (best >= 3) return yaw;
    let choice = yaw;
    for (const turn of [1, -1, 2, -2, 3, -3, 4]) {
      const angle = yaw + turn * (Math.PI / 4);
      const distance = clear(angle);
      if (distance > best && distance >= 3) {
        choice = angle;
        best = distance;
        if (distance === 10) break;
      }
    }
    return choice;
  }

  update(
    dt: number,
    input: WalkInput,
    collision: WalkCollision,
    sampleHeight: (x: number, z: number) => number | undefined,
  ): void {
    if (!this.ready) return;
    const ground = sampleHeight(this.feet.x, this.feet.z);
    // A finer streamed surface can arrive above the old one. Recover from below it instead
    // of falling through its back face. Downward refinements still settle under gravity. Not
    // afloat, nor wading on map water's made-up bed: the water holds a swimmer up, and the
    // elevation under a lake (not its bed) often stands above their feet, which would lift them
    // onto whatever hangs over the water.
    const onMadeBed = this.surface !== undefined && this.bedDepth !== undefined;
    if (
      !this.swimming &&
      !onMadeBed &&
      ground !== undefined &&
      ground > this.feet.y + BODY_RADIUS
    ) {
      const support = collision.octree.rayIntersect(
        new THREE.Ray(
          new THREE.Vector3(
            this.feet.x - collision.origin.x,
            ground + 3,
            this.feet.z - collision.origin.z,
          ),
          new THREE.Vector3(0, -1, 0),
        ),
      );
      if (support && support.position.y > this.feet.y) {
        this.feet.y = support.position.y + 0.02;
        this.velocity.y = Math.max(0, this.velocity.y);
      }
    }
    const jump = input.jump && !this.jumpHeld;
    this.jumpHeld = input.jump;
    const length = Math.max(1, Math.hypot(input.forward, input.right));
    const forwardX =
      (Math.cos(input.yaw) * input.forward - Math.sin(input.yaw) * input.right) / length;
    const forwardZ =
      (Math.sin(input.yaw) * input.forward + Math.cos(input.yaw) * input.right) / length;
    // In the water, a jump press climbs out onto the bank the body touches, or else the one ahead
    // (the way it moves, or faces when still); with no bank in reach, a wader jumps as on land.
    const climbed =
      jump &&
      this.surface !== undefined &&
      (this.touchingWall
        ? this.climbOut(-this.wall.x, -this.wall.y, collision, sampleHeight)
        : forwardX !== 0 || forwardZ !== 0
          ? this.climbOut(forwardX, forwardZ, collision, sampleHeight)
          : this.climbOut(Math.cos(input.yaw), Math.sin(input.yaw), collision, sampleHeight));
    if (jump && !climbed && this.grounded) {
      this.velocity.y = 4.5;
      this.grounded = false;
    }
    this.accumulator += Math.min(0.1, Math.max(0, dt));
    while (this.accumulator >= STEP) {
      this.accumulator -= STEP;
      const moving = input.forward !== 0 || input.right !== 0;
      const inWater = this.surface !== undefined;
      const pace =
        this.swimming || !moving || this.paceAt === undefined
          ? 1
          : Math.min(1, Math.max(0.1, this.paceAt(this.feet.x, this.feet.y, this.feet.z)));
      const speed =
        (this.swimming
          ? SWIM_SPEED * (input.sprint ? 1.5 : 1)
          : this.wadingSpeed(input.sprint) * pace) * boostSpeedMultiplier(this.boostMode);
      // In the water speed glides toward the stick's; on land it follows it at once.
      const follow = inWater ? 1 - Math.exp(-STEP / WATER_GLIDE) : 1;
      const vx = this.drift.x + (forwardX * speed - this.drift.x) * follow;
      const vz = this.drift.y + (forwardZ * speed - this.drift.y) * follow;
      const fromX = this.feet.x;
      const fromZ = this.feet.z;
      const nextX = fromX + vx * STEP;
      const nextZ = fromZ + vz * STEP;
      const water = this.sampleWaterHeight?.(nextX, nextZ);
      const depth = water != null ? this.sampleWaterDepth?.(nextX, nextZ) : undefined;
      // A missing tile is not a bottomless pit. Resume as soon as coverage is resident.
      this.waitingForTerrain =
        (sampleHeight(nextX, nextZ) === undefined && water == null) ||
        (inWater && this.sampleWaterHeight !== undefined && water === undefined);
      if (this.waitingForTerrain) {
        this.velocity.set(0, 0, 0);
        this.drift.set(0, 0);
        this.accumulator = 0;
        break;
      }
      this.drift.set(vx, vz);
      this.velocity.x = vx;
      this.velocity.z = vz;
      this.velocity.y = Math.max(-35, this.velocity.y - GRAVITY * STEP);
      this.feet.addScaledVector(this.velocity, STEP);
      // The water holds the body up at its float level, or map water's made-up bed holds it where
      // that is higher (see sampleWaterDepth). The height is continuous; only whether the body
      // swims has hysteresis: afloat until the bed rises clear above the float level, standing
      // until it falls clear below.
      const floating = water == null ? -Infinity : water - this.swimDepth;
      const bed = water == null || depth === undefined ? -Infinity : water - depth;
      const deep = this.swimming
        ? bed < floating + WALK_WATER_HYSTERESIS
        : bed < floating - WALK_WATER_HYSTERESIS;
      const level = Math.max(floating, bed);
      // Walking out down the bed, the feet stay on it rather than fall a little each step.
      if (
        this.feet.y <= level ||
        (this.held && this.velocity.y <= 0 && this.feet.y - level <= BED_SNAP)
      ) {
        this.feet.y = level;
        this.velocity.y = 0;
      }
      this.setCapsule(collision);
      this.grounded = false;
      this.touchingWall = false;
      for (let pass = 0; pass < 4; pass++) {
        const hit = collision.octree.capsuleIntersect(this.capsule);
        if (!hit) break;
        if (hit.normal.y >= FLOOR_NORMAL) this.grounded = true;
        // A wall or bank face (not a floor, not a ceiling): what a swimmer climbs out over.
        const across = Math.hypot(hit.normal.x, hit.normal.z);
        if (hit.normal.y < FLOOR_NORMAL && across > 0.5) {
          this.wall.set(hit.normal.x / across, hit.normal.z / across);
          this.touchingWall = true;
        }
        if (hit.normal.y > 0 && hit.normal.y < FLOOR_NORMAL) {
          // Treat an unwalkable incline as a wall: separate sideways, not upward. Otherwise
          // reapplying forward input every step would let the capsule climb almost vertical hills.
          const horizontal = Math.hypot(hit.normal.x, hit.normal.z);
          hit.normal.y = 0;
          hit.normal.divideScalar(horizontal);
          const intoWall = this.velocity.dot(hit.normal);
          if (intoWall < 0) this.velocity.addScaledVector(hit.normal, -intoWall);
          this.capsule.translate(hit.normal.multiplyScalar((hit.depth + 0.00001) / horizontal));
        } else {
          const intoSurface = this.velocity.dot(hit.normal);
          if (intoSurface < 0) this.velocity.addScaledVector(hit.normal, -intoSurface);
          this.capsule.translate(hit.normal.multiplyScalar(hit.depth + 0.00001));
        }
      }
      this.feet.copy(this.capsule.start).add(collision.origin);
      this.feet.y -= BODY_RADIUS;
      // Held at the water's level (nothing solid lifted the body off it): afloat where the bed is
      // deep, else standing in the water on it.
      this.held = water != null && this.feet.y <= level + 0.05;
      this.swimming = !this.grounded && this.held && deep;
      if (this.held && !deep) this.grounded = true;
      this.surface = water != null && this.feet.y < water ? water : undefined;
      this.bedDepth = this.surface !== undefined ? depth : undefined;
      // Pushing into the bank from the water climbs out over it, even a low one a wader's feet
      // are just under.
      if (this.climbWait > 0) this.climbWait--;
      else if (
        this.surface !== undefined &&
        this.touchingWall &&
        moving &&
        -(forwardX * this.wall.x + forwardZ * this.wall.y) / Math.hypot(forwardX, forwardZ) >=
          CLIMB_OUT_PUSH &&
        !this.climbOut(-this.wall.x, -this.wall.y, collision, sampleHeight, CLIMB_OUT_PUSH_RISE)
      )
        this.climbWait = CLIMB_OUT_RETRY_STEPS;
      // Held up by something on land (a low edge and the ground together push back without any one
      // of them being a wall): it may be low enough to step onto.
      const held =
        moving &&
        water == null &&
        (this.grounded || this.stepping > 0) &&
        (this.feet.x - fromX) * forwardX + (this.feet.z - fromZ) * forwardZ <
          HELD_UP * speed * STEP;
      const square = this.touchingWall && forwardX * this.wall.x + forwardZ * this.wall.y < 0;
      const ahead = Math.hypot(forwardX, forwardZ);
      const lifted =
        held &&
        (square
          ? this.stepUp(-this.wall.x, -this.wall.y, collision)
          : this.stepUp(forwardX / ahead, forwardZ / ahead, collision));
      this.stepping = lifted ? STEP_HOLD : Math.max(0, this.stepping - 1);
      if (this.stepping > 0) this.grounded = true;
    }
  }

  /**
   * On foot against something low, that way: lift the body a little up its face, when its top is no more
   * than `WALK_STEP_RISE` above the feet, level enough to stand on, and has room for the body. The last ten
   * centimeters the capsule's round foot climbs by itself. True when the body was lifted.
   */
  private stepUp(dirX: number, dirZ: number, { octree, origin }: WalkCollision): boolean {
    const reach = BODY_RADIUS + STEP_REACH;
    const x = this.feet.x + dirX * reach - origin.x;
    const z = this.feet.z + dirZ * reach - origin.z;
    const feet = this.feet.y - origin.y;
    const hit = octree.rayIntersect(
      new THREE.Ray(new THREE.Vector3(x, feet + WALK_STEP_RISE, z), DOWN),
    );
    if (!hit) return false;
    const top = hit.position.y;
    if (top <= feet + 0.01 || hit.triangle.getNormal(new THREE.Vector3()).y < FLOOR_NORMAL)
      return false;
    const room = new Capsule(
      new THREE.Vector3(x, top + BODY_RADIUS + 0.02, z),
      new THREE.Vector3(x, top + BODY_HEIGHT - BODY_RADIUS + 0.02, z),
      BODY_RADIUS,
    );
    const overlap = octree.capsuleIntersect(room);
    if (overlap && (overlap.normal.y < FLOOR_NORMAL || overlap.depth > 0.15)) return false;
    this.feet.y = Math.min(this.feet.y + STEP_LIFT, top + origin.y);
    this.velocity.y = 0;
    return true;
  }

  /** Swimming, or wading deep enough to haul out onto a deck or a boat rather than jump. */
  private deepInWater(): boolean {
    return this.surface !== undefined && (this.swimming || this.immersion >= CLIMB_OUT_IMMERSION);
  }

  /**
   * Walking (or running) speed on foot, slowed by the water a wader stands in: none to the knee,
   * to `WADE_PACE_DEEP` of it as deep as `swimDepth`, and running fades to walking from knee to
   * thigh deep.
   */
  private wadingSpeed(sprint: boolean): number {
    const deep = this.immersion;
    const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
    const run = sprint ? 1 - clamp01((deep - WADE_RUN_FROM) / (WADE_RUN_TO - WADE_RUN_FROM)) : 0;
    const wade =
      1 -
      (1 - WADE_PACE_DEEP) *
        clamp01((deep - WADE_FREE) / Math.max(0.01, this.swimDepth - WADE_FREE));
    return (WALK_SPEED + (RUN_SPEED - WALK_SPEED) * run * run * (3 - 2 * run)) * wade;
  }

  /**
   * From the water, step up onto the walkable surface ahead along (dirX, dirZ), at the first of
   * CLIMB_OUT_REACH that has one: the lowest surface there above the water with room for the body
   * over it, where the body fits, that is the shore's ground (any height) or no more than
   * CLIMB_OUT_RISE above the surface, and that nothing over the swimmer's head stands below.
   * Ledges less than `minRise` above the feet are stepped or jumped onto instead. A deck, a jetty or
   * a boat is hauled onto only from deep water (see deepInWater): shin deep in a creek, the wall or
   * the parked car beside it is jumped at, not climbed. True when the body moved there.
   */
  private climbOut(
    dirX: number,
    dirZ: number,
    collision: WalkCollision,
    sampleHeight: (x: number, z: number) => number | undefined,
    minRise: number = CLIMB_OUT_STEP,
  ): boolean {
    const surface = this.surface;
    const length = Math.hypot(dirX, dirZ);
    if (surface === undefined || length === 0) return false;
    const decksToo = this.deepInWater();
    const { octree, origin } = collision;
    const fromX = this.feet.x;
    const fromY = this.feet.y;
    const fromZ = this.feet.z;
    const head = fromY + BODY_HEIGHT;
    // How far up the head is clear of anything overhead (a deck, a bridge), read when needed.
    let headroom: number | undefined;
    const normal = new THREE.Vector3();
    for (const reach of CLIMB_OUT_REACH) {
      const x = fromX + (dirX / length) * reach;
      const z = fromZ + (dirZ / length) * reach;
      const ground = sampleHeight(x, z);
      // Every surface down this column, top first, from above the shore's ground: a crown or a
      // hedge over the bank, then the ground beneath it. The ray may start inside a crown; its
      // underside, met from within, faces down and is no floor.
      const grounds: number[] = [];
      const decks: number[] = [];
      let top = Math.max(surface + CLIMB_OUT_RISE, (ground ?? -Infinity) + 1);
      for (let layer = 0; layer < CLIMB_OUT_LAYERS; layer++) {
        const hit = octree.rayIntersect(
          new THREE.Ray(new THREE.Vector3(x - origin.x, top, z - origin.z), DOWN),
        );
        // Under the water (its bed), or a step to walk onto: nothing lower will do either.
        if (!hit || hit.position.y < surface - CLIMB_OUT_BELOW) break;
        if (hit.position.y < fromY + minRise) break;
        const ledge = hit.position.y;
        top = ledge - 0.01;
        // A floor faces up, and is not too steep to stand on.
        if (hit.triangle.getNormal(normal).y < FLOOR_NORMAL) continue;
        const isGround = ground !== undefined && Math.abs(ledge - ground) <= CLIMB_OUT_GROUND;
        // A deck, a jetty or a boat only as high as one can haul out onto, and from deep water.
        if (!isGround && (!decksToo || ledge > surface + CLIMB_OUT_RISE)) continue;
        // Room for the body over it (not under a low branch or a deck).
        const above = octree.rayIntersect(
          new THREE.Ray(new THREE.Vector3(x - origin.x, ledge + 0.05, z - origin.z), UP),
        );
        if (above && above.distance < BODY_HEIGHT - 0.05) continue;
        (isGround ? grounds : decks).push(ledge);
      }
      // The shore's ground before anything standing on it, lowest first.
      for (const ledge of [...grounds.reverse(), ...decks.reverse()]) {
        // A deck or bridge above the swimmer is climbed from its edge, not through it.
        if (ledge > head) {
          if (headroom === undefined) {
            const above = octree.rayIntersect(
              new THREE.Ray(new THREE.Vector3(fromX - origin.x, head, fromZ - origin.z), UP),
            );
            headroom = above ? above.distance : Infinity;
          }
          if (ledge > head + headroom) continue;
        }
        this.feet.set(x, ledge + 0.02, z);
        this.setCapsule(collision);
        const overlap = octree.capsuleIntersect(this.capsule);
        if (!overlap || (overlap.normal.y >= FLOOR_NORMAL && overlap.depth <= 0.15)) {
          this.velocity.set(0, 0, 0);
          this.drift.set(0, 0);
          this.grounded = true;
          this.swimming = false;
          this.surface = undefined;
          this.bedDepth = undefined;
          this.held = false;
          this.touchingWall = false;
          return true;
        }
        this.feet.set(fromX, fromY, fromZ);
      }
    }
    this.setCapsule(collision);
    return false;
  }

  private setCapsule(collision: WalkCollision): void {
    this.capsule.start.copy(this.feet).sub(collision.origin);
    this.capsule.start.y += BODY_RADIUS;
    this.capsule.end.copy(this.feet).sub(collision.origin);
    this.capsule.end.y += BODY_HEIGHT - BODY_RADIUS;
    this.capsule.radius = BODY_RADIUS;
  }
}
