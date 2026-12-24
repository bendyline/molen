import type { RegionalEnvironment } from '@bendyline/molen-worldgen-earth/kernel';
import { Color, type ColorRepresentation } from 'three';

/**
 * Water's color by region: the colors at the camera from the regional catalog, else the view's own.
 * A habitat's scatter rule set names them (`surface.water` for lakes and the sea, `surface.river`
 * for rivers, canals and docks, `surface.pond` for ponds), measured from orthophotos and satellites: Puget Sound reads
 * near-black navy, the Potomac dark green. A named water beside the camera answers before its
 * habitat (`waters`: the brown Mississippi). Water is one material, so the whole visible water
 * takes the camera's region; regions span many kilometres, and the colors ease across a boundary
 * instead of switching in one frame.
 *
 * A package that ships the water's own measured color (molen-terrain's `createTerrainWaterTone`)
 * answers before the habitat, for lakes and rivers alike: Tehri's reservoir is emerald in a habitat
 * whose lakes are read as indigo. A named water still answers first: its color was read from many
 * scenes of every season, and a few clear ones catch a silty river low and green (the Mississippi
 * at St. Louis is brown in one growing season's picture of three). Ponds, too small to measure
 * there, keep the region's color.
 */
export interface RegionalWaterTint {
  /**
   * Follow the camera at world `x`/`z` (the environment's units), `seconds` after the last call.
   * Writes the colors into the targets and returns true when one changed. The first colors, and
   * the first after the environment changes (a new terrain source), are taken at once.
   * `measured` answers with the color water was seen to have near a point, where that is known.
   */
  update(
    environment: RegionalEnvironment | undefined,
    x: number,
    z: number,
    seconds: number,
    measured?: (x: number, z: number) => string | undefined,
  ): boolean;
  /** The open water's color being eased toward, `'#rrggbb'`. */
  readonly target: string;
  /** Still water's: the region's river color, or the open water's where it names none. */
  readonly stillTarget: string;
  /** A pond's: the region's pond color, or the open water's where it names none. */
  readonly pondTarget: string;
}

export interface RegionalWaterTintOptions {
  /**
   * The material's color of still water (`createTerrainWaterMaterial`'s `stillColor`), driven
   * beside its own.
   */
  still?: Color;
  /** The material's color of ponds (`createTerrainWaterMaterial`'s `pondColor`), driven likewise. */
  pond?: Color;
  /** Seconds between region lookups (default 0.5): habitats change over kilometres. */
  lookupInterval?: number;
  /** Time constant of the easing toward a new region's color, seconds (default 0.8). */
  easing?: number;
}

/** A change smaller than this (linear, per channel) is finished: the color is set exactly. */
const SETTLED = 1e-4;

/** One color easing toward its goal. */
interface Channel {
  color: Color;
  goal: Color;
  target: string;
}

function aim(channel: Channel, next: string): void {
  if (next === channel.target) return;
  channel.target = next;
  channel.goal.set(next);
}

/** Move a channel `step` of the way (1: all of it); true when its color changed. */
function ease({ color, goal }: Channel, step: number): boolean {
  if (color.equals(goal)) return false;
  if (step < 1) color.lerp(goal, step);
  if (
    step >= 1 ||
    (Math.abs(color.r - goal.r) < SETTLED &&
      Math.abs(color.g - goal.g) < SETTLED &&
      Math.abs(color.b - goal.b) < SETTLED)
  )
    color.copy(goal);
  return true;
}

/**
 * Drive `color` (the water material's), and `options.still` beside it, from the region under the
 * camera, `base` where the region names no water color.
 */
export function createRegionalWaterTint(
  color: Color,
  base: ColorRepresentation,
  options: RegionalWaterTintOptions = {},
): RegionalWaterTint {
  const interval = options.lookupInterval ?? 0.5;
  const easing = Math.max(1e-3, options.easing ?? 0.8);
  const fallback = `#${new Color(base).getHexString()}`;
  const open: Channel = { color, goal: new Color(fallback), target: fallback };
  const channel = (driven: Color | undefined): Channel => ({
    color: driven ?? new Color(fallback),
    goal: new Color(fallback),
    target: fallback,
  });
  const still = channel(options.still);
  const pond = channel(options.pond);
  let seen: RegionalEnvironment | undefined | null = null;
  let sinceLookup = Number.POSITIVE_INFINITY;
  return {
    get target() {
      return open.target;
    },
    get stillTarget() {
      return still.target;
    },
    get pondTarget() {
      return pond.target;
    },
    update(environment, x, z, seconds, measured) {
      const fresh = environment !== seen;
      sinceLookup += Math.max(0, seconds);
      if (fresh || sinceLookup >= interval) {
        sinceLookup = 0;
        const named = environment?.waterAt(x, z);
        const seenColor = measured?.(x, z);
        const own = (kind: 'water' | 'river'): string | undefined =>
          named?.named?.includes(kind) ? named[kind] : seenColor;
        aim(open, own('water') ?? named?.water ?? fallback);
        aim(still, own('river') ?? named?.river ?? open.target);
        aim(pond, named?.pond ?? open.target);
      }
      seen = environment;
      const step = fresh ? 1 : 1 - Math.exp(-Math.max(0, seconds) / easing);
      let changed = false;
      for (const each of [open, still, pond]) changed = ease(each, step) || changed;
      return changed;
    },
  };
}
