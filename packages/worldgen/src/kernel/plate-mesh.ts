/**
 * Number plates on a vehicle's plate holders (`vehicle.visual.plates`), set from plate art: a
 * field, flat-colour shapes and bands, fixed lines (a state's name, a slogan) and the serial. All
 * of a vehicle's plates are one sign mesh (`SignMeshBuffers`): solid faces first, letters after
 * them, so the sign material draws them like a storefront's name and `createSignMeshObject` stops
 * drawing the letters once they are too small to read. No texture of its own: letters come from
 * the shared glyph atlas.
 *
 * Plate art is in plate units: (0, 0) the lower left corner, (1, 1) the upper right, as seen from
 * the front of the plate. Each layer stands a millimeter ahead of the one before it, and the
 * field two millimeters ahead of the holder, so nothing fights for depth.
 *
 * Related: plates.ts in the real-world binding (plate designs by region, serials) and in the
 * real-world view (dressing vehicles), packages/entities/scripts/plate-mounts.mjs (where holders
 * come from).
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import type { GlyphAtlasSet } from '@bendyline/molen-materials/text';
import {
  type Frame,
  finishSignMesh,
  letters,
  linear,
  type Rgb,
  SignBuilder,
  type SignMeshBuffers,
} from './sign-mesh';
import { triangulatePolygon } from './triangulate';

/** A box in plate units: lower left and upper right corners. */
export type PlateBox = [number, number, number, number];

/** A flat-colour shape on the field: a box, or a simple polygon (no holes) in plate units. */
export type PlateLayer =
  | { color: string; box: PlateBox }
  | { color: string; polygon: Array<[number, number]> };

/** A line set in its box, as large as fits, in a glyph atlas face or role. */
export interface PlateText {
  text: string;
  font: string;
  ink: string;
  box: PlateBox;
  /** Extra advance between letters, in em (default 0). */
  letterSpacing?: number;
}

/** How a plate's serial is set: everything of a `PlateText` but the text itself. */
export type PlateSerialStyle = Omit<PlateText, 'text'>;

/** What one plate looks like, but for its serial. */
export interface PlateArt {
  /** Plate width and height, meters. */
  size: [number, number];
  /** The field's colour, `#rrggbb`. */
  field: string;
  /** A line round the field's edge: its colour, and its width as a share of the plate's height. */
  border?: { color: string; width: number };
  /** Shapes on the field, in order: each stands ahead of the ones before it. */
  layers?: PlateLayer[];
  texts?: PlateText[];
  serial: PlateSerialStyle;
}

/** A plate holder in the frame the mesh is built in (see `VehiclePlateMount`). */
export interface PlateHolder {
  end: 'front' | 'rear';
  /** Center of the holder's face, meters. */
  at: readonly [number, number, number];
  /** Radians the face's outward normal is turned up from level. */
  pitch: number;
  /** The holder face's width and height, meters. */
  size: readonly [number, number];
}

/** One plate to set: where it goes, what it looks like and what it reads. */
export interface PlatePlacement {
  holder: PlateHolder;
  art: PlateArt;
  serial: string;
}

/** A vehicle's plates as one sign mesh, and each placement's vertices in it. */
export interface PlateMesh {
  mesh: SignMeshBuffers;
  /** Per placement (in input order), its first vertex and vertex count; [0, 0] when not set. */
  ranges: Array<[number, number]>;
}

/** The field stands this far ahead of the holder's face, and each layer this far ahead of the last. */
const FIELD_LIFT = 0.002;
const LAYER_STEP = 0.001;
/**
 * A plate this many times the holder's area or more is a car's plate on a small holder (a
 * motorcycle's): it is shrunk to fit inside. A smaller one is drawn at its own size, overhanging
 * a holder of another shape as a real plate does.
 */
const SHRINK_AREA = 1.5;

/** The holder's own axes: `right` as seen from in front of the plate, `out` its normal. */
function holderFrame(holder: PlateHolder): Frame {
  const sign = holder.end === 'front' ? 1 : -1;
  const sin = dmath.sin(holder.pitch),
    cos = dmath.cos(holder.pitch);
  const right: [number, number, number] = [sign, 0, 0];
  const up = [0, cos, -sign * sin];
  const out: [number, number, number] = [0, sin, sign * cos];
  const [x, y, z] = holder.at;
  return {
    at: (side, rise, forward) => [
      x + right[0] * side,
      y + (up[1] as number) * rise + out[1] * forward,
      z + (up[2] as number) * rise + out[2] * forward,
    ],
    right,
    out,
  };
}

/** The plate's size on this holder (see `SHRINK_AREA`). */
function fittedSize(art: PlateArt, holder: PlateHolder): [number, number] {
  const [w, h] = art.size;
  const [hw, hh] = holder.size;
  if (w * h < SHRINK_AREA * hw * hh) return [w, h];
  const k = Math.min(hw / w, hh / h);
  return [w * k, h * k];
}

/** Set a line into its box (plate units on a plate `w` × `h`); its cap height, or undefined. */
function setLine(
  out: SignBuilder,
  frame: Frame,
  glyphs: GlyphAtlasSet,
  line: PlateText,
  w: number,
  h: number,
  depth: number,
  field: Rgb,
): number | undefined {
  const [u0, v0, u1, v1] = line.box;
  const layout = glyphs.layout(line.text, {
    font: line.font,
    maxWidth: (u1 - u0) * w,
    maxHeight: (v1 - v0) * h,
    ...(line.letterSpacing !== undefined ? { letterSpacing: line.letterSpacing } : {}),
  });
  if (layout === undefined) return undefined;
  const cx = ((u0 + u1) / 2 - 0.5) * w,
    cy = ((v0 + v1) / 2 - 0.5) * h;
  letters(out, frame, layout, cx, cy, depth, field, linear(line.ink));
  return layout.capHeight;
}

/** One plate's faces and letters; the serial's cap height, or undefined when it cannot be set. */
function plate(
  out: SignBuilder,
  placement: PlatePlacement,
  glyphs: GlyphAtlasSet,
): number | undefined {
  const { art, holder } = placement;
  const frame = holderFrame(holder);
  const [w, h] = fittedSize(art, holder);
  const at = (u: number, v: number, depth: number): number[] =>
    frame.at((u - 0.5) * w, (v - 0.5) * h, depth);
  const field = linear(art.field);
  const box = ([u0, v0, u1, v1]: PlateBox, depth: number, color: Rgb): void =>
    out.quad(
      [at(u0, v0, depth), at(u1, v0, depth), at(u1, v1, depth), at(u0, v1, depth)],
      frame.out,
      color,
      color,
      undefined,
      false,
    );
  let depth = FIELD_LIFT;
  box([0, 0, 1, 1], depth, field);
  depth += LAYER_STEP;
  for (const layer of art.layers ?? []) {
    const color = linear(layer.color);
    if ('box' in layer) box(layer.box, depth, color);
    else {
      const triangulated = triangulatePolygon(layer.polygon);
      if (triangulated === undefined) continue;
      const { vertices } = triangulated;
      const indices: number[] = [];
      for (let k = 0; k + 2 < triangulated.indices.length; k += 3) {
        const a = triangulated.indices[k] as number,
          b = triangulated.indices[k + 1] as number,
          c = triangulated.indices[k + 2] as number;
        const [ax, ay] = vertices[a] as [number, number];
        const [bx, by] = vertices[b] as [number, number];
        const [cx, cy] = vertices[c] as [number, number];
        // Counterclockwise in plate units: the way the plate faces.
        if ((bx - ax) * (cy - ay) - (by - ay) * (cx - ax) >= 0) indices.push(a, b, c);
        else indices.push(a, c, b);
      }
      const d = depth;
      out.triangles(
        vertices.map(([u, v]) => at(u, v, d)),
        indices,
        frame.out,
        color,
      );
    }
    depth += LAYER_STEP;
  }
  if (art.border !== undefined) {
    const color = linear(art.border.color);
    const bv = art.border.width,
      bu = (bv * h) / w;
    box([0, 0, 1, bv], depth, color);
    box([0, 1 - bv, 1, 1], depth, color);
    box([0, bv, bu, 1 - bv], depth, color);
    box([1 - bu, bv, 1, 1 - bv], depth, color);
    depth += LAYER_STEP;
  }
  for (const line of art.texts ?? []) setLine(out, frame, glyphs, line, w, h, depth, field);
  return setLine(out, frame, glyphs, { ...art.serial, text: placement.serial }, w, h, depth, field);
}

/**
 * A vehicle's plates as one sign mesh, in the frame its holders are given in; undefined when no
 * plate's serial can be set. A placement whose serial the atlas cannot set is left out.
 */
export function buildPlateMesh(
  placements: readonly PlatePlacement[],
  glyphs: GlyphAtlasSet,
): PlateMesh | undefined {
  const out = new SignBuilder();
  const ranges: Array<[number, number]> = [];
  let capHeight = Infinity,
    plateHeight = Infinity,
    count = 0;
  for (const placement of placements) {
    const start = out.positions.length / 3,
      solid = out.solid.length,
      lettered = out.letters.length;
    const cap = plate(out, placement, glyphs);
    if (cap === undefined) {
      // Take back what was built of it.
      out.positions.length = start * 3;
      out.normals.length = start * 4;
      out.uvs.length = start * 2;
      out.plate.length = start * 4;
      out.ink.length = start * 4;
      out.solid.length = solid;
      out.letters.length = lettered;
      ranges.push([0, 0]);
      continue;
    }
    ranges.push([start, out.positions.length / 3 - start]);
    capHeight = Math.min(capHeight, cap);
    plateHeight = Math.min(plateHeight, fittedSize(placement.art, placement.holder)[1]);
    count++;
  }
  const mesh = finishSignMesh(out, count, capHeight, plateHeight);
  return mesh === undefined ? undefined : { mesh, ranges };
}
