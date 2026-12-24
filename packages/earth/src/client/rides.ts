// Rides: the seats of moving things in a view's scenes (a Ferris wheel's gondolas, a carousel's
// horses), which a walker can board and be carried by. A ride is an entity of a playing diorama
// with a `mountable` component; its seats, entries and exits are mount-local and move with it.
//
// The rider never joins the scene's own world. Each frame the host reads where the seat is drawn
// (`DioramaInstance.pose`, interpolated as the models are) and puts the rider's eyes, or its
// figure, there. Rides never stop: a walker boards a seat whose entry passes within reach, and
// gets off once an exit of its mount has a floor under it (the wheel's gondola back at the
// platform). Asked to get off at once, the view fades and the walker stands where they boarded:
// the host keeps the walker where it was while it rides, so that is where it already is.
//
// Session-local like the parachute and portals (no ECS), driven by the host's walk frame. Related:
// dioramas.ts (the scenes and their mounts), cableways.ts (chairlifts and cable cars, the other
// source of seats), earth-view.ts (`view.rides`, the riding sub-state of
// walk mode, the interact chain), avatar.ts (the figure drawn seated on a seat).

import { WalkCollision } from '@bendyline/molen-client/navigation';
import type { DioramaMount, DioramaPose } from '@bendyline/molen-dioramas/client';
import * as THREE from 'three';

type Vec3 = [number, number, number];
type Quat = [number, number, number, number];

/** Seconds the eyes take to move from where the walker stood into the seat. */
const BOARD_BLEND = 0.35;
/** Seconds the shade takes to fall before a forced exit, and to lift after it. */
const SHADE_OUT = 0.25;
const SHADE_IN = 0.35;
/** Seconds between floor probes under the mount's exits while getting off. */
const PROBE_INTERVAL = 0.2;
/** A boarding walker's feet within this height (m) of an entry. */
const ENTRY_HEIGHT = 2;
/** An exit stands on a floor within this height (m) of the exit point. */
const EXIT_FLOOR = 0.6;
/** Eyes above a seat (the rider's pelvis), meters. */
export const RIDE_EYE_HEIGHT = 0.72;
/** Whom the view's own walker is, as a seat's holder. */
const VIEWER = 'viewer';

/** What `EarthRides` needs from the current scene. Positions are metric world units. */
export interface EarthRideScene {
  /** The streamed root: exits are probed for a floor in what is drawn under it. */
  root: THREE.Object3D;
  /** Scenes playing now (boardable). */
  playing(): readonly string[];
  /** A loaded scene's mounts (mount-local, see `DioramaMount`). */
  mounts(scene: string): readonly DioramaMount[];
  /** Where an entity of a loaded scene is drawn this frame, in world units. */
  pose(scene: string, entity: string): DioramaPose | undefined;
  /** Keep a scene playing while someone rides it; returns the release. */
  pin(scene: string): () => void;
  /** The drawn ground's height, undefined until it has streamed. */
  groundHeight(x: number, z: number): number | undefined;
}

/** A seat of a ride near the walker: see `EarthViewRides.list`. */
export interface EarthRideSeat {
  /** What `board` takes: `<scene>#<mount>#<seat>`. */
  id: string;
  /** The scene (a `view.dioramas` id, or `<override id>/scene`). */
  scene: string;
  /** The mount's entity in the scene, and the seat on it. */
  mount: string;
  seat: string;
  /** The mount's title, else the scene's name ("Ride"). */
  title: string;
  /** Nobody sits in it: none of the scene's riders, nor the walker or the host's actors. */
  free: boolean;
  /** Meters from the walker's feet to the mount's nearest entry. */
  distance: number;
  /** An entry is within the mount's reach of the walker's feet now. */
  inReach: boolean;
}

/** The ride under way: see `EarthView.riding`. */
export interface EarthRideStatus {
  seat: Omit<EarthRideSeat, 'free' | 'distance' | 'inReach'>;
  /** From the seat, or from outside with the rider's figure drawn seated. */
  view: 'seat' | 'outside';
  /** Seconds since boarding. */
  elapsed: number;
  /** Getting off at the next exit that has a floor (the platform). */
  leaving: boolean;
  /** Where the seat is now, world units. */
  position: Vec3;
}

/**
 * What the host's walk frame does this frame. `riding`: the rider sits at `seat` turned by
 * `rotation`, with eyes at `eye`; `yaw` is the mount's facing in the view's look convention, and
 * `blend` how far the eyes have come from the walker's (0 to 1). `left`: the rider is off; stand
 * the walker at `feet` (undefined: where it boarded, where the walker still is) and walk on.
 */
export type EarthRideFrame =
  | { kind: 'riding'; seat: Vec3; rotation: Quat; eye: Vec3; yaw: number; blend: number }
  | { kind: 'left'; feet?: Vec3; yaw?: number; reason: EarthRideEnd };

/** Why a ride ended: at an exit, at once (`leave({ force })`), or its scene went away. */
export type EarthRideEnd = 'exit' | 'forced' | 'ended';

export interface EarthRidesOptions {
  /** Drawn over the view for a forced exit; its `style.opacity` follows the shade. */
  shade?: HTMLElement;
  /** A ride began, changed (view, leaving) or ended (`status` undefined, with the reason). */
  onChange?: (
    status: EarthRideStatus | undefined,
    change: 'boarded' | 'leaving' | 'view' | 'left',
    reason?: EarthRideEnd,
  ) => void;
}

interface Ride {
  scene: string;
  mount: string;
  seat: string;
  title: string;
  root: THREE.Object3D;
  unpin: () => void;
  view: 'seat' | 'outside';
  elapsed: number;
  leaving: boolean;
  /** Forced exit under way: the shade falling. */
  forcing: boolean;
  probe: number;
  /** The walker's eyes when it boarded, blended into the seat's. */
  from: Vec3;
  position: Vec3;
}

const point = new THREE.Vector3();
const turn = new THREE.Quaternion();

/** A mount-local point turned and moved by the mount's pose. */
function place(pose: DioramaPose, local: readonly number[]): Vec3 {
  turn.fromArray(pose.rotation);
  point.set(local[0] ?? 0, local[1] ?? 0, local[2] ?? 0).applyQuaternion(turn);
  return [point.x + pose.position[0], point.y + pose.position[1], point.z + pose.position[2]];
}

/** The mount's facing (its local +Z), in the view's look convention (`cameraForward`). */
function facing(pose: DioramaPose): number {
  turn.fromArray(pose.rotation);
  point.set(0, 0, 1).applyQuaternion(turn);
  return Math.atan2(point.z, point.x);
}

export const rideSeatId = (scene: string, mount: string, seat: string): string =>
  `${scene}#${mount}#${seat}`;

function parseSeatId(id: string): { scene: string; mount: string; seat: string } | undefined {
  const seat = id.lastIndexOf('#');
  const mount = seat > 0 ? id.lastIndexOf('#', seat - 1) : -1;
  if (mount <= 0 || seat <= mount + 1 || seat === id.length - 1) return undefined;
  return { scene: id.slice(0, mount), mount: id.slice(mount + 1, seat), seat: id.slice(seat + 1) };
}

/** Rides in a view's scenes: see the module comment. */
export class EarthRides {
  private scene: EarthRideScene | undefined;
  private ride: Ride | undefined;
  /** Seats held by the walker or the host's actors: seat id → holder. */
  private readonly held = new Map<string, string>();
  private shade = 0;
  /** What runs once the shade has fallen (`veil`). */
  private veiled: (() => void) | undefined;

  constructor(private readonly options: EarthRidesOptions = {}) {}

  /** Rides in the current scene; undefined (or a new scene) ends a ride where it began. */
  bind(scene: EarthRideScene | undefined): void {
    if (scene === this.scene) return;
    if (this.ride) this.end('ended');
    this.scene = scene;
    this.held.clear();
  }

  get riding(): boolean {
    return this.ride !== undefined;
  }

  /** The ride under way, if any. */
  status(): EarthRideStatus | undefined {
    const ride = this.ride;
    if (!ride) return undefined;
    return {
      seat: {
        id: rideSeatId(ride.scene, ride.mount, ride.seat),
        scene: ride.scene,
        mount: ride.mount,
        seat: ride.seat,
        title: ride.title,
      },
      view: ride.view,
      elapsed: ride.elapsed,
      leaving: ride.leaving,
      position: [...ride.position],
    };
  }

  /** Every seat of the rides playing now, nearest mount to `feet` first. */
  list(feet: { x: number; y: number; z: number }): EarthRideSeat[] {
    const scene = this.scene;
    if (!scene) return [];
    const seats: EarthRideSeat[] = [];
    for (const id of scene.playing()) {
      for (const mount of scene.mounts(id)) {
        const pose = scene.pose(id, mount.entity);
        if (!pose) continue;
        let distance = Number.POSITIVE_INFINITY;
        let inReach = false;
        for (const entry of mount.entries) {
          const [x, y, z] = place(pose, entry);
          const across = Math.hypot(x - feet.x, z - feet.z);
          distance = Math.min(distance, across);
          if (across <= mount.reach && Math.abs(y - feet.y) <= ENTRY_HEIGHT) inReach = true;
        }
        const title = mount.title ?? 'Ride';
        for (const seat of mount.seats) {
          const key = rideSeatId(id, mount.entity, seat.id);
          seats.push({
            id: key,
            scene: id,
            mount: mount.entity,
            seat: seat.id,
            title,
            free: !seat.occupied && !this.held.has(key),
            distance,
            inReach,
          });
        }
      }
    }
    return seats.sort((a, b) => a.distance - b.distance);
  }

  /** The free seat the interact key would board from `feet`, if any. */
  reach(feet: { x: number; y: number; z: number }): EarthRideSeat | undefined {
    if (this.ride) return undefined;
    return this.list(feet).find((seat) => seat.free && seat.inReach);
  }

  /**
   * Board a seat (by `EarthRideSeat.id`; default the one in reach of `feet`). `eye` is where the
   * walker's eyes are, blended into the seat's. False when riding already, or the seat is taken,
   * not playing, or (without an id) out of reach.
   */
  board(feet: { x: number; y: number; z: number }, eye: Vec3, id?: string): boolean {
    const scene = this.scene;
    if (!scene || this.ride) return false;
    const target =
      id === undefined
        ? this.reach(feet)
        : this.list(feet).find((seat) => seat.id === id && seat.free);
    if (!target) return false;
    const pose = scene.pose(target.scene, target.mount);
    if (!pose) return false;
    this.held.set(target.id, VIEWER);
    const seat = scene
      .mounts(target.scene)
      .find((mount) => mount.entity === target.mount)
      ?.seats.find((candidate) => candidate.id === target.seat);
    this.ride = {
      scene: target.scene,
      mount: target.mount,
      seat: target.seat,
      title: target.title,
      root: scene.root,
      unpin: scene.pin(target.scene),
      view: 'seat',
      elapsed: 0,
      leaving: false,
      forcing: false,
      probe: 0,
      from: [...eye],
      position: seat ? place(pose, seat.position) : [...pose.position],
    };
    this.options.onChange?.(this.status(), 'boarded');
    return true;
  }

  /**
   * Get off: at the next exit with a floor under it (the platform), or with `force` at once,
   * behind the shade, where the walker boarded. Asking twice forces. False when not riding.
   */
  leave(options: { force?: boolean } = {}): boolean {
    const ride = this.ride;
    if (!ride) return false;
    if (options.force === true || ride.leaving) {
      if (ride.forcing) return true;
      ride.forcing = true;
      if (!this.options.shade) this.shade = 1;
      return true;
    }
    ride.leaving = true;
    ride.probe = 0;
    this.options.onChange?.(this.status(), 'leaving');
    return true;
  }

  /**
   * Behind the shade, change something about the ride that would look like a jump (a chair's place
   * on its cable). False when not riding, or while the shade is falling already.
   */
  veil(change: () => void): boolean {
    if (!this.ride || this.ride.forcing || this.veiled !== undefined) return false;
    this.veiled = change;
    return true;
  }

  /** From the seat, or from outside the ride with the rider drawn seated. */
  setView(view: 'seat' | 'outside'): void {
    const ride = this.ride;
    if (!ride || ride.view === view) return;
    ride.view = view;
    this.options.onChange?.(this.status(), 'view');
  }

  /**
   * A free seat for one of the host's riders (an actor): while the viewer rides, on the viewer's
   * own mount first, then the nearest on its ride; otherwise the free seat nearest `near`.
   */
  pick(
    near: { x: number; y: number; z: number } | readonly [number, number, number],
  ): string | undefined {
    const ride = this.ride;
    const from = ride
      ? { x: ride.position[0], y: ride.position[1], z: ride.position[2] }
      : 'x' in near
        ? near
        : { x: near[0], y: near[1], z: near[2] };
    const free = this.list(from).filter((seat) => seat.free);
    if (ride) {
      const same =
        free.find((seat) => seat.scene === ride.scene && seat.mount === ride.mount) ??
        free.find((seat) => seat.scene === ride.scene);
      if (same) return same.id;
    }
    return free[0]?.id;
  }

  /** Hold a seat for one of the host's riders (an actor), or let go of every seat it holds. */
  hold(id: string, holder: string): boolean {
    if (holder === VIEWER || this.held.has(id)) return false;
    this.held.set(id, holder);
    return true;
  }
  release(holder: string): void {
    for (const [id, who] of this.held) if (who === holder) this.held.delete(id);
  }
  /** The pose of a held seat this frame (an actor's), or undefined once its scene is gone. */
  seatPose(id: string): { seat: Vec3; rotation: Quat } | undefined {
    const scene = this.scene;
    const parts = parseSeatId(id);
    if (!scene || !parts) return undefined;
    const pose = scene.pose(parts.scene, parts.mount);
    const seat = scene
      .mounts(parts.scene)
      .find((mount) => mount.entity === parts.mount)
      ?.seats.find((candidate) => candidate.id === parts.seat);
    if (!pose || !seat) return undefined;
    return { seat: place(pose, seat.position), rotation: [...pose.rotation] };
  }

  /**
   * Step the ride and the shade; call once per walk frame. See `EarthRideFrame` for what to do
   * with the answer; undefined: not riding.
   */
  update(dt: number): EarthRideFrame | undefined {
    const step = Math.max(0, dt);
    const ride = this.ride;
    if (!ride) {
      if (this.shade > 0) this.paint(Math.max(0, this.shade - step / SHADE_IN));
      return undefined;
    }
    const scene = this.scene;
    const pose = scene?.pose(ride.scene, ride.mount);
    const seat = scene
      ?.mounts(ride.scene)
      .find((mount) => mount.entity === ride.mount)
      ?.seats.find((candidate) => candidate.id === ride.seat);
    // The scene went away under the rider (removed, failed, rebuilt in a new frame).
    if (!scene || scene.root !== ride.root || !pose || !seat) return this.end('ended');
    ride.elapsed += step;
    if (ride.forcing) {
      this.paint(Math.min(1, this.shade + (this.options.shade ? step / SHADE_OUT : 1)));
      if (this.shade >= 1) return this.end('forced');
    } else if (this.veiled !== undefined) {
      this.paint(Math.min(1, this.shade + (this.options.shade ? step / SHADE_OUT : 1)));
      if (this.shade >= 1) {
        const change = this.veiled;
        this.veiled = undefined;
        change();
      }
    } else if (this.shade > 0) {
      this.paint(Math.max(0, this.shade - step / SHADE_IN));
    }
    if (ride.leaving && !ride.forcing) {
      ride.probe -= step;
      if (ride.probe <= 0) {
        ride.probe = PROBE_INTERVAL;
        const mount = scene.mounts(ride.scene).find((candidate) => candidate.entity === ride.mount);
        for (const exit of mount?.exits ?? []) {
          const [x, y, z] = place(pose, exit);
          const floor = this.floorAt(x, y, z);
          if (floor !== undefined) return this.end('exit', [x, floor, z], facing(pose));
        }
      }
    }
    ride.position = place(pose, seat.position);
    const up = place({ position: [0, 0, 0], rotation: pose.rotation }, [0, RIDE_EYE_HEIGHT, 0]);
    const seatEye: Vec3 = [
      ride.position[0] + up[0],
      ride.position[1] + up[1],
      ride.position[2] + up[2],
    ];
    const blend = Math.min(1, ride.elapsed / BOARD_BLEND);
    const ease = blend * blend * (3 - 2 * blend);
    return {
      kind: 'riding',
      seat: [...ride.position],
      rotation: [...pose.rotation],
      eye: [
        ride.from[0] + (seatEye[0] - ride.from[0]) * ease,
        ride.from[1] + (seatEye[1] - ride.from[1]) * ease,
        ride.from[2] + (seatEye[2] - ride.from[2]) * ease,
      ],
      yaw: facing(pose),
      blend,
    };
  }

  /** Off the ride (the host is putting the walker somewhere else): no frame, no event but `left`. */
  abandon(): void {
    if (this.ride) this.end('ended');
  }

  dispose(): void {
    this.bind(undefined);
    this.paint(0);
  }

  private end(reason: EarthRideEnd, feet?: Vec3, yaw?: number): EarthRideFrame {
    const ride = this.ride;
    if (ride) {
      ride.unpin();
      this.held.delete(rideSeatId(ride.scene, ride.mount, ride.seat));
    }
    this.ride = undefined;
    this.veiled = undefined;
    this.options.onChange?.(undefined, 'left', reason);
    return {
      kind: 'left',
      reason,
      ...(feet ? { feet } : {}),
      ...(yaw !== undefined ? { yaw } : {}),
    };
  }

  private paint(shade: number): void {
    this.shade = shade;
    const element = this.options.shade;
    if (!element) return;
    element.style.opacity = shade.toFixed(3);
    element.style.visibility = shade > 0 ? 'visible' : 'hidden';
  }

  /** The height of a floor a walker can stand on at an exit, if one is drawn there. */
  private floorAt(x: number, y: number, z: number): number | undefined {
    const scene = this.scene;
    if (!scene) return undefined;
    const probe = new WalkCollision({ radius: 3, rebuildDistance: 1 });
    probe.update(scene.root, x, z);
    const hit = probe.octree.rayIntersect(
      new THREE.Ray(
        new THREE.Vector3(x - probe.origin.x, y + 1.2, z - probe.origin.z),
        new THREE.Vector3(0, -1, 0),
      ),
    );
    const drawn = hit ? hit.position.y : undefined;
    const ground = scene.groundHeight(x, z);
    const floor =
      drawn !== undefined && (ground === undefined || drawn >= ground - 0.05) ? drawn : ground;
    return floor !== undefined && Math.abs(floor - y) <= EXIT_FLOOR ? floor : undefined;
  }
}
