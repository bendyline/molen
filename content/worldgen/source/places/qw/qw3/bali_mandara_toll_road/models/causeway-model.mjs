/** Deterministic exterior of the independently streamed Bali Mandara viaduct sections. */
import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const layout = JSON.parse(readFileSync(new URL('../layout.json', import.meta.url)));
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.92 },
  pavement: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.97 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.17 },
};
const asphalt = [0.103, 0.104, 0.1],
  slab = [0.59, 0.565, 0.511],
  gray = [0.41, 0.425, 0.403];
const pierConcrete = [0.47, 0.459, 0.414],
  white = [0.86, 0.827, 0.734],
  silver = [0.69, 0.702, 0.661];
// Toll gates: ribbed sheet roofs, fired-clay red ornament, blue or gray eaves, yellow letters.
const sheet = [0.62, 0.64, 0.66],
  clay = [0.42, 0.088, 0.035],
  bands = { blue: [0.018, 0.085, 0.36], gray: [0.085, 0.09, 0.1] },
  booth = [0.12, 0.2, 0.32],
  yellow = [0.75, 0.52, 0.05];
const up = [0, 1, 0],
  down = [0, -1, 0];
const levels = { skyline: 0, district: 1, street: 2, closeup: 3, master: 4 };
const mix = (a, b, t) => a + (b - a) * t;
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
function triangle(out, slot, color, points, facing) {
  let n = normalFor(...points);
  if (Math.hypot(...n) < 0.9) return;
  if (dot(n, facing) < 0) {
    points = points.toReversed();
    n = n.map((v) => -v);
  }
  out.addTriangle(slot, '', points, n, undefined, color);
}
function face(out, slot, tint, [a, b, c, d], facing) {
  triangle(out, slot, tint, [a, b, c], facing);
  triangle(out, slot, tint, [a, c, d], facing);
}
function at(lane, s) {
  const rows = lane.centerline;
  if (s <= rows[0][0]) return rows[0];
  if (s >= rows.at(-1)[0]) return rows.at(-1);
  let lo = 0,
    hi = rows.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (rows[m][0] > s) hi = m;
    else lo = m;
  }
  const a = rows[lo],
    b = rows[hi],
    t = (s - a[0]) / (b[0] - a[0]);
  return a.map((v, i) => mix(v, b[i], t));
}
function point([, x, z, y, dx, dz], offset = 0, lift = 0) {
  const scale = Math.hypot(dx, dz);
  return [x - (dz * offset) / scale, y + lift, z + (dx * offset) / scale];
}
const side = (row, sign) => [-row[5] * sign, 0, row[4] * sign];
function reduceRows(rows, tolerance) {
  const last = rows.length - 1,
    keep = new Set([0, last]),
    stack = [[0, last]];
  while (stack.length) {
    const [lo, hi] = stack.pop(),
      a = rows[lo],
      b = rows[hi];
    let best = hi,
      max = tolerance;
    for (let i = lo + 1; i < hi; i++) {
      const r = rows[i],
        t = (r[0] - a[0]) / (b[0] - a[0]);
      const error = Math.hypot(
        r[1] - mix(a[1], b[1], t),
        r[2] - mix(a[2], b[2], t),
        r[3] - mix(a[3], b[3], t),
      );
      if (error > max) {
        best = i;
        max = error;
      }
    }
    if (best === hi) continue;
    keep.add(best);
    stack.push([lo, best], [best, hi]);
  }
  return rows.filter((_, i) => keep.has(i));
}
function sweep(out, slot, color, a, b, inner, y0, outer, y1, facing) {
  face(
    out,
    slot,
    color,
    [point(a, inner, y0), point(b, inner, y0), point(b, outer, y1), point(a, outer, y1)],
    facing,
  );
}
function eachSpan(rows, draw) {
  for (let i = 1; i < rows.length; i++) draw(rows[i - 1], rows[i]);
}
/** End normals are sampled before section cuts, so all LODs meet the neighboring deck edges. */
function deck(out, lane, detail, rows) {
  const w = lane.halfWidth;
  eachSpan(rows, (a, b) => {
    sweep(out, 'pavement', asphalt, a, b, -w, 0, w, 0, up);
    if (detail === 0) return;
    for (const sign of [-1, 1]) {
      const edge = w * sign,
        n = side(a, sign),
        lower = (w - 0.36) * sign;
      sweep(out, 'concrete', slab, a, b, edge, -0.21, edge, 0, n);
      if (detail > 0) sweep(out, 'concrete', gray, a, b, lower, -0.66, edge, -0.21, n);
    }
    if (detail > 0) sweep(out, 'concrete', gray, a, b, -w + 0.36, -0.66, w - 0.36, -0.66, down);
  });
}
function parapets(out, lane, rows, detail) {
  if (detail === 0) return;
  const w = lane.halfWidth;
  for (const sign of [-1, 1]) {
    // An opening may belong to one side only: the side where another deck joins.
    const openings = lane.barriers.filter(([, , only]) => only === undefined || only === sign);
    const open = (station) => openings.some(([from, to]) => station >= from && station <= to);
    const extra = openings.flatMap(([from, to]) => [at(lane, from), at(lane, to)]);
    const spanRows = [...rows, ...extra]
      .sort((a, b) => a[0] - b[0])
      .filter((r, i, a) => !i || r[0] - a[i - 1][0] > 0.011);
    eachSpan(spanRows, (a, b) => {
      if (open((a[0] + b[0]) / 2)) return;
      const outside = (w - 0.043) * sign,
        inside = (w - 0.38) * sign,
        n = side(a, sign);
      sweep(out, 'concrete', slab, a, b, inside, 0.57, outside, 0.57, up);
      sweep(out, 'concrete', slab, a, b, outside, 0, outside, 0.57, n);
      if (detail < 2) return;
      sweep(
        out,
        'concrete',
        slab,
        a,
        b,
        inside,
        0,
        inside,
        0.57,
        n.map((v) => -v),
      );
      const rail = (w - 0.155) * sign;
      sweep(out, 'steel', silver, a, b, rail - 0.036, 0.91, rail + 0.036, 0.91, up);
      sweep(out, 'steel', silver, a, b, rail, 0.84, rail, 0.91, n);
      if (detail >= 3)
        sweep(
          out,
          'steel',
          silver,
          a,
          b,
          rail + 0.008,
          0.84,
          rail + 0.008,
          0.91,
          n.map((v) => -v),
        );
    });
    if (detail < 2) continue;
    const stride = detail === 2 ? 36 : detail === 3 ? 14.7 : 6.75;
    for (let s = (Math.floor(lane.from / stride) + 1) * stride; s < lane.to - 0.1; s += stride) {
      if (open(s)) continue;
      const row = at(lane, s),
        offset = (w - 0.15) * sign;
      beam(out, 'steel', point(row, offset, 0.57), point(row, offset, 0.89), 0.065, 0.086, silver);
    }
  }
}
/** True on the pavement of a toll plaza. Its lanes are marked by the islands, not by lines. */
function onPlaza(aprons, [x, , z]) {
  return aprons.some(({ rows }) =>
    rows.some((b, i) => {
      if (!i) return false;
      const a = rows[i - 1],
        ring = [
          [a[0], a[1]],
          [b[0], b[1]],
          [b[2], b[3]],
          [a[2], a[3]],
        ];
      let inside = false;
      for (let j = 0, k = 3; j < 4; k = j++) {
        const [px, pz] = ring[j],
          [qx, qz] = ring[k];
        if (pz > z !== qz > z && x < ((qx - px) * (z - pz)) / (qz - pz) + px) inside = !inside;
      }
      return inside;
    }),
  );
}
function lines(out, lane, rows, detail, aprons = []) {
  if (detail < 2) return;
  const w = lane.halfWidth;
  const stripe = (a, b, x, half, lift) =>
    sweep(out, 'pavement', white, a, b, x - half, lift, x + half, lift, up);
  for (const edge of [-w + 0.54, w - 0.54])
    eachSpan(rows, (a, b) => {
      if (!aprons.length) return stripe(a, b, edge, 0.055, 0.016);
      // Cut the line where it would run over a plaza.
      const n = Math.max(1, Math.ceil((b[0] - a[0]) / 3));
      let run = [];
      const flush = () => {
        if (run.length > 1) stripe(run[0], run.at(-1), edge, 0.055, 0.016);
        run = [];
      };
      for (let i = 0; i <= n; i++) {
        const row = a.map((v, k) => mix(v, b[k], i / n));
        if (onPlaza(aprons, point(row, edge, 0))) flush();
        else run.push(row);
      }
      flush();
    });
  if (lane.kind === 'motorcycle' || lane.kind === 'connector') return;
  const spacing = detail === 2 ? 26 : detail === 3 ? 13 : 10.7;
  for (let s = Math.ceil(lane.from / spacing) * spacing; s < lane.to - 0.2; s += spacing) {
    const end = Math.min(s + (detail === 2 ? 7.8 : 4.1), lane.to),
      [a, b] = [at(lane, s), at(lane, end)];
    if (aprons.length && [a, b].some((r) => onPlaza(aprons, point(r, 0, 0)))) continue;
    stripe(a, b, 0, 0.062, 0.018);
  }
}
function pile(out, pos, foot, detail, radius) {
  const [x, y, z] = pos;
  if (y - foot < 0.3) return;
  const ring = (h, r) =>
    radialRing(h, r, r, detail >= 4 ? 12 : detail === 3 ? 8 : detail === 2 ? 6 : 4, [x, z]);
  const rings =
    detail < 3
      ? [ring(foot, radius), ring(y, radius)]
      : [ring(foot, radius * 1.12), ring(y - 0.32, radius), ring(y, radius * 1.38)];
  loft(out, 'concrete', rings, pierConcrete, { cap: false });
}
function piles(out, lane, detail, sectionPoleBudget, streetStride = 2) {
  const w = lane.halfWidth;
  const stride =
    detail === 0
      ? Math.max(1, Math.ceil(lane.piers.length / sectionPoleBudget))
      : detail === 1
        ? 4
        : detail === 2
          ? streetStride
          : detail === 3
            ? 2
            : 1;
  for (let i = 0; i < lane.piers.length; i += stride) {
    const row = lane.piers[i],
      floor = row[6],
      offsets = detail < 2 || w < 2.3 ? [0] : [-w * 0.51, w * 0.51];
    for (const offset of offsets)
      pile(out, point(row, offset, -0.72), floor, detail, offsets.length === 1 ? 0.39 : 0.3);
    if (detail < 2) continue;
    beam(
      out,
      'concrete',
      point(row, -w * 0.77, -0.76),
      point(row, w * 0.77, -0.76),
      0.73,
      detail === 2 ? 0.26 : 0.43,
      slab,
    );
    if (detail === 4)
      for (const p of offsets) {
        beam(out, 'steel', point(row, p, -0.64), point(row, p, -0.43), 0.41, 0.39, gray);
      }
  }
}
function lighting(out, lane, detail) {
  if (detail < 2 || lane.kind !== 'road') return;
  const spacing = detail < 4 ? 102 : 57.8;
  const offset = lane.halfWidth - 0.34;
  for (let s = Math.ceil(lane.from / spacing) * spacing; s < lane.to - 1.1; s += spacing) {
    // No lamp where it would stand in a joining lane or pierce a deck above.
    if (lane.unlit?.some(([from, to]) => s >= from && s <= to)) continue;
    const row = at(lane, s);
    const base = point(row, offset, 0.58),
      top = point(row, offset, 7.7),
      end = point(row, offset - 2.34, 8.02);
    beam(out, 'steel', base, top, 0.128, 0.146, silver);
    if (detail >= 3) beam(out, 'steel', top, end, 0.094, 0.12, silver);
    beam(out, 'steel', end, point(row, offset - 2.67, 7.99), 0.15, 0.11, white);
  }
}
/** The widened toll plaza beside the running lanes, a little lower so that the lanes stay on top. */
function apron(out, { rows: every, piers }, detail) {
  const rows = detail < 3 ? every.filter((_, i) => i % 2 === 0) : every;
  const edge = (r, right, lift) => [r[right ? 2 : 0], r[4] + lift, r[right ? 3 : 1]];
  eachSpan(rows, (a, b) => {
    face(
      out,
      'pavement',
      asphalt,
      [edge(a, 0, 0), edge(b, 0, 0), edge(b, 1, 0), edge(a, 1, 0)],
      up,
    );
    if (detail === 0) return;
    face(
      out,
      'concrete',
      gray,
      [edge(a, 0, -0.62), edge(b, 0, -0.62), edge(b, 1, -0.62), edge(a, 1, -0.62)],
      down,
    );
    for (const right of detail < 2 ? [] : [0, 1]) {
      const p = edge(a, right, 0),
        q = edge(a, 1 - right, 0);
      const n = [p[0] - q[0], 0, p[2] - q[2]];
      face(
        out,
        'concrete',
        slab,
        [edge(a, right, -0.62), edge(b, right, -0.62), edge(b, right, 0), edge(a, right, 0)],
        n,
      );
      if (!(a[5 + right] && b[5 + right])) continue;
      // The foot reaches into the slab, so that no two faces share its surface.
      beam(out, 'concrete', edge(a, right, 0.23), edge(b, right, 0.23), 0.32, 0.66, slab);
    }
  });
  const stride = detail === 0 ? 6 : detail < 3 ? 3 : 1;
  for (let i = 0; i < piers.length; i += stride) {
    const [x, z, y, floor] = piers[i];
    pile(out, [x, y - 0.62, z], floor, detail, 0.3);
  }
}
const strokes = {
  A: ['0,0 0.5,1 1,0', '0.2,0.38 0.8,0.38'],
  B: ['0,0 0,1 0.75,1 0.95,0.78 0.72,0.53 0,0.53', '0.72,0.53 1,0.28 0.78,0 0,0'],
  D: ['0,0 0,1 0.6,1 1,0.7 1,0.3 0.6,0 0,0'],
  E: ['1,0 0,0 0,1 1,1', '0,0.52 0.8,0.52'],
  G: ['1,0.8 0.7,1 0.3,1 0,0.7 0,0.3 0.3,0 0.75,0 1,0.2 1,0.48 0.6,0.48'],
  L: ['0,1 0,0 1,0'],
  N: ['0,0 0,1 1,0 1,1'],
  O: ['0.3,0 0,0.3 0,0.7 0.3,1 0.7,1 1,0.7 1,0.3 0.7,0 0.3,0'],
  R: ['0,0 0,1 0.75,1 1,0.77 0.75,0.5 0,0.5', '0.5,0.5 1,0'],
  S: ['1,0.85 0.7,1 0.3,1 0,0.78 0.25,0.54 0.75,0.46 1,0.22 0.7,0 0.3,0 0,0.15'],
  T: ['0,1 1,1', '0.5,1 0.5,0'],
  U: ['0,1 0,0.3 0.3,0 0.7,0 1,0.3 1,1'],
};
/** Two-tier Balinese toll gate. t runs to the right of the arriving traffic, s along its travel. */
function gate(out, g, detail) {
  const [fx, fz] = g.forward,
    half = g.width / 2,
    deep = g.depth / 2;
  const at3 = (t, h, s) => [g.center[0] - fz * t + fx * s, g.y + h, g.center[1] + fx * t + fz * s];
  // Counterclockwise seen from above, so that lofts from low to high face outward.
  const ring = (h, t, s, t0 = 0, s0 = 0) => [
    at3(t0 - t, h, s0 - s),
    at3(t0 + t, h, s0 - s),
    at3(t0 + t, h, s0 + s),
    at3(t0 - t, h, s0 + s),
  ];
  const tier = (slot, color, rings, cap = true) =>
    loft(
      out,
      slot,
      rings.map(([h, t, s]) => ring(h, t, s)),
      color,
      { cap },
    );
  const block = (slot, color, t, s, w, d, h0, h1) =>
    loft(
      out,
      slot,
      [ring(h0, w / 2, d / 2, t, s), ring(h1, w / 2, d / 2, t, s)],
      color,
    );
  const bar = (color, a, b, w, d) => beam(out, 'steel', at3(...a), at3(...b), w, d, color);
  const band = bands[g.band];
  const low = [half - 4.2, deep - 4.05],
    wall = [half - 7.2, deep - 5.4],
    eave = [half - 6.3, deep - 4.6],
    ridge = half - 9.55;
  tier('steel', clay, [
    [5.5, half - 0.45, deep - 0.45],
    [6.2, half - 0.3, deep - 0.3],
  ]);
  tier('steel', band, [
    [6.2, half, deep],
    [6.75, half, deep],
  ]);
  tier('steel', sheet, [
    [6.75, half, deep],
    [7.2, half - 0.15, deep - 0.15],
    [8.9, ...low],
  ]);
  tier('steel', gray, [
    [8.88, ...wall],
    [10.45, ...wall],
  ]);
  tier('steel', band, [
    [10.45, ...eave],
    [11.05, ...eave],
  ]);
  tier('steel', sheet, [
    [11.05, ...eave],
    [12.85, ridge, 0.75],
  ]);
  for (const t of g.columns)
    for (const s of [-deep * 0.56, deep * 0.56]) {
      block('concrete', slab, t, s, 1.15, 1.15, -0.2, 5.6);
      if (detail < 3) continue;
      block('steel', clay, t, s, 1.45, 1.45, -0.15, 1.15);
      block('steel', clay, t, s, 1.6, 1.6, 4.85, 5.55);
    }
  if (detail < 1) return;
  // Ridge and hips carry a clay coping; the crest is the landmark's own outline.
  const crest = (s, h, w, tall) => {
    const outline = [
      [-0.5, 0],
      [-0.46, 0.34],
      [-0.27, 0.42],
      [-0.25, 0.62],
      [-0.1, 0.74],
      [0, 1],
      [0.1, 0.74],
      [0.25, 0.62],
      [0.27, 0.42],
      [0.46, 0.34],
      [0.5, 0],
    ];
    for (const lift of [-0.16, 0.16])
      for (let i = 1; i < outline.length; i++) {
        const [a, b] = [outline[i - 1], outline[i]];
        triangle(
          out,
          'steel',
          clay,
          [
            at3(0, h, s + lift),
            at3(a[0] * w, h + a[1] * tall, s + lift),
            at3(b[0] * w, h + b[1] * tall, s + lift),
          ],
          [fx * lift, 0, fz * lift],
        );
      }
    for (let i = 1; i < outline.length; i++) {
      const [a, b] = [outline[i - 1], outline[i]];
      const p = (q, l) => at3(q[0] * w, h + q[1] * tall, s + l);
      const n = [(a[1] - b[1]) * tall, (b[0] - a[0]) * w];
      face(
        out,
        'steel',
        clay,
        [p(a, -0.16), p(b, -0.16), p(b, 0.16), p(a, 0.16)],
        [-fz * n[0], n[1], fx * n[0]],
      );
    }
  };
  bar(clay, [-ridge, 13.1, 0], [ridge, 13.1, 0], 0.5, 0.55);
  crest(0, 13.05, 4.6, 3.2);
  for (const sign of detail < 2 ? [] : [-1, 1]) {
    crest(sign * (deep + 0.05), 5.85, 5.8, 2.2);
    crest(sign * (eave[1] + 0.05), 10.45, 4.2, 1.45);
  }
  const hips = [];
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      hips.push([
        [a * half, 7.05, b * deep],
        [a * low[0], 9, b * low[1]],
      ]);
      hips.push([
        [a * eave[0], 11.15, b * eave[1]],
        [a * ridge, 13.05, b * 0.6],
      ]);
    }
  for (const [a, b] of hips) {
    bar(clay, a, b, 0.42, 0.5);
    // the upturned corner
    block('steel', clay, a[0], a[2], 1.15, 1.15, a[1] - 0.75, a[1] + 0.35);
    if (detail >= 2) block('steel', clay, a[0], a[2], 0.6, 0.6, a[1] + 0.35, a[1] + 1.1);
  }
  if (detail >= 2) {
    // Flame-shaped tiles stand along the ridge and the hips.
    const tooth = (a, b, u, size) => {
      const p = a.map((v, i) => mix(v, b[i], u)),
        L = Math.hypot(...a.map((v, i) => b[i] - v)),
        d = a.map((v, i) => ((b[i] - v) / L) * size * 0.52);
      const foot = [p.map((v, i) => v - d[i]), p.map((v, i) => v + d[i])];
      const tip = [p[0] + d[0] * 0.5, p[1] + size, p[2] + d[2] * 0.5];
      const across = [-d[2], 0, d[0]].map((v) => (v / Math.hypot(d[0], d[2])) * 0.13);
      const shift = (q, sign) => at3(q[0] + sign * across[0], q[1], q[2] + sign * across[2]);
      for (const sign of [-1, 1]) {
        const tri = [foot[0], foot[1], tip].map((q) => shift(q, sign));
        const c = at3(...p);
        triangle(
          out,
          'steel',
          clay,
          tri,
          shift(p, sign).map((v, i) => v - c[i]),
        );
      }
      for (const [q, r, sign] of [
        [foot[0], tip, -1],
        [foot[1], tip, 1],
      ]) {
        const n0 = at3(...foot[1]).map((v, i) => (v - at3(...foot[0])[i]) * sign);
        face(
          out,
          'steel',
          clay,
          [shift(q, -1), shift(r, -1), shift(r, 1), shift(q, 1)],
          [n0[0], 0.3, n0[2]],
        );
      }
    };
    const run = (a, b, size) => {
      const L = Math.hypot(...a.map((v, i) => b[i] - v)),
        n = Math.max(2, Math.round(L / (size * (detail === 2 ? 1.7 : 1.1))));
      for (let i = 0; i < n; i++) tooth(a, b, (i + 0.5) / n, size);
    };
    for (const sign of [-1, 1]) run([sign * ridge, 13.35, 0], [sign * 2.5, 13.35, 0], 0.9);
    for (const [a, b] of detail < 3 ? [] : hips)
      run([a[0], a[1] + 0.22, a[2]], [b[0], b[1] + 0.22, b[2]], 0.75);
  }
  for (const t of detail < 2 ? [] : g.islands) {
    block('concrete', slab, t, 0, 0.95, 15, -0.2, 0.24);
    block('concrete', slab, t, -6.6, 0.85, 1.6, 0.2, 1.15);
    block('steel', booth, t, 0.6, 1.1, 2.4, 0.2, 2.75);
    if (detail >= 3) block('steel', yellow, t, -7.3, 1.0, 0.16, 0.05, 0.42);
  }
  if (detail >= 3) {
    // Standing seams of the sheet roofs, on the two long faces.
    for (const sign of [-1, 1]) {
      const seams = (a, b, n) => {
        for (let i = 0; i <= n; i++) {
          const u = (i / n) * 2 - 1;
          bar(
            sheet,
            [u * a[0], a[1] + 0.03, sign * a[2]],
            [u * b[0], b[1] + 0.03, sign * b[2]],
            0.07,
            0.07,
          );
        }
      };
      seams([half - 0.5, 7.2, deep - 0.15], [low[0], 8.9, low[1]], 14);
      seams([eave[0] - 0.3, 11.05, eave[1]], [ridge, 12.85, 0.75], 10);
    }
  }
  if (!g.name || detail < 2) return;
  // The name faces arriving traffic. The first words are smaller, as on the photographed gates.
  const words = [
    ['GERBANG TOL', 0.62],
    [g.name, 0.9],
  ];
  const widths = words.map(([word, h]) => word.length * h * 0.86),
    total = widths[0] + widths[1] + 0.7;
  let t = -total / 2;
  for (const [i, [word, h]] of words.entries()) {
    for (const [k, letter] of [...word].entries())
      for (const line of strokes[letter] ?? []) {
        const p = line.split(' ').map((q) => {
          const [u, v] = q.split(',').map(Number);
          return [t + (k + u * 0.68) * h * 0.86, 9.35 + v * h, -wall[1] - 0.09];
        });
        for (let j = 1; j < p.length; j++) bar(yellow, p[j - 1], p[j], 0.11, 0.11);
      }
    t += widths[i] + 0.7;
  }
}
export function buildCausewaySection(out, level, id) {
  const section = layout.sections.find((s) => s.id === id);
  if (!section || levels[level] === undefined)
    throw Error('Unknown Bali Mandara section or LOD ' + id + ' ' + level);
  // A short section can afford the next finer form at a distance; its sides then stay visible.
  const detail = Math.max(levels[level], Math.min(3, levels[level] + (section.levelShift ?? 0)));
  const poleBudget = Math.max(2, Math.floor(52 / section.lanes.length));
  for (const lane of section.lanes) {
    const rows =
      detail <= 3
        ? reduceRows(
            lane.centerline,
            [Math.min(lane.halfWidth * 0.65, 1.3), 1.03, 0.31, 0.105][detail],
          )
        : lane.centerline;
    deck(out, lane, detail, rows);
    piles(out, lane, detail, poleBudget, section.streetPileStride);
    parapets(out, lane, rows, detail);
    lines(out, lane, rows, detail, section.aprons);
    lighting(out, lane, detail);
  }
  for (const plaza of section.aprons ?? []) apron(out, plaza, detail);
  for (const toll of section.gates ?? []) gate(out, toll, detail);
}
