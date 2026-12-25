/**
 * Gemini North on Maunakea, Hawaii (1999), the northern of the Gemini Observatory's twin 8.1 m telescopes: a round
 * white corrugated building under a rotating silver dome with two convex belts, a deep groove between them, a
 * capped crown and a broad curved door between two arched girders, shown closed as by day. The low support building
 * stands on its south side.
 *
 * Frame (footprint.json): origin on the axis of the dome, +Z along the mapped slit toward the west, +X south;
 * Y = 0 is the levelled site at the foot of the dome. The plan follows the mapped outlines. Heights are scaled by
 * the mapped diameter from photographs of both twins and carried 3 percent up toward the published 46 m.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { RAD, bar, ladder, line, offset, pick, plank, polar, rail, range, revolve, smooth } from './dome.mjs';

export const surfaces = {
  sheet: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.6 },
  silver: { slot: 'roof', graph: 'metal_painted', roughness: 0.38 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const WALL = rgb('dcdfe0'),
  SKIRT = rgb('e2e4e4'),
  LEDGE = rgb('f0f1f0'),
  SILVER = rgb('b9bdc1'),
  SILVER2 = rgb('b1b5ba'),
  CROWN = rgb('bfc3c6'),
  DOOR = rgb('c6c9cb'),
  GIRDER = rgb('d6d8d8'),
  GROOVE = rgb('84888d'),
  SOFFIT = rgb('6d7176'),
  STEEL = rgb('34373a'),
  CONCRETE = rgb('b4b0a6'),
  ROOF = rgb('d4d7d8'),
  ROLL = rgb('eceeee'),
  SHADE = rgb('3b3f42'),
  BROWN = rgb('7b6a55'),
  GLASS = rgb('3c464c');

const DRUM = 19.35;
const N = (detail) => pick(detail, 18, 32, 56, 88);
/** Belts of the dome, foot to top: the lower one, the groove, the upper one. */
const LOWER = [[17.1, 18.9], [17.9, 19.65], [19.4, 20.3], [21.2, 20.7], [22.8, 20.75], [23.3, 20.6]];
const NOTCH = [[23.3, 20.6], [23.7, 18.7, GROOVE], [24.6, 18.7, GROOVE], [25.1, 20.6, SOFFIT]];
const UPPER = [[25.1, 20.6], [26.8, 20.35], [28.6, 19.5], [30.2, 18.3], [31.2, 17.4]];
const TOP = [[31.2, 16.95], [33.5, 16.05], [35.8, 14.65], [37.8, 12.9], [39.4, 11], [40.9, 8.9]];
/** Outer edge of the arched girders, front foot to crown, as [z, y]. */
const ARCH = [[20.6, 15.7], [21.2, 19], [21.35, 23], [20.7, 27], [19.1, 31], [16.5, 35], [13.1, 38.3], [9.1, 40.9], [4.6, 42.5], [0.2, 43]];
const DOORHALF = 5.7,
  ARCHHALF = 6.7,
  CHEEK = 9.2;
/** Azimuth where the belts end at the cheeks of the slit. */
const END = Math.asin(CHEEK / 20.75);

function drum(out, detail) {
  const n = N(detail);
  revolve(out, 'concrete', [[-3.5, DRUM + 0.45], [0.55, DRUM + 0.45], [0.55, DRUM]], n, CONCRETE);
  revolve(out, 'sheet', [[0.5, DRUM], [11, DRUM]], n, WALL);
  revolve(out, 'sheet', [[11, DRUM], [14.7, DRUM]], n, WALL);
  if (detail > 0) revolve(out, 'white', [[10.85, DRUM], [10.85, DRUM + 0.2], [11.15, DRUM + 0.2], [11.15, DRUM]], n, LEDGE);
  // The groove under the turning part and its smooth skirt.
  revolve(out, 'white', detail > 0 ? [[14.7, DRUM], [14.7, DRUM - 0.35, SOFFIT, 'dark'], [15.05, DRUM - 0.35, SOFFIT, 'dark'], [15.05, DRUM + 0.12], [17.1, DRUM + 0.12]] : [[14.7, DRUM], [17.1, DRUM]], n, SKIRT);
  revolve(out, 'dark', [[17.1, DRUM + 0.12], [17.1, 18.9]], n, SOFFIT);
  if (detail === 3)
    for (const i of range(60)) {
      const a = ((i + 0.5) / 60) * 2 * Math.PI;
      bar(out, 'dark', polar(a, 16.55, DRUM + 0.2), polar(a, 17.4, DRUM + 0.2), 0.07, SOFFIT, 3);
    }
}

function dome(out, detail) {
  const n = N(detail),
    around = { a0: END, a1: 2 * Math.PI - END };
  revolve(out, 'silver', detail > 0 ? smooth(LOWER, detail) : [LOWER[0], LOWER[2], LOWER[5]], n, SILVER, around);
  revolve(out, 'dark', detail > 0 ? NOTCH : [NOTCH[0], [24.2, 19.2, GROOVE], NOTCH[3]], n, SOFFIT, around);
  revolve(out, 'silver', detail > 0 ? smooth(UPPER, detail) : [UPPER[0], UPPER[2], UPPER[4]], n, SILVER2, around);
  // The gallery on the upper belt and the crown over it.
  revolve(out, 'silver', [[31.2, 17.4], [31.2, 16.95]], n, SILVER2);
  revolve(out, 'silver', detail > 0 ? smooth(TOP, detail) : [TOP[0], TOP[2], TOP[3], TOP[5]], n, CROWN);
  revolve(out, 'silver', [[25, 17], [31.2, 17.35]], pick(detail, 6, 8, 10, 12), SILVER2, { a0: -END, a1: END });
  if (detail > 1) {
    // Standing seams.
    const m = pick(detail, 0, 0, 30, 48),
      seam = (profile, a) => line(out, 'silver', profile.map(([y, r]) => polar(a, y, r + 0.01)), 0.045, GIRDER, 3);
    for (const i of range(m)) {
      const a = END + 0.05 + ((2 * Math.PI - 2 * END - 0.1) * i) / (m - 1);
      if (detail > 2) seam(smooth(LOWER, 2), a);
      if (detail > 2) seam(smooth(UPPER, 2), a);
      seam(smooth(TOP, detail - 1), a);
    }
  }
}

/** The slit: girders, the closed door between them, the cheeks at their sides and the box across the crown. */
function slit(out, detail) {
  const path = detail > 0 ? smooth(ARCH, pick(detail, 1, 1, 2, 3)) : ARCH.filter((_, i) => i % 3 === 0);
  const deep = offset(path, -4.6),
    door = offset(path, -0.55);
  for (const s of [-1, 1]) plank(out, 'white', path, Math.min(s * DOORHALF, s * ARCHHALF), Math.max(s * DOORHALF, s * ARCHHALF), GIRDER, { inner: deep });
  plank(out, 'silver', door, -DOORHALF, DOORHALF, DOOR);
  if (detail > 2)
    for (const x of [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2]) line(out, 'silver', door.map(([z, y]) => [x, y, z]), 0.035, SILVER2, 3);
  if (detail > 1) for (const k of [3 * detail, 6 * detail]) bar(out, 'dark', [-DOORHALF, door[k][1], door[k][0]], [DOORHALF, door[k][1], door[k][0]], 0.09, GROOVE, 4);
  quad4(out, 'white', [-DOORHALF, 15.2, 20.05], [DOORHALF, 15.2, 20.05], [DOORHALF, 15.75, 20.05], [-DOORHALF, 15.75, 20.05], SKIRT);
  for (const s of [-1, 1]) {
    const a = Math.min(s * ARCHHALF, s * CHEEK),
      b = Math.max(s * ARCHHALF, s * CHEEK);
    abox(out, 'silver', [a, 16.4, 9], [b, 31.2, 18.7], SILVER, { bottom: true });
    if (detail > 1) abox(out, 'silver', [s > 0 ? 7 : -9, 17.4, 18.7], [s > 0 ? 9 : -7, 21.6, 19.5], DOOR);
  }
  // The box of the upper door across the crown, with its row of lamps.
  abox(out, 'white', [-ARCHHALF, 40, -1.2], [ARCHHALF, 43.3, 0.4], GIRDER);
  if (detail > 2) for (const x of [-4.5, -1.8, 2.2, 4.8]) revolve(out, 'dark', [[42, 0.01], [42, 0.28], [42.4, 0.36], [42.8, 0.2], [42.85, 0.01]], 8, SOFFIT, { at: [x, 0.62] });
}

/** The gallery behind the crown: a half disc with a deep edge. */
function crown(out, detail) {
  const n = pick(detail, 6, 12, 18, 28),
    R = 9.5,
    a0 = 0.5 * Math.PI,
    a1 = 1.5 * Math.PI;
  revolve(out, 'dark', [[40.7, 8.6], [40.7, R]], n, SOFFIT, { a0, a1 });
  revolve(out, 'white', [[40.7, R], [42.75, R]], n, GIRDER, { a0, a1 });
  fan(out, 'silver', range(n + 1).map((i) => polar(a0 + ((a1 - a0) * i) / n, 42.75, R)), ROOF);
  for (const s of [-1, 1]) quad4(out, 'white', [s < 0 ? -R : ARCHHALF, 40.7, 0], [s < 0 ? -ARCHHALF : R, 40.7, 0], [s < 0 ? -ARCHHALF : R, 42.75, 0], [s < 0 ? -R : ARCHHALF, 42.75, 0], GIRDER);
  if (detail < 2) return;
  const posts = pick(detail, 0, 0, 12, 24);
  rail(out, 'dark', range(posts + 1).map((i) => polar(a0 + ((a1 - a0) * i) / posts, 42.75, R - 0.1)), STEEL, { height: 1.15, r: detail > 2 ? 0.04 : 0.06, rails: detail > 2 ? [1, 0.55] : [1], sides: 3 });
}

/** Stairs over the girders, the gallery's rail, ladders and brackets: dark steel at Gemini North. */
function steelwork(out, detail) {
  if (detail < 2) return;
  const thin = detail > 2 ? 0.04 : 0.06,
    rails = detail > 2 ? [1, 0.55] : [1],
    posts = pick(detail, 0, 0, 34, 68),
    from = 0.55,
    to = 2 * Math.PI - 0.55;
  rail(out, 'dark', range(posts + 1).map((i) => polar(from + ((to - from) * i) / posts, 31.2, 17.25)), STEEL, { height: 1.05, r: thin, rails, sides: 3 });
  const upper = ARCH.slice(4),
    fine = upper.flatMap((p, i) => (i + 1 < upper.length && detail > 2 ? [p, [(p[0] + upper[i + 1][0]) / 2, (p[1] + upper[i + 1][1]) / 2 + 0.05]] : [p]));
  for (const s of [-1, 1]) {
    const over = fine.map(([z, y]) => [s * 7.35, y, z]);
    // The stair on its stringer along the girder.
    for (const k of range(over.length - 1)) {
      const a = over[k],
        b = over[k + 1];
      quad4(out, 'dark', [a[0] - 0.55, a[1], a[2]], [a[0] + 0.55, a[1], a[2]], [b[0] + 0.55, b[1], b[2]], [b[0] - 0.55, b[1], b[2]], SOFFIT);
      quad4(out, 'dark', [a[0] + 0.55, a[1] - 0.1, a[2]], [a[0] - 0.55, a[1] - 0.1, a[2]], [b[0] - 0.55, b[1] - 0.1, b[2]], [b[0] + 0.55, b[1] - 0.1, b[2]], SOFFIT);
    }
    rail(out, 'dark', over.map(([x, y, z]) => [x + s * 0.55, y, z]), STEEL, { height: 1.1, r: thin, rails, sides: 3 });
    // Landing and ladder down the front of the cheek.
    abox(out, 'dark', [s * 7.9 - 1.1, 28.4, 18.7], [s * 7.9 + 1.1, 28.6, 21.2], SOFFIT);
    rail(out, 'dark', [[s * 7.9 - 1.1, 28.6, 18.8], [s * 7.9 - 1.1, 28.6, 21.1], [s * 7.9 + 1.1, 28.6, 21.1], [s * 7.9 + 1.1, 28.6, 18.8]], STEEL, { height: 1.1, r: thin, rails, sides: 3 });
    if (detail > 2) {
      for (const x of [-0.9, 0.9]) bar(out, 'dark', [s * 7.9 + x, 26.8, 18.72], [s * 7.9 + x, 28.4, 20.9], 0.07, STEEL, 4);
      ladder(out, 'dark', [[s * 7.3, 15.4, 19.75], [s * 7.3, 28.5, 19.75]], STEEL, { width: 0.6, step: 0.6, sides: 3 });
      for (const y of [18, 20.4, 22.8, 25.2, 27.2]) for (const x of [-0.45, 0.45]) bar(out, 'dark', [s * 7.3 + x * 0.7, y, 18.7], [s * 7.3 + x, y, 20.4], 0.03, STEEL, 3);
      for (const x of [-0.45, 0, 0.45]) bar(out, 'dark', [s * 7.3 + x, 17.6, 20.45], [s * 7.3 + x, 28.4, 20.45], 0.03, STEEL, 3);
    }
  }
}

/** A flat frame on the round wall at azimuth `a`: u to the right seen from outside, d outward from the drum. */
const at = (a) => {
  const [x, , z] = polar(a, 0, DRUM);
  return facade([x, z], [Math.cos(a), -Math.sin(a)]);
};
const pane = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** What stands against the foot of the drum: the loading portal, the garage, the stair, the platform, a lean-to. */
function foot(out, detail) {
  const portal = at(-101 * RAD);
  fbox(out, 'sheet', portal, -5.5, 5.5, -2, 8.3, -2.5, 1.1, WALL);
  pane(out, 'white', portal, -3.1, 3.1, 0.1, 4.6, 1.16, ROLL);
  if (detail > 1) {
    fbox(out, 'white', portal, -5.65, 5.65, 8.05, 8.35, -2.4, 1.3, LEDGE, { bottom: true });
    fbox(out, 'dark', portal, -3.35, 3.35, 4.6, 4.8, 1.1, 1.35, SOFFIT, { bottom: true });
    if (detail > 2) for (const y of range(8)) pane(out, 'dark', portal, -3.1, 3.1, 0.6 + y * 0.5, 0.63 + y * 0.5, 1.19, GROOVE);
  }
  const garage = at(-155 * RAD);
  fbox(out, 'sheet', garage, -4.6, 4.6, -2, 5.1, -3, 0.75, WALL);
  pane(out, 'dark', garage, -4.1, 4.1, 0.1, 4.2, 0.8, SHADE);
  if (detail > 1) {
    pane(out, 'dark', garage, 0.4, 3.2, 0.1, 3.5, 0.85, BROWN);
    fbox(out, 'white', garage, 4.1, 5.2, 0, 5.3, 0, 1, LEDGE);
  }
  // The platform at roof height and the stair up to it.
  const n = pick(detail, 3, 5, 9, 14),
    a0 = -50 * RAD,
    a1 = 12 * RAD;
  revolve(out, 'white', [[7.9, DRUM], [7.9, DRUM + 2.9], [8.15, DRUM + 2.9], [8.15, DRUM]], n, LEDGE, { a0, a1 });
  for (const a of [a0, a1]) quad4(out, 'white', polar(a, 7.9, DRUM), polar(a, 7.9, DRUM + 2.9), polar(a, 8.15, DRUM + 2.9), polar(a, 8.15, DRUM), LEDGE);
  if (detail > 1) {
    const S = at(-44 * RAD),
      flights = 4,
      rise = 7.9 / flights,
      r = detail > 2 ? 0.05 : 0.07;
    for (const i of range(flights)) {
      const dir = i % 2 ? -1 : 1,
        y = i * rise,
        d = i % 2 ? 2.6 : 1.4;
      for (const w of [-0.55, 0.55]) {
        const p = S.P(-2.4 * dir, y, d + w),
          q = S.P(2.4 * dir, y + rise, d + w);
        bar(out, 'dark', p, q, 0.12, STEEL, 4);
        if (detail > 2) rail(out, 'dark', range(5).map((k) => p.map((v, j) => v + ((q[j] - v) * k) / 4)), STEEL, { height: 1, r: 0.035, rails: [1, 0.5], sides: 3 });
      }
      if (detail > 2)
        for (const k of range(9)) {
          const u = -2.4 * dir + 4.8 * dir * ((k + 0.5) / 9);
          fbox(out, 'dark', S, u - 0.14, u + 0.14, y + rise * ((k + 0.5) / 9), y + rise * ((k + 0.5) / 9) + 0.05, d - 0.55, d + 0.55, SOFFIT, { bottom: true });
        }
      fbox(out, 'dark', S, Math.min(2.4 * dir, 3.6 * dir), Math.max(2.4 * dir, 3.6 * dir), y + rise - 0.1, y + rise, 0.8, 3.2, SOFFIT, { bottom: true });
    }
    for (const u of [-3.5, 3.5]) for (const d of [0.9, 3.1]) bar(out, 'dark', S.P(u, -0.5, d), S.P(u, u > 0 ? 6 : 8, d), r, STEEL, 4);
  }
  // Doors, hatches and vents in the wall.
  if (detail > 1) {
    for (const [a, y, w, h, c] of [[-72, 0.4, 1.1, 2.2, GROOVE], [-128, 0.4, 1.1, 2.2, GROOVE], [-30, 8.2, 1.1, 2.1, GROOVE], [150, 6, 1.6, 1.2, SOFFIT], [118, 6, 1.6, 1.2, SOFFIT], [-14, 12.3, 0.9, 0.9, GROOVE], [24, 12.3, 0.9, 0.9, GROOVE]]) {
      const F = at(a * RAD);
      pane(out, 'dark', F, -w / 2, w / 2, y, y + h, 0.08, c);
      if (h < 2) fbox(out, 'white', F, -w / 2 - 0.1, w / 2 + 0.1, y + h, y + h + 0.12, 0, 0.7, LEDGE, { bottom: true });
    }
  }
  const lean = at(16 * RAD);
  fbox(out, 'sheet', lean, -3, 3, -2, 3.6, -1.5, 3, WALL);
  if (detail > 1) {
    fbox(out, 'white', lean, -3.2, 3.2, 3.6, 3.85, -1.5, 3.2, LEDGE, { bottom: true });
    pane(out, 'dark', lean, -2.4, -1.4, 0.1, 2.2, 3.05, GROOVE);
    pane(out, 'dark', lean, 0.8, 1.7, 1.2, 2.2, 3.05, GLASS);
  }
}

/** The support building on the south side, along its mapped outline. */
const HOUSE = [[22, 15.4], [20.6, 15.5], [16.5, 20.8], [20.4, 23.9], [29.7, 27.5], [36, 37.5], [42.7, 33.3], [40.5, 29.8], [51.7, -3], [29.6, -10], [27.5, -3.9], [26.7, 1.2]];
function house(out, detail) {
  const ring = outwardRing(HOUSE),
    eave = 7.7;
  extrude(out, 'concrete', ring, -3, 1.5, CONCRETE, { top: false });
  extrude(out, 'sheet', ring, 1.5, eave, WALL, { topSlot: 'silver', topColor: ROOF });
  abox(out, 'sheet', [17, -3, -3.4], [28.4, 6.2, 1.5], WALL);
  if (detail > 1) {
    for (const i of range(ring.length)) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      fbox(out, 'white', F, -0.1, F.length + 0.1, eave - 0.32, eave + 0.12, -0.25, 0.28, LEDGE, { bottom: true });
    }
  }
  // The great door of the portal at the south-west corner.
  const F = wallFace([36, 37.5], [42.7, 33.3]);
  const L = F.length;
  const G = facade([36, 37.5], [6.7 / L, -4.2 / L]);
  const face = G.normal[0] * 0.5 + G.normal[1] * 0.85 > 0 ? G : facade([42.7, 33.3], [-6.7 / L, 4.2 / L]);
  pane(out, 'dark', face, 0.8, L - 0.8, 0.3, 6, 0.06, SHADE);
  if (detail > 0) {
    pane(out, 'white', face, 2, L - 1.9, 0.4, 5.9, 0.12, rgb('a9adb0'));
    if (detail > 1) {
      for (const k of range(3)) {
        const u = 2.35 + k * 1.2;
        pane(out, 'dark', face, u, u + 0.85, 3.4, 5.6, 0.18, SHADE);
        pane(out, 'white', face, u, u + 0.85, 0.6, 3, 0.18, ROLL);
      }
      const n = detail > 2 ? 6 : 3;
      for (const k of range(n + 1)) fbox(out, 'dark', face, 0.8 + ((L - 1.6) * k) / n - 0.04, 0.8 + ((L - 1.6) * k) / n + 0.04, 0.3, 6, 0.3, 0.4, STEEL);
      for (const y of [0.4, 2, 3.4, 4.8, 5.9]) fbox(out, 'dark', face, 0.8, L - 0.8, y, y + 0.07, 0.3, 0.4, STEEL, { bottom: true });
      for (const [a, b] of [[0, 0.8], [L - 0.8, L]]) fbox(out, 'white', face, a, b, -1, eave - 0.3, 0, 0.45, LEDGE);
    }
  }
  if (detail < 2) return;
  // Hoods, vents and pipes on the long south wall, windows on the east side.
  const south = wallFace([40.5, 29.8], [51.7, -3]).normal[0] > 0 ? wallFace([40.5, 29.8], [51.7, -3]) : wallFace([51.7, -3], [40.5, 29.8]);
  for (const [u, y] of [[6, 3.6], [6, 2.6], [15.5, 5.6], [25, 3.2], [30, 3.2]]) {
    const P = (a, b, d) => south.P(a, b, d);
    quad4(out, 'white', P(u - 1, y - 0.5, 1.1), P(u + 1, y - 0.5, 1.1), P(u + 1, y + 0.2, 0.02), P(u - 1, y + 0.2, 0.02), LEDGE);
    quad4(out, 'dark', P(u + 1, y - 0.53, 1.1), P(u - 1, y - 0.53, 1.1), P(u - 1, y + 0.17, 0.02), P(u + 1, y + 0.17, 0.02), SOFFIT);
  }
  const east = wallFace([51.7, -3], [29.6, -10]).normal[1] < 0 ? wallFace([51.7, -3], [29.6, -10]) : wallFace([29.6, -10], [51.7, -3]);
  for (const u of [3, 7, 11, 15, 19]) pane(out, 'dark', east, u - 0.7, u + 0.7, 2.6, 4, 0.06, GLASS);
  pane(out, 'dark', east, 20.6, 21.7, 0.3, 2.5, 0.06, GROOVE);
  abox(out, 'white', [27, eave, 19], [30, eave + 2, 22], LEDGE);
  abox(out, 'white', [36, eave, 6], [40, eave + 1.3, 9.5], ROOF);
  bar(out, 'dark', [38.6, eave - 0.2, 28], [38.6, eave + 3.4, 28], 0.14, SHADE, 6);
  bar(out, 'dark', [33, eave - 0.2, 27], [33, eave + 2, 27], 0.1, SHADE, 6);
  if (detail > 2) bar(out, 'white', [24, eave, 23.5], [24, eave + 5, 23.5], 0.05, LEDGE, 4);
}

function build(out, detail) {
  drum(out, detail);
  dome(out, detail);
  slit(out, detail);
  crown(out, detail);
  steelwork(out, detail);
  foot(out, detail);
  house(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'sheet', 'silver', 'white', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
