/**
 * The Eden Project, in a worked-out china clay pit near St Austell, Cornwall (Nicholas Grimshaw, 2001): the
 * Rainforest Biome and the Mediterranean Biome, each four geodesic domes that run into one another, clad in
 * hexagonal air-filled cushions; the turf-roofed Link between them with its glazed canopy; the stage's
 * white shell; and the Core, whose copper roof follows the spirals of a sunflower head.
 *
 * Frame (footprint.json): origin in the pit in front of the Link, +X east, +Z south, Y above the floor of
 * the pit, which lies 45 m above sea level. The domes are spheres through the mapped outline at the height
 * of the ground there; they run on below the ground, so the slopes of the pit cut them where they will.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  cushion: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.04 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.35 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.85 },
  plain: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const LOW = rgb('74838f'),
  HIGH = rgb('b4c3ce'),
  VENT = rgb('5f6d78'),
  LOUVRE = rgb('37423f'),
  FRAME = rgb('d5d9d8'),
  ARCH = rgb('dcd9cd'),
  ARCH_SIDE = rgb('b9b7ad'),
  FLAP = rgb('dfe5e7'),
  SLAT = rgb('9aa5a2');
const TURF = rgb('7c7a4b'),
  TURF_DARK = rgb('757447'),
  WALL = rgb('9b9a92'),
  CONCRETE = rgb('b1aea4'),
  GLASS = rgb('44545c'),
  CANOPY = rgb('b9cad4'),
  WHITE = rgb('e6e5de'),
  WHITE_LOW = rgb('d2d1c9'),
  DARK = rgb('3b3c3b');
const COPPER = rgb('5b4f49'),
  COPPER_DARK = rgb('483f3b'),
  SEAM = rgb('8f8b86'),
  CEDAR = rgb('9c6a41'),
  CEDAR_DARK = rgb('6f4a2f'),
  SOLAR = rgb('2c3b5e');

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.sqrt(dot(a, a));
const unit = (a) => {
  const l = len(a) || 1;
  return a.map((v) => v / l);
};
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const mid = (points) => points.reduce((s, p) => add(s, p), [0, 0, 0]).map((v) => v / points.length);
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const p = points.filter((q, i) => len(sub(q, points[(i + 1) % points.length])) > 1e-3);
  if (p.length < 3) return;
  const at = (i) => cross(sub(p[(i + 1) % p.length], p[i]), sub(p[(i + 2) % p.length], p[(i + 1) % p.length]));
  const sum = p.reduce((s, q, i) => add(s, cross(q, p[(i + 1) % p.length])), [0, 0, 0]);
  if (dot(sum, dir) < 0) return void face(out, key, [...p].reverse(), dir, color);
  // Start at the corner with the clearest turn: the face takes its normal from its first three points.
  let best = 0;
  p.forEach((_, i) => {
    if (len(at(i)) > len(at(best))) best = i;
  });
  fan(out, key, [...p.slice(best), ...p.slice(0, best)], color);
}
function plate(out, key, points, color) {
  fan(out, key, points, color);
  fan(out, key, [...points].reverse(), color);
}
/** A bar of rectangular section between two points; `up` is the direction of its height. */
function bar(out, key, a, b, width, height, up, color) {
  const along = unit(sub(b, a)),
    side = unit(cross(along, up)),
    top = unit(cross(side, along));
  const ring = (p) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => add(add(p, side, (s * width) / 2), top, (t * height) / 2));
  const [p, q] = [ring(a), ring(b)];
  [[side, -1, 3, 0], [top, -1, 0, 1], [side, 1, 1, 2], [top, 1, 2, 3]].forEach(([d, s, i, j]) => face(out, key, [p[i], p[j], q[j], q[i]], d.map((v) => v * s), color));
  face(out, key, p, along.map((v) => -v), color);
  face(out, key, q, along, color);
}

// Domes: [name, centre, radius, rows of cells from one vertex of the icosahedron to the next].
const DOMES = [
  ['A', [-89, -2.4, -37.3], 47.7, 7],
  ['B', [-51.6, -4.5, -89.4], 60, 6],
  ['C', [11.3, -4, -82], 48, 7],
  ['E', [39.9, -1, -44.7], 23.5, 4],
  ['M1', [77.4, -5, 55.4], 18.5, 4],
  ['M2', [99, -5.3, 68.8], 28.5, 4],
  ['M3', [134.2, -2, 83.3], 37, 4],
  ['M4', [172.5, -0.6, 85.8], 26.1, 4],
];
const FLOOR = -4;
const NEXT = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7]];
/** Half-spaces n·p <= d that keep dome i apart from its neighbours (their planes of intersection). */
function planes(i) {
  const out = [];
  for (const [a, b] of NEXT) {
    if (a !== i && b !== i) continue;
    const [, c, r] = DOMES[i],
      [, k, s] = DOMES[a === i ? b : a];
    const n = sub(k, c),
      l = len(n);
    out.push([n.map((v) => v / l), (dot(k, k) - s * s - dot(c, c) + r * r) / 2 / l]);
  }
  return out;
}
function clip(points, cuts) {
  let p = points;
  for (const [n, d] of cuts) {
    const q = [];
    for (let i = 0; i < p.length; i++) {
      const [a, b] = [p[i], p[(i + 1) % p.length]];
      const [u, v] = [dot(n, a) - d, dot(n, b) - d];
      if (u <= 1e-6) q.push(a);
      if ((u < -1e-6 && v > 1e-6) || (u > 1e-6 && v < -1e-6)) q.push(lerp(a, b, u / (u - v)));
    }
    p = q;
    if (p.length < 3) return [];
  }
  return p;
}

/** The icosahedron with a corner on top, each face cut into n x n triangles, on the unit sphere. */
function geodesic(n) {
  const t = Math.atan(0.5),
    corner = [[0, 1, 0]];
  for (let k = 0; k < 5; k++) corner.push([Math.cos(t) * Math.cos((2 * Math.PI * k) / 5), Math.sin(t), Math.cos(t) * Math.sin((2 * Math.PI * k) / 5)]);
  for (let k = 0; k < 5; k++) corner.push([Math.cos(t) * Math.cos((2 * Math.PI * (k + 0.5)) / 5), -Math.sin(t), Math.cos(t) * Math.sin((2 * Math.PI * (k + 0.5)) / 5)]);
  const faces = [];
  for (let k = 0; k < 5; k++) {
    const m = (k + 1) % 5;
    faces.push([0, 1 + k, 1 + m], [1 + k, 6 + k, 1 + m], [6 + k, 6 + m, 1 + m]);
  }
  const verts = [],
    index = new Map(),
    tris = [];
  const vert = (p) => {
    const u = unit(p),
      key = u.map((v) => Math.round(v * 1e4)).join();
    if (!index.has(key)) index.set(key, verts.push(u) - 1);
    return index.get(key);
  };
  for (const f of faces) {
    const [a, b, c] = f.map((i) => corner[i]);
    const at = (i, j) => vert(add(add(a.map((v) => v * (n - i - j)), b, i), c, j));
    for (let i = 0; i < n; i++)
      for (let j = 0; i + j < n; j++) {
        tris.push([at(i, j), at(i + 1, j), at(i, j + 1)]);
        if (i + j < n - 1) tris.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
      }
  }
  return { verts, tris };
}
/** Cells round the corners of the geodesic net: hexagons, and pentagons at the icosahedron's corners. */
function cells({ verts, tris }) {
  const centre = tris.map((t) => unit(mid(t.map((i) => verts[i]))));
  const round = verts.map(() => []);
  tris.forEach((t, k) => t.forEach((v) => round[v].push(k)));
  return verts.map((v, i) => {
    const x = unit(cross(v, Math.abs(v[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      y = cross(v, x);
    const ring = round[i].map((k) => [Math.atan2(dot(centre[k], y), dot(centre[k], x)), centre[k]]).sort((a, b) => a[0] - b[0]);
    return { axis: v, whole: ring.length > 4, ring: ring.map((r) => r[1]) };
  });
}
const noise = (a, b) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function dome(out, i, detail) {
  const [, c, r, n] = DOMES[i];
  // From far off the coarse shells simply run into one another.
  const all = planes(i),
    floor = detail === 0 ? -16 : FLOOR,
    cuts = [...(detail === 0 ? [] : all), [[0, -1, 0], -floor]];
  const on = (dir, h = 0) => add(c, dir, r + h);
  const shade = (y, k) => {
    const t = Math.min(1, Math.max(0, y / 38)),
      f = 0.955 + 0.09 * noise(k, i);
    return lerp(LOW, HIGH, Math.sqrt(t)).map((v) => v * f);
  };
  // The lowest edges of the shell, for the foot that closes it deep in the ground. The coarse levels go
  // down farther, because the ground is drawn coarsely there too.
  const foot = [];
  const cut = (points) => {
    const p = clip(points, cuts);
    for (let k = 0; k < p.length; k++) {
      const [a, b] = [p[k], p[(k + 1) % p.length]];
      if (Math.abs(a[1] - floor) < 1e-3 && Math.abs(b[1] - floor) < 1e-3) foot.push([a, b]);
    }
    return p;
  };
  const close = () => {
    const y = detail < 2 ? -16 : FLOOR;
    if (detail === 1) for (const [a, b] of foot) face(out, 'plain', [a, b, [b[0], y, b[2]], [a[0], y, a[2]]], sub(mid([a, b]), [c[0], FLOOR, c[2]]), TURF);
    const ring = foot.flat().map((q) => [Math.atan2(q[2] - c[2], q[0] - c[0]), [q[0], y, q[2]]]).sort((a, b) => a[0] - b[0]);
    face(out, 'plain', ring.map((q) => q[1]), [0, -1, 0], DARK);
  };
  if (detail === 0) {
    const net = geodesic(r > 55 ? 3 : 2);
    net.tris.forEach((t, k) => {
      const corners = t.map((v) => on(net.verts[v], 0.02 * r));
      if (all.some(([m, d]) => corners.every((q) => dot(m, q) > d + 4))) return;
      const p = cut(corners);
      if (p.length > 2) face(out, 'cushion', p, sub(mid(p), c), shade(mid(p)[1], k * 0.01));
    });
    return void close();
  }
  const done = new Set();
  cells(geodesic(detail === 1 ? Math.min(n, 6) : n)).forEach((cell, k) => {
    const p = cut(cell.ring.map((d) => on(d)));
    if (p.length < 3) return;
    const middle = mid(p),
      dir = unit(sub(middle, c)),
      size = p.reduce((s, q) => s + len(sub(q, middle)), 0) / p.length;
    if (middle[1] < -3) return void face(out, 'cushion', p, dir, shade(0, k));
    const color = shade(middle[1], k);
    if (detail === 1) {
      const f = [0.93, 1.03, 1.0][k % 3];
      face(out, 'cushion', p, dir, color.map((v) => v * f));
      return;
    }
    const vented = cell.axis[1] > Math.cos(1.3 * (1.1071 / n));
    // Louvres at the foot of the sunny side.
    const louvre = !vented && size > 2.6 && middle[1] > 1 && middle[1] < 4.8 && dir[2] > 0.45 && (k + (i > 3 ? 1 : 0)) % 2 === 0;
    if (vented || louvre) {
      const flat = p;
      for (let j = 0; j < p.length; j++) face(out, 'cushion', [flat[j], flat[(j + 1) % p.length], middle], dir, vented ? VENT : LOUVRE);
    } else {
      const puff = 0.12 * size;
      const ring = (t, h) => p.map((q) => add(c, unit(sub(lerp(middle, q, t), c)), r + h));
      if (detail === 2) {
        const top = add(c, dir, r + puff * 0.9);
        for (let j = 0; j < p.length; j++) face(out, 'cushion', [p[j], p[(j + 1) % p.length], top], dir, color);
      } else {
        const rings = [p, ring(0.72, puff * 0.62), ring(0.38, puff * 0.95)];
        for (let m = 1; m < 3; m++)
          for (let j = 0; j < p.length; j++) {
            const e = (j + 1) % p.length;
            const [a, b, d, g] = [rings[m - 1][j], rings[m - 1][e], rings[m][e], rings[m][j]];
            face(out, 'cushion', [a, b, d], dir, color);
            face(out, 'cushion', [a, d, g], dir, color);
          }
        const last = rings[2],
          top = add(c, dir, r + puff * 1.02);
        for (let j = 0; j < p.length; j++) face(out, 'cushion', [last[j], last[(j + 1) % p.length], top], dir, color);
      }
    }
    if (louvre) {
      // Slats across the cell.
      const ys = p.map((q) => q[1]),
        [y0, y1] = [Math.max(0, Math.min(...ys)), Math.max(...ys)];
      const out2 = unit([dir[0], 0, dir[2]]);
      const count = detail === 3 ? 7 : 4;
      for (let j = 1; j < count; j++) {
        const y = y0 + ((y1 - y0) * j) / count;
        const hits = [];
        for (let m = 0; m < p.length; m++) {
          const [a, b] = [p[m], p[(m + 1) % p.length]];
          if ((a[1] - y) * (b[1] - y) < 0) hits.push(lerp(a, b, (y - a[1]) / (b[1] - a[1])));
        }
        if (hits.length !== 2) continue;
        const h = detail === 3 ? 0.13 : 0.2;
        face(out, 'frame', [add(hits[0], out2, 0.16), add(hits[1], out2, 0.16), add(add(hits[1], out2, 0.1), [0, 1, 0], h * 2), add(add(hits[0], out2, 0.1), [0, 1, 0], h * 2)], out2, SLAT);
      }
    }
    if (vented) {
      // Triangular vents, hinged at the rim of the cell and standing open.
      for (let j = 0; j < p.length; j++) {
        const [a, b] = [lerp(p[j], p[(j + 1) % p.length], 0.05), lerp(p[j], p[(j + 1) % p.length], 0.95)];
        const m = lerp(a, b, 0.5),
          inward = unit(sub(middle, m)),
          reach = len(sub(middle, m)) * 0.98;
        const tip = add(add(m, inward, reach * 0.78), dir, reach * 0.62);
        const lift = (q) => add(q, dir, 0.3);
        plate(out, 'frame', [lift(a), lift(b), lift(tip)], FLAP);
        if (detail === 3) for (const q of [a, b]) bar(out, 'frame', lift(q), lift(tip), 0.16, 0.2, dir, FRAME);
      }
    }
    // Frames between the cushions.
    for (let j = 0; j < p.length; j++) {
      const [a, b] = [p[j], p[(j + 1) % p.length]];
      if (cuts.some(([m, d]) => Math.abs(dot(m, a) - d) < 1e-3 && Math.abs(dot(m, b) - d) < 1e-3)) continue;
      const key = lerp(a, b, 0.5).map((v) => Math.round(v * 20)).join();
      if (done.has(key) || Math.max(a[1], b[1]) < -1.5) continue;
      done.add(key);
      const [ua, ub] = [unit(sub(a, c)), unit(sub(b, c))];
      const side = unit(cross(sub(b, a), dir));
      if (detail === 2) {
        const [p0, p1] = [add(a, ua, 0.07), add(b, ub, 0.07)];
        face(out, 'frame', [add(p0, side, 0.24), add(p1, side, 0.24), add(p1, side, -0.24), add(p0, side, -0.24)], dir, FRAME);
        continue;
      }
      const [t0, t1, s0, s1] = [add(a, ua, 0.24), add(b, ub, 0.24), add(a, ua, -0.04), add(b, ub, -0.04)];
      const [w, v] = [0.12, 0.26];
      face(out, 'frame', [add(t0, side, w), add(t1, side, w), add(t1, side, -w), add(t0, side, -w)], dir, FRAME);
      for (const s of [-1, 1]) face(out, 'frame', [add(t0, side, s * w), add(t1, side, s * w), add(s1, side, s * v), add(s0, side, s * v)], add(side.map((q) => q * s), dir, 0.5), FRAME);
    }
  });
  close();
}

/** The arches where two domes meet, covered by a pale gutter. */
function arches(out, detail) {
  if (detail === 0) return;
  for (const [i, j] of NEXT) {
    const [, c, r] = DOMES[i],
      [, k, s] = DOMES[j];
    const n = unit(sub(k, c)),
      l = len(sub(k, c)),
      d = (l * l + r * r - s * s) / 2 / l;
    const o = add(c, n, d),
      q = Math.sqrt(r * r - d * d);
    const flat = unit(cross(n, [0, 1, 0])),
      up = cross(flat, n);
    const s0 = Math.asin(Math.max(-1, (FLOOR + 1.5 - o[1]) / q / up[1]));
    const m = [6, 8, 14, 36][detail];
    const half = Math.min(1.15, 0.45 + r / 60);
    const hoop = Array.from({ length: m + 1 }, (_, t) => {
      const a = s0 + ((Math.PI - 2 * s0) * t) / m;
      const e = add(flat.map((v) => v * Math.cos(a)), up, Math.sin(a));
      const at = (h, w) => add(add(o, e, q + h), n, w);
      if (detail === 1) return { e, ring: [at(-0.9, -half * 1.3), at(0.8, 0), at(-0.9, half * 1.3)] };
      return { e, ring: [at(-1.2, -half * 1.05), at(0.55, -half), at(0.8, 0), at(0.55, half), at(-1.2, half * 1.05)] };
    });
    for (let t = 1; t <= m; t++) {
      const [a, b] = [hoop[t - 1], hoop[t]];
      const e = add(a.e, b.e);
      for (let g = 0; g < a.ring.length - 1; g++) {
        const flank = detail > 1 && (g === 0 || g === 3);
        const dir = flank ? n.map((v) => (g === 0 ? -v : v)) : e;
        face(out, 'plain', [a.ring[g], a.ring[g + 1], b.ring[g + 1], b.ring[g]], dir, flank ? ARCH_SIDE : ARCH);
      }
    }
  }
}

/** A surface over a grid of points with a thickness, closed all round. */
function slab(out, key, grid, thick, color, { under = color, edge = color, stripe } = {}) {
  const down = (p) => [p[0], p[1] - thick, p[2]];
  const [m, n] = [grid.length - 1, grid[0].length - 1];
  const middle = mid(grid.flat());
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const q = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
      const col = stripe ? stripe(i, j) : color;
      for (const t of [[0, 1, 2], [0, 2, 3]]) {
        face(out, key, t.map((k) => q[k]), [0, 1, 0], col);
        face(out, key, t.map((k) => down(q[k])), [0, -1, 0], under);
      }
    }
  const rim = [...grid.map((g) => g[0]), ...grid[m].slice(1), ...grid.slice(0, -1).reverse().map((g) => g[n]), ...grid[0].slice(1, -1).reverse()];
  for (let i = 0; i < rim.length; i++) {
    const [a, b] = [rim[i], rim[(i + 1) % rim.length]];
    const e = sub(b, a),
      w = [e[2], 0, -e[0]],
      o = sub(mid([a, b]), middle);
    face(out, key, [a, b, down(b), down(a)], dot(w, o) < 0 ? w.map((v) => -v) : w, edge);
  }
}

// The Link: [west edge, roof height there, east edge, roof height there].
const LINK = [
  [24.2, -25.5, 5.6, 57.8, -27.5, 10.4],
  [24.9, -10, 6.2, 56.4, -13, 10.6],
  [29, 1, 6.8, 56, 0.6, 10.4],
  [37.6, 13.6, 6.9, 61.1, 14.9, 9.8],
  [39.9, 28, 6.6, 71.4, 27.5, 9],
  [41.5, 40, 6, 79, 34.5, 8],
  [50.1, 50.1, 5, 70, 43.5, 6.4],
  [58.4, 55.9, 4, 63, 48.3, 4.8],
];
const EAVES = [
  [24.1, -20, 22.4, -18.1, 3.3],
  [24.9, -8, 19, -7.7, 4.3],
  [28, 0, 18.9, 1.5, 5.3],
  [33, 7.5, 20.6, 10, 6],
  [38, 15, 23, 20, 6.3],
  [39.8, 28, 26.1, 29.4, 6],
  [40.8, 38.6, 30.5, 38, 5.3],
  [44.6, 44.9, 36.5, 48.1, 4.3],
  [49, 49.2, 45.9, 54.2, 3.2],
];
function link(out, detail) {
  const n = detail > 1 ? 3 : 1;
  const grid = LINK.map(([a, b, y, c, d, Y]) => Array.from({ length: n + 1 }, (_, j) => [a + ((c - a) * j) / n, y + (Y - y) * Math.sin(((j / n) * Math.PI) / 2), b + ((d - b) * j) / n]));
  slab(out, 'plain', grid, 0.7, TURF, { under: DARK, edge: CONCRETE, stripe: (i, j) => ((i + j) % 2 ? TURF : TURF_DARK) });
  for (let i = 1; i < LINK.length; i++) {
    const [p, q] = [LINK[i - 1], LINK[i]];
    const inset = 1.1;
    const wall = (a, b, ya, yb, dir, key, color) => face(out, key, [[a[0], -1.5, a[1]], [b[0], -1.5, b[1]], [b[0], yb - 0.65, b[1]], [a[0], ya - 0.65, a[1]]], dir, color);
    wall([p[0] + inset, p[1]], [q[0] + inset, q[1]], p[2], q[2], [-1, 0, 0.2], 'cushion', GLASS);
    wall([p[3] - inset, p[4]], [q[3] - inset, q[4]], p[5], q[5], [1, 0, 0], 'plain', WALL);
  }
  const [f, l] = [LINK[0], LINK.at(-1)];
  for (const [e, dir] of [[f, [0, 0, -1]], [l, [0.3, 0, 1]]]) face(out, 'plain', [[e[0] + 1.1, -1.5, e[1]], [e[3] - 1.1, -1.5, e[4]], [e[3] - 1.1, e[5] - 0.65, e[4]], [e[0] + 1.1, e[2] - 0.65, e[1]]], dir, WALL);
  if (detail === 0) return;
  const eaves = EAVES.map(([a, b, c, d, y]) => [[a, y + 0.6, b], [(a + c) / 2, y + 0.45, (b + d) / 2], [c, y, d]]);
  slab(out, 'cushion', eaves, 0.22, CANOPY, { under: CANOPY, edge: WHITE });
  if (detail < 2) return;
  // Ribs over the canopy, its posts, and mullions of the glass front.
  for (let i = 0; i < EAVES.length; i++) {
    const [a, , c] = eaves[i];
    bar(out, 'frame', [a[0], a[1] + 0.08, a[2]], [c[0], c[1] + 0.08, c[2]], 0.14, 0.2, [0, 1, 0], WHITE);
    if (i > 0 && i < EAVES.length - 1) abox(out, 'frame', [c[0] + 0.5, -1.2, c[2] - 0.12], [c[0] + 0.74, c[1], c[2] + 0.12], WHITE);
    if (i === 0) continue;
    for (const j of [0, 2]) {
      const [p, q] = [eaves[i - 1][j], eaves[i][j]];
      bar(out, 'frame', [p[0], p[1] + 0.06, p[2]], [q[0], q[1] + 0.06, q[2]], 0.16, 0.24, [0, 1, 0], WHITE);
    }
    if (detail === 3)
      for (const t of [1 / 3, 2 / 3]) {
        const at = (j) => lerp(eaves[i - 1][j], eaves[i][j], t);
        for (const j of [0, 1]) bar(out, 'frame', add(at(j), [0, 0.05, 0]), add(at(j + 1), [0, 0.05, 0]), 0.08, 0.12, [0, 1, 0], WHITE);
      }
  }
  for (let i = 1; i < LINK.length; i++) {
    const [p, q] = [LINK[i - 1], LINK[i]];
    const k = detail === 3 ? 5 : 2;
    for (let j = 0; j < k; j++) {
      const t = (j + 0.5) / k,
        [x, z, y] = [p[0] + (q[0] - p[0]) * t + 1.05, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
      abox(out, 'timber', [x - 0.16, -1.5, z - 0.12], [x + 0.1, y - 0.6, z + 0.12], CEDAR);
    }
  }
  // Rooflights at the back.
  for (const [x, z, y] of [[52.5, -17, 10.4], [52, 4, 10.1], [61, 24, 8.9]]) abox(out, 'plain', [x - 2.4, y - 1.2, z - 3.6], [x + 2.4, y + 0.9, z + 3.6], CONCRETE);
}

/** The stage: a white shell of cloth, its broad arch open to the lawn on the south. */
const SHELL = [
  // west foot, east foot, height
  [-11.5, 113, 32.6, 110.5, 13.2, 0.5],
  [-17.5, 104, 28.5, 104.2, 12.9, 0],
  [-21.4, 93, 22.4, 95.5, 11.4, 0],
  [-19.8, 83, 16.4, 86.5, 9, 0],
  [-14.5, 74.5, 10.6, 78, 6.4, 0],
  [-7.5, 66.8, 5.2, 69, 3.4, 0],
];
function stage(out, detail) {
  const n = [4, 6, 10, 16][detail];
  const rows = detail === 0 ? SHELL.filter((_, i) => i % 2 === 0 || i === 5) : SHELL;
  const between = detail > 1 ? 2 : 1;
  const lines = [];
  rows.forEach((row, i) => {
    lines.push(row);
    if (i === rows.length - 1 || between === 1) return;
    const m = row.map((v, k) => (v + rows[i + 1][k]) / 2);
    m[4] -= 0.45; // the cloth dips between its arches
    lines.push(m);
  });
  const grid = lines.map(([a, b, c, d, h, lean]) =>
    Array.from({ length: n + 1 }, (_, j) => {
      const t = Math.PI * (1 - j / n),
        w = (1 + Math.cos(t)) / 2;
      const s = Math.pow(Math.sin(t), 0.8);
      return [a + (c - a) * w, h * s - 0.6, b + (d - b) * w + s * lean * 5];
    }),
  );
  const middle = [4, 0, 92];
  const inner = (p) => add(p, unit(sub(p, middle)), -0.45);
  for (let i = 1; i < grid.length; i++)
    for (let j = 1; j <= n; j++) {
      const q = [grid[i - 1][j - 1], grid[i][j - 1], grid[i][j], grid[i - 1][j]];
      const o = sub(mid(q), middle);
      const dir = unit([o[0], Math.abs(o[1]) + 4, o[2] * 0.5]);
      const col = i % 2 ? WHITE : detail > 1 ? WHITE_LOW : WHITE;
      for (const t of [[0, 1, 2], [0, 2, 3]]) {
        face(out, 'plain', t.map((k) => q[k]), dir, col);
        face(out, 'plain', t.map((k) => inner(q[k])), dir.map((v) => -v), WHITE_LOW);
      }
    }
  // The edge of the great arch, and the wall at the back of the stage.
  for (let j = 1; j <= n; j++) {
    const [a, b] = [grid[0][j - 1], grid[0][j]];
    face(out, 'plain', [a, b, inner(b), inner(a)], [0, 0, 1], WHITE);
    if (detail > 1) bar(out, 'frame', add(inner(a), [0, 0, -0.5]), add(inner(b), [0, 0, -0.5]), 0.7, 0.7, [0, 0, 1], DARK);
  }
  const back = grid[detail > 1 ? 4 : detail === 1 ? 2 : 1].map(inner);
  for (let j = 1; j <= n; j++) face(out, 'plain', [back[j - 1], back[j], [4, -0.6, (back[0][2] + back[n][2]) / 2]], [0, 0, 1], DARK);
  const end = grid.at(-1);
  for (let j = 1; j <= n; j++) face(out, 'plain', [end[j - 1], end[j], [(end[0][0] + end[n][0]) / 2, -0.6, (end[0][2] + end[n][2]) / 2]], [0, 0, -1], WHITE_LOW);
  if (detail > 0) abox(out, 'plain', [-12, -1.2, 94], [22, 0.9, 106], rgb('6d6a63'));
}

/** The Core: outline of its eaves, the ring round its court, and the floor it stands on. */
const CORE = [
  [232.8, 180.8], [238.1, 173.2], [241.2, 163.4], [248.2, 153.2], [249.8, 146.6], [243.7, 140.3], [236.7, 136.2], [229, 133.9], [216.3, 133.9], [204, 136.2], [190, 139.3], [187.7, 150.8], [190, 165.2], [195.6, 172.9], [204.2, 178.8], [213.5, 180.3], [223.1, 186],
];
const EYE = [219, 157.5];
const CORE_FLOOR = 4.4;
function rim(angle) {
  // Where a ray from the middle leaves the outline.
  const [dx, dz] = [Math.cos(angle), Math.sin(angle)];
  let best = 30;
  for (let i = 0; i < CORE.length; i++) {
    const [a, b] = [CORE[i], CORE[(i + 1) % CORE.length]];
    const [ex, ez, ax, az] = [b[0] - a[0], b[1] - a[1], a[0] - EYE[0], a[1] - EYE[1]];
    const den = dx * ez - dz * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = (ax * ez - az * ex) / den,
      u = (ax * dz - az * dx) / den;
    if (t > 0 && u >= -1e-9 && u <= 1 + 1e-9) best = t;
  }
  return best;
}
function core(out, detail) {
  const n = [8, 13, 40, 40][detail];
  const court = 7.2;
  const f = CORE_FLOOR;
  // v = 0 at the court, 1 at the eaves.
  const R = (v, a) => court + (rim(a) - court) * v;
  const Y = (v) => (v < 0.2 ? f + 8.4 + (v / 0.2) * 1.7 : f + 10.1 - 4.9 * Math.pow((v - 0.2) / 0.8, 1.9));
  const P = (v, k, h = 0) => {
    const a = (2 * Math.PI * k) / n;
    return [EYE[0] + R(v, a) * Math.cos(a), Y(v) + h, EYE[1] + R(v, a) * Math.sin(a)];
  };
  const steps = detail === 0 ? [0, 0.2, 1] : detail === 1 ? [0, 0.2, 0.6, 1] : [0, 0.2, 0.36, 0.52, 0.68, 0.84, 1];
  for (let k = 0; k < n; k++) {
    const a = (2 * Math.PI * (k + 0.5)) / n,
      dir = [Math.cos(a), 0, Math.sin(a)];
    for (let s = 1; s < steps.length; s++) {
      const [v, w] = [steps[s - 1], steps[s]];
      const key = s === 1 ? 'plain' : 'copper';
      const color = s === 1 ? SOLAR : (k + s) % 2 && detail > 1 ? COPPER : detail > 1 ? COPPER_DARK : COPPER;
      face(out, key, [P(v, k), P(v, k + 1), P(w, k + 1)], [0, 1, 0], color);
      face(out, key, [P(v, k), P(w, k + 1), P(w, k)], [0, 1, 0], color);
    }
    // Under the eaves, the timber front, and the court.
    const down = (p, h) => [p[0], p[1] - h, p[2]];
    const wall = (p) => [p[0] - dir[0] * 2.2, 0, p[2] - dir[2] * 2.2];
    const [e0, e1] = [P(1, k), P(1, k + 1)],
      [w0, w1] = [wall(e0), wall(e1)];
    face(out, 'copper', [e0, e1, down(e1, 0.45), down(e0, 0.45)], dir, COPPER_DARK);
    const top = Y(1) - 0.45;
    face(out, 'timber', [down(e0, 0.45), down(e1, 0.45), [w1[0], top, w1[2]], [w0[0], top, w0[2]]], [0, -1, 0], CEDAR_DARK);
    face(out, 'timber', [[w0[0], -1.5, w0[2]], [w1[0], -1.5, w1[2]], [w1[0], top, w1[2]], [w0[0], top, w0[2]]], dir, detail > 1 ? GLASS : CEDAR);
    const [c0, c1] = [P(0, k), P(0, k + 1)];
    face(out, 'cushion', [c0, c1, [c1[0], f, c1[2]], [c0[0], f, c0[2]]], dir.map((v) => -v), GLASS);
    face(out, 'plain', [[c0[0], f, c0[2]], [c1[0], f, c1[2]], [EYE[0], f, EYE[1]]], [0, 1, 0], CONCRETE);
    if (detail < 2) continue;
    // Timber posts in front of the glass.
    const m = detail === 3 ? 3 : 1;
    for (let j = 0; j < m; j++) {
      const t = (j + 0.5) / m,
        p = lerp([w0[0], 0, w0[2]], [w1[0], 0, w1[2]], t),
        width = detail === 3 ? 0.75 : 2.2;
      const side = [-dir[2], 0, dir[0]];
      const at = (s, y, q) => [p[0] + side[0] * s * width * 0.5 + dir[0] * q, y, p[2] + side[2] * s * width * 0.5 + dir[2] * q];
      face(out, 'timber', [at(-1, -1.5, 0.28), at(1, -1.5, 0.28), at(1, top, 0.28), at(-1, top, 0.28)], dir, (j + k) % 3 ? CEDAR : CEDAR_DARK);
      for (const s of [-1, 1]) face(out, 'timber', [at(s, -1.5, 0.28), at(s, top, 0.28), at(s, top, -0.05), at(s, -1.5, -0.05)], side.map((q) => q * s), CEDAR_DARK);
    }
    // The rim of the court.
    bar(out, 'frame', [c0[0], c0[1] + 0.1, c0[2]], [c1[0], c1[1] + 0.1, c1[2]], 0.5, 0.35, [0, 1, 0], ARCH);
  }
  if (detail < 2) return;
  // The two families of spirals drawn by the seams.
  for (let k = 0; k < n; k += 2)
    for (let s = 2; s < steps.length; s++)
      for (const turn of [-1, 1]) {
        if (detail === 2 && turn < 0) continue;
        const a = P(steps[s - 1], k + turn * (s - 2), 0.05),
          b = P(steps[s], k + turn * (s - 1), 0.05);
        if (detail === 3) bar(out, 'copper', a, b, turn > 0 ? 0.24 : 0.16, 0.2, [0, 1, 0], turn > 0 ? SEAM : COPPER_DARK);
        else {
          const w = unit(cross(sub(b, a), [0, 1, 0])).map((v) => v * 0.2);
          face(out, 'copper', [add(a, w), add(b, w), add(b, w, -1), add(a, w, -1)], [0, 1, 0], SEAM);
        }
      }
  // Pointed dormers, in rows that turn with the spirals: dark triangles of glass that look outward.
  for (let s = 2; s < 6; s++)
    for (let k = 0; k < n; k++) {
      if ((k + s * 2) % (s === 2 ? 2 : 4)) continue;
      const v = steps[s] - 0.015,
        half = 0.46,
        a = (2 * Math.PI * k) / n;
      const g = Math.min(1.6, 0.62 + R(v, a) * 0.035);
      const width = Math.min(half, 1.7 / (((2 * Math.PI) / n) * R(v, a)));
      const [l, r] = [P(v, k - width, 0.05), P(v, k + width, 0.05)];
      const tip = add(lerp(l, r, 0.5), [Math.cos(a) * 0.35, 1.9 * g, Math.sin(a) * 0.35]);
      const tail = P(Math.max(0.17, v - 0.17), k, 0.05);
      const dir = [Math.cos(a), 0.1, Math.sin(a)];
      face(out, 'cushion', [l, r, tip], dir, GLASS);
      for (const [p, e] of [[l, -1], [r, 1]]) face(out, 'copper', [p, tip, tail], [-Math.sin(a) * e, 0.6, Math.cos(a) * e], COPPER);
      if (detail === 3) for (const [p, q] of [[l, r], [l, tip], [r, tip]]) bar(out, 'frame', add(p, dir, 0.08), add(q, dir, 0.08), 0.22, 0.24, dir, SEAM);
    }
  // Solar cells round the court.
  if (detail === 3)
    for (let k = 0; k < n; k++)
      for (const v of [0.05, 0.1, 0.15]) bar(out, 'frame', P(v, k, 0.03), P(v, k + 1, 0.03), 0.09, 0.1, [0, 1, 0], SEAM);
}

function build(out, detail) {
  DOMES.forEach((_, i) => dome(out, i, detail));
  arches(out, detail);
  link(out, detail);
  stage(out, detail);
  core(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['plain', 'cushion', 'copper', 'timber', 'frame'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
