/**
 * Guideways on a placed structure: a monorail station pins the height of the beams that run
 * through it, so its platforms meet the trains. A host drawing the mapped monorail holds the line
 * level at `top` inside `outline` and grades it between such stations. Positions are native model
 * metres; the placement's anchor, heading, scale and (sea-level) elevation put them in the world.
 */

/** One stretch of guideway a structure carries. */
export interface StructureGuideway {
  /** The beams' running surface (their top, where the train's load wheels roll), native model Y. */
  top: number;
  /** Where mapped monorail track runs level at `top`: a simple polygon in native model X/Z. */
  outline: [number, number][];
}

export const STRUCTURE_GUIDEWAY_LIMITS = {
  guideways: 4,
  /** Vertices of one outline. */
  points: 128,
} as const;

/** One reason a placement's `guideways` would be refused; `path` is relative to `guideways`. */
export interface StructureGuidewayProblem {
  path: (string | number)[];
  message: string;
}

const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const pair = (value: unknown): value is [number, number] =>
  Array.isArray(value) && value.length === 2 && value.every(finite);

/** Whether a native model X/Z point lies inside a guideway's outline. */
export function guidewayContains(guideway: StructureGuideway, x: number, z: number): boolean {
  const outline = guideway.outline;
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, zi] = outline[i] as [number, number];
    const [xj, zj] = outline[j] as [number, number];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/** A ring with no crossing edges and a nonzero area. */
function simpleRing(outline: readonly [number, number][]): boolean {
  const n = outline.length;
  const cross = (
    [ax, az]: readonly [number, number],
    [bx, bz]: readonly [number, number],
    [cx, cz]: readonly [number, number],
  ): number => (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      const a = outline[i] as [number, number];
      const b = outline[(i + 1) % n] as [number, number];
      const c = outline[j] as [number, number];
      const d = outline[(j + 1) % n] as [number, number];
      if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) return false;
    }
  let twice = 0;
  for (let i = 0; i < n; i++) {
    const [x0, z0] = outline[i] as [number, number];
    const [x1, z1] = outline[(i + 1) % n] as [number, number];
    twice += x0 * z1 - x1 * z0;
  }
  return Math.abs(twice) > 1e-6;
}

/** Every reason a placement's `guideways` would be refused, or an empty list. */
export function structureGuidewayProblems(guideways: unknown): StructureGuidewayProblem[] {
  const problems: StructureGuidewayProblem[] = [];
  if (!Array.isArray(guideways)) return [{ path: [], message: 'guideways must be a list' }];
  if (guideways.length < 1 || guideways.length > STRUCTURE_GUIDEWAY_LIMITS.guideways)
    problems.push({ path: [], message: `1 to ${STRUCTURE_GUIDEWAY_LIMITS.guideways} guideways` });
  guideways.forEach((guideway: StructureGuideway, g) => {
    if (!finite(guideway?.top))
      problems.push({ path: [g, 'top'], message: 'top must be a native model Y in metres' });
    const outline = guideway?.outline;
    if (
      !Array.isArray(outline) ||
      outline.length < 3 ||
      outline.length > STRUCTURE_GUIDEWAY_LIMITS.points ||
      !outline.every(pair) ||
      !simpleRing(outline)
    )
      problems.push({
        path: [g, 'outline'],
        message: `outline must be a simple polygon of 3 to ${STRUCTURE_GUIDEWAY_LIMITS.points} [x, z] points with positive area`,
      });
  });
  return problems;
}

/** The same problems as `guideways.0.outline: message` lines. */
export function structureGuidewayIssues(guideways: unknown): string[] {
  return structureGuidewayProblems(guideways).map(({ path, message }) =>
    [['guideways', ...path].join('.'), message].join(': '),
  );
}
