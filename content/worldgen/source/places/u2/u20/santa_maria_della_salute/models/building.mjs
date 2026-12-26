/**
 * Santa Maria della Salute, Venice (Baldassare Longhena, 1631-1687): the octagon with its ring of chapels,
 * the triumphal-arch front on its flight of steps to the Grand Canal, sixteen great scrolls round the drum,
 * the lead dome with its lantern, and behind it the presbytery with two apses, the second dome and the two
 * bell towers.
 *
 * Frame (footprint.json): the great dome stands at the origin, +Z runs to the Grand Canal (north) and +X
 * to the Rio della Salute (west). Plan positions are the mapped ones; heights are fitted to photographs
 * from the canal, from St Mark's campanile and from the air (see facts). Y = 0 is the campo; the church
 * floor is the platform at the top of the sixteen steps. One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.8 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.12 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.2 },
};

const WHITE = rgb('eae5da'),
  PALE = rgb('f3efe6'),
  GREY = rgb('cfc9bd'),
  SHADE = rgb('a9a296'),
  CREAM = rgb('ebe3d1'),
  AGED = rgb('8f8578'), // the lantern's stone, dark with weather
  AGED_PALE = rgb('b0a698');
const LEAD = rgb('a9b3bb'),
  LEAD_ROOF = rgb('8d9297'),
  LEAD_STAIN = rgb('979590'),
  LEAD_FOOT = rgb('9da3a7'),
  LEAD_BROWN = rgb('7a6c63'),
  SEAM = rgb('c0c8ce'),
  TILE = rgb('b06a4a');
const GLASS = rgb('48525a'),
  VOID = rgb('33312e'),
  DOOR = rgb('2f3a37'),
  VERDIGRIS = rgb('6f9a86'),
  GOLD = rgb('c9a552'),
  CLOCK = rgb('dcdad2');

const FLOOR = 2.4; // the platform at the top of the steps
const DEG = Math.PI / 180;
const M0 = 'marble';

const pick = (detail, ...values) => values[detail];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.25, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in: glass, a door's darkness. */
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

/** A bar lying on a wall: a moulding up close, a strip from farther off. */
function bar(out, F, a, b, d, width, detail, slot = 'marble', color = PALE) {
  if (detail === 3) {
    beam(out, slot, F.P(...a, d), F.P(...b, d), width, width, color);
    return;
  }
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d + 0.1), F.P(b[0] - u, b[1] - y, d + 0.1), F.P(b[0] + u, b[1] + y, d + 0.1), F.P(a[0] + u, a[1] + y, d + 0.1), color);
}

/** A box on a wall with only its front and sides: a pier that runs into an eave. */
function rib(out, slot, F, a, b, y, Y, d, color) {
  flat(out, slot, F, a, b, y, Y, d, color);
  quad4(out, slot, F.P(a, y, 0), F.P(a, y, d), F.P(a, Y, d), F.P(a, Y, 0), color);
  quad4(out, slot, F.P(b, y, d), F.P(b, y, 0), F.P(b, Y, 0), F.P(b, Y, d), color);
}

/** A cornice or string course: a moulding, or from afar a strip just off the wall. */
const course = (out, slot, F, a, b, y, Y, d, color, detail) =>
  detail < 2 ? flat(out, slot, F, a, b, y, Y, 0.12, color) : fbox(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true });

/** A standing figure, a few facets: robe, shoulders, head. */
function figure(out, slot, [x, y, z], h, sides, color, width = 0.17) {
  const r = h * width;
  lathe(
    out,
    slot,
    [x, z],
    sides < 5
      ? [
          [y, r, r],
          [y + h * 0.8, r * 0.95, r * 0.95],
          [y + h, r * 0.35, r * 0.35],
        ]
      : [
          [y, r * 1.05, r * 1.05],
          [y + h * 0.45, r * 0.82, r * 0.82],
          [y + h * 0.76, r, r],
          [y + h * 0.83, r * 0.38, r * 0.38],
          [y + h * 0.92, r * 0.48, r * 0.48],
          [y + h, r * 0.2, r * 0.2],
        ],
    sides < 5 ? 3 : sides,
    color,
    { capBottom: false },
  );
}

/** A round column with base and capital. */
function column(out, [x, z], r, y, Y, detail, color = PALE, slot = 'marble') {
  if (detail < 3) {
    lathe(out, slot, [x, z], [[y, r, r], [Y, r, r]], r < 0.15 ? 3 : 4, color, { capTop: false, capBottom: false });
    return;
  }
  const h = Math.min(0.5, (Y - y) * 0.14);
  lathe(out, slot, [x, z], [[y, r * 1.45, r * 1.45], [y + h * 0.5, r, r], [Y - h, r * 0.92, r * 0.92], [Y, r * 1.6, r * 1.6]], r < 0.2 ? 5 : 8, color, { capTop: false, capBottom: false });
}

function disc(out, F, u, y, r, d, n, color, slot = 'marble') {
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      return F.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
    }),
    color,
  );
}

/** A flat ring on a wall between radii r and R, with its rims when seen from close by. */
function ring(out, F, u, y, r, R, d, n, color, thick = 0) {
  const at = (i, rad, h) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), h);
  };
  for (let i = 0; i < n; i++) {
    quad4(out, 'marble', at(i, r, d), at(i, R, d), at(i + 1, R, d), at(i + 1, r, d), color);
    if (!thick) continue;
    quad4(out, 'marble', at(i, R, d - thick), at(i + 1, R, d - thick), at(i + 1, R, d), at(i, R, d), color);
    quad4(out, 'marble', at(i + 1, r, d - thick), at(i, r, d - thick), at(i, r, d), at(i + 1, r, d), color);
  }
}

/** Prism with a rectangular plan in x/z, no bottom: the masses everything else stands on. */
const mass = (out, [x0, z0, x1, z1], y, Y, slot = 'marble', color = WHITE) =>
  abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });

// ------------------------------------------------------------------------------------ frames

/** The octagon's side `k` (0 the canal front, then clockwise seen from above: 2 west, 4 the presbytery) at `apothem`. */
const side = (k, apothem = 0) => {
  const a = k * 45 * DEG;
  return facade([apothem * Math.sin(a), apothem * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
};
/** The wall tangent to a round body at `angle` (degrees from +X towards +Z). */
const tangent = ([x, z], r, angle) => {
  const a = angle * DEG;
  return facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
};
/** An octagonal body: apothems up the height. */
const octagon = (out, slot, layers, color, options = {}) =>
  lathe(out, slot, [0, 0], layers.map(([y, a]) => [y, a / Math.cos(22.5 * DEG), a / Math.cos(22.5 * DEG)]), 8, color, { rotation: 22.5 * DEG, capTop: false, ...options });
const round = (out, slot, center, layers, sides, color, options = {}) =>
  lathe(out, slot, center, layers.map(([y, r]) => [y, r, r]), sides, color, { capTop: false, ...options });

/** Part of a round body from angle a0 to a1 (degrees from +X towards +Z), [y, r] up the height. */
function arc(out, slot, [cx, cz], layers, a0, a1, n, color) {
  const at = ([y, r], i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * DEG;
    return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  };
  for (let j = 0; j + 1 < layers.length; j++)
    for (let i = 0; i < n; i++) {
      const a = at(layers[j], i),
        b = at(layers[j], i + 1),
        c = at(layers[j + 1], i + 1),
        d = at(layers[j + 1], i);
      if (layers[j + 1][1] < 1e-6) tri(out, slot, a, d, b, color);
      else quad4(out, slot, a, d, c, b, color);
    }
}

/** Small blocks under a cornice, along a wall. */
function modillions(out, F, a, b, y, h, depth, pitch, color = WHITE) {
  const n = Math.max(1, Math.round((b - a) / pitch));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    fbox(out, M0, F, u - 0.13, u + 0.13, y - h, y, 0, depth, color, { bottom: true });
  }
}

/** A balustrade between u = a and b, standing at depth d. */
function balustrade(out, F, a, b, y, Y, d, detail, { pitch = 0.42, color = PALE, slot = M0, posts = [] } = {}) {
  const h = Y - y;
  if (detail < 3) {
    fbox(out, slot, F, a, b, y, Y, d - 0.16, d + 0.16, color);
    if (detail === 2) flat(out, slot, F, a + 0.2, b - 0.2, y + h * 0.26, Y - h * 0.24, d + 0.22, SHADE);
    return;
  }
  fbox(out, slot, F, a, b, y, y + h * 0.18, d - 0.17, d + 0.17, color);
  fbox(out, slot, F, a, b, Y - h * 0.2, Y, d - 0.2, d + 0.2, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pitch));
  for (let i = 0; i < n; i++) {
    const [x, , z] = F.P(a + ((b - a) * (i + 0.5)) / n, 0, d);
    lathe(out, slot, [x, z], [[y + h * 0.18, 0.13, 0.13], [y + h * 0.48, 0.09, 0.09], [Y - h * 0.2, 0.12, 0.12]], 4, color, { capTop: false });
  }
  for (const u of posts) fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.08, d - 0.26, d + 0.26, color);
}

/** A pilaster with base and capital. */
function pilaster(out, F, u, half, y, Y, d, detail, color = PALE, slot = M0) {
  if (detail < 2) return;
  rib(out, slot, F, u - half, u + half, y, Y, d, color);
  if (detail < 3) return;
  fbox(out, slot, F, u - half - 0.12, u + half + 0.12, y, y + 0.45, 0, d + 0.12, color);
  capital(out, F, u, half, Y, d, color, slot);
}

/** A leafy capital: two tiers of small leaves flaring under a slab. */
function capital(out, F, u, half, Y, d, color, slot = M0) {
  const h = Math.min(1.1, half * 2);
  for (const [a, b, g, e] of [
    [h, h * 0.55, 0.05, 0.16],
    [h * 0.55, h * 0.16, 0.1, 0.28],
  ]) {
    quad4(out, slot, F.P(u - half - g, Y - a, d + g), F.P(u + half + g, Y - a, d + g), F.P(u + half + e, Y - b, d + e), F.P(u - half - e, Y - b, d + e), color);
    quad4(out, slot, F.P(u - half - g, Y - a, 0), F.P(u - half - g, Y - a, d + g), F.P(u - half - e, Y - b, d + e), F.P(u - half - e, Y - b, 0), color);
    quad4(out, slot, F.P(u + half + g, Y - a, d + g), F.P(u + half + g, Y - a, 0), F.P(u + half + e, Y - b, 0), F.P(u + half + e, Y - b, d + e), color);
  }
  fbox(out, slot, F, u - half - 0.3, u + half + 0.3, Y - h * 0.16, Y, 0, d + 0.3, color, { bottom: true });
}

/** An arched window: glass in a moulded frame, with bars up close. */
function window_(out, F, u, half, low, spring, detail, { frame = PALE, bars = 2, round = true, color = GLASS } = {}) {
  const steps = pick(detail, 1, 1, 2, 4);
  const o = round ? arch({ u, half, low, spring, round: true }, steps) : [[u - half, low], [u - half, spring], [u + half, spring], [u + half, low]];
  pane(out, 'glass', F, o, 0.08, color);
  if (detail < 2) return;
  const w = 0.28;
  const wide = round ? arch({ u, half: half + w, low, spring, round: true }, steps) : [[u - half - w, low], [u - half - w, spring + w], [u + half + w, spring + w], [u + half + w, low]];
  reveal(out, M0, F, wide, o, detail === 3 ? 0.2 : 0.14, 0.09, frame);
  if (detail < 3) return;
  reveal(out, M0, F, wide, wide, 0, 0.2, frame);
  fbox(out, M0, F, u - half - w - 0.1, u + half + w + 0.1, low - 0.24, low, 0, 0.3, frame, { bottom: true });
  const top = round ? spring + half * 0.9 : spring;
  flat(out, M0, F, u - 0.05, u + 0.05, low, top, 0.13, SHADE);
  for (let i = 1; i <= bars; i++) flat(out, M0, F, u - half, u + half, low + ((spring - low) * i) / (bars + 0.6) - 0.04, low + ((spring - low) * i) / (bars + 0.6) + 0.04, 0.13, SHADE);
}

/** A saint in a round-headed niche. */
function niche(out, F, u, half, low, spring, detail, tall = 0.86) {
  if (detail < 2) return;
  const steps = pick(detail, 1, 1, 2, 3);
  const o = arch({ u, half, low, spring, round: true }, steps);
  pane(out, M0, F, o, 0.06, SHADE);
  if (detail === 3) {
    const wide = arch({ u, half: half + 0.22, low, spring, round: true }, steps);
    reveal(out, M0, F, wide, o, 0.24, 0.07, PALE);
    reveal(out, M0, F, wide, wide, 0, 0.24, PALE);
    fbox(out, M0, F, u - half - 0.25, u + half + 0.25, low - 0.3, low, 0, 0.5, PALE, { bottom: true });
  }
  const [x, , z] = F.P(u, 0, detail === 3 ? 0.28 : 0.3);
  figure(out, M0, [x, low + 0.02, z], (spring + half - low) * tall, detail === 3 ? 6 : 4, PALE);
}

/** A statue on its pedestal. */
function saint(out, [x, , z], y, h, detail, { base = 0.5, wings = false, F } = {}) {
  if (detail > 1 && base) abox(out, M0, [x - 0.42, y - 0.1, z - 0.42], [x + 0.42, y + base, z + 0.42], PALE, { bottom: false });
  figure(out, M0, [x, y + (detail > 1 ? base : 0), z], h, detail === 3 ? 6 : 4, WHITE, 0.19);
  if (detail < 3) return;
  // An arm raised to one side breaks the outline up.
  beam(out, M0, [x, y + base + h * 0.76, z], [x + h * 0.2, y + base + h * 0.62, z + h * 0.14], h * 0.09, h * 0.09, WHITE);
  beam(out, M0, [x, y + base + h * 0.76, z], [x - h * 0.22, y + base + h * 0.7, z + h * 0.05], h * 0.09, h * 0.09, WHITE);
  if (wings && F)
    for (const s of [-1, 1]) {
      const p = (u, v, d) => [x + F.along[0] * u + F.normal[0] * d, y + base + v, z + F.along[1] * u + F.normal[1] * d];
      const a = p(s * 0.1, h * 0.5, -0.18),
        b = p(s * h * 0.38, h * 0.42, -0.35),
        c = p(s * h * 0.42, h * 0.98, -0.4),
        e = p(s * 0.1, h * 0.8, -0.2);
      if (s > 0) quad4(out, M0, a, b, c, e, WHITE);
      else quad4(out, M0, b, a, e, c, WHITE);
    }
}

/** A pediment on a wall: field, raking cornice, round star window. */
function pediment(out, F, half, y, apex, d, detail, star = 0.55) {
  tri(out, M0, F.P(-half, y, d - 0.35), F.P(half, y, d - 0.35), F.P(0, apex, d - 0.35), WHITE);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    if (detail === 3) beam(out, M0, F.P(s * (half + 0.35), y + 0.12, d - 0.05), F.P(0, apex + 0.12, d - 0.05), 0.42, 0.75, PALE);
    else bar(out, F, [s * (half + 0.3), y + 0.1], [0, apex + 0.1], d - 0.2, 0.5, detail);
  }
  const cy = y + (apex - y) * 0.42;
  disc(out, F, 0, cy, star, d - 0.24, detail === 3 ? 12 : 6, GLASS, 'glass');
  if (detail < 3) return;
  ring(out, F, 0, cy, star, star + 0.2, d - 0.14, 12, PALE, 0.2);
  for (let i = 0; i < 4; i++) {
    const a = (i * 45 + 22.5) * DEG;
    bar(out, F, [-star * Math.cos(a), cy - star * Math.sin(a)], [star * Math.cos(a), cy + star * Math.sin(a)], d - 0.27, 0.09, 2);
  }
  // Blocks under the raking cornice.
  const n = Math.round(half * 1.6);
  for (const s of [-1, 1])
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const u = s * half * (1 - t),
        h = y + (apex - y) * t - 0.2;
      fbox(out, M0, F, u - 0.12, u + 0.12, h - 0.18, h + 0.1, d - 0.36, d - 0.08, PALE, { bottom: true });
    }
}

// ------------------------------------------------------------------------------------ steps and front

/** Half of the platform's and the lowest step's edges, from the middle of the canal side round to the chapel. */
const PLATFORM = [
  [9.6, 26.6],
  [12.7, 24],
  [14.5, 21.7],
  [12.7, 18.6],
];
const FOOT = [
  [11.5, 30.8],
  [16.4, 26.8],
  [19, 23],
  [14.9, 16.4],
];

function steps(out, detail) {
  const n = pick(detail, 1, 3, 8, 16);
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const half = PLATFORM.map(([x, z], j) => [FOOT[j][0] + (x - FOOT[j][0]) * t, FOOT[j][1] + (z - FOOT[j][1]) * t]);
    extrude(out, M0, [...half, ...half.map(([x, z]) => [-x, z]).reverse()], i === 0 ? -1.2 : (FLOOR * i) / n - 0.02, (FLOOR * (i + 1)) / n, i % 2 && detail === 3 ? GREY : WHITE);
  }
}

const Z = facade([0, 22.2], [1, 0]); // the front wall: u is x, d runs out to the canal

function front(out, detail) {
  const M = M0;
  const door = 2.45,
    spring = 11.4;
  // The block, open in the middle for the great door.
  if (detail < 2) {
    mass(out, [-9.6, 16.4, 9.6, 22.2], -1.2, 18.4, M);
    pane(out, 'door', Z, arch({ half: door, low: FLOOR, spring, round: true }, 2), 0.1, DOOR);
  } else {
    for (const s of [-1, 1]) mass(out, s < 0 ? [-9.6, 16.4, -door, 22.2] : [door, 16.4, 9.6, 22.2], -1.2, 16.2, M);
    mass(out, [-9.6, 16.4, 9.6, 22.2], 16.2, 18.4, M);
    pierced(out, M, Z, [-door - 0.01, door + 0.01], [FLOOR, 16.2], arch({ half: door, low: FLOOR, spring, round: true }, pick(detail, 1, 1, 3, 6)), 0, WHITE);
    const o = arch({ half: door, low: FLOOR, spring, round: true }, pick(detail, 1, 1, 3, 6));
    reveal(out, M, Z, o, o, 0, -1.1, GREY);
    pane(out, 'door', Z, o, -1, DOOR);
    const w = arch({ half: door + 0.55, low: FLOOR, spring, round: true }, pick(detail, 1, 1, 3, 6));
    reveal(out, M, Z, w, o, 0.3, 0.12, PALE);
    if (detail === 3) {
      reveal(out, M, Z, w, w, 0, 0.3, PALE);
      const G = facade([0, 21.24], [1, 0]);
      flat(out, 'door', G, -0.04, 0.04, FLOOR, spring, 0.06, VOID);
      fbox(out, 'door', G, -door, door, spring - 0.25, spring + 0.1, 0, 0.2, rgb('45504c'), { bottom: true });
      for (const s of [-1, 1])
        for (const [y, Y] of [[3, 5.4], [5.8, 8.2], [8.6, 10.8]]) {
          fbox(out, 'door', G, s * 1.25 - 0.85, s * 1.25 + 0.85, y, Y, 0, 0.08, rgb('3c4844'));
          fbox(out, 'door', G, s * 1.25 - 0.45, s * 1.25 + 0.45, y + 0.4, Y - 0.4, 0.08, 0.15, rgb('46534e'));
        }
      // Imposts, and the smaller pilasters the arch springs from.
      for (const s of [-1, 1]) {
        pilaster(out, Z, s * (door + 0.42), 0.36, FLOOR, spring - 0.75, 0.34, 3);
        fbox(out, M, Z, s * (door + 0.42) - 0.55, s * (door + 0.42) + 0.55, spring - 0.75, spring - 0.1, 0, 0.55, PALE, { bottom: true });
        // Winged figures in the spandrels.
        const [x, , z] = Z.P(s * 2.35, 0, 0.3);
        figure(out, M, [x, 13.3, z], 2.1, 6, PALE, 0.2);
      }
      fbox(out, M, Z, -0.42, 0.42, 13.7, 15.6, 0, 0.75, PALE, { bottom: true });
    }
  }
  // Four giant columns on pedestals, the entablature breaking forward over them.
  for (const u of [-8.2, -4.2, 4.2, 8.2]) {
    const [x, , z] = Z.P(u, 0, 0.62);
    if (detail < 2) {
      fbox(out, M, Z, u - 0.65, u + 0.65, FLOOR, 16, 0, 1.1, PALE);
      continue;
    }
    fbox(out, M, Z, u - 1, u + 1, FLOOR, 5.5, 0, 1.55, WHITE);
    if (detail === 3) {
      fbox(out, M, Z, u - 1.12, u + 1.12, FLOOR, 3, 0, 1.68, WHITE);
      fbox(out, M, Z, u - 1.12, u + 1.12, 5.1, 5.6, 0, 1.68, PALE, { bottom: true });
      flat(out, M, Z, u - 0.6, u + 0.6, 3.4, 4.8, 1.62, GREY);
    }
    const sides = pick(detail, 4, 4, 6, 14);
    round(out, M, [x, z], detail === 3 ? [[5.6, 0.86], [5.85, 0.88], [6.05, 0.68], [10, 0.66], [14.75, 0.58]] : [[5.5, 0.66], [14.8, 0.6]], sides, PALE);
    round(out, M, [x, z], detail === 3 ? [[14.75, 0.6], [15.15, 0.86], [15.2, 0.68], [15.65, 0.98], [15.7, 0.8], [15.85, 0.95]] : [[14.8, 0.62], [15.9, 0.95]], detail === 3 ? 12 : 5, PALE);
    fbox(out, M, Z, u - 0.95, u + 0.95, 15.85, 16.1, 0, 1.6, PALE, { bottom: true });
    fbox(out, M, Z, u - 0.85, u + 0.85, 16.1, 17.5, 0, 1.35, WHITE, { bottom: true });
    fbox(out, M, Z, u - 1.15, u + 1.15, 17.5, 18.4, 0, 1.85, PALE, { bottom: true });
    if (detail === 3) {
      rib(out, M, Z, u - 0.8, u + 0.8, 5.5, 15.9, 0.16, GREY);
      flat(out, M, Z, u - 0.85, u + 0.85, 16.62, 16.7, 1.41, SHADE);
      modillions(out, Z, u - 0.95, u + 0.95, 17.5, 0.26, 1.7, 0.42, PALE);
    }
  }
  course(out, M, Z, -9.6, 9.6, 17.5, 18.4, 0.75, PALE, detail);
  if (detail > 1) course(out, M, Z, -9.6, 9.6, 16.1, 16.45, 0.2, PALE, detail);
  if (detail === 3) for (const [a, b] of [[-7, -5.4], [-3, 3], [5.4, 7]]) modillions(out, Z, a, b, 17.5, 0.26, 0.55, 0.42, PALE);
  // Between the columns: two saints one above the other on either side of the door.
  for (const s of [-1, 1]) {
    niche(out, Z, s * 6.2, 0.62, 6.1, 9.1, detail);
    niche(out, Z, s * 6.2, 0.62, 12.1, 14.4, detail);
    if (detail < 2) continue;
    course(out, M, Z, s * 6.2 - 1.3, s * 6.2 + 1.3, 10.9, 11.5, 0.35, PALE, detail);
    // The block's flanks.
    const F = s > 0 ? facade([9.6, 16.6], [0, -1]) : facade([-9.6, 16.6], [0, 1]);
    const m = s > 0 ? -1 : 1; // u runs towards the canal on the east flank, away from it on the west one
    const span = (a, b) => (m > 0 ? [a, b] : [-b, -a]);
    course(out, M, F, ...span(0, 5.6), 10.9, 11.5, 0.35, PALE, detail);
    course(out, M, F, ...span(0, 5.6), 17.5, 18.4, 0.7, PALE, detail);
    pilaster(out, F, m * 4.9, 0.55, FLOOR, 10.8, 0.22, detail);
    pilaster(out, F, m * 1.5, 0.55, FLOOR, 10.8, 0.22, detail);
    if (detail === 3) {
      ring(out, F, m * 3.2, 14.6, 0.25, 0.75, 0.12, 10, PALE, 0.12);
      modillions(out, F, ...span(0.2, 5.5), 17.5, 0.26, 0.5, 0.42, PALE);
    }
  }
  // The gable over the middle bay, the attic's balustrade and the statues.
  const T = facade([0, 23], [1, 0]);
  gableRoof(out, detail < 2 ? M : 'lead', [0, 23.1], [0, 18.6], 11.4, 18.4, 21.1, detail < 2 ? WHITE : LEAD_ROOF, { overhang: 0.1, endSlot: M, endColor: WHITE });
  pediment(out, T, 5.5, 18.36, 21.1, 0.45, detail, 0.62);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [5.7, 9.3] : [-9.3, -5.7];
    balustrade(out, Z, a, b, 18.4, 19.7, 0.35, detail);
    for (const u of [6, 9]) {
      fbox(out, M, Z, s * u - 0.45, s * u + 0.45, 18.4, 20, -0.15, 0.85, PALE);
      saint(out, Z.P(s * u, 0, 0.35), 20, 2.2, detail, { base: 0.2, wings: true, F: Z });
    }
    const [c, e] = s > 0 ? [0, 4.6] : [-4.6, 0];
    if (detail === 3) balustrade(out, s > 0 ? facade([9.25, 21.8], [0, -1]) : facade([-9.25, 17.2], [0, 1]), 0, 4.6, 18.4, 19.7, 0, detail);
    else mass(out, [s * 9.25 - 0.15, 17.2, s * 9.25 + 0.15, 21.8], 18.4, 19.7, M, PALE);
    void c;
    void e;
  }
  // The Virgin crowned between two figures on a stepped plinth.
  for (const [w, y, Y] of detail === 3 ? [[3.6, 18.4, 21.7], [3.1, 21.7, 22.2], [2.6, 22.2, 22.7], [1, 22.7, 24]] : [[3, 18.4, 22.7], [1, 22.7, 24]]) mass(out, [-w, 18.8, w, 20.4], y, Y, M, PALE);
  saint(out, [0, 0, 19.6], 24, 2.8, detail, { base: 0.1 });
  if (detail === 3) round(out, 'bronze', [0, 19.6], [[26.75, 0.2], [27.1, 0.32], [27.15, 0.1]], 7, GOLD, { capTop: true });
  for (const s of [-1, 1]) {
    saint(out, [s * 1.95, 0, 19.6], 22.7, 2.4, detail, { base: 0.5 });
    if (detail === 3) saint(out, [s * 4.6, 0, 19.8], 20.4, 2, detail, { base: 0.3, wings: true, F: Z });
  }
}

// ------------------------------------------------------------------------------------ octagon and chapels

function aisle(out, detail) {
  octagon(out, 'plaster', [[-1.2, 19.7], [16.3, 19.7]], CREAM);
  if (detail < 2) octagon(out, 'plaster', [[16.3, 19.7], [20.7, 19]], CREAM);
  else {
    octagon(out, M0, [[16.3, 19.7], [16.35, 20.2], [16.8, 20.3], [16.85, 18.9]], PALE);
    octagon(out, 'plaster', [[16.85, 18.9], [19.9, 18.9]], CREAM);
    octagon(out, M0, [[19.9, 18.9], [20, 19.3], [20.7, 19.5], [20.71, 18.3], [20.4, 18.3]], PALE);
  }
  octagon(out, 'lead', [[detail < 2 ? 20.7 : 20.4, detail < 2 ? 19 : 18.3], [21.8, 13.1]], LEAD_ROOF);
  for (const k of [1, 2, 3, 5, 6, 7]) {
    const F = side(k, 19.7);
    if (detail < 2) continue;
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [5.05, 8.16] : [-8.16, -5.05];
      const canal = (k === 1 && s < 0) || (k === 7 && s > 0);
      if (canal) {
        // By the platform: a side door under the window.
        flat(out, 'door', F, s * 6.6 - 0.75, s * 6.6 + 0.75, FLOOR, 5.1, 0.1, DOOR);
        if (detail === 3) fbox(out, M0, F, s * 6.6 - 1.05, s * 6.6 + 1.05, 5.1, 5.5, 0, 0.35, PALE, { bottom: true });
      } else {
        rib(out, M0, F, a, b, -1.2, 4.2, 0.35, WHITE);
        flat(out, M0, F, a, b, 4.2, 4.21, 0.1, PALE);
        course(out, M0, F, a, b, 4.2, 4.5, 0.42, PALE, detail);
        if (detail === 3) for (let y = 0.6; y < 4; y += 0.6) flat(out, M0, F, a, b, y, y + 0.07, 0.41, SHADE);
      }
      window_(out, F, s * 6.6, 0.75, 5.6, 8.9, detail, { bars: 3 });
      course(out, M0, F, a, b, 10.8, 11.5, 0.45, PALE, detail);
      if (detail === 3) rib(out, M0, F, s > 0 ? 7.75 : -8.16, s > 0 ? 8.16 : -7.75, 4.5, 10.8, 0.2, PALE);
    }
  }
}

function chapel(out, k, detail) {
  const rich = k === 1 || k === 7;
  const F = side(k, 22.3);
  const slot = rich ? M0 : 'plaster',
    color = rich ? WHITE : CREAM;
  const w = 5.05;
  const block = (y, Y, d, half = w) => {
    flat(out, slot, F, -half, half, y, Y, d, color);
    quad4(out, slot, F.P(-half, y, -4.4), F.P(-half, y, d), F.P(-half, Y, d), F.P(-half, Y, -4.4), color);
    quad4(out, slot, F.P(half, y, d), F.P(half, y, -4.4), F.P(half, Y, -4.4), F.P(half, Y, d), color);
  };
  block(-1.2, 16.5, 0);
  const a = F.P(0, 0, 0.35),
    b = F.P(0, 0, -4.2);
  gableRoof(out, 'lead', [a[0], a[2]], [b[0], b[2]], 10.1, 16.5, 19, LEAD_ROOF, { overhang: detail < 2 ? 0 : 0.35, endSlot: M0, endColor: WHITE, ends: [true, false] });
  const steps_ = pick(detail, 2, 2, 4, 8);
  const lunette = arch({ half: 2.85, low: 12.15, spring: 12.25, round: true }, steps_);
  pane(out, 'glass', F, lunette, 0.1, GLASS);
  if (detail < 2) {
    flat(out, M0, F, -w, w, 10.8, 11.6, 0.12, PALE);
    return;
  }
  const S = [facade([F.P(w, 0, 0)[0], F.P(w, 0, 0)[2]], [-F.normal[0], -F.normal[1]]), facade([F.P(-w, 0, 0)[0], F.P(-w, 0, 0)[2]], [F.normal[0], F.normal[1]])];
  // Cornices and plinth, returned along the flanks.
  const belts = [
    [10.8, 11.6, 0.5],
    [15.75, 16.5, 0.55],
    [-1.2, 1, 0.3],
  ];
  for (const [y, Y, d] of belts) {
    course(out, M0, F, -w - d, w + d, y, Y, d, PALE, detail);
    course(out, M0, S[0], 0, 2.6, y, Y, d, PALE, detail);
    course(out, M0, S[1], -2.6, 0, y, Y, d, PALE, detail);
  }
  const wide = arch({ half: 3.3, low: 12.15, spring: 12.25, round: true }, steps_);
  reveal(out, M0, F, wide, lunette, 0.3, 0.11, PALE);
  for (const u of [-0.95, 0.95]) rib(out, M0, F, u - 0.17, u + 0.17, 12.2, 14.75, 0.24, PALE);
  for (const s of [-1, 1]) pilaster(out, F, s * 4.5, 0.42, 11.6, 15.7, 0.18, 2);
  pediment(out, F, w, 16.5, 19, 0.6, detail, 0.55);
  const pilasters = rich ? [-4.45, -1.75, 1.75, 4.45] : [-4.45, 4.45];
  for (const u of pilasters) pilaster(out, F, u, 0.5, 1, 10.7, 0.24, detail);
  if (rich) {
    niche(out, F, 0, 0.8, 5.7, 8.7, detail);
    for (const s of [-1, 1]) niche(out, F, s * 3.1, 0.5, 5.7, 7.6, detail);
    if (detail === 3) {
      ring(out, F, 0, 3.5, 0.35, 0.95, 0.14, 12, PALE, 0.14);
      for (const s of [-1, 1]) {
        fbox(out, M0, F, s * 3.1 - 0.72, s * 3.1 + 0.72, 2.6, 4.7, 0, 0.12, PALE);
        // Swags between the capitals.
        for (const [p, q, y] of [[2.35, 3.1, 0], [3.1, 3.85, 1]]) beam(out, M0, F.P(s * p, y ? 9.6 : 10.2, 0.2), F.P(s * q, y ? 10.2 : 9.6, 0.2), 0.3, 0.3, PALE);
      }
      fbox(out, M0, F, -w, w, 5.05, 5.35, 0, 0.3, PALE, { bottom: true });
    }
  } else if (detail === 3) {
    for (const [y, Y] of [[2, 6.2], [6.8, 9.6]]) {
      bar(out, F, [-3.5, y], [3.5, y], 0, 0.16, 2, M0, PALE);
      bar(out, F, [-3.5, Y], [3.5, Y], 0, 0.16, 2, M0, PALE);
      for (const u of [-3.5, 3.5]) bar(out, F, [u, y], [u, Y], 0, 0.16, 2, M0, PALE);
    }
  }
  if (detail === 3) {
    reveal(out, M0, F, wide, wide, 0, 0.3, PALE);
    fbox(out, M0, F, -0.35, 0.35, 14.95, 15.75, 0, 0.5, PALE, { bottom: true });
    for (const s of [-1, 1]) {
      ring(out, F, s * 3.55, 14.85, 0.18, 0.48, 0.12, 8, PALE, 0.12);
      for (const [q, r] of [[S[0], -1], [S[1], 1]]) if (s > 0) pilaster(out, q, -r * 0.6, 0.45, 1, 10.7, 0.2, 2);
    }
    modillions(out, F, -w, w, 16.05, 0.24, 0.42, 0.62, PALE);
  }
  for (const [u, y] of [[-w + 0.2, 16.6], [0, 19.1], [w - 0.2, 16.6]]) saint(out, F.P(u, 0, 0.1), y, 2, detail, { base: 0.45, wings: rich && u !== 0, F });
}

// ------------------------------------------------------------------------------------ drum and scrolls

const SCROLL = { d: 17.25, y: 23.5, r: 2.15 };

function scroll(out, k, u, detail) {
  const F = side(k);
  const half = 0.72;
  // The sweep from the drum's cornice down to the curl: [distance, underside, top].
  const sweep =
    detail < 2
      ? [
          [13.1, 20.4, 28.2],
          [14.6, 20.4, 24.6],
          [16.6, 20.4, 25.2],
        ]
      : [
          [13.1, 20.4, 28.6],
          [13.6, 20.4, 26.6],
          [14.3, 20.4, 25.1],
          [15.1, 20.4, 24.5],
          [16, 20.4, 24.9],
          [17, 20.4, 25.5],
        ];
  for (let i = 0; i + 1 < sweep.length; i++) {
    const [d0, b0, t0] = sweep[i],
      [d1, b1, t1] = sweep[i + 1];
    quad4(out, M0, F.P(u + half, b1, d1), F.P(u + half, b0, d0), F.P(u + half, t0, d0), F.P(u + half, t1, d1), WHITE);
    quad4(out, M0, F.P(u - half, b0, d0), F.P(u - half, b1, d1), F.P(u - half, t1, d1), F.P(u - half, t0, d0), WHITE);
    quad4(out, M0, F.P(u - half, t1, d1), F.P(u + half, t1, d1), F.P(u + half, t0, d0), F.P(u - half, t0, d0), PALE);
  }
  // The curl, a little thicker than the sweep.
  const e = half + 0.1,
    n = pick(detail, 6, 6, 10, 18);
  const at = (i, r = SCROLL.r, s = 1) => {
    const a = ((i + 0.5) / n) * 2 * Math.PI;
    return [SCROLL.y + r * Math.sin(a), SCROLL.d + s * r * Math.cos(a)];
  };
  for (const s of [-1, 1]) fan(out, M0, Array.from({ length: n }, (_, i) => F.P(u + s * e, ...at(i, SCROLL.r, -s))), WHITE);
  for (let i = 0; i < n; i++) quad4(out, M0, F.P(u - e, ...at(i)), F.P(u + e, ...at(i)), F.P(u + e, ...at(i + 1)), F.P(u - e, ...at(i + 1)), PALE);
  if (detail < 2) return;
  fbox(out, M0, F, u - e - 0.05, u + e + 0.05, 20.3, 21.7, 15.4, 19.1, WHITE);
  for (const s of [-1, 1]) {
    const [x, , z] = F.P(u + s * e, 0, SCROLL.d);
    const C = facade([x, z], [s * F.along[1], -s * F.along[0]]);
    // `C` looks along +/- the wall: its normal is the scroll's cheek.
    if (detail === 2) {
      ring(out, C, 0, SCROLL.y, 1.15, 1.4, 0.06, 8, SHADE);
      disc(out, C, 0, SCROLL.y, 0.42, 0.07, 5, SHADE);
      continue;
    }
    for (const [r, R] of [[1.72, 2.05], [1.12, 1.45], [0.55, 0.85]]) ring(out, C, 0, SCROLL.y, r, R, 0.13, 16, PALE, 0.13);
    disc(out, C, 0, SCROLL.y, 0.26, 0.16, 8, PALE);
  }
  // The pedestal and its saint.
  fbox(out, M0, F, u - 0.62, u + 0.62, 25.1, 25.9, SCROLL.d - 0.7, SCROLL.d + 0.7, WHITE);
  if (detail === 3) fbox(out, M0, F, u - 0.78, u + 0.78, 25.9, 26.15, SCROLL.d - 0.86, SCROLL.d + 0.86, PALE, { bottom: true });
  saint(out, F.P(u, 0, SCROLL.d), detail === 3 ? 26.1 : 25.9, 2.6, detail, { base: 0 });
}

function drum(out, detail) {
  octagon(out, 'plaster', [[20.2, 13.2], [28.4, 13.2]], CREAM);
  if (detail < 2) octagon(out, M0, [[28.4, 13.2], [28.9, 14.2], [30, 14.4], [30.01, 13.9], [31.4, 13.9], [31.41, 11.4]], PALE);
  else octagon(out, M0, [[27.7, 13.2], [27.75, 13.5], [28.9, 13.5], [28.95, 14.1], [29.4, 14.2], [29.9, 14.6], [30, 14.6], [30.01, 11.4]], PALE);
  for (let k = 0; k < 8; k++) {
    const F = side(k, 13.2);
    for (const u of [-1.72, 1.72]) window_(out, F, u, 0.98, 22.3, 25.4, detail, { bars: 4 });
    if (detail > 1) {
      pilaster(out, F, 0, 0.42, 22, 27.7, 0.22, detail);
      for (const s of [-1, 1]) {
        pilaster(out, F, s * 4.15, 0.62, 24, 27.7, 0.5, detail);
        if (detail === 3) pilaster(out, F, s * 5.1, 0.3, 22, 27.7, 0.24, 2);
      }
      const B = side(k, 0);
      balustrade(out, B, -5.6, 5.6, 30, 31.4, 13.95, detail, { posts: [-5.45, -2.6, 2.6, 5.45], pitch: 0.46 });
      if (detail === 3) modillions(out, F, -5.5, 5.5, 29.4, 0.32, 1.1, 0.62, PALE);
    }
    for (const s of [-1, 1]) scroll(out, k, s * 4.15, detail);
  }
}

/** A dome's shell from its foot (radius r at y0) to radius `top` at y1, as [y, r] rings. */
function shell(r, y0, top, y1, n) {
  const end = Math.acos(top / r);
  const b = (y1 - y0) / Math.sin(end);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (end * i) / n;
    return [y0 + b * Math.sin(a), r * Math.cos(a)];
  });
}

/** Standing seams in the lead, one thin ridge along each meridian. */
function seams(out, [cx, cz], rings, n, width, height, color) {
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 2 * Math.PI,
      c = Math.cos(a),
      s = Math.sin(a);
    for (let j = 0; j + 1 < rings.length; j++) {
      const p = ([y, r], w, h) => [cx + (r + h) * c - w * s, y + h * 0.3, cz + (r + h) * s + w * c];
      const A = rings[j],
        B = rings[j + 1];
      const w0 = width * Math.max(0.45, A[1] / rings[0][1]),
        w1 = width * Math.max(0.45, B[1] / rings[0][1]);
      quad4(out, 'lead', p(A, -w0, 0), p(B, -w1, 0), p(B, 0, height), p(A, 0, height), color);
      quad4(out, 'lead', p(A, 0, height), p(B, 0, height), p(B, w1, 0), p(A, w0, 0), color);
    }
  }
}

/** The great dome seen from far off: one outline from the drum to the statue. */
function domeFar(out) {
  round(out, 'plaster', [0, 0], [[30, 12.3], [33.7, 12.3]], 10, CREAM);
  round(out, M0, [0, 0], [[33.6, 12.1], [34.4, 13]], 10, PALE);
  round(out, 'lead', [0, 0], [[34.3, 13], ...shell(12.05, 34.4, 4, 46.4, 3)], 10, LEAD);
  round(out, M0, [0, 0], [[46, 3], [47.9, 4.8], [48, 2.7], [53, 2.6], [54.2, 3.6], [54.3, 2.4]], 6, AGED);
  round(out, 'lead', [0, 0], [[54.2, 2.6], [56, 1.9], [57.4, 0]], 6, LEAD_STAIN);
  figure(out, 'bronze', [0, 57, 0], 4.3, 4, VERDIGRIS, 0.2);
}

/** The presbytery, its dome and apses from far off. */
function presbyteryFar(out) {
  mass(out, [-9.7, -33.4, 8.2, -17], -1.2, 23.6, 'plaster', CREAM);
  for (const p of APSES) {
    arc(out, 'plaster', [p.x, p.z], [[-1.2, p.r], [23.4, p.r]], p.a, p.b, 5, CREAM);
    arc(out, 'lead', [p.x, p.z], [[23.4, p.r + 0.3], [26.4, 0]], p.a, p.b, 5, LEAD_ROOF);
  }
  const c = [AXIS, -26];
  round(out, 'plaster', c, [[23.6, 7.45], [30.6, 7.45], [31.2, 7.9]], 9, CREAM);
  round(out, 'lead', c, [[31.1, 7.9], ...shell(7.55, 31.2, 1.9, 40.3, 3)], 9, LEAD);
  round(out, M0, c, [[40.1, 1.2], [40.2, 2.8], [40.9, 1.3], [44.3, 1.6], [46.6, 0.4], [49.8, 0]], 4, AGED, { rotation: Math.PI / 4 });
}

function towerFar(out, x, z) {
  const h = 2.12;
  mass(out, [x - h, z - h, x + h, z + h], -1.2, 37.4, 'plaster', CREAM);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) flat(out, 'glass', facade([x + dx * h, z + dz * h], [dz, -dx]), -1.2, 1.2, 34.3, 36.9, 0.14, SHADE);
  round(out, M0, [x, z], [[37.3, 2.9], [38.6, 3.5], [40, 1.9], [40.01, 0.8]], 4, PALE, { rotation: Math.PI / 4 });
  round(out, 'lead', [x, z], [[39.9, 1.6], [43, 1.7], [44.4, 0.4], [47.4, 0]], 5, LEAD_STAIN);
}

function greatDome(out, detail) {
  const sides = pick(detail, 12, 16, 24, 48);
  round(out, 'plaster', [0, 0], [[30, 12.3], [33.5, 12.3]], sides, CREAM);
  round(out, M0, [0, 0], detail < 2 ? [[33.3, 12.3], [33.7, 12.9], [34.4, 12.9], [34.41, 12]] : [[33.3, 12.3], [33.45, 12.6], [33.8, 12.6], [33.95, 13], [34.35, 13.05], [34.4, 12]], sides, PALE);
  const rings = shell(12.05, 34.4, 4, 46.4, pick(detail, 4, 5, 7, 10));
  if (detail < 2) round(out, 'lead', [0, 0], rings, sides, LEAD);
  else {
    round(out, 'lead', [0, 0], rings.slice(0, 2), sides, LEAD_FOOT);
    round(out, 'lead', [0, 0], rings.slice(1, -1), sides, LEAD);
    round(out, 'lead', [0, 0], rings.slice(-2), sides, LEAD_STAIN);
  }
  if (detail === 3) {
    seams(out, [0, 0], rings, 48, 0.1, 0.09, SEAM);
    for (let i = 0; i < 48; i++) {
      const F = tangent([0, 0], 12.55, (i + 0.5) * 7.5);
      fbox(out, M0, F, -0.16, 0.16, 33.5, 33.8, 0, 0.36, PALE, { bottom: true });
    }
  }
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      // Slots under small hoods, a third of the way up.
      const F = tangent([0, 0], 11, i * 45 + 22.5);
      const y = 38.6;
      fbox(out, 'lead', F, -0.34, 0.34, y - 0.3, y + 1.1, -1.4, 0.55, LEAD_ROOF);
      flat(out, 'glass', F, -0.22, 0.22, y, y + 0.95, 0.62, VOID);
    }
  // The lantern: a gallery, eight piers with scrolls and obelisks, a cornice, a small dome.
  const s = pick(detail, 8, 8, 16, 32);
  round(out, M0, [0, 0], [[46, 3.9], [46.5, 4.35], [47.1, 4.4], [47.11, 0]], s, AGED_PALE);
  if (detail < 2) {
    round(out, M0, [0, 0], [[47.1, 3.9], [48.2, 3.9], [48.21, 2.7], [53, 2.5], [53.2, 3.4], [54.2, 3.5], [54.21, 2]], 8, AGED, { rotation: 22.5 * DEG });
    for (let i = 0; i < 8 && detail; i++) {
      const F = tangent([0, 0], 2.45, i * 45);
      flat(out, 'glass', F, -0.5, 0.5, 48.6, 52.6, 0.12, VOID);
    }
  } else {
    if (detail === 3) {
      round(out, M0, [0, 0], [[47.1, 4.35], [47.3, 4.35], [47.31, 4.05]], s, AGED_PALE);
      round(out, M0, [0, 0], [[48, 4.02], [48.01, 4.4], [48.25, 4.4], [48.26, 4], [48, 4]], s, AGED_PALE);
      for (let i = 0; i < 40; i++) {
        const a = (i + 0.5) * 9 * DEG;
        lathe(out, M0, [4.2 * Math.cos(a), 4.2 * Math.sin(a)], [[47.3, 0.12, 0.12], [47.65, 0.08, 0.08], [48, 0.12, 0.12]], 4, AGED_PALE, { capTop: false });
      }
    } else round(out, M0, [0, 0], [[47.1, 4.3], [48.25, 4.3], [48.26, 3.9], [47.1, 3.9]], s, AGED_PALE);
    for (let i = 0; i < 8; i++) {
      const F = tangent([0, 0], 0, i * 45 + 22.5);
      fbox(out, M0, F, -0.42, 0.42, 47.1, 53, 1.95, 2.85, AGED);
      fbox(out, M0, F, -0.3, 0.3, 47.1, 48.9, 2.85, 3.75, AGED);
      const [x, , z] = F.P(0, 0, 3.4);
      lathe(out, M0, [x, z], detail === 3 ? [[48.9, 0.3, 0.3], [49.15, 0.36, 0.36], [49.2, 0.26, 0.26], [52.1, 0.07, 0.07], [52.2, 0.16, 0.16], [52.4, 0, 0]] : [[48.9, 0.32, 0.32], [52.3, 0, 0]], 4, AGED_PALE, { rotation: (i * 45 + 67.5) * DEG });
      if (detail === 3) {
        // The curl at the foot of the pier.
        for (const t of [-1, 1]) {
          const [p, , q] = F.P(t * 0.31, 0, 3.55);
          const C = facade([p, q], [t * F.along[1], -t * F.along[0]]);
          disc(out, C, 0, 48.5, 0.5, 0.05, 8, AGED_PALE);
        }
        fbox(out, M0, F, -0.52, 0.52, 52.2, 52.6, 1.95, 3, AGED_PALE, { bottom: true });
      }
    }
    round(out, M0, [0, 0], [[52.5, 1.9], [52.51, 2.95], [53.2, 3], [53.4, 3.5], [54.2, 3.7], [54.3, 2]], detail === 3 ? 16 : 8, AGED, { rotation: 22.5 * DEG, capBottom: true });
  }
  const cap = shell(2.55, 54.2, 0.6, 57.2, pick(detail, 2, 2, 4, 6));
  round(out, 'lead', [0, 0], cap, pick(detail, 6, 8, 12, 24), LEAD_STAIN, { capTop: true });
  if (detail === 3) seams(out, [0, 0], cap, 24, 0.06, 0.06, SEAM);
  round(out, M0, [0, 0], [[57, 0.62], [58, 0.5], [58.2, 0.62]], detail === 3 ? 8 : 4, AGED, { capTop: true });
  figure(out, 'bronze', [0, 58.2, 0], 3.1, pick(detail, 4, 4, 5, 8), VERDIGRIS, 0.2);
  if (detail === 3) {
    beam(out, 'bronze', [0.1, 60.5, 0], [0.75, 60.95, 0.3], 0.2, 0.2, VERDIGRIS);
    beam(out, 'bronze', [-0.1, 60.5, 0], [-0.65, 60, 0.35], 0.2, 0.2, VERDIGRIS);
    const F = facade([0, 0], [1, 0]);
    for (const [d, turn] of [[0.02, 1], [-0.02, -1]]) {
      const G = turn > 0 ? F : facade([0, 0], [-1, 0]);
      for (let i = 0; i < 12; i++) {
        const at = (j, r) => {
          const a = (j / 12) * 2 * Math.PI;
          return G.P(r * Math.cos(a), 61.15 + r * Math.sin(a), Math.abs(d));
        };
        quad4(out, 'bronze', at(i, 0.52), at(i, 0.62), at(i + 1, 0.62), at(i + 1, 0.52), VERDIGRIS);
      }
    }
  }
}

// ------------------------------------------------------------------------------------ presbytery

const AXIS = -0.75,
  APSES = [
    { x: 8.1, z: -26, r: 7.4, a: -105, b: 105 },
    { x: -9.6, z: -26, r: 7.4, a: 75, b: 285 },
  ];

function apse(out, { x, z, r, a, b }, detail) {
  const n = pick(detail, 7, 7, 12, 28);
  const c = [x, z];
  const body = [
    ['plaster', [[-1.2, r], [16.2, r]], CREAM],
    ['plaster', [[17, r], [22.6, r]], CREAM],
  ];
  if (detail < 2) {
    arc(out, 'plaster', c, [[-1.2, r], [23.4, r]], a, b, n, CREAM);
    arc(out, 'lead', c, [[23.4, r + 0.3], [26.4, 0]], a, b, n, LEAD_ROOF);
    arc(out, 'lead', c, [[23.4, r + 0.3], [26.4, 0]], b, a + 360, 3, LEAD_ROOF);
    for (const t of [-40, 0, 40]) flat(out, 'glass', tangent(c, r, (a + b) / 2 + t), -0.75, 0.75, 5, 12.6, 0.1, SHADE);
    return;
  }
  for (const [slot, layers, color] of body) arc(out, slot, c, layers, a, b, n, color);
  arc(out, M0, c, [[-1.2, r + 0.45], [3.7, r + 0.4], [3.75, r + 0.6], [4.2, r + 0.6], [4.4, r]], a, b, n, WHITE);
  arc(out, M0, c, [[16.1, r], [16.15, r + 0.25], [16.6, r + 0.3], [16.7, r + 0.6], [17, r + 0.6], [17.15, r]], a, b, n, PALE);
  arc(out, M0, c, [[22.5, r], [22.6, r + 0.25], [22.95, r + 0.3], [23.05, r + 0.6], [23.4, r + 0.65]], a, b, n, PALE);
  arc(out, 'lead', c, [[23.4, r + 0.65], [26.5, 0]], a, b, n, LEAD_ROOF);
  // The rest of the lead cone, which dies into the skirt of the second dome.
  arc(out, 'lead', c, [[23.4, r + 0.65], [26.5, 0]], b, a + 360, n / 2, LEAD_ROOF);
  const mid = (a + b) / 2;
  if (detail === 3)
    for (let y = 0.6; y < 3.6; y += 0.6) arc(out, M0, c, [[y, r + 0.5], [y + 0.07, r + 0.5]], a, b, n, SHADE);
  for (const t of [-40, 0, 40]) {
    const F = tangent(c, r, mid + t);
    window_(out, F, 0, 0.72, 5.2, 7.9, detail);
    window_(out, F, 0, 0.72, 10.6, 12.6, detail, { round: false, bars: 1 });
    if (detail === 3) {
      for (const [y, Y] of [[18, 21.6]])
        for (const u of [-1.5, 1.5]) rib(out, M0, F, u - 0.08, u + 0.08, y, Y, 0.14, PALE);
      flat(out, 'glass', tangent(c, r + 0.52, mid + t), -0.3, 0.3, 2.5, 2.85, 0.06, VOID);
    }
  }
  for (const t of [-60, -20, 20, 60]) {
    const F = tangent(c, r, mid + t);
    pilaster(out, F, 0, 0.45, 4.3, 16.1, 0.3, detail);
    if (detail === 3) rib(out, M0, F, -0.35, 0.35, 17.1, 22.5, 0.16, PALE);
  }
}

function presbytery(out, detail) {
  mass(out, [-9.7, -33.4, 8.2, -17], -1.2, 23.4, 'plaster', CREAM);
  if (detail > 1) for (const [F, a, b] of [[facade([0, -33.4], [-1, 0]), -8.2, 9.7]]) course(out, M0, F, a, b, 22.6, 23.4, 0.5, PALE, detail);
  extrude(out, 'lead', [[-9.7, -33.6], [8.2, -33.6], [8.2, -17], [-9.7, -17]], 23.4, 23.75, LEAD_ROOF);
  for (const p of APSES) apse(out, p, detail);
  // The second dome on its plain drum.
  const c = [AXIS, -26];
  const n = pick(detail, 10, 12, 20, 40);
  round(out, 'lead', c, [[23.7, 8.9], [25.4, 7.4]], n, LEAD_ROOF);
  round(out, 'plaster', c, [[23.7, 7.45], [30.5, 7.45]], n, CREAM);
  round(out, M0, c, detail < 2 ? [[30.4, 7.45], [30.7, 7.9], [31.2, 7.9], [31.21, 7.4]] : [[30.4, 7.45], [30.5, 7.7], [30.8, 7.75], [30.95, 8.05], [31.2, 8.05], [31.25, 7.5]], n, PALE);
  const rings = shell(7.55, 31.2, 1.9, 40.3, pick(detail, 3, 4, 6, 8));
  round(out, 'lead', c, rings.slice(0, -2), n, LEAD);
  round(out, 'lead', c, rings.slice(-3), n, detail < 2 ? LEAD_STAIN : LEAD_BROWN);
  if (detail === 3) seams(out, c, rings, 32, 0.08, 0.08, LEAD_STAIN);
  if (detail > 1)
    for (const t of [-45, 45, 135, 225]) flat(out, 'glass', tangent(c, 7.45, t), -0.6, 0.6, 26.6, 29, 0.14, VOID);
  const m = pick(detail, 4, 6, 8, 16);
  round(out, M0, c, [[40.1, 1.7], [40.15, 2.3], [40.9, 2.35], [40.91, 0]], m, AGED);
  if (detail < 2) round(out, M0, c, [[40.9, 1.2], [43.6, 1.1], [43.8, 1.7], [44.3, 1.7], [46, 0.4]], m, AGED);
  else {
    round(out, 'glass', c, [[40.9, 0.7], [43.6, 0.7]], 6, VOID);
    for (let i = 0; i < 8; i++) {
      const a = (i * 45 + 22.5) * DEG;
      column(out, [c[0] + 1.25 * Math.cos(a), c[1] + 1.25 * Math.sin(a)], 0.2, 40.9, 43.6, detail, AGED);
      if (detail === 3) lathe(out, M0, [c[0] + 1.85 * Math.cos(a), c[1] + 1.85 * Math.sin(a)], [[40.9, 0.18, 0.18], [42.4, 0, 0]], 4, AGED_PALE);
    }
    round(out, M0, c, [[43.5, 0.45], [43.51, 1.45], [43.8, 1.5], [44, 1.8], [44.3, 1.8], [44.31, 1.3]], m, AGED_PALE);
    round(out, 'lead', c, shell(1.4, 44.3, 0.35, 46.1, 4), m, LEAD_STAIN, { capTop: true });
  }
  round(out, M0, c, [[46, 0.4], [46.9, 0.35]], 4, AGED, { capTop: true });
  figure(out, 'bronze', [c[0], 46.9, c[1]], 2.9, pick(detail, 4, 4, 5, 6), AGED, 0.19);
}

function bellTower(out, x, z, detail) {
  const h = 2.12;
  const box = (g, y, Y, slot = 'plaster', color = CREAM) => mass(out, [x - h - g, z - h - g, x + h + g, z + h + g], y, Y, slot, color);
  const sides = [0, 1, 2, 3].map((i) => {
    const a = i * 90 * DEG;
    return facade([x + Math.sin(a) * h, z + Math.cos(a) * h], [Math.cos(a), -Math.sin(a)]);
  });
  box(0, -1.2, 33.5);
  if (detail < 2) {
    box(0.25, 33.4, 34, M0, PALE);
    box(-0.05, 34, 37.4, M0, WHITE);
    box(0.4, 37.4, 38.2, M0, PALE);
    if (detail) for (const F of sides) for (const u of [-0.75, 0.75]) flat(out, 'glass', F, u - 0.55, u + 0.55, 34.2, 36.9, 0.12, VOID);
    round(out, 'lead', [x, z], [[38.2, 3], [40, 1.6], [41.9, 1.6]], 4, LEAD_ROOF, { rotation: Math.PI / 4 });
    round(out, 'lead', [x, z], [[41.9, 1.8], [43.4, 1.5], [44.3, 0.4], [47.4, 0.05]], detail ? 7 : 5, LEAD_STAIN);
    return;
  }
  const collar = (y, Y, g) => {
    box(g * 0.6, y, y + (Y - y) * 0.5, M0, PALE);
    box(g, y + (Y - y) * 0.5, Y, M0, PALE);
    for (const F of sides) flat(out, M0, facade([F.P(0, 0, g)[0], F.P(0, 0, g)[2]], F.along), -h - g, h + g, y + (Y - y) * 0.5 - 0.01, y + (Y - y) * 0.5, 0, PALE);
  };
  collar(24, 24.8, 0.3);
  collar(33, 33.8, 0.45);
  box(0.05, 33.8, 34.3, M0, WHITE);
  // The belfry: corner piers, a column between two lights on every side.
  for (const s of [-1, 1]) for (const t of [-1, 1]) mass(out, [x + s * (h - 0.4) - 0.4, z + t * (h - 0.4) - 0.4, x + s * (h - 0.4) + 0.4, z + t * (h - 0.4) + 0.4], 34.3, 37.3, M0, WHITE);
  if (detail === 2) mass(out, [x - 1.3, z - 1.3, x + 1.3, z + 1.3], 34.2, 37.2, 'glass', VOID);
  else {
    // Two bells hanging in the dark of the chamber.
    round(out, 'bronze', [x - 0.6, z], [[34.9, 0.55], [35.2, 0.42], [35.8, 0.3], [36, 0.05]], 10, rgb('5d6a5c'));
    round(out, 'bronze', [x + 0.65, z + 0.2], [[35, 0.48], [35.3, 0.36], [35.8, 0.26], [36, 0.05]], 10, rgb('5d6a5c'));
    beam(out, 'bronze', [x - 1.7, 36.1, z], [x + 1.7, 36.1, z], 0.2, 0.2, VOID);
  }
  for (const F of sides) {
    for (const s of [-1, 1]) {
      const u = s * 0.72;
      const o = arch({ u, half: 0.56, low: 34.3, spring: 36.4, round: true }, pick(detail, 1, 1, 2, 4));
      pierced(out, M0, F, s > 0 ? [0, 1.35] : [-1.35, 0], [34.3, 37.3], o, detail === 3 ? -0.1 : -0.05, WHITE);
      if (detail === 3) reveal(out, M0, F, o, o, -0.1, -0.5, GREY);
      if (detail === 3) pilaster(out, F, s * 1.75, 0.3, 34.3, 37.2, 0.12, 2);
      // Sunk panels on the shaft.
      rib(out, M0, F, s * 1.55 - 0.32, s * 1.55 + 0.32, 24.8, 33, 0.14, PALE);
    }
    if (detail === 3) {
      column(out, [F.P(0, 0, 0.05)[0], F.P(0, 0, 0.05)[2]], 0.13, 34.3, 36.4, 3, PALE);
      rib(out, M0, F, -0.9, 0.9, 32.3, 33, 0.14, PALE);
    }
  }
  collar(37.3, 38.1, 0.45);
  // Curved gables on the four sides, a lead saddle between them.
  const g = h + 0.45;
  const bow = Array.from({ length: (detail === 3 ? 8 : 4) + 1 }, (_, i, l) => {
    const t = -1 + (2 * i) / (detail === 3 ? 8 : 4);
    return [t * g, 38.1 + 1.25 * (1 - t * t)];
  });
  for (const F of sides) {
    const D = 0.45;
    for (let i = 0; i + 1 < bow.length; i++) {
      const [a, y] = bow[i],
        [b, Y] = bow[i + 1];
      quad4(out, M0, F.P(a, 38.1, D), F.P(b, 38.1, D), F.P(b, Y + 0.001, D), F.P(a, y + 0.001, D), PALE);
      quad4(out, 'lead', F.P(a, y, D), F.P(b, Y, D), F.P((b * 1.1) / g, 40.1, -h + 1.1), F.P((a * 1.1) / g, 40.1, -h + 1.1), LEAD_ROOF);
      if (detail === 3) bar(out, F, [a, y + 0.1], [b, Y + 0.1], D + 0.05, 0.24, 2);
    }
  }
  const n = detail === 3 ? 20 : 9;
  round(out, 'plaster', [x, z], [[39.3, 1.55], [41.6, 1.55]], n, CREAM);
  round(out, M0, [x, z], [[41.5, 1.55], [41.6, 1.85], [41.9, 1.9], [41.95, 1.7]], n, PALE);
  const cup = [[41.9, 1.7], [42.6, 1.78], [43.3, 1.6], [43.9, 1.2], [44.35, 0.55]];
  round(out, 'lead', [x, z], cup, n, LEAD_STAIN, { capTop: true });
  if (detail === 3) seams(out, [x, z], cup, 16, 0.05, 0.05, SEAM);
  round(out, 'lead', [x, z], [[44.3, 0.35], [44.8, 0.35], [45, 0.62], [45.4, 0.55], [45.8, 0.1], [46.2, 0.06]], detail === 3 ? 8 : 5, LEAD_BROWN);
  beam(out, 'bronze', [x, 46, z], [x, 47.6, z], 0.09, 0.09, VOID);
  beam(out, 'bronze', [x - 0.42, 47, z], [x + 0.42, 47, z], 0.09, 0.09, VOID);
}

function clock(out, detail) {
  const F = facade([10.97, -34.7], [0, -1]);
  const n = detail === 3 ? 24 : 10;
  disc(out, F, 0, 29.4, 1.15, 0.2, n, CLOCK);
  if (detail < 3) return;
  ring(out, F, 0, 29.4, 1.1, 1.35, 0.26, n, PALE, 0.2);
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * DEG;
    bar(out, F, [0.85 * Math.cos(a), 29.4 + 0.85 * Math.sin(a)], [1.02 * Math.cos(a), 29.4 + 1.02 * Math.sin(a)], 0.14, 0.07, 2, 'door', DOOR);
  }
  bar(out, F, [0, 29.4], [0.45, 29.75], 0.16, 0.09, 2, 'door', DOOR);
  bar(out, F, [0, 29.4], [-0.5, 28.9], 0.16, 0.07, 2, 'door', DOOR);
}

/** A hipped roof over a rectangle, the ridge along its longer side. */
function hip(out, slot, [x0, z0, x1, z1], y, Y, color, over = 0.35) {
  const [a, b, c, d] = [x0 - over, z0 - over, x1 + over, z1 + over];
  const k = Math.min(c - a, d - b) / 2;
  const long = c - a >= d - b;
  const p = long ? [a + k, (b + d) / 2] : [(a + c) / 2, b + k],
    q = long ? [c - k, (b + d) / 2] : [(a + c) / 2, d - k];
  const P = [p[0], Y, p[1]],
    Q = [q[0], Y, q[1]];
  const A = [a, y, b],
    B = [c, y, b],
    C = [c, y, d],
    D = [a, y, d];
  const face = (points) => (points.length === 3 ? tri(out, slot, ...points, color) : quad4(out, slot, ...points, color));
  if (long) {
    face([D, C, Q, P]);
    face([B, A, P, Q]);
    face([A, D, P]);
    face([C, B, Q]);
  } else {
    face([A, D, Q, P]);
    face([C, B, P, Q]);
    face([B, A, P]);
    face([D, C, Q]);
  }
  quad4(out, slot, A, B, C, D, color);
}

function choir(out, detail) {
  mass(out, [-7.4, -44, 9.2, -33], -1.2, 21.7, 'plaster', CREAM);
  hip(out, 'lead', [-7.4, -44, 9.2, -33.4], 21.9, 24.8, LEAD_ROOF);
  mass(out, [-7.8, -48.8, 3.2, -43.6], -1.2, 18.4, 'plaster', CREAM);
  hip(out, 'lead', [-7.8, -48.8, 3.2, -43.8], 18.5, 20.6, LEAD_ROOF);
  // The sacristy front on the campo: pilasters, door, window and pediment under a tiled roof.
  mass(out, [8.8, -44, 13.9, -36.4], -1.2, 10.6, 'plaster', CREAM);
  gableRoof(out, 'tile', [14.1, -40.2], [8.9, -40.2], 7.6, 10.7, 13.5, TILE, { overhang: 0.35, endSlot: M0, endColor: WHITE, ends: [true, false] });
  if (detail < 2) return;
  const W = facade([9.2, -39], [0, -1]);
  for (const u of [-1.2, 2.6]) window_(out, W, u, 0.75, 15.2, 18.2, detail);
  course(out, M0, W, -3.2, 5, 20.4, 21.8, 0.35, PALE, detail);
  const X = facade([13.9, -40.2], [0, -1]);
  course(out, M0, X, -4.1, 4.1, 9.7, 10.6, 0.45, PALE, detail);
  rib(out, M0, X, -3.95, 3.95, -1.2, 1.1, 0.3, WHITE);
  pediment(out, X, 3.8, 10.7, 13.4, 0.55, 2, 0.01);
  for (const s of [-1, 1]) pilaster(out, X, s * 3.3, 0.42, 1.1, 9.6, 0.28, detail);
  window_(out, X, 0, 0.7, 6, 8, detail, { round: false, bars: 1 });
  flat(out, 'door', X, -0.75, 0.75, 0, 2.9, 0.32, DOOR);
  if (detail === 3) {
    for (const s of [-1, 1]) rib(out, M0, X, s * 0.95 - 0.2, s * 0.95 + 0.2, 0, 2.9, 0.42, PALE);
    fbox(out, M0, X, -1.5, 1.5, 2.9, 3.25, 0, 0.7, PALE, { bottom: true });
    for (let i = 0; i < 6; i++) {
      const t = (j) => -1.4 + (2.8 * j) / 6;
      bar(out, X, [t(i), 3.35 + 0.7 * (1 - Math.pow(t(i) / 1.4, 2))], [t(i + 1), 3.35 + 0.7 * (1 - Math.pow(t(i + 1) / 1.4, 2))], 0.45, 0.24, 3);
    }
  }
  const E = facade([-7.4, -39], [0, 1]);
  for (const u of [-2.5, 2.2]) window_(out, E, u, 0.75, 15.2, 18.2, detail);
  const N = facade([0, -48.8], [-1, 0]);
  for (const u of [-1, 5]) for (const y of [5, 9.6, 14]) window_(out, N, u, 0.55, y, y + 1.5, detail, { round: false, bars: 1 });
  const V = facade([3.2, -46.3], [0, -1]);
  for (const y of [5, 9.6, 14]) window_(out, V, 0, 0.55, y, y + 1.5, detail, { round: false, bars: 1 });
}

// ------------------------------------------------------------------------------------ levels

function skyline(out) {
  steps(out, 0);
  mass(out, [-9.6, 17, 9.6, 23], -1.2, 18.4);
  pane(out, 'door', facade([0, 23], [1, 0]), arch({ half: 2.45, low: FLOOR, spring: 11.4, round: true }, 1), 0.12, DOOR);
  gableRoof(out, M0, [0, 23.1], [0, 18.6], 11.4, 18.4, 21.1, WHITE, { overhang: 0, endSlot: M0, endColor: WHITE, ends: [true, false] });
  mass(out, [-2.8, 18.8, 2.8, 20.4], 18.4, 25, M0, PALE);
  octagon(out, 'plaster', [[-1.2, 19.7], [20.7, 19.2]], CREAM);
  octagon(out, 'lead', [[20.7, 19.2], [21.8, 13.1]], LEAD_ROOF);
  for (const k of [1, 2, 3, 5, 6, 7]) {
    const F = side(k, 22.3);
    const rich = k === 1 || k === 7;
    flat(out, rich ? M0 : 'plaster', F, -5, 5, -1.2, 16.6, 0, rich ? WHITE : CREAM);
    for (const s of [-1, 1]) {
      const a = [F.P(s * 5, -1.2, 0), F.P(s * 5, -1.2, -4), F.P(s * 5, 16.6, -4), F.P(s * 5, 16.6, 0)];
      quad4(out, 'plaster', ...(s > 0 ? a : [a[1], a[0], a[3], a[2]]), CREAM);
    }
    tri(out, M0, F.P(-5, 16.6, 0), F.P(5, 16.6, 0), F.P(0, 19.1, 0), WHITE);
    quad4(out, 'lead', F.P(5, 16.6, 0), F.P(5, 16.6, -4), F.P(0, 19.1, -4), F.P(0, 19.1, 0), LEAD_ROOF);
    quad4(out, 'lead', F.P(-5, 16.6, -4), F.P(-5, 16.6, 0), F.P(0, 19.1, 0), F.P(0, 19.1, -4), LEAD_ROOF);
    flat(out, 'glass', F, -2.6, 2.6, 12.2, 14.6, 0.12, GLASS);
  }
  octagon(out, 'plaster', [[21, 13.2], [28.4, 13.2]], CREAM);
  octagon(out, M0, [[28.3, 13], [29.2, 14.4], [31.3, 14.1], [31.31, 11.2]], PALE);
  for (let k = 0; k < 8; k++) {
    const F = side(k);
    flat(out, 'glass', F, -2.7, 2.7, 22.6, 26, 13.35, SHADE);
    for (const u of [-4.15, 4.15]) {
      for (const s of [-1, 1]) {
        const p = [F.P(u + s * 0.8, 20.6, 13.1), F.P(u + s * 0.8, 20.6, 19), F.P(u + s * 0.8, 25.4, 18.4), F.P(u + s * 0.8, 27.6, 13.1)];
        quad4(out, M0, ...(s < 0 ? p : p.slice().reverse()), WHITE);
      }
      quad4(out, M0, F.P(u - 0.8, 25.4, 18.4), F.P(u + 0.8, 25.4, 18.4), F.P(u + 0.8, 27.6, 13.1), F.P(u - 0.8, 27.6, 13.1), PALE);
      quad4(out, M0, F.P(u - 0.8, 20.6, 19), F.P(u + 0.8, 20.6, 19), F.P(u + 0.8, 25.4, 18.4), F.P(u - 0.8, 25.4, 18.4), PALE);
    }
  }
  domeFar(out);
  presbyteryFar(out);
  towerFar(out, 8.85, -34.7);
  towerFar(out, -9.85, -34.9);
  mass(out, [-7.6, -46, 9.2, -33], -1.2, 21.7, 'plaster', CREAM);
  hip(out, 'lead', [-7.6, -46, 9.2, -33.4], 21.9, 24.8, LEAD_ROOF);
  mass(out, [8.8, -44, 13.9, -36.4], -1.2, 11.6, 'plaster', CREAM);
}

function build(out, detail) {
  steps(out, detail);
  front(out, detail);
  aisle(out, detail);
  for (const k of [1, 2, 3, 5, 6, 7]) chapel(out, k, detail);
  drum(out, detail);
  greatDome(out, detail);
  presbytery(out, detail);
  bellTower(out, 8.85, -34.7, detail);
  bellTower(out, -9.85, -34.9, detail);
  clock(out, detail);
  choir(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['marble', 'plaster', 'tile', 'lead', 'bronze', 'door', 'glass'],
  });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
