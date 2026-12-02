// Pictograms for storefront signs: a burger beside "Burgers", a cup beside "Coffee". Each is
// Molen's own drawing, written as a signed distance function built from a few primitives, so the
// sign glyph atlas (scripts/build-fonts.mjs) samples it straight into a distance field: no outline
// tracing, no overlapping-contour seams, and plain arithmetic that gives the same bytes on every
// OS and CPU. Preview them with `node scripts/sign-sheet.mjs --icons`.
//
// An icon is drawn in the unit square, X right and Y up, and reads as a bold filled silhouette
// with cut-out detail: keep its ink inside 0.06..0.94, strokes and gaps at least 0.05 wide (the
// atlas holds 48 texels to the em), and its weight centered on (0.5, 0.5).
//
// Distances are negative inside. Unions and cuts by min/max keep the outline exact, which is all
// a renderer reads; depths far from the outline are bounds, not exact.

const { sqrt, abs, min, max } = Math;
const len = (x, y) => sqrt(x * x + y * y);
const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
/** Sines and cosines only place points, rounded so the last bit of a libm never reaches a byte. */
const snap = (value) => Math.round(value * 1e6) / 1e6;
const cosd = (deg) => snap(Math.cos((deg * Math.PI) / 180));
const sind = (deg) => snap(Math.sin((deg * Math.PI) / 180));

// --- Primitives -------------------------------------------------------------------------------

export const circle = (cx, cy, r) => (x, y) => len(x - cx, y - cy) - r;

/** Ellipse; the outline is exact and the distance close to it nearly so. */
export const ellipse = (cx, cy, rx, ry) => (x, y) => {
  const px = x - cx,
    py = y - cy;
  const k0 = len(px / rx, py / ry);
  const k1 = len(px / (rx * rx), py / (ry * ry));
  return k1 === 0 ? -min(rx, ry) : (k0 * (k0 - 1)) / k1;
};

/**
 * Box by center and half extents; `r` rounds the corners, one radius or
 * `[topLeft, topRight, bottomRight, bottomLeft]`.
 */
export const box = (cx, cy, hw, hh, r = 0) => {
  const [tl, tr, br, bl] = typeof r === 'number' ? [r, r, r, r] : r;
  return (x, y) => {
    const px = x - cx,
      py = y - cy;
    const radius = px > 0 ? (py > 0 ? tr : br) : py > 0 ? tl : bl;
    const qx = abs(px) - hw + radius,
      qy = abs(py) - hh + radius;
    return min(max(qx, qy), 0) + len(max(qx, 0), max(qy, 0)) - radius;
  };
};

/** Box by its edges. */
export const rect = (x0, y0, x1, y1, r = 0) =>
  box((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, r);

/** A line with round ends, `w` wide. */
export const seg = (ax, ay, bx, by, w) => {
  const ex = bx - ax,
    ey = by - ay,
    ee = ex * ex + ey * ey;
  return (x, y) => {
    const px = x - ax,
      py = y - ay;
    const t = ee === 0 ? 0 : clamp01((px * ex + py * ey) / ee);
    return len(px - ex * t, py - ey * t) - w / 2;
  };
};

/** Filled polygon from its corners (either winding); `r` rounds it outward. */
export const poly = (points, r = 0) => {
  const n = points.length;
  return (x, y) => {
    const [x0, y0] = points[0];
    let d = (x - x0) * (x - x0) + (y - y0) * (y - y0),
      sign = 1;
    for (let i = 0, j = n - 1; i < n; j = i, i++) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      const ex = xj - xi,
        ey = yj - yi;
      const wx = x - xi,
        wy = y - yi;
      const t = clamp01((wx * ex + wy * ey) / (ex * ex + ey * ey));
      const bx = wx - ex * t,
        by = wy - ey * t;
      d = min(d, bx * bx + by * by);
      const a = y >= yi,
        b = y < yj,
        c = ex * wy > ey * wx;
      if ((a && b && c) || (!a && !b && !c)) sign = -sign;
    }
    return sign * sqrt(d) - r;
  };
};

/** A polyline with round joins and ends, `w` wide; `closed` joins the last point to the first. */
export const stroke = (points, w, closed = false) => {
  const parts = [];
  for (let i = 1; i < points.length; i++)
    parts.push(seg(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1], w));
  if (closed) {
    const a = points[points.length - 1],
      b = points[0];
    parts.push(seg(a[0], a[1], b[0], b[1], w));
  }
  return union(...parts);
};

/** Points along a circular arc from `a0` to `a1` degrees (counterclockwise from +X). */
export const arcPoints = (cx, cy, r, a0, a1, n = 12) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [snap(cx + r * cosd(a)), snap(cy + r * sind(a))];
  });

/** An arc drawn as a stroke `w` wide. */
export const arc = (cx, cy, r, a0, a1, w, n = 12) => stroke(arcPoints(cx, cy, r, a0, a1, n), w);

/** A line along a radius of (cx, cy), from `r0` to `r1` out at `deg` degrees. */
export const ray = (cx, cy, r0, r1, deg, w) =>
  seg(
    snap(cx + r0 * cosd(deg)),
    snap(cy + r0 * sind(deg)),
    snap(cx + r1 * cosd(deg)),
    snap(cy + r1 * sind(deg)),
    w,
  );

/** A short line `length` long centered on (cx, cy), lying at `deg` degrees. */
export const dash = (cx, cy, length, deg, w) =>
  seg(
    snap(cx - (length / 2) * cosd(deg)),
    snap(cy - (length / 2) * sind(deg)),
    snap(cx + (length / 2) * cosd(deg)),
    snap(cy + (length / 2) * sind(deg)),
    w,
  );

/**
 * A closed polygon's corners rounded by corner cutting, `rounds` times over (each doubles its
 * points). A corner listed twice stays sharp.
 */
export const smooth = (points, rounds = 2) => {
  let out = points;
  for (let k = 0; k < rounds; k++) {
    const next = [];
    for (let i = 0; i < out.length; i++) {
      const [ax, ay] = out[i];
      const [bx, by] = out[(i + 1) % out.length];
      if (ax === bx && ay === by) next.push([ax, ay]);
      else
        next.push(
          [0.75 * ax + 0.25 * bx, 0.75 * ay + 0.25 * by],
          [0.25 * ax + 0.75 * bx, 0.25 * ay + 0.75 * by],
        );
    }
    out = next;
  }
  return out.filter(([x, y], i) => {
    const [px, py] = out[(i + out.length - 1) % out.length];
    return x !== px || y !== py;
  });
};

/** A circular sector (pie slice) from `a0` to `a1` degrees. */
export const sector = (cx, cy, r, a0, a1, n = 16) =>
  poly([[cx, cy], ...arcPoints(cx, cy, r, a0, a1, n)]);

/** Half planes: everything below, above, left or right of a line. */
export const below = (y0) => (_x, y) => y - y0;
export const above = (y0) => (_x, y) => y0 - y;
export const leftOf = (x0) => (x, _y) => x - x0;
export const rightOf = (x0) => (x, _y) => x0 - x;

/** A five-pointed (or `n`-pointed) star. */
export const star = (cx, cy, outer, inner, n = 5, turn = 90) =>
  poly(
    Array.from({ length: 2 * n }, (_, i) => {
      const a = turn + (i * 180) / n;
      const r = i % 2 === 0 ? outer : inner;
      return [snap(cx + r * cosd(a)), snap(cy + r * sind(a))];
    }),
  );

// --- Combinators ------------------------------------------------------------------------------

export const union =
  (...shapes) =>
  (x, y) => {
    let d = Infinity;
    for (const shape of shapes) d = min(d, shape(x, y));
    return d;
  };
/** The first shape with every other one cut out of it. */
export const cut =
  (shape, ...holes) =>
  (x, y) => {
    let d = shape(x, y);
    for (const hole of holes) d = max(d, -hole(x, y));
    return d;
  };
export const both =
  (...shapes) =>
  (x, y) => {
    let d = -Infinity;
    for (const shape of shapes) d = max(d, shape(x, y));
    return d;
  };
/** Swell (or, negative, shrink) a shape by `r`, rounding its corners. */
export const grow = (shape, r) => (x, y) => shape(x, y) - r;
/** The outline of a shape as a line `w` wide, centered on its edge. */
export const outline = (shape, w) => (x, y) => abs(shape(x, y)) - w / 2;
export const move = (shape, dx, dy) => (x, y) => shape(x - dx, y - dy);
/** Turn a shape `deg` counterclockwise about (cx, cy). */
export const turn = (shape, deg, cx = 0.5, cy = 0.5) => {
  const c = cosd(deg),
    s = sind(deg);
  return (x, y) => {
    const px = x - cx,
      py = y - cy;
    return shape(cx + px * c + py * s, cy - px * s + py * c);
  };
};
export const scale =
  (shape, k, cx = 0.5, cy = 0.5) =>
  (x, y) =>
    shape(cx + (x - cx) / k, cy + (y - cy) / k) * k;
/** Mirror the half right of `cx` onto the left. */
export const mirror =
  (shape, cx = 0.5) =>
  (x, y) =>
    shape(cx + abs(x - cx), y);
/** A shape flipped left to right about `cx`. */
export const flip =
  (shape, cx = 0.5) =>
  (x, y) =>
    shape(2 * cx - x, y);
/** Copies of a shape turned about (cx, cy), `n` to the full circle. */
export const spin = (shape, n, cx = 0.5, cy = 0.5) =>
  union(...Array.from({ length: n }, (_, i) => turn(shape, (360 * i) / n, cx, cy)));

// --- Icons ------------------------------------------------------------------------------------

/**
 * The icons, by the name sign looks ask for them with. Order is the atlas's: append new ones, so
 * the code points of those already there do not move.
 */
export const SIGN_ICONS = {
  // Bun, patty and bun, with a cheese corner and seeds.
  burger: cut(
    union(
      both(rect(0.08, 0.56, 0.92, 0.9, [0.3, 0.3, 0.03, 0.03]), above(0.56)),
      rect(0.06, 0.4, 0.94, 0.5, 0.05),
      poly([
        [0.3, 0.41],
        [0.52, 0.41],
        [0.41, 0.3],
      ]),
      rect(0.08, 0.1, 0.92, 0.34, [0.03, 0.03, 0.12, 0.12]),
    ),
    turn(ellipse(0.34, 0.76, 0.045, 0.024), 25, 0.34, 0.76),
    turn(ellipse(0.52, 0.8, 0.045, 0.024), -10, 0.52, 0.8),
    turn(ellipse(0.68, 0.73, 0.045, 0.024), -30, 0.68, 0.73),
  ),
  // A slice, crust at the top, three toppings.
  pizza: cut(
    union(grow(sector(0.5, 0.08, 0.64, 64, 116), 0.02), arc(0.5, 0.08, 0.77, 62, 118, 0.12)),
    circle(0.41, 0.56, 0.055),
    circle(0.59, 0.5, 0.055),
    circle(0.5, 0.33, 0.05),
  ),
  // A cup on its saucer, steam above.
  cup: union(
    rect(0.2, 0.2, 0.7, 0.58, [0.02, 0.02, 0.2, 0.2]),
    cut(both(outline(circle(0.72, 0.42, 0.11), 0.06), rightOf(0.7))),
    rect(0.1, 0.08, 0.8, 0.14, 0.03),
    stroke(
      [
        [0.35, 0.68],
        [0.31, 0.76],
        [0.37, 0.84],
        [0.33, 0.92],
      ],
      0.05,
    ),
    stroke(
      [
        [0.55, 0.68],
        [0.51, 0.76],
        [0.57, 0.84],
        [0.53, 0.92],
      ],
      0.05,
    ),
  ),
  // Fork and knife.
  cutlery: union(
    // Fork: three tines into a neck, then the handle.
    cut(
      rect(0.2, 0.52, 0.44, 0.94, [0.03, 0.03, 0.1, 0.1]),
      rect(0.265, 0.66, 0.295, 1),
      rect(0.345, 0.66, 0.375, 1),
    ),
    rect(0.285, 0.06, 0.355, 0.56, 0.035),
    // Knife: blade with a curved edge, then the handle.
    both(rect(0.58, 0.44, 0.76, 0.94, [0.16, 0.02, 0.02, 0.02]), above(0.44)),
    rect(0.665, 0.06, 0.745, 0.5, 0.035),
  ),
  // An open book.
  book: cut(
    mirror(
      union(
        poly(
          [
            [0.5, 0.2],
            [0.5, 0.78],
            [0.62, 0.84],
            [0.9, 0.84],
            [0.9, 0.26],
            [0.62, 0.26],
          ],
          0.02,
        ),
      ),
    ),
    rect(0.485, 0.16, 0.515, 0.9),
    mirror(
      union(
        seg(0.62, 0.68, 0.8, 0.68, 0.045),
        seg(0.62, 0.55, 0.8, 0.55, 0.045),
        seg(0.62, 0.42, 0.8, 0.42, 0.045),
      ),
    ),
  ),
  // A plain cross: pharmacies and clinics.
  cross: union(rect(0.36, 0.1, 0.64, 0.9, 0.03), rect(0.1, 0.36, 0.9, 0.64, 0.03)),
  // A loaf, scored three times.
  bread: cut(
    rect(0.07, 0.24, 0.93, 0.76, [0.28, 0.28, 0.07, 0.07]),
    seg(0.27, 0.5, 0.34, 0.66, 0.055),
    seg(0.465, 0.5, 0.535, 0.66, 0.055),
    seg(0.66, 0.5, 0.73, 0.66, 0.055),
  ),
  // A crescent, horns down, in five rolled sections.
  croissant: cut(
    circle(0.5, 0.43, 0.42),
    circle(0.5, 0.19, 0.3),
    ...[38, 70, 110, 142].map((deg) => ray(0.5, 0.19, 0.25, 0.75, deg, 0.05)),
  ),
  // Piped frosting with a cherry, in a pleated case.
  cupcake: union(
    rect(0.14, 0.47, 0.86, 0.63, 0.08),
    rect(0.24, 0.6, 0.76, 0.76, 0.08),
    rect(0.36, 0.73, 0.64, 0.88, 0.075),
    circle(0.5, 0.89, 0.045),
    cut(
      poly(
        [
          [0.22, 0.4],
          [0.78, 0.4],
          [0.69, 0.08],
          [0.31, 0.08],
        ],
        0.02,
      ),
      seg(0.39, 0.12, 0.36, 0.36, 0.05),
      seg(0.5, 0.12, 0.5, 0.36, 0.05),
      seg(0.61, 0.12, 0.64, 0.36, 0.05),
    ),
  ),
  // A ring with sprinkles.
  donut: cut(
    circle(0.5, 0.5, 0.42),
    circle(0.5, 0.5, 0.14),
    dash(0.77, 0.57, 0.08, 60, 0.05),
    dash(0.57, 0.77, 0.08, -30, 0.05),
    dash(0.3, 0.7, 0.08, 20, 0.05),
    dash(0.23, 0.43, 0.08, 100, 0.05),
    dash(0.43, 0.23, 0.08, -60, 0.05),
    dash(0.7, 0.3, 0.08, 40, 0.05),
  ),
  // A scoop on a waffle cone.
  cone: union(
    circle(0.5, 0.7, 0.23),
    rect(0.23, 0.53, 0.77, 0.64, 0.055),
    cut(
      poly(
        [
          [0.31, 0.46],
          [0.69, 0.46],
          [0.5, 0.085],
        ],
        0.02,
      ),
      seg(0.4, 0.41, 0.5, 0.28, 0.05),
      seg(0.6, 0.41, 0.5, 0.28, 0.05),
    ),
  ),
  // A folded shell with its filling showing over the top.
  taco: union(
    both(circle(0.5, 0.22, 0.4), above(0.22)),
    cut(
      union(...arcPoints(0.5, 0.22, 0.46, 42, 138, 5).map(([x, y]) => circle(x, y, 0.095))),
      circle(0.5, 0.22, 0.45),
    ),
  ),
  // A footed bowl with chopsticks and a wisp of steam.
  bowl: union(
    both(circle(0.5, 0.5, 0.42), below(0.5)),
    rect(0.06, 0.46, 0.94, 0.54, 0.03),
    rect(0.36, 0.06, 0.64, 0.14, 0.02),
    seg(0.46, 0.56, 0.72, 0.91, 0.05),
    seg(0.6, 0.56, 0.88, 0.88, 0.05),
    stroke(
      [
        [0.26, 0.62],
        [0.22, 0.7],
        [0.28, 0.78],
        [0.24, 0.86],
      ],
      0.05,
    ),
  ),
  // A fish swimming left: eye, gill, fin and tail.
  fish: cut(
    union(
      ellipse(0.42, 0.5, 0.34, 0.21),
      poly(
        [
          [0.66, 0.5],
          [0.93, 0.74],
          [0.86, 0.5],
          [0.93, 0.26],
        ],
        0.01,
      ),
      poly([
        [0.34, 0.68],
        [0.56, 0.64],
        [0.5, 0.8],
      ]),
    ),
    circle(0.24, 0.56, 0.035),
    arc(0.2, 0.5, 0.2, -48, 48, 0.045, 8),
  ),
  // A chicken leg, bone down to the left.
  drumstick: turn(
    union(
      cut(
        union(
          circle(0.64, 0.5, 0.25),
          poly([
            [0.58, 0.74],
            [0.34, 0.56],
            [0.34, 0.44],
            [0.58, 0.26],
          ]),
        ),
        arc(0.64, 0.5, 0.15, 5, 75, 0.05, 6),
      ),
      rect(0.14, 0.455, 0.4, 0.545),
      circle(0.13, 0.565, 0.075),
      circle(0.13, 0.435, 0.075),
    ),
    45,
  ),
  // A sausage in a split bun, seen from above, with a line of mustard.
  hotdog: turn(
    union(
      cut(
        both(seg(0.32, 0.5, 0.68, 0.5, 0.56), rect(0.13, 0, 0.87, 1)),
        grow(seg(0.15, 0.5, 0.85, 0.5, 0.2), 0.05),
      ),
      cut(
        seg(0.15, 0.5, 0.85, 0.5, 0.2),
        stroke(
          [
            [0.2, 0.475],
            [0.32, 0.525],
            [0.44, 0.475],
            [0.56, 0.525],
            [0.68, 0.475],
            [0.8, 0.525],
          ],
          0.05,
        ),
      ),
    ),
    30,
  ),
  // A glass mug with a head of foam.
  beer: union(
    cut(
      rect(0.16, 0.08, 0.64, 0.58, [0.02, 0.02, 0.06, 0.06]),
      seg(0.32, 0.2, 0.32, 0.46, 0.05),
      seg(0.48, 0.2, 0.48, 0.46, 0.05),
    ),
    both(outline(rect(0.5, 0.18, 0.84, 0.5, 0.1), 0.07), rightOf(0.64)),
    rect(0.12, 0.63, 0.68, 0.76, 0.06),
    circle(0.24, 0.78, 0.1),
    circle(0.4, 0.82, 0.11),
    circle(0.56, 0.78, 0.1),
  ),
  // A stemmed glass, half full.
  wine: union(
    both(outline(rect(0.23, 0.44, 0.77, 1.1, [0, 0, 0.27, 0.27]), 0.055), below(0.92)),
    both(rect(0.23, 0.44, 0.77, 1.1, [0, 0, 0.27, 0.27]), below(0.7)),
    rect(0.47, 0.12, 0.53, 0.46),
    rect(0.3, 0.07, 0.7, 0.13, 0.03),
  ),
  // A cocktail glass with a stick in it.
  cocktail: union(
    outline(
      poly([
        [0.1, 0.86],
        [0.9, 0.86],
        [0.5, 0.42],
      ]),
      0.055,
    ),
    both(
      poly([
        [0.1, 0.86],
        [0.9, 0.86],
        [0.5, 0.42],
      ]),
      below(0.7),
    ),
    seg(0.58, 0.7, 0.71, 0.9, 0.05),
    rect(0.47, 0.12, 0.53, 0.46),
    rect(0.3, 0.07, 0.7, 0.13, 0.03),
  ),
  // A wine bottle with a label.
  bottle: union(
    cut(
      rect(0.3, 0.06, 0.7, 0.68, [0.17, 0.17, 0.05, 0.05]),
      rect(0.2, 0.42, 0.8, 0.47),
      rect(0.2, 0.2, 0.8, 0.25),
    ),
    rect(0.435, 0.6, 0.565, 0.9),
    rect(0.415, 0.86, 0.585, 0.94, 0.02),
  ),
  // A teapot: lid and knob, spout right, handle left.
  teapot: union(
    cut(ellipse(0.5, 0.42, 0.27, 0.26), rect(0.2, 0.55, 0.8, 0.6)),
    circle(0.5, 0.76, 0.06),
    rect(0.465, 0.64, 0.535, 0.76),
    both(outline(circle(0.25, 0.46, 0.15), 0.06), leftOf(0.27)),
    stroke(
      [
        [0.72, 0.36],
        [0.82, 0.46],
        [0.88, 0.64],
      ],
      0.09,
    ),
    rect(0.34, 0.1, 0.66, 0.17, 0.02),
  ),
  // A whole apple with its stem and leaf.
  apple: union(
    cut(
      union(ellipse(0.38, 0.4, 0.24, 0.3), ellipse(0.62, 0.4, 0.24, 0.3)),
      arc(0.44, 0.4, 0.2, 135, 200, 0.05, 6),
    ),
    seg(0.5, 0.64, 0.55, 0.8, 0.05),
    both(circle(0.62, 0.92, 0.16), circle(0.76, 0.76, 0.16)),
  ),
  // A flame with a hollow heart.
  flame: cut(
    poly(
      smooth(
        [
          [0.56, 0.95],
          [0.56, 0.95],
          [0.66, 0.72],
          [0.86, 0.48],
          [0.8, 0.16],
          [0.5, 0.03],
          [0.2, 0.16],
          [0.14, 0.46],
          [0.25, 0.72],
          [0.25, 0.72],
          [0.36, 0.52],
          [0.43, 0.74],
        ],
        3,
      ),
    ),
    union(
      circle(0.5, 0.28, 0.12),
      poly([
        [0.39, 0.32],
        [0.5, 0.54],
        [0.61, 0.32],
      ]),
    ),
  ),
  // A shopping cart.
  cart: union(
    stroke(
      [
        [0.1, 0.86],
        [0.2, 0.86],
        [0.36, 0.26],
        [0.84, 0.26],
      ],
      0.06,
    ),
    cut(
      poly([
        [0.25, 0.74],
        [0.92, 0.74],
        [0.84, 0.4],
        [0.33, 0.4],
      ]),
      seg(0.47, 0.47, 0.46, 0.67, 0.05),
      seg(0.68, 0.47, 0.7, 0.67, 0.05),
    ),
    circle(0.42, 0.13, 0.065),
    circle(0.78, 0.13, 0.065),
  ),
  // A shopping bag with its handle.
  bag: union(
    cut(
      rect(0.14, 0.08, 0.86, 0.68, 0.04),
      arc(0.5, 0.56, 0.19, 180, 360, 0.05),
      circle(0.31, 0.56, 0.045),
      circle(0.69, 0.56, 0.045),
    ),
    arc(0.5, 0.68, 0.19, 0, 180, 0.06),
  ),
  // Scissors, open, handles down.
  scissors: (() => {
    const arm = union(
      outline(circle(0.3, 0.2, 0.11), 0.065),
      poly(
        [
          [0.31, 0.31],
          [0.43, 0.25],
          [0.7, 0.92],
        ],
        0.01,
      ),
    );
    return cut(union(arm, flip(arm)), circle(0.5, 0.5, 0.03));
  })(),
  // A bloom: five petals round a center.
  flower: union(
    cut(
      union(...arcPoints(0.5, 0.5, 0.25, 90, 378, 4).map(([x, y]) => circle(x, y, 0.18))),
      circle(0.5, 0.5, 0.135),
    ),
    circle(0.5, 0.5, 0.08),
  ),
  // A paw print: the pad and four toes.
  paw: union(
    circle(0.38, 0.26, 0.14),
    circle(0.62, 0.26, 0.14),
    circle(0.5, 0.36, 0.17),
    turn(ellipse(0.17, 0.5, 0.085, 0.115), 20, 0.17, 0.5),
    turn(ellipse(0.83, 0.5, 0.085, 0.115), -20, 0.83, 0.5),
    ellipse(0.37, 0.74, 0.09, 0.125),
    ellipse(0.63, 0.74, 0.09, 0.125),
  ),
  // A molar with two roots.
  tooth: cut(
    mirror(
      union(
        circle(0.64, 0.68, 0.2),
        rect(0.5, 0.5, 0.82, 0.7, 0.04),
        poly(
          [
            [0.5, 0.58],
            [0.83, 0.62],
            [0.72, 0.1],
            [0.64, 0.1],
            [0.53, 0.52],
            [0.5, 0.52],
          ],
          0.02,
        ),
      ),
    ),
    arc(0.36, 0.66, 0.1, 110, 200, 0.05, 6),
  ),
  // Spectacles.
  glasses: mirror(
    union(outline(rect(0.585, 0.33, 0.895, 0.67, 0.13), 0.085), seg(0.5, 0.56, 0.56, 0.56, 0.07)),
  ),
  // A cut gem, its facets drawn.
  gem: cut(
    poly(
      [
        [0.28, 0.86],
        [0.72, 0.86],
        [0.92, 0.6],
        [0.5, 0.1],
        [0.08, 0.6],
      ],
      0.02,
    ),
    seg(0.16, 0.6, 0.84, 0.6, 0.05),
    mirror(union(seg(0.66, 0.6, 0.5, 0.26, 0.05), seg(0.64, 0.6, 0.6, 0.9, 0.05))),
  ),
  // A clothes hanger.
  hanger: union(
    stroke(
      [
        [0.5, 0.56],
        [0.9, 0.22],
        [0.1, 0.22],
      ],
      0.08,
      true,
    ),
    mirror(
      poly([
        [0.72, 0.25],
        [0.82, 0.25],
        [0.735, 0.32],
      ]),
    ),
    seg(0.5, 0.56, 0.5, 0.7, 0.065),
    arc(0.5, 0.79, 0.09, -90, 180, 0.065),
  ),
  // A T-shirt.
  shirt: cut(
    poly(
      [
        [0.38, 0.9],
        [0.62, 0.9],
        [0.92, 0.7],
        [0.82, 0.5],
        [0.72, 0.58],
        [0.72, 0.09],
        [0.28, 0.09],
        [0.28, 0.58],
        [0.18, 0.5],
        [0.08, 0.7],
      ],
      0.015,
    ),
    circle(0.5, 0.945, 0.135),
  ),
  // A sneaker, toe to the right.
  shoe: cut(
    union(
      rect(0.06, 0.18, 0.94, 0.34, [0, 0, 0.06, 0.06]),
      poly(
        smooth([
          [0.06, 0.3],
          [0.06, 0.3],
          [0.06, 0.76],
          [0.2, 0.66],
          [0.36, 0.84],
          [0.44, 0.62],
          [0.66, 0.54],
          [0.9, 0.5],
          [0.94, 0.3],
          [0.94, 0.3],
        ]),
      ),
    ),
    seg(0.17, 0.335, 0.83, 0.335, 0.05),
    dash(0.46, 0.66, 0.14, 55, 0.05),
    dash(0.58, 0.6, 0.14, 62, 0.05),
  ),
  // A spanner: open jaw up to the right, ring down to the left.
  wrench: scale(
    move(
      turn(
        union(
          rect(0.16, 0.435, 0.84, 0.565),
          cut(circle(0.84, 0.5, 0.17), rect(0.84, 0.43, 1.1, 0.57)),
          cut(circle(0.16, 0.5, 0.13), circle(0.16, 0.5, 0.055)),
        ),
        45,
      ),
      -0.02,
      -0.02,
    ),
    1.08,
  ),
  // A claw hammer, head up to the right.
  hammer: move(
    turn(
      union(
        rect(0.08, 0.455, 0.7, 0.545, 0.04),
        cut(
          union(
            poly(
              [
                [0.62, 0.26],
                [0.84, 0.26],
                [0.84, 0.64],
                [0.82, 0.84],
                [0.64, 0.8],
                [0.62, 0.64],
              ],
              0.015,
            ),
            rect(0.59, 0.2, 0.87, 0.3, 0.02),
          ),
          seg(0.735, 0.74, 0.74, 0.9, 0.055),
        ),
      ),
      45,
    ),
    -0.075,
    -0.085,
  ),
  // A key, bow up to the left.
  key: turn(
    union(
      cut(circle(0.24, 0.5, 0.2), circle(0.18, 0.5, 0.075)),
      rect(0.4, 0.455, 0.96, 0.545, 0.02),
      rect(0.74, 0.34, 0.81, 0.47, 0.01),
      rect(0.87, 0.31, 0.94, 0.47, 0.01),
    ),
    -45,
  ),
  // A bicycle.
  bicycle: union(
    outline(circle(0.24, 0.36, 0.15), 0.055),
    outline(circle(0.76, 0.36, 0.15), 0.055),
    stroke(
      [
        [0.24, 0.36],
        [0.4, 0.64],
        [0.67, 0.64],
        [0.46, 0.36],
      ],
      0.05,
      true,
    ),
    stroke(
      [
        [0.76, 0.36],
        [0.67, 0.64],
        [0.64, 0.76],
        [0.55, 0.76],
      ],
      0.05,
    ),
    seg(0.4, 0.64, 0.38, 0.72, 0.05),
    seg(0.31, 0.73, 0.45, 0.73, 0.06),
  ),
  // A car, side on.
  car: union(
    cut(
      union(
        rect(0.06, 0.32, 0.94, 0.54, [0.08, 0.1, 0.05, 0.05]),
        cut(
          poly(
            [
              [0.22, 0.52],
              [0.33, 0.74],
              [0.64, 0.74],
              [0.8, 0.52],
            ],
            0.02,
          ),
          poly([
            [0.31, 0.54],
            [0.37, 0.68],
            [0.47, 0.68],
            [0.47, 0.54],
          ]),
          poly([
            [0.53, 0.54],
            [0.53, 0.68],
            [0.62, 0.68],
            [0.72, 0.54],
          ]),
        ),
      ),
      circle(0.27, 0.32, 0.155),
      circle(0.73, 0.32, 0.155),
    ),
    cut(circle(0.27, 0.32, 0.105), circle(0.27, 0.32, 0.035)),
    cut(circle(0.73, 0.32, 0.105), circle(0.73, 0.32, 0.035)),
  ),
  // A beamed pair of notes.
  note: union(
    turn(ellipse(0.27, 0.2, 0.13, 0.1), 20, 0.27, 0.2),
    turn(ellipse(0.73, 0.28, 0.13, 0.1), 20, 0.73, 0.28),
    rect(0.335, 0.2, 0.395, 0.8),
    rect(0.795, 0.28, 0.855, 0.88),
    poly([
      [0.335, 0.82],
      [0.855, 0.9],
      [0.855, 0.74],
      [0.335, 0.66],
    ]),
  ),
  // A smartphone.
  phone: cut(
    rect(0.27, 0.06, 0.73, 0.94, 0.07),
    rect(0.33, 0.21, 0.67, 0.86, 0.02),
    circle(0.5, 0.135, 0.035),
  ),
  // A camera.
  camera: union(
    cut(
      union(
        rect(0.07, 0.18, 0.93, 0.7, 0.06),
        poly(
          [
            [0.33, 0.68],
            [0.39, 0.8],
            [0.61, 0.8],
            [0.67, 0.68],
          ],
          0.02,
        ),
      ),
      circle(0.5, 0.43, 0.2),
      rect(0.75, 0.55, 0.85, 0.61, 0.02),
    ),
    circle(0.5, 0.43, 0.13),
    rect(0.13, 0.7, 0.25, 0.76, [0.02, 0.02, 0, 0]),
  ),
  // A wrapped box with a ribbon and bow.
  gift: union(
    cut(
      union(rect(0.13, 0.08, 0.87, 0.44, 0.03), rect(0.08, 0.49, 0.92, 0.65, 0.03)),
      rect(0.47, 0, 0.53, 0.7),
    ),
    mirror(
      poly(
        [
          [0.5, 0.7],
          [0.68, 0.9],
          [0.79, 0.76],
        ],
        0.03,
      ),
    ),
  ),
  // A paintbrush, bristles down to the left.
  brush: scale(
    turn(
      union(
        poly(
          smooth([
            [0.27, 0.38],
            [0.27, 0.38],
            [0.27, 0.62],
            [0.27, 0.62],
            [0.12, 0.64],
            [0.03, 0.47],
            [0.03, 0.47],
            [0.13, 0.38],
          ]),
        ),
        rect(0.32, 0.4, 0.42, 0.6, 0.01),
        poly(
          [
            [0.42, 0.44],
            [0.94, 0.47],
            [0.94, 0.53],
            [0.42, 0.56],
          ],
          0.02,
        ),
      ),
      45,
    ),
    1.15,
  ),
  // A leaf on its stalk.
  leaf: move(
    union(
      cut(
        both(circle(0.258, 0.802, 0.605), circle(0.802, 0.258, 0.605)),
        seg(0.34, 0.34, 0.76, 0.76, 0.05),
        seg(0.46, 0.46, 0.46, 0.63, 0.05),
        seg(0.46, 0.46, 0.63, 0.46, 0.05),
      ),
      seg(0.22, 0.22, 0.1, 0.1, 0.06),
    ),
    0.03,
    0.03,
  ),
  // A five-pointed star.
  star: grow(star(0.5, 0.47, 0.45, 0.2), 0.01),
  // A heart.
  heart: union(
    turn(box(0.5, 0.44, 0.25, 0.25), 45, 0.5, 0.44),
    circle(0.323, 0.617, 0.25),
    circle(0.677, 0.617, 0.25),
  ),
  // A crown: three points over a band.
  crown: union(
    poly(
      [
        [0.16, 0.3],
        [0.84, 0.3],
        [0.885, 0.7],
        [0.69, 0.5],
        [0.5, 0.8],
        [0.31, 0.5],
        [0.115, 0.7],
      ],
      0.01,
    ),
    circle(0.115, 0.72, 0.05),
    circle(0.5, 0.83, 0.055),
    circle(0.885, 0.72, 0.05),
    rect(0.15, 0.12, 0.85, 0.24, 0.03),
  ),
  // The sun: a disc and eight rays.
  sun: union(circle(0.5, 0.5, 0.21), spin(seg(0.81, 0.5, 0.9, 0.5, 0.075), 8)),
  // An anchor.
  anchor: union(
    outline(circle(0.5, 0.83, 0.075), 0.055),
    rect(0.465, 0.13, 0.535, 0.76),
    rect(0.31, 0.6, 0.69, 0.67, 0.025),
    mirror(
      union(
        arc(0.5, 0.42, 0.3, 270, 340, 0.07, 8),
        poly(
          [
            [0.85, 0.5],
            [0.92, 0.28],
            [0.69, 0.33],
          ],
          0.01,
        ),
      ),
    ),
  ),
  // A dumbbell.
  dumbbell: union(
    rect(0.1, 0.46, 0.9, 0.54),
    mirror(union(rect(0.66, 0.2, 0.78, 0.8, 0.04), rect(0.83, 0.3, 0.92, 0.7, 0.035))),
  ),

  // Travel: what a tour operator, a travel agent or a visitor centre signs with.

  // An airliner seen from above, climbing to the upper right.
  plane: turn(
    union(
      box(0.5, 0.5, 0.062, 0.4, 0.062),
      mirror(
        union(
          poly(
            [
              [0.5, 0.63],
              [0.89, 0.42],
              [0.89, 0.35],
              [0.5, 0.45],
            ],
            0.012,
          ),
          poly(
            [
              [0.5, 0.25],
              [0.68, 0.15],
              [0.68, 0.1],
              [0.5, 0.13],
            ],
            0.01,
          ),
        ),
      ),
    ),
    -45,
  ),
  // A compass: a ring round a needle pointing north-east.
  compass: union(
    outline(circle(0.5, 0.5, 0.39), 0.07),
    cut(
      turn(
        poly(
          [
            [0.5, 0.79],
            [0.585, 0.5],
            [0.5, 0.21],
            [0.415, 0.5],
          ],
          0.008,
        ),
        -35,
      ),
      circle(0.5, 0.5, 0.035),
    ),
  ),
  // A globe: its rim, a meridian, the equator and two parallels.
  globe: union(
    outline(circle(0.5, 0.5, 0.39), 0.065),
    outline(ellipse(0.5, 0.5, 0.165, 0.39), 0.055),
    both(
      union(
        rect(0.1, 0.4725, 0.9, 0.5275),
        rect(0.1, 0.6725, 0.9, 0.7275),
        rect(0.1, 0.2725, 0.9, 0.3275),
      ),
      circle(0.5, 0.5, 0.39),
    ),
  ),
  // Two peaks, the taller with a snow line.
  mountain: cut(
    poly(
      [
        [0.06, 0.14],
        [0.42, 0.82],
        [0.61, 0.46],
        [0.71, 0.62],
        [0.94, 0.14],
      ],
      0.012,
    ),
    stroke(
      [
        [0.26, 0.54],
        [0.33, 0.6],
        [0.4, 0.53],
        [0.47, 0.6],
        [0.55, 0.53],
      ],
      0.05,
    ),
  ),
  // A coach from the side: windows, a door and two wheels.
  bus: union(
    cut(
      rect(0.06, 0.2, 0.94, 0.8, [0.08, 0.12, 0.05, 0.05]),
      rect(0.12, 0.5, 0.27, 0.72, 0.02),
      rect(0.32, 0.5, 0.47, 0.72, 0.02),
      rect(0.52, 0.5, 0.67, 0.72, 0.02),
      rect(0.73, 0.32, 0.88, 0.72, 0.02),
      circle(0.27, 0.2, 0.14),
      circle(0.66, 0.2, 0.14),
    ),
    cut(circle(0.27, 0.2, 0.095), circle(0.27, 0.2, 0.03)),
    cut(circle(0.66, 0.2, 0.095), circle(0.66, 0.2, 0.03)),
  ),
  // A map pin: a teardrop with a hole.
  'map-pin': cut(
    union(
      circle(0.5, 0.62, 0.28),
      poly([
        [0.2606, 0.4748],
        [0.5, 0.07],
        [0.7394, 0.4748],
        [0.5, 0.62],
      ]),
    ),
    circle(0.5, 0.62, 0.11),
  ),
  // Binoculars: two barrels with their lenses, joined by a bridge.
  binoculars: union(
    mirror(
      union(
        cut(rect(0.56, 0.12, 0.92, 0.62, [0.06, 0.06, 0.16, 0.16]), circle(0.74, 0.31, 0.1)),
        rect(0.62, 0.58, 0.86, 0.86, 0.04),
      ),
    ),
    rect(0.42, 0.4, 0.58, 0.58),
  ),
  // A suitcase with its handle and two straps.
  suitcase: union(
    cut(
      rect(0.07, 0.12, 0.93, 0.7, 0.07),
      rect(0.255, 0.12, 0.305, 0.7),
      rect(0.695, 0.12, 0.745, 0.7),
    ),
    cut(rect(0.34, 0.66, 0.66, 0.88, 0.06), rect(0.41, 0.66, 0.59, 0.81, 0.02)),
  ),
  // A steamer: hull with portholes, a deckhouse with windows and a raked funnel.
  ship: union(
    cut(
      poly(
        [
          [0.06, 0.42],
          [0.94, 0.42],
          [0.81, 0.14],
          [0.17, 0.14],
        ],
        0.01,
      ),
      circle(0.33, 0.3, 0.035),
      circle(0.5, 0.3, 0.035),
      circle(0.67, 0.3, 0.035),
    ),
    cut(
      rect(0.22, 0.4, 0.74, 0.6, [0.03, 0.03, 0, 0]),
      rect(0.29, 0.47, 0.39, 0.54, 0.01),
      rect(0.44, 0.47, 0.54, 0.54, 0.01),
      rect(0.59, 0.47, 0.69, 0.54, 0.01),
    ),
    poly(
      [
        [0.47, 0.58],
        [0.51, 0.84],
        [0.65, 0.84],
        [0.61, 0.58],
      ],
      0.01,
    ),
  ),
  // A hot-air balloon: an envelope with gores, ropes and a basket.
  balloon: union(
    cut(
      union(
        circle(0.5, 0.62, 0.3),
        poly(
          [
            [0.208, 0.55],
            [0.4, 0.27],
            [0.6, 0.27],
            [0.792, 0.55],
          ],
          0.01,
        ),
      ),
      outline(ellipse(0.5, 0.6, 0.12, 0.36), 0.05),
    ),
    seg(0.41, 0.27, 0.44, 0.17, 0.05),
    seg(0.59, 0.27, 0.56, 0.17, 0.05),
    rect(0.41, 0.06, 0.59, 0.19, 0.025),
  ),
  // A palm: a leaning trunk under five fronds, each a leaf-shaped lens from the crown.
  palm: union(
    stroke(
      [
        [0.5, 0.6],
        [0.49, 0.44],
        [0.465, 0.27],
        [0.43, 0.08],
      ],
      0.09,
    ),
    ...[-22, 28, 152, 202].map((deg) =>
      turn(both(circle(0.71, 0.33, 0.35), circle(0.71, 0.89, 0.35)), deg, 0.5, 0.61),
    ),
    turn(both(circle(0.65, 0.39, 0.27), circle(0.65, 0.83, 0.27)), 88, 0.5, 0.61),
  ),
  // A tent with its door open and the tip of its pole.
  tent: union(
    cut(
      poly(
        [
          [0.07, 0.12],
          [0.5, 0.84],
          [0.93, 0.12],
        ],
        0.012,
      ),
      poly([
        [0.358, 0.06],
        [0.5, 0.44],
        [0.642, 0.06],
      ]),
    ),
    seg(0.5, 0.8, 0.5, 0.92, 0.05),
  ),
};

/**
 * Sample one icon into a distance-field image for a glyph atlas: `emSize` texels to the unit
 * square with `padding` texels around it, `range` texels of distance across the byte range, the
 * same encoding as a letter (128 on the outline, larger inside). Row 0 is the top.
 */
export function rasterizeSignIcon(shape, emSize, range, padding) {
  const size = emSize + 2 * padding;
  const image = new Uint8Array(size * size);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5 - padding) / emSize,
        y = (emSize + padding - j - 0.5) / emSize;
      const value = Math.round(127.5 - (127.5 * shape(x, y) * emSize) / range);
      image[j * size + i] = value < 0 ? 0 : value > 255 ? 255 : value;
    }
  return { size, image };
}
