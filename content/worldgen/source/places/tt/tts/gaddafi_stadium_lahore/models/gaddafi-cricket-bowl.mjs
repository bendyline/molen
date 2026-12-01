/** The 2025 cricket bowl, new pavilions, seating tiers and four light towers. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  brick: { graph: 'brick', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.15 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  turf: { localRef: 'palette:#efffee', slot: 'wall', roughness: 0.95, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.37, metallic: 0.12 },
};

const tau = 2 * Math.PI;
const cream = [0.718, 0.729, 0.699];
const side = [0.61, 0.613, 0.565];
const brick = [0.56, 0.383, 0.302];
const turf = [0.29, 0.51, 0.25];
const apron = [0.45, 0.573, 0.367];
const pitch = [0.626, 0.592, 0.42];
const cage = [0.646, 0.692, 0.694];
const glaze = [0.216, 0.355, 0.394];
const screen = [0.157, 0.202, 0.225];
const standColors = [
  [0.319, 0.461, 0.31],
  [0.388, 0.544, 0.378],
  [0.291, 0.445, 0.35],
  [0.503, 0.568, 0.402],
];
const tint = (color, k) => color.map((v) => v * k);

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function bowlPoint(t, y, r) {
  return [(70 + r) * Math.cos(t), y, (75 + r) * Math.sin(t)];
}

function field(out, sides, tier) {
  const ring = Array.from({ length: sides }, (_, i) => bowlPoint((-i * tau) / sides, 0.16, 5.1));
  out.addConvexPolygon('turf', 'palette:#ffffff', ring, [0, 1, 0], ([x, , z]) => [x, z], turf);
  const patches = tier === 'master' ? 5 : 3;
  for (let strip = 0; strip < patches; strip++) {
    const x = (strip - (patches - 1) / 2) * 3.38;
    box(
      out,
      'turf',
      [x - 1.62, 0.16, -10.06],
      [x + 1.62, 0.168, 10.06],
      tint(pitch, 0.88 + 0.048 * strip),
    );
  }
  for (const side of [-1, 1]) {
    box(out, 'turf', [-1.6, 0.17, side * 8.93 - 0.043], [1.6, 0.18, side * 8.93 + 0.043], cream);
  }
}

function grandstands(out, tier) {
  const master = tier === 'master';
  const skyline = tier === 'skyline';
  const sectors = master ? 76 : skyline ? 20 : 42;
  const rows = master ? 15 : skyline ? 3 : 7;
  const step = -tau / sectors;
  for (let i = 0; i < sectors; i++) {
    const a = i * step;
    const b = a + step;
    const inPavilion = Math.abs(Math.sin((a + b) / 2)) > 0.94;
    const face = (slot, y0, y1, r0, r1, color) =>
      panel(
        out,
        slot,
        [bowlPoint(a, y0, r0), bowlPoint(b, y0, r0), bowlPoint(b, y1, r1), bowlPoint(a, y1, r1)],
        color,
      );
    face('stone', 0, 0.16, 7, 5.05, apron);
    face('brick', 0, 4.17, 56, 56, brick);
    face('stone', 4.17, 17.95, 56, 54.1, side);
    face('stone', 17.95, 20.15, 54.1, 54.1, cream);
    if (!skyline) face('frame', 8.2, 11.25, 55.51, 55.11, tint(glaze, 0.85 + (i % 5) * 0.034));
    for (let row = 0; row < rows; row++) {
      const f0 = row / rows;
      const f1 = (row + 1) / rows;
      const r0 = 10 + 44.1 * f0;
      const r1 = 10 + 44.1 * f1;
      const y0 = 1.19 + (inPavilion ? 9.5 : 18.38) * f0;
      const y1 = 1.19 + (inPavilion ? 9.5 : 18.38) * f1;
      const shade =
        i % 9 === 0
          ? cream
          : tint(standColors[Math.floor((i * 4) / sectors) % 4], 0.95 + (row % 3) * 0.036);
      const inner = (slot, lo, hi, p, q, color) =>
        panel(
          out,
          slot,
          [bowlPoint(b, lo, p), bowlPoint(a, lo, p), bowlPoint(a, hi, q), bowlPoint(b, hi, q)],
          color,
        );
      inner('stone', y0, y1, r0, r0, side);
      inner('stone', y1, y1, r0, r1, shade);
    }
  }
  field(out, sectors, tier);
}

function pavilion(out, sideSign, top, half, tier) {
  const detail = tier !== 'skyline';
  const width = sideSign === 1 ? 20.7 : 17.2;
  const count = tier === 'master' ? 22 : detail ? 12 : 5;
  const levels = sideSign === 1 ? 4 : 3;
  const form = (x, y, depth) => [x, y, sideSign * (105.5 + depth - (4.6 * x * x) / (half * half))];
  const face = (slot, x0, x1, y0, y1, dep, clr) => {
    const points = [form(x0, y0, dep), form(x1, y0, dep), form(x1, y1, dep), form(x0, y1, dep)];
    panel(out, slot, sideSign === 1 ? points.reverse() : points, clr);
  };
  for (let i = 0; i < count; i++) {
    const x0 = -half + (2 * half * i) / count;
    const x1 = -half + (2 * half * (i + 1)) / count;
    for (let level = 0; level < levels; level++) {
      const y = 9.5 + (level * (top - 9.5)) / levels;
      const dy = (top - 9.5) / levels;
      face('glass', x0, x1, y, y + dy, -0.06, tint(glaze, 0.87 + (i % 7) * 0.035));
      if (detail) {
        face('frame', x0, x0 + 0.2, y, y + dy, -0.14, cage);
        face('stone', x0, x1, y + dy - 0.39, y + dy, -0.13, cream);
      }
    }
    const roof = [
      form(x0, top, -2.1),
      form(x1, top, -2.1),
      form(x1, top + 0.95, width),
      form(x0, top + 0.95, width),
    ];
    panel(out, 'roof', sideSign === 1 ? roof.reverse() : roof, cream);
    face('stone', x0, x1, 8.2, top + 0.95, width, side);
  }
  for (const x of [-half, half]) {
    const wall = [
      form(x, 8.1, 0),
      form(x, 8.1, width),
      form(x, top + 0.95, width),
      form(x, top, 0),
    ];
    panel(out, 'stone', x * sideSign > 0 ? wall.reverse() : wall, side);
  }
}

function towers(out, tier) {
  const skyline = tier === 'skyline';
  for (const x of [-96, 96]) {
    for (const z of [-104, 104]) {
      const h = 54;
      const base = [x, z];
      profile(
        out,
        [
          [0, 1.43, 1.43, 'stone', cream],
          [1.1, 1.43, 1.43, 'stone', cream],
          [1.3, 0.94, 0.94, 'frame', cage],
          [h - 2.9, 0.54, 0.54, 'frame', cage],
        ],
        skyline ? 4 : 8,
        base,
      );
      const aim = Math.sign(z);
      const array = [x * 0.967, h - 0.9, z - 4.1 * aim];
      tube(out, 'frame', [x, h - 3.25, z], array, 0.45, cage, 4);
      box(
        out,
        'frame',
        [array[0] - 4.5, h - 1.18, array[2] - 0.59],
        [array[0] + 4.5, h + 3.15, array[2] + 0.59],
        cage,
      );
      if (skyline) continue;
      for (let row = 0; row < 3; row++) {
        for (let column = 0; column < 6; column++) {
          const left = array[0] - 4.15 + 1.4 * column;
          const y = h - 0.87 + 1.22 * row;
          const at = array[2] - aim * 0.6;
          box(
            out,
            'frame',
            [left, y, Math.min(at, at - aim * 0.09)],
            [left + 0.94, y + 0.84, Math.max(at, at - aim * 0.09)],
            cream,
          );
        }
      }
    }
  }
}

function stadium(out, tier) {
  grandstands(out, tier);
  pavilion(out, 1, 29.5, 48, tier);
  pavilion(out, -1, 23.4, 32.6, tier);
  towers(out, tier);
  box(out, 'glass', [-10.5, 19, -126.35], [10.5, 25.25, -125.5], screen);
  box(out, 'frame', [-11.0, 18.47, -126.4], [11.0, 19.05, -125.43], cage);
}

export const buildMaster = (out) => stadium(out, 'master');
export const buildDistrict = (out) => stadium(out, 'district');
export const buildSkyline = (out) => stadium(out, 'skyline');
