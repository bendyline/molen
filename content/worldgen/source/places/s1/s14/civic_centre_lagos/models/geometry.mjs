/**
 * The Civic Centre, Lagos, measured from an open street photograph that was solved against the four
 * mapped storey outlines: an upside-down stepped hall held by leaning slate blue fins, two pairs of
 * giant fins at the ends, slit windows in pairs, and the white three-chord arch over the roof.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.14 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'slit windows and entrance glass',
    roughness: 0.3,
    metallic: 0.15,
  },
};
const cream = [0.78, 0.73, 0.63],
  creamLight = [0.82, 0.78, 0.69],
  soffit = [0.52, 0.5, 0.45],
  groove = [0.6, 0.56, 0.48],
  slate = [0.29, 0.34, 0.41],
  slateEdge = [0.2, 0.24, 0.29],
  joint = [0.13, 0.16, 0.2],
  white = [0.86, 0.87, 0.86],
  vault = [0.5, 0.53, 0.55],
  shade = [0.46, 0.44, 0.39],
  frame = [0.74, 0.72, 0.64],
  dark = [0.09, 0.11, 0.12];
const panes = [
  [0.1, 0.13, 0.15],
  [0.14, 0.18, 0.2],
  [0.12, 0.15, 0.18],
];

/** Storeys as half sizes in x and z between two heights, metres above the ground floor. */
const STOREYS = [
  { y0: -1.6, y1: 5.55, x: 15.6, z: 8.9 },
  { y0: 5.55, y1: 10.33, x: 16.85, z: 10.25 },
  { y0: 10.33, y1: 15.05, x: 18.7, z: 12.4 },
  { y0: 15.05, y1: 19.04, x: 20.75, z: 14.4 },
];
const LONG_FINS = [-14.6, -7.3, 0, 7.3, 14.6],
  END_FINS = [-8.52, 8.52],
  GIANTS = [-3.1, 3.1],
  FIN = 0.6;

/** A wall seen from outside: u runs to the viewer's right, d stands off the wall. */
function side(name, storey) {
  const s = STOREYS[storey];
  return {
    front: (u, y, d) => [u, y, s.z + d],
    back: (u, y, d) => [-u, y, -s.z - d],
    right: (u, y, d) => [s.x + d, y, -u],
    left: (u, y, d) => [-s.x - d, y, u],
  }[name];
}
const flat = (out, slot, P, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), color);

function storeys(out, level) {
  for (const [i, s] of STOREYS.entries()) {
    const color = i === 3 ? creamLight : cream;
    for (const n of ['front', 'back', 'right', 'left']) {
      const P = side(n, i),
        w = n === 'front' || n === 'back' ? s.x : s.z;
      flat(out, i ? 'stone' : 'base', P, -w, w, s.y0, s.y1, 0, i ? color : cream);
      if (level > 1 && (i === 1 || i === 2))
        for (const y of [s.y0 + 0.95, s.y0 + 4.05]) flat(out, 'stone', P, -w, w, y - 0.04, y + 0.04, 0.03, groove);
    }
    if (i)
      quad4(out, 'stone', [-s.x, s.y0, -s.z], [s.x, s.y0, -s.z], [s.x, s.y0, s.z], [-s.x, s.y0, s.z], soffit);
  }
  // Flat roof inside a parapet.
  const top = STOREYS[3],
    X = top.x - 0.4,
    Z = top.z - 0.4;
  quad4(out, 'roof', [-X, 18.4, Z], [X, 18.4, Z], [X, 18.4, -Z], [-X, 18.4, -Z], shade);
  const o = [[-top.x, top.z], [top.x, top.z], [top.x, -top.z], [-top.x, -top.z]],
    n = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]];
  for (let k = 0; k < 4; k++) {
    const m = (k + 1) % 4;
    const at = (p, y) => [p[0], y, p[1]];
    quad4(out, 'stone', at(o[k], top.y1), at(o[m], top.y1), at(n[m], top.y1), at(n[k], top.y1), creamLight);
    quad4(out, 'stone', at(n[m], 18.4), at(n[k], 18.4), at(n[k], top.y1), at(n[m], top.y1), cream);
  }
}

function windows(out, level) {
  const slit = (P, u, y0, y1, k) => {
    if (level > 1) flat(out, 'stone', P, u - 0.37, u + 0.37, y0 - 0.1, y1 + 0.1, 0.035, frame);
    flat(out, 'glass', P, u - 0.26, u + 0.26, y0, y1, 0.07, panes[k % 3]);
  };
  for (const i of [1, 2]) {
    const y0 = STOREYS[i].y0 + 1.05,
      y1 = STOREYS[i].y0 + 3.95;
    for (const n of ['front', 'back', 'right', 'left']) {
      const P = side(n, i),
        long = n === 'front' || n === 'back';
      const at = long ? LONG_FINS : [...END_FINS, ...GIANTS];
      for (const [k, u] of at.entries()) {
        // Two wide windows take the place of the slits in the middle of the creek front.
        if (n === 'front' && i === 1 && (u === 0 || u === -7.3 || u === 7.3)) {
          if (u === 7.3) slit(P, u + 0.72, y0, y1, k);
          if (u === -7.3) slit(P, u - 0.72, y0, y1, k);
          continue;
        }
        if (long || Math.abs(u) > 5) {
          slit(P, u - 0.72, y0, y1, k);
          slit(P, u + 0.72, y0, y1, k + 1);
        } else slit(P, u + Math.sign(u) * 0.78, y0, y1, k);
      }
    }
  }
  const P = side('front', 1);
  for (const u of [-3.65, 3.65]) {
    if (level > 1) flat(out, 'stone', P, u - 2.55, u + 2.55, 6.35, 9.8, 0.035, frame);
    flat(out, 'glass', P, u - 2.4, u + 2.4, 6.5, 9.65, 0.07, panes[0]);
    if (level > 1)
      for (const m of [-0.8, 0.8]) flat(out, 'steel', P, u + m - 0.04, u + m + 0.04, 6.5, 9.65, 0.11, joint);
  }
  if (level < 1) return;
  // Ground floor: dark square windows under the first overhang and a door in the middle bays.
  for (const n of ['front', 'back']) {
    const G = side(n, 0);
    for (let k = 0; k < 4; k++)
      for (const m of [-2.1, 0, 2.1]) {
        const u = -10.95 + 7.3 * k + m;
        flat(out, 'glass', G, u - 0.6, u + 0.6, 3.0, 4.6, 0.05, panes[(k + 1) % 3]);
        if (level > 1 && m === 0) flat(out, 'glass', G, u - 0.95, u + 0.95, 0.02, 2.4, 0.05, dark);
      }
  }
}

/** Blade standing on a wall: profile points are [distance from the middle, height]. */
function blade(out, along, sign, c, profile, joints, thick = FIN) {
  const P = ([r, y], t) => (along === 'x' ? [sign * r, y, c + t] : [c + t, y, sign * r]);
  const h = thick / 2;
  const poly = (t, slot, color) => {
    if (profile.length === 4) return quad4(out, slot, ...profile.map((p) => P(p, t)), color);
    for (let i = 1; i < profile.length - 1; i++)
      tri(out, slot, P(profile[0], t), P(profile[i], t), P(profile[i + 1], t), color);
  };
  poly(h, 'steel', slate);
  poly(-h, 'steel', slate);
  for (let i = 0; i < profile.length; i++) {
    const a = profile[i],
      b = profile[(i + 1) % profile.length];
    if (a[1] < -1 && b[1] < -1) continue;
    quad4(out, 'steel', P(a, -h), P(b, -h), P(b, h), P(a, h), slateEdge);
  }
  for (const [a, b] of joints) {
    // Panel joints as thin dark lines on both faces.
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.sqrt(dx * dx + dy * dy),
      n = [(-dy / l) * 0.03, (dx / l) * 0.03];
    for (const t of [h + 0.03, -h - 0.03])
      quad4(
        out,
        'steel',
        P([a[0] - n[0], a[1] - n[1]], t),
        P([b[0] - n[0], b[1] - n[1]], t),
        P([b[0] + n[0], b[1] + n[1]], t),
        P([a[0] + n[0], a[1] + n[1]], t),
        joint,
      );
  }
}

function fins(out, level) {
  // Outer and inner edges as straight lines r(y); the inner one touches every overhang.
  const slim = (r0, k, w) => {
    const outer = (y) => r0 + k * y,
      inner = (y) => r0 - w + (k + 0.012) * y;
    const top = 20.2;
    const joints = [];
    if (level > 1)
      for (let y = 1.4; y < top - 0.5; y += 1.55) joints.push([[inner(y + 0.16) + 0.02, y + 0.16], [outer(y) - 0.02, y]]);
    return { profile: [[inner(-1.6), -1.6], [outer(-1.6), -1.6], [outer(top), top + 0.06], [inner(top), top]], joints };
  };
  const long = slim(9.36, 0.417, 1.38),
    end = slim(16.7, 0.326, 1.38);
  for (const s of [1, -1]) {
    for (const x of LONG_FINS) {
      blade(out, 'z', s, x, long.profile, long.joints);
      if (level > 1) {
        const z = [s * 14.3, s * 16.0].sort((a, b) => a - b);
        abox(out, 'steel', [x - 0.16, 18.2, z[0]], [x + 0.16, 18.5, z[1]], joint);
      }
    }
    for (const z of END_FINS) blade(out, 'x', s, z, end.profile, end.joints);
    const outer = (y) => 20.2 + 0.3757 * y;
    // Below the top storey the plate runs into the walls, so its joints may start inside them.
    const inner = (y) => (y > 16 ? 20.65 + (y - 16) * 0.38 : y > 14.9 ? 20.2 : y > 10.2 ? 18.4 : y > 5.4 ? 16.6 : 15.3);
    const giant = [
      [14.5, -1.6],
      [outer(-1.6), -1.6],
      [29.0, 23.43],
      [28.2, 22.88],
      [27.0, 22.2],
      [25.6, 21.58],
      [24.1, 21.16],
      [22.5, 21.0],
      [20.6, 16.0],
      [18.3, 14.9],
      [16.5, 10],
      [14.5, 5],
    ];
    const joints = [];
    if (level > 1) {
      for (let y = 1.6; y < 20.5; y += 1.55) joints.push([[inner(y + 0.65), y + 0.65], [outer(y) - 0.02, y]]);
      for (const f of [0.28, 0.52, 0.76]) joints.push([[15 + f * 4.8, -1.2], [22.6 + f * 6.2, 20.95 + f * f * 2.1]]);
    }
    for (const z of GIANTS) blade(out, 'x', s, z, level > 0 ? giant : giant.filter((_, i) => i !== 3 && i !== 5), joints, 0.65);
  }
}

/** Tall glazed bay between each pair of giants. */
function bays(out, level) {
  for (const s of [1, -1]) {
    const X = 20.35;
    const lo = Math.min(s * 15, s * X),
      hi = Math.max(s * 15, s * X);
    abox(out, 'stone', [lo, -1.6, -2.85], [hi, 15.05, 2.85], cream, { bottom: false });
    const P = (u, y, d) => [s * (X + d), y, -s * u];
    for (const c of [-1.42, 1.42]) {
      flat(out, 'glass', P, c - 0.92, c + 0.92, 0.3, 14.2, 0.06, panes[c > 0 ? 1 : 2]);
      if (level > 1) {
        flat(out, 'steel', P, c - 0.05, c + 0.05, 0.3, 14.2, 0.1, frame);
        for (let y = 2.65; y < 14; y += 2.35) flat(out, 'steel', P, c - 0.92, c + 0.92, y - 0.05, y + 0.05, 0.1, frame);
      }
    }
  }
}

function tube(out, a, b, r, n, color) {
  const d = b.map((v, i) => v - a[i]);
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const nz = (v) => {
    const l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return v.map((c) => c / l);
  };
  const u = nz(cr(d, Math.abs(d[2]) > Math.abs(d[0]) + Math.abs(d[1]) ? [0, 1, 0] : [0, 0, 1])),
    v = nz(cr(u, d));
  const pt = (p, k) => {
    const t = (2 * Math.PI * (k + 0.5)) / n;
    return p.map((q, i) => q + (u[i] * Math.cos(t) + v[i] * Math.sin(t)) * r);
  };
  for (let k = 0; k < n; k++) quad4(out, 'steel', pt(a, k + 1), pt(a, k), pt(b, k), pt(b, k + 1), color);
}

/** Three-chord arch: one high tube over the middle and two flatter ones beside it. */
function arch(out, level) {
  const high = (x) => [x, 27.9 - 0.0152 * x * x, 0],
    low = (x, z) => [x, 23.1 - 0.0071 * x * x, z],
    LZ = 3.85;
  const n = level > 1 ? 8 : level > 0 ? 5 : 3;
  const chord = (f, end, r, steps) => {
    for (let i = 0; i < steps; i++)
      tube(out, f(-end + (2 * end * i) / steps), f(-end + (2 * end * (i + 1)) / steps), r, n, white);
  };
  const steps = level > 1 ? 20 : level > 0 ? 14 : 8;
  chord(high, 25.4, level > 0 ? 0.24 : 0.28, steps);
  for (const s of [1, -1]) chord((x) => low(x, s * LZ), 26.3, level > 0 ? 0.24 : 0.28, steps);
  const r = level > 1 ? 0.09 : level > 0 ? 0.1 : 0.13,
    m = level > 1 ? 5 : 3;
  const tops = [-15.6, -10.4, -5.2, 0, 5.2, 10.4, 15.6];
  for (const x of tops)
    for (const s of [1, -1])
      for (const t of level > 0 ? [-2.6, 2.6] : [2.6 * s]) tube(out, high(x), low(x + t, s * LZ), r, m, white);
  if (level > 0)
    for (let k = 0; k < 8; k++) {
      const x = -18.2 + 5.2 * k;
      tube(out, low(x, LZ), low(x, -LZ), r, m, white);
      if (level > 1 && k < 7) tube(out, low(x, k % 2 ? LZ : -LZ), low(x + 5.2, k % 2 ? -LZ : LZ), r, m, white);
    }
  // Pins of the lower chords: white discs on the outer faces of the giant fins.
  const N = level > 1 ? 20 : 8;
  if (level > 0)
    for (const sx of [1, -1])
      for (const sz of [1, -1]) {
        const z0 = sz * 3.4,
          z1 = sz * 3.52;
        const ring = (z) =>
          Array.from({ length: N }, (_, i) => [sx * 23.75 + Math.cos((2 * Math.PI * i) / N), 18.75 + Math.sin((2 * Math.PI * i) / N), z]);
        const a = ring(z0),
          b = ring(z1);
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N;
          if (i && j) {
            if (sz > 0) tri(out, 'steel', b[0], b[i], b[j], white);
            else tri(out, 'steel', b[0], b[j], b[i], white);
          }
          if (sz > 0) quad4(out, 'steel', a[i], a[j], b[j], b[i], white);
          else quad4(out, 'steel', a[j], a[i], b[i], b[j], white);
        }
      }
  // Grey curved roof under the arch.
  const q = level > 1 ? 14 : level > 0 ? 8 : 4;
  const R = (i) => {
    const x = -11 + (22 * i) / q;
    return [x, 18.42 + 4.1 * (1 - (x / 11) * (x / 11))];
  };
  for (let i = 0; i < q; i++) {
    const [x0, y0] = R(i),
      [x1, y1] = R(i + 1);
    quad4(out, 'roof', [x0, y0, 3.3], [x1, y1, 3.3], [x1, y1, -3.3], [x0, y0, -3.3], vault);
    for (const s of [1, -1]) {
      const p = [[x0, 18.35, s * 3.3], [x1, 18.35, s * 3.3], [x1, y1, s * 3.3], [x0, y0, s * 3.3]];
      if (s < 0) p.reverse();
      quad4(out, 'stone', ...p, vault);
    }
  }
}

function civic(out, level) {
  storeys(out, level);
  windows(out, level);
  bays(out, level);
  fins(out, level);
  arch(out, level);
}
const open = { grade: 0 };
export const buildModel = outward((out) => civic(out, 2), { ...open, maxTriangles: 16000 });
export const buildStreet = buildModel;
export const buildDistrict = outward((out) => civic(out, 1), { ...open, maxTriangles: 4000 });
export const buildSkyline = outward((out) => civic(out, 0), { ...open, maxTriangles: 1000 });
