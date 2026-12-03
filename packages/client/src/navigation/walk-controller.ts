import { boostSpeedMultiplier } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { Capsule } from 'three/addons/math/Capsule.js';
import type { WalkCollision } from './walk-collision';

export const WALK_EYE_HEIGHT: number = 1.7;
export const WALK_SPEED: number = 1.5;
export const RUN_SPEED: number = 4;
export const SWIM_SPEED: number = 1.2;
// Keep the eyes 45 cm above the water datum, clear of the default small swells.
const SWIM_DEPTH = WALK_EYE_HEIGHT - 0.45;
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
const DOWN = new THREE.Vector3(0, -1, 0);
const UP = new THREE.Vector3(0, 1, 0);

export interface WalkInput {
  forward: number;
  right: number;
  yaw: number;
  sprint: boolean;
  jump: boolean;
}

/**
 * First-person walking over streamed geometry: a 1.8 m capsule with gravity, jumping, wall
 * sliding and a 50° walkable-slope limit, integrated at a fixed 120 Hz so results agree across
 * frame rates. `feet` is the world position; put the camera `WALK_EYE_HEIGHT` above it. Missing
 * terrain pauses movement (it is never a bottomless pit) until coverage arrives. Set
 * `sampleWaterHeight` to float in deep water and automatically walk again in the shallows. In the
 * water, pushing into a bank (or a jump press facing it) climbs out onto the walkable surface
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
  swimming: boolean = false;
  /** Water surface in world meters; null means dry, undefined means coverage is loading. */
  sampleWaterHeight?: (x: number, z: number) => number | null | undefined;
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
  private waterSurface: number | undefined;
  /** The horizontal normal of the wall the body last touched, cleared each step. */
  private readonly wall = new THREE.Vector2();
  private touchingWall = false;
  /** Steps left before a push into a bank looks for a ledge again. */
  private climbWait = 0;
  private readonly capsule = new Capsule();

  reset(x: number, z: number): void {
    this.feet.set(x, 0, z);
    this.velocity.set(0, 0, 0);
    this.grounded = false;
    this.swimming = false;
    this.ready = false;
    this.waitingForTerrain = true;
    this.accumulator = 0;
    this.jumpHeld = false;
    this.waterSurface = undefined;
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
    this.ready = true;
    this.grounded = true;
    this.swimming = false;
    this.waitingForTerrain = false;
    this.accumulator = 0;
    this.jumpHeld = false;
    this.waterSurface = undefined;
    this.touchingWall = false;
    this.climbWait = 0;
  }

  /**
   * Put the body afloat in water whose surface is at `surface`, swimming: as off a boat's side.
   * Nothing is searched; the host knows there is water at X/Z.
   */
  float(x: number, z: number, surface: number): void {
    this.stand(x, surface - SWIM_DEPTH - 0.02, z);
    this.grounded = false;
    this.swimming = true;
    this.waterSurface = surface;
  }

  /**
   * Find supported open ground. A separate `groundCollision` can exclude vehicles from the
   * landing ray while `collision` still rejects body overlaps, placing people beside cars.
   * Deep water supports placement even when no solid lake bed is rendered. A walker asked onto dry
   * ground is not moved into water to make room: water nearby is used only when no dry spot fits.
   */
  place(
    collision: WalkCollision,
    sampleHeight: (x: number, z: number) => number | undefined,
    groundCollision: WalkCollision = collision,
  ): boolean {
    const centerX = this.feet.x;
    const centerZ = this.feet.z;
    const dry = this.sampleWaterHeight?.(centerX, centerZ) === null;
    // Asked onto dry ground: dry spots first, then (only if none fits) the water.
    for (const pass of dry ? (['dry', 'water'] as const) : (['any'] as const)) {
      for (let ring = 0; ring <= PLACEMENT_RINGS; ring++) {
        const count = ring === 0 ? 1 : ring * 8;
        for (let i = 0; i < count; i++) {
          const x = centerX + Math.cos((i / count) * Math.PI * 2) * ring * PLACEMENT_RING_SPACING;
          const z = centerZ + Math.sin((i / count) * Math.PI * 2) * ring * PLACEMENT_RING_SPACING;
          const ground = sampleHeight(x, z);
          const water = this.sampleWaterHeight?.(x, z);
          if (ground === undefined && water == null) continue;
          const ray = new THREE.Ray(
            new THREE.Vector3(
              x - groundCollision.origin.x,
              Math.max(ground ?? -Infinity, water ?? -Infinity) + 10_000,
              z - groundCollision.origin.z,
            ),
            DOWN,
          );
          const hit = groundCollision.octree.rayIntersect(ray);
          // Small offsets cover terrain-draped roads. Roofs require another landing position.
          const afloat = water != null && (!hit || hit.position.y < water - SWIM_DEPTH);
          // Wading in the shallows is in the water too.
          if ((pass === 'dry' && water != null) || (pass === 'water' && water == null)) continue;
          if (!afloat && (!hit || hit.position.y > (ground ?? water ?? 0) + 3)) continue;
          this.feet.set(x, afloat ? water - SWIM_DEPTH : hit ? hit.position.y + 0.02 : 0, z);
          this.setCapsule(collision);
          const overlap = collision.octree.capsuleIntersect(this.capsule);
          if (overlap && (overlap.normal.y < FLOOR_NORMAL || overlap.depth > 0.15)) continue;
          this.ready = true;
          this.waitingForTerrain = false;
          this.grounded = !afloat;
          this.swimming = afloat;
          this.waterSurface = afloat ? water : undefined;
          this.velocity.set(0, 0, 0);
          return true;
        }
      }
    }
    this.feet.set(centerX, 0, centerZ);
    return false;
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
    // afloat: the water holds a swimmer up, and the elevation under a lake (not its bed) often
    // stands above their feet, which would lift them onto whatever hangs over the water.
    if (!this.swimming && ground !== undefined && ground > this.feet.y + BODY_RADIUS) {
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
      this.waterSurface !== undefined &&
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
      const pace =
        this.swimming || !moving || this.paceAt === undefined
          ? 1
          : Math.min(1, Math.max(0.1, this.paceAt(this.feet.x, this.feet.y, this.feet.z)));
      const speed =
        (this.swimming
          ? SWIM_SPEED * (input.sprint ? 1.5 : 1)
          : (input.sprint ? RUN_SPEED : WALK_SPEED) * pace) * boostSpeedMultiplier(this.boostMode);
      const vx = forwardX * speed;
      const vz = forwardZ * speed;
      const nextX = this.feet.x + vx * STEP;
      const nextZ = this.feet.z + vz * STEP;
      const water = this.sampleWaterHeight?.(nextX, nextZ);
      // A missing tile is not a bottomless pit. Resume as soon as coverage is resident.
      this.waitingForTerrain =
        (sampleHeight(nextX, nextZ) === undefined && water == null) ||
        (this.swimming && this.sampleWaterHeight !== undefined && water === undefined);
      if (this.waitingForTerrain) {
        this.velocity.set(0, 0, 0);
        this.accumulator = 0;
        break;
      }
      this.velocity.x = vx;
      this.velocity.z = vz;
      this.velocity.y = Math.max(-35, this.velocity.y - GRAVITY * STEP);
      this.feet.addScaledVector(this.velocity, STEP);
      const floatingFeet = water == null ? -Infinity : water - SWIM_DEPTH;
      if (this.feet.y <= floatingFeet) {
        this.feet.y = floatingFeet;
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
      this.swimming = !this.grounded && this.feet.y <= floatingFeet + 0.05;
      this.waterSurface = water != null && this.feet.y < water ? water : undefined;
      // Pushing into the bank from the water climbs out over it.
      if (this.climbWait > 0) this.climbWait--;
      else if (
        this.waterSurface !== undefined &&
        this.touchingWall &&
        moving &&
        -(forwardX * this.wall.x + forwardZ * this.wall.y) / Math.hypot(forwardX, forwardZ) >=
          CLIMB_OUT_PUSH &&
        !this.climbOut(-this.wall.x, -this.wall.y, collision, sampleHeight)
      )
        this.climbWait = CLIMB_OUT_RETRY_STEPS;
    }
  }

  /**
   * From the water, step up onto the walkable surface ahead along (dirX, dirZ), at the first of
   * CLIMB_OUT_REACH that has one: the lowest surface there above the water with room for the body
   * over it, where the body fits, that is the shore's ground (any height) or no more than
   * CLIMB_OUT_RISE above the surface, and that nothing over the swimmer's head stands below.
   * True when the body moved there.
   */
  private climbOut(
    dirX: number,
    dirZ: number,
    collision: WalkCollision,
    sampleHeight: (x: number, z: number) => number | undefined,
  ): boolean {
    const surface = this.waterSurface;
    const length = Math.hypot(dirX, dirZ);
    if (surface === undefined || length === 0) return false;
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
        if (hit.position.y < fromY + CLIMB_OUT_STEP) break;
        const ledge = hit.position.y;
        top = ledge - 0.01;
        // A floor faces up, and is not too steep to stand on.
        if (hit.triangle.getNormal(normal).y < FLOOR_NORMAL) continue;
        const isGround = ground !== undefined && Math.abs(ledge - ground) <= CLIMB_OUT_GROUND;
        // A deck, a jetty or a boat only as high as one can haul out onto.
        if (!isGround && ledge > surface + CLIMB_OUT_RISE) continue;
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
          this.grounded = true;
          this.swimming = false;
          this.waterSurface = undefined;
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
