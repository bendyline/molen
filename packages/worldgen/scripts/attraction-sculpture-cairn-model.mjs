/** 'attraction_sculpture_cairn' is Three Cairns, a trio of hand-balanced boulder stacks. A low
 * foreground stack opens the view between two taller ones across a steel-edged gravel circle. */
import './install-deterministic-math.mjs';
import { lathe, linear, ring, triangle } from './attraction-structure-kit.mjs';

const palette = {
  basalt: '#5f6264',
  sandstone: '#b39572',
  slate: '#6f7a82',
  gravel: '#d8d2c4',
  steel: '#3b3f44',
};
const color = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));

function grain(seed) {
  let bits = Math.imul(seed ^ (seed >>> 16), 0x21f0aaad);
  bits = Math.imul(bits ^ (bits >>> 15), 0x735a2d97);
  return ((bits ^ (bits >>> 15)) >>> 0) / 0x100000000;
}

function gravelBed(out) {
  const sides = 24;
  // One closed shell. The inside of the steel lip meets the gravel at a shared edge.
  lathe(
    out,
    'edging',
    [
      [0, -0.2],
      [2.5, -0.2, 'bed', color.gravel],
      [2.5, 0.06],
      [2.49, 0.06],
      [2.49, 0.05],
    ],
    sides,
    color.steel,
    { offset: 0 },
  );
  let outer = ring(0.05, 2.49, sides, 0);
  for (let band = 7; band > 0; band--) {
    const inner = ring(0.05, (2.49 * band) / 8, sides, ((band % 2) * Math.PI) / sides);
    for (const [i, point] of inner.entries()) {
      // A few millimeters of relief break the light on the otherwise level gravel.
      point[1] += 0.008 * (grain(3109 + band * sides + i) - 0.5);
    }
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      triangle(out, 'bed', [outer[i], outer[k], inner[k]], color.gravel);
      triangle(out, 'bed', [outer[i], inner[k], inner[i]], color.gravel);
    }
    outer = inner;
  }
  for (let i = 0; i < sides; i++) {
    triangle(out, 'bed', [outer[i], outer[(i + 1) % sides], [0, 0.05, 0]], color.gravel);
  }
}

// Each stone has two small bearing faces. The shoulders between them are skewed and chipped
// independently, so the load sits on a short facet and the broad ends can cantilever past it.
function boulder(out, x, z, bottom, top, width, depth, yaw, stone, seed) {
  const sides = 10;
  const tilt = (grain(seed + 1) - 0.5) * 0.36;
  const lean = (grain(seed + 2) - 0.5) * 0.35;
  const bluntEnd = (grain(seed + 9) - 0.5) * 0.48;
  const profile = [
    [0, 0.28 + 0.28 * grain(seed + 3)],
    [0.19 + 0.16 * grain(seed + 4), 0.92 + 0.08 * grain(seed + 5)],
    [0.62 + 0.18 * grain(seed + 6), 0.83 + 0.17 * grain(seed + 7)],
    [1, 0.31 + 0.22 * grain(seed + 8)],
  ];
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw);
  const bands = profile.map(([level, radius], band) =>
    Array.from({ length: sides }, (_, i) => {
      const chip = seed + 40 * band + i;
      const angle =
        ((-2 * Math.PI) / sides) * (i + 0.36 * (grain(seed + 17 + i) - 0.5) + (band % 2) * 0.26);
      const r = radius * (0.78 + 0.14 * grain(seed + 370 + i) + 0.12 * grain(chip + 180));
      const along = Math.cos(angle);
      const shoulder = band === 1 || band === 2;
      // One end pinches in and its opposite stays blunt, like a broken heel on a cobble.
      const u = width * (along * r * 0.5 + lean * (level - 0.5));
      const v = depth * Math.sin(angle) * r * 0.5 * (1 + bluntEnd * along);
      const relief = shoulder ? tilt * along + 0.17 * (grain(chip + 210) - 0.5) : 0;
      const y = Math.max(0.06, Math.min(0.94, level + relief));
      return [
        x + u * cos - v * sin,
        bottom + (top - bottom) * (shoulder ? y : level),
        z + u * sin + v * cos,
      ];
    }),
  );
  const baseTint = color[stone];
  const underside = baseTint.map((value) => value * 0.85);
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    triangle(out, 'stone', [[x, bottom, z], bands[0][k], bands[0][i]], underside);
    for (let band = 1; band < bands.length; band++) {
      const lower = bands[band - 1],
        upper = bands[band];
      const tint = band === 1 ? underside : baseTint;
      triangle(out, 'stone', [lower[i], lower[k], upper[k]], tint);
      triangle(out, 'stone', [lower[i], upper[k], upper[i]], tint);
    }
    triangle(out, 'stone', [bands[3][i], bands[3][k], [x, top, z]], baseTint);
  }
}

// From the foot upward: offset X/Z, top elevation, width, depth, turn (radians), rock type.
const stacks = [
  {
    x: -0.8,
    z: -0.43,
    stones: [
      [0, 0, 0.72, 1.1, 0.96, -0.3, 'basalt'],
      [0.09, 0.01, 1.14, 1.0, 0.73, 0.3, 'sandstone'],
      [0.17, -0.01, 1.82, 0.83, 0.78, 0.9, 'slate'],
      [0.05, -0.05, 2.18, 0.97, 0.65, -0.2, 'basalt'],
      [-0.08, -0.03, 2.79, 0.75, 0.67, 0.6, 'sandstone'],
      [-0.02, 0.03, 3.2, 0.65, 0.54, -0.4, 'slate'],
    ],
  },
  {
    x: 0.82,
    z: -0.42,
    stones: [
      [0, 0, 0.72, 1.09, 0.91, 0.36, 'sandstone'],
      [-0.08, 0.05, 1.29, 0.84, 0.71, -0.6, 'basalt'],
      [0.04, 0.02, 1.67, 0.95, 0.74, -0.17, 'slate'],
      [0.13, -0.04, 2.2, 0.67, 0.63, 1.3, 'basalt'],
    ],
  },
  {
    x: 0,
    z: 0.97,
    stones: [
      [0, 0, 0.56, 1.02, 0.9, -0.42, 'slate'],
      [-0.1, 0.04, 1.01, 0.82, 0.75, 0.93, 'sandstone'],
      [0.01, 0.06, 1.3, 0.72, 0.53, 0.15, 'basalt'],
    ],
  },
];

function build(out) {
  gravelBed(out);
  let seed = 6841;
  for (const stack of stacks) {
    let bottom = 0.023;
    for (const [dx, dz, top, width, depth, yaw, stone] of stack.stones) {
      boulder(out, stack.x + dx, stack.z + dz, bottom, top, width, depth, yaw, stone, seed);
      bottom = top - 0.035;
      seed += 701;
    }
  }
}

export const sculptureCairn = {
  id: 'attraction_sculpture_cairn',
  recipe: 'attraction-sculpture-cairn-model.mjs',
  title: 'Three Cairns',
  category: 'sculpture',
  brief:
    'Thirteen rough stones balance in three stacks on pale gravel. The tallest changes its lean halfway up, where a dark stone projects like a shelf beneath the sandstone and slate at its crown.',
  origin:
    'Y=0 is the lawn at the center of the circle. The footing reaches Y=-0.20 m and the shortest cairn faces the +Z approach.',
  scaleBasis:
    'The gravel bed is 5 m across including its 10 mm steel edge. Gravel stands 5 cm above grade and the steel stands 6 cm above grade. The six-, four- and three-stone stacks reach 3.2, 2.2 and 1.3 m above grade on centers 1.6 m apart.',
  palette,
  surfaces: {
    stone: { graph: 'stone_basalt_raw', slot: 'wall', roughness: 0.94, metallic: 0 },
    bed: { graph: 'gravel', slot: 'foundation', roughness: 0.98, metallic: 0 },
    edging: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.35 },
  },
  maxRelief: 0.3,
  hostPlacement: {
    overrideSize: [8, 8],
    surface: 'grass',
    notes:
      'Place at meter scale on a level lawn with room to circle the work. Approach from +Z to see all three heights.',
  },
  limits: 'Static sculpture with fixed stone contacts.',
  qaCameras: [
    { name: 'eye-30m', position: [0, 1.7, 30], lookAt: [0, 1.45, 0] },
    { name: 'close', position: [0.32, 1.7, 3.41], lookAt: [-0.25, 1.54, -0.43] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1.3, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
