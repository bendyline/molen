/** The existing seven-storey Guindy hospital, registered from the native outline and completed exterior. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { transform } from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { lettering } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
  brick: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.83, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#fbffff', roughness: 0.31, metallic: 0.14 },
};

const sandstone = [0.83, 0.708, 0.477];
const cream = [0.89, 0.8, 0.604];
const white = [0.88, 0.886, 0.849];
const terracotta = [0.61, 0.247, 0.158];
const stroke = [0.12, 0.12, 0.109];
const stone = [0.57, 0.55, 0.51];
const grey = [0.62, 0.62, 0.577];
const teal = [0.107, 0.297, 0.282];
const glass = [0.181, 0.242, 0.253];
const silver = [0.6, 0.61, 0.58];

const westWing = [
  [-70.5, 2],
  [-52.1, 2],
  [-52.1, -3],
  [-40, -16],
  [-32.5, -16],
  [-31.7, 45],
  [-32.4, 54.6],
  [-70.5, 54.9],
];
const backWing = [
  [-33.2, -34],
  [4, -34],
  [4, -16],
  [9.2, -16],
  [9.2, -33],
  [50.6, -33],
  [50.6, -38],
  [60.3, -38],
  [60.3, -33],
  [75.8, -33],
  [75.8, -11],
  [63.9, -11],
  [63.9, 4],
  [59.2, 4],
  [59.2, 10],
  [26.9, 10],
  [26.8, 29.8],
  [-32.6, 29.8],
];
const forecourt = [
  [-63.5, 52],
  [-40.2, 52],
  [-31.5, 48.2],
  [-1.7, 48.2],
  [-1.7, 44.7],
  [27.2, 44.7],
  [27.2, 34.1],
  [28.2, 32.4],
  [28.3, 10.4],
  [56.7, 10.4],
  [56.7, 4.4],
  [45.2, 1.5],
  [-34.5, 34.9],
  [-62.9, 42.2],
];
const lobby = [
  [-35.2, 32.7],
  [-23.4, 38.5],
  [12.7, 38.5],
  [26.4, 29.5],
  [26.4, 21.2],
  [-34.5, 21.2],
];
const centralBay = [
  [-34.1, 28.4],
  [-25.4, 37],
  [9.4, 37],
  [22.8, 29.8],
  [22.8, 20],
  [-34.1, 20],
];
const clerestory = [
  [-34, 22],
  [-26.8, 28.9],
  [8.8, 28.9],
  [19.5, 21],
  [19.5, 14],
  [-34, 14],
];

const at = ([x, z], y) => [x, y, z];
const tint = (a, value) => a.map((channel) => channel * value);
const span = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);
const face = (out, slot, p, color) => quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
const signedArea = (ring) =>
  ring.reduce((area, [x, z], i) => {
    const b = ring[(i + 1) % ring.length];
    return area + x * b[1] - z * b[0];
  }, 0);

function top(out, slot, ring, y, color, normalY = 1) {
  const triangles = triangulate(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const p = triangles.slice(i, i + 3).map((j) => at(ring[j], y));
    if (normalFor(...p)[1] * normalY < 0) p.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  }
}

function shell(
  out,
  tier,
  ring,
  { lower, upper, colors, slot = 'wall', floors = 0, baySpacing = 4.0, meshFins = false },
) {
  const reverse = signedArea(ring) > 0;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    const normal = [-dz / length, dx / length].map((value) => (reverse ? -value : value));
    const location = (t, y, offset) =>
      at(
        span(a, b, t).map((v, k) => v + normal[k] * offset),
        y,
      );
    const segment = (slot, u, v, low, high, hue, offset = 0) => {
      const p = [
        location(u, low, offset),
        location(v, low, offset),
        location(v, high, offset),
        location(u, high, offset),
      ];
      face(out, slot, reverse ? p.reverse() : p, hue);
    };
    segment(slot, 0, 1, lower, upper, colors[i % colors.length]);
    if (!floors || length < 2.7) continue;
    const bays = Math.max(
      1,
      Math.floor(
        length / (baySpacing * (tier === 'skyline' ? 2.65 : tier === 'district' ? 1.94 : 1)),
      ),
    );
    const rows = tier === 'skyline' ? Math.ceil(floors / 3) : floors;
    const step = (upper - lower) / rows;
    for (let row = 0; row < rows; row++) {
      const y = lower + step * row,
        base = y + step * 0.26,
        head = y + step * 0.72;
      for (let col = 0; col < bays; col++) {
        const u = (col + 0.145) / bays,
          v = (col + 0.855) / bays;
        if (tier !== 'skyline')
          segment('trim', u - 0.009, v + 0.009, base - 0.105, head + 0.105, white, 0.05);
        segment(
          'glass',
          u,
          v,
          base,
          head,
          tint(glass, 0.92 + ((row * 3 + col) % 4) * 0.055),
          0.1,
        );
        if (tier === 'master' && length / bays > 3.15) {
          const mid = (u + v) / 2,
            strip = 0.027 / length;
          segment('trim', mid - strip, mid + strip, base, head, silver, 0.15);
        }
      }
    }
    if (meshFins && i % 2 === 0 && tier !== 'skyline' && length > 12) {
      // Each fin stands on a bay line, clear of the windows.
      const bayLine = (t) => Math.round(t * bays) / bays;
      for (const t of [0.02, bayLine(1 / 3), bayLine(2 / 3), 0.98]) {
        const lo = lower + 0.11,
          hi = upper - 0.2,
          half = Math.min(0.265 / length, 0.135 / bays);
        segment('wall', t - half, t + half, lo, hi, white, 0.43);
        for (const side of [-1, 1]) {
          const u = t + side * half;
          const p = [
            location(u, lo, 0),
            location(u, lo, 0.43),
            location(u, hi, 0.43),
            location(u, hi, 0),
          ];
          face(out, 'wall', side < 0 === reverse ? p.reverse() : p, white);
        }
      }
    }
  }
  top(out, slot === 'base' ? 'base' : 'roof', ring, upper, colors.at(-1));
}

function entrySign(out) {
  const label = 'KALAIGNAR CENTENARY SUPER SPECIALITY HOSPITAL';
  const width = 25.8;
  const height = 0.49;
  const y = 8.64;
  const z = 48.266;
  const ink = transform(out, 0, [-16.4, 0, 0]);
  lettering(ink, label, { slot: 'trim', width, height, y, z, color: stroke, stroke: 0.062 });
  const extraGlyphs = {
    G: [
      [
        [1, 0.9],
        [0.75, 1],
        [0.25, 1],
        [0, 0.74],
        [0, 0.25],
        [0.24, 0],
        [0.8, 0],
        [1, 0.2],
        [1, 0.46],
        [0.55, 0.46],
      ],
    ],
    Y: [
      [
        [0, 1],
        [0.5, 0.48],
        [1, 1],
      ],
      [
        [0.5, 0.48],
        [0.5, 0],
      ],
    ],
    U: [
      [
        [0, 1],
        [0, 0.28],
        [0.21, 0],
        [0.79, 0],
        [1, 0.28],
        [1, 1],
      ],
    ],
    O: [
      [
        [0.22, 0],
        [0, 0.23],
        [0, 0.77],
        [0.22, 1],
        [0.78, 1],
        [1, 0.77],
        [1, 0.23],
        [0.78, 0],
        [0.22, 0],
      ],
    ],
  };
  const advance = width / label.length;
  for (const [i, character] of [...label].entries()) {
    for (const path of extraGlyphs[character] ?? []) {
      const stations = path.map(([u, v]) => [
        (i - label.length / 2 + u * 0.75) * advance,
        y + v * height,
        z,
      ]);
      for (let k = 1; k < stations.length; k++) {
        beam(ink, 'trim', stations[k - 1], stations[k], 0.062, 0.062, stroke);
      }
    }
  }
}

function portico(out, tier) {
  shell(out, tier, forecourt, {
    slot: 'trim',
    lower: 8.3,
    upper: 9.45,
    colors: [white, white, white, grey],
  });
  top(out, 'trim', forecourt, 8.3, white, -1);
  const columns = [
    [-61.2, 50.5],
    [-49.0, 50.3],
    [-35.5, 47.7],
    [-23.0, 46.9],
    [-11.0, 46.9],
    [2.5, 43.6],
    [15.2, 43.6],
    [25.3, 43.2],
    [27, 34.4],
    [27.2, 24.4],
    [27.4, 13.5],
    [41.4, 9.03],
    [54.2, 9.0],
  ];
  for (const [i, [x, z]] of columns.entries()) {
    const lower = i < 3 ? 1.0 : i < 10 ? 1.85 : 2.8;
    const r = i < 9 ? 0.54 : 0.48;
    box(out, 'wall', [x - r, lower, z - r], [x + r, 8.56, z + r], white);
    if (tier === 'skyline') continue;
    box(
      out,
      'brick',
      [x - r + 0.16, lower + 0.16, z + r - 0.025],
      [x + r - 0.16, 8.28, z + r + 0.023],
      tint(terracotta, 0.73),
    );
    box(
      out,
      'base',
      [x - r - 0.08, lower - 0.43, z - r - 0.08],
      [x + r + 0.08, lower + 0.15, z + r + 0.08],
      stone,
    );
  }
  if (tier === 'master') entrySign(out);
  const landing = [
    [-23, 37.8],
    [13.6, 37.8],
    [15, 43.3],
    [-23, 43.3],
  ];
  shell(out, tier, landing, { lower: 0.25, upper: 2.76, colors: [stone], slot: 'base' });
  for (let tread = 0; tread < 4; tread++)
    box(
      out,
      'base',
      [-16, 2.06, 43.22 + tread * 0.81],
      [11, 2.76 - tread * 0.175, 44.03 + tread * 0.81],
      stone,
    );
  box(out, 'base', [11, 1.98, 37.55], [12.3, 2.78, 44.6], stone);
}

// Generic rooflight: centred on the mapped west/back wing junction, midway along the back wing's
// west edge.
function atriumRoof(out, tier) {
  const pos = [-32.5, -2.1],
    segments = tier === 'skyline' ? 8 : 16;
  const ring = (r, y) =>
    Array.from({ length: segments }, (_, i) => {
      const a = (2 * Math.PI * i) / segments;
      return [pos[0] + r * Math.cos(a), y, pos[1] + r * Math.sin(a)];
    });
  const base = ring(11.1, 29.96),
    topRing = ring(7.5, 31.46);
  for (const [i, p] of base.entries()) {
    const j = (i + 1) % segments;
    const points = [p, base[j], topRing[j], topRing[i]];
    if (normalFor(...points.slice(0, 3))[1] < 0) points.reverse();
    face(out, 'glass', points, tint(teal, 1.34));
    if (tier !== 'skyline') tube(out, 'trim', p, topRing[i], 0.095, silver, 4);
  }
  top(
    out,
    'glass',
    topRing.map(([x, , z]) => [x, z]),
    31.46,
    tint(teal, 1.36),
  );
}

function hospital(out, tier) {
  shell(out, tier, westWing, { lower: 0, upper: 1.95, colors: [stone], slot: 'base' });
  shell(out, tier, backWing, { lower: 0, upper: 2.6, colors: [stone], slot: 'base' });
  shell(out, tier, westWing, {
    lower: 1.95,
    upper: 28.4,
    colors: [cream, sandstone, white, cream],
    floors: 7,
    meshFins: true,
  });
  shell(out, tier, backWing, {
    lower: 2.6,
    upper: 29.85,
    colors: [cream, sandstone, cream, white],
    floors: 7,
    meshFins: true,
  });
  shell(out, tier, lobby, {
    lower: 2.76,
    upper: 9.0,
    colors: [glass, tint(glass, 1.18)],
    slot: 'glass',
  });
  shell(out, tier, centralBay, {
    lower: 9.0,
    upper: 23.05,
    colors: [terracotta, tint(terracotta, 0.89)],
    slot: 'brick',
    floors: 3,
    baySpacing: 4.6,
  });
  shell(out, tier, centralBay, { lower: 23.05, upper: 23.68, colors: [white] });
  shell(out, tier, clerestory, {
    lower: 23.68,
    upper: 32.47,
    colors: [cream, sandstone, white],
    floors: 2,
  });
  box(out, 'trim', [-16.9, 30.1, 28.94], [2.8, 32.45, 29.04], teal);
  if (tier !== 'skyline') {
    for (let i = 0; i <= 13; i++) {
      const x = -25 + i * 2.35;
      box(out, 'trim', [x - 0.053, 2.78, 38.475], [x + 0.053, 8.83, 38.53], silver);
    }
    // Generic rooftop plant: one 12 x 8 m enclosure centred on each mapped wing's bounding box.
    for (const ring of [westWing, backWing]) {
      const xs = ring.map(([x]) => x);
      const zs = ring.map(([, z]) => z);
      const x = (Math.min(...xs) + Math.max(...xs)) / 2;
      const z = (Math.min(...zs) + Math.max(...zs)) / 2;
      box(out, 'wall', [x - 6, 28.2, z - 4], [x + 6, 31.1, z + 4], x < 0 ? white : grey);
    }
  }
  if (tier === 'master') {
    for (let x = -59.4; x < -38.5; x += 0.78) {
      box(out, 'wall', [x - 0.075, 5.9, 54.91], [x + 0.075, 27.8, 55.12], sandstone);
    }
  }
  portico(out, tier);
  atriumRoof(out, tier);
}

export const buildModel = (out) => hospital(out, 'master');
export const buildDistrict = (out) => hospital(out, 'district');
export const buildSkyline = (out) => hospital(out, 'skyline');
