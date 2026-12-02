/** Mohammadia's monumental prayer hall, courtyards, calla columns and minaret. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.81, metallic: 0 },
  paving: { graph: 'stone_travertine', slot: 'foundation', roughness: 0.86, metallic: 0 },
  screen: { graph: 'metal_perforated_square', slot: 'trim', roughness: 0.63, metallic: 0.15 },
  dome: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.69, metallic: 0.12 },
  relief: { graph: 'stone_ashlar', slot: 'trim', roughness: 0.81, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed prayer hall and minaret glazing',
    slot: 'window',
    roughness: 0.33,
    metallic: 0.07,
  },
};
const limestone = [0.79, 0.76, 0.67];
const ivory = [0.85, 0.83, 0.75];
const paving = [0.67, 0.63, 0.55];
const roof = [0.7, 0.71, 0.67];
const screen = [0.61, 0.61, 0.55];
const glazing = [0.36, 0.43, 0.42];
const shadow = [0.54, 0.55, 0.49];

function block(out, slot, x0, y0, z0, x1, y1, z1, tint) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}
function square(x, z, y, w) {
  return [
    [x - w, y, z - w],
    [x + w, y, z - w],
    [x + w, y, z + w],
    [x - w, y, z + w],
  ];
}
function face(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}
function column(out, x, z, h, level) {
  const sq = (y, w) => square(x, z, y, w);
  const rings =
    level === 'skyline'
      ? [sq(1.05, 1.18), sq(h - 3, 1.05), sq(h, 2.49)]
      : [sq(1.05, 1.23), sq(1.69, 1.15), sq(h - 5, 1.02), sq(h - 2.43, 1.39), sq(h, 2.49)];
  loft(out, 'limestone', rings, ivory);
}
function minaret(out, level) {
  const x = -9,
    z = -64;
  block(out, 'paving', x - 15.4, 0, z - 15.4, x + 15.4, 1.85, z + 15.4, paving);
  const sq = (y, w) => square(x, z, y, w);
  loft(
    out,
    'limestone',
    [sq(1.85, 13.4), sq(16, 12.6), sq(132, 10.2), sq(207, 9.18), sq(222, 9.02)],
    limestone,
  );
  loft(out, 'glass', [sq(221.6, 8.91), sq(250.8, 8.31)], glazing);
  loft(out, 'relief', [sq(250.8, 8.57), sq(257, 8.27), sq(260, 7.43)], ivory);
  loft(out, 'dome', [sq(260, 7.25), sq(264.3, 4.25), sq(265, 2.34)], roof);
  const count = level === 'master' ? 9 : level === 'district' ? 5 : 2;
  for (let i = 0; i < count; i++) {
    const local = -7.35 + (i * 14.7) / (count - 1);
    block(out, 'screen', x + local - 0.1, 222, z - 9.01, x + local + 0.1, 251, z - 8.75, screen);
    block(out, 'screen', x + local - 0.1, 222, z + 8.79, x + local + 0.1, 251, z + 9.01, screen);
    block(out, 'screen', x - 9.01, 222, z + local - 0.1, x - 8.77, 251, z + local + 0.1, screen);
    block(out, 'screen', x + 8.79, 222, z + local - 0.1, x + 9.01, 251, z + local + 0.1, screen);
  }
  for (const heading of [0, 1, 2, 3]) {
    const y0 = 31,
      y1 = 211;
    const left = heading % 2 === 0 ? -0.82 : -0.67,
      right = -left;
    const rot = (u, h, v) =>
      [
        [x + u, h, z + v],
        [x + v, h, z - u],
        [x - u, h, z - v],
        [x - v, h, z + u],
      ][heading];
    const p = [
      rot(right, y0, 12.36),
      rot(left, y0, 12.36),
      rot(left, y1, 9.25),
      rot(right, y1, 9.25),
    ];
    face(out, 'relief', p, shadow);
  }
}
function prayerHall(out, level) {
  const x = 219,
    z = 0;
  block(out, 'paving', 146.5, 0, -72.5, 291.5, 1.05, 72.5, paving);
  block(out, 'glass', 152, 1, -66, 286, 22.5, 66, glazing);
  block(out, 'limestone', 146.5, 20.8, -72.5, 291.5, 22.5, 72.5, ivory);
  block(out, 'limestone', 174, 22, -45, 264, 36.5, 45, ivory);
  block(out, 'relief', 184, 36.45, -35, 254, 44.7, 35, limestone);
  const n = level === 'master' ? 48 : level === 'district' ? 28 : 12;
  const ring = (y, r) => radialRing(y, r, r, n, [x, z]);
  loft(
    out,
    'dome',
    [
      ring(44.7, 25),
      ring(49.6, 24.5),
      ring(56.5, 21.3),
      ring(62.8, 15.8),
      ring(67, 8.85),
      ring(69.4, 2.35),
      ring(70, 0.32),
    ],
    roof,
  );
  const count = level === 'master' ? 13 : level === 'district' ? 8 : 3;
  for (let i = 0; i < count; i++) {
    const pos = 153 + (i * 132) / (count - 1);
    for (const side of [-1, 1]) {
      column(out, pos, side * 70.5, 21.5, level);
      if (i !== 0 && i !== count - 1) column(out, 219 + side * 70.5, pos - 219, 21.5, level);
    }
  }
}
function courts(out, level) {
  block(out, 'paving', -308, 0, -73, 147, 1.04, 73, paving);
  block(out, 'paving', -313, 0, -23, -303, 0.35, 23, paving);
  const count = level === 'master' ? 24 : level === 'district' ? 12 : 4;
  for (let i = 0; i < count; i++) {
    const x = -298 + (i * 432) / (count - 1);
    for (const z of [-69, 69]) column(out, x, z, 20.4, level);
    if (level === 'master' && i % 2 === 0)
      for (const z of [-57, 57]) column(out, x, z, 19.5, level);
  }
  for (const side of [-1, 1]) {
    const z = side * 66;
    block(out, 'limestone', -300, 19, z - 6, 140, 21, z + 6, ivory);
    block(out, 'relief', -151, 18, z - 6.2, -25, 19.2, z + 6.2, limestone);
  }
  block(out, 'limestone', -303, 1, -54, -259, 12.1, 54, limestone);
  block(out, 'glass', -258.9, 2, -40, -258.77, 10.8, 40, glazing);
  block(out, 'limestone', -306, 11.9, -63, -248, 14.6, 63, ivory);
  for (const x of [-232, -169, -101, 44, 105]) {
    block(out, 'paving', x - 8, 1.04, -34, x + 8, 1.45, 34, limestone);
  }
}
function build(out, level) {
  courts(out, level);
  prayerHall(out, level);
  minaret(out, level);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
