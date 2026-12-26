/**
 * Tomb of the poet Hafez (Hafezieh), Shiraz, laid out by Andre Godard in the 1930s: an open eight-sided pavilion of
 * eight stone columns with stalactite capitals under a copper dome shaped like a dervish's hat, lined with a star of mosaic
 * tiles, over the poet's gravestone; and the long columned hall (talar) of twenty columns that stands between it and the entrance garden.
 *
 * Frame (footprint.json): origin on the middle of the mapped pavilion, +X south-east along the hall, +Z south-west towards
 * the entrance garden, which lies about two metres lower. Y = 0 is the paving round the pavilion's five round steps. The pavilion's heights
 * come from a camera fitted to a photograph and scaled by its mapped width; the hall's from its bays and the same scale.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { arch, archWall, faces, fbox, flat, lathe, mix, ngon, pick, prism, quad4, rgb, TAU, tri } from './arcade.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.85 },
  steps: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.92 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.6 },
  mosaic: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.55 },
  tile: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.45 },
  timber: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const CREAM = rgb('dccdb5'),
  PALE = rgb('e6d9c4'),
  SHADE = rgb('c9b493'),
  EARTH = rgb('dac5a2'), // the worn soffits
  STEP = rgb('b9a692'),
  TREAD = rgb('a69b8e'),
  PLINTH = rgb('c5b298'),
  COPPER = rgb('9da4ae'), // the sheet's own texture is greenish; the photographs show grey
  COPPER_DARK = rgb('6e767b'),
  COPPER_PALE = rgb('cfd3de'),
  MOSAIC = rgb('b2c6c0'),
  LUNETTE = rgb('a2bab2'),
  PETAL = rgb('807c84'),
  RIB = rgb('74c4c6'),
  GOLD = rgb('cdb67e'),
  WHITE = rgb('e4e4de'),
  BLUE = rgb('2f3f9b'),
  TURQUOISE = rgb('63adc0'),
  SCRIPT = rgb('b9c3de'),
  MARBLE = rgb('c3c9ae'),
  PLASTER = rgb('d5d0c6'),
  PAVING = rgb('b3aea6'),
  TIMBER = rgb('40382f'),
  FASCIA = rgb('97755a'),
  SHEET = rgb('8a8076');

/* ---- the pavilion ---- */
const C = [0.15, -0.1],
  FLOOR = 0.69,
  STEPS = [4.9, 4.6, 4.28, 3.95, 3.62],
  FOOT = 4.51, // where the capitals begin
  LINTEL = 5.75,
  EAVE = 6.43,
  COLUMN_RING = 2.88,
  INNER = 2.6,
  EDGE = 3.33;
/** The copper over the eave, [height, apothem]. */
const HAT = [
  [0, 3.08], [0.7, 3.08], [0.86, 3.05], [1.0, 2.98], [1.13, 2.87], [1.25, 2.72], [1.33, 2.56], [1.4, 2.38], [1.46, 2.15], [1.6, 2.06], [1.8, 1.95],
  [1.97, 1.78], [2.1, 1.6], [2.3, 1.36], [2.47, 1.1], [2.63, 0.83], [2.76, 0.55], [2.88, 0.3], [2.97, 0.12],
];
const hatRows = (detail) => (detail === 3 ? HAT : HAT.filter((_, i) => (detail === 2 ? [0, 1, 3, 5, 7, 8, 10, 12, 14, 16, 18] : detail === 1 ? [0, 1, 4, 7, 8, 10, 13, 16, 18] : [0, 1, 5, 8, 10, 14, 18]).includes(i)));
/** A repeatable value in [0, 1) for the streaks on the copper. */
const hash = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

function dome(out, detail) {
  const rows = hatRows(detail);
  const strips = pick(detail, 1, 3, 10, 18);
  const sides = faces(C, 1, 8);
  for (const [f, F] of sides.entries()) {
    const tan = Math.tan(Math.PI / 8),
      P = (s, [h, a]) => F.P(s * a * tan, EAVE + h, a - 1);
    for (let j = 0; j + 1 < rows.length; j++) {
      const low = j === 0,
        n = low ? strips : pick(detail, 1, 1, 2, rows[j][0] < 1.42 ? 5 : 3);
      for (let i = 0; i < n; i++) {
        const s0 = -1 + (2 * i) / n,
          s1 = -1 + (2 * (i + 1)) / n,
          v = hash(f * 61 + (low ? i : i * 7 + j * 3)),
          c = low
            ? n === 1
              ? mix(COPPER, COPPER_DARK, 0.25)
              : v < 0.4 ? mix(COPPER, COPPER_DARK, 0.2 + v * 0.9) : mix(COPPER, COPPER_PALE, (v - 0.4) * 1.1)
            : mix(COPPER, rows[j][0] > 1.42 ? COPPER_PALE : COPPER_DARK, detail > 1 ? 0.15 + v * 0.35 : 0.3);
        quad4(out, 'copper', P(s0, rows[j]), P(s1, rows[j]), P(s1, rows[j + 1]), P(s0, rows[j + 1]), c);
      }
    }
    if (detail < 1) continue;
    // Rolls over the edges: a low ridge with one foot on each of the two sides that meet there.
    const G = sides[(f + 1) % 8],
      foot = (S, side, [h, a]) => S.P(side * Math.max(0, a * tan - 0.055), EAVE + h, a - 0.996),
      crest = ([h, a]) => {
        const [x, y, z] = F.P(a * tan, EAVE + h, a - 1),
          l = Math.hypot(x - C[0], z - C[1]) || 1;
        return [x + ((x - C[0]) / l) * 0.035, y + (h > 0.9 ? 0.03 : 0), z + ((z - C[1]) / l) * 0.035];
      };
    for (let j = 0; j + 1 < rows.length; j++) {
      const [a, b] = [rows[j], rows[j + 1]];
      quad4(out, 'copper', foot(F, 1, a), crest(a), crest(b), foot(F, 1, b), mix(COPPER_DARK, COPPER, 0.4));
      quad4(out, 'copper', crest(a), foot(G, -1, a), foot(G, -1, b), crest(b), mix(COPPER_DARK, COPPER, 0.25));
    }
  }
  prism(out, 'copper', C, [[EAVE + 2.94, 0.17], [EAVE + 3.02, 0.17], [EAVE + 3.1, 0]], detail > 1 ? 8 : 4, COPPER_DARK);
}

/** Stalactite capital: rings of eight points, each turned half a step on the one below, growing into a square block. */
function capital(out, x, z, turn, y0, y1, r0, half, detail) {
  const h = y1 - y0,
    c = CREAM;
  if (detail < 2) {
    lathe(out, 'stone', [x, z], [[y0, r0 * 1.05, r0 * 1.05], [y0 + h * 0.78, half * 1.25, half * 1.25], [y1, half * 1.3, half * 1.3]], 4, c, { rotation: Math.PI / 4 - turn, capTop: false });
    return;
  }
  const ring = (y, r, k) => Array.from({ length: 8 }, (_, i) => {
    const a = turn + ((i + k) / 8) * TAU;
    return [x + r * Math.sin(a), y0 + h * y, z + r * Math.cos(a)];
  });
  const rings = [ring(0, r0 * 1.02, 0), ring(0.2, r0 * 1.3, 0.5), ring(0.3, r0 * 1.62, 0), ring(0.46, r0 * 1.5, 0.5), ring(0.56, r0 * 2.02, 0), ring(0.7, r0 * 1.84, 0.5)];
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < 8; i++) {
      // The upper point over the side i of the lower ring, and the one after it.
      const [a, b] = [rings[j], rings[j + 1]],
        next = (i + 1) % 8,
        above = b[(i + (j % 2)) % 8],
        after = b[(i + 1 + (j % 2)) % 8];
      tri(out, 'stone', a[i], a[next], above, j % 2 ? c : PALE);
      tri(out, 'stone', a[next], after, above, SHADE);
    }
  // Eight points to the block's four sides.
  const F = [0, 1, 2, 3].map((q) => {
    const a = turn + (q * Math.PI) / 2;
    return facade([x + Math.sin(a) * half, z + Math.cos(a) * half], [Math.cos(a), -Math.sin(a)]);
  });
  const y = y0 + h * 0.86,
    last = rings.at(-1);
  for (let q = 0; q < 4; q++) {
    const L = F[q].P(-half, y, 0),
      R = F[q].P(half, y, 0),
      m = last[(q * 2) % 8],
      p = last[(q * 2 + 7) % 8];
    tri(out, 'stone', p, m, L, SHADE);
    tri(out, 'stone', L, m, R, c);
    tri(out, 'stone', m, last[(q * 2 + 1) % 8], R, SHADE);
    flat(out, 'stone', F[q], -half, half, y, y1, 0, PALE);
  }
}
function column(out, x, z, turn, y0, foot, top, r0, r1, half, detail) {
  lathe(out, 'stone', [x, z], detail < 2 ? [[y0, r0, r0], [foot, r1, r1]] : [[y0, r0 * 1.02, r0 * 1.02], [y0 + (foot - y0) * 0.35, r0, r0], [foot - 0.06, r1, r1], [foot - 0.05, r1 * 1.1, r1 * 1.1], [foot, r1 * 1.1, r1 * 1.1]], pick(detail, 4, 6, 10, 16), PALE, { capTop: false, rotation: detail < 1 ? Math.PI / 4 - turn : 0 });
  capital(out, x, z, turn, foot, top, r1, half, detail);
}

/** The shallow dome inside: rho 0 in the middle, 1 on the octagon under it. */
const RISE = 2.0;
function lining(a, rho, lift = 0) {
  const t = ((((a / (Math.PI / 4)) % 1) + 1.5) % 1) - 0.5, // from the middle of a side, in sides
    edge = 1 / Math.cos((t * Math.PI) / 4),
    r = INNER * rho * (1 + (edge - 1) * Math.pow(rho, 6)) - lift * 0.4 * rho,
    y = LINTEL + 0.42 + RISE * (1 - Math.pow(rho, 2.3)) - lift;
  return [C[0] + r * Math.sin(a), y, C[1] + r * Math.cos(a)];
}
function ceiling(out, detail) {
  const n = pick(detail, 8, 16, 32, 48),
    rows = pick(detail, [0, 1], [0, 0.6, 1], [0, 0.26, 0.5, 0.7, 0.86, 1], [0, 0.13, 0.26, 0.4, 0.52, 0.64, 0.74, 0.83, 0.92, 1]);
  for (let i = 0; i < n; i++) {
    const a = ((i - 0.5 * (detail === 0 ? 1 : 0)) / n) * TAU,
      b = a + TAU / n;
    for (let j = 0; j + 1 < rows.length; j++) {
      const c = rows[j + 1] <= 0.27 ? GOLD : rows[j] > 0.8 ? LUNETTE : MOSAIC;
      if (!j) tri(out, 'mosaic', lining(a, 0), lining(a, rows[1]), lining(b, rows[1]), c);
      else quad4(out, 'mosaic', lining(a, rows[j]), lining(a, rows[j + 1]), lining(b, rows[j + 1]), lining(b, rows[j]), c);
    }
  }
  if (detail < 2) return;
  const at = (x, z, lift) => {
    const a = Math.atan2(x, z),
      t = ((((a / (Math.PI / 4)) % 1) + 1.5) % 1) - 0.5,
      d = Math.hypot(x, z);
    // Plan position back to rho: the octagon only counts near the rim.
    let rho = d;
    for (let k = 0; k < 4; k++) rho = d / (1 + (1 / Math.cos((t * Math.PI) / 4) - 1) * Math.pow(rho, 6));
    return lining(a, Math.min(1, rho), lift);
  };
  /** A rib along a straight line in plan, in units of the octagon's apothem. */
  const rib = ([x0, z0], [x1, z1], w, segments, c = RIB, lift = 0.03) => {
    const l = Math.hypot(x1 - x0, z1 - z0),
      nx = ((z1 - z0) / l) * w,
      nz = (-(x1 - x0) / l) * w;
    for (let i = 0; i < segments; i++) {
      const s = i / segments,
        e = (i + 1) / segments,
        p = (t, k) => at(x0 + (x1 - x0) * t + nx * k, z0 + (z1 - z0) * t + nz * k, lift);
      quad4(out, 'tile', p(s, 1), p(e, 1), p(e, -1), p(s, -1), c);
    }
  };
  const polar = (a, r) => [Math.sin(a) * r, Math.cos(a) * r],
    R = 1 / Math.cos(Math.PI / 8) - 0.012,
    seg = detail === 3 ? 10 : 6;
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU;
    rib(polar(a, R), polar(a + TAU / 4, R), 0.013, seg);
    rib(polar(a, R), polar(a + (TAU * 3) / 8, R), 0.013, seg);
    // The star turned by half a side, held within the ring where the arches over the sides cross.
    const m = (i / 8) * TAU,
      [p, q] = [polar(m, 0.82), polar(m + (TAU * 3) / 8, 0.82)];
    rib(p, q, 0.013, seg);
  }
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * TAU;
    // Dark petals between the points of the star, and the rays of the gold middle.
    const petal = [[0.3, 0], [0.45, 0.05], [0.58, 0.083], [0.66, 0.05], [0.7, 0], [0.66, -0.05], [0.58, -0.083], [0.45, -0.05]];
    const ring = petal.map(([r, s]) => {
      const [x, z] = polar(a, r);
      return at(x + Math.cos(a) * s, z - Math.sin(a) * s, 0.022);
    });
    for (let k = 1; k + 1 < ring.length; k++) tri(out, 'mosaic', ring[0], ring[k + 1], ring[k], PETAL);
    // Dark fields under the arches over the sides, and kites in the corners between them.
    const field = (points, c) => {
      const p = points.map(([r, s]) => {
        const [x, z] = polar(b, r);
        return at(x + Math.cos(b) * s, z - Math.sin(b) * s, 0.02);
      });
      for (let k = 1; k + 1 < p.length; k++) tri(out, 'mosaic', p[0], p[k + 1], p[k], c);
    };
    const b = (i / 16) * TAU;
    if (i % 2) field([[1.02, 0], [0.92, 0.06], [0.82, 0], [0.92, -0.06]], PETAL);
    else field([[0.96, 0], [0.96, 0.27], [0.9, 0.16], [0.82, 0], [0.9, -0.16], [0.96, -0.27]], mix(PETAL, LUNETTE, 0.3));
    if (detail === 3) {
      const tip = polar(a, 0.33),
        [l, r] = [polar(a - TAU / 32, 0.25), polar(a + TAU / 32, 0.25)];
      rib(l, tip, 0.008, 1);
      rib(tip, r, 0.008, 1);
    }
  }
  for (let i = 0; i < 12; i++) {
    const [a, b] = [(i / 12) * TAU, ((i + 1) / 12) * TAU];
    tri(out, 'tile', lining(a, 0, 0.03), lining(a, 0.06, 0.03), lining(b, 0.06, 0.03), WHITE);
  }
}

/** A row of letters in tile: pale strokes on a blue field in a turquoise frame. */
function inscription(out, F, u0, u1, y0, y1, d, detail) {
  const w = (y1 - y0) * 0.13;
  flat(out, 'tile', F, u0, u1, y0, y1, d, TURQUOISE);
  flat(out, 'tile', F, u0 + w, u1 - w, y0 + w, y1 - w, d + 0.01, BLUE);
  if (detail < 3) return;
  const n = Math.round((u1 - u0 - 2 * w) / ((y1 - y0) * 0.36)),
    s = (u1 - u0 - 4 * w) / n,
    h = y1 - y0 - 2 * w;
  for (let i = 0; i < n; i++) {
    const u = u0 + 2 * w + (i + 0.5) * s,
      a = hash(i + 3),
      b = hash(i * 5 + 1);
    // An upright and a sweep under it: writing seen from a few steps away.
    flat(out, 'tile', F, u - s * 0.09, u + s * 0.05, y0 + w + h * (0.2 + a * 0.15), y0 + w + h * (0.62 + b * 0.28), d + 0.018, SCRIPT);
    const y = y0 + w + h * (0.14 + b * 0.25);
    quad4(out, 'tile', F.P(u - s * 0.45, y, d + 0.018), F.P(u + s * 0.4, y + h * 0.1, d + 0.018), F.P(u + s * 0.45, y + h * 0.2, d + 0.018), F.P(u - s * 0.4, y + h * 0.1, d + 0.018), SCRIPT);
  }
}

function pavilion(out, detail) {
  const sides = pick(detail, 8, 16, 32, 48);
  if (detail < 2) lathe(out, 'steps', C, [[-1.2, STEPS[0], STEPS[0]], [0.14, STEPS[0], STEPS[0]], [FLOOR, STEPS[4], STEPS[4]]], sides, STEP);
  else for (const [i, r] of STEPS.entries()) lathe(out, 'steps', C, [[i ? i * 0.138 - 0.02 : -1.2, r, r], [(i + 1) * 0.138, r, r]], sides, i % 2 ? STEP : mix(STEP, CREAM, 0.25));
  // Gravestone on its low base.
  if (detail > 0) {
    const box = (hx, hz, y0, y1, c) => abox(out, 'stone', [C[0] - hx, y0, C[1] - hz], [C[0] + hx, y1, C[1] + hz], c, { bottom: false });
    box(1.55, 0.78, FLOOR, FLOOR + 0.14, mix(MARBLE, STEP, 0.4));
    if (detail > 1) box(1.4, 0.62, FLOOR + 0.14, FLOOR + 0.24, MARBLE);
    box(1.28, 0.5, FLOOR + 0.14, FLOOR + 0.72, MARBLE);
  }
  for (const [i, [x, z]] of ngon(C, COLUMN_RING, 8).entries()) column(out, x, z, ((i + 0.5) / 8) * TAU, FLOOR, FOOT, LINTEL + 0.02, 0.21, 0.175, 0.33, detail);
  // Lintel ring, frieze and cornice.
  const k = Math.tan(Math.PI / 8);
  for (const F of faces(C, 0, 8)) {
    const wall = (a0, y0, a1, y1, c, slot = 'stone') => quad4(out, slot, F.P(-a0 * k, y0, a0), F.P(a0 * k, y0, a0), F.P(a1 * k, y1, a1), F.P(-a1 * k, y1, a1), c);
    wall(3.02, LINTEL, INNER, LINTEL, EARTH); // underside
    wall(3.02, LINTEL, 3.02, EAVE - 0.24, CREAM);
    wall(3.02, EAVE - 0.24, 3.16, EAVE - 0.2, SHADE);
    wall(3.16, EAVE - 0.2, 3.2, EAVE - 0.08, PALE);
    wall(3.2, EAVE - 0.08, EDGE, EAVE - 0.06, SHADE);
    wall(EDGE, EAVE - 0.06, EDGE, EAVE, PALE);
    wall(EDGE, EAVE, 3.0, EAVE + 0.01, COPPER_DARK, 'copper');
    // Inside, looking to the middle.
    quad4(out, 'stone', F.P(INNER * k, LINTEL, INNER), F.P(-INNER * k, LINTEL, INNER), F.P(-INNER * k, LINTEL + 0.42, INNER), F.P(INNER * k, LINTEL + 0.42, INNER), CREAM);
    if (detail > 0) {
      const I = { ...F, P: (u, y, d) => F.P(-u, y, INNER - d) };
      inscription(out, I, -0.76, 0.76, LINTEL + 0.07, LINTEL + 0.36, 0.012, detail === 3 ? 3 : 2);
    }
    if (detail < 2) continue;
    const half = 3.02 * k,
      n = 10,
      s = (2 * half) / n;
    for (let i = 0; i < n; i++) {
      // Hanging stalactites: a hood with a point under it.
      const u = -half + (i + 0.5) * s,
        y1 = EAVE - 0.24,
        y0 = y1 - 0.17,
        w = s * 0.42,
        d = 3.02 + 0.13,
        c = i % 2 ? PALE : CREAM;
      const a = F.P(u - w, y1, d),
        b = F.P(u + w, y1, d),
        m = F.P(u, y0, d - 0.03),
        L = F.P(u - w, y1 - 0.05, 3.02),
        R = F.P(u + w, y1 - 0.05, 3.02),
        q = F.P(u, y0 - 0.1, 3.02);
      tri(out, 'stone', a, m, b, c);
      tri(out, 'stone', a, L, m, SHADE);
      tri(out, 'stone', m, R, b, SHADE);
      tri(out, 'stone', L, q, m, SHADE);
      tri(out, 'stone', m, q, R, SHADE);
      if (detail < 3) continue;
      fbox(out, 'stone', F, u - s * 0.1, u + s * 0.1, y0 - 0.17, y0 - 0.02, 3.02, 3.045, PALE, { bottom: true });
      for (let q2 = 0; q2 < 3; q2++) {
        const v = u + ((q2 - 1) * s) / 3;
        flat(out, 'stone', F, v - s * 0.09, v + s * 0.09, EAVE - 0.19, EAVE - 0.1, 3.2, SHADE);
      }
    }
  }
  ceiling(out, detail);
  dome(out, detail);
}

/* ---- the hall ---- */
const FL = 1.25, // its floor
  BAY = 3.95,
  ZC = 29.85, // its middle
  ROW = 3.5, // from there to each row of columns
  BEAM = FL + 5, // underside of the beams
  TOP = BEAM + 0.85,
  LANDING = FL - 1.5,
  GARDEN = -2.05,
  WEST = -27.4,
  EAST = 26.5,
  ENDS = BAY * 5; // where the end rooms begin
const COLUMNS = Array.from({ length: 10 }, (_, i) => (i - 4.5) * BAY);

/** Steps going out along sign * z from a front, as solid ground. */
function flight(out, x0, x1, z, sign, top, count, rise, going, base, detail) {
  const F = facade([0, z], [sign, 0]),
    [u0, u1] = sign > 0 ? [x0, x1] : [-x1, -x0];
  const n = detail === 0 ? 1 : detail === 1 ? Math.max(2, Math.round(count / 3)) : count,
    r = (rise * count) / n,
    g = (going * count) / n;
  if (detail === 0) {
    const D = going * count;
    quad4(out, 'steps', F.P(u0, top - rise * count, D), F.P(u1, top - rise * count, D), F.P(u1, top, 0), F.P(u0, top, 0), STEP);
    flat(out, 'steps', F, u0, u1, base, top - rise * count, D, STEP);
    for (const u of [u0, u1]) quad4(out, 'steps', F.P(u, base, 0), F.P(u, base, D), F.P(u, top - rise * count, D), F.P(u, top, 0), STEP);
    return;
  }
  for (let i = 0; i < n; i++) fbox(out, 'steps', F, u0, u1, i === n - 1 ? base : top - (i + 2) * r - 0.3, top - (i + 1) * r, i * g, (i + 1) * g, i % 2 ? STEP : mix(STEP, TREAD, 0.4));
  // The solid under them, seen from the side.
  for (const u of [u0, u1])
    for (let i = 0; i < n; i++) quad4(out, 'steps', F.P(u, base, i * g), F.P(u, base, (i + 1) * g), F.P(u, top - (i + 1) * r, (i + 1) * g), F.P(u, top - (i + 1) * r, i * g), PLINTH);
}

function hall(out, detail) {
  const front = facade([0, ZC + ROW + 0.35], [1, 0]),
    back = facade([0, ZC - ROW - 0.35], [-1, 0]),
    depth = 2 * (ROW + 0.35),
    zf = ZC + ROW + 0.35,
    zb = ZC - ROW - 0.35;
  // Floor, plinth and terraces.
  abox(out, 'steps', [WEST, -3.2, zb], [EAST, FL, zf], PLINTH, { bottom: false });
  abox(out, 'steps', [-ENDS, FL - 0.05, zb + 0.35], [ENDS, FL + 0.012, zf - 0.35], PAVING, { bottom: false });
  if (detail > 1) for (const F of [front, back]) for (const u of COLUMNS) fbox(out, 'steps', F, u - 0.33, u + 0.33, -0.9, FL + 0.01, 0, 0.1, CREAM);
  flight(out, -6.1, 6.1, zf, 1, FL, 9, 1.5 / 9, 0.33, -3.2, detail);
  flight(out, -6.1, 6.1, zb, -1, FL, 7, FL / 8, 0.33, -1.2, detail);
  if (detail > 0)
    for (const s of [-1, 1]) {
      // Sloping cheeks beside the upper flight.
      const u = s * 6.45,
        e = 9 * 0.33 + 0.2,
        P = (du, y, d) => front.P(u + du, y, d),
        w = 0.35;
      quad4(out, 'steps', P(-w, LANDING + 0.22, e), P(w, LANDING + 0.22, e), P(w, FL + 0.05, 0), P(-w, FL + 0.05, 0), CREAM);
      flat(out, 'steps', front, u - w, u + w, -3.2, LANDING + 0.22, e, PLINTH);
      for (const k of [-w, w]) quad4(out, 'steps', P(k, -3.2, 0), P(k, -3.2, e), P(k, LANDING + 0.22, e), P(k, FL + 0.05, 0), PLINTH);
    }
  // The landing and the broad flight down to the entrance garden.
  const land = 4.4;
  fbox(out, 'steps', front, -11, 11, -3.2, LANDING, 0, land, TREAD);
  flight(out, -11, 11, zf + land, 1, LANDING, 11, (LANDING - GARDEN) / 12, 0.42, -3.6, detail);

  // Columns in two rows of ten.
  for (const z of [ZC - ROW, ZC + ROW]) for (const x of COLUMNS) {
    if (detail) column(out, x, z, 0, FL, FL + 3.68, BEAM, 0.225, 0.19, 0.39, detail);
    else lathe(out, 'stone', [x, z], [[FL, 0.27, 0.27], [FL + 3.7, 0.25, 0.25], [BEAM, 0.5, 0.5]], 4, PALE, { capTop: false, rotation: Math.PI / 4 });
  }

  // Beams with their inscriptions, ceiling, eaves and roof.
  for (const F of [front, back]) {
    fbox(out, 'stone', F, F === front ? WEST : -EAST, F === front ? EAST : -WEST, BEAM, TOP, -0.7, 0, CREAM, { bottom: true });
    if (detail === 0) continue;
    if (detail === 3) for (let i = 0; i < 9; i++) flat(out, 'stone', F, COLUMNS[i] - 0.012 + BAY / 2 - (i % 2 ? 0.6 : -0.4), COLUMNS[i] + 0.012 + BAY / 2 - (i % 2 ? 0.6 : -0.4), BEAM, TOP, 0.006, SHADE);
    inscription(out, F, -2.75, 2.75, BEAM + 0.22, BEAM + 0.67, 0.02, detail);
    for (const u of [2, 3, 4]) for (const s of [-1, 1]) inscription(out, F, s * u * BAY - 1.05, s * u * BAY + 1.05, BEAM + 0.22, BEAM + 0.67, 0.02, detail);
  }
  if (detail > 0) {
    abox(out, 'stone', [-ENDS, BEAM + 0.35, ZC - ROW + 0.3], [ENDS, BEAM + 0.5, ZC + ROW - 0.3], PLASTER);
    for (const x of COLUMNS) abox(out, 'stone', [x - 0.3, BEAM, ZC - ROW + 0.3], [x + 0.3, BEAM + 0.36, ZC + ROW - 0.3], PLASTER);
  }
  const OVER = 0.85,
    e0 = TOP + 0.12,
    e1 = TOP + 0.42,
    x0 = WEST - 0.3,
    x1 = EAST + 0.3,
    ridge = TOP + 1.25;
  for (const F of [front, back]) {
    const [u0, u1] = F === front ? [x0, x1] : [-x1, -x0],
      mid = -(ROW + 0.35),
      hip = 4;
    quad4(out, 'timber', F.P(u0, TOP, -0.1), F.P(u1, TOP, -0.1), F.P(u1, e0, OVER), F.P(u0, e0, OVER), TIMBER);
    flat(out, 'timber', F, u0, u1, e0, e1, OVER, FASCIA);
    quad4(out, 'copper', F.P(u0, e1, OVER), F.P(u1, e1, OVER), F.P(u1 - hip, ridge, mid), F.P(u0 + hip, ridge, mid), SHEET);
    if (detail < 2) continue;
    const n = Math.round((u1 - u0) / 0.74);
    for (let i = 0; i <= n; i++) {
      const u = u0 + 0.1 + (i / n) * (u1 - u0 - 0.2);
      // A curved bracket: deep at the wall, thin at its end.
      const w = 0.05,
        y = (d) => TOP + 0.12 * ((d + 0.1) / (OVER + 0.1));
      const lower = [[0, TOP - 0.3], [0.32, TOP - 0.16], [OVER - 0.06, e0 - 0.16]];
      for (let j = 0; j + 1 < lower.length; j++) {
        const [[d0, a], [d1, b]] = [lower[j], lower[j + 1]];
        quad4(out, 'timber', F.P(u - w, a, d0), F.P(u + w, a, d0), F.P(u + w, b, d1), F.P(u - w, b, d1), TIMBER);
        for (const k of [-w, w]) quad4(out, 'timber', F.P(u + k, a, d0), F.P(u + k, b, d1), F.P(u + k, y(d1), d1), F.P(u + k, y(d0), d0), TIMBER);
      }
      flat(out, 'timber', F, u - w, u + w, e0 - 0.16, e0, OVER - 0.06, mix(TIMBER, FASCIA, 0.4));
      if (detail === 3)
        for (let r = 0; r < 3; r++) {
          // Ridges of the corrugated sheet at the edge.
          const v = u0 + (i + r / 3) * ((u1 - u0) / (n + 1));
          fbox(out, 'copper', F, v, v + 0.09, e1 - 0.02, e1 + 0.05, OVER - 0.25, OVER + 0.05, mix(SHEET, TIMBER, 0.3), { bottom: true });
        }
    }
  }
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    // Hipped ends.
    const F = facade([x, ZC], [0, -s]),
      h = ROW + 0.35 + OVER;
    flat(out, 'timber', F, -h, h, e0, e1, 0, FASCIA);
    tri(out, 'copper', F.P(-h, e1, 0), F.P(h, e1, 0), F.P(0, ridge, -4), SHEET);
    quad4(out, 'timber', F.P(-h, e0, -0.4), F.P(h, e0, -0.4), F.P(h, e0, 0), F.P(-h, e0, 0), TIMBER);
  }
  // Closed rooms at both ends of the hall.
  for (const [xa, xb] of [[WEST, -ENDS], [ENDS, EAST]]) {
    const u = (xa + xb) / 2,
      hw = Math.min(2.1, (xb - xa) / 2 - 1.2);
    for (const F of [front, back]) {
      const sign = F === front ? 1 : -1,
        [l, r] = sign > 0 ? [xa, xb] : [-xb, -xa];
      if (detail < 2) flat(out, 'stone', F, l, r, FL, BEAM, 0, CREAM);
      else archWall(out, 'stone', F, l, r, FL, BEAM, [{ u: u * sign, hw, sill: FL + 0.5, spring: FL + 2.7, pts: arch(hw, 1.35, detail === 3 ? 9 : 6), depth: 0.4, back: SHADE }], { color: CREAM, reveal: PALE, floor: CREAM });
      if (detail > 1) fbox(out, 'stone', F, l, r, FL, FL + 0.35, 0, 0.05, SHADE);
    }
    for (const [x, s] of [[xa, -1], [xb, 1]]) flat(out, 'stone', facade([x, ZC], [0, -s]), -ROW - 0.35, ROW + 0.35, FL, x === WEST || x === EAST ? TOP : BEAM + 0.4, 0, CREAM);
  }
}

function build(out, detail) {
  pavilion(out, detail);
  hall(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['steps', 'stone', 'timber', 'copper', 'mosaic', 'tile'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
