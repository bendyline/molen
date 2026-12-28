import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shaft: { slot: 'wall', graph: 'stone_granite', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  coping: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.16 },
};
const pale = rgb('bfb4a4');
const darkPale = rgb('978e7e');
const beige = rgb('ccc0ad');
const base = rgb('8e8575');
const bronze = rgb('48534b');
const gold = rgb('ad9259');
const center = [0, 0];

function solid(out, slot, where, bands, sides, color, top = true) {
  lathe(
    out,
    slot,
    where,
    bands.map(([y, r]) => [y, r, r]),
    sides,
    color,
    { capTop: top },
  );
}
function colonnade(out, detail) {
  const n = detail === 'skyline' ? 10 : 20;
  const segments = detail === 'master' ? 40 : detail === 'district' ? 20 : 10;
  const r = 35.23;
  const angleStart = -Math.PI * 0.025;
  const angleSpan = Math.PI * 1.05;
  const p = (a, r, y) => [r * Math.cos(a) - 3, y, -r * Math.sin(a) - 4.1];
  const arc = (inner, outer, low, high, slot, color) => {
    for (let i = 0; i < segments; i++) {
      const a = angleStart + (angleSpan * i) / segments;
      const b = angleStart + (angleSpan * (i + 1)) / segments;
      quad4(
        out,
        slot,
        p(a, outer, low),
        p(b, outer, low),
        p(b, outer, high),
        p(a, outer, high),
        color,
      );
      quad4(
        out,
        slot,
        p(b, inner, low),
        p(a, inner, low),
        p(a, inner, high),
        p(b, inner, high),
        color,
      );
      quad4(
        out,
        slot,
        p(a, inner, high),
        p(a, outer, high),
        p(b, outer, high),
        p(b, inner, high),
        color,
      );
    }
  };
  arc(r - 0.76, r + 0.85, -1.5, 0.38, 'base', base);
  arc(r - 0.57, r + 0.57, 6.15, 6.77, 'shaft', beige);
  arc(r - 0.63, r + 0.63, 6.77, 7, 'coping', darkPale);
  for (let i = 0; i < n; i++) {
    const t = angleStart + (angleSpan * i) / (n - 1);
    const pos = [r * Math.cos(t) - 3, -r * Math.sin(t) - 4.1];
    solid(
      out,
      'shaft',
      pos,
      [
        [0.38, 0.42],
        [0.57, 0.34],
        [5.73, 0.26],
        [5.84, 0.38],
        [6.15, 0.39],
      ],
      detail === 'master' ? 10 : detail === 'district' ? 5 : 4,
      beige,
      false,
    );
  }
}
function statue(out, detail) {
  for (const [x, z, y, angle] of [
    [-0.92, 0.1, 19.05, -0.55],
    [0.42, 0.47, 19.35, 0.32],
    [0.98, -0.45, 18.93, 0.75],
    [-0.26, -0.61, 19.13, -0.28],
  ]) {
    const body = [x, y + 0.83, z];
    const lean = [Math.cos(angle) * 0.25, Math.sin(angle) * 0.25];
    const neck = [x + lean[0] * 0.58, y + 1.52, z + lean[1] * 0.58];
    const head = [neck[0], y + 1.78, neck[2]];
    if (detail === 'master') {
      sphere(out, 'bronze', body, [0.36, 0.79, 0.32], bronze, 10, 6);
      sphere(out, 'bronze', head, [0.25, 0.33, 0.24], bronze, 10, 6);
      for (const side of [-1, 1]) {
        const sleeve = [x + side * 0.3, y + 1.28, z + lean[1]];
        const hand = [x + side * (angle < 0 ? 0.46 : 0.59), y + 1.55 + side * lean[0], z + 0.26];
        beam(out, 'bronze', sleeve, hand, 0.2, 0.21, bronze);
      }
    } else {
      beam(out, 'bronze', [x, y - 0.26, z], neck, 0.58, 0.49, bronze);
      beam(out, 'bronze', neck, [head[0], head[1] + 0.22, head[2]], 0.39, 0.37, bronze);
    }
  }
  beam(out, 'bronze', [-0.18, 20.2, -0.44], [-0.18, 22.5, -0.44], 0.092, 0.1, bronze);
  quad4(
    out,
    'bronze',
    [-0.18, 22.5, -0.44],
    [0.82, 22.36, -0.52],
    [0.67, 21.74, -0.65],
    [-0.18, 21.79, -0.44],
    bronze,
  );
  quad4(
    out,
    'bronze',
    [-0.18, 21.79, -0.44],
    [0.67, 21.74, -0.65],
    [0.82, 22.36, -0.52],
    [-0.18, 22.5, -0.44],
    bronze,
  );
}
function shaft(out, detail) {
  const sides = detail === 'master' ? 44 : detail === 'district' ? 24 : 8;
  solid(
    out,
    'base',
    center,
    [
      [-1.5, 6.05],
      [0.18, 6.05],
      [0.37, 5.76],
      [0.71, 5.76],
      [0.76, 4.92],
      [1.08, 4.92],
      [1.22, 4.28],
      [2.03, 4.28],
      [2.1, 3.32],
    ],
    sides,
    base,
  );
  solid(
    out,
    'shaft',
    center,
    [
      [1.87, 3.37],
      [3.39, 3.37],
      [3.72, 2.7],
      [5.55, 2.41],
      [7.13, 2.09],
      [8.07, 2.06],
      [17.61, 1.65],
      [17.89, 1.92],
      [18.32, 1.92],
      [18.51, 1.55],
    ],
    sides,
    pale,
  );
  solid(
    out,
    'bronze',
    center,
    [
      [4.45, 2.65],
      [5.9, 2.37],
      [6.31, 2.27],
    ],
    sides,
    bronze,
    false,
  );
  solid(
    out,
    'shaft',
    center,
    [
      [18.42, 1.68],
      [18.8, 1.63],
      [19.05, 1.62],
    ],
    sides,
    darkPale,
  );
  if (detail === 'master') {
    for (let i = 0; i < 16; i++) {
      const a = (i * 2 * Math.PI) / 16;
      const projecting = (r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
      beam(out, 'bronze', projecting(2.45, 4.68), projecting(2.52, 5.64), 0.33, 0.21, bronze);
      sphere(out, 'bronze', projecting(2.48, 5.7), [0.22, 0.23, 0.21], bronze, 6, 4);
    }
    abox(out, 'bronze', [-1.21, 2.61, 3.355], [1.21, 3.21, 3.407], bronze);
    abox(out, 'bronze', [-1.0, 2.74, 3.4], [1.0, 3.0, 3.421], gold);
  }
}
function build(out, detail) {
  colonnade(out, detail);
  shaft(out, detail);
  statue(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
