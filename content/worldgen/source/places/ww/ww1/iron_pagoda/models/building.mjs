/**
 * The Iron Pagoda of Kaifeng (Youguo Temple, 1049): an octagonal brick tower of thirteen storeys faced with brown
 * glazed tiles, each storey ending in two rows of tile brackets and a short upturned eave with the ledge of the next
 * storey on brackets of its own behind it, on a tall moulded foot.
 *
 * Frame (footprint.json): origin on the axis, +X east, +Z south; Y = 0 is the ground at the foot. Heights and widths of
 * the storeys are scaled by the published 56.88 m from a photograph down the avenue and one from a corner, whose solved
 * camera also gives the ground (at the foot of the railing), the ledges and the bands of brackets.
 * The eight equal sides are drawn from one description: side k, distance u along it, distance a from the axis.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_glazed', roughness: 0.6 },
  panel: { slot: 'trim', graph: 'tile_glazed', roughness: 0.5 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.6 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.55 },
};

const WALL = rgb('866855'),
  JOINT = rgb('735646'),
  // Glazes from dark iron brown to buff, as they lie mixed on the wall.
  GLAZE = ['866856', '907160', '7e5f4e', '9a7e69', '8a6b59', '785a4a', '916f57', 'a58b74'].map(rgb),
  RUST = ['85584a', '91675a', '7a4f42', 'a08070'].map(rgb),
  LEDGE = rgb('7f5f50'),
  SHAFT = rgb('866a5b'),
  HOLLOW = rgb('4a2d23'),
  BRACKET = rgb('94755f'),
  BRACKET2 = rgb('7f5f4c'),
  // The worn ends of the brackets read pale from the ground.
  TIP = rgb('ab917b'),
  UNDER = rgb('5b4434'),
  RAFTER = rgb('8d7259'),
  TILE = rgb('7c5a46'),
  RIB = rgb('93694c'),
  EDGE = rgb('b0814f'),
  HIP = rgb('7b5443'),
  BUDDHA = rgb('b37b36'),
  DARK = rgb('231a16'),
  BALL = rgb('6f6a55');

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const N = 8,
  T = Math.tan(Math.PI / N),
  C = Math.cos(Math.PI / N);
const turned = (angle) => facade([0, 0], [Math.cos(angle), -Math.sin(angle)]);
/** Sides from the south toward the east, and the corners between them. */
const SIDES = range(N).map((k) => turned((k * 2 * Math.PI) / N));
const CORNERS = range(N).map((k) => turned(((k + 0.5) * 2 * Math.PI) / N));

const pane = (out, slot, F, u0, u1, y0, y1, a, color) =>
  quad4(out, slot, F.P(u0, y0, a), F.P(u1, y0, a), F.P(u1, y1, a), F.P(u0, y1, a), color);
/** A belt round the tower from the ring (a0, y0) up to the ring (a1, y1). */
function belt(out, slot, a0, y0, a1, y1, color) {
  for (const F of SIDES)
    quad4(out, slot, F.P(-a0 * T, y0, a0), F.P(a0 * T, y0, a0), F.P(a1 * T, y1, a1), F.P(-a1 * T, y1, a1), color);
}
/** A moulding: underside, face and top of a course that stands out to `a` from the walls below and above. */
function course(out, slot, a, y0, y1, below, above, color) {
  belt(out, slot, below, y0, a, y0, color);
  belt(out, slot, a, y0, a, y1, color);
  belt(out, slot, a, y1, above, y1, color);
}
function stud(out, slot, F, u0, u1, y0, y1, a0, a1, color, { top = false, bottom = true } = {}) {
  const P = F.P;
  pane(out, slot, F, u0, u1, y0, y1, a1, color);
  quad4(out, slot, P(u0, y0, a0), P(u0, y0, a1), P(u0, y1, a1), P(u0, y1, a0), color);
  quad4(out, slot, P(u1, y0, a1), P(u1, y0, a0), P(u1, y1, a0), P(u1, y1, a1), color);
  if (top) quad4(out, slot, P(u0, y1, a1), P(u1, y1, a1), P(u1, y1, a0), P(u0, y1, a0), color);
  if (bottom) quad4(out, slot, P(u0, y0, a0), P(u1, y0, a0), P(u1, y0, a1), P(u0, y0, a1), color);
}

// ------------------------------------------------------------------------------------- storeys

/** Thirteen storeys: wall `a`, eave `e` at mid side (its corners `x` further out) and the height `y` of the eave. */
const STOREYS = [
  { a: 5.12, e: 5.76, y: 6.99 },
  { a: 4.94, e: 5.61, y: 11.76 },
  { a: 4.8, e: 5.43, y: 16.31 },
  { a: 4.65, e: 5.28, y: 20.7 },
  { a: 4.48, e: 5.04, y: 24.8 },
  { a: 4.3, e: 4.86, y: 29.13 },
  { a: 4.11, e: 4.65, y: 32.92 },
  { a: 3.91, e: 4.39, y: 36.73 },
  { a: 3.69, e: 4.16, y: 40.31 },
  { a: 3.51, e: 4.01, y: 43.67 },
  { a: 3.33, e: 3.78, y: 46.74 },
  { a: 3.15, e: 3.57, y: 49.67 },
  { a: 2.97, e: 3.41, y: 52.2 },
];
/** The ledge of each storey: its top above the eave below and how far it stands out; the last ones have none. */
const LEDGES = [null, [1.31, 0.42], [1.25, 0.42], [1.26, 0.42], [1.26, 0.42], [1.34, 0.42], [1.1, 0.4], [0.9, 0.36], [0.76, 0.32], [0.7, 0.3], [0.62, 0.24]];
/** How far the roof of the storey below climbs above its eave. */
const RISE = [0, 0.5, 0.5, 0.5, 0.5, 0.5, 0.44, 0.4, 0.34, 0.32, 0.34, 0.42, 0.42];
const LIFT = 0.28,
  OUT = 0.24;

/** A short eave: from the ring (top.a, top.y) down to (e, y), corners drawn out and up, glazed roundels on its edge. */
function eave(out, { e, y, top, wall, sag = 0.05 }, detail) {
  const cols = pick(detail, 1, 1, 4, 6),
    rows = top.a < 2 ? pick(detail, 1, 2, 3, 4) : 1,
    thick = pick(detail, 0.3, 0.3, 0.2, 0.17);
  const point = (F, t, s) => {
    const c = Math.pow(Math.abs(t), 4) * Math.pow(s, 2),
      d = top.a + (e - top.a) * s + OUT * c;
    return F.P(t * d * T, top.y - (top.y - y) * (s + sag * 4 * s * (1 - s)) + LIFT * c, d);
  };
  const across = range(cols + 1).map((i) => {
    const t = (i / cols) * 2 - 1;
    return cols > 2 ? Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.3)) : t;
  });
  for (const F of SIDES) {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++)
        quad4(out, 'tile', point(F, across[i], (j + 1) / rows), point(F, across[i + 1], (j + 1) / rows), point(F, across[i + 1], j / rows), point(F, across[i], j / rows), TILE);
    const edge = across.map((t) => point(F, t, 1)),
      low = edge.map((p, i) => {
        const d = 0.1,
          u = -across[i] * d * T;
        return [p[0] - F.normal[0] * d + F.along[0] * u, p[1] - thick, p[2] - F.normal[1] * d + F.along[1] * u];
      }),
      inner = across.map((t) => F.P(t * wall.a * T, wall.y, wall.a));
    for (let i = 0; i < cols; i++) {
      quad4(out, 'tile', low[i], low[i + 1], edge[i + 1], edge[i], detail > 1 ? TILE : EDGE);
      quad4(out, 'brick', inner[i], inner[i + 1], low[i + 1], low[i], UNDER);
    }
    if (detail < 2) continue;
    const n = Math.round((2 * e * T) / pick(detail, 0, 0, 0.7, 0.31)),
      w = pick(detail, 0, 0, 0.12, 0.062),
      steps = top.a < 2 ? rows : 1;
    for (let i = 0; i < n; i++) {
      const u = -e * T + ((i + 0.5) / n) * 2 * e * T,
        s0 = Math.max(0, (Math.abs(u) / T - top.a) / (e - top.a));
      if (s0 > 0.75) continue;
      const at = (s, du, dy) => {
        const d = top.a + (e - top.a) * s,
          p = point(F, Math.max(-1, Math.min(1, u / (d * T))), s);
        return [p[0] + F.along[0] * du, p[1] + dy, p[2] + F.along[1] * du];
      };
      for (let j = 0; j < steps; j++) {
        const s = s0 + ((1 - s0) * j) / steps,
          q = s0 + ((1 - s0) * (j + 1)) / steps;
        quad4(out, 'tile', at(q, -w, -0.03), at(q, 0, 0.08), at(s, 0, 0.08), at(s, -w, -0.03), RIB);
        quad4(out, 'tile', at(q, 0, 0.08), at(q, w, -0.03), at(s, w, -0.03), at(s, 0, 0.08), RIB);
      }
      if (detail === 3) {
        // Roundels, a little proud of the edge.
        const f = (p) => [p[0] + F.normal[0] * 0.03, p[1], p[2] + F.normal[1] * 0.03];
        fan(out, 'tile', [[0, -0.12], [0.08, -0.03], [0.05, 0.07], [-0.05, 0.07], [-0.08, -0.03]].map(([a, b]) => f(at(1, a, b))), EDGE);
      }
    }
    if (detail === 3) {
      // Two rows of tile rafters, read as pale strips under the edge.
      const m = Math.round((2 * e * T) / 0.42),
        half = wall.a * T;
      for (let i = 0; i < m; i++) {
        const t0 = ((i + 0.22) / m) * 2 - 1,
          t1 = ((i + 0.72) / m) * 2 - 1,
          e0 = e - 0.16;
        const h = (t) => LIFT * Math.pow(Math.abs(t), 4);
        const A = F.P(t0 * half, wall.y - 0.05, wall.a),
          B = F.P(t1 * half, wall.y - 0.05, wall.a),
          D = F.P(t1 * e0 * T, y - thick - 0.05 + h(t1), e0),
          E = F.P(t0 * e0 * T, y - thick - 0.05 + h(t0), e0);
        quad4(out, 'brick', A, B, D, E, RAFTER);
      }
    }
  }
  if (detail < 2) return;
  for (const F of CORNERS) {
    const steps = top.a < 2 ? 3 : 1;
    const at = (s, du, dy) => {
      const c = Math.pow(s, 2),
        d = (top.a + (e - top.a) * s + OUT * c) / C;
      return F.P(du, top.y - (top.y - y) * (s + sag * 4 * s * (1 - s)) + LIFT * c + dy, d);
    };
    const w = 0.09;
    for (let j = 0; j < steps; j++) {
      const s = j / steps,
        q = (j + 1) / steps;
      quad4(out, 'tile', at(q, -w, -0.08), at(q, -w, 0.17), at(s, -w, 0.17), at(s, -w, -0.08), HIP);
      quad4(out, 'tile', at(q, w, 0.17), at(q, w, -0.08), at(s, w, -0.08), at(s, w, 0.17), HIP);
      quad4(out, 'tile', at(q, -w, 0.17), at(q, w, 0.17), at(s, w, 0.17), at(s, -w, 0.17), HIP);
    }
    quad4(out, 'tile', at(1, -w, -0.2), at(1, w, -0.2), at(1, w, 0.17), at(1, -w, 0.17), HIP);
    if (detail < 3) continue;
    // Two small beasts on the hip and a bell under its end.
    const tip = (e + OUT) / C;
    for (const [d, h] of [[tip - 0.12, 0.5], [tip - 0.62, 0.36]]) {
      stud(out, 'tile', F, -0.06, 0.06, y + LIFT * 0.75, y + LIFT + h, d - 0.09, d + 0.05, HIP, { top: true, bottom: false });
    }
    const b = F.P(0, 0, tip + 0.02);
    lathe(out, 'bronze', [b[0], b[2]], [[y - 0.28, 0.09, 0.09], [y + 0.02, 0.03, 0.03]], 5, DARK);
  }
}

/** A band of tile brackets leaning out from (a, y0) to (a + reach, y1): `rows` tiers of heads, one over the other. */
function brackets(out, { a, y0, y1, reach, n, rows = 2, lift = 0 }, detail) {
  const h = y1 - y0,
    half = a * T;
  if (detail < 2) {
    belt(out, 'brick', a, y0, a + reach, y1, detail ? rgb('6a4a3a') : HOLLOW);
    return;
  }
  const at = (t) => a + reach * 0.62 * t;
  belt(out, 'brick', a, y0, at(1), y1, HOLLOW);
  belt(out, 'brick', at(1), y1, a + reach, y1, UNDER);
  // Closes the slit up to the ledge or the eave above, which climbs toward its corners.
  const w = (a + reach) * T;
  for (const F of SIDES)
    for (const [t0, t1, c0, c1] of [[-1, -0.65, lift, 0], [-0.65, 0.65, 0, 0], [0.65, 1, 0, lift]])
      quad4(out, 'brick', F.P(t0 * w, y1, a + reach), F.P(t1 * w, y1, a + reach), F.P(t1 * w, y1 + 0.1 + c1, a + reach), F.P(t0 * w, y1 + 0.1 + c0, a + reach), UNDER);
  if (detail === 2) {
    for (const F of SIDES)
      for (let i = 0; i < n; i++) {
        const u = -half + ((i + 0.5) / n) * 2 * half,
          w = 0.15;
        quad4(out, 'panel', F.P(u - w * 0.5, y0, a + 0.03), F.P(u + w * 0.5, y0, a + 0.03), F.P(u + w, y1, a + reach), F.P(u - w, y1, a + reach), BRACKET);
      }
    return;
  }
  for (const F of SIDES)
    for (let i = 0; i < n; i++) {
      const u = -half + ((i + 0.5) / n) * 2 * half;
      for (let j = 0; j < rows; j++) {
        // A narrow arm leaning out, and the block it carries.
        const b = y0 + (h * j) / rows,
          t = y0 + (h * (j + 1)) / rows,
          front = a + reach * (rows === 1 ? 1 : j ? 1 : 0.62),
          m = t - Math.min(0.24, (t - b) * 0.45),
          foot = at(j / rows) + 0.02;
        quad4(out, 'panel', F.P(u - 0.07, b, foot), F.P(u + 0.07, b, foot), F.P(u + 0.07, m, front - 0.06), F.P(u - 0.07, m, front - 0.06), BRACKET2);
        stud(out, 'panel', F, u - 0.14, u + 0.14, m, t, at((j + 0.6) / rows), front, BRACKET);
        pane(out, 'panel', F, u - 0.11, u + 0.11, m + 0.03, t - 0.04, front + 0.015, TIP);
      }
    }
  for (const F of CORNERS) stud(out, 'panel', F, -0.1, 0.1, y0 + h * 0.4, y1, a, (a + reach) / C, BRACKET);
}

/** Glazed panels set in a grid on one side. */
function panels(out, k, storey, { a, half, y0, y1, cols, rows, glazes, skip = null }, detail) {
  if (detail < 3) return;
  const F = SIDES[k],
    w = (2 * half) / cols,
    h = (y1 - y0) / rows,
    g = 0.045;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const u = -half + w * i,
        y = y0 + h * j;
      if (skip && u + w > -skip.w && u < skip.w && y < skip.y - 0.05) {
        // Courses stop at the niche.
        for (const [p, q] of [[u + g, Math.min(u + w - g, -skip.w)], [Math.max(u + g, skip.w), u + w - g]]) if (q - p > 0.06) pane(out, 'panel', F, p, q, y + g, y + h - g, a + 0.03, glazes[(i * 5 + j * 3 + k * 7 + storey) % glazes.length]);
        continue;
      }
      pane(out, 'panel', F, u + g, u + w - g, y + g, y + h - g, a + 0.03, glazes[(i * i * 3 + i * 5 + j * 7 + i * j + k * 11 + storey * 3) % glazes.length]);
    }
}

/** Which main side (0 south, 2 east, 4 north, 6 west) has the open window of a storey. */
const OPEN = [4, 0, 2, 6];
function niche(out, k, storey, { a, y, w, h }, detail) {
  const F = SIDES[k],
    open = OPEN[storey % 4] === k;
  const ring = [[-w, 0], [w, 0], [w, h * 0.72], [w * 0.55, h * 0.86], [0, h], [-w * 0.55, h * 0.86], [-w, h * 0.72]];
  const at = (g, d) => ring.map(([u, v]) => F.P(u * (1 - g), y + (v === 0 ? 0 : v * (1 - g * 0.5)), a + d));
  if (detail < 2) {
    pane(out, 'dark', F, -w, w, y, y + h * 0.9, a + 0.05, open ? DARK : BUDDHA);
    return;
  }
  fan(out, open ? 'dark' : 'panel', at(0, 0.05), open ? DARK : BUDDHA);
  if (detail < 3) return;
  // A stepped frame round the head; on a blind niche the figure on its tile.
  const inner = at(0, 0.08),
    outer = [[-w - 0.09, 0], [w + 0.09, 0], [w + 0.09, h * 0.74], [w * 0.6, h * 0.92], [0, h + 0.13], [-w * 0.6, h * 0.92], [-w - 0.09, h * 0.74]].map(([u, v]) => F.P(u, y + v, a + 0.08));
  for (let i = 1; i < 7; i++) quad4(out, 'panel', inner[i], outer[i], outer[(i + 1) % 7], inner[(i + 1) % 7], JOINT);
  if (!open) {
    const f = (list) => fan(out, 'panel', list.map(([u, v]) => F.P(u * w, y + v * h, a + 0.09)), rgb('9b5f24'));
    f([[-0.62, 0.1], [0.62, 0.1], [0.42, 0.42], [-0.42, 0.42]]);
    f([[-0.2, 0.46], [0.2, 0.46], [0.24, 0.6], [0, 0.7], [-0.24, 0.6]]);
  }
}

/** The moulded foot: bands of panels between ledges, a pointed doorway on each main side. */
function foot(out, detail) {
  const bands = [
    [0, 2.07, 5.25, 2.07, 2.21, 5.36],
    [2.21, 2.46, 5.28, 2.46, 2.56, 5.41],
    [2.56, 2.74, 5.32, 2.74, 2.87, 5.47],
    [2.87, 3.33, 5.36, 3.33, 3.44, 5.46],
    [3.44, 3.69, 5.3, 3.69, 3.8, 5.41],
    [3.8, 4.05, 5.24, 4.05, 4.16, 5.35],
    [4.16, 4.51, 5.19, 4.51, 4.63, 5.28],
  ];
  if (detail < 2) {
    belt(out, 'brick', 5.4, -2, 5.4, 3.4, rgb('805a4d'));
    belt(out, 'brick', 5.4, 3.4, 5.14, 4.63, rgb('805a4d'));
  }
  bands.forEach(([y0, y1, a, l0, l1, e], i) => {
    if (detail < 2) return;
    belt(out, 'brick', a, i ? y0 : -2, a, y1, i === 3 ? RUST[1] : JOINT);
    course(out, 'brick', e, l0, l1, a, bands[i + 1]?.[2] ?? 5.12, LEDGE);
    for (let k = 0; k < N; k++)
      panels(out, k, i, { a, half: a * T - 0.1, y0, y1, cols: i === 3 ? 10 : i ? 13 : 10, rows: i ? 1 : 5, glazes: i === 3 ? RUST : [...RUST, GLAZE[3], GLAZE[7]], skip: i || k % 2 ? null : { w: 0.4, y: 1.79 } }, detail);
  });
  for (const k of [0, 2, 4, 6]) {
    const F = SIDES[k],
      a = detail < 2 ? 5.4 : 5.25;
    if (detail < 2) pane(out, 'dark', F, -0.36, 0.36, 0, 1.6, a + 0.05, DARK);
    else fan(out, 'dark', [[-0.36, 0], [0.36, 0], [0.36, 1.28], [0.19, 1.53], [0, 1.76], [-0.19, 1.53], [-0.36, 1.28]].map(([u, v]) => F.P(u, v, a + 0.05)), DARK);
  }
}

function storey(out, i, detail) {
  const s = STOREYS[i],
    below = STOREYS[i - 1],
    roofY = below ? below.y + RISE[i] : 4.63,
    band = i ? 1.48 : 1.3,
    head = s.y - band,
    [rise, stands] = LEDGES[i] ?? [0, 0];
  let floor = roofY - (below ? 0.1 : 0);
  if (rise) {
    // A ledge on its own brackets: two rows low down, one higher up, none on the eleventh storey.
    const ledge = s.a + stands,
      top = below.y + rise,
      under = top - 0.15;
    if (i < 10) {
      belt(out, 'brick', s.a + 0.06, roofY - 0.2, s.a + 0.06, roofY, LEDGE);
      brackets(out, { a: s.a + 0.06, y0: roofY, y1: under, reach: stands - 0.1, n: i < 5 ? 7 : 6, rows: i < 6 ? 2 : 1 }, detail);
      course(out, 'brick', ledge, under, top, s.a + stands - 0.04, s.a, LEDGE);
    } else course(out, 'brick', ledge, roofY - 0.05, top, s.a, s.a, LEDGE);
    floor = top;
  }
  belt(out, 'brick', s.a, floor, s.a, head, detail > 2 ? JOINT : WALL);
  const half = s.a * T,
    h = head - floor;
  const tall = Math.min(1.55, h * 0.8),
    wide = tall * 0.23;
  if (i)
    for (const k of [0, 2, 4, 6]) niche(out, k, i, { a: s.a, y: floor + 0.03, w: wide, h: tall }, detail);
  if (detail > 1) {
    if (detail === 3)
      for (let k = 0; k < N; k++)
        panels(out, k, i, { a: s.a, half: half - 0.12, y0: floor, y1: head, cols: i < 5 ? 9 : i < 9 ? 8 : 7, rows: Math.max(2, Math.round(h / 0.42)), glazes: GLAZE, skip: k % 2 || !i ? null : { w: wide + 0.09, y: floor + tall } }, detail);
    for (const F of CORNERS) {
      const p = F.P(0, 0, s.a / C - 0.03);
      lathe(out, 'panel', [p[0], p[2]], [[floor, 0.12, 0.12], [head, 0.12, 0.12]], pick(detail, 0, 0, 4, 7), SHAFT, { capTop: false });
    }
  }
  // A pale course under the brackets.
  if (detail === 3) course(out, 'brick', s.a + 0.07, head - 0.12, head, s.a, s.a, SHAFT);
  brackets(out, { a: s.a, y0: head, y1: s.y - 0.24, reach: s.e - s.a - 0.18, lift: 0.18, n: i < 5 ? 7 : i < 10 ? 6 : 5 }, detail);
  const next = STOREYS[i + 1];
  eave(out, { e: s.e, y: s.y, top: next ? { a: next.a + (i + 1 < 10 ? 0.06 : 0), y: s.y + RISE[i + 1] } : { a: 1.02, y: 54.8 }, wall: { a: s.a + 0.12, y: s.y - 0.22 }, sag: next ? 0.05 : 0.12 }, detail);
}

function crown(out, detail) {
  const n = pick(detail, 5, 6, 10, 18);
  lathe(out, 'tile', [0, 0], [[54.5, 1.12, 1.12], [54.95, 1.12, 1.12], [55.05, 0.98, 0.98], [55.42, 0.5, 0.5]], 8, HIP, { rotation: Math.PI / 8 });
  const m = pick(detail, 3, 4, 6, 9),
    ball = range(m + 1).map((i) => {
      const a = -Math.PI / 2 + (i / m) * Math.PI;
      return [56.02 + 0.66 * Math.sin(a), 0.72 * Math.cos(a) + 0.001, 0.72 * Math.cos(a) + 0.001];
    });
  lathe(out, 'bronze', [0, 0], ball, n, BALL);
  lathe(out, 'bronze', [0, 0], [[56.62, 0.16, 0.16], [56.74, 0.13, 0.13], [56.88, 0.02, 0.02]], pick(detail, 3, 4, 6, 10), BALL);
  if (detail < 3) return;
  // Chains from the ball to the corners.
  for (const F of CORNERS) {
    const a = F.P(0, 56.45, 0.45),
      b = F.P(0, 53, 3.05);
    for (const s of [1, -1]) quad4(out, 'bronze', ...[[b, -s], [b, s], [a, s], [a, -s]].map(([p, d]) => [p[0] + F.along[0] * 0.02 * d, p[1], p[2] + F.along[1] * 0.02 * d]), DARK);
  }
}

function build(out, detail) {
  foot(out, detail);
  for (let i = 0; i < STOREYS.length; i++) storey(out, i, detail);
  crown(out, detail);
}

function skyline(out) {
  belt(out, 'brick', 5.4, -2, 5.4, 3.4, rgb('805a4d'));
  belt(out, 'brick', 5.4, 3.4, 5.14, 4.63, rgb('805a4d'));
  STOREYS.forEach((s, i) => {
    const next = STOREYS[i + 1],
      below = STOREYS[i - 1];
    belt(out, 'brick', s.a + 0.08, below ? below.y + 0.45 : 4.63, s.a + 0.04, s.y - 1.48, WALL);
    belt(out, 'brick', s.a + 0.04, s.y - 1.48, s.e + 0.05, s.y - 0.12, rgb('5a4032'));
    belt(out, 'tile', s.e + 0.05, s.y - 0.12, next ? next.a + 0.08 : 1.02, next ? s.y + 0.5 : 54.8, TILE);
  });
  crown(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'panel', 'tile', 'dark', 'bronze'] });
export const buildSkyline = wrap(skyline, 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
