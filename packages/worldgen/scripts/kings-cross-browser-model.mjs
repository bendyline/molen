/** King's Cross far silhouette; closer tiers retain the detailed master through bounded reduction. */
import { outward } from './outward-faces.mjs';
import './install-deterministic-math.mjs';
import { loft, normalFor } from './authored-structure-mesh.mjs';
import { box } from './structure-mesh.mjs';

// Foot of the floor slabs and end walls, as in kings-cross-station-model.mjs.
const FOOT = -2;
const TAU = 2 * Math.PI,
  MEANS = {
    brick: [0.6203447773399442, 0.5498229265059562, 0.5049628982589958],
    stone: [0.8863538324344638, 0.8863538324344638, 0.8863538324344638],
    metal: [0.9088893864967214, 0.9088893864967214, 0.9088893864967214],
    slate: [0.5949296246834199, 0.6327938708909794, 0.6537532348745474],
  };
const tint = (s, c) => c.map((v, i) => v * (MEANS[s]?.[i] ?? 1));
const P = (x, y, z) => [x + 34, y, z];
const roofY = (r) =>
  r <= 24
    ? Math.sqrt(Math.max(0, 441 - (r - 24) ** 2))
    : r <= 58
      ? -49 + Math.sqrt(4900 - (r - 24) ** 2)
      : -49 + 1.2 * Math.sqrt(4900 - 34 ** 2) - Math.sqrt(196 - (r - 64.8) ** 2);
const brick = tint('brick', [0.55, 0.46, 0.31]),
  stone = tint('stone', [0.66, 0.61, 0.49]),
  steel = tint('metal', [0.73, 0.74, 0.7]),
  slate = tint('slate', [0.22, 0.24, 0.25]),
  glass = [0.34, 0.43, 0.48];
/** Plain painter: every polygon turned toward the given side. */
function painter(out) {
  function emit(s, r, p, h, _uv, c) {
    p = p.map((v) => v.map(Math.fround));
    for (let i = 1; i < p.length - 1; i++) {
      let t = [p[0], p[i], p[i + 1]],
        n = normalFor(...t);
      if (Math.hypot(...n) < 0.5) continue;
      if (h && n.reduce((v, x, j) => v + x * h[j], 0) < 0) {
        t = [t[0], t[2], t[1]];
        n = normalFor(...t);
      }
      out.addTriangle(
        s,
        r,
        t,
        n,
        t.map((v) => [v[0], v[2]]),
        c,
      );
    }
  }
  const o = Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [k, emit]),
  );
  return { o, face: (p, c, h) => emit('wall', 'palette:#ffffff', p, h, null, c) };
}
const left = (z) => -80 + ((-z - 11) * 28) / 115;
export const buildKingsCrossSkyline = outward(
  function buildKingsCrossSkyline(out) {
    const { o, face } = painter(out);
    for (const cx of [-16.4, 16.4]) {
      box(o, 'wall', P(cx - 15.24, FOOT, -122), P(cx + 15.24, 6.8, 122), brick);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 12,
          b = ((i + 1) * Math.PI) / 12,
          p = (a, z) => P(cx + 15.47 * Math.cos(a), 6.8 + 15.47 * Math.sin(a), z);
        face(
          [p(a, -122), p(b, -122), p(b, 122), p(a, 122)],
          i >= 5 && i < 7 ? [0.18, 0.23, 0.28] : glass,
          [Math.cos(a), Math.sin(a), 0],
        );
      }
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a = (i * Math.PI) / n,
          b = ((i + 1) * Math.PI) / n;
        face(
          [
            P(cx, 7.2, 124.03),
            P(cx + 14.65 * Math.cos(a), 7.2 + 14.65 * Math.sin(a), 124.03),
            P(cx + 14.65 * Math.cos(b), 7.2 + 14.65 * Math.sin(b), 124.03),
          ],
          glass,
          [0, 0, 1],
        );
        face(
          [
            P(cx + 14.65 * Math.cos(a), 7.2 + 14.65 * Math.sin(a), 124),
            P(cx + 14.65 * Math.cos(b), 7.2 + 14.65 * Math.sin(b), 124),
            P(cx + 14.65 * Math.cos(b), 24.4, 124),
            P(cx + 14.65 * Math.cos(a), 24.4, 124),
          ],
          brick,
          [0, 0, 1],
        );
      }
      box(o, 'wall', P(cx - 15.4, 0, 122), P(cx + 15.4, 7.1, 124), brick);
    }
    for (const x of [-33.3, 0, 33.3])
      box(o, 'wall', P(x - 1.75, 0, 119), P(x + 1.75, x === 0 ? 32.65 : 25, 124.4), brick);
    box(o, 'wall', P(-3.25, 32.3, 117.75), P(3.25, 32.65, 124.25), stone);
    loft(
      o,
      'wall',
      [
        [P(-3.5, 32.65, 117.5), P(3.5, 32.65, 117.5), P(3.5, 32.65, 124.5), P(-3.5, 32.65, 124.5)],
        [
          P(-0.05, 34.4, 120.95),
          P(0.05, 34.4, 120.95),
          P(0.05, 34.4, 121.05),
          P(-0.05, 34.4, 121.05),
        ],
      ],
      slate,
    );
    box(o, 'wall', P(-0.1, 34.4, 120.9), P(0.1, 36, 121.1), stone);
    for (const [a, b] of [
      [-49, -33.8],
      [33.8, 46.8],
    ]) {
      box(o, 'wall', P(a, FOOT, -120), P(b, 18.4, 122), brick);
      const cx = (a + b) / 2;
      for (const side of [-1, 1])
        face(
          [
            P(cx, 21, -120),
            P(cx, 21, 122),
            P(side < 0 ? a : b, 18.4, 122),
            P(side < 0 ? a : b, 18.4, -120),
          ],
          slate,
          [side, 1, 0],
        );
    }
    for (let i = 0; i < 4; i++) {
      const a = i / 4,
        b = (i + 1) / 4,
        p = (u, z) =>
          P(
            left(z) + (-49 - left(z)) * u,
            8 + (-49 - left(z)) * 0.14 * Math.min(u % 0.5, 0.5 - (u % 0.5)) * 4,
            z,
          );
      face([p(a, -121), p(a, -22), p(b, -22), p(b, -121)], slate, [0, 1, 0]);
    }
    box(o, 'wall', P(left(-121), FOOT, -121), P(-49, 8, -120.5), brick);
    const rs = [3, 14, 24, 44, 58, 69],
      n = 16,
      p = (r, a) => P(-49 - r * Math.cos(a), roofY(r), 51 + r * Math.sin(a));
    for (let j = 0; j < rs.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / n,
          b = a + Math.PI / n,
          ps = [p(rs[j], a), p(rs[j + 1], a), p(rs[j + 1], b), p(rs[j], b)];
        face(ps, steel, [0, 1, 0]);
        face(
          ps.map((v) => [v[0], v[1] - 0.04, v[2]]),
          steel,
          [0, -1, 0],
        );
      }
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / n,
        b = a + Math.PI / n,
        q = p(65, a),
        Q = p(65, b);
      face(
        [
          [q[0], 0, q[2]],
          [Q[0], 0, Q[2]],
          [Q[0], 6.1, Q[2]],
          [q[0], 6.1, q[2]],
        ],
        glass,
        [-Math.cos(a), 0, Math.sin(a)],
      );
      face([P(-49, 0.07, 51), [q[0], 0.07, q[2]], [Q[0], 0.07, Q[2]]], stone, [0, 1, 0]);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16,
        b = ((i + 1) * TAU) / 16;
      face(
        [
          P(0, 29.5, 124.5),
          P(1.68 * Math.cos(a), 29.5 + 1.68 * Math.sin(a), 124.5),
          P(1.68 * Math.cos(b), 29.5 + 1.68 * Math.sin(b), 124.5),
        ],
        stone,
        [0, 0, 1],
      );
    }
  },
  { maxTriangles: 1000 },
);

/** Middle distance: the same volumes with the great arches, window rows, chimneys and concourse rim. */
function coveredSheds(out, street) {
  // The shared brick, stone and slate of the closer levels, with their own vertex colors.
  const brick = [0.55, 0.46, 0.31],
    stone = [0.66, 0.61, 0.49],
    slate = [0.22, 0.24, 0.25],
    steel = [0.73, 0.74, 0.7],
    slots = new Map([
      [brick, 'brick'],
      [stone, 'limestone_raw'],
      [slate, 'slate'],
      [steel, 'metal'],
    ]);
  const { o } = painter(out);
  const face = (p, c, h) => o.addConvexPolygon(slots.get(c) ?? 'wall', '', p, h, null, c);
  const block = (lo, hi, c) => box(o, slots.get(c) ?? 'wall', P(...lo), P(...hi), c);
  const pane = [0.4, 0.46, 0.48],
    floor = [0.3, 0.3, 0.28],
    shade = [0.2, 0.21, 0.2];
  block([-34, FOOT, -122], [34, 0.15, 122], floor);
  for (const cx of [-16.4, 16.4]) {
    const n = street ? 48 : 24,
      at = (i, r, y, z) =>
        P(cx + r * Math.cos((i * Math.PI) / n), y + r * Math.sin((i * Math.PI) / n), z);
    for (let i = 0; i < n; i++) {
      const middle = ((i + 0.5) * Math.PI) / n,
        up = [Math.cos(middle), Math.sin(middle), 0];
      // Glazed barrel, with the darker strip along the crown.
      const c = i >= (n * 5) / 12 && i < (n * 7) / 12 ? [0.18, 0.23, 0.28] : [0.43, 0.5, 0.525];
      const roof = [
        at(i, 15.47, 6.8, -122),
        at(i + 1, 15.47, 6.8, -122),
        at(i + 1, 15.47, 6.8, 122.4),
        at(i, 15.47, 6.8, 122.4),
      ];
      face(roof, c, up);
      // Closely spaced roof frames continue the barrel curvature.
      if (street)
        for (let z = -117; z < 122; z += 9) {
          const p = (j, dz) => at(j, 15.54, 6.8, z + dz);
          face([p(i, -0.14), p(i + 1, -0.14), p(i + 1, 0.14), p(i, 0.14)], steel, up);
        }
      // Open north end: the shaded hall behind it.
      face(
        [P(cx, 6.8, -118), at(i, 15.4, 6.8, -118), at(i + 1, 15.4, 6.8, -118)],
        shade,
        [0, 0, -1],
      );
      face(
        roof.map(([x, y, z], k) => [x, y - 0.1, k < 2 ? z : -118]),
        shade,
        up.map((v) => -v),
      );
      // Great south window, set back 1.6 m behind the brick wall.
      face(
        [P(cx, 7.2, 122.4), at(i, 14.65, 7.2, 122.4), at(i + 1, 14.65, 7.2, 122.4)],
        glass,
        [0, 0, 1],
      );
      if (street && i % 2 === 0)
        face(
          [P(cx, 7.2, 122.51), at(i, 14.65, 7.2, 122.51), at(i + 0.16, 14.65, 7.2, 122.51)],
          steel,
          [0, 0, 1],
        );
      const rim = [at(i, 14.65, 7.2, 124), at(i + 1, 14.65, 7.2, 124)];
      const back = [at(i + 1, 14.65, 7.2, 122.4), at(i, 14.65, 7.2, 122.4)];
      face(
        [...rim, ...back],
        brick,
        up.map((v) => -v),
      );
      const top = ([x, , z]) => [x, 24.4, z];
      face([...rim, top(rim[1]), top(rim[0])], brick, [0, 0, 1]);
      face([...back, top(back[1]), top(back[0])], brick, [0, 0, -1]);
    }
    face(
      [
        P(cx - 15.4, 24.4, 124),
        P(cx + 15.4, 24.4, 124),
        P(cx + 15.4, 24.4, 122.4),
        P(cx - 15.4, 24.4, 122.4),
      ],
      brick,
      [0, 1, 0],
    );
    block([cx - 15.4, FOOT, 122], [cx + 15.4, 7.2, 124], brick);
    block([cx - 15.5, 7.1, 123.8], [cx + 15.5, 7.33, 124.28], stone);
    block([cx - 15.5, 23.8, 123.8], [cx + 15.5, 24.73, 124.28], stone);
    face(
      [
        P(cx - 15.4, 0.15, -118),
        P(cx + 15.4, 0.15, -118),
        P(cx + 15.4, 6.8, -118),
        P(cx - 15.4, 6.8, -118),
      ],
      shade,
      [0, 0, -1],
    );
    for (let i = 0; i < 5; i++) {
      const x = cx + (i - 2) * 5.55;
      face(
        [
          [-2.1, 0.2],
          [2.1, 0.2],
          [2.1, 3.1],
          [1.48, 4.58],
          [0, 5.2],
          [-1.48, 4.58],
          [-2.1, 3.1],
        ].map(([u, y]) => P(x + u, y, 124.05)),
        pane,
        [0, 0, 1],
      );
    }
  }
  for (const x of [-33.3, 0, 33.3]) {
    const w = x === 0 ? 2.95 : 1.75;
    block([x - w, FOOT, 119], [x + w, 25, 124.4], brick);
    block([x - w - 0.2, 23.8, 118.8], [x + w + 0.2, 25.05, 124.6], stone);
  }
  for (const x of [-31.3, 31.3]) block([x - 0.3, 0, 122.4], [x + 0.3, 24.4, 124], brick);
  block([-2.85, 25, 118.15], [2.85, 32.3, 123.85], brick);
  block([-3.25, 32.3, 117.75], [3.25, 32.65, 124.25], stone);
  loft(
    o,
    'slate',
    [
      [P(-3.5, 32.65, 117.5), P(3.5, 32.65, 117.5), P(3.5, 32.65, 124.5), P(-3.5, 32.65, 124.5)],
      [
        P(-0.06, 34.4, 120.94),
        P(0.06, 34.4, 120.94),
        P(0.06, 34.4, 121.06),
        P(-0.06, 34.4, 121.06),
      ],
    ],
    slate,
  );
  for (let q = 0; q < 4; q++) {
    const s = Math.sin((q * TAU) / 4),
      c = Math.cos((q * TAU) / 4);
    face(
      Array.from({ length: 16 }, (_, i) => {
        const u = 1.75 * Math.cos((i * TAU) / 16);
        return P(u * c + 2.9 * s, 29.5 + 1.75 * Math.sin((i * TAU) / 16), 121 - u * s + 2.9 * c);
      }),
      stone,
      [s, 0, c],
    );
  }
  // Shallow shelter along the south front.
  for (const h of [1, -1])
    face(
      [P(-34, 4.5, 122.8), P(34, 4.5, 122.8), P(34, 4.62, 128), P(-34, 4.62, 128)].map(
        ([x, y, z]) => [x, y + 0.02 * h, z],
      ),
      [0.78, 0.83, 0.82],
      [0, h, 0],
    );
  // Side ranges: brick blocks, three rows of windows, string courses and chimneys.
  for (const [a, b, s] of [
    [-49, -33.8, -1],
    [33.8, 46.8, 1],
  ]) {
    const outer = s < 0 ? a - 0.25 : b + 0.25,
      cx = (a + b) / 2;
    block([Math.min(a, outer), FOOT, -120.3], [Math.max(b, outer), 18.4, 122.25], brick);
    for (const side of [-1, 1]) {
      const x = side < 0 ? Math.min(a, outer) : Math.max(b, outer);
      face([P(cx, 21, -120.3), P(cx, 21, 122.25), P(x, 18.4, 122.25), P(x, 18.4, -120.3)], slate, [
        side,
        1,
        0,
      ]);
    }
    for (const [z, h] of [
      [-120.3, -1],
      [122.25, 1],
    ])
      face([P(Math.min(a, outer), 18.4, z), P(Math.max(b, outer), 18.4, z), P(cx, 21, z)], brick, [
        0,
        0,
        h,
      ]);
    for (const y of [5.55, 11.6, 17.95]) {
      const ledge = [outer, outer + 0.25 * s];
      block([Math.min(...ledge), y, -119.3], [Math.max(...ledge), y + 0.16, 122.25], stone);
      block([a, y, 122.2], [b, y + 0.16, 122.5], stone);
    }
    for (const [y, h, w] of [
      [1.1, 3.1, 1.05],
      [6.5, 3.4, 0.875],
      [12.3, 2.5, 0.825],
    ]) {
      const x = outer + 0.04 * s;
      for (let i = 0; i < 53; i++) {
        const z = -117 + i * 4.5;
        face([P(x, y, z - w), P(x, y, z + w), P(x, y + h, z + w), P(x, y + h, z - w)], pane, [
          s,
          0,
          0,
        ]);
      }
      for (const u of [-4.5, 0, 4.5])
        face(
          [
            P(cx + u - w, y, 122.29),
            P(cx + u + w, y, 122.29),
            P(cx + u + w, y + h, 122.29),
            P(cx + u - w, y + h, 122.29),
          ],
          pane,
          [0, 0, 1],
        );
    }
    for (let z = -111; z < 117; z += 22.5) {
      block([cx - 1.1, 19.8, z - 0.7], [cx + 1.1, 23.1, z + 0.7], brick);
      block([cx - 1.2, 23.1, z - 0.8], [cx + 1.2, 23.3, z + 0.8], stone);
    }
  }
  // Folded roof of the open suburban shed.
  face(
    [P(left(-121), 0.25, -121), P(left(-22), 0.25, -22), P(-49, 0.25, -22), P(-49, 0.25, -121)],
    floor,
    [0, 1, 0],
  );
  face(
    [
      P(left(-22), FOOT, -22),
      P(left(-121), FOOT, -121),
      P(left(-121), 0.25, -121),
      P(left(-22), 0.25, -22),
    ],
    floor,
    [-1, 0, 0],
  );
  face(
    [P(left(-121), FOOT, -121), P(-49, FOOT, -121), P(-49, 0.25, -121), P(left(-121), 0.25, -121)],
    floor,
    [0, 0, -1],
  );
  const fold = (u, z) =>
    P(
      left(z) + (-49 - left(z)) * u,
      8 + (-49 - left(z)) * 0.14 * Math.min(u % 0.5, 0.5 - (u % 0.5)) * 4,
      z,
    );
  for (let i = 0; i < 4; i++) {
    const p = [
      fold(i / 4, -121),
      fold(i / 4, -22),
      fold((i + 1) / 4, -22),
      fold((i + 1) / 4, -121),
    ];
    face(p, [0.4, 0.48, 0.5], [0, 1, 0]);
    face(
      p.map(([x, y, z]) => [x, y - 0.05, z]),
      [0.4, 0.48, 0.5],
      [0, -1, 0],
    );
  }
  for (let z = -120; z < -22; z += 24)
    block([left(z) - 0.12, 0, z - 0.12], [left(z) + 0.12, 8, z + 0.12], steel);
  // Western concourse: pale shell on a glazed wall, with the darker open funnel in the middle.
  const rs = [3, 8, 18.5, 24, 34, 46, 58, 64, 69],
    n = street ? 64 : 32,
    p = (r, a, y = roofY(r)) => P(-49 - r * Math.cos(a), y, 51 + r * Math.sin(a));
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n,
      b = a + Math.PI / n,
      side = [-Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
    for (let j = 0; j < rs.length - 1; j++) {
      const ps = [p(rs[j], a), p(rs[j + 1], a), p(rs[j + 1], b), p(rs[j], b)],
        c = j < 2 ? [0.42, 0.44, 0.43] : steel;
      face(ps, c, [0, 1, 0]);
      face(
        ps.map((v) => [v[0], v[1] - 0.05, v[2]]),
        c,
        [0, -1, 0],
      );
    }
    const wall = [p(65, a, 0.1), p(65, b, 0.1), p(65, b, 6.1), p(65, a, 6.1)];
    face(wall, i >= (n * 7) / 16 && i < (n * 9) / 16 ? shade : glass, side);
    face([P(-49, 0.07, 51), p(68, a, 0.07), p(68, b, 0.07)], stone, [0, 1, 0]);
  }
}
export const buildKingsCrossDistrict = outward((out) => coveredSheds(out, false), {
  maxTriangles: 4000,
});
export const buildKingsCrossStreet = outward((out) => coveredSheds(out, true), {
  maxTriangles: 16000,
});
