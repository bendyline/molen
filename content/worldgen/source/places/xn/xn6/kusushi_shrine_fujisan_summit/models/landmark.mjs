import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../shrine-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98 },
  cut: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.87 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.96 },
  painted: { slot: 'trim', graph: 'metal_painted', roughness: 0.92 },
  pane: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.46 },
  lettering: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.93 },
};

const { axis, front, sections } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xy = ([u, v]) => [P(u, 0, v)[0], P(u, 0, v)[2]];
const F = { P: (u, y, v) => P(-u, y, v) };
const box = (out, slot, u, U, y, Y, v, V, color) => fbox(out, slot, F, -U, -u, y, Y, v, V, color);
const basalt = ['646368', '57565a', '5e5b59', '665b56', '766765', '5c5957'].map(rgb);
const roof = ['899398', '9ca5aa', '859198', 'a6acaa'].map(rgb);
const crest = rgb('abaeaa');
const concrete = rgb('8b9291');
const pale = rgb('bdc0b8');
const door = rgb('73645e');
const frame = rgb('92766c');
const metalDoor = rgb('7b8584');
const glass = rgb('74838c');
const rust = rgb('906452');
const signPaint = rgb('30312b');
const foot = -3.56;
const sill = -0.87;

function roofY(s, [u, v]) {
  const vMax = Math.max(...s.roofs.flat().map((q) => Math.abs(q[1] - s.mid)));
  return s.eave + s.step * (u - s.u[0]) + s.pitch * (vMax - Math.abs(v - s.mid));
}

/**
 * The outline with a corner wherever it passes under the ridge, so an end wall rises to its gable.
 * Each corner also names the wall that starts there: both halves of an end wall look alike.
 */
function underRidge(s, ring) {
  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length],
      t = (s.mid - a[1]) / (b[1] - a[1]);
    return t > 0.001 && t < 0.999 ? [[...a, i], [a[0] + (b[0] - a[0]) * t, s.mid, i]] : [[...a, i]];
  });
}

function cap(out, slot, polygon, height, color) {
  const indices = earcut(polygon.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const ring = Array.from(indices.slice(i, i + 3), (index) => polygon[index]);
    const [a, b, c] = ring.map((q) => P(q[0], height(q), q[1]));
    const det = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (Math.abs(det) < 1e-6) continue;
    tri(out, slot, a, ...(det > 0 ? [b, c] : [c, b]), color);
  }
}

function shell(out, s, detail) {
  for (const ring of s.walls) {
    const level = s.id === 'south-range' ? sill - 0.47 : sill - 0.16;
    extrude(out, 'rubble', ring.map(xy), foot, level, basalt[0], { top: false });
  }
  for (const perimeter of s.walls) {
    const signed = perimeter.reduce((t, p, i) => {
      const q = perimeter[(i + 1) % perimeter.length];
      return t + p[0] * q[1] - q[0] * p[1];
    }, 0);
    const ring = underRidge(s, signed > 0 ? perimeter : perimeter.toReversed());
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.001) continue;
      const y = s.id === 'south-range' ? sill - 0.48 : sill - 0.18;
      const frontWall = Math.abs(a[1] - 5.28) < 0.001 && Math.abs(b[1] - 5.28) < 0.001;
      const normal = (d, v) => P(d[0], v, d[1]);
      quad4(
        out,
        frontWall ? 'painted' : 'rubble',
        normal(a, y),
        normal(b, y),
        normal(b, roofY(s, b) - 0.003),
        normal(a, roofY(s, a) - 0.003),
        frontWall ? concrete : basalt[a[2] % 6],
      );
    }
  }
  for (const [i, ring] of s.roofs.entries())
    cap(out, 'zinc', ring, (q) => roofY(s, q), roof[i % 4]);
  if (detail < 1) return;
  for (const outline of s.footing) {
    const ring = underRidge(s, outline);
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (len < 0.25) continue;
      beam(
        out,
        'painted',
        P(a[0], roofY(s, a) - 0.091, a[1]),
        P(b[0], roofY(s, b) - 0.091, b[1]),
        0.13,
        0.075,
        a[2] % 6 === 2 ? rust : concrete,
      );
    }
  }
}

function gable(out, detail) {
  const u = 2.35,
    lo = -0.98,
    hi = 5.69,
    y = 1.17,
    rise = 2.74,
    v = 5.47,
    back = 1.18;
  const left = P(lo, y, v),
    right = P(hi, y, v),
    crown = P(u, rise, v);
  tri(out, 'painted', left, crown, right, concrete);
  // Over the main roof the porch gable ends as it begins, in an upright face.
  tri(out, 'painted', P(lo, 1.8, back), P(hi, 1.8, back), P(u, 2.52, back), concrete);
  quad4(out, 'zinc', left, P(lo, 1.8, back), P(u, 2.52, back), crown, roof[1]);
  quad4(out, 'zinc', crown, P(u, 2.52, back), P(hi, 1.8, back), right, roof[0]);
  const fascia = (a, b, tint) =>
    quad4(out, 'painted', a, b, [b[0], b[1] - 0.155, b[2]], [a[0], a[1] - 0.155, a[2]], tint);
  fascia(crown, left, roof[1]);
  fascia(right, crown, roof[2]);
  if (detail < 2) return;
  sphere(out, 'cut', P(u, 2.749, 5.49), [0.28, 0.21, 0.14], crest, 8, 4);
  for (const off of [-1, 1])
    beam(out, 'painted', P(u, 2.66, 5.505), P(u + off * 0.4, 2.39, 5.505), 0.08, 0.035, rust);
}

function entrance(out, detail) {
  box(out, 'rubble', -1.8, 6.66, sill - 1.06, sill - 0.3, 5.3, 6.05, basalt[1]);
  box(out, 'cut', -1.8, 6.66, sill - 0.31, sill - 0.13, 5.3, 5.84, basalt[5]);
  box(out, 'cut', -1.8, 6.66, sill - 0.48, sill - 0.28, 5.78, 6.06, basalt[3]);
  box(out, 'timber', 0.2, 4.81, sill - 0.027, 0.85, 5.28, 5.34, frame);
  box(out, 'pane', 0.39, 4.6, sill + 0.09, 0.69, 5.34, 5.36, glass);
  box(out, 'timber', 0.39, 4.6, sill + 0.08, -0.61, 5.36, 5.375, metalDoor);
  box(out, 'rubble', -1.89, -1.44, sill - 0.13, 1.14, 5.3, 5.6, basalt[0]);
  box(out, 'rubble', 5.54, 5.92, sill - 0.13, 1.14, 5.3, 5.65, basalt[1]);
  const stalls = [
    [-1.38, -0.27],
    [5.97, 6.89],
  ];
  for (const [lo, hi] of stalls) {
    box(out, 'painted', lo, hi, -1.08, 0.6, 5.28, 5.325, metalDoor);
    box(out, 'pane', lo + 0.08, hi - 0.08, -0.18, 0.47, 5.324, 5.355, glass);
  }
  const plaque = [1.07, 3.61, 1.47, 1.85, 6.02, 6.19];
  box(out, 'cut', ...plaque, pale);
  if (detail > 0) {
    for (const u of [0.39, 1.41, 2.49, 3.55, 4.6])
      box(out, 'timber', u - 0.024, u + 0.024, sill + 0.08, 0.7, 5.36, 5.401, door);
    for (const y of [sill + 0.1, -0.62, -0.13, 0.3, 0.68])
      box(out, 'timber', 0.39, 4.6, y - 0.021, y + 0.021, 5.364, 5.413, door);
    for (const u of [-0.55, 5.29]) {
      box(out, 'cut', u - 0.33, u + 0.33, sill - 0.134, sill + 0.524, 5.36, 5.83, pale);
      sphere(out, 'cut', P(u, sill + 0.79, 5.7), [0.29, 0.34, 0.22], pale, detail > 1 ? 8 : 6, 4);
      sphere(
        out,
        'cut',
        P(u + 0.017, sill + 1.07, 5.79),
        [0.18, 0.18, 0.18],
        crest,
        detail > 1 ? 8 : 6,
        4,
      );
      if (detail > 1)
        for (const off of [-1, 1])
          sphere(out, 'cut', P(u + off * 0.12, sill + 0.69, 5.88), [0.078, 0.11, 0.13], pale, 6, 3);
    }
  }
  if (detail < 2) return;
  // Stroke geometry is small, with the historical sign read right to left.
  const kanji = [
    [
      [0.1, 0.85, 0.9, 0.85],
      [0.28, 0.67, 0.74, 0.67],
      [0.23, 0.52, 0.78, 0.52],
      [0.23, 0.52, 0.23, 0.16],
      [0.78, 0.52, 0.78, 0.16],
      [0.23, 0.17, 0.78, 0.17],
      [0.5, 0.53, 0.5, 0.17],
      [0.24, 0.35, 0.78, 0.35],
    ],
    [
      [0.1, 0.67, 0.9, 0.67],
      [0.29, 0.67, 0.29, 0.34],
      [0.31, 0.85, 0.71, 0.85],
      [0.58, 0.85, 0.57, 0.21],
      [0.17, 0.23, 0.88, 0.23],
    ],
    [
      [0.17, 0.57, 0.17, 0.14],
      [0.51, 0.82, 0.51, 0.14],
      [0.82, 0.57, 0.82, 0.12],
      [0.17, 0.13, 0.83, 0.13],
    ],
    [
      [0.08, 0.69, 0.48, 0.69],
      [0.28, 0.68, 0.28, 0.22],
      [0.58, 0.8, 0.88, 0.8],
      [0.63, 0.67, 0.63, 0.36],
      [0.87, 0.67, 0.87, 0.37],
      [0.63, 0.67, 0.88, 0.67],
      [0.62, 0.35, 0.88, 0.35],
      [0.68, 0.3, 0.53, 0.09],
      [0.82, 0.31, 0.95, 0.13],
    ],
    [
      [0.47, 0.85, 0.48, 0.16],
      [0.47, 0.6, 0.82, 0.6],
      [0.1, 0.16, 0.89, 0.16],
    ],
    [
      [0.12, 0.15, 0.86, 0.15],
      [0.47, 0.75, 0.35, 0.52],
      [0.2, 0.53, 0.81, 0.53],
      [0.24, 0.52, 0.24, 0.23],
      [0.76, 0.51, 0.76, 0.23],
      [0.22, 0.33, 0.78, 0.33],
      [0.3, 0.53, 0.62, 0.27],
      [0.63, 0.53, 0.41, 0.29],
    ],
    [
      [0.48, 0.91, 0.52, 0.81],
      [0.13, 0.72, 0.85, 0.72],
      [0.13, 0.72, 0.13, 0.58],
      [0.85, 0.72, 0.85, 0.59],
      [0.32, 0.58, 0.72, 0.58],
      [0.3, 0.43, 0.74, 0.43],
      [0.3, 0.58, 0.3, 0.42],
      [0.72, 0.57, 0.72, 0.42],
      [0.38, 0.41, 0.33, 0.32],
      [0.24, 0.31, 0.78, 0.31],
      [0.24, 0.31, 0.24, 0.13],
      [0.78, 0.31, 0.78, 0.13],
      [0.24, 0.13, 0.78, 0.13],
    ],
  ];
  for (const [i, glyph] of kanji.entries()) {
    const u = 1.16 + i * 0.341;
    for (const [a, b, c, d] of glyph)
      beam(
        out,
        'lettering',
        P(u + a * 0.28, 1.51 + b * 0.285, 6.198),
        P(u + c * 0.28, 1.51 + d * 0.285, 6.198),
        0.014,
        0.009,
        signPaint,
      );
  }
}

function rockDetail(out, detail) {
  if (detail < 1) return;
  // Photographed stones pin the sheet metal at the east eave. Stay inside the mapped roof.
  const n = [0, 22, 42, 58][detail];
  for (let i = 0; i < n; i++) {
    const u = -1.9 + (8.67 * (i + 0.5)) / n;
    const seed = ((i * 61) % 31) / 31;
    const r = 0.087 + 0.068 * seed;
    const v = 6.17 - 0.18 * seed;
    sphere(
      out,
      'rubble',
      P(u, roofY(sections[1], [u, v]) + 0.032 * seed, v),
      [r, 0.053 + 0.045 * seed, r * 0.79],
      basalt[i % 6],
      detail === 3 ? 7 : 5,
      3,
    );
  }
  if (detail < 2) return;
  for (const [column, center] of [-1.67, 5.75].entries())
    for (let row = 0; row < 10; row++) {
      const y = sill - 0.275 + row * 0.247;
      for (const [i, offset] of [-0.14, 0.14].entries()) {
        const u = center + offset + (row % 2 ? -0.026 : 0.025);
        const v = 5.58 + (row % 3) * 0.021 + (i === 1 ? 0.038 : 0);
        sphere(
          out,
          'rubble',
          P(u, y, v),
          [0.196, 0.155, 0.174],
          basalt[(row + i + column * 2) % 6],
          detail === 3 ? 7 : 6,
          3,
        );
      }
    }
  for (const u of [-1.25, 0.13, 4.9, 6.74]) {
    box(out, 'painted', u - 0.064, u + 0.064, 1.0, 1.09, 5.32, 5.48, rust);
    box(out, 'cut', u - 0.034, u + 0.034, 0.98, 1.028, 5.445, 5.5, rgb('beac8d'));
  }
}

function build(out, detail) {
  for (const s of sections) shell(out, s, detail);
  gable(out, detail);
  entrance(out, detail);
  rockDetail(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -4 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4 });
export const buildMaster = buildCloseup;
