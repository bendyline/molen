import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  tile: { graph: 'tile_flat', slot: 'roof', roughness: 0.85, metallic: 0 },
  timber: { graph: 'wood_plain', slot: 'trim', roughness: 0.79, metallic: 0 },
  panels: {
    localRef: 'palette:#ffffff',
    name: 'deep green wooden window panels',
    slot: 'window',
    roughness: 0.67,
    metallic: 0,
  },
};
const ivory = [0.8, 0.76, 0.59],
  pale = [0.87, 0.82, 0.65],
  stone = [0.58, 0.55, 0.46],
  timber = [0.19, 0.34, 0.25];
const jade = [0.28, 0.42, 0.28],
  roof = [0.26, 0.224, 0.19],
  clay = [0.53, 0.3, 0.23],
  dark = [0.165, 0.235, 0.187];

function panel(out, slot, pts, intent, color) {
  const normal = normalFor(...pts.slice(0, 3));
  const wanted = normal.reduce((s, v, i) => s + v * intent[i], 0) > 0 ? pts : pts.toReversed();
  quad(out, slot, wanted, normalFor(...wanted.slice(0, 3)), color);
}

function roofWing(out, [x0, x1, z0, z1], y, rise, eastWest, detail) {
  const turn = ([u, h, v]) => (eastWest ? [u, h, v] : [v, h, -u]);
  const low = eastWest ? [x0, x1, z0, z1] : [-z1, -z0, x0, x1];
  const [a, b, c, d] = low;
  const mid = (c + d) * 0.5,
    depth = d - c,
    ridge = [a + (b - a) * 0.15, b - (b - a) * 0.15];
  const rows = [
    [a, b, c, d, y],
    [a + 0.68, b - 0.68, c + depth * 0.09, d - depth * 0.09, y + 0.24],
    [a + 1.45, b - 1.45, c + depth * 0.23, d - depth * 0.23, y + rise * 0.36],
    [ridge[0], ridge[1], mid - 0.27, mid + 0.27, y + rise],
  ];
  for (let i = 0; i + 1 < rows.length; i++) {
    const [l, r, back, front, h] = rows[i],
      [u, v, s, t, g] = rows[i + 1];
    for (const plane of [
      [
        [l, h, front],
        [r, h, front],
        [v, g, t],
        [u, g, t],
      ],
      [
        [r, h, back],
        [l, h, back],
        [u, g, s],
        [v, g, s],
      ],
      [
        [l, h, back],
        [l, h, front],
        [u, g, t],
        [u, g, s],
      ],
      [
        [r, h, front],
        [r, h, back],
        [v, g, s],
        [v, g, t],
      ],
    ])
      panel(out, 'tile', plane.map(turn), [0, 1, 0], i % 2 ? roof : clay);
  }
  if (detail) {
    const p = turn([ridge[0] - 0.52, y + rise + 0.03, mid]);
    const q = turn([ridge[1] + 0.52, y + rise + 0.03, mid]);
    tube(out, 'timber', p, q, 0.075, timber, 4);
    for (const end of [
      [p, -1],
      [q, 1],
    ]) {
      const [point, sign] = end,
        offset = turn([sign * 0.64, 0.4, 0]);
      const tip = point.map((v, i) => v + offset[i]);
      tube(out, 'timber', point, tip, 0.055, jade, 4);
    }
  }
}

const wings = [
  [-17.7, 17.7, 10.3, 21.34],
  [-17.7, 17.7, -22.1, -10.25],
  [-17.7, -10.85, -12.5, 12.5],
  [10.85, 17.7, -12.5, 12.5],
];

function front(out, x, y0, y1, z, half) {
  panel(
    out,
    'panels',
    [
      [x - half, y0, z],
      [x + half, y0, z],
      [x + half, y1, z],
      [x - half, y1, z],
    ],
    [0, 0, 1],
    dark,
  );
}

function mansion(out, detail) {
  box(out, 'base', [-18.9, 0, -23.1], [18.9, 0.53, 22.38], stone);
  for (const [i, wing] of wings.entries()) {
    const [x0, x1, z0, z1] = wing;
    box(out, 'plaster', [x0, 0.53, z0], [x1, 8.95, z1], ivory);
    box(out, 'timber', [x0 - 0.19, 4.24, z0 - 0.19], [x1 + 0.19, 4.46, z1 + 0.19], jade);
    roofWing(
      out,
      [x0 - 0.78, x1 + 0.78, z0 - 0.72, z1 + 0.72],
      8.79,
      i < 2 ? 3.4 : 2.22,
      i < 2,
      detail,
    );
  }
  box(out, 'base', [-14.8, 0.01, 21.55], [14.8, 0.51, 27.89], stone);
  box(out, 'plaster', [-13.8, 4.27, 21.16], [13.8, 4.71, 25.93], pale);
  box(out, 'timber', [-14.0, 4.66, 21.17], [14.0, 4.88, 26.02], timber);
  box(out, 'timber', [-14, 7.84, 21.19], [14, 8.04, 25.94], timber);
  roofWing(out, [-14.35, 14.35, 20.76, 26.43], 8.02, 1.86, true, detail);
  for (let i = 0; i < 8; i++) {
    const x = -13.1 + i * 3.74;
    box(out, 'timber', [x - 0.125, 0.51, 25.26], [x + 0.125, 7.95, 25.55], timber);
    front(out, x + 0.86, 1.34, 3.46, 21.36, 0.72);
    front(out, x + 0.86, 5.01, 7.25, 21.361, 0.82);
    if (detail && i < 7)
      for (let j = 1; j < (detail > 1 ? 9 : 4); j++) {
        const pos = x + j * (detail > 1 ? 0.41 : 0.94);
        box(out, 'timber', [pos - 0.037, 4.87, 25.32], [pos + 0.037, 5.73, 25.39], jade);
      }
  }
  box(out, 'timber', [-13.96, 5.72, 25.2], [13.96, 5.85, 25.62], timber);
  box(out, 'plaster', [-3.62, 8.83, 21.52], [3.62, 10.9, 25.16], pale);
  const tri = [
    [-3.9, 10.64, 25.28],
    [3.9, 10.64, 25.28],
    [0, 12.17, 25.28],
  ];
  out.addTriangle(
    'timber',
    'palette:#ffffff',
    tri,
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    jade,
  );
  roofWing(out, [-4.11, 4.11, 20.82, 25.69], 10.9, 1.64, true, detail);
  for (const x of [-3.45, 3.45])
    box(out, 'plaster', [x - 0.42, 0, 28.41], [x + 0.42, 3.25, 29.28], pale);
  roofWing(out, [-4.2, 4.2, 27.93, 30.0], 3.3, 1.35, true, detail);
}

export const buildSkyline = (out) => mansion(out, 0);
export const buildDistrict = (out) => mansion(out, 1);
export const buildMaster = (out) => mansion(out, 2);
