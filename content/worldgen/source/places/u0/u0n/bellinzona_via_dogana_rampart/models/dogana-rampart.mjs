import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  cut: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.89 },
  coping: { slot: 'roof', graph: 'stone_granite', roughness: 0.94 },
  plaque: { slot: 'trim', graph: 'stone_limestone', roughness: 0.95 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
};
const stone = rgb('b4ada1'),
  shade = rgb('918a80'),
  trim = rgb('c8c0b1'),
  roof = rgb('8a8377');
const pale = rgb('d7cbb7'),
  iron = rgb('454640');
const grain = ['b4ada1', 'bcb3a3', 'ada698', 'b6aea2', 'afa79a'].map(rgb);
const ring = outwardRing(site.tower);
const base = -1.15,
  crown = site.crown.curtain,
  towerCrown = site.crown.tower;
const first = site.curtain[0].x,
  last = site.curtain.at(-1).x;
const centerZ = site.curtain[0].z;
const half = site.wallThickness / 2;
const crossing = site.openings.carPark;
const gate = site.openings.tower;
const gateGrade = site.curtain.at(-1).grade;

function mappedBuilder(out) {
  const P = ([x, y, z]) => [
    x * site.axisX[0] + z * site.axisZ[0],
    y,
    x * site.axisX[1] + z * site.axisZ[1],
  ];
  const polygon = (method) => (slot, ref, pts, normal, uv, color) =>
    out[method](slot, ref, pts.map(P), P(normal), uv, color);
  return {
    addQuad: polygon('addQuad'),
    addTriangle: polygon('addTriangle'),
    addConvexPolygon: polygon('addConvexPolygon'),
    addCap(slot, ref, outline, holes, y, normal, uv, color) {
      const scratch = new MeshBufferBuilder();
      if (!scratch.addCap('foundation', ref, outline, holes, y, normal, uv, color)) return false;
      const mesh = scratch.finalize();
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const pts = [0, 1, 2].map((j) =>
          Array.from(mesh.positions.slice(mesh.indices[i + j] * 3, mesh.indices[i + j] * 3 + 3)),
        );
        out.addTriangle(slot, ref, pts.map(P), P(normal), [], color);
      }
      return true;
    },
  };
}

function localGrade(x) {
  const i = site.curtain.findIndex((row) => row.x >= x);
  if (i <= 0) return site.curtain[i < 0 ? site.curtain.length - 1 : 0].grade;
  const a = site.curtain[i - 1],
    b = site.curtain[i];
  return a.grade + ((b.grade - a.grade) * (x - a.x)) / (b.x - a.x);
}

function wallBox(out, slot, x0, x1, y0, y1, z0, z1, color, grade = true) {
  const floor = typeof y0 === 'function' ? y0 : () => y0;
  const point = (x, y, z) => [x, y + (grade ? localGrade(x) : 0), z];
  const loop = (x, y) => [point(x, y, z0), point(x, y, z1)];
  const [a, A] = loop(x0, floor(x0)),
    [b, B] = loop(x1, floor(x1));
  const [d, D] = loop(x0, y1),
    [c, C] = loop(x1, y1);
  quad4(out, slot, A, B, C, D, color);
  quad4(out, slot, b, a, d, c, color);
  quad4(out, slot, a, A, D, d, color);
  quad4(out, slot, B, b, c, C, color);
  quad4(out, slot, d, D, C, c, color);
  quad4(out, slot, a, b, B, A, color);
}

function corbel(out, F, x, y, width, tint, detail) {
  const bottom = y - 0.78,
    top = y + 0.03;
  const p = (u, v, d) => F.P(u, v, d);
  const l = x - width / 2,
    r = x + width / 2;
  const a = p(l, bottom, 0.04),
    b = p(r, bottom, 0.04),
    c = p(r, top, 0.51),
    d = p(l, top, 0.51);
  quad4(out, 'cut', a, b, c, d, tint);
  tri(out, 'cut', a, d, p(l, top, 0.0), tint);
  tri(out, 'cut', b, p(r, top, 0.0), c, tint);
  if (detail) fbox(out, 'coping', F, l - 0.035, r + 0.035, top - 0.1, top, 0.12, 0.56, roof);
}

function curtain(out, level) {
  const x0 = crossing.x - crossing.width / 2,
    x1 = crossing.x + crossing.width / 2;
  const z0 = centerZ - half,
    z1 = centerZ + half;
  // Cut the mapped modern entrance completely through the lower wall.
  wallBox(out, 'stone', first, x0, base, crown - 1.38, z0, z1, stone);
  wallBox(out, 'stone', x1, last, base, crown - 1.38, z0, z1, stone);
  wallBox(out, 'stone', x0, x1, crossing.height, crown - 1.38, z0, z1, shade);
  wallBox(out, 'stone', first, last, crown - 1.38, crown - 0.17, z0 - 0.13, z1 + 0.48, stone);
  wallBox(out, 'coping', first, last, crown - 0.17, crown, z0 - 0.15, z1 + 0.5, roof);
  const merlons = 19;
  for (let i = 0; i < merlons; i++) {
    const x = first + ((i + 0.5) * (last - first)) / merlons;
    const y = crown + 0.96 + 0.045 * (i % 4);
    wallBox(
      out,
      'stone',
      x - 0.43,
      x + 0.43,
      crown - 0.04,
      y,
      z1 - 0.03,
      z1 + 0.46,
      grain[i % grain.length],
    );
    if (level >= 2)
      wallBox(out, 'coping', x - 0.46, x + 0.46, y - 0.045, y + 0.045, z1 - 0.07, z1 + 0.48, roof);
  }
  const F = { P: (u, y, d = 0) => [u, y + localGrade(u), z1 + d] };
  if (level >= 1) {
    const count = level === 1 ? 33 : 49;
    for (let i = 0; i < count; i++) {
      const x = first + ((i + 0.5) * (last - first)) / count;
      corbel(out, F, x, crown - 1.34, 0.25, grain[i % grain.length], level === 3);
    }
    // The photographed limestone memorial has an inset panel, twin pilasters and a low sill.
    const m = first + 8.3;
    fbox(out, 'plaque', F, m - 1.72, m + 1.72, 0.08, 0.28, 0.035, 0.63, pale);
    fbox(out, 'plaque', F, m - 1.57, m + 1.57, 0.28, 0.48, 0.02, 0.49, pale);
    fbox(out, 'cut', F, m - 1.36, m + 1.36, 0.49, 2.17, 0.04, 0.17, trim);
    for (const x of [m - 1.36, m + 0.05, m + 1.36])
      fbox(out, 'plaque', F, x - 0.1, x + 0.1, 0.44, 2.23, 0.13, 0.3, pale);
    fbox(out, 'plaque', F, m - 1.56, m + 1.56, 2.13, 2.33, 0.05, 0.31, pale);
    if (level >= 2) {
      for (const x of [x0 - 0.12, x1 + 0.12])
        fbox(out, 'cut', F, x - 0.1, x + 0.1, 0, 3.12, 0.018, 0.14, trim);
      fbox(out, 'cut', F, x0 - 0.23, x1 + 0.23, 3.0, 3.18, 0.017, 0.19, trim);
    }
  }
}

function gateDepth(x, side) {
  const hits = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (a[0] <= x === b[0] <= x) continue;
    hits.push(a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]));
  }
  return side > 0 ? Math.max(...hits) : Math.min(...hits);
}

function gateWing(side, half) {
  const edge = gate.x + side * half;
  const points = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (side * (a[0] - edge) >= 0) points.push(a);
    if (a[0] < edge !== b[0] < edge)
      points.push([edge, a[1] + ((b[1] - a[1]) * (edge - a[0])) / (b[0] - a[0])]);
  }
  return points;
}

function gateTower(out, level) {
  const half = gate.width / 2,
    spring = gate.spring + gateGrade,
    top = towerCrown - 1.14;
  const steps = [8, 12, 18, 24][level];
  const curve = (radius) => roundArch(radius, steps).map(([x, y]) => [x + gate.x, y + spring]);
  const arch = curve(half);
  const archP = ([x, y], side, depth = 0) => [x, y, gateDepth(x, side) + depth * side];
  for (const side of [-1, 1]) extrude(out, 'stone', gateWing(side, half), base, top, stone);
  for (let i = 0; i < arch.length - 1; i++) {
    const a = arch[i],
      b = arch[i + 1];
    const af = archP(a, 1),
      bf = archP(b, 1),
      ab = archP(a, -1),
      bb = archP(b, -1);
    quad4(out, 'stone', af, bf, [bf[0], top, bf[2]], [af[0], top, af[2]], stone);
    quad4(out, 'stone', bb, ab, [ab[0], top, ab[2]], [bb[0], top, bb[2]], stone);
    quad4(out, 'stone', bb, bf, af, ab, shade);
  }
  const outer = curve(half + 0.28);
  for (let i = 0; i < arch.length - 1; i++) {
    const tint = i === Math.floor(steps / 2) ? pale : trim;
    quad4(
      out,
      'cut',
      archP(arch[i], 1, 0.052),
      archP(arch[i + 1], 1, 0.052),
      archP(outer[i + 1], 1, 0.052),
      archP(outer[i], 1, 0.052),
      tint,
    );
  }
  const f = { P: (u, y, d = 0) => [u, y, gateDepth(u, 1) + d] };
  for (const sign of [-1, 1]) {
    const a = gate.x + sign * half,
      b = gate.x + sign * (half + 0.28);
    fbox(
      out,
      'cut',
      f,
      Math.min(a, b),
      Math.max(a, b),
      gateGrade - 0.4,
      spring,
      0.018,
      0.062,
      trim,
    );
  }
  const center = ring.reduce((p, r) => p.map((v, i) => v + r[i] / ring.length), [0, 0]);
  const expand = (k) =>
    ring.map(([x, z]) => [center[0] + (x - center[0]) * k, center[1] + (z - center[1]) * k]);
  extrude(out, 'stone', expand(1.1), top - 0.14, towerCrown - 0.15, stone);
  extrude(out, 'coping', expand(1.12), towerCrown - 0.16, towerCrown, roof);
  const rim = expand(1.1);
  for (let i = 0; i < rim.length; i++) {
    const F = wallFace(rim[i], rim[(i + 1) % rim.length]);
    const n = Math.max(1, Math.round(F.length / 1.38));
    for (let j = 0; j < n; j++) {
      const u = (F.length * (j + 0.5)) / n;
      fbox(
        out,
        'stone',
        F,
        u - 0.37,
        u + 0.37,
        towerCrown - 0.04,
        towerCrown + 1.12,
        -0.57,
        0.03,
        grain[j % grain.length],
      );
    }
    if (level >= 1) {
      const c = Math.floor(F.length / (level === 1 ? 0.85 : 0.58));
      for (let j = 0; j < c; j++)
        corbel(out, F, (F.length * (j + 0.5)) / c, top, 0.23, grain[j % grain.length], level >= 2);
    }
  }
  if (level >= 1) {
    fbox(out, 'iron', f, gate.x - 0.32, gate.x + 0.32, 7.61, 8.13, 0.016, 0.055, iron);
    fbox(out, 'cut', f, gate.x - 0.4, gate.x + 0.4, 7.54, 7.64, 0.018, 0.17, trim);
    fbox(out, 'iron', f, gate.x - 0.064, gate.x + 0.064, 7.12, 7.5, 0.018, 0.052, iron);
    tri(
      out,
      'plaque',
      f.P(gate.x - 0.22, 5.85, 0.14),
      f.P(gate.x + 0.22, 5.85, 0.14),
      f.P(gate.x, 5.59, 0.14),
      pale,
    );
    fbox(out, 'plaque', f, gate.x - 0.22, gate.x + 0.22, 5.85, 6.15, 0.025, 0.14, pale);
    if (level >= 2)
      for (const y of [5.88, 5.99, 6.08])
        fbox(out, 'cut', f, gate.x - 0.15, gate.x + 0.15, y, y + 0.033, 0.133, 0.164, shade);
  }
}

function build(builder, level) {
  const out = mappedBuilder(builder);
  curtain(out, level);
  gateTower(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
