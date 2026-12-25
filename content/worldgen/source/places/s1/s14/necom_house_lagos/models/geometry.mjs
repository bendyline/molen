/**
 * NECOM House: a pale office slab with terracotta end walls, the round terracotta telephone tower that
 * stands in its northeast face, and the blocks of the old exchange at its foot.
 *
 * +X runs southeast along the slab, +Z faces Old Marina Street and the harbor. The heights share out the
 * published 160.3 m by a photograph; see reference-rights/open-review.md.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  shaft: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'painted terracotta concrete',
    roughness: 0.86,
    metallic: 0,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.13 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'shaded office windows',
    roughness: 0.34,
    metallic: 0.11,
  },
  garden: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96, metallic: 0 },
};
const pale = rgb('c3c3bb');
const pier = rgb('cfcfc8');
const ledge = rgb('b2b1a6');
const terracotta = rgb('a87a45');
const terracottaDark = rgb('8a6236');
const pink = rgb('cfbdb0');
const cream = rgb('c8bfa9');
const gray = rgb('8b8c86');
const darkLouver = rgb('56534f');
const steel = rgb('6f7274');
const lattice = rgb('8f9494');
const olive = rgb('8f8c70');
const green = rgb('5d7443');
const white = rgb('e4e4df');
const black = rgb('2a2c2c');
const panes = ['2f3a3c', '384346', '2a3436'].map(rgb);

const foot = -12.1;
const roofLine = 99.3;
const highRoof = 103.1;
const half = 8.7;
const west = -20.6;
const east = 20.7;
const shaftAt = [6, -8];
const shaftRadius = 4.4;
const detailOf = {
  skyline: { rows: 16, sides: 8, bays: 0 },
  district: { rows: 31, sides: 12, bays: 6 },
  street: { rows: 31, sides: 16, bays: 10, fine: true },
  master: { rows: 31, sides: 28, bays: 10, fine: true, close: true },
};

/** One flat pane, turned so that it faces along the given direction. */
function pane(out, slot, [nx, ny, nz], points, color) {
  const [a, b, c] = points;
  const [u, v] = [
    [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
  ];
  const side =
    (u[1] * v[2] - u[2] * v[1]) * nx +
    (u[2] * v[0] - u[0] * v[2]) * ny +
    (u[0] * v[1] - u[1] * v[0]) * nz;
  quad4(out, slot, ...(side < 0 ? [...points].reverse() : points), color);
}

/** Window bands on one long face. `sign` is the side of the slab, `parts` lists [x0, x1, panes]. */
function windowBands(out, sign, parts, { rows, fine }) {
  const first = 4.6;
  const last = 97.6;
  const pitch = (last - first) / rows;
  const z = sign * half;
  for (let row = 0; row < rows; row++) {
    const sill = first + row * pitch + pitch * 0.34;
    const head = sill + pitch * 0.44;
    for (const [x0, x1, count] of parts) {
      const n = fine ? count : 1;
      for (let i = 0; i < n; i++) {
        const a = x0 + ((x1 - x0) * i) / n + (fine ? 0.22 : 0.1);
        const b = x0 + ((x1 - x0) * (i + 1)) / n - (fine ? 0.22 : 0.1);
        const at = (x, y) => [x, y, z + sign * 0.05];
        pane(
          out,
          'glass',
          [0, 0, sign],
          [at(a, sill), at(b, sill), at(b, head), at(a, head)],
          panes[(row + i) % 3],
        );
      }
      // A sunshade ledge under each band gives the slab its level lines.
      if (fine) {
        const y = sill - 0.16;
        abox(
          out,
          'panel',
          [x0, y - 0.14, Math.min(z, z + sign * 0.42)],
          [x1, y, Math.max(z, z + sign * 0.42)],
          ledge,
        );
      }
    }
  }
}

function slab(out, options) {
  const [cx] = shaftAt;
  const step = cx - shaftRadius - 0.1;
  abox(out, 'panel', [west + 0.6, foot, -half], [step, roofLine, half], pale);
  abox(out, 'panel', [step, foot, -half], [east - 0.6, highRoof, half], pale);
  abox(
    out,
    'roof',
    [west + 1, roofLine, -half + 0.6],
    [step - 0.3, roofLine + 0.12, half - 0.6],
    gray,
  );
  abox(
    out,
    'roof',
    [step + 0.4, highRoof, -half + 0.6],
    [east - 1, highRoof + 0.12, half - 0.6],
    gray,
  );
  // Northeast face: two windows, a blank strip, the round tower, a slotted strip, five windows.
  windowBands(
    out,
    -1,
    [
      [-18, -1.4, 5],
      [13.3, 19.2, 2],
    ],
    options,
  );
  // Harbor face, which no open photograph shows close: the same bands either side of a blank strip.
  windowBands(
    out,
    1,
    [
      [-18, 1.6, 6],
      [10.4, 19.2, 3],
    ],
    options,
  );
  if (options.fine)
    for (let row = 0; row < 31; row++) {
      const y = 6.1 + row * 3;
      pane(
        out,
        'glass',
        [0, 0, -1],
        [
          [-0.9, y, -half - 0.04],
          [0.7, y, -half - 0.04],
          [0.7, y + 0.42, -half - 0.04],
          [-0.9, y + 0.42, -half - 0.04],
        ],
        panes[0],
      );
    }
  // End walls: raised pale piers at the corners and two terracotta panels between them.
  for (const [sign, edge] of [
    [-1, west],
    [1, east],
  ]) {
    const inner = edge - sign * 2.4;
    const x = [Math.min(edge, inner), Math.max(edge, inner)];
    abox(out, 'panel', [x[0], foot, -half - 0.3], [x[1], 104.8, -4.6], pier);
    abox(out, 'panel', [x[0], foot, 4.8], [x[1], 104.2, half + 0.3], pier);
    const back = edge - sign * 0.5;
    const wall = [Math.min(back, inner), Math.max(back, inner)];
    abox(out, 'panel', [wall[0], foot, -4.6], [wall[1], 104.4, -0.4], pier);
    abox(out, 'panel', [wall[0], foot, -0.4], [wall[1], 101, 4.8], pale);
    for (const [z0, z1, top] of [
      [-4.3, -0.5, 95.5],
      [0.1, 4.6, 95.5],
    ]) {
      const p = (z, y) => [back + sign * 0.06, y, z];
      pane(out, 'shaft', [sign, 0, 0], [p(z0, 1), p(z1, 1), p(z1, top), p(z0, top)], terracotta);
      if (options.close)
        for (let y = 6; y < top; y += 6)
          pane(
            out,
            'shaft',
            [sign, 0, 0],
            [
              [z0, y],
              [z1, y],
              [z1, y + 0.14],
              [z0, y + 0.14],
            ].map(([z, h]) => [back + sign * 0.1, h, z]),
            terracottaDark,
          );
    }
  }
  if (!options.bays) return;
  abox(out, 'trim', [-15.5, roofLine + 0.1, -4.5], [-3.5, roofLine + 2.4, 1.5], steel);
  abox(out, 'panel', [14.6, highRoof + 0.1, -5.6], [19, highRoof + 1.9, 3.4], gray);
  // Street lobby below the slab, on the harbor side.
  for (let i = 0; i < options.bays; i++) {
    const x = -17.6 + (i * 35.2) / options.bays;
    const at = (u, y) => [u, y, half + 0.05];
    pane(
      out,
      'glass',
      [0, 0, 1],
      [
        at(x, 0.5),
        at(x + 35.2 / options.bays - 0.5, 0.5),
        at(x + 35.2 / options.bays - 0.5, 3.9),
        at(x, 3.9),
      ],
      panes[i % 3],
    );
  }
  abox(out, 'panel', [-6, 4.05, half], [6, 4.4, half + 0.9], pier);
}

function telephoneTower(out, { sides, fine, close }) {
  const [cx, cz] = shaftAt;
  const turn = (layers, color, slot = 'shaft', capTop = false) =>
    lathe(
      out,
      slot,
      [cx, cz],
      layers.map(([y, r]) => [y, r, r]),
      sides,
      color,
      { capTop },
    );
  // Shaft, the closed drum, the neck and the flat dish that carries the mast.
  turn(
    [
      [foot, shaftRadius],
      [106.6, shaftRadius],
      [108, 7.3],
      [108.2, 7.5],
      [112.8, 7.5],
      [112.8, 4.1],
      [118.2, 4.1],
      [119.9, 7.4],
      [121, 7.4],
    ],
    terracotta,
    'shaft',
    true,
  );
  if (fine)
    for (let y = 3; y < 104; y += 3)
      turn(
        [
          [y, shaftRadius - 0.1],
          [y, shaftRadius + 0.05],
          [y + 0.14, shaftRadius + 0.05],
          [y + 0.14, shaftRadius - 0.1],
        ],
        terracottaDark,
      );
  if (close)
    for (const [y, r] of [
      [113.9, 7.3],
      [122.1, 7.2],
    ])
      turn(
        [
          [y, r - 0.08],
          [y, r],
          [y + 0.1, r],
          [y + 0.1, r - 0.08],
          [y, r - 0.08],
        ],
        steel,
        'trim',
      );
  // Square lattice mast up to the harbor light at the published height.
  const low = 121;
  const top = 157.9;
  const reach = (y) => 2.45 - ((y - low) / (top - low)) * 0.25;
  const corner = (k, y) => {
    const r = reach(y);
    return [cx + [-r, r, r, -r][k], y, cz + [-r, -r, r, r][k]];
  };
  const leg = fine ? 0.3 : 0.55;
  for (let k = 0; k < 4; k++) beam(out, 'trim', corner(k, low), corner(k, top), leg, leg, lattice);
  abox(out, 'trim', [cx - 0.65, low, cz - 0.65], [cx + 0.65, top, cz + 0.65], steel);
  const bays = fine ? 10 : sides > 8 ? 5 : 0;
  for (let bay = 0; bay < bays; bay++) {
    const y0 = low + ((top - low) * bay) / bays;
    const y1 = low + ((top - low) * (bay + 1)) / bays;
    for (let k = 0; k < 4; k++) {
      const next = (k + 1) % 4;
      const thick = fine ? 0.16 : 0.3;
      beam(out, 'trim', corner(k, y1), corner(next, y1), thick, thick, lattice);
      if (fine) beam(out, 'trim', corner(k, y0), corner(next, y1), 0.14, 0.14, lattice);
      if (close) beam(out, 'trim', corner(next, y0), corner(k, y1), 0.14, 0.14, lattice);
    }
  }
  abox(out, 'trim', [cx - 2.4, top, cz - 2.4], [cx + 2.4, top + 0.6, cz + 2.4], lattice);
  lathe(
    out,
    'trim',
    [cx, cz],
    [
      [top + 0.6, 1.15, 1.15],
      [160.3, 1.15, 1.15],
    ],
    Math.min(sides, 12),
    steel,
  );
  if (!fine) return;
  // Dishes round the rim, on every second eighth of the circle.
  for (const [deg, radius] of [
    [20, 0.9],
    [75, 1.1],
    [150, 0.8],
    [215, 1.1],
    [290, 0.9],
  ]) {
    const a = (deg * Math.PI) / 180;
    const out1 = [Math.cos(a), Math.sin(a)];
    const disk = (d) =>
      Array.from({ length: 10 }, (_, i) => {
        const t = (i * Math.PI) / 5;
        const u = radius * Math.cos(t);
        return [
          cx + out1[0] * d - out1[1] * u,
          122.5 + radius * Math.sin(t),
          cz + out1[1] * d + out1[0] * u,
        ];
      });
    const [near, far] = [disk(6.8), disk(7.15)];
    fan(out, 'trim', far, white);
    fan(out, 'trim', near.slice().reverse(), white);
    for (let i = 0; i < 10; i++)
      quad4(out, 'trim', near[i], near[(i + 1) % 10], far[(i + 1) % 10], far[i], white);
    beam(
      out,
      'trim',
      [cx + out1[0] * 6.7, 121, cz + out1[1] * 6.7],
      [cx + out1[0] * 6.7, 122.4, cz + out1[1] * 6.7],
      0.18,
      0.18,
      steel,
    );
  }
}

/** The pink exchange block with its overhanging louvered floors, roof garden and round badge. */
function exchange(out, { bays, fine }) {
  const back = -half + 0.1;
  abox(out, 'panel', [-5.9, foot, -51.4], [18.2, 19, back], pink);
  abox(out, 'panel', [-0.3, 19, -53.5], [20.8, 33, back], pink);
  abox(out, 'panel', [-5.9, 19, -47.6], [-0.3, 33, back], pink);
  abox(out, 'panel', [-5.9, foot, -53.5], [-0.3, 40, -47.6], pink);
  // Terrace walls with planting inside and in front of them.
  extrude(
    out,
    'panel',
    [
      [1.6, -46.5],
      [19.6, -46.5],
      [19.6, -12.6],
      [1.6, -12.6],
    ],
    33,
    37.6,
    gray,
    {
      holes: [
        [
          [2, -46.1],
          [19.2, -46.1],
          [19.2, -13],
          [2, -13],
        ],
      ],
    },
  );
  abox(out, 'garden', [2.02, 33.1, -46.08], [19.18, 35.6, -13.02], green);
  abox(out, 'garden', [2, 33.05, -52.6], [19.6, 33.9, -47.2], green);
  if (!bays) return;
  // Dark louvers between pale fins, spaced as the northeast front shows them.
  const front = (px) => 20.8 - ((px - 72) / 448) * 21.1;
  for (const [a, b] of [
    [85, 115],
    [158, 222],
    [250, 278],
    [305, 385],
    [440, 497],
  ]) {
    const at = (x, y) => [x, y, -53.56];
    pane(
      out,
      'trim',
      [0, 0, -1],
      [at(front(b), 19.4), at(front(a), 19.4), at(front(a), 32.2), at(front(b), 32.2)],
      darkLouver,
    );
  }
  for (let i = 0; i < 6; i++) {
    const z = -50 + i * 6.9;
    const at = (q, y) => [20.86, y, q];
    pane(
      out,
      'trim',
      [1, 0, 0],
      [at(z, 19.4), at(z + 3, 19.4), at(z + 3, 32.2), at(z, 32.2)],
      darkLouver,
    );
  }
  const badge = (radius, d, points = 24) =>
    Array.from({ length: points }, (_, i) => {
      const t = (i * 2 * Math.PI) / points;
      return [15.3 + radius * Math.cos(t), 27.6 + radius * Math.sin(t), -53.56 - d];
    });
  fan(out, 'trim', badge(3, 0.1, fine ? 24 : 12), black);
  fan(out, 'trim', badge(2.75, 0.16, fine ? 24 : 12), white);
  if (!fine) return;
  // Africa in two convex pieces, seen from the northeast (+X lies to the left there).
  const dark = (points) =>
    fan(
      out,
      'trim',
      points.map(([u, v]) => [15.3 - u, 27.6 + v, -53.78]),
      black,
    );
  dark([
    [-1.5, 0.9],
    [-1.3, 0.35],
    [-0.6, 0.1],
    [0.3, 0],
    [1.5, 0.5],
    [0.9, 1.6],
    [-0.6, 1.8],
  ]);
  dark([
    [-0.1, 0.1],
    [0.1, -1],
    [0.45, -2],
    [0.85, -1.9],
    [1.3, -0.9],
    [1.4, 0.4],
  ]);
}

/** The cream annex beside it, six floors of ribbed glass on the mapped arm toward Broad Street. */
function annex(out, { bays, fine }) {
  const wall = west + 0.14; // just inside the plane of the end wall
  abox(out, 'panel', [wall, foot, -64.8], [-6, 23.5, -half + 0.1], cream);
  extrude(
    out,
    'panel',
    [
      [wall, -64.8],
      [-6, -64.8],
      [-6, -half - 0.4],
      [wall, -half - 0.4],
    ],
    23.5,
    24.4,
    cream,
    {
      holes: [
        [
          [wall + 0.4, -64.4],
          [-6.4, -64.4],
          [-6.4, -half - 0.8],
          [wall + 0.4, -half - 0.8],
        ],
      ],
    },
  );
  abox(out, 'roof', [wall + 0.42, 23.5, -64.38], [-6.42, 23.7, -half - 0.82], olive);
  if (!bays) return;
  for (let floor = 0; floor < 6; floor++) {
    const y = 1 + floor * 3.7;
    const strip = (way, points, color) => pane(out, 'glass', way, points, color);
    strip(
      [0, 0, -1],
      [
        [-6.6, y, -64.85],
        [-15.4, y, -64.85],
        [-15.4, y + 2.4, -64.85],
        [-6.6, y + 2.4, -64.85],
      ],
      panes[floor % 3],
    );
    strip(
      [-1, 0, 0],
      [
        [wall - 0.05, y, -63],
        [wall - 0.05, y, -11],
        [wall - 0.05, y + 2.4, -11],
        [wall - 0.05, y + 2.4, -63],
      ],
      panes[(floor + 1) % 3],
    );
    if (fine)
      strip(
        [0, 0, -1],
        [
          [-17.6, y + 1, -64.85],
          [-19, y + 1, -64.85],
          [-19, y + 1.6, -64.85],
          [-17.6, y + 1.6, -64.85],
        ],
        panes[0],
      );
  }
  if (!fine) return;
  for (let i = 0; i <= 5; i++)
    beam(out, 'panel', [-6.6 - i * 1.76, 0.4, -65], [-6.6 - i * 1.76, 23.3, -65], 0.36, 0.4, cream);
  for (let i = 0; i <= 18; i++)
    beam(
      out,
      'panel',
      [wall - 0.15, 0.4, -63 + i * 2.89],
      [wall - 0.15, 23.3, -63 + i * 2.89],
      0.34,
      0.36,
      cream,
    );
}

const necom = (level) =>
  outward((out) => {
    const options = detailOf[level];
    slab(out, options);
    telephoneTower(out, options);
    exchange(out, options);
    annex(out, options);
  });
export const buildModel = necom('master');
export const buildStreet = necom('street');
export const buildDistrict = necom('district');
export const buildSkyline = necom('skyline');
