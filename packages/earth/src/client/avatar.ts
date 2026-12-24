/**
 * The viewer's own figure: standing where the walker's feet are and turning the way it goes, or
 * sitting in the seat the viewer is mounted in. `mountEarthView` draws it among its actors
 * ({@link AvatarMotion}, {@link seatedPose}); a host that composes its own view uses
 * {@link EarthAvatar}.
 */

import { AmbientFigures, type WalkerView } from '@bendyline/molen-ambient/client';
import {
  cycleRiderPose,
  type FigureData,
  harnessPose,
  resolveFigureDescriptor,
} from '@bendyline/molen-figures/client';
import { Aircraft, AircraftState } from '@bendyline/molen-kernel/aircraft';
import { Mountable, Mounted, Vehicle, VehicleState } from '@bendyline/molen-kernel/vehicles';
import { Transform, type World } from '@bendyline/molen-kernel/world';
import type * as THREE from 'three';

/** The viewer's own figure this frame. */
export interface EarthAvatarFrame {
  /** Drawn at all: not in first person, nor from inside its own seat. */
  visible: boolean;
  /** On foot: the walker's feet, horizontal velocity [x, z] and compass look heading. */
  feet?: readonly [number, number, number];
  velocity?: readonly [number, number];
  heading?: number;
  /**
   * Riding a scene's seat (a Ferris wheel's gondola): where the figure sits, its pelvis at `pos`,
   * turned with the seat. Takes the place of `feet`.
   */
  seat?: {
    pos: readonly [number, number, number];
    rot: readonly [number, number, number, number];
  };
  /**
   * On foot in water: the surface's height (with any swell the host bobs a swimmer on), and
   * whether the walker swims; otherwise it wades with its feet `depth` under the surface.
   */
  water?: FigureWater;
}

/** How a figure riding a scene's seat is drawn: sitting, by its pelvis. */
export const RIDE_SEATED: SeatedPose = { mode: 'sit', anchor: 'pelvis' };

const PLAYER = 'world-player';
const TAU = 2 * Math.PI;
/** How far above the ground a car's floor is taken to be, meters. */
const CAR_FLOOR = 0.25;
/** Faster than this (m/s) the figure runs. */
const RUN_FROM = 2.2;
/** Seconds a figure takes to lie out and swim as the walker floats off, or to find its feet. */
const SWIM_EASE = 0.6;
/**
 * Seconds over which a swimmer's stroke follows a change of speed (time constant): setting off from
 * treading water, or into a crawl, is spread over half a second rather than a frame or two.
 */
const STROKE_EASE = 0.35;
/** How fast the figure turns to face its way, radians a second: on foot, and afloat. */
const TURN_RATE = 12;
const SWIM_TURN_RATE = 4;

const compass = (heading: number): number => ((heading % TAU) + TAU) % TAU;

/** Rotation about +Y turning a figure's front (+Z) to a compass heading (north -Z, east +X). */
export function headingRotation(heading: number): [number, number, number, number] {
  const yaw = Math.PI - heading;
  return [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
}

/** A compass heading turned at most `step` radians from `current` toward `target`. */
export function turnToward(current: number, target: number, step: number): number {
  let delta = (target - current) % TAU;
  if (delta > Math.PI) delta -= TAU;
  if (delta < -Math.PI) delta += TAU;
  return compass(current + Math.max(-step, Math.min(step, delta)));
}

/** How a seated figure is drawn (the rest of its `WalkerView` says who and where). */
export type SeatedPose = Pick<WalkerView, 'mode' | 'anchor' | 'riding' | 'floor' | 'hanging'> & {
  /** Over the ground, m/s, of somebody who carries their craft on foot. */
  speed?: number;
};

/**
 * How a figure mounted in a vehicle sits: astride a cycle by its saddle, hanging in a harness under
 * a glider (on its feet until it is in the air), anywhere else by its eye,
 * with its feet on the floor below. `cockpitFloor` is the height of an aircraft's cockpit floor in
 * its own frame (`AircraftVisual.cockpit.floor`); without it the legs simply hang.
 */
export function seatedPose(
  world: World,
  mounted: { vehicle: string; seat: string },
  cockpitFloor?: (aircraft: string) => number | undefined,
): SeatedPose {
  const vehicle = world.get(mounted.vehicle, Vehicle);
  const seat = world
    .get(mounted.vehicle, Mountable)
    ?.seats.find((candidate) => candidate.id === mounted.seat);
  const riding = cycleRiderPose(vehicle, world.get(mounted.vehicle, VehicleState), seat);
  if (riding !== undefined) return { mode: 'sit', anchor: 'pelvis', riding };
  const craft = world.get(mounted.vehicle, AircraftState);
  const hanging = harnessPose(world.get(mounted.vehicle, Aircraft), craft, seat);
  if (hanging !== undefined) {
    const speed = craft?.grounded ? Math.hypot(craft.velocity[0], craft.velocity[2]) : 0;
    return { mode: speed > RUN_FROM ? 'run' : speed > 0.15 ? 'walk' : 'idle', speed, hanging };
  }
  const floor = vehicle !== undefined ? CAR_FLOOR : cockpitFloor?.(mounted.vehicle);
  return {
    mode: 'sit',
    anchor: 'eye',
    ...(seat !== undefined && floor !== undefined ? { floor: seat.position[1] - floor } : {}),
  };
}

/** Someone on foot in water this frame (see `EarthAvatarFrame.water`). */
export interface FigureWater {
  surface: number;
  swimming: boolean;
  depth: number;
}

/**
 * How far a figure on foot is from standing to swimming, eased over SWIM_EASE as its walker floats
 * off or finds its feet, and how deep it wades: what its `WalkerView` says about water, and where
 * it is drawn (a swimmer from the surface, see the figures' swim pose; a wader from its feet).
 */
export class SwimEase {
  /** 0 standing to 1 swimming, linear in time. */
  private swim = 0;
  /** How deep a wader's feet are under the water, meters (0 dry or afloat). */
  private depth = 0;
  private surface: number | undefined;
  private afloat = false;

  update(water: FigureWater | undefined, dt: number): void {
    const step = Math.max(0, dt) / SWIM_EASE;
    this.afloat = water?.swimming === true;
    this.swim = this.afloat ? Math.min(1, this.swim + step) : Math.max(0, this.swim - step);
    this.depth = water !== undefined && !this.afloat ? Math.max(0, water.depth) : 0;
    this.surface = water?.surface;
  }

  reset(): void {
    this.swim = 0;
    this.depth = 0;
    this.surface = undefined;
    this.afloat = false;
  }

  /** Where the walker was at the last update: dry, standing in water, or afloat. */
  get water(): 'dry' | 'wading' | 'swimming' {
    return this.afloat ? 'swimming' : this.surface !== undefined ? 'wading' : 'dry';
  }

  /** The surface of the water it was in at the last update, meters. */
  get surfaceHeight(): number | undefined {
    return this.surface;
  }

  /** 0 standing to 1 swimming, smooth at both ends: the body lies out and rights itself gently. */
  get share(): number {
    return this.swim * this.swim * (3 - 2 * this.swim);
  }

  /** The height to draw the figure at: its feet, moved toward the surface as it swims. */
  drawnY(feet: number): number {
    const share = this.share;
    return this.surface !== undefined && share > 0 ? feet + (this.surface - feet) * share : feet;
  }

  /** What its `WalkerView` says about water, if anything. */
  view(): WalkerView['water'] | undefined {
    const swim = this.share;
    if (swim <= 0 && this.depth <= 0) return undefined;
    return { ...(swim > 0 ? { swim } : {}), ...(this.depth > 0 ? { depth: this.depth } : {}) };
  }
}

/**
 * How deep a figure of this stature hangs afloat, its feet under the surface, meters: the water at
 * its collarbones (1.25 m for a 1.75 m adult), within reach of a boat's side for everyone.
 * `fallback` without a figure (or one that does not resolve).
 */
export function figureSwimDepth(figure: FigureData | undefined, fallback: number): number {
  if (figure === undefined) return fallback;
  try {
    return Math.max(0.9, Math.min(1.45, 0.715 * resolveFigureDescriptor(figure).height));
  } catch {
    return fallback;
  }
}

/** The walking figure's heading and gait, followed from the walker frame by frame. */
export class AvatarMotion {
  /** m/s over the ground. */
  private speed = 0;
  /** The tick it last set off or stopped. */
  private since = 0;
  private heading = 0;
  private moving = false;
  private readonly water = new SwimEase();

  /** Where the figure stands this frame; undefined while `seated`, or before the walker lands. */
  update(
    frame: EarthAvatarFrame,
    seated: boolean,
    tick: number,
    dt: number,
  ): { pos: [number, number, number]; rot: [number, number, number, number] } | undefined {
    const step = Math.max(0, dt);
    if (frame.seat !== undefined && !seated) {
      this.speed = 0;
      this.water.reset();
      const [x, y, z] = frame.seat.pos;
      const [qx, qy, qz, qw] = frame.seat.rot;
      return { pos: [x, y, z], rot: [qx, qy, qz, qw] };
    }
    if (frame.feet === undefined || seated) {
      this.speed = 0;
      this.water.reset();
      return undefined;
    }
    this.water.update(frame.water, step);
    const swim = this.water.share;
    const [vx, vz] = frame.velocity ?? [0, 0];
    const speed = Math.hypot(vx, vz);
    // Face where the walker goes; standing, face where the camera looks. Afloat, turn slower.
    const target = speed > 0.3 ? compass(Math.atan2(vx, -vz)) : (frame.heading ?? this.heading);
    const turn = TURN_RATE + (SWIM_TURN_RATE - TURN_RATE) * swim;
    this.heading = turnToward(this.heading, target, turn * step);
    const moving = speed > 0.15;
    if (moving !== this.moving) {
      this.moving = moving;
      this.since = tick;
    }
    // Afloat, the stroke follows speed a little behind, so changing stroke takes half a second.
    this.speed =
      swim > 0 ? this.speed + (speed - this.speed) * (1 - Math.exp(-step / STROKE_EASE)) : speed;
    return {
      pos: [frame.feet[0], this.water.drawnY(frame.feet[1]), frame.feet[2]],
      rot: headingRotation(this.heading),
    };
  }

  /** How far the figure is from standing (0) to swimming (1), eased. */
  get swimShare(): number {
    return this.water.share;
  }

  /** The figure as it is drawn: on foot, or in the seat `seated` describes. */
  walker(
    id: string,
    figure: FigureData,
    at: { pos: readonly [number, number, number]; rot: readonly [number, number, number, number] },
    seated: SeatedPose | undefined,
  ): WalkerView {
    const water = seated === undefined ? this.water.view() : undefined;
    return {
      id,
      figure,
      pos: at.pos,
      rot: at.rot,
      speed: seated !== undefined ? 0 : this.speed,
      since: this.since,
      hidden: false,
      ...(seated ??
        (this.speed > RUN_FROM && water?.swim === undefined ? { mode: 'run' as const } : {})),
      ...(water !== undefined ? { water } : {}),
    };
  }
}

export interface EarthAvatarOptions {
  /** The world the viewer mounts vehicles in: their seat is read from it. */
  world: World;
  /** Drawn under this: the streamed root vehicles hang from. */
  parent: THREE.Object3D;
  /** Shader warm-up (`renderer.prepareObject`): a new body shows once it resolves. */
  prepare?: (object: THREE.Object3D) => Promise<void> | void;
  /**
   * Height of an aircraft entity's cockpit floor above its origin
   * (`AircraftVisual.cockpit.floor`), which keeps a tall pilot's feet inside.
   */
  cockpitFloor?: (aircraft: string) => number | undefined;
}

/**
 * The viewer's figure for a host that composes its own Earth view (`mountEarthView` draws its own:
 * see `EarthWalker.setAvatar`). Call `update` once a frame, after the world step and the walker.
 */
export class EarthAvatar {
  private readonly figures: AmbientFigures;
  private readonly motion = new AvatarMotion();
  private current: FigureData | undefined;
  private lastDrawn: readonly WalkerView[] = [];

  constructor(private readonly options: EarthAvatarOptions) {
    this.figures = new AmbientFigures(options.prepare);
    // One figure, always near the viewer: animate it every frame.
    this.figures.setBudget({ skinned: 1, radius: 300, posesPerFrame: 1 });
    options.parent.add(this.figures.group);
  }

  get figure(): FigureData | undefined {
    return this.current;
  }

  /** The body to draw. A new one takes over once its shaders are built. Throws when invalid. */
  setFigure(figure: FigureData | undefined): void {
    if (figure !== undefined) resolveFigureDescriptor(figure);
    this.current = figure;
  }

  /** Whether the last frame drew the figure. */
  get shown(): boolean {
    return this.figures.count > 0;
  }

  /**
   * The figure the last frame drew (none, or the viewer's), as a recorder keeps it. Not drawn (a
   * first-person or cockpit view), the viewer's is listed `hidden`, where it is: a replay's
   * outside cameras then have a body to watch.
   */
  drawn(): readonly WalkerView[] {
    return this.lastDrawn;
  }

  update(dt: number, frame: EarthAvatarFrame, camera: readonly [number, number, number]): void {
    const { world } = this.options;
    const mounted = world.get(PLAYER, Mounted);
    const standing = this.motion.update(frame, mounted !== undefined, world.tick, dt);
    const at = mounted === undefined ? standing : world.get(PLAYER, Transform);
    const walker =
      this.current !== undefined && at !== undefined
        ? this.motion.walker(
            PLAYER,
            this.current,
            at,
            mounted
              ? seatedPose(world, mounted, this.options.cockpitFloor)
              : frame.seat !== undefined
                ? RIDE_SEATED
                : undefined,
          )
        : undefined;
    const walkers = frame.visible && walker !== undefined ? [walker] : [];
    this.lastDrawn =
      walker === undefined ? [] : frame.visible ? walkers : [{ ...walker, hidden: true }];
    // Nothing drawn and nothing to draw: the common case in a cockpit.
    if (walkers.length === 0 && this.figures.count === 0) return;
    this.figures.update(walkers, camera, world.tick, world.tickRate);
  }

  dispose(): void {
    this.figures.dispose();
  }
}
