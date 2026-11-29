// Portals: the doors and lifts placed landmarks declare (a placement's `portals`) that carry a
// walker between authored stops, such as the foot of the Space Needle and its observation level.
//
// The walker is never moved until the destination can hold them. A shade falls over the view,
// the landmark is pinned at street detail, and a probe looks for the authored floor in the model
// as drawn. Only then are the feet set on it, and the shade lifts. While the walker stays on an
// elevated stop's area, an invisible floor (and rail) just under the authored one holds them if
// the model is swapped for a coarser level or briefly hidden, and the pin keeps the detailed
// level drawn. Nothing here fetches content: without placements that declare portals there is
// nothing to use.
//
// Session-local like the walker (no ECS), driven by the host's walk frame. The Earth view and the
// World Explorer sample both use it. Related: earth-view.ts (the interact chain, the walk frame),
// structure-portals.ts in worldgen-earth (the data), structure-streamer.ts (pin).

import { WalkCollision, type WalkController } from '@bendyline/molen-client/navigation';
import type { WorldgenStructureFrame } from '@bendyline/molen-worldgen-earth/client';
import {
  portalAreaContains,
  portalAreaRing,
  STRUCTURE_PORTAL_REACH,
  type StructurePortal,
  type StructurePortalArea,
  type StructurePortalStop,
} from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';

/** Seconds the shade takes to fall before a trip, and to lift after it. */
const SHADE_OUT = 0.3;
const SHADE_IN = 0.45;
/** Seconds a destination may take to become standable before the trip is called off. */
const TIMEOUT = 10;
/** Seconds between probes of the destination while waiting for it. */
const PROBE_INTERVAL = 0.2;
/** Seconds between searches for the landmarks round the walker. */
const SEARCH_INTERVAL = 0.25;
/** Landmarks this far (m) from the walker are searched for stops in reach, and for a trip. */
const NEAR = 250;
const FAR = 3000;
/** A drawn floor within this (m) of an elevated stop's authored height is the stop's floor. */
const FLOOR_TOLERANCE = 0.3;
/** An elevated stop is in reach of feet within this height (m) of its floor; a ground stop's, 2. */
const STOP_HEIGHT = 1.6;
const GROUND_HEIGHT = 2;
/** The held floor lies this far (m) under the authored one, so the drawn floor is walked on. */
const FLOOR_DROP = 0.03;
/** The held floor is let go once the feet are this far (m) outside its area, or fall below it. */
const AREA_MARGIN = 1.5;
const BELOW_AREA = 2.5;
const ABOVE_AREA = 12;
const EYE_HEIGHT = 1.7;
const LEVELS = ['skyline', 'district', 'street', 'closeup'];
/** The detail level a landmark must draw before a walker is set on one of its upper floors. */
const STANDING_LEVEL = 'street';
const KIND_TITLES: Record<StructurePortal['kind'], string> = {
  elevator: 'Elevator',
  stairs: 'Stairs',
  door: 'Door',
};

/** What `EarthPortals.bind` needs from the current scene. Positions are metric world units. */
export interface EarthPortalScene {
  /** The streamed root: collision is scanned under it, and a held floor hangs from it. */
  root: THREE.Object3D;
  /** Placed landmarks anchored near a point (the renderers' `structureFrames`). */
  frames(x: number, z: number, radius: number): WorldgenStructureFrame[];
  /** The drawn ground's height at a point, undefined until it has streamed. */
  groundHeight(x: number, z: number): number | undefined;
  /** Hold a landmark model at street detail; returns the release (`EarthWorldgen.pinStructure`). */
  pin?(ref: string): () => void;
}

export interface EarthPortalStopRef {
  id: string;
  title: string;
}

/** A portal on a landmark near the viewer: see `EarthPortals.list`. */
export interface EarthPortalInfo {
  /** `<placement>/<portal>`, what `travel` takes. */
  id: string;
  placement: string;
  /** The landmark's title. */
  landmark: string;
  kind: StructurePortal['kind'];
  /** The portal's title, e.g. "Elevator". */
  title: string;
  /** Lowest first. */
  stops: EarthPortalStopRef[];
}

/** A stop the walker can use now: see `EarthPortals.reach`. */
export interface EarthPortalReach extends Omit<EarthPortalInfo, 'stops'> {
  /** The stop the walker is at, and the one the interact key takes them to. */
  from: EarthPortalStopRef;
  to: EarthPortalStopRef;
  /** Metres from the walker's feet to the stop. */
  distance: number;
}

/** A trip under way: see `EarthPortals.transit`. */
export interface EarthPortalTransit {
  id: string;
  placement: string;
  title: string;
  /** Undefined for a trip started from nowhere in particular (`travel`). */
  from?: EarthPortalStopRef;
  to: EarthPortalStopRef;
  /** The shade falling, waiting for the destination, or the shade lifting after it. */
  phase: 'out' | 'wait' | 'in';
  /** How dark the view is, 0 to 1. */
  shade: number;
  /** Seconds since the trip started. */
  elapsed: number;
}

/**
 * What a host's walk frame does this frame. `hold`: a trip is under way, so keep the walker
 * still (no physics, no placement) and put the eyes at `eye`. `arrived`: the walker was just
 * set on the destination's floor; turn to `yaw` (when given), rescan walking collision now, and
 * walk as usual. Undefined: walk as usual.
 */
export type EarthPortalFrame =
  | { kind: 'hold'; eye: [number, number, number] }
  | { kind: 'arrived'; yaw?: number };

export interface EarthPortalsOptions {
  /** Drawn over the view during a trip; its `style.opacity` follows the shade. */
  shade?: HTMLElement;
  /** Seconds a destination may take to be ready before the trip is called off (default 10). */
  timeout?: number;
  /**
   * A trip started, changed phase or ended. On the end, `transit` is undefined and `outcome`
   * says whether the walker arrived or the trip was called off.
   */
  onTransit?: (transit: EarthPortalTransit | undefined, outcome?: 'arrived' | 'cancelled') => void;
  /** A short explanation for the viewer, e.g. why a trip was called off. */
  onMessage?: (text: string) => void;
}

interface Stop {
  frame: WorldgenStructureFrame;
  portal: StructurePortal;
  index: number;
  stop: StructurePortalStop;
  /** The feet's place, metric world; a ground stop's height is undefined until it has streamed. */
  position: [number, number | undefined, number];
}

interface Trip {
  placement: string;
  portal: string;
  to: string;
  phase: EarthPortalTransit['phase'];
  shade: number;
  elapsed: number;
  waited: number;
  probe: number;
  instant: boolean;
  timeout: number;
  title: string;
  toRef: EarthPortalStopRef;
  fromRef?: EarthPortalStopRef;
  unpin?: () => void;
  /** Called off: the shade lifts where the walker still stands. */
  cancelled?: boolean;
  /** The destination last resolved, for the eyes while waiting. */
  target?: Stop;
}

interface Held {
  placement: string;
  stop: string;
  area: StructurePortalArea;
  frame: WorldgenStructureFrame;
  floor: number;
  object: THREE.Object3D;
  unpin?: () => void;
}

/** Native model metres to metric world, as the placement draws its model. */
export function portalModelToWorld(
  frame: Pick<WorldgenStructureFrame, 'position' | 'heading' | 'scale'>,
  [x, y, z]: readonly [number, number, number],
): [number, number, number] {
  const c = Math.cos(frame.heading),
    s = Math.sin(frame.heading);
  const lx = x * frame.scale[0],
    lz = z * frame.scale[2];
  return [
    frame.position[0] + lx * c + lz * s,
    frame.position[1] + y * frame.scale[1],
    frame.position[2] - lx * s + lz * c,
  ];
}

/** Metric world X/Z to native model X/Z (the inverse of `portalModelToWorld`'s plan). */
export function portalWorldToModel(
  frame: Pick<WorldgenStructureFrame, 'position' | 'heading' | 'scale'>,
  x: number,
  z: number,
): [number, number] {
  const c = Math.cos(frame.heading),
    s = Math.sin(frame.heading);
  const dx = x - frame.position[0],
    dz = z - frame.position[2];
  return [(dx * c - dz * s) / frame.scale[0], (dx * s + dz * c) / frame.scale[2]];
}

/** The look yaw (radians from +X toward +Z) of a native model X/Z direction. */
function worldYaw(frame: WorldgenStructureFrame, [x, z]: readonly [number, number]): number {
  const c = Math.cos(frame.heading),
    s = Math.sin(frame.heading);
  return Math.atan2(-x * s + z * c, x * c + z * s);
}

/** Native metres from a model X/Z point to an area; 0 on it. */
function areaDistance(area: StructurePortalArea, x: number, z: number): number {
  if (portalAreaContains(area, x, z)) return 0;
  if (area.circle) {
    const [cx, cz] = area.circle.center ?? [0, 0];
    return Math.hypot(x - cx, z - cz) - area.circle.radius;
  }
  const ring = area.outline ?? [];
  let best = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i] as [number, number];
    const [bx, bz] = ring[(i + 1) % ring.length] as [number, number];
    const dx = bx - ax,
      dz = bz - az;
    const length = dx * dx + dz * dz;
    const t = length > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length)) : 0;
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}

let floorMaterial: THREE.Material | undefined;

/**
 * The held floor of an area, in native model metres: an upward-facing floor at `y` and, with a
 * `rail`, inward-facing walls round its edge. Collision only (`walkCollisionOnly`, no render
 * layers), like an interior's smooth stair proxy.
 */
export function createPortalFloor(area: StructurePortalArea, y: number): THREE.Mesh {
  const ring = portalAreaRing(area);
  const positions: number[] = [];
  const triangle = (
    a: readonly [number, number, number],
    b: readonly [number, number, number],
    c: readonly [number, number, number],
    facing: (normal: THREE.Vector3, center: THREE.Vector3) => boolean,
  ): void => {
    const va = new THREE.Vector3(...a),
      vb = new THREE.Vector3(...b),
      vc = new THREE.Vector3(...c);
    const normal = new THREE.Vector3()
      .subVectors(vb, va)
      .cross(new THREE.Vector3().subVectors(vc, va));
    const center = va.clone().add(vb).add(vc).divideScalar(3);
    positions.push(...(facing(normal, center) ? [...a, ...b, ...c] : [...a, ...c, ...b]));
  };
  const up = (normal: THREE.Vector3): boolean => normal.y > 0;
  const contour = ring.map(([x, z]) => new THREE.Vector2(x, z));
  for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(contour, [])) {
    const [ax, az] = ring[i as number] as [number, number];
    const [bx, bz] = ring[j as number] as [number, number];
    const [cx, cz] = ring[k as number] as [number, number];
    triangle([ax, y, az], [bx, y, bz], [cx, y, cz], up);
  }
  const rail = area.rail;
  if (rail !== undefined) {
    // Facing in: a point just off the wall along its normal lies on the area.
    const inward = (normal: THREE.Vector3, center: THREE.Vector3): boolean => {
      const n = normal.clone().setY(0).normalize().multiplyScalar(0.05);
      return portalAreaContains(area, center.x + n.x, center.z + n.z);
    };
    const top = y + FLOOR_DROP + rail;
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i] as [number, number];
      const [bx, bz] = ring[(i + 1) % ring.length] as [number, number];
      triangle([ax, y, az], [bx, y, bz], [bx, top, bz], inward);
      triangle([ax, y, az], [bx, top, bz], [ax, top, az], inward);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  floorMaterial ??= new THREE.MeshBasicMaterial({ side: THREE.FrontSide });
  const mesh = new THREE.Mesh(geometry, floorMaterial);
  mesh.layers.disableAll();
  mesh.userData.walkCollisionOnly = true;
  return mesh;
}

/** The text a prompt shows for a stop in reach, e.g. "Elevator to Observation level". */
export function portalPrompt(reach: Pick<EarthPortalReach, 'title' | 'to'>): string {
  return `${reach.title} to ${reach.to.title}`;
}

/** Doors and lifts on placed landmarks: see the module comment. */
export class EarthPortals {
  private scene: EarthPortalScene | undefined;
  private readonly options: EarthPortalsOptions;
  /** Seconds of `update`, the clock searches and probes run on. */
  private clock = 0;
  private searchedAt = Number.NEGATIVE_INFINITY;
  private keptAt = Number.NEGATIVE_INFINITY;
  private searchedFrom = new THREE.Vector2(Number.POSITIVE_INFINITY, 0);
  private stops: Stop[] = [];
  private readonly feet = new THREE.Vector3();
  private trip: Trip | undefined;
  private held: Held | undefined;

  constructor(options: EarthPortalsOptions = {}) {
    this.options = options;
    this.paint(0);
  }

  /** Show portals in the current scene; undefined (or a new scene) drops any trip and held floor. */
  bind(scene: EarthPortalScene | undefined): void {
    if (scene === this.scene) return;
    this.end('cancelled');
    this.release();
    this.scene = scene;
    this.stops = [];
    this.searchedAt = Number.NEGATIVE_INFINITY;
  }

  /** The trip under way, if any. */
  get transit(): EarthPortalTransit | undefined {
    const trip = this.trip;
    if (!trip) return undefined;
    return {
      id: `${trip.placement}/${trip.portal}`,
      placement: trip.placement,
      title: trip.title,
      ...(trip.fromRef ? { from: trip.fromRef } : {}),
      to: trip.toRef,
      phase: trip.phase,
      shade: trip.shade,
      elapsed: trip.elapsed,
    };
  }

  /** The elevated stop whose floor is held under the walker now, as `<placement>/<stop>`. */
  get standingOn(): string | undefined {
    return this.held ? `${this.held.placement}/${this.held.stop}` : undefined;
  }

  /** Portals on the landmarks round the walker's last known feet, nearest landmark first. */
  list(): EarthPortalInfo[] {
    this.search(this.feet, true);
    const seen = new Map<string, EarthPortalInfo>();
    for (const { frame, portal } of this.stops) {
      const id = `${frame.entry.id}/${portal.id}`;
      if (seen.has(id)) continue;
      seen.set(id, {
        id,
        placement: frame.entry.id,
        landmark: frame.entry.title,
        kind: portal.kind,
        title: portal.title ?? KIND_TITLES[portal.kind],
        stops: portal.stops.map(({ id: stop, title }) => ({ id: stop, title })),
      });
    }
    return [...seen.values()];
  }

  /** The stop in reach of feet at `feet` (metric world), nearest first; none during a trip. */
  reach(feet: { x: number; y: number; z: number }, step: 1 | -1 = 1): EarthPortalReach | undefined {
    if (this.trip || !this.scene) return undefined;
    this.feet.set(feet.x, feet.y, feet.z);
    this.search(this.feet);
    let best: { stop: Stop; distance: number } | undefined;
    for (const stop of this.stops) {
      const [x, y, z] = stop.position;
      if (y === undefined) continue;
      const distance = Math.hypot(x - feet.x, z - feet.z);
      if (distance > (stop.stop.reach ?? STRUCTURE_PORTAL_REACH)) continue;
      const tall = stop.stop.snap === 'ground' ? GROUND_HEIGHT : STOP_HEIGHT;
      if (Math.abs(feet.y - y) > tall) continue;
      if (!best || distance < best.distance) best = { stop, distance };
    }
    if (!best) return undefined;
    const { frame, portal, index, stop } = best.stop;
    const count = portal.stops.length;
    const next = portal.stops[count === 2 ? 1 - index : (index + step + count) % count];
    if (!next) return undefined;
    return {
      id: `${frame.entry.id}/${portal.id}`,
      placement: frame.entry.id,
      landmark: frame.entry.title,
      kind: portal.kind,
      title: portal.title ?? KIND_TITLES[portal.kind],
      from: { id: stop.id, title: stop.title },
      to: { id: next.id, title: next.title },
      distance: best.distance,
    };
  }

  /**
   * Use the stop in reach: two stops take the walker to the other, more go up a level (`step`
   * 1) or down (-1), wrapping. False when no stop is in reach or a trip is under way.
   */
  use(feet: { x: number; y: number; z: number }, step: 1 | -1 = 1): boolean {
    const reach = this.reach(feet, step);
    if (!reach) return false;
    const [, portal] = reach.id.split('/') as [string, string];
    return this.start(reach.placement, portal, reach.to.id, {
      fromRef: reach.from,
      title: reach.title,
      toRef: reach.to,
    });
  }

  /**
   * Take the walker to a stop of a landmark placed near them: `id` is `<placement>/<portal>`.
   * `instant` skips the shade (a start at a stop, a capture). The trip waits for the stop's
   * landmark to load and is called off after `timeout` seconds (default the view's). False when
   * a trip is under way, there is no scene, or the landmark is placed and has no such stop.
   */
  travel(id: string, stop: string, options: { instant?: boolean; timeout?: number } = {}): boolean {
    const [placement, portal, extra] = id.split('/');
    if (!placement || !portal || extra !== undefined) return false;
    const known = this.locate(placement);
    let title = KIND_TITLES.door;
    let toRef: EarthPortalStopRef = { id: stop, title: stop };
    if (known) {
      const found = known.entry.portals?.find((candidate) => candidate.id === portal);
      const target = found?.stops.find((candidate) => candidate.id === stop);
      if (!found || !target) return false;
      title = found.title ?? KIND_TITLES[found.kind];
      toRef = { id: target.id, title: target.title };
    }
    return this.start(placement, portal, stop, {
      title,
      toRef,
      ...(options.instant ? { instant: true } : {}),
      ...(options.timeout !== undefined ? { timeout: options.timeout } : {}),
    });
  }

  /** Call off a trip that has not arrived; the walker stays where they are. */
  cancel(message?: string): void {
    const trip = this.trip;
    if (!trip || trip.cancelled || (trip.phase === 'in' && !trip.cancelled)) return;
    if (message) this.options.onMessage?.(message);
    trip.cancelled = true;
    trip.unpin?.();
    delete trip.unpin;
    if (trip.instant || trip.shade <= 0) {
      this.end('cancelled');
      return;
    }
    trip.phase = 'in';
    this.changed();
  }

  /** Let go of the floor held under the walker (moved elsewhere, boarded, left walking). */
  release(): void {
    const held = this.held;
    if (!held) return;
    this.held = undefined;
    held.object.removeFromParent();
    (held.object as THREE.Mesh).geometry?.dispose();
    held.unpin?.();
  }

  /**
   * Step the trip and the held floor; call once per walk frame, before walking, with the walker
   * the host moves. See `EarthPortalFrame` for what to do with the answer.
   */
  update(dt: number, walker: WalkController): EarthPortalFrame | undefined {
    this.clock += Math.max(0, dt);
    // Before the walker has landed its height is unknown, but where it is to land is not.
    this.feet.copy(walker.feet);
    this.keep(walker);
    const trip = this.trip;
    if (!trip) return undefined;
    trip.elapsed += Math.max(0, dt);
    // A walk start that has not landed has no height yet: hold the eyes over the ground there.
    const eyeOf = (): [number, number, number] => [
      walker.feet.x,
      (walker.ready
        ? walker.feet.y
        : (this.scene?.groundHeight(walker.feet.x, walker.feet.z) ?? walker.feet.y)) + EYE_HEIGHT,
      walker.feet.z,
    ];
    if (trip.phase === 'out') {
      trip.shade = trip.instant ? 1 : Math.min(1, trip.shade + dt / SHADE_OUT);
      if (trip.shade >= 1) {
        trip.phase = 'wait';
        if (trip.instant) trip.shade = 0;
        this.changed();
      }
      this.paint(trip.shade);
      if (trip.phase === 'out') return { kind: 'hold', eye: eyeOf() };
    }
    if (trip.phase === 'wait') {
      trip.waited += Math.max(0, dt);
      trip.probe -= Math.max(0, dt);
      if (trip.probe <= 0) {
        trip.probe = PROBE_INTERVAL;
        const target = this.resolve(trip);
        if (target) {
          trip.target = target;
          if (!trip.unpin && target.stop.snap !== 'ground' && this.scene?.pin)
            trip.unpin = this.scene.pin(target.frame.entry.asset);
          const floor = this.standable(target);
          if (floor !== undefined) return this.arrive(trip, target, floor, walker);
        }
      }
      if (trip.waited > trip.timeout) {
        this.cancel(`${trip.toRef.title} is not ready yet; try again in a moment`);
        return this.trip?.phase === 'in' ? undefined : { kind: 'hold', eye: eyeOf() };
      }
      const target = trip.target;
      if (target) {
        const [x, y, z] = target.position;
        if (y !== undefined) return { kind: 'hold', eye: [x, y + EYE_HEIGHT, z] };
      }
      return { kind: 'hold', eye: eyeOf() };
    }
    // Lifting: the walker walks while the view clears.
    trip.shade = Math.max(0, trip.shade - dt / SHADE_IN);
    this.paint(trip.shade);
    if (trip.shade <= 0) this.end(trip.cancelled ? 'cancelled' : 'arrived');
    return undefined;
  }

  dispose(): void {
    this.bind(undefined);
    this.paint(0);
  }

  private start(
    placement: string,
    portal: string,
    to: string,
    details: {
      fromRef?: EarthPortalStopRef;
      title: string;
      toRef: EarthPortalStopRef;
      instant?: true;
      timeout?: number;
    },
  ): boolean {
    if (this.trip || !this.scene) return false;
    this.trip = {
      placement,
      portal,
      to,
      phase: 'out',
      shade: 0,
      elapsed: 0,
      waited: 0,
      probe: 0,
      instant: details.instant === true,
      timeout: details.timeout ?? this.options.timeout ?? TIMEOUT,
      title: details.title,
      toRef: details.toRef,
      ...(details.fromRef ? { fromRef: details.fromRef } : {}),
    };
    this.changed();
    return true;
  }

  private changed(): void {
    this.options.onTransit?.(this.transit);
  }

  private end(outcome: 'arrived' | 'cancelled'): void {
    const trip = this.trip;
    if (!trip) return;
    trip.unpin?.();
    this.trip = undefined;
    this.paint(0);
    this.options.onTransit?.(undefined, outcome);
  }

  private paint(shade: number): void {
    const element = this.options.shade;
    if (!element) return;
    element.style.opacity = shade.toFixed(3);
    element.style.visibility = shade > 0 ? 'visible' : 'hidden';
  }

  /** Refresh the stops round `feet` a few times a second, or now with `force`. */
  private search(feet: THREE.Vector3, force = false): void {
    const scene = this.scene;
    if (!scene) return;
    const moved = Math.hypot(feet.x - this.searchedFrom.x, feet.z - this.searchedFrom.y);
    if (!force && moved < 20 && this.clock - this.searchedAt < SEARCH_INTERVAL) return;
    this.searchedAt = this.clock;
    this.searchedFrom.set(feet.x, feet.z);
    this.stops = [];
    for (const frame of scene.frames(feet.x, feet.z, NEAR))
      if (frame.entry.portals?.length) this.stops.push(...this.stopsOf(frame));
  }

  private stopsOf(frame: WorldgenStructureFrame): Stop[] {
    return (frame.entry.portals ?? []).flatMap((portal) =>
      portal.stops.map((stop, index) => {
        const [x, y, z] = portalModelToWorld(frame, stop.position);
        return {
          frame,
          portal,
          index,
          stop,
          position: [
            x,
            stop.snap === 'ground' ? this.scene?.groundHeight(x, z) : y,
            z,
          ] as Stop['position'],
        };
      }),
    );
  }

  /** The placed landmark `placement`, searched round the walker's last known feet. */
  private locate(placement: string): WorldgenStructureFrame | undefined {
    return this.scene
      ?.frames(this.feet.x, this.feet.z, FAR)
      .find((frame) => frame.entry.id === placement);
  }

  private resolve(trip: Trip): Stop | undefined {
    const frame = this.locate(trip.placement);
    if (!frame) return undefined;
    return this.stopsOf(frame).find(
      (stop) => stop.portal.id === trip.portal && stop.stop.id === trip.to,
    );
  }

  /** The height of the destination's floor if a walker can be set on it now. */
  private standable(target: Stop): number | undefined {
    const scene = this.scene;
    if (!scene) return undefined;
    const [x, y, z] = target.position;
    if (y === undefined) return undefined;
    const elevated = target.stop.snap !== 'ground';
    if (!target.frame.drawn) return undefined;
    // An upper floor waits for the level that has it; a ground stop stands on the ground anyway.
    if (
      elevated &&
      target.frame.lod !== undefined &&
      LEVELS.indexOf(target.frame.lod) < LEVELS.indexOf(STANDING_LEVEL)
    )
      return undefined;
    const probe = new WalkCollision({ radius: 4, rebuildDistance: 1 });
    // The held floor (going down from a deck) must not answer for the drawn one.
    const held = this.held?.object;
    if (held) held.visible = false;
    try {
      probe.update(scene.root, x, z);
    } finally {
      if (held) held.visible = true;
    }
    const top = y + (elevated ? 1.2 : 4);
    const hit = probe.octree.rayIntersect(
      new THREE.Ray(
        new THREE.Vector3(x - probe.origin.x, top, z - probe.origin.z),
        new THREE.Vector3(0, -1, 0),
      ),
    );
    if (!hit) return undefined;
    const height = hit.position.y;
    if (elevated) return Math.abs(height - y) <= FLOOR_TOLERANCE ? height : undefined;
    return Math.abs(height - y) <= 3 ? height : undefined;
  }

  private arrive(
    trip: Trip,
    target: Stop,
    floor: number,
    walker: WalkController,
  ): EarthPortalFrame {
    const [x, , z] = target.position;
    // Off the old floor, onto the new one; keep the pin taken for it.
    this.release();
    walker.stand(x, floor, z);
    this.feet.copy(walker.feet);
    const area = target.stop.area;
    if (area && target.stop.snap !== 'ground' && this.scene) {
      const object = new THREE.Group();
      object.name = `portal-floor:${target.frame.entry.id}/${target.stop.id}`;
      object.add(
        createPortalFloor(area, target.stop.position[1] - FLOOR_DROP / target.frame.scale[1]),
      );
      this.place(object, target.frame);
      this.scene.root.add(object);
      this.held = {
        placement: target.frame.entry.id,
        stop: target.stop.id,
        area,
        frame: target.frame,
        floor: target.stop.position[1],
        object,
        ...(trip.unpin ? { unpin: trip.unpin } : {}),
      };
      delete trip.unpin;
    }
    trip.phase = 'in';
    if (trip.instant) trip.shade = 0;
    this.changed();
    if (trip.instant) this.end('arrived');
    const facing = target.stop.facing;
    return facing ? { kind: 'arrived', yaw: worldYaw(target.frame, facing) } : { kind: 'arrived' };
  }

  private place(object: THREE.Object3D, frame: WorldgenStructureFrame): void {
    object.position.set(...frame.position);
    object.rotation.set(0, frame.heading, 0);
    object.scale.set(...frame.scale);
    object.updateMatrix();
    object.updateMatrixWorld(true);
  }

  /** Follow the held floor's landmark (a tile swap can move it) and let go once the walker leaves. */
  private keep(walker: WalkController): void {
    const held = this.held;
    if (!held || !this.scene) return;
    if (this.clock - this.keptAt >= SEARCH_INTERVAL) {
      this.keptAt = this.clock;
      const frame = this.locate(held.placement);
      if (frame) {
        const [px, py, pz] = held.frame.position;
        const [qx, qy, qz] = frame.position;
        if (
          Math.abs(px - qx) > 0.005 ||
          Math.abs(py - qy) > 0.005 ||
          Math.abs(pz - qz) > 0.005 ||
          frame.heading !== held.frame.heading
        )
          this.place(held.object, frame);
        held.frame = frame;
      }
    }
    if (this.trip && this.trip.phase !== 'in') return;
    const [lx, lz] = portalWorldToModel(held.frame, walker.feet.x, walker.feet.z);
    const floor = held.frame.position[1] + held.floor * held.frame.scale[1];
    if (
      areaDistance(held.area, lx, lz) > AREA_MARGIN ||
      walker.feet.y < floor - BELOW_AREA ||
      walker.feet.y > floor + ABOVE_AREA
    )
      this.release();
  }
}
