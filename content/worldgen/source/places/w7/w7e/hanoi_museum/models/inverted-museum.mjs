/** Four progressively wider square gallery tiers and pinwheel skylights at Hanoi Museum. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  quad4,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.85, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0.02 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.17 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.13 },
};
const cream = [0.793, 0.763, 0.699],
  gray = [0.598, 0.605, 0.567],
  overhang = [0.535, 0.526, 0.487];
const glass = [0.158, 0.289, 0.295],
  stone = [0.571, 0.546, 0.506],
  roofGray = [0.67, 0.687, 0.631];
const tint = (rgb, m) => rgb.map((v) => v * m);
const face = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);

// Lower hall and each successive overhang are independently retained survey footprints.
export const galleryOutlines = [
  [
    [-28.9953, -29.9681],
    [29.2623, -29.9681],
    [29.197, 29.2924],
    [-29.0606, 29.2924],
  ],
  [
    [-37.6809, -36.9641],
    [36.5184, -36.7],
    [36.3063, 37.89],
    [-38.0623, 37.8473],
  ],
  [
    [-47.4467, -47.5941],
    [46.7056, -46.8046],
    [45.7988, 47.9599],
    [-48.1322, 47.3397],
  ],
  [
    [-54.2307, -55.2408],
    [53.9096, -53.9273],
    [53.8589, 56.2321],
    [-56.0137, 55.3479],
  ],
];
const entranceLevel = 1.34;
const siteBase = -4.7;

function plate(out, slot, outline, low, high, color) {
  const ring = outwardRing(outline);
  const bottom = ring.map(([x, z]) => [x, low, z]);
  const top = ring.map(([x, z]) => [x, high, z]);
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;
    quad4(out, slot, bottom[i], bottom[next], top[next], top[i], color);
  }
  quad4(out, slot, ...top, color);
  quad4(out, slot, ...bottom.reverse(), color);
}

function galleries(out, tier) {
  const elevations = [
    [entranceLevel, 6.82],
    [6.82, 13.45],
    [13.45, 20.2],
    [20.2, 27.91],
  ];
  for (const [index, [low, high]] of elevations.entries()) {
    const outline = outwardRing(galleryOutlines[index]);
    const center = outline.reduce(([x, z], [u, v]) => [x + u / 4, z + v / 4], [0, 0]);
    const scale = [0.953, 0.87, 0.879, 0.872][index];
    const inner = outline.map((p) => p.map((a, i) => center[i] + (a - center[i]) * scale));
    plate(out, 'wall', outline, high - 1.47, high, tint(cream, 0.91 + index * 0.02));
    plate(out, 'wall', inner, low, low + 0.18, tint(overhang, 0.94));
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4;
      const wall = wallFace(inner[side], inner[next]);
      const p = (u, y, d = 0) => wall.P(wall.length * u, y, d);
      const panels = Math.max(
        4,
        Math.round(wall.length / (tier === 'master' ? 2.63 : tier === 'district' ? 5 : 11.5)),
      );
      for (let i = 0; i < panels; i++) {
        const u = i / panels,
          v = (i + 1) / panels;
        const s = 0.79 + ((i * 11 + side * 7 + index * 3) % 12) * 0.039;
        face(
          out,
          'glass',
          [p(u, low + 0.17), p(v, low + 0.17), p(v, high - 1.47), p(u, high - 1.47)],
          tint(glass, s),
        );
        if (tier === 'skyline') continue;
        const offset = Math.min(0.18 / wall.length, 0.024);
        face(
          out,
          'trim',
          [
            p(u, low + 0.17, 0.098),
            p(u + offset, low + 0.17, 0.098),
            p(u + offset, high - 1.47, 0.098),
            p(u, high - 1.47, 0.098),
          ],
          gray,
        );
        const mid = low + (high - 1.47 - low) * 0.29 + (side % 2 === 0 ? 0.09 : -0.09);
        face(
          out,
          'trim',
          [p(u, mid, 0.093), p(v, mid, 0.093), p(v, mid + 0.105, 0.093), p(u, mid + 0.105, 0.093)],
          tint(gray, 0.94),
        );
      }
      if (index === 0 && tier !== 'skyline') {
        const left = 0.5 - 2.32 / wall.length;
        const right = 0.5 + 2.32 / wall.length;
        const sill = low + 0.165;
        const head = low + 3.44;
        face(
          out,
          'glass',
          [p(left, sill, 0.15), p(right, sill, 0.15), p(right, head, 0.15), p(left, head, 0.15)],
          tint(glass, 0.66),
        );
        for (const u of [left, 0.5, right])
          beam(out, 'trim', p(u, sill, 0.19), p(u, head, 0.19), 0.1, 0.1, gray);
        beam(out, 'trim', p(left, head, 0.19), p(right, head, 0.19), 0.09, 0.1, gray);
      }
      if (tier === 'skyline') continue;
      const cladding = tier === 'master' ? 18 : 9;
      const edge = wallFace(outline[side], outline[next]);
      const q = (u, y) => edge.P(edge.length * u, y, 0.032);
      for (let k = 0; k < cladding; k++) {
        const a = k / cladding,
          b = (k + 0.995) / cladding;
        face(
          out,
          'wall',
          [q(a, high - 1.43), q(b, high - 1.43), q(b, high - 0.04), q(a, high - 0.04)],
          tint(cream, 0.9 + ((k * 9 + side * 3 + index) % 9) * 0.017),
        );
      }
    }
  }
}

function upperRoof(out, tier) {
  const ring = galleryOutlines.at(-1);
  plate(out, 'roof', ring, 27.76, 28.52, roofGray);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const p = ([x, z]) => [x * 0.983, 28.67, z * 0.983];
    beam(out, 'wall', p(a), p(b), 1.08, 0.68, cream);
  }
  const transform = (x, y, z, i) =>
    i === 0 ? [x, y, z] : i === 1 ? [z, y, -x] : i === 2 ? [-x, y, -z] : [-z, y, x];
  for (let i = 0; i < 4; i++) {
    const points = [
      [-4.4, 28.75, 8.37],
      [33.3, 28.81, 8.48],
      [28.8, 30.67, -6.2],
      [-4.4, 30.67, -6.2],
    ];
    const top = points.map(([x, y, z]) => transform(x, y, z, i));
    face(out, 'roof', top, tint(roofGray, 0.92 + 0.04 * i));
    const edge = [
      top[3],
      top[2],
      transform(28.8, 28.49, -6.2, i),
      transform(-4.4, 28.49, -6.2, i),
    ].reverse();
    face(out, 'glass', edge, tint(glass, 0.91 + i * 0.033));
    if (tier === 'skyline') continue;
    const num = tier === 'master' ? 16 : 8;
    for (let k = 1; k < num; k++) {
      const x = -4.4 + (33.2 * k) / num;
      const p = (x, y) => transform(x, y, -6.24, i);
      face(
        out,
        'trim',
        [p(x - 0.05, 28.52), p(x + 0.05, 28.52), p(x + 0.05, 30.64), p(x - 0.05, 30.64)],
        gray,
      );
    }
  }
  box(out, 'wall', [-3.7, 28.52, -3.8], [3.7, 30.7, 3.8], tint(cream, 0.9));
}

// Measured normal-grade stair toes are entered on each approach independently.
const approaches = [
  {
    side: 'southeast',
    axis: 1,
    sign: 1,
    edge: 29.2924,
    toe: 36.05,
    count: 11,
    toeGrade: [
      [-6, -0.7503],
      [-3, -0.7515],
      [0, -0.7628],
      [3, -0.7741],
      [6, -0.7854],
    ],
  },
  {
    side: 'northwest',
    axis: 1,
    sign: -1,
    edge: -29.9681,
    toe: -34.1,
    count: 5,
    toeGrade: [
      [-6, 0.456],
      [-3, 0.4871],
      [0, 0.5182],
      [3, 0.5493],
      [6, 0.5234],
    ],
  },
  {
    side: 'northeast',
    axis: 0,
    sign: 1,
    edge: 29.23,
    toe: 38.3,
    count: 24,
    toeGrade: [
      [-6, -2.9531],
      [-3, -3.1412],
      [0, -3.2896],
      [3, -3.4359],
      [6, -3.5822],
    ],
  },
  {
    side: 'southwest',
    axis: 0,
    sign: -1,
    edge: -29.03,
    toe: -33.35,
    count: 7,
    toeGrade: [
      [-6, 0.6706],
      [-3, 0.6422],
      [0, 0.4886],
      [3, 0.2743],
      [6, 0.06],
    ],
  },
];
const project = ({ axis }, u, y, d) => (axis === 1 ? [u, y, d] : [d, y, u]);
export const stairOutlines = approaches.map((e) => {
  const lo = e.toeGrade[0][0],
    hi = e.toeGrade.at(-1)[0];
  return [
    [lo, e.edge],
    [hi, e.edge],
    [hi, e.toe],
    [lo, e.toe],
  ].map(([u, d]) => {
    const [x, , z] = project(e, u, 0, d);
    return [x, z];
  });
});
function site(out, tier) {
  plate(out, 'ground', galleryOutlines[0], siteBase, entranceLevel, stone);
  for (const entry of approaches) {
    const { sign, edge, toe, toeGrade, axis } = entry;
    const count = tier === 'skyline' ? Math.min(4, entry.count) : entry.count;
    const p = (u, y, d) => project(entry, u, y, d);
    const flip = axis === 1 ? sign < 0 : sign > 0;
    const surface = (quad, color) =>
      quad4(out, 'ground', ...(flip ? [...quad].reverse() : quad), color);
    for (let col = 1; col < toeGrade.length; col++) {
      const [a, ya] = toeGrade[col - 1],
        [b, yb] = toeGrade[col];
      for (let i = 0; i < count; i++) {
        const near = toe + ((edge - toe) * i) / count;
        const far = toe + ((edge - toe) * (i + 1)) / count;
        const t = i / (count - 1),
          previous = (i - 1) / (count - 1);
        const topA = ya + (entranceLevel - ya) * t,
          topB = yb + (entranceLevel - yb) * t;
        const prevA = i === 0 ? ya - 0.58 : ya + (entranceLevel - ya) * previous;
        const prevB = i === 0 ? yb - 0.58 : yb + (entranceLevel - yb) * previous;
        surface([p(a, topA, near), p(b, topB, near), p(b, topB, far), p(a, topA, far)], stone);
        surface(
          [p(a, prevA, near), p(b, prevB, near), p(b, topB, near), p(a, topA, near)],
          tint(stone, 0.93),
        );
        if (col === 1)
          surface(
            [p(a, siteBase, far), p(a, siteBase, near), p(a, topA, near), p(a, topA, far)],
            stone,
          );
        if (col === toeGrade.length - 1)
          surface(
            [p(b, siteBase, near), p(b, siteBase, far), p(b, topB, far), p(b, topB, near)],
            stone,
          );
      }
    }
  }
}
function museum(out, tier) {
  galleries(out, tier);
  upperRoof(out, tier);
  site(out, tier);
}
export const buildMaster = outward((out) => museum(out, 'master'), { grade: -3 });
export const buildDistrict = outward((out) => museum(out, 'district'), { grade: -3 });
export const buildSkyline = outward((out) => museum(out, 'skyline'), { grade: -3 });
