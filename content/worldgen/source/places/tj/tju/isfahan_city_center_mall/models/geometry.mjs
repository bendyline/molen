import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93 },
  cladding: { graph: 'stone_limestone', slot: 'wall', roughness: 0.85 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.26 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.93 },
  window: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.27 },
};
const white = rgb('e3e0d8');
const warm = rgb('d2c4ab');
const pale = rgb('f1efe9');
const stone = rgb('c9b48c');
const concrete = rgb('999082');
const membrane = rgb('bdb8ad');
const deck = rgb('d0cdc4');
const steel = rgb('b4b9ba');
const slats = rgb('8f9291');
const brick = rgb('a98a72');
const deepBlue = rgb('2c4d7d');
const seaBlue = rgb('2e6b86');
const seaGreen = rgb('3f6f6c');
const courtGlass = rgb('4b6a6e');
const dark = rgb('3c454a');
const signs = rgb('2f3a4c');

// Heights over the anchor. The court lies at -3.3, the ground in the northwest corner at 7.7.
const foot = -14.25;
const base = 3;
const westBase = 9;
const frontTop = 18.6;
const roofY = 26;
const parapet = 27;
const canopy = 5.6;
const terrace = 9.6;
const band = 18.4;
const upperRoof = 30.4;
const towerTop = 28.4;
const drumGlass = 29.4;
const drumTop = 33;

// Owned W194432899 roof envelope in the retained authored frame.
const outline = [
  [-197.60727, -49.07551],
  [-176.3047, -84.77119],
  [95.58206, -86.60401],
  [95.55238333881161, -86.50353513689748],
  [171.78058, -86.92851],
  [221.07205, -31.69401],
  [169.23906, 23.85061],
  [164.14288, 21.55811],
  [133.26814, 56.78831],
  [132.12749, 60.65017],
  [129.32476, 64.80839],
  [126.53834, 67.13445],
  [122.56139, 67.27192],
  [119.03968, 66.75658],
  [116.25838, 64.62297],
  [114.0474, 60.55842],
  [113.88244, 55.78609],
  [117.1404, 50.97506],
  [96.97976, 32.16161],
  [105.93685, 24.04786],
  [91.59138, 12.20046],
  [80.0659, 5.90959],
  [74.51448, 4.2699],
  [69.54457, 3.32682],
  [62.69872, 3.40418],
  [60.94298, -1.31317],
  [54.67865, -0.5392],
  [50.86666, 4.37061],
  [50.75157, 5.64873],
  [49.25446, 10.71742],
  [48.1576, 13.54253],
  [45.49746, 17.21801],
  [43.0237, 19.374],
  [42.48598, 17.64064],
  [38.00999, 19.46767],
  [39.3268, 23.00568],
  [34.1216, 29.07852],
  [31.75781, 34.41607],
  [29.4928, 40.30765],
  [28.27574, 48.87056],
  [32.68747, 65.919],
  [31.96945, 72.79235],
  [26.04015, 78.65131],
  [20.23713, 85.85969],
  [-177.89226, 85.85972],
];

// Walls behind the glass halls of the court, about 9 m inside the mapped edge.
const rightHall = {
  front: [19, 20, 21, 22, 23, 24, 25, 26, 27].map((i) => outline[i]),
  back: [[112.6, 18], [97, 4.4], [83.6, -2.4], [76.2, -4.6], [70.4, -5.6], [62, -6], [58, -7.4], [50, -9], [42, -6]],
};
const leftHall = {
  front: [34, 35, 36, 37, 38, 39].map((i) => outline[i]),
  back: [[27.8, 14.6], [26.4, 24.4], [23.4, 31], [20.9, 37.6], [19.4, 43.6], [19.1, 49.4]],
};
const drum = { x: 36.4, z: 5, r: 14.7 };
const towers = [
  { x: 123, z: 57.9, r: 9.35, tint: deepBlue },
  { x: 23, z: 69.8, r: 9.35, tint: seaBlue },
];
// The front steps back above the entrance hall.
const step = {
  from: [195.2, -4.03],
  inner: [[188.4, -10.4], [160.4, 12.2], [141.2, 34]],
  to: [148, 40.03],
};
const bodyLow = [
  ...outline.slice(0, 20),
  ...rightHall.back,
  ...leftHall.back,
  ...outline.slice(39),
];
const bodyHigh = [
  ...outline.slice(0, 6),
  step.from,
  ...step.inner,
  step.to,
  ...bodyLow.slice(8),
];
// Round the corner towers the roof ends inside the glass, so that its edge does not cut through.
const roundCorner = new Set([10, 11, 12, 13, 14, 15, 16, 41].map((i) => outline[i]));
const roofLine = bodyHigh.map((p) => {
  if (!roundCorner.has(p)) return p;
  const { x, z, r } = towers.reduce((a, b) =>
    Math.hypot(p[0] - a.x, p[1] - a.z) < Math.hypot(p[0] - b.x, p[1] - b.z) ? a : b,
  );
  const scale = (r - 0.9) / Math.hypot(p[0] - x, p[1] - z);
  return [x + (p[0] - x) * scale, z + (p[1] - z) * scale];
});

function face(out, surface, points, wanted, tint) {
  const norm = normalFor(...points.slice(0, 3));
  const list =
    norm.reduce((sum, n, i) => sum + n * wanted[i], 0) < 0 ? [...points].reverse() : points;
  quad(out, surface, list, normalFor(...list.slice(0, 3)), tint);
}
function slab(out, ring, y, surface = 'roof', tint = membrane) {
  const list = earcut(ring.flat());
  for (let i = 0; i < list.length; i += 3) {
    const points = list.slice(i, i + 3).map((index) => [ring[index][0], y, ring[index][1]]);
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      surface,
      surfaces[surface].localRef ?? 'palette:#ffffff',
      points,
      normalFor(...points),
      points.map(([x, , z]) => [x, z]),
      tint,
    );
  }
}
/** Frame of a wall from a to b with the building on the left hand: P(along, height, outward). */
function wall(a, b) {
  const span = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(...span);
  const t = [span[0] / length, span[1] / length];
  const n = [t[1], 0, -t[0]];
  const P = (u, y, d = 0) => [a[0] + t[0] * u + n[0] * d, y, a[1] + t[1] * u + n[2] * d];
  return {
    P,
    n,
    length,
    panel: (out, surface, u0, u1, y0, y1, d, tint) =>
      face(out, surface, [P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d)], n, tint),
  };
}
const edge = (i) => wall(outline[i], outline[(i + 1) % outline.length]);

/** Upright cylinder of glass with floor bands and a pale ring on top. */
function glassTower(out, tier, { x, z, r, tint }, y0, y1, floors, sides, cap) {
  const ring = (radius, y) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (2 * Math.PI * i) / sides;
      return [x + radius * Math.cos(a), y, z + radius * Math.sin(a)];
    });
  const belt = (surface, r0, ya, r1, yb, color) => {
    const low = ring(r0, ya);
    const high = ring(r1, yb);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const a = (2 * Math.PI * (i + 0.5)) / sides;
      const flat = ya === yb;
      const wanted = flat ? [0, r1 < r0 ? 1 : -1, 0] : [Math.cos(a), 0, Math.sin(a)];
      face(out, surface, [low[i], low[j], high[j], high[i]], wanted, color);
    }
  };
  belt('foundation', r, foot, r, y0, concrete);
  const rise = (y1 - y0) / floors;
  if (tier < 1) belt('window', r, y0, r, y1, tint);
  else
    for (let k = 0; k < floors; k++) {
      const a = y0 + k * rise;
      belt('window', r, a, r, a + rise - 0.55, tint);
      belt('metal', r, a + rise - 0.55, r, a + rise, dark);
    }
  if (tier >= 2)
    for (let i = 0; i < sides; i += tier === 3 ? 1 : 2) {
      const p = ring(r + 0.04, 0)[i];
      beam(out, 'metal', [p[0], y0, p[2]], [p[0], y1, p[2]], 0.12, 0.12, steel);
    }
  const [out0, height] = cap;
  belt('metal', r, y1, r + out0, y1, steel);
  belt('metal', r + out0, y1, r + out0, y1 + height, white);
  slab(out, ring(r + out0, 0).map(([a, , b]) => [a, b]), y1 + height, 'roof', membrane);
}

function shell(out, tier) {
  for (let i = 0; i < outline.length; i++) {
    // The court halls, the drum and the corner towers have their own faces.
    if ((i >= 9 && i <= 16) || (i >= 19 && i <= 38) || i === 40 || i === 41) continue;
    const w = edge(i);
    const west = i === 44 || i === 0;
    const court = i === 17 || i === 18 || i === 39;
    const low = court ? -3.3 : west ? westBase : base;
    w.panel(out, 'foundation', 0, w.length, foot, -3.3, 0, concrete);
    if (!court) w.panel(out, 'cladding', 0, w.length, -3.3, low, 0, stone);
    const front = i >= 5 && i <= 7;
    if (!front) w.panel(out, 'cladding', 0, w.length, low, parapet, 0, white);
  }
  // Returns beside the halls and the west corner tower.
  for (const [p, q, y] of [
    [outline[19], rightHall.back[0], -3.3],
    [leftHall.back.at(-1), outline[39], -3.3],
    [outline[40], [30.5, 67.2], foot],
  ]) {
    const w = wall(p, q);
    w.panel(out, 'cladding', 0, w.length, y, parapet, 0, white);
  }
  const a = outline[5];
  const right = edge(5);
  const split = Math.hypot(step.from[0] - a[0], step.from[1] - a[1]);
  right.panel(out, 'cladding', 0, split, base, parapet, 0, white);
  right.panel(out, 'cladding', split, right.length, base, frontTop + 0.9, 0, white);
  const kink = edge(6);
  kink.panel(out, 'cladding', 0, kink.length, base, frontTop + 0.9, 0, white);
  const left = edge(7);
  const start = Math.hypot(step.to[0] - outline[7][0], step.to[1] - outline[7][1]);
  left.panel(out, 'cladding', 0, start, base, frontTop + 0.9, 0, white);
  left.panel(out, 'cladding', start, left.length, base, parapet, 0, white);
  // Terrace of the step with the wall behind it.
  slab(out, [step.from, outline[6], outline[7], step.to, ...[...step.inner].reverse()], frontTop);
  const back = [step.from, ...step.inner, step.to];
  for (let i = 1; i < back.length; i++) {
    const w = wall(back[i - 1], back[i]);
    w.panel(out, 'cladding', 0, w.length, frontTop, parapet, 0, white);
  }
  if (tier >= 1)
    for (const [w, from, to] of [
      [right, split, right.length],
      [kink, 0, kink.length],
      [left, 0, start],
    ])
      innerRail(out, w, from, to, frontTop, frontTop + 0.9);
  // Entrance: a leaning sheet of glass over the doors.
  const u0 = 0.5;
  const u1 = 12.4;
  const lean = 1.6;
  const G = left.P;
  face(out, 'window', [G(u0, base, 0.06), G(u1, base, 0.06), G(u1, 18.2, lean), G(u0, 18.2, lean)], left.n, seaGreen);
  face(out, 'metal', [G(u0, 18.2, 0), G(u1, 18.2, 0), G(u1, 18.2, lean), G(u0, 18.2, lean)], [0, 1, 0], steel);
  for (const [u, s] of [[u0, -1], [u1, 1]]) {
    const e = [G(1, 0)[0] - G(0, 0)[0], 0, G(1, 0)[2] - G(0, 0)[2]].map((v) => v * s);
    const p = [G(u, base, 0), G(u, 18.2, lean), G(u, 18.2, 0)];
    const n = normalFor(...p);
    if (n[0] * e[0] + n[2] * e[2] < 0) p.reverse();
    out.addTriangle('window', 'palette:#ffffff', p, normalFor(...p), [[0, 0], [1, 1], [0, 1]], seaGreen);
  }
  if (tier >= 1) {
    left.panel(out, 'window', u0 + 0.6, u1 - 0.6, -0.9, 2.1, 0.06, dark);
    box3(out, left, 'metal', [u0, 2.3, 0], [u1, 2.75, 2.6], steel);
  }
  if (tier >= 2)
    for (let i = 1; i < 6; i++) {
      const u = u0 + ((u1 - u0) * i) / 6;
      beam(out, 'metal', G(u, base, 0.12), G(u, 18.2, lean + 0.06), 0.12, 0.12, steel);
    }
  if (tier >= 2)
    for (let i = 1; i < 5; i++) {
      const t = i / 5;
      const at = (u) => G(u, base + 15.2 * t, 0.06 + (lean - 0.06) * t + 0.06);
      beam(out, 'metal', at(u0), at(u1), 0.12, 0.12, steel);
    }
}
/** Back of a parapet over a lower roof. */
function innerRail(out, w, from, to, y0, y1) {
  face(out, 'cladding', [w.P(from, y0, -0.45), w.P(to, y0, -0.45), w.P(to, y1, -0.45), w.P(from, y1, -0.45)], w.n.map((v) => -v), white);
  face(out, 'cladding', [w.P(from, y1, -0.45), w.P(to, y1, -0.45), w.P(to, y1, 0), w.P(from, y1, 0)], [0, 1, 0], pale);
}
function box3(out, w, surface, [u0, y0, d0], [u1, y1, d1], tint) {
  const P = w.P;
  const along = [P(1, 0)[0] - P(0, 0)[0], 0, P(1, 0)[2] - P(0, 0)[2]];
  const back = along.map((v) => -v);
  face(out, surface, [P(u0, y0, d1), P(u1, y0, d1), P(u1, y1, d1), P(u0, y1, d1)], w.n, tint);
  face(out, surface, [P(u0, y1, d0), P(u1, y1, d0), P(u1, y1, d1), P(u0, y1, d1)], [0, 1, 0], tint);
  face(out, surface, [P(u0, y0, d0), P(u1, y0, d0), P(u1, y0, d1), P(u0, y0, d1)], [0, -1, 0], tint);
  face(out, surface, [P(u0, y0, d0), P(u0, y0, d1), P(u0, y1, d1), P(u0, y1, d0)], back, tint);
  face(out, surface, [P(u1, y0, d0), P(u1, y0, d1), P(u1, y1, d1), P(u1, y1, d0)], along, tint);
}

/** Low glass hall along the court with a sloping metal roof, a terrace and the wall above it. */
function hall(out, tier, { front, back }) {
  for (let i = 1; i < front.length; i++) {
    const w = wall(front[i - 1], front[i]);
    w.panel(out, 'foundation', 0, w.length, foot, -3.3, 0, concrete);
    w.panel(out, 'window', 0, w.length, -3.3, canopy, 0, courtGlass);
    if (tier >= 1 && w.length > 2) {
      const n = Math.max(1, Math.round(w.length / (tier === 1 ? 5 : 2.5)));
      for (let k = 0; k <= n; k++) {
        const u = (w.length * k) / n;
        beam(out, 'metal', w.P(u, -3.3, 0.1), w.P(u, canopy - 0.3, 0.1), 0.16, 0.16, steel);
      }
    }
  }
  // Canopy: the edge hangs 1.8 m over the glass and the sheet rises to the terrace.
  const eave = front.map((p, i) => {
    const a = front[Math.max(0, i - 1)];
    const b = front[Math.min(front.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [p[0] + ((b[1] - a[1]) / l) * 1.8, p[1] - ((b[0] - a[0]) / l) * 1.8];
  });
  for (let i = 1; i < front.length; i++) {
    const at = (list, k, y) => [list[k][0], y, list[k][1]];
    const w = wall(front[i - 1], front[i]);
    const j = i - 1;
    face(out, 'metal', [at(eave, j, canopy), at(eave, i, canopy), at(back, i, terrace), at(back, j, terrace)], [0, 1, 0], steel);
    face(out, 'metal', [at(eave, j, canopy - 0.5), at(eave, i, canopy - 0.5), at(eave, i, canopy), at(eave, j, canopy)], w.n, white);
    face(out, 'metal', [at(eave, j, canopy - 0.5), at(eave, i, canopy - 0.5), at(front, i, canopy - 0.5), at(front, j, canopy - 0.5)], [0, -1, 0], steel);
  }
  for (const [k, s] of [[0, -1], [front.length - 1, 1]]) {
    const w = s < 0 ? wall(front[0], front[1]) : wall(front[k - 1], front[k]);
    const along = [w.P(1, 0)[0] - w.P(0, 0)[0], 0, w.P(1, 0)[2] - w.P(0, 0)[2]].map((v) => v * s);
    const at = (p, y) => [p[0], y, p[1]];
    face(out, 'metal', [at(eave[k], canopy - 0.5), at(front[k], canopy - 0.5), at(back[k], terrace), at(eave[k], canopy)], along, steel);
    face(out, 'window', [at(front[k], -3.3), at(back[k], -3.3), at(back[k], terrace), at(front[k], canopy - 0.5)], along, courtGlass);
  }
  for (let i = 1; i < back.length; i++) {
    const w = wall(back[i - 1], back[i]);
    w.panel(out, tier ? 'cladding' : 'window', 0, w.length, 5, band, 0, tier ? brick : courtGlass);
    w.panel(out, 'metal', 0, w.length, band, parapet, 0, steel);
    if (!tier || w.length < 3) continue;
    const n = Math.max(1, Math.round(w.length / 4.6));
    for (const [y0, y1] of [[terrace + 0.7, 13.4], [14.2, 17.7]])
      for (let k = 0; k < n; k++) {
        const u = (w.length * k) / n;
        w.panel(out, 'window', u + 0.55, u + w.length / n - 0.55, y0, y1, 0.06, dark);
      }
    if (tier >= 2) box3(out, w, 'metal', [0, band - 0.3, 0], [w.length, band + 0.15, 0.7], white);
  }
}

function roofs(out, tier) {
  slab(out, roofLine, roofY);
  if (tier >= 1)
    for (const [i, a] of bodyHigh.entries()) {
      const b = bodyHigh[(i + 1) % bodyHigh.length];
      const w = wall(a, b);
      if (w.length > 6 && !roundCorner.has(a) && !roundCorner.has(b)) innerRail(out, w, 0, w.length, roofY, parapet);
    }
  // Raised roof behind the court, with a curved front clad in metal.
  const curve = tier
    ? [[172, -62], [150, -52], [123, -41], [96, -31], [66, -21], [36, -13], [4, -6], [-30, 1], [-64, 10], [-100, 23], [-132, 37]]
    : [[172, -62], [96, -31], [4, -6], [-132, 37]];
  const ring = [...curve, [-160, 37], [-160, -74], [172, -74]];
  for (const [i, a] of ring.entries()) {
    const w = wall(a, ring[(i + 1) % ring.length]);
    w.panel(out, 'metal', 0, w.length, roofY, upperRoof, 0, steel);
  }
  slab(out, ring, upperRoof, 'roof', deck);
  // Plant rooms and the lift head over the hotel side.
  box(out, 'cladding', [134, upperRoof, -73], [147, 36, -64], pale);
  box(out, 'cladding', [150, roofY, -34], [178, 29.6, -16], pale);
  if (!tier) return;
  box(out, 'metal', [118, roofY, -34], [146, 28.7, -25], steel);
  box(out, 'metal', [-20, roofY, 34], [6, 27.9, 44], steel);
  box(out, 'metal', [-110, roofY, 50], [-70, 28.2, 62], steel);
  // Five raked roof lights on the cinema side.
  for (let i = 0; i < 5; i++) {
    const x = 86 + i * 12;
    const z = -20 + i * 3.2;
    const [x0, x1, z0, z1] = [x, x + 7, z, z + 14];
    const [y0, y1] = [roofY, roofY + 2.6];
    face(out, 'window', [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0], dark);
    face(out, 'metal', [[x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0]], [-0.4, 1, 0], white);
    for (const [zz, s] of [[z0, -1], [z1, 1]]) {
      const p = [[x0, y0, zz], [x1, y0, zz], [x1, y1, zz]];
      if (normalFor(...p)[2] * s < 0) p.reverse();
      out.addTriangle('metal', 'palette:#ffffff', p, normalFor(...p), p.map(([a, b]) => [a, b]), white);
    }
  }
  if (tier < 2) return;
  for (let i = 0; i < 9; i++)
    box(out, 'metal', [-150 + i * 17, roofY, 66 + (i % 2) * 5], [-146 + i * 17, 27.7, 70 + (i % 2) * 5], slats);
  for (let i = 0; i < 6; i++)
    box(out, 'metal', [150 + i * 6.5, frontTop, 20 - i * 6.3], [153 + i * 6.5, frontTop + 1.5, 22.4 - i * 6.3], slats);
}

const letters = {
  I: [[0.5, 0, 0.5, 1]],
  S: [[0, 0, 1, 0], [1, 0, 1, 0.5], [1, 0.5, 0, 0.5], [0, 0.5, 0, 1], [0, 1, 1, 1]],
  F: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5]],
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  C: [[0, 0, 1, 0], [0, 0, 0, 1], [0, 1, 1, 1]],
  T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]],
  Y: [[0.5, 0, 0.5, 0.5], [0.5, 0.5, 0, 1], [0.5, 0.5, 1, 1]],
  E: [[0, 0, 0, 1], [0, 0, 1, 0], [0, 0.5, 0.8, 0.5], [0, 1, 1, 1]],
  R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5], [0.4, 0.5, 1, 0]],
};
/** Panels, screen, windows and signs on the plain outer walls. */
function outerWalls(out, tier) {
  const west = edge(44);
  const south = edge(43);
  const cut = edge(0);
  const north = edge(1);
  // Screen of slats in the middle of the wall to the motorway.
  const [s0, s1] = [west.length - 70, west.length - 33];
  west.panel(out, 'metal', s0, s1, 10.6, 28, 0.5, dark);
  face(out, 'metal', [west.P(s0, 28, 0), west.P(s1, 28, 0), west.P(s1, 28, 0.5), west.P(s0, 28, 0.5)], [0, 1, 0], slats);
  for (const [u, s] of [[s0, -1], [s1, 1]])
    face(out, 'metal', [west.P(u, 10.6, 0), west.P(u, 10.6, 0.5), west.P(u, 28, 0.5), west.P(u, 28, 0)], [west.P(s, 0)[0] - west.P(0, 0)[0], 0, west.P(s, 0)[2] - west.P(0, 0)[2]], slats);
  const rows = tier === 1 ? 8 : 24;
  for (let i = 0; i < rows; i++) {
    const y = 10.8 + (17 * i) / rows;
    west.panel(out, 'metal', s0, s1, y, y + (17 / rows) * 0.62, 0.56, slats);
  }
  for (const y of [11.4, 16])
    cut.panel(out, 'window', 5, 17, y, y + 2, 0.06, dark);
  // Entrance hall on the long south wall.
  south.panel(out, 'window', 136, 149, 2.8, 14, 0.06, seaGreen);
  if (tier < 2) return;
  // Panels in two warmer tints, scattered as in the photographs.
  for (const [w, count, y0] of [[west, 26, 10], [cut, 9, 10], [south, 34, 4], [north, 42, 9], [edge(3), 10, 4], [edge(4), 11, 4]])
    for (let i = 0; i < count; i++) {
      const u = 2 + ((i * 0.6180339887) % 1) * (w.length - 14);
      const y = y0 + ((i * 0.7548776662) % 1) * (24.6 - y0);
      if (w === west && u + 8 > s0 && u < s1) continue;
      if (w === cut && y < 18.4) continue;
      if (w === south && u + 8 > 136 && u < 149) continue;
      w.panel(out, 'cladding', u, u + 5 + (i % 3) * 1.5, y, y + 1.15, 0.05, i % 3 ? warm : pale);
    }
  // Pale studs in the shape of nested diamonds on the entrance front.
  const right = edge(5);
  const left = edge(7);
  for (const [w, u, y, size] of [[right, 13, 15, 8], [right, 51, 11, 6.4], [left, 23, 11, 6.4], [left, 37, 15, 7.2]])
    for (let i = -8; i <= 8; i++)
      for (let j = -8; j <= 8; j++) {
        const ring = Math.abs(i) + Math.abs(j);
        if (ring !== 8 && ring !== 5 && ring !== 2) continue;
        const [cu, cy] = [u + (i * size) / 8, y + (j * size) / 8];
        const e = size / 22;
        w.panel(out, 'cladding', cu - e, cu + e, cy - e, cy + e, 0.05, pale);
      }
  // Letters over the northwest end of the parking front, and the square sign on the corner.
  const text = 'ISFAHAN CITY CENTER';
  const [h, pitch, t] = [3, 3.1, 0.19];
  for (const [i, c] of [...text].entries())
    for (const [a, b, d, e] of letters[c] ?? []) {
      // Read from outside: the text runs against the direction of the wall.
      const u = (x) => 8 + (text.length - i) * pitch - x * 2.1;
      beam(out, 'metal', north.P(u(a), parapet + 0.4 + b * h, 0.3), north.P(u(d), parapet + 0.4 + e * h, 0.3), t * 2, t * 2, signs);
    }
  box3(out, north, 'metal', [0.6, 25.4, 0.06], [5.6, 30.6, 0.7], seaBlue);
}

function entranceAprons(out, tier) {
  for(const {edge,depth,stations} of approaches) {
    const a=outline[edge], b=outline[(edge+1)%outline.length];
    const span=b.map((v,i)=>v-a[i]);
    const length=Math.hypot(...span);
    const tang=span.map(v=>v/length);
    const normal=[tang[1],0,-tang[0]];
    const at=(x,y,push)=>[a[0]+tang[0]*x+normal[0]*push,y,a[1]+tang[1]*x+normal[2]*push];
    for(let i=1;i<stations.length;i++){
      const [x0,h0]=stations[i-1], [x1,h1]=stations[i];
      const sill=.145;
      face(out,'cladding',[at(x0,h0+sill,.012),at(x1,h1+sill,.012),at(x1,h1,depth),
        at(x0,h0,depth)],[0,1,0],white);
      face(out,'foundation',[at(x0,h0-.8,depth),at(x1,h1-.8,depth),
        at(x1,h1,depth),at(x0,h0,depth)],normal,concrete);
      face(out,'window',[at(x0+.07,h0+sill,.07),at(x1-.07,h1+sill,.07),
        at(x1-.07,h1+3.13,.07),at(x0+.07,h0+3.13,.07)],normal,courtGlass);
      if(tier>=1){
        beam(out,'metal',at(x0,h0+sill,.13),at(x0,h0+3.18,.13),.095,.13,white);
        beam(out,'metal',at(x0,h0+3.18,.13),at(x1,h1+3.18,.13),.095,.13,white);
      }
    }
    for(const i of [0,stations.length-1]){
      const [x,h]=stations[i];
      const dir=i===0?-1:1;
      face(out,'foundation',[at(x,h-.8,.012),at(x,h-.8,depth),
        at(x,h,depth),at(x,h+.145,.012)],[dir*tang[0],0,dir*tang[1]],concrete);
    }
  }
}

function build(out, tier) {
  shell(out, tier);
  hall(out, tier, rightHall);
  hall(out, tier, leftHall);
  const sides = [10, 16, 24, 32][tier];
  for (const t of towers) glassTower(out, tier, t, -3.3, towerTop, 5, sides, [0.35, 0.7]);
  glassTower(out, tier, { ...drum, tint: seaGreen }, -3.3, drumGlass, 6, sides, [2.6, drumTop - drumGlass]);
  roofs(out, tier);
  if (tier) outerWalls(out, tier);
  entranceAprons(out, tier);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));

/* surveyed viewer approach controls */
const approaches = [
  {
    "edge": 20,
    "depth": 2.35,
    "stations": [
      [
        3.0531163438760656,
        -3.3066
      ],
      [
        5.203116343876065,
        -3.3066
      ],
      [
        7.353116343876065,
        -3.3066
      ],
      [
        9.503116343876066,
        -3.3066
      ],
      [
        11.653116343876064,
        -3.3066
      ]
    ]
  },
  {
    "edge": 43,
    "depth": 2.5,
    "stations": [
      [
        138.65316080000161,
        -2.0237
      ],
      [
        140.65316080000161,
        -2.0509
      ],
      [
        142.65316080000161,
        -2.0778
      ],
      [
        144.65316080000161,
        -2.0932
      ],
      [
        146.65316080000161,
        -2.0587
      ]
    ]
  }
];
