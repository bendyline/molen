/**
 * HSBC Building, Hong Kong (Foster Associates, 1985): three slabs of offices side by side, 28, 41 and 35
 * storeys, hung from eight steel masts. Pairs of coat-hanger trusses two storeys deep cross the fronts at
 * five levels, with open decks behind them; white risers and glazed stairs stand outside the masts; on the
 * roof are a long round-ended deck with the bank's name and maintenance cranes on the mast heads.
 *
 * Frame (footprint.json): origin in the middle of the block, +Z north to Statue Square and the harbour, +X west,
 * Y = 0 the plaza. Bays run east-west: the north one ends at the fourth truss, the middle one at the fifth,
 * the south one at the third. Storeys are 3.9 m. Levels follow the published 178.8 m and the mapped heights of
 * the hung blocks, widths come from a frontal photograph at the scale those heights give.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.1 },
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
};

const PANEL = rgb('c9ced2'),
  JOINT = rgb('9aa1a6'),
  STEEL = rgb('bcc4c9'),
  STEEL_DARK = rgb('9da6ab'),
  GLASS = rgb('3f4f5c'),
  BLIND = rgb('8fa5ad'),
  DEEP = rgb('262f36'),
  LEDGE = rgb('868f93'),
  STAIR = rgb('7f9aa1'),
  FLIGHT = rgb('b9c5c8'),
  SOFFIT = rgb('a9aeaf'),
  DECK = rgb('8b8d8a'),
  DISC = rgb('b5b0a2'),
  DISC_RIB = rgb('9d988b'),
  CRANE = rgb('c3cacc'),
  INK = rgb('2b3038'),
  RED = rgb('c8313a'),
  WHITE = rgb('eeeeea'),
  BRONZE = rgb('5b4636'),
  FLOOR = rgb('8a9290');

const pick = (detail, ...values) => values[detail];
const LIFT = [0.3, 0.3, 0.12, 0.06];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** A repeatable scatter in 0..1 for blinds. */
const scatter = (a, b, c) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

// ------------------------------------------------------------------------------------- the frame of the building

const STOREY = 3.9,
  ZONE = 7.8, // depth of a truss
  CHORD = [40, 75.1, 106.3, 133.6, 157], // lower chords of the five trusses
  SOFFIT_Y = 12.7, // underside of the lowest offices over the open plaza
  MAST = 19.2, // middle of a mast from the axis
  TUBE = 2.4, // its two front tubes from its middle
  TIP = 32.4, // tips of the trusses
  PLANE = 1.45; // the front tubes and trusses stand this far before the glass
/** Bays: z of their glass, chord they end at, whether the riser is on the east (-X). */
const BAYS = [
  { z0: 9.4, z1: 25.4, top: 3, east: true }, // north
  { z0: -9.4, z1: 9.4, top: 4, east: false }, // middle
  { z0: -25.4, z1: -9.4, top: 2, east: true }, // south
];
const NORTH = (z) => ({ ...facade([0, z], [1, 0]), s: 1 });
const SOUTH = (z) => ({ ...facade([0, z], [-1, 0]), s: -1 });
/** Fronts that show: wall, first truss it shows, the last, and whether the ground is open below. */
const FRONTS = [
  { F: NORTH(25.4), from: 0, to: 3, east: true, low: SOFFIT_Y },
  { F: SOUTH(-25.4), from: 0, to: 2, east: true, low: SOFFIT_Y },
  { F: NORTH(9.4), from: 3, to: 4, east: false, low: CHORD[3] },
  { F: SOUTH(-9.4), from: 2, to: 4, east: false, low: CHORD[2] },
];
const flat = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const block = (out, slot, x0, x1, y0, y1, z0, z1, color, options) => abox(out, slot, [Math.min(x0, x1), y0, Math.min(z0, z1)], [Math.max(x0, x1), y1, Math.max(z0, z1)], color, options);
/** A steel member in a front plane from [u, y] to [u, y], `t` deep at its ends, `d0..d1` out from the wall. */
function member(out, F, a, b, ta, tb, d0, d1, color, detail) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const p = (q, s, t, d) => F.P(q[0] + (n[0] * s * t) / 2, q[1] + (n[1] * s * t) / 2, d);
  quad4(out, 'steel', p(a, -1, ta, d1), p(b, -1, tb, d1), p(b, 1, tb, d1), p(a, 1, ta, d1), color);
  if (detail === 0) return;
  quad4(out, 'steel', p(a, 1, ta, d1), p(b, 1, tb, d1), p(b, 1, tb, d0), p(a, 1, ta, d0), color);
  quad4(out, 'steel', p(a, -1, ta, d0), p(b, -1, tb, d0), p(b, -1, tb, d1), p(a, -1, ta, d1), STEEL_DARK);
  if (detail === 1) return;
  quad4(out, 'steel', p(b, -1, tb, d0), p(a, -1, ta, d0), p(a, 1, ta, d0), p(b, 1, tb, d0), color);
  quad4(out, 'steel', p(b, -1, tb, d1), p(b, -1, tb, d0), p(b, 1, tb, d0), p(b, 1, tb, d1), color);
  quad4(out, 'steel', p(a, -1, ta, d0), p(a, -1, ta, d1), p(a, 1, ta, d1), p(a, 1, ta, d0), color);
}
const tube = (out, F, u, d, y0, y1, r0, r1, n, color = STEEL) => {
  const p = F.P(u, 0, d);
  lathe(out, 'steel', [p[0], p[2]], [[y0, r0, r0], [y1, r1, r1]], n, color, { rotation: Math.PI / n });
};
/** Radius of the mast tubes, less with height. */
const radius = (y) => 0.78 - 0.26 * Math.min(1, Math.max(0, y / 165));

/** One coat hanger: two arms from each mast, the chord under them, plates at the joints. */
function hanger(out, F, y, d, detail, { plain = false } = {}) {
  const w = plain ? 0.4 : 0.5,
    d0 = d - w,
    d1 = d + w,
    mid = [0, y + 0.35],
    t = pick(detail, 1.9, 1.5, 1.15, 1);
  for (const s of [-1, 1]) {
    const inner = [s * (MAST - TUBE), y + ZONE - 1],
      outer = [s * (MAST + TUBE), y + ZONE - 0.9],
      tip = [s * TIP, y + 0.45];
    const ends = (a, b) => (a[0] < b[0] ? [a, b] : [b, a]);
    const put = (a, b, ta, tb, color = STEEL) => {
      const [p, q] = ends(a, b);
      member(out, F, p, q, p === a ? ta : tb, p === a ? tb : ta, d0, d1, color, detail);
    };
    if (detail < 2) {
      put(inner, mid, t, t);
      put(outer, tip, t, t);
      if (detail === 1) {
        put([s * (MAST - TUBE), y], [0, y], 0.8, 0.8);
        put([s * (MAST + TUBE), y], [s * TIP, y], 0.8, 0.8);
      }
      continue;
    }
    // Members swell into cast plates at both ends.
    const part = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    for (const [a, b] of [[inner, mid], [outer, tip]]) {
      const k = a === inner ? 0.2 : 0.3;
      put(a, part(a, b, k), 1.7, t);
      put(part(a, b, k), part(a, b, 1 - k * 0.8), t, t);
      put(part(a, b, 1 - k * 0.8), b, t, 1.8);
    }
    put([s * (MAST - TUBE), y], [0, y], 0.62, 0.62);
    put([s * (MAST + TUBE), y], [s * TIP, y], 0.62, 0.62);
  }
}
/** The front tubes of a mast with a haunched beam at every storey. */
function mast(out, F, u, y0, y1, detail) {
  const d = PLANE;
  if (detail === 0) {
    fbox(out, 'steel', F, u - 3, u + 3, y0, y1, 0, d + 0.4, mix(STEEL, GLASS, 0.3));
    return;
  }
  const n = pick(detail, 0, 4, 6, 10),
    seams = [y0, ...CHORD.flatMap((y) => [y, y + ZONE]).filter((y) => y > y0 + 1 && y < y1 - 1), y1];
  const cuts = detail === 3 ? seams : [y0, y1];
  for (const s of [-1, 1])
    for (const i of range(cuts.length - 1)) tube(out, F, u + s * TUBE, d, cuts[i], cuts[i + 1], radius(cuts[i]), radius(cuts[i + 1]), n);
  const floors = Math.round((y1 - y0) / STOREY);
  for (const i of range(floors)) {
    const y = y1 - 0.6 - i * STOREY;
    if (y < y0 + 0.5) break;
    if (detail === 1) {
      flat(out, 'steel', F, u - TUBE, u + TUBE, y - 0.75, y + 0.75, d, STEEL);
      continue;
    }
    if (detail === 2) {
      fbox(out, 'steel', F, u - TUBE, u + TUBE, y - 0.62, y + 0.62, d - 0.35, d + 0.35, STEEL, { bottom: true });
      continue;
    }
    const e = TUBE - radius(y) + 0.12,
      k = 0.75,
      ring = [[-e, -1], [-k, -0.42], [k, -0.42], [e, -1], [e, 1], [k, 0.42], [-k, 0.42], [-e, 1]];
    const P = ([a, b], q) => F.P(u + a, y + b, q);
    for (const [a, b, c, g] of [[0, 1, 6, 7], [1, 2, 5, 6], [2, 3, 4, 5]]) {
      quad4(out, 'steel', P(ring[a], d + 0.36), P(ring[b], d + 0.36), P(ring[c], d + 0.36), P(ring[g], d + 0.36), STEEL);
      quad4(out, 'steel', P(ring[g], d + 0.36), P(ring[c], d + 0.36), P(ring[c], d - 0.36), P(ring[g], d - 0.36), STEEL);
      quad4(out, 'steel', P(ring[a], d - 0.36), P(ring[b], d - 0.36), P(ring[b], d + 0.36), P(ring[a], d + 0.36), STEEL_DARK);
    }
  }
}

// ------------------------------------------------------------------------------------- walls

/** Offices: glass, a sunshade and slab edge at every storey, mullions and drawn blinds. */
function offices(out, F, u0, u1, y0, y1, detail, seed, { shade = 1.05 } = {}) {
  const n = Math.max(1, Math.round((y1 - y0) / STOREY)),
    h = (y1 - y0) / n;
  flat(out, 'glass', F, u0, u1, y0, y1, 0, detail === 0 ? mix(GLASS, LEDGE, 0.38) : detail === 1 ? mix(GLASS, BLIND, 0.18) : GLASS);
  if (detail === 0) return;
  for (const i of range(n + 1)) {
    const y = y0 + i * h;
    if (detail === 1) {
      if (i < n) flat(out, 'steel', F, u0, u1, y, y + 0.9, LIFT[1], LEDGE);
      continue;
    }
    if (i < n) flat(out, 'steel', F, u0, u1, y, y + 0.42, LIFT[detail], LEDGE);
    if (i && shade) fbox(out, 'steel', F, u0, u1, y - 0.5, y - 0.36, 0, shade, LEDGE, { bottom: true });
    if (i && shade && detail === 3) fbox(out, 'steel', F, u0, u1, y - 0.36, y - 0.12, shade - 0.14, shade, STEEL_DARK);
  }
  const m = Math.max(1, Math.round((u1 - u0) / 2.4)),
    w = (u1 - u0) / m;
  for (const i of range(n))
    for (const k of range(m)) {
      const v = scatter(i + seed, k, seed);
      if (v < (detail === 3 ? 0.72 : 0.84)) continue;
      const drop = 0.35 + 0.6 * scatter(k, i, seed + 3);
      flat(out, 'glass', F, u0 + k * w + 0.1, u0 + (k + 1) * w - 0.1, y0 + (i + 1) * h - 0.5 - (h - 1) * drop, y0 + (i + 1) * h - 0.5, LIFT[detail] * 0.6, BLIND);
    }
  if (detail === 3) for (const k of range(m - 1)) flat(out, 'steel', F, u0 + (k + 1) * w - 0.05, u0 + (k + 1) * w + 0.05, y0, y1, LIFT[3] * 1.6, STEEL_DARK);
}
/** A deck behind a truss: a dark glass wall set back, the floor and the soffit over it. */
function deck(out, F, u0, u1, y, detail, { roof = false } = {}) {
  const back = roof ? 0 : -4.6;
  if (detail < 2) {
    flat(out, 'glass', F, u0, u1, y, y + ZONE, 0, mix(DEEP, GLASS, 0.3));
    return;
  }
  flat(out, 'glass', F, u0, u1, y, y + ZONE, back, DEEP);
  if (roof) return;
  const P = F.P;
  quad4(out, 'roof', P(u0, y + 0.1, 0), P(u1, y + 0.1, 0), P(u1, y + 0.1, back), P(u0, y + 0.1, back), DECK);
  quad4(out, 'steel', P(u0, y + ZONE, back), P(u1, y + ZONE, back), P(u1, y + ZONE, 0), P(u0, y + ZONE, 0), SOFFIT);
  for (const [u, k] of [[u0, 1], [u1, -1]]) {
    const q = [P(u, y, back), P(u, y, 0), P(u, y + ZONE, 0), P(u, y + ZONE, back)];
    if (k > 0) q.reverse();
    quad4(out, 'panel', ...q, PANEL);
  }
  if (detail < 3) return;
  for (const i of range(9)) flat(out, 'steel', F, u0 + ((i + 0.5) * (u1 - u0)) / 9 - 0.08, u0 + ((i + 0.5) * (u1 - u0)) / 9 + 0.08, y, y + ZONE, back + 0.06, LEDGE);
  // Ribs of the soffit and a rail at the edge.
  for (const i of range(12)) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / 12;
    quad4(out, 'steel', P(u - 0.2, y + ZONE - 0.06, back), P(u + 0.2, y + ZONE - 0.06, back), P(u + 0.2, y + ZONE - 0.06, 0), P(u - 0.2, y + ZONE - 0.06, 0), STEEL);
  }
  fbox(out, 'steel', F, u0, u1, y + 1.05, y + 1.13, -0.16, -0.08, LEDGE, { bottom: true });
  for (const i of range(15)) fbox(out, 'steel', F, u0 + (i * (u1 - u0)) / 14 - 0.03, u0 + (i * (u1 - u0)) / 14 + 0.03, y + 0.1, y + 1.05, -0.15, -0.09, LEDGE);
}
/** Four sides of a box in plan with their facades. */
const sides = (x0, x1, z0, z1) => [
  { F: facade([x0, z1], [1, 0]), w: x1 - x0, k: 'n' },
  { F: facade([x1, z1], [0, -1]), w: z1 - z0, k: 'w' },
  { F: facade([x1, z0], [-1, 0]), w: x1 - x0, k: 's' },
  { F: facade([x0, z0], [0, 1]), w: z1 - z0, k: 'e' },
];
/** A white riser of cast panels with open joints. */
function riser(out, x0, x1, z0, z1, y0, y1, detail, { slits = false } = {}) {
  block(out, 'panel', x0, x1, y0, y1, z0, z1, PANEL, { bottom: true });
  if (detail < 2) return;
  const n = Math.round((y1 - y0) / STOREY);
  for (const { F, w } of sides(x0, x1, z0, z1)) {
    if (w < 2) continue;
    const t = detail === 3 ? 0.045 : 0.07,
      m = Math.round(w / 2.8);
    for (const i of range(n - 1)) if (detail === 3 || i % 2) flat(out, 'panel', F, 0, w, y1 - (i + 1) * STOREY - t, y1 - (i + 1) * STOREY + t, LIFT[detail], JOINT);
    for (const k of range(m - 1)) flat(out, 'panel', F, ((k + 1) * w) / m - t, ((k + 1) * w) / m + t, y0, y1, LIFT[detail], JOINT);
    if (slits && detail === 3) for (const i of range(6).filter((q) => y0 + 17.4 + q * 19.5 < y1 - 1)) flat(out, 'glass', F, w - 1.5, w - 1.1, y0 + 16 + i * 19.5, y0 + 17.4 + i * 19.5, LIFT[3] * 1.5, DEEP);
  }
}
/** A glazed stair with its flights showing through the skin. */
function stair(out, x0, x1, z0, z1, y0, y1, detail, seen) {
  block(out, 'glass', x0, x1, y0, y1, z0, z1, detail < 2 ? mix(STAIR, FLIGHT, 0.25) : STAIR, { bottom: true });
  if (detail < 2) return;
  const n = Math.floor((y1 - y0) / STOREY);
  for (const { F, w, k } of sides(x0, x1, z0, z1)) {
    if (!seen.includes(k)) continue;
    const L = LIFT[detail],
      P = F.P,
      u0 = 0.35,
      u1 = Math.min(w - 0.35, w > 8 ? 6 : w);
    for (const i of range(n)) {
      const y = y0 + i * STOREY,
        half = STOREY / 2;
      for (const j of detail === 3 ? [0, 1] : [i % 2]) {
        const h = detail === 3 ? half : STOREY,
          yy = detail === 3 ? y + j * half : y,
          [a, b] = j ? [yy + h, yy] : [yy, yy + h],
          t = detail === 3 ? 0.26 : 0.4;
        quad4(out, 'steel', P(u0, a - t, L), P(u1, b - t, L), P(u1, b + t, L), P(u0, a + t, L), FLIGHT);
      }
      if (detail === 3) flat(out, 'steel', F, 0, w, y + STOREY - 0.09, y + STOREY + 0.09, L * 1.6, STEEL_DARK);
    }
    for (const u of [0.1, w - 0.1]) flat(out, 'steel', F, u - 0.1, u + 0.1, y0, y1, L * 2.2, STEEL);
  }
}

// ------------------------------------------------------------------------------------- the three bays

function bays(out, detail) {
  for (const [b, B] of BAYS.entries()) {
    const roof = CHORD[B.top],
      s = B.east ? -1 : 1; // side of the riser
    // Risers and stairs outside the masts.
    const top = roof + 3.4;
    const [za, zb] = b === 0 ? [13.6, 25.4] : b === 2 ? [-25.4, -13.6] : [-9.4, 9.4];
    if (b === 1) riser(out, 24, 32.4, -8.6, 8.6, -2, 170, detail);
    else riser(out, s * 24, s * TIP, za, zb, detail < 2 ? -2 : 9.4, top, detail, { slits: true });
    if (b !== 1 && detail > 1) riser(out, s * 24.4, s * 29.4, b === 0 ? 13.8 : -23.6, b === 0 ? 23.6 : -13.8, -2, 9.5, detail);
    const [w0, w1, w2] = b === 1 ? [-22.3, -27.8, -32.6] : [22.3, 27.6, 32.6];
    riser(out, Math.min(w0, w1), Math.max(w0, w1), za, zb, -2, b === 1 ? 160 : top + 0.6, detail);
    if (b === 1) riser(out, w1, w0, -4.6, 4.6, 159, 172, detail);
    stair(out, Math.min(w1, w2), Math.max(w1, w2), za + 0.3, zb - 0.3, -2, b === 1 ? 161 : roof + 1.2, detail, b === 0 ? 'nw' : b === 1 ? 'nes' : 'sw');
    // Recessed glass between the towers of two bays.
    if (b !== 1) {
      const [n0, n1] = b === 0 ? [9.4, 13.6] : [-13.6, -9.4];
      for (const k of [-1, 1]) {
        const x = k * 29;
        block(out, 'glass', k * 22, x, -2, roof, n0, n1, mix(GLASS, STAIR, 0.35));
        if (detail < 2) continue;
        const F = facade([x, k > 0 ? n1 : n0], [0, -k]);
        for (const i of range(Math.floor(roof / STOREY))) fbox(out, 'steel', F, 0.1, n1 - n0 - 0.1, i * STOREY + 3.4, i * STOREY + 3.75, 0, detail === 3 ? 0.5 : 0.3, STEEL, { bottom: true });
      }
    }
    // Roof of the hung floors.
    const [x0, x1] = [-24, 24];
    quad4(out, 'roof', [x0, roof, B.z1], [x1, roof, B.z1], [x1, roof, B.z0], [x0, roof, B.z0], DECK);
    if (detail > 1) {
      // Under the lowest offices.
      quad4(out, 'steel', [x0, SOFFIT_Y, B.z0], [x1, SOFFIT_Y, B.z0], [x1, SOFFIT_Y, B.z1], [x0, SOFFIT_Y, B.z1], SOFFIT);
    }
  }
  // Service cabins stacked on the west side, each with its deep shelf.
  if (detail > 0) {
    const n = pick(detail, 0, 0, 38, 38);
    block(out, 'panel', 32.4, 33.4, 4, 160, -7.4, 7.4, detail === 1 ? mix(PANEL, DEEP, 0.4) : PANEL, { bottom: true });
    const F = facade([33.4, 7.4], [0, -1]);
    for (const i of range(n)) {
      const y = 8 + i * STOREY;
      fbox(out, 'steel', F, 0.4, 14.4, y + 3, y + 3.25, 0, 1.5, STEEL_DARK, { bottom: true });
      for (const k of range(detail === 3 ? 5 : 1)) flat(out, 'glass', F, detail === 3 ? 0.8 + k * 2.75 : 0.8, detail === 3 ? 3 + k * 2.75 : 13.8, y + 1.2, y + 2.7, LIFT[detail], DEEP);
    }
  }
}

function fronts(out, detail) {
  for (const [k, { F, from, to, east, low }] of FRONTS.entries()) {
    // u runs along +X on the north fronts and along -X on the south ones.
    const wide = (F.s > 0) === east ? [-24, 22.3] : [-22.3, 24];
    const [u0, u1] = wide;
    for (let i = from; i <= to; i++) {
      const y0 = i === 0 ? low : CHORD[i - 1] + ZONE;
      if (i > from || low === SOFFIT_Y) offices(out, F, u0, u1, y0, CHORD[i], detail, k * 7 + i);
      if (i < to) deck(out, F, u0, u1, CHORD[i], detail, { roof: i === from && low !== SOFFIT_Y });
      // The middle bay's west riser is 0.8 m narrower than the bay a side: a return closes the end of the front.
      if (!east && i > from) quad4(out, 'panel', ...[[8.6, 0], [9.4, 0], [9.4, 1], [8.6, 1]].map(([z, t]) => [24, t ? CHORD[i] : CHORD[i - 1], F.s * z])[F.s > 0 ? 'reverse' : 'slice'](), PANEL);
      hanger(out, F, CHORD[i], PLANE, detail);
      if (detail > 1 && (i === to || detail === 3)) hanger(out, F, CHORD[i], PLANE - (i === to ? 5.1 : 3.4), detail, { plain: true });
      if (detail > 0) {
        // Ties that hang the floors from the truss.
        const foot = i === 0 ? y0 : y0 - 0.9;
        const tie = (u, y, r) => (detail === 1 ? flat(out, 'steel', F, u - 0.45, u + 0.45, y, CHORD[i], PLANE, STEEL) : tube(out, F, u, PLANE, y, CHORD[i], r, r, detail === 3 ? 8 : 5));
        if (i > from || low === SOFFIT_Y) tie(0, foot, 0.32);
        for (const s of [-1, 1]) if (i > from || low === SOFFIT_Y) tie(s * TIP, i ? y0 - 3.6 : 15, 0.27);
      }
    }
    const [y0, y1] = [low === SOFFIT_Y ? -1.2 : low, CHORD[to] + ZONE];
    for (const s of [-1, 1]) {
      mast(out, F, s * MAST, y0, y1, detail);
      if (detail > 1) {
        // The back tubes show over the roofs and in the plaza.
        const n = detail === 3 ? 8 : 5;
        for (const e of [-1, 1]) {
          tube(out, F, s * MAST + e * TUBE, PLANE - 5.1, CHORD[to], y1 - 0.4, 0.5, 0.5, n);
          if (low === SOFFIT_Y) tube(out, F, s * MAST + e * TUBE, PLANE - 5.1, -1.2, SOFFIT_Y, 0.78, 0.78, n);
          fbox(out, 'steel', F, s * MAST + e * TUBE - 0.35, s * MAST + e * TUBE + 0.35, y1 - 1.6, y1 - 0.4, PLANE - 5.1, PLANE, STEEL, { bottom: true });
        }
        fbox(out, 'steel', F, s * MAST - TUBE - 0.5, s * MAST + TUBE + 0.5, y1 - 0.5, y1 - 0.1, PLANE - 5.4, PLANE + 0.4, STEEL, { bottom: true });
      }
    }
    if (detail > 1) {
      const y = CHORD[to];
      fbox(out, 'panel', F, u0, u1, y - 0.3, y + 1.1, 0, 0.25, PANEL, { bottom: true });
      quad4(out, 'panel', F.P(u1, y, 0), F.P(u0, y, 0), F.P(u0, y + 1.1, 0), F.P(u1, y + 1.1, 0), PANEL); // its side to the roof
    }
  }
}

// ------------------------------------------------------------------------------------- roof

/** Outline of a slab with round ends, long axis along X. */
const stadium = (x0, x1, r, n) => {
  const list = [];
  for (const i of range(n + 1)) list.push([x1 - r + r * Math.sin((i / n) * Math.PI), r * Math.cos((i / n) * Math.PI)]);
  for (const i of range(n + 1)) list.push([x0 + r - r * Math.sin((i / n) * Math.PI), -r * Math.cos((i / n) * Math.PI)]);
  return list;
};
function loop(out, slot, a, b, ya, yb, color) {
  const n = a.length;
  for (const i of range(n)) {
    const j = (i + 1) % n;
    quad4(out, slot, [a[i][0], ya, a[i][1]], [a[j][0], ya, a[j][1]], [b[j][0], yb, b[j][1]], [b[i][0], yb, b[i][1]], color);
  }
}
const lid = (out, slot, ring, y, color, down = false) => {
  const p = ring.filter((q, i) => Math.hypot(q[0] - ring[(i + 1) % ring.length][0], q[1] - ring[(i + 1) % ring.length][1]) > 1e-3).map(([x, z]) => [x, y, z]);
  // The outline runs from the +Z side round the +X end: clockwise seen from above is its reverse.
  fan(out, slot, down ? p.slice().reverse() : p, color);
};
const LETTERS = {
  H: [[0, 0, 0, 1], [0.72, 0, 0.72, 1], [0, 0.5, 0.72, 0.5]],
  S: [[0.68, 0.84, 0.36, 0.98], [0.36, 0.98, 0.06, 0.78], [0.06, 0.78, 0.66, 0.3], [0.66, 0.3, 0.36, 0.02], [0.36, 0.02, 0.02, 0.16]],
  B: [[0, 0, 0, 1], [0, 0.97, 0.5, 0.94], [0.5, 0.94, 0.56, 0.56], [0, 0.52, 0.56, 0.52], [0.56, 0.52, 0.68, 0.2], [0.68, 0.2, 0.46, 0.03], [0.46, 0.03, 0, 0.03]],
  C: [[0.72, 0.8, 0.42, 0.98], [0.42, 0.98, 0.06, 0.72], [0.06, 0.72, 0.06, 0.28], [0.06, 0.28, 0.42, 0.02], [0.42, 0.02, 0.72, 0.18]],
};
/** The bank's name and its red and white hexagon; `u` is the left end. */
function sign(out, F, u, y, h, d, detail) {
  const P = F.P,
    w = h * 0.82;
  if (detail < 2) flat(out, 'paint', F, u, u + w * 4, y + 0.2 * h, y + 0.8 * h, d, INK);
  else
    [...'HSBC'].forEach((letter, i) => {
      for (const [a, b, c, e] of LETTERS[letter]) {
        const p = [u + (i + a) * w, y + b * h],
          q = [u + (i + c) * w, y + e * h],
          l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          t = h * (a === c ? 0.1 : 0.066),
          n = [(-(q[1] - p[1]) / l) * t, ((q[0] - p[0]) / l) * t];
        quad4(out, 'paint', P(p[0] - n[0], p[1] - n[1], d), P(q[0] - n[0], q[1] - n[1], d), P(q[0] + n[0], q[1] + n[1], d), P(p[0] + n[0], p[1] + n[1], d), INK);
      }
    });
  const x = u + w * 4.25,
    c = [x + h, y + h / 2];
  const tri3 = (a, b, e, color, dd) => fan(out, 'paint', [P(...a, dd), P(...b, dd), P(...e, dd)], color);
  flat(out, 'paint', F, x + h * 0.5, x + h * 1.5, y, y + h, d, WHITE);
  tri3([x, y + h / 2], [x + h * 0.5, y], [x + h * 0.5, y + h], RED, d);
  tri3([x + h * 1.5, y], [x + h * 2, y + h / 2], [x + h * 1.5, y + h], RED, d);
  tri3([x + h * 0.5, y], [x + h * 1.5, y], c, RED, d + 0.06);
  tri3([x + h * 1.5, y + h], [x + h * 0.5, y + h], c, RED, d + 0.06);
}
/** A maintenance crane on a mast head, its jib toward `a` (radians from +X to +Z). */
function crane(out, x, y, z, a, detail, { size = 1 } = {}) {
  const c = Math.cos(a),
    s = Math.sin(a),
    F = facade([x, z], [c, s]),
    k = size;
  if (detail < 2) {
    fbox(out, 'steel', F, -2.5 * k, 2.5 * k, y, y + 5.5 * k, -1.5 * k, 1.5 * k, CRANE);
    fbox(out, 'steel', F, 0, 14.5 * k, y + 5.6 * k, y + 7.2 * k, -0.7 * k, 0.7 * k, CRANE, { bottom: true });
    return;
  }
  const n = detail === 3 ? 12 : 6;
  lathe(out, 'steel', [x, z], [[y - 0.2, 0.9 * k, 0.9 * k], [y + 1.6 * k, 0.9 * k, 0.9 * k], [y + 2.1 * k, 1.9 * k, 1.9 * k], [y + 2.6 * k, 1.9 * k, 1.9 * k]], n, STEEL_DARK);
  fbox(out, 'steel', F, -2.4 * k, 2.6 * k, y + 2.6 * k, y + 5.6 * k, -1.5 * k, 1.5 * k, CRANE, { bottom: true });
  fbox(out, 'steel', F, -3.6 * k, 14.5 * k, y + 5.6 * k, y + 6.6 * k, -0.65 * k, 0.65 * k, CRANE, { bottom: true });
  fbox(out, 'steel', F, 12.6 * k, 14.7 * k, y + 5.2 * k, y + 7 * k, -0.8 * k, 0.8 * k, CRANE, { bottom: true });
  fbox(out, 'steel', F, -6 * k, -2.4 * k, y + 3.6 * k, y + 4.1 * k, -0.25 * k, 0.25 * k, CRANE, { bottom: true });
  fbox(out, 'steel', F, -6.2 * k, -5.6 * k, y + 2.4 * k, y + 5 * k, -1 * k, 1 * k, CRANE, { bottom: true });
  if (detail < 3) return;
  for (const i of range(9)) for (const e of [-1, 1]) flat(out, 'steel', e > 0 ? F : facade([x, z], [-c, -s]), e > 0 ? 3 + i * 1.05 : -3.5 - i * 1.05, e > 0 ? 3.5 + i * 1.05 : -3 - i * 1.05, y + 5.75 * k, y + 6.45 * k, 0.69 * k, LEDGE);
  fbox(out, 'steel', F, -2.6 * k, 2.8 * k, y + 3.7 * k, y + 3.78 * k, -1.9 * k, 1.9 * k, STEEL_DARK, { bottom: true });
}

const DISC_X = [-4.5, 35.5],
  DISC_R = 9;
function crown(out, detail) {
  const roof = CHORD[4],
    n = pick(detail, 3, 5, 9, 18);
  // The round-ended glass house under the deck.
  const drum = stadium(-0.5, 27, 6.6, n);
  loop(out, 'glass', drum, drum, roof, 173.4, detail < 2 ? mix(GLASS, STEEL, 0.25) : GLASS);
  if (detail > 1)
    for (const i of range(4)) {
      const wide = stadium(-0.8, 27.3, 6.9, n),
        y = roof + 3.6 + i * STOREY;
      loop(out, 'steel', wide, wide, y, y + 0.35, STEEL);
      const p = drum.length;
      if (detail === 3) for (const j of range(p)) {
        const [a, b] = [drum[j], drum[(j + 1) % p]],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.01) continue;
        const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
          m = Math.max(1, Math.round(L / 1.9));
        for (const q of range(m)) flat(out, 'steel', F, (q * L) / m, (q * L) / m + 0.1, y - 3.25, y, LIFT[3], STEEL);
      }
    }
  // The deck itself: a deep ribbed rim round an open floor.
  const outer = stadium(DISC_X[0], DISC_X[1], DISC_R, n),
    inner = stadium(DISC_X[0] + 0.5, DISC_X[1] - 0.5, DISC_R - 0.5, n),
    [y0, y1] = [173.3, 178.3];
  loop(out, 'panel', outer, outer, y0, y1, DISC);
  lid(out, 'steel', outer, y0, STEEL_DARK, true);
  if (detail < 2) lid(out, 'roof', outer, y1, DECK);
  else {
    loop(out, 'panel', outer, inner, y1, y1, DISC);
    loop(out, 'panel', inner.slice().reverse(), inner.slice().reverse(), y1 - 1.5, y1, DISC_RIB);
    lid(out, 'roof', inner, y1 - 1.5, DECK);
    const p = outer.length;
    for (const j of range(p)) {
      const [a, b] = [outer[j], outer[(j + 1) % p]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.01) continue;
      const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
        m = Math.max(1, Math.round(L / (detail === 3 ? 0.8 : 1.6)));
      for (const q of range(m)) flat(out, 'panel', F, ((q + 0.32) * L) / m, ((q + 0.68) * L) / m, y0 + 0.3, y1 - 0.3, LIFT[detail], DISC_RIB);
      for (const y of [y0, y1 - 0.35]) flat(out, 'panel', F, 0, L, y, y + 0.35, LIFT[detail] * 2, DISC);
    }
  }
  sign(out, NORTH(DISC_R), 7.2, 173.9, 3.9, detail < 2 ? 0.45 : 0.3, detail);
  sign(out, SOUTH(-DISC_R), -20.5, 173.9, 3.9, detail < 2 ? 0.45 : 0.3, detail);
  // Plant on the deck: a white cabin on a platform at the east end, tanks and a dish.
  block(out, 'panel', 0.5, 8.5, 178.4, 182.6, -3.4, 3.2, PANEL);
  if (detail > 1) {
    block(out, 'steel', -1.2, 10, 177.6, 178.2, -5, 5, STEEL, { bottom: true });
    block(out, 'panel', 1.4, 4, 182.6, 183.6, -2.4, 0.6, STEEL);
    for (const i of range(5)) lathe(out, 'steel', [14 + i * 2.1, -4.4], [[176.8, 0.7, 0.7], [178.9, 0.7, 0.7]], detail === 3 ? 10 : 6, LEDGE);
    block(out, 'steel', 13, 22, 176.8, 178.2, 1.2, 4.6, SOFFIT);
    block(out, 'steel', 25, 29, 176.8, 178.6, -2, 2.4, STEEL_DARK);
    // The dish by the sign.
    const c = [17.5, 180.4, 5.4],
      m = detail === 3 ? 16 : 8,
      at = (r, h, i) => {
        const t = (i / m) * Math.PI * 2,
          [a, b] = [r * Math.cos(t), r * Math.sin(t)];
        return [c[0] + a, c[1] + b * 0.7 - h * 0.7, c[2] - b * 0.7 - h * 0.7 + 1];
      };
    for (const i of range(m)) {
      quad4(out, 'steel', at(2, 0, i), at(2, 0, i + 1), at(0.6, 0.9, i + 1), at(0.6, 0.9, i), STEEL);
      quad4(out, 'steel', at(0.6, 0.95, i), at(0.6, 0.95, i + 1), at(2, 0.05, i + 1), at(2, 0.05, i), LEDGE);
    }
    fan(out, 'steel', range(m).map((i) => at(0.6, 0.9, i)), STEEL);
    block(out, 'steel', 17.2, 17.8, 176.8, 179.6, 4.9, 5.5, LEDGE);
  }
  // Props that carry the deck out over the masts.
  if (detail > 1)
    for (const s of [1, -1]) {
      const F = s > 0 ? NORTH(8.4) : SOUTH(-8.4);
      for (const [a, b] of [[3, -1.5], [3, 9], [19.2, 13.5], [19.2, 24.5], [30, 24.5], [30, 33]]) {
        const [p, q] = [[s * a, roof + (a === 19.2 ? 8 : 2)], [s * b, 173.4]];
        const [e, f] = p[0] < q[0] ? [p, q] : [q, p];
        member(out, F, e, f, 0.7, 0.7, -0.7, 0, STEEL, detail);
      }
    }
  // Cranes on the mast heads; the two high ones point their jibs east.
  crane(out, -MAST, roof + ZONE, 8.3, Math.PI - 0.06, detail);
  crane(out, -MAST, roof + ZONE, -8.3, Math.PI + 0.1, detail);
  crane(out, MAST, CHORD[3] + ZONE, 24.3, 0.05, detail, { size: 0.92 });
  crane(out, MAST, CHORD[2] + ZONE, -24.3, 0.6, detail, { size: 0.92 });
  if (detail > 1) crane(out, MAST, roof + ZONE, -8.3, 2.7, detail, { size: 0.6 });
}

// ------------------------------------------------------------------------------------- the plaza

/** The open ground floor: stone paving, glass ends, the glass belly of the hall above and its escalators. */
function plaza(out, detail) {
  if (detail < 2) {
    block(out, 'glass', -22, 22, -2, SOFFIT_Y, -22, 22, mix(DEEP, GLASS, 0.4));
    return;
  }
  block(out, 'paving', -24, 24, -2, 0.06, -25, 25, FLOOR, { bottom: false });
  for (const s of [1, -1]) {
    // Clear glass over the way through, with fins; the middle stays open below.
    const F = s > 0 ? NORTH(20.4) : SOUTH(-20.4);
    flat(out, 'glass', F, -16, 16, 4.2, SOFFIT_Y, 0, mix(GLASS, STAIR, 0.35));
    flat(out, 'glass', facade([0, s * 20.3], [-s, 0]), -16, 16, 4.2, SOFFIT_Y, 0, mix(GLASS, STAIR, 0.35));
    for (const i of range(detail === 3 ? 21 : 9)) {
      const u = -16 + (i * 32) / (detail === 3 ? 20 : 8);
      fbox(out, 'steel', F, u - 0.06, u + 0.06, i % 5 && detail === 3 ? 4.2 : 0, SOFFIT_Y, 0, 0.45, STEEL_DARK);
    }
    // The name over the entrance.
    if (detail === 3) {
      flat(out, 'paint', F, -5.4, 5.4, 8.7, 10.2, 0.5, WHITE);
      sign(out, F, -3.4, 8.95, 1, 0.55, 3);
    }
  }
  for (const x of [-10.5, 10.5]) lion(out, x, 27.6, detail);
  // Glass halls at both sides.
  for (const s of [-1, 1]) {
    block(out, 'glass', s * 16, s * 24, -1, SOFFIT_Y, -20.4, 20.4, mix(GLASS, DEEP, 0.3));
    if (detail < 3) continue;
    const F = s < 0 ? facade([-16, 0], [0, -1]) : facade([16, 0], [0, 1]);
    for (const i of range(17)) flat(out, 'steel', F, -20 + i * 2.5 - 0.06, -20 + i * 2.5 + 0.06, 0, SOFFIT_Y, LIFT[3], STEEL_DARK);
    flat(out, 'steel', F, -20.4, 20.4, 3.3, 3.5, LIFT[3] * 1.7, STEEL_DARK);
  }
  // The belly: a glass sheet that sags over the plaza.
  const n = detail === 3 ? 12 : 6,
    y = (x) => 9.9 + 2.7 * Math.pow(x / 13, 2);
  for (const i of range(n)) {
    const a = -13 + (i * 26) / n,
      b = a + 26 / n;
    quad4(out, 'glass', [a, y(a), -15], [b, y(b), -15], [b, y(b), 15], [a, y(a), 15], mix(GLASS, STAIR, 0.5));
    if (detail === 3) {
      quad4(out, 'steel', [a - 0.1, y(a) - 0.12, -15], [a + 0.1, y(a) - 0.12, -15], [a + 0.1, y(a) - 0.12, 15], [a - 0.1, y(a) - 0.12, 15], STEEL);
      for (const k of range(11)) quad4(out, 'steel', [a, y(a) - 0.08, -15 + k * 3 - 0.08], [b, y(b) - 0.08, -15 + k * 3 - 0.08], [b, y(b) - 0.08, -15 + k * 3 + 0.08], [a, y(a) - 0.08, -15 + k * 3 + 0.08], STEEL);
    }
  }
  for (const s of [-1, 1]) {
    const F = s > 0 ? NORTH(15) : SOUTH(-15);
    for (const i of range(n)) {
      const a = -13 + (i * 26) / n,
        b = a + 26 / n;
      quad4(out, 'steel', F.P(a, y(a), 0), F.P(b, y(b), 0), F.P(b, SOFFIT_Y, 0), F.P(a, SOFFIT_Y, 0), SOFFIT);
    }
  }
  // Two escalators, set askew, climb through it.
  for (const [x, z, a] of [[-5, 9, -2.05], [6, 6, -2.05]]) {
    const F = facade([x, z], [Math.cos(a), Math.sin(a)]),
      p = (u, v, d) => F.P(u, v, d),
      run = 14,
      up = 11;
    for (const [d, e] of [[-0.9, 0.9]]) {
      quad4(out, 'paint', p(0, 0, e), p(run, up, e), p(run, up + 1.3, e), p(-0.4, 1.3, e), INK);
      quad4(out, 'paint', p(run, up, d), p(0, 0, d), p(-0.4, 1.3, d), p(run, up + 1.3, d), INK);
      quad4(out, 'paint', p(-0.4, 1.3, e), p(run, up + 1.3, e), p(run, up + 1.3, d), p(-0.4, 1.3, d), LEDGE);
      quad4(out, 'paint', p(0, 0, d), p(run, up, d), p(run, up, e), p(0, 0, e), STEEL_DARK);
      quad4(out, 'paint', p(0, 0, d), p(0, 0, e), p(-0.4, 1.3, e), p(-0.4, 1.3, d), LEDGE);
    }
  }
}

/** One of the bronze lions on its granite plinth, looking the way +Z does. */
function lion(out, x, z, detail) {
  block(out, 'paving', x - 1, x + 1, -1, 1.15, z - 2, z + 2, SOFFIT);
  block(out, 'paint', x - 0.75, x + 0.75, 1.15, 1.3, z - 1.75, z + 1.75, BRONZE);
  if (detail < 3) {
    block(out, 'paint', x - 0.55, x + 0.55, 1.3, 2.2, z - 1.5, z + 0.7, BRONZE);
    block(out, 'paint', x - 0.55, x + 0.55, 1.6, 2.9, z + 0.4, z + 1.4, BRONZE);
    return;
  }
  // Rings along the body, haunch to chest, and the mane and muzzle over the forelegs.
  const hull = (rows, n) => {
    const at = ([q, y, w, h], i) => {
      const t = (i / n) * Math.PI * 2;
      return [x + w * Math.cos(t), Math.max(1.3, y + h * Math.sin(t)), z + q];
    };
    for (const j of range(rows.length - 1)) for (const i of range(n)) quad4(out, 'paint', at(rows[j], i), at(rows[j], i + 1), at(rows[j + 1], i + 1), at(rows[j + 1], i), BRONZE);
  };
  hull([[-1.62, 1.7, 0.1, 0.1], [-1.5, 1.75, 0.5, 0.42], [-1.05, 1.8, 0.68, 0.55], [-0.3, 1.82, 0.5, 0.5], [0.4, 1.95, 0.52, 0.62], [0.9, 2, 0.4, 0.5], [1.05, 2, 0.1, 0.1]], 10);
  hull([[0.35, 2.45, 0.12, 0.12], [0.5, 2.45, 0.55, 0.62], [0.85, 2.42, 0.64, 0.72], [1.1, 2.42, 0.48, 0.54], [1.2, 2.4, 0.32, 0.34], [1.5, 2.28, 0.22, 0.2], [1.56, 2.26, 0.05, 0.05]], 12);
  for (const s of [-1, 1]) {
    block(out, 'paint', x + s * 0.28, x + s * 0.58, 1.3, 1.62, z + 0.5, z + 1.7, BRONZE);
    block(out, 'paint', x + s * 0.45, x + s * 0.8, 1.3, 1.72, z - 1.3, z - 0.35, BRONZE);
    block(out, 'paint', x + s * 0.36, x + s * 0.5, 2.9, 3.14, z + 0.62, z + 0.74, BRONZE);
  }
}

/** The mirrors of the sunscoop hang in a long casing on the south front. */
function sunscoop(out, detail) {
  const F = SOUTH(-25.4),
    y = 48.6,
    sec = detail < 2 ? [[0.4, y], [6.4, y + 0.8], [6.4, y + 4.6], [0.4, y + 4.6]] : [[0.4, y], [4.4, y], [5.9, y + 0.6], [6.7, y + 1.8], [6.7, y + 4.6], [0.4, y + 4.6]],
    w = 21.8;
  for (const i of range(sec.length)) {
    const [a, b] = [sec[i], sec[(i + 1) % sec.length]];
    quad4(out, 'panel', F.P(-w, a[1], a[0]), F.P(w, a[1], a[0]), F.P(w, b[1], b[0]), F.P(-w, b[1], b[0]), mix(PANEL, STEEL_DARK, 0.4));
  }
  fan(out, 'panel', sec.map(([d, v]) => F.P(w, v, d)).reverse(), mix(PANEL, STEEL_DARK, 0.4));
  fan(out, 'panel', sec.map(([d, v]) => F.P(-w, v, d)), mix(PANEL, STEEL_DARK, 0.4));
  if (detail === 3) for (const i of range(9)) flat(out, 'panel', F, -w + ((i + 1) * 2 * w) / 10 - 0.05, -w + ((i + 1) * 2 * w) / 10 + 0.05, y + 1.8, y + 4.6, 6.76, JOINT);
}

function build(out, detail) {
  plaza(out, detail);
  bays(out, detail);
  fronts(out, detail);
  if (detail > 0) sunscoop(out, detail);
  crown(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['paving', 'roof', 'glass', 'panel', 'steel', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
