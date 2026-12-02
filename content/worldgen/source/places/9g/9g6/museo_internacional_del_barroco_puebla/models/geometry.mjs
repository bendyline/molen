import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { foundation, outline, roofBlocks, sides, sill } from './plan.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.89 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.71, metallic: 0.12 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.37 },
};
const porcelain = rgb('dedfd7'),
  shadow = rgb('bfc2bc'),
  white = rgb('d4d7cf'),
  stone = rgb('b9bab0');
const steel = rgb('a6b1ae'),
  darkGlass = rgb('415a61'),
  glass = rgb('668085');
const roofing = rgb('a8ada3'),
  joint = rgb('c6c9c2');
const deck = 8.92;
const cap = (x, a, b) => Math.max(a, Math.min(b, x));

function triangle(out, slot, a, b, c, tint) {
  const [x, y, z] = b.map((v, i) => v - a[i]),
    [u, v, w] = c.map((n, i) => n - a[i]);
  if (Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u) > 0.0002)
    tri(out, slot, a, b, c, tint);
}
function quad(out, slot, a, b, c, d, tint) {
  triangle(out, slot, a, b, c, tint);
  triangle(out, slot, a, c, d, tint);
}
function roof(out, slot, rings, y, tint) {
  const points = rings.flat();
  const holes = rings
    .slice(1)
    .map((_, i) => rings.slice(0, i + 1).reduce((n, r) => n + r.length, 0));
  const indices = earcut(points.flat(), holes);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => points[j]);
    const winding = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    const vertices = [a, ...(winding > 0 ? [b, c] : [c, b])].map(([x, z]) => [x, y, z]);
    triangle(out, slot, ...vertices, tint);
  }
}
function straightWall(out, slot, [x0, z0], [x1, z1], bottom, top, tint) {
  quad(out, slot, [x1, bottom, z1], [x0, bottom, z0], [x0, top, z0], [x1, top, z1], tint);
}
function box(out, slot, x0, x1, y0, y1, z0, z1, tint) {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}
function fold(out, side, detail) {
  const { a, b, original, height } = side;
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (span < 0.002) return;
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const nx = dz / span,
    nz = -dx / span;
  const entrance = original === 8;
  const lower = entrance ? 4.63 : 0;
  const amplitude = entrance ? 1.12 : cap(span * 0.155, 0.42, 4.75);
  const stagger = 0.44 + (original % 3) * 0.26;
  const levels = [1, 3, 4, 5][detail];
  const bays =
    span > 14 ? [2, 5, 8, 10][detail] : span > 7 ? [1, 4, 6, 8][detail] : [1, 2, 3, 4][detail];
  const topAt = (u) => height - stagger * (1 - Math.sin(Math.PI * u));
  const at = (u, t, depth = 0) => {
    const h = lower + (topAt(u) - lower) * t;
    const wave = Math.sin(Math.PI * u);
    const skew = original % 2 === 0 ? u : 1 - u;
    const twist = amplitude * (0.23 + 0.77 * t) * t * wave * (0.52 + 0.82 * skew);
    const warp = 0.65 * t * t * (u - 0.5);
    return [
      a[0] + dx * u + (twist + warp - depth) * nx,
      h,
      a[1] + dz * u + (twist + warp - depth) * nz,
    ];
  };
  straightWall(out, 'plinth', a, b, foundation, entrance ? sill.threshold : lower, stone);
  for (let i = 0; i < bays; i++) {
    const q = i / bays,
      r = (i + 1) / bays;
    for (let j = 0; j < levels; j++) {
      const t = j / levels,
        v = (j + 1) / levels;
      quad4(out, 'concrete', at(r, t), at(q, t), at(q, v), at(r, v), porcelain);
      if (detail > 0 && Math.max(at(q, v)[1], at(r, v)[1]) > deck) {
        quad4(
          out,
          'concrete',
          at(q, t, 0.42),
          at(r, t, 0.42),
          at(r, v, 0.42),
          at(q, v, 0.42),
          white,
        );
      }
      if (j === levels - 1) {
        quad(out, 'concrete', at(r, v), at(q, v), at(q, v, 0.42), at(r, v, 0.42), white);
      }
    }
  }
  if (detail === 0) return;
  for (let j = 0; j < levels; j++) {
    const v = j / levels,
      w = (j + 1) / levels;
    quad(out, 'concrete', at(0, w), at(0, w, 0.42), at(0, v, 0.42), at(0, v), white);
    quad(out, 'concrete', at(1, w, 0.42), at(1, w), at(1, v), at(1, v, 0.42), white);
  }
}
function entry(out, detail) {
  const z = sill.glassZ;
  box(out, 'glass', -21.15, 4.3, sill.threshold, 4.62, z - 0.11, z + 0.15, darkGlass);
  const panels = [5, 10, 14, 17][detail];
  for (let j = 0; j <= panels; j++) {
    const x = -21.15 + (25.45 * j) / panels;
    box(out, 'steel', x - 0.046, x + 0.046, sill.threshold, 4.63, z + 0.15, z + 0.23, steel);
  }
  box(out, 'steel', -21.22, 4.38, 3.14, 3.23, z + 0.16, z + 0.25, steel);
  box(out, 'concrete', -21.36, -20.88, sill.threshold, 4.68, z - 0.02, 38.57, shadow);
  box(out, 'concrete', 4.16, 4.56, sill.threshold, 4.68, z - 0.02, 38.57, shadow);
  const head = 4.74;
  const canopy = [
    [-23.45, 37.2],
    [8.65, 36.9],
    [10.31, 43.98],
    [-22.77, 44.51],
  ];
  roof(out, 'concrete', [canopy], head + 0.43, white);
  for (const [i, a] of canopy.entries())
    straightWall(out, 'concrete', a, canopy[(i + 1) % canopy.length], head, head + 0.43, porcelain);
  const [a, b, c, d] = canopy.map(([x, z]) => [x, head, z]);
  quad(out, 'concrete', a, b, c, d, shadow);
  for (const [x, colZ] of [
    [-21.47, 42.8],
    [-16.03, 42.65],
    [3.13, 42.57],
    [8.05, 42.3],
  ])
    box(out, 'steel', x - 0.108, x + 0.108, foundation, head, colZ - 0.108, colZ + 0.108, steel);
  if (detail > 1) {
    const doorZ = z + 0.257;
    for (const [x0, x1] of [
      [-14.1, -10.8],
      [-8.4, -5.2],
      [-2.8, 0.45],
    ]) {
      box(out, 'glass', x0, x1, sill.threshold, 3.14, doorZ, doorZ + 0.015, glass);
      const m = (x0 + x1) / 2;
      for (const x of [x0, m, x1])
        box(
          out,
          'steel',
          x - 0.048,
          x + 0.048,
          sill.threshold,
          3.15,
          doorZ + 0.015,
          doorZ + 0.06,
          steel,
        );
    }
  }
}
function grade(out) {
  const { xs, ys, toe, threshold, glassZ } = sill;
  const ends = sill.toeZs ?? xs.map(() => toe);
  const behind = glassZ - 0.03;
  for (let i = 1; i < xs.length; i++) {
    const x0 = xs[i - 1],
      x1 = xs[i],
      y0 = ys[i - 1],
      y1 = ys[i],
      z0 = ends[i - 1],
      z1 = ends[i];
    quad(
      out,
      'plinth',
      [x0, y0, z0],
      [x1, y1, z1],
      [x1, threshold, behind],
      [x0, threshold, behind],
      white,
    );
    quad(out, 'plinth', [x0, -1.8, z0], [x1, -1.8, z1], [x1, y1, z1], [x0, y0, z0], stone);
    if (i === 1)
      quad(
        out,
        'plinth',
        [x0, -1.8, behind],
        [x0, -1.8, z0],
        [x0, y0, z0],
        [x0, threshold, behind],
        stone,
      );
    if (i === xs.length - 1)
      quad(
        out,
        'plinth',
        [x1, -1.8, z1],
        [x1, -1.8, behind],
        [x1, threshold, behind],
        [x1, y1, z1],
        stone,
      );
  }
}
function tops(out, detail) {
  roof(out, 'roof', [outline], deck, roofing);
  for (const { height, parts } of roofBlocks) {
    for (const rings of parts) {
      roof(out, 'roof', rings, height, roofing);
      for (const [i, a] of rings[0].entries()) {
        const b = rings[0][(i + 1) % rings[0].length];
        straightWall(out, 'concrete', a, b, deck, height, white);
      }
    }
  }
  if (detail === 0) return;
  box(out, 'glass', -76.3, -73.86, 12.899, 13.09, -46.2, -21.5, glass);
  box(out, 'glass', -6.9, -4.8, 13.099, 13.26, -44.2, -14.18, glass);
  box(out, 'glass', -52.3, -47.6, 11.659, 11.82, -53.9, -44.8, glass);
  if (detail > 2) {
    for (const z of [-43, -39, -35, -31, -27])
      box(out, 'steel', -76.3, -73.86, 13.088, 13.115, z - 0.075, z + 0.075, joint);
  }
}
function make(out, detail) {
  for (const side of sides) fold(out, side, detail);
  tops(out, detail);
  entry(out, detail);
  grade(out);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
