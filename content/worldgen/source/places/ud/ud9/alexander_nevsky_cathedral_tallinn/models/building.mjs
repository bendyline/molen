/**
 * Alexander Nevsky Cathedral, Tallinn: the Russian Orthodox cathedral on Toompea by Mikhail
 * Preobrazhensky (1894-1900), a five-domed church in seventeenth-century Moscow style.
 *
 * Frame (footprint.json): +X runs east to the altar, +Z south, the origin is the middle of the great dome.
 * A cross of red brick and cream pilasters stands on a pink granite plinth; a lower storey wraps the west
 * front and the three apses, and a porch with a keel-shaped gable stands before the west, north and south
 * arms. The cornices are white, each arm ends in a keel gable with a mosaic, and a belfry with a dark onion
 * dome rises from two tiers of kokoshniks on each corner round the great dome's tall drum.
 * Heights come from a camera solved on the mapped plan for a photograph from the south-east.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  white: { slot: 'trim', graph: 'stucco', roughness: 0.88 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  scale: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.1 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.3 },
  mosaic: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const BRICK = rgb('9a6450'),
  BRICK_DARK = rgb('835444'),
  CREAM = rgb('dccbb0'),
  WHITE = rgb('e6e1d6'),
  WHITE_SHADE = rgb('cfc8ba'),
  GRANITE = rgb('826a5f'),
  GRANITE_DARK = rgb('6d5950'),
  STEP = rgb('927a6e');
const ROOF = rgb('4b423c'),
  ROOF_EDGE = rgb('3c3531'),
  SCALES = [rgb('453c36'), rgb('3b332e')],
  SPIKE = rgb('4e443d'),
  GOLD = rgb('c79f45');
const GLASS = rgb('3c4548'),
  BAR = rgb('565c5c'),
  DARK = rgb('2b2624'),
  DOOR = rgb('4d392d'),
  MOSAIC = rgb('c1a052');

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** Heads of openings on a half width of 1 and a rise of 1, from the right foot to the crown. */
const KEEL = {
  1: [[1, 0], [0, 1]],
  2: [[1, 0], [0.74, 0.56], [0, 1]],
  3: [[1, 0], [0.86, 0.44], [0.4, 0.74], [0, 1]],
  5: [[1, 0], [0.97, 0.24], [0.8, 0.5], [0.5, 0.69], [0.2, 0.84], [0, 1]],
};
/** The rounder kokoshnik head. */
const LOBE = {
  1: [[1, 0], [0, 1]],
  2: [[1, 0], [0.8, 0.66], [0, 1]],
  3: [[1, 0], [0.9, 0.5], [0.5, 0.85], [0, 1]],
  5: [[1, 0], [0.97, 0.28], [0.84, 0.55], [0.56, 0.78], [0.24, 0.9], [0, 1]],
};
const ROUND = Object.fromEntries([1, 2, 3, 5].map((n) => [n, Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * Math.PI * 0.5), Math.sin((i / n) * Math.PI * 0.5)])]));

/** An arched outline from its left foot over the crown to its right foot. */
function arch(kind, { u, half, low, spring, rise = half }, n) {
  const right = kind[n].map(([a, y]) => [u + a * half, spring + y * rise]);
  const left = kind[n].slice(0, -1).map(([a, y]) => [u - a * half, spring + y * rise]);
  return low === undefined ? [...left, ...right.reverse()] : [[u - half, low], ...left, ...right.reverse(), [u + half, low]];
}

/** The face between two outlines of one point count, the first at depth dA, the second at dB. */
function between(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A block standing against a wall: front, ends, top, and its underside where it can be seen. */
function block(out, slot, F, a, b, y, Y, d, color, under = false) {
  flat(out, slot, F, a, b, y, Y, d, color);
  const p = (u, h, e) => F.P(u, h, e);
  quad4(out, slot, p(a, y, 0), p(a, y, d), p(a, Y, d), p(a, Y, 0), color);
  quad4(out, slot, p(b, y, d), p(b, y, 0), p(b, Y, 0), p(b, Y, d), color);
  quad4(out, slot, p(a, Y, d), p(b, Y, d), p(b, Y, 0), p(a, Y, 0), color);
  if (under) quad4(out, slot, p(a, y, 0), p(b, y, 0), p(b, y, d), p(a, y, d), color);
}

function walls(out, slot, ring, y0, y1, color) {
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
  });
}

/** A ring moved out by d on every side. */
function grow(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const n = (q, s) => {
      const l = Math.hypot(s[0] - q[0], s[1] - q[1]);
      return [-(s[1] - q[1]) / l, (s[0] - q[0]) / l];
    };
    const m = n(a, p),
      k = n(p, b),
      t = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] + ((m[0] + k[0]) * d) / t, p[1] + ((m[1] + k[1]) * d) / t];
  });
}

/** Moulding round a ring: outer face, top and underside. */
function band(out, slot, ring, y0, y1, d, color, { top = true, under = true } = {}) {
  const inner = outwardRing(ring),
    outer = grow(ring, d);
  inner.forEach((a, i) => {
    const j = (i + 1) % inner.length,
      b = inner[j],
      p = outer[i],
      q = outer[j];
    quad4(out, slot, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], color);
    if (top) quad4(out, slot, [p[0], y1, p[1]], [q[0], y1, q[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
    if (under) quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [q[0], y0, q[1]], [p[0], y0, p[1]], color);
  });
}

/** Rings of one plan shrinking towards a centre: [height, scale]. */
function shell(out, slot, ring, [cx, cz], layers, color, { cap = true } = {}) {
  const r = outwardRing(ring);
  const at = ([y, s], i) => [cx + (r[i][0] - cx) * s, y, cz + (r[i][1] - cz) * s];
  for (let k = 0; k + 1 < layers.length; k++)
    for (let i = 0; i < r.length; i++) {
      const j = (i + 1) % r.length;
      quad4(out, slot, at(layers[k], i), at(layers[k], j), at(layers[k + 1], j), at(layers[k + 1], i), color);
    }
  if (cap) fan(out, slot, r.map((_, i) => at(layers.at(-1), i)), color);
}

// ---- Plan ----------------------------------------------------------------------------------------------
const FOOT = 2.2, // top of the granite plinth
  LOW = 9.1, // cornice of the lower storey
  HIGH = 19.8, // cornice of the arms and corners
  APSE = 19.1;
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const CORE = box(-13.8, 13, -12.8, 13.4),
  CROSS = box(-7.2, 6.4, -14.7, 15.1),
  WEST = box(-18, -10, -6.4, 6.8),
  NARTHEX = box(-24.9, -13, -12.6, 13.7),
  ATTIC = box(-7.9, 7.3, -7.8, 7.9);
const LOWER_EAST = [[12, 12.7], [17.1, 12.7], [18, 12.4], [20.3, 10], [20.2, 8.7], [25.3, 3.5], [25.1, -3.6], [19.9, -8.7], [20, -9.9], [17.7, -12.3], [16.8, -12.4], [12, -12.4]];
const S = (x, z) => facade([x, z], [1, 0]),
  N = (x, z) => facade([x, z], [-1, 0]),
  W = (x, z) => facade([x, z], [0, 1]),
  E = (x, z) => facade([x, z], [0, -1]);
const TOWERS = [[8.7, 8.9], [8.4, -8.5], [-9.2, -8.5], [-8.9, 9.2]];

/** An apse's plan: a half circle to the east; the side ones run into the great one, leaving no slit. */
const apseRing = (z, r, n) => [
  ...(z < -1 ? [[12, -4.3], [16.4, -4.3]] : [[12, z + r]]),
  ...Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (0.5 - i / n);
    return [16.4 + r * Math.cos(a), z + r * Math.sin(a)];
  }),
  ...(z > 1 ? [[16.4, 4.4], [12, 4.4]] : [[12, z - r]]),
];

// ---- Ornament ------------------------------------------------------------------------------------------
/** The white cornice of a ring: string, toothed frieze and the projecting crown, below height `top`. */
function cornice(out, ring, top, tall, detail, sides) {
  if (detail === 0) return;
  if (detail === 1) {
    band(out, 'white', ring, top - tall, top, 0.35, WHITE);
    return;
  }
  band(out, 'white', ring, top - tall, top - tall * 0.42, 0.14, WHITE, { top: false });
  band(out, 'white', ring, top - tall * 0.42, top - tall * 0.2, 0.36, WHITE, { top: false });
  band(out, 'white', ring, top - tall * 0.2, top, 0.58, WHITE);
  if (detail < 3) return;
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    if (sides && !sides.includes(i)) return;
    const F = wallFace(a, r[(i + 1) % r.length]);
    const n = Math.max(1, Math.round(F.length / 0.52));
    for (let k = 0; k < n; k++) {
      const u = (F.length * (k + 0.5)) / n;
      // A tooth hanging under the crown, narrower at its foot.
      const y = top - tall * 0.42,
        h = tall * 0.3;
      quad4(out, 'white', F.P(u - 0.07, y - h, 0.16), F.P(u + 0.07, y - h, 0.16), F.P(u + 0.18, y, 0.34), F.P(u - 0.18, y, 0.34), WHITE);
      tri(out, 'white', F.P(u - 0.07, y - h, 0.16), F.P(u - 0.18, y, 0.34), F.P(u - 0.18, y, 0.14), WHITE_SHADE);
      tri(out, 'white', F.P(u + 0.07, y - h, 0.16), F.P(u + 0.18, y, 0.14), F.P(u + 0.18, y, 0.34), WHITE_SHADE);
    }
  });
}

/** One kokoshnik: a keel-shaped plate with a red heart, standing on y; its crest runs back by `back`. */
function kokoshnik(out, F, u, y, half, rise, d, back, detail, { heart = BRICK, crest = ROOF_EDGE } = {}) {
  const n = pick(detail, 1, 2, crest === WHITE_SHADE ? 2 : 3, 5);
  const o = arch(LOBE, { u, half, spring: y, rise }, n);
  if (detail < 2) pane(out, 'white', F, o, d, WHITE);
  else {
    const i = arch(LOBE, { u, half: half * 0.62, spring: y, rise: rise * 0.62 }, n);
    between(out, 'white', F, o, i, d, d, WHITE);
    pane(out, 'brick', F, i, d - (detail === 3 ? 0.18 : 0), heart);
    if (detail === 3) {
      between(out, 'white', F, i, i, d, d - 0.18, WHITE_SHADE);
      const c = arch(ROUND, { u, half: half * 0.3, spring: y, rise: rise * 0.3 }, 3);
      pane(out, 'white', F, c, d - 0.1, WHITE);
    }
  }
  // Metal crest over the plate.
  if (detail === 3 || (detail === 2 && crest !== WHITE_SHADE)) between(out, 'roof', F, o, o, d - back, d, crest);
}

/** A tall upper window: white frame with little columns, a sill, and kokoshniks for its hood. */
function tall(out, F, u, detail, { lights = 1, step = 1.9, half = 0.55, low = 11, spring = 14.5, hoods = 2, wide = 1.25 } = {}) {
  const n = pick(detail, 1, 2, 3, 5);
  const span = ((lights - 1) * step) / 2;
  const a = u - span - wide,
    b = u + span + wide;
  if (detail === 0) {
    flat(out, 'white', F, a, b, 10, 16.4, 0.14, WHITE);
    flat(out, 'glass', F, u - span - half, u + span + half, low, spring + 0.4, 0.26, GLASS);
    return;
  }
  if (detail === 1) {
    flat(out, 'white', F, a, b, 9.9, 16.3, 0.13, WHITE);
    for (let i = 0; i < lights; i++) pane(out, 'glass', F, arch(ROUND, { u: u - span + i * step, half, low, spring }, 2), 0.26, GLASS);
    return;
  }
  flat(out, 'white', F, a, b, 9.9, 15.9, 0.1, WHITE_SHADE);
  for (let i = 0; i < lights; i++) {
    const c = u - span + i * step;
    const g = arch(ROUND, { u: c, half, low, spring }, n),
      w = arch(ROUND, { u: c, half: half + 0.2, low: low - 0.15, spring }, n);
    pane(out, 'glass', F, g, 0.16, GLASS);
    between(out, 'white', F, w, g, 0.24, 0.24, WHITE);
    if (detail === 3) {
      flat(out, 'glass', F, c - 0.045, c + 0.045, low, spring + half * 0.9, 0.21, BAR);
      for (let y = low + 0.6; y < spring + 0.2; y += 0.6) flat(out, 'glass', F, c - half, c + half, y - 0.035, y + 0.035, 0.21, BAR);
    }
  }
  // Columns between and beside the lights, with a bead at mid height.
  for (let i = 0; i <= lights; i++) {
    const c = i === 0 ? a + 0.22 : i === lights ? b - 0.22 : u - span + (i - 0.5) * step;
    block(out, 'white', F, c - 0.17, c + 0.17, 9.9, 15.1, 0.34, WHITE, true);
    if (detail === 3) for (const y of [10.3, 12.1, 13.9]) block(out, 'white', F, c - 0.25, c + 0.25, y, y + 0.36, 0.44, WHITE, true);
  }
  block(out, 'white', F, a - 0.1, b + 0.1, 10.1, 10.45, 0.42, WHITE, true);
  block(out, 'white', F, a - 0.12, b + 0.12, 15.05, 15.45, 0.46, WHITE, true);
  const w = (b - a) / hoods;
  for (let i = 0; i < hoods; i++) kokoshnik(out, F, a + (i + 0.5) * w, 15.45, w / 2, Math.min(1.35, w * 1.05), 0.4, 0.4, detail, { crest: WHITE_SHADE });
}

/** A lower window: a white keel-headed frame round a pair of dark lancets with a hanging stone between. */
function keelWindow(out, F, u, detail, { low = 3.5, spring = 5.6, half = 0.52, wide = 1.05 } = {}) {
  const n = pick(detail, 1, 2, 3, 5);
  const o = arch(KEEL, { u, half: wide, low: low - 0.55, spring, rise: 1.75 }, n);
  if (detail === 0) {
    flat(out, 'glass', F, u - half, u + half, low, spring + 0.5, 0.14, GLASS);
    return;
  }
  if (detail === 1) {
    pane(out, 'white', F, o, 0.13, WHITE);
    flat(out, 'glass', F, u - half, u + half, low, spring + 0.5, 0.26, GLASS);
    return;
  }
  const m = arch(ROUND, { u, half: half + 0.14, low: low - 0.1, spring, rise: 0.75 }, n),
    g = arch(ROUND, { u, half, low, spring, rise: 0.6 }, n);
  between(out, 'white', F, o, m, 0.3, 0.22, WHITE);
  between(out, 'white', F, m, g, 0.22, 0.1, WHITE_SHADE);
  flat(out, 'white', F, u - wide, u + wide, low - 0.55, low - 0.1, 0.26, WHITE);
  pane(out, 'glass', F, g, 0.08, DARK);
  if (detail < 3) return;
  between(out, 'white', F, o, o, 0, 0.3, WHITE_SHADE);
  block(out, 'white', F, u - wide - 0.06, u + wide + 0.06, low - 0.72, low - 0.5, 0.36, WHITE, true);
  // Two round heads and the pendant.
  for (const s of [-1, 1]) {
    const h = half / 2,
      c = u + s * h;
    const head = arch(ROUND, { u: c, half: h * 0.84, spring: spring - 0.05, rise: 0.4 }, 3);
    const lid = head.map(([x]) => [x, spring + 0.62]);
    between(out, 'white', F, lid, head, 0.14, 0.14, WHITE);
  }
  fan(out, 'white', [F.P(u - 0.12, spring + 0.5, 0.17), F.P(u - 0.1, spring - 0.25, 0.17), F.P(u, spring - 0.5, 0.17), F.P(u + 0.1, spring - 0.25, 0.17), F.P(u + 0.12, spring + 0.5, 0.17)], WHITE);
  for (let i = -1; i <= 1; i++) flat(out, 'glass', F, u + i * 0.26 - 0.03, u + i * 0.26 + 0.03, low, spring - 0.05, 0.12, BAR);
  for (let y = low + 0.35; y < spring; y += 0.4) flat(out, 'glass', F, u - half, u + half, y - 0.03, y + 0.03, 0.115, BAR);
}

/** Red brick panel between pilasters. */
const panel = (out, F, a, b, y, Y, d = 0.07) => flat(out, 'brick', F, a, b, y, Y, d, BRICK);

/** Cream pilaster from the plinth or the lower cornice to the frieze. */
function pilaster(out, F, a, b, y, Y, detail) {
  if (detail < 2) flat(out, 'render', F, a, b, y, Y, 0.13, CREAM);
  else block(out, 'render', F, a, b, y, Y, 0.28, CREAM);
}

/** A white corner pier built in courses, with small sunk red squares. */
function pier(out, F, a, b, y, Y, d, detail) {
  if (detail < 2) {
    block(out, 'white', F, a, b, y, Y, d, WHITE);
    return;
  }
  block(out, 'white', F, a, b, y, Y, d, WHITE);
  const m = (a + b) / 2,
    n = 3,
    h = (Y - y) / n;
  for (let i = 0; i < n; i++) {
    const c = y + (i + 0.5) * h;
    if (detail === 3) {
      block(out, 'white', F, a - 0.08, b + 0.08, y + i * h, y + i * h + 0.34, d + 0.12, WHITE, i > 0);
      block(out, 'white', F, m - 0.42, m + 0.42, c - 0.3, c + 0.62, d + 0.1, WHITE, true);
    }
    flat(out, 'brick', F, m - 0.2, m + 0.2, c - 0.04, c + 0.36, d + (detail === 3 ? 0.16 : 0.07), BRICK);
  }
}

// ---- Body ----------------------------------------------------------------------------------------------
function body(out, detail) {
  for (const r of [CORE, CROSS, WEST]) {
    walls(out, 'brick', r, -1.2, HIGH - 0.02, BRICK);
    cornice(out, r, HIGH, 2.7, detail);
  }
  walls(out, 'brick', NARTHEX, -1.2, LOW - 0.02, BRICK);
  walls(out, 'brick', LOWER_EAST, -1.2, LOW - 0.02, BRICK);
  // Plinth, its white moulding and the lower cornice run round everything.
  const foot = [NARTHEX, LOWER_EAST, CROSS, CORE];
  for (const r of foot) {
    if (detail === 0) continue;
    band(out, 'granite', r, -1.2, FOOT, 0.4, GRANITE, { under: false });
    if (detail > 1) {
      band(out, 'white', r, FOOT, FOOT + 0.4, 0.34, WHITE, { under: false });
      band(out, 'white', r, FOOT + 0.4, FOOT + 0.72, 0.22, WHITE, { under: false });
    }
    if (r === NARTHEX || r === LOWER_EAST) cornice(out, r, LOW, 1.45, detail);
    else if (detail > 1) {
      band(out, 'white', r, LOW - 1.2, LOW - 0.35, 0.4, WHITE);
      band(out, 'roof', r, LOW - 0.35, LOW, 0.55, ROOF);
    } else band(out, 'white', r, LOW - 1, LOW, 0.4, WHITE, { under: false });
  }
  if (detail > 1)
    for (const r of [CORE, CROSS, WEST]) band(out, 'white', r, 15.45, 16.1, 0.36, WHITE);
  decks(out, detail);
  fronts(out, detail);
  apses(out, detail);
}

function decks(out, detail) {
  // Lean-to roofs of the lower storey.
  const y = LOW - 0.02,
    e = detail > 1 ? 0.62 : 0.4;
  const a = [[-24.9 - e, -12.6 - e], [-24.9 - e, 13.7 + e], [-13.8, 13.7 + e], [-13.8, -12.6 - e]];
  const up = [[-18.1, 10.3, -6], [-18.1, 10.3, 7], [-13.7, 10.3, 10.6], [-13.7, 10.3, -9.6]];
  const lo = a.map(([x, z]) => [x, y, z]);
  quad4(out, 'roof', lo[0], lo[1], up[1], up[0], ROOF);
  quad4(out, 'roof', lo[1], lo[2], up[2], up[1], ROOF);
  quad4(out, 'roof', lo[3], lo[0], up[0], up[3], ROOF);
  quad4(out, 'roof', up[0], up[1], up[2], up[3], ROOF);
  shell(out, 'roof', grow(LOWER_EAST, e), [14.5, 0.1], [[y, 1], [10.6, 0.66], [10.75, 0.44]], ROOF, { cap: false });
  // The core's flat corners under the belfries.
  fan(out, 'roof', [...outwardRing(CORE)].map(([x, z]) => [x, HIGH - 0.03, z]), ROOF);
  // Under the gables the cross arms are closed too, so that no slit stays open beside the keel roofs.
  fan(out, 'roof', [...outwardRing(CROSS)].map(([x, z]) => [x, HIGH - 0.07, z]), ROOF);
}

/** The upper storey and lower storey of every side, laid out from its middle. */
function fronts(out, detail) {
  const top = HIGH - 2.7;
  // South, north and west arms: broad pilasters, three lights under seven kokoshniks, a keel gable.
  for (const [F, half, c, who] of [[S(-0.4, 15.1), 6.8, 0, 1], [N(-0.4, -14.7), 6.8, 0, 2], [W(-18, 0.2), 6.6, 0, 0]]) {
    tall(out, F, c, detail, { lights: 3, hoods: 7, wide: 1.25, step: 2 });
    for (const s of [-1, 1]) {
      const o = [s * half, s * (half - 2)].sort((p, q) => p - q);
      pilaster(out, F, o[0], o[1], LOW, top, detail);
      if (who && detail > 0) pilaster(out, F, o[0], o[1], FOOT, LOW - 1, detail);
    }
    gable(out, F, half - 0.6, who, detail);
  }
  // East arm: only its gable shows over the great apse.
  if (detail > 0) gable(out, E(13.2, 0.1), 5.8, -1, detail);
  // Corner bays. Each: facade, window's place, pilaster, and the red bay by the side apse.
  const bays = [
    [S(0, 13.4), -9.35, [-13.8, -11.6], true],
    [S(0, 13.4), 8.5, [10.9, 13], true],
    [N(0, -12.8), 9.35, [11.6, 13.8], true],
    [N(0, -12.8), -8.5, [-13, -10.9], true],
    [W(-13.8, 0), 9, [11.2, 13.4], false],
    [W(-13.8, 0), -8.6, [-12.8, -10.6], false],
  ];
  for (const [F, u, [a, b], low] of bays) {
    tall(out, F, u, detail, { hoods: 2, wide: 1.2 });
    pilaster(out, F, a, b, LOW, top, detail);
    if (!low) continue;
    if (detail > 0) pilaster(out, F, a, b, FOOT, LOW - 1, detail);
    keelWindow(out, F, u, detail);
  }
  for (const [F, s] of detail > 0 ? [[S(0, 12.7), 1], [N(0, -12.4), -1]] : []) {
    const o = [s * 15.4, s * 16.7].sort((p, q) => p - q);
    pilaster(out, F, o[0], o[1], FOOT, LOW - 1.4, detail);
    pilaster(out, F, o[0], o[1], LOW, APSE - 2.2, detail);
  }
  // Lower storey of the west front and its flanks.
  for (const [F, mid, u0, u1, list] of [
    [W(-24.9, 0.5), 0, -13.1, 13.2, [-10, -7.9, -5.8, 5.8, 7.9, 10]],
    [S(-19.4, 13.7), 0, -5.5, 5.5, [-2.2, -0.1, 2, 4.1]],
    [N(-19.4, -12.6), 0, -5.5, 5.5, [2.2, 0.1, -2, -4.1]],
  ]) {
    for (const u of detail === 0 ? list.filter((_, i) => i % 3 !== 1) : list) keelWindow(out, F, u, detail, { half: 0.5, wide: 1.03 });
    if (detail === 0) continue;
    const west = list.length === 6;
    const ends = west ? [[u0, u0 + 2], [u1 - 2, u1]] : F.P(1, 0, 0)[0] > F.P(0, 0, 0)[0] ? [[u0, u0 + 2.1]] : [[u1 - 2.1, u1]];
    for (const [a, b] of ends) pier(out, F, a, b, FOOT + 0.7, LOW - 1.4, 0.34, detail);
    if (detail === 3) for (const u of [...list.map((v) => v + 0.4)].slice(0, west ? 6 : 3)) grille(out, F, u, 0.42);
  }
}

/** Basement window behind bars, in the granite plinth. */
function grille(out, F, u, d) {
  flat(out, 'glass', F, u - 0.55, u + 0.55, 0.55, 1.25, d + 0.05, DARK);
  for (const x of [-0.3, 0, 0.3]) flat(out, 'glass', F, u + x - 0.03, u + x + 0.03, 0.55, 1.25, d + 0.1, BAR);
}

/** A keel-shaped gable over an arm: barrel roof back to the attic, white face, and the mosaic. */
function gable(out, F, half, who, detail) {
  const n = pick(detail, 1, 2, 3, 5),
    y = HIGH - 0.05,
    rise = 5.2;
  const o = arch(KEEL, { u: 0, half, spring: y, rise }, n);
  const front = 0.1,
    back = who === 0 ? -10.5 : who < 0 ? -6.2 : -7.4;
  between(out, 'roof', F, o, o, back, front + (detail > 1 ? 0.45 : 0), ROOF);
  if (detail < 2) {
    pane(out, 'white', F, o, front, WHITE);
    if (detail === 1 && who >= 0) pane(out, 'mosaic', F, arch(KEEL, { u: 0, half: 2.3, low: y + 0.6, spring: y + 1.5, rise: 1.7 }, 2), front + 0.13, MOSAIC);
    return;
  }
  // Two mouldings step back to the field; the outer one stands proud of the wall.
  const o1 = arch(KEEL, { u: 0, half: half - 0.45, spring: y, rise: rise - 0.6 }, n),
    o2 = arch(KEEL, { u: 0, half: half - 1, spring: y, rise: rise - 1.25 }, n);
  between(out, 'white', F, o, o1, front + 0.45, front + 0.45, WHITE);
  between(out, 'white', F, o1, o1, front + 0.45, front + 0.2, WHITE_SHADE);
  between(out, 'white', F, o1, o2, front + 0.2, front + 0.2, WHITE);
  between(out, 'white', F, o2, o2, front + 0.2, front, WHITE_SHADE);
  pane(out, 'white', F, o2, front, WHITE);
  if (who < 0) return;
  // Red ground of three fields, then the arched mosaic in its white frame.
  const mid = { u: 0, low: y + 0.5, spring: y + 1.5 };
  pane(out, 'brick', F, arch(KEEL, { ...mid, half: 2.95, rise: 2.35, low: y + 0.35 }, n), front + 0.07, BRICK);
  const f = arch(KEEL, { ...mid, half: 2.65, rise: 2.05 }, n),
    g = arch(KEEL, { ...mid, half: 2.25, rise: 1.65, low: y + 0.7 }, n);
  between(out, 'white', F, f, g, front + 0.26, front + 0.2, WHITE);
  if (detail === 3) between(out, 'white', F, f, f, front, front + 0.26, WHITE_SHADE);
  flat(out, 'white', F, -2.65, 2.65, y + 0.5, y + 0.7, front + 0.23, WHITE);
  pane(out, 'mosaic', F, g, front + 0.13, MOSAIC);
  for (const s of [-1, 1]) {
    const q = [[s * 3.3, y + 0.4], [s * 4.35, y + 0.4], [s * 4.05, y + 1.35], [s * 3.3, y + 1.85]].map(([u, h]) => F.P(u, h, front + 0.07));
    fan(out, 'brick', s > 0 ? q : q.reverse(), BRICK);
  }
  const cast = who === 2 ? [[-0.75, '8f4038'], [0.75, '8a6c3f']] : [[-1.25, '5f7f86'], [0, '8f4038'], [1.25, '5c6f9a']];
  for (const [u, robe] of cast) saint(out, F, u, y + 0.7, who === 2 ? 1.95 : u === 0 ? 2.05 : 1.6, front + 0.13, rgb(robe), detail);
}

/** A half-length figure in mosaic: robe, face and halo as flat pieces. */
function saint(out, F, u, y, h, d, robe, detail) {
  const w = h * 0.36;
  const q = (pts, slot, color, e) => fan(out, slot, pts.map(([a, b]) => F.P(u + a, y + b, d + e)), color);
  q([[-w, 0], [w, 0], [w * 0.8, h * 0.45], [w * 0.3, h * 0.6], [-w * 0.3, h * 0.6], [-w * 0.8, h * 0.45]], 'mosaic', robe, 0.05);
  if (detail < 3) return;
  const disc = (r, c, color, e) => q(Array.from({ length: 8 }, (_, i) => [r * Math.cos((i * Math.PI) / 4), c + r * Math.sin((i * Math.PI) / 4)]), 'mosaic', color, e);
  disc(h * 0.21, h * 0.73, rgb('86aab4'), 0.08);
  disc(h * 0.11, h * 0.72, rgb('9b7558'), 0.12);
  q([[-w * 0.18, 0], [w * 0.18, 0], [w * 0.16, h * 0.55], [-w * 0.16, h * 0.55]], 'mosaic', rgb('c9b684'), 0.09);
}

// ---- Apses ---------------------------------------------------------------------------------------------
function apses(out, detail) {
  const n = pick(detail, 3, 6, 10, 16);
  for (const [z, r, great] of [[8.85, 3.75, false], [-8.6, 3.75, false], [0.1, 4.55, true]]) {
    const ring = apseRing(z, r, n);
    walls(out, 'brick', ring, LOW - 0.2, APSE - 0.02, BRICK);
    cornice(out, ring, APSE, 2.3, detail, Array.from({ length: n + 2 }, (_, i) => i));
    if (detail > 1) {
      band(out, 'white', ring, 15.45, 16.1, 0.2, WHITE);
      if (detail === 3) band(out, 'white', ring, LOW + 1, LOW + 1.25, 0.16, WHITE);
    }
    const eave = grow(ring, detail > 0 ? 0.6 : 0.2);
    if (great) {
      const l = pick(detail, [[APSE, 1], [21.6, 0.5]], [[APSE, 1], [20.8, 0.8], [21.8, 0.4]], [[APSE, 1], [20.3, 0.9], [21.2, 0.7], [21.8, 0.4]], [[APSE, 1], [20, 0.95], [20.8, 0.83], [21.4, 0.64], [21.8, 0.36]]);
      shell(out, 'roof', eave, [12.6, z], l, ROOF);
    } else shell(out, 'roof', eave, [12, z], [[APSE, 1], [20.6, 0.2]], ROOF);
    // Windows: one to the east in the side apses, three in the great one.
    for (const a of great ? [-0.98, 0, 0.98] : [z > 0 ? 0.55 : -0.55]) {
      const rr = r * Math.cos(Math.PI / n / 2);
      const F = facade([16.4 + rr * Math.cos(a), z + rr * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      curvedWindow(out, F, r, detail);
    }
    if (detail > 1)
      for (const a of great ? [-0.5, 0.5, -1.45, 1.45] : [z > 0 ? 1.4 : -1.4, z > 0 ? -0.35 : 0.35]) {
        const p = [16.4 + r * Math.cos(a), z + r * Math.sin(a)];
        const cols = detail === 3 ? [[9.9, 0.3], [10.4, 0.36], [10.8, 0.2], [12.4, 0.2], [12.7, 0.34], [13, 0.2], [14.9, 0.2], [15.4, 0.36]] : [[9.9, 0.28], [15.4, 0.28]];
        lathe(out, 'white', p, cols.map(([y, q]) => [y, q, q]), detail === 3 ? 8 : 5, WHITE, { capBottom: true });
      }
  }
  // Lower storey of the choir: twin windows in each long face, one in each short diagonal.
  const r = outwardRing(LOWER_EAST);
  r.forEach((a, i) => {
    const F = wallFace(a, r[(i + 1) % r.length]),
      l = F.length;
    const mx = (a[0] + r[(i + 1) % r.length][0]) / 2;
    if (mx < 17.5 || l < 2) return;
    if (l > 5) for (const u of [l / 2 - 1.15, l / 2 + 1.15]) keelWindow(out, F, u, detail);
    else keelWindow(out, F, l / 2, detail, { wide: 1 });
    if (detail === 0) return;
    const w = l > 5 ? 0.75 : 0.45;
    pilaster(out, F, 0.02, w, FOOT + 0.7, LOW - 1.45, detail);
    pilaster(out, F, l - w, l - 0.02, FOOT + 0.7, LOW - 1.45, detail);
    if (detail === 3) grille(out, F, l * 0.3, 0.42);
  });
  if (detail > 1) {
    // The little door of the crypt on the south-east side.
    const F = wallFace([20.2, 8.7], [25.3, 3.5]);
    block(out, 'granite', F, 2.7, 4.3, -0.6, 2.6, 0.62, GRANITE_DARK);
    flat(out, 'door', F, 2.95, 4.05, -0.3, 1.95, 0.7, DOOR);
    tri(out, 'granite', F.P(2.6, 2.6, 0.62), F.P(4.4, 2.6, 0.62), F.P(3.5, 3.25, 0.62), GRANITE);
  }
}

/** An apse window: a framed light standing flat against the curve. */
function curvedWindow(out, F, r, detail) {
  const n = pick(detail, 1, 2, 3, 5),
    h = 0.55;
  const d = detail < 2 ? 0.14 : 0.3;
  if (detail < 2) {
    flat(out, 'white', F, -1.2, 1.2, 10.2, 16.4, d, WHITE);
    pane(out, 'glass', F, arch(ROUND, { u: 0, half: h, low: 11.3, spring: 14.6 }, n), d + 0.13, GLASS);
    return;
  }
  // The frame is a shallow box, so its ends close onto the round wall.
  const back = -(1.35 ** 2) / (2 * r) - 0.1;
  const g = arch(ROUND, { u: 0, half: h, low: 11.3, spring: 14.6 }, n),
    w = arch(ROUND, { u: 0, half: h + 0.2, low: 11.15, spring: 14.6 }, n);
  const p = (u, y, e) => F.P(u, y, e);
  flat(out, 'white', F, -1.25, 1.25, 10.2, 16, d, WHITE_SHADE);
  for (const s of [-1, 1]) quad4(out, 'white', p(s * 1.25, 10.2, s > 0 ? d : back), p(s * 1.25, 10.2, s > 0 ? back : d), p(s * 1.25, 16, s > 0 ? back : d), p(s * 1.25, 16, s > 0 ? d : back), WHITE);
  quad4(out, 'white', p(-1.25, 10.2, back), p(1.25, 10.2, back), p(1.25, 10.2, d), p(-1.25, 10.2, d), WHITE);
  quad4(out, 'white', p(-1.25, 16, d), p(1.25, 16, d), p(1.25, 16, back), p(-1.25, 16, back), WHITE);
  pane(out, 'glass', F, g, d + 0.06, GLASS);
  between(out, 'white', F, w, g, d + 0.14, d + 0.14, WHITE);
  const G = { P: (u, y, e) => F.P(u, y, e + d) };
  for (const s of [-1, 1]) {
    block(out, 'white', G, s * 1.02 - 0.17, s * 1.02 + 0.17, 10.2, 15.2, 0.26, WHITE, true);
    if (detail === 3) for (const y of [10.5, 12.3, 14.1]) block(out, 'white', G, s * 1.02 - 0.25, s * 1.02 + 0.25, y, y + 0.36, 0.36, WHITE, true);
  }
  block(out, 'white', G, -1.35, 1.35, 10.4, 10.7, 0.34, WHITE, true);
  block(out, 'white', G, -1.35, 1.35, 15.15, 15.5, 0.36, WHITE, true);
  for (const s of [-1, 1]) kokoshnik(out, G, s * 0.65, 15.5, 0.65, 1.3, 0.3, 0.7, detail, { crest: WHITE_SHADE });
  if (detail < 3) return;
  flat(out, 'glass', F, -0.045, 0.045, 11.3, 15.05, d + 0.11, BAR);
  for (let y = 11.9; y < 14.9; y += 0.6) flat(out, 'glass', F, -h, h, y - 0.035, y + 0.035, d + 0.11, BAR);
}

// ---- Porches -------------------------------------------------------------------------------------------
/** A porch: F stands at its front face, u centred, and the church lies `deep` behind it. */
function porch(out, F, half, deep, detail, steps) {
  const wall = 8.2,
    tip = 11.7,
    n = pick(detail, 1, 2, 3, 5);
  const p = (u, y, d) => F.P(u, y, d);
  // Flanks. Seen from outside, u runs from the front to the church on the right side, the reverse on the left.
  const G = (s) => ({ P: (u, y, d) => F.P(s * (half + d), y, -s * u - (s < 0 ? deep : 0)) });
  for (const s of [-1, 1]) {
    const Q = G(s);
    flat(out, 'white', Q, 0, deep, -1.2, wall, 0, WHITE);
    if (detail > 0) {
      block(out, 'granite', Q, s > 0 ? -0.3 : 0.3, s > 0 ? deep - 0.3 : deep + 0.3, -1.2, FOOT, 0.3, GRANITE);
      block(out, 'white', Q, s > 0 ? -0.3 : 0.4, s > 0 ? deep - 0.4 : deep + 0.3, wall - 0.9, wall, 0.3, WHITE, true);
      // One round-headed light in each flank.
      const c = deep / 2 + s * 0.15;
      const o = arch(ROUND, { u: c, half: 0.72, low: 3.4, spring: 5.5 }, n);
      pane(out, 'glass', Q, o, detail < 2 ? 0.13 : 0.06, GLASS);
      if (detail > 1) between(out, 'white', Q, arch(ROUND, { u: c, half: 1.05, low: 3.2, spring: 5.5 }, n), o, 0.2, 0.2, WHITE_SHADE);
      if (detail === 3) {
        flat(out, 'glass', Q, c - 0.04, c + 0.04, 3.4, 6.15, 0.12, BAR);
        for (let y = 4; y < 6; y += 0.6) flat(out, 'glass', Q, c - 0.72, c + 0.72, y - 0.035, y + 0.035, 0.12, BAR);
      }
    }
  }
  // Keel gable and its barrel roof.
  const gb = arch(KEEL, { u: 0, half: half + 0.15, spring: wall - 0.02, rise: tip - wall }, n);
  between(out, 'roof', F, gb, gb, -deep - 0.4, detail > 1 ? 0.4 : 0.15, ROOF);
  const open = { half: 0.98, spring: 5.8 };
  if (detail < 2) {
    pane(out, 'white', F, gb, detail ? 0.1 : 0, WHITE);
    flat(out, 'white', F, -half, half, -1.2, wall, 0, WHITE);
    if (detail > 0) block(out, 'granite', F, -half - 0.3, half + 0.3, -1.2, FOOT, 0.3, GRANITE);
    if (detail === 0) flat(out, 'door', F, -1.6, 1.6, FOOT, 6.4, 0.15, DARK);
    else pane(out, 'door', F, arch(ROUND, { u: 0, half: 1.95, low: FOOT, spring: 5.6, rise: 1.2 }, n), 0.15, DARK);
    if (detail > 0) pane(out, 'mosaic', F, arch(KEEL, { u: 0, half: 1.25, low: 8.2, spring: 8.9, rise: 1.1 }, 2), 0.24, MOSAIC);
  } else {
    // Front with two round arches and a hanging capital between them.
    const c = [-0.98, 0.98];
    const l = arch(ROUND, { u: c[0], half: open.half, low: FOOT, spring: open.spring }, n),
      r = arch(ROUND, { u: c[1], half: open.half, low: FOOT, spring: open.spring }, n);
    flat(out, 'white', F, -half, -1.96, FOOT - 0.1, wall, 0, WHITE);
    flat(out, 'white', F, 1.96, half, FOOT - 0.1, wall, 0, WHITE);
    for (const o of [l, r]) {
      const head = o.slice(1, -1);
      const lid = head.map(([u]) => [u, wall]);
      between(out, 'white', F, lid, head, 0, 0, WHITE);
      between(out, 'white', F, head, head, 0, -0.7, WHITE_SHADE);
    }
    for (const s of [-1, 1]) {
      const q = [p(s * 1.96, FOOT, 0), p(s * 1.96, open.spring, 0), p(s * 1.96, open.spring, -0.7), p(s * 1.96, FOOT, -0.7)];
      fan(out, 'white', s > 0 ? q : q.reverse(), WHITE_SHADE);
    }
    // The hanging stone.
    const knob = (y, w) => [[-w, 0.14], [w, 0.14], [w, -0.6], [-w, -0.6]].map(([u, d]) => p(u, y, d));
    const k = [knob(6.1, 0.14), knob(5.45, 0.24), knob(5.05, 0.08)];
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 4; j++) quad4(out, 'white', k[i][j], k[i + 1][j], k[i + 1][(j + 1) % 4], k[i][(j + 1) % 4], WHITE);
    fan(out, 'white', k[2].slice().reverse(), WHITE);
    // Vestibule: floor, dark walls and the church doors.
    const b = -Math.min(deep - 0.4, 3.4);
    quad4(out, 'granite', p(-1.96, FOOT, 0.3), p(1.96, FOOT, 0.3), p(1.96, FOOT, b), p(-1.96, FOOT, b), STEP);
    flat(out, 'door', F, -1.96, 1.96, FOOT, 7, b, DARK);
    quad4(out, 'door', p(-1.96, FOOT, -0.7), p(-1.96, FOOT, b), p(-1.96, 7, b), p(-1.96, 7, -0.7), DARK);
    quad4(out, 'door', p(1.96, FOOT, b), p(1.96, FOOT, -0.7), p(1.96, 7, -0.7), p(1.96, 7, b), DARK);
    quad4(out, 'door', p(-1.96, 7, b), p(1.96, 7, b), p(1.96, 7, -0.7), p(-1.96, 7, -0.7), DARK);
    pane(out, 'door', F, arch(ROUND, { u: 0, half: 1.1, low: FOOT, spring: 4.6 }, n), b + 0.08, DOOR);
    // Granite foot either side of the way in.
    for (const s of [-1, 1]) {
      const [a, e] = s < 0 ? [-half - 0.3, -1.96] : [1.96, half + 0.3];
      block(out, 'granite', F, a, e, -1.2, FOOT, 0.3, GRANITE);
      const [x, z] = s < 0 ? [-half - 0.02, -half + 1.55] : [half - 1.55, half + 0.02];
      pier(out, F, x, z, FOOT, wall - 0.9, 0.3, detail);
    }
    block(out, 'granite', F, -1.96, 1.96, -1.2, FOOT - 0.02, 0.29, GRANITE);
    // Gable: ornament band, sunk field, mosaic of the Mother of God (west) or a saint.
    const g1 = arch(KEEL, { u: 0, half: half - 0.7, spring: wall - 0.02, rise: tip - wall - 0.75 }, n),
      g2 = arch(KEEL, { u: 0, half: 1.75, low: 8.1, spring: 8.75, rise: 1.65 }, n),
      g3 = arch(KEEL, { u: 0, half: 1.35, low: 8.3, spring: 8.8, rise: 1.25 }, n);
    between(out, 'white', F, gb, g1, 0.4, 0.4, WHITE);
    between(out, 'white', F, g1, g1, 0.4, 0.05, WHITE_SHADE);
    pane(out, 'white', F, g1, 0.05, WHITE);
    for (const s of [-1, 1]) {
      const [a, e] = s < 0 ? [-half - 0.15, -half + 0.75] : [half - 0.75, half + 0.15];
      block(out, 'white', F, a, e, wall - 0.9, wall, 0.42, WHITE, true);
    }
    between(out, 'white', F, g2, g3, 0.24, 0.16, WHITE);
    flat(out, 'white', F, -1.75, 1.75, 8.1, 8.3, 0.2, WHITE);
    pane(out, 'mosaic', F, g3, 0.12, MOSAIC);
    saint(out, F, 0, 8.3, 1.7, 0.12, rgb('7d3d38'), detail);
    if (detail === 3) {
      // Teeth along the keel, and the beaded arches of the two doorways.
      for (let i = 0; i + 1 < gb.length; i++) {
        const [a, c0] = [gb[i], gb[i + 1]].map(([u, y], j) => {
          const q = g1[i + j];
          return [(u + q[0]) / 2, (y + q[1]) / 2];
        });
        const len = Math.hypot(c0[0] - a[0], c0[1] - a[1]),
          m = Math.max(1, Math.round(len / 0.42));
        for (let j = 0; j < m; j++) {
          const t = (j + 0.5) / m,
            u = a[0] + (c0[0] - a[0]) * t,
            y = a[1] + (c0[1] - a[1]) * t;
          const e = 0.11;
          fan(out, 'white', [p(u - e, y, 0.48), p(u, y - e, 0.48), p(u + e, y, 0.48), p(u, y + e, 0.48)], WHITE_SHADE);
        }
      }
      for (const o of [c[0], c[1]]) {
        // The two rings meet on the middle line instead of crossing into each other's opening.
        const own = (gap) => ([u, y]) => [o < 0 ? Math.min(u, -gap) : Math.max(u, gap), y];
        const a = arch(ROUND, { u: o, half: 1.16, spring: open.spring, rise: 1.16 }, n).map(own(0.05)),
          e = arch(ROUND, { u: o, half: 1.42, spring: open.spring, rise: 1.45 }, n).map(own(0));
        between(out, 'white', F, e, a, 0.1, 0.1, WHITE_SHADE);
      }
    }
  }
  if (detail === 0) return;
  const k = pick(detail, 1, 2, 5, 11);
  for (let i = 0; i < k; i++) {
    const y = FOOT - ((i + 1) * (FOOT - 0.1)) / (k + 1),
      d = 0.3 + ((i + 1) * steps) / k,
      w = 2.2 + 0.05 * i;
    const lo = i + 1 < k ? FOOT - ((i + 2) * (FOOT - 0.1)) / (k + 1) - 0.02 : -0.6;
    const prev = 0.3 + (i * steps) / k;
    quad4(out, 'granite', p(-w, y, d), p(w, y, d), p(w, y, prev), p(-w, y, prev), STEP);
    flat(out, 'granite', F, -w, w, lo, y, d, GRANITE);
    for (const s of [-1, 1]) {
      const q = [p(s * w, -0.6, prev), p(s * w, y, prev), p(s * w, y, d), p(s * w, -0.6, d)];
      fan(out, 'granite', s > 0 ? q.reverse() : q, GRANITE_DARK);
    }
  }
}

// ---- Attic, belfries and domes -------------------------------------------------------------------------
function attic(out, detail) {
  const top = 26.4;
  walls(out, 'white', ATTIC, 18, detail < 2 ? 27.2 : top, WHITE);
  const y = detail < 2 ? 27.2 : top;
  const layers = pick(detail, [[y, 1], [30.6, 0.6]], [[y, 1.02], [31.2, 0.62]], [[y, 1], [27.2, 0.94], [29, 0.75], [31.3, 0.62]], [[y, 1], [27.2, 0.94], [29, 0.76], [30.3, 0.68], [31.3, 0.62]]);
  shell(out, 'roof', ATTIC, [-0.3, 0.05], layers, ROOF);
  if (detail === 0) return;
  const r = outwardRing(ATTIC);
  r.forEach((a, i) => {
    const F = wallFace(a, r[(i + 1) % r.length]),
      l = F.length;
    const m = 6,
      w = l / m;
    if (detail < 2) {
      for (let k = 1; k <= 4; k++) flat(out, 'glass', F, (l * k) / 5 - 0.6, (l * k) / 5 + 0.6, 23.4, 25.8, 0.13, GLASS);
      flat(out, 'brick', F, 0.4, l - 0.4, 22, 22.9, 0.13, BRICK);
      return;
    }
    for (let k = 0; k < m; k++) kokoshnik(out, F, (k + 0.5) * w, top - 0.1, w / 2, 1.55, 0.3, 1.6, detail);
    block(out, 'white', F, 0, l, top - 0.55, top - 0.1, 0.24, WHITE, true);
    flat(out, 'brick', F, 0.3, l - 0.3, 21.9, 22.9, 0.07, BRICK);
    for (let k = 1; k <= 4; k++) {
      const c = (l * k) / 5;
      const o = arch(ROUND, { u: c, half: 0.62, low: 23.2, spring: 25, rise: 0.55 }, 3);
      pane(out, 'glass', F, o, 0.07, GLASS);
      if (detail === 3) {
        between(out, 'white', F, arch(ROUND, { u: c, half: 0.86, low: 23, spring: 25, rise: 0.8 }, 3), o, 0.18, 0.18, WHITE);
        fan(out, 'white', [F.P(c - 0.12, 25.5, 0.16), F.P(c - 0.1, 24.9, 0.16), F.P(c, 24.65, 0.16), F.P(c + 0.1, 24.9, 0.16), F.P(c + 0.12, 25.5, 0.16)], WHITE);
        flat(out, 'white', F, c - 0.35, c + 0.35, 22.1, 22.7, 0.13, WHITE);
      }
    }
    for (let k = 0; k <= 4; k++) {
      const c = (l * (k + 0.5)) / 5;
      flat(out, 'brick', F, c - 0.36, c + 0.36, 23.3, 25.1, 0.07, BRICK);
      if (detail === 3) for (const h of [23.75, 24.65]) flat(out, 'white', F, c - 0.2, c + 0.2, h - 0.2, h + 0.2, 0.13, WHITE);
    }
  });
}

/** An onion dome with its tapering neck, ball and three-barred cross on a crescent. */
function onion(out, [x, z], profile, ball, r, cross, detail) {
  const sides = pick(detail, r > 0.5 ? 8 : 6, r > 0.5 ? 12 : 10, r > 0.5 ? 18 : 14, r > 0.5 ? 40 : 32);
  const used = pick(detail, r > 0.5 ? [0, 2, 5, 10] : [0, 3, 7, 10], [0, 2, 4, 6, 8, 10], [0, 1, 2, 4, 6, 8, 10], profile.map((_, i) => i));
  const layers = used.map((i) => profile[i]);
  const neck = profile[8][0];
  if (detail < 3) lathe(out, 'scale', [x, z], layers.map(([y, q]) => [y, q, q]), sides, SCALES[0], { capTop: false, capBottom: detail < 2 });
  else {
    // Scales: each course is split in two and its plates alternate in shade, half a plate out of step.
    const at = (y, q, i) => [x + q * Math.cos((i / sides) * Math.PI * 2), y, z + q * Math.sin((i / sides) * Math.PI * 2)];
    let course = 0;
    for (let k = 0; k + 1 < layers.length; k++) {
      const [a, b] = [layers[k], layers[k + 1]];
      const smooth = a[0] >= neck - 0.01;
      const parts = smooth ? 1 : 2;
      const n = smooth ? sides / 4 : sides;
      for (let j = 0; j < parts; j++) {
        const mix = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const [p, q] = [mix(j / parts), mix((j + 1) / parts)];
        const f = sides / n;
        for (let i = 0; i < n; i++) quad4(out, 'scale', at(...p, i * f), at(...q, i * f), at(...q, (i + 1) * f), at(...p, (i + 1) * f), smooth ? SPIKE : SCALES[(i + course) % 2]);
        course += 1;
      }
    }
    lathe(out, 'scale', [x, z], [[neck - 0.12, profile[8][1] + 0.12, profile[8][1] + 0.12], [neck + 0.12, profile[8][1] + 0.08, profile[8][1] + 0.08]], 12, SPIKE, { capBottom: true });
  }
  if (detail === 0) {
    if (r > 0.5) lathe(out, 'gold', [x, z], [[ball - 0.6, 0.3, 0.3], [ball, 0.62, 0.62], [cross, 0, 0]], 4, GOLD);
    return;
  }
  sphere(out, 'gold', [x, ball, z], [r, r, r], GOLD, pick(detail, 5, 5, 7, 12), pick(detail, 3, 3, 4, 8));
  const t = r * 0.17,
    h = cross - ball - r;
  const bar = (y, w, k = 1) => abox(out, 'gold', [x - t, y - t, z - w], [x + t, y + t * k, z + w], GOLD);
  abox(out, 'gold', [x - t, ball + r * 0.9, z - t], [x + t, cross, z + t], GOLD, { bottom: false });
  if (detail > 1 || r > 0.5) bar(ball + r + h * 0.66, h * 0.29);
  if (detail < 2) return;
  bar(ball + r + h * 0.85, h * 0.14);
  // Slanting foot bar and the crescent.
  const F = facade([x + t, z], [0, -1]);
  for (const f of [F, facade([x - t, z], [0, 1])]) {
    const s = f === F ? 1 : -1;
    const y = ball + r + h * 0.33;
    const q = [[-h * 0.13, y + s * h * 0.05], [h * 0.13, y - s * h * 0.05]];
    quad4(out, 'gold', f.P(q[0][0], q[0][1] - t, 0), f.P(q[1][0], q[1][1] - t, 0), f.P(q[1][0], q[1][1] + t, 0), f.P(q[0][0], q[0][1] + t, 0), GOLD);
    if (detail === 3) {
      const c = ball + r + h * 0.24,
        R = h * 0.19;
      for (let i = 0; i < 6; i++) {
        const [a, b] = [i, i + 1].map((k) => Math.PI * (1.1 + (0.8 * k) / 6));
        const g = (e, m) => f.P(R * m * Math.cos(e), c + R * m * Math.sin(e), 0);
        const inner = (k) => 1 - 0.24 * Math.sin((Math.PI * (k + 0.3)) / 6.6);
        quad4(out, 'gold', g(a, 1), g(b, 1), g(b, inner(i + 1)), g(a, inner(i)), GOLD);
      }
    }
  }
}

const SMALL = [[31, 3.05], [31.7, 3.24], [32.6, 3.32], [33.4, 3.14], [34.1, 2.72], [34.7, 2.12], [35.3, 1.5], [35.9, 1.02], [36.4, 0.72], [37.1, 0.48], [38.1, 0.27]];
const GREAT = [[39.7, 4.85], [40.6, 5.08], [41.6, 5.16], [42.7, 4.92], [43.7, 4.3], [44.6, 3.4], [45.4, 2.45], [46.1, 1.72], [46.8, 1.24], [47.9, 0.82], [49.6, 0.42]];

function belfry(out, [x, z], detail) {
  const sides = 8,
    turn = Math.PI / 8;
  // Two tiers of kokoshniks: a square stage of three to a side, then one on each face of the octagon.
  const ring = box(x - 3.75, x + 3.75, z - 3.75, z + 3.75);
  if (detail < 2) {
    lathe(out, 'white', [x, z], pick(detail, [[HIGH - 0.1, 5.4], [23.8, 3.3]], [[HIGH - 0.1, 5.4], [21.6, 5], [23.4, 3.5]]).map(([y, q]) => [y, q, q]), 4, WHITE, { rotation: Math.PI / 4, capTop: true });
  } else {
    walls(out, 'white', ring, HIGH - 0.4, 20.9, WHITE);
    lathe(out, 'roof', [x, z], [[20.9, 5.3, 5.3], [22.2, 4.9, 4.9], [23.6, 3.4, 3.4]], 4, ROOF, { rotation: Math.PI / 4, capTop: true });
  }
  if (detail > 0) {
    const r = outwardRing(ring);
    r.forEach((a, i) => {
      const b = r[(i + 1) % 4],
        F = wallFace(a, b),
        w = F.length / 3;
      const outer = (a[0] + b[0]) / 2 / x > 1.1 || (a[1] + b[1]) / 2 / z > 1.1;
      for (let k = 0; k < 3; k++) {
        const q = F.P((k + 0.5) * w, 0, 0);
        if (!outer && Math.max(Math.abs(q[0]), Math.abs(q[2])) < 9) continue;
        kokoshnik(out, F, (k + 0.5) * w, HIGH - 0.02, w / 2, 2.3, 0.3, 1.5, detail);
      }
    });
    const oct = (i, q) => [x + q * Math.cos(turn + (i * Math.PI) / 4), z + q * Math.sin(turn + (i * Math.PI) / 4)];
    if (detail > 1)
      for (let i = 0; i < 8; i++) {
        const F = wallFace(oct(i + 1, 3.7), oct(i, 3.7));
        kokoshnik(out, F, F.length / 2, 21.9, F.length / 2, 1.95, 0.05, 1.2, detail);
      }
  }
  const rot = detail === 0 ? 0 : turn;
  const drum = (slot, layers, n, color, opt = {}) => lathe(out, slot, [x, z], layers.map(([y, q]) => [y, q, q]), n, color, { rotation: rot, ...opt });
  if (detail === 0) {
    drum('white', [[23.4, 3], [31.05, 3]], 6, WHITE);
    return;
  }
  const n8 = (q) => Array.from({ length: 8 }, (_, i) => [x + q * Math.cos(turn + (i * Math.PI) / 4), z + q * Math.sin(turn + (i * Math.PI) / 4)]);
  drum('white', [[23, 3.3], [24.6, 3.3], [24.6, 3.16]], sides, WHITE, { capTop: false });
  drum('brick', [[24.6, 3.1], [29.5, 3.1]], sides, BRICK, { capTop: false });
  const r = outwardRing(n8(3.1));
  const n = pick(detail, 1, 1, 2, 5);
  r.forEach((a, i) => {
    const F = wallFace(a, r[(i + 1) % 8]),
      l = F.length,
      c = l / 2;
    if (detail === 1) {
      flat(out, 'white', F, 0, l, 28.6, 29.6, 0.13, WHITE);
      flat(out, 'glass', F, c - 0.62, c + 0.62, 26.1, 28.6, 0.13, DARK);
      return;
    }
    // Panel zone, then the bell opening between brick piers with white caps under a keel moulding.
    flat(out, 'white', F, 0, l, 25.75, 26.1, 0.16, WHITE);
    flat(out, 'white', F, c - 0.42, c + 0.42, 24.85, 25.55, 0.08, WHITE);
    if (detail === 3) flat(out, 'brick', F, c - 0.2, c + 0.2, 25.02, 25.38, 0.15, BRICK_DARK);
    const o = arch(ROUND, { u: c, half: 0.62, low: 26.1, spring: 27.9 }, n);
    pane(out, 'glass', F, o, 0.07, DARK);
    const w = arch(ROUND, { u: c, half: 0.88, low: 26.1, spring: 27.9 }, n);
    between(out, 'white', F, w, o, 0.2, 0.12, WHITE);
    const k0 = arch(KEEL, { u: c, half: l / 2 - 0.01, spring: 28.05, rise: 1.45 }, n),
      k1 = arch(KEEL, { u: c, half: l / 2 - 0.18, spring: 28.05, rise: 1.12 }, n);
    between(out, 'white', F, k0, k1, 0.26, 0.22, WHITE);
    for (const s of [0, 1]) {
      const [p, q] = s ? [l - 0.32, l] : [0, 0.32];
      block(out, 'white', F, p, q, 27.55, 28.05, 0.26, WHITE, true);
      if (detail === 3) block(out, 'white', F, s ? l - 0.12 : 0, s ? l : 0.12, 24.6, 27.55, 0.12, WHITE);
    }
  });
  // Round crown under the dome.
  const m = pick(detail, 8, 8, 16, 32);
  const crown = detail === 1 ? [[29.3, 3.15], [31.05, 3.2]] : [[29.35, 2.95], [29.75, 2.95], [29.75, 3.05], [30.35, 3.12], [30.35, 3.24], [31.05, 3.3], [31.05, 3]];
  lathe(out, 'white', [x, z], crown.map(([y, q]) => [y, q, q]), m, WHITE, { capTop: false, capBottom: detail > 0, rotation: rot });
  if (detail === 3)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const F = facade([x + 3.05 * Math.cos(a), z + 3.05 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      flat(out, 'brick', F, -0.17, 0.17, 29.9, 30.2, 0.1, BRICK_DARK);
    }
}

function greatDrum(out, detail) {
  const n = pick(detail, 8, 16, 16, 16);
  const at = [-0.05, 0.05];
  const turn = Math.PI / n;
  const l = (slot, layers, k, color, opt = {}) => lathe(out, slot, at, layers.map(([y, q]) => [y, q, q]), k, color, { rotation: turn, capTop: false, ...opt });
  if (detail === 0) {
    l('white', [[27, 4.85], [39.75, 4.85]], n, WHITE);
    const s = outwardRing(Array.from({ length: n }, (_, i) => [at[0] + 4.85 * Math.cos(turn + (i / n) * Math.PI * 2), at[1] + 4.85 * Math.sin(turn + (i / n) * Math.PI * 2)]));
    s.forEach((a, i) => {
      const F = wallFace(a, s[(i + 1) % n]);
      flat(out, 'glass', F, F.length * 0.34, F.length * 0.66, 32.6, 36.2, 0.13, GLASS);
    });
    return;
  }
  l('white', [[27, 4.85], [32.2, 4.85], [32.2, 4.7]], n, WHITE);
  l('brick', [[32.2, 4.65], [38, 4.65]], n, BRICK);
  const r = outwardRing(Array.from({ length: n }, (_, i) => [at[0] + 4.65 * Math.cos(turn + (i / n) * Math.PI * 2), at[1] + 4.65 * Math.sin(turn + (i / n) * Math.PI * 2)]));
  const k = pick(detail, 1, 2, 3, 5);
  r.forEach((a, i) => {
    const F = wallFace(a, r[(i + 1) % n]),
      c = F.length / 2;
    if (i % 2) {
      flat(out, 'white', F, 0, F.length, 34.2, 34.6, detail > 1 ? 0.07 : 0.13, WHITE);
    } else {
      flat(out, 'white', F, 0, F.length, 32.2, 37, detail > 1 ? 0.07 : 0.13, WHITE);
      const o = arch(ROUND, { u: c, half: 0.52, low: 32.6, spring: 35.7 }, k);
      pane(out, 'glass', F, o, detail > 1 ? 0.14 : 0.26, GLASS);
      if (detail === 3) {
        between(out, 'white', F, arch(ROUND, { u: c, half: 0.7, low: 32.5, spring: 35.7 }, k), o, 0.24, 0.24, WHITE);
        for (let y = 33.2; y < 36; y += 0.62) flat(out, 'glass', F, c - 0.52, c + 0.52, y - 0.035, y + 0.035, 0.19, BAR);
        flat(out, 'glass', F, c - 0.04, c + 0.04, 32.6, 36.2, 0.19, BAR);
      }
    }
    if (detail > 1) {
      kokoshnik(out, F, c, 36.6, c, 1.15, 0.24, 0.3, detail, { heart: i % 2 ? BRICK : WHITE_SHADE, crest: WHITE_SHADE });
      const col = facade(a, [F.P(1, 0, 0)[0] - F.P(0, 0, 0)[0], F.P(1, 0, 0)[2] - F.P(0, 0, 0)[2]]);
      block(out, 'white', col, -0.17, 0.17, 32.2, 36.7, 0.2, WHITE);
      if (detail === 3) for (const y of [32.5, 34.3, 36.1]) block(out, 'white', col, -0.24, 0.24, y, y + 0.4, 0.3, WHITE, true);
    }
  });
  const crown = detail === 1 ? [[37.4, 4.85], [39.75, 5]] : [[37.9, 4.6], [38.3, 4.7], [38.3, 4.82], [39, 4.9], [39, 5.02], [39.75, 5.08], [39.75, 4.7]];
  lathe(out, 'white', at, crown.map(([y, q]) => [y, q, q]), pick(detail, 8, 16, 24, 40), WHITE, { capTop: false, capBottom: true });
  if (detail === 3)
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const F = facade([at[0] + 4.82 * Math.cos(a), at[1] + 4.82 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      flat(out, 'brick', F, -0.18, 0.18, 38.45, 38.85, 0.11, BRICK_DARK);
    }
}

function draw(out, detail) {
  body(out, detail);
  porch(out, W(-29, 0.7), 4.2, 4.2, detail, 3.6);
  porch(out, S(-0.4, 19.35), 4.25, 4.3, detail, 1.5);
  porch(out, N(-0.8, -19.1), 4.3, 4.4, detail, 1.5);
  attic(out, detail);
  for (const t of TOWERS) {
    belfry(out, t, detail);
    onion(out, t, SMALL, 38.4, 0.43, 41.9, detail);
  }
  greatDrum(out, detail);
  onion(out, [-0.05, 0.05], GREAT, 50.1, 0.64, 54.8, detail);
}

const wrap = (level, maxTriangles) =>
  layered(outward(level, { maxTriangles }), { over: ['white', 'render', 'glass', 'door', 'mosaic', 'gold', 'granite'] });
export const raw = {
  skyline: (out) => draw(out, 0),
  district: (out) => draw(out, 1),
  street: (out) => draw(out, 2),
  closeup: (out) => draw(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
