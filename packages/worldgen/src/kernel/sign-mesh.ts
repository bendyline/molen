/**
 * Storefront signs whose names are set from a glyph atlas: per sign a plate (a board, a framed
 * board, a lit cabinet, a capsule, or none for letters mounted on the fascia), an optional accent
 * band, and two triangles per letter and icon, merged into one mesh for the batch. A sign may
 * also stand edge-on to its wall (a projecting board, its name across it or down it) or on posts
 * on a roof. Solid faces
 * come first in the index buffer and letters after them, so a renderer stops drawing letters by
 * draw range once they are too small to read, and the plates once those are. Every vertex carries
 * a plate and a letter color: a material draws `mix(plate, ink, coverage)`, coverage read from the
 * atlas's distance field; solid faces carry the same color twice and need no texture.
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import type { AtlasTextLayout, GlyphAtlasSet } from '@bendyline/molen-materials/text';
import type { PropPlacement } from './props';
import { SRGB_TO_LINEAR_BYTE } from './schema-common';
import {
  SIGN_DARK,
  SIGN_GLOW_MAX,
  type SignNightBytes,
  signEffectByte,
  signGlowByte,
  signLight,
  signNightBytes,
} from './sign-night';
import type { StorefrontSign, StorefrontSignStyle } from './types';

/** A named sign's place on a facade (from `buildStorefronts`), before its name is laid out. */
export interface SignPlacement {
  /** Identity of the storefront, for ordering. */
  identity: string;
  sign: StorefrontSign;
  /** The bay's center on the wall line, at the fascia band's mid-height, batch meters. */
  x: number;
  y: number;
  z: number;
  /** Rotation about +Y of the wall's outward normal (+Z at 0). */
  yaw: number;
  /** Widest plate the bay takes, and the plate's height, meters. */
  maxWidth: number;
  height: number;
  /**
   * Where a projecting sign may hang: `side` meters along the wall from the bay's center, between
   * `bottom` and `top`, meters from `y`. Absent, the storefront takes no projecting sign.
   */
  blade?: { side: number; bottom: number; top: number };
  /**
   * Where a tall projecting board may run up the wall above the fascia (`blade.form` `vertical`),
   * in the same terms as `blade`. Absent, a vertical blade falls back to the square one.
   */
  tall?: { side: number; bottom: number; top: number };
  /**
   * How the sign is fixed: flat on its wall (default); edge-on to it (`projecting`: a board
   * `maxWidth` across and `height` tall whose middle is at the point, its name set down it); or
   * on posts on a roof (`roof`: the point is on the roof under the board's middle, whose lower
   * edge stands `posts` meters above it).
   */
  mount?: 'wall' | 'projecting' | 'roof';
  /** A roof sign's posts, meters from the roof to the board's lower edge. */
  posts?: number;
  /**
   * A small board (a stacked tenant's): it does not set the mesh's smallest cap and plate
   * heights, so it does not pull in the distance at which every other name stops drawing.
   */
  minor?: boolean;
  /** The descriptor model to place instead when the atlas cannot set the name; else nothing. */
  fallback?: PropPlacement;
  /** An OPEN sign in a window: lit strictly while its business is open. */
  open?: boolean;
}

/** A batch's named signs as one mesh (see the module comment). */
export interface SignMeshBuffers {
  /** Batch meters, (x, y, z) per vertex. */
  positions: Float32Array;
  /** Unit normals as normalized signed bytes, (x, y, z, pad) per vertex. */
  normals: Int8Array;
  /** Atlas texture coordinates, (u, v) per vertex. */
  uvs: Float32Array;
  /** Normalized linear RGB plate and letter colors, (r, g, b, pad) per vertex. */
  plate: Uint8Array;
  ink: Uint8Array;
  indices: Uint16Array | Uint32Array;
  /** Leading indices that draw plates and bands; the letters follow. */
  plateIndexCount: number;
  bounds: [number, number, number, number, number, number];
  /** Smallest cap height among the names, meters: when letters stop being worth drawing. */
  capHeight: number;
  /** Smallest plate height, meters. */
  plateHeight: number;
  /** Signs in the mesh. */
  count: number;
  /**
   * Each lit sign as a source of light (`SIGN_EMITTER_STRIDE` floats; signs that never light
   * have none): where its light comes from, a little in front of its lit faces; the way it
   * faces (x, z); its lit area, m²; its mean lit colour times its glow (linear r, g, b); and its
   * hours code plus 16 times its seed (0-127), for `signOpenAt`.
   */
  emitters?: Float32Array;
}

/** Floats a sign emitter takes (`SignMeshBuffers.emitters`). */
export const SIGN_EMITTER_STRIDE = 10;
/** How far in front of a sign's lit faces its light is placed, m. */
const EMITTER_OUT = 1;

/** The fascia band's face, and how far a board's back sits inside it, meters from the wall. */
const FASCIA_FRONT = 0.24;
const PLATE_BACK = 0.2;
/** A band and letters stand just proud of the face behind them, clear of its depth. */
export const BAND_PROUD = 0.01;
export const LETTER_PROUD = 0.015;
/** A blended quad drawn over another (a letter over its shadow) stands this far ahead of it. */
const LAYER_PROUD = 0.004;
/** Proportions of the plate height. */
const BAND = 0.12;
/** Letters keep clear of the band by this much, so no letter quad's padding covers it. */
const BAND_CLEAR = 0.1;
/** A plate is at least this share of its bay, and this many heights wide. */
const MIN_SHARE = 0.45;
const MIN_ASPECT = 2.2;
/** A framed board's line: its inset from the edge and its width. */
const FRAME_INSET = 0.07;
const FRAME_LINE = 0.035;
/** A cabinet's rim round its face. */
const CABINET_RIM = 0.05;
/**
 * A marquee: its case is this wide (a share of the plate height) and carries bulbs this big,
 * about this far apart, and this bright; each bulb's blink is this much of a cycle behind the one
 * before, so a dark gap runs round the border (sign-night.ts `blink`, 2.4 s a cycle).
 */
const MARQUEE_RIM = 0.17;
const MARQUEE_BULB = 0.075;
const MARQUEE_SPACING = 0.22;
const MARQUEE_GLOW = 1.8;
const MARQUEE_STEP = 0.1;
const MARQUEE_BULB_COLOR = '#ffe2a0';
/** Segments in each round end of a capsule. */
const PILL_SEGMENTS = 6;
/** Mounted letters' shadow: its offset down and to the right. */
const SHADOW = 0.024;
/** An icon is at most this share of the letters' box wide, and stands this far from the name. */
const ICON_SHARE = 0.3;
const ICON_GAP = 0.2;
/** A second line: its share of the letters' box, the gap above it, and its size beside the name. */
const SECOND_SHARE = 0.24;
const SECOND_GAP = 0.09;
const SECOND_SCALE = 0.62;
/** Rules beside a second line: their width, the gap to the letters, and the shortest worth drawing. */
const RULE_LINE = 0.03;
const RULE_GAP = 0.18;
const RULE_MIN = 0.3;
/** A projecting sign: its board's thickness, reach from the wall and gap from it, meters. */
const BLADE_THICK = 0.09;
const BLADE_GAP = 0.12;
const BLADE_WIDTH = 0.82;
const BLADE_HEIGHT = 0.98;
/** A tall projecting board: its width, and the tallest and shortest it is made, meters. */
const TALL_WIDTH = 0.78;
const TALL_MAX = 6.4;
const TALL_MIN = 1.6;
/** A roof sign's back stands this far behind its face; its posts are at most this far apart. */
const ROOF_DEPTH = 0.16;
const ROOF_POST_SPACING = 4;
/** Marks that turn a quarter round when a name is set one letter under another. */
const TURNED: ReadonlySet<string> = new Set(
  Array.from('ー〜～－—–-…‥（）()「」『』【】〔〕［］[]｛｝{}〈〉《》＝=＜＞'),
);
/** Scripts whose names a tall board sets one letter under another. */
const STACKED_SCRIPT = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
/** A name in Latin letters this short is stacked too, in capitals; a longer one is turned. */
const SHORT_STACK = 8;

interface StyleSpec {
  /** Whether the sign has a board at all. */
  board: boolean;
  /** The face the letters stand on, meters from the wall. */
  front: number;
  /** Margins round the letters, shares of the plate height. */
  marginX: number;
  marginY: number;
}
const STYLES: Record<StorefrontSignStyle, StyleSpec> = {
  plate: { board: true, front: 0.32, marginX: 0.25, marginY: 0.13 },
  framed: { board: true, front: 0.32, marginX: 0.32, marginY: 0.17 },
  cabinet: { board: true, front: 0.42, marginX: 0.28, marginY: 0.14 },
  pill: { board: true, front: 0.32, marginX: 0.46, marginY: 0.13 },
  letters: { board: false, front: FASCIA_FRONT, marginX: 0.1, marginY: 0.05 },
  marquee: { board: true, front: 0.42, marginX: 0.36, marginY: 0.24 },
};

export type Rgb = [number, number, number];
export function linear(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [
    SRGB_TO_LINEAR_BYTE[(value >> 16) & 0xff] as number,
    SRGB_TO_LINEAR_BYTE[(value >> 8) & 0xff] as number,
    SRGB_TO_LINEAR_BYTE[value & 0xff] as number,
  ];
}
export const shade = (color: Rgb, k: number): Rgb => [
  Math.round(color[0] * k),
  Math.round(color[1] * k),
  Math.round(color[2] * k),
];

export type Point = readonly number[];

/** Faces and letters of a sign mesh as they are built (see the module comment). */
export class SignBuilder {
  readonly positions: number[] = [];
  readonly normals: number[] = [];
  readonly uvs: number[] = [];
  readonly plate: number[] = [];
  readonly ink: number[] = [];
  readonly solid: number[] = [];
  readonly letters: number[] = [];
  /** How what is built next lights at night (sign-night.ts); dark until a sign sets it. */
  night: SignNightBytes = { ...SIGN_DARK };
  /** The first vertex of each sign, in the order built: where one sign's emitter ends. */
  readonly marks: number[] = [];

  /** Begin a sign: its light is measured apart from the one before (`emitters`). */
  mark(): void {
    this.marks.push(this.positions.length / 3);
  }

  /** Build with faces dark: a board's edges, a cabinet's case, posts, arms and brackets. */
  dark(draw: () => void): void {
    const face = this.night.face;
    this.night.face = 0;
    try {
      draw();
    } finally {
      this.night.face = face;
    }
  }

  private vertex(
    at: Point,
    normal: Point,
    plate: Rgb,
    ink: Rgb,
    u: number,
    v: number,
    letter = false,
  ): void {
    this.positions.push(at[0] as number, at[1] as number, at[2] as number);
    this.normals.push(
      Math.round((normal[0] as number) * 127),
      Math.round((normal[1] as number) * 127),
      Math.round((normal[2] as number) * 127),
      this.night.seed,
    );
    this.uvs.push(u, v);
    this.plate.push(...plate, letter ? this.night.letters : this.night.face);
    this.ink.push(...ink, this.night.hours);
  }

  /**
   * A quad from its four corners, counterclockwise seen from the side `normal` faces. `uv` is
   * the texture's lower-left and upper-right corners (`u0, v0, u1, v1`), or, with eight numbers,
   * each corner's own in the corners' order (a letter turned on its quad).
   */
  quad(
    corners: readonly Point[],
    normal: Point,
    plate: Rgb,
    ink: Rgb,
    uv: readonly number[] | undefined,
    letter: boolean,
  ): void {
    const base = this.positions.length / 3;
    corners.forEach((corner, i) => {
      // Corners run lower-left, lower-right, upper-right, upper-left.
      if (uv === undefined) this.vertex(corner, normal, plate, ink, 0, 0, letter);
      else if (uv.length === 8)
        this.vertex(
          corner,
          normal,
          plate,
          ink,
          uv[2 * i] as number,
          uv[2 * i + 1] as number,
          letter,
        );
      else
        this.vertex(
          corner,
          normal,
          plate,
          ink,
          uv[i === 0 || i === 3 ? 0 : 2] as number,
          uv[i < 2 ? 1 : 3] as number,
          letter,
        );
    });
    (letter ? this.letters : this.solid).push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  /** A convex outline, counterclockwise seen from the side `normal` faces, as a fan. */
  fan(outline: readonly Point[], normal: Point, color: Rgb): void {
    const base = this.positions.length / 3;
    for (const point of outline) this.vertex(point, normal, color, color, 0, 0);
    for (let i = 1; i + 1 < outline.length; i++) this.solid.push(base, base + i, base + i + 1);
  }

  /**
   * Solid triangles of one color: `indices` into `points`, each triangle counterclockwise seen
   * from the side `normal` faces (a host picture's shapes, triangulated).
   */
  triangles(points: readonly Point[], indices: readonly number[], normal: Point, color: Rgb): void {
    const base = this.positions.length / 3;
    for (const point of points) this.vertex(point, normal, color, color, 0, 0);
    for (const index of indices) this.solid.push(base + index);
  }
}

/** A sign's own axes on the wall: `at(side, up, forward)` in batch meters. */
export interface Frame {
  at(side: number, up: number, forward: number): number[];
  /** Unit vectors along the wall (to the viewer's right), and out of it. */
  right: [number, number, number];
  out: [number, number, number];
}

export function frameOf(x: number, y: number, z: number, yaw: number): Frame {
  const rx = dmath.cos(yaw),
    rz = -dmath.sin(yaw);
  const fx = dmath.sin(yaw),
    fz = dmath.cos(yaw);
  return {
    at: (side, up, forward) => [x + rx * side + fx * forward, y + up, z + rz * side + fz * forward],
    right: [rx, 0, rz],
    out: [fx, 0, fz],
  };
}

/** A solid face on the sign's plane at `depth`, from (x0, y0) to (x1, y1). */
export function face(
  out: SignBuilder,
  frame: Frame,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  depth: number,
  color: Rgb,
): void {
  out.quad(
    [
      frame.at(x0, y0, depth),
      frame.at(x1, y0, depth),
      frame.at(x1, y1, depth),
      frame.at(x0, y1, depth),
    ],
    frame.out,
    color,
    color,
    undefined,
    false,
  );
}

/** The four sides of a board from `back` to `front`: top, bottom and both ends. */
export function boardSides(
  out: SignBuilder,
  frame: Frame,
  w: number,
  half: number,
  back: number,
  front: number,
  color: Rgb,
): void {
  const { at, right } = frame;
  out.quad(
    [at(-w, half, front), at(w, half, front), at(w, half, back), at(-w, half, back)],
    [0, 1, 0],
    color,
    color,
    undefined,
    false,
  );
  out.quad(
    [at(-w, -half, back), at(w, -half, back), at(w, -half, front), at(-w, -half, front)],
    [0, -1, 0],
    color,
    color,
    undefined,
    false,
  );
  out.quad(
    [at(w, -half, front), at(w, -half, back), at(w, half, back), at(w, half, front)],
    right,
    color,
    color,
    undefined,
    false,
  );
  out.quad(
    [at(-w, -half, back), at(-w, -half, front), at(-w, half, front), at(-w, half, back)],
    [-right[0], 0, -right[2]],
    color,
    color,
    undefined,
    false,
  );
}

/** A capsule board: a face with round ends, and the wall round it back to the fascia. */
function pillBoard(
  out: SignBuilder,
  frame: Frame,
  w: number,
  half: number,
  back: number,
  front: number,
  color: Rgb,
): void {
  const r = Math.min(half, w);
  const outline: [number, number][] = [];
  for (const end of [1, -1])
    for (let i = 0; i <= PILL_SEGMENTS; i++) {
      // Right end from the bottom up, then the left end from the top down.
      const a = ((end === 1 ? -0.5 : 0.5) + i / PILL_SEGMENTS) * Math.PI;
      outline.push([end * (w - r) + r * dmath.cos(a), r * dmath.sin(a)]);
    }
  out.fan(
    outline.map(([x, y]) => frame.at(x, y, front)),
    frame.out,
    color,
  );
  for (let i = 0; i < outline.length; i++) {
    const [ax, ay] = outline[i] as [number, number];
    const [bx, by] = outline[(i + 1) % outline.length] as [number, number];
    const nx = by - ay,
      ny = ax - bx,
      length = Math.hypot(nx, ny);
    if (length < 1e-9) continue;
    const { right } = frame;
    out.quad(
      [
        frame.at(ax, ay, front),
        frame.at(ax, ay, back),
        frame.at(bx, by, back),
        frame.at(bx, by, front),
      ],
      [(right[0] * nx) / length, ny / length, (right[2] * nx) / length],
      color,
      color,
      undefined,
      false,
    );
  }
}

/** A laid-out line's letters onto the sign, its block centered on (cx, cy). */
export function letters(
  out: SignBuilder,
  frame: Frame,
  layout: AtlasTextLayout,
  cx: number,
  cy: number,
  depth: number,
  plate: Rgb,
  ink: Rgb,
  normal: Point = frame.out,
): void {
  const q = layout.quads;
  for (let i = 0; i < q.length; i += 8) {
    const x0 = (q[i] as number) + cx,
      y0 = (q[i + 1] as number) + cy,
      x1 = (q[i + 2] as number) + cx,
      y1 = (q[i + 3] as number) + cy;
    out.quad(
      [
        frame.at(x0, y0, depth),
        frame.at(x1, y0, depth),
        frame.at(x1, y1, depth),
        frame.at(x0, y1, depth),
      ],
      normal,
      plate,
      ink,
      [q[i + 4] as number, q[i + 5] as number, q[i + 6] as number, q[i + 7] as number],
      true,
    );
  }
}

/** A sign's name, second line and icons, laid out round (0, 0): what goes on, and how wide. */
export interface Composition {
  /** Blocks of letters and their centers. */
  blocks: { layout: AtlasTextLayout; x: number; y: number; ink: Rgb }[];
  /** Icons: lower-left corner of each one's em box, its size, and its color. */
  icons: { x: number; y: number; size: number; color: Rgb }[];
  /** Thin rules (x0, x1) at height y. */
  rules: { x0: number; x1: number; y: number; line: number }[];
  width: number;
  capHeight: number;
}

export function compose(
  sign: Pick<StorefrontSign, 'text' | 'font' | 'letterSpacing' | 'second' | 'icon'>,
  glyphs: GlyphAtlasSet,
  maxWidth: number,
  maxHeight: number,
  ink: Rgb,
): Composition | undefined {
  const icon = sign.icon !== undefined ? glyphs.icon(sign.icon.name) : undefined;
  const sides = sign.icon?.side === 'both' ? 2 : 1;
  // The icon takes a square of the box's height, less where the bay is narrow.
  const iconSize = icon !== undefined ? Math.min(maxHeight, (ICON_SHARE * maxWidth) / sides) : 0;
  const iconSpace = icon !== undefined ? sides * iconSize * (1 + ICON_GAP) : 0;
  const textWidth = Math.max(0.1, maxWidth - iconSpace);
  const spacing = (value: number | undefined): { letterSpacing?: number } =>
    value !== undefined ? { letterSpacing: value } : {};
  const font = (value: string | undefined): { font?: string } =>
    value !== undefined ? { font: value } : {};
  const blocks: Composition['blocks'] = [];
  const rules: Composition['rules'] = [];
  let width: number, capHeight: number;
  const second = sign.second;
  if (second !== undefined) {
    // The name large, and the second line small above or below it: each set on one line.
    const first = glyphs.layout(sign.text, {
      ...font(sign.font),
      ...spacing(sign.letterSpacing),
      maxWidth: textWidth,
      maxHeight: maxHeight * (1 - SECOND_SHARE - SECOND_GAP),
    });
    const below =
      first !== undefined
        ? glyphs.layout(second.text, {
            ...font(second.font),
            ...spacing(second.letterSpacing),
            maxWidth: textWidth,
            maxHeight: maxHeight * SECOND_SHARE,
            size: first.scale * SECOND_SCALE,
          })
        : undefined;
    if (first === undefined || below === undefined) return undefined;
    const top = (first.height + maxHeight * SECOND_GAP + below.height) / 2;
    const firstY = second.above === true ? -top + first.height / 2 : top - first.height / 2;
    const belowY = second.above === true ? top - below.height / 2 : -top + below.height / 2;
    blocks.push({ layout: first, x: 0, y: firstY, ink });
    blocks.push({
      layout: below,
      x: 0,
      y: belowY,
      ink: second.ink !== undefined ? linear(second.ink) : ink,
    });
    width = Math.max(first.width, below.width);
    capHeight = first.capHeight;
    if (second.rules === true) {
      const gapX = maxHeight * RULE_GAP;
      const reach = width / 2 - below.width / 2 - gapX;
      if (reach >= maxHeight * RULE_MIN)
        for (const side of [-1, 1])
          rules.push({
            x0: side === 1 ? below.width / 2 + gapX : -width / 2,
            x1: side === 1 ? width / 2 : -below.width / 2 - gapX,
            y: belowY,
            line: maxHeight * RULE_LINE,
          });
    }
  } else {
    const layout = glyphs.layout(sign.text, {
      ...font(sign.font),
      ...spacing(sign.letterSpacing),
      maxWidth: textWidth,
      maxHeight,
      maxLines: 2,
    });
    if (layout === undefined) return undefined;
    blocks.push({ layout, x: 0, y: 0, ink });
    width = layout.width;
    capHeight = layout.capHeight;
  }
  const icons: Composition['icons'] = [];
  if (icon !== undefined && sign.icon !== undefined) {
    const color = sign.icon.color !== undefined ? linear(sign.icon.color) : ink;
    const step = iconSize * (1 + ICON_GAP);
    const left = sign.icon.side !== 'right',
      right = sign.icon.side === 'right' || sign.icon.side === 'both';
    // Letters shift to keep the whole group centered.
    const shift = ((left ? step : 0) - (right ? step : 0)) / 2;
    for (const block of blocks) block.x += shift;
    for (const rule of rules) {
      rule.x0 += shift;
      rule.x1 += shift;
    }
    const total = width + (left ? step : 0) + (right ? step : 0);
    if (left) icons.push({ x: -total / 2, y: -iconSize / 2, size: iconSize, color });
    if (right) icons.push({ x: total / 2 - iconSize, y: -iconSize / 2, size: iconSize, color });
    width = total;
  }
  return { blocks, icons, rules, width, capHeight };
}

/** An icon's quad on the sign's plane: its em box's lower-left corner at (x, y), `size` square. */
export function iconQuad(
  out: SignBuilder,
  frame: Frame,
  glyphs: GlyphAtlasSet,
  name: string,
  x: number,
  y: number,
  size: number,
  depth: number,
  plate: Rgb,
  ink: Rgb,
  normal: Point = frame.out,
): void {
  const icon = glyphs.icon(name);
  if (icon === undefined) return;
  const [l, b, r, t] = icon.box;
  out.quad(
    [
      frame.at(x + l * size, y + b * size, depth),
      frame.at(x + r * size, y + b * size, depth),
      frame.at(x + r * size, y + t * size, depth),
      frame.at(x + l * size, y + t * size, depth),
    ],
    normal,
    plate,
    ink,
    icon.uv,
    true,
  );
}

/** Four thin faces round a rectangle `inset` inside (±x, ±y): a painted line. */
export function lineFrame(
  out: SignBuilder,
  frame: Frame,
  x: number,
  y: number,
  line: number,
  depth: number,
  color: Rgb,
): void {
  for (const [x0, y0, x1, y1] of [
    [-x, y - line, x, y],
    [-x, -y, x, -y + line],
    [-x, -y + line, -x + line, y - line],
    [x - line, -y + line, x, y - line],
  ] as const)
    face(out, frame, x0, y0, x1, y1, depth, color);
}

/**
 * A marquee's bulbs, round the rectangle (±x, ±y) on its case, a plate height `h` apart about
 * `MARQUEE_SPACING`: each lit with its own seed a step on from the last, so at night they blink
 * in turn and a dark gap runs round the border. The sign's hours still hold.
 */
export function marqueeBulbs(
  out: SignBuilder,
  frame: Frame,
  x: number,
  y: number,
  h: number,
  front: number,
): void {
  const size = (MARQUEE_BULB * h) / 2;
  const across = Math.max(2, Math.round((2 * x) / (MARQUEE_SPACING * h)));
  const up = Math.max(1, Math.round((2 * y) / (MARQUEE_SPACING * h)));
  const points: [number, number][] = [];
  // Clockwise from the top left: along the top, down the right, back along the bottom, up the left.
  for (let i = 0; i < across; i++) points.push([-x + (2 * x * i) / across, y]);
  for (let i = 0; i < up; i++) points.push([x, y - (2 * y * i) / up]);
  for (let i = 0; i < across; i++) points.push([x - (2 * x * i) / across, -y]);
  for (let i = 0; i < up; i++) points.push([-x, -y + (2 * y * i) / up]);
  const saved = out.night;
  const color = linear(MARQUEE_BULB_COLOR);
  const glow = signGlowByte(MARQUEE_GLOW);
  const hours = saved.hours & 15;
  for (const [i, [px, py]] of points.entries()) {
    const step = (i * MARQUEE_STEP) % 1;
    out.night = {
      face: glow,
      letters: glow,
      hours: signEffectByte(hours, 'blink'),
      seed: (saved.seed + Math.round(step * 127)) & 0x7f,
    };
    face(out, frame, px - size, py - size, px + size, py + size, front + BAND_PROUD, color);
  }
  out.night = saved;
}

/** One letter's quad on a board: its corners' box, and each corner's texture coordinates. */
export interface TurnedGlyph {
  box: [number, number, number, number];
  /** `u, v` at the lower-left, lower-right, upper-right and upper-left corners. */
  uv: number[];
}

/** A quad's texture corners as laid out, or turned a quarter round clockwise. */
function cornerUv(q: Float32Array, i: number, turned: boolean): number[] {
  const u0 = q[i + 4] as number,
    v0 = q[i + 5] as number,
    u1 = q[i + 6] as number,
    v1 = q[i + 7] as number;
  // A quarter turn clockwise: the lower-left corner shows what was the lower right, and so on.
  return turned ? [u1, v0, u1, v1, u0, v1, u0, v0] : [u0, v0, u1, v0, u1, v1, u0, v1];
}

/**
 * A name set down a tall board `width` across and `height` tall, centered on (0, 0): one letter
 * under another for Chinese, Japanese and Korean names and short Latin ones (in capitals), the
 * long marks turned to run down the line; a longer Latin name turned a quarter round to read top
 * to bottom. Undefined when no face holds it.
 */
export function verticalText(
  glyphs: GlyphAtlasSet,
  text: string,
  font: string | undefined,
  width: number,
  height: number,
): { glyphs: TurnedGlyph[]; capHeight: number } | undefined {
  const plain = text.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (plain === '' || !(width > 0) || !(height > 0)) return undefined;
  const cjk = STACKED_SCRIPT.test(plain);
  const short = Array.from(plain.replace(/ /g, '')).length <= SHORT_STACK;
  if (cjk || short) {
    const upper = cjk ? plain : plain.toUpperCase();
    const shown = glyphs.faceFor(upper, font) !== undefined ? upper : plain;
    const face = glyphs.faceFor(shown, font);
    if (face === undefined) return undefined;
    const chars = Array.from(shown);
    const units = chars.reduce((sum, char) => sum + (char === ' ' ? 0.5 : 1), 0);
    const cell = Math.min(height / units, width * 1.2);
    const box = (char: string): { maxWidth: number; maxHeight: number } =>
      TURNED.has(char)
        ? { maxWidth: cell * 0.84, maxHeight: width * 0.84 }
        : { maxWidth: width * 0.84, maxHeight: cell * 0.84 };
    // Fit each letter alone, then set them all at the size of the one that fit smallest.
    let scale = Infinity;
    for (const char of chars) {
      if (char === ' ') continue;
      const fitted = glyphs.layout(char, { font: face, ...box(char) });
      if (fitted === undefined) return undefined;
      scale = Math.min(scale, fitted.scale);
    }
    if (!Number.isFinite(scale)) return undefined;
    const out: TurnedGlyph[] = [];
    let capHeight = 0;
    let y = (units * cell) / 2;
    for (const char of chars) {
      const step = char === ' ' ? cell / 2 : cell;
      const middle = y - step / 2;
      y -= step;
      if (char === ' ') continue;
      const set = glyphs.layout(char, { font: face, ...box(char), size: scale });
      if (set === undefined) return undefined;
      capHeight = set.capHeight;
      const turned = TURNED.has(char);
      const q = set.quads;
      for (let i = 0; i < q.length; i += 8) {
        const x0 = q[i] as number,
          y0 = q[i + 1] as number,
          x1 = q[i + 2] as number,
          y1 = q[i + 3] as number;
        // Turned clockwise about the letter's own middle, (x, y) goes to (y, -x).
        out.push({
          box: turned ? [y0, middle - x1, y1, middle - x0] : [x0, y0 + middle, x1, y1 + middle],
          uv: cornerUv(q, i, turned),
        });
      }
    }
    return { glyphs: out, capHeight };
  }
  const line = glyphs.layout(plain, {
    ...(font !== undefined ? { font } : {}),
    maxWidth: height * 0.9,
    maxHeight: width * 0.8,
  });
  if (line === undefined) return undefined;
  const out: TurnedGlyph[] = [];
  const q = line.quads;
  for (let i = 0; i < q.length; i += 8)
    out.push({
      box: [q[i + 1] as number, -(q[i + 2] as number), q[i + 3] as number, -(q[i] as number)],
      uv: cornerUv(q, i, true),
    });
  return { glyphs: out, capHeight: line.capHeight };
}

/** Letters from `verticalText` onto a board, centered on (cx, cy). */
export function turnedLetters(
  out: SignBuilder,
  frame: Frame,
  set: readonly TurnedGlyph[],
  cx: number,
  cy: number,
  depth: number,
  plate: Rgb,
  ink: Rgb,
): void {
  for (const glyph of set) {
    const [x0, y0, x1, y1] = glyph.box;
    out.quad(
      [
        frame.at(x0 + cx, y0 + cy, depth),
        frame.at(x1 + cx, y0 + cy, depth),
        frame.at(x1 + cx, y1 + cy, depth),
        frame.at(x0 + cx, y1 + cy, depth),
      ],
      frame.out,
      plate,
      ink,
      glyph.uv,
      true,
    );
  }
}

/** Where a projecting board stands on its wall, and how it is held. */
interface Projection {
  /** The wall's frame and the board's place on it: along the wall, and its middle's height. */
  wall: Frame;
  yaw: number;
  side: number;
  middle: number;
  /** How far the board reaches out past its gap from the wall, and how tall it is. */
  width: number;
  height: number;
  /** Hung from an arm over it (a small square board) or held by brackets top and bottom. */
  hang: boolean;
}

/**
 * A board edge-on to its wall: two faces, a painted line round each, edges, and its arm or
 * brackets. `content` draws on each face in that face's own frame, at the depth given.
 */
function projectingBoard(
  out: SignBuilder,
  at: Projection,
  plate: Rgb,
  trim: Rgb,
  content: (board: Frame, depth: number) => void,
): void {
  const { width, height } = at;
  const center = at.wall.at(at.side, at.middle, FASCIA_FRONT + BLADE_GAP + width / 2);
  const half = BLADE_THICK / 2;
  const size = Math.min(width, height);
  const inset = 0.06 * size,
    line = 0.035 * size;
  const arm = 0.05,
    drop = 0.07;
  // Each face has its own frame, looking along the wall one way or the other; in the first, +X
  // runs toward the wall, in the second away from it.
  for (const facing of [1, -1]) {
    const board = frameOf(
      center[0] as number,
      center[1] as number,
      center[2] as number,
      at.yaw + (facing * Math.PI) / 2,
    );
    const toWall = facing === 1 ? 1 : -1;
    face(out, board, -width / 2, -height / 2, width / 2, height / 2, half, plate);
    lineFrame(out, board, width / 2 - inset, height / 2 - inset, line, half + BAND_PROUD, trim);
    const wallSide = toWall * (width / 2 + BLADE_GAP + FASCIA_FRONT - PLATE_BACK);
    // A hung board's arm reaches from the wall to its far edge, with two hangers under it; a
    // tall one is held at its near edge by a bracket near its top and one near its foot.
    const spans: [number, number, number][] = at.hang
      ? [[-toWall * (width / 2), height / 2 + drop + arm, arm]]
      : [
          [toWall * (width / 2), height / 2 - 0.12, 0.06],
          [toWall * (width / 2), -height / 2 + 0.18, 0.06],
        ];
    out.dark(() => {
      for (const [from, top, thick] of spans)
        face(
          out,
          board,
          Math.min(wallSide, from),
          top - thick,
          Math.max(wallSide, from),
          top,
          thick / 2,
          trim,
        );
      if (at.hang) {
        const armTop = height / 2 + drop + arm;
        for (const post of [-0.28 * width, 0.28 * width])
          face(out, board, post - 0.02, height / 2, post + 0.02, armTop - arm, 0.02, trim);
      }
    });
    if (facing === 1)
      out.dark(() => {
        // The board's edges, and its arms' tops and undersides, once.
        boardSides(out, board, width / 2, height / 2, -half, half, trim);
        for (const [from, top, thick] of spans) {
          const x0 = Math.min(wallSide, from),
            x1 = Math.max(wallSide, from);
          out.quad(
            [
              board.at(x0, top, thick / 2),
              board.at(x1, top, thick / 2),
              board.at(x1, top, -thick / 2),
              board.at(x0, top, -thick / 2),
            ],
            [0, 1, 0],
            trim,
            trim,
            undefined,
            false,
          );
          out.quad(
            [
              board.at(x0, top - thick, -thick / 2),
              board.at(x1, top - thick, -thick / 2),
              board.at(x1, top - thick, thick / 2),
              board.at(x0, top - thick, thick / 2),
            ],
            [0, -1, 0],
            trim,
            trim,
            undefined,
            false,
          );
        }
      });
    content(board, half + LETTER_PROUD);
  }
}

/**
 * A projecting sign at the bay's end: a small square board under an arm, with the icon (or the
 * name) on both faces, or a tall one running up the wall with the name set down it. Nothing is
 * built where the bay leaves no room for one.
 */
function blade(
  out: SignBuilder,
  placement: SignPlacement,
  glyphs: GlyphAtlasSet,
  plate: Rgb,
  ink: Rgb,
  trim: Rgb,
): void {
  const { sign } = placement;
  if (sign.blade === undefined) return;
  const drawn = sign.blade.color !== undefined ? linear(sign.blade.color) : ink;
  const wall = frameOf(placement.x, placement.y, placement.z, placement.yaw);
  const tall = placement.tall;
  if (sign.blade.form === 'vertical' && tall !== undefined) {
    const height = Math.min(TALL_MAX, tall.top - tall.bottom - 0.2);
    if (height >= TALL_MIN) {
      const inset = 0.06 * TALL_WIDTH + 0.035 * TALL_WIDTH + 0.06;
      const set = verticalText(
        glyphs,
        sign.blade.text ?? sign.text,
        sign.font,
        TALL_WIDTH - 2 * inset,
        height - 2 * inset,
      );
      if (set !== undefined) {
        projectingBoard(
          out,
          {
            wall,
            yaw: placement.yaw,
            side: tall.side,
            middle: tall.bottom + 0.1 + height / 2,
            width: TALL_WIDTH,
            height,
            hang: false,
          },
          plate,
          trim,
          (board, depth) => turnedLetters(out, board, set.glyphs, 0, 0, depth, plate, drawn),
        );
        return;
      }
    }
  }
  const slot = placement.blade;
  if (slot === undefined) return;
  const arm = 0.05,
    drop = 0.07;
  const height = Math.min(BLADE_HEIGHT, slot.top - slot.bottom - arm - drop);
  if (height < 0.55) return;
  const width = Math.min(BLADE_WIDTH, height);
  const inset = 0.06 * width,
    line = 0.035 * width;
  const inner = width - 2 * (inset + line) - 0.08;
  const icon =
    sign.blade.icon !== undefined && glyphs.icon(sign.blade.icon) !== undefined
      ? sign.blade.icon
      : undefined;
  const layout =
    icon !== undefined
      ? undefined
      : glyphs.layout(sign.blade.text ?? sign.text, {
          ...(sign.font !== undefined ? { font: sign.font } : {}),
          maxWidth: inner,
          maxHeight: height - 2 * (inset + line) - 0.08,
          maxLines: 2,
        });
  if (icon === undefined && layout === undefined) return;
  projectingBoard(
    out,
    {
      wall,
      yaw: placement.yaw,
      side: slot.side,
      middle: slot.top - arm - drop - height / 2,
      width,
      height,
      hang: true,
    },
    plate,
    trim,
    (board, depth) => {
      if (layout !== undefined) letters(out, board, layout, 0, 0, depth, plate, drawn);
      else if (icon !== undefined)
        iconQuad(out, board, glyphs, icon, -inner / 2, -inner / 2, inner, depth, plate, drawn);
    },
  );
}

/** A sign mesh's buffers from what was built; undefined when nothing was. */
export function finishSignMesh(
  out: SignBuilder,
  count: number,
  capHeight: number,
  plateHeight: number,
): SignMeshBuffers | undefined {
  if (count === 0 || out.positions.length === 0) return undefined;
  const vertices = out.positions.length / 3;
  const positions = new Float32Array(out.positions);
  const bounds: SignMeshBuffers['bounds'] = [
    Infinity,
    Infinity,
    Infinity,
    -Infinity,
    -Infinity,
    -Infinity,
  ];
  for (let i = 0; i < positions.length; i += 3)
    for (let axis = 0; axis < 3; axis++) {
      const value = positions[i + axis] as number;
      if (value < (bounds[axis] as number)) bounds[axis] = value;
      if (value > (bounds[axis + 3] as number)) bounds[axis + 3] = value;
    }
  const Index = vertices <= 65535 ? Uint16Array : Uint32Array;
  const emitters = signEmitters(out);
  return {
    positions,
    normals: new Int8Array(out.normals),
    uvs: new Float32Array(out.uvs),
    plate: new Uint8Array(out.plate),
    ink: new Uint8Array(out.ink),
    indices: new Index([...out.solid, ...out.letters]),
    plateIndexCount: out.solid.length,
    bounds,
    capHeight,
    plateHeight,
    count,
    ...(emitters !== undefined ? { emitters } : {}),
  };
}

/**
 * One emitter for each marked sign with a lit vertex: the box round its lit vertices, the mean
 * of their outward normals, and their colour (a lit vertex's ink: a face's own colour, a
 * letter's) weighted by glow. Undefined when nothing was marked or nothing lights.
 */
function signEmitters(out: SignBuilder): Float32Array | undefined {
  if (out.marks.length === 0) return undefined;
  const vertices = out.positions.length / 3;
  const values: number[] = [];
  for (let m = 0; m < out.marks.length; m++) {
    const start = out.marks[m] as number;
    const end = m + 1 < out.marks.length ? (out.marks[m + 1] as number) : vertices;
    let lit = 0,
      glows = 0,
      r = 0,
      g = 0,
      b = 0,
      nx = 0,
      nz = 0,
      code = -1;
    let minX = Infinity,
      minY = Infinity,
      minZ = Infinity,
      maxX = -Infinity,
      maxY = -Infinity,
      maxZ = -Infinity;
    for (let v = start; v < end; v++) {
      const byte = out.plate[v * 4 + 3] as number;
      if (byte === 0) continue;
      const glow = (byte / 255) * SIGN_GLOW_MAX;
      lit++;
      glows += glow;
      r += ((out.ink[v * 4] as number) / 255) * glow;
      g += ((out.ink[v * 4 + 1] as number) / 255) * glow;
      b += ((out.ink[v * 4 + 2] as number) / 255) * glow;
      nx += out.normals[v * 4] as number;
      nz += out.normals[v * 4 + 2] as number;
      if (code < 0)
        code =
          ((out.ink[v * 4 + 3] as number) & 15) + 16 * ((out.normals[v * 4 + 3] as number) & 0x7f);
      const x = out.positions[v * 3] as number,
        y = out.positions[v * 3 + 1] as number,
        z = out.positions[v * 3 + 2] as number;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
    }
    if (lit === 0) continue;
    const length = Math.hypot(nx, nz);
    const ox = length > 0 ? nx / length : 0,
      oz = length > 0 ? nz / length : 0;
    const across = Math.hypot(maxX - minX, maxZ - minZ);
    const area = Math.max(0.05, across * (maxY - minY));
    const mean = glows / lit;
    values.push(
      (minX + maxX) / 2 + ox * EMITTER_OUT,
      (minY + maxY) / 2,
      (minZ + maxZ) / 2 + oz * EMITTER_OUT,
      ox,
      oz,
      area,
      (r / glows) * mean,
      (g / glows) * mean,
      (b / glows) * mean,
      code,
    );
  }
  return values.length > 0 ? new Float32Array(values) : undefined;
}

/** A stacked tenant's board, edge-on to the wall, its name set down it. */
function projectingSign(
  out: SignBuilder,
  placement: SignPlacement,
  glyphs: GlyphAtlasSet,
): number | undefined {
  const { sign } = placement;
  const plate = linear(sign.plate);
  const ink = linear(sign.ink);
  const trim = sign.trim !== undefined ? linear(sign.trim) : shade(plate, 0.4);
  const width = placement.maxWidth,
    height = placement.height;
  const inset = 0.06 * Math.min(width, height) + 0.035 * Math.min(width, height) + 0.05;
  const set = verticalText(glyphs, sign.text, sign.font, width - 2 * inset, height - 2 * inset);
  if (set === undefined) return undefined;
  projectingBoard(
    out,
    {
      wall: frameOf(placement.x, placement.y, placement.z, placement.yaw),
      yaw: placement.yaw,
      side: 0,
      middle: 0,
      width,
      height,
      hang: false,
    },
    plate,
    trim,
    (board, depth) => turnedLetters(out, board, set.glyphs, 0, 0, depth, plate, ink),
  );
  return set.capHeight;
}

/** A roof sign's back, the posts it stands on, and the rails mounted letters hang from. */
function roofFrame(
  out: SignBuilder,
  frame: Frame,
  w: number,
  half: number,
  posts: number,
  letters: boolean,
  trim: Rgb,
): void {
  const back = -ROOF_DEPTH;
  // The back of the board, facing away from the street.
  if (!letters)
    out.quad(
      [
        frame.at(w, -half, back),
        frame.at(-w, -half, back),
        frame.at(-w, half, back),
        frame.at(w, half, back),
      ],
      [-frame.out[0], 0, -frame.out[2]],
      trim,
      trim,
      undefined,
      false,
    );
  else
    for (const at of [-half * 0.45, half * 0.45]) {
      // Two rails across the back that the letters are fixed to.
      face(out, frame, -w, at - 0.05, w, at + 0.05, back / 2, trim);
      out.quad(
        [
          frame.at(w, at - 0.05, back),
          frame.at(-w, at - 0.05, back),
          frame.at(-w, at + 0.05, back),
          frame.at(w, at + 0.05, back),
        ],
        [-frame.out[0], 0, -frame.out[2]],
        trim,
        trim,
        undefined,
        false,
      );
    }
  const count = Math.max(2, Math.ceil((2 * w) / ROOF_POST_SPACING) + 1);
  for (let i = 0; i < count; i++) {
    const x = -w + 0.2 + ((2 * w - 0.4) * i) / (count - 1);
    // A square post from the roof to the board's top, both faces that a street sees.
    for (const [depth, normal] of [
      [back + 0.01, 1],
      [back - 0.11, -1],
    ] as const) {
      const corners = [
        frame.at(x - 0.05, -half - posts, depth),
        frame.at(x + 0.05, -half - posts, depth),
        frame.at(x + 0.05, half, depth),
        frame.at(x - 0.05, half, depth),
      ];
      out.quad(
        normal === 1 ? corners : ([corners[1], corners[0], corners[3], corners[2]] as Point[]),
        [frame.out[0] * normal, 0, frame.out[2] * normal],
        trim,
        trim,
        undefined,
        false,
      );
    }
  }
}

/**
 * Lay out every placement's name and build the batch's sign mesh. A placement whose name the
 * atlas cannot set returns its fallback model; past `maxSigns`, placements are dropped.
 */
export function buildSignMesh(
  placements: readonly SignPlacement[],
  glyphs: GlyphAtlasSet,
  maxSigns: number,
): { mesh?: SignMeshBuffers; fallbacks: PropPlacement[] } {
  const out = new SignBuilder();
  const fallbacks: PropPlacement[] = [];
  let count = 0,
    capHeight = Infinity,
    plateHeight = Infinity,
    minorCap = Infinity,
    minorPlate = Infinity;
  for (const placement of placements) {
    if (count >= maxSigns) break;
    const { sign, height: h } = placement;
    out.mark();
    out.night = signNightBytes(
      signLight(sign, placement.mount, placement.identity),
      placement.identity,
      sign.hours,
      placement.open === true,
      sign.effect,
    );
    if (placement.mount === 'projecting') {
      const cap = projectingSign(out, placement, glyphs);
      if (cap === undefined) {
        if (placement.fallback !== undefined) fallbacks.push(placement.fallback);
        continue;
      }
      count++;
      minorCap = Math.min(minorCap, cap);
      minorPlate = Math.min(minorPlate, h);
      continue;
    }
    const style = STYLES[sign.style ?? 'plate'];
    const kind = sign.style ?? 'plate';
    const banded = sign.stripe !== undefined && (kind === 'plate' || kind === 'cabinet');
    const rim = kind === 'cabinet' ? CABINET_RIM * h : kind === 'marquee' ? MARQUEE_RIM * h : 0;
    const band = banded ? BAND * h : 0;
    // The letters' box: inside the margins, and above the band with room to spare.
    const bottom = -h / 2 + (band > 0 ? rim + band + BAND_CLEAR * h : style.marginY * h);
    const top = h / 2 - style.marginY * h;
    const plate = linear(sign.plate);
    const ink = linear(sign.ink);
    const composed = compose(
      sign,
      glyphs,
      Math.max(0.1, placement.maxWidth - 2 * style.marginX * h),
      top - bottom,
      ink,
    );
    if (composed === undefined) {
      if (placement.fallback !== undefined) fallbacks.push(placement.fallback);
      continue;
    }
    count++;
    if (placement.minor === true) {
      minorCap = Math.min(minorCap, composed.capHeight);
      minorPlate = Math.min(minorPlate, h);
    } else {
      capHeight = Math.min(capHeight, composed.capHeight);
      plateHeight = Math.min(plateHeight, h);
    }
    const width = Math.min(
      placement.maxWidth,
      Math.max(
        composed.width + 2 * style.marginX * h,
        MIN_SHARE * placement.maxWidth,
        MIN_ASPECT * h,
      ),
    );
    // A roof sign stands on its posts; its face is where a wall sign's back would be.
    const roof = placement.mount === 'roof';
    const lift = roof ? (placement.posts ?? 0) + h / 2 : 0;
    const shift = roof ? -PLATE_BACK : 0;
    const frame = frameOf(
      placement.x + dmath.sin(placement.yaw) * shift,
      placement.y + lift,
      placement.z + dmath.cos(placement.yaw) * shift,
      placement.yaw,
    );
    const w = width / 2,
      half = h / 2;
    const trim =
      sign.trim !== undefined
        ? linear(sign.trim)
        : kind === 'framed'
          ? ink
          : shade(plate, kind === 'cabinet' || kind === 'marquee' ? 0.3 : 0.4);
    const front = style.front;
    if (roof)
      out.dark(() => roofFrame(out, frame, w, half, placement.posts ?? 0, !style.board, trim));
    if (style.board) {
      if (kind === 'pill') pillBoard(out, frame, w, half, PLATE_BACK, front, plate);
      else if (kind === 'cabinet' || kind === 'marquee') {
        // A lit box: a dark case, its face set inside a rim.
        out.dark(() => {
          face(out, frame, -w, -half, w, half, front, trim);
          boardSides(out, frame, w, half, PLATE_BACK, front, trim);
        });
        face(out, frame, -w + rim, -half + rim, w - rim, half - rim, front + BAND_PROUD / 2, plate);
        if (kind === 'marquee') marqueeBulbs(out, frame, w - rim / 2, half - rim / 2, h, front);
      } else {
        face(out, frame, -w, -half, w, half, front, plate);
        out.dark(() => boardSides(out, frame, w, half, PLATE_BACK, front, plate));
      }
      if (banded)
        face(
          out,
          frame,
          -w + rim,
          -half + rim,
          w - rim,
          -half + rim + band,
          front + BAND_PROUD,
          linear(sign.stripe as string),
        );
      if (kind === 'framed')
        lineFrame(
          out,
          frame,
          w - FRAME_INSET * h,
          half - FRAME_INSET * h,
          FRAME_LINE * h,
          front + BAND_PROUD,
          trim,
        );
    }
    // Letters, centered in their box; mounted letters stand over their own shadow.
    const middle = (top + bottom) / 2;
    const depth = front + LETTER_PROUD;
    if (style.board)
      for (const rule of composed.rules)
        face(
          out,
          frame,
          rule.x0,
          middle + rule.y - rule.line / 2,
          rule.x1,
          middle + rule.y + rule.line / 2,
          front + BAND_PROUD,
          ink,
        );
    const passes: { dx: number; dy: number; depth: number; tint?: Rgb }[] = style.board
      ? [{ dx: 0, dy: 0, depth }]
      : [
          { dx: SHADOW * h, dy: -SHADOW * h, depth, tint: trim },
          { dx: 0, dy: 0, depth: depth + LAYER_PROUD },
        ];
    const lit = out.night.letters;
    for (const pass of passes) {
      // A mounted letter's shadow on the fascia stays dark under the lit letter.
      out.night.letters = pass.tint !== undefined ? 0 : lit;
      for (const item of composed.icons)
        if (sign.icon !== undefined)
          iconQuad(
            out,
            frame,
            glyphs,
            sign.icon.name,
            item.x + pass.dx,
            middle + item.y + pass.dy,
            item.size,
            pass.depth,
            plate,
            pass.tint ?? item.color,
          );
      for (const block of composed.blocks)
        letters(
          out,
          frame,
          block.layout,
          block.x + pass.dx,
          middle + block.y + pass.dy,
          pass.depth,
          plate,
          pass.tint ?? block.ink,
        );
    }
    out.night.letters = lit;
    if (!roof) blade(out, placement, glyphs, plate, ink, trim);
  }
  out.night = { ...SIGN_DARK };
  // A mesh of small boards alone switches on theirs.
  const mesh = finishSignMesh(
    out,
    count,
    Number.isFinite(capHeight) ? capHeight : minorCap,
    Number.isFinite(plateHeight) ? plateHeight : minorPlate,
  );
  return mesh !== undefined ? { mesh, fallbacks } : { fallbacks };
}

/** The sign mesh's ArrayBuffers, for posting across a worker boundary. */
export function signMeshTransferables(mesh: SignMeshBuffers | undefined): ArrayBuffer[] {
  if (mesh === undefined) return [];
  return [
    mesh.positions,
    mesh.normals,
    mesh.uvs,
    mesh.plate,
    mesh.ink,
    mesh.indices,
    ...(mesh.emitters !== undefined ? [mesh.emitters] : []),
  ]
    .map((array) => array.buffer)
    .filter((buffer): buffer is ArrayBuffer => buffer instanceof ArrayBuffer);
}
