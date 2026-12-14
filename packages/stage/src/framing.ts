// Framing: where a camera stands to hold a set of subjects in a shot of a given kind. Shared by the
// film compiler (film.ts) and the set-piece director (director.ts), so a close-up or a two-shot is
// measured the same way in both. Pure arithmetic over boxes in scene meters; no three.js.

/** Ground point [x, z] in meters. */
export type XZ = [number, number];
/** Scene point [x, y, z] in meters. */
export type V3 = [number, number, number];

/** A film's lens: 60 degrees of vertical field of view. */
export const FILM_FOV = 60;
/** A film's frame: 16 by 9. */
export const FILM_ASPECT: number = 16 / 9;

/** What a shot holds: the box around its subjects. */
export interface SubjectBounds {
  /** Center of the box. */
  c: V3;
  /** Width along x. */
  w: number;
  /** Depth along z. */
  depth: number;
  /** Height from `minY`. */
  h: number;
  /** The lowest point (the ground under the subjects). */
  minY: number;
}

/** A camera pose: where it stands and the point it looks at. */
export interface FramedPose {
  position: V3;
  lookAt: V3;
}

/** How a kind of shot sits: elevation of the camera in degrees and how much of the frame the subjects fill. */
const ELEVATION: Readonly<Record<string, number>> = {
  far: 12,
  wide: 14,
  establishing: 28,
  medium: 8,
  close: 4,
};
const FILL: Readonly<Record<string, number>> = {
  far: 0.22,
  wide: 0.75,
  establishing: 0.55,
  medium: 0.85,
  close: 0.9,
};

export interface FrameOptions {
  /** Vertical field of view in degrees (default FILM_FOV). */
  fov?: number;
  /** Width over height of the frame (default FILM_ASPECT). */
  aspect?: number;
  /** Ground height under a point (default 0): the camera never stands below it plus 0.6 m. */
  groundAt?: (x: number, z: number) => number;
  /** How far above the subjects the camera looks down, degrees (default the kind's own). */
  elevation?: number;
}

const round3 = (v: number): number => Math.round(v * 1000) / 1000;

/**
 * Where to stand to hold `b` in a shot of `kind` ('far', 'wide', 'establishing', 'medium',
 * 'close'), seen from the compass side `azimuthDeg` (0 looks from +z toward -z; the camera stands
 * at sin/cos of it). A close shot fills the frame with a head and shoulders, widening to hold
 * several subjects (a two-shot); every other kind fits the whole box.
 */
export function frameBounds(
  b: SubjectBounds,
  kind: string,
  azimuthDeg = -20,
  options: FrameOptions = {},
): FramedPose {
  const tanH = Math.tan(((options.fov ?? FILM_FOV) * Math.PI) / 360);
  const aspect = options.aspect ?? FILM_ASPECT;
  const elev = options.elevation ?? ELEVATION[kind] ?? 10;
  const fill = FILL[kind] ?? 0.7;
  const target: V3 = [b.c[0], b.minY + b.h * (kind === 'close' ? 0.85 : 0.5), b.c[2]];
  const needH = kind === 'close' ? 0.9 : b.h / fill;
  // a close shot on several subjects widens to hold them all (a two-shot)
  const needW = kind === 'close' ? Math.max(1.4, (b.w + 0.4) / fill) : (b.w + 0.6) / fill;
  const d =
    Math.max(needH / (2 * tanH), needW / (2 * tanH * aspect), kind === 'close' ? 1.2 : 2.5) +
    (kind === 'close' ? 0 : b.depth / 2);
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elev * Math.PI) / 180;
  const pos: V3 = [
    target[0] + Math.sin(az) * Math.cos(el) * d,
    target[1] + Math.sin(el) * d,
    target[2] + Math.cos(az) * Math.cos(el) * d,
  ];
  pos[1] = Math.max(pos[1], (options.groundAt?.(pos[0], pos[2]) ?? 0) + 0.6);
  return {
    position: pos.map(round3) as V3,
    lookAt: target.map(round3) as V3,
  };
}

/** The smallest turn between two compass degrees, 0 to 180. */
export function degreesOff(a: number, b: number): number {
  return Math.abs(((((a - b) % 360) + 540) % 360) - 180);
}

/**
 * The side to shoot two subjects from: square to the line between them (so both read in
 * profile, neither hides the other), on whichever side lies nearer `preferDeg`. Returns the
 * camera's azimuth in degrees (as `frameBounds` takes it), or `preferDeg` when the two stand on
 * the same spot.
 */
export function acrossTheLine(a: XZ, c: XZ, preferDeg = -20): number {
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
  if (len < 0.3) return preferDeg;
  const n: XZ = [-(c[1] - a[1]) / len, (c[0] - a[0]) / len];
  const options = [Math.atan2(n[0], n[1]), Math.atan2(-n[0], -n[1])].map(
    (r) => (r * 180) / Math.PI,
  );
  return degreesOff(options[0] as number, preferDeg) <= degreesOff(options[1] as number, preferDeg)
    ? (options[0] as number)
    : (options[1] as number);
}

/** The compass azimuth (as `frameBounds` takes it) of a camera standing at `from` looking at `to`. */
export function azimuthOf(from: XZ, to: XZ): number {
  return (Math.atan2(from[0] - to[0], from[1] - to[1]) * 180) / Math.PI;
}
