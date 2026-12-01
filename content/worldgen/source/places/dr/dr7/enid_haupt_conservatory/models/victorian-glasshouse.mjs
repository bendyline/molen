/** The Haupt Conservatory's double-domed Palm House and ten attached galleries. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.12 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.14,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.72],
  },
};

const tau = 2 * Math.PI;
const ref = 'palette:#ffffff';
const limestone = [0.69, 0.665, 0.62];
const white = [0.88, 0.9, 0.87];
const glaze = [0.36, 0.53, 0.54];
const roofGlass = [0.51, 0.65, 0.636];
const tint = (color, amount) => color.map((v) => v * amount);

function panel(out, slot, points, rgb) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), rgb);
}

function dome(out, center, rings, sides, ribs) {
  function point(theta, layer, offset = 0) {
    const [y, radius] = rings[layer];
    return [
      center[0] + (radius + offset) * Math.cos(theta),
      y + offset * (layer > 4 ? 0.33 : 0),
      center[1] + (radius + offset) * Math.sin(theta),
    ];
  }
  const step = -tau / sides;
  for (let layer = 1; layer < rings.length; layer++) {
    const [, radius, slot] = rings[layer];
    const rgb =
      slot === 'stone' ? limestone : slot === 'frame' ? white : layer > 4 ? roofGlass : glaze;
    for (let i = 0; i < sides; i++) {
      const a = i * step;
      const b = a + step;
      panel(
        out,
        slot,
        [point(a, layer - 1), point(b, layer - 1), point(b, layer), point(a, layer)],
        tint(rgb, slot === 'glass' ? 0.91 + ((i * 17 + layer * 19) % 8) * 0.023 : 1),
      );
      if (!ribs || slot !== 'glass') continue;
      if (rings.length > 12 && (layer === 7 || layer === 15)) {
        const sill = (angle, raise) => {
          const [x, y, z] = point(angle, layer, 0.1);
          return [x, y + raise, z];
        };
        panel(out, 'frame', [sill(a, -0.06), sill(b, -0.06), sill(b, 0.06), sill(a, 0.06)], white);
      }
      const band = 0.045 / Math.max(1, radius);
      panel(
        out,
        'frame',
        [
          point(a + band, layer - 1, 0.07),
          point(a - band, layer - 1, 0.07),
          point(a - band, layer, 0.07),
          point(a + band, layer, 0.07),
        ],
        white,
      );
    }
  }
  const cap = Array.from({ length: sides }, (_, i) => point(i * step, rings.length - 1));
  out.addConvexPolygon('frame', ref, cap, [0, 1, 0], ([x, , z]) => [x, z], white);
}

function palmHouse(out, tier) {
  const sides = tier === 'master' ? 40 : tier === 'district' ? 24 : 16;
  const rings = [
    [0, 15.2, 'stone'],
    [0.92, 15.2, 'stone'],
    [1.2, 15.36, 'frame'],
    [5.54, 15.16, 'glass'],
    [5.9, 15.45, 'frame'],
    [6.15, 15.43, 'frame'],
    [9.45, 14.62, 'glass'],
    [12.7, 12.74, 'glass'],
    [15.3, 9.8, 'glass'],
    [16.82, 6.7, 'glass'],
    [17.03, 6.78, 'frame'],
    [19.95, 6.69, 'glass'],
    [20.26, 6.81, 'frame'],
    [22.64, 6.27, 'glass'],
    [24.3, 4.8, 'glass'],
    [25.41, 2.75, 'glass'],
    [25.86, 1.17, 'glass'],
    [26.3, 0.83, 'frame'],
  ];
  if (tier === 'skyline') {
    const keep = [0, 1, 3, 4, 7, 9, 10, 11, 12, 14, 17];
    dome(
      out,
      [0, 0],
      keep.map((i) => rings[i]),
      sides,
      false,
    );
  } else {
    dome(out, [0, 0], rings, sides, true);
  }
  profile(
    out,
    [
      [26.23, 0.45, 0.45, 'frame', white],
      [26.9, 0.29, 0.29, 'frame', white],
      [27.43, 0.07, 0.07, 'frame', white],
    ],
    8,
  );
}

function greenhouse(out, house, tier) {
  const { center, span, width, eaves, rise, turn = false, hip = 0 } = house;
  const half = span / 2;
  const across = width / 2;
  const detail = tier !== 'skyline';
  const bays =
    tier === 'master'
      ? Math.max(5, Math.round(span / 2.1))
      : detail
        ? Math.max(3, Math.round(span / 3.5))
        : 1;
  const arc = tier === 'master' ? 12 : detail ? 6 : 4;
  const world = (x, y, z) => [center[0] + (turn ? -z : x), y, center[1] + (turn ? x : z)];
  const position = (u, a, raise = 0) => {
    const lift = Math.sin(a);
    return world(u * (half - hip * lift), eaves + rise * lift + raise, across * Math.cos(a));
  };
  const surface = (slot, points, color) =>
    panel(
      out,
      slot,
      points.map((point) => world(...point)),
      color,
    );
  for (const side of [-1, 1]) {
    const z = side * across;
    const wall = (slot, lo, hi, y0, y1, faceZ, color) => {
      const points = [
        [lo, y0, faceZ],
        [hi, y0, faceZ],
        [hi, y1, faceZ],
        [lo, y1, faceZ],
      ];
      surface(slot, side === -1 ? points.reverse() : points, color);
    };
    wall('stone', -half, half, 0, 0.87, z, limestone);
    wall('glass', -half, half, 0.87, eaves, z, glaze);
    const rail = side * (across + 0.05);
    wall('frame', -half, half, eaves - 0.13, eaves + 0.08, rail, white);
    if (detail) {
      wall('frame', -half, half, 0.86, 0.96, rail, white);
      wall('frame', -half, half, eaves - 1.02, eaves - 0.96, rail, white);
      for (let bay = 0; bay <= bays; bay++) {
        const x = -half + span * (bay / bays);
        wall('frame', x - 0.055, x + 0.055, 0.9, eaves, rail, white);
      }
    }
  }

  for (let i = 0; i < arc; i++) {
    const a = (Math.PI * i) / arc;
    const b = (Math.PI * (i + 1)) / arc;
    panel(
      out,
      'glass',
      [position(-1, a), position(1, a), position(1, b), position(-1, b)],
      tint(roofGlass, 0.94 + (i % 3) * 0.038),
    );
    for (const side of [-1, 1]) {
      const pa = position(side, a);
      const pb = position(side, b);
      const base = ([x, , z]) => [x, 0, z];
      const end = [base(pa), base(pb), pb, pa];
      panel(out, 'glass', side === -1 ? end.reverse() : end, glaze);
    }
    if (!detail) continue;
    for (let bay = 0; bay <= bays; bay++) {
      const u = -1 + (2 * bay) / bays;
      const w = 0.07 / half;
      panel(
        out,
        'frame',
        [
          position(u - w, a, 0.065),
          position(u + w, a, 0.065),
          position(u + w, b, 0.065),
          position(u - w, b, 0.065),
        ],
        white,
      );
    }
  }
  if (!detail) return;
  for (const a of [Math.PI * 0.24, Math.PI * 0.5, Math.PI * 0.76]) {
    panel(
      out,
      'frame',
      [
        position(-1, a - 0.009, 0.07),
        position(1, a - 0.009, 0.07),
        position(1, a + 0.009, 0.07),
        position(-1, a + 0.009, 0.07),
      ],
      white,
    );
  }
}

function complex(out, tier) {
  palmHouse(out, tier);
  const count = tier === 'master' ? 24 : tier === 'district' ? 16 : 10;
  const bones = [
    [0, 7.8, 'stone'],
    [1, 7.8, 'stone'],
    [4.72, 7.8, 'glass'],
    [4.95, 7.95, 'frame'],
    [7.9, 6.1, 'glass'],
    [8.68, 4.16, 'frame'],
    [10.52, 3.53, 'glass'],
    [11.34, 1.42, 'glass'],
    [11.64, 0.6, 'frame'],
  ];
  for (const side of [-1, 1]) {
    greenhouse(
      out,
      { center: [side * 32.2, 0], span: 36, width: 10.8, eaves: 4.85, rise: 3.08 },
      tier,
    );
    greenhouse(
      out,
      { center: [side * 62.9, 0], span: 27.1, width: 20, eaves: 5.68, rise: 4.52, hip: 5.3 },
      tier,
    );
    greenhouse(
      out,
      { center: [side * 66, -18.35], span: 25.6, width: 10.8, eaves: 4.7, rise: 3.1, turn: true },
      tier,
    );
    dome(
      out,
      [side * 66, -36.2],
      tier === 'skyline' ? bones.filter((_, i) => i !== 6 && i !== 7) : bones,
      count,
      tier !== 'skyline',
    );
    greenhouse(
      out,
      {
        center: [side * 66, -49.2],
        span: 14.48,
        width: 10.3,
        eaves: 4.56,
        rise: 2.75,
        turn: true,
        hip: 1.85,
      },
      tier,
    );
  }
  box(out, 'stone', [-3.58, 0, 13.5], [3.58, 0.85, 17.83], limestone);
  greenhouse(
    out,
    { center: [0, 16.6], span: 5, width: 6.75, eaves: 3.62, rise: 1.2, turn: true, hip: 0.85 },
    tier,
  );
}

export const buildMaster = (out) => complex(out, 'master');
export const buildDistrict = (out) => complex(out, 'district');
export const buildSkyline = (out) => complex(out, 'skyline');
