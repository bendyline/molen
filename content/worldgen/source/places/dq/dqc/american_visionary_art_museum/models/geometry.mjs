/**
 * American Visionary Art Museum, main building on Key Highway, Baltimore: the rounded brick wing of
 * 1913, the curved mosaic walls, the hanging mosaic drum with its canopy and the whirligig.
 * Plan from OpenStreetMap, heights from the open 2008 lidar survey, openings solved from open photographs.
 * The model axes are the map axes: +X east, +Z south. y = 0 is 3.2 m above the sea.
 */
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const tile = (name, roughness, metallic) => ({ slot: 'wall', localRef: 'palette:#ffffff', name, roughness, metallic });
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.75, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  mosaic: tile('mirror and glass mosaic', 0.32, 0.25),
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.14, metallic: 0.2 },
};

const C = {
  oldBrick: rgb('a8694f'),
  oldBrickArch: rgb('b97c60'),
  brick: rgb('93503d'),
  brickLine: rgb('b07b69'),
  stone: rgb('d8cdb8'),
  shutter: rgb('8f979d'),
  shutterLine: rgb('7a8288'),
  cornice: rgb('454b52'),
  band: rgb('5c646d'),
  frame: rgb('6d737a'),
  frameDark: rgb('3a3f45'),
  concrete: rgb('a9a599'),
  concreteDark: rgb('86837a'),
  gravel: rgb('b9b8b2'),
  membrane: rgb('e4e5e2'),
  soffit: rgb('d9d3c3'),
  steel: rgb('9aa0a4'),
  truss: rgb('2c2f33'),
  dark: rgb('23272c'),
  red: rgb('b8242c'),
  white: rgb('e6e7e6'),
  blue: rgb('24407c'),
  yellow: rgb('c9a13a'),
  navy: rgb('26336f'),
  green: rgb('2f8f72'),
  mint: rgb('63b795'),
  ice: rgb('9fc4dc'),
  violet: rgb('6c6fb0'),
  bright: rgb('4f7fc4'),
  signRed: rgb('b3202d'),
  gold: rgb('d0a632'),
};
const list = (s) => s.split(' ').map((c) => rgb(c));
const EAST = list('a3bdd8 adc5dd 98b5d3 b8cce0 8aa9ca a0bcd7 abc3da 4d6192 95b3d1 b3c8dc a7c0d9 9ab7d4 bfd0e0 6f8cb8 a5bfd9 9fbad5');
const SILVER = list('b7bec3 bfc6ca aeb6bc c8cdd0 a5aeb5 bbc2c7 b3bbc1 9ca6ad c3c9cd b9c0c5');
const LOW = list('8aa0b8 a3b4c4 54698f 7a92ae b9c4cd 6480a4 93a9be 45577f 8199b3');
const NIGHT = list('272c3a 2d3344 222734 333a50 2a3042 373552 252a38 2d3c50');
const PANE = list('3a4b5b 46596a 2f3e4c 52677a 3f5162');
const CLEAR = list('2d3840 3a464e 25303a');

const rnd = (i, j = 0, k = 0) => {
  let h = Math.imul(i + 101, 374761393) ^ Math.imul(j + 57, 668265263) ^ Math.imul(k + 13, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const pick = (a, i, j, k) => a[Math.floor(rnd(i, j, k) * a.length)];

const FOOT = -1.8;
const ROOF = 13.8;
const EAVE = 14.4; // brick parapet of the old wing
const HEAD = 15.1; // brick parapet of the gallery block
const PLANT = 16.4;
const TILE = 14.5; // head of the eastern mosaic wall

// ---- plan, in metres east and south of the anchor; every path keeps the outside on its right -------
const NOSE = [[-10.4, -22.85], [-11.5, -23], [-12.5, -22.75], [-13.15, -22.1], [-13.4, -21.2]];
const NORTH_EAST = [[8.6, -8.4], [7.4, -10.8], [5.6, -13.2], [3.2, -15.6], [0.4, -17.9], [-3, -20], [-6.5, -21.6]];
const WING = [...NORTH_EAST, ...NOSE, [-13.4, -9.8]];
const EAST_WALL = [[10.85, 15.3], [10.9, 11.5], [10.7, 8], [10.3, 5], [9.7, 2], [8.9, -1], [7.9, -4], [6.9, -6.6]];
const STRIP = [[15.4, 16], [15.1, 10.5], [14.4, 6], [13.0, 1.6], [11.6, -2], [10.1, -5.3], [8.75, -8]];
const BLOCK = [[-10.9, 3.4], [-13, 3.4], [-12.3, 9.4], [-12, 15.3], [10.5, 15.3]];
const DRUM = [1.87, 13, 9.0]; // centre and radius of the hanging mosaic wall
const SLOT = 0.28; // angle of the step in the drum, from south to east
const MAST = [-8, 24];

/** A wall line. P(s, y, d): s along, y up, d outward, with mitred corners. */
function path(points) {
  const n = points.length;
  const dir = [];
  const at = [0];
  for (let i = 0; i + 1 < n; i++) {
    const dx = points[i + 1][0] - points[i][0];
    const dz = points[i + 1][1] - points[i][1];
    const l = Math.hypot(dx, dz);
    dir.push([dx / l, dz / l]);
    at.push(at[i] + l);
  }
  const mitre = points.map((_, i) => {
    const a = dir[Math.max(0, i - 1)];
    const b = dir[Math.min(n - 2, i)];
    const m = [-(a[1] + b[1]), a[0] + b[0]];
    const k = 2 / (m[0] * m[0] + m[1] * m[1]);
    return [m[0] * k, m[1] * k];
  });
  const seg = (s) => {
    let i = 0;
    while (i < n - 2 && s > at[i + 1] - 1e-6) i++;
    return i;
  };
  const P = (s, y, d = 0, i = seg(s)) => {
    const t = (s - at[i]) / (at[i + 1] - at[i]);
    const mix = (k) =>
      (points[i][k] + mitre[i][k] * d) * (1 - t) + (points[i + 1][k] + mitre[i + 1][k] * d) * t;
    return [mix(0), y, mix(1)];
  };
  return { points, at, length: at[n - 1], P, seg };
}
const val = (v, s) => (typeof v === 'function' ? v(s) : v);
const uniq = (a) => a.sort((x, y) => x - y).filter((v, i, r) => i === 0 || v - r[i - 1] > 1e-4);
const stops = (W, a, b, more = []) => uniq([a, b, ...W.at, ...more].filter((s) => s >= a - 1e-6 && s <= b + 1e-6));

/** A patch of the wall line between two stations and two heights, d metres in front of it. */
function patch(out, slot, W, a, b, y0, y1, d, color) {
  const q = stops(W, a, b);
  for (let i = 0; i + 1 < q.length; i++) {
    const g = W.seg((q[i] + q[i + 1]) / 2);
    quad4(out, slot, W.P(q[i], val(y0, q[i]), d, g), W.P(q[i + 1], val(y0, q[i + 1]), d, g),
      W.P(q[i + 1], val(y1, q[i + 1]), d, g), W.P(q[i], val(y1, q[i]), d, g), color);
  }
}

/** A box standing on the wall line. */
function bar(out, slot, W, a, b, y0, y1, d0, d1, color, ends = true) {
  patch(out, slot, W, a, b, y0, y1, d1, color);
  const q = stops(W, a, b);
  for (let i = 0; i + 1 < q.length; i++) {
    const g = W.seg((q[i] + q[i + 1]) / 2);
    const p = (s, y, d) => W.P(s, val(y, s), d, g);
    quad4(out, slot, p(q[i], y1, d1), p(q[i + 1], y1, d1), p(q[i + 1], y1, d0), p(q[i], y1, d0), color);
    quad4(out, slot, p(q[i], y0, d0), p(q[i + 1], y0, d0), p(q[i + 1], y0, d1), p(q[i], y0, d1), color);
  }
  if (!ends) return;
  const p = (s, y, d) => W.P(s, val(y, s), d);
  quad4(out, slot, p(a, y0, d0), p(a, y0, d1), p(a, y1, d1), p(a, y1, d0), color);
  quad4(out, slot, p(b, y0, d1), p(b, y0, d0), p(b, y1, d0), p(b, y1, d1), color);
}

/** Wall with recessed openings {a, b, y0, y1, depth, fill(out, opening)}. */
function wall(out, slot, W, a, b, y0, y1, color, holes = []) {
  const q = stops(W, a, b, holes.flatMap((h) => [h.a, h.b]));
  for (let i = 0; i + 1 < q.length; i++) {
    const m = (q[i] + q[i + 1]) / 2;
    const here = holes.filter((h) => h.a < m && h.b > m).sort((u, v) => u.y0 - v.y0);
    let low = y0;
    for (const h of here) {
      patch(out, slot, W, q[i], q[i + 1], low, h.y0, 0, color);
      const g = W.seg(m);
      const p = (s, y, d) => W.P(s, y, d, g);
      quad4(out, slot, p(q[i], h.y0, 0), p(q[i + 1], h.y0, 0), p(q[i + 1], h.y0, -h.depth), p(q[i], h.y0, -h.depth), h.sill ?? color);
      quad4(out, slot, p(q[i], h.y1, -h.depth), p(q[i + 1], h.y1, -h.depth), p(q[i + 1], h.y1, 0), p(q[i], h.y1, 0), color);
      low = h.y1;
    }
    patch(out, slot, W, q[i], q[i + 1], low, y1, 0, color);
  }
  for (const h of holes) {
    const p = (s, y, d) => W.P(s, y, d);
    quad4(out, slot, p(h.a, h.y0, 0), p(h.a, h.y0, -h.depth), p(h.a, h.y1, -h.depth), p(h.a, h.y1, 0), color);
    quad4(out, slot, p(h.b, h.y0, -h.depth), p(h.b, h.y0, 0), p(h.b, h.y1, 0), p(h.b, h.y1, -h.depth), color);
    h.fill(out, h);
  }
}

/** Back and top of a parapet that rises over the roof. */
function parapet(out, slot, W, a, b, y0, y1, width, color, top = color) {
  const q = stops(W, a, b);
  for (let i = 0; i + 1 < q.length; i++) {
    const g = W.seg((q[i] + q[i + 1]) / 2);
    const p = (s, y, d) => W.P(s, val(y, s), d, g);
    quad4(out, slot, p(q[i + 1], y0, -width), p(q[i], y0, -width), p(q[i], y1, -width), p(q[i + 1], y1, -width), color);
    quad4(out, slot, p(q[i], y1, 0), p(q[i + 1], y1, 0), p(q[i + 1], y1, -width), p(q[i], y1, -width), top);
  }
}

/** A moulding: outline [d, y] from bottom to top swept along the wall. */
function moulding(out, slot, W, a, b, outline, color) {
  const q = stops(W, a, b);
  for (let i = 0; i + 1 < q.length; i++) {
    const g = W.seg((q[i] + q[i + 1]) / 2);
    for (let k = 0; k + 1 < outline.length; k++) {
      const [d0, y0] = outline[k];
      const [d1, y1] = outline[k + 1];
      quad4(out, slot, W.P(q[i], y0, d0, g), W.P(q[i + 1], y0, d0, g), W.P(q[i + 1], y1, d1, g), W.P(q[i], y1, d1, g), color);
    }
  }
  fan(out, slot, outline.map(([d, y]) => W.P(a, y, d)), color);
  fan(out, slot, outline.map(([d, y]) => W.P(b, y, d)).reverse(), color);
}

/** Flat strip through points [s, y] in front of the wall line. */
function trace(out, slot, W, points, width, color, d = 0.04) {
  const n = points.length;
  const side = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const w = (typeof width === 'function' ? width(i / (n - 1)) : width) / 2;
    return [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
  });
  const q = (i, k) => W.P(points[i][0] + side[i][0] * k, points[i][1] + side[i][1] * k, d);
  for (let i = 0; i + 1 < n; i++) {
    tri(out, slot, q(i, -1), q(i + 1, -1), q(i + 1, 1), Array.isArray(color[0]) ? color[i % color.length] : color);
    tri(out, slot, q(i, -1), q(i + 1, 1), q(i, 1), Array.isArray(color[0]) ? color[(i + 1) % color.length] : color);
  }
}
const spiral = (s, y, r0, r1, turns, start, steps, squash = 1) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const a = start + t * turns * Math.PI * 2;
    const r = r0 + (r1 - r0) * t;
    return [s + Math.cos(a) * r, y + Math.sin(a) * r * squash];
  });

/** Tesserae: every field of the panel grid is split into coloured triangles. */
function tesserae(out, W, a, b, y0, y1, size, tones, seed, d = 0) {
  const q = stops(W, a, b);
  const mid = (a + b) / 2;
  const rows = Math.max(1, Math.round((val(y1, mid) - val(y0, mid)) / size));
  let col = 0;
  for (let g = 0; g + 1 < q.length; g++) {
    const n = Math.max(1, Math.round((q[g + 1] - q[g]) / size));
    const seg = W.seg((q[g] + q[g + 1]) / 2);
    for (let i = 0; i < n; i++, col++) {
      const s0 = q[g] + ((q[g + 1] - q[g]) * i) / n;
      const s1 = q[g] + ((q[g + 1] - q[g]) * (i + 1)) / n;
      // corners inside a flat panel are shifted a little, so that the fields look like broken tile
      const corner = (c, k, s, fixed) => {
        const loose = k > 0 && k < rows;
        const u = fixed || !loose ? 0 : (rnd(c, k, seed + 1) - 0.5) * 0.6 * size;
        const v = loose ? (rnd(c, k, seed + 2) - 0.5) * 0.6 * size : 0;
        return W.P(s + u, val(y0, s) + ((val(y1, s) - val(y0, s)) * k) / rows + v, d, seg);
      };
      for (let j = 0; j < rows; j++) {
        const A = corner(col, j, s0, i === 0);
        const B = corner(col + 1, j, s1, i === n - 1);
        const E = corner(col + 1, j + 1, s1, i === n - 1);
        const D = corner(col, j + 1, s0, i === 0);
        const u = pick(tones, col, j, seed);
        const v = pick(tones, col, j, seed + 7);
        if (rnd(col, j, seed + 3) < 0.5) {
          tri(out, 'mosaic', A, B, E, u);
          tri(out, 'mosaic', A, E, D, v);
        } else {
          tri(out, 'mosaic', A, B, D, u);
          tri(out, 'mosaic', B, E, D, v);
        }
      }
    }
  }
}
/** Dark joints of the mosaic panels. */
function joints(out, W, a, b, y0, y1, step, rise, color) {
  const n = Math.round((b - a) / step);
  for (let i = 1; i < n; i++) {
    const s = a + ((b - a) * i) / n;
    patch(out, 'metal', W, s - 0.02, s + 0.02, y0, y1, 0.03, color);
  }
  const rows = Math.round((val(y1, a) - val(y0, a)) / rise);
  for (let j = 1; j < rows; j++) {
    const y = (s) => val(y0, s) + ((val(y1, s) - val(y0, s)) * j) / rows;
    patch(out, 'metal', W, a, b, (s) => y(s) - 0.02, (s) => y(s) + 0.02, 0.035, color);
  }
}

/** Roof between a western and an eastern edge, rows of [z, west x, east x]. */
function deck(out, slot, rows, y, color, down = false) {
  for (let i = 0; i + 1 < rows.length; i++) {
    const [z0, a0, b0] = rows[i];
    const [z1, a1, b1] = rows[i + 1];
    const q = [[a1, y, z1], [b1, y, z1], [b0, y, z0], [a0, y, z0]];
    if (down) q.reverse();
    if (b0 - a0 < 1e-3) tri(out, slot, ...(down ? [q[1], q[2], q[3]] : [q[0], q[1], q[2]]), color);
    else quad4(out, slot, ...q, color);
  }
}

/** Slender bar of square section between two points. */
function rod(out, slot, a, b, t, color) {
  const d = b.map((v, i) => v - a[i]);
  const l = Math.hypot(...d);
  const w = d.map((v) => v / l);
  const flat = Math.hypot(w[0], w[2]);
  const r = flat > 0.05 ? [-w[2] / flat, 0, w[0] / flat] : [1, 0, 0];
  const u = [r[1] * w[2] - r[2] * w[1], r[2] * w[0] - r[0] * w[2], r[0] * w[1] - r[1] * w[0]];
  const at = (p, i) => {
    const [x, y] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4];
    return p.map((v, k) => v + ((r[k] * x + u[k] * y) * t) / 2);
  };
  for (let i = 0; i < 4; i++) quad4(out, slot, at(a, i + 1), at(a, i), at(b, i), at(b, i + 1), color);
  if (t < 0.08) return;
  quad4(out, slot, at(a, 0), at(a, 1), at(a, 2), at(a, 3), color);
  quad4(out, slot, at(b, 3), at(b, 2), at(b, 1), at(b, 0), color);
}

/** Round post with rings of [y, colour]. */
function post(out, slot, [x, z], radius, sides, rings) {
  const p = (i, y) => {
    const a = (i / sides) * Math.PI * 2;
    return [x + Math.cos(a) * radius, y, z + Math.sin(a) * radius];
  };
  for (let k = 0; k + 1 < rings.length; k++)
    for (let i = 0; i < sides; i++)
      quad4(out, slot, p(i + 1, rings[k][0]), p(i, rings[k][0]), p(i, rings[k + 1][0]), p(i + 1, rings[k + 1][0]), rings[k][1]);
  fan(out, slot, Array.from({ length: sides }, (_, i) => p(sides - i, rings.at(-1)[0])), rings.at(-1)[1]);
  if (rings[0][0] > 5) fan(out, slot, Array.from({ length: sides }, (_, i) => p(i, rings[0][0])), rings[0][1]);
}

// ---- openings ---------------------------------------------------------------------------------
const FLOORS = [[0.95, 3.1], [5.15, 7.25], [9.35, 11.45]];

/** Window of the old wing: grey shutter or sashes, brick arch, white skewbacks and a sill. */
function oldWindow(W, c, width, y0, y1, kind, L) {
  const a = c - width / 2;
  const b = c + width / 2;
  const face = (out, d) => {
    const color = kind === 'glass' ? pick(CLEAR, Math.round(c * 10), Math.round(y0 * 10)) : C.shutter;
    patch(out, kind === 'glass' ? 'glass' : 'metal', W, a, b, y0, y1, d, color);
    if (L < 2 || kind === 'door') return;
    const line = kind === 'glass' ? C.frame : C.shutterLine;
    const rows = kind === 'glass' ? 4 : 3;
    patch(out, 'metal', W, c - 0.025, c + 0.025, y0, y1, d + 0.035, line);
    for (let j = 1; j < rows; j++) {
      const y = y0 + ((y1 - y0) * j) / rows;
      patch(out, 'metal', W, a, b, y - 0.025, y + 0.025, d + 0.035, line);
    }
  };
  return {
    hole: { a, b, y0, y1, depth: 0.16, sill: C.stone, fill: (out) => face(out, -0.16) },
    flat: (out) => face(out, 0.04),
    trim: (out) => {
      const e = 0.05;
      for (const [s, k] of [[a, -1], [b, 1]]) {
        const q = [[s, y1 - 0.12], [s + k * 0.2, y1 + 0.02], [s + k * 0.24, y1 + 0.5], [s, y1 + 0.26]];
        if (k < 0) q.reverse();
        fan(out, 'concrete', q.map(([u, y]) => W.P(u, y, e, W.seg(s))), C.stone);
      }
      patch(out, 'brick', W, a, b, y1, y1 + 0.26, 0.03, C.oldBrickArch);
      if (kind !== 'door') bar(out, 'concrete', W, a - 0.08, b + 0.08, y0 - 0.16, y0, 0.005, 0.09, C.stone);
    },
  };
}

const wing = path(WING);
const westAt = (z) => wing.length - (-9.8 - z);

function wingWindows(L) {
  const w = [];
  const add = (...a) => w.push(oldWindow(wing, ...a, L));
  [4.65, 6.85, 9.05, 11.25, 13.45, 15.2, 17.7, 19.9, 21.9].forEach((s, i, all) => {
    add(s, i ? 0.82 : 1.15, ...FLOORS[0], 'glass');
    add(s, 0.84, ...FLOORS[1], 'shutter');
    add(s, 0.84, ...FLOORS[2], i === all.length - 1 ? 'glass' : 'shutter');
  });
  [-20.5, -18.4, -16.1, -13.7, -11.5].forEach((z, i) => {
    const s = westAt(z);
    if (i === 2) add(s, 1.1, 0.15, 3.1, 'shutter');
    else if (i === 4) add(s, 0.9, 0.35, 3.1, 'door');
    else add(s, 0.88, ...FLOORS[0], 'shutter');
    add(s, 0.86, ...FLOORS[1], 'shutter');
    add(s, 0.84, ...FLOORS[2], i ? 'shutter' : 'glass');
  });
  return w;
}

/** Storeys of dark glass between metal spandrels. */
const BANDS = [[0.45, 4.3], [5.05, 8.65], [9.3, 12.7]];
function curtain(out, W, a, b, top, L, { step = 1.05, first = 0 } = {}) {
  let low = FOOT;
  BANDS.forEach(([y0, y1], k) => {
    patch(out, 'metal', W, a, b, low, y0, 0, C.frame);
    const n = L > 1 ? Math.max(1, Math.round((b - a) / step)) : 1;
    const rows = L > 1 ? 6 : 1;
    if (L > 1) {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < rows; j++)
          patch(out, 'glass', W, a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n, y0 + ((y1 - y0) * j) / rows,
            y0 + ((y1 - y0) * (j + 1)) / rows, 0, pick(PANE, i + k * 11, j, Math.round(a * 7) + first));
      for (let i = 0; i <= n; i++) {
        const s = a + 0.04 + ((b - a - 0.08) * i) / n;
        patch(out, 'metal', W, s - 0.035, s + 0.035, y0, y1, 0.03, C.frameDark);
      }
      for (let j = 1; j < rows; j++) {
        const y = y0 + ((y1 - y0) * j) / rows;
        patch(out, 'metal', W, a, b, y - 0.03, y + 0.03, 0.065, C.frame);
      }
    } else patch(out, 'glass', W, a, b, y0, y1, 0, PANE[k % PANE.length]);
    low = y1;
  });
  patch(out, 'metal', W, a, b, low, top, 0, C.frame);
}

// ---- parts --------------------------------------------------------------------------------------
function oldWing(out, L) {
  const windows = wingWindows(L);
  const end = wing.length;
  if (L > 1) {
    wall(out, 'brick', wing, 0, end, FOOT, EAVE, C.oldBrick, windows.map((w) => w.hole));
    for (const w of windows) w.trim(out);
    for (const y of [4.1, 8.45]) bar(out, 'brick', wing, 0, end, y, y + 0.12, 0, 0.05, C.oldBrickArch);
    for (const [z, l] of [[-20.3, 1.4], [-18.2, 0.8]])
      for (let j = 0; j < 4; j++) patch(out, 'metal', wing, westAt(z) - l / 2, westAt(z) + l / 2, -0.75 + j * 0.16, -0.64 + j * 0.16, 0.04, C.frame);
  } else {
    patch(out, 'brick', wing, 0, end, FOOT, EAVE, 0, C.oldBrick);
    for (const w of windows) w.flat(out);
  }
  parapet(out, 'brick', wing, 0, end, ROOF, EAVE, 0.35, C.oldBrick, C.cornice);
  if (L) {
    moulding(out, 'metal', wing, 0, end, [[0, 12.8], [0.18, 12.9], [0.5, 13.2], [0.58, 13.48], [0, 13.56]], C.cornice);
    bar(out, 'metal', wing, 0, end, 12.3, 12.5, 0, 0.06, C.band);
  } else bar(out, 'metal', wing, 0, end, 12.9, 13.5, 0, 0.5, C.cornice);
  // southern end walls of the wing
  const south = path([[-13.4, -9.8], [-11.1, -9.8]]);
  patch(out, 'brick', south, 0, south.length, FOOT, EAVE, 0, C.oldBrick);
  parapet(out, 'brick', south, 0, south.length, ROOF, EAVE, 0.3, C.oldBrick, C.cornice);
  quad4(out, 'brick', [-11.1, ROOF, -9.8], [-11.1, ROOF, -10.1], [-11.1, EAVE, -10.1], [-11.1, EAVE, -9.8], C.oldBrick);
  // brick pier and glazed oriel at the eastern end
  const pier = path([[7.2, -8.05], [8.95, -7.95], [8.45, -9.15]]);
  patch(out, 'brick', pier, 0, pier.length, FOOT, EAVE, 0, C.oldBrick);
  patch(out, 'brick', path([[8.45, -9.15], [7.2, -8.05]]), 0, 1.6651, ROOF, EAVE, 0, C.oldBrick);
  fan(out, 'brick', [[7.2, EAVE, -8.05], [8.95, EAVE, -7.95], [8.45, EAVE, -9.15]], C.oldBrick);
  const a = wing.P(1.45, 0);
  const b = wing.P(3.75, 0, 0, 1);
  const ox = b[0] - a[0];
  const oz = b[2] - a[2];
  const ol = Math.hypot(ox, oz);
  const n = [-oz / ol, ox / ol];
  const oriel = path([[a[0] - n[0] * 0.1, a[2] - n[1] * 0.1], [a[0] + n[0] * 0.95, a[2] + n[1] * 0.95],
    [b[0] + n[0] * 0.95, b[2] + n[1] * 0.95], [b[0] - n[0] * 0.1, b[2] - n[1] * 0.1]]);
  const front = path([oriel.points[1], oriel.points[2]]);
  const side = path([oriel.points[0], oriel.points[1]]);
  const back = path([oriel.points[2], oriel.points[3]]);
  for (const W of [side, front, back]) curtain(out, W, 0, W.length, 13.4, L, { first: 5 });
  fan(out, 'metal', oriel.points.map(([x, z]) => [x, 13.4, z]), C.frame);
  // mosaic blade that leans out over the pavement
  const blade = wing.P(16.4, 0);
  const g = wing.seg(16.4);
  const dir = [wing.points[g + 1][0] - wing.points[g][0], wing.points[g + 1][1] - wing.points[g][1]];
  const k = Math.hypot(...dir);
  const F = facade([blade[0], blade[2]], [-dir[1] / k, dir[0] / k]); // u runs away from the wall
  const t = 0.18;
  const outline = [[-0.05, 2.6], [0.25, 2.6], [2.0, 10.0], [2.0, 10.45], [-0.05, 10.45]];
  const tone = L > 1 ? 'mosaic' : 'metal';
  const face = (d) => outline.map(([u, y]) => F.P(u, y, d));
  fan(out, tone, face(t), rgb('5d6a86'));
  fan(out, tone, face(-t).reverse(), rgb('5d6a86'));
  for (const i of L ? [0, 1, 2, 3] : [1, 3]) {
    const [u0, y0] = outline[i];
    const [u1, y1] = outline[i + 1];
    quad4(out, 'metal', F.P(u0, y0, -t), F.P(u1, y1, -t), F.P(u1, y1, t), F.P(u0, y0, t), C.frameDark);
  }
  if (L > 1)
    for (const s of [1, -1]) {
      const G = s > 0 ? F : facade([blade[0], blade[2]], [dir[1] / k, -dir[0] / k]);
      const W = { P: (u, y, d) => G.P(u, y, d) };
      trace(out, 'mosaic', W, spiral(s * 1.15, 8.6, 0.12, 0.62, 1.6, 0.4, 20), 0.12, [C.ice, C.white], t + 0.04);
      trace(out, 'mosaic', W, [[s * 0.7, 4.8], [s * 0.6, 5.8], [s * 0.8, 6.7], [s * 0.7, 7.5]], 0.14, C.violet, t + 0.04);
    }
  // steps to the side door
  if (L) {
    const D = facade([-13.4, -12.4], [0, 1]);
    fbox(out, 'concrete', D, 0.35, 2.5, FOOT, 0.32, 0, 1.25, C.concrete);
    if (L > 1) {
      for (let i = 0; i < 3; i++) fbox(out, 'concrete', D, 0.35 - 0.3 * (i + 1), 0.35 - 0.3 * i, FOOT, 0.1 - i * 0.22, 0, 1.25, C.concrete);
      for (const y of [0.55, 0.8, 1.05, 1.3]) fbox(out, 'metal', D, 0.4, 2.45, y, y + 0.05, 1.12, 1.17, C.frame, { bottom: true });
      for (const u of [0.4, 1.4, 2.4]) fbox(out, 'metal', D, u, u + 0.05, 0.32, 1.35, 1.12, 1.17, C.frame);
    }
  }
}

const GLYPH = {
  M: [[[0, 0], [0, 1], [0.5, 0.35], [1, 1], [1, 0]]],
  U: [[[0, 1], [0, 0.18], [0.2, 0], [0.8, 0], [1, 0.18], [1, 1]]],
  S: [[[0.95, 0.86], [0.7, 1], [0.25, 1], [0.03, 0.8], [0.15, 0.58], [0.85, 0.42], [0.97, 0.2], [0.75, 0], [0.25, 0], [0.03, 0.14]]],
  E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0.1, 0.5], [0.85, 0.5]]],
  C: [[[1, 0.85], [0.6, 1], [0.15, 0.85], [0, 0.5], [0.15, 0.12], [0.6, 0], [1, 0.15]]],
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.25, 0.36], [0.75, 0.36]]],
  F: [[[1, 1], [0, 1], [0, 0]], [[0.1, 0.52], [0.8, 0.52]]],
};
/** Eye, MUSEUM and cafe in open letters on the rounded corner. */
function sign(out, L) {
  const at = [-13.0, -22.35];
  const F = facade(at, [-0.66, 0.75]);
  const W = { P: (u, y, d) => F.P(u, y, d) };
  const stroke = (line, x, y, w, h, t, color, d) => {
    trace(out, 'metal', W, line.map(([a, b]) => [x + a * w, y + b * h]), t, color, d);
  };
  if (L < 2) {
    quad4(out, 'metal', F.P(-0.25, 7.1, 0.3), F.P(0.25, 7.1, 0.3), F.P(0.25, 10.8, 0.3), F.P(-0.25, 10.8, 0.3), C.signRed);
    fan(out, 'metal', [[-0.85, 11.4], [0, 10.98], [0.85, 11.5], [0, 11.9]].map(([u, y]) => F.P(u, y, 0.3)), C.white);
    return;
  }
  fbox(out, 'metal', F, -0.04, 0.04, 6.3, 11.4, 0.0, 0.16, C.frameDark);
  [...'MUSEUM'].forEach((c, i) => {
    const y = 10.27 - i * 0.62;
    for (const line of GLYPH[c]) {
      stroke(line, -0.22, y, 0.44, 0.46, 0.15, C.frameDark, 0.22);
      stroke(line, -0.22, y, 0.44, 0.46, 0.1, C.signRed, 0.27);
    }
  });
  [...'CAFE'].forEach((c, i) => {
    for (const line of GLYPH[c]) stroke(line, -0.5 + i * 0.27, 6.45, 0.18, 0.28, 0.06, C.bright, 0.27);
  });
  const lid = [[-0.95, 11.62], [-0.6, 11.2], [-0.1, 10.98], [0.4, 11.08], [0.75, 11.35], [1.05, 11.7], [0.5, 11.72], [0, 11.86], [-0.5, 11.8]];
  fan(out, 'metal', lid.map(([u, y]) => F.P(u, y, 0.24)), C.white);
  trace(out, 'metal', W, [...lid, lid[0]], 0.07, C.blue, 0.29);
  trace(out, 'metal', W, spiral(0, 11.42, 0.05, 0.36, 1.8, 0, 20), 0.07, C.bright, 0.28);
  [[-0.75, 11.95], [-0.4, 12.1], [0, 12.18], [0.42, 12.1], [0.8, 11.95], [1.15, 11.85]].forEach(([u, y]) => {
    for (const r of [0, 1])
      fan(out, 'metal', [0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + (r * Math.PI) / 4;
        const q = i % 2 ? 0.05 : 0.15;
        return F.P(u + Math.cos(a) * q, y + Math.sin(a) * q, 0.25 + r * 0.035);
      }), C.gold);
  });
}

/** Stair tower on Covington Street, now covered with a dark mosaic and a green spiral. */
function stairTower(out, L) {
  const size = L > 1 ? 0.55 : 9;
  const west = path([[-14, -10.7], [-14, -5.15]]);
  const [lo, hi, o0, o1, u0, u1] = [3.3, 9.95, 5.5, 7.95, 1.15, 5.55];
  const T = (W, a, b, y0, y1, seed) => tesserae(out, W, a, b, y0, y1, size, NIGHT, seed);
  // the box starts beyond the end of the old wing, so its northern face shows only in front of the brick
  const ledge = path([[-13.4, -10.7], [-14, -10.7]]);
  T(ledge, 0, ledge.length, lo, hi, 1);
  T(path([[-14, -5.15], [-13.75, -5.15]]), 0, 0.25, lo, hi, 9);
  T(west, 0, u0, lo, hi, 2);
  T(west, u0, u1, lo, o0, 3);
  T(west, u0, u1, o1, hi, 4);
  // balcony behind the opening
  const cavity = facade([-14, -10.7], [0, 1]);
  const depth = 1.75;
  quad4(out, 'concrete', cavity.P(u0, o0, 0), cavity.P(u1, o0, 0), cavity.P(u1, o0, -depth), cavity.P(u0, o0, -depth), C.concreteDark);
  quad4(out, 'concrete', cavity.P(u0, o1, -depth), cavity.P(u1, o1, -depth), cavity.P(u1, o1, 0), cavity.P(u0, o1, 0), C.concrete);
  quad4(out, 'brick', cavity.P(u0, o0, 0), cavity.P(u0, o0, -depth), cavity.P(u0, o1, -depth), cavity.P(u0, o1, 0), C.oldBrick);
  quad4(out, 'mosaic', cavity.P(u1, o0, -depth), cavity.P(u1, o0, 0), cavity.P(u1, o1, 0), cavity.P(u1, o1, -depth), NIGHT[1]);
  quad4(out, 'metal', cavity.P(u0, o0, -depth), cavity.P(u1, o0, -depth), cavity.P(u1, o1, -depth), cavity.P(u0, o1, -depth), C.dark);
  if (L > 1)
    for (const [a, b] of [[1.7, 3.15], [3.65, 5.1]]) {
      quad4(out, 'glass', cavity.P(a, o0, -depth + 0.04), cavity.P(b, o0, -depth + 0.04), cavity.P(b, 6.35, -depth + 0.04), cavity.P(a, 6.35, -depth + 0.04), CLEAR[1]);
      for (let j = 0; j < 4; j++) fbox(out, 'metal', cavity, a, b, 6.45 + j * 0.2, 6.55 + j * 0.2, -depth, -depth + 0.08, C.frame);
    }
  const floor = 9.35;
  deck(out, 'concrete', [[-10.7, -14, -13.4], [-9.8, -14, -13.4]], floor, C.concreteDark);
  deck(out, 'concrete', [[-9.8, -14, -11.1], [-5.15, -14, -11.1]], floor, C.concreteDark);
  deck(out, 'concrete', [[-5.15, -13.75, -11.1], [-1, -13.75, -11.1]], floor, C.concreteDark);
  parapet(out, 'concrete', path([[-13.4, -10.7], [-14, -10.7], [-14, -5.15]]), 0, 6.15, floor, hi, 0.25, C.concreteDark, C.frameDark);
  deck(out, 'concrete', [[-10.7, -14, -13.4], [-9.8, -14, -13.4]], lo, C.concreteDark, true);
  deck(out, 'concrete', [[-9.8, -14, -11.9], [-5.15, -14, -11.9]], lo, C.concreteDark, true);
  // recessed ground floor and the wall behind the roof terrace
  const inner = path([[-12.4, -9.8], [-12.4, -5.15]]);
  T(inner, 0, inner.length, FOOT, lo, 5);
  const back = path([[-11.1, -9.8], [-11.1, -1]]);
  T(back, 0, back.length, floor, ROOF + 0.3, 6);
  parapet(out, 'concrete', back, 0, back.length, ROOF, ROOF + 0.3, 0.3, C.concreteDark);
  if (L > 1) {
    for (let i = 0; i <= 5; i++) rod(out, 'metal', [-11.25, ROOF + 0.3, -9.6 + i * 1.7], [-11.25, ROOF + 1.2, -9.6 + i * 1.7], 0.05, C.frameDark);
    rod(out, 'metal', [-11.25, ROOF + 1.2, -9.6], [-11.25, ROOF + 1.2, -1.1], 0.04, C.frameDark);
  }
  // tall slab with the spiral
  const slab = path([[-11.1, -5.15], [-13.75, -5.15], [-13.75, -1], [-11.1, -1]]);
  const head = (s) => 13 - (Math.min(Math.max(s - 2.65, 0), 4.15) / 4.15) * 0.8;
  const [s0, s1] = [slab.at[1], slab.at[2]];
  const w = [[-3.4, -2.73], [-2.25, -1.63]].map(([a, b]) => [s0 + a + 5.15, s0 + b + 5.15]);
  const [v0, v1] = [5.0, 7.4];
  T(slab, 0, s0, FOOT, floor, 7);
  if (L > 1) {
    const cuts = [s0, w[0][0], w[0][1], w[1][0], w[1][1], s1];
    for (let i = 0; i < 5; i++) {
      if (i % 2 === 0) T(slab, cuts[i], cuts[i + 1], FOOT, head, 10 + i);
      else {
        T(slab, cuts[i], cuts[i + 1], FOOT, v0, 20 + i);
        T(slab, cuts[i], cuts[i + 1], v1, head, 30 + i);
        patch(out, 'glass', slab, cuts[i], cuts[i + 1], v0, v1, -0.02, PANE[3]);
        bar(out, 'metal', slab, cuts[i] - 0.06, cuts[i], v0 - 0.06, v1 + 0.06, -0.02, 0.07, C.stone);
        bar(out, 'metal', slab, cuts[i + 1], cuts[i + 1] + 0.06, v0 - 0.06, v1 + 0.06, -0.02, 0.07, C.stone);
        bar(out, 'metal', slab, cuts[i], cuts[i + 1], v1, v1 + 0.06, -0.02, 0.07, C.stone);
        bar(out, 'metal', slab, cuts[i], cuts[i + 1], v0 - 0.06, v0, -0.02, 0.07, C.stone);
        for (const y of [5.6, 6.2, 6.8]) patch(out, 'metal', slab, cuts[i], cuts[i + 1], y - 0.03, y + 0.03, 0.03, C.frameDark);
      }
    }
  } else T(slab, s0, s1, FOOT, head, 10);
  T(slab, s1, slab.length, FOOT, floor, 8);
  // the slab is a screen; its back stands over the terrace
  const [q0, q1, q2, q3] = [[-13.75, -5.15], [-13.45, -5.15], [-13.45, -1], [-13.75, -1]].map(([a, b], i) => [a, i < 2 ? 13 : 12.2, b]);
  tri(out, 'metal', q3, q2, q1, C.frameDark);
  tri(out, 'metal', q3, q1, q0, C.frameDark);
  quad4(out, 'concrete', [-13.45, floor, -1], [-13.45, floor, -5.15], q1, q2, C.concreteDark);
  quad4(out, 'mosaic', [-13.45, floor, -5.15], [-13.75, floor, -5.15], q0, q1, NIGHT[1]);
  quad4(out, 'mosaic', [-13.75, floor, -1], [-13.45, floor, -1], q2, q3, NIGHT[1]);
  // the green spiral; on the box it goes on as a wide arc
  const curl = [[2.95, 10.1], [2.62, 10.38], [2.2, 10.12], [2.03, 9.45], [2.4, 8.82], [3.05, 8.68], [3.62, 9.2], [3.74, 10.2], [3.4, 11.1], [2.65, 11.55], [1.75, 11.35],
    [1.05, 10.4], [0.62, 9], [0.58, 7.5], [0.8, 6.1], [1.3, 4.9], [2.0, 4.1], [2.95, 3.75]];
  const smooth = (p, k) =>
    p.slice(0, -1).flatMap((q, i) =>
      Array.from({ length: k }, (_, j) => {
        const [a, b, c, d] = [p[Math.max(0, i - 1)], q, p[i + 1], p[Math.min(p.length - 1, i + 2)]];
        const t = j / k;
        return [0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3));
      }),
    ).concat([p.at(-1)]);
  const arm = (L > 1 ? smooth(curl, 4) : curl).map(([u, y]) => [s0 + u, y]);
  const greens = [C.green, C.mint, rgb('3f9f86'), rgb('2a7f74')];
  if (L) {
    trace(out, 'mosaic', slab, arm, (t) => 0.12 + 0.52 * Math.min(1, t * 1.5) - 0.3 * Math.max(0, t - 0.75), greens, 0.04);
    const arc = [[5.5, 9.25], [4.4, 9.4], [3.2, 9.2], [2.0, 8.7], [1.05, 7.85], [0.65, 6.7], [0.7, 5.6], [1.2, 4.6], [2.05, 3.95], [3.0, 3.65]];
    trace(out, 'mosaic', west, L > 1 ? smooth(arc, 3) : arc, 0.42, greens, 0.04);
  }
  if (L > 1) {
    trace(out, 'mosaic', slab, arm.slice(20).map(([u, y], i, q) => {
      const [p, n] = [q[Math.max(0, i - 1)], q[Math.min(q.length - 1, i + 1)]];
      const l = Math.hypot(n[0] - p[0], n[1] - p[1]);
      return [u - ((n[1] - p[1]) / l) * 0.42, y + ((n[0] - p[0]) / l) * 0.42];
    }), 0.1, [C.ice, C.violet], 0.05);
    for (const [r, col] of [[0.35, C.violet], [0.7, C.bright], [1.05, rgb('3565b8')]])
      trace(out, 'mosaic', west, spiral(4.35, 4.42, r, r, 1, 0, 18).map(([u, y]) => [Math.min(u, 5.5), Math.min(Math.max(y, 3.36), 5.44)]), 0.12, [col, NIGHT[3]], 0.05);
    for (const [s, y, r] of [[1.2, 2.2, 0.55], [2.9, 1.6, 0.4]])
      trace(out, 'mosaic', slab, spiral(s0 + s, y, r, r, 1, 0, 14), 0.07, C.violet, 0.04);
  }
}

/** Brick gallery block with its glass bays on Covington Street. */
function galleryBlock(out, L) {
  const W = path(BLOCK);
  const [sFin, sSouth] = [W.at[1], W.at[3]];
  const x = (v) => sSouth + v + 12;
  const dark = (h, color, slot) => (o) => patch(o, slot, W, h.a, h.b, h.y0, h.y1, -h.depth, color);
  const holes = [
    { a: x(-2.4), b: x(1.4), y0: -0.9, y1: 2.9, depth: 0.5, color: C.frame, slot: 'metal' },
    { a: x(4.6), b: x(6.1), y0: 0.9, y1: 3.0, depth: 0.12, color: C.shutter, slot: 'metal' },
    { a: x(-1.9), b: x(-0.6), y0: 9.3, y1: 11.4, depth: 0.3, color: C.dark, slot: 'glass' },
    { a: x(3.6), b: x(6.4), y0: 9.6, y1: 11.8, depth: 0.3, color: C.dark, slot: 'glass' },
  ].map((h) => ({ ...h, fill: dark(h, h.color, h.slot) }));
  if (L > 1) wall(out, 'brick', W, 0, W.length, FOOT, HEAD, C.brick, holes);
  else {
    patch(out, 'brick', W, 0, W.length, FOOT, HEAD, 0, C.brick);
    if (L) for (const h of holes) patch(out, h.slot, W, h.a, h.b, h.y0, h.y1, 0.04, h.color);
  }
  parapet(out, 'brick', W, sFin, W.length, ROOF, HEAD, 0.35, C.brick, C.brickLine);
  // the short return beside the terrace shows its inner side as well
  if (L) parapet(out, 'brick', W, 0, sFin, 13.2, HEAD, 0.35, C.brick, C.brickLine);
  if (L) quad4(out, 'brick', [-10.9, 13.2, 3.75], [-10.9, 13.2, 3.4], [-10.9, HEAD, 3.4], [-10.9, HEAD, 3.75], C.brick);
  if (L > 1)
    for (const y of [4.3, 9.0, 12.9]) {
      patch(out, 'brick', W, sFin, x(-7.6), y, y + 0.09, 0.03, C.brickLine);
      if (y > 12) patch(out, 'brick', W, x(-7.6), W.length, y, y + 0.09, 0.03, C.brickLine);
    }
  const side = path([[-11.1, -1], [-13.1, -1]]);
  patch(out, 'concrete', side, 0, 2, 9.35, 13.2, 0, C.concrete);
  quad4(out, 'brick', [10.5, ROOF, 15.3], [10.5, ROOF, 14.95], [10.5, HEAD, 14.95], [10.5, HEAD, 15.3], C.brick);
  // glass between tower and brick pier
  const link = path([[-13.1, -1], [-11.6, 3.4]]);
  curtain(out, link, 0, link.length, 13.2, L);
  deck(out, 'roof', [[-1, -13.1, -10.9], [3.4, -11.6, -10.9]], 13.2, C.gravel);
  const riser = path([[-11, -1], [-11, 3.4]]);
  patch(out, 'concrete', riser, 0, 4.4, 13.2, ROOF + 0.3, 0, C.concrete);
  parapet(out, 'concrete', riser, 0, 4.4, ROOF, ROOF + 0.3, 0.3, C.concrete);
  const bay = [[-12.95, 4.2], [-14.5, 7.1], [-12.42, 9.0]];
  for (let i = 0; i < 2; i++) {
    const B = path([bay[i], bay[i + 1]]);
    curtain(out, B, 0, B.length, 13.2, L, { first: 3 + i });
  }
  fan(out, 'metal', [[...bay[0]], [...bay[1]], [...bay[2]]].map(([a, b]) => [a, 13.2, b]), C.frame);

  // flat roof over wing and block, up to the inner faces of the walls
  const east = (z) => {
    const P2 = [...EAST_WALL].reverse();
    for (let i = 0; i + 1 < P2.length; i++)
      if (z <= P2[i + 1][1]) return P2[i][0] + ((P2[i + 1][0] - P2[i][0]) * (z - P2[i][1])) / (P2[i + 1][1] - P2[i][1]);
    return 10.5;
  };
  const north = (z) => {
    const P2 = [...NORTH_EAST, NOSE[0], NOSE[1]];
    for (let i = 0; i + 1 < P2.length; i++)
      if (z >= P2[i + 1][1]) return P2[i][0] + ((P2[i + 1][0] - P2[i][0]) * (z - P2[i][1])) / (P2[i + 1][1] - P2[i][1]);
    return -11.5;
  };
  deck(out, 'roof', [[-23, -11.5, -11.5], [-22.75, -12.5, north(-22.75)], [-22.1, -13.15, north(-22.1)], [-21.2, -13.4, north(-21.2)], [-20, -13.4, -3],
    [-17.9, -13.4, 0.4], [-15.6, -13.4, 3.2], [-13.2, -13.4, 5.6], [-10.8, -13.4, 7.4], [-9.8, -13.4, 7.9]], ROOF, C.gravel);
  deck(out, 'roof', [[-9.8, -11.1, 7.9], [-8.4, -11.1, 8.6]], ROOF, C.gravel);
  deck(out, 'roof', [[-8.4, -11.1, 7.3], [-6.6, -11.1, 6.9], [-4, -11.1, 7.9], [-1, -11.1, 8.9]], ROOF, C.gravel);
  deck(out, 'roof', [[-1, -11, 8.9], [2, -11, 9.7], [3.4, -11, east(3.4)]], ROOF, C.gravel);
  deck(out, 'roof', [[3.4, -13, east(3.4)], [5, -12.8, 10.3], [8, -12.46, 10.7], [9.4, -12.3, east(9.4)],
    [11.5, -12.2, 10.9], [15.3, -12, 10.85]], ROOF, C.gravel);
  // plant enclosure over the south-eastern corner
  const plant = path([[10.1, 15.3], [10.1, 7.7], [2, 7.7], [2, 14.95]]);
  patch(out, 'brick', plant, 0, plant.at[1], ROOF, PLANT, 0, C.brick);
  patch(out, 'concrete', plant, plant.at[1], plant.length, ROOF, PLANT, 0, C.concrete);
  parapet(out, 'brick', plant, 0, plant.length, ROOF, PLANT, 0.3, C.brick, C.cornice);
  const front = path([[2, 15.3], [10.1, 15.3]]);
  patch(out, 'brick', front, 0, front.length, HEAD, PLANT, 0, C.brick);
  parapet(out, 'brick', front, 0, front.length, ROOF, PLANT, 0.3, C.brick, C.cornice);
  const gap = path([[2, 14.95], [2, 15.3]]);
  patch(out, 'brick', path([[2, 14.95], [2, 15.3]]), 0, gap.length, HEAD, PLANT, 0, C.brick);
  if (L) {
    const R = facade([3.4, 13.4], [1, 0]);
    fbox(out, 'metal', R, 0, 2.6, ROOF, 16.9, -3.4, 0, C.steel);
    fbox(out, 'metal', R, 3.3, 5.6, ROOF, 17.05, -3.4, 0, C.steel);
    if (L > 1) {
      for (const [u, d] of [[0.7, -0.9], [1.9, -0.9], [0.7, -2.5], [1.9, -2.5], [4.0, -0.9], [4.95, -0.9], [4.0, -2.5], [4.95, -2.5]]) {
        const y = u > 3 ? 17.05 : 16.9;
        const p = R.P(u, y, d);
        post(out, 'metal', [p[0], p[2]], 0.42, 8, [[y, C.frameDark], [y + 0.14, C.frameDark]]);
      }
      const V = facade([-9.6, 5.2], [1, 0]);
      for (const [u, d, w, h] of [[0, 0, 1.4, 0.7], [4.2, 1.6, 1.0, 0.8], [6.6, -2.2, 1.2, 0.6], [2.2, 5.4, 1.6, 0.9], [8.4, 4.2, 0.9, 0.7]])
        fbox(out, 'metal', V, u, u + w, ROOF, ROOF + h, d - w, d, C.steel);
    }
  }
}

/** Free-standing wall that winds up around the skylight of the main stair. */
function skylight(out, L) {
  const coil = (points) => {
    const W = path(points.map(([x, z]) => [x, z]));
    const h = (s) => {
      const i = W.seg(s);
      const t = (s - W.at[i]) / (W.at[i + 1] - W.at[i]);
      return points[i][2] * (1 - t) + points[i + 1][2] * t;
    };
    patch(out, 'concrete', W, 0, W.length, ROOF, h, 0, C.stone);
    parapet(out, 'concrete', W, 0, W.length, ROOF, h, 0.26, C.stone);
    const p = (s, y, d) => W.P(s, y, d);
    const e = W.length;
    quad4(out, 'concrete', p(0, ROOF, -0.26), p(0, ROOF, 0), p(0, h(0), 0), p(0, h(0), -0.26), C.stone);
    quad4(out, 'concrete', p(e, ROOF, 0), p(e, ROOF, -0.26), p(e, h(e), -0.26), p(e, h(e), 0), C.stone);
  };
  const first = [[3.2, -11, 15.8], [1.4, -11.4, 15.95], [-0.5, -11.3, 16.1], [-2.1, -10.8, 16.3], [-3.5, -9.7, 16.5], [-4.5, -8.1, 16.65], [-4.9, -6.2, 16.85], [-4.8, -4.6, 17], [-4.2, -3.2, 17.1]];
  const second = [[-0.4, -1.55, 16.5], [0.9, -1.45, 17.3], [2.1, -1.95, 18], [2.85, -3.1, 18.2], [3, -4.8, 18.4]];
  coil(L ? first : first.filter((_, i) => i % 2 === 0));
  coil(L ? second : second.filter((_, i) => i % 2 === 0));
  if (!L) return;
  const c = [-0.7, 15.8, -6.2];
  const rim = [...first.map(([x, z]) => [x + (c[0] - x) * 0.06, 15.1, z + (c[2] - z) * 0.06]), [-1.7, 14.7, -2.3], [0.3, 14.7, -2.1], [2.2, 14.7, -3.6], [3.2, 14.7, -5.6], [3.6, 14.8, -8], [3.4, 15.0, -10]];
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % rim.length];
    tri(out, 'glass', p, q, c, PANE[i % PANE.length]);
    tri(out, 'metal', [p[0], ROOF, p[2]], [q[0], ROOF, q[2]], q, C.frame);
    tri(out, 'metal', [p[0], ROOF, p[2]], q, p, C.frame);
  });
}

/** Eastern front: curved mosaic wall with the eyebrow window over the glazed lower storey. */
function eastFront(out, L) {
  const W = path(EAST_WALL);
  const base = 3.2;
  const F = rgb('9fb4c6');
  tesserae(out, W, 0, W.length, base, TILE, L > 1 ? 0.6 : L ? 2.3 : 6, EAST, 41);
  parapet(out, 'concrete', W, 0, W.length, ROOF, TILE, 0.35, C.concrete, C.steel);
  const e = W.length;
  quad4(out, 'mosaic', W.P(0, base, -0.35), W.P(0, base, 0), W.P(0, TILE, 0), W.P(0, TILE, -0.35), F);
  quad4(out, 'mosaic', W.P(e, base, 0), W.P(e, base, -0.35), W.P(e, TILE, -0.35), W.P(e, TILE, 0), F);
  // eyebrow window: s runs from south to north, the sill falls a little to the north
  const N = W.length;
  const lens = (t) => {
    const s = N - 11.5 + 8.7 * t;
    const sill = 10.12 - 0.42 * t;
    return [s, sill, sill + 2.2 * Math.max(0, 1 - Math.abs(2 * t - 1) ** 2.1)];
  };
  const n = L > 1 ? 18 : L ? 8 : 4;
  for (let i = 0; i < n; i++) {
    const [a, y0, y1] = lens(i / n);
    const [b, z0, z1] = lens((i + 1) / n);
    const q = [W.P(a, y0, 0.05), W.P(b, z0, 0.05), W.P(b, z1, 0.05), W.P(a, y1, 0.05)];
    if (y1 - y0 < 1e-3) tri(out, 'glass', q[0], q[1], q[2], PANE[2]);
    else if (z1 - z0 < 1e-3) tri(out, 'glass', q[0], q[1], q[3], PANE[2]);
    else {
      tri(out, 'glass', q[0], q[1], q[2], PANE[2]);
      tri(out, 'glass', q[0], q[2], q[3], PANE[2]);
    }
  }
  if (L) {
    const rim = Array.from({ length: n + 1 }, (_, i) => lens(i / n));
    trace(out, 'metal', W, rim.map(([s, , y]) => [s, y + 0.05]).reverse(), 0.16, rgb('8a7a4c'), 0.12);
    trace(out, 'metal', W, rim.map(([s, y]) => [s, y - 0.02]), 0.08, C.frameDark, 0.12);
  }
  if (L > 1) {
    joints(out, W, 0, W.length, base, TILE, 1.25, 1.45, C.band);
    for (const t of [0.33, 0.66]) {
      const [s, y0, y1] = lens(t);
      patch(out, 'metal', W, s - 0.03, s + 0.03, y0, y1, 0.09, C.frameDark);
    }
    // swirls of dark beads
    for (const [s, y, r, turns, start, tone] of [[2.2, 11.6, 1.0, 1.5, 0, C.navy], [3.4, 6.6, 1.25, 1.4, 2, C.navy], [8.4, 6.4, 1.3, 1.6, 4, C.navy], [12.6, 5.9, 1.1, 1.4, 1, C.navy],
      [16.4, 7.4, 1.3, 1.6, 3, C.navy], [20.6, 6.2, 1.0, 1.4, 0, C.navy], [21.2, 11.2, 1.1, 1.5, 2, C.navy], [6.4, 9.0, 0.7, 1.3, 1, C.white], [14.6, 8.6, 0.6, 1.3, 5, C.white], [18.7, 12.9, 0.8, 1.2, 3, C.white]])
      trace(out, 'mosaic', W, spiral(s, y, 0.14, r, turns, start, 26), 0.11, tone, 0.055);
  }

  // glazed lower storey in front of it, its roof falling to the south
  const S = path(STRIP);
  const k = (s) => s / S.length;
  const top = (s) => 3.55 + 1.1 * k(s);
  const fascia = (s) => 3.0 + 0.85 * k(s);
  const glassFoot = (s) => -0.28 + 0.98 * k(s);
  const low = (s) => glassFoot(s) - 0.36;
  tesserae(out, S, 0, S.length, FOOT, low, L > 1 ? 0.6 : 9, LOW, 77);
  patch(out, 'metal', S, 0, S.length, low, glassFoot, 0, C.frame);
  patch(out, 'metal', S, 0, S.length, fascia, top, 0, C.frame);
  const n2 = 12;
  for (let i = 0; i < n2; i++) {
    const a = (S.length * i) / n2;
    const b = (S.length * (i + 1)) / n2;
    if (L > 1) {
      for (let j = 0; j < 5; j++) {
        const h = (t) => (s) => glassFoot(s) + ((fascia(s) - glassFoot(s)) * t) / 5;
        patch(out, 'glass', S, a, b, h(j), h(j + 1), 0, pick(PANE, i, j, 91));
        if (j) patch(out, 'metal', S, a, b, (s) => h(j)(s) - 0.03, (s) => h(j)(s) + 0.03, 0.03, C.frame);
      }
      patch(out, 'metal', S, Math.max(0, a - 0.04), a + 0.04, glassFoot, fascia, 0.06, C.frame);
      const lamp = S.P(a + 0.3, top(a + 0.3), -0.25);
      post(out, 'metal', [lamp[0], lamp[2]], 0.09, 6, [[lamp[1] - 0.05, C.white], [lamp[1] + 0.35, C.navy], [lamp[1] + 0.52, C.navy]]);
    } else if (L) patch(out, 'glass', S, a, b, glassFoot, fascia, 0, PANE[i % PANE.length]);
  }
  if (!L) patch(out, 'glass', S, 0, S.length, glassFoot, fascia, 0, PANE[0]);
  const m = 8;
  for (let i = 0; i < m; i++) {
    const p = (W2, t, y) => W2.P(W2.length * t, y);
    const [a, b] = [i / m, (i + 1) / m];
    const o0 = p(S, a, top(S.length * a));
    const o1 = p(S, b, top(S.length * b));
    const i0 = p(W, a, top(S.length * a) + 0.12);
    const i1 = p(W, b, top(S.length * b) + 0.12);
    tri(out, 'roof', o0, o1, i1, C.gravel);
    tri(out, 'roof', o0, i1, i0, C.gravel);
  }
  const [q0, q1, q2, q3, q4] = [[10.5, 3.68, 16.2], [15.35, 3.55, 16.05], [15.4, 3.55, 16], [10.85, 3.67, 15.3], [10.5, 3.68, 15.3]];
  tri(out, 'roof', q0, q1, q2, C.gravel);
  tri(out, 'roof', q0, q2, q3, C.gravel);
  tri(out, 'roof', q0, q3, q4, C.gravel);
  // glass link between the mosaic wall and the old wing
  const link = path([[7.25, -5.7], [8.35, -8.2]]);
  curtain(out, link, 0, link.length, 13.4, L, { first: 9 });
  const riser = path([[7.2, -5.6], [6.9, -6.6], [7.3, -8.4]]);
  patch(out, 'concrete', riser, 0, riser.length, 13.3, ROOF + 0.3, 0, C.concrete);
  parapet(out, 'concrete', riser, 0, riser.length, ROOF, ROOF + 0.3, 0.25, C.concrete);
  fan(out, 'metal', [[7.25, 13.4, -5.7], [8.35, 13.4, -8.2], [6.9, 13.4, -8.2], [6.6, 13.4, -5.7]], C.frame);
}

const arc = (a, r) => [DRUM[0] + Math.sin(a) * r, DRUM[1] + Math.cos(a) * r];
const LEFT = -Math.acos((15.3 - DRUM[1]) / DRUM[2]);
const RIGHT = 1.17;
const levelLeft = (a) => 9.15 + ((a - LEFT) / (SLOT - LEFT)) * 1.1; // head of the western part
const levelRight = (a) => 9.5 + ((a - SLOT) / (RIGHT - SLOT)) * 0.8;

/** The hanging mosaic drum over the entrance yard, its terrace, canopy and rods. */
function drum(out, L) {
  const count = L > 1 ? 12 : L ? 7 : 4;
  const piece = (a0, a1, r, y0, head, n, seed) => {
    const pts = Array.from({ length: n + 1 }, (_, i) => arc(a0 + ((a1 - a0) * i) / n, r));
    const W = path(pts);
    const y1 = (s) => head(a0 + ((a1 - a0) * s) / W.length);
    tesserae(out, W, 0, W.length, y0, y1, L > 1 ? 0.55 : L ? 1.6 : 5, SILVER, seed);
    parapet(out, 'concrete', W, 0, W.length, 8.35, y1, 0.3, C.concrete, C.steel);
    patch(out, 'concrete', W, 0, W.length, y0 - 0.3, y0, 0.06, C.concrete);
    const q = stops(W, 0, W.length);
    for (let i = 0; i + 1 < q.length; i++) {
      quad4(out, 'concrete', W.P(q[i], y0, 0.06), W.P(q[i + 1], y0, 0.06, i), W.P(q[i + 1], y0, -0.02, i), W.P(q[i], y0, -0.02), C.concrete);
      quad4(out, 'concrete', W.P(q[i], y0 - 0.3, -0.7), W.P(q[i + 1], y0 - 0.3, -0.7, i), W.P(q[i + 1], y0 - 0.3, 0.06, i), W.P(q[i], y0 - 0.3, 0.06), C.concrete);
      if (L) quad4(out, 'concrete', W.P(q[i + 1], y0 - 0.3, -0.7, i), W.P(q[i], y0 - 0.3, -0.7), W.P(q[i], y0 + 0.15, -0.7), W.P(q[i + 1], y0 + 0.15, -0.7, i), C.concreteDark);
    }
    // ends
    const e = W.length;
    for (const [t, u, w] of [[y0 - 0.3, 8.35, 0.7], [8.35, null, 0.3]]) {
      quad4(out, 'mosaic', W.P(0, t, -w), W.P(0, t, 0), W.P(0, u ?? y1(0), 0), W.P(0, u ?? y1(0), -w), SILVER[2]);
      quad4(out, 'mosaic', W.P(e, t, 0), W.P(e, t, -w), W.P(e, u ?? y1(e), -w), W.P(e, u ?? y1(e), 0), SILVER[4]);
    }
    if (L > 1) joints(out, W, 0, W.length, y0, y1, 1.2, 1.3, C.band);
    return { W, y1, n, y0 };
  };
  const a = piece(LEFT, SLOT, DRUM[2], 3.6, levelLeft, count, 51);
  const b = piece(SLOT + 0.012, RIGHT, DRUM[2] + 0.45, 3.15, levelRight, Math.round(count * 0.6), 61);
  // raised end beside the tall mosaic wall
  const E = path([arc(1.05, DRUM[2] + 0.5), arc(RIGHT, DRUM[2] + 0.5)]);
  tesserae(out, E, 0, E.length, 9.6, 11.6, L > 1 ? 0.55 : 9, SILVER, 63);
  parapet(out, 'concrete', E, 0, E.length, 8, 11.6, 0.35, C.concrete);
  quad4(out, 'mosaic', E.P(0, 9.6, -0.35), E.P(0, 9.6, 0), E.P(0, 11.6, 0), E.P(0, 11.6, -0.35), SILVER[2]);
  quad4(out, 'mosaic', E.P(E.length, 9.6, 0), E.P(E.length, 9.6, -0.35), E.P(E.length, 11.6, -0.35), E.P(E.length, 11.6, 0), SILVER[2]);
  if (L > 1) {
    const swirl = (W, items) => {
      for (const [s, y, r, turns, start, tone] of items) trace(out, 'mosaic', W, spiral(s, y, 0.12, r, turns, start, 26), 0.1, tone, 0.055);
    };
    swirl(a.W, [[1.6, 6.9, 0.95, 1.4, 1, rgb('4a57a6')], [4.4, 7.6, 0.9, 1.5, 3, C.navy], [4.0, 5.0, 0.95, 1.5, 0, rgb('8b2f38')], [7.0, 6.2, 1.15, 1.7, 2, C.navy], [9.4, 8.3, 0.8, 1.4, 4, C.navy], [9.6, 5.1, 1.0, 1.6, 1, C.navy], [11.2, 7.3, 0.55, 1.3, 0, C.yellow]]);
    swirl(b.W, [[1.5, 4.7, 0.95, 1.5, 3, rgb('2f8f8c')], [2.5, 7.6, 0.85, 1.6, 0, C.navy], [4.3, 5.4, 0.9, 1.5, 5, C.navy], [6.2, 7.9, 0.95, 1.7, 2, C.navy], [7.6, 5.2, 0.85, 1.5, 1, C.navy]]);
    // concrete ribs under the drum
    for (const ang of [-0.95, -0.6, -0.28, 0.08, 0.5, 0.85]) {
      const p = arc(ang, DRUM[2] - 0.7);
      const q = [DRUM[0] + Math.sin(ang) * 2.4, 15.3];
      const F = facade(q, [p[0] - q[0], p[1] - q[1]]);
      const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
      fbox(out, 'concrete', F, 0, l, 3.05, 3.75, -0.16, 0.16, C.concrete, { bottom: true });
    }
  }
  // floor and soffit of the terrace
  const ring = (r, y0, n, a0 = LEFT, a1 = RIGHT) => Array.from({ length: n + 1 }, (_, i) => arc(a0 + ((a1 - a0) * i) / n, r)).map(([x, z]) => [x, y0, Math.max(15.3, z)]);
  const N = L ? 12 : 6;
  const slab = (y) => {
    const q = ring(DRUM[2] - 0.2, y, N);
    return [...q, [q[N][0], y, 15.3]];
  };
  fan(out, 'concrete', slab(8.35), C.concreteDark);
  fan(out, 'concrete', slab(3.75).reverse(), C.concreteDark);
  // closed end beside the tall mosaic wall
  const [xe, , ze] = slab(0)[N];
  if (L) quad4(out, 'concrete', [xe, 3.75, ze], [xe, 3.75, 15.3], [xe, 8.35, 15.3], [xe, 8.35, ze], C.concreteDark);
  if (L > 1) {
    // guard rail
    for (const [W, y1] of [[a.W, a.y1], [b.W, b.y1]]) {
      const m = Math.round(W.length / 1.5);
      for (let i = 0; i <= m; i++) {
        const s = Math.min(W.length - 0.05, Math.max(0.05, (W.length * i) / m));
        const p = W.P(s, y1(s), -0.15);
        rod(out, 'metal', p, [p[0], p[1] + 0.8, p[2]], 0.05, C.steel);
        if (i === m) break;
        const t = (W.length * (i + 1)) / m;
        for (const h of [0.4, 0.8]) rod(out, 'metal', W.P(s, y1(s) + h, -0.15), W.P(t, y1(t) + h, -0.15), 0.04, C.steel);
      }
    }
  }
  // canopy in two parts, hung from the brick wall
  const XS = 4.1;
  const edge = [[-7.9, 15.3], [-7.4, 17], [-6.1, 18.9], [-4.1, 20.6], [-1.7, 21.8], [1.2, 22.4], [4.1, 22.2], [6.6, 21.4], [8.8, 19.8], [10.3, 17.6], [10.85, 15.3]];
  const plate = (points, y, th) => {
    const top = points.map(([x, z]) => [x, y(x), z]);
    const under = points.map(([x, z]) => [x, y(x) - th, z]);
    for (let i = 1; i + 1 < top.length; i++) {
      tri(out, 'roof', top[0], top[i], top[i + 1], C.membrane);
      tri(out, 'roof', under[0], under[i + 1], under[i], C.soffit);
    }
    for (let i = 0; i < top.length; i++) {
      const j = (i + 1) % top.length;
      quad4(out, 'metal', under[i], under[j], top[j], top[i], C.steel);
    }
  };
  const low = (x) => 11.96 + (x + 7.9) * 0.08;
  const high = (x) => 13.32 + (x - 4) * 0.055;
  const west = [...edge.filter(([x]) => x < XS), [XS, 22.2], [XS, 15.32]];
  const east = [[XS - 0.1, 15.32], [XS - 0.1, 22.2], ...edge.filter(([x]) => x > XS)];
  plate(L ? west : west.filter((_, i) => i % 2 === 0 || i > 5), low, 0.26);
  plate(L ? east : east.filter((_, i) => i !== 3), high, 0.26);
  if (!L) return;
  [-6.4, -4, -1.6, 0.9, 3.3, 4.7, 7.1, 9.5].forEach((x, i) => {
    const y = x < XS ? low : high;
    const z = x < -5 ? 17.4 : 19.4 - Math.max(0, x - 6) * 0.6;
    const foot = x + 0.8;
    rod(out, 'metal', [x, i < 5 ? 14.7 : 15.8, 15.3], [foot, y(foot), z], 0.08, C.steel);
  });
  for (const d of [0, 0.5]) {
    const p = arc(SLOT - 0.03 + d * 0.12, DRUM[2] - 0.25);
    rod(out, 'metal', [p[0], 8.35, p[1]], [p[0], low(4) - 0.2, p[1]], 0.12, C.white);
  }
  if (L < 2) return;
  // dark steel lattice under the membrane
  const reach = (x) => {
    for (let i = 0; i + 1 < edge.length; i++) if (x >= edge[i][0] && x <= edge[i + 1][0]) return edge[i][1] + ((edge[i + 1][1] - edge[i][1]) * (x - edge[i][0])) / (edge[i + 1][0] - edge[i][0]);
    return 15.3;
  };
  for (let x = -6.6; x < 10.4; x += 1.25) {
    const y = x < XS ? low : high;
    rod(out, 'metal', [x, y(x) - 0.4, 15.35], [x, y(x) - 0.4, reach(x) - 0.2], 0.08, C.truss);
  }
  for (const z of [17, 18.7, 20.4]) {
    const xs = [];
    for (let x = -7.8; x <= 10.8; x += 0.1) if (reach(x) > z + 0.25) xs.push(x);
    const [x0, x1] = [xs[0], xs[xs.length - 1]];
    rod(out, 'metal', [x0, low(x0) - 0.4, z], [XS - 0.1, low(XS) - 0.4, z], 0.08, C.truss);
    rod(out, 'metal', [XS + 0.1, high(XS) - 0.4, z], [x1, high(x1) - 0.4, z], 0.08, C.truss);
  }
}

/** Mosaic pylons and the canopy of the entrance at the south-eastern corner. */
function entrance(out, L) {
  const size = L > 1 ? 0.5 : 9;
  const pylon = (points, y1, seed) => {
    const W = path([...points, points[0]]);
    tesserae(out, W, 0, W.length, FOOT, y1, size, LOW, seed);
    fan(out, 'concrete', points.map(([x, z]) => [x, y1, z]), C.concrete);
  };
  pylon([[11.0, 16.6], [9.7, 19.0], [10.05, 19.15], [11.4, 16.6]], 3.15, 81);
  pylon([[14.7, 16.4], [14.2, 18.9], [15.8, 18.3], [15.4, 16.0]], 3.15, 82);
  const roof = [[11.0, 16.0], [10.75, 18.9], [14.35, 18.9], [14.8, 16.0]];
  const y = [2.65, 3.1];
  fan(out, 'metal', roof.map(([x, z]) => [x, y[1], z]), C.steel);
  fan(out, 'metal', roof.map(([x, z]) => [x, y[0], z]).reverse(), C.frame);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [roof[i], roof[(i + 1) % 4]];
    quad4(out, 'metal', [a[0], y[0], a[1]], [b[0], y[0], b[1]], [b[0], y[1], b[1]], [a[0], y[1], a[1]], C.white);
  }
  const D = path([[10.5, 16.2], [15.35, 16.05]]);
  patch(out, 'glass', D, 0, D.length, FOOT, 3.1, 0, PANE[2]);
  patch(out, 'metal', D, 0, D.length, 3.1, (s) => 3.68 - 0.13 * (s / D.length), 0, C.frame);
  patch(out, 'brick', path([[10.5, 15.3], [10.5, 16.2]]), 0, 0.9, FOOT, 3.68, 0, C.brick);
  if (L > 1)
    for (let i = 0; i <= 6; i++) {
      const s = 0.05 + ((D.length - 0.1) * i) / 6;
      patch(out, 'metal', D, s - 0.04, s + 0.04, -1.1, 2.65, 0.04, C.frame);
    }
}

/** Vollis Simpson's whirligig on the south-western plaza. */
function whirligig(out, L) {
  const [x, z] = MAST;
  const hub = 10.75;
  post(out, 'metal', MAST, 0.27, L > 1 ? 12 : L ? 6 : 4, [[-0.6, C.blue], [1.2, C.white], [2.65, C.red], [4.75, C.blue], [7.2, C.white], [9.1, C.red], [hub - 0.05, C.red]]);
  if (L < 1) {
    const F = facade([x, z + 0.3], [1, 0]);
    fbox(out, 'metal', F, -4.6, -2.6, hub + 0.1, hub + 0.7, -0.5, 0, C.blue, { bottom: true });
    fbox(out, 'metal', F, -2.6, 1.2, hub, hub + 0.5, -0.5, 0, C.white, { bottom: true });
    fbox(out, 'metal', F, 1.2, 4.3, hub, hub + 0.5, -0.5, 0, C.red, { bottom: true });
    fbox(out, 'metal', F, 0.2, 0.7, hub + 0.5, 14.1, -0.5, 0, C.white);
    return;
  }
  const t = L > 1 ? 0.09 : 0.14;
  // lattice arm: white in the middle, red to the wheel, blue towards the vane
  const parts = [[-4.7, -2.4, C.blue], [-2.4, 1.3, C.white], [1.3, 4.4, C.red]];
  const chord = [[0, 0.33], [0.55, 0.05], [0, -0.33]]; // height over the hub, side offset
  const at = (u, i) => [x + u, hub + chord[i][0] * (u > 1.3 ? 1 - (u - 1.3) * 0.13 : 1), z + chord[i][1]];
  for (const [a, b, color] of parts) {
    for (let i = 0; i < 3; i++) rod(out, 'metal', at(a, i), at(b, i), t, color);
    if (L < 2) continue;
    const n = Math.round((b - a) / 0.62);
    for (let k = 0; k < n; k++) {
      const [u, v] = [a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n];
      for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) rod(out, 'metal', at(k % 2 ? u : v, i), at(k % 2 ? v : u, j), 0.05, color);
    }
  }
  /** Wheel of flat blades, seen from both sides; axis along z or x. */
  const wheel = (c, r, blades, color, axis, rim) => {
    const p = (a, q, d) => {
      const [m, y] = [Math.cos(a) * q, Math.sin(a) * q];
      return axis === 'z' ? [c[0] + m, c[1] + y, c[2] + d] : [c[0] + d, c[1] + y, c[2] - m];
    };
    for (let i = 0; i < blades; i++) {
      const a = (i / blades) * Math.PI * 2;
      const w = (Math.PI / blades) * 0.52;
      const at2 = (d) => [p(a - w * 0.5, r * 0.2, d), p(a - w, r, 0.03 + d), p(a + w, r, d - 0.03), p(a + w * 0.5, r * 0.2, d)];
      quad4(out, 'metal', ...at2(0.015), color);
      quad4(out, 'metal', ...at2(-0.015).reverse(), color);
    }
    const n = 12;
    const hubRing = (d) => Array.from({ length: 8 }, (_, i) => p((i / 8) * Math.PI * 2, r * 0.17, d));
    fan(out, 'metal', hubRing(0.07), rim);
    fan(out, 'metal', hubRing(-0.07).reverse(), rim);
    if (L > 1)
      for (let i = 0; i < n; i++) rod(out, 'metal', p((i / n) * Math.PI * 2, r, 0), p(((i + 1) / n) * Math.PI * 2, r, 0), 0.04, rim);
  };
  wheel([x + 4.75, hub + 0.2, z], 1.05, L > 1 ? 20 : 10, C.white, 'z', C.red);
  wheel([x - 1.5, hub - 0.15, z + 0.75], 1.0, L > 1 ? 12 : 8, C.white, 'z', C.white);
  if (L > 1) {
    wheel([x + 1.1, hub + 0.1, z - 0.8], 0.95, 12, C.white, 'z', C.blue);
    wheel([x - 1.0, hub + 1.75, z], 0.95, 10, C.yellow, 'z', C.yellow);
    wheel([x - 2.6, hub + 1.15, z + 0.1], 0.6, 8, C.steel, 'z', C.white);
    wheel([x + 2.3, hub - 0.1, z + 0.6], 0.6, 8, C.blue, 'z', C.blue);
  }
  // vane box, bell and the spring tower with its dish
  const F = facade([x, z + 0.28], [1, 0]);
  fbox(out, 'metal', F, -5.1, -3.2, hub + 0.02, hub + 0.72, -0.56, 0, C.steel, { bottom: true });
  fbox(out, 'metal', F, -5.2, -3.1, hub + 0.72, hub + 0.82, -0.62, 0.06, C.blue, { bottom: true });
  fbox(out, 'metal', F, -5.2, -3.1, hub - 0.08, hub + 0.02, -0.62, 0.06, C.blue, { bottom: true });
  const tower = 14.0;
  for (const [u, d] of [[0.1, -0.35], [0.8, -0.35], [0.8, 0.35], [0.1, 0.35]])
    rod(out, 'metal', [x + u, hub + 0.4, z + d], [x + 0.45 + (u - 0.45) * 0.35, tower, z + d * 0.35], 0.06, C.yellow);
  post(out, 'metal', [x + 0.45, z], 0.55, L > 1 ? 14 : 6, [[tower, C.yellow], [tower + 0.1, C.yellow]]);
  if (L < 2) return;
  for (let i = 0; i < 9; i++) {
    const y = hub + 0.7 + i * 0.34;
    const r = 0.36 - i * 0.022;
    post(out, 'metal', [x + 0.45, z], r, 8, [[y, C.steel], [y + 0.12, C.steel]]);
  }
  rod(out, 'metal', [x - 0.15, hub + 0.3, z], [x - 0.15, 13.4, z], 0.16, C.red);
  rod(out, 'metal', [x - 0.15, 13.4, z], [x + 0.35, 13.7, z], 0.14, C.red);
  rod(out, 'metal', [x - 4.4, hub - 0.1, z], [x - 4.4, hub - 0.75, z], 0.05, C.blue);
  post(out, 'metal', [x - 4.4, z], 0.2, 8, [[hub - 1.1, C.steel], [hub - 0.75, C.steel]]);
  rod(out, 'metal', [x + 1.9, hub + 0.45, z], [x + 1.9, hub + 1.35, z], 0.2, C.white);
  rod(out, 'metal', [x + 1.6, hub + 1.35, z], [x + 2.2, hub + 1.35, z], 0.12, C.dark);
}

function build(out, L) {
  oldWing(out, L);
  sign(out, L);
  stairTower(out, L);
  galleryBlock(out, L);
  skylight(out, L);
  eastFront(out, L);
  drum(out, L);
  entrance(out, L);
  whirligig(out, L);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildModel = (out) => build(out, 2);
