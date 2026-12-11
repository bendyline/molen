/**
 * Free-standing signs (`BoardRequest`): a panel with a face each way on a mast, two legs, a
 * plinth or a low frame, standing on the ground, or a thin one-faced panel with no structure for
 * a wall (`wall`). Built into a sign mesh of their own, solid faces
 * first and letters after them, like the storefront signs, and drawn with the same material; a
 * mesh apart, so a far board keeps its letters where small storefront names have dropped theirs.
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import type { GlyphAtlasSet } from '@bendyline/molen-materials/text';
import {
  BAND_PROUD,
  boardSides,
  compose,
  type Frame,
  face,
  finishSignMesh,
  frameOf,
  iconQuad,
  LETTER_PROUD,
  letters,
  linear,
  lineFrame,
  type Rgb,
  SignBuilder,
  type SignMeshBuffers,
  shade,
} from './sign-mesh';
import {
  BOARD_GLOW,
  boardLight,
  SIGN_DARK,
  signGlowByte,
  signHash,
  signInkByte,
} from './sign-night';
import { triangulatePolygon } from './triangulate';
import type { BoardFace, BoardGraphic, BoardRequest, HeightSampler } from './types';

/**
 * Panel depth by mount: a deep box on a mast, thinner on legs, a slab on a plinth, a frame, a
 * plate on a wall.
 */
const DEPTH: Record<BoardRequest['mount'], number> = {
  pole: 0.7,
  posts: 0.36,
  pylon: 0.5,
  stand: 0.12,
  wall: 0.06,
};
/** Shares of the panel's height: the accent band over it, the strip at its foot, the margins. */
const ACCENT = 0.12;
const FOOT = 0.2;
const MARGIN_X = 0.09;
const MARGIN_Y = 0.12;
/** A pylon's head panel takes this share of its height; its tenant rows share the rest. */
const PYLON_HEAD = 0.4;
/**
 * A host picture's shapes stand on the panel like bands; where one overlaps an earlier shape of
 * another color it stands this much prouder (meters), at most GRAPHIC_LAYERS steps.
 */
const GRAPHIC_LAYER = 0.003;
const GRAPHIC_LAYERS = 6;

/**
 * A host picture fitted (never stretched) into `maxW` × `maxH` centred on (0, `middle`), at
 * `depth`: each shape triangulated with its holes, in its own color. Shapes that cannot be
 * triangulated (a ring that crosses itself) are left out.
 */
function graphicContent(
  out: SignBuilder,
  frame: Frame,
  graphic: BoardGraphic,
  maxW: number,
  maxH: number,
  middle: number,
  depth: number,
): void {
  const gw = Math.min(maxW, maxH * graphic.aspect);
  const gh = gw / graphic.aspect;
  if (!(gw > 0) || !(gh > 0)) return;
  const x0 = -gw / 2,
    y0 = middle - gh / 2;
  // Paint order without z-fighting: a shape over an earlier one of another color steps forward.
  const boxes: [number, number, number, number][] = [];
  const layers: number[] = [];
  graphic.shapes.forEach((shape, i) => {
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const [x, y] of shape.points) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
    let layer = 0;
    for (let j = 0; j < i; j++) {
      const b = boxes[j] as [number, number, number, number];
      if (b[0] > maxX || b[2] < minX || b[1] > maxY || b[3] < minY) continue;
      const step =
        (graphic.shapes[j]?.color ?? '').toLowerCase() === shape.color.toLowerCase() ? 0 : 1;
      layer = Math.max(layer, (layers[j] as number) + step);
    }
    layer = Math.min(layer, GRAPHIC_LAYERS);
    boxes.push([minX, minY, maxX, maxY]);
    layers.push(layer);
    const triangulated = triangulatePolygon(shape.points, shape.holes ?? []);
    if (triangulated === undefined) return;
    const { vertices } = triangulated;
    const indices: number[] = [];
    for (let k = 0; k + 2 < triangulated.indices.length; k += 3) {
      const a = triangulated.indices[k] as number,
        b = triangulated.indices[k + 1] as number,
        c = triangulated.indices[k + 2] as number;
      const [ax, ay] = vertices[a] as [number, number];
      const [bx, by] = vertices[b] as [number, number];
      const [cx, cy] = vertices[c] as [number, number];
      // Counterclockwise in (side, up): the way the face looks.
      if ((bx - ax) * (cy - ay) - (by - ay) * (cx - ax) >= 0) indices.push(a, b, c);
      else indices.push(a, c, b);
    }
    const z = depth + layer * GRAPHIC_LAYER;
    out.triangles(
      vertices.map(([x, y]) => frame.at(x0 + x * gw, y0 + y * gh, z)),
      indices,
      frame.out,
      linear(shape.color),
    );
  });
}

/** A box from (x0, y0, z0) to (x1, y1, z1) in a frame's axes: its four sides and its top. */
function prism(
  out: SignBuilder,
  frame: Frame,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  color: Rgb,
): void {
  const { at, right } = frame;
  const back: [number, number, number] = [-frame.out[0], 0, -frame.out[2]];
  const left: [number, number, number] = [-right[0], 0, -right[2]];
  const quads: [number[][], readonly number[]][] = [
    [[at(x0, y0, z1), at(x1, y0, z1), at(x1, y1, z1), at(x0, y1, z1)], frame.out],
    [[at(x1, y0, z0), at(x0, y0, z0), at(x0, y1, z0), at(x1, y1, z0)], back],
    [[at(x1, y0, z1), at(x1, y0, z0), at(x1, y1, z0), at(x1, y1, z1)], right],
    [[at(x0, y0, z0), at(x0, y0, z1), at(x0, y1, z1), at(x0, y1, z0)], left],
    [
      [at(x0, y1, z1), at(x1, y1, z1), at(x1, y1, z0), at(x0, y1, z0)],
      [0, 1, 0],
    ],
  ];
  for (const [corners, normal] of quads) out.quad(corners, normal, color, color, undefined, false);
}

/**
 * One face's content on a panel from `bottom` to `top` (half width `w`) at `depth`: its accent
 * band, its foot strip and lettering, or its picture. Returns the headline's cap height.
 */
function faceContent(
  out: SignBuilder,
  frame: Frame,
  glyphs: GlyphAtlasSet,
  content: BoardFace,
  w: number,
  bottom: number,
  top: number,
  depth: number,
): number | undefined {
  const h = top - bottom;
  const plate = linear(content.plate);
  const ink = linear(content.ink);
  face(out, frame, -w, bottom, w, top, depth, plate);
  let low = bottom,
    high = top;
  if (content.accent !== undefined) {
    face(out, frame, -w, top - ACCENT * h, w, top, depth + BAND_PROUD, linear(content.accent));
    high -= ACCENT * h;
  }
  if (content.foot !== undefined) {
    const strip = FOOT * h;
    face(out, frame, -w, bottom, w, bottom + strip, depth + BAND_PROUD, linear(content.foot.plate));
    const set = glyphs.layout(content.foot.text, {
      ...(content.foot.font !== undefined ? { font: content.foot.font } : {}),
      maxWidth: 2 * w * (1 - 2 * MARGIN_X),
      maxHeight: strip * 0.6,
    });
    if (set !== undefined)
      letters(
        out,
        frame,
        set,
        0,
        bottom + strip / 2,
        depth + LETTER_PROUD,
        linear(content.foot.plate),
        linear(content.foot.ink),
      );
    low += strip;
  }
  const room = high - low;
  const middle = (high + low) / 2;
  if (content.graphic !== undefined) {
    graphicContent(
      out,
      frame,
      content.graphic,
      2 * w * (1 - 2 * MARGIN_X),
      room * (1 - 2 * MARGIN_Y),
      middle,
      depth + BAND_PROUD,
    );
    return undefined;
  }
  if (content.art !== undefined && glyphs.icon(content.art) !== undefined) {
    const size = Math.min(room * (1 - 2 * MARGIN_Y), w);
    iconQuad(
      out,
      frame,
      glyphs,
      content.art,
      -size / 2,
      middle - size / 2,
      size,
      depth + LETTER_PROUD,
      plate,
      ink,
    );
    return undefined;
  }
  if (content.text === undefined) return undefined;
  const composed = compose(
    {
      text: content.text,
      ...(content.font !== undefined ? { font: content.font } : {}),
      ...(content.letterSpacing !== undefined ? { letterSpacing: content.letterSpacing } : {}),
      ...(content.second !== undefined ? { second: content.second } : {}),
      ...(content.icon !== undefined ? { icon: content.icon } : {}),
    },
    glyphs,
    2 * w * (1 - 2 * MARGIN_X),
    room * (1 - 2 * MARGIN_Y),
    ink,
  );
  if (composed === undefined) return undefined;
  for (const rule of composed.rules)
    face(
      out,
      frame,
      rule.x0,
      middle + rule.y - rule.line / 2,
      rule.x1,
      middle + rule.y + rule.line / 2,
      depth + BAND_PROUD,
      ink,
    );
  for (const item of composed.icons)
    if (content.icon !== undefined)
      iconQuad(
        out,
        frame,
        glyphs,
        content.icon.name,
        item.x,
        middle + item.y,
        item.size,
        depth + LETTER_PROUD,
        plate,
        item.color,
      );
  for (const block of composed.blocks)
    letters(
      out,
      frame,
      block.layout,
      block.x,
      middle + block.y,
      depth + LETTER_PROUD,
      plate,
      block.ink,
    );
  return composed.capHeight;
}

/**
 * Build the batch's free-standing signs, in identity order, each standing on `ground`. Past
 * `maxBoards`, boards are dropped. Undefined when there are none.
 */
export function buildBoardMesh(
  boards: readonly BoardRequest[],
  glyphs: GlyphAtlasSet,
  ground: HeightSampler,
  maxBoards: number,
): SignMeshBuffers | undefined {
  const out = new SignBuilder();
  let count = 0,
    capHeight = Infinity,
    plateHeight = Infinity;
  const seen = new Set<string>();
  // Identity order, and where two share one, the same one wins whatever order they came in.
  for (const board of [...boards].sort(
    (a, b) =>
      (a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0) ||
      a.at[0] - b.at[0] ||
      a.at[1] - b.at[1] ||
      a.yaw - b.yaw,
  )) {
    if (count >= maxBoards) break;
    if (seen.has(board.identity) || !(board.width > 0) || !(board.height > 0)) continue;
    seen.add(board.identity);
    count++;
    out.mark();
    // Its faces light as the board does; its edges and structure stay dark.
    const light = boardLight(board.mount, board.light);
    const glow = signGlowByte(BOARD_GLOW[light]);
    out.night = {
      face: glow,
      letters: glow,
      hours: 0,
      seed: (signHash(`${board.identity}:seed`) >>> 8) & 0x7f,
    };
    const slides = light === 'screen' ? [board.faces[0], ...(board.slides ?? [])] : [];
    const w = board.width / 2;
    const depth = DEPTH[board.mount];
    const frameColor = linear(board.frame);
    const dark = shade(frameColor, 0.7);
    const rx = dmath.cos(board.yaw),
      rz = -dmath.sin(board.yaw);
    // Where the structure meets the ground: its feet, and the highest and lowest of them.
    const legs =
      board.mount === 'pole' || board.mount === 'wall'
        ? [0]
        : board.mount === 'pylon'
          ? [-w, 0, w]
          : [-(w - Math.min(0.1 + w * 0.36, w * 0.5)), w - Math.min(0.1 + w * 0.36, w * 0.5)];
    const heights = legs.map((x) =>
      ground.sampleHeight(board.at[0] + rx * x, board.at[1] + rz * x),
    );
    const foot = Math.min(...heights),
      rise = Math.max(...heights) - foot;
    const bottom = rise + board.clearance;
    const frame = frameOf(board.at[0], foot, board.at[1], board.yaw);
    // The panel: a box with a face each way and the structure's color round its edges.
    const top = bottom + board.height;
    out.dark(() => {
      boardSides(
        out,
        frameOf(board.at[0], foot + (bottom + top) / 2, board.at[1], board.yaw),
        w,
        board.height / 2,
        -depth / 2,
        depth / 2,
        frameColor,
      );
      // The structure under the panel; a wall board has none (the wall holds it).
      if (board.mount === 'pole') {
        const mast = Math.min(0.6, 0.18 + board.width * 0.025);
        prism(out, frame, -mast / 2, mast / 2, -0.4, bottom, -mast / 2, mast / 2, dark);
        // A walkway along the panel's foot.
        prism(out, frame, -w, w, bottom - 0.12, bottom, depth / 2, depth / 2 + 0.8, dark);
      } else if (board.mount === 'pylon') {
        prism(out, frame, -w * 1.06, w * 1.06, -0.4, bottom, -depth * 0.7, depth * 0.7, frameColor);
        prism(
          out,
          frame,
          -w * 1.06,
          w * 1.06,
          top,
          top + 0.18,
          -depth * 0.7,
          depth * 0.7,
          frameColor,
        );
      } else if (board.mount !== 'wall') {
        const post = board.mount === 'posts' ? 0.24 : 0.08;
        for (const x of legs)
          prism(
            out,
            frame,
            x - post / 2,
            x + post / 2,
            -0.4,
            board.mount === 'posts' ? bottom + board.height * 0.3 : bottom + 0.1,
            -post / 2,
            post / 2,
            dark,
          );
      }
    });
    plateHeight = Math.min(plateHeight, board.height);
    // A wall board's back is against the wall: only its first face is drawn.
    for (const side of board.mount === 'wall' ? [0] : [0, 1]) {
      const content = board.faces[side] ?? board.faces[0];
      // Each face in its own frame, the second turned to look the other way.
      const facing = frameOf(board.at[0], foot, board.at[1], board.yaw + side * Math.PI);
      const border = Math.min(0.12, board.height * 0.04);
      const rows = board.mount === 'pylon' ? (board.rows ?? []) : [];
      const headBottom = rows.length > 0 ? top - board.height * PYLON_HEAD : bottom;
      // A screen shows its slides in turn, each in the same place: the material draws one.
      const shown = slides.length > 1 ? slides : [content];
      let cap: number | undefined;
      shown.forEach((slide, index) => {
        out.night.hours = signInkByte(0, index, shown.length);
        const set = faceContent(
          out,
          facing,
          glyphs,
          slide,
          w - border,
          headBottom + border,
          top - border,
          depth / 2,
        );
        if (set !== undefined) cap = Math.min(cap ?? Infinity, set);
      });
      out.night.hours = 0;
      if (cap !== undefined) capHeight = Math.min(capHeight, cap);
      const step = rows.length > 0 ? (headBottom - bottom - border) / rows.length : 0;
      rows.forEach((row, i) => {
        const rowTop = headBottom - i * step;
        faceContent(
          out,
          facing,
          glyphs,
          row,
          w - border,
          rowTop - step + border / 2,
          rowTop - border / 2,
          depth / 2,
        );
      });
      out.dark(() =>
        lineFrame(
          out,
          frameOf(board.at[0], foot + (bottom + top) / 2, board.at[1], board.yaw + side * Math.PI),
          w,
          board.height / 2,
          border,
          depth / 2 + BAND_PROUD / 2,
          frameColor,
        ),
      );
    }
  }
  out.night = { ...SIGN_DARK };
  // Boards whose faces carry no letters switch on their panels alone.
  return finishSignMesh(
    out,
    count,
    Number.isFinite(capHeight) ? capHeight : plateHeight,
    Number.isFinite(plateHeight) ? plateHeight : 1,
  );
}
