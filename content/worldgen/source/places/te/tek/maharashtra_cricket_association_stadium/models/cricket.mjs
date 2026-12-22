/** An open cricket bowl with the taller members' and media structures at opposite ends. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
  stone: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  cover: { slot: 'roof', graph: 'fabric_canvas', metallic: 0, roughness: 0.73 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.58 },
  color: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.85 },
};

const concrete = rgb('aaa99d');
const light = rgb('c2c3b7');
const stone = rgb('a8a59b');
const grass = rgb('7a985e');
const fringe = rgb('678251');
const line = rgb('d0dac1');
const strip = rgb('afa17b');
const glazing = rgb('57767d');
const purple = rgb('756781');
const pale = rgb('ccd0c7');
const shade = rgb('7d8584');
const seats = ['6b8c9e', '6d91a3', '85a0a8', '67889a', '6b8e9d'].map(rgb);

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function annulus(out, slot, inner, outer, tint) {
  for (let i = 0; i < inner.length; i++) {
    const j = (i + 1) % inner.length;
    face(
      out,
      slot,
      [outer[i], outer[j], inner[j], inner[i]],
      typeof tint === 'function' ? tint(i) : tint,
    );
  }
}

function bowl(out, detail) {
  const n = detail.ring;
  const ring = (y, x, z) => radialRing(y, x, z, n);
  loft(out, 'color', [ring(0.04, 70.4, 72.5), ring(0.26, 70.4, 72.5)], grass);
  annulus(out, 'color', ring(0.27, 68.9, 70.8), ring(0.27, 69.03, 70.94), line);
  annulus(out, 'stone', ring(0.26, 70.39, 72.49), ring(0.35, 76.35, 78.3), fringe);
  box(out, 'color', [-6.2, 0.254, -11.25], [6.2, 0.285, 11.25], strip);
  if (detail.rows > 4) {
    for (const z of [-10.06, 10.06])
      box(out, 'color', [-1.5, 0.283, z - 0.052], [1.5, 0.297, z + 0.052], line);
  }
  loft(
    out,
    'wall',
    [ring(0, 102, 105.3), ring(2.2, 105.1, 108.1), ring(13.4, 106, 109.6)],
    concrete,
    { cap: false },
  );
  annulus(out, 'stone', ring(0.13, 101.9, 105.25), ring(0.13, 110.8, 113.4), stone);
  for (let row = 0; row < detail.rows; row++) {
    const a = row / detail.rows;
    const b = (row + 1) / detail.rows;
    const y = 0.36 + a * 12.5;
    const nextY = 0.36 + b * 12.5;
    const x = 76.35 + a * 28.55;
    const z = 78.3 + a * 30.18;
    const rim = ring(nextY, x, z);
    annulus(out, 'wall', ring(y, x, z), rim, concrete);
    annulus(out, 'color', rim, ring(nextY, 76.35 + b * 28.55, 78.3 + b * 30.18), (i) => {
      const division = Math.floor(n / 8);
      return i % division === 0 || row === Math.floor(detail.rows * 0.48)
        ? light
        : seats[(Math.floor((i * 7) / n) + row) % seats.length];
    });
  }
  annulus(out, 'wall', ring(12.84, 104.9, 108.48), ring(13.4, 106, 109.6), concrete);
}

function raisedStand(out, detail, angle, span, rise, roof) {
  const arc = (i) => angle + span / 2 - (i * span) / detail.stand;
  const p = (a, r, y) => [r * Math.cos(a), y, r * 1.024 * Math.sin(a)];
  for (let i = 0; i < detail.stand; i++) {
    const a = arc(i);
    const b = arc(i + 1);
    face(out, 'wall', [p(a, 107, 6.0), p(b, 107, 6.0), p(b, 113, rise), p(a, 113, rise)], concrete);
    for (let j = 0; j < detail.upper; j++) {
      const t = j / detail.upper;
      const next = (j + 1) / detail.upper;
      const h = 9.77 + t * (rise - 9.8);
      const hi = 9.77 + next * (rise - 9.8);
      const r = 94.0 + t * 19;
      const end = 94.0 + next * 19;
      face(out, 'wall', [p(a, r, h), p(a, r, hi), p(b, r, hi), p(b, r, h)], concrete);
      face(
        out,
        'color',
        [p(a, end, hi), p(b, end, hi), p(b, r, hi), p(a, r, hi)],
        seats[(i + j) % seats.length],
      );
    }
    if (!roof) continue;
    const y = rise + 8.6;
    const curved = (k) => Math.sin((k / detail.stand) * Math.PI) * 0.58;
    face(
      out,
      'cover',
      [
        p(a, 115.1, y - curved(i)),
        p(b, 115.1, y - curved(i + 1)),
        p(b, 95.4, y + 1.1),
        p(a, 95.4, y + 1.1),
      ],
      pale,
    );
    beam(
      out,
      'metal',
      p(a, 107.1, rise - 0.9),
      p(a, 114.6, y - curved(i)),
      detail.stand > 12 ? 0.72 : 1.05,
      0.57,
      roof,
    );
    if (detail.stand > 10) {
      beam(out, 'metal', p(a, 115, y - curved(i)), p(a, 95.41, y + 0.94), 0.46, 0.55, roof);
      if (i % 2 === 0)
        beam(out, 'metal', p(a, 108.9, rise + 1.0), p(a, 95.6, y + 0.4), 0.32, 0.45, roof);
    }
  }
}

function facade(out, detail) {
  raisedStand(out, detail, Math.PI / 2, 0.94, 23.8, purple);
  raisedStand(out, detail, -Math.PI / 2, 0.66, 20.4, shade);
  raisedStand(out, detail, 0.02, 0.96, 16.4, null);
  raisedStand(out, detail, Math.PI, 0.82, 15.2, null);
  box(out, 'wall', [-25.8, 0.15, 94.5], [25.35, 15.6, 106.65], concrete);
  box(out, 'color', [-24.6, 9.9, 106.43], [24.2, 17.5, 108.1], glazing);
  box(out, 'wall', [-26, 17.05, 94.5], [25.7, 18.63, 108.4], light);
  for (let step = 0; step < detail.steps; step++) {
    const t = step / detail.steps;
    box(
      out,
      'stone',
      [-20.4, 0.07, 103.0],
      [21.1, 0.31 + t * 3.95, 115.2 - t * 6.15],
      step % 2 ? stone : light,
    );
  }
}

function pylons(out, detail) {
  for (const [x, z] of [
    [86, 77],
    [-86, 77],
    [88, -76],
    [-88, -76],
  ]) {
    const tip = [x * 0.95, 54.4, z * 0.95];
    beam(out, 'metal', [x, 0.24, z], tip, 0.68, 0.68, shade);
    box(
      out,
      'metal',
      [tip[0] - 3.15, 54.15, tip[2] - 0.51],
      [tip[0] + 3.15, 57, tip[2] + 0.51],
      shade,
    );
    if (detail.stand < 11) continue;
    for (let j = 0; j < 8; j++) {
      const a = tip[0] - 2.91 + j * 0.76;
      box(out, 'cover', [a, 54.3, tip[2] - 0.57], [a + 0.42, 56.75, tip[2] + 0.57], pale);
    }
  }
}

function build(out, detail) {
  bowl(out, detail);
  facade(out, detail);
  pylons(out, detail);
}

export const buildSkyline = layered(outward((out) =>
  build(out, { ring: 16, rows: 3, stand: 4, upper: 2, steps: 2 }), { maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) =>
  build(out, { ring: 26, rows: 6, stand: 8, upper: 3, steps: 5 })));
export const buildStreet = layered(outward((out) =>
  build(out, { ring: 44, rows: 10, stand: 12, upper: 5, steps: 8 })));
export const buildCloseup = layered(outward((out) =>
  build(out, { ring: 64, rows: 15, stand: 18, upper: 7, steps: 12 })));
