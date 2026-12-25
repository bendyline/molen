/** Henry Cobb's uninterrupted glass prism and two narrow vertical end reveals. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
// Exact retained shaft, with each signed end reveal preserved.
const outline = [
  [-4.7201, -33.5412],
  [35.3818, 45.3553],
  [23.9372, 45.2678],
  [20.8137, 40.8785],
  [17.7921, 45.425],
  [-0.0795, 45.6287],
  [-40.3154, -33.5496],
  [-28.515, -33.804],
  [-25.9414, -29.8444],
  [-22.4439, -33.7533],
];
const faceTones = [
  [0.37, 0.52, 0.61],
  [0.28, 0.41, 0.5],
  [0.23, 0.36, 0.43],
  [0.3, 0.42, 0.5],
  [0.36, 0.5, 0.58],
  [0.42, 0.6, 0.7],
  [0.29, 0.41, 0.5],
  [0.23, 0.35, 0.42],
  [0.29, 0.4, 0.49],
  [0.44, 0.6, 0.67],
];
const dark = [0.3, 0.34, 0.37];
const joint = [0.13, 0.2, 0.25];
/** One sheet of glass is about four and a half feet wide and one story high. */
const PANE = 1.375;
const ROOF = 239.6;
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
/** The thin joints between the sheets of glass: the only relief the walls have. */
function joints(out, a, b, span, rows) {
  const along = [(b[0] - a[0]) / span, (b[1] - a[1]) / span];
  // The outline runs clockwise from above, so the open air is on this side of the wall.
  const away = [along[1] * 0.03, -along[0] * 0.03];
  const at = (u, y) => [a[0] + along[0] * u + away[0], y, a[1] + along[1] * u + away[1]];
  const sheets = 2 * Math.max(1, Math.round(span / (2 * PANE)));
  for (let i = 1; i < sheets; i++) {
    const u = (span * i) / sheets;
    face(out, 'glass', [at(u + 0.045, 6.5), at(u - 0.045, 6.5), at(u - 0.045, 241), at(u + 0.045, 241)], joint);
  }
  for (let i = 1; i <= rows; i++) {
    const y = 6.5 + ((238.6 - 6.5) * i) / rows;
    face(out, 'glass', [at(span, y - 0.08), at(0, y - 0.08), at(0, y + 0.08), at(span, y + 0.08)], joint);
  }
}
function section(out, edge, level) {
  const a = outline[edge],
    b = outline[(edge + 1) % outline.length];
  const levels = level === 'master' ? 59 : level === 'district' ? 28 : 8;
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const columns =
    level === 'master'
      ? Math.max(1, Math.round(span / (2 * PANE)))
      : level === 'district'
        ? Math.ceil(span / 6.5)
        : Math.ceil(span / 27);
  const tone = faceTones[edge];
  face(
    out,
    'stone',
    [
      mix(a, b, 1, -0.8, 0.963),
      mix(a, b, 0, -0.8, 0.963),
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
  if (level === 'master') joints(out, a, b, span, levels);
  // The roof lies behind a parapet of glass.
  face(
    out,
    'trim',
    [mix(a, b, 0, ROOF, 0.985), mix(a, b, 1, ROOF, 0.985), mix(a, b, 1, 241, 0.985), mix(a, b, 0, 241, 0.985)],
    dark,
  );
  face(
    out,
    'trim',
    [mix(a, b, 1, 241), mix(a, b, 0, 241), mix(a, b, 0, 241, 0.985), mix(a, b, 1, 241, 0.985)],
    dark,
  );
  tri(out, 'roof', [[0, ROOF, 0], mix(a, b, 1, ROOF, 0.985), mix(a, b, 0, ROOF, 0.985)], [0.41, 0.46, 0.47]);
}
// Mapped metal canopy over the public Clarendon entrance. Its underside stays open.
const canopyOutline = [
  [-34.0957, -2.2976],
  [-14.5645, 36.9659],
  [-6.5991, 33.0061],
  [-26.2042, -6.0495],
];
const canopyColumns = [
  [-30.5707, 3.9846],
  [-24.3207, 16.5489],
  [-17.8754, 29.5058],
];

function westCanopy(out, level) {
  const ring = (height) => canopyOutline.map(([x, z]) => [x, height, z]);
  const pewter = [0.65, 0.68, 0.68];
  loft(out, 'trim', [ring(4.72), ring(5.0)], pewter);
  if (level === 'skyline') return;
  for (const [x, z] of canopyColumns)
    box(out, 'trim', [x - 0.18, -0.38, z - 0.18], [x + 0.18, 4.73, z + 0.18], dark);
}

function streetEntrance(out) {
  const a = outline[5];
  const b = outline[6];
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const span = Math.hypot(dx, dz);
  const center = (15.6 - a[1]) / dz;
  const point = (offset, height, relief) => {
    const [x, y, z] = mix(a, b, center + offset / span, height, 0.963);
    return [x + (dz * relief) / span, y, z - (dx * relief) / span];
  };
  face(
    out,
    'trim',
    [
      point(3.5, 0.65, 0.045),
      point(-3.5, 0.65, 0.045),
      point(-3.5, 4.03, 0.045),
      point(3.5, 4.03, 0.045),
    ],
    dark,
  );
  for (let index = 0; index < 5; index++) {
    const left = -3.36 + 1.344 * index;
    const right = left + 1.275;
    face(
      out,
      'glass',
      [
        point(right, 0.77, 0.065),
        point(left, 0.77, 0.065),
        point(left, 3.9, 0.065),
        point(right, 3.9, 0.065),
      ],
      index === 2 ? [0.42, 0.52, 0.57] : [0.29, 0.4, 0.46],
    );
  }
}

function clarendon(out, level) {
  for (let i = 0; i < outline.length; i++) section(out, i, level);
  westCanopy(out, level);
  if (level !== 'skyline') streetEntrance(out);
}
export const buildMaster = (out) => clarendon(out, 'master');
export const buildDistrict = (out) => clarendon(out, 'district');
export const buildSkyline = (out) => clarendon(out, 'skyline');
