import {
  beam,
  cross,
  loft,
  normalize,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  floor: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.94, metallic: 0.03 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.86, metallic: 0.14 },
  pedestal: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
};
const {
  axes: { u, v },
  plan,
  opening,
  floorGrid,
  gradeSize,
  columns,
  sculpture,
  floors,
  terrainDatum,
} = site;
const P = (x, z, y) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const XZ = (x, z) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const C = {
  stone: rgb('bcb097'),
  light: rgb('c7bda7'),
  joint: rgb('a59a82'),
  edge: rgb('b4a890'),
  roof: rgb('3a3e3a'),
  drip: rgb('343636'),
  ceiling: rgb('333025'),
  beam: rgb('5e4f38'),
  bronze: rgb('3e5246'),
  lightBronze: rgb('46594e'),
  plinth: rgb('595f57'),
  floor: rgb('a29f90'),
};
const pavers = ['aaa598', 'a39e92', 'a7a497', 'aeaa9c', 'a7a393', 'a8a79a', 'ada99e'].map(rgb);
const ashlar = ['bbb199', 'b7ac93', 'bfb49b', 'c0b69d', 'bcb297', 'bdb29b'].map(rgb);
export const roofHeights = { ceiling: 5.57, top: 6.21 };
const { ceiling, top } = roofHeights;

function box(out, role, x, z, y0, y1, w, d, tint) {
  const F = facade(XZ(x, z), u);
  fbox(out, role, F, -w / 2, w / 2, y0, y1, -d / 2, d / 2, tint, { bottom: true });
}

function paving(out, detail) {
  const [w, h] = gradeSize,
    xi = detail > 0 ? 2 : 4,
    zi = detail > 0 ? 2 : 3;
  const vx = Array.from({ length: Math.ceil((w - 1) / xi) + 1 }, (_, i) => Math.min(w - 1, i * xi));
  const vz = Array.from({ length: Math.ceil((h - 1) / zi) + 1 }, (_, i) => Math.min(h - 1, i * zi));
  const at = (x, z) => P(...floorGrid[z * w + x]);
  for (let j = 0; j < vz.length - 1; j++)
    for (let i = 0; i < vx.length - 1; i++) {
      const x = vx[i],
        xx = vx[i + 1],
        z = vz[j],
        zz = vz[j + 1];
      const [a, b, c, d] = [at(x, z), at(x, zz), at(xx, zz), at(xx, z)];
      quad4(out, 'floor', a, b, c, d, pavers[(i * 7 + j * 13 + i * j) % pavers.length]);
      const edge = (a, b) =>
        quad4(out, 'floor', a, b, [b[0], b[1] - 0.21, b[2]], [a[0], a[1] - 0.21, a[2]], C.edge);
      if (i === 0) edge(b, a);
      if (i === vx.length - 2) edge(d, c);
      if (j === 0) edge(a, d);
      if (j === vz.length - 2) edge(c, b);
    }
  if (detail < 2) return;
  const lineAt = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
  // The large irregular ashlar joints follow the terrain instead of floating above it.
  for (let j = 1; j < h - 1; j++)
    for (let i = 0; i < w - 1; i++) {
      const a = at(i, j),
        b = at(i + 1, j),
        c = at(i + 1, j + 1),
        d = at(i, j + 1);
      const lift = (v) => [v[0], v[1] + 0.009, v[2]];
      quad4(
        out,
        'floor',
        lift(a),
        lift(d),
        lift(lineAt(d, c, 0.008)),
        lift(lineAt(a, b, 0.008)),
        C.joint,
      );
      const t = (i + j) % 2 === 0 ? 0.43 : 0.57;
      const aa = lineAt(a, b, t),
        dd = lineAt(d, c, t);
      quad4(
        out,
        'floor',
        lift(aa),
        lift(dd),
        lift(lineAt(d, c, t + 0.008)),
        lift(lineAt(a, b, t + 0.008)),
        C.joint,
      );
      quad4(
        out,
        'floor',
        lift(a),
        lift(lineAt(a, d, 0.008)),
        lift(lineAt(b, c, 0.008)),
        lift(b),
        C.joint,
      );
    }
}

function roof(out, detail) {
  const outer = outwardRing(plan),
    inner = outwardRing(opening).reverse(),
    vertices = [...outer, ...inner];
  const facets = earcut(vertices.flat(), [outer.length]);
  for (let i = 0; i < facets.length; i += 3) {
    const [a, b, c] = facets.slice(i, i + 3).map((k) => vertices[k]);
    const clockwise = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    const [p, q, r] = clockwise ? [a, b, c] : [a, c, b];
    tri(out, 'roof', P(...p, top), P(...q, top), P(...r, top), C.roof);
    tri(out, 'wood', P(...p, ceiling), P(...r, ceiling), P(...q, ceiling), C.ceiling);
  }
  for (const ring of [outer, inner])
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const count = detail > 0 ? Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.28) : 1;
      const interp = (t) => a.map((x, k) => x + (b[k] - x) * t);
      for (let j = 0; j < count; j++) {
        const p = interp(j / count),
          q = interp((j + 1) / count);
        quad4(
          out,
          'stone',
          P(...p, ceiling),
          P(...q, ceiling),
          P(...q, top - 0.07),
          P(...p, top - 0.07),
          ring === inner ? C.light : ashlar[(i * 3 + j) % ashlar.length],
        );
      }
      quad4(
        out,
        'roof',
        P(...a, top - 0.07),
        P(...b, top - 0.07),
        P(...b, top - 0.003),
        P(...a, top - 0.003),
        C.drip,
      );
    }
  if (detail === 0) return;
  const d = detail === 1 ? 1.19 : 0.61;
  for (let z = -13.64; z < 13.93; z += d) {
    const spans =
      z > -3.2 && z < 5.25
        ? [
            [-19.86, -2.39],
            [2.29, 19.67],
          ]
        : [[-19.86, 19.67]];
    for (const [a, b] of spans)
      beam(out, 'wood', P(a, z, ceiling - 0.06), P(b, z, ceiling - 0.06), 0.102, 0.154, C.beam);
  }
  if (detail === 3) {
    for (const s of [-16.8, -10.1, -3.47, 3.07, 9.51, 16.43]) {
      const spans =
        s > -2.45 && s < 2.34
          ? [
              [-13.9, -3.07],
              [5.23, 13.9],
            ]
          : [[-13.9, 13.82]];
      for (const [a, b] of spans)
        beam(out, 'stone', P(s, a, ceiling - 0.124), P(s, b, ceiling - 0.124), 0.18, 0.09, C.joint);
    }
  }
}

function supports(out, detail) {
  for (const [
    index,
    {
      point: [x, z],
      base,
    },
  ] of columns.entries()) {
    const depth = index >= columns.length - 4 ? 0.67 : 0.59;
    if (detail < 2) {
      box(
        out,
        'stone',
        x,
        z,
        base - 0.025,
        ceiling + 0.03,
        depth,
        depth,
        ashlar[index % ashlar.length],
      );
      continue;
    }
    let bottom = base - 0.03;
    for (let j = 0; j < 7; j++) {
      const y = base + ((ceiling - base) * (j + 1)) / 7;
      box(
        out,
        'stone',
        x,
        z,
        bottom,
        y - 0.014,
        depth,
        depth,
        ashlar[(index + j * 3) % ashlar.length],
      );
      box(out, 'stone', x, z, y - 0.014, y, depth - 0.009, depth - 0.009, C.joint);
      bottom = y;
    }
  }
}

function figureGroup(out, detail) {
  const [sx, sz] = sculpture,
    ground = floors.statue - terrainDatum + 0.075;
  const raised = ground + 1.64;
  const legs = detail === 0 ? 5 : detail === 1 ? 7 : detail === 2 ? 10 : 12;
  const rows = detail < 2 ? 3 : 5;
  const base = detail === 0 ? 8 : detail === 1 ? 12 : 20;
  lathe(
    out,
    'pedestal',
    XZ(sx, sz),
    [
      [ground - 0.025, 0.72],
      [ground + 0.058, 0.72],
      [ground + 0.105, 0.676],
      [raised - 0.059, 0.676],
      [raised - 0.022, 0.703],
      [raised, 0.703],
    ].map(([height, radius]) => [height, radius, radius]),
    base,
    C.plinth,
  );
  const G = ([x, z, y]) => P(sx + x, sz + z, raised + y);
  const body = (p, r, t = C.bronze) => sphere(out, 'bronze', G(p), r, t, legs, rows);
  const limb = (a, b, ra, rb, t = C.bronze) => {
    const p = G(a),
      q = G(b),
      diff = q.map((v, i) => v - p[i]),
      n = normalize(diff);
    const a0 = normalize(cross(n, Math.abs(n[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0])),
      a1 = cross(n, a0);
    const ring = (p, r) =>
      Array.from({ length: legs }, (_, i) => {
        const a = (2 * Math.PI * i) / legs;
        return p.map((v, j) => v + r * (a0[j] * Math.cos(a) + a1[j] * Math.sin(a)));
      });
    loft(out, 'bronze', [ring(p, ra), ring(q, rb)], t, { cap: false });
  };
  const torso = (profile, tint) => {
    const ring = ([x, z, y, w, d]) =>
      Array.from({ length: legs }, (_, i) => {
        const a = (2 * Math.PI * i) / legs;
        return G([x + w * Math.cos(a), z - d * Math.sin(a), y]);
      });
    loft(out, 'bronze', profile.map(ring), tint);
  };
  // Readable silhouettes follow the ascending figures seen through the lightwell.
  torso(
    [
      [-0.08, 0.02, -0.07, 0.45, 0.325],
      [-0.06, 0.02, 0.18, 0.52, 0.34],
      [0.16, -0.055, 0.46, 0.414, 0.284],
      [0.3, -0.1, 0.69, 0.339, 0.234],
      [0.34, -0.13, 0.92, 0.267, 0.254],
      [0.34, -0.168, 1.14, 0.178, 0.134],
      [0.34, -0.16, 1.225, 0.105, 0.106],
    ],
    C.bronze,
  );
  torso(
    [
      [0.02, 0.13, 0.44, 0.23, 0.22],
      [0.015, 0.084, 0.76, 0.27, 0.221],
      [-0.115, 0.09, 1.03, 0.27, 0.24],
      [-0.305, 0.04, 1.35, 0.272, 0.197],
      [-0.302, 0.009, 1.62, 0.278, 0.19],
      [-0.29, -0.012, 1.765, 0.17, 0.132],
      [-0.317, -0.018, 1.905, 0.1, 0.094],
    ],
    C.lightBronze,
  );
  torso(
    [
      [-0.19, 0.12, 1.38, 0.142, 0.141],
      [-0.129, 0.09, 1.62, 0.196, 0.174],
      [-0.073, 0.04, 1.91, 0.195, 0.17],
      [0.016, 0.035, 2.16, 0.177, 0.15],
      [0.08, 0.032, 2.385, 0.237, 0.171],
      [0.142, 0.014, 2.61, 0.23, 0.172],
      [0.147, 0.016, 2.77, 0.141, 0.124],
      [0.162, 0.025, 2.9, 0.09, 0.091],
    ],
    C.bronze,
  );
  body([0.43, -0.19, 1.28], [0.151, 0.166, 0.134]);
  body([-0.33, -0.025, 1.985], [0.15, 0.172, 0.136]);
  body([0.171, 0.026, 2.955], [0.145, 0.207, 0.134], C.lightBronze);
  const strokes = [
    [[-0.28, -0.08, 0.64], [-0.56, -0.09, 0.24], 0.155, 0.106],
    [[0.17, -0.07, 0.5], [0.42, -0.08, 0.04], 0.12, 0.084],
    [[0.42, -0.11, 0.75], [0.65, -0.22, 1.011], 0.104, 0.083],
    [[0.65, -0.22, 1.011], [0.71, -0.34, 0.86], 0.081, 0.067],
    [[-0.49, 0.07, 1.46], [-0.66, -0.07, 1.72], 0.109, 0.085],
    [[-0.66, -0.07, 1.72], [-0.79, -0.13, 1.67], 0.085, 0.057],
    [[-0.11, 0.07, 2.42], [-0.27, -0.085, 2.71], 0.105, 0.078],
    [[-0.27, -0.085, 2.71], [-0.31, -0.13, 3.01], 0.079, 0.052],
    [[0.25, 0.05, 2.59], [0.36, 0.08, 2.89], 0.102, 0.071],
    [[0.36, 0.08, 2.89], [0.29, 0.07, 3.37], 0.071, 0.046],
  ];
  for (const [a, b, ra, rb] of detail === 0 ? strokes.filter((_, i) => i >= 8) : strokes)
    limb(a, b, ra, rb);
  if (detail > 0) {
    body([0.298, 0.067, 3.42], [0.061, 0.11, 0.046], C.lightBronze);
    body([-0.31, -0.13, 3.015], [0.065, 0.08, 0.061]);
    body([0.651, -0.22, 1.009], [0.084, 0.088, 0.088]);
    body([-0.66, -0.07, 1.72], [0.081, 0.083, 0.084]);
  }
}

function build(out, detail) {
  paving(out, detail);
  roof(out, detail);
  supports(out, detail);
  figureGroup(out, detail);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
