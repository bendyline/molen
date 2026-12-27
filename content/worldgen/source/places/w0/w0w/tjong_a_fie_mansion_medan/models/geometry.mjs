import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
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
  roof = [0.117, 0.122, 0.106],
  clay = [0.151, 0.126, 0.118],
  dark = [0.027, 0.042, 0.037];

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
  panel(
    out,
    'tile',
    [
      [ridge[0], y + rise, mid - 0.27],
      [ridge[0], y + rise, mid + 0.27],
      [ridge[1], y + rise, mid + 0.27],
      [ridge[1], y + rise, mid - 0.27],
    ].map(turn),
    [0, 1, 0],
    roof,
  );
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

// The manor in way 288727156 is a 36 m square around a court with a
// narrower projecting entrance. The six fanlights face the front garden.
function mansion(out, detail) {
  box(out, 'base', [-17.3, 0, -18.4], [18.28, 0.46, 16.65], stone);
  const wings = [
    [-17.04, 17.97, 7.86, 16.29],
    [-17.04, 17.97, -18.1, -9.65],
    [-17.04, -10.39, -10, 8.25],
    [11.04, 17.97, -10, 8.25],
  ];
  for (const [i, [x0, x1, z0, z1]] of wings.entries()) {
    box(out, 'plaster', [x0, 0.44, z0], [x1, 8.76, z1], ivory);
    box(out, 'timber', [x0 - 0.15, 4.22, z0 - 0.15], [x1 + 0.15, 4.43, z1 + 0.15], timber);
    roofWing(
      out,
      [x0 - 0.55, x1 + 0.55, z0 - 0.44, z1 + 0.44],
      8.69,
      i < 2 ? 2.46 : 2.16,
      i < 2,
      detail,
    );
    if (detail && i < 2)
      for (let j = 0; j < 10; j++) {
        const x = x0 + 1.7 + j * 3.49;
        for (const h of [1.04, 5.12]) {
          front(out, x, h, h + 2.57, z1 + 0.02, 0.78);
          panel(
            out,
            'panels',
            [
              [x - 0.78, h, z0 - 0.02],
              [x + 0.78, h, z0 - 0.02],
              [x + 0.78, h + 2.57, z0 - 0.02],
              [x - 0.78, h + 2.57, z0 - 0.02],
            ],
            [0, 0, -1],
            dark,
          );
        }
      }
    if (detail && i >= 2)
      for (let j = 0; j < 4; j++) {
        const z = z0 + 2.5 + j * 4.46;
        for (const x of [x0 - 0.025, x1 + 0.025])
          for (const h of [1.12, 5.11])
            panel(
              out,
              'panels',
              [
                [x, h, z - 0.78],
                [x, h, z + 0.78],
                [x, h + 2.44, z + 0.78],
                [x, h + 2.44, z - 0.78],
              ],
              [x < x0 ? -1 : 1, 0, 0],
              dark,
            );
      }
  }
  box(out, 'base', [-6.97, 0, 16.56], [11.13, 0.49, 26.43], stone);
  box(out, 'plaster', [-6.84, 0.42, 15.96], [10.99, 4.31, 24.49], ivory);
  box(out, 'plaster', [-6.87, 4.24, 15.93], [11, 9.66, 25.9], pale);
  roofWing(out, [-7.47, 11.6, 15.8, 26.65], 9.61, 2.7, true, detail);
  panel(
    out,
    'tile',
    [
      [-7.21, 4.12, 26.85],
      [11.33, 4.12, 26.85],
      [11.33, 4.91, 25.74],
      [-7.21, 4.91, 25.74],
    ],
    [0, 1, 1],
    [0.51, 0.174, 0.104],
  );
  box(out, 'timber', [-7.21, 3.95, 26.64], [11.33, 4.14, 26.87], timber);
  for (const x of [-6.57, -0.84, 5.01, 10.74]) {
    box(out, 'plaster', [x - 0.2, 0.42, 25.61], [x + 0.2, 9.63, 26.09], ivory);
  }
  for (const x of [-4.89, -2.11, 0.67, 3.45, 6.23, 9.01]) {
    front(out, x, 5.22, 7.97, 25.94, 0.86);
    if (!detail) continue;
    for (let side of [-1, 1]) {
      const u = x + side * 0.86,
        v = u + side * 0.33;
      panel(
        out,
        'timber',
        [
          [u, 5.26, 25.985],
          [v, 5.26, 26.63],
          [v, 7.93, 26.63],
          [u, 7.93, 25.985],
        ],
        [0, 0, 1],
        timber,
      );
    }
    const n = detail > 1 ? 14 : 7;
    const fan = (i, r) => [
      x + r * Math.cos((i * Math.PI) / n),
      7.97 + r * Math.sin((i * Math.PI) / n),
      25.95,
    ];
    for (let i = 0; i < n; i++) {
      const p = [[x, 7.97, 25.95], fan(i, 0.88), fan(i + 1, 0.88)];
      out.addTriangle(
        'panels',
        'palette:#ffffff',
        p,
        [0, 0, 1],
        [
          [0.5, 0],
          [1, 1],
          [0, 1],
        ],
        dark,
      );
      if (detail > 1 && i % 2 === 0)
        tube(
          out,
          'plaster',
          [x, 7.97, 25.984],
          fan(i, 0.87).map((v, j) => (j === 2 ? v + 0.034 : v)),
          0.035,
          pale,
          4,
        );
    }
    box(out, 'timber', [x - 0.91, 5.18, 25.91], [x + 0.91, 5.27, 26.09], jade);
  }
  for (const x of [-4.65, -1.34, 5.4, 8.68]) front(out, x, 1.23, 3.46, 24.52, 0.86);
  front(out, 2.06, 0.5, 3.9, 24.52, 1.5);
  if (detail)
    for (const x of [0.21, 3.9])
      tube(out, 'timber', [x, 4.30, 25.44], [x, 3.38, 25.44], 0.18, [0.54, 0.055, 0.034], 8);
}
export const buildSkyline = outward((out) => mansion(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => mansion(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => mansion(out, 2), { maxTriangles: 16000 });
