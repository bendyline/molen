/** Original landscaped podium and four-tower Zorlu Center model. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  tile: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.28 },
  planted: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Green podium landscape',
    roughness: 0.95,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque tower glazing',
    roughness: 0.36,
    metallic: 0.21,
  },
};
const greens = ['728366', '7c936c', '829671', '6c8064', '8b9a70'].map(rgb);
const light = rgb('c1c1b5');
const pale = rgb('d6d4c8');
const gray = rgb('9b9e94');
const shade = rgb('54676c');
const roof = rgb('8a8d83');
const panel = ['63818a', '72949b', '557582', '79979e', '5e7782'].map(rgb);

function quad(out, slot, verts, color) {
  for (const ids of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const pts = ids.map((i) => verts[i]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      pts,
      normalFor(...pts),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}

const outer = [
  [0, 112],
  [68, 101],
  [113, 67],
  [128, 6],
  [116, -54],
  [75, -93],
  [3, -103],
  [-69, -92],
  [-113, -63],
  [-129, -7],
  [-108, 56],
  [-64, 96],
];
function square(out, detail) {
  const platform = outer.map(([x, z], i) => [
    x,
    [10.6, 9.93, 3.5, 8.21, 15.48, 16.32, 12.9, 15.47, 12.9, 6.8, 8.1, 13.2][i],
    z,
  ]);
  const slope = outer.map(([x, z], i) => [
    x * 0.79,
    [14.21, 12.66, 8.5, 11.3, 18.66, 19.65, 16.88, 17.84, 13.66, 11.46, 14.76, 16.79][i],
    z * 0.79,
  ]);
  const inside = outer.map(([x, z], i) => [
    x * 0.44,
    [5.9, 6.06, 3.3, 6.1, 8.9, 10.42, 9.85, 10.46, 9.35, 7.81, 7.23, 8.78][i],
    z * 0.47,
  ]);
  const base = outer.map(([x, z]) => [x, -0.55, z]);
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    quad(out, 'wall', [base[i], base[j], platform[j], platform[i]], gray);
    if (detail && (i === 0 || i === 1 || i === 3 || i === 10 || i === 11)) {
      const point = (t, y) => [
        1.0019 * (base[i][0] * (1 - t) + base[j][0] * t),
        y,
        1.0019 * (base[i][2] * (1 - t) + base[j][2] * t),
      ];
      const level = Math.min(6.7, platform[i][1] - 0.45, platform[j][1] - 0.45);
      if (level > 3) {
        quad(
          out,
          'glass',
          [point(0.08, 1.08), point(0.92, 1.08), point(0.92, level), point(0.08, level)],
          shade,
        );
        if (detail >= 2)
          for (const divider of [0.12, 0.27, 0.44, 0.61, 0.79, 0.9])
            beam(out, 'frame', point(divider, 0.98), point(divider, level), 0.18, 0.19, gray);
      }
    }

    quad(
      out,
      'planted',
      [platform[i], platform[j], slope[j], slope[i]],
      greens[(i + 1) % greens.length],
    );
    quad(
      out,
      i % 4 === 0 ? 'tile' : 'planted',
      [slope[i], slope[j], inside[j], inside[i]],
      i % 4 === 0 ? light : greens[i % greens.length],
    );
    const p = [inside[i][0], 2.0, inside[i][2]];
    const q = [inside[j][0], 2.0, inside[j][2]];
    quad(out, 'wall', [q, p, inside[i], inside[j]], light);
    if (detail) {
      const top = inside[i],
        next = inside[j];
      beam(
        out,
        'frame',
        [top[0], top[1] + 0.18, top[2]],
        [next[0], next[1] + 0.18, next[2]],
        0.16,
        0.15,
        gray,
      );
    }
  }
  const inner = inside.map(([x, , z]) => [x, 2.01, z]);
  out.addConvexPolygon('wall', 'palette:#ffffff', inner, [0, 1, 0], ([x, , z]) => [x, z], pale);
  const steps = [3, 5, 8, 11][detail];
  for (let i = 0; i < steps; i++) {
    const t = (i + 1) / steps;
    box(
      out,
      'wall',
      [-28 + i * 0.25, 1.9, 21],
      [29 - i * 0.2, 2.04 + 5.2 * t, 46.4 - i * 1.79],
      i % 3 ? pale : light,
    );
  }
  for (const side of [-1, 1]) {
    const x = side * 38.55;
    box(out, 'glass', [x - 0.09, 2.14, -22.1], [x + 0.12, 9.42, 19.6], shade);
    if (detail)
      for (let i = 0; i < (detail === 3 ? 10 : 6); i++) {
        const z = -21 + (39 * i) / (detail === 3 ? 9 : 5);
        beam(out, 'frame', [x + side * 0.12, 2.2, z], [x + side * 0.12, 8.69, z], 0.2, 0.15, gray);
      }
  }
}

function tower(out, detail, x, z, w, d, chamfer, tint) {
  const ring = (y, add = 0) => chamferedRectangle(x, y, z, w + add, d + add, chamfer);
  loft(out, 'wall', [ring(4.1, 1.6), ring(13.02, 1.6)], light);
  loft(out, 'glass', [ring(11.2), ring(99.49)], panel[tint]);
  loft(out, 'glass', [ring(99.46, -2.7), ring(104.31, -2.7)], shade);
  loft(out, 'tile', [ring(104.24, -1.7), ring(107, -1.7)], roof);
  if (!detail) return;
  const floors = [0, 9, 16, 23][detail];
  const bays = [0, 3, 4, 5][detail];
  for (const side of [-1, 1]) {
    for (let i = 0; i < bays; i++) {
      const u = i / (bays - 1);
      const a = x + (u - 0.5) * w * 0.76;
      const b = z + (u - 0.5) * d * 0.74;
      const tint = i === 0 || i === bays - 1 ? pale : gray;
      beam(
        out,
        'frame',
        [a, 12, z + side * (d / 2 + 0.12)],
        [a, 100, z + side * (d / 2 + 0.12)],
        0.21,
        0.21,
        tint,
      );
      beam(
        out,
        'frame',
        [x + side * (w / 2 + 0.12), 12, b],
        [x + side * (w / 2 + 0.12), 100, b],
        0.21,
        0.21,
        tint,
      );
    }
    for (let i = 0; i < floors; i++) {
      const y = 14 + (82 * i) / floors;
      beam(
        out,
        'frame',
        [x - w * 0.43, y, z + side * (d / 2 + 0.09)],
        [x + w * 0.43, y, z + side * (d / 2 + 0.09)],
        0.15,
        0.12,
        gray,
      );
      beam(
        out,
        'frame',
        [x + side * (w / 2 + 0.09), y, z - d * 0.41],
        [x + side * (w / 2 + 0.09), y, z + d * 0.41],
        0.15,
        0.12,
        gray,
      );
    }
  }
}

function buildZorlu(out, detail) {
  square(out, detail);
  tower(out, detail, 0, 44.2, 39.6, 32.0, 2.9, 2);
  tower(out, detail, -70.4, 6.9, 33.2, 29.8, 3.3, 0);
  tower(out, detail, 55.5, -28.1, 35.5, 30.8, 2.7, 1);
  tower(out, detail, -26.3, -55.6, 34.7, 32.4, 3.1, 3);
}
export const buildSkyline = (out) => buildZorlu(out, 0);
export const buildDistrict = (out) => buildZorlu(out, 1);
export const buildStreet = (out) => buildZorlu(out, 2);
export const buildCloseup = (out) => buildZorlu(out, 3);
