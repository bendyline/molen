/** Allianz Parque's woven enclosure, open roof and football terraces. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  structure: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  mesh: { slot: 'wall', graph: 'metal_perforated_round', roughness: 0.52, metallic: 0.33 },
  woven: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.43, metallic: 0.28 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.54, metallic: 0.25 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#718483',
    name: 'shaded concourse glazing',
    roughness: 0.32,
    metallic: 0.15,
  },
  liner: {
    slot: 'roof',
    localRef: 'palette:#c4cfb5',
    name: 'light green roof inner band',
    roughness: 0.45,
    metallic: 0.09,
  },
  seats: {
    slot: 'wall',
    localRef: 'palette:#648b63',
    name: 'green spectator rows',
    roughness: 0.83,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    localRef: 'palette:#719851',
    name: 'mown grass',
    roughness: 0.95,
    metallic: 0,
  },
  paint: {
    slot: 'trim',
    localRef: 'palette:#efefe3',
    name: 'white pitch markings',
    roughness: 0.94,
    metallic: 0,
  },
};

const concrete = [0.55, 0.55, 0.51];
const outside = [0.51, 0.55, 0.55];
const silver = [0.72, 0.76, 0.73];
const silverShade = [0.6, 0.64, 0.63];
const pale = [0.66, 0.71, 0.58];
const glass = [0.24, 0.31, 0.31];
const white = [0.86, 0.85, 0.77];
const seatTints = [
  [0.29, 0.4, 0.28],
  [0.36, 0.48, 0.33],
  [0.34, 0.44, 0.31],
];

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function point(a, y, rx, rz, corner = 0.69) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [
    rx * Math.sign(c) * Math.pow(Math.abs(c), corner),
    y,
    rz * Math.sign(s) * Math.pow(Math.abs(s), corner),
  ];
}

const ring = (y, rx, rz, sides, corner) =>
  Array.from({ length: sides }, (_, i) => point((-2 * Math.PI * i) / sides, y, rx, rz, corner));

function facade(out, detail) {
  const sides = { master: 88, district: 40, skyline: 20 }[detail];
  const r = (y, x, z) => ring(y, x, z, sides);
  const plinth = [r(-2.5, 106.2, 77.4), r(1.18, 106.2, 77.4), r(1.18, 97.4, 69.7)];
  loft(out, 'foundation', plinth, concrete, { cap: false });
  box(out, 'foundation', [-59, 0, -40.7], [59, 0.22, 40.7], concrete);
  loft(out, 'structure', [r(1.16, 101.3, 74.7), r(8.8, 102.3, 75.3)], concrete, { cap: false });
  loft(
    out,
    'mesh',
    [r(8.6, 102.6, 75.38), r(17.7, 108.8, 79.3), r(30.5, 111, 81.7), r(36.5, 109.6, 80.4)],
    outside,
    { cap: false },
  );
  loft(out, 'woven', [r(34.8, 110, 80.61), r(36.8, 109.65, 80.46)], silver, { cap: false });
  if (detail === 'skyline') return;
  const bands = [
    [8.65, 102.65, 75.54],
    [17.69, 108.9, 79.48],
    [30.46, 111.15, 81.86],
    [36.5, 109.76, 80.57],
  ];
  for (let i = 0; i < sides; i++) {
    const a = (-2 * Math.PI * i) / sides,
      step = (2 * Math.PI) / sides;
    const sway = (i % 2 === 0 ? -1 : 1) * 0.1 * step;
    for (let row = 0; row < bands.length - 1; row++) {
      const [y0, x0, z0] = bands[row],
        [y1, x1, z1] = bands[row + 1];
      const width = step * (row === 1 ? 0.26 : 0.17);
      const start = a + sway * row;
      const end = a + sway * (row + 1);
      const p = [
        point(start, y0, x0, z0),
        point(start - width, y0, x0, z0),
        point(end - width, y1, x1, z1),
        point(end, y1, x1, z1),
      ];
      face(out, 'woven', p, (i + row) % 4 === 0 ? silverShade : silver);
    }
    if (detail === 'district' && i % 2 === 1) continue;
    const y0 = 1.9,
      y1 = 7.9;
    face(
      out,
      'glazing',
      [
        point(a, y0, 101.65, 74.95),
        point(a - step * 0.76, y0, 101.65, 74.95),
        point(a - step * 0.76, y1, 102.32, 75.36),
        point(a, y1, 102.32, 75.36),
      ],
      glass,
    );
  }
}

function canopy(out, detail) {
  const sides = { master: 88, district: 40, skyline: 20 }[detail];
  const openingX = 56.8;
  const openingZ = 49.4;
  const openingCenter = -2.8;
  const form = [
    [36.45, 109.5, 80.3],
    [39.38, 104.8, 77.9],
    [42.1, 98, 72.1],
    [40.2, 69, 58.5, openingCenter / 2],
    [38.8, openingX, openingZ, openingCenter],
  ];
  const make = ([y, x, z, offset = 0]) => ring(y, x, z, sides).map(([a, b, c]) => [a + offset, b, c]);
  loft(out, 'roof', form.slice(0, -1).map(make), silver, { cap: false });
  loft(out, 'liner', form.slice(-2).map(make), pale, { cap: false });
  loft(
    out,
    'woven',
    [make([37.9, openingX - 0.1, openingZ - 0.1, openingCenter]), make([38.81, openingX - 0.05, openingZ - 0.03, openingCenter])],
    silverShade,
    { cap: false },
  );
  const underside = form.map(([y, x, z, offset]) => [y - 0.69, x, z, offset]);
  loft(out, 'structure', underside.map(make).reverse(), concrete, { cap: false });
  if (detail === 'skyline') return;
  const ribs = detail === 'master' ? 44 : 16;
  for (let i = 0; i < ribs; i++) {
    const a = (-2 * Math.PI * i) / ribs;
    beam(
      out,
      'woven',
      offsetPoint(a, 38.14, openingX + 0.2, 49.8, openingCenter),
      offsetPoint(a, 39.66, 69.5, 59.0, openingCenter / 2),
      0.24,
      0.31,
      silverShade,
    );
    if (detail === 'master') {
      beam(
        out,
        'structure',
        offsetPoint(a, 39.62, 69.5, 59.0, openingCenter / 2),
        point(a, 40.66, 98, 72.1),
        0.3,
        0.4,
        silverShade,
      );
      const ahead = a - Math.PI / ribs;
      beam(
        out,
        'woven',
        offsetPoint(a, 36.7, openingX + 0.75, openingZ + 0.45, openingCenter),
        offsetPoint(ahead, 38.75, openingX + 0.75, openingZ + 0.45, openingCenter),
        0.18,
        0.18,
        silver,
      );
    }
  }
}

function offsetPoint(angle, y, width, depth, offset) {
  const [x, height, z] = point(angle, y, width, depth);
  return [x + offset, height, z];
}

function terrace(out, detail) {
  const sides = { master: 72, district: 36, skyline: 14 }[detail];
  const floors = { master: 12, district: 5, skyline: 1 }[detail];
  const radius = (y, x, z) => ring(y, x, z, sides, 0.4);
  const stands = (first, delta, tintOffset) => {
    for (let row = 0; row < floors; row++) {
      const a = row / floors,
        b = (row + 1) / floors;
      const profile = (t) => first.map((v, i) => v + delta[i] * t);
      const bottom = profile(a),
        outer = profile(b);
      const tread = [bottom[0], outer[1], outer[2]];
      loft(
        out,
        'seats',
        [radius(...outer), radius(...tread), radius(...bottom)],
        seatTints[(row + tintOffset) % 3],
        { cap: false },
      );
    }
  };
  stands([1.4, 58.7, 40.5], [13.1, 18.4, 16.8], 0);
  loft(out, 'structure', [radius(15, 82.2, 61.6), radius(14.5, 77.1, 57.3)], concrete, {
    cap: false,
  });
  loft(out, 'glazing', [radius(18.1, 83.0, 62.3), radius(15, 82.2, 61.6)], glass, { cap: false });
  stands([18.1, 83, 62.3], [10.9, 16.2, 10.1], 1);
  loft(
    out,
    'woven',
    [ring(37.4, 108.2, 79.05, sides), radius(28.9, 99.2, 72.4)],
    silverShade,
    { cap: false },
  );
}

function pitch(out, detail) {
  const stripes = detail === 'skyline' ? 5 : 10;
  for (let i = 0; i < stripes; i++) {
    const x = -58.6 + (i * 117.2) / stripes;
    box(
      out,
      'turf',
      [x, 0.22, -40.3],
      [x + 117.2 / stripes, 0.41, 40.3],
      i % 2 === 0 ? [0.19, 0.36, 0.15] : [0.27, 0.43, 0.19],
    );
  }
  const line = (x0, z0, x1, z1) => box(out, 'paint', [x0, 0.413, z0], [x1, 0.433, z1], white);
  const w = 0.16;
  for (const z of [-34, 34]) line(-52.5, z - w, 52.5, z + w);
  for (const x of [-52.5, 0, 52.5]) line(x - w, -34, x + w, 34);
  const count = detail === 'master' ? 32 : detail === 'district' ? 20 : 14;
  loft(
    out,
    'paint',
    [radialRing(0.435, 9.05, 9.05, count), radialRing(0.435, 9.25, 9.25, count)].reverse(),
    white,
    { cap: false },
  );
  if (detail === 'skyline') return;
  for (const sign of [-1, 1]) {
    const x = sign * 52.5;
    for (const [depth, width] of [
      [16.5, 20.16],
      [5.5, 9.16],
    ]) {
      const a = Math.min(x, x - sign * depth),
        b = Math.max(x, x - sign * depth);
      line(a, -width - w, b, -width + w);
      line(a, width - w, b, width + w);
      line(x - sign * depth - w, -width, x - sign * depth + w, width);
    }
    for (const z of [-3.66, 3.66])
      beam(out, 'paint', [x, 0.42, z], [x, 2.86, z], 0.12, 0.12, white);
    beam(out, 'paint', [x, 2.86, -3.66], [x, 2.86, 3.66], 0.12, 0.12, white);
  }
}

function arena(out, detail) {
  facade(out, detail);
  pitch(out, detail);
  terrace(out, detail);
  canopy(out, detail);
}

export const buildModel = (out) => arena(out, 'master');
export const buildDistrict = (out) => arena(out, 'district');
export const buildSkyline = (out) => arena(out, 'skyline');
