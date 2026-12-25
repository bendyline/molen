/**
 * St. Paul's Cathedral on the Plateau of Abidjan: a sail of a roof hung between two stone-faced walls
 * that sweep down like tusks, held by seven stays from a leaning pylon on three legs with two arms.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.85, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.61, metallic: 0.1 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.12 },
};
const WHITE = rgb('dcdcd7');
const CLADDING = rgb('cbc0b0');
const CONCRETE = rgb('b4b0a8');
const CREAM = rgb('d9c896');
const SAIL = rgb('8094a3');
const STRIP = rgb('9db8cc');
const RIM = rgb('4d7fb8');
const GLASS = rgb('2b3d45');
const WOOD = rgb('8a5a35');
const STEEL = rgb('55585a');
const PAVING = rgb('b3a690');
const STEP = rgb('9c9183');
const tint = (c, m) => c.map((v) => v * m);
const lerp = (a, b, t) => a + (b - a) * t;
const FLOOR = 0.52;

/** A smooth curve through points, read by its share of the length. */
function curve(points) {
  const fine = [];
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i + 1 < points.length; i++)
    for (let k = 0; k < 12; k++) {
      const t = k / 12;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      fine.push(b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)));
    }
  fine.push(points.at(-1));
  const run = [0];
  for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + Math.hypot(...fine[i].map((v, n) => v - fine[i - 1][n])));
  const length = run.at(-1);
  const read = (s) => {
    const want = Math.max(0, Math.min(1, s)) * length;
    let i = 1;
    while (i < run.length - 1 && run[i] < want) i++;
    const t = (want - run[i - 1]) / (run[i] - run[i - 1]);
    return fine[i].map((v, n) => lerp(fine[i - 1][n], v, t));
  };
  return { read, length };
}

// The two side walls in plan, from the high end behind the altar to the low front (mapped outline).
const WEST = curve([[-7.7, -41], [-9.7, -33], [-12.8, -23.2], [-20.6, -4.5], [-33.8, 14.3]]);
const EAST = curve([[10.3, -41], [14.0, -32], [20.8, -18.6], [29.7, -5], [44, 14.9]]);
const MIDDLE = curve([[1.3, -41], [1.2, -10], [0.5, 33]]);
const PEAK = 32;
const EAVE = 7;
const sweep = (s) => EAVE + (PEAK - EAVE) * Math.sqrt((1 - s) * (1 - s) * (1 - s)) * (1 - 0.2 * s);
// Behind the peak each wall runs out in a curve toward the pylon: distance along it, height, plan.
const TUSK = [
  [0, 32, 0, 0],
  [1.3, 26.3, 0, -1.3],
  [2.5, 22, 0, -2.5],
  [4.7, 17.4, 0.05, -4.7],
  [8.2, 12.6, -0.3, -8.2],
  [11.8, 9.5, -1.0, -11.7],
  [17.6, 5.8, -3.6, -16.9],
  [24, 2.6, -8.6, -21.6],
];

/** A four-cornered face, or a triangle where two corners meet. */
const quad = (out, slot, points, c) => {
  const p = points.filter((a, i) => a.some((v, n) => Math.abs(v - points[(i + 1) % 4][n]) > 1e-4));
  if (p.length === 4) quad4(out, slot, ...p, c);
  else if (p.length === 3) fan(out, slot, p, c);
};

function sail(out, detail) {
  const rows = detail.rows;
  const cols = detail.cols;
  const point = (s, v) => {
    const [ax, az] = WEST.read(s);
    const [bx, bz] = EAST.read(s);
    const [mx, mz] = MIDDLE.read(s);
    const k = 1 - v * v;
    const x = v < 0 ? lerp(mx, ax, -v) : lerp(mx, bx, v);
    const z = lerp(v < 0 ? az : bz, mz, k);
    return [x, sweep(s) - 0.55 - 0.9 * k * s * (1 - s) * 4 * 0.6, z];
  };
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const [s0, s1] = [i / rows, (i + 1) / rows];
      const [v0, v1] = [-1 + (2 * j) / cols, -1 + (2 * (j + 1)) / cols];
      quad(out, 'roof', [point(s1, v0), point(s1, v1), point(s0, v1), point(s0, v0)], tint(SAIL, j % 2 ? 1 : 0.97));
    }
  if (detail.strips)
    for (const s of [0.3, 0.56, 0.8])
      for (let j = 0; j < cols; j++) {
        const [v0, v1] = [-1 + (2 * j) / cols, -1 + (2 * (j + 1)) / cols];
        const up = ([x, y, z]) => [x, y + 0.07, z];
        quad(out, 'roof', [up(point(s + 0.012, v0)), up(point(s + 0.012, v1)), up(point(s - 0.012, v1)), up(point(s - 0.012, v0))], STRIP);
      }
  // The front edge of the sail over the flat roof of the entrance wing.
  for (let j = 0; j < cols; j++) {
    const [a, b] = [point(1, -1 + (2 * j) / cols), point(1, -1 + (2 * (j + 1)) / cols)];
    quad(out, 'roof', [[a[0], 5.2, a[2]], [b[0], 5.2, b[2]], b, a], tint(SAIL, 0.85));
  }
  // The high rear edge: a deep beam, and under it the set-back altar wall with its great window.
  const [ax, az] = WEST.read(0);
  const [bx] = EAST.read(0);
  const y = PEAK - 0.55;
  quad(out, 'roof', [[bx, y - 3.4, az], [ax, y - 3.4, az], [ax, y, az], [bx, y, az]], SAIL);
  quad(out, 'roof', [[bx, y - 3.4, az], [ax, y - 3.4, az], [ax, y - 3.4, az + 3], [bx, y - 3.4, az + 3]], tint(SAIL, 0.7));
  const z = az + 3;
  quad(out, 'stone', [[bx + 0.5, FLOOR, z], [ax, FLOOR, z], [ax, y - 3.4, z], [bx + 0.5, y - 3.4, z]], CREAM);
  if (!detail.openings) return;
  const m = (ax + bx) / 2;
  quad(out, 'glass', [[m + 2.6, 8.5, z - 0.06], [m - 2.6, 8.5, z - 0.06], [m - 3.4, 23, z - 0.06], [m + 3.4, 23, z - 0.06]], GLASS);
  if (!detail.fine) return;
  for (const t of [-0.6, -0.2, 0.2, 0.6]) quad(out, 'steel', [[m + t * 2.6 + 0.06, 8.5, z - 0.1], [m + t * 2.6 - 0.06, 8.5, z - 0.1], [m + t * 3.4 - 0.06, 23, z - 0.1], [m + t * 3.4 + 0.06, 23, z - 0.1]], STEEL);
  for (const h of [11.4, 14.3, 17.2, 20.1]) {
    const w = lerp(2.6, 3.4, (h - 8.5) / 14.5);
    quad(out, 'steel', [[m + w, h, z - 0.1], [m - w, h, z - 0.1], [m - w, h + 0.12, z - 0.1], [m + w, h + 0.12, z - 0.1]], STEEL);
  }
}

/** One side wall. `side` is -1 for the west and 1 for the east; `at(d, y, off)` is a point d meters from the peak. */
function sideWall(out, side, detail) {
  const line = side < 0 ? WEST : EAST;
  const n = detail.wall;
  const flank = [];
  for (const [d, h, dx, dz] of [...TUSK].reverse()) {
    if (d === 0 || (!detail.tuskAll && (d === 1.3 || d === 4.7 || d === 11.8))) continue;
    const [x, z] = line.read(0);
    flank.push({ d: -d, h, p: [x - side * dx, z + dz] });
  }
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    flank.push({ d: s * line.length, h: sweep(s), p: line.read(s) });
  }
  const normal = (i) => {
    const a = flank[Math.max(0, i - 1)].p;
    const b = flank[Math.min(flank.length - 1, i + 1)].p;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(side * (b[1] - a[1])) / len, (-side * (b[0] - a[0])) / len];
  };
  const thick = 1.3;
  flank.forEach((f, i) => {
    f.n = normal(i);
    f.inner = [f.p[0] - f.n[0] * thick, f.p[1] - f.n[1] * thick];
  });
  const across = (a, b, c, d) => (side < 0 ? [a, b, c, d] : [b, a, d, c]);
  for (let i = 0; i + 1 < flank.length; i++) {
    const [a, b] = [flank[i], flank[i + 1]];
    const shade = CLADDING;
    const foot = a.d < 0 ? -0.6 : 0.3;
    quad(out, 'base', across([a.p[0], foot, a.p[1]], [b.p[0], foot, b.p[1]], [b.p[0], b.h, b.p[1]], [a.p[0], a.h, a.p[1]]), shade);
    const under = a.d < 0 ? foot : Math.max(foot, b.h - 2.6);
    quad(out, 'base', across([b.inner[0], under, b.inner[1]], [a.inner[0], under, a.inner[1]], [a.inner[0], a.h, a.inner[1]], [b.inner[0], b.h, b.inner[1]]), tint(CLADDING, 0.9));
    quad(out, 'roof', across([a.p[0], a.h, a.p[1]], [b.p[0], b.h, b.p[1]], [b.inner[0], b.h, b.inner[1]], [a.inner[0], a.h, a.inner[1]]), a.d < 0 ? tint(CLADDING, 0.95) : RIM);
  }
  const end = flank[0];
  quad(out, 'base', across([end.inner[0], -0.6, end.inner[1]], [end.p[0], -0.6, end.p[1]], [end.p[0], end.h, end.p[1]], [end.inner[0], end.h, end.inner[1]]), CLADDING);
  if (!detail.openings) return;
  const at = (d, y, off = 0.06) => {
    let i = 0;
    while (i < flank.length - 2 && flank[i + 1].d < d) i++;
    const [a, b] = [flank[i], flank[i + 1]];
    const t = (d - a.d) / (b.d - a.d);
    return [lerp(a.p[0], b.p[0], t) + lerp(a.n[0], b.n[0], t) * off, y, lerp(a.p[1], b.p[1], t) + lerp(a.n[1], b.n[1], t) * off];
  };
  // Pieces no wider than one bay of the wall, so that they lie on its curve.
  const panel = (slot, d0, d1, y0, y1, color, off) => {
    const cuts = [d0, ...flank.map((f) => f.d).filter((d) => d > d0 + 0.05 && d < d1 - 0.05), d1];
    for (let i = 0; i + 1 < cuts.length; i++) quad(out, slot, across(at(cuts[i], y0, off), at(cuts[i + 1], y0, off), at(cuts[i + 1], y1, off), at(cuts[i], y1, off)), color);
  };
  // Openings that stand on the floor, given by their upper edge from left to right and cut at every
  // joint of the wall, so that they follow its curve.
  const f = FLOOR;
  const under = (slot, edge, color, off) => {
    const top = (d) => {
      for (let i = 0; i + 1 < edge.length; i++) {
        const [[d0, y0], [d1, y1]] = [edge[i], edge[i + 1]];
        if (d >= d0 && d <= d1 && d1 > d0) return lerp(y0, y1, (d - d0) / (d1 - d0));
      }
      return f;
    };
    const joints = flank.map((q) => q.d).filter((d) => d > edge[0][0] && d < edge.at(-1)[0]);
    const stations = [...edge.map((q) => q[0]), ...joints].sort((a, b) => a - b).filter((d, i, l) => i === 0 || d - l[i - 1] > 0.02);
    for (let i = 0; i + 1 < stations.length; i++) {
      const [a, b] = [stations[i], stations[i + 1]];
      quad(out, slot, across(at(a, f, off), at(b, f, off), at(b, top(b), off), at(a, top(a), off)), color);
    }
  };
  const arch = (c, w, y1, flare = 0) => {
    const spring = y1 - w / 2;
    const round = Array.from({ length: 9 }, (_, k) => [c - (w / 2) * Math.cos((Math.PI * k) / 8), spring + (w / 2) * Math.sin((Math.PI * k) / 8)]);
    return flare ? [[c - w / 2 - flare, f], ...round, [c + w / 2 + flare, f]] : round;
  };
  under('stone', arch(-6.6, 6.0, 10.6, 0.8), tint(CLADDING, 1.12), 0.05);
  under('glass', arch(-6.4, 4.4, 9.4, 0.4), tint(GLASS, 0.7), 0.1);
  under('stone', arch(4.6, 4.6, 9.4, 0.6), WHITE, 0.05);
  under('stone', arch(4.4, 3.4, 8.9), WOOD, 0.1);
  panel('glass', 3.8, 5.3, f, 3.6, tint(GLASS, 0.6), 0.14);
  // Two groups of slit windows, each group a pair of crosses.
  for (const [d0, d1, y0, y1] of [
    [15.1, 15.7, 6.8, 14.7], [17.0, 17.6, 3.4, 13.5], [14.2, 19.6, 11.6, 12.3],
    [23.9, 24.5, f, 9.8], [26.6, 27.2, 2.6, 10.1], [23.3, 28.6, 8.3, 8.9], [23.3, 30.8, 6.2, 6.9],
  ]) panel('glass', d0, d1, y0, y1, GLASS, y1 - y0 > 2 ? 0.1 : 0.06);
  under('glass', arch(32.4, 1.9, 3.2), GLASS, 0.06);
  under('glass', [[40.6, 4.6], [41.6, 6.1], [43.4, 6.6], [45.2, 6.0], [47.4, 4.6], [51.5, 3.7], [55.8, 2.6], [58.1, 1.0]], GLASS, 0.06);
  if (!detail.fine) return;
  panel('stone', 46.9, 56.6, 3.0, 3.35, WHITE, 0.12);
  for (const d of [46.9, 50, 53.2, 56.4]) panel('stone', d, d + 0.28, f, 3.0, WHITE, 0.12);
  panel('stone', 4.3, 4.5, 3.6, 8.6, WHITE, 0.15);
  panel('stone', 2.9, 6.0, 5.6, 5.85, WHITE, 0.15);
}

/** The low wing across the front, on the mapped outline: glass in the middle, blank concrete at the ends. */
function frontWing(out, detail) {
  // The western end is a rounded wall, a little higher than the flat roof.
  const bend = curve([[-33.84, 14.43], [-39.4, 14.3], [-43.4, 17.6], [-42.8, 25], [-40, 31.4], [-35.93, 35.57]]);
  const westEnd = Array.from({ length: detail.round + 1 }, (_, k) => bend.read(k / detail.round));
  const ring = [
    ...westEnd,
    [-19.08, 31.91], [-18.39, 35.1], [-4.58, 34.23], [12.34, 35.11], [25.33, 37.46], [25.69, 34.94],
    [42.48, 37.98], [52.86, 24.16], [43.9, 15.16], [30, 12], [0, 16], [-24, 12],
  ];
  const glazed = new Set(['-18.39', '-4.58', '12.34']);
  extrude(out, 'stone', ring, 4.4, 5.4, CONCRETE, { topSlot: 'roof', topColor: tint(CONCRETE, 0.9) });
  for (let i = 0; i < ring.length - 4; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / len;
    const nz = (b[0] - a[0]) / len;
    const middle = glazed.has(String(a[0]));
    const p = (u, y, off) => [lerp(a[0], b[0], u) + nx * off, y, lerp(a[1], b[1], u) + nz * off];
    const back = middle ? -1.6 : 0;
    quad(out, middle ? 'glass' : 'stone', [p(0, -0.4, back), p(1, -0.4, back), p(1, i < detail.round ? 6.4 : 4.4, back), p(0, i < detail.round ? 6.4 : 4.4, back)], middle ? GLASS : CONCRETE);
    if (!middle || !detail.openings) continue;
    quad(out, 'stone', [p(0, 4.4, back), p(1, 4.4, back), p(1, 4.4, 0), p(0, 4.4, 0)], tint(CONCRETE, 0.8));
    const n = Math.round(len / 2.8);
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      const h = 0.14 / len;
      quad(out, 'stone', [p(u - h, FLOOR, -0.15), p(u + h, FLOOR, -0.15), p(u + h, 4.4, -0.15), p(u - h, 4.4, -0.15)], WHITE);
      if (detail.fine) {
        quad(out, 'stone', [p(u - h, FLOOR, back), p(u - h, FLOOR, -0.15), p(u - h, 4.4, -0.15), p(u - h, 4.4, back)], WHITE);
        quad(out, 'stone', [p(u + h, FLOOR, -0.15), p(u + h, FLOOR, back), p(u + h, 4.4, back), p(u + h, 4.4, -0.15)], WHITE);
      }
    }
  }
  if (!detail.openings) return;
  // A tall blank wall stands before the eastern half of the front, as on the photographs.
  extrude(out, 'stone', [[13.4, 35.9], [25.7, 38.1], [25.9, 37.1], [13.6, 35.0]], -0.5, 7.4, CONCRETE);
}

function deck(out, detail) {
  const vertices = detail.far ? site.coarseSamples.map((i) => site.foundation[i]) : site.foundation;
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    quad(out, 'base', [a, b, [b[0], FLOOR, b[2]], [a[0], FLOOR, a[2]]], PAVING);
  }
  const list = earcut(site.outline.flat());
  for (let i = 0; i < list.length; i += 3) {
    const p = list.slice(i, i + 3).map((j) => [site.outline[j][0], FLOOR, site.outline[j][1]]);
    out.addTriangle('base', 'palette:#ffffff', p, [0, 1, 0], [[0, 0], [1, 0], [0, 1]], PAVING);
  }
  if (detail.far) return;
  for (let i = 0; i < site.steps.length - 1; i++) {
    const near = site.steps[i];
    const far = site.steps[i + 1];
    for (let j = 0; j < near.length - 1; j++) {
      const a = near[j];
      const b = near[j + 1];
      const c = [far[j][0], a[1], far[j][2]];
      const d = [far[j + 1][0], b[1], far[j + 1][2]];
      quad(out, 'base', [a, c, d, b], STEP);
      const bottom = i === site.steps.length - 2 ? 0.37 : 0;
      quad(out, 'base', [[c[0], far[j][1] - bottom, c[2]], [d[0], far[j + 1][1] - bottom, d[2]], d, c], PAVING);
    }
  }
  // Broad steps along both side walls, from the archway to the glazed bay.
  if (!detail.openings) return;
  for (const side of [-1, 1]) {
    const line = side < 0 ? WEST : EAST;
    const n = detail.wall;
    for (let k = 0; k < 4; k++) {
      const y = FLOOR - 0.24 * k;
      const [o0, o1] = [k * 0.75, (k + 1) * 0.75];
      for (let i = 0; i < n; i++) {
        const [s0, s1] = [i / n, (i + 1) / n];
        const p = (s, off, h) => {
          const [x, z] = line.read(s);
          const [x0, z0] = line.read(Math.max(0, s - 0.02));
          const [x1, z1] = line.read(Math.min(1, s + 0.02));
          const len = Math.hypot(x1 - x0, z1 - z0);
          return [x + ((side * (z1 - z0)) / len) * off, h, z - ((side * (x1 - x0)) / len) * off];
        };
        quad(out, 'base', [p(s0, o0, y), p(s0, o1, y), p(s1, o1, y), p(s1, o0, y)], STEP);
        quad(out, 'base', [p(s0, o1, y - 0.24 * (k === 3 ? 4 : 1)), p(s1, o1, y - 0.24 * (k === 3 ? 4 : 1)), p(s1, o1, y), p(s0, o1, y)], PAVING);
      }
    }
  }
}

// The pylon stands on the mapped three-legged footing: one leg toward the nave, two away from it.
const HUB = [0.5, -67.5];
const DIRECTIONS = { front: [0, 1], west: [-0.805, -0.593], east: [0.805, -0.593] };
const FRONT_LEG = [
  // height, inner and outer reach from the hub, half width inside and outside
  [-0.75, 3.2, 13.0, 2.6, 3.3],
  [6, 2.3, 11.9, 2.55, 3.1],
  [12, 1.5, 10.2, 2.5, 2.9],
  [18, 0.7, 8.4, 2.45, 2.7],
  [24, -0.1, 6.7, 2.4, 2.55],
  [30, -0.7, 5.2, 2.35, 2.45],
  [38.5, -1.6, 2.9, 2.3, 2.35],
];
const REAR_LEG = [
  [-0.75, 5.0, 14.7, 2.4, 3.15],
  [6, 4.5, 12.9, 2.35, 2.85],
  [12, 4.0, 11.5, 2.3, 2.6],
  [18, 3.5, 10.3, 2.2, 2.4],
  [24, 3.0, 9.2, 2.1, 2.25],
  [31, 2.4, 8.2, 2.0, 2.1],
  [38, 1.7, 7.4, 1.95, 2.0],
];
const ARM = [
  // reach from the hub, underside, top, half width
  [1.5, 37, 47.1, 2.0],
  [5.8, 37.5, 47.1, 2.0],
  [7.4, 38.2, 46.4, 2.0],
  [8.6, 40.9, 45.8, 1.95],
  [10.4, 42.1, 45.5, 1.9],
  [12.6, 42.6, 45.6, 1.85],
  [14.9, 42.8, 46.0, 1.8],
];
const spot = ([dx, dz], r, w, y) => [HUB[0] + dx * r - dz * w, y, HUB[1] + dz * r + dx * w];

function skin(out, slot, rings, color, caps = [true, true]) {
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < rings[j].length; i++) {
      const k = (i + 1) % rings[j].length;
      quad(out, slot, [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]], tint(color, j % 2 ? 1 : 0.97));
    }
  if (caps[0]) fan(out, slot, [...rings[0]].reverse(), color);
  if (caps[1]) fan(out, slot, rings.at(-1), color);
}

function pylon(out, detail) {
  const pick = (rows) => (detail.far ? rows.filter((_, i) => i % 2 === 0) : rows);
  const leg = (dir, rows) =>
    skin(out, 'stone', pick(rows).map(([y, r0, r1, w0, w1]) => [spot(dir, r0, -w0, y), spot(dir, r0, w0, y), spot(dir, r1, w1, y), spot(dir, r1, -w1, y)]), WHITE, [false, false]);
  leg(DIRECTIONS.front, FRONT_LEG);
  for (const dir of [DIRECTIONS.west, DIRECTIONS.east]) {
    leg(dir, REAR_LEG);
    skin(out, 'stone', pick(ARM).map(([r, y0, y1, w]) => [spot(dir, r, -w, y0), spot(dir, r, w, y0), spot(dir, r, w, y1), spot(dir, r, -w, y1)]), WHITE, [false, true]);
  }
  // The trunk above the legs, the collar that holds the stays, and the head leaning away from the nave.
  const six = (y, w, front, back, cut) => [
    [HUB[0] - w, y, front - cut], [HUB[0] - w * 0.45, y, front], [HUB[0] + w * 0.45, y, front], [HUB[0] + w, y, front - cut],
    [HUB[0] + w, y, back + cut * 0.6], [HUB[0] + w * 0.55, y, back], [HUB[0] - w * 0.55, y, back], [HUB[0] - w, y, back + cut * 0.6],
  ];
  skin(out, 'stone', [six(37.5, 2.6, -64.6, -72.0, 0.5), six(47.2, 2.6, -65.1, -72.2, 0.6), six(47.6, 2.4, -65.6, -71.6, 0.8), six(50.2, 2.3, -65.7, -71.2, 0.9)], WHITE, [true, false]);
  const head = [six(49.4, 3.3, -64.9, -70.9, 1.5), six(52.6, 3.35, -65.2, -71.3, 1.5), six(56.6, 2.65, -66.5, -72.0, 1.5), six(62, 2.45, -67.8, -73.4, 1.5), six(70, 2.35, -69.8, -75.4, 1.5)];
  skin(out, 'stone', detail.far ? [head[0], head[2], head[4]] : head, WHITE);
  const [ax] = WEST.read(0);
  const [bx] = EAST.read(0);
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const from = [HUB[0] + lerp(-2.7, 2.7, t), 50.0, -65.35 - 1.1 * Math.abs(2 * t - 1)];
    const to = [lerp(ax + 1.9, bx - 1.9, t), PEAK - 0.5, -40.9];
    tube(out, 'steel', from, to, detail.far ? 0.17 : 0.11, STEEL, detail.fine ? 6 : 4);
  }
}

function cathedral(out, detail) {
  deck(out, detail);
  sail(out, detail);
  for (const side of [-1, 1]) sideWall(out, side, detail);
  frontWing(out, detail);
  pylon(out, detail);
}
const MASTER = { rows: 24, cols: 16, wall: 24, tuskAll: true, strips: true, openings: true, fine: true, round: 10 };
const DISTRICT = { rows: 12, cols: 8, wall: 14, tuskAll: true, strips: true, openings: true, round: 6 };
const SKYLINE = { rows: 5, cols: 4, wall: 5, round: 2, far: true };
const level = (detail, options) =>
  layered(outward((out) => cathedral(out, detail), options), { over: ['base', 'stone', 'roof', 'steel', 'glass'] });
export const buildMaster = level(MASTER);
export const buildDistrict = level(DISTRICT, { maxTriangles: 4000 });
export const buildSkyline = level(SKYLINE, { maxTriangles: 1000 });
