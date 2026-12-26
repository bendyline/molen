/**
 * Narendra Modi Stadium: a two-tier cricket bowl on a broad deck, a separate white membrane roof
 * hung from an open ring truss, and the V-shaped pipe columns that carry the ring.
 *
 * Model axes: +X east, +Z south, y 0 the ground outside. The plan is the mapped outline (OSM way
 * 776718458, an ellipse of 155.8 x 143.7 m half axes) and the mapped edge of the field (way
 * 776718457, 73.4 m inside it); every other line of the bowl is an offset of the outline.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.77 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Suite glazing, screens and dark openings',
    roughness: 0.5,
    metallic: 0.1,
  },
  seats: {
    slot: 'trim',
    localRef: 'palette:#fefefe',
    name: 'Colored seat rows and painted accents',
    roughness: 0.75,
  },
  turf: {
    slot: 'roof',
    localRef: 'palette:#fdfdfd',
    name: 'Mown field, wickets and tunnel floors',
    roughness: 0.94,
  },
};

const concrete = rgb('c6c0b1'),
  deckTop = rgb('bdb6a8'),
  cream = rgb('dcd6c6'),
  pavilionWall = rgb('e6e2d8'),
  dark = rgb('5a5f61'),
  shade = rgb('6c6a64'),
  glassTint = rgb('6f8290'),
  white = rgb('eeebe1'),
  white2 = rgb('e6e2d6'),
  lining = rgb('cdbd9d'),
  pipe = rgb('ece9df'),
  petal = rgb('a5855c'),
  petalUnder = rgb('6f5a40'),
  blue = rgb('6165ab'),
  amber = rgb('f0ae3c'),
  flame = rgb('e8702f'),
  flag = rgb('3b57ad'),
  navy = rgb('46538f'),
  rope = rgb('ece9dd'),
  wicket = rgb('c9b27c'),
  strip = rgb('d8c595'),
  slab = rgb('a7ae9f'),
  tarp = rgb('8fb0bb');
const grass = ['789a45', '6a8c3d', '729341'].map(rgb);

const A = 155.8,
  B = 143.7,
  DEG = Math.PI / 180,
  BAYS = 52,
  BAY = 360 / BAYS;
const DECK = 12.2;
/** Bays of the closed south pavilion, which carries the ring itself. */
const PAVILION = [21, 31];
/** Bank profiles as [offset from the outline, height]. */
const LOWER = [
  [-73.4, 1.6],
  [-37.6, 13],
];
const UPPER = [
  [-38, 17.3],
  [-7.2, 38.6],
];

/** A point on the plan ellipse grown by `off`, at compass bearing `deg`. */
const P = (off, y, deg) => [(A + off) * Math.sin(deg * DEG), y, -(B + off) * Math.cos(deg * DEG)];
const outAt = (deg) => [Math.sin(deg * DEG), 0, -Math.cos(deg * DEG)];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v) => {
  const d = Math.hypot(...v) || 1;
  return v.map((n) => n / d);
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** One triangle turned so that it is seen from the side `look` points to. */
function tri(out, slot, a, b, c, look, tint) {
  let n = cross(sub(b, a), sub(c, a));
  if (Math.hypot(...n) < 1e-5) return;
  if (dot(n, look) < 0) {
    [b, c] = [c, b];
    n = n.map((v) => -v);
  }
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    unit(n),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, look, tint) {
  tri(out, slot, a, b, c, look, tint);
  tri(out, slot, a, c, d, look, tint);
}
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];

/** A straight pipe between two points, without end caps: both ends always sit in something. */
function pipeTo(out, slot, a, b, radius, sides, tint) {
  const axis = unit(sub(b, a));
  const u = unit(cross(axis, Math.abs(axis[1]) < 0.9 ? UP : [1, 0, 0])),
    v = cross(axis, u);
  const at = (c, i) => {
    const t = (2 * Math.PI * i) / sides + Math.PI / 4;
    return c.map((n, k) => n + radius * (Math.cos(t) * u[k] + Math.sin(t) * v[k]));
  };
  for (let i = 0; i < sides; i++) {
    const t = (2 * Math.PI * (i + 0.5)) / sides + Math.PI / 4;
    const look = u.map((n, k) => Math.cos(t) * n + Math.sin(t) * v[k]);
    quad(out, slot, at(a, i), at(b, i), at(b, i + 1), at(a, i + 1), look, tint);
  }
}

/** A box standing on the ellipse: tangent width, depth between two offsets, two heights. */
function block(out, slot, deg, half, o0, o1, y0, y1, tint, { under = true, back = true } = {}) {
  const a = deg - half,
    b = deg + half,
    n = outAt(deg),
    t = [Math.cos(deg * DEG), 0, Math.sin(deg * DEG)];
  const q = (o, y, d) => P(o, y, d);
  quad(
    out,
    slot,
    q(o0, y0, a),
    q(o0, y0, b),
    q(o0, y1, b),
    q(o0, y1, a),
    n.map((v) => -v),
    tint,
  );
  if (back) quad(out, slot, q(o1, y0, a), q(o1, y0, b), q(o1, y1, b), q(o1, y1, a), n, tint);
  quad(
    out,
    slot,
    q(o0, y0, a),
    q(o1, y0, a),
    q(o1, y1, a),
    q(o0, y1, a),
    t.map((v) => -v),
    tint,
  );
  quad(out, slot, q(o0, y0, b), q(o1, y0, b), q(o1, y1, b), q(o0, y1, b), t, tint);
  quad(out, slot, q(o0, y1, a), q(o1, y1, a), q(o1, y1, b), q(o0, y1, b), UP, tint);
  if (under) quad(out, slot, q(o0, y0, a), q(o1, y0, a), q(o1, y0, b), q(o0, y0, b), DOWN, tint);
}

/** A ring strip between two profile points over bearings `list`, seen from `side` (+1 outside or above). */
function sweep(out, slot, list, p, q, look, tint) {
  for (let i = 0; i + 1 < list.length; i++) {
    const a = list[i],
      b = list[i + 1],
      n = outAt((a + b) / 2);
    const l = [n[0] * look[0], look[1], n[2] * look[0]];
    quad(
      out,
      slot,
      P(p[0], p[1], a),
      P(p[0], p[1], b),
      P(q[0], q[1], b),
      P(q[0], q[1], a),
      l,
      typeof tint === 'function' ? tint((a + b) / 2, i) : tint,
    );
  }
}
const range = (from, to, step) => {
  const n = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
};
const merge = (...lists) =>
  [...new Set(lists.flat().map((v) => Math.round(v * 1e4) / 1e4))].sort((a, b) => a - b);
const PAV0 = PAVILION[0] * BAY,
  PAV1 = PAVILION[1] * BAY;

/* ---------------------------------------------------------------- seating */

/** Peaks of the painted zigzag, 45 degrees apart, and its nested triangles [height, half width]. */
const PEAKS = [35, 80, 125, 215, 260, 305, 350].map((v) => (v < PAV1 ? v + 360 : v));
const ZIGZAG = [
  [0.96, 19.8, flame],
  [0.8, 16.3, amber],
  [0.56, 9.5, flame],
  [0.42, 5.5, blue],
];
const wrap = (d) => ((((d - PAV1) % 360) + 360) % 360) + PAV1;
function patternAt(deg, t) {
  const x = wrap(deg);
  let tint = blue;
  for (const p of PEAKS) {
    const d = Math.abs(x - p);
    for (const [h, w, c] of ZIGZAG) if (t < h && d < w * (1 - t / h)) tint = c;
  }
  return tint;
}
/** Bearings in the upper tier (east of the pavilion all round to its west end) as one run. */
const RUN = [PAV1, PAV0 + 360];

function upperTier(out, detail) {
  const at = (t) => mix(UPPER[0], UPPER[1], t);
  const seat = (list, p, q, look, t) =>
    sweep(out, 'seats', list, p, q, look, (deg) => patternAt(deg, t));
  if (detail === 3) {
    const rows = 26;
    for (let r = 0; r < rows; r++) {
      const t = (r + 0.5) / rows,
        a = at(r / rows),
        b = at((r + 1) / rows);
      const edges = PEAKS.flatMap((p) =>
        ZIGZAG.filter(([h]) => t < h).flatMap(([h, w]) => [
          p - w * (1 - t / h),
          p + w * (1 - t / h),
        ]),
      ).filter((v) => v > RUN[0] && v < RUN[1]);
      const list = merge(range(...RUN, BAY / 2), edges);
      seat(list, a, [a[0], b[1]], [-1, 0], t);
      seat(list, [a[0], b[1]], b, [0, 1], t);
    }
  } else {
    // The same pattern as whole bands: between two neighboring edges every line is straight.
    const nest = detail ? ZIGZAG : [[0.96, 19.8, mix(mix(flame, amber, 0.55), blue, 0.08)]];
    const corners = PEAKS.flatMap((p) => [p, ...nest.flatMap(([, w]) => [p - w, p + w])]);
    const list = merge(
      RUN,
      detail === 2 ? range(...RUN, BAY) : [],
      corners.filter((v) => v > RUN[0] && v < RUN[1]),
    );
    for (let i = 0; i + 1 < list.length; i++) {
      const [a, b] = [list[i], list[i + 1]],
        m = (a + b) / 2;
      const line = (h, w) => (deg) =>
        Math.max(0, ...PEAKS.map((p) => h * (1 - Math.abs(deg - p) / w)));
      const cuts = [() => 1, ...nest.map(([h, w]) => line(h, w)), () => 0];
      for (let k = 0; k + 1 < cuts.length; k++) {
        const [t0a, t0b, t1a, t1b] = [cuts[k + 1](a), cuts[k + 1](b), cuts[k](a), cuts[k](b)];
        if (cuts[k](m) - cuts[k + 1](m) < 1e-4) continue;
        const tint = k === 0 ? blue : nest[k - 1][2];
        const n = outAt(m);
        quad(
          out,
          'seats',
          P(...at(t0a), a),
          P(...at(t0b), b),
          P(...at(t1b), b),
          P(...at(t1a), a),
          [-n[0], 1, -n[2]],
          tint,
        );
      }
    }
  }
  const smooth = range(...RUN, detail >= 2 ? BAY : BAY * 2);
  // Front rail with its alternating advertising boards, and the slab behind it.
  sweep(out, 'wall', smooth, [UPPER[0][0], 15.4], UPPER[0], [-1, 0], (_, i) =>
    detail ? (i % 2 ? cream : navy) : mix(cream, navy, 0.5),
  );
  if (detail) sweep(out, 'wall', smooth, [UPPER[0][0], 15.4], [-28, 22.3], [0, -1], shade);
  if (detail >= 2) {
    // Aisles, two a bay, and the vomitories that open into every second one.
    const lift = detail === 3 ? 0.86 : 0.07;
    for (const [i, deg] of range(...RUN, BAY / 2).entries()) {
      const half = 0.24,
        [p, q] = UPPER;
      const c = (o, y, d) => P(o, y + lift, d);
      const n = outAt(deg);
      if (i === 0 || deg > RUN[1] - 1) continue;
      quad(
        out,
        'wall',
        c(...p, deg - half),
        c(...p, deg + half),
        c(...q, deg + half),
        c(...q, deg - half),
        [-n[0], 1, -n[2]],
        concrete,
      );
      if (detail === 3)
        for (const s of [-1, 1])
          quad(
            out,
            'wall',
            c(...p, deg + s * half),
            P(p[0], p[1] - 0.1, deg + s * half),
            P(q[0], q[1] - 0.1, deg + s * half),
            c(...q, deg + s * half),
            [s * Math.cos(deg * DEG), 0, s * Math.sin(deg * DEG)],
            concrete,
          );
      const t = i % 2 ? 0.17 : 0.58,
        a = at(t),
        top = a[1] + 3.3,
        rear = at(t + 3.3 / (UPPER[1][1] - UPPER[0][1])),
        w = 0.75;
      quad(
        out,
        'glass',
        P(a[0], a[1], deg - w),
        P(a[0], a[1], deg + w),
        P(a[0], top, deg + w),
        P(a[0], top, deg - w),
        [-n[0], 0, -n[2]],
        dark,
      );
      quad(
        out,
        'wall',
        P(a[0], top, deg - w),
        P(a[0], top, deg + w),
        P(rear[0], top, deg + w),
        P(rear[0], top, deg - w),
        UP,
        cream,
      );
      for (const s of [-1, 1])
        tri(
          out,
          'wall',
          P(a[0], a[1], deg + s * w),
          P(a[0], top, deg + s * w),
          P(rear[0], top, deg + s * w),
          [s * Math.cos(deg * DEG), 0, s * Math.sin(deg * DEG)],
          cream,
        );
    }
  }
}

/** The four mapped tunnels through the lower tier: bearings, how far they reach, floor color. */
const TUNNELS = [
  { a: 260, b: 268.7, to: -40, floor: slab },
  { a: 347.5, b: 366.5, to: -47, floor: slab },
  { a: 82, b: 91, to: -40, floor: slab },
  { a: 165.3, b: 182.3, to: -47, floor: tarp },
];
const lowerY = (o) =>
  LOWER[0][1] + ((o - LOWER[0][0]) * (LOWER[1][1] - LOWER[0][1])) / (LOWER[1][0] - LOWER[0][0]);
/** Amber in the north-west, running to red in the south-east. */
const lowerTint = (deg) => mix(rgb('ee8a34'), rgb('dc5c38'), (1 - Math.cos((deg + 45) * DEG)) / 2);

function lowerTier(out, detail) {
  const step = [BAY * 2, BAY * 2, BAY, BAY][detail];
  const grid = range(0, 360, step);
  const tunnels = detail ? TUNNELS : [];
  const list = merge(
    grid,
    tunnels.flatMap(({ a, b }) => [a % 360, b % 360]),
  );
  const rows = [1, 1, 6, 20][detail];
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i], list[i + 1]],
      m = (a + b) / 2,
      n = outAt(m),
      inward = [-n[0], 0, -n[2]];
    const hit = tunnels.find((t) => (m > t.a && m < t.b) || (m + 360 > t.a && m + 360 < t.b));
    const from = hit ? hit.to : LOWER[0][0],
      tint = lowerTint(m);
    if (hit) {
      quad(
        out,
        'turf',
        P(LOWER[0][0], 0.46, a),
        P(LOWER[0][0], 0.46, b),
        P(from, 0.46, b),
        P(from, 0.46, a),
        UP,
        hit.floor,
      );
      quad(
        out,
        'wall',
        P(from, 0.4, a),
        P(from, 0.4, b),
        P(from, lowerY(from), b),
        P(from, lowerY(from), a),
        inward,
        shade,
      );
    } else if (detail)
      quad(
        out,
        'wall',
        P(from, 0.2, a),
        P(from, 0.2, b),
        P(from, 1.6, b),
        P(from, 1.6, a),
        inward,
        cream,
      );
    const count = Math.max(1, Math.round((rows * (LOWER[1][0] - from)) / 35.8));
    for (let r = 0; r < count; r++) {
      const o0 = from + ((LOWER[1][0] - from) * r) / count,
        o1 = from + ((LOWER[1][0] - from) * (r + 1)) / count,
        y0 = lowerY(o0),
        y1 = lowerY(o1);
      if (rows === 1) {
        const low = detail ? y0 : 0.42;
        quad(
          out,
          'seats',
          P(o0, low, a),
          P(o0, low, b),
          P(o1, y1, b),
          P(o1, y1, a),
          [-n[0], 2, -n[2]],
          tint,
        );
        continue;
      }
      quad(out, 'seats', P(o0, y0, a), P(o0, y0, b), P(o0, y1, b), P(o0, y1, a), inward, tint);
      quad(out, 'seats', P(o0, y1, a), P(o0, y1, b), P(o1, y1, b), P(o1, y1, a), UP, tint);
    }
    // The shaded back of the tier under the upper deck.
    if (detail)
      quad(
        out,
        'glass',
        P(LOWER[1][0], 12.6, a),
        P(LOWER[1][0], 12.6, b),
        P(LOWER[1][0], 15.7, b),
        P(LOWER[1][0], 15.7, a),
        inward,
        shade,
      );
  }
  for (const { a, b, to } of tunnels)
    for (const [deg, s] of [
      [a, 1],
      [b, -1],
    ]) {
      const look = [s * Math.cos(deg * DEG), 0, s * Math.sin(deg * DEG)];
      const top = detail >= 2 ? 0.75 : 0;
      quad(
        out,
        'wall',
        P(LOWER[0][0], 0.3, deg),
        P(to, 0.3, deg),
        P(to, lowerY(to) + top, deg),
        P(LOWER[0][0], 1.6 + top, deg),
        look,
        cream,
      );
      if (top)
        quad(
          out,
          'wall',
          P(LOWER[0][0], 1, deg),
          P(to, lowerY(to) - 0.4, deg),
          P(to, lowerY(to) + top, deg),
          P(LOWER[0][0], 1.6 + top, deg),
          look.map((v) => -v),
          cream,
        );
    }
  if (detail >= 2) {
    for (const deg of range(0, 360 - BAY / 2, BAY / 2)) {
      const at = (deg + 1.7) % 360;
      if (TUNNELS.some((t) => [at, at + 360].some((v) => v > t.a - 0.8 && v < t.b + 0.8))) continue;
      const n = outAt(at),
        up = detail === 3 ? 0.66 : 1.5,
        half = 0.26;
      quad(
        out,
        'wall',
        P(-73.3, 1.6 + up, at - half),
        P(-73.3, 1.6 + up, at + half),
        P(-37.7, 13 + up, at + half),
        P(-37.7, 13 + up, at - half),
        [-n[0], 2, -n[2]],
        concrete,
      );
      for (const s of [-1, 1])
        quad(
          out,
          'wall',
          P(-73.3, 1.6 + up, at + s * half),
          P(-37.7, 13 + up, at + s * half),
          P(-37.7, 12.8, at + s * half),
          P(-73.3, 1.4, at + s * half),
          [s * Math.cos(at * DEG), 0, s * Math.sin(at * DEG)],
          concrete,
        );
    }
  }
  if (!detail) return;
  // Glazed boxes over the northern end of the lower tier.
  const boxes = range(349, 388, detail >= 2 ? BAY : BAY * 2);
  sweep(out, 'wall', boxes, [-44.2, 10.4], [-44.2, 12.2], [-1, 0], pavilionWall);
  sweep(out, 'glass', boxes, [-44.2, 12.2], [-44.2, 14.3], [-1, 0], glassTint);
  sweep(out, 'wall', boxes, [-44.2, 14.3], [-44.2, 15.1], [-1, 0], pavilionWall);
  sweep(out, 'wall', boxes, [-44.2, 15.1], [-37.9, 15.35], [0, 1], pavilionWall);
  for (const [deg, s] of [
    [boxes[0], -1],
    [boxes.at(-1), 1],
  ])
    quad(
      out,
      'wall',
      P(-44.2, 10.4, deg),
      P(-37.7, 12.4, deg),
      P(-37.7, 15.35, deg),
      P(-44.2, 15.1, deg),
      [s * Math.cos(deg * DEG), 0, s * Math.sin(deg * DEG)],
      pavilionWall,
    );
  // Sight screens at the two ends of the pitch.
  for (const deg of [357, 173.8]) block(out, 'glass', deg, 5, -51.5, -50.8, 0.4, 5.4, dark);
}

/* ---------------------------------------------------------------- field */

function clip(poly, a, b, c) {
  // Keep the part of a convex polygon where a x + b z <= c.
  const kept = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i],
      q = poly[(i + 1) % poly.length];
    const dp = a * p[0] + b * p[1] - c,
      dq = a * q[0] + b * q[1] - c;
    if (dp <= 0) kept.push(p);
    if (dp * dq < 0)
      kept.push([p[0] + ((q[0] - p[0]) * dp) / (dp - dq), p[1] + ((q[1] - p[1]) * dp) / (dp - dq)]);
  }
  return kept;
}
function flat(out, slot, poly, y, tint) {
  for (let i = 1; i + 1 < poly.length; i++)
    tri(
      out,
      slot,
      [poly[0][0], y, poly[0][1]],
      [poly[i][0], y, poly[i][1]],
      [poly[i + 1][0], y, poly[i + 1][1]],
      UP,
      tint,
    );
}
function field(out, detail) {
  const n = [18, 26, 52, 52][detail],
    y = 0.42;
  const edge = Array.from({ length: n }, (_, i) => {
    const p = P(-73.35, 0, (360 * i) / n);
    return [p[0], p[2]];
  });
  if (detail === 0) flat(out, 'turf', edge, y, grass[2]);
  else {
    // Mown bands on the diagonal; close up they are crossed by a second set.
    const w = detail === 1 ? 14 : 8.4,
      c = Math.SQRT1_2,
      cross2 = detail === 3;
    for (let i = -Math.ceil(84 / w); i < 84 / w; i++) {
      let band = clip(edge, c, c, (i + 1) * w);
      band = clip(band, -c, -c, -i * w);
      if (band.length < 3) continue;
      if (!cross2) {
        flat(out, 'turf', band, y, grass[Math.abs(i) % 2]);
        continue;
      }
      for (let j = -Math.ceil(84 / w); j < 84 / w; j++) {
        let cell = clip(band, c, -c, (j + 1) * w);
        cell = clip(cell, -c, c, -j * w);
        if (cell.length >= 3)
          flat(out, 'turf', cell, y, mix(grass[Math.abs(i) % 2], grass[Math.abs(j) % 2], 0.35));
      }
    }
  }
  // The block of pitches, on the line between the two mapped end tunnels.
  const turn = 5.8 * DEG,
    spin = (x, z) => [
      1.5 + x * Math.cos(turn) + z * Math.sin(turn),
      2 - x * Math.sin(turn) + z * Math.cos(turn),
    ];
  const plate = (w, l, h, tint, x = 0) =>
    flat(
      out,
      'turf',
      [spin(x - w, -l), spin(x + w, -l), spin(x + w, l), spin(x - w, l)],
      y + h,
      tint,
    );
  plate(16.8, 12, 0.05, detail ? wicket : mix(wicket, grass[2], 0.2));
  if (detail >= 2) for (const x of [-9.2, -3.05, 3.05, 9.2]) plate(1.4, 10.1, 0.09, strip, x);
  if (detail >= 2) {
    const line = range(0, 360, 360 / 52);
    for (let i = 0; i < 52; i++) {
      const [a, b] = [line[i], line[i + 1]];
      quad(
        out,
        'turf',
        P(-81.2, y + 0.05, a),
        P(-81.2, y + 0.05, b),
        P(-80.6, y + 0.05, b),
        P(-80.6, y + 0.05, a),
        UP,
        rope,
      );
    }
  }
}

/* ---------------------------------------------------------------- roof */

const RING = [41.6, 51.9];
function roof(out, detail) {
  const n = [26, 52, 104, 104][detail],
    half = 360 / n;
  // Membrane: down at each column bay's radial, up between them near the outer edge.
  const line = (i) => {
    const mid = detail >= 2 ? i % 2 : 0.5;
    return [
      [-0.5, 42.3],
      [-5.2, 43.7 + 2.1 * mid],
      [-18, 46.9 - 1.1 * mid],
      [-32, 46.8 - 0.4 * mid],
    ];
  };
  for (let i = 0; i < n; i++) {
    const a = i * half,
      b = a + half,
      p = line(i),
      q = line(i + 1),
      nOut = outAt(a + half / 2);
    const last = p.length - 1;
    const pieces =
      detail === 0
        ? [[0, last]]
        : detail === 1
          ? [
              [0, 1],
              [1, last],
            ]
          : [
              [0, 1],
              [1, 2],
              [2, last],
            ];
    for (const [j, k] of pieces) {
      const tint = i % 2 ? white2 : white;
      quad(
        out,
        'roof',
        P(...p[j], a),
        P(...q[j], b),
        P(...q[k], b),
        P(...p[k], a),
        [nOut[0] * 0.3, 1, nOut[2] * 0.3],
        tint,
      );
      const low = ([o, y]) => [o, y - 0.4];
      if (detail >= 2)
        quad(
          out,
          'roof',
          P(...low(p[j]), a),
          P(...low(q[j]), b),
          P(...low(q[k]), b),
          P(...low(p[k]), a),
          [-nOut[0] * 0.3, -1, -nOut[2] * 0.3],
          lining,
        );
    }
    if (detail < 2)
      quad(
        out,
        'roof',
        P(-0.5, 41.9, a),
        P(-0.5, 41.9, b),
        P(q[last][0], q[last][1] - 0.4, b),
        P(p[last][0], p[last][1] - 0.4, a),
        [-nOut[0] * 0.3, -1, -nOut[2] * 0.3],
        lining,
      );
    if (!detail) continue;
    // Inner edge beam and the outer edge of the skin.
    const e0 = p[last],
      e1 = q[last];
    quad(
      out,
      'metal',
      P(e0[0], e0[1], a),
      P(e1[0], e1[1], b),
      P(e1[0], e1[1] - 0.95, b),
      P(e0[0], e0[1] - 0.95, a),
      [-nOut[0], 0, -nOut[2]],
      white,
    );
    if (detail >= 2) {
      quad(
        out,
        'metal',
        P(e0[0], e0[1] - 0.95, a),
        P(e1[0], e1[1] - 0.95, b),
        P(e1[0] + 0.5, e1[1] - 0.95, b),
        P(e0[0] + 0.5, e0[1] - 0.95, a),
        DOWN,
        lining,
      );
      quad(
        out,
        'metal',
        P(e0[0] + 0.5, e0[1] - 0.95, a),
        P(e1[0] + 0.5, e1[1] - 0.95, b),
        P(e1[0] + 0.5, e1[1] - 0.3, b),
        P(e0[0] + 0.5, e0[1] - 0.3, a),
        nOut,
        lining,
      );
      quad(
        out,
        'roof',
        P(p[0][0], p[0][1], a),
        P(q[0][0], q[0][1], b),
        P(q[0][0], q[0][1] - 0.4, b),
        P(p[0][0], p[0][1] - 0.4, a),
        nOut,
        white,
      );
    }
  }
}

function truss(out, detail) {
  const bays = detail ? BAYS : BAYS / 2,
    step = 360 / bays,
    sides = [3, 3, 4, 8][detail];
  const [low, high] = RING;
  const chords = detail >= 2 ? BAYS * 2 : BAYS / 2;
  for (let i = 0; i < chords; i++) {
    const a = (i * 360) / chords,
      b = a + 360 / chords;
    pipeTo(out, 'metal', P(0, high, a), P(0, high, b), 0.72, sides, pipe);
    if (detail) pipeTo(out, 'metal', P(0, low, a), P(0, low, b), 0.72, sides, pipe);
  }
  for (let i = 0; i < bays; i++) {
    const a = i * step,
      m = a + step / 2,
      r = detail ? 0.4 : 0.8;
    if (!detail) {
      // One long zigzag stands for the web of the truss.
      pipeTo(
        out,
        'metal',
        P(0, i % 2 ? high : low, a),
        P(0, i % 2 ? low : high, a + step),
        r,
        sides,
        pipe,
      );
      continue;
    }
    pipeTo(out, 'metal', P(0, low, a), P(0, high, m), r, sides, pipe);
    pipeTo(out, 'metal', P(0, high, m), P(0, low, a + step), r, sides, pipe);
    if (detail >= 2) {
      pipeTo(out, 'metal', P(0, low, a), P(0, high, a), 0.3, 4, pipe);
      pipeTo(out, 'metal', P(0, low, m), P(0, high, m), 0.3, 4, pipe);
      // Radial arms that carry the skin inward.
      pipeTo(out, 'metal', P(-0.2, low + 0.1, a), P(-31.6, 45.7, a), 0.36, 4, concrete);
    }
  }
}

function columns(out, detail) {
  const bays = detail ? BAYS : BAYS / 2,
    step = 360 / bays,
    sides = [3, 3, 5, 8][detail];
  for (let i = 0; i < bays; i++) {
    const a = i * step,
      m = a + step / 2;
    if (m > PAV0 && m < PAV1) continue;
    const foot = P(-5.6, DECK - 0.2, m),
      r = detail ? 0.56 : 1.1;
    if (!detail) {
      pipeTo(
        out,
        'metal',
        P(-5.6, DECK - 0.2, i % 2 ? a : a + step),
        P(0, RING[0], i % 2 ? a + step : a),
        r,
        sides,
        pipe,
      );
      continue;
    }
    pipeTo(out, 'metal', foot, P(0, RING[0], a), r, sides, pipe);
    pipeTo(out, 'metal', foot, P(0, RING[0], a + step), r, sides, pipe);
  }
  // Short posts from the pavilion to the ring.
  if (detail >= 2)
    for (const deg of range(PAV0 + BAY, PAV1 - BAY, BAY))
      pipeTo(out, 'metal', P(-6.6, 39.6, deg), P(-0.2, RING[0], deg), 0.5, sides, pipe);
}

/* ---------------------------------------------------------------- stands from outside */

const under = (o) => 22.3 + ((o + 28) * (36.6 - 22.3)) / (28 - 8.2);
function concourse(out, detail) {
  const list = range(...RUN, [BAY * 2, BAY * 2, BAY, BAY / 2][detail]);
  if (!detail) {
    sweep(out, 'wall', list, [-22, DECK - 0.1], [-8.2, 36.6], [1, -0.4], mix(shade, dark, 0.4));
    sweep(out, 'wall', list, [-8.2, 36.6], [-6.5, 40], [1, 0], cream);
    return;
  }
  // Raking underside of the upper tier, dark behind the columns, over a set-back wall.
  sweep(out, 'wall', list, [-28, 22.3], [-8.2, 36.6], [0.6, -1], shade);
  sweep(out, 'glass', list, [-28, DECK - 0.1], [-28, 22.4], [1, 0], dark);
  // Rear parapet of the top row: solid band, slatted band, cap.
  const o = -6.5;
  {
    sweep(out, 'wall', list, [o, 35.3], [o, 37.2], [1, 0], cream);
    sweep(
      out,
      'glass',
      list,
      [o, 37.2],
      [o, 39.4],
      [1, 0],
      detail === 3 ? shade : mix(shade, cream, 0.45),
    );
    sweep(out, 'wall', list, [o, 39.4], [o, 40], [1, 0], cream);
    sweep(out, 'wall', list, [-8.2, 35.3], [o, 35.3], [0, -1], shade);
    sweep(out, 'wall', list, [-8.2, 35.3], [-8.2, 36.7], [-1, 0], shade);
    sweep(out, 'wall', list, [o, 40], [-7.2, 40], [0, 1], cream);
    sweep(out, 'wall', list, [-7.2, 38.4], [-7.2, 40], [-1, 0], cream);
  }
  if (detail < 2) return;
  if (detail === 3)
    for (const deg of range(RUN[0] + BAY / 12, RUN[1] - BAY / 12, BAY / 6)) {
      const n = outAt(deg);
      quad(
        out,
        'wall',
        P(-6.4, 37.2, deg - 0.13),
        P(-6.4, 37.2, deg + 0.13),
        P(-6.4, 39.4, deg + 0.13),
        P(-6.4, 39.4, deg - 0.13),
        n,
        cream,
      );
    }
  for (const deg of range(RUN[0] + BAY / 2, RUN[1] - BAY / 2, BAY)) {
    pipeTo(out, 'wall', P(-7.6, 36, deg), P(-15.8, DECK, deg), 0.85, 4, cream);
    // Curved stair landings, stacked in front of the wall.
    for (let k = detail === 3 ? 0 : 1; k < 4; k += detail === 3 ? 1 : 2) {
      const y = 15 + 2.6 * k;
      if (y > under(-17.5 + 0.9 * k) - 1.2) continue;
      block(
        out,
        'wall',
        deg + 0.6,
        1.5 - 0.12 * k,
        -21.5 + 0.9 * k,
        -16.8 + 0.9 * k,
        y,
        y + 0.75,
        concrete,
      );
    }
  }
}

/* ---------------------------------------------------------------- south pavilion */

function pavilion(out, detail) {
  const step = [BAY * 5, BAY * 2.5, BAY, BAY][detail],
    list = range(PAV0, PAV1, step),
    wall = -6.2;
  // Closed outer wall with the rows of brown shades.
  sweep(
    out,
    'wall',
    list,
    [wall, DECK - 0.1],
    [wall, 40],
    [1, 0],
    detail ? pavilionWall : mix(pavilionWall, petal, 0.4),
  );
  sweep(out, 'wall', list, [wall, 40], [-20.5, 40], [0, 1], pavilionWall);
  if (detail) {
    const rows = 5,
      count = detail >= 2 ? 10 : 5,
      a0 = PAV0 + BAY * 1.35,
      a1 = PAV1 - BAY * 1.35,
      w = (a1 - a0) / count;
    for (let r = 0; r < rows; r++) {
      const y = 15.6 + 4.7 * r;
      const n = r % 2 ? count - 1 : count,
        from = a0 + (r % 2 ? w / 2 : 0);
      if (detail >= 2)
        sweep(
          out,
          'glass',
          range(from + 0.4, from + n * w - 0.4, w),
          [wall + 0.05, y - 1.9],
          [wall + 0.05, y - 0.05],
          [1, 0],
          glassTint,
        );
      for (let k = 0; k < n; k++) {
        const L = from + k * w,
          R = L + w,
          m = L + w / 2;
        const parts = detail >= 2 ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.5, 1];
        const lip = (t) =>
          P(
            wall + 0.12 + 3.4 * Math.sin(Math.PI * t),
            y + 0.5 * Math.sin(Math.PI * t),
            L + (R - L) * t,
          );
        const crest = (t) =>
          P(wall + 0.06, y + 0.12 + 3.5 * Math.sin(Math.PI * t) ** 1.5, L + (R - L) * t);
        const root = (t) => P(wall + 0.06, y - 0.05, L + (R - L) * t);
        const o = outAt(m);
        for (let j = 0; j + 1 < parts.length; j++) {
          const [s, t] = [parts[j], parts[j + 1]];
          quad(out, 'metal', lip(s), lip(t), crest(t), crest(s), [o[0], 1, o[2]], petal);
          quad(
            out,
            'metal',
            lip(s),
            lip(t),
            root(t),
            root(s),
            [o[0] * 0.1, -1, o[2] * 0.1],
            petalUnder,
          );
        }
      }
    }
    if (detail >= 2)
      for (const deg of [PAV0 + BAY * 0.62, PAV1 - BAY * 0.62])
        for (const y of [21, 27.6])
          block(out, 'wall', deg, 1.9, wall - 0.1, wall + 0.7, y, y + 5.4, cream, { back: true });
  }
  // The stand inside: a terrace, two balconies and the glazed top floor.
  sweep(out, 'wall', list, [UPPER[0][0], 15.4], UPPER[0], [-1, 0], cream);
  sweep(out, 'seats', list, UPPER[0], [-28.5, 23.4], [-0.6, 1], blue);
  const floors = [
    [-28.5, 23.4, 28.6],
    [-25.5, 28.6, 33.6],
    [-20.5, 33.6, 40],
  ];
  for (const [i, [o, y0, y1]] of floors.entries()) {
    if (!detail) {
      sweep(out, 'wall', list, [o, y0], [o, y1], [-1, 0], mix(pavilionWall, glassTint, 0.45));
      if (i < 2) sweep(out, 'seats', list, [o, y1], [floors[i + 1][0], y1], [0, 1], blue);
      continue;
    }
    sweep(out, 'wall', list, [o, y0], [o, y0 + 1.3], [-1, 0], pavilionWall);
    sweep(out, 'glass', list, [o, y0 + 1.3], [o, y1 - 0.9], [-1, 0], glassTint);
    sweep(out, 'wall', list, [o, y1 - 0.9], [o, y1], [-1, 0], pavilionWall);
    if (i < 2) sweep(out, 'seats', list, [o, y1], [floors[i + 1][0], y1], [0, 1], blue);
    if (detail >= 2)
      for (const deg of range(PAV0 + BAY / 2, PAV1 - BAY / 2, BAY / 2)) {
        const n = outAt(deg);
        quad(
          out,
          'wall',
          P(o - 0.06, y0 + 1.3, deg - 0.16),
          P(o - 0.06, y0 + 1.3, deg + 0.16),
          P(o - 0.06, y1 - 0.9, deg + 0.16),
          P(o - 0.06, y1 - 0.9, deg - 0.16),
          [-n[0], 0, -n[2]],
          pavilionWall,
        );
      }
  }
  // End walls, which close the bowl's cross section on both sides of the pavilion.
  const stations = [
    [-38, 15.4, 17.4],
    [-28.5, 12.1, 23.9],
    [-28.5, 12.1, 28.6],
    [-25.5, 12.1, 28.6],
    [-25.5, 12.1, 33.6],
    [-20.5, 12.1, 33.6],
    [-20.5, 12.1, 40],
    [wall, 12.1, 40],
  ];
  for (const deg of [PAV0, PAV1])
    for (let i = 0; i + 1 < stations.length; i++) {
      const [a, la, ha] = stations[i],
        [b, lb, hb] = stations[i + 1];
      if (a === b) continue;
      for (const s of detail ? [-1, 1] : [deg === PAV0 ? -1 : 1]) {
        const d = deg + s * 0.09;
        quad(
          out,
          'wall',
          P(a, i ? la : 15.4, d),
          P(b, i ? lb : 22, d),
          P(b, hb, d),
          P(a, ha, d),
          [s * Math.cos(deg * DEG), 0, s * Math.sin(deg * DEG)],
          pavilionWall,
        );
      }
      // Narrow tops, so that the wall has thickness from above.
      if (detail)
        quad(
          out,
          'wall',
          P(a, ha, deg - 0.09),
          P(a, ha, deg + 0.09),
          P(b, hb, deg + 0.09),
          P(b, hb, deg - 0.09),
          UP,
          pavilionWall,
        );
    }
}

/* ---------------------------------------------------------------- deck, plaza and ramp */

/** Deck edge beyond the outline [bearing, meters]; the mapped service roads stay outside it. */
const EDGE = [
  [-9.5, 36.5],
  [0, 15],
  [4, 10],
  [10.5, 4],
  [15, 2],
  [19, 2],
  [24, 6],
  [140, 6],
  [180, 10],
  [196, 10.5],
  [215, 7.5],
  [230, 3.4],
  [240, 0.7],
  [250, 0.9],
  [260, 5.5],
  [275, 15],
  [293, 23],
  [305, 31],
  [316, 51],
];
/** Corners of the wide northern plaza, west to east (x, z), and the foot of its ramp. */
const PLAZA = [
  [-124.5, -192],
  [-76, -226],
];
const FOOT = [
  [-180.6, -271.6],
  [-145, -296.5],
];
function edgeOff(deg) {
  const i = Math.max(
    1,
    EDGE.findIndex(([d]) => d >= deg),
  );
  const [a, x] = EDGE[i - 1],
    [b, y] = EDGE[i];
  return x + ((y - x) * (deg - a)) / (b - a);
}
function deck(out, detail) {
  const step = [BAY * 4, BAY * 3, BAY, BAY][detail];
  const ringList = merge(
    range(EDGE[0][0], EDGE.at(-1)[0], step),
    detail > 1 ? EDGE.map(([d]) => d) : [0, 14, 232, 293],
  );
  const inner = -28.2,
    lip = detail ? 13 : DECK;
  // Outline of the raised floor, clockwise from the north wall round to the plaza's west corner.
  const outline = ringList.map((deg) => {
    const p = P(edgeOff(deg), 0, deg);
    return [p[0], p[2]];
  });
  for (let i = 0; i + 1 < ringList.length; i++) {
    const [a, b] = [ringList[i], ringList[i + 1]],
      [p, q] = [outline[i], outline[i + 1]];
    quad(
      out,
      'wall',
      P(inner, DECK, a),
      P(inner, DECK, b),
      [q[0], DECK, q[1]],
      [p[0], DECK, p[1]],
      UP,
      deckTop,
    );
  }
  // The plaza floor joins the ring between its two ends.
  const from = EDGE.at(-1)[0],
    to = 360 + EDGE[0][0];
  const outer = [outline.at(-1), PLAZA[0], PLAZA[1], outline[0]];
  const bearings = [from, 327, 341.4, to];
  for (let i = 0; i < 3; i++) {
    const parts = detail > 1 ? 3 : 2;
    for (let k = 0; k < parts; k++) {
      const t0 = k / parts,
        t1 = (k + 1) / parts;
      const a = bearings[i] + (bearings[i + 1] - bearings[i]) * t0,
        b = bearings[i] + (bearings[i + 1] - bearings[i]) * t1;
      const p = mix(outer[i], outer[i + 1], t0),
        q = mix(outer[i], outer[i + 1], t1);
      quad(
        out,
        'wall',
        P(inner, DECK, a),
        P(inner, DECK, b),
        [q[0], DECK, q[1]],
        [p[0], DECK, p[1]],
        UP,
        deckTop,
      );
    }
  }
  // Edge: parapet, slab, and the open storeys under it, closed by a set-back wall.
  const west = [outline.at(-1), PLAZA[0]],
    east = [PLAZA[1], outline[0]];
  const chain = [east[0], ...outline, west[1]];
  const back = chain.map((p, i) => {
    const a = chain[Math.max(0, i - 1)],
      b = chain[Math.min(chain.length - 1, i + 1)];
    const t = unit([b[0] - a[0], 0, b[1] - a[1]]);
    return { p, n: [t[2], 0, -t[0]] };
  });
  const shift = ({ p, n }, d, y) => [p[0] + n[0] * d, y, p[1] + n[2] * d];
  for (let i = 0; i + 1 < back.length; i++) {
    const [a, b] = [back[i], back[i + 1]],
      n = a.n.map((v, k) => v + b.n[k]),
      inward = n.map((v) => -v);
    const solid = i === 0; // the north wall is closed down to the ground
    quad(
      out,
      'wall',
      shift(a, 0, solid ? -1.5 : 10.9),
      shift(b, 0, solid ? -1.5 : 10.9),
      shift(b, 0, lip),
      shift(a, 0, lip),
      n,
      cream,
    );
    if (detail) {
      quad(
        out,
        'wall',
        shift(a, -0.45, DECK),
        shift(b, -0.45, DECK),
        shift(b, -0.45, lip),
        shift(a, -0.45, lip),
        inward,
        cream,
      );
      quad(
        out,
        'wall',
        shift(a, 0, lip),
        shift(b, 0, lip),
        shift(b, -0.45, lip),
        shift(a, -0.45, lip),
        UP,
        cream,
      );
    }
    if (solid) continue;
    const inset = detail ? -5 : -0.05;
    if (detail)
      quad(
        out,
        'wall',
        shift(a, 0, 10.9),
        shift(b, 0, 10.9),
        shift(b, inset, 10.9),
        shift(a, inset, 10.9),
        DOWN,
        shade,
      );
    quad(
      out,
      'glass',
      shift(a, inset, -1.5),
      shift(b, inset, -1.5),
      shift(b, inset, 11),
      shift(a, inset, 11),
      n,
      detail ? dark : mix(dark, cream, 0.22),
    );
    if (detail) {
      // The gallery one storey down.
      quad(
        out,
        'wall',
        shift(a, -0.7, 6.3),
        shift(b, -0.7, 6.3),
        shift(b, -0.7, 7.1),
        shift(a, -0.7, 7.1),
        n,
        concrete,
      );
      quad(
        out,
        'wall',
        shift(a, -0.7, 7.1),
        shift(b, -0.7, 7.1),
        shift(b, inset - 0.2, 7.1),
        shift(a, inset - 0.2, 7.1),
        UP,
        concrete,
      );
      quad(
        out,
        'wall',
        shift(a, -0.7, 6.3),
        shift(b, -0.7, 6.3),
        shift(b, inset - 0.2, 6.3),
        shift(a, inset - 0.2, 6.3),
        DOWN,
        shade,
      );
    }
    if (detail >= 2) {
      const length = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]),
        posts = Math.max(1, Math.round(length / 17));
      for (let k = 0; k < posts; k++) {
        const t = k / posts,
          at = (d, y) => mix(shift(a, d, y), shift(b, d, y), t);
        pipeTo(out, 'wall', at(-1.3, -1.5), at(-1.3, 10.95), 0.62, 4, cream);
      }
    }
  }
  // Closing wall where the solid north wall meets the open side.
  quad(
    out,
    'wall',
    shift(back[1], 0, -1.5),
    shift(back[1], -6, -1.5),
    shift(back[1], -6, 11),
    shift(back[1], 0, 11),
    [1, 0, 0.6],
    cream,
  );
  ramp(out, detail);
}

function ramp(out, detail) {
  const [sw, ne] = PLAZA,
    [fw, fe] = FOOT;
  const top = (p) => [p[0], DECK, p[1]],
    toe = (p) => [p[0], 0.12, p[1]],
    deep = (p) => [p[0], -1.5, p[1]];
  const parts = detail ? 4 : 1;
  for (let i = 0; i < parts; i++) {
    const at = (a, b, t) => mix(top(a), toe(b), t);
    quad(
      out,
      'wall',
      at(sw, fw, i / parts),
      at(ne, fe, i / parts),
      at(ne, fe, (i + 1) / parts),
      at(sw, fw, (i + 1) / parts),
      UP,
      deckTop,
    );
  }
  const west = unit([fw[1] - sw[1], 0, sw[0] - fw[0]]),
    east = west.map((v) => -v);
  const down = unit([fw[0] - sw[0], 0, fw[1] - sw[1]]);
  const wall = (a, b, look, rise) => {
    const lift = (p, y) => [p[0], p[1] + y, p[2]],
      inn = (p, y) => [p[0] - look[0] * 0.6, p[1] + y, p[2] - look[2] * 0.6];
    quad(out, 'wall', deep(a), deep(b), lift(toe(b), rise), lift(top(a), rise), look, cream);
    if (!detail) return;
    quad(
      out,
      'wall',
      inn(top(a), 0),
      inn(toe(b), 0),
      inn(toe(b), rise),
      inn(top(a), rise),
      look.map((v) => -v),
      cream,
    );
    quad(
      out,
      'wall',
      lift(top(a), rise),
      lift(toe(b), rise),
      inn(toe(b), rise),
      inn(top(a), rise),
      UP,
      cream,
    );
    quad(
      out,
      'wall',
      deep(b),
      [deep(b)[0] - look[0] * 0.6, -1.5, deep(b)[2] - look[2] * 0.6],
      inn(toe(b), rise),
      lift(toe(b), rise),
      down,
      cream,
    );
    quad(
      out,
      'wall',
      top(a),
      inn(top(a), 0),
      inn(top(a), rise),
      lift(top(a), rise),
      down.map((v) => -v),
      cream,
    );
  };
  wall(sw, fw, west, detail ? 1.05 : 0);
  wall(ne, fe, east, detail ? 2.4 : 0);
  quad(out, 'wall', deep(fw), deep(fe), toe(fe), toe(fw), down, cream);
  if (detail < 2) return;
  // Blue entrance gates on the plaza.
  const f = [Math.cos(320 * DEG + Math.PI / 2), Math.sin(320 * DEG + Math.PI / 2)];
  for (const [x, z] of [
    [-102, -137],
    [-125, -148],
  ]) {
    const at = (u, y, w) => [x + f[0] * u - f[1] * w, y, z + f[1] * u + f[0] * w];
    const bar = (u0, u1, y0, y1) => {
      const c = [at(u0, y0, -0.5), at(u1, y0, -0.5), at(u1, y0, 0.5), at(u0, y0, 0.5)],
        d = c.map((p) => [p[0], y1, p[2]]);
      const looks = [
        [f[1], 0, -f[0]],
        [f[0], 0, f[1]],
        [-f[1], 0, f[0]],
        [-f[0], 0, -f[1]],
      ];
      for (let k = 0; k < 4; k++)
        quad(out, 'seats', c[k], c[(k + 1) % 4], d[(k + 1) % 4], d[k], looks[k], flag);
      quad(out, 'seats', d[0], d[1], d[2], d[3], UP, flag);
      quad(out, 'seats', c[0], c[1], c[2], c[3], DOWN, flag);
    };
    bar(-5.5, -4, DECK, 16.6);
    bar(4, 5.5, DECK, 16.6);
    bar(-4, 4, 15.2, 16.6);
  }
}

function stadium(out, detail) {
  field(out, detail);
  lowerTier(out, detail);
  upperTier(out, detail);
  pavilion(out, detail);
  concourse(out, detail);
  deck(out, detail);
  columns(out, detail);
  truss(out, detail);
  roof(out, detail);
  // Video boards under the roof's inner edge.
  if (detail)
    for (const deg of [116, 296]) {
      block(out, 'wall', deg, 3.9, -27.4, -25.6, 36.2, 45, shade);
      const n = outAt(deg);
      quad(
        out,
        'glass',
        P(-27.5, 36.8, deg - 3.6),
        P(-27.5, 36.8, deg + 3.6),
        P(-27.5, 44.4, deg + 3.6),
        P(-27.5, 44.4, deg - 3.6),
        [-n[0], 0, -n[2]],
        dark,
      );
    }
}
export const buildSkyline = (out) => stadium(out, 0);
export const buildDistrict = (out) => stadium(out, 1);
export const buildStreet = (out) => stadium(out, 2);
export const buildCloseup = (out) => stadium(out, 3);
