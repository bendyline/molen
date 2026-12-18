/**
 * Glyph outlines: the sign lettering and pictograms as filled shapes, for a host that draws them
 * itself, as SVG in a page or as polygons (a livery marking, a printed logo), with no WebGL and
 * no distance-field atlas. The same faces, kerning and icons as the sign glyph atlas
 * (`molen/glyph-atlas@1`), so lettering drawn either way sets alike.
 *
 * Content: a small `molen/glyph-outlines@1` index (faces, their metrics and roles, the icon names)
 * and one `molen/glyph-outline-face@1` document per face, fetched only when that face is used. In a
 * face document each character is `[advance, ...shapes]` in integer units of `unitsPerEm`, Y up; a
 * shape is path data (M, L, Q, Z with SVG's implicit repeats): its first subpath the outer ring,
 * counterclockwise, the rest its holes, clockwise. Fill a shape even-odd, or a glyph's shapes all
 * together nonzero.
 *
 * Everything here returns em (Y up): a host scales, places and flips with an {@link Affine}.
 * Layout is per character with pair kerning, no shaping or ligatures, like the atlas.
 * No DOM, canvas or GPU state; plain arithmetic, identical in every runtime.
 */
import { parseIgnoringUnknownKeys } from '@bendyline/molen-schema';
import { z } from 'zod';

export interface GlyphOutlinesFaceEntry {
  family: string;
  weight: number;
  style: 'normal' | 'italic';
  /** Font-wide metrics, units. */
  ascent: number;
  descent: number;
  lineHeight: number;
  capHeight: number;
  xHeight: number;
  /** The face document, relative to the index. */
  path: string;
  /** Characters the face document holds. */
  glyphs: number;
}

export interface GlyphOutlinesDoc {
  format: 'molen/glyph-outlines@1';
  id: string;
  unitsPerEm: number;
  defaultFace: string;
  faces: Record<string, GlyphOutlinesFaceEntry>;
  /** Semantic names (`sans`, `script`, `slab`) for face ids. */
  roles?: Record<string, string>;
  /** Named drawings: each a character of `face` filling its em box. */
  icons?: { face: string; glyphs: Record<string, string> };
}

/** `[advance]` for a glyph with no ink, else `[advance, ...shapes]`; units. */
export type GlyphOutlineGlyphDoc = [number, ...string[]];

export interface GlyphOutlineFaceDoc {
  format: 'molen/glyph-outline-face@1';
  id: string;
  unitsPerEm: number;
  glyphs: Record<string, GlyphOutlineGlyphDoc>;
  /** Pair adjustments, units; keys are two characters. */
  kerning?: Record<string, number>;
}

/** A line to `[x, y]`, or a quadratic through `[cx, cy]` to `[x, y]`. */
export type OutlineSegment =
  | readonly [x: number, y: number]
  | readonly [cx: number, cy: number, x: number, y: number];

/** A closed contour: it starts at `start` and its last segment returns there. */
export interface OutlineContour {
  readonly start: readonly [number, number];
  readonly segments: readonly OutlineSegment[];
}

/** An outer ring and the holes it holds. */
export interface OutlineShape {
  readonly outer: OutlineContour;
  readonly holes: readonly OutlineContour[];
}

/** `[minX, minY, maxX, maxY]`. */
export type OutlineBounds = readonly [number, number, number, number];

export interface OutlineGlyph {
  /** Em. */
  readonly advance: number;
  /** Ink extent in em, exact for curves; null for a glyph with no ink. */
  readonly bounds: OutlineBounds | null;
  readonly shapes: readonly OutlineShape[];
}

export interface GlyphOutlineFaceInfo {
  id: string;
  family: string;
  weight: number;
  style: 'normal' | 'italic';
  /** Roles naming this face. */
  roles: readonly string[];
  /** Em. */
  ascent: number;
  descent: number;
  lineHeight: number;
  capHeight: number;
  xHeight: number;
}

export interface OutlineLineGlyph {
  char: string;
  /** Pen position, em from the line's start. */
  x: number;
  glyph: OutlineGlyph;
}

export interface OutlineLine {
  face: string;
  /** Pen advance over the whole line, em (letter spacing between letters only). */
  advance: number;
  /** Ink extent, em; null when the line has no ink. */
  bounds: OutlineBounds | null;
  glyphs: readonly OutlineLineGlyph[];
}

export interface GlyphOutlineFace extends GlyphOutlineFaceInfo {
  /** Whether every character of `text` is in the face. */
  has(text: string): boolean;
  glyph(char: string): OutlineGlyph | undefined;
  /** Pair adjustment, em. */
  kerning(left: string, right: string): number;
  /** One line on the baseline from x = 0; undefined when a character is missing. */
  line(text: string, options?: { letterSpacing?: number }): OutlineLine | undefined;
}

export interface GlyphOutlineSet {
  readonly docs: readonly GlyphOutlinesDoc[];
  /** Every face, the first document's first. */
  faces(): readonly GlyphOutlineFaceInfo[];
  /** Icon names, in the documents' order. */
  icons(): readonly string[];
  /** The face id an id or role names; undefined when none does. */
  resolve(font?: string): string | undefined;
  /** A face by id or role (unknown names: the default face), its document fetched once. */
  face(font?: string): Promise<GlyphOutlineFace>;
  /** A named icon in its unit em box; undefined when no document draws it. */
  icon(name: string): Promise<OutlineGlyph | undefined>;
}

/**
 * A 2D affine map `[a, b, c, d, e, f]`: (x, y) → (a·x + c·y + e, b·x + d·y + f), SVG's matrix
 * order. `[s, 0, 0, -s, x, y]` scales em to `s` and flips Y down for a page.
 */
export type Affine = readonly [number, number, number, number, number, number];

/** A flattened shape: an outer ring and its holes, in output units. */
export interface OutlinePolygon {
  points: [number, number][];
  holes: [number, number][][];
}

// --- Validation -------------------------------------------------------------------------------

const finite = z.number().finite();
const char = z.string().refine((key) => Array.from(key).length === 1);
const pathSchema = z.string().regex(/^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[a-zA-Z0-9_./-]+$/);
const pathData = z
  .string()
  .max(65536)
  .regex(/^[MLQZ0-9 .-]+$/);
const units = z.int().min(16).max(16384);

const indexSchema = z
  .strictObject({
    format: z.literal('molen/glyph-outlines@1'),
    id: z.string().min(1).max(100),
    unitsPerEm: units,
    defaultFace: z.string().min(1),
    faces: z.record(
      z.string().min(1).max(100),
      z.strictObject({
        family: z.string().min(1).max(100),
        weight: z.number().min(1).max(1000),
        style: z.enum(['normal', 'italic']),
        ascent: finite,
        descent: finite,
        lineHeight: finite.positive(),
        capHeight: finite.positive(),
        xHeight: finite.positive(),
        path: pathSchema,
        glyphs: z.int().nonnegative(),
      }),
    ),
    roles: z.record(z.string().min(1), z.string().min(1)).optional(),
    icons: z
      .strictObject({
        face: z.string().min(1),
        glyphs: z.record(z.string().regex(/^[a-z0-9][a-z0-9_-]*$/), char),
      })
      .optional(),
  })
  .superRefine((doc, ctx) => {
    for (const id of [
      doc.defaultFace,
      ...Object.values(doc.roles ?? {}),
      ...(doc.icons ? [doc.icons.face] : []),
    ])
      if (!Object.hasOwn(doc.faces, id))
        ctx.addIssue({ code: 'custom', message: `glyph outlines name missing face ${id}` });
  });

const faceSchema = z.strictObject({
  format: z.literal('molen/glyph-outline-face@1'),
  id: z.string().min(1).max(100),
  unitsPerEm: units,
  glyphs: z.record(char, z.tuple([finite.nonnegative()], pathData)),
  kerning: z
    .record(
      z.string().refine((key) => Array.from(key).length === 2),
      finite,
    )
    .optional(),
});

/** Validate a `molen/glyph-outlines@1` index. */
export function parseGlyphOutlines(doc: unknown): GlyphOutlinesDoc {
  return parseIgnoringUnknownKeys(indexSchema, doc) as GlyphOutlinesDoc;
}

/** Validate a `molen/glyph-outline-face@1` face document. */
export function parseGlyphOutlineFace(doc: unknown): GlyphOutlineFaceDoc {
  return parseIgnoringUnknownKeys(faceSchema, doc) as GlyphOutlineFaceDoc;
}

// --- Path data --------------------------------------------------------------------------------

/**
 * One shape's path data → its outer ring and holes, every coordinate multiplied by `scale`.
 * Undefined when the data is malformed (a command short of numbers, a stray number).
 */
export function parseOutlinePath(data: string, scale = 1): OutlineShape | undefined {
  const tokens = data.match(/[MLQZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const contours: OutlineContour[] = [];
  let start: [number, number] | undefined;
  let segments: OutlineSegment[] = [];
  let command = '';
  let i = 0;
  const num = (): number | undefined => {
    const token = tokens[i];
    if (token === undefined || /[MLQZ]/.test(token)) return undefined;
    i++;
    return Number(token) * scale;
  };
  const finish = () => {
    if (start && segments.length > 0) contours.push({ start, segments });
    start = undefined;
    segments = [];
  };
  while (i < tokens.length) {
    const token = tokens[i] as string;
    if (/[MLQZ]/.test(token)) {
      command = token;
      i++;
      if (command === 'Z') {
        finish();
        continue;
      }
    } else if (command === 'M') command = 'L';
    else if (command === '' || command === 'Z') return undefined;
    if (command === 'M') {
      finish();
      const x = num();
      const y = num();
      if (x === undefined || y === undefined) return undefined;
      start = [x, y];
    } else if (command === 'L') {
      const x = num();
      const y = num();
      if (x === undefined || y === undefined || !start) return undefined;
      segments.push([x, y]);
    } else {
      const cx = num();
      const cy = num();
      const x = num();
      const y = num();
      if (cx === undefined || cy === undefined || x === undefined || y === undefined || !start)
        return undefined;
      segments.push([cx, cy, x, y]);
    }
  }
  finish();
  const [outer, ...holes] = contours;
  return outer ? { outer, holes } : undefined;
}

/** Extend `box` by the contour, its curves by their extremes, not their control points. */
function contourBounds(contour: OutlineContour, box: number[]): void {
  let [px, py] = contour.start;
  const add = (x: number, y: number) => {
    if (x < (box[0] as number)) box[0] = x;
    if (y < (box[1] as number)) box[1] = y;
    if (x > (box[2] as number)) box[2] = x;
    if (y > (box[3] as number)) box[3] = y;
  };
  add(px, py);
  const segments = [...contour.segments, [contour.start[0], contour.start[1]] as const];
  for (const segment of segments) {
    if (segment.length === 2) {
      add(segment[0], segment[1]);
      [px, py] = segment;
      continue;
    }
    const [cx, cy, x, y] = segment;
    add(x, y);
    // A quadratic's extreme on each axis is where that axis's derivative is zero.
    for (const [a, b, c] of [
      [px, cx, x],
      [py, cy, y],
    ] as const) {
      const denominator = a - 2 * b + c;
      if (denominator === 0) continue;
      const t = (a - b) / denominator;
      if (t <= 0 || t >= 1) continue;
      const u = 1 - t;
      add(u * u * px + 2 * u * t * cx + t * t * x, u * u * py + 2 * u * t * cy + t * t * y);
    }
    px = x;
    py = y;
  }
}

function shapesBounds(shapes: readonly OutlineShape[]): OutlineBounds | null {
  if (shapes.length === 0) return null;
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const shape of shapes) contourBounds(shape.outer, box);
  return box as unknown as OutlineBounds;
}

// --- Faces and sets ---------------------------------------------------------------------------

function faceFromDoc(info: GlyphOutlineFaceInfo, doc: GlyphOutlineFaceDoc): GlyphOutlineFace {
  const scale = 1 / doc.unitsPerEm;
  const cache = new Map<string, OutlineGlyph | null>();
  const glyph = (character: string): OutlineGlyph | undefined => {
    const cached = cache.get(character);
    if (cached !== undefined) return cached ?? undefined;
    const raw = Object.hasOwn(doc.glyphs, character) ? doc.glyphs[character] : undefined;
    if (!raw) {
      cache.set(character, null);
      return undefined;
    }
    const [advance, ...data] = raw;
    const shapes = data
      .map((d) => parseOutlinePath(d, scale))
      .filter((shape): shape is OutlineShape => shape !== undefined);
    const result: OutlineGlyph = { advance: advance * scale, bounds: shapesBounds(shapes), shapes };
    cache.set(character, result);
    return result;
  };
  const kerning = (left: string, right: string): number =>
    (doc.kerning?.[left + right] ?? 0) * scale;
  return {
    ...info,
    has: (text) => Array.from(text).every((c) => Object.hasOwn(doc.glyphs, c)),
    glyph,
    kerning,
    line(text, options = {}) {
      const spacing = options.letterSpacing ?? 0;
      const chars = Array.from(text);
      const glyphs: OutlineLineGlyph[] = [];
      const box = [Infinity, Infinity, -Infinity, -Infinity];
      let pen = 0;
      for (const [k, c] of chars.entries()) {
        const g = glyph(c);
        if (!g) return undefined;
        glyphs.push({ char: c, x: pen, glyph: g });
        if (g.bounds) {
          box[0] = Math.min(box[0] as number, pen + g.bounds[0]);
          box[1] = Math.min(box[1] as number, g.bounds[1]);
          box[2] = Math.max(box[2] as number, pen + g.bounds[2]);
          box[3] = Math.max(box[3] as number, g.bounds[3]);
        }
        pen += g.advance;
        const next = chars[k + 1];
        if (next !== undefined) pen += kerning(c, next) + spacing;
      }
      return {
        face: info.id,
        advance: pen,
        bounds: Number.isFinite(box[0]) ? (box as unknown as OutlineBounds) : null,
        glyphs,
      };
    },
  };
}

/**
 * Combine glyph outline indexes. Later documents add faces and icons; the first document's default
 * face is the set's default. `read(doc, path)` fetches a face document named by document `doc`,
 * `path` relative to that document (a pack's `readJson`, a `fetch`).
 */
export function createGlyphOutlineSet(
  input: readonly unknown[],
  read: (doc: number, path: string) => Promise<unknown>,
): GlyphOutlineSet {
  if (input.length === 0) throw new Error('a glyph outline set needs at least one document');
  const docs = input.map(parseGlyphOutlines);
  const owner = new Map<string, number>();
  const infos: GlyphOutlineFaceInfo[] = [];
  const roleOf = new Map<string, string>();
  for (const [d, doc] of docs.entries()) {
    for (const [role, id] of Object.entries(doc.roles ?? {}))
      if (!roleOf.has(role)) roleOf.set(role, id);
    for (const [id, face] of Object.entries(doc.faces)) {
      if (owner.has(id)) continue;
      owner.set(id, d);
      const em = 1 / doc.unitsPerEm;
      infos.push({
        id,
        family: face.family,
        weight: face.weight,
        style: face.style,
        roles: Object.entries(doc.roles ?? {})
          .filter(([, faceId]) => faceId === id)
          .map(([role]) => role),
        ascent: face.ascent * em,
        descent: face.descent * em,
        lineHeight: face.lineHeight * em,
        capHeight: face.capHeight * em,
        xHeight: face.xHeight * em,
      });
    }
  }
  const icons = new Map<string, { face: string; char: string }>();
  for (const doc of docs)
    for (const [name, c] of Object.entries(doc.icons?.glyphs ?? {}))
      if (!icons.has(name) && doc.icons) icons.set(name, { face: doc.icons.face, char: c });
  const defaultFace = (docs[0] as GlyphOutlinesDoc).defaultFace;
  const resolve = (font?: string): string | undefined => {
    if (font === undefined) return defaultFace;
    if (owner.has(font)) return font;
    const byRole = roleOf.get(font);
    return byRole !== undefined && owner.has(byRole) ? byRole : undefined;
  };
  const loading = new Map<string, Promise<GlyphOutlineFace>>();
  const face = (font?: string): Promise<GlyphOutlineFace> => {
    const id = resolve(font) ?? defaultFace;
    let pending = loading.get(id);
    if (!pending) {
      const d = owner.get(id) as number;
      const doc = docs[d] as GlyphOutlinesDoc;
      const info = infos.find((f) => f.id === id) as GlyphOutlineFaceInfo;
      pending = read(d, (doc.faces[id] as GlyphOutlinesFaceEntry).path).then((raw) =>
        faceFromDoc(info, parseGlyphOutlineFace(raw)),
      );
      // A failed fetch is tried again on the next ask.
      pending.catch(() => loading.delete(id));
      loading.set(id, pending);
    }
    return pending;
  };
  return {
    docs,
    faces: () => infos,
    icons: () => [...icons.keys()],
    resolve,
    face,
    async icon(name) {
      const entry = icons.get(name);
      if (!entry) return undefined;
      return (await face(entry.face)).glyph(entry.char);
    },
  };
}

// --- Drawing ----------------------------------------------------------------------------------

const IDENTITY: Affine = [1, 0, 0, 1, 0, 0];

function apply(m: Affine, x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

/** Multiply affine maps: the result applies `inner` first, then `outer`. */
export function composeAffine(outer: Affine, inner: Affine): Affine {
  const [a, b, c, d, e, f] = outer;
  const [a2, b2, c2, d2, e2, f2] = inner;
  return [
    a * a2 + c * b2,
    b * a2 + d * b2,
    a * c2 + c * d2,
    b * c2 + d * d2,
    a * e2 + c * f2 + e,
    b * e2 + d * f2 + f,
  ];
}

function flattenContour(contour: OutlineContour, m: Affine, tolerance: number): [number, number][] {
  const out: [number, number][] = [];
  let [px, py] = apply(m, contour.start[0], contour.start[1]);
  out.push([px, py]);
  const segments = [...contour.segments];
  const last = segments[segments.length - 1];
  const closes =
    last !== undefined &&
    last[last.length - 2] === contour.start[0] &&
    last[last.length - 1] === contour.start[1];
  if (!closes) segments.push([contour.start[0], contour.start[1]]);
  for (const segment of segments) {
    if (segment.length === 2) {
      [px, py] = apply(m, segment[0], segment[1]);
      out.push([px, py]);
      continue;
    }
    const [cx, cy] = apply(m, segment[0], segment[1]);
    const [x, y] = apply(m, segment[2], segment[3]);
    // Uniform steps: a quadratic strays from its chords by |p0 − 2p1 + p2| / (4n²) at most.
    const deviation = Math.hypot(px - 2 * cx + x, py - 2 * cy + y);
    const steps = Math.min(64, Math.max(1, Math.ceil(Math.sqrt(deviation / (4 * tolerance)))));
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      const u = 1 - t;
      out.push([u * u * px + 2 * u * t * cx + t * t * x, u * u * py + 2 * u * t * cy + t * t * y]);
    }
    px = x;
    py = y;
  }
  // The last point is the start again.
  out.pop();
  return out;
}

/**
 * Shapes as polygons: each outer ring with its holes, curves cut into straight pieces that stray
 * no more than `tolerance` (output units, default 0.002) from them, every point through
 * `transform`. Fill each polygon even-odd (a livery graphic's shapes are filled that way).
 */
export function outlinePolygons(
  shapes: readonly OutlineShape[],
  transform: Affine = IDENTITY,
  tolerance = 0.002,
): OutlinePolygon[] {
  const tol = tolerance > 0 ? tolerance : 0.002;
  return shapes.map((shape) => ({
    points: flattenContour(shape.outer, transform, tol),
    holes: shape.holes.map((hole) => flattenContour(hole, transform, tol)),
  }));
}

/**
 * Shapes as one SVG path's data, every point through `transform` and rounded to `digits` decimals.
 * Fill it nonzero (the default): outer rings and holes run opposite ways.
 */
export function outlineSvgPath(
  shapes: readonly OutlineShape[],
  transform: Affine = IDENTITY,
  digits = 2,
): string {
  const scale = 10 ** Math.max(0, Math.min(6, Math.floor(digits)));
  const fmt = (v: number) => {
    const r = Math.round(v * scale) / scale;
    return String(r === 0 ? 0 : r);
  };
  const point = (x: number, y: number) => {
    const [tx, ty] = apply(transform, x, y);
    return `${fmt(tx)} ${fmt(ty)}`;
  };
  let out = '';
  for (const shape of shapes)
    for (const contour of [shape.outer, ...shape.holes]) {
      out += `M${point(contour.start[0], contour.start[1])}`;
      for (const s of contour.segments)
        out +=
          s.length === 2 ? `L${point(s[0], s[1])}` : `Q${point(s[0], s[1])} ${point(s[2], s[3])}`;
      out += 'Z';
    }
  return out;
}

/** Shapes moved by `transform` (curves stay curves: an affine map keeps a quadratic quadratic). */
export function transformOutline(
  shapes: readonly OutlineShape[],
  transform: Affine,
): OutlineShape[] {
  const contour = (c: OutlineContour): OutlineContour => ({
    start: apply(transform, c.start[0], c.start[1]),
    segments: c.segments.map((s) =>
      s.length === 2
        ? apply(transform, s[0], s[1])
        : ([...apply(transform, s[0], s[1]), ...apply(transform, s[2], s[3])] as const),
    ),
  });
  return shapes.map((shape) => ({ outer: contour(shape.outer), holes: shape.holes.map(contour) }));
}

/** The ink extent of shapes, exact for curves; null for none. */
export function outlineBounds(shapes: readonly OutlineShape[]): OutlineBounds | null {
  return shapesBounds(shapes);
}
