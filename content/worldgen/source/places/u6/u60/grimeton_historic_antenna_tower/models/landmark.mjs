import { readFileSync } from 'node:fs';
import {
  beam,
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  steel: surface('trim', 'metal_painted', 0.82, 0.16),
  concrete: surface('foundation', 'concrete_plain', 0.97),
  porcelain: surface('trim', 'tile_glazed', 0.52, 0.02),
};
const C = palette({
  dark: '4a4c4b',
  steel: '5c605d',
  edge: '646661',
  plate: '51544e',
  foot: 'a6a098',
  cap: 'b6b1a3',
  ceramic: 'a18861',
  ivory: 'b5a080',
  ferrule: '584d3e',
  beacon: '934f43',
  mesh: '444947',
});

const {
  axis: [U, V],
} = JSON.parse(readFileSync(new URL('../tower-plan.json', import.meta.url), 'utf8'));
const turn = ([x, y, z]) => [U[0] * x + V[0] * z, y, U[1] * x + V[1] * z];
const mapOut = (out) => ({
  addTriangle: (slot, ref, p, n, uv, c) => out.addTriangle(slot, ref, p.map(turn), turn(n), uv, c),
  addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(turn), turn(n), uv, c),
  addConvexPolygon: (slot, ref, p, n, uv, c) =>
    out.addConvexPolygon(slot, ref, p.map(turn), turn(n), uv, c),
});
const signPairs = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const Y = ([x, , z], height) => [x, height, z];
const mixPoint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const plus = (a, b, t = 1) => a.map((v, i) => v + b[i] * t);

function strut(out, a, b, w, d, color, lod) {
  if (lod > 1) return beam(out, 'steel', a, b, w, d, color);
  const axis = normalize(b.map((v, i) => v - a[i]));
  const span = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const vertical = cross(axis, span);
  const ring = (p) =>
    [
      [-1, -0.57],
      [1, -0.57],
      [0, 1.17],
    ].map(([x, z]) => plus(plus(p, span, (x * w) / 2), vertical, (z * d) / 2));
  loft(out, 'steel', [ring(a), ring(b)], color, { cap: false });
}

function footing(out, x, z, lod) {
  box(out, 'concrete', [x - 1.16, -1.55, z - 1.16], [x + 1.16, 0.31, z + 1.16], C.foot);
  if (lod > 0) {
    box(out, 'concrete', [x - 0.83, 0.28, z - 0.83], [x + 0.83, 0.56, z + 0.83], C.cap);
    box(out, 'steel', [x - 0.62, 0.54, z - 0.62], [x + 0.62, 0.653, z + 0.62], C.plate);
  }
  if (lod > 2)
    for (const [a, b] of signPairs) {
      const dx = x + a * 0.49,
        dz = z + b * 0.49;
      tube(out, 'steel', [dx, 0.646, dz], [dx, 0.745, dz], 0.062, C.edge, lod === 2 ? 5 : 6);
    }
}

// Four trussed feet flare separately before joining the continuous square shaft.
function legRing(xSign, zSign, half, y, span) {
  return [
    [xSign * (half + span * 0.67), y, zSign * (half + span * 0.67)],
    [xSign * (half - span * 0.84), y, zSign * (half + span * 0.34)],
    [xSign * (half + span * 0.34), y, zSign * (half - span * 0.84)],
  ];
}
function splay(out, lod, profile) {
  const ordinates =
    lod === 0
      ? [
          [0.275, 13, 0.64],
          [19, 8.91, 0.72],
          [41, 4.12, 0.52],
        ]
      : [
          [0.62, 13, 0.64],
          [6.35, 11.75, 0.69],
          [12.14, 10.49, 0.71],
          [17.91, 9.22, 0.74],
          [23.73, 7.96, 0.77],
          [29.52, 6.68, 0.74],
          [35.19, 5.44, 0.63],
          [41, 4.12, 0.52],
        ];
  for (const [xs, zs] of signPairs) {
    const x = xs * 13,
      z = zs * 13;
    footing(out, x, z, lod);
    const rs = ordinates.map(([y, d, s]) => legRing(xs, zs, d, y, s));
    for (let j = 1; j < rs.length; j++) {
      const lo = rs[j - 1],
        hi = rs[j];
      for (let i = 0; i < 3; i++) {
        const k = (i + 1) % 3;
        const scale = profile.section * (i === 0 ? 1.1 : 1);
        strut(out, lo[i], hi[i], 0.28 * scale, 0.23 * scale, C.steel, lod);
        if (i === 0 || lod > 0) strut(out, lo[i], hi[k], 0.118 * scale, 0.085 * scale, C.dark, lod);
        if (lod > 1) strut(out, lo[k], hi[i], 0.092 * scale, 0.077, C.steel, lod);
        if (lod > 0) strut(out, hi[i], hi[k], 0.135, 0.105, C.steel, lod);
        if (lod > 2 && i === 0) {
          const p = hi[0],
            q = plus(p, [xs, 0.24, zs], 0.11);
          box(
            out,
            'steel',
            [q[0] - 0.23, q[1] - 0.235, q[2] - 0.112],
            [q[0] + 0.23, q[1] + 0.23, q[2] + 0.112],
            C.plate,
          );
        }
      }
    }
  }
  // Upper splay bands tie opposite legs across a largely open route at ground level.
  const levels =
    lod === 0
      ? [
          [29.52, 6.68],
          [41, 4.12],
        ]
      : [
          [23.73, 7.96],
          [29.52, 6.68],
          [35.19, 5.44],
          [41, 4.12],
        ];
  const rings = levels.map(([y, c]) => signPairs.map(([x, z]) => [x * c, y, z * c]));
  for (let j = 0; j < rings.length; j++) {
    const cur = rings[j],
      below = rings[j - 1];
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      strut(out, cur[i], cur[k], 0.192 * profile.section, 0.15, C.dark, lod);
      if (below && lod > 0) {
        strut(out, below[i], cur[k], 0.113, 0.081, C.dark, lod);
        strut(out, below[k], cur[i], 0.113, 0.081, C.dark, lod);
      }
    }
  }
}

const trunkFull = [
  [41, 4.12],
  [46.63, 3.56],
  [52.29, 3.1],
  [57.98, 2.76],
  [63.68, 2.48],
  [69.39, 2.27],
  [75.1, 2.09],
  [80.8, 1.96],
  [86.5, 1.86],
  [92.26, 1.77],
  [97.98, 1.7],
  [103.75, 1.64],
  [109.43, 1.59],
  [115.21, 1.53],
  [120.61, 1.48],
  [123.34, 1.46],
];
function towerShaft(out, lod, profile) {
  const selection =
    lod === 0 ? [0, 3, 6, 9, 12, 15] : lod === 1 ? [0, 1, 3, 5, 7, 9, 11, 13, 15] : null;
  const bands = (selection ? selection.map((i) => trunkFull[i]) : trunkFull).map(([y, v]) =>
    signPairs.map(([a, b]) => [a * v, y, b * v]),
  );
  for (let j = 1; j < bands.length; j++) {
    const lo = bands[j - 1],
      hi = bands[j];
    const thick = (j <= 3 ? 0.205 : 0.167) * profile.section;
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      strut(out, lo[i], hi[i], thick, thick * 0.83, i % 2 === 0 ? C.steel : C.dark, lod);
      strut(out, hi[i], hi[k], 0.126, 0.093, C.steel, lod);
      if (lod > 0 || j % 2 === 1)
        strut(out, lo[i], hi[k], 0.106 * profile.section, 0.077, C.dark, lod);
      if (lod > 1 || (lod === 1 && j % 2 === 0))
        strut(out, lo[k], hi[i], 0.101, 0.072, C.steel, lod);
      if (lod > 1 && j % 3 === 1) strut(out, hi[i], hi[(i + 2) % 4], 0.096, 0.081, C.dark, lod);
      if (lod === 3) {
        const p = hi[i],
          [x, z] = signPairs[i],
          d = 0.14;
        box(
          out,
          'steel',
          [p[0] - 0.16, p[1] - 0.196, p[2] - 0.161],
          [p[0] + 0.16, p[1] + 0.196, p[2] + 0.161],
          C.plate,
        );
        const bolt = [p[0] + x * 0.18, p[1], p[2] + z * 0.12];
        tube(out, 'steel', Y(bolt, p[1] - 0.041), Y(bolt, p[1] + 0.065), 0.043, C.edge, 5);
      }
    }
  }
}

function head(out, lod, profile) {
  const ribs =
    lod === 0
      ? [-22.92, -14, -5.65, 0, 5.65, 14, 22.92]
      : [
          -22.92, -20.7, -17.3, -13.9, -10.5, -7.05, -3.6, 0, 3.6, 7.05, 10.5, 13.9, 17.3, 20.7,
          22.92,
        ];
  const under = (x) => 122.95 + Math.abs(x) * 0.001;
  const over = (x) => 126.73 - 3.33 * (Math.abs(x) / 22.92) * (Math.abs(x) / 22.92);
  const beamZ = 1.73;
  for (const side of [-1, 1]) {
    const z = side * beamZ;
    for (let i = 1; i < ribs.length; i++) {
      const a = ribs[i - 1],
        b = ribs[i];
      const lowerA = [a, under(a), z],
        lowerB = [b, under(b), z];
      const upperA = [a, over(a), z * 0.89],
        upperB = [b, over(b), z * 0.89];
      strut(out, lowerA, lowerB, 0.22 * profile.section, 0.2, C.dark, lod);
      strut(out, upperA, upperB, 0.116, 0.121, C.steel, lod);
      strut(out, lowerB, upperB, 0.094, 0.087, C.dark, lod);
      strut(
        out,
        i % 2 === 1 ? lowerA : upperA,
        i % 2 === 1 ? upperB : lowerB,
        0.091,
        0.071,
        C.steel,
        lod,
      );
      if (lod > 1 && Math.abs(a) <= 4) strut(out, upperA, lowerB, 0.082, 0.061, C.steel, lod);
    }
    strut(
      out,
      [-22.92, under(-22.92) + 0.73, z],
      [22.92, under(22.92) + 0.73, z],
      0.102,
      0.082,
      C.edge,
      lod,
    );
    for (const x of lod === 0 ? [-10.1, 10.1] : [-10.1, -5.15, 5.15, 10.1])
      strut(out, [side * 1.41, 118.44, z * 0.77], [x, under(x), z], 0.169, 0.145, C.dark, lod);
  }
  for (const x of ribs) {
    const y = under(x);
    strut(out, [x, y, -beamZ], [x, y, beamZ], 0.14, 0.102, C.dark, lod);
    if (lod > 0)
      strut(out, [x, over(x), -beamZ * 0.89], [x, over(x), beamZ * 0.89], 0.1, 0.086, C.steel, lod);
  }
  for (let i = 1; i < ribs.length; i++) {
    if (lod === 0 && i % 2 !== 0) continue;
    const a = ribs[i - 1],
      b = ribs[i];
    strut(out, [a, under(a), -beamZ], [b, under(b), beamZ], 0.09, 0.07, C.steel, lod);
    if (lod > 1) strut(out, [a, under(a), beamZ], [b, under(b), -beamZ], 0.09, 0.07, C.steel, lod);
  }
  if (lod > 0) {
    box(out, 'steel', [-2.33, 121.41, -2.15], [2.33, 121.58, 2.15], C.mesh);
    box(out, 'steel', [-22.99, 122.82, -1.74], [22.99, 122.95, -1.57], C.dark);
    box(out, 'steel', [-22.99, 122.82, 1.57], [22.99, 122.95, 1.74], C.dark);
  }
  box(
    out,
    'steel',
    [-0.135, 126.65, -0.147],
    [0.135, 127, 0.147],
    profile.beacon ? C.beacon : C.steel,
  );
}

function flange(out, base, axis, lo, hi, r0, r1, lod, color) {
  const segments = [4, 6, 9, 14][lod],
    dir = normalize(axis);
  const dx = normalize(cross(dir, [1, 0, 0])),
    dz = cross(dir, dx);
  const ring = (d, r) =>
    Array.from({ length: segments }, (_, i) => {
      const a = (i * 2 * Math.PI) / segments,
        p = plus(base, dir, d);
      return plus(plus(p, dx, r * Math.cos(a)), dz, r * Math.sin(a));
    });
  loft(out, 'porcelain', [ring(lo, r0), ring(hi, r1)], color);
}
function insulators(out, lod, profile) {
  if (lod === 0) return;
  const tilt = [0, -0.54, profile.end ? -0.84 : 0.84];
  for (const [i, x] of [-20.7, -14.8, -8.87, -2.97, 2.97, 8.87, 14.8, 20.7].entries()) {
    const hanger = [x, 122.91, -0.04];
    strut(out, hanger, [x, 122.02, -0.14], 0.07, 0.066, C.dark, lod);
    const origin = [x, 122.04, -0.14];
    flange(out, origin, tilt, 0.09, 0.67, 0.112, 0.29, lod, C.ceramic);
    flange(out, origin, tilt, 1.14, 1.73, 0.107, 0.29, lod, i % 2 === 0 ? C.ivory : C.ceramic);
    if (lod > 1) {
      for (const q of [0.69, 1.77]) {
        const p = plus(origin, tilt, q);
        const a = plus(origin, tilt, q - 0.09),
          b = plus(origin, tilt, q + 0.081);
        tube(out, 'steel', a, b, 0.075, C.ferrule, lod === 2 ? 5 : 8);
        const count = lod === 2 ? 7 : 12;
        for (let k = 0; k < count; k++) {
          const u = (k * 2 * Math.PI) / count,
            v = ((k + 1) * 2 * Math.PI) / count;
          const ring = (t) => [
            p[0] + 0.286 * Math.cos(t),
            p[1] + 0.192 * Math.sin(t),
            p[2] - 0.142 * Math.sin(t),
          ];
          strut(out, ring(u), ring(v), 0.035, 0.031, C.edge, lod);
        }
      }
      strut(out, origin, plus(origin, tilt, 2.04), 0.051, 0.048, C.dark, lod);
    }
  }
}

function access(out, lod) {
  if (lod < 2) return;
  const gradeAt = (y) => {
    const start = trunkFull.findLastIndex(([h]) => h <= y);
    if (start < 0) return 4.28;
    if (start === trunkFull.length - 1) return trunkFull[start][1];
    const [lo, a] = trunkFull[start],
      [hi, b] = trunkFull[start + 1];
    return mix(a, b, (y - lo) / (hi - lo));
  };
  const ladderZ = (y) => gradeAt(y) + 0.26;
  const lowerHalf = (y) => mix(13, 4.12, (y - 0.62) / (41 - 0.62));
  const lower = (y, span = 0) => [lowerHalf(y) + span + 0.08, y, lowerHalf(y) + 0.43];
  for (const x of [-0.27, 0.27]) {
    for (let i = 0; i < trunkFull.length - 1; i++) {
      const y = trunkFull[i][0],
        z = trunkFull[i + 1][0];
      strut(out, [x, y, ladderZ(y)], [x, z, ladderZ(z)], 0.064, 0.045, C.plate, lod);
    }
    strut(out, lower(0.76, x), lower(41, x), 0.068, 0.05, C.plate, lod);
  }
  box(out, 'steel', [0, 40.92, 3.95], [4.62, 41.04, 4.71], C.mesh);
  const step = lod === 2 ? 1.46 : 0.395;
  for (let y = 1.05; y < 40.9; y += step)
    strut(out, lower(y, -0.27), lower(y, 0.27), 0.052, 0.046, C.dark, lod);
  for (let y = 41.31; y < 122.35; y += step) {
    const z = ladderZ(y);
    strut(out, [-0.27, y, z], [0.27, y, z], 0.052, 0.046, C.dark, lod);
  }
  if (lod === 3)
    for (const y of [24, 41, 61.9, 83.9, 105.9]) {
      const [cx, , z] = y < 41 ? lower(y) : [0, y, ladderZ(y)];
      box(out, 'steel', [cx - 0.67, y - 0.07, z - 0.28], [cx + 0.67, y + 0.04, z + 0.42], C.mesh);
      for (const x of [cx - 0.6, cx + 0.6])
        strut(out, [x, y, z + 0.41], [x, y + 0.81, z + 0.41], 0.055, 0.051, C.dark, lod);
      strut(
        out,
        [cx - 0.6, y + 0.8, z + 0.41],
        [cx + 0.6, y + 0.8, z + 0.41],
        0.066,
        0.057,
        C.edge,
        lod,
      );
    }
}

const profiles = {
  end: { end: true, section: 1.1, beacon: true },
  intermediate: { end: false, section: 0.97, beacon: false },
};

// Both profiles retain the common crossarm and footing envelope. Connected aerial spans are separate.
export function buildGrimetonTower(out, lod, type = 'end') {
  const target = mapOut(out),
    profile = profiles[type];
  splay(target, lod, profile);
  towerShaft(target, lod, profile);
  head(target, lod, profile);
  insulators(target, lod, profile);
  access(target, lod);
}
export function buildSkyline(out) {
  buildGrimetonTower(out, 0);
}
export function buildDistrict(out) {
  buildGrimetonTower(out, 1);
}
export function buildStreet(out) {
  buildGrimetonTower(out, 2);
}
export function buildCloseup(out) {
  buildGrimetonTower(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
