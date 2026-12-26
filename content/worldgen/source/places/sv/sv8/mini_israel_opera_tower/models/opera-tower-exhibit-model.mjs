/**
 * Mini Israel · Opera Tower exhibit: the Opera Tower of Tel Aviv at the park's scale of 1:25.
 * Plan and floor heights follow the mapped building parts of the real tower; every number below is
 * in metres of the real building: u along the long wing (east), v across it (south), y up.
 * In the model +X is u, +Z is v and y = 0 is the street.
 */
import {
  abox,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84, metallic: 0 },
  deck: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.88, metallic: 0 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.4, metallic: 0.1 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0 },
};

const SCALE = 1 / 25;
const FOOT = -11.25;

const white = rgb('d9d5ca');
const paving = rgb('c3b59d');
const pane = rgb('3b4854');
const curtain = rgb('242e39');
const pink = rgb('cf8d8c');
const pinkShade = rgb('b67877');
const water = rgb('4f9fbe');
const skylight = rgb('6f8c99');
const bronze = rgb('4a4f45');
// White wall and its windows in one colour, for narrow walls seen from afar.
const shaded = white.map((c, k) => c * 0.67 + pane[k] * 0.33);

const at = (u, y, v) => [(u + 87.6) * SCALE, y * SCALE, (v + 24) * SCALE];
const box = (out, slot, u0, u1, y0, y1, v0, v1, color, options) =>
  abox(out, slot, at(u0, y0, v0), at(u1, y1, v1), color, options);

/** Wall frame from plan point a to b; the outside lies to the right of the walk seen from above. */
function wall(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [du, dv] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return {
    length,
    P: (s, y, d = 0) => at(a[0] + du * s - dv * d, y, a[1] + dv * s + du * d),
  };
}

const plane = (out, slot, F, s0, s1, y0, y1, color, d = 0) => {
  if (s1 - s0 > 0.01 && y1 - y0 > 0.01)
    quad4(out, slot, F.P(s0, y0, d), F.P(s1, y0, d), F.P(s1, y1, d), F.P(s0, y1, d), color);
};

/** One storey of white wall with square windows, laid side by side in one plane. */
function storey(
  out,
  F,
  y0,
  y1,
  lv,
  { bay = 3, width = 1.75, sill = 0.75, head = 0.65, s0 = 0, s1 = F.length } = {},
) {
  const L = s1 - s0;
  if (L < 1.6) return plane(out, 'shell', F, s0, s1, y0, y1, white);
  if (lv < 1) {
    // Far away one strip carries the dark share of all windows.
    const share = width / bay;
    const middle = (y0 + sill + y1 - head) / 2;
    const half = ((y1 - head - y0 - sill) / 2) * share;
    plane(out, 'shell', F, s0, s1, y0, middle - half, white);
    plane(out, 'glass', F, s0, s1, middle - half, middle + half, pane);
    return plane(out, 'shell', F, s0, s1, middle + half, y1, white);
  }
  const n = Math.max(1, Math.round(L / (lv > 1 ? bay : bay * 2)));
  const step = L / n;
  const w = step * (width / bay);
  const [a, b] = [y0 + sill, y1 - head];
  const deep = lv > 2 ? 0.45 : 0;
  plane(out, 'shell', F, s0, s1, y0, a, white);
  plane(out, 'shell', F, s0, s1, b, y1, white);
  let from = s0;
  for (let k = 0; k < n; k++) {
    const [l, r] = [s0 + step * (k + 0.5) - w / 2, s0 + step * (k + 0.5) + w / 2];
    plane(out, 'shell', F, from, l, a, b, white);
    plane(out, 'glass', F, l, r, a, b, pane, -deep);
    if (deep) {
      quad4(out, 'shell', F.P(l, a, 0), F.P(l, a, -deep), F.P(l, b, -deep), F.P(l, b, 0), white);
      quad4(out, 'shell', F.P(r, a, -deep), F.P(r, a, 0), F.P(r, b, 0), F.P(r, b, -deep), white);
      quad4(out, 'shell', F.P(l, a, 0), F.P(r, a, 0), F.P(r, a, -deep), F.P(l, a, -deep), white);
      quad4(out, 'shell', F.P(l, b, -deep), F.P(r, b, -deep), F.P(r, b, 0), F.P(l, b, 0), white);
    }
    from = r;
  }
  plane(out, 'shell', F, from, s1, a, b, white);
}

const deck = (out, u0, u1, v0, v1, y, color = paving) =>
  quad4(out, 'deck', at(u0, y, v1), at(u1, y, v1), at(u1, y, v0), at(u0, y, v0), color);
const under = (out, u0, u1, v0, v1, y) =>
  quad4(out, 'trim', at(u0, y, v0), at(u1, y, v0), at(u1, y, v1), at(u0, y, v1), pinkShade);

const NORTH = -52.9;
const SOUTH = -35.2;
const EAST = -53.6;
const WEST = -116;
const WING = -69.6; // west wall of the south wing
const IN = 2.5; // corner bays with balconies

/** Storeys above the podium: base, top, west end of the long wing, south end of the south wing. */
const floors = [
  [14, 20.4, WEST, -6.4],
  [20.4, 23.6, WEST, -9.3],
  [23.6, 26.8, WEST, -12.5],
  [26.8, 30, WEST, -15.5],
  [30, 33.2, WEST, -18.8],
  [33.2, 36.4, WEST, -21.8],
  [36.4, 39.6, WEST, -25],
  [39.6, 42.8, WEST, -28.4],
  [42.8, 46, -112.8],
  [46, 49.2, -109.5],
  [49.2, 52.4, -106.3],
  [52.4, 55.6, -103.2],
  [55.6, 58.8, -100],
  [58.8, 62, -96.8],
  [62, 65.2, -93.7],
  [65.2, 68.4, -90.5],
  [68.4, 74.8, -83.5],
  [74.8, 78, -83.5],
];
/** West edge of the glazed recesses, storey by storey. */
const recess = (k) => [-84.6, -84.6, -84.6, -84.6, -81.6, -78.6, -75.6, -72.6][k];

function balcony(out, u0, u1, v0, v1, y, bottom = true) {
  box(out, 'trim', u0, u1, y - 0.35, y + 0.95, v0, v1, pink, { bottom });
}

function longWing(out, lv) {
  floors.forEach(([y0, y1, west], k) => {
    const lower = k < 8;
    const tall = k === 0 ? { sill: 0.9, head: 0.8 } : k === 16 ? { sill: 0.8, head: 0.7 } : {};
    const first = lower ? west + IN : west;
    // South and north faces.
    const s = wall([first, SOUTH], [EAST, SOUTH]);
    const n = wall([EAST, NORTH], [first, NORTH]);
    if (lower) {
      storey(out, s, y0, y1, lv, { ...tall, s1: recess(k) - first });
      storey(out, n, y0, y1, lv, { ...tall, s1: 10.6 });
      storey(out, n, y0, y1, lv, { ...tall, s0: EAST - recess(k) });
    } else if (k === 8) {
      storey(out, s, y0, y1, lv, { s1: -72.6 - first });
      plane(out, 'glass', s, -72.6 - first, s.length, y0, y1, curtain);
      storey(out, n, y0, y1, lv);
    } else {
      storey(out, s, y0, y1, lv, tall);
      storey(out, n, y0, y1, lv, tall);
    }
    // West end and east face.
    if (lower) storey(out, wall([west, NORTH + IN], [west, SOUTH - IN]), y0, y1, lv, tall);
    else plane(out, 'glass', wall([west, NORTH], [west, SOUTH]), 0, SOUTH - NORTH, y0, y1, pane);
    storey(out, wall([EAST, SOUTH], [EAST, NORTH]), y0, y1, lv, tall);
    // Terraces of the steps with their pink parapets.
    if (k > 8 && k < 17) {
      const before = floors[k - 1][2];
      deck(out, before, west, NORTH, SOUTH, y0);
      balcony(
        out,
        before - 0.9,
        k === 16 ? -86.4 : west + 0.02,
        NORTH - 0.6,
        SOUTH + 0.6,
        y0,
        lv > 0,
      );
    }
  });
  deck(out, WEST, floors[8][2], NORTH, SOUTH, 42.8);
  balcony(out, WEST - 0.9, floors[8][2] + 0.02, NORTH - 0.6, SOUTH + 0.6, 42.8, lv > 0);
  // Corner bays: glass with a pink balcony on every storey.
  for (const [v0, v1] of [
    [SOUTH - IN, SOUTH],
    [NORTH, NORTH + IN],
  ]) {
    const south = v1 === SOUTH;
    plane(out, 'glass', wall([WEST + IN, v0], [WEST + IN, v1]), 0, IN, 14, 42.8, curtain);
    const side = south ? wall([WEST, v0], [WEST + IN, v0]) : wall([WEST + IN, v1], [WEST, v1]);
    plane(out, 'glass', side, 0, IN, 14, 42.8, curtain);
    if (lv)
      for (let k = 1; k < 8; k++)
        balcony(
          out,
          WEST - 0.5,
          WEST + IN,
          south ? v0 : v0 - 0.5,
          south ? v1 + 0.5 : v1,
          floors[k][0],
        );
  }
  // Glazed recesses between the wings, stepped at the top.
  for (const south of [true, false]) {
    const [outer, inner] = south ? [SOUTH, SOUTH - 5] : [NORTH, NORTH + 5];
    const east = south ? WING : EAST - 10.6;
    const back = south ? wall([-84.6, inner], [east, inner]) : wall([east, inner], [-84.6, inner]);
    plane(out, 'glass', back, 0, back.length, 14, 42.8, curtain);
    if (lv > 1) {
      const m = 5;
      for (let j = 1; j < m; j++) {
        const s = (back.length * j) / m;
        fbox(out, 'trim', back, s - 0.09, s + 0.09, 14, 42.8, 0, 0.3, pane);
      }
    }
    const [v0, v1] = south ? [inner, outer] : [outer, inner];
    for (let k = 0; k < 8; k++) {
      const u = recess(k);
      if (lv)
        storey(
          out,
          wall([u, v1], [u, v0]),
          floors[k][0],
          floors[k][1],
          2,
          k ? {} : { sill: 0.9, head: 0.8 },
        );
      else if (!k || k > 3)
        plane(out, 'shell', wall([u, v1], [u, v0]), 0, 5, floors[k][0], floors[k || 3][1], shaded);
      if (lv)
        storey(
          out,
          wall([east, v0], [east, v1]),
          floors[k][0],
          floors[k][1],
          2,
          k ? {} : { sill: 0.9, head: 0.8 },
        );
      if (k > 3) under(out, recess(k - 1), u, v0, v1, floors[k][0]);
      if (lv && k) {
        const y = floors[k][0];
        box(
          out,
          'trim',
          u - 0.02,
          u + 1.5,
          y - 0.35,
          y + 0.95,
          south ? v1 - 2.6 : v0 - 0.4,
          south ? v1 + 0.4 : v0 + 2.6,
          pink,
        );
      }
    }
    under(out, recess(7), east, v0, v1, 42.8);
    if (!lv) plane(out, 'shell', wall([east, v0], [east, v1]), 0, 5, 14, 42.8, shaded);
  }
  // Head of the tower: wide pink roof slab and the plant room.
  box(out, 'trim', -91.6, EAST + 0.7, 78, 79.3, NORTH - 0.7, SOUTH + 0.7, pink);
  box(out, 'trim', -89.2, -83.5, 74.4, 75.5, NORTH - 0.6, SOUTH + 0.6, pink);
  box(out, 'shell', -81.6, -64.3, 79.3, 82, -48, -39.2, white, { bottom: false });
  if (lv)
    for (let k = 9; k < 18; k++)
      for (const v of [NORTH + 1.3, SOUTH - 3.7])
        box(
          out,
          'trim',
          EAST,
          EAST + 1.1,
          floors[k][0] - 0.3,
          floors[k][0] + 0.9,
          v,
          v + 2.4,
          pink,
        );
}

function southWing(out, lv) {
  for (let k = 0; k < 8; k++) {
    const [y0, y1, , south] = floors[k];
    const tall = k ? {} : { sill: 0.9, head: 0.8 };
    storey(out, wall([WING, SOUTH], [WING, south]), y0, y1, lv, tall);
    storey(out, wall([EAST, south], [EAST, SOUTH]), y0, y1, lv, tall);
    plane(out, 'glass', wall([WING, south], [EAST, south]), 0, EAST - WING, y0, y1, pane);
    if (!k) continue;
    const before = floors[k - 1][3];
    deck(out, WING, EAST, south, before, y0);
    balcony(out, WING - 0.6, EAST + 0.6, south - 0.02, before + 0.9, y0, lv > 0);
  }
  deck(out, WING, EAST, SOUTH, floors[7][3], 42.8);
  balcony(out, WING - 0.4, EAST + 0.4, floors[7][3] - 0.8, floors[7][3] + 0.5, 42.8, lv > 0);
}

/** Arcade storey: bays with pointed heads in front of dark glass. */
function arcade(out, F, y1, lv, bay = 4.1) {
  const L = F.length;
  const back = 1.7;
  plane(out, 'shell', F, 0, L, FOOT, 0.15, white);
  if (!lv) {
    plane(out, 'glass', F, 0, L, 0.15, 2.2, pane);
    return plane(out, 'shell', F, 0, L, 2.2, y1, white);
  }
  const n = Math.max(1, Math.round(L / (lv > 1 ? bay : bay * 2)));
  const step = L / n;
  const h = step * 0.37;
  const [spring, peak] = [2.4, 3.7];
  plane(out, 'glass', F, 0, L, 0.15, peak, curtain, -back);
  quad4(
    out,
    'shell',
    F.P(0, peak, -back),
    F.P(L, peak, -back),
    F.P(L, peak, 0),
    F.P(0, peak, 0),
    white,
  );
  quad4(
    out,
    'deck',
    F.P(0, 0.15, 0),
    F.P(L, 0.15, 0),
    F.P(L, 0.15, -back),
    F.P(0, 0.15, -back),
    paving,
  );
  plane(out, 'shell', F, 0, L, peak, y1, white);
  let from = 0;
  for (let k = 0; k < n; k++) {
    const c = step * (k + 0.5);
    plane(out, 'shell', F, from, c - h, 0.15, peak, white);
    tri(out, 'shell', F.P(c - h, spring), F.P(c, peak), F.P(c - h, peak), white);
    tri(out, 'shell', F.P(c + h, spring), F.P(c + h, peak), F.P(c, peak), white);
    if (lv > 1) {
      quad4(
        out,
        'shell',
        F.P(c - h, 0.15, 0),
        F.P(c - h, 0.15, -back),
        F.P(c - h, spring, -back),
        F.P(c - h, spring, 0),
        white,
      );
      quad4(
        out,
        'shell',
        F.P(c + h, 0.15, -back),
        F.P(c + h, 0.15, 0),
        F.P(c + h, spring, 0),
        F.P(c + h, spring, -back),
        white,
      );
      quad4(
        out,
        'shell',
        F.P(c - h, spring, 0),
        F.P(c - h, spring, -back),
        F.P(c, peak, -back),
        F.P(c, peak, 0),
        white,
      );
      quad4(
        out,
        'shell',
        F.P(c, peak, 0),
        F.P(c, peak, -back),
        F.P(c + h, spring, -back),
        F.P(c + h, spring, 0),
        white,
      );
    }
    from = c + h;
  }
  plane(out, 'shell', F, from, L, 0.15, peak, white);
}

function podium(out, lv) {
  const tiers = [
    [
      FOOT,
      4.7,
      [
        [-121.5, NORTH],
        [-121.5, -17.6],
        [-99.7, 4.7],
        [EAST, 4.7],
        [EAST, NORTH],
      ],
    ],
    [
      4.7,
      9.3,
      [
        [-118.8, NORTH],
        [-118.8, -21.3],
        [-97, 0.7],
        [EAST, 0.7],
        [EAST, NORTH],
      ],
    ],
    [
      9.3,
      14,
      [
        [WEST, NORTH],
        [WEST, -23.3],
        [-96.2, -3.3],
        [EAST, -3.3],
        [EAST, NORTH],
      ],
    ],
  ];
  tiers.forEach(([y0, y1, ring], t) => {
    ring.forEach((a, k) => {
      const F = wall(a, ring[(k + 1) % ring.length]);
      if (t === 0 && k < 3) arcade(out, F, y1, lv);
      else storey(out, F, t ? y0 : 0, y1, lv, { bay: 4.1, width: 2.5, sill: 1, head: 1.15 });
      if (t === 0 && k > 2) plane(out, 'shell', F, 0, F.length, FOOT, 0, white);
      // The cornice of the arcade stops behind the entrance porch.
      const runs =
        t === 0 && k === 1 && lv
          ? [
              [-0.2, 9.4],
              [21.8, F.length + 0.2],
            ]
          : [[-0.2, F.length + 0.2]];
      if (k < 3)
        for (const [s0, s1] of runs)
          fbox(out, 'trim', F, s0, s1, y1 - 0.5, y1 + 0.35, -0.35, 0.4, pink, { bottom: lv > 0 });
    });
    fan(
      out,
      'deck',
      ring
        .slice()
        .reverse()
        .map(([u, v]) => at(u, y1, v)),
      paving,
    );
  });
  // Entrance porch across the corner: three pointed arches under the name of the house.
  const P = wall([-118.5, -8.6], [-110.4, -0.2]);
  const L = P.length;
  const porch = [P.P(0, 0, 0), P.P(L, 0, 0), P.P(L, 0, -4.6), P.P(0, 0, -4.6)];
  const [spring, peak, top] = [4.4, 6.6, 9.3];
  if (lv) {
    const n = 3;
    const step = L / n;
    const h = step * 0.38;
    for (const d of [0, -1]) {
      const face = (points) => {
        const p = points.map(([s, y]) => P.P(s, y, d));
        fan(out, 'shell', d ? p.reverse() : p, white);
      };
      face([
        [0, peak],
        [L, peak],
        [L, top],
        [0, top],
      ]);
      for (let k = 0; k <= n; k++) {
        const l = k ? step * (k - 0.5) + h : 0;
        const r = k < n ? step * (k + 0.5) - h : L;
        face([
          [l, FOOT],
          [r, FOOT],
          [r, spring],
          [l, spring],
        ]);
        face([
          [l, spring],
          [r, spring],
          [r, peak],
          [l, peak],
        ]);
        if (k < n) {
          const c = step * (k + 0.5);
          face([
            [c - h, spring],
            [c, peak],
            [c - h, peak],
          ]);
          face([
            [c + h, spring],
            [c + h, peak],
            [c, peak],
          ]);
          if (!d) {
            quad4(
              out,
              'shell',
              P.P(c - h, FOOT, 0),
              P.P(c - h, FOOT, -1),
              P.P(c - h, spring, -1),
              P.P(c - h, spring, 0),
              white,
            );
            quad4(
              out,
              'shell',
              P.P(c + h, FOOT, -1),
              P.P(c + h, FOOT, 0),
              P.P(c + h, spring, 0),
              P.P(c + h, spring, -1),
              white,
            );
            quad4(
              out,
              'shell',
              P.P(c - h, spring, 0),
              P.P(c - h, spring, -1),
              P.P(c, peak, -1),
              P.P(c, peak, 0),
              white,
            );
            quad4(
              out,
              'shell',
              P.P(c, peak, 0),
              P.P(c, peak, -1),
              P.P(c + h, spring, -1),
              P.P(c + h, spring, 0),
              white,
            );
          }
        }
      }
    }
    for (const [s, flip] of [
      [0, false],
      [L, true],
    ]) {
      const side = [P.P(s, FOOT, -1), P.P(s, FOOT, 0), P.P(s, top, 0), P.P(s, top, -1)];
      quad4(out, 'shell', ...(flip ? side.reverse() : side), white);
      const beamSide = [P.P(s, peak, -7), P.P(s, peak, -1), P.P(s, top, -1), P.P(s, top, -7)];
      quad4(out, 'shell', ...(flip ? beamSide.reverse() : beamSide), white);
    }
    quad4(out, 'deck', P.P(0, top, 0), P.P(L, top, 0), P.P(L, top, -7), P.P(0, top, -7), paving);
    quad4(
      out,
      'shell',
      P.P(0, peak, -7),
      P.P(L, peak, -7),
      P.P(L, peak, -1),
      P.P(0, peak, -1),
      white,
    );
    fbox(out, 'shell', P, -0.3, L + 0.3, top - 0.35, top + 0.3, -0.4, 0.4, white, { bottom: true });
    if (lv > 1) {
      // The name is shown as plain strokes, the two bronze mermaids as simple figures.
      for (let k = 0; k < 9; k++)
        fbox(out, 'trim', P, 3 + k * 0.65, 3.42 + k * 0.65, 7.7, 8.3, 0, 0.75, bronze, {
          bottom: true,
        });
      for (const s of [0.6, L - 0.6]) {
        beam(out, 'trim', P.P(s, top, -0.4), P.P(s, top + 2, -0.4), 0.026, 0.026, bronze);
        beam(
          out,
          'trim',
          P.P(s, top + 1.95, -0.4),
          P.P(s + 0.4, top + 3.2, -0.1),
          0.018,
          0.018,
          bronze,
        );
        beam(
          out,
          'trim',
          P.P(s, top + 1.95, -0.4),
          P.P(s - 0.6, top + 2.7, -0.7),
          0.014,
          0.014,
          bronze,
        );
      }
    }
  } else {
    const up = porch.map(([x, , z]) => [x, top * SCALE, z]);
    porch.forEach((p, k) => {
      const q = porch[(k + 1) % 4];
      quad4(
        out,
        'shell',
        [p[0], FOOT * SCALE, p[2]],
        [q[0], FOOT * SCALE, q[2]],
        up[(k + 1) % 4],
        up[k],
        white,
      );
    });
    quad4(out, 'deck', ...up, paving);
  }
  // Pool terrace with the glass pyramid above the shopping hall.
  if (lv) box(out, 'shell', -106.5, -90, 13.9, 14.9, -32.5, -25.5, white, { bottom: false });
  deck(out, -105.7, -90.8, -31.7, -26.3, lv ? 15.7 : 14.8, water);
  const c = at(-80.5, 19.2, -27);
  const base = [
    at(-86, 14.1, -21.5),
    at(-75, 14.1, -21.5),
    at(-75, 14.1, -32.5),
    at(-86, 14.1, -32.5),
  ];
  base.forEach((p, k) => tri(out, 'glass', p, base[(k + 1) % 4], c, skylight));
  if (lv > 1) for (const p of base) beam(out, 'trim', p, c, 0.014, 0.014, white);
}

function build(out, lv) {
  podium(out, lv);
  longWing(out, lv);
  southWing(out, lv);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 32000 });
export const buildMaster = outward((out) => build(out, 3), { maxTriangles: 32000 });
