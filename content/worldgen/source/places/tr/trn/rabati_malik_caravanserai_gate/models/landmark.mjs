import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.96),
  trim: surface('trim', 'brick_stack', 0.94),
  earth: surface('wall', 'plaster_lime', 0.98),
  stone: surface('foundation', 'stone_limestone_raw', 0.96),
  fittings: surface('trim', 'metal_painted', 0.84, 0.13),
};
const color = palette({
  face: 'c5a882',
  side: 'b79b7d',
  old: 'a78b6b',
  patch: '9b7d5d',
  timber: '6e634d',
  cream: 'd7be9c',
  raised: 'c5a783',
  shadow: '917756',
  bottom: 'a18b72',
  turn: 'bfa581',
  threshold: 'b9ab96',
  gray: '766f61',
  metal: '536366',
});
const {
  axis: [U, V],
  lowerStep,
} = JSON.parse(readFileSync(new URL('../rabati-plan.json', import.meta.url), 'utf8'));
const bounds = { half: 6.225, high: 14.86, base: -1.16, front: 1.361, recess: -0.37, rear: -1.36 };
const F = [0, 0, 1],
  B = [0, 0, -1];
const mixColor = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const hash = (i, j) => ((((i * 401 + j * 719 + i * j * 67 + 737) % 1481) + 1481) % 1481) / 1481;
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function oriented(out) {
  const make = (k) => (s, r, p, n, u, c) => out[k](s, r, p.map(world), world(n), u, c);
  return {
    addTriangle: make('addTriangle'),
    addQuad: make('addQuad'),
    addConvexPolygon: make('addConvexPolygon'),
  };
}
const xy =
  (z) =>
  ([x, y]) => [x, y, z];
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function filled(out, slot, outer, holes, z, n, tint) {
  const points = outer.concat(...holes);
  let start = outer.length;
  const gaps = holes.map((h) => {
    const i = start;
    start += h.length;
    return i;
  });
  const ids = earcut(points.flat(), gaps);
  for (let i = 0; i < ids.length; i += 3)
    face(
      out,
      slot,
      ids.slice(i, i + 3).map((j) => xy(z)(points[j])),
      n,
      tint,
    );
}
function profile(half, base, spring, peak, n, exponent = 0.62) {
  const wing = Array.from({ length: n + 1 }, (_, i) => {
    const a = i / n;
    const circular = Math.sqrt(1 - (1 - a) * (1 - a));
    return [half * (1 - a), mix(spring, peak, mix(circular, Math.pow(a, exponent), 0.57))];
  });
  return [
    [-half, base],
    [half, base],
    ...wing,
    ...wing
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}
function boxSides(out, slot, shape, a, b, tint, first = 0) {
  for (let i = first; i < shape.length; i++) {
    const p = shape[i],
      q = shape[(i + 1) % shape.length];
    face(out, slot, [xy(a)(p), xy(a)(q), xy(b)(q), xy(b)(p)], [q[1] - p[1], p[0] - q[0], 0], tint);
  }
}
function tunnelSides(out, opening, zA, zB, tint) {
  for (let i = 1; i < opening.length; i++) {
    const p = opening[i],
      q = opening[(i + 1) % opening.length];
    face(
      out,
      'wall',
      [xy(zA)(p), xy(zB)(p), xy(zB)(q), xy(zA)(q)],
      [p[1] - q[1], q[0] - p[0], 0],
      mixColor(tint, color.old, hash(i, 4) * 0.25),
    );
  }
}
function faceBand(out, slot, a, b, z, tint, first = 0) {
  for (let i = first; i < a.length; i++) {
    const j = (i + 1) % a.length;
    face(out, slot, [a[i], a[j], b[j], b[i]].map(xy(z)), F, tint);
  }
}
function beamLine(out, a, b, z, w, slot, tint, d = 0.024, lod = 2) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    ll = Math.hypot(dx, dy);
  if (ll < 0.0001) return;
  const n = [-dy / ll, dx / ll];
  const points = [
    [a[0] + n[0] * w, a[1] + n[1] * w],
    [a[0] - n[0] * w, a[1] - n[1] * w],
    [b[0] - n[0] * w, b[1] - n[1] * w],
    [b[0] + n[0] * w, b[1] + n[1] * w],
  ];
  face(out, slot, points.map(xy(z + d)), F, tint);
  if (lod < 2) return;
  for (const [i, j, target] of [
    [0, 3, n],
    [1, 2, [-n[0], -n[1]]],
  ]) {
    face(
      out,
      slot,
      [xy(z)(points[i]), xy(z)(points[j]), xy(z + d)(points[j]), xy(z + d)(points[i])],
      [target[0], target[1], 0],
      mixColor(tint, color.shadow, 0.46),
    );
  }
}
function line(out, points, z, w, slot, tint, d, lod, closed = false) {
  for (let i = 0; i < points.length - (closed ? 0 : 1); i++)
    beamLine(out, points[i], points[(i + 1) % points.length], z, w, slot, tint, d, lod);
}
function openToGround(out, slot, outside, opening, z, normal, tint) {
  const cut = [
    outside[0],
    opening[0],
    ...opening.slice(2).reverse(),
    opening[1],
    outside[1],
    ...outside.slice(2),
  ];
  filled(out, slot, cut, [], z, normal, tint);
}
function gateCore(out, lod) {
  const { half, high, base, front, recess, rear } = bounds;
  const n = [4, 7, 13, 19][lod];
  // The tall pointed niche ends at the rectangular walk-through, rather than occupying the rear face.
  const outside = rect(-half, half, base, high);
  const notch = profile(2.92, base, 7.03, 11.55, n);
  const archR = profile(2.6, base, 6.67, 10.64, n);
  const door = rect(-1.43, 1.43, base, lowerStep + 4.54);
  openToGround(out, 'wall', outside, notch, front, F, color.face);
  const inner = Array.from({ length: notch.length }, (_, i) => [
    xy(front)(notch[i]),
    xy(recess)(archR[i]),
  ]);
  for (let i = 1; i < inner.length; i++) {
    const [a, b] = inner[i],
      [c, d] = inner[(i + 1) % inner.length];
    const x = (a[0] + c[0]) / 2,
      y = (a[1] + c[1]) / 2;
    face(
      out,
      'trim',
      [a, c, d, b],
      [-x, 4.8 - y, -0.08],
      mixColor(color.turn, color.old, hash(i, 12) * 0.18 + (y > 7 ? 0.12 : 0)),
    );
  }
  openToGround(out, 'wall', archR, door, recess, F, color.face);
  openToGround(out, 'wall', outside, door, rear, B, color.side);
  boxSides(out, 'wall', outside, front, rear, color.side, 1);
  tunnelSides(out, door, recess, rear, color.turn);
  block(out, 'stone', -1.46, base, -1.5, 2.92, lowerStep - base, 3.04, color.threshold);
  block(out, 'stone', -1.45, lowerStep - 0.15, 1.515, 2.9, 0.15, 0.33, color.threshold);
  block(out, 'stone', -1.45, lowerStep - 0.16, -1.69, 2.9, 0.16, 0.2, color.threshold);

  const chamfer = profile(3.0, base, 7.02, 11.61, n);
  const lettering = profile(3.37, base, 7.06, 12.02, n);
  faceBand(out, 'trim', chamfer, lettering, front + 0.015, color.old, 1);
  const rings = [
    [3.04, 11.65, 0.06, color.cream],
    [3.36, 12.0, 0.048, color.raised],
    [3.48, 12.16, 0.037, color.cream],
  ];
  for (const [width, top, depth, tint] of rings) {
    const ring = profile(width, lowerStep + 0.065, 7.1, top, n);
    line(out, ring.slice(1).concat([ring[0]]), front + 0.026, depth, 'trim', tint, 0.018, lod);
  }

  const blindPoints = [
    [1.74, lowerStep + 4.48, 6.09, 7.34],
    [1.4, lowerStep + 4.56, 5.95, 6.99],
    [0.63, lowerStep + 4.57, 5.5, 6.21],
  ];
  for (const [width, low, spring, peak] of blindPoints) {
    const curve = profile(width, low, spring, peak, n)
      .slice(1)
      .concat([[-width, low]]);
    line(out, curve, recess + 0.019, 0.042, 'trim', color.old, 0.027, lod);
  }
}
function decorativePanels(out, lod) {
  const f = bounds.front;
  const limits = [
    [5.99, 2.76, 14.61, 0.033],
    [5.82, 2.6, 14.45, 0.052],
    [5.64, 2.69, 14.27, 0.048],
    [3.71, 2.72, 12.26, 0.054],
    [3.85, 2.53, 12.4, 0.04],
    [4.04, 2.68, 12.64, 0.046],
  ];
  for (const [i, [w, low, high, r]] of limits.entries()) {
    const t = i % 2 === 0 ? color.cream : color.raised;
    line(
      out,
      [
        [-w, low],
        [-w, high],
        [w, high],
        [w, low],
      ],
      f + 0.025,
      r,
      'trim',
      t,
      0.026,
      lod,
    );
  }
  for (const sign of [-1, 1]) {
    face(
      out,
      'earth',
      rect(4.02 * sign, 5.66 * sign, 2.75, 14.24).map(xy(f + 0.006)),
      F,
      color.patch,
    );
  }
  face(out, 'earth', rect(-4.01, 4.01, 12.63, 14.24).map(xy(f + 0.006)), F, color.patch);
  if (lod === 0) return;
  const stars = [];
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 9; j++) stars.push([sign * 4.88, 3.36 + j * 1.14]);
  }
  for (let j = -3; j <= 3; j++) stars.push([j * 1.22, 13.36]);
  function star(x, y, r) {
    const p = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? r : r * 0.68;
      p.push([x + rad * Math.cos(a), y + rad * Math.sin(a)]);
    }
    return p;
  }
  for (const [i, [x, y]] of stars.entries()) {
    const tint = mixColor(color.cream, color.raised, hash(i, 9) * 0.51);
    line(out, star(x, y, 0.5), f + 0.036, 0.049, 'trim', tint, 0.055, lod, true);
    if (lod > 1) {
      const center = star(x, y, 0.19).filter((_, j) => j % 2 === 0);
      face(
        out,
        'trim',
        center.map(xy(f + 0.021)),
        F,
        mixColor(color.raised, color.shadow, hash(i, 3) * 0.27),
      );
      if (lod === 3)
        line(out, star(x, y, 0.24), f + 0.031, 0.02, 'trim', color.raised, 0.023, 1, true);
    }
  }
  const link = (x, y, horizontal) => {
    const loop = [
      [-0.17, 0],
      [-0.11, 0.095],
      [0.11, 0.095],
      [0.17, 0],
      [0.11, -0.095],
      [-0.11, -0.095],
    ].map(([a, b]) => (horizontal ? [x + a, y + b] : [x + b, y + a]));
    line(out, loop, f + 0.034, 0.027, 'trim', color.cream, 0.023, lod, true);
  };
  for (let j = -3; j <= 4; j++) link((j - 0.5) * 1.22, 13.36, true);
  for (const sign of [-1, 1]) for (let j = 0; j < 8; j++) link(4.88 * sign, 3.93 + j * 1.14, false);
  const chainCount = lod === 1 ? 22 : 41;
  for (let i = 0; i < chainCount; i++) {
    const x = -5.5 + ((i + 0.5) * 11) / chainCount;
    beamLine(
      out,
      [x - 0.052, 14.32],
      [x + 0.065, 14.42],
      f + 0.027,
      0.022,
      'trim',
      color.shadow,
      0.013,
      1,
    );
    for (const sign of [-1, 1]) {
      const y = 2.93 + ((i + 0.5) * 11.34) / chainCount;
      beamLine(
        out,
        [sign * 5.73, y - 0.057],
        [sign * 5.8, y + 0.063],
        f + 0.027,
        0.022,
        'trim',
        color.shadow,
        0.013,
        1,
      );
    }
  }
}
function archLetters(out, lod) {
  if (lod < 2) return;
  const n = lod === 2 ? 16 : 26;
  const outer = profile(3.3, 5.42, 7.04, 11.96, n);
  const inner = profile(3.1, 5.42, 7.04, 11.73, n);
  for (let j = 1; j < outer.length; j++) {
    const k = (j + 1) % outer.length;
    const [a, b, c, d] = [outer[j], outer[k], inner[k], inner[j]];
    const ll = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(1, Math.round(ll / 0.115));
    const p = (t, k) => [
      mix(mix(a[0], b[0], t), mix(d[0], c[0], t), k),
      mix(mix(a[1], b[1], t), mix(d[1], c[1], t), k),
    ];
    for (let i = 0; i < count; i++) {
      const v = (i + 0.2) / count,
        w = (i + 0.85) / count;
      const q = 0.1 + hash(i, j) * 0.35;
      line(
        out,
        [p(v, 0.12), p(v, 0.88), p(w, 0.88), p(w, q)],
        bounds.front + 0.028,
        0.018,
        'trim',
        color.cream,
        0.021,
        1,
      );
    }
  }
}
function adjoiningWall(out, sign, lod) {
  const t = bounds.base;
  // Only the immediately connected, restored brick returns are represented.
  const top = 2.96;
  const [a, b] = sign === 1 ? [6.2, 8.18] : [-8.18, -6.2];
  block(out, 'wall', a, t, -1.33, b - a, top - t, 1.43, color.side);
  block(out, 'trim', a, top - 0.095, -1.36, b - a, 0.095, 1.48, color.raised);
  if (lod < 2) return;
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const x = mix(a + 0.3, b - 0.3, (i + 0.29) / 2),
        y = 0.93 + j * 0.98;
      face(
        out,
        'earth',
        rect(x - 0.077, x + 0.077, y - 0.074, y + 0.074).map(xy(-1.335)),
        B,
        color.shadow,
      );
    }
}
function weathering(out, lod) {
  if (lod < 1) return;
  const { rear, front, half, base, high } = bounds;
  const amount = lod === 1 ? 35 : lod === 2 ? 103 : 171;
  // Small patches in neighboring courses suggest surviving old brick and later infill.
  const positions = [
    [-4.98, 1.52, 1.2],
    [-3.62, 4.35, 0.54],
    [3.57, 4.88, 0.49],
    [5.53, 1.04, 0.65],
    [-5.64, 11.9, 0.4],
  ];
  for (let i = 0; i < amount; i++) {
    const p = positions[i % positions.length];
    const x = p[0] + (hash(i, 26) - 0.5) * p[2] * 2.0,
      y = p[1] + (hash(i, 35) - 0.5) * p[2] * 2.65;
    if (Math.abs(x) > half - 0.1 || (Math.abs(x) < 3.45 && y > 2)) continue;
    const tint = mixColor(color.face, color.old, 0.25 + hash(i, 64) * 0.62);
    const w = 0.09 + hash(i, 47) * 0.13;
    face(out, 'trim', rect(x - w, x + w, y, y + 0.051).map(xy(front + 0.01)), F, tint);
  }
  const bg = [
    [-4.62, 2.19, 1.02],
    [-3.82, 13.06, 0.75],
    [4.88, 12.53, 1.1],
    [4.44, 5.37, 1.0],
    [0.63, 10.69, 0.77],
  ];
  for (let i = 0; i < Math.ceil(amount * 1.37); i++) {
    const p = bg[i % bg.length],
      x = p[0] + (hash(i, 262) - 0.5) * p[2] * 2.66,
      y = p[1] + (hash(i, 357) - 0.5) * p[2] * 2.7;
    if (
      Math.abs(x) > half - 0.22 ||
      y > high - 0.18 ||
      y < base + 0.35 ||
      (Math.abs(x) < 1.55 && y < lowerStep + 4.61)
    )
      continue;
    const w = 0.14 + hash(i, 24) * 0.29;
    face(
      out,
      'trim',
      rect(x - w, x + w, y, y + 0.054).map(xy(rear - 0.008)),
      B,
      mixColor(color.side, color.old, 0.1 + hash(i, 55) * 0.45),
    );
  }
  for (const [x, y, w] of [
    [-2.3, 8.11, 0.054],
    [-4.9, 10.69, 0.07],
    [4.11, 10.38, 0.054],
    [0.49, 12.26, 0.077],
    [-0.6, 7.81, 0.038],
    [3.6, 5.57, 0.046],
    [-4.95, 4.89, 0.04],
  ]) {
    face(out, 'earth', rect(x - w, x + w, y - w, y + w).map(xy(rear - 0.014)), B, color.gray);
  }
  if (lod < 2) return;
  for (const side of [-1, 1]) {
    const x = side === 1 ? 2.56 : -2.58;
    const z = 0.28 + side * 0.06;
    block(out, 'fittings', x - 0.16, lowerStep + 1.55, z, 0.321, 0.19, 0.018, color.metal);
    for (let j = 0; j < 4; j++)
      beamLine(
        out,
        [x - 0.123, lowerStep + 1.585 + j * 0.035],
        [x + 0.106, lowerStep + 1.585 + j * 0.035],
        z + 0.019,
        0.004,
        'fittings',
        color.threshold,
        0.004,
        1,
      );
  }
}
function build(out, lod) {
  out = oriented(out);
  gateCore(out, lod);
  for (const sign of [-1, 1]) adjoiningWall(out, sign, lod);
  decorativePanels(out, lod);
  archLetters(out, lod);
  weathering(out, lod);
}
export function buildSkyline(o) {
  build(o, 0);
}
export function buildDistrict(o) {
  build(o, 1);
}
export function buildStreet(o) {
  build(o, 2);
}
export function buildCloseup(o) {
  build(o, 3);
}
export const buildMaster = buildCloseup;
