import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  body: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  brick: { graph: 'brick', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.79, metallic: 0.19 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.35, metallic: 0.15 },
};
const gray = [0.69, 0.68, 0.62];
const pale = [0.88, 0.85, 0.77];
const white = [0.91, 0.89, 0.82];
const warm = [0.72, 0.52, 0.37];
const tinted = [0.28, 0.39, 0.43];
const trim = [0.47, 0.52, 0.51];
const footprint = [
  [-44.51, -3.72],
  [-34.24, -7.97],
  [-36.68, -16.16],
  [-34.64, -16.78],
  [-34.88, -21.33],
  [-16.02, -22.4],
  [-0.67, -22.29],
  [6.69, -20.93],
  [21.66, -19.07],
  [39.47, -21.33],
  [44.51, 2.31],
  [24.29, 6.64],
  [12.37, 12.93],
  [4.66, 15.13],
  [-6.68, 18.47],
  [-25.5, 22.4],
  [-26.53, 19.09],
  [-29.21, 18.85],
  [-31.45, 8.27],
  [-42.09, 6.74],
];

function face(out, slot, p, shade) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), shade);
}

function bottom(out, detail) {
  const area = footprint.reduce((sum, a, i) => {
    const b = footprint[(i + 1) % footprint.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0);
  const ring = area > 0 ? [...footprint].reverse() : footprint;
  const w = (p, y) => [p[0], y, p[1]];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    face(out, 'plinth', [w(a, 0), w(b, 0), w(b, 2.32), w(a, 2.32)], gray);
    const front = Math.min(a[1], b[1]) > 1 && Math.max(a[0], b[0]) < 31;
    const wall = front ? 'glass' : 'brick';
    face(out, wall, [w(a, 2.32), w(b, 2.32), w(b, 9.1), w(a, 9.1)], front ? tinted : warm);
    if (front && detail > 0) {
      const count = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / (detail === 2 ? 2.44 : 4.98));
      for (let j = 0; j < count; j++) {
        const t = j / count;
        const x = a[0] + (b[0] - a[0]) * t,
          z = a[1] + (b[1] - a[1]) * t;
        beam(out, 'trim', [x, 2.31, z], [x, 9.1, z], 0.12, 0.14, trim);
      }
      face(
        out,
        'trim',
        [
          w([a[0], a[1] + 0.027], 5.78),
          w([b[0], b[1] + 0.027], 5.78),
          w([b[0], b[1] + 0.027], 5.91),
          w([a[0], a[1] + 0.027], 5.91),
        ],
        trim,
      );
    }
    face(out, 'body', [w(a, 9.1), w(b, 9.1), w(b, 10.92), w(a, 10.92)], pale);
  }
  const idx = earcut(ring.flat(), [], 2);
  for (const y of [0, 10.92]) {
    for (let i = 0; i < idx.length; i += 3) {
      const pts = idx.slice(i, i + 3).map((ind) => w(ring[ind], y));
      if (normalFor(...pts)[1] > 0 !== y > 0) pts.reverse();
      out.addTriangle(
        'plinth',
        'palette:#ffffff',
        pts,
        [0, y > 0 ? 1 : -1, 0],
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        gray,
      );
    }
  }
}

function shell(out, detail, x0, x1, width, edge, high, edging) {
  const cols = [7, 13, 24][detail];
  const rows = [4, 8, 12][detail];
  const patch = (a, b, down = 0) => {
    const x = x0 + (x1 - x0) * a;
    const edgeZ = 9.45 - 5.37 * a + width * (b - 0.5);
    const y =
      edge +
      (high - edge) * Math.sin(Math.PI * b) * (0.86 + 0.13 * Math.cos(a * Math.PI)) +
      1.7 * Math.sin((a + 0.13) * Math.PI) -
      down;
    return [x, y, edgeZ];
  };
  for (let i = 0; i < cols; i++) {
    const p = i / cols,
      q = (i + 1) / cols;
    for (let j = 0; j < rows; j++) {
      const r = j / rows,
        s = (j + 1) / rows;
      const up = [patch(p, r), patch(p, s), patch(q, s), patch(q, r)];
      face(out, 'roof', up, edging && j % 3 === 0 ? white : pale);
    }
    for (const b of [0, 1]) {
      const a = patch(p, b),
        c = patch(q, b);
      const ps = [a, c, patch(q, b, 0.73), patch(p, b, 0.73)];
      if (b === 0) ps.reverse();
      face(out, 'trim', ps, edge > 13.5 ? trim : gray);
      const canopyLeft = patch(p, b, 0.73);
      const canopyRight = patch(q, b, 0.73);
      const clerestory = [
        [canopyLeft[0], 10.91, canopyLeft[2]],
        [canopyRight[0], 10.91, canopyRight[2]],
        canopyRight,
        canopyLeft,
      ];
      if (b === 0) clerestory.reverse();
      face(out, b === 1 ? 'glass' : 'body', clerestory, b === 1 ? tinted : pale);
      if (detail > 0 && i % 2 === 0 && b === 1) {
        const upper = patch(p, b, 0.52);
        beam(out, 'trim', [upper[0], 10.86, upper[2] - 0.32], upper, 0.16, 0.22, trim);
      }
    }
  }
  for (const t of [0, 1]) {
    for (let j = 0; j < rows; j++) {
      const a = patch(t, j / rows),
        b = patch(t, (j + 1) / rows);
      const side = [a, b, [b[0], 10.91, b[2]], [a[0], 10.91, a[2]]];
      face(out, 'body', t > 0 ? side : side.reverse(), pale);
    }
  }
}

function performanceHall(out, detail) {
  bottom(out, detail);
  shell(out, detail, -29.15, 37.81, 31.58, 13.2, 21.6, true);
  shell(out, detail, -36.1, 20.37, 19.32, 12.35, 16.34, false);
  box(out, 'plinth', [-34.7, 0, 18.61], [-12.2, 0.7, 23.07], gray);
  box(out, 'plinth', [-34.1, 0.7, 18.61], [-12.57, 1.22, 22.41], gray);
  box(out, 'trim', [-37.3, 7.87, 17.1], [-14.11, 8.21, 23.12], trim);
  for (const x of [-36.9, -15]) {
    box(
      out,
      'trim',
      [x - 0.16, 0, x === -15 ? 22.48 : 20.75],
      [x + 0.16, 7.9, x === -15 ? 22.79 : 21.06],
      trim,
    );
  }
}

export const buildSkyline = (out) => performanceHall(out, 0);
export const buildDistrict = (out) => performanceHall(out, 1);
export const buildMaster = (out) => performanceHall(out, 2);
