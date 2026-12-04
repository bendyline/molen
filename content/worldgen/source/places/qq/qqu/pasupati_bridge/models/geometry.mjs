/** As-built central Pasupati unit with a western harp, eastern fan and receivers. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  surface: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Muted asphalt and pavement markings',
    roughness: 0.91,
  },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.24 },
  cable: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Wrapped stayed-bridge cables',
    roughness: 0.39,
    metallic: 0.19,
  },
};
const pale = rgb('bcb9ab'),
  stone = rgb('a7a499'),
  base = rgb('94958b'),
  face = rgb('c5bdac');
const road = rgb('656b67'),
  silver = rgb('d3d3c5'),
  line = rgb('d5cda2'),
  trim = rgb('b0aa98');
function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function blend(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
const station = [
  [-55, 18.96],
  [0, 15.415],
  [106, 15.415],
  [152, 15.415],
  [199, 15.415],
  [248, 18.78],
];
const deckY = 17.71;
function deck(out, detail) {
  for (let i = 0; i < station.length - 1; i++) {
    const [z, w] = station[i],
      [s, u] = station[i + 1];
    quad(out, 'surface', [-w, deckY, z], [-u, deckY, s], [u, deckY, s], [w, deckY, z], road);
    quad(
      out,
      'wall',
      [-w, deckY, z],
      [-w + 3.69, 14.43, z],
      [-u + 3.69, 14.43, s],
      [-u, deckY, s],
      pale,
    );
    quad(
      out,
      'wall',
      [u, deckY, s],
      [u - 3.69, 14.43, s],
      [w - 3.69, 14.43, z],
      [w, deckY, z],
      stone,
    );
    quad(
      out,
      'wall',
      [-w + 3.69, 14.43, z],
      [w - 3.69, 14.43, z],
      [u - 3.69, 14.43, s],
      [-u + 3.69, 14.43, s],
      base,
    );
    for (const side of [-1, 1]) {
      const a = [side * (w - 0.36), deckY + 0.49, z];
      const b = [side * (u - 0.36), deckY + 0.49, s];
      beam(out, 'wall', a, b, 0.72, 0.95, pale);
      if (detail) {
        beam(out, 'rail', [a[0], a[1] + 0.55, z], [b[0], b[1] + 0.55, s], 0.13, 0.18, trim);
        const repeats = Math.ceil((s - z) / (detail >= 2 ? 10 : 16));
        for (let j = 0; j < repeats; j++) {
          const p = blend(a, b, j / repeats);
          beam(out, 'rail', [p[0], p[1] + 0.24, p[2]], [p[0], p[1] + 0.62, p[2]], 0.11, 0.11, trim);
        }
      }
    }
    if (detail) {
      for (const x of [-10.3, -5.5, 5.5, 10.3])
        beam(out, 'surface', [x, deckY + 0.014, z], [x, deckY + 0.014, s], 0.09, 0.02, line);
    }
    beam(out, 'wall', [0, deckY + 0.29, z], [0, deckY + 0.29, s], 1.06, 0.48, stone);
  }
  for (const [z, w] of [station[0], station.at(-1)])
    box(out, 'wall', [-w + 0.25, 14.42, z - 0.005], [w - 0.25, 17.66, z + 0.005], pale);
}
function taper(out, cx, cz, sections, slot, shade) {
  function point(section, i) {
    const [y, rx, rz, dz] = section;
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    return [cx + rx * Math.cos(a), y, cz + dz + rz * Math.sin(a)];
  }
  for (let j = 0; j < sections.length - 1; j++) {
    for (let i = 0; i < 8; i++) {
      const a = point(sections[j], i),
        b = point(sections[j + 1], i),
        c = point(sections[j + 1], i + 1),
        d = point(sections[j], i + 1);
      quad(out, slot, a, b, c, d, shade[i % shade.length]);
    }
  }
  const top = sections.at(-1);
  for (let i = 0; i < 8; i++)
    tri(out, slot, [cx, top[0], cz + top[3]], point(top, i + 1), point(top, i), shade[0]);
}
function pylon(out, detail) {
  taper(
    out,
    0,
    0,
    [
      [-0.46, 4.89, 6.72, 0],
      [6.1, 4.31, 5.02, 0],
      [18.0, 4.05, 4.58, 0],
      [25.8, 3.7, 3.72, -0.15],
      [45.5, 2.8, 2.8, -0.32],
      [53, 2.91, 2.51, -0.38],
    ],
    'wall',
    [face, stone, pale],
  );
  if (detail) {
    for (const s of [-1, 1]) {
      beam(out, 'rail', [s * 2.26, 21.5, -3.11], [s * 1.92, 50.1, -2.59], 0.17, 0.13, trim);
      box(out, 'wall', [s * 4.1 - 0.7, 15.12, -5.9], [s * 4.1 + 0.7, 18.01, 5.1], stone);
    }
  }
}
function stays(out, detail) {
  const west = [
    [-12.8, 31.9],
    [-21.9, 36.5],
    [-31.5, 41],
    [-41.2, 45.4],
    [-51.6, 49.4],
  ];
  const east = [20, 29.5, 38.8, 48.6, 58, 67.8, 77.4, 87, 96.6];
  for (const sign of [-1, 1])
    for (const [z, y] of west) {
      const a = [sign * 1.75, y, -2.38],
        b = [sign * 3.73, 18.26, z];
      beam(out, 'cable', a, b, detail ? 0.17 : 0.23, detail ? 0.17 : 0.23, silver);
      if (detail >= 2)
        box(out, 'rail', [b[0] - 0.34, 17.71, z - 0.73], [b[0] + 0.34, 18.42, z + 0.51], trim);
    }
  for (let i = 0; i < east.length; i++) {
    const z = east[i],
      a = [0, 40.1 + 1.41 * i, 2.29],
      b = [0, 18.38, z];
    beam(out, 'cable', a, b, detail ? 0.22 : 0.29, detail ? 0.22 : 0.29, silver);
    if (detail >= 2) tube(out, 'rail', [0, 17.72, z], [0, 18.49, z], 0.42, trim, 6);
  }
}
function receivers(out, detail) {
  const locations = [
    [-55, 0.05],
    [106, -5.57],
    [152, -2.11],
    [199, -0.68],
    [248, 0.04],
  ];
  for (const [z, b] of locations) {
    taper(
      out,
      0,
      z,
      [
        [b, 4.75, 1.79, 0],
        [b + 2.1, 4.77, 1.81, 0],
        [13.39, 6.71, 2.13, 0],
        [14.45, 8.42, 2.35, 0],
      ],
      'wall',
      [stone, base, pale],
    );
    if (detail === 3) {
      box(out, 'rail', [-7.92, 14.43, z - 1.72], [-4.3, 14.51, z + 1.72], trim);
      box(out, 'rail', [4.3, 14.43, z - 1.72], [7.92, 14.51, z + 1.72], trim);
    }
    if (detail) box(out, 'wall', [-8.69, 13.6, z - 2.3], [8.69, 14.36, z + 2.3], pale);
  }
}
function bridge(out, detail) {
  deck(out, detail);
  pylon(out, detail);
  stays(out, detail);
  receivers(out, detail);
}
export const buildSkyline = (out) => bridge(out, 0);
export const buildDistrict = (out) => bridge(out, 1);
export const buildStreet = (out) => bridge(out, 2);
export const buildCloseup = (out) => bridge(out, 3);
