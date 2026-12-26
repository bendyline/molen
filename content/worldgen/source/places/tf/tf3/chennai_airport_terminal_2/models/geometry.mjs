/**
 * Terminal 2 of Chennai airport. +X runs along the front toward Terminal 1, +Z faces the town side.
 * A folded roof covers the western half and the road before it; a lower roof with a straight front
 * follows in the east, and a flat raised roof covers the halls toward the apron. Metres above ground.
 */
import {
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.1 },
  rim: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'smooth painted roof edge',
    roughness: 0.6,
    metallic: 0.05,
  },
  soffit: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'brown boarded underside',
    roughness: 0.8,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark terminal glazing',
    roughness: 0.22,
    metallic: 0.15,
  },
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.65, metallic: 0.05 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  road: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'worn asphalt and paving',
    roughness: 0.93,
    metallic: 0,
  },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
};

const ROOF = rgb('8d8d8a'),
  RIM = rgb('847d74'),
  WOOD = rgb('5f4433'),
  GLASS = rgb('26343a'),
  GLASS_LIGHT = rgb('41555c'),
  MULLION = rgb('6f7678'),
  GREY = rgb('9ea09d'),
  WHITE = rgb('dcdcd6'),
  ORANGE = rgb('c0682a'),
  YELLOW = rgb('d8b52f'),
  RED = rgb('a8402f'),
  CONCRETE = rgb('b1aea5'),
  ASPHALT = rgb('6b6c6c'),
  PAVING = rgb('9a948a'),
  COLUMN = rgb('8f9796'),
  GREEN = rgb('4a5f35');

const FOOT = -3,
  DECK = 8.2;
/** Outer corners of the parts, from the mapped outline. */
const WEST = -113,
  FOLD_END = 80.6,
  HALL_END = 141,
  EAST = 210;
/** Section of the folded roof: [distance toward the town, height], upper face and underside. */
const TOP = [
  [22.2, 17.7],
  [19.8, 17],
  [16.8, 16.5],
  [13.6, 16.4],
  [10.6, 16.9],
  [3.9, 19.2],
  [-2.5, 21.7],
  [-9.6, 24.2],
  [-13.5, 25],
  [-16.9, 24.7],
  [-22.5, 22.3],
  [-27.3, 21],
  [-32.2, 22.4],
  [-39.2, 25.4],
  [-45, 27.5],
  [-48.7, 27.8],
  [-52.6, 25.8],
  [-57, 23.4],
];
const UNDER = [
  [22.2, 15.9],
  [19.8, 14.6],
  [16.8, 13.4],
  [13.6, 13],
  [10.6, 13.3],
  [3.9, 15.3],
  [-2.5, 17.5],
  [-9.6, 20.1],
  [-13.5, 21.5],
  [-16.9, 21],
  [-22.5, 19],
  [-27.3, 18.2],
  [-32.2, 19.6],
  [-39.2, 22.6],
  [-45, 24.8],
  [-48.7, 24.7],
  [-52.6, 22.7],
  [-57, 20.4],
];
/** The raised flat roof over the halls, and the lower roof in the east. */
const HALL = [
  [-57, 23.4],
  [-75, 24.2],
  [-100, 24.2],
  [-125, 22.8],
  [-146.4, 20.4],
];
const WING = [
  [-27.4, 17.9],
  [-33, 18.9],
  [-45, 20.3],
  [-63.8, 21.2],
];

const level = (line, z) => {
  if (z > line[0][0]) return line[0][1];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    if (z <= a[0] && z >= b[0]) return a[1] + ((b[1] - a[1]) * (a[0] - z)) / (a[0] - b[0]);
  }
  return line.at(-1)[1];
};
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}
/** Upright face from a to b; it looks to the right of someone who walks from a to b, seen from above. */
function wall(out, slot, [x0, z0], [x1, z1], y0, y1, color, t0 = y1, t1 = t0) {
  quad(out, slot, [x0, y0, z0], [x1, y0, z1], [x1, t1, z1], [x0, t0, z0], color);
}
/** Level or sloping sheet between two sections, seen from above, or from below when `under`. */
function sheet(out, slot, x0, x1, a, b, color, under = false) {
  const p = [
    [x0, b[1], b[0]],
    [x0, a[1], a[0]],
    [x1, a[1], a[0]],
    [x1, b[1], b[0]],
  ];
  if (under) p.reverse();
  quad(out, slot, ...p, color);
}
function box(out, slot, x0, x1, y0, y1, z0, z1, color, { under = false, top = true } = {}) {
  wall(out, slot, [x0, z1], [x1, z1], y0, y1, color);
  wall(out, slot, [x1, z1], [x1, z0], y0, y1, color);
  wall(out, slot, [x1, z0], [x0, z0], y0, y1, color);
  wall(out, slot, [x0, z0], [x0, z1], y0, y1, color);
  if (top) sheet(out, slot, x0, x1, [z1, y1], [z0, y1], color);
  if (under) sheet(out, slot, x0, x1, [z1, y0], [z0, y0], color, true);
}
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const thin = (line, detail) =>
  detail ? line : line.filter((_, i) => [0, 3, 8, 11, 15, 17].includes(i));

/** Glass wall with posts and rails that stand 6 cm before it. */
function glazing(out, a, b, y0, y1, detail, { post = 6, rail = 3.6, t0 = y1, t1 = t0 } = {}) {
  wall(out, 'glass', a, b, y0, y1, GLASS, t0, t1);
  if (detail < 2) return;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    ux = (b[0] - a[0]) / len,
    uz = (b[1] - a[1]) / len;
  const at = (s, d = 0.06) => [a[0] + ux * s - uz * d, a[1] + uz * s + ux * d];
  const n = Math.max(1, Math.round(len / post)),
    top = (s) => t0 + ((t1 - t0) * s) / len;
  for (let i = 0; i <= n; i++) {
    const s = Math.min(len - 0.1, Math.max(0.1, (len * i) / n));
    wall(out, 'panel', at(s - 0.1), at(s + 0.1), y0, y1, MULLION, top(s - 0.1), top(s + 0.1));
  }
  const least = Math.min(t0, t1),
    rows = Math.max(1, Math.round((least - y0) / rail));
  for (let k = 1; k < rows; k++) {
    const y = y0 + ((least - y0) * k) / rows;
    wall(out, 'panel', at(0, 0.03), at(len, 0.03), y - 0.08, y + 0.08, MULLION);
  }
}

/** The folded roof: skin, wooden underside, broad smooth edges. */
function foldedRoof(out, detail) {
  const top = thin(TOP, detail),
    under = thin(UNDER, detail),
    xs = steps(WEST, FOLD_END, detail > 1 ? 4 : 1);
  for (let k = 0; k + 1 < xs.length; k++) {
    for (let i = 0; i + 1 < top.length; i++) {
      sheet(out, 'roof', xs[k], xs[k + 1], top[i], top[i + 1], ROOF);
      if (detail) sheet(out, 'soffit', xs[k], xs[k + 1], under[i], under[i + 1], WOOD, true);
    }
    if (!detail) sheet(out, 'soffit', xs[k], xs[k + 1], under[0], [-27.3, 18.2], WOOD, true);
    // Rounded front edge.
    const nose = detail > 1 ? [under[0], [22.75, 16.3], [22.75, 17.2], top[0]] : [under[0], top[0]];
    for (let i = 0; i + 1 < nose.length; i++)
      quad(
        out,
        'rim',
        [xs[k], nose[i][1], nose[i][0]],
        [xs[k + 1], nose[i][1], nose[i][0]],
        [xs[k + 1], nose[i + 1][1], nose[i + 1][0]],
        [xs[k], nose[i + 1][1], nose[i + 1][0]],
        RIM,
      );
  }
  for (const [x, east] of [
    [FOLD_END, true],
    [WEST, false],
  ]) {
    for (let i = 0; i + 1 < top.length; i++) {
      const p = [
        [x, under[i][1], under[i][0]],
        [x, under[i + 1][1], under[i + 1][0]],
        [x, top[i + 1][1], top[i + 1][0]],
        [x, top[i][1], top[i][0]],
      ];
      quad(out, 'rim', ...(east ? p : p.reverse()), RIM);
    }
    if (detail > 1) {
      const p = [
        [x, 15.9, 22.2],
        [x, 17.7, 22.2],
        [x, 17.2, 22.75],
        [x, 16.3, 22.75],
      ];
      quad(out, 'rim', ...(east ? p : p.reverse()), RIM);
    }
  }
}

/** Roof slab along +X with a section line, its underside, and an edge of even depth all round. */
function slab(out, detail, x0, x1, line, depth, { front = x0, soffit = true } = {}) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      low = [a, b].map(([z, y]) => [z, y - depth]);
    sheet(out, 'roof', x0, x1, a, b, ROOF);
    if (detail && soffit) sheet(out, 'soffit', x0, x1, ...low, WOOD, true);
    for (const x of [x1, x0]) {
      const p = [
        [x, low[0][1], a[0]],
        [x, low[1][1], b[0]],
        [x, b[1], b[0]],
        [x, a[1], a[0]],
      ];
      quad(out, 'rim', ...(x === x1 ? p : p.reverse()), RIM);
    }
  }
  const [f, r] = [line[0], line.at(-1)];
  wall(out, 'rim', [front, f[0]], [x1, f[0]], f[1] - depth, f[1], RIM);
  wall(out, 'rim', [x1, r[0]], [x0, r[0]], r[1] - depth, r[1], RIM);
}

const LOW_EAST = [
  [-63.8, 21.2],
  [-130.6, 19.2],
];
const LOW_NORTH = [
  [-63.8, 21.2],
  [-146.2, 18.8],
];
/** Outer walls under the roofs: departure level toward the town, two storeys toward the apron. */
function walls(out, detail) {
  const x0 = WEST + 1,
    xf = FOLD_END - 1.1,
    xe = EAST - 1;
  const under = (z) => level(UNDER, z) + 0.05,
    hall = (z) => level(HALL, z) - 2.45,
    wing = (z) => level(WING, z) - 2.15;
  // Town side: glass above the forecourt, a darker front below it.
  glazing(out, [x0, -26], [xf, -26], DECK, under(-26), detail, { post: 7.2, rail: 3.4 });
  glazing(out, [xf, -26], [xf, -36], DECK, under(-27.3), detail);
  glazing(out, [xf, -36], [xe, -36], DECK, wing(-36), detail, { post: 6.8, rail: 3 });
  glazing(out, [x0, -22], [xe, -22], FOOT, DECK - 0.8, detail, { post: 12, rail: 20 });
  wall(out, 'panel', [xe, -22], [xe, -36], FOOT, DECK - 0.8, GREY);
  wall(out, 'panel', [x0, -26], [x0, -22], FOOT, DECK - 0.8, GREY);
  // Wall between the lower roof and the edge of the folded one.
  const step =
    detail > 1 ? [-29, -32.2, -39.2, -45, -48.7, -52.6, -56.9] : [-29, -45, -48.7, -56.9];
  for (let i = 0; i + 1 < step.length; i++) {
    const [a, b] = [step[i], step[i + 1]];
    wall(out, 'panel', [xf, a], [xf, b], 17.2, 0, GREY, under(a), under(b));
  }
  // Closure between the raised roof and the lower one beside it.
  const line = detail ? HALL : [HALL[0], HALL[2], HALL[4]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    wall(
      out,
      'panel',
      [HALL_END - 0.2, a[0]],
      [HALL_END - 0.2, b[0]],
      17.4,
      0,
      GREY,
      a[1] - 2.45,
      b[1] - 2.45,
    );
  }
  // East and apron sides.
  const outer = (a, b, ta, tb, post = 7.5) => {
    wall(out, 'panel', a, b, FOOT, 4.4, GREY);
    glazing(out, a, b, 4.4, ta, detail, { post, t0: ta, t1: tb, rail: 4.2 });
  };
  const low = (z) => level(LOW_EAST, z) - 1.75,
    north = (z) => level(LOW_NORTH, z) - 1.75;
  outer([xe, -36], [xe, -62.8], wing(-36), wing(-62.8));
  outer([xe, -62.8], [185.4, -62.8], wing(-62.8) + 0.4, wing(-62.8) + 0.4);
  outer([185.5, -62.8], [185.5, -129.6], low(-62.8), low(-129.6));
  outer([185.5, -129.6], [159, -129.6], low(-129.6), low(-129.6));
  outer([159, -129.6], [159, -145.2], north(-129.6), north(-145.2));
  outer([159, -145.2], [HALL_END, -145.2], north(-145.2), north(-145.2));
  outer([HALL_END, -145.2], [x0, -145.2], hall(-145.2), hall(-145.2));
  const side =
    detail > 1
      ? [-145.2, -125, -100, -75, -57, -52.6, -48.7, -45, -39.2, -32.2, -27.3, -26]
      : [-145.2, -100, -57, -48.7, -45, -27.3, -26];
  for (let i = 0; i + 1 < side.length; i++) {
    const [a, b] = [side[i], side[i + 1]],
      top = b > -57 ? under : hall;
    outer([x0, a], [x0, b], top(a === -57 && b > -57 ? -56.99 : a), top(b));
  }
}

/** Gate stubs on the apron side: a closed gallery on one leg, with cut corners. */
function gates(out, detail) {
  const stub = (x0, x1, z0, z1) => {
    const c = detail > 1 ? 1.6 : 0.01,
      ring = [
        [x0, z1],
        [x1, z1],
        [x1, z0 + c],
        [x1 - c, z0],
        [x0 + c, z0],
        [x0, z0 + c],
      ];
    for (let i = z1 < -150 ? 0 : 1; i < ring.length; i++)
      wall(out, 'panel', ring[i], ring[(i + 1) % 6], 4.2, 9, GREY);
    for (let i = 1; i + 1 < ring.length; i++) {
      const [a, b, d] = [ring[0], ring[i], ring[i + 1]];
      tri(out, 'roof', [a[0], 9, a[1]], [b[0], 9, b[1]], [d[0], 9, d[1]], ROOF);
      if (detail > 1)
        tri(out, 'panel', [d[0], 4.2, d[1]], [b[0], 4.2, b[1]], [a[0], 4.2, a[1]], GREY);
    }
    if (detail)
      box(
        out,
        'concrete',
        (x0 + x1) / 2 - 1.2,
        (x0 + x1) / 2 + 1.2,
        FOOT,
        4.25,
        z0 + 4,
        z0 + 6.4,
        CONCRETE,
        { top: false },
      );
  };
  stub(-53.8, -44.3, -163.2, -145.2);
  stub(28.7, 38.2, -163.6, -145.2);
  stub(108.1, 117.6, -162.6, -145.2);
  stub(171.4, 181, -162.8, -129.6);
  stub(-136.3, -126.7, -164, -150.1);
  box(out, 'panel', -126.75, -90, FOOT, 9, -152, -145.2, GREY, { top: false });
  sheet(out, 'roof', -126.75, -90, [-145.2, 9], [-152, 9], ROOF);
}

/** Leaning leg with a square section, from [x, y] to [x, y]. */
function leg(out, slot, [xa, ya], [xb, yb], za, zb, r, color) {
  const f = (x, y, z) => [
      [x - r, y, z + r],
      [x + r, y, z + r],
      [x + r, y, z - r],
      [x - r, y, z - r],
    ],
    p = f(xa, ya, za),
    q = f(xb, yb, zb);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad(out, slot, p[i], p[j], q[j], q[i], color);
  }
}

/** Slip roads that join the forecourt road from the town side. */
const RAMPS = [-77, -27],
  /** Lane on the ground that passes below the forecourt. */
  LANE = -10.3;
/** Raised forecourt with its road, red edge beam and the yellow piers below. */
function forecourt(out, detail) {
  const x0 = WEST,
    x1 = EAST,
    edge = 7.8,
    kerb = -12;
  sheet(out, 'road', x0, x1, [edge, DECK], [kerb, DECK], ASPHALT);
  sheet(out, 'road', x0, FOLD_END, [kerb, DECK + 0.16], [-26, DECK + 0.16], PAVING);
  sheet(out, 'road', FOLD_END, x1, [kerb, DECK + 0.16], [-36, DECK + 0.16], PAVING);
  wall(out, 'concrete', [x0, kerb], [x1, kerb], DECK, DECK + 0.16, CONCRETE);
  sheet(out, 'concrete', x0, x1, [edge, 7.2], [-22, 7.2], CONCRETE, true);
  wall(out, 'paint', [x0, edge], [x1, edge], 7.2, DECK, RED);
  wall(out, 'concrete', [x1, edge], [x1, -36], 7.2, DECK, CONCRETE);
  wall(out, 'concrete', [x0, -26], [x0, edge], 7.2, DECK, CONCRETE);
  wall(out, 'concrete', [x0, -26], [x0, kerb], DECK, DECK + 0.16, CONCRETE);
  wall(out, 'concrete', [x1, kerb], [x1, -36], DECK, DECK + 0.16, CONCRETE);
  if (!detail) return;
  // Parapet with gaps for the slip roads.
  const ends = [x0, ...RAMPS.flatMap((x) => [x - 4.6, x + 4.6]), x1];
  for (let i = 0; i < ends.length; i += 2)
    box(out, 'concrete', ends[i], ends[i + 1], DECK, DECK + 0.95, edge - 0.3, edge, CONCRETE);
  for (let i = 0; i * 12 + x0 + 4.5 < x1; i++) {
    const near = x0 + 4.5 + 12 * i,
      x = Math.abs(near - LANE) < 5 ? near - 4 : near;
    for (const z of detail > 1 ? [6.6, -8] : [6.6]) {
      if (detail > 1) {
        box(out, 'paint', x - 2.8, x + 2.8, 6.3, 7.2, z - 0.8, z + 0.8, YELLOW, {
          top: false,
          under: true,
        });
        leg(out, 'paint', [x - 0.8, FOOT], [x - 2, 6.3], z, z, 0.5, YELLOW);
        leg(out, 'paint', [x + 0.8, FOOT], [x + 2, 6.3], z, z, 0.5, YELLOW);
      } else
        box(out, 'paint', x - 1.6, x + 1.6, FOOT, 7.2, z - 0.7, z + 0.7, YELLOW, { top: false });
    }
  }
  if (detail < 2) return;
  // Low rail between the two carriageways, and planters along the parapet below the folded roof.
  box(out, 'concrete', x0 + 2, x1 - 2, DECK, DECK + 0.25, -2.4, -2, CONCRETE);
  for (const y of [0.6, 1])
    box(out, 'paint', x0 + 2, x1 - 2, DECK + y, DECK + y + 0.07, -2.24, -2.16, GREY, {
      under: true,
    });
  for (let x = x0 + 3; x < x1 - 2; x += 3)
    leg(out, 'paint', [x, DECK + 0.25], [x, DECK + 1], -2.2, -2.2, 0.04, GREY);
  for (let x = x0 + 3; x < FOLD_END; x += 3.2) {
    if (RAMPS.some((r) => Math.abs(r - x - 1.2) < 6.2)) continue;
    box(out, 'concrete', x, x + 2.5, DECK, DECK + 0.6, 6.7, 7.4, PAVING, { top: false });
    box(out, 'panel', x + 0.1, x + 2.4, DECK + 0.55, DECK + 1.25, 6.75, 7.35, GREEN);
  }
  for (let x = x0 + 6; x < x1 - 4; x += 12)
    for (const z of [-5.4, 1.2])
      sheet(out, 'road', x, x + 4, [z + 0.09, DECK + 0.04], [z - 0.09, DECK + 0.04], WHITE);
  for (let x = x0 + 14; x < x1; x += 28) {
    if (RAMPS.some((r) => Math.abs(r - x) < 6)) continue;
    // Lamps stand outside the folded roof only.
    if (x < FOLD_END + 4) continue;
    leg(out, 'paint', [x, DECK + 0.9], [x, 17], edge - 0.15, edge - 0.15, 0.09, GREY);
    box(out, 'paint', x - 0.15, x + 0.15, 16.9, 17.05, edge - 2.2, edge, GREY, { under: true });
  }
}

/** Round columns before the road, whose arms carry the folded roof. */
function columns(out, detail) {
  for (let k = 0; k < 10; k++) {
    let x = 72.3 - 20 * k;
    if (RAMPS.some((r) => Math.abs(r - x) < 6) || Math.abs(x - LANE) < 4) x += 7.5;
    const z = 14.6,
      top = 11.2,
      roof = level(UNDER, z);
    lathe(
      out,
      'paint',
      [x, z],
      [
        [FOOT, 0.6, 0.6],
        [detail > 1 ? top : roof, 0.6, 0.6],
      ],
      detail > 1 ? 12 : 4,
      COLUMN,
      {
        capTop: detail > 1,
        capBottom: false,
      },
    );
    if (detail > 1)
      for (const [dx, dz] of [
        [-1.5, 0],
        [1.5, 0],
        [0, -1.5],
        [0, 1.5],
      ])
        leg(
          out,
          'paint',
          [x + dx * 0.2, top - 0.1],
          [x + dx, level(UNDER, z + dz) + 0.05],
          z + dz * 0.2,
          z + dz,
          0.16,
          COLUMN,
        );
  }
}

/** Orange portals in the glass front, the white box and the covered walk on the eastern forecourt. */
function details(out, detail) {
  for (let k = 0; k < 8; k++)
    for (const x of [65.5, 60.5])
      box(out, 'paint', x - 22.5 * k - 1.2, x - 22.5 * k + 1.2, DECK, 16.6, -25.9, -25, ORANGE);
  box(out, 'panel', 96, 110, DECK, 13.2, -21, -14.6, WHITE);
  box(out, 'paint', 100, 207, 11.3, 11.6, -14.4, -11.9, WHITE, { under: true });
  for (let i = 0; i < 20; i++) {
    const x = 101.5 + 5.5 * i;
    leg(out, 'paint', [x, DECK], [x, 11.3], -13.2, -13.2, 0.16, WHITE);
  }
  // Lamps in the boarded underside.
  for (let i = 0; i < 24; i++)
    for (const z of [17.6, 11.4, 4.6, -6, -20]) {
      const x = WEST + 5 + 8 * i + (z > 10 ? 3 : 0),
        y = (d) => level(UNDER, z + d) - 0.05;
      quad(
        out,
        'paint',
        [x, y(0.2), z + 0.2],
        [x, y(-0.2), z - 0.2],
        [x + 0.7, y(-0.2), z - 0.2],
        [x + 0.7, y(0.2), z + 0.2],
        WHITE,
      );
    }
  const vents = [];
  for (let x = -100; x < HALL_END - 6; x += 9) vents.push([x, -72, level(HALL, -72)]);
  for (let x = 150; x < EAST - 5; x += 9) vents.push([x, -56, level(WING, -56)]);
  for (const [x, z, y] of vents)
    box(out, 'panel', x - 1, x + 1, y - 0.2, y + 1.1, z - 0.7, z + 0.7, WHITE);
}

function terminal(out, detail) {
  foldedRoof(out, detail);
  slab(out, detail, WEST, HALL_END, detail ? HALL : [HALL[0], HALL[2], HALL[4]], 2.5, {
    front: FOLD_END,
  });
  slab(out, detail, FOLD_END - 4, EAST, detail ? WING : [WING[0], WING[3]], 2.2);
  slab(out, detail, HALL_END, 160, LOW_NORTH, 1.8);
  slab(out, detail, 160, 186.6, LOW_EAST, 1.8);
  walls(out, detail);
  gates(out, detail);
  forecourt(out, detail);
  if (detail) columns(out, detail);
  if (detail > 1) details(out, detail);
}
export function buildSkyline(out) {
  terminal(out, 0);
}
export function buildDistrict(out) {
  terminal(out, 1);
}
export function buildModel(out) {
  terminal(out, 2);
}
