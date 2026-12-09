/**
 * A placed model's night look, authored beside it rather than in its asset: whose windows its
 * glass is, light laid over its own surfaces (a floodlit wall, a lit rim, an animated screen),
 * points and lines of glow (a beacon, a lit outline) and beams into the sky. Coordinates are the
 * model's own (native metres, +Y up), before the placement turns, scales and moves it.
 *
 * Nothing here adds a light: surfaces are drawn by the night-window overlay over the model's
 * faces, glows by the night glow batch, and beams as overlay cylinders; all are absent by day.
 */
import type { NightRow, Vec3 } from './types';

/**
 * How a night surface moves, in the overlay's effect order (append, never reorder): `wash` a
 * steady light, `cycle` a hue that turns about once a minute, `chase` bands running along the
 * surface with a turning hue, `screen` slow procedural imagery (bands and gradients).
 */
export const MODEL_NIGHT_EFFECTS: readonly ModelNightEffect[] = [
  'wash',
  'cycle',
  'chase',
  'screen',
];
export type ModelNightEffect = 'wash' | 'cycle' | 'chase' | 'screen';

/** Upper bounds on one model's night look. */
export const MODEL_NIGHT_LIMITS: {
  readonly surfaces: number;
  readonly selections: number;
  readonly materials: number;
  readonly glows: number;
  readonly points: number;
  readonly beams: number;
  readonly beamLength: number;
} = {
  surfaces: 24,
  selections: 8,
  materials: 16,
  glows: 64,
  points: 4096,
  beams: 4,
  beamLength: 20_000,
};

/** Which of a model's faces a night surface covers; a face must pass every given test. */
export interface ModelNightSelect {
  /** Faces whose centre lies in this box, [[minX, minY, minZ], [maxX, maxY, maxZ]]. */
  box?: [Vec3, Vec3];
  /**
   * Faces whose centre lies between `radius[0]` and `radius[1]` metres of the line through
   * `center` along `axis` (a wheel's rim, a dome's shell).
   */
  around?: { center: Vec3; axis: 'x' | 'y' | 'z'; radius: [number, number] };
  /**
   * The way the faces look: `up`, `down`, `side` (within 60° of level), or a model X/Z direction
   * they face within 60° of.
   */
  facing?: 'up' | 'down' | 'side' | [number, number];
  /**
   * Faces drawn with these source material names. A model's coarse levels often carry a single
   * material, so a surface chosen by material alone shows only up close.
   */
  materials?: string[];
}

export interface ModelNightSurface {
  /** One selection, or several whose faces are joined. */
  select: ModelNightSelect | ModelNightSelect[];
  /** sRGB colour of the light. `screen` imagery takes only its brightness. */
  color: string;
  /** Brightness at the top of `rise`, 0-1 (default 0.5). */
  strength?: number;
  /**
   * Model Y metres [bottom, top] over which the light rises from `base` × `strength` to
   * `strength`, as a floodlight from below reads (default: even).
   */
  rise?: [number, number];
  /** The share of `strength` at the bottom of `rise`, 0-1 (default 0.35). */
  base?: number;
  /** Default `wash`. */
  effect?: ModelNightEffect;
  /**
   * Metres across and up of one cell of a `chase` or `screen` (default [8, 8]). Cells run round
   * the selection's axis (`around`'s, else the vertical through its middle).
   */
  cell?: [number, number];
}

/** Glow points: one, a line of evenly spaced ones, or a ring. */
export interface ModelNightGlow {
  kind: 'point' | 'line' | 'ring';
  /** A point's place, a line's start, a ring's centre. */
  at: Vec3;
  /** A line's end. */
  to?: Vec3;
  /** A ring's radius in metres and the axis it turns about (default y). */
  radius?: number;
  axis?: 'x' | 'y' | 'z';
  /** How many points on a line or ring (default 1 for a point; lines and rings need it). */
  count?: number;
  /** sRGB colour. */
  color: string;
  /** Brightness at the core, 0-4 (default 1). */
  strength?: number;
  /** The glare's radius, metres (default 1.5). */
  size?: number;
  /** The fewest pixels its radius is drawn (default 1.5). */
  pixels?: number;
}

/** A searchlight beam from a point up into the sky. */
export interface ModelNightBeam {
  from: Vec3;
  /** Metres up (default 3000). */
  length?: number;
  /** Radius at the lamp and at the top, metres (default [2, 6]). */
  radius?: [number, number];
  /** sRGB colour. */
  color: string;
  /** Brightness at the lamp, 0-1 (default 0.6); it fades to nothing at the top. */
  strength?: number;
}

export interface ModelNight {
  /** Whose windows the model's glass is, for how many are lit by the hour (default homes). */
  windows?: NightRow;
  /**
   * Source material names drawn as windows too: glazing the model does not mark as such (its
   * coarse levels' single material never is; those show no windows).
   */
  glass?: string[];
  /**
   * sRGB colour of the glass its lit windows shine through (Mandalay Bay's gold, MGM Grand's
   * emerald): the windows take it, near and far. Default clear.
   */
  glassTint?: string;
  surfaces?: ModelNightSurface[];
  glows?: ModelNightGlow[];
  beams?: ModelNightBeam[];
}
