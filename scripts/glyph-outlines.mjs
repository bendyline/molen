// Glyph outlines for host-drawn lettering (molen/glyph-outlines@1): the sign faces' own curves and
// the sign pictograms as filled shapes, so a host can draw the same letters and icons the sign
// atlas holds as SVG in a page, or as polygons (a livery marking, a printed logo), with no WebGL
// and no distance-field atlas. Used by scripts/build-fonts.mjs, beside the atlas it builds.
//
// A face is one document: per character its advance and its shapes, in integer units of
// `unitsPerEm` with Y up. A shape is path data (M, L, Q, Z; SVG's implicit repeats): its first
// subpath the outer ring, counterclockwise, the rest its holes, clockwise. Filling each shape
// even-odd, or every shape of a glyph together nonzero, draws the glyph exactly. Overlapping
// contours a font left in place stay separate shapes, so neither fill cuts a hole where they meet.
//
// Letters keep the font's quadratic curves (every sign face is TrueType). Pictograms are traced
// from their distance functions (scripts/sign-icons.mjs) by marching squares and simplified to
// straight segments. Everything is plain arithmetic: the bytes are the same on every OS and CPU.

/** Units per em every face is scaled to. */
export const OUTLINE_UNITS_PER_EM = 1000;
/** Grid cells per em an icon is traced at, and how far (units) a simplified edge may stray. */
const ICON_CELLS = 384;
const ICON_TOLERANCE = 0.75;

const round = (value) => {
  const r = Math.round(value);
  return r === 0 ? 0 : r;
};

// --- Contours ---------------------------------------------------------------------------------

/**
 * A closed contour: points P0..Pn-1, and per point the control point of the quadratic from it to
 * the next (null for a straight line). The segment from the last point returns to P0.
 */
function contoursOf(commands, scale) {
  const out = [];
  let points = [],
    controls = [];
  const close = () => {
    if (points.length > 1) {
      const [x0, y0] = points[0];
      const [xn, yn] = points[points.length - 1];
      // A contour whose last segment ends on its start: that segment is the closing one.
      if (xn === x0 && yn === y0) {
        points.pop();
        controls[points.length - 1] = controls.pop();
      }
    }
    if (points.length > 2 || (points.length === 2 && controls.some(Boolean))) {
      while (controls.length < points.length) controls.push(null);
      out.push({ points, controls });
    }
    points = [];
    controls = [];
  };
  const at = (x, y) => [round(x * scale), round(y * scale)];
  for (const c of commands) {
    if (c.type === 'M') {
      close();
      points.push(at(c.x, c.y));
    } else if (c.type === 'L') {
      controls.push(null);
      points.push(at(c.x, c.y));
    } else if (c.type === 'Q') {
      controls.push(at(c.x1, c.y1));
      points.push(at(c.x, c.y));
    } else if (c.type === 'C') {
      // No sign face has cubics; were one to, its midpoint quadratic is near enough at sign sizes.
      const [ax, ay] = points[points.length - 1] ?? [0, 0];
      const [bx, by] = at(c.x, c.y);
      const [c1x, c1y] = at(c.x1, c.y1);
      const [c2x, c2y] = at(c.x2, c.y2);
      controls.push([
        round((3 * (c1x + c2x) - ax - bx) / 4),
        round((3 * (c1y + c2y) - ay - by) / 4),
      ]);
      points.push([bx, by]);
    } else if (c.type === 'Z') close();
  }
  close();
  // Drop zero-length segments a rounding left behind.
  for (const contour of out) {
    const keep = contour.points.map(([x, y], i) => {
      const [nx, ny] = contour.points[(i + 1) % contour.points.length];
      return !(x === nx && y === ny && contour.controls[i] === null);
    });
    contour.points = contour.points.filter((_, i) => keep[i]);
    contour.controls = contour.controls.filter((_, i) => keep[i]);
  }
  return out.filter((contour) => contour.points.length > 1);
}

/** The contour as a polyline, each quadratic in `steps` pieces. */
function flatten({ points, controls }, steps = 4) {
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[(i + 1) % points.length];
    out.push([ax, ay]);
    const c = controls[i];
    if (c) {
      for (let k = 1; k < steps; k++) {
        const t = k / steps,
          u = 1 - t;
        out.push([
          u * u * ax + 2 * u * t * c[0] + t * t * bx,
          u * u * ay + 2 * u * t * c[1] + t * t * by,
        ]);
      }
    }
  }
  return out;
}

/** Shoelace area, positive counterclockwise (Y up). */
function area(poly) {
  let sum = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i++)
    sum += (poly[j][0] - poly[i][0]) * (poly[j][1] + poly[i][1]);
  return sum / 2;
}

function inside(poly, x, y) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function reverse({ points, controls }) {
  const n = points.length;
  return {
    points: [points[0], ...points.slice(1).reverse()],
    controls: Array.from({ length: n }, (_, k) => controls[(n - k - 1 + n) % n]),
  };
}

/**
 * Contours grouped into shapes: each outer ring with the holes it holds. Under the nonzero rule a
 * glyph's outer rings run one way and its holes the other; the largest contour is surely outer,
 * so its direction says which is which. A hole no outer ring holds is filled under nonzero, so it
 * becomes an outer ring itself.
 */
function shapesOf(contours) {
  if (contours.length === 0) return [];
  const flat = contours.map((c) => flatten(c));
  const areas = flat.map(area);
  let largest = 0;
  for (let i = 1; i < areas.length; i++)
    if (Math.abs(areas[i]) > Math.abs(areas[largest])) largest = i;
  const outerSign = Math.sign(areas[largest]) || 1;
  const outers = [];
  const holes = [];
  for (const [i, signed] of areas.entries()) {
    if (signed === 0) continue;
    (Math.sign(signed) === outerSign ? outers : holes).push(i);
  }
  const shapes = outers.map((i) => ({ outer: i, holes: [] }));
  for (const h of holes) {
    const probe = flat[h].slice(0, 3);
    let parent = -1;
    for (const [s, shape] of shapes.entries()) {
      const poly = flat[shape.outer];
      const hits = probe.filter(([x, y]) => inside(poly, x, y)).length;
      if (hits * 2 <= probe.length) continue;
      if (parent < 0 || Math.abs(areas[shape.outer]) < Math.abs(areas[shapes[parent].outer]))
        parent = s;
    }
    if (parent >= 0) shapes[parent].holes.push(h);
    else shapes.push({ outer: h, holes: [] });
  }
  // Outer rings counterclockwise, holes clockwise.
  const oriented = (i, ccw) => (areas[i] > 0 === ccw ? contours[i] : reverse(contours[i]));
  return shapes.map((shape) => [
    oriented(shape.outer, true),
    ...shape.holes.map((h) => oriented(h, false)),
  ]);
}

// --- Path data --------------------------------------------------------------------------------

/** One shape (outer ring, then holes) as compact path data. */
function pathData(rings) {
  let out = '';
  for (const { points, controls } of rings) {
    out += `M${points[0][0]} ${points[0][1]}`;
    let mode = 'M';
    for (let i = 0; i < points.length; i++) {
      const last = i === points.length - 1;
      const [x, y] = points[(i + 1) % points.length];
      const c = controls[i];
      if (c) {
        out += `${mode === 'Q' ? ' ' : 'Q'}${c[0]} ${c[1]} ${x} ${y}`;
        mode = 'Q';
      } else if (!last) {
        out += `${mode === 'L' || mode === 'M' ? ' ' : 'L'}${x} ${y}`;
        mode = 'L';
      }
    }
    out += 'Z';
  }
  return out;
}

// --- Fonts ------------------------------------------------------------------------------------

/** One font glyph: [advance, ...shapes] in units, or undefined when the font lacks it. */
export function fontGlyphOutline(font, char) {
  const glyph = font.charToGlyph(char);
  if (glyph.index === 0 && char !== ' ') return undefined;
  const scale = OUTLINE_UNITS_PER_EM / font.unitsPerEm;
  const advance = round(glyph.advanceWidth * scale);
  const shapes = shapesOf(contoursOf(glyph.path.commands, scale));
  return [advance, ...shapes.map(pathData)];
}

// --- Icons ------------------------------------------------------------------------------------

/** Douglas–Peucker on an open polyline, keeping its ends. */
function simplifyOpen(points, tolerance) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const dx = bx - ax,
      dy = by - ay,
      dd = dx * dx + dy * dy;
    let worst = -1,
      far = tolerance * tolerance;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = points[i];
      let d;
      if (dd === 0) d = (px - ax) ** 2 + (py - ay) ** 2;
      else {
        const cross = (px - ax) * dy - (py - ay) * dx;
        d = (cross * cross) / dd;
      }
      if (d > far) {
        far = d;
        worst = i;
      }
    }
    if (worst >= 0) {
      keep[worst] = 1;
      stack.push([a, worst], [worst, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/** Douglas–Peucker on a closed ring: split at its first point and the point farthest from it. */
function simplifyRing(points, tolerance) {
  let far = 0,
    split = 0;
  const [x0, y0] = points[0];
  for (let i = 1; i < points.length; i++) {
    const d = (points[i][0] - x0) ** 2 + (points[i][1] - y0) ** 2;
    if (d > far) {
      far = d;
      split = i;
    }
  }
  if (split === 0) return points;
  const first = simplifyOpen(points.slice(0, split + 1), tolerance);
  const second = simplifyOpen([...points.slice(split), points[0]], tolerance);
  return [...first.slice(0, -1), ...second.slice(0, -1)];
}

/**
 * Trace an icon's distance function (negative inside, unit square, Y up) into rings with the
 * inside on their left: outer rings counterclockwise, holes clockwise. Marching squares on a grid
 * one cell wider than the square each way; saddles decided by the cell's center.
 */
function traceRings(shape, cells) {
  const n = cells + 2;
  const coord = (i) => (i - 1) / cells;
  const values = new Float64Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) values[j * (n + 1) + i] = shape(coord(i), coord(j));
  const v = (i, j) => values[j * (n + 1) + i];
  const crossings = new Map();
  /** Where the outline crosses a grid edge, keyed by the edge, between corners p and q. */
  const cross = (key, px, py, pv, qx, qy, qv) => {
    let point = crossings.get(key);
    if (!point) {
      const t = pv / (pv - qv);
      point = [px + (qx - px) * t, py + (qy - py) * t];
      crossings.set(key, point);
    }
    return point;
  };
  const next = new Map();
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const corners = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ];
      const vals = corners.map(([ci, cj]) => v(ci, cj));
      const ins = vals.map((value) => value < 0);
      const count = ins.filter(Boolean).length;
      if (count === 0 || count === 4) continue;
      // Edge k runs from corner k to corner k+1 (bottom, right, top, left).
      const edgeKey = (k) =>
        k === 0
          ? `h${i},${j}`
          : k === 1
            ? `v${i + 1},${j}`
            : k === 2
              ? `h${i},${j + 1}`
              : `v${i},${j}`;
      const edgePoint = (k) => {
        const [ai, aj] = corners[k];
        const [bi, bj] = corners[(k + 1) % 4];
        // Same orientation for an edge whichever cell asks: low corner first.
        const lowFirst = ai < bi || (ai === bi && aj < bj);
        const [pi, pj, qi, qj] = lowFirst ? [ai, aj, bi, bj] : [bi, bj, ai, aj];
        return cross(edgeKey(k), coord(pi), coord(pj), v(pi, pj), coord(qi), coord(qj), v(qi, qj));
      };
      const link = (from, to) =>
        next.set(edgeKey(from), { key: edgeKey(to), point: edgePoint(to), start: edgePoint(from) });
      const saddle = count === 2 && ins[0] === ins[2];
      if (saddle) {
        const centre = shape(coord(i) + 0.5 / cells, coord(j) + 0.5 / cells) < 0;
        for (let k = 0; k < 4; k++) {
          // Centre inside: cut off each outside corner; else each inside corner on its own.
          if (centre && !ins[k]) link((k + 3) % 4, k);
          if (!centre && ins[k]) link(k, (k + 3) % 4);
        }
        continue;
      }
      // One run of inside corners, s..e counterclockwise: the outline leaves by the edge after e
      // and enters by the edge before s, with the inside on its left.
      let s = 0;
      while (!(ins[s] && !ins[(s + 3) % 4])) s++;
      let e = s;
      while (ins[(e + 1) % 4]) e = (e + 1) % 4;
      link(e, (s + 3) % 4);
    }
  const rings = [];
  const seen = new Set();
  for (const startKey of next.keys()) {
    if (seen.has(startKey)) continue;
    const ring = [];
    let key = startKey;
    while (!seen.has(key)) {
      seen.add(key);
      const step = next.get(key);
      if (!step) break;
      ring.push(step.start);
      key = step.key;
    }
    if (ring.length > 2) rings.push(ring);
  }
  return rings;
}

/** One icon as `[advance, ...shapes]` (advance one em; the drawing fills its em box). */
export function iconGlyphOutline(shape, cells = ICON_CELLS, tolerance = ICON_TOLERANCE) {
  const units = OUTLINE_UNITS_PER_EM;
  const rings = traceRings(shape, cells)
    .map((ring) => {
      const scaled = ring.map(([x, y]) => [x * units, y * units]);
      const simple = simplifyRing(scaled, tolerance).map(([x, y]) => [round(x), round(y)]);
      // Rounding can repeat a point or fold a corner flat: drop both.
      const out = [];
      for (const point of simple) {
        const prev = out[out.length - 1];
        if (prev && prev[0] === point[0] && prev[1] === point[1]) continue;
        out.push(point);
      }
      while (
        out.length > 1 &&
        out[0][0] === out[out.length - 1][0] &&
        out[0][1] === out[out.length - 1][1]
      )
        out.pop();
      return out;
    })
    .filter((ring) => ring.length > 2 && area(ring) !== 0);
  const contours = rings.map((points) => ({ points, controls: points.map(() => null) }));
  // Traced rings already have the inside on their left; group holes into the rings that hold them.
  const outers = contours.filter((c) => area(c.points) > 0);
  const holes = contours.filter((c) => area(c.points) < 0);
  const shapes = outers.map((outer) => ({ outer, holes: [] }));
  for (const hole of holes) {
    const [x, y] = hole.points[0];
    let parent;
    for (const shape of shapes)
      if (
        inside(shape.outer.points, x, y) &&
        (!parent || Math.abs(area(shape.outer.points)) < Math.abs(area(parent.outer.points)))
      )
        parent = shape;
    parent?.holes.push(hole);
  }
  return [units, ...shapes.map((s) => pathData([s.outer, ...s.holes]))];
}

// --- Documents --------------------------------------------------------------------------------

/**
 * Build the outline documents.
 *
 * faces: [{ id, font (opentype.Font), family, weight, style?, characters, kerning? (characters
 * whose pairs keep their kerning) }], or for the pictograms [{ id, family, weight, drawings:
 * [{ char, shape }] }] with `shape` a distance function of the unit square. `pathPrefix` names the
 * face documents (`${pathPrefix}.${faceId}.json`), relative to the index.
 * Returns { index, faces: [{ path, doc }] }.
 */
export function buildGlyphOutlines({ id, faces, defaultFace, roles, icons, pathPrefix }) {
  const units = OUTLINE_UNITS_PER_EM;
  const index = {
    format: 'molen/glyph-outlines@1',
    id,
    unitsPerEm: units,
    defaultFace,
    faces: {},
    ...(roles ? { roles } : {}),
    ...(icons ? { icons } : {}),
  };
  const docs = [];
  for (const spec of faces) {
    const path = `${pathPrefix}.${spec.id}.json`;
    const glyphs = {};
    const kerning = {};
    let metrics;
    if (spec.drawings !== undefined) {
      glyphs[' '] = [units / 2];
      for (const { char, shape } of spec.drawings) glyphs[char] = iconGlyphOutline(shape);
      metrics = {
        ascent: units,
        descent: 0,
        lineHeight: round(1.2 * units),
        capHeight: units,
        xHeight: units,
      };
    } else {
      const { font } = spec;
      const scale = units / font.unitsPerEm;
      const hhea = font.tables.hhea;
      const os2 = font.tables.os2;
      const capGlyph = font.charToGlyph('H');
      const xGlyph = font.charToGlyph('x');
      metrics = {
        ascent: round(hhea.ascender * scale),
        descent: round(hhea.descender * scale),
        lineHeight: round((hhea.ascender - hhea.descender + hhea.lineGap) * scale),
        capHeight: round(
          capGlyph.index > 0
            ? capGlyph.getBoundingBox().y2 * scale
            : (os2?.sCapHeight ?? 0.7 * font.unitsPerEm) * scale,
        ),
        xHeight: round(
          xGlyph.index > 0
            ? xGlyph.getBoundingBox().y2 * scale
            : (os2?.sxHeight ?? 0.5 * font.unitsPerEm) * scale,
        ),
      };
      const chars = Array.from(new Set(Array.from(spec.characters)));
      for (const char of chars) {
        const outline = fontGlyphOutline(font, char);
        if (outline) glyphs[char] = outline;
      }
      if (spec.kerning) {
        // The atlas's pairs and threshold, so lettering drawn either way sets alike.
        const pairs = Array.from(spec.kerning).filter((char) => font.charToGlyph(char).index > 0);
        for (const left of pairs)
          for (const right of pairs) {
            const amount = font.getKerningValue(font.charToGlyph(left), font.charToGlyph(right));
            if (Math.abs(amount / font.unitsPerEm) >= 0.005)
              kerning[left + right] = round(amount * scale);
          }
      }
    }
    const sorted = Object.fromEntries(
      Object.entries(glyphs).sort((a, b) => a[0].codePointAt(0) - b[0].codePointAt(0)),
    );
    docs.push({
      path,
      doc: {
        format: 'molen/glyph-outline-face@1',
        id: spec.id,
        unitsPerEm: units,
        glyphs: sorted,
        ...(Object.keys(kerning).length > 0 ? { kerning } : {}),
      },
    });
    index.faces[spec.id] = {
      family: spec.family,
      weight: spec.weight,
      style: spec.style ?? 'normal',
      ...metrics,
      path,
      glyphs: Object.keys(sorted).length,
    };
  }
  return { index, faces: docs };
}
