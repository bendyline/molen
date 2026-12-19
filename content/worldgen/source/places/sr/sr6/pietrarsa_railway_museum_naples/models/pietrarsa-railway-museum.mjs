/** Pietrarsa's ochre locomotive workshops, exhibition yards and Bay of Naples retaining edge. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ochre: { graph: 'plaster_lime', slot: 'wall', roughness: 0.82, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.86, metallic: 0 },
  seawall: { graph: 'stone_basalt', slot: 'foundation', roughness: 0.91, metallic: 0 },
  paving: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  tile: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.85, metallic: 0 },
  timber: { graph: 'wood_painted_lap', slot: 'door', roughness: 0.8, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'historic industrial glazing',
    slot: 'window',
    roughness: 0.4,
    metallic: 0.04,
  },
};
const cream = [0.72, 0.64, 0.44];
const pale = [0.76, 0.72, 0.56];
const roofs = [0.56, 0.31, 0.21];
const coping = [0.58, 0.56, 0.43];
const sea = [0.36, 0.36, 0.32];
const yard = [0.57, 0.54, 0.48];
const glass = [0.22, 0.27, 0.28];
const doors = [0.31, 0.3, 0.22];
const ref = 'palette:#ffffff';
const grade = 2.65;
function boxAt(out, slot, x0, y0, z0, x1, y1, z1, tint) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}
function face(out, slot, pts, tint) {
  quad(out, slot, pts, normalFor(...pts.slice(0, 3)), tint);
}
function tri(out, slot, pts, tint) {
  out.addTriangle(
    slot,
    ref,
    pts,
    normalFor(...pts),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    tint,
  );
}
function retaining(out) {
  const land = [
    [-115, -57],
    [104, -57],
    [121, -42],
    [123, 32],
    [105, 52],
    [55, 64],
    [-68, 62],
    [-105, 47],
    [-115, 31],
  ];
  // The quay's plan runs clockwise seen from above; a loft wants its rings the other way round.
  const ring = (key, offset) => land.map(([x, z]) => [x * offset, key, z * offset]).reverse();
  loft(out, 'seawall', [ring(0, 1), ring(2.3, 1), ring(grade, 1)], sea, { cap: false });
  loft(out, 'paving', [ring(2.3, 0.992), ring(grade, 0.998)], yard);
  for (let i = 3; i < 8; i++) {
    const a = land[i],
      b = land[i + 1];
    const n0 = [a[0], grade, a[1]],
      n1 = [b[0], grade, b[1]];
    const low = 0.988;
    face(
      out,
      'stone',
      [n0, n1, [b[0] * low, grade + 0.4, b[1] * low], [a[0] * low, grade + 0.4, a[1] * low]],
      coping,
    );
  }
}

function arched(out, place, y, wide, height, faces, slot, tint, flip = false) {
  const r = wide / 2;
  const head = y + height - r;
  const body = [place(-r, y), place(r, y), place(r, head), place(-r, head)];
  face(out, slot, flip ? [...body].reverse() : body, tint);
  for (let i = 0; i < faces; i++) {
    const a = (Math.PI * i) / faces,
      b = (Math.PI * (i + 1)) / faces;
    const arc = (t) => place(r * Math.cos(t), head + r * Math.sin(t));
    const p = [place(0, head), arc(a), arc(b)];
    tri(out, slot, flip ? [...p].reverse() : p, tint);
  }
}
function roof(out, x0, z0, x1, z1, y, top) {
  const x = (x1 + x0) / 2;
  const e = 0.34;
  const a = [x0 - e, y, z0 - e],
    b = [x0 - e, y, z1 + e],
    c = [x, top, z1 + e],
    d = [x, top, z0 - e];
  const f = [x1 + e, y, z0 - e],
    g = [x1 + e, y, z1 + e];
  face(out, 'tile', [a, b, c, d], roofs);
  face(out, 'tile', [d, c, g, f], roofs);
  tri(
    out,
    'ochre',
    [
      [x0, y, z0],
      [x, top - 0.13, z0],
      [x1, y, z0],
    ],
    cream,
  );
  tri(
    out,
    'ochre',
    [
      [x1, y, z1],
      [x, top - 0.13, z1],
      [x0, y, z1],
    ],
    cream,
  );
}
function hall(out, level, [x0, z0, x1, z1], wallHeight, rise, primary = false) {
  const bottom = grade,
    y = bottom + wallHeight;
  boxAt(out, 'stone', x0, bottom, z0, x1, bottom + 0.45, z1, coping);
  boxAt(out, 'ochre', x0, bottom + 0.45, z0, x1, y, z1, cream);
  boxAt(out, 'stone', x0 - 0.09, y - 0.53, z0 - 0.09, x1 + 0.09, y - 0.26, z1 + 0.09, pale);
  roof(out, x0, z0, x1, z1, y, y + rise);
  const steps = level === 'master' ? 7 : level === 'district' ? 4 : 3;
  const windows =
    level === 'master' ? Math.max(4, Math.round((z1 - z0) / 5.25)) : level === 'district' ? 4 : 2;
  for (const [x, flip] of [
    [x0 - 0.026, false],
    [x1 + 0.026, true],
  ]) {
    for (let i = 1; i <= windows; i++) {
      const mid = z0 + ((z1 - z0) * i) / (windows + 1);
      arched(out, (u, h) => [x, h, mid + u], bottom + 1.7, 1.58, 2.4, steps, 'glass', glass, flip);
    }
  }
  const xmid = (x1 + x0) / 2;
  const count = primary ? 3 : 1;
  for (let i = 1; i <= count; i++) {
    const x = x0 + ((x1 - x0) * i) / (count + 1);
    arched(
      out,
      (u, h) => [x + u, h, z1 + 0.035],
      bottom + 0.12,
      primary ? 3.2 : 2.72,
      4.15,
      steps,
      'timber',
      doors,
    );
  }
  if (level !== 'skyline') {
    arched(out, (u, h) => [xmid + u, h, z1 + 0.037], y + 0.18, 2.19, 1.16, steps, 'glass', glass);
    for (const x of [x0 + 0.5, x1 - 0.5])
      boxAt(out, 'stone', x - 0.15, bottom, z1, x + 0.15, y, z1 + 0.13, pale);
  }
}
function build(out, level) {
  retaining(out);
  hall(out, level, [-92, -42, -64, 36], 8.6, 4.6, true);
  hall(out, level, [-63, -43, -34, 33], 8.7, 4.7, true);
  hall(out, level, [-33, -46, -8, 30], 8.1, 4.3);
  hall(out, level, [-3, -52, 23, -12], 7.5, 4.1);
  hall(out, level, [24, -52, 53, -9], 7.3, 3.7);
  hall(out, level, [55, -47, 80, -7], 6.8, 3.3);
  hall(out, level, [85, -42, 109, 18], 8.1, 4.3);
  boxAt(out, 'ochre', -96, grade, 38, -73, grade + 4.7, 49, cream);
  boxAt(out, 'tile', -96.2, grade + 4.54, 37.8, -72.8, grade + 4.82, 49.2, roofs);
  if (level === 'skyline') return;
  for (const z of [5, 9.4, 13.8]) {
    boxAt(out, 'seawall', -4, grade, z, 96, grade + 0.08, z + 0.12, sea);
    boxAt(out, 'seawall', -4, grade, z + 1.32, 96, grade + 0.08, z + 1.44, sea);
  }
  for (const x of [51, 68, 88]) {
    boxAt(out, 'stone', x, grade, 38, x + 2.15, grade + 0.75, 40.35, coping);
  }
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
