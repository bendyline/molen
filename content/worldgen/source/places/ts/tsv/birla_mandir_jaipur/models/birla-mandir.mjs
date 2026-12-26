/**
 * Birla Mandir (Lakshmi Narayan Temple), Jaipur: one row of three roofs on a marble terrace. From the
 * street front (+Z) to the hill (-Z) stand the porch, the entrance hall under a low dome, the assembly
 * hall under a stepped pyramid and the sanctum under the tall curved tower. Meters; y = 0 is the open
 * terrain at the anchor, `T` the terrace floor. Proportions were measured on two open photographs.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  spire,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.72 },
  carving: { slot: 'trim', graph: 'plaster_lime', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'stone_marble', roughness: 0.78 },
  stair: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.92 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', name: 'Shaded opening', roughness: 0.9 },
  gilt: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Gilded finial',
    roughness: 0.4,
    metallic: 0.5,
  },
};
const white = rgb('f1eee6'),
  light = rgb('f8f5ee'),
  shadow = rgb('d9d5cb'),
  cream = rgb('eae3d3');
const floor = rgb('e9e5da'),
  rubble = rgb('a99a80'),
  dark = rgb('4b4742'),
  gold = rgb('c9962f'),
  flag = rgb('d98a1f');

const T = 2.3;
/** The mapped outline of the building is this terrace: 37.4 by 72 m. */
const terrace = { x: 18.7, z0: -36, z1: 36, deep: -8 };
/** Halls from the hill to the street: extent along the row, half width, wall top above the floor. */
const halls = [
  { z0: -15.5, z1: -3.1, half: 7.2, top: 8.6, porch: -9.3 },
  { z0: -3.1, z1: 10.7, half: 7.2, top: 9.0, porch: 3.4 },
  { z0: 10.7, z1: 19.6, half: 7.05, top: 9.0, porch: 14.7 },
];
const axis = { tower: -8.6, pyramid: 3.9, dome: 14.6 };

/** Sloping stone awning around a hall, mitred at the corners. */
function awning(out, x, z0, z1, inner, outer, reach, color, sides, lip) {
  const thick = 0.2;
  const ring = (d, y) => [
    [-x - d, y, z1 + d],
    [x + d, y, z1 + d],
    [x + d, y, z0 - d],
    [-x - d, y, z0 - d],
  ];
  const a = ring(0, T + inner),
    b = ring(reach, T + outer),
    c = ring(reach, T + outer - thick),
    d = ring(0, T + inner - thick);
  ['f', 'r', 'b', 'l'].forEach((side, i) => {
    if (!sides.includes(side)) return;
    const k = (i + 1) % 4;
    quad4(out, 'carving', b[i], b[k], a[k], a[i], color);
    if (lip) quad4(out, 'carving', c[i], c[k], b[k], b[i], color);
    quad4(out, 'carving', d[i], d[k], c[k], c[i], color);
  });
}

/** One carved pillar: square foot, shaft, capital. */
function pillar(out, F, u, d, y0, y1, w, tier) {
  const cut = y0 + (y1 - y0) * 0.62;
  if (tier === 0) return;
  fbox(out, 'carving', F, u - w / 2, u + w / 2, y0, cut, d - w / 2, d + w / 2, light);
  fbox(out, 'carving', F, u - w * 0.4, u + w * 0.4, cut, y1 - 0.5, d - w * 0.4, d + w * 0.4, white);
  fbox(out, 'carving', F, u - w * 0.7, u + w * 0.7, y1 - 0.5, y1, d - w * 0.7, d + w * 0.7, light, {
    bottom: true,
  });
  if (tier === 2)
    fbox(
      out,
      'carving',
      F,
      u - w * 0.62,
      u + w * 0.62,
      cut - 0.12,
      cut + 0.16,
      d - w * 0.62,
      d + w * 0.62,
      light,
      { bottom: true },
    );
}

/** The scalloped arch between two pillars, drawn as a flat carved sheet. */
function torana(out, F, u, half, spring, rise, depth, tier) {
  const cusps = tier === 2 ? 10 : 4;
  const edge = (i, drop) => {
    const a = Math.PI * (1 - i / cusps);
    const scallop = i % 2 ? 0.88 : 1;
    return [
      u + Math.cos(a) * (half - drop) * scallop,
      spring + Math.sin(a) * (rise - drop) * scallop,
    ];
  };
  for (let i = 0; i < cusps; i++) {
    const inner = [edge(i, 0.62), edge(i + 1, 0.62)],
      outer = [edge(i, 0), edge(i + 1, 0)];
    for (const [d, flip] of [
      [depth, false],
      [depth - 0.24, true],
    ]) {
      const p = [inner[0], inner[1], outer[1], outer[0]].map(([a, y]) => F.P(a, y, d));
      quad4(out, 'carving', ...(flip ? [p[1], p[0], p[3], p[2]] : p), light);
    }
    quad4(
      out,
      'carving',
      F.P(...inner[1], depth),
      F.P(...inner[0], depth),
      F.P(...inner[0], depth - 0.24),
      F.P(...inner[1], depth - 0.24),
      light,
    );
  }
}

/** Projecting balcony porch: bench, two pillars, arch, dark doorway, awning and carved parapet. */
function sidePorch(out, F, tier, { half = 2.35, reach = 1.7 } = {}) {
  const wide = half + 0.45;
  fbox(out, 'marble', F, -wide, wide, T, T + 1.95, 0, reach, white);
  if (tier === 2)
    fbox(out, 'carving', F, -wide - 0.12, wide + 0.12, T + 1.72, T + 1.97, 0, reach + 0.12, light);
  // A deep opening behind the pillars reads as shade at every distance.
  const back = 0.05;
  quad4(
    out,
    'shade',
    F.P(-1.55, T + 1.97, back),
    F.P(1.55, T + 1.97, back),
    F.P(1.55, T + 5.2, back),
    F.P(-1.55, T + 5.2, back),
    dark,
  );
  for (const u of [-half, half]) {
    if (tier === 0)
      fbox(out, 'carving', F, u - 0.32, u + 0.32, T + 1.95, T + 5.6, reach - 0.62, reach, light);
    pillar(out, F, u, reach - 0.35, T + 1.95, T + 5.6, 0.6, tier);
  }
  if (tier) torana(out, F, 0, half - 0.3, T + 4.1, 1.45, reach - 0.2, tier);
  if (tier)
    fbox(out, 'marble', F, -wide, wide, T + 5.6, T + 6.0, 0, reach, white, { bottom: true });
  const lo = T + 5.75,
    hi = T + 6.25,
    e = 0.95;
  const p = [
    F.P(-wide - e, lo, reach + e),
    F.P(wide + e, lo, reach + e),
    F.P(wide, hi, reach - 0.1),
    F.P(-wide, hi, reach - 0.1),
  ];
  quad4(out, 'carving', ...p, white);
  quad4(out, 'carving', p[1], F.P(wide + e, lo, 0), F.P(wide, hi, 0), p[2], white);
  quad4(out, 'carving', F.P(-wide - e, lo, 0), p[0], p[3], F.P(-wide, hi, 0), white);
  const under = [p[0], p[1], F.P(wide + e, lo, 0), F.P(-wide - e, lo, 0)].map(([x, y, z]) => [
    x,
    y - 0.16,
    z,
  ]);
  quad4(out, 'carving', under[0], under[3], under[2], under[1], shadow);
  if (tier) {
    quad4(out, 'carving', under[0], under[1], p[1], p[0], light);
    quad4(out, 'carving', under[1], under[2], F.P(wide + e, lo, 0), p[1], light);
    quad4(out, 'carving', under[3], under[0], p[0], F.P(-wide - e, lo, 0), light);
  }
  fbox(out, 'marble', F, -wide, wide, T + 6.0, T + 7.35, 0, reach - 0.25, light);
}

/** The tall porch over the entrance stair. */
function streetPorch(out, tier) {
  const z = halls[2].z1,
    reach = 5.4,
    F = facade([0, z], [1, 0]);
  // Two raised benches carry the pillars; the stair climbs between them.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-4.35, -1.95] : [1.95, 4.35];
    fbox(out, 'marble', F, a, b, T, T + 1.0, 0, reach + 2.4, white);
    fbox(out, 'carving', F, a, b, T + 1.0, T + 2.0, 0, reach + 0.1, light);
  }
  fbox(out, 'marble', F, -1.95, 1.95, T, T + 1.0, 0, reach, floor);
  const steps = tier === 2 ? 6 : tier === 1 ? 3 : 1;
  for (let i = 0; i < steps; i++)
    fbox(
      out,
      'marble',
      F,
      -1.95,
      1.95,
      T,
      T + 1 - (i + 1) / (steps + 1),
      reach + (i * 2.1) / steps,
      reach + ((i + 1) * 2.1) / steps,
      i % 2 ? shadow : floor,
    );
  quad4(
    out,
    'shade',
    F.P(-1.0, T + 1, 0.05),
    F.P(1.0, T + 1, 0.05),
    F.P(1.0, T + 3.5, 0.05),
    F.P(-1.0, T + 3.5, 0.05),
    dark,
  );
  for (const u of [-3.6, -2.45, 2.45, 3.6])
    for (const d of tier === 2 ? [reach - 0.6, 2.3, 0.45] : tier ? [reach - 0.6, 0.45] : []) {
      if (d === 2.3 && Math.abs(u) < 3) continue;
      pillar(out, F, u, d, T + 2, T + 6.9, 0.72, tier);
    }
  if (!tier)
    for (const u of [-3.05, 3.05])
      fbox(out, 'carving', F, u - 0.9, u + 0.9, T + 2, T + 6.9, reach - 1, reach - 0.2, light);
  if (tier) {
    torana(out, F, 0, 2.15, T + 4.75, 1.95, reach - 0.5, tier);
    fbox(out, 'carving', F, -1.35, 1.35, T + 3.7, T + 5.9, 0, 0.14, shadow);
  }
  fbox(out, 'marble', F, -4.15, 4.15, T + 6.9, T + 7.45, 0, reach - 0.1, white, { bottom: true });
  fbox(out, 'carving', F, -4.95, 4.95, T + 7.45, T + 7.68, 0, reach + 0.95, light, {
    bottom: true,
  });
  fbox(out, 'marble', F, -4.15, 4.15, T + 7.68, T + 8.75, 0, reach + 0.05, white);
  if (tier === 2)
    fbox(out, 'carving', F, -4.27, 4.27, T + 8.62, T + 8.82, 0, reach + 0.17, light, {
      bottom: true,
    });
  // Seated figure over the middle of the parapet.
  if (tier) fbox(out, 'carving', F, -0.35, 0.35, T + 8.75, T + 9.7, reach - 0.6, reach - 0.1, light);
}

function hall(out, h, tier) {
  const { z0, z1, half, top } = h;
  abox(out, 'marble', [-half, T, z0], [half, T + top, z1], white);
  // Pilasters step the wall forward beside each porch and break the parapet line, as in the photographs.
  const F = [facade([half, h.porch], [0, -1]), facade([-half, h.porch], [0, 1])];
  if (tier) {
    const run = (z1 - z0) / 2;
    F.forEach((f, side) => {
      const centre = (h.porch - (z0 + z1) / 2) * (side ? 1 : -1);
      for (const u of [-run - centre + 0.75, -3.6, 3.6, run - centre - 0.75]) {
        if (tier === 2) fbox(out, 'marble', f, u - 0.62, u + 0.62, T, T + 5.7, 0, 0.42, white);
        fbox(out, 'marble', f, u - 0.62, u + 0.62, T + 6.2, T + top + 0.12, 0, 0.42, white);
      }
    });
  }
  if (tier)
    abox(out, 'marble', [-half - 0.34, T, z0 + 0.3], [half + 0.34, T + 1.05, z1 - 0.3], shadow);
  awning(out, half, z0, z1, 6.25, 5.75, 1.25, white, 'lr', tier > 0);
  if (tier)
    abox(
      out,
      'carving',
      [-half - 0.16, T + top - 0.28, z0 + 0.12],
      [half + 0.16, T + top + 0.04, z1 - 0.12],
      light,
    );
  for (const f of F) sidePorch(out, f, tier);
}

/** Tall window over a carved stone screen, on a facade frame. */
function windowPair(out, F, u, tier) {
  const rect = (slot, y0, y1, w, d, color) =>
    quad4(
      out,
      slot,
      F.P(u - w, T + y0, d),
      F.P(u + w, T + y0, d),
      F.P(u + w, T + y1, d),
      F.P(u - w, T + y1, d),
      color,
    );
  rect('shade', 3.75, 5.45, 0.55, 0.04, dark);
  if (tier === 2) {
    rect('carving', 1.95, 3.4, 0.55, 0.04, shadow);
    fbox(out, 'carving', F, u - 0.7, u + 0.7, T + 3.45, T + 3.7, 0, 0.12, light, { bottom: true });
  }
}

/** Half profile of the curved tower: height above the terrace floor, half width. */
const towerLine = [
  [8.5, 5.1],
  [11, 5.02],
  [13.4, 4.82],
  [15.8, 4.5],
  [18.2, 4.05],
  [20.4, 3.5],
  [22.6, 2.85],
  [24.6, 2.15],
];
const towerHalf = (y) => {
  const i = Math.max(0, Math.min(towerLine.length - 2, towerLine.findIndex(([v]) => v >= y) - 1));
  const [a, b] = [towerLine[i], towerLine[i + 1]];
  return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
};
/** Square plan with two setbacks at each corner, scaled by its half width. */
const ribbed = (h, tier) => {
  const steps = tier ? [1, 0.93, 0.8] : [1, 0.86];
  const quarter = [];
  // From the middle of +x's face round to the middle of +z's face.
  if (tier)
    quarter.push(
      [steps[0], 0.46],
      [steps[1], 0.46],
      [steps[1], 0.72],
      [steps[2], 0.72],
      [steps[2], 0.8],
      [0.72, 0.8],
      [0.72, 0.93],
      [0.46, 0.93],
      [0.46, 1],
    );
  else quarter.push([1, 0.6], [0.86, 0.86], [0.6, 1]);
  const ring = [];
  for (let q = 0; q < 4; q++)
    for (const [x, z] of quarter) {
      const [c, s] = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ][q];
      ring.push([h * (x * c - z * s), h * (x * s + z * c)]);
    }
  return ring;
};

function cap(out, x, z, y, r, tier, big = false) {
  const sides = big ? (tier === 2 ? 20 : tier ? 12 : 8) : tier === 2 ? 8 : 5;
  profile(
    out,
    [
      [y, r * 0.7, r * 0.7],
      [y + r * 0.22, r, r, 'carving', light],
      [y + r * 0.5, r * 0.92, r * 0.92, 'carving', shadow],
      [y + r * 0.72, r * 0.5, r * 0.5, 'carving', white],
      [y + r * 1.02, r * 0.5, r * 0.5, 'carving', light],
      [y + r * 1.5, r * 0.08, r * 0.08, 'carving', light],
    ].filter((_, i) => tier === 2 || ![2, 4].includes(i)),
    sides,
    [x, z],
  );
}

function sanctumTower(out, tier) {
  const cz = axis.tower;
  const levels = towerLine.filter((_, i) => (tier ? true : [0, 3, 5, 7].includes(i)));
  for (let j = 0; j + 1 < levels.length; j++) {
    const a = ribbed(levels[j][1], tier),
      b = ribbed(levels[j + 1][1], tier);
    a.forEach((p, i) => {
      const k = (i + 1) % a.length;
      quad4(
        out,
        'marble',
        [a[k][0], T + levels[j][0], cz + a[k][1]],
        [p[0], T + levels[j][0], cz + p[1]],
        [b[i][0], T + levels[j + 1][0], cz + b[i][1]],
        [b[k][0], T + levels[j + 1][0], cz + b[k][1]],
        (tier ? Math.floor(i / 2) % 2 : i % 2) ? shadow : white,
      );
    });
  }
  const yTop = levels.at(-1)[0],
    r = 2.15;
  abox(out, 'marble', [-r * 0.9, T + yTop - 0.3, cz - r * 0.9], [r * 0.9, T + yTop, cz + r * 0.9], white);
  cap(out, 0, cz, T + yTop, 1.75, tier, true);
  profile(
    out,
    [
      [T + yTop + 2.3, 0.2, 0.2],
      [T + yTop + 2.8, 0.42, 0.42, 'gilt', gold],
      [T + yTop + 3.3, 0.16, 0.16, 'gilt', gold],
      [T + yTop + 4.2, 0.03, 0.03, 'gilt', gold],
    ],
    tier === 2 ? 8 : 4,
    [0, cz],
  );
  if (tier) {
    abox(out, 'gilt', [-0.04, T + yTop + 1, cz - 1.1], [0.04, T + yTop + 5.6, cz - 1.02], gold);
    quad4(
      out,
      'gilt',
      [0, T + yTop + 4.7, cz - 1.02],
      [0, T + yTop + 5.1, cz + 0.1],
      [0, T + yTop + 5.3, cz + 0.1],
      [0, T + yTop + 5.6, cz - 1.02],
      flag,
    );
  }
  // Each face carries three half towers, one in front of the other, each ending in a ribbed cap.
  if (!tier) return;
  const nested = [
    { top: 14.9, half: 1.15, out: 0.95 },
    { top: 17.9, half: 1.5, out: 0.62 },
    { top: 21.1, half: 1.85, out: 0.3 },
  ];
  for (const along of [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ]) {
    const F = facade([0, cz], along);
    for (const n of nested) {
      const cuts = tier === 2 ? [0, 0.35, 0.65, 0.85, 1] : [0, 0.6, 1];
      const at = (t) => {
        const y = 8.6 + (n.top - 8.6) * t;
        const lean = 1 - 0.55 * t ** 3;
        return { y: T + y, w: n.half * lean, d: towerHalf(y) + n.out * lean };
      };
      for (let i = 0; i + 1 < cuts.length; i++) {
        const a = at(cuts[i]),
          b = at(cuts[i + 1]);
        const inA = a.d - n.out - 0.25,
          inB = b.d - n.out - 0.25;
        quad4(out, 'marble', F.P(-a.w, a.y, a.d), F.P(a.w, a.y, a.d), F.P(b.w, b.y, b.d), F.P(-b.w, b.y, b.d), light);
        quad4(out, 'marble', F.P(a.w, a.y, a.d), F.P(a.w, a.y, inA), F.P(b.w, b.y, inB), F.P(b.w, b.y, b.d), shadow);
        quad4(out, 'marble', F.P(-a.w, a.y, inA), F.P(-a.w, a.y, a.d), F.P(-b.w, b.y, b.d), F.P(-b.w, b.y, inB), shadow);
      }
      const e = at(1),
        [x, , z] = F.P(0, 0, e.d - 0.35);
      cap(out, x, z, e.y - 0.12, n.half * 0.58, tier);
    }
    if (tier === 2) {
      // The balcony window at the foot of the middle rib and the small caps beside it.
      const d = towerHalf(10) + 0.95;
      fbox(out, 'carving', F, -0.75, 0.75, T + 9.2, T + 9.6, d - 0.3, d + 0.6, light, { bottom: true });
      fbox(out, 'carving', F, -0.8, 0.8, T + 10.9, T + 11.1, d - 0.3, d + 0.65, light, { bottom: true });
      fbox(out, 'shade', F, -0.42, 0.42, T + 9.6, T + 10.9, d - 0.3, d + 0.12, dark);
      for (const u of [-0.62, 0.62])
        fbox(out, 'carving', F, u - 0.09, u + 0.09, T + 9.6, T + 10.9, d + 0.35, d + 0.53, light);
      for (const [y, k] of [
        [12.6, 0.62],
        [16.4, 0.6],
      ])
        for (const s of [-1, 1]) {
          const [x, , z] = F.P(s * towerHalf(y) * k, 0, towerHalf(y) * 0.97);
          cap(out, x, z, T + y, 0.42, 1);
        }
    }
  }
}

function assemblyRoof(out, tier) {
  const cz = axis.pyramid,
    y0 = 9.05,
    y1 = 14.6;
  const rows = tier === 2 ? 13 : tier === 1 ? 7 : 1;
  const half = (t) => 6.45 - 5.4 * t;
  for (let i = 0; i < rows; i++) {
    const a = half(i / rows),
      b = half((i + 1) / rows),
      ya = T + y0 + ((y1 - y0) * i) / rows,
      yb = T + y0 + ((y1 - y0) * (i + 1)) / rows;
    if (!tier) {
      const ring = (h, y) => [
        [-h, y, cz + h],
        [h, y, cz + h],
        [h, y, cz - h],
        [-h, y, cz - h],
      ];
      const p = ring(a, ya),
        q = ring(b, yb);
      for (let k = 0; k < 4; k++)
        quad4(out, 'roof', p[k], p[(k + 1) % 4], q[(k + 1) % 4], q[k], cream);
      quad4(out, 'roof', ...q, cream);
      continue;
    }
    // Every course is a dark riser under a pale projecting slab.
    const mid = ya + (yb - ya) * 0.55;
    abox(out, 'roof', [-b - 0.12, ya, cz - b - 0.12], [b + 0.12, mid, cz + b + 0.12], shadow, {
      bottom: false,
    });
    abox(out, 'roof', [-a, mid, cz - a], [a, yb, cz + a], cream);
  }
  profile(
    out,
    [
      [T + y1, 0.95, 0.95],
      [T + y1 + 0.35, 1.0, 1.0, 'carving', light],
      [T + y1 + 0.5, 0.62, 0.62, 'carving', shadow],
      [T + y1 + 0.95, 0.6, 0.6, 'carving', light],
      [T + y1 + 1.05, 0.3, 0.3, 'carving', shadow],
      [T + y1 + 1.95, 0.05, 0.05, 'carving', light],
    ],
    tier === 2 ? 12 : tier ? 6 : 4,
    [0, cz],
  );
}

function entranceDome(out, tier) {
  const cz = axis.dome,
    y0 = 9.0,
    r = 4.0,
    rise = 2.45;
  const n = tier === 2 ? 5 : tier ? 3 : 2;
  const rows = [
    [T + y0, r + 0.1, r + 0.1],
    [T + y0 + 0.18, r + 0.1, r + 0.1, 'carving', light],
  ];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2) * 0.94;
    rows.push([T + y0 + 0.2 + rise * Math.sin(a), r * Math.cos(a), r * Math.cos(a), 'roof', i % 2 ? cream : white]);
  }
  profile(out, rows, tier === 2 ? 24 : tier ? 16 : 8, [0, cz]);
  const y = T + y0 + 0.15 + rise;
  profile(
    out,
    [
      [y, 0.75, 0.75],
      [y + 0.3, 0.8, 0.8, 'carving', light],
      [y + 0.45, 0.42, 0.42, 'carving', shadow],
      [y + 0.8, 0.4, 0.4, 'carving', light],
      [y + 1.45, 0.04, 0.04, 'carving', light],
    ],
    tier === 2 ? 10 : tier ? 6 : 4,
    [0, cz],
  );
}

/** Memorial pavilion beside the main stair. */
function chhatri(out, x, z, tier) {
  const y = T + 0.9;
  abox(out, 'marble', [x - 1.75, T - 3.4, z - 1.75], [x + 1.75, y, z + 1.75], white);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      abox(
        out,
        'carving',
        [x + sx * 1.2 - 0.17, y, z + sz * 1.2 - 0.17],
        [x + sx * 1.2 + 0.17, y + 2.5, z + sz * 1.2 + 0.17],
        light,
        { bottom: false },
      );
  abox(out, 'carving', [x - 1.95, y + 2.5, z - 1.95], [x + 1.95, y + 2.72, z + 1.95], light);
  const rows = tier === 2 ? 5 : tier ? 3 : 1;
  for (let i = 0; i < rows; i++) {
    const r = 1.45 - (1.05 * i) / rows;
    if (!tier) {
      spire(out, 'roof', [x, z], 2.2, 4, y + 2.72, 1.9, cream, { rotation: Math.PI / 4 });
      continue;
    }
    abox(
      out,
      'roof',
      [x - r, y + 2.72 + (1.5 * i) / rows, z - r],
      [x + r, y + 2.72 + (1.5 * (i + 1)) / rows - (tier === 2 ? 0.1 : 0), z + r],
      i % 2 ? white : cream,
      { bottom: false },
    );
    if (tier === 2 && i + 1 < rows)
      abox(
        out,
        'roof',
        [x - r + 0.16, y + 2.72 + (1.5 * (i + 1)) / rows - 0.1, z - r + 0.16],
        [x + r - 0.16, y + 2.72 + (1.5 * (i + 1)) / rows, z + r - 0.16],
        shadow,
        { bottom: false },
      );
  }
  if (tier) cap(out, x, z, y + 4.2, 0.42, 1);
}

/** Railing from a to b on a facade frame: posts, two rails and pierced panels. */
function railing(out, a, b, y, tier) {
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
    length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (!tier) {
    fbox(out, 'carving', F, 0, length, y, y + 1.05, -0.14, 0.14, white);
    return;
  }
  if (tier === 1) fbox(out, 'carving', F, 0, length, y, y + 1.05, -0.08, 0.08, white);
  else {
    fbox(out, 'carving', F, 0, length, y + 0.86, y + 1.05, -0.14, 0.14, light, { bottom: true });
    fbox(out, 'carving', F, 0, length, y, y + 0.2, -0.14, 0.14, white);
  }
  const bays = Math.max(1, Math.round(length / 4));
  for (let i = 0; i <= bays; i++) {
    const u = Math.min(length - 0.18, Math.max(0.18, (length * i) / bays));
    fbox(out, 'carving', F, u - 0.18, u + 0.18, y, y + 1.2, -0.18, 0.18, light);
  }
  const bars = tier === 2 ? Math.round(length / 0.8) : 0;
  const w = 0.24;
  for (let i = 0; i < bars; i++) {
    const u = (length * (i + 0.5)) / bars;
    const p = (du, v, d) => F.P(u + du, v, d);
    quad4(out, 'carving', p(-w, y + 0.2, 0.05), p(w, y + 0.2, 0.05), p(w, y + 0.86, 0.05), p(-w, y + 0.86, 0.05), white);
    quad4(out, 'carving', p(w, y + 0.2, -0.05), p(-w, y + 0.2, -0.05), p(-w, y + 0.86, -0.05), p(w, y + 0.86, -0.05), white);
  }
}

/** Marble terrace on its rubble wall, the street stair and the landing below it. */
function grounds(out, tier) {
  const { x, z0, z1, deep } = terrace,
    landing = { y: T - 3.2, z: 47 },
    stair = 5.2;
  abox(out, 'stair', [-x, deep, z0], [x, T - 0.35, z1], rubble, { bottom: false });
  abox(out, 'marble', [-x - 0.15, T - 0.35, z0 - 0.15], [x + 0.15, T, z1 + 0.15], floor);
  abox(out, 'stair', [-x, deep, z1], [x, landing.y - 0.3, landing.z], rubble, { bottom: false });
  abox(
    out,
    'marble',
    [-x - 0.15, landing.y - 0.3, z1],
    [x + 0.15, landing.y, landing.z + 0.15],
    floor,
  );
  const n = tier === 2 ? 16 : tier ? 8 : 4;
  for (let i = 0; i < n; i++)
    abox(
      out,
      'marble',
      [-stair, landing.y, z1 + (5.6 * i) / n],
      [stair, T - (3.2 * (i + 1)) / (n + 1), z1 + (5.6 * (i + 1)) / n],
      i % 2 ? shadow : floor,
      { bottom: false },
    );
  for (const s of [-1, 1]) chhatri(out, s * 7.0, z1 + 1.4, tier);
  const X = x - 0.1,
    front = z1 - 0.05;
  railing(out, [-X, z0 + 0.1], [-X, front], T, tier);
  railing(out, [X, front], [X, z0 + 0.1], T, tier);
  railing(out, [X, z0 + 0.1], [-X, z0 + 0.1], T, tier);
  railing(out, [-X, front], [-8.8, front], T, tier);
  railing(out, [8.8, front], [X, front], T, tier);
  if (tier) {
    railing(out, [-X, landing.z], [X, landing.z], landing.y, tier);
    railing(out, [X, landing.z], [X, z1 + 0.2], landing.y, tier);
    railing(out, [-X, z1 + 0.2], [-X, landing.z], landing.y, tier);
  }
}

function temple(out, tier) {
  grounds(out, tier);
  for (const h of halls) hall(out, h, tier);
  // Rear balcony towards the hill.
  sidePorch(out, facade([0, halls[0].z0], [-1, 0]), tier, { half: 2.2, reach: 3.1 });
  streetPorch(out, tier);
  if (tier) {
    const front = facade([0, halls[2].z1], [1, 0]);
    for (const u of [-5.35, 5.35]) windowPair(out, front, u, tier);
    for (const side of [-1, 1])
      for (const z of [-3.9, -1.6, 8.7]) {
        const F = side > 0 ? facade([7.2, z], [0, -1]) : facade([-7.2, z], [0, 1]);
        windowPair(out, F, 0, tier);
      }
  }
  sanctumTower(out, tier);
  assemblyRoof(out, tier);
  entranceDome(out, tier);
}

export const buildMaster = outward((out) => temple(out, 2), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => temple(out, 1), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => temple(out, 0), { maxTriangles: 1000 });
