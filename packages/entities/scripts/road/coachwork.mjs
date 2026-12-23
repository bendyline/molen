/**
 * Coachwork: the body lines that make one car's shell its own.
 *
 * road-vehicle-geometry.mjs derives a serviceable shell from a few recipe numbers, so cars that
 * share those numbers share a shape. A car module (road/cars/<slug>.mjs) draws the real curves
 * instead: hood, belt, deck and roof in side view, the plan outline, the side sections, the nose
 * and tail faces and the side-window outline, plus the parts only that car has (`dress`).
 *
 * Units follow the recipes, because they are read off photographs as proportions: z is a
 * fraction of the car's length from its middle (+ forward), y a fraction of its height from the
 * ground, half-widths a fraction of half its width. Lifts, setbacks and widths of parts are metres.
 *
 * A module exports `{ lines, omit, dress, interior }`; every entry is optional and the recipe's
 * shape stands in. `omit` lists standard parts the module draws itself (OMISSIONS), `dress(kit)`
 * draws them (kit: the builder's dimensions, materials and helpers plus road/fittings.mjs) and
 * `interior` overrides keys of the car's cabin profile.
 *   lines.belt         [[z, y], ...]  the window line, from the rear glass to the windshield
 *   lines.hood         [[z, y], ...]  the fender tops (the hood's outer edge), cowl to nose
 *   lines.hoodSections [{ at: z, lift: [[u, m], ...] }, ...]  the hood's height above that edge
 *                      across its half-width u (0 centre, 1 edge)
 *   lines.deck, lines.deckSections  the same for the rear deck, rear glass to tail
 *   lines.roof         [[z, y], ...]  the roof's edge over the side windows
 *   lines.roofHalf     [[z, w], ...]  the roof's half-width, as a fraction of the full width
 *   lines.plan         [[z, k], ...]  the body's half-width seen from above
 *   lines.sections     [{ at: z, knots: [[t, k], ...] }, ...]  the side from sill (t 0) to belt or
 *                      hood edge (t 1): half-width k of the plan outline there. Every station has
 *                      the same number of knots, and knot n of one station runs on to knot n of the
 *                      next as one crisp line: a rising sill crease, a shoulder, a haunch.
 *   lines.nose, lines.tail  [[y, m], ...]  how far each end's face stands back from the longest
 *                      point at height y: the chin, bumper shelf, lid and lip in side view
 *   lines.windows      the daylight opening (see windowPanels)
 * A curve passes through its points without overshoot; a third element 1 on a point ([z, y, 1])
 * makes it a corner instead of part of a smooth sweep.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as T from 'three';

const require = createRequire(import.meta.url);

/** Standard parts a module may leave out to draw its own. */
// biome-ignore format: one list
export const OMISSIONS = ['lamps', 'tail', 'grille', 'intake', 'valance', 'handles', 'mirrors', 'badges', 'rail', 'tonneau'];
const ENTRIES = ['lines', 'omit', 'dress', 'interior'];

/** The module drawing this car, or undefined where the recipe alone does. */
export function carModule(id) {
  const slug = id.split('.').at(-1).replaceAll('_', '-');
  const path = fileURLToPath(new URL(`./cars/${slug}.mjs`, import.meta.url));
  if (!existsSync(path)) return undefined;
  const car = require(path).default,
    unknown = [
      ...Object.keys(car).filter((key) => !ENTRIES.includes(key)),
      ...(car.omit ?? []).filter((part) => !OMISSIONS.includes(part)),
    ];
  if (unknown.length) throw new Error(`${slug}: unknown module entry ${unknown.join(', ')}`);
  return car;
}

/**
 * A module's `lines` drawn in metres (z back from the front bumper, y up from the ground) as the
 * fractions of a vehicle `length` long and `height` tall: one cab under bodies of any length.
 */
export function fromBumper(lines, length, height) {
  const z = (v) => 0.5 - v / length,
    zy = (points) => points.map(([a, b, ...rest]) => [z(a), b / height, ...rest]),
    along = (points) => points.map(([a, b, ...rest]) => [z(a), b, ...rest]),
    up = (points) => points.map(([a, b, ...rest]) => [a / height, b, ...rest]),
    stations = (list) => list.map((s) => ({ ...s, at: z(s.at) }));
  const out = {};
  for (const [key, value] of Object.entries(lines))
    out[key] = ['hood', 'belt', 'deck', 'roof'].includes(key)
      ? zy(value)
      : ['roofHalf', 'plan'].includes(key)
        ? along(value)
        : ['nose', 'tail'].includes(key)
          ? up(value)
          : ['hoodSections', 'deckSections', 'sections'].includes(key)
            ? stations(value)
            : key === 'windows'
              ? {
                  ...value,
                  outline: zy(value.outline),
                  posts: value.posts?.map(([a, b, ...rest]) => [z(a), z(b), ...rest]),
                }
              : value;
  return out;
}

/** Monotone cubic through sorted points; a truthy third element makes that point a corner. */
export function curve(points) {
  const sorted = [...points].sort((a, b) => a[0] - b[0]);
  if (sorted.length === 1) return () => sorted[0][1];
  const runs = [];
  let run = [sorted[0]];
  for (const p of sorted.slice(1)) {
    run.push(p);
    if (p[2]) {
      runs.push(run);
      run = [p];
    }
  }
  if (run.length > 1) runs.push(run);
  const pieces = runs.map((knots) => {
    const n = knots.length,
      h = [],
      d = [];
    for (let i = 0; i + 1 < n; i++) {
      h.push(knots[i + 1][0] - knots[i][0] || 1e-9);
      d.push((knots[i + 1][1] - knots[i][1]) / h[i]);
    }
    const m = knots.map((_, i) => {
      if (i === 0) return d[0];
      if (i === n - 1) return d[n - 2];
      if (d[i - 1] * d[i] <= 0) return 0;
      const a = 2 * h[i] + h[i - 1],
        b = h[i] + 2 * h[i - 1];
      return (a + b) / (a / d[i - 1] + b / d[i]);
    });
    return { knots, h, m };
  });
  return (x) => {
    if (x <= sorted[0][0]) return sorted[0][1];
    if (x >= sorted.at(-1)[0]) return sorted.at(-1)[1];
    const { knots, h, m } = pieces.find((piece) => x <= piece.knots.at(-1)[0]);
    let i = 0;
    while (i + 2 < knots.length && knots[i + 1][0] < x) i++;
    const t = (x - knots[i][0]) / h[i],
      a = knots[i][1],
      b = knots[i + 1][1];
    return (
      a * (2 * Math.pow(t, 3) - 3 * t ** 2 + 1) +
      m[i] * h[i] * (Math.pow(t, 3) - 2 * t ** 2 + t) +
      b * (3 * t ** 2 - 2 * Math.pow(t, 3)) +
      m[i + 1] * h[i] * (Math.pow(t, 3) - t ** 2)
    );
  };
}

/** Stations of knot lists to a function giving the knots at any station value. */
function sweep(stations, key, id) {
  const count = stations[0][key].length;
  if (stations.some((s) => s[key].length !== count))
    throw new Error(`${id}: every ${key} station needs the same number of points`);
  const lines = Array.from({ length: count }, (_, i) =>
    [0, 1].map((k) => curve(stations.map((s) => [s.at, s[key][i][k], s.corner]))),
  );
  return (at) => lines.map(([a, b]) => [a(at), b(at)]);
}
/** Piecewise-linear value at t of sorted [t, value] knots. */
export function between(knots, t) {
  if (t <= knots[0][0]) return knots[0][1];
  for (let i = 1; i < knots.length; i++) {
    const [t0, a] = knots[i - 1],
      [t1, b] = knots[i];
    if (t <= t1) return a + ((b - a) * (t - t0)) / (t1 - t0 || 1);
  }
  return knots.at(-1)[1];
}

/**
 * The shared facet stations: where a body's curves are sampled, so that between two of them
 * every line runs straight and the shell reads as clean flat panels. (The builder needs many
 * more stations, round the wheel arches for one; on a smooth curve each would be a sliver of a
 * facet with its own shade.) Corners and the glass feet are always stations.
 */
function facetStations(marks, fixed, half) {
  const kept = [...new Set([-half, half, ...fixed])];
  for (const z of marks)
    if (Math.abs(z) < half && kept.every((other) => Math.abs(other - z) > 0.11)) kept.push(z);
  kept.sort((a, b) => a - b);
  return kept.flatMap((z, i) => {
    if (!i) return [z];
    const gap = z - kept[i - 1],
      n = Math.max(1, Math.round(gap / 0.24));
    return Array.from({ length: n }, (_, k) => kept[i - 1] + (gap * (k + 1)) / n);
  });
}
/** f sampled at the stations and straight between them. */
function faceted(f, stations) {
  const values = stations.map(f);
  return (z) => {
    if (z <= stations[0]) return values[0];
    if (z >= stations.at(-1)) return values.at(-1);
    let i = 1;
    while (stations[i] < z) i++;
    const t = (z - stations[i - 1]) / (stations[i] - stations[i - 1]);
    return values[i - 1] + (values[i] - values[i - 1]) * t;
  };
}

/** A car module's lines in metres, as functions of z or y in the car's own frame. */
export function bodyLines(lines, { id, length: L, width: W, height: H, form }) {
  if (!lines) return {};
  const swept = { hoodSections: 'lift', deckSections: 'lift', sections: 'knots' },
    scales = { belt: H, hood: H, deck: H, plan: W / 2 },
    known = new Set([
      ...Object.keys(swept),
      ...Object.keys(scales),
      ...['roof', 'roofHalf', 'nose', 'tail', 'windows'],
    ]);
  for (const key of Object.keys(lines))
    if (!known.has(key)) throw new Error(`${id}: unknown body line ${key}`);
  const marks = [],
    // Just ahead of the cowl and behind the rear glass the hood and deck take over from the belt.
    feet = [form.windshieldBase, form.rearBase].flatMap((z) => [z * L - 1e-4, z * L + 1e-4]),
    corners = [...feet];
  for (const key of Object.keys(scales))
    for (const [z, , corner] of lines[key] ?? []) (corner ? corners : marks).push(z * L);
  for (const key of Object.keys(swept))
    for (const s of lines[key] ?? []) (s.corner ? corners : marks).push(s.at * L);
  const stations = facetStations(marks, corners, L / 2),
    out = { stations };
  for (const [key, scale] of Object.entries(scales))
    if (lines[key]) {
      const f = curve(lines[key]);
      out[key] = faceted((z) => f(z / L) * scale, stations);
    }
  for (const [key, inner] of Object.entries(swept))
    if (lines[key]) {
      const at = sweep(lines[key], inner, `${id} ${key}`),
        knots = stations.map((z) => at(z / L));
      out[key] = (z) => {
        let i = 1;
        while (i < stations.length - 1 && stations[i] < z) i++;
        const t = Math.max(0, Math.min(1, (z - stations[i - 1]) / (stations[i] - stations[i - 1])));
        return knots[i].map(([a, b], n) => {
          const [a0, b0] = knots[i - 1][n];
          return [a0 + (a - a0) * t, b0 + (b - b0) * t];
        });
      };
    }
  if (lines.roof) {
    const f = curve(lines.roof);
    out.roof = (z) => f(z / L) * H;
    out.roofStations = lines.roof.map(([z]) => z * L);
  }
  if (lines.roofHalf) {
    const f = curve(lines.roofHalf);
    out.roofHalf = (z) => f(z / L) * W;
  }
  for (const key of ['nose', 'tail'])
    if (lines[key]) {
      // The face's own corners, and one row between far-apart points of a sweep.
      const f = curve(lines[key]),
        ys = lines[key].map(([y]) => y * H).sort((a, b) => a - b),
        rows = ys.flatMap((y, i) => (i && y - ys[i - 1] > 0.12 ? [(y + ys[i - 1]) / 2, y] : [y]));
      out[key] = faceted((y) => f(y / H), rows);
      out[`${key}Rows`] = rows;
    }
  if (lines.windows) out.windows = lines.windows;
  return out;
}

// ---------------------------------------------------------------------------------------------
// Side windows.

const cross2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const area = (poly) =>
  poly.reduce((sum, [x, y], i) => {
    const [u, v] = poly[(i + 1) % poly.length];
    return sum + x * v - u * y;
  }, 0) / 2;
/** Every corner turning more than 20 degrees rolled to radius r (or as much as its edges allow). */
function rounded(poly, r) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[(i + poly.length - 1) % poly.length],
      b = poly[i],
      c = poly[(i + 1) % poly.length],
      la = Math.hypot(a[0] - b[0], a[1] - b[1]),
      lc = Math.hypot(c[0] - b[0], c[1] - b[1]),
      ua = [(a[0] - b[0]) / la, (a[1] - b[1]) / la],
      uc = [(c[0] - b[0]) / lc, (c[1] - b[1]) / lc],
      turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, ua[0] * uc[0] + ua[1] * uc[1]))),
      // A point's own radius (its third element) wins; 0 keeps it sharp.
      radius = b[2] ?? r;
    if (turn < 0.35 || !(radius > 0)) {
      out.push([b[0], b[1]]);
      continue;
    }
    const cut = Math.min(radius * Math.tan(turn / 2), la * 0.45, lc * 0.45),
      steps = turn > 1.2 ? 4 : 2,
      p = [b[0] + ua[0] * cut, b[1] + ua[1] * cut],
      q = [b[0] + uc[0] * cut, b[1] + uc[1] * cut];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      out.push([0, 1].map((n) => (1 - t) ** 2 * p[n] + 2 * t * (1 - t) * b[n] + t ** 2 * q[n]));
    }
  }
  return out;
}
/** The outline moved in by w (counterclockwise input). */
function inset(poly, w) {
  return poly.map((b, i) => {
    const a = poly[(i + poly.length - 1) % poly.length],
      c = poly[(i + 1) % poly.length],
      n1 = [a[1] - b[1], b[0] - a[0]],
      n2 = [b[1] - c[1], c[0] - b[0]],
      l1 = Math.hypot(...n1) || 1,
      l2 = Math.hypot(...n2) || 1,
      m = [n1[0] / l1 + n2[0] / l2, n1[1] / l1 + n2[1] / l2],
      k = Math.max(0.35, (m[0] * m[0] + m[1] * m[1]) / 2);
    return [b[0] + (m[0] * w) / k, b[1] + (m[1] * w) / k];
  });
}
/** The part of poly on the side of the line a-b where cross2 has the given sign. */
function clipped(poly, a, b, sign) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i],
      q = poly[(i + 1) % poly.length],
      sp = sign * cross2(a, b, p),
      sq = sign * cross2(a, b, q);
    if (sp >= 0) out.push(p);
    if (sp >= 0 !== sq >= 0) out.push(p.map((v, k) => v + ((q[k] - v) * sp) / (sp - sq)));
  }
  return out;
}
/**
 * The part of an outline above the curve low(z), its cut edge following that curve: a slanted end
 * that runs on below the belt stops where it crosses it. A corner cut off below leaves its radius
 * to the corner made at the crossing.
 */
function atFoot(poly, low) {
  const under = (p) => p[1] < low(p[0]) - 1e-6;
  if (!poly.some(under) || poly.every(under)) return poly;
  const n = poly.length,
    start = poly.findIndex((p, i) => under(p) && !under(poly[(i + n - 1) % n])),
    out = [];
  const crossing = (a, b, r) => {
    let [t0, t1] = [0, 1];
    for (let k = 0; k < 24; k++) {
      const t = (t0 + t1) / 2,
        p = [0, 1].map((j) => a[j] + (b[j] - a[j]) * t);
      if (under(p) === under(a)) t0 = t;
      else t1 = t;
    }
    const z = a[0] + (b[0] - a[0]) * t1;
    return r === undefined ? [z, low(z)] : [z, low(z), r];
  };
  let left; // The crossing where the outline last went under.
  const radii = [];
  for (let i = 0; i <= n; i++) {
    const p = poly[(start + i) % n],
      before = poly[(start + i + n - 1) % n];
    if (under(p)) {
      if (i === n) break;
      if (!under(before)) {
        radii.length = 0;
        left = [before, p];
      }
      if (p[2] !== undefined) radii.push(p[2]);
      continue;
    }
    if (i < n && under(before)) {
      const a = crossing(left[0], left[1], radii[0]),
        b = crossing(p, before, radii.at(-1)),
        steps = Math.max(1, Math.ceil(Math.abs(b[0] - a[0]) / 0.11));
      out.push(a);
      for (let k = 1; k < steps; k++) {
        const z = a[0] + ((b[0] - a[0]) * k) / steps;
        out.push([z, low(z)]);
      }
      out.push(b);
    }
    if (i < n) out.push(p);
  }
  return out;
}
const tidy = (poly) => {
  const kept = poly.filter((p, i) => {
    const q = poly[(i + poly.length - 1) % poly.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4;
  });
  return kept.filter((p, i) => {
    const a = kept[(i + kept.length - 1) % kept.length],
      c = kept[(i + 1) % kept.length];
    return Math.abs(cross2(a, p, c)) > 2e-5 * Math.hypot(c[0] - a[0], c[1] - a[1]);
  });
};

/**
 * One side's greenhouse around a real window outline.
 *   windows.outline  [[z, y, r?], ...]  the daylight opening in side view, any order round; points
 *                    past the body's edges are drawn back to `margin` (m, 0.035) inside the roof
 *                    edge and pillars and 4 mm above the belt, so a window can simply follow them.
 *                    r is that corner's radius in m (default windows.radius, 0.025)
 *   windows.posts    [[zLow, zHigh, width m, finish?], ...]  pillars across it (black by default;
 *                    'body' paints one)
 *   windows.frame    m, the black surround inside the outline (0.018)
 *   windows.trim     'chrome', 'black' or 'body': a moulding on the outline, windows.trimEdge
 *                    'all' (default), 'lower' or 'upper', windows.trimWidth m (0.012)
 *   windows.quarter  finish of the panel round it: 'body' (default), 'black' or 'roof'
 * `top(z)`, `foot(z)` and `at(z, y)` describe the ruled surface between belt and roof edge.
 * Returns polygons of [z, y] with their role; the builder lifts them onto the surface.
 */
export function windowPanels(windows, { L, H, border, foot, top, zMin, zMax }) {
  const margin = windows.margin ?? 0.035;
  const raw = windows.outline.map(([z, y, r]) => [z * L, y * H, ...(r === undefined ? [] : [r])]);
  if (area(raw) < 0) raw.reverse();
  // Subdivide so an edge laid along the roof follows its curve once drawn back.
  const dense = raw.flatMap((p, i) => {
    const q = raw[(i + 1) % raw.length],
      n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.11));
    return [
      p,
      ...Array.from({ length: n - 1 }, (_, k) =>
        [0, 1].map((a) => p[a] + ((q[a] - p[a]) * (k + 1)) / n),
      ),
    ];
  });
  const lift = windows.lift ?? 0.004,
    kept = atFoot(dense, (z) => foot(z) + lift).map(([z, y, r]) => {
      const zc = Math.max(zMin + margin, Math.min(zMax - margin, z)),
        low = foot(zc) + lift,
        point = [zc, Math.max(low, Math.min(Math.max(low, top(zc) - margin), y))];
      return r === undefined ? point : [...point, r];
    });
  // Drawn in before its corners are rounded: a rounded acute corner would fold over itself.
  const sharp = tidy(kept),
    radius = windows.radius ?? 0.025,
    frame = windows.frame ?? 0.018;
  const outline = tidy(rounded(sharp, radius));
  const opening = tidy(
    rounded(
      inset(sharp, frame).map((p, i) => [
        ...p,
        (sharp[i][2] ?? radius) > 0 ? Math.max(0.006, (sharp[i][2] ?? radius) - frame * 0.6) : 0,
      ]),
      0,
    ),
  );
  let panes = [opening];
  const painted = [];
  const yLow = Math.min(...outline.map((p) => p[1])),
    yHigh = Math.max(...outline.map((p) => p[1]));
  for (const [zLow, zHigh, width, finish] of windows.posts ?? []) {
    const line = (offset) => [
        [zLow * L + offset, yLow],
        [zHigh * L + offset, yHigh],
      ],
      [a, b] = line(width / 2),
      [c, d] = line(-width / 2);
    if (finish) painted.push({ finish, poly: tidy(clipped(clipped(outline, a, b, 1), c, d, -1)) });
    panes = panes.flatMap((poly) => [clipped(poly, a, b, -1), clipped(poly, c, d, 1)]);
  }
  panes = panes.map(tidy).filter((p) => p.length > 2 && Math.abs(area(p)) > 0.002);
  const edge = windows.trimEdge ?? 'all';
  const trim = [];
  if (windows.trim)
    for (let i = 0; i < outline.length; i++) {
      const p = outline[i],
        q = outline[(i + 1) % outline.length],
        // Counterclockwise: the lower edge runs +z, the upper one -z.
        lower = q[0] - p[0] > Math.abs(q[1] - p[1]) * 0.8;
      if (edge === 'all' || (edge === 'lower') === lower) trim.push([p, q]);
    }
  // The glass runs on under its frame: it lies a little deeper, and one ending at the frame's
  // edge shows a slit of sky from the side.
  const glass = panes.map((pane) => inset(pane, -0.01));
  return { border: tidy(border), outline, panes, glass, painted, trim };
}

/** Triangles of a polygon with holes in [z, y], every one counterclockwise. */
export function fillPolygon(outer, holes = []) {
  const v = (poly) => poly.map(([x, y]) => new T.Vector2(x, y));
  const contour = v(outer),
    inner = holes.map(v);
  if (T.ShapeUtils.isClockWise(contour)) contour.reverse();
  for (const hole of inner) if (!T.ShapeUtils.isClockWise(hole)) hole.reverse();
  const all = [contour, ...inner].flat();
  return T.ShapeUtils.triangulateShape(contour, inner)
    .map((tri) => tri.map((i) => [all[i].x, all[i].y]))
    .map((tri) => (cross2(...tri) < 0 ? [tri[0], tri[2], tri[1]] : tri));
}

// ---------------------------------------------------------------------------------------------
// Door mirrors. Outlines of the glass seen from behind, outboard +x, in half-sizes; the housing
// is lofted forward from it to a smaller leading face, so each family has its own silhouette.
const MIRROR_HEADS = {
  // A current car's: flat-topped, deeper inboard, its lower outer corner cut away.
  pod: {
    outline: [
      [-1, 0.62],
      [-0.8, 0.96],
      [0.62, 1],
      [0.94, 0.72],
      [1, 0.1],
      [0.78, -0.62],
      [0.42, -0.9],
      [-0.72, -1],
      [-1, -0.72],
    ],
    rings: [
      [0.42, 0.97, 0.98, 0],
      [0.8, 0.8, 0.84, -0.06],
      [1, 0.46, 0.55, -0.14],
    ],
  },
  // A sports car's: a shallow tapering ellipse.
  blade: {
    outline: [
      [-1, 0.2],
      [-0.7, 0.78],
      [0, 1],
      [0.66, 0.84],
      [1, 0.3],
      [0.86, -0.4],
      [0.3, -0.86],
      [-0.5, -0.8],
      [-0.95, -0.3],
    ],
    rings: [
      [0.4, 0.94, 0.94, 0],
      [0.78, 0.72, 0.72, 0.03],
      [1, 0.34, 0.36, 0.06],
    ],
  },
  // 1950s shapes and their revivals.
  round: {
    outline: Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return [Math.cos(a), Math.sin(a)];
    }),
    rings: [
      [0.35, 0.96, 0.96, 0],
      [0.75, 0.76, 0.76, 0],
      [1, 0.36, 0.36, 0],
    ],
  },
  // Off-roaders: an upright rounded box.
  square: {
    outline: [
      [-1, 0.8],
      [-0.86, 1],
      [0.86, 1],
      [1, 0.8],
      [1, -0.8],
      [0.86, -1],
      [-0.86, -1],
      [-1, -0.8],
    ],
    rings: [
      [0.55, 0.98, 0.98, 0],
      [0.9, 0.9, 0.9, 0],
      [1, 0.76, 0.76, 0],
    ],
  },
  // Pickups and vans: a tall head on a stout arm.
  tall: {
    outline: [
      [-1, 0.82],
      [-0.8, 1],
      [0.76, 1],
      [1, 0.8],
      [1, -0.76],
      [0.8, -1],
      [-0.76, -1],
      [-1, -0.82],
    ],
    rings: [
      [0.4, 0.99, 0.99, 0],
      [0.8, 0.88, 0.93, 0],
      [1, 0.62, 0.8, 0],
    ],
  },
};
export const MIRROR_STYLES = Object.keys(MIRROR_HEADS);
/** { housing, glass } geometry about the glass's centre, +Z forward, for the given side. */
export function mirrorHead(style, side, [hw, hh, depth]) {
  const head = MIRROR_HEADS[style];
  const ring = (z, kx, ky, dy) =>
    head.outline.map(([x, y]) => [side * x * hw * kx, (y * ky + dy) * hh, z * depth]);
  const rings = [ring(0, 1, 1, 0), ...head.rings.map((r) => ring(...r))];
  const build = (triangles, toward) => {
    const positions = [];
    for (const [a, b, c] of triangles) {
      const n = new T.Vector3(...b)
        .sub(new T.Vector3(...a))
        .cross(new T.Vector3(...c).sub(new T.Vector3(...a)));
      const mid = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3);
      if (n.lengthSq() < 1e-16) continue;
      positions.push(
        ...a,
        ...(n.dot(new T.Vector3(...toward(mid))) < 0 ? [...c, ...b] : [...b, ...c]),
      );
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    return geometry;
  };
  const shell = [];
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < rings[i].length; j++) {
      const k = (j + 1) % rings[i].length;
      shell.push([rings[i - 1][j], rings[i - 1][k], rings[i][k]]);
      shell.push([rings[i - 1][j], rings[i][k], rings[i][j]]);
    }
  const fan = (points) => points.slice(2).map((p, i) => [points[0], points[i + 1], p]);
  shell.push(...fan(rings.at(-1)));
  const glass = ring(-0.03, 0.9, 0.88, 0);
  // The rim turns in to the recessed glass.
  const rim = ring(-0.03, 1, 1, 0);
  const lip = rim.flatMap((p, j) => {
    const k = (j + 1) % rim.length;
    return [
      [p, rim[k], glass[k]],
      [p, glass[k], glass[j]],
    ];
  });
  return {
    housing: build([...shell], (m) => [m[0], m[1], m[2] - depth * 0.35]),
    rim: build(lip, () => [0, 0, -1]),
    glass: build(fan(glass), () => [0, 0, -1]),
  };
}
