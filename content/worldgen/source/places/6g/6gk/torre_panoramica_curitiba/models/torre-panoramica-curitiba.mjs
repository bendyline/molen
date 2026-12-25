import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shaft: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  under: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  gear: { slot: 'roof', graph: 'metal_painted', roughness: 0.62 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
const concrete = ['ccc4b1', 'cac2af', 'cec6b3', 'c9c0ad'].map(rgb),
  mural = rgb('86cfca'),
  red = rgb('a4554b'),
  redDark = rgb('6d3532'),
  slab = rgb('a09a8c'),
  soffit = rgb('75706a'),
  soffitDark = rgb('57534e'),
  rail = rgb('b9b8b0'),
  mullion = rgb('c9d3d4'),
  panes = ['3f86b4', '4b93bf', '3778a6', '5aa0c6'].map(rgb),
  drum = rgb('cfc3aa'),
  dish = rgb('e9e4d6'),
  dishRim = rgb('c9c8c0'),
  dishBack = rgb('9ea09c'),
  sign = rgb('7fcfc9'),
  signBack = rgb('8d9a9c'),
  whip = rgb('c4c6c2');

// Metres above the foot of the shaft. The floor behind the glass is at 95 and the highest mast ends
// at 109.5, as published; the other levels are read from two photographs.
const FOOT = -2;
const SHAFT = 4.15,
  RIM = 11.55,
  GLASS = 11.2,
  FLOOR = 95,
  HEAD = 97.75,
  ROOF = 98.5,
  UNDER = 94.36,
  MURAL = 47.2;
/** Lower edge and radius of the seven platforms, from the lowest to the highest. */
const PLATFORMS = [
  [56.9, 6.2],
  [61.95, 6.2],
  [67, 6.2],
  [72.05, 7.7],
  [77.1, 7.7],
  [82.15, 7.7],
  [87.2, 7.7],
];
const EDGE = 0.36,
  RAIL = 1.2;
/** Eight beams carry every slab; the roof signs stand over three directions 120 degrees apart. */
const BEAM = 27;

const D = Math.PI / 180;
/** A point at an angle in degrees from +Z toward +X. */
const at = (angle, r, y) => [r * Math.sin(angle * D), y, r * Math.cos(angle * D)];
/** Turns a profile [radius, y] about the shaft; it runs up the outside and inward over the top. */
function turn(out, slot, profile, sides, color, start = 0) {
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r0, y0] = profile[j],
      [r1, y1] = profile[j + 1];
    for (let i = 0; i < sides; i++) {
      const a = start + (360 * i) / sides,
        b = start + (360 * (i + 1)) / sides;
      const c = typeof color === 'function' ? color(j, i) : color;
      quad4(out, slot, at(a, r0, y0), at(b, r0, y0), at(b, r1, y1), at(a, r1, y1), c);
    }
  }
}
/** An upright box that faces outward: angle, middle radius, half width, half depth. */
function post(out, slot, angle, r, w, d, y0, y1, color, top = false) {
  const s = Math.sin(angle * D),
    c = Math.cos(angle * D);
  const p = (u, v, y) => [r * s + u * c + v * s, y, r * c - u * s + v * c];
  const ring = [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % 4]];
    quad4(out, slot, p(...a, y0), p(...b, y0), p(...b, y1), p(...a, y1), color);
  }
  if (top) quad4(out, slot, ...ring.map((q) => p(...q, y1)), color);
}

function shaft(out, detail) {
  const sides = [14, 24, 36][detail];
  const lift = [60, 60, 2.6][detail];
  const levels = [FOOT];
  for (let y = lift; y < MURAL - 1; y += lift) levels.push(y);
  levels.push(MURAL);
  turn(
    out,
    'shaft',
    levels.map((y) => [SHAFT, y]),
    sides,
    (j) => concrete[(j * 7) % 4],
  );
  const mid = PLATFORMS[0][0] + 0.1;
  turn(
    out,
    'shaft',
    [
      [SHAFT, MURAL],
      [SHAFT, mid],
    ],
    sides,
    mural,
  );
  if (detail === 0)
    return turn(
      out,
      'shaft',
      [
        [SHAFT, mid],
        [SHAFT, UNDER],
      ],
      sides,
      concrete[0],
    );
  PLATFORMS.forEach(([y], k) => {
    const next = PLATFORMS[k + 1]?.[0] ?? UNDER;
    turn(
      out,
      'shaft',
      [
        [SHAFT, y + EDGE],
        [SHAFT, next + 0.1],
      ],
      sides,
      concrete[(k * 3) % 4],
    );
  });
  if (detail < 2) return;
  // A cable strip runs down the shaft, and small aerials hang on it a third of the way up.
  post(out, 'steel', -33, SHAFT + 0.04, 0.07, 0.05, 0, MURAL, concrete[2]);
  for (const a of [-89, -27, 17, 66, 140, 205]) {
    post(out, 'gear', a, SHAFT + 0.55, 0.16, 0.09, 32.6, 34.4, dish, true);
    post(out, 'steel', a, SHAFT + 0.23, 0.04, 0.24, 33.4, 33.5, rail, true);
  }
}

/** Eight beams under a slab, deep at the shaft and shallow at the edge. */
function beams(out, y, r, deep, wide) {
  for (let i = 0; i < 8; i++) {
    const a = BEAM + 45 * i,
      s = Math.sin(a * D),
      c = Math.cos(a * D);
    const p = (u, v, h) => [v * s + u * c, h, v * c - u * s];
    const inner = SHAFT - 0.05,
      edge = y - 0.12;
    quad4(
      out,
      'under',
      p(-wide, inner, y - deep),
      p(wide, inner, y - deep),
      p(wide, r, edge),
      p(-wide, r, edge),
      redDark,
    );
    for (const u of [-wide, wide]) {
      const side = [p(u, inner, y - deep), p(u, r, edge), p(u, r, y), p(u, inner, y)];
      quad4(out, 'under', ...(u > 0 ? side : side.reverse()), redDark);
    }
  }
}

function platforms(out, detail) {
  const sides = [12, 24, 40][detail];
  PLATFORMS.forEach(([y, r], k) => {
    turn(
      out,
      'under',
      [
        [SHAFT, y + 0.1],
        [r, y + 0.1],
      ],
      sides,
      soffit,
    );
    turn(
      out,
      'steel',
      [
        [r, detail ? y : y],
        [r, y + EDGE],
      ],
      sides,
      red,
    );
    turn(
      out,
      'under',
      [
        [r, y + EDGE],
        [SHAFT, y + EDGE],
      ],
      sides,
      slab,
    );
    if (detail === 0) return;
    beams(out, y + 0.1, r - 0.1, 0.75, detail === 2 ? 0.13 : 0.16);
    const top = y + EDGE + RAIL,
      R = r - 0.06;
    const bar = (h, t) => {
      turn(
        out,
        'steel',
        [
          [R, h],
          [R, h + t],
        ],
        sides,
        rail,
      );
      turn(
        out,
        'steel',
        [
          [R - t, h + t],
          [R - t, h],
        ],
        sides,
        rail,
      );
    };
    bar(top - 0.09, 0.09);
    if (detail === 2) {
      bar(y + EDGE + 0.55, 0.06);
      turn(
        out,
        'steel',
        [
          [R, top],
          [R - 0.09, top],
        ],
        sides,
        rail,
      );
    }
    const posts = [0, 9, 40][detail];
    for (let i = 0; i < posts; i++)
      post(out, 'steel', (360 * (i + 0.5)) / posts, R - 0.05, 0.035, 0.035, y + EDGE, top, rail);
    if (k === 0 && detail === 2)
      for (const a of [-80, -20, 40, 100, 160, 220]) {
        post(out, 'steel', a, r + 0.7, 0.03, 0.7, y + 0.2, y + 0.26, whip, true);
        post(out, 'gear', a, r + 1.4, 0.16, 0.12, y - 0.1, y + 0.2, signBack, true);
      }
  });
}

function head(out, detail) {
  const sides = [16, 24, 48][detail];
  // Coffered underside: rings of panels between the beams with dark joints.
  const rings = detail === 2 ? [SHAFT, 6, 7.85, 9.7, 11.3] : [SHAFT, 11.3];
  rings.slice(1).forEach((r, j) => {
    const joint = detail === 2 ? 0.12 : 0;
    turn(
      out,
      'under',
      [
        [rings[j], UNDER + 0.05],
        [r - joint, UNDER + 0.05],
      ],
      sides,
      soffit,
    );
    if (joint)
      turn(
        out,
        'under',
        [
          [r - joint, UNDER + 0.05],
          [r, UNDER + 0.05],
        ],
        sides,
        soffitDark,
      );
  });
  if (detail) beams(out, UNDER + 0.05, 11.35, 1.5, 0.18);
  if (detail === 2)
    for (let i = 0; i < 24; i++) {
      if (i % 3 === 0) continue;
      const a = BEAM + 15 * i,
        s = Math.sin(a * D),
        c = Math.cos(a * D);
      const p = (u, v) => [v * s + u * c, UNDER + 0.03, v * c - u * s];
      quad4(out, 'under', p(-0.06, 4.2), p(0.06, 4.2), p(0.06, 11.3), p(-0.06, 11.3), soffitDark);
    }
  turn(
    out,
    'steel',
    detail
      ? [
          [11.3, UNDER],
          [RIM, UNDER],
          [RIM, FLOOR],
          [GLASS, FLOOR],
        ]
      : [
          [RIM, UNDER],
          [RIM, FLOOR],
        ],
    sides,
    red,
  );
  // 48 panes, six to every bay between two beams.
  const bays = [16, 24, 48][detail];
  turn(
    out,
    'glass',
    [
      [GLASS, FLOOR],
      [GLASS, HEAD],
    ],
    bays,
    (_, i) => panes[(i * 5 + (i >> 2)) % 4],
    detail === 2 ? BEAM : 0,
  );
  if (detail)
    for (let i = 0; i < bays; i++)
      post(
        out,
        'steel',
        (detail === 2 ? BEAM : 0) + (360 * i) / bays,
        GLASS + 0.02,
        detail === 2 ? 0.05 : 0.08,
        0.05,
        FLOOR,
        HEAD,
        mullion,
      );
  if (detail === 2)
    turn(
      out,
      'steel',
      [
        [GLASS + 0.03, FLOOR + 0.85],
        [GLASS + 0.03, FLOOR + 0.91],
      ],
      sides,
      mullion,
      BEAM,
    );
  turn(
    out,
    'steel',
    detail
      ? [
          [GLASS - 0.1, HEAD],
          [RIM, HEAD],
          [RIM, ROOF],
          [RIM - 0.25, ROOF],
          [RIM - 0.25, ROOF - 0.12],
        ]
      : [
          [RIM, HEAD],
          [RIM, ROOF],
        ],
    sides,
    red,
  );
  turn(
    out,
    'shaft',
    [
      [detail ? RIM - 0.25 : RIM, detail ? ROOF - 0.12 : ROOF],
      [3.5, detail ? ROOF - 0.12 : ROOF],
    ],
    sides,
    slab,
  );

  // Machine room, signs and masts on the roof.
  const room = [10, 16, 24][detail],
    top = 103.2;
  turn(
    out,
    'shaft',
    [
      [3.6, ROOF - 0.12],
      [3.6, top],
    ],
    room,
    drum,
  );
  fan(
    out,
    'shaft',
    Array.from({ length: room }, (_, i) => at((360 * i) / room, 3.6, top)),
    slab,
  );
  if (detail === 2) {
    turn(
      out,
      'shaft',
      [
        [4.3, ROOF - 0.12],
        [4.3, 101.4],
        [3.6, 101.4],
      ],
      room,
      drum,
    );
  }
  for (const a of [BEAM, BEAM + 120, BEAM + 240]) {
    const s = Math.sin(a * D),
      c = Math.cos(a * D);
    const p = (u, v, y) => [v * s + u * c, y, v * c - u * s];
    const lo = ROOF - 0.1,
      hi = 104;
    quad4(out, 'gear', p(-2.8, 9.2, lo), p(2.8, 9.2, lo), p(2.8, 9.2, hi), p(-2.8, 9.2, hi), sign);
    if (!detail) continue;
    const back = 9.05;
    quad4(
      out,
      'gear',
      p(2.8, back, lo),
      p(-2.8, back, lo),
      p(-2.8, back, hi),
      p(2.8, back, hi),
      signBack,
    );
    for (const u of [-2.8, 2.8]) {
      const e = [p(u, 9.2, lo), p(u, back, lo), p(u, back, hi), p(u, 9.2, hi)];
      quad4(out, 'gear', ...(u > 0 ? e : e.reverse()), sign);
    }
    quad4(
      out,
      'gear',
      p(-2.8, 9.2, hi),
      p(2.8, 9.2, hi),
      p(2.8, back, hi),
      p(-2.8, back, hi),
      sign,
    );
    if (detail === 2)
      for (const u of [-2.2, 0, 2.2]) {
        // Struts behind the panel.
        const w = 0.05;
        quad4(
          out,
          'steel',
          p(u - w, 7, lo),
          p(u + w, 7, lo),
          p(u + w, back, hi - 1.2),
          p(u - w, back, hi - 1.2),
          rail,
        );
        quad4(
          out,
          'steel',
          p(u + w, 7, lo),
          p(u - w, 7, lo),
          p(u - w, back, hi - 1.2),
          p(u + w, back, hi - 1.2),
          rail,
        );
      }
  }
  post(
    out,
    'gear',
    40,
    1.2,
    detail === 2 ? 0.07 : 0.1,
    detail === 2 ? 0.07 : 0.1,
    top,
    109.5,
    whip,
    true,
  );
  if (!detail) return;
  const masts = [
    [-60, 3, 108.2, 0.05],
    [-20, 2.6, 106.6, 0.04],
    [170, 2.8, 107.4, 0.05],
    [-76, 10.8, 104.9, 0.09],
    [-59, 10, 105.2, 0.05],
    [71, 10.5, 102.2, 0.05],
    [104, 10.6, 104.4, 0.06],
    [172, 10.4, 103.2, 0.05],
    [205, 10.6, 104.8, 0.06],
  ];
  for (const [a, r, y, w] of masts.slice(0, detail === 2 ? 9 : 4))
    post(out, 'gear', a, r, w, w, r < 4 ? top : ROOF - 0.12, y, whip);
  if (detail < 2) return;
  // Clusters of aerials beside the first sign and opposite it.
  for (const g of [55, 232])
    for (let i = 0; i < 4; i++) {
      post(out, 'gear', g + i * 5, 9.6 - (i % 2), 0.05, 0.05, ROOF - 0.12, 103.4 - i * 0.5, whip);
      post(
        out,
        'gear',
        g + i * 5,
        9.85 - (i % 2),
        0.17,
        0.08,
        100.6 - i * 0.2,
        102.7 - i * 0.4,
        dish,
        true,
      );
    }
}

/** A drum aerial: angle on the tower, height of its middle, reach, radius and turn off outward. */
function drumAerial(out, detail, [angle, y, r, size, yaw = 0]) {
  const sides = detail === 2 ? 18 : 8;
  const a = (angle + yaw) * D,
    s = Math.sin(a),
    c = Math.cos(a);
  const [cx, , cz] = at(angle, r, 0);
  const p = (v, radius, i) => {
    const t = (2 * Math.PI * i) / sides,
      u = radius * Math.cos(t);
    return [cx + v * s + u * c, y + radius * Math.sin(t), cz + v * c - u * s];
  };
  const deep = size * 0.62;
  for (let i = 0; i < sides; i++) {
    quad4(
      out,
      'gear',
      p(-deep, size, i),
      p(-deep, size, i + 1),
      p(0, size, i + 1),
      p(0, size, i),
      dishRim,
    );
    if (detail === 2)
      quad4(
        out,
        'gear',
        p(-deep * 1.45, size * 0.35, i),
        p(-deep * 1.45, size * 0.35, i + 1),
        p(-deep, size, i + 1),
        p(-deep, size, i),
        dishBack,
      );
  }
  fan(
    out,
    'gear',
    Array.from({ length: sides }, (_, i) => p(0, size, i)),
    dish,
  );
  fan(
    out,
    'gear',
    Array.from({ length: sides }, (_, i) =>
      p(detail === 2 ? -deep * 1.45 : -deep, detail === 2 ? size * 0.35 : size, -i),
    ),
    dishBack,
  );
}

// The first eleven stand where a photograph shows them; the rest fill the side it does not show.
const DRUMS = [
  [30, 90, 8.6, 2, -14],
  [64, 88.9, 8.6, 1.95, 14],
  [14, 79.9, 8.6, 2.05, -6],
  [-68, 79.5, 8.6, 2, -8],
  [-43, 84.6, 8.5, 1.35, 30],
  [31, 74.8, 8.5, 1.3, 0],
  [59, 78.9, 8.5, 1, 15],
  [55, 73.7, 8.4, 1, 20],
  [-47, 69.6, 6.9, 0.98, 30],
  [-32, 74.6, 8, 0.5, 20],
  [-22, 64.2, 6.6, 0.45, 0],
  [150, 89.8, 8.6, 2, 0],
  [215, 85, 8.6, 1.9, 0],
  [118, 80.2, 8.6, 1.6, 0],
  [185, 79.6, 8.6, 2, 10],
  [245, 74.9, 8.5, 1.4, 0],
  [160, 74.8, 8.5, 1.9, 0],
  [130, 69.8, 6.9, 0.9, 0],
  [235, 64.6, 6.8, 0.7, 0],
  [-13, 64.1, 6.6, 0.45, 5],
];
function aerials(out, detail) {
  if (!detail) return;
  const list = detail === 2 ? DRUMS : DRUMS.filter((d) => d[3] > 1.5);
  for (const d of list) {
    drumAerial(out, detail, d);
    if (detail === 2) {
      const [y] = PLATFORMS.findLast((q) => q[0] < d[1]);
      post(out, 'steel', d[0], d[2] - d[3] * 0.75, 0.09, 0.09, y + EDGE, d[1], rail);
    }
  }
  if (detail < 2) return;
  // Slim panel aerials along the rails of the three narrow platforms.
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 9; i++) {
      const a = 13 + 40 * i + k * 17,
        y = PLATFORMS[k][0] + EDGE;
      post(out, 'steel', a, 6.05, 0.04, 0.04, y, y + 2.9, rail);
      post(
        out,
        'gear',
        a,
        6.22,
        0.15,
        0.07,
        y + 0.95 + (i % 3) * 0.2,
        y + 2.5 + (i % 3) * 0.2,
        dish,
        true,
      );
    }
}

const wrap = (detail, maxTriangles) =>
  layered(
    outward(
      (out) => {
        shaft(out, detail);
        platforms(out, detail);
        head(out, detail);
        aerials(out, detail);
      },
      { grade: FOOT, maxTriangles, ground: ['under'] },
    ),
    { over: ['under', 'shaft', 'glass', 'steel', 'gear'], grade: FOOT },
  );
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildMaster = wrap(2, 16000);
