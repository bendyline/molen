// The color grade: saturation, vibrance (saturation for muted colors only), contrast, and a split
// tone that warms the light and cools the shade. It works on the finished picture, in display
// colors. The camera lens has one of its own strength (lens.ts); a frame without a lens can have a
// gentler one from the screen effects (frame-effects.ts), in the pass that ends them. A frame is
// never graded twice.

/** A grade over the finished picture. Every field is optional. */
export interface GradeSettings {
  /** Saturation, 1 for none: 1.1 is ten percent more colorful. */
  saturation?: number;
  /** Extra saturation for muted colors, which leaves vivid ones alone (0 for none). */
  vibrance?: number;
  /** An S-curve over the frame, 1 for none. */
  contrast?: number;
  /** Warm light and cool shade, 0 to 1. */
  splitTone?: number;
}

/**
 * The grade a host gets with `{}`. No saturation: the palettes are what they should be, and mostly
 * neutral. A little more depth, and light and shade a little farther apart in hue.
 */
export const GRADE_DEFAULTS: Readonly<Required<GradeSettings>> = Object.freeze({
  saturation: 1,
  vibrance: 0.08,
  contrast: 1.04,
  splitTone: 0.3,
});

export const GRADE_RANGES: { [K in keyof GradeSettings]-?: readonly [number, number] } = {
  saturation: [0, 3],
  vibrance: [0, 2],
  contrast: [0.5, 2],
  splitTone: [0, 1],
};

/** Settings with defaults filled in, or `undefined` for none. Throws RangeError on nonsense. */
export function resolveGrade(
  settings: GradeSettings | undefined,
): Required<GradeSettings> | undefined {
  if (settings === undefined) return undefined;
  const resolved = { ...GRADE_DEFAULTS };
  for (const key of Object.keys(GRADE_RANGES) as (keyof GradeSettings)[]) {
    const value = settings[key];
    if (value === undefined) continue;
    const [low, high] = GRADE_RANGES[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < low || value > high)
      throw new RangeError(`Grade ${key} must be a number from ${low} to ${high}`);
    resolved[key] = value;
  }
  return resolved;
}

/** Whether a grade leaves every color as it is. */
export function gradeIsNeutral(grade: Required<GradeSettings>): boolean {
  return (
    grade.saturation === 1 && grade.vibrance === 0 && grade.contrast === 1 && grade.splitTone === 0
  );
}

/** The shader's side: `graded(color)`, by the uniform `grade`. The result may leave 0 to 1. */
export const GRADE = `
// Saturation, vibrance, contrast, split tone.
uniform vec4 grade;
vec3 graded(vec3 c) {
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float chroma = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  c = mix(vec3(luma), c, grade.x * (1.0 + grade.y * (1.0 - chroma)));
  c = clamp(c, 0.0, 1.0);
  c = mix(c, c * c * (3.0 - 2.0 * c), grade.z - 1.0);
  luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return c + grade.w * (vec3(0.045, 0.012, -0.04) * smoothstep(0.5, 1.0, luma) +
    vec3(-0.02, 0.0, 0.035) * (1.0 - smoothstep(0.0, 0.5, luma)));
}`;
