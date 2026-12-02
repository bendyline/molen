import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  slab: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.96 },
  stele: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  flame: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.63 },
};
const C = {
  slab: rgb('a19f96'),
  stele: rgb('c9c7bf'),
  paving: rgb('a5a294'),
  rim: rgb('7b7b70'),
  wall: rgb('777970'),
  flame: rgb('e2a86e'),
  inside: rgb('e9c08a'),
};
const { grade, floor, foundation, fire, stele, axis, cross } = site;
const at = ([x, z], y) => [x, y, z];
const drift = (p, c, w) => [c[0] + (p[0] - c[0]) * w, c[1] + (p[1] - c[1]) * w];
const S = (x, z) => [stele[0] + axis[0] * x + cross[0] * z, stele[1] + axis[1] * x + cross[1] * z];

function monumentSpire(out, extent, levels, color) {
  const perimeter = outwardRing(extent.map(([x, z]) => S(x, z)));
  const pivot = perimeter.reduce(([a, b], [x, z]) => [a + x / 3, b + z / 3], [0, 0]);
  const rows = levels.map(([y, s]) => perimeter.map((p) => at(drift(p, pivot, s), grade + y)));
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      b = rows[j];
    for (let i = 0; i < a.length; i++) {
      const n = (i + 1) % a.length;
      quad4(out, 'stele', a[i], a[n], b[n], b[i], color);
    }
  }
  fan(out, 'stele', rows.at(-1), color);
}
function stelePair(out, mesh, level) {
  const rows =
    level === 0
      ? [
          [0.065, 1],
          [44, 0.013],
        ]
      : [
          [0.065, 1],
          [3.31, 0.96],
          [19.63, 0.56],
          [37.91, 0.151],
          [44, 0.013],
        ];
  const companion =
    level === 0
      ? [
          [0.063, 1],
          [37.55, 0.016],
        ]
      : [
          [0.063, 1],
          [4.03, 0.89],
          [20.14, 0.47],
          [36.6, 0.052],
          [37.55, 0.016],
        ];
  const plinth = [S(-2.84, -2.07), S(2.86, -2.07), S(2.86, 2.04), S(-2.84, 2.04)];
  extrude(mesh, 'paving', plinth, grade - 0.22, grade + 0.077, C.rim);
  monumentSpire(
    out,
    [
      [0.083, -1.43],
      [2.44, 1.48],
      [0.079, 1.62],
    ],
    rows,
    C.stele,
  );
  monumentSpire(
    out,
    [
      [-0.092, -1.38],
      [-0.103, 1.53],
      [-2.21, 1.42],
    ],
    companion,
    rgb('b2b2aa'),
  );
}
function coverSlab(out, ab, i, level) {
  const [a, b] = ab;
  const d1 = drift(a, b, 0.983),
    d2 = drift(b, a, 0.983);
  const outer = [d1, d2],
    inner = outer.map((p) => drift(p, fire, 0.478));
  const loop = [...outer, ...inner.toReversed()],
    r = outwardRing(loop);
  const low = r.map((p) => at(p, grade - 0.46));
  const top = r.map((p) => at(p, grade + (outer.includes(p) ? 0.37 : 7.48)));
  const shades = ['aaa69d', 'adaaa1', 'a6a59d', '9c9b91', 'a6a79f', 'a3a299'].map(rgb);
  for (let n = 0; n < r.length; n++) {
    const k = (n + 1) % r.length;
    quad4(out, 'slab', low[n], low[k], top[k], top[n], shades[(i + n) % 6]);
  }
  fan(out, 'slab', top, shades[i % 6]);
  if (level >= 1) {
    for (const t of level === 1 ? [0.38, 0.67] : [0.2, 0.39, 0.58, 0.77]) {
      const v = outer.map((p, n) => drift(p, inner[n], 1 - t));
      const w = outer.map((p, n) => drift(p, inner[n], 1 - t - 0.004));
      const y = grade + 0.383 + t * 7.11;
      const upper = y + 0.052;
      const q = [at(v[0], y), at(v[1], y), at(w[1], upper), at(w[0], upper)];
      quad4(out, 'slab', ...(r[0] === outer[0] ? q : q.toReversed()), rgb('85857d'));
    }
  }
}
function court(out, mesh, level) {
  extrude(mesh, 'paving', site.court, floor - 0.33, floor, C.paving);
  const steps = level === 0 ? 2 : 4;
  for (let i = 0; i < steps; i++) {
    const y = floor + ((i + 1) * (grade - floor)) / steps;
    const a = 0.85 + i * 0.12,
      b = a + 0.128;
    const lips = site.court.map((p) => drift(p, fire, b)),
      cut = site.court.map((p) => drift(p, fire, a));
    extrude(mesh, 'slab', lips, floor - 0.04, y, C.rim, { holes: [cut] });
  }
  lathe(
    out,
    'slab',
    fire,
    [
      [floor, 2.14, 2.14],
      [floor + 0.11, 2.09, 2.09],
      [floor + 0.31, 1.8, 1.8],
    ],
    level === 0 ? 12 : 20,
    C.rim,
  );
  lathe(
    out,
    'stele',
    fire,
    [
      [floor + 0.29, 0.81, 0.81],
      [floor + 0.44, 0.76, 0.76],
      [floor + 0.55, 0.62, 0.62],
    ],
    level === 0 ? 8 : 12,
    C.wall,
  );
  const rays = level === 0 ? 1 : 3;
  for (let i = 0; i < rays; i++) {
    const c = [fire[0] + (i - 1) * 0.141, fire[1] + i * 0.102];
    lathe(
      out,
      'flame',
      c,
      [
        [floor + 0.55, 0.171, 0.171],
        [floor + 0.75, 0.16, 0.15],
        [floor + 1.15 - i * 0.081, 0.016, 0.016],
      ],
      5,
      i % 2 === 0 ? C.flame : C.inside,
    );
  }
}
function wall(out, level) {
  const F = wallFace(...site.memorialWall);
  const segment = level === 0 ? 3 : level === 1 ? 7 : 16;
  for (let i = 0; i < segment; i++) {
    const a = (F.length * i) / segment,
      b = (F.length * (i + 1)) / segment;
    fbox(out, 'wall', F, a, b, foundation, grade + 1.84, -0.6, 0.38, C.wall);
    if (level >= 1)
      fbox(out, 'slab', F, a + 0.012, b - 0.012, grade + 1.78, grade + 1.98, -0.65, 0.45, C.rim);
  }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'paving', site.plaza, foundation, grade + 0.018, C.paving, {
    holes: [site.outline],
  });
  for (const [i, slab] of site.slabs.entries()) coverSlab(out, slab, i, level);
  court(out, mesh, level);
  stelePair(out, mesh, level);
  wall(out, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
