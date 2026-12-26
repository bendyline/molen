/**
 * Suramadu Bridge: long low viaducts from both shores, haunched box-girder spans that climb to the
 * shipping channel, and the cable-stayed middle with two portal towers and red stays.
 * Local +X runs from Surabaya to Madura; x = 0 is the middle of the main span, y = 0 sea level.
 */
import {
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  pier: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  road: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.95 },
  stay: { graph: 'metal_painted', slot: 'trim', metallic: 0.05, roughness: 0.6 },
};

const pale = rgb('d9d6cc'),
  shade = rgb('bcb9ae'),
  tower = rgb('c3b79f'),
  towerShade = rgb('ad9f87'),
  footing = rgb('b7ab95'),
  piles = rgb('4d5254'),
  steel = rgb('6d7d8a'),
  asphalt = rgb('565a5b'),
  paint = rgb('e6e3d6'),
  rail = rgb('a9b0b0'),
  red = rgb('c5462c');

/** The mapped ends of the bridge, measured from the middle of the main span. */
export const SOUTH = -2545,
  NORTH = 2905;
const HALF = 15; // published deck width 30 m
const MAIN = 409, // 192 + 434 / 2
  RISE = 1081, // MAIN + 672 m of box-girder spans
  PYLON = 217;

/** Road level: 35 m of clearance and a 2.4 m deck fix the middle, the shores fix the ends. */
export function deckHeight(x) {
  const u = Math.abs(x);
  if (u <= MAIN) return 40.4 - 5.4 * (u / MAIN) ** 2;
  if (u >= RISE) {
    const end = x < 0 ? -SOUTH : NORTH;
    return 9.2 - ((x < 0 ? 2.1 : 4) * (u - RISE)) / (end - RISE);
  }
  const f = (u - MAIN) / (RISE - MAIN);
  // Leaves the main span with its slope and arrives level.
  const slope = (-2 * 5.4 * (RISE - MAIN)) / MAIN;
  return (
    35 * (1 - 3 * f * f + 2 * f * f * f) + slope * f * (1 - f) ** 2 + 9.2 * (3 * f * f - 2 * f ** 3)
  );
}

/** Pier lines of one side, from the main span outward: 72 m, seven spans of 80 m, 40 m. */
const RISING = [409, 481, 561, 641, 721, 801, 881, 961, 1041, 1081];
const between = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / n);
/** Depth of the deck under the road, deeper over the piers of the box-girder spans. */
function depth(x) {
  const u = Math.abs(x);
  if (u < MAIN - 0.01) return 2.4;
  if (u > RISE + 0.01) return 2.2;
  const i = Math.max(
    0,
    RISING.findIndex((p) => p >= u - 0.01),
  );
  const near = Math.min(Math.abs(u - RISING[i]), i ? Math.abs(u - RISING[i - 1]) : Infinity);
  const span = i ? RISING[i] - RISING[i - 1] : 72;
  const t = Math.min(1, near / (span / 2));
  return 2.3 + 2.4 * (1 - t) ** 2;
}

/** Deck between stations as one closed tube; `look(x)` gives the side color of the piece. */
function deck(out, xs, tier) {
  const ring = (x) => {
    const y = deckHeight(x),
      d = depth(x);
    const lip = tier ? 1.05 : 0;
    const left = [
      [-HALF, y + lip],
      [-HALF, y - 0.75],
      [-9.4, y - d],
    ];
    const top = tier
      ? [
          [-HALF + 0.35, y],
          [-HALF + 0.35, y + lip],
        ]
      : [];
    const half = [...top, ...left];
    return [...half, ...half.map(([z, h]) => [-z, h]).reverse()].map(([z, h]) => [x, h, z]);
  };
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [ring(xs[i]), ring(xs[i + 1])];
    const steelDeck = Math.max(Math.abs(xs[i]), Math.abs(xs[i + 1])) <= MAIN + 0.01;
    const n = a.length;
    for (let k = 0; k < n; k++) {
      const l = (k + 1) % n,
        road = k === n - 1;
      const under = tier ? k === 4 : k === 2;
      const color = road ? asphalt : steelDeck ? steel : under ? shade : pale;
      quad4(out, road ? 'road' : 'concrete', a[k], b[k], b[l], a[l], color);
    }
  }
  for (const [x, flip] of [
    [xs[0], false],
    [xs.at(-1), true],
  ]) {
    const y = deckHeight(x),
      d = depth(x);
    const p = [
      [x, y - d, -9.4],
      [x, y - 0.75, -HALF],
      [x, y, -HALF],
      [x, y, HALF],
      [x, y - 0.75, HALF],
      [x, y - d, 9.4],
    ].map(([u, v, w]) => [u, v, w]);
    for (const [e, f, g, h] of [
      [p[0], p[5], p[4], p[1]],
      [p[1], p[4], p[3], p[2]],
    ])
      flip ? quad4(out, 'concrete', h, g, f, e, pale) : quad4(out, 'concrete', e, f, g, h, pale);
  }
}

/** A long strip `z0..z1` lying `up` over the road, or a low wall of height `tall`. */
function strip(out, slot, xs, z0, z1, up, tall, color) {
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const [ya, yb] = [deckHeight(a) + up, deckHeight(b) + up];
    quad4(
      out,
      slot,
      [a, ya + tall, z1],
      [b, yb + tall, z1],
      [b, yb + tall, z0],
      [a, ya + tall, z0],
      color,
    );
    if (!tall) continue;
    quad4(out, slot, [a, ya, z1], [b, yb, z1], [b, yb + tall, z1], [a, ya + tall, z1], color);
    quad4(out, slot, [b, yb, z0], [a, ya, z0], [a, ya + tall, z0], [b, yb + tall, z0], color);
  }
}

/** Upright block with a rectangle at the foot and another at the head: [x0, x1, z0, z1]. */
function block(out, slot, y0, low, y1, high, color, top = true) {
  const ring = ([x0, x1, z0, z1], y) => [
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ];
  const [a, b] = [ring(low, y0), ring(high, y1)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, a[i], a[j], b[j], b[i], color);
  }
  if (top) quad4(out, slot, b[0], b[1], b[2], b[3], color);
}

function viaducts(out, tier) {
  for (const [side, count, end] of [
    [-1, 36, -SOUTH],
    [1, 45, NORTH],
  ])
    for (let i = 1; i <= count; i++) {
      if (tier === 0 && i % 5 !== 2) continue;
      if (tier === 1 && i % 3 !== 1) continue;
      const x = side * (RISE + ((end - 6 - RISE) * i) / count);
      const y = deckHeight(x) - 2.1;
      if (tier === 0) {
        block(out, 'pier', -4, [x - 3, x + 3, -13, 13], y, [x - 3, x + 3, -13, 13], piles, false);
        continue;
      }
      for (const z of [-7.6, 7.6]) {
        const cap = [x - 1.5, x + 1.5, z - 6, z + 6];
        block(out, 'concrete', y - 2, cap, y, cap, shade, false);
        quad4(
          out,
          'concrete',
          [cap[0], y - 2, cap[2]],
          [cap[1], y - 2, cap[2]],
          [cap[1], y - 2, cap[3]],
          [cap[0], y - 2, cap[3]],
          shade,
        );
        if (tier < 3) {
          const bent = [x - 1, x + 1, z - 5.2, z + 5.2];
          block(out, 'pier', -4, bent, y - 2, bent, piles, false);
        } else
          for (const u of [-4.6, -1.5, 1.5, 4.6]) {
            const pile = [x - 0.75, x + 0.75, z + u - 0.55, z + u + 0.55];
            block(out, 'pier', -4, pile, y - 2, pile, piles, false);
          }
      }
    }
}

function risingPiers(out, tier) {
  for (const side of [-1, 1])
    for (const u of RISING.slice(0, -1)) {
      const x = side * u,
        y = deckHeight(x) - depth(x) + 0.1;
      if (tier) {
        const pad = [x - 5, x + 5, -14, 14];
        block(out, 'pier', -4, pad, 2.6, pad, footing);
      }
      for (const z of tier ? [-6.4, 6.4] : [0]) {
        const w = tier ? 4.1 : 11;
        block(
          out,
          'concrete',
          tier ? 2.6 : -4,
          [x - 1.7, x + 1.7, z - w, z + w],
          y,
          [x - 1.9, x + 1.9, z - w, z + w],
          pale,
          false,
        );
      }
    }
}

/** Center lines of a tower leg: narrow at the footing, widest at the deck, close at the top. */
const LEG = [
  [4.2, 11.4, 4.4, 7.4],
  [36.5, 18.1, 4.2, 7],
  [84, 12.1, 3.7, 6.4],
  [146, 10.6, 3.3, 5.8],
];
const legAt = (y) => {
  const i = Math.max(1, LEG.findIndex(([h]) => h >= y - 1e-6));
  const [a, b] = [LEG[i - 1], LEG[i]],
    t = (y - a[0]) / (b[0] - a[0]);
  return a.map((v, k) => v + (b[k] - v) * t);
};

function pylon(out, x, tier) {
  for (const s of [-1, 1]) {
    block(
      out,
      'pier',
      -5,
      [x - 11, x + 11, s * 11.4 - 9, s * 11.4 + 9],
      1.6,
      [x - 11, x + 11, s * 11.4 - 9, s * 11.4 + 9],
      footing,
    );
    if (tier)
      block(
        out,
        'pier',
        1.6,
        [x - 8.5, x + 8.5, s * 11.4 - 6.6, s * 11.4 + 6.6],
        4.4,
        [x - 5, x + 5, s * 11.4 - 3.4, s * 11.4 + 3.4],
        footing,
      );
    for (let i = 0; i + 1 < LEG.length; i++) {
      const box = ([, z, w, l]) => [x - l / 2, x + l / 2, s * z - w / 2, s * z + w / 2];
      const from = i || tier ? LEG[i] : [1.6, ...LEG[0].slice(1)];
      block(
        out,
        'concrete',
        from[0],
        box(LEG[i]),
        LEG[i + 1][0],
        box(LEG[i + 1]),
        tower,
        i === LEG.length - 2,
      );
    }
  }
  const tie = (y0, y1, half, color) => {
    const z = legAt((y0 + y1) / 2)[1] - 1;
    const r = [x - half, x + half, -z, z];
    block(out, 'concrete', y0, r, y1, r, color);
    quad4(
      out,
      'concrete',
      [r[0], y0, r[2]],
      [r[1], y0, r[2]],
      [r[1], y0, r[3]],
      [r[0], y0, r[3]],
      color,
    );
  };
  tie(31.6, 36, 2.6, towerShade);
  tie(82, 86, 2.5, towerShade);
  tie(139.4, 144, 2.4, towerShade);
  stays(out, x, tier);
}

/** A stay as a thin triangular or square bar, drawn thicker on the far levels. */
function bar(out, a, b, r, sides) {
  const d = b.map((v, i) => v - a[i]),
    len = Math.hypot(...d),
    n = d.map((v) => v / len);
  const side = [n[2], 0, -n[0]],
    k = Math.hypot(side[0], side[2]) || 1,
    u = side.map((v) => v / k);
  const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const at = (p, i) => {
    const t = (2 * Math.PI * i) / sides + 0.5;
    return p.map((c, j) => c + r * (Math.cos(t) * u[j] + Math.sin(t) * v[j]));
  };
  for (let i = 0; i < sides; i++)
    quad4(out, 'stay', at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), red);
}

function stays(out, x, tier) {
  const count = [5, 8, 17, 17][tier];
  for (const along of [-1, 1])
    for (const s of [-1, 1])
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const foot = x + along * (26 + 164 * t),
          y = 97 + 44 * t;
        const [, z, , l] = legAt(y);
        bar(
          out,
          [foot, deckHeight(foot) + 0.3, s * (HALF - 0.6)],
          [x + along * (l / 2 - 0.2), y, s * (z + 0.6)],
          [0.42, 0.3, 0.2, 0.16][tier],
          tier < 3 ? 3 : 5,
        );
      }
}

function lamps(out, tier) {
  const step = tier > 2 ? 40 : 80;
  for (let x = SOUTH + 45; x < NORTH - 20; x += step)
    for (const s of [-1, 1]) {
      if (Math.abs(Math.abs(x) - PYLON) < 6) continue;
      const y = deckHeight(x),
        z = s * 11.1;
      const post = (r) => [x - r, x + r, z - r, z + r];
      block(out, 'stay', y + 0.5, post(0.13), y + 11, post(0.08), rail, false);
      const arm = [x - 0.09, x + 0.09, Math.min(z, z - s * 2.6), Math.max(z, z - s * 2.6)];
      block(out, 'stay', y + 10.9, arm, y + 11.1, arm, rail);
    }
}

function build(out, tier) {
  const spans = [1, 2, 4, 8][tier];
  const rising = RISING.slice(0, -1).flatMap((p, i) => between(p, RISING[i + 1], spans));
  const side = tier ? rising : [409, 561, 721, 881];
  const low = [3, 6, 12, 24][tier],
    mid = [6, 12, 24, 40][tier];
  const xs = [
    ...between(SOUTH, -RISE, low),
    -RISE,
    ...side.slice(1).reverse().map((v) => -v),
    ...between(-MAIN, MAIN, mid),
    ...side,
    ...between(RISE, NORTH, low),
    NORTH,
  ];
  deck(out, xs, tier);
  viaducts(out, tier);
  risingPiers(out, tier);
  pylon(out, -PYLON, tier);
  pylon(out, PYLON, tier);
  if (tier === 0) return;
  strip(out, 'concrete', xs, -0.35, 0.35, 0.03, 0.85, pale);
  if (tier === 1) return;
  for (const s of [-1, 1]) {
    strip(out, 'concrete', xs, s * 11.1 - 0.25, s * 11.1 + 0.25, 0.03, 0.8, pale);
    for (const z of [1, 7.9, 10.5])
      strip(out, 'road', xs, s * z - 0.1, s * z + 0.1, 0.05, 0, paint);
    if (tier > 2) strip(out, 'stay', xs, s * 14.82 - 0.05, s * 14.82 + 0.05, 1.45, 0.12, rail);
  }
  if (tier > 2)
    for (const s of [-1, 1])
      for (let x = SOUTH + 8; x < NORTH - 8; x += 14) {
        const y = deckHeight(x) + 0.05,
          e = deckHeight(x + 5) + 0.05,
          z = s * 4.45;
        quad4(
          out,
          'road',
          [x, y, z + 0.09],
          [x + 5, e, z + 0.09],
          [x + 5, e, z - 0.09],
          [x, y, z - 0.09],
          paint,
        );
      }
  lamps(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
