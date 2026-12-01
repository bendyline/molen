/** The three mapped Azuri towers on a shared Eko Atlantic retail podium. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  frame: { slot: 'wall', graph: 'concrete_panel', roughness: 0.75, metallic: 0 },
  terrace: { slot: 'roof', graph: 'membrane', roughness: 0.87, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.13 },
  clay: {
    slot: 'wall',
    localRef: 'palette:#aa786a',
    name: 'warm residential accent panels',
    roughness: 0.78,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#62838a',
    name: 'dark blue-green glazing',
    roughness: 0.25,
    metallic: 0.2,
  },
  water: {
    slot: 'foundation',
    localRef: 'palette:#468285',
    name: 'quiet terrace pool surface',
    roughness: 0.25,
    metallic: 0.13,
  },
};
const ivory = [0.75, 0.72, 0.64];
const limestone = [0.59, 0.57, 0.49];
const warm = [0.52, 0.28, 0.22];
const deckPaving = [0.55, 0.43, 0.34];
const cool = [0.31, 0.4, 0.42];
const shadow = [0.21, 0.27, 0.28];
const glassTint = [
  [0.28, 0.34, 0.36],
  [0.32, 0.41, 0.42],
  [0.26, 0.34, 0.37],
];
const towers = [
  { type: 'oban', x: -18.84, z: -1.7, w: 34.0, d: 30.6, height: 146, floors: 32 },
  { type: 'orun', x: 45.06, z: -1.7, w: 31.6, d: 29.8, height: 139, floors: 32 },
  { type: 'zuna', x: -7.26, z: 63.27, w: 35.8, d: 29.7, height: 124.5, floors: 28 },
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function podium(out, detail) {
  box(out, 'base', [-43.8, 0, -23.6], [65.8, 0.64, 84.1], limestone);
  box(out, 'frame', [-40.8, 0.62, -21.1], [63.5, 6.8, 81.8], ivory);
  box(out, 'terrace', [-42, 6.74, -22.2], [64.6, 7.21, 82.7], limestone);
  box(out, 'frame', [-39.1, 7.19, -18.8], [62.9, 10.8, 43.2], ivory);
  box(out, 'terrace', [-40.6, 10.78, -20], [64.4, 11.22, 44.2], limestone);
  box(out, 'frame', [-22.5, 7.18, 43.2], [19.6, 10.8, 77.3], ivory);
  box(out, 'terrace', [-23.2, 10.78, 42.9], [20.3, 11.22, 78], limestone);
  if (detail === 'skyline') return;
  const n = detail === 'master' ? 21 : 11;
  for (let i = 0; i < n; i++) {
    const x = -37.5 + (i * 98) / n;
    const w = 98 / n - 0.53;
    face(
      out,
      'glass',
      [
        [x, 1.11, 81.83],
        [x + w, 1.11, 81.83],
        [x + w, 5.75, 81.83],
        [x, 5.75, 81.83],
      ],
      shadow,
    );
    face(
      out,
      'glass',
      [
        [x + w, 1.11, -21.14],
        [x, 1.11, -21.14],
        [x, 5.75, -21.14],
        [x + w, 5.75, -21.14],
      ],
      shadow,
    );
  }
  for (const x of [-33.4, 27.9]) {
    box(out, 'frame', [x, 11.21, 21.25], [x + 22.8, 11.55, 38.1], deckPaving);
    box(out, 'water', [x + 0.56, 11.55, 21.91], [x + 22.24, 11.6, 37.39], [0.27, 0.45, 0.46]);
  }
}

function tower(out, tower, detail) {
  const { type, x, z, w, d, height, floors } = tower;
  const roofY = height - (type === 'oban' ? 5.2 : 3.9);
  const start = 10.77;
  const topHall = type === 'zuna' ? 3.0 : 1.85;
  box(
    out,
    'glass',
    [x - w / 2, start, z - d / 2],
    [x + w / 2, roofY, z + d / 2],
    type === 'zuna' ? shadow : cool,
  );
  box(
    out,
    'frame',
    [x - w / 2 - 0.36, roofY, z - d / 2 - 0.36],
    [x + w / 2 + 0.36, roofY + 0.69, z + d / 2 + 0.36],
    ivory,
  );
  box(
    out,
    'frame',
    [x - w / 2 + topHall, roofY + 0.6, z - d / 2 + topHall],
    [x + w / 2 - topHall, height - 0.62, z + d / 2 - topHall],
    ivory,
  );
  box(
    out,
    'terrace',
    [x - w / 2 + topHall - 0.21, height - 0.62, z - d / 2 + topHall - 0.21],
    [x + w / 2 - topHall + 0.21, height, z + d / 2 - topHall + 0.21],
    limestone,
  );
  const strands = [
    [w, (a, y, dist) => [x + a, y, z + d / 2 + dist]],
    [d, (a, y, dist) => [x + w / 2 + dist, y, z - a]],
    [w, (a, y, dist) => [x - a, y, z - d / 2 - dist]],
    [d, (a, y, dist) => [x - w / 2 - dist, y, z + a]],
  ];
  for (const [side, [span, put]] of strands.entries()) {
    const one = type === 'zuna' ? 0.8 : 1.39;
    const posts = detail === 'master' ? 9 : detail === 'district' ? 5 : 4;
    for (let i = 0; i < posts; i++) {
      const u = -span / 2 + ((span - one) * i) / (posts - 1);
      const width = i === 0 || i === posts - 1 ? one : one * 0.65;
      const p = [
        put(u, start, 0.12),
        put(u + width, start, 0.12),
        put(u + width, roofY, 0.12),
        put(u, roofY, 0.12),
      ];
      face(out, 'frame', p, ivory);
    }
    if (type !== 'zuna') {
      const a = side % 2 === 0 ? span * 0.22 : -span * 0.41;
      const b = a + span * 0.1;
      face(
        out,
        'clay',
        [
          put(a, start + 1, 0.16),
          put(b, start + 1, 0.16),
          put(b, roofY - 5, 0.16),
          put(a, roofY - 5, 0.16),
        ],
        warm,
      );
    }
    if (detail === 'skyline') continue;
    const period = detail === 'master' ? 1 : 3;
    const lanes = detail === 'master' ? 6 : 4;
    for (let floor = 0; floor < floors; floor += period) {
      const y = start + ((roofY - start) * floor) / floors;
      const y1 = y + 0.18;
      const shelf = side % 2 === 0 && type !== 'zuna' ? 0.87 : 0.16;
      face(
        out,
        'frame',
        [
          put(-span * 0.5, y, shelf),
          put(span * 0.5, y, shelf),
          put(span * 0.5, y1, shelf),
          put(-span * 0.5, y1, shelf),
        ],
        ivory,
      );
      if (shelf > 0.2) {
        face(
          out,
          'frame',
          [
            put(-span * 0.5, y, 0),
            put(span * 0.5, y, 0),
            put(span * 0.5, y, shelf),
            put(-span * 0.5, y, shelf),
          ],
          limestone,
        );
        face(
          out,
          'trim',
          [
            put(-span * 0.5, y1 + 0.04, shelf),
            put(span * 0.5, y1 + 0.04, shelf),
            put(span * 0.5, y1 + 0.32, shelf),
            put(-span * 0.5, y1 + 0.32, shelf),
          ],
          cool,
        );
        face(
          out,
          'frame',
          [
            put(-span * 0.5, y1, shelf),
            put(span * 0.5, y1, shelf),
            put(span * 0.5, y1, 0),
            put(-span * 0.5, y1, 0),
          ],
          limestone,
        );
      }
      const upper = start + ((roofY - start) * Math.min(floor + period, floors)) / floors - 0.1;
      for (let j = 0; j < lanes; j++) {
        const u = -span * 0.48 + (span * 0.96 * j) / lanes;
        const v = u + (span * 0.96) / lanes - 0.12;
        face(
          out,
          'glass',
          [
            put(u, y + 0.24, 0.05),
            put(v, y + 0.24, 0.05),
            put(v, upper, 0.05),
            put(u, upper, 0.05),
          ],
          glassTint[(floor + j + side) % 3],
        );
      }
    }
  }
}

function complex(out, detail) {
  podium(out, detail);
  for (const block of towers) tower(out, block, detail);
}
export const buildModel = (out) => complex(out, 'master');
export const buildDistrict = (out) => complex(out, 'district');
export const buildSkyline = (out) => complex(out, 'skyline');
