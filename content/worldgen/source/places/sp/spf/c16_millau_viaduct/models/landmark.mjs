/**
 * Millau Viaduct, modelled from its published dimensions on the line the open data give it.
 * Frame: +X runs south along the deck, +Z west, +Y up; the origin stands under the middle pier (P4) and y 0 is
 * 490 m above sea level. `site-controls.json` holds every measured or published number and names its source.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.08 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  asphalt: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  screen: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.05 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85, metallic: 0 },
};
const white = rgb('e6e8e6'),
  soffit = rgb('c3c9cb'),
  cable = rgb('eef0ef'),
  shaft = rgb('c9c5ba'),
  lifts = [shaft, rgb('c6c2b7'), rgb('cbc7bc'), rgb('c4c0b5'), rgb('c8c4b9')],
  asphalt = rgb('5d6063'),
  median = rgb('c2c3bf'),
  acrylic = rgb('cfdadd'),
  line = rgb('eceae2');

const { radius, grade, middleRoad, end, abutment, span, halfRoad, halfDeck, depth } = site.deck;
const { pylon, stays, pier, piers } = site;

/** Point at `s` metres along the deck from its middle and `v` metres to the west of its centre line. */
export const at = (s, v, y) => [
  (radius + v) * Math.sin(s / radius),
  y,
  (radius + v) * Math.cos(s / radius) - radius,
];
/** Height of the road surface. */
export const road = (s) => middleRoad + grade * s;

const range = (a, b, step) => {
  const n = Math.max(1, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};

/** One strip of the deck between two stations: from (v0, y0) to (v1, y1) in the section, seen from outside. */
function strip(out, slot, a, b, [v0, y0], [v1, y1], color) {
  const p = (s, v, y) => at(s, v, road(s) + y);
  quad4(out, slot, p(a, v0, y0), p(b, v0, y0), p(b, v1, y1), p(a, v1, y1), color);
}

/** A quad of a slim part, turned away from the part's middle. */
function around(out, slot, q, middle, color) {
  const [a, b, c] = q,
    u = b.map((n, i) => n - a[i]),
    v = c.map((n, i) => n - a[i]),
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    out3 = [0, 1, 2].map((i) => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4 - middle[i]);
  const away = n[0] * out3[0] + n[1] * out3[1] + n[2] * out3[2] > 0;
  quad4(out, slot, ...(away ? q : [...q].reverse()), color);
}

/** The closed deck section, listed from the median outwards and down to the keel, for the west side. */
const section = (level) => {
  const nose = [halfDeck, -0.3],
    web = [6.6, -depth + 0.18],
    keel = [0, -depth];
  if (level === 0)
    return [
      [[0, 0], [halfRoad, 0], 'asphalt', asphalt],
      [[halfRoad, 0], nose, 'steel', white],
      [nose, web, 'steel', soffit],
      [web, keel, 'steel', soffit],
    ];
  return [
    [[0, 0], [site.deck.halfMedian, 0], 'steel', median],
    [[site.deck.halfMedian, 0], [halfRoad, 0], 'asphalt', asphalt],
    [[halfRoad, 0], [halfDeck - 0.35, 0.12], 'steel', white],
    [[halfDeck - 0.35, 0.12], nose, 'steel', white],
    [nose, [halfRoad, -1.15], 'steel', white],
    [[halfRoad, -1.15], web, 'steel', soffit],
    [web, keel, 'steel', soffit],
  ];
};

function deck(out, level) {
  const parts = section(level),
    from = -end - abutment,
    to = end + abutment,
    stations = [
      -end - abutment,
      ...range(-end, end, [308, 123, 61.5, 41][level]),
      end + abutment,
    ];
  for (let i = 1; i < stations.length; i++)
    for (const [p, q, slot, color] of parts) {
      const [a, b] = [stations[i - 1], stations[i]],
        solid = (i === 1 || i === stations.length - 1) && color === soffit;
      const [s, c] = solid ? ['concrete', shaft] : [slot, color];
      // West side: outwards is +v, so the strip runs the other way round on the east.
      strip(out, s, a, b, q, p, c);
      strip(out, s, a, b, [-p[0], p[1]], [-q[0], q[1]], c);
    }
  // The deck's two cut ends, against the motorway.
  for (const [s, sign] of [
    [from, 1],
    [to, -1],
  ]) {
    const west = [parts[0][0], ...parts.map(([, q]) => q)],
      ring = [...west, ...west.slice(1, -1).reverse().map(([v, y]) => [-v, y])],
      point = ([v, y]) => at(s, v, road(s) + y),
      middle = point([0, -0.9]);
    for (let i = 0; i < ring.length; i++) {
      const [p, q] = [point(ring[i]), point(ring[(i + 1) % ring.length])];
      tri(out, 'concrete', middle, ...(sign > 0 ? [q, p] : [p, q]), shaft);
    }
  }
  return stations;
}

/** A thin upright sheet along the deck, drawn from both sides. */
function sheet(out, slot, a, b, v, y0, y1, lean, color) {
  strip(out, slot, a, b, [v, y0], [v - lean, y1], color);
  strip(out, slot, a, b, [v - lean, y1], [v, y0], color);
}

/** Wind screens three metres high on both edges: curved acrylic slats on steel posts, half open. */
function screens(out, level, stations) {
  const { height, post, foot } = site.screens;
  for (const side of [-1, 1]) {
    for (let i = 1; i < stations.length; i++) {
      const [a, b] = [stations[i - 1], stations[i]];
      if (level < 2) sheet(out, 'screen', a, b, side * foot, 0.1, height, side * 0.7, acrylic);
      else
        for (const [y0, y1, v0, v1] of site.screens.slats) {
          strip(out, 'screen', a, b, [side * v0, y0], [side * v1, y1], acrylic);
          strip(out, 'screen', a, b, [side * v1, y1], [side * v0, y0], acrylic);
        }
    }
    if (level < 2) continue;
    for (const s of range(-end, end, level === 2 ? post * 3 : post)) {
      const lean = [
          [foot, 0],
          [foot + 0.02, height * 0.5],
          [foot - 0.7, height],
        ],
        ringAt = ([v, y]) =>
          [
            [-0.09, 0.13],
            [0.09, 0.13],
            [0.09, -0.13],
            [-0.09, -0.13],
          ].map(([d, o]) => at(s + d, side * (v + o), road(s) + y));
      for (let i = 1; i < lean.length; i++) {
        const [lower, upper] = [ringAt(lean[i - 1]), ringAt(lean[i])],
          middle = lower[0].map((_, k) => (lower[0][k] + lower[2][k] + upper[0][k] + upper[2][k]) / 4);
        for (let k = 0; k < 4; k++) {
          const n = (k + 1) % 4;
          around(out, 'steel', [lower[k], lower[n], upper[n], upper[k]], middle, white);
        }
      }
      around(out, 'steel', ringAt(lean[2]), at(s, side * (foot - 0.7), road(s)), white);
    }
  }
}

/** Safety barriers and the painted lines of the two carriageways. */
function roadway(out, level, stations) {
  for (const v of site.road.barriers)
    for (const side of [-1, 1])
      for (let i = 1; i < stations.length; i++) {
        const [a, b] = [stations[i - 1], stations[i]],
          lo = side * v - 0.16,
          hi = side * v + 0.16;
        strip(out, 'steel', a, b, [hi, 0.85], [lo, 0.85], white);
        strip(out, 'steel', a, b, [hi, 0.02], [hi, 0.85], white);
        strip(out, 'steel', a, b, [lo, 0.85], [lo, 0.02], white);
      }
  for (const v of site.road.barriers)
    for (const side of [-1, 1])
      for (const s of [stations[0], stations.at(-1)]) {
        const p = (o, y) => at(s, side * v + o, road(s) + y),
          q = [p(-0.16, 0), p(0.16, 0), p(0.16, 0.85), p(-0.16, 0.85)];
        around(out, 'steel', q, at(0, 0, road(s)), white);
      }
  const dashes = (v, half, mark, period) => {
    for (let s = -end; s + mark <= end; s += period)
      for (const side of [-1, 1])
        strip(out, 'paint', s, s + mark, [side * v + half, 0.035], [side * v - half, 0.035], line);
  };
  for (let i = 1; i < stations.length; i++)
    for (const side of [-1, 1])
      strip(
        out,
        'paint',
        stations[i - 1],
        stations[i],
        [side * site.road.edge + 0.11, 0.035],
        [side * site.road.edge - 0.11, 0.035],
        line,
      );
  dashes(site.road.shoulder, 0.11, 39, 52);
  if (level > 2) dashes(site.road.lane, 0.08, 3, 13);
}

/**
 * A ring with cut corners about the centre line: `s` ± along the deck, `v` ± across it. With `slot`, the
 * station of a slot, both broad sides are cut in there.
 */
function ring(s0, s1, half, y, cutS, cutV, level, slot = false) {
  const notch = (dir) =>
    slot === false
      ? []
      : [
          [slot - dir * pier.slotHalf, dir * half],
          [slot - dir * pier.slotHalf, dir * (half - pier.slotDepth)],
          [slot + dir * pier.slotHalf, dir * (half - pier.slotDepth)],
          [slot + dir * pier.slotHalf, dir * half],
        ];
  const corners =
    level === 0
      ? [
          [s0, -half],
          [s0, half],
          [s1, half],
          [s1, -half],
        ]
      : [
          [s0, -half + cutV],
          [s0, half - cutV],
          [s0 + cutS, half],
          ...notch(1),
          [s1 - cutS, half],
          [s1, half - cutV],
          [s1, -half + cutV],
          [s1 - cutS, -half],
          ...notch(-1),
          [s0 + cutS, -half],
        ];
  return corners.map(([s, v]) => at(s, v, y));
}

/** Half the width of a pier across the bridge, `d` metres under the deck: P2 widens from 10 to 27 m. */
const halfPier = (d) => pier.topWidth / 2 + pier.widening * (d / pier.tallest) ** 2;

function support(out, s, { height, foot }, level) {
  const top = road(s) - depth,
    split = top - Math.min(pier.split, height - pier.solidFoot),
    outer = pier.length / 2,
    steps = [1, 2, 4, 6][level];
  // Below the fork, one hollow shaft with cut corners, a slot down the middle of both broad sides and
  // the joints of the four-metre lifts it was cast in.
  const count = level > 2 ? Math.round((split - foot) / pier.lift) : steps,
    low = Array.from({ length: count + 1 }, (_, i) => foot + ((split - foot) * i) / count),
    shape = (y, slot) =>
      ring(s - outer, s + outer, halfPier(top - y), y, 1.5, halfPier(top - y) * 0.42, level, slot && s);
  for (let i = 1; i < low.length; i++)
    loft(
      out,
      'concrete',
      [shape(low[i - 1], level > 1), shape(low[i], level > 1)],
      level > 2 ? lifts[(i * 7) % lifts.length] : shaft,
      { cap: false },
    );
  // Its two ends: the underside of the foot and the floor of the fork, cut in by the slots.
  const plate = (y, up) => {
    const rim = shape(y, level > 1),
      parts =
        level > 1
          ? [
              [0, 1, 2, 3, 14, 15].map((i) => rim[i]),
              [4, 5, 12, 13].map((i) => rim[i]),
              [6, 7, 8, 9, 10, 11].map((i) => rim[i]),
            ]
          : [rim];
    for (const part of parts) fan(out, 'concrete', up ? part : [...part].reverse(), shaft);
  };
  plate(foot, false);
  plate(split, true);
  // Above it two slender columns, which close up towards the fork.
  const parts = level > 2 ? Math.round((top - split) / pier.lift) : level ? 3 : 1;
  for (const side of [-1, 1]) {
    const column = (t) => {
      // The heads reach a little into the deck, which slopes over them.
      const y = split + (top + 0.5 - split) * t,
        gap = pier.forkGap + (pier.topGap - pier.forkGap) * Math.min(1, t * 1.5),
        half = halfPier(top - y);
      const [a, b] = side < 0 ? [s - outer, s - gap] : [s + gap, s + outer];
      return ring(a, b, half, y, 1.5, half * 0.42, level);
    };
    for (let i = 1; i <= parts; i++)
      loft(
        out,
        'concrete',
        [column((i - 1) / parts), column(i / parts)],
        level > 2 ? lifts[(i * 7) % lifts.length] : shaft,
        { cap: false },
      );
  }
}

function mast(out, s, level) {
  const base = road(s),
    { height, footHalf, footInner, join, joinHalf, shoulder, shoulderHalf, topHalf } = pylon,
    across = (y) => pylon.footAcross + ((pylon.topAcross - pylon.footAcross) * y) / height;
  // An inverted V along the deck: two legs that meet above the lowest stays ...
  for (const side of [-1, 1])
    loft(
      out,
      'steel',
      [
        [0, footInner, footHalf],
        [join, 0, joinHalf],
      ].map(([y, inner, outerHalf]) => {
        const [a, b] = side < 0 ? [s - outerHalf, s - inner] : [s + inner, s + outerHalf];
        return ring(a, b, across(y), base + y, 0.7, across(y) * 0.45, level);
      }),
      white,
      { cap: false },
    );
  // ... and one mast above them.
  loft(
    out,
    'steel',
    [
      [join, joinHalf],
      [shoulder, shoulderHalf],
      [height, topHalf],
    ].map(([y, half]) => ring(s - half, s + half, across(y), base + y, 0.7, across(y) * 0.45, level)),
    white,
  );
}

/** Eleven stays on each side of a pylon, all in the middle plane of the deck. */
function cables(out, s, level) {
  const drawn = level === 0 ? [0, 3, 7, 10] : level === 1 ? [0, 2, 4, 6, 8, 10] : [...Array(11).keys()],
    width = [0.62, 0.5, 0.34, 0.28][level];
  for (const side of [-1, 1])
    for (const i of drawn) {
      const t = i / 10,
        d = stays.first + (stays.last - stays.first) * t,
        h = stays.low + (stays.high - stays.low) * t,
        foot = s + side * d,
        head = s + side * (pylon.footHalf - 0.06 * h - 0.4);
      const a = [foot, road(foot) - 0.4],
        b = [head, road(s) + h];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length].map((q) => (q * width) / 2);
      const corner = ([p, y], u, v) => at(p + n[0] * u, (v * width) / 2, y + n[1] * u);
      if (level < 2) {
        // A flat band in the middle plane, drawn from both sides.
        const q = [corner(a, -1, 0), corner(b, -1, 0), corner(b, 1, 0), corner(a, 1, 0)];
        quad4(out, 'steel', ...q, cable);
        quad4(out, 'steel', ...q.reverse(), cable);
        continue;
      }
      const round = [
        [-1, 0],
        [0.5, 0.87],
        [0.5, -0.87],
      ];
      for (let k = 0; k < 3; k++) {
        const p = round[k],
          q = round[(k + 1) % 3],
          face = [corner(a, ...p), corner(a, ...q), corner(b, ...q), corner(b, ...p)];
        around(out, 'steel', face, at((foot + head) / 2, 0, (a[1] + b[1]) / 2), cable);
      }
    }
}

/** The hollow end blocks, narrower than the deck, which carry its edges on brackets into the hillside. */
function abutments(out) {
  for (const [sign, foot] of [
    [-1, site.abutments.north],
    [1, site.abutments.south],
  ]) {
    const inner = sign * (end - 3),
      outer = sign * (end + abutment),
      half = site.abutments.width / 2;
    const [a, b] = sign < 0 ? [outer, inner] : [inner, outer];
    const p = (s, v, top) => at(s, v, top ? road(s) - depth + 0.4 : foot);
    quad4(out, 'concrete', p(a, half), p(b, half), p(b, half, 1), p(a, half, 1), shaft);
    quad4(out, 'concrete', p(b, -half), p(a, -half), p(a, -half, 1), p(b, -half, 1), shaft);
    quad4(out, 'concrete', p(b, half), p(b, -half), p(b, -half, 1), p(b, half, 1), shaft);
    quad4(out, 'concrete', p(a, -half), p(a, half), p(a, half, 1), p(a, -half, 1), shaft);
    quad4(out, 'concrete', p(a, half), p(a, -half), p(b, -half), p(b, half), shaft);
  }
}

function build(out, level) {
  const stations = deck(out, level);
  screens(out, level, stations.slice(1, -1));
  if (level > 1) roadway(out, level, stations);
  abutments(out);
  for (const [i, one] of piers.entries()) {
    const s = (i - 3) * span;
    support(out, s, one, level);
    mast(out, s, level);
    cables(out, s, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
