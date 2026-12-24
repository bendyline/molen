/**
 * Rashtrapati Bhavan, New Delhi: Edwin Lutyens' Viceroy's House (1912-1929), now the residence of the
 * President of India. An H-shaped palace of cream sandstone on a red sandstone base under one long
 * chajja, with the twelve-columned portico over its flight of steps, pavilions and loggias on either
 * side, wings round the red gravel court, stone bowls on stepped piers, and in the middle the drum with
 * its corner turrets, the Sanchi-like balustrade and the copper dome; and, 210 m in front of it, the
 * Jaipur Column with its bronze lotus and glass star.
 *
 * Frame (footprint.json): the origin is on the axis of the palace, +Z runs down it east to the Jaipur
 * Column and Kartavya Path, +X is north. OUTLINE is the mapped roof edge, taken as the edge of the
 * chajja; the walls stand 2.2 m inside it. The map draws the dome 7 m south of the axis on which the
 * wings, the column and the gardens agree (it was traced from a leaning satellite picture), so the
 * dome stands on the axis here. Heights are read from two square photographs of the east front scaled
 * by the mapped drum: roof 16.2 m, dome 45.4 m, flagstaff 54.5 m. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  cream: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.9 },
  red: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8, metallic: 0.04 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const CREAM = rgb('e3cda6'),
  PALE = rgb('ecdab9'),
  SHADE = rgb('cdb48c'),
  ROOF = rgb('cfc3ab'),
  RED = rgb('bd745d'),
  ROSE = rgb('c88a74'),
  DEEP = rgb('97503e'),
  GRAVEL = rgb('b96f49'),
  COPPER = rgb('74807a'),
  BRONZE = rgb('4c5c55'),
  DARK = rgb('3b3633'),
  GLASS = rgb('4a4a48'),
  WHITE = rgb('e9e6dc');

/** The mapped roof edge: the edge of the chajja, with the portico's set back between its pavilions. */
const OUTLINE = [
  [-97, -96.6], [-63.3, -96.6], [-63.3, -65.5], [61.3, -65.5], [61.3, -93.5], [96.5, -93.5], [96.5, -31.3],
  [101.5, -31.3], [101.5, 9.4], [96.6, 9.4], [96.6, 73.5], [73.9, 73.5], [73.9, 25.5], [14.7, 25.5], [14.7, 22.6],
  [-14.7, 22.6], [-14.7, 25.5], [-73.4, 25.5], [-73.4, 65.3], [-96.3, 65.3], [-96.3, 7.7], [-63.7, 7.7],
  [-63.7, 14.2], [-36, 14.2], [-36, -46.1], [-65.8, -46.1], [-65.8, -39.7], [-97, -39.7],
];
const COURTS = [
  [[-15.9, -46], [12.1, -46], [12.1, -37], [-15.9, -37]],
  [[38.3, -34.8], [44, -38.7], [52, -43], [59, -41], [65, -36.5], [68, -35.5], [67.5, 15], [38, 15]],
  [[71.8, -80], [80.9, -80], [80.9, -68], [71.8, -68]],
  [[71.7, -62], [80.7, -62], [80.7, -50.3], [71.7, -50.3]],
  [[77.3, -18.7], [89.3, -18.7], [89.3, -3], [77.3, -3]],
  [[81.3, 1.4], [89.6, 1.4], [89.6, 11.6], [81.3, 11.6]],
];
const FLOOR = 3.6,
  SILL = 5.9,
  HEAD = 12.3,
  EAVE = 12.6,
  ROOFTOP = 16.2;
const pick = (detail, ...values) => values[detail];

/** An axis-aligned ring moved d metres out (in when negative). */
function offset(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = wallFace(r.at(i - 1), p).normal,
      b = wallFace(p, r[(i + 1) % r.length]).normal;
    return [p[0] + (a[0] + b[0]) * d, p[1] + (a[1] + b[1]) * d];
  });
}
const EDGE = outwardRing(OUTLINE);
const WALL = offset(OUTLINE, -2.2);
/** The wall of the palace that faces `side` ('e' +Z, 'w' -Z, 'n' +X, 's' -X) at a coordinate, as a facade in world coordinates. */
function side(face, at, near) {
  const n = { e: [0, 1], w: [0, -1], n: [1, 0], s: [-1, 0] }[face];
  for (let i = 0; i < WALL.length; i++) {
    const a = WALL[i],
      b = WALL[(i + 1) % WALL.length],
      F = wallFace(a, b);
    if (Math.abs(F.normal[0] - n[0]) + Math.abs(F.normal[1] - n[1]) > 0.1) continue;
    const k = n[0] ? 1 : 0;
    if (Math.abs(a[1 - k] - near) > 2.6 || Math.min(a[k], b[k]) > at || Math.max(a[k], b[k]) < at) continue;
    return { F, i, u: (v) => Math.abs(v - a[k]) };
  }
  throw new Error(`no wall ${face} ${at} ${near}`);
}

/**
 * The storey between the sill and the chajja as a list per wall: loggias [from, to, columns] and pairs
 * of columns in antis are cut into the wall, the rest stands on it. Positions are world coordinates.
 */
const LOGGIAS = [
  { face: 'e', near: 23.3, from: 35.9, to: 63.6, columns: 12 },
  { face: 'e', near: 23.3, from: -35.9, to: -60.4, columns: 10 },
  { face: 's', near: 76.1, from: 29.5, to: 44.7, columns: 6 },
  { face: 'n', near: -75.6, from: 29.5, to: 44.7, columns: 6 },
  { face: 's', near: -33.8, from: -34, to: 2, columns: 12 },
  { face: 'e', near: 23.3, from: 24.1, to: 28.7, columns: 2 },
  { face: 'e', near: 23.3, from: -24.1, to: -28.7, columns: 2 },
  { face: 's', near: 76.1, from: 56, to: 60.8, columns: 2 },
  { face: 'n', near: -75.6, from: 52.5, to: 57.3, columns: 2 },
  { face: 'e', near: 71.3, from: 82.9, to: 87.7, columns: 2 },
  { face: 'e', near: 63.1, from: -87.2, to: -82.4, columns: 2 },
  { face: 'w', near: -91.3, from: 76.5, to: 81.3, columns: 2 },
  { face: 'w', near: -94.4, from: -82.5, to: -77.7, columns: 2 },
  { face: 'n', near: 99.3, from: -20, to: -2, columns: 7 },
];

function mainRing(holes) {
  const cuts = new Map();
  for (const l of holes) {
    const s = side(l.face, (l.from + l.to) / 2, l.near);
    const u = [s.u(l.from), s.u(l.to)].sort((a, b) => a - b);
    cuts.set(s.i, [...(cuts.get(s.i) ?? []), { u, depth: l.columns > 2 ? 4 : 2.4 }]);
  }
  const ring = [];
  for (let i = 0; i < WALL.length; i++) {
    ring.push(WALL[i]);
    const F = wallFace(WALL[i], WALL[(i + 1) % WALL.length]);
    for (const c of (cuts.get(i) ?? []).sort((a, b) => a.u[0] - b.u[0]))
      for (const [u, d] of [[c.u[0], 0], [c.u[0], -c.depth], [c.u[1], -c.depth], [c.u[1], 0]]) {
        const p = F.P(u, 0, d);
        ring.push([p[0], p[2]]);
      }
  }
  return ring;
}
/** The portico: cut between the pavilions back to the hall wall at z = 12. */
const PORTICO = 12;
const withPortico = (ring) => {
  const i = ring.findIndex((p) => Math.abs(p[1] - 20.4) < 0.1 && p[0] < 0);
  const j = ring.findIndex((p) => Math.abs(p[1] - 20.4) < 0.1 && p[0] > 0);
  return ring.map((p, k) => (k === i || k === j ? [p[0], PORTICO] : p));
};

/** A ledge round a ring: top slope, edge and underside. `from` is the ring it grows out of. */
function ledge(out, slot, from, to, y0, y1, y2, color, sides) {
  for (let i = 0; i < from.length; i++) {
    if (sides && !sides(i)) continue;
    const j = (i + 1) % from.length,
      a = from[i],
      b = from[j],
      c = to[i],
      d = to[j];
    quad4(out, slot, [c[0], y0, c[1]], [d[0], y0, d[1]], [d[0], y1, d[1]], [c[0], y1, c[1]], color);
    quad4(out, slot, [c[0], y1, c[1]], [d[0], y1, d[1]], [b[0], y2, b[1]], [a[0], y2, a[1]], color);
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [d[0], y0, d[1]], [c[0], y0, c[1]], DEEP);
  }
}

/** One of the palace's own order: a smooth tapering shaft with a flat bell capital. */
function column(out, F, u, d, y0, y1, r, detail) {
  const [x, , z] = F.P(u, 0, d);
  if (detail < 2) return fbox(out, 'cream', F, u - r * 0.9, u + r * 0.9, y0, y1, d - r * 0.9, d + r * 0.9, PALE);
  if (detail === 2) return lathe(out, 'cream', [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], 6, PALE, { capTop: false, capBottom: false });
  lathe(out, 'cream', [x, z], [[y0, r * 1.3, r * 1.3], [y0 + 0.3, r * 1.3, r * 1.3], [y0 + 0.42, r, r], [y1 - 0.75, r * 0.86, r * 0.86], [y1 - 0.4, r * 1.12, r * 1.12], [y1, r * 1.12, r * 1.12]], 10, PALE, { capTop: false, capBottom: false });
}

/** Two arcs of light and shade: a flat dark or stone panel with an optional arched head and surround. */
function panel(out, s, at, w, y0, h, detail, { head = 'flat', color = GLASS, slot = 'dark', frame = 0.2, transoms = 0, sill = true } = {}) {
  const u = s.u(at);
  if (detail < 3) {
    if (head === 'flat') return quad4(out, slot, s.F.P(u - w / 2, y0, 0.06), s.F.P(u + w / 2, y0, 0.06), s.F.P(u + w / 2, y0 + h, 0.06), s.F.P(u - w / 2, y0 + h, 0.06), color);
    const k = y0 + h - w * 0.5;
    return fan(out, slot, [[-0.5, y0], [0.5, y0], [0.5, k], [0.27, k + w * 0.42], [0, y0 + h], [-0.27, k + w * 0.42], [-0.5, k]].map(([a, y]) => s.F.P(u + a * w, y, 0.06)), color);
  }
  opening(out, s.F, u, y0, w, h, { head, glassSlot: slot, glass: color, frameSlot: 'cream', frame: PALE, frameWidth: frame, frameDepth: 0.14, sill, transoms, mullionColor: SHADE, d: 0.05 });
}
const niche = (out, s, at, detail) => panel(out, s, at, 2, 6.2, 3.7, detail, { head: 'round', color: SHADE, slot: 'cream', frame: 0.12 });
const arch = (out, s, at, detail) => panel(out, s, at, 2.9, 6.2, 5.6, detail, { head: 'round', transoms: 2 });
const window = (out, s, at, detail) => {
  panel(out, s, at, 1.5, 6.7, 3.7, detail, { transoms: 1 });
  if (detail > 2) fbox(out, 'cream', s.F, s.u(at) - 1.1, s.u(at) + 1.1, 10.65, 10.95, 0, 0.35, PALE, { bottom: true });
};
const loft = (out, s, at, detail) => detail > 1 && panel(out, s, at, 1, 11.1, 1, detail, { frame: 0, sill: false });
const low = (out, s, at, detail) => detail > 1 && panel(out, s, at, 1.3, 1, 1.7, detail, { frame: 0, sill: false });
const gate = (out, s, at, detail) => {
  const u = s.u(at);
  if (detail < 3) return panel(out, s, at, 3.4, 0.2, 4.6, detail, { head: 'round', color: DARK });
  opening(out, { ...s.F, P: (a, y, d) => s.F.P(a, y, d + 0.12) }, u, 0, 3.4, 4.7, { head: 'round', glassSlot: 'dark', glass: DARK, frameSlot: 'cream', frame: CREAM, frameWidth: 0.4, frameDepth: 0.14, sill: false, d: 0.04 });
};

function facades(out, detail) {
  if (detail === 0) return;
  // East front: the pavilions beside the portico, and the solid ends of the loggias.
  for (const k of [-1, 1]) {
    const front = side('e', 20 * k, 23.3);
    for (const x of [20.6, 32.2]) (niche(out, front, x * k, detail), loft(out, front, x * k, detail));
    const end = k > 0 ? 71 : -71;
    for (const x of k > 0 ? [66.2, 69.6] : [-63.2, -66.8, -70]) (window(out, front, x, detail), low(out, front, x, detail), loft(out, front, x, detail));
    for (const x of k > 0 ? [45, 54.5] : [-42.5, -53.5]) gate(out, front, x, detail);
    for (const x of [21, 26.4, 32]) low(out, front, x * k, detail);
    void end;
    // Wings: the court side, the end and the outer side.
    const [near, last] = k > 0 ? [76.1, 71.3] : [-75.6, 63.1];
    const inner = side(k > 0 ? 's' : 'n', 40, near);
    for (const z of [26.4, 48.2, 52.8 - (k > 0 ? 0 : 1.6), last - 4]) (niche(out, inner, z, detail), low(out, inner, z, detail), loft(out, inner, z, detail));
    gate(out, inner, 37.1, detail);
    for (const z of [31.5, 42.7]) low(out, inner, z, detail);
    const tip = side('e', 85 * k, last);
    for (const x of [79.6, 91]) (niche(out, tip, x * k, detail), low(out, tip, x * k, detail), loft(out, tip, x * k, detail));
    const outer = side(k > 0 ? 'n' : 's', k > 0 ? 40 : 30, k > 0 ? 94.4 : -94.1);
    for (let z = k > 0 ? 14 : 14; z < last - 2; z += 6.4) (window(out, outer, z, detail), low(out, outer, z, detail));
  }
  // Garden front: arched windows, five plain ones, and the three tall ones of the middle.
  const garden = side('w', 0, -63.3);
  for (const x of [-7, 0, 7]) (panel(out, garden, x, 2.4, 6.1, 6, detail, { transoms: 2, frame: 0.35 }), gate(out, garden, x, detail));
  for (const k of [-1, 1]) {
    for (const x of [14.2, 53.5]) arch(out, garden, x * k, detail);
    for (const x of [20.9, 27.6, 33.8, 40.1, 46.8]) (window(out, garden, x * k, detail), x !== 40.1 && low(out, garden, x * k, detail));
    gate(out, garden, 40.1 * k, detail);
    const n = k > 0;
    const last = n ? -91.3 : -94.4;
    const west = side('w', 80 * k, last);
    for (const x of n ? [66.4, 71.4, 86.5, 91.4] : [-68.4, -73.4, -86.8, -91.8]) (niche(out, west, x, detail), low(out, west, x, detail), loft(out, west, x, detail));
    const inner = side(n ? 's' : 'n', -80, n ? 63.5 : -65.5);
    for (const z of [-70.5, -75.5, -80.5, -85.5]) (z === -70.5 || z === -85.5 ? arch(out, inner, z, detail) : window(out, inner, z, detail), low(out, inner, z, detail));
    const outer = side(n ? 'n' : 's', -70, n ? 94.3 : -94.8);
    for (let z = n ? -37 : -45; z > last + 3; z -= 6.4) (window(out, outer, z, detail), low(out, outer, z, detail));
  }
  if (detail < 2) return;
  // North porch, south court.
  const north = side('n', -10, 99.3);
  for (const z of [-26, 4]) (window(out, north, z, detail), low(out, north, z, detail));
  gate(out, north, -11, detail);
  for (const [face, near, list] of [['s', -33.8, [-39.5, 7]], ['e', -41.9, [-42, -50, -58, -72, -84]], ['w', 9.9, [-42, -50, -58, -72, -84]]])
    for (const v of list) {
      const s = side(face, v, face === 's' ? near : Math.abs(v) > 64 ? near : face === 'e' ? -48.3 : 16.4);
      (window(out, s, v, detail), low(out, s, v, detail));
    }
}

function loggia(out, l, detail) {
  const s = side(l.face, (l.from + l.to) / 2, l.near);
  const [u0, u1] = [s.u(l.from), s.u(l.to)].sort((a, b) => a - b);
  const depth = l.columns > 2 ? 4 : 2.4;
  if (detail === 0) return;
  // The loggia's back wall is in shade: tall doors between plain piers.
  const back = { F: { ...s.F, P: (u, y, d) => s.F.P(u, y, d - depth) }, u: (v) => v };
  const doors = Math.max(1, Math.round((u1 - u0) / 5.4));
  if (l.columns === 2) panel(out, back, (u0 + u1) / 2, 2.2, SILL + 0.1, 5.6, Math.min(detail, 2), { color: DARK });
  else for (let i = 0; i < doors; i++) panel(out, back, u0 + ((i + 0.5) / doors) * (u1 - u0), 2.4, SILL + 0.1, i % 2 ? 4 : 5, Math.min(detail, 2), { color: DARK, head: 'round' });
  if (l.columns === 2) {
    for (const u of [u0 + 0.75, u1 - 0.75]) column(out, s.F, u, -0.75, SILL, HEAD, 0.5, detail);
    return;
  }
  const step = (u1 - u0 - 2.2) / (l.columns - 1);
  if (detail === 1 && l.face !== 'e') return;
  for (let i = 0; i < l.columns; i++) column(out, s.F, u0 + 1.1 + step * (i + (i % 2 ? -0.13 : 0.13) * (i === 0 || i === l.columns - 1 ? 0 : 1)), -0.75, SILL, HEAD, 0.5, detail);
}

function portico(out, detail) {
  const F = facade([0, 19.2], [1, 0]);
  // Twelve columns, a little wider apart in the middle and at the ends.
  const half = [1.52, 4.2, 6.8, 9.45, 12.05, 14.95];
  if (detail > 0) for (const u of half) for (const k of [-1, 1]) column(out, F, u * k, 0, FLOOR, HEAD, 0.62, detail);
  const hall = { F: facade([0, PORTICO], [1, 0]), u: (v) => v };
  if (detail > 0) {
    for (const u of [-11, 0, 11]) panel(out, hall, u, u ? 3.6 : 3.4, FLOOR, u ? 7 : 7.4, detail, { head: 'round', color: DARK, sill: false, frame: 0.35 });
    for (const u of [-5.6, 5.6]) panel(out, hall, u, 1.6, FLOOR + 1, 2.8, detail, { color: DARK });
  }
  // The flight of steps, widening to the court.
  const n = pick(detail, 1, 4, 12, 24);
  for (let i = 0; i < n; i++) {
    const y = (FLOOR * (n - i)) / n,
      z = 22.4 + ((i + (detail ? 0 : 0.6)) / n) * 9.4,
      w = 16.4 + (i / n) * 3.6,
      low = i === n - 1 ? -1.4 : (FLOOR * (n - i - 1)) / n;
    quad4(out, 'cream', [-w, low, z], [w, low, z], [w, y, z], [-w, y, z], i % 2 ? CREAM : PALE);
    const p = i ? 22.4 + ((i - 1) / n) * 9.4 : 20;
    quad4(out, 'cream', [-w, y, z], [w, y, z], [w, y, p], [-w, y, p], PALE);
    for (const k of [-1, 1]) {
      const q = [[w * k, -1.4, z], [w * k, -1.4, 20], [w * k, y, 20], [w * k, y, z]];
      if (i === 0 || w > 16.4) quad4(out, 'cream', ...(k > 0 ? q : q.reverse()), CREAM);
    }
  }
  if (detail < 2) return;
  // Fountains beside the steps, and the gravel court between the wings.
  for (const k of [-1, 1]) {
    fbox(out, 'cream', facade([26 * k, 27], [1, 0]), -4.5, 4.5, -1.2, 1.1, -3.7, 2.4, CREAM);
    lathe(out, 'red', [26 * k, 26.6], [[1, 0.7, 0.7], [1.9, 0.5, 0.5], [2.1, 1.2, 1.2], [2.7, 2.3, 2.3], [2.75, 2, 2]], pick(detail, 0, 0, 8, 16), RED, { capBottom: false });
  }
}

/** The bowl on a stepped pier that marks a pavilion or the end of a wing. */
function bowl(out, x, z, size, detail) {
  const y = ROOFTOP - 0.6,
    big = size > 5;
  if (detail === 0) return abox(out, 'cream', [x - size * 0.7, ROOFTOP - 0.5, z - size * 0.6], [x + size * 0.7, y + (big ? 7 : 6), z + size * 0.6], CREAM, { bottom: false });
  const steps = big ? [[7.4, 1.6], [6, 2.8], [4.6, 3.9], [3.2, 5]] : [[3.9, 2.2], [3.2, 3.1]];
  steps.forEach(([w, h], i) => abox(out, 'cream', [x - w, i ? y + steps[i - 1][1] - 0.02 : y, z - w * (big ? 0.72 : 1)], [x + w, y + h, z + w * (big ? 0.72 : 1)], i % 2 ? PALE : CREAM, { bottom: false }));
  const top = y + steps.at(-1)[1],
    r = big ? 2.3 : 2.5,
    sides = pick(detail, 6, 6, 8, 16);
  const cup = big ? 2.35 : 1.95;
  lathe(out, 'cream', [x, z], detail > 1 ? [[top - 0.05, r, r], [top + 1.2, r, r], [top + 1.25, r + 0.2, r + 0.2], [top + 1.5, r + 0.2, r + 0.2], [top + 1.9, r * 0.75, r * 0.75], [top + 2.1, cup * 0.5, cup * 0.5]] : [[top - 0.05, r, r], [top + 1.7, r, r]], sides, CREAM, { capBottom: false });
  if (detail > 0) lathe(out, 'cream', [x, z], [[top + (detail > 1 ? 2.1 : 1.7), cup * 0.45, cup * 0.45], [top + 2.6, cup * 0.88, cup * 0.88], [top + 3.1, cup, cup], [top + 3.12, cup * 0.85, cup * 0.85], ...(detail > 2 ? [[top + 2.8, cup * 0.5, cup * 0.5]] : [])], sides, SHADE, { capBottom: false });
}

/** A roof kiosk (chattri) of red stone standing in the parapet. */
function kiosk(out, s, at, detail) {
  const u = s.u(at),
    F = s.F,
    y = ROOFTOP;
  if (detail < 2) return fbox(out, 'red', F, u - 1.6, u + 1.6, y - 0.05, y + 1.8, -3.4, -0.2, RED);
  const [cx, , cz] = F.P(u, 0, -1.7);
  fbox(out, 'red', F, u - 0.95, u + 0.95, y - 1.3, y + 1.15, -2.65, 0.12, ROSE);
  if (detail > 2) {
    quad4(out, 'dark', F.P(u - 0.55, y - 0.7, 0.17), F.P(u + 0.55, y - 0.7, 0.17), F.P(u + 0.55, y + 0.75, 0.17), F.P(u - 0.55, y + 0.75, 0.17), DARK);
    for (const k of [-1, 1]) fbox(out, 'red', F, u + k * 1.35 - 0.4, u + k * 1.35 + 0.4, y - 0.9, y + 0.2, -1, 0.08, RED);
  }
  const turn = Math.PI / 4 + Math.atan2(F.along[1], F.along[0]);
  const ring = (h, r) => [y + h, r * Math.SQRT2, r * Math.SQRT2];
  lathe(out, 'red', [cx, cz], [ring(1.12, 1.4), ring(1.05, 2.3), ring(1.2, 2.3), ring(1.65, 1.15), ring(1.95, 1.15), ring(2, 0.9), ring(2.35, 0.55)], 4, RED, { capBottom: false, rotation: turn });
}

function dome(out, detail) {
  const O = [0, -3],
    sides = pick(detail, 9, 14, 32, 56);
  // Low roof round the hall, then the square cream block that carries the drum and its turrets.
  extrude(out, 'cream', [[-14, -19], [14, -19], [16.3, -16.7], [16.3, 10.4], [14, 12.6], [-14, 12.6], [-16.3, 10.4], [-16.3, -16.7]], 15, 17.4, CREAM, { topSlot: 'cream', topColor: ROOF });
  abox(out, 'cream', [-12.5, 17.3, O[1] - 12.5], [12.5, 20.6, O[1] + 12.5], CREAM, { bottom: false });
  if (detail > 1) abox(out, 'cream', [-12, 20.5, O[1] - 12], [12, 21.6, O[1] + 12], PALE, { bottom: false });
  const base = detail > 1 ? 21.55 : 20.55;
  const red = detail > 2
    ? [[base, 10.5], [24.1, 10.2], [24.2, 10.4], [24.5, 10.4], [24.6, 10.65], [25, 10.95], [25.4, 11], [25.5, 10.8], [26.6, 10.8]]
    : [[base, 10.4], [24.2, 10.2], [25.2, 10.9], [26.6, 10.8]];
  lathe(out, 'red', O, red.map(([y, r]) => [y, r, r]), sides, ROSE, { capBottom: false });
  if (detail > 0)
    // The dark gallery under the chajja, with its piers.
  lathe(out, 'dark', O, [[26.5, 9.7, 9.7], [28.3, 9.7, 9.7]], sides, DARK, { capTop: false, capBottom: false });
  if (detail > 1) {
    const piers = pick(detail, 0, 0, 24, 40);
    for (let i = 0; i < piers; i++) {
      const a = ((i + 0.5) / piers) * Math.PI * 2;
      const c = [O[0] + Math.sin(a) * 10.2, O[1] + Math.cos(a) * 10.2];
      fbox(out, 'red', facade(c, [Math.cos(a), -Math.sin(a)]), -0.22, 0.22, 26.55, 28.2, -0.3, 0.3, RED);
    }
  }
  if (detail > 0) lathe(out, 'red', O, [[28.25, 9.6, 9.6], [27.95, 12.1, 12.1], [28.15, 12.1, 12.1], [28.75, 10.8, 10.8]], sides, DEEP, { capTop: false, capBottom: false });
  // Turrets on the corners: octagons with their own chajja and a small stone dome.
  for (const kx of [-1, 1])
    for (const kz of [-1, 1]) {
      const c = [kx * 8.8, O[1] + kz * 8.8],
        o8 = { capBottom: false, rotation: Math.PI / 8 };
      if (detail === 0) {
        lathe(out, 'red', c, [[20.5, 3.2, 3.2], [28.2, 3.2, 3.2], [30.6, 1.6, 1.6]], 4, ROSE, { capBottom: false, rotation: Math.PI / 4 });
        continue;
      }
      lathe(out, 'red', c, (detail > 1 ? [[base, 3.35], [24, 3.1], [24.2, 3.3], [24.5, 3.3], [25.1, 3.65], [25.4, 3.65], [25.5, 3.45], [26.6, 3.45]] : [[base, 3.2], [26.6, 3.4]]).map(([y, r]) => [y, r, r]), 8, ROSE, o8);
      lathe(out, 'dark', c, [[26.5, 2.6, 2.6], [28.3, 2.6, 2.6]], 8, DARK, { ...o8, capTop: false });
      if (detail > 1)
        for (let i = 0; i < 8; i++) {
          const a = ((i + 0.5) / 8) * Math.PI * 2,
            p = [c[0] + Math.sin(a) * 3, c[1] + Math.cos(a) * 3];
          fbox(out, 'red', facade(p, [Math.cos(a), -Math.sin(a)]), -0.24, 0.24, 26.55, 28.2, -0.24, 0.24, RED);
        }
      lathe(out, 'red', c, [[28.22, 2.5, 2.5], [27.85, 4.8, 4.8], [28.05, 4.8, 4.8], [28.7, 3.3, 3.3]], 8, DEEP, { ...o8, capTop: false });
      lathe(out, 'cream', c, (detail > 1 ? [[28.6, 3.35], [29.5, 3.05], [29.6, 2.4], [30.3, 2.1], [30.9, 1.4], [31.15, 0.4]] : [[28.6, 3.35], [29.6, 2.6], [31, 0.8]]).map(([y, r]) => [y, r, r]), 8, PALE, o8);
    }
  // Cream drum, the balustrade of the stupa and the copper dome.
  lathe(out, 'cream', O, (detail > 1 ? [[28.6, 11.1], [32.7, 10.85], [32.8, 11], [33.2, 11], [33.25, 10.85], [35.6, 10.75], [35.65, 9.2]] : [[detail ? 28.6 : 26.5, 11.1], [35.6, 10.75], [35.65, 9.2]]).map(([y, r]) => [y, r, r]), sides, CREAM, { capTop: false, capBottom: false });
  if (detail > 1) {
    const slots = pick(detail, 0, 0, 44, 88);
    for (let i = 0; i < slots; i++) {
      const a0 = ((i + 0.24) / slots) * Math.PI * 2,
        a1 = ((i + 0.76) / slots) * Math.PI * 2,
        p = (a, y, r) => [O[0] + Math.sin(a) * r, y, O[1] + Math.cos(a) * r];
      quad4(out, 'dark', p(a0, 33.5, 10.93), p(a1, 33.5, 10.93), p(a1, 35.3, 10.86), p(a0, 35.3, 10.86), DARK);
    }
    if (detail > 2)
      for (const y of [33.8, 34.15, 34.5, 34.85]) lathe(out, 'cream', O, [[y, 10.98, 10.98], [y + 0.14, 10.98, 10.98]], 44, CREAM, { capTop: false, capBottom: false });
  }
  lathe(out, 'red', O, [[35.6, 9.25, 9.25], [37.1, 8.95, 8.95]], sides, ROSE, { capTop: false, capBottom: false });
  lathe(out, 'cream', O, [[37.1, 8.95, 8.95], [38.5, 8.5, 8.5]], sides, PALE, { capTop: false, capBottom: false });
  const shell = [[38.5, 8.45], [39.4, 8], [40.4, 7.3], [41.4, 6.35], [42.3, 5.2], [43.1, 4], [43.6, 3], [43.9, 2.4]];
  lathe(out, 'roof', O, (detail > 1 ? shell : shell.filter((_, i) => i % 2 === 0 || i === 7)).map(([y, r]) => [y, r, r]), sides, COPPER, { capBottom: false });
  lathe(out, 'cream', O, [[43.6, 2.95, 2.95], [44.9, 2.75, 2.75], [45, 2.95, 2.95], [45.4, 2.95, 2.95]].slice(0, detail > 1 ? 4 : 2), detail > 1 ? 24 : 8, PALE, { capBottom: false });
  if (detail > 0) lathe(out, 'roof', O, [[44.8, 0.16, 0.16], [54.5, 0.12, 0.12]], pick(detail, 0, 3, 4, 8), WHITE, { capBottom: false });
}

/** The Jaipur Column: a cream shaft on a carved pedestal, with a bronze lotus, a ball and a star. */
function jaipurColumn(out, detail) {
  const c = [0, 210.7],
    F = facade(c, [1, 0]);
  const box = (w, y0, y1, color, slot = 'cream') => fbox(out, slot, F, -w, w, y0, y1, -w, w, color);
  box(3.9, -1.5, 0.9, ROSE, 'red');
  if (detail > 1) box(3.2, 0.85, 1.5, CREAM);
  box(2.5, detail > 1 ? 1.45 : 0.85, 6.2, CREAM);
  if (detail > 1) {
    fbox(out, 'cream', F, -2.9, 2.9, 5.6, 6.15, -2.9, 2.9, PALE, { bottom: true });
    box(1.95, 6.15, 6.8, PALE);
  }
  if (detail > 2) for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const G = facade([c[0] - b * 2.5, c[1] + a * 2.5], [a, b]);
    quad4(out, 'red', G.P(-1.7, 2.1, 0.06), G.P(1.7, 2.1, 0.06), G.P(1.7, 5, 0.06), G.P(-1.7, 5, 0.06), ROSE);
  }
  const n = pick(detail, 5, 6, 12, 24);
  lathe(out, 'cream', c, (detail > 1 ? [[6.75, 1.65], [7.2, 1.65], [7.4, 1.4], [27.6, 1.2], [27.8, 1.55], [28.4, 1.6], [28.5, 1.25], [30.2, 1.2], [31, 0.7]] : [[6.1, 1.4], [30.4, 1.2]]).map(([y, r]) => [y, r, r]), n, PALE, { capBottom: false });
  if (detail === 0) return;
  const bronze = detail > 1
    ? [[30.9, 0.6], [31.4, 0.9], [32.4, 1.2], [33.6, 1.05], [34.2, 1.25], [34.5, 0.6], [35, 0.45], [35.4, 1], [36.2, 1.35], [37, 1.2], [37.6, 0.6], [38.6, 0.3], [40, 0.35], [40.3, 0.2]]
    : [[30.3, 0.9], [34, 1.1], [36.2, 1.2], [38, 0.3], [40.3, 0.2]];
  lathe(out, 'roof', c, bronze.map(([y, r]) => [y, r, r]), pick(detail, 0, 4, 8, 14), BRONZE, { capBottom: false });
  // The star: four long points and four short ones, drawn thick enough to be seen from every side.
  const y = 41.9;
  const tips = [[0, 2.2, 0], [0, -2, 0], [1.6, 0, 0], [-1.6, 0, 0], [0, 0, 1.6], [0, 0, -1.6]].map(([a, b, d]) => [c[0] + a, y + b, c[1] + d]);
  const waist = 0.42;
  for (const tip of tips) {
    const axis = [0, 1, 2].findIndex((i) => Math.abs(tip[i] - [c[0], y, c[1]][i]) > 0.5);
    const dir = Math.sign(tip[axis] - [c[0], y, c[1]][axis]);
    const ring = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => {
      const p = [c[0], y, c[1]];
      p[(axis + 1) % 3] += s * waist;
      p[(axis + 2) % 3] += t * waist;
      return p;
    });
    for (let i = 0; i < 4; i++) tri(out, 'roof', ...(dir > 0 ? [ring[i], ring[(i + 1) % 4], tip] : [ring[(i + 1) % 4], ring[i], tip]), BRONZE);
  }
}

function build(out, detail) {
  const holes = detail === 0 ? [[[38, -38], [67.5, -38], [67.5, 15], [38, 15]]] : detail === 1 ? COURTS.slice(0, 2) : COURTS;
  const cut = detail === 0 ? [] : LOGGIAS;
  if (detail === 0) {
    extrude(out, 'red', offset(OUTLINE, -2), -1.5, FLOOR, RED, { holes });
    extrude(out, 'cream', withPortico(WALL), FLOOR - 0.05, EAVE + 0.05, CREAM, { holes, top: false });
    quad4(out, 'cream', [-17, FLOOR, 22.5], [17, FLOOR, 22.5], [17, FLOOR, PORTICO], [-17, FLOOR, PORTICO], PALE);
    quad4(out, 'dark', [-16, FLOOR + 0.4, PORTICO + 0.3], [16, FLOOR + 0.4, PORTICO + 0.3], [16, EAVE - 0.8, PORTICO + 0.3], [-16, EAVE - 0.8, PORTICO + 0.3], DARK);
    for (let i = 0; i < 6; i++) fbox(out, 'cream', facade([-13.5 + i * 5.4, 19.2], [1, 0]), -0.7, 0.7, FLOOR, EAVE, -0.7, 0.7, PALE);
  } else {
    extrude(out, 'red', offset(OUTLINE, -2.05), -1.5, FLOOR, RED, { holes, topColor: ROSE });
    extrude(out, 'cream', withPortico(WALL), FLOOR - 0.05, SILL, CREAM, { holes, topColor: ROOF });
    extrude(out, 'cream', withPortico(mainRing(cut)), SILL - 0.05, HEAD, CREAM, { holes, top: false });
  }
  // The chajja and the attic over it.
  const attic = detail === 0 ? EAVE : HEAD;
  extrude(out, 'cream', WALL, attic, ROOFTOP - (detail > 1 ? 0.9 : 0), CREAM, { holes, topColor: ROOF, bottom: true });
  if (detail > 0) ledge(out, 'red', WALL, EDGE, EAVE, EAVE + 0.18, EAVE + 0.75, ROSE);
  else
    // From afar the chajja is only a dark red line along the wall.
    for (let i = 0; i < WALL.length; i++) {
      const F = wallFace(WALL[i], WALL[(i + 1) % WALL.length]);
      if (F.length > 20) quad4(out, 'red', F.P(0, 11.9, 0.3), F.P(F.length, 11.9, 0.3), F.P(F.length, 13.2, 0.3), F.P(0, 13.2, 0.3), ROSE);
    }
  if (detail > 1) {
    extrude(out, 'cream', WALL, ROOFTOP - 0.95, ROOFTOP, CREAM, { holes: [offset(OUTLINE, -2.9)], topColor: PALE });
    for (let i = 0; i < WALL.length; i++) {
      const F = wallFace(WALL[i], WALL[(i + 1) % WALL.length]);
      const strip = (y0, y1, d, color, slot, a = 0.02, b = F.length - 0.02) => quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
      strip(15.55, 15.78, 0.06, ROSE, 'red');
      if (detail === 2) strip(13.45, 13.75, 0.06, DEEP, 'red');
      else {
        const n = Math.max(1, Math.round(F.length / 1.05));
        for (let k = 0; k < n; k++) strip(13.42, 13.76, 0.05, DARK, 'dark', ((k + 0.22) / n) * F.length, ((k + 0.78) / n) * F.length);
      }
      if (detail > 2 && !(Math.abs(WALL[i][1] - 20.4) < 0.1 && Math.abs(WALL[(i + 1) % WALL.length][1] - 20.4) < 0.1) && F.length > 3.1)
        fbox(out, 'cream', F, -0.12, F.length + 0.12, SILL - 0.3, SILL - 0.02, 0, 0.14, PALE, { bottom: true });
    }
    // The pavilions beside the portico rise a little over the long parapet.
    for (const k of [-1, 1]) abox(out, 'cream', k > 0 ? [16.85, 15.2, 14] : [-35.6, 15.2, 14], k > 0 ? [35.6, 16.75, 23.36] : [-16.85, 16.75, 23.36], CREAM);
  }
  for (const l of cut) loggia(out, l, detail);
  facades(out, detail);
  portico(out, detail);
  dome(out, detail);
  for (const k of [-1, 1]) {
    bowl(out, 20.7 * k, 16, 3.9, detail);
    bowl(out, 85.7 * k, k > 0 ? 62.5 : 54.5, 3.9, detail);
    bowl(out, 86 * k, k > 0 ? -83 : -86, 7.4, detail);
  }
  for (const z of [-45.5, 14.5]) bowl(out, -87, z, 3.9, detail);
  if (detail > 0) {
    const east = side('e', 20, 23.3),
      left = side('e', -20, 23.3),
      garden = side('w', 0, -63.3);
    for (const x of detail > 1 ? [20.7, 32.2, 58, 69.5] : [20.7, 32.2]) (kiosk(out, east, x, detail), kiosk(out, left, -x, detail));
    for (const x of [17.7, 50]) (kiosk(out, garden, x, detail), kiosk(out, garden, -x, detail));
    const n = side('s', 40, 76.1),
      s = side('n', 40, -75.6);
    for (const z of [28.5, 64]) kiosk(out, n, z, detail);
    for (const z of [28.5, 56.5]) kiosk(out, s, z, detail);
  }
  if (detail > 0) abox(out, 'red', [-71.1, -0.6, 23.4], [71.6, 0.32, 80], GRAVEL, { bottom: false });
  else quad4(out, 'red', [-71, 0.32, 80], [71.5, 0.32, 80], [71.5, 0.32, 23.4], [-71, 0.32, 23.4], GRAVEL);
  jaipurColumn(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['red', 'cream', 'roof', 'dark'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
