/** Henry Cobb's uninterrupted glass prism and two narrow vertical end reveals. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue mirror glass',
    slot: 'window',
    roughness: 0.17,
    metallic: 0.34,
  },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.15 },
  stone: { graph: 'stone_granite', slot: 'foundation', roughness: 0.82, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0 },
};
const outline = [
  [-28, -39],
  [-10, -39],
  [-9.4, -36.2],
  [-5.2, -36.2],
  [-4.6, -39],
  [13, -39],
  [28, 39],
  [10, 39],
  [9.4, 36.2],
  [5.2, 36.2],
  [4.6, 39],
  [-13, 39],
];
const faceTones = [
  [0.37, 0.52, 0.61],
  [0.28, 0.41, 0.5],
  [0.23, 0.36, 0.43],
  [0.3, 0.42, 0.5],
  [0.36, 0.5, 0.58],
  [0.42, 0.6, 0.7],
  [0.36, 0.48, 0.56],
  [0.29, 0.41, 0.5],
  [0.23, 0.35, 0.42],
  [0.29, 0.4, 0.49],
  [0.36, 0.5, 0.57],
  [0.44, 0.6, 0.67],
];
const dark = [0.3, 0.34, 0.37];
const stone = [0.56, 0.55, 0.51];
const ref = 'palette:#ffffff';

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}
function tri(out, slot, p, color) {
  out.addTriangle(
    slot,
    ref,
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
}
function mix(a, b, t, y, shrink = 1) {
  return [(a[0] + (b[0] - a[0]) * t) * shrink, y, (a[1] + (b[1] - a[1]) * t) * shrink];
}
function section(out, edge, level) {
  const a = outline[edge],
    b = outline[(edge + 1) % outline.length];
  const levels = level === 'master' ? 59 : level === 'district' ? 28 : 8;
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const columns =
    level === 'master'
      ? Math.ceil(span / 3.25)
      : level === 'district'
        ? Math.ceil(span / 6.5)
        : Math.ceil(span / 27);
  const tone = faceTones[edge];
  face(
    out,
    'stone',
    [
      mix(a, b, 1, 0, 0.963),
      mix(a, b, 0, 0, 0.963),
      mix(a, b, 0, 0.65, 0.963),
      mix(a, b, 1, 0.65, 0.963),
    ],
    stone,
  );
  face(
    out,
    'glass',
    [
      mix(a, b, 1, 0.65, 0.963),
      mix(a, b, 0, 0.65, 0.963),
      mix(a, b, 0, 6.4, 0.963),
      mix(a, b, 1, 6.4, 0.963),
    ],
    tone.map((x) => x * 0.68),
  );
  face(
    out,
    'trim',
    [mix(a, b, 1, 6.39, 0.963), mix(a, b, 0, 6.39, 0.963), mix(a, b, 0, 6.5), mix(a, b, 1, 6.5)],
    dark,
  );
  for (let i = 0; i < levels; i++)
    for (let j = 0; j < columns; j++) {
      const u = j / columns,
        v = (j + 1) / columns;
      const h = 6.5 + ((238.6 - 6.5) * i) / levels;
      const top = 6.5 + ((238.6 - 6.5) * (i + 1)) / levels;
      const shade = 0.94 + ((i * 19 + j * 23 + edge * 11) % 13) * 0.008;
      face(
        out,
        'glass',
        [mix(a, b, v, h), mix(a, b, u, h), mix(a, b, u, top), mix(a, b, v, top)],
        tone.map((x) => x * shade),
      );
    }
  face(
    out,
    'glass',
    [mix(a, b, 1, 238.6), mix(a, b, 0, 238.6), mix(a, b, 0, 241), mix(a, b, 1, 241)],
    tone.map((x) => x * 0.86),
  );
  tri(out, 'roof', [[0, 241, 0], mix(a, b, 1, 241), mix(a, b, 0, 241)], [0.41, 0.46, 0.47]);
}
function clarendon(out, level) {
  for (let i = 0; i < outline.length; i++) section(out, i, level);
  box(out, 'stone', [-4.4, 0, 36.3], [4.4, 0.23, 39.65], stone);
  if (level !== 'skyline') box(out, 'trim', [-4.4, 2.72, 36.15], [4.4, 2.9, 37.18], dark);
}
export const buildMaster = (out) => clarendon(out, 'master');
export const buildDistrict = (out) => clarendon(out, 'district');
export const buildSkyline = (out) => clarendon(out, 'skyline');
