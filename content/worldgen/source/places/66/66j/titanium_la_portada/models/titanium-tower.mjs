/** Titanium La Portada. Paired bowed curtain walls, structural edge and roof deck. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.81, metallic: 0.02 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.36, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.2 },
};

const curtain = [0.202, 0.4, 0.447];
const edge = [0.138, 0.26, 0.271];
const aluminum = [0.52, 0.591, 0.586];
const concrete = [0.67, 0.65, 0.594];
const silver = [0.7, 0.746, 0.737];
const roofGray = [0.353, 0.383, 0.383];
const tint = (rgb, value) => rgb.map((channel) => channel * value);
const grade = 0.33;
const atrium = 14;
const cornice = 188.25;
const roofDeck = 191.9;
const face = (out, slot, vertices, color) =>
  quad(out, slot, vertices, normalFor(...vertices.slice(0, 3)), color);

function envelope(u, y, side, offset = 0) {
  const t = Math.max(0, (y - atrium) / (cornice - atrium));
  const halfLength = 30.5 - 3.6 * t - 1.45 * t * t;
  const curve = (8 + 9 * (1 - u * u)) * (1 - 0.085 * t);
  const x = u * halfLength + 1.8 * t - 1.1 * t * t;
  const z = 0.45 * u + side * (curve + offset);
  return [x, y, z];
}

function skin(out, side, a, b, low, high, material, color, offset = 0) {
  const vertices = [
    envelope(a, low, side, offset),
    envelope(b, low, side, offset),
    envelope(b, high, side, offset),
    envelope(a, high, side, offset),
  ];
  face(out, material, side === 1 ? vertices : vertices.reverse(), color);
}

function bowedFaces(out, tier) {
  const divisions =
    tier === 'master'
      ? { bays: 25, bands: 51 }
      : tier === 'district'
        ? { bays: 16, bands: 19 }
        : { bays: 7, bands: 8 };
  const { bays, bands } = divisions;
  const width = 2 / bays;
  const floor = (cornice - atrium) / bands;
  const band = floor * (tier === 'skyline' ? 0.06 : 0.125);
  for (const side of [1, -1]) {
    for (let i = 0; i < bays; i++) {
      const a = -1 + i * width;
      const b = -1 + (i + 1) * width;
      const curveTint = 0.86 + 0.14 * Math.sin((Math.PI * (i + 0.5)) / bays);
      const exposure = side === 1 ? 1.02 : 0.85;
      for (let j = 0; j < bands; j++) {
        const low = atrium + j * floor;
        const high = atrium + (j + 1) * floor;
        const variation = (j * 17 + i * 13 + side + 1) % 19;
        const shade = (0.89 + variation * 0.012) * curveTint * exposure;
        skin(out, side, a, b, low, high - band, 'glass', tint(curtain, shade));
        skin(out, side, a, b, high - band, high, 'glass', tint(edge, 1 + (variation % 4) * 0.065));
      }
      if (tier === 'skyline') continue;
      const thickness = tier === 'master' ? 0.0028 : 0.005;
      const u = a + thickness;
      const aligned = i === 0 || i === bays - 1;
      if (aligned) continue;
      // Interpolate between adjacent curtain edges so the metal follows each planar bay.
      const p = (s, y) => {
        const left = envelope(a, y, side, 0.088);
        const right = envelope(b, y, side, 0.088);
        return left.map((value, axis) => value + ((right[axis] - value) * (s - a)) / width);
      };
      const stripFloors = tier === 'master' ? 5 : 4;
      for (let j = 0; j < bands; j += stripFloors) {
        const low = atrium + j * floor;
        const high = atrium + Math.min(bands, j + stripFloors) * floor;
        const strip = [p(a, low), p(u, low), p(u, high), p(a, high)];
        face(
          out,
          'trim',
          side === 1 ? strip : strip.reverse(),
          tint(aluminum, 0.72 + (i % 3) * 0.08),
        );
      }
    }
  }
}

function endWalls(out, tier) {
  const bands = tier === 'master' ? 51 : tier === 'district' ? 19 : 9;
  for (const end of [-1, 1]) {
    const panel = (out, low, high, fraction, other, spread, material, color) => {
      const p = (t, y) => {
        const a = envelope(end, y, -1);
        const b = envelope(end, y, 1);
        return [a[0] + end * spread, y, a[2] + (b[2] - a[2]) * t];
      };
      const pts = [p(other, low), p(fraction, low), p(fraction, high), p(other, high)];
      face(out, material, end === 1 ? pts : pts.reverse(), color);
    };
    const step = (cornice - atrium) / bands;
    for (let i = 0; i < bands; i++) {
      const y0 = atrium + i * step;
      const y1 = atrium + (i + 1) * step;
      panel(out, y0, y1 - step * 0.095, 0, 1, 0, 'glass', tint(edge, 1.08 + (i % 4) * 0.05));
      panel(out, y1 - step * 0.095, y1, 0, 1, 0, 'trim', tint(aluminum, end === -1 ? 0.78 : 0.63));
      const frame = end === -1 ? silver : aluminum;
      panel(out, y0, y1, 0.055, 0.14, 0.17, 'trim', frame);
      panel(out, y0, y1, 0.86, 0.945, 0.17, 'trim', frame);
      if (tier === 'skyline' || end === 1) continue;
      panel(out, y0, y1, 0.42, 0.55, 0.19, 'trim', tint(aluminum, 0.59));
    }
  }
}

function curtainRing(y, tier) {
  const points = tier === 'master' ? 25 : tier === 'district' ? 16 : 7;
  return [
    ...Array.from({ length: points + 1 }, (_, i) => envelope(-1 + (2 * i) / points, y, 1)),
    ...Array.from({ length: points + 1 }, (_, i) => envelope(1 - (2 * i) / points, y, -1)),
  ];
}

function lobby(out, tier) {
  box(out, 'base', [-32.7, 0, -18.8], [32.7, grade, 20.2], concrete);
  box(out, 'base', [-16.7, 0, 20.2], [16.7, 0.15, 22.2], tint(concrete, 0.91));
  loft(
    out,
    'base',
    [curtainRing(atrium - 1.1, tier), curtainRing(atrium, tier)],
    tint(concrete, 0.6),
  );
  box(out, 'glass', [-28, grade, -11.8], [28, atrium - 1.12, 10.8], tint(curtain, 0.66));
  const columns = tier === 'skyline' ? [-25, -9, 9, 25] : [-26.5, -18, -9.1, 0, 9.1, 18, 26.5];
  for (const x of columns) {
    const radius = Math.abs(x) > 25 ? 0.64 : 0.48;
    const z = 15.1 - 0.004 * x * x;
    box(
      out,
      'base',
      [x - radius, grade, z - 0.48],
      [x + radius, atrium, z + 0.53],
      tint(concrete, 0.86),
    );
    if (tier === 'skyline') continue;
    box(out, 'trim', [x - 0.07, grade, 10.84], [x + 0.07, atrium, 10.9], aluminum);
  }
  if (tier === 'skyline') return;
  for (const x of [-10.8, -5.4, 0, 5.4, 10.8]) {
    box(out, 'trim', [x - 0.05, grade, 10.84], [x + 0.05, 5.95, 10.9], aluminum);
  }
  box(out, 'trim', [-15, 5.95, 10.84], [15, 6.04, 10.9], aluminum);
}

function decks(out, tier) {
  const sides = tier === 'master' ? 30 : tier === 'district' ? 21 : 13;
  loft(out, 'roof', [curtainRing(cornice, tier), curtainRing(cornice + 0.72, tier)], roofGray);
  loft(
    out,
    'trim',
    [
      radialRing(cornice + 0.55, 20.9, 10.3, sides, [0.72, 0]),
      radialRing(roofDeck - 0.51, 22.5, 11.5, sides, [0.72, 0]),
    ],
    tint(aluminum, 0.78),
  );
  loft(
    out,
    'roof',
    [
      radialRing(roofDeck - 0.59, 22.48, 11.48, sides, [0.72, 0]),
      radialRing(roofDeck, 22.5, 11.5, sides, [0.72, 0]),
    ],
    roofGray,
  );
  if (tier === 'skyline') return;
  for (const x of [-10.08, 11.52]) {
    loft(
      out,
      'roof',
      [
        radialRing(roofDeck - 0.04, 6, 6, sides, [x, 0]),
        radialRing(roofDeck + 0.006, 6, 6, sides, [x, 0]),
      ],
      tint(roofGray, 1.27),
    );
    box(
      out,
      'trim',
      [x - 1.17, roofDeck + 0.009, -1.55],
      [x - 0.93, roofDeck + 0.015, 1.55],
      silver,
    );
    box(
      out,
      'trim',
      [x + 0.93, roofDeck + 0.009, -1.55],
      [x + 1.17, roofDeck + 0.015, 1.55],
      silver,
    );
    box(
      out,
      'trim',
      [x - 0.93, roofDeck + 0.009, -0.12],
      [x + 0.93, roofDeck + 0.015, 0.12],
      silver,
    );
  }
}

function tower(out, tier) {
  lobby(out, tier);
  bowedFaces(out, tier);
  endWalls(out, tier);
  decks(out, tier);
}

export const buildMaster = (out) => tower(out, 'master');
export const buildDistrict = (out) => tower(out, 'district');
export const buildSkyline = (out) => tower(out, 'skyline');
