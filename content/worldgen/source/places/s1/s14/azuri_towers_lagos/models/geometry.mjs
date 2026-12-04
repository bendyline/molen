/** The three mapped Azuri towers on a shared Eko Atlantic retail podium. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, prism, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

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
  { type: 'oban', x: -19.207018, z: -1.432963, w: 33.9548, d: 30.8284, height: 146, floors: 28, yaw: -0.892185493 },
  { type: 'orun', x: 44.432564, z: -1.455786, w: 35.6646, d: 29.0077, height: 98, floors: 24, yaw: -0.434969402 },
  { type: 'zuna', x: -7.110693, z: 62.768308, w: 32.0104, d: 23.973, height: 130, floors: 23, yaw: -0.41612403 },
];
const podiumOutline = [
  [-45.7023, -5.6185],
  [-25.121, -22.5288],
  [-18.6657, -27.3282],
  [35.0324, -25.117],
  [71.0303, -8.3906],
  [56.9956, 21.3316],
  [3.0498, 85.1354],
  [-29.8686, 70.5877],
];
const podiumLevels = [
  { floor: 0.18, top: 3.48, inset: 1.0 },
  { floor: 3.48, top: 6.83, inset: 0.994 },
  { floor: 6.83, top: 10.14, inset: 0.987 },
  { floor: 10.14, top: 13.46, inset: 0.974 },
  { floor: 13.46, top: 16.84, inset: 0.965 },
];
const details = {
  master: { posts: 9, lanes: 6, period: 1, podiumBays: 14 },
  street: { posts: 7, lanes: 5, period: 2, podiumBays: 10 },
  district: { posts: 5, lanes: 4, period: 3, podiumBays: 7 },
  skyline: { posts: 4, lanes: 4, period: 3, podiumBays: 0 },
};

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function podium(out, detail) {
  const center = [8.63, 7.89];
  const outline = (ratio) => podiumOutline.map(([x, z]) => [
    center[0] + (x - center[0]) * ratio, center[1] + (z - center[1]) * ratio,
  ]);
  prism(out, 'base', podiumOutline, -1.2, 0.22, limestone);
  for (const { floor, top, inset } of podiumLevels) {
    const walls = outline(inset - 0.006);
    prism(out, 'frame', walls, floor, top - 0.15, ivory);
    prism(out, 'terrace', outline(inset), top - 0.15, top, limestone);
    for (let side = 0; side < walls.length; side++) {
      const [x, z] = walls[side];
      const [u, v] = walls[(side + 1) % walls.length];
      const length = Math.hypot(u - x, v - z);
      if (length < 5) continue;
      const slots = Math.max(2, Math.round(length / 63 * details[detail].podiumBays));
      if (detail === 'skyline') continue;
      const north = (v - z) * 0.035 / length;
      const east = (x - u) * 0.035 / length;
      const point = (position, y) => [x + (u - x) * position + north, y, z + (v - z) * position + east];
      for (let bay = 0; bay < slots; bay++) {
        const start = (bay + 0.18) / slots;
        const end = (bay + 0.87) / slots;
        face(out, 'glass', [point(end, floor + 0.49), point(start, floor + 0.49),
          point(start, top - 0.55), point(end, top - 0.55)], shadow);
      }
    }
  }
  if (detail === 'skyline') return;
  for (const x of [-28, 5]) {
    box(out, 'frame', [x, 16.82, 26.2], [x + 17.5, 17.13, 38.8], deckPaving);
    box(out, 'water', [x + 0.59, 17.13, 26.82], [x + 16.91, 17.19, 38.19], [0.27, 0.45, 0.46]);
  }
}

function shaftFrame(out, { x, z, yaw }) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const rotate = ([u, y, v]) => [c * u + s * v, y, -s * u + c * v];
  return {
    addQuad(slot, ref, points, normal, uv, color) {
      const local = points.map(([u, y, v]) => rotate([u - x, y, v - z]));
      out.addQuad(slot, ref, local.map(([u, y, v]) => [u + x, y, v + z]), rotate(normal), uv, color);
    },
  };
}

function tower(out, tower, detail) {
  const { type, x, z, w, d, height, floors } = tower;
  const roofY = height - (type === 'oban' ? 5.2 : 3.9);
  const start = 16.76;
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
    const { posts, period, lanes } = details[detail];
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
  for (const block of towers) tower(shaftFrame(out, block), block, detail);
}
export const buildModel = (out) => complex(out, 'master');
export const buildStreet = (out) => complex(out, 'street');
export const buildDistrict = (out) => complex(out, 'district');
export const buildSkyline = (out) => complex(out, 'skyline');
