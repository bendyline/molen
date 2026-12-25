/**
 * National Theatre, Budapest (Mária Siklós, 2002): a round, pale stone drum with a glass hall behind nine
 * columns, blank stone pylons under two flying, ribbed canopies, a see-through lattice arch from the drum over
 * the stage tower, a rectangular river wing with arched bays, and in the pond in front a stone ship's prow and
 * the sunken front of the old theatre.
 *
 * Frame: +Z is the round front towards the pond, +X the Danube side, Y = 0 the forecourt. The plan is the
 * OpenStreetMap outline (site-geometry.mjs). Heights were read from open photographs named in
 * reference-rights/open-review.md, on that plan, and are good to about 1 to 1.5 m.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  blockPlan,
  bow,
  drum,
  oldFront,
  prowEast,
  prowRiver,
  pylonRiver,
  statueColumns,
} from './site-geometry.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  pale: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85 },
  planks: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.15 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', name: 'bronze figures', roughness: 0.5, metallic: 0.3 },
};

const STONE = rgb('e3dccd'),
  SHADE = rgb('d2c9b7'),
  WHITE = rgb('ece8df'),
  PLANK = rgb('b3aea3'),
  PLANK_DARK = rgb('9a958b'),
  PAVE = rgb('a9a59b'),
  ROOF = rgb('a8a49a'),
  LEAD = rgb('5a5d61'),
  WING = rgb('5b5a55'),
  TAN = rgb('a59a83'),
  SOFFIT = rgb('5c564c'),
  FRAME = rgb('9b8f79'),
  TIMBER = rgb('7a3f28'),
  PATINA = rgb('5f584c');
const GLASS = ['3f6470', '4a7280', '375865', '55808c'].map(rgb),
  HALL = ['3d6875', '487787', '345c69'].map(rgb),
  PANE = ['3d5862', '486874', '334b54'].map(rgb);

const BASE = -2.4,
  LEDGE = 19,
  PARAPET = 22.3,
  DRUM_TOP = 26.1;
const pick = (detail, ...values) => values[Math.min(detail, values.length - 1)];
const rad = Math.PI / 180;
/** Point on a circle about the drum's center; 0 degrees faces the pond, 90 the Danube. */
const polar = (r, deg) => [drum.center[0] + r * Math.sin(deg * rad), drum.center[1] + r * Math.cos(deg * rad)];
const mirror = ([x, z]) => [2 * drum.center[0] - x, z];

/** An opening; the street level leaves out frames, sills and glazing bars. */
const hole = (out, detail, F, u, y, w, h, options) =>
  opening(out, F, u, y, w, h, detail > 2 ? options : { ...options, frameWidth: 0, mullions: 0, transoms: 0, sill: false, d: Math.max(0.05, options.d ?? 0) });

/** Wall frame whose outside is away from `inside`; u runs as given by wallFace. */
function face(a, b, inside) {
  const F = wallFace(a, b);
  const out = F.normal[0] * (a[0] - inside[0]) + F.normal[1] * (a[1] - inside[1]);
  return out > 0 ? { F, flip: false } : { F: wallFace(b, a), flip: true };
}
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Curved wall piece on a circle about the drum, seen from outside. */
function arcWall(out, slot, r, a0, a1, y0, y1, steps, color, r1 = r) {
  for (let i = 0; i < steps; i++) {
    const [p, q] = [a0 + ((a1 - a0) * i) / steps, a0 + ((a1 - a0) * (i + 1)) / steps];
    const P = polar(r, p),
      Q = polar(r, q),
      P1 = polar(r1, p),
      Q1 = polar(r1, q);
    quad4(out, slot, [P[0], y0, P[1]], [Q[0], y0, Q[1]], [Q1[0], y1, Q1[1]], [P1[0], y1, P1[1]], typeof color === 'function' ? color(i) : color);
  }
}
/** Flat or sloping ring between two radii; `up` tells which side is seen. */
function ring(out, slot, r0, y0, r1, y1, a0, a1, steps, color, up = true) {
  for (let i = 0; i < steps; i++) {
    const p = a0 + ((a1 - a0) * i) / steps,
      q = a0 + ((a1 - a0) * (i + 1)) / steps;
    const A = polar(r0, p),
      B = polar(r1, p),
      C = polar(r1, q),
      D = polar(r0, q);
    const pts = [[A[0], y0, A[1]], [B[0], y1, B[1]], [C[0], y1, C[1]], [D[0], y0, D[1]]];
    quad4(out, slot, ...(up ? pts : pts.reverse()), color);
  }
}

/** The river wing and its mirrored east side: grouped arches, tall windows, ledge, attic, set-back storey. */
function block(out, detail) {
  const inside = [0, -15];
  extrude(out, 'pale', blockPlan, BASE, PARAPET, STONE, { topSlot: 'roof', topColor: ROOF });
  extrude(out, 'base', blockPlan.map(([x, z]) => [x * 1.006, z + (z < 0 ? -0.15 : 0)]), BASE, 0.55, SHADE);
  const [a, b, c, d] = blockPlan;
  const sides = [
    { from: b, to: c, glassEnd: true },
    { from: a, to: d, glassEnd: true },
  ];
  // Window bays from the round front backwards, as distances from the front corner.
  const bays = [4.3, 8.5, 12.5, 17.4, 20.9, 24.8, 29.4, 32.6, 36.4, 40.3];
  const kind = 'aaasaasaaa';
  for (const { from, to } of sides) {
    const { F, flip } = face(from, to, inside);
    const L = F.length,
      U = (s) => (flip ? L - s : s);
    const box = (slot, s0, s1, y0, y1, d0, d1, color, options) =>
      fbox(out, slot, F, Math.min(U(s0), U(s1)), Math.max(U(s0), U(s1)), y0, y1, d0, d1, color, options);
    const quad = (slot, s0, s1, y0, y1, depth, color) =>
      pane(out, slot, F, Math.min(U(s0), U(s1)), Math.max(U(s0), U(s1)), y0, y1, depth, color);
    if (detail === 0) {
      for (const [y0, y1] of [[5, 10.8], [12.2, 17.6]])
        for (const [s0, s1] of [[3, 14], [16, 38.5]]) quad('glass', s0, s1, y0, y1, 0.05, PANE[0]);
    } else
      for (const [i, s] of bays.entries()) {
        const w = 1.5,
          single = kind[i] === 's',
          color = PANE[i % 3];
        if (detail === 1) {
          quad('glass', s - 0.75, s + 0.75, 5, 10.8, 0.05, color);
          quad('glass', s - 0.75, s + 0.75, 12.2, single ? 14.6 : 17.8, 0.05, color);
          quad('glass', s - 0.6, s + 0.6, 1, 3.4, 0.05, color);
          quad('glass', s - 0.6, s + 0.6, 20, 21.5, 0.05, color);
          if (single) quad('glass', s - 0.75, s + 0.75, 15.8, 18, 0.05, color);
          continue;
        }
        const tall = { glassSlot: 'glass', frameSlot: 'metal', frame: FRAME, glass: color, frameWidth: 0.14, frameDepth: 0.1, sill: false };
        hole(out, detail, F, U(s), 5, w, 5.8, { ...tall, mullions: 1, transoms: 2 });
        if (single) {
          hole(out, detail, F, U(s), 12.2, 2.5, 2.5, { ...tall, head: 'round', mullions: 2 });
          hole(out, detail, F, U(s), 15.7, w, 2.6, { ...tall, mullions: 1 });
        } else {
          hole(out, detail, F, U(s), 12.2, w, 5.1, { ...tall, mullions: 1, transoms: 2 });
          // Stone arch before the window, springing from a carved bracket.
          const R = 1.72;
          const parts = detail > 2 ? 8 : 5;
          for (let k = 0; k < parts; k++) {
            const [p, q] = [(Math.PI * k) / parts, (Math.PI * (k + 1)) / parts];
            const at = (t, r, dd) => F.P(U(s) + r * Math.cos(t), 16.6 + r * Math.sin(t), dd);
            quad4(out, 'pale', at(p, R - 0.42, 0.75), at(p, R, 0.75), at(q, R, 0.75), at(q, R - 0.42, 0.75), WHITE);
            quad4(out, 'pale', at(p, R - 0.42, 0), at(p, R - 0.42, 0.75), at(q, R - 0.42, 0.75), at(q, R - 0.42, 0), SHADE);
            quad4(out, 'pale', at(p, R, 0.75), at(p, R, 0), at(q, R, 0), at(q, R, 0.75), WHITE);
          }
          for (const e of [-1.51, 1.51]) box('pale', s + e - 0.24, s + e + 0.24, 15.1, 16.6, 0, 0.72, SHADE, { bottom: true });
        }
        hole(out, detail, F, U(s), 0.9, 1.25, 2.7, { ...tall, head: single ? 'flat' : 'round', mullions: 1 });
        hole(out, detail, F, U(s), 20, 1.35, 1.6, { ...tall });
      }
    // Projecting dark ledge, balconies, string course.
    const end = 42.4;
    if (detail > 0) {
      box('roof', 0.2, end + 0.8, LEDGE, LEDGE + 0.28, 0, 1.25, LEAD, { bottom: true });
      box('pale', 0, end, 4.1, 4.5, 0, 0.22, WHITE, { bottom: true });
      box('pale', 0, end, PARAPET - 0.35, PARAPET + 0.25, 0, 0.3, WHITE, { bottom: true });
      for (const [s0, s1] of [[2.4, 14.4], [19, 26.8], [30.8, 42.2]]) {
        box('pale', s0, s1, 11.4, 11.75, 0, 1.15, WHITE, { bottom: true });
        if (detail > 1) {
          box('glass', s0 + 0.1, s1 - 0.1, 11.75, 12.75, 1.02, 1.08, GLASS[3]);
          box('metal', s0 + 0.05, s1 - 0.05, 12.75, 12.83, 0.99, 1.11, FRAME);
        }
      }
      if (detail > 1) {
        box('pale', 19.3, 26.5, 4.6, 4.95, 0, 1.3, WHITE, { bottom: true });
        box('glass', 19.4, 26.4, 4.95, 5.9, 1.16, 1.22, GLASS[3]);
      }
    } else box('roof', 0.2, end + 0.8, LEDGE, LEDGE + 0.3, 0, 1.2, LEAD, { bottom: true });
    // Glazed corner bay between white slabs at the back.
    const s0 = end + 0.8,
      s1 = L - 0.2;
    quad('glass', s0, s1, 0.6, PARAPET, 0.12, GLASS[2]);
    for (const y of pick(detail, [10.8], [4.6, 11, 18.2], [4.6, 11, 18.2])) box('pale', s0 - 0.3, L + 0.3, y, y + 0.8, 0, 1.1, WHITE, { bottom: true });
    if (detail > 1)
      for (let k = 0; k <= 4; k++) box('metal', s0 + ((s1 - s0) * k) / 4 - 0.05, s0 + ((s1 - s0) * k) / 4 + 0.05, 0.6, 22.2, 0.12, 0.22, FRAME);
    box('pale', L - 0.35, L + 0.45, 4.6, 19, 0.4, 1.1, WHITE);
  }
  // Back, towards the Palace of Arts: plain rows of windows between glazed corners.
  const { F } = face(d, c, inside);
  const L = F.length;
  for (const [u0, u1] of [[0.2, 6], [L - 6, L - 0.2]]) {
    pane(out, 'glass', F, u0, u1, 0.6, 22, 0.12, GLASS[1]);
    if (detail > 0) for (const y of [4.6, 11, 18.2]) fbox(out, 'pale', F, u0 - 0.2, u1 + 0.2, y, y + 0.8, 0, 0.9, WHITE, { bottom: true });
  }
  const columns = pick(detail, 0, 7, 9);
  for (let i = 0; i < columns; i++) {
    const u = 8.4 + ((L - 16.8) * i) / (columns - 1);
    for (const [y, h] of [[0.9, 2.7], [5, 5.8], [12.2, 5.1], [20, 1.5]])
      if (detail === 1) pane(out, 'glass', F, u - 0.75, u + 0.75, y, y + h, 0.05, PANE[i % 3]);
      else hole(out, detail, F, u, y, 1.5, h, { glassSlot: 'glass', frameSlot: 'metal', frame: FRAME, glass: PANE[i % 3], frameWidth: 0.14, frameDepth: 0.1, sill: false, mullions: 1, transoms: h > 3 ? 1 : 0 });
  }
  if (detail > 0) fbox(out, 'roof', F, 6.4, L - 6.4, LEDGE, LEDGE + 0.28, 0, 1.1, LEAD, { bottom: true });

  // Set-back glass storey under an overhanging pale slab.
  const grow = (k) => blockPlan.map(([x, z]) => [x * k, z > 0 ? 6.5 : -15 + (z + 15) * (k + 0.02)]);
  extrude(out, 'glass', grow(0.88), PARAPET, 24.4, GLASS[0], { top: false });
  extrude(out, 'pale', grow(0.965), 24.4, 25.7, WHITE, { bottom: true, topSlot: 'roof', topColor: ROOF });
  if (detail > 1)
    for (const [p, q] of [[grow(0.88)[1], grow(0.88)[2]], [grow(0.88)[0], grow(0.88)[3]], [grow(0.88)[2], grow(0.88)[3]]]) {
      const { F: G } = face(p, q, inside);
      for (let u = 0; detail > 2 && u <= G.length; u += 1.7) fbox(out, 'metal', G, u - 0.06, u + 0.06, PARAPET, 24.4, 0, 0.1, FRAME);
    }
}

/** Segmental roof across the wing, its dark rim, half-moon window, and the plain stage tower. */
function tower(out, detail) {
  const [z0, z1, y0, rise] = [-33, 3.5, 25.6, 5.9];
  const half = (z1 - z0) / 2,
    R = (half * half + rise * rise) / (2 * rise),
    mid = (z0 + z1) / 2;
  const steps = pick(detail, 6, 10, 12, 18);
  const arc = (k, extra = 0) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = Math.asin(half / R) * (-1 + (2 * i) / steps);
      return [mid + (R + extra) * Math.sin(t) * k, y0 + (R + extra) * Math.cos(t) * k - (R - rise) * k];
    });
  const [x0, x1] = [-20.5, 21];
  const line = arc(1);
  for (let i = 0; i < steps; i++) {
    const [p, q] = [line[i], line[i + 1]];
    quad4(out, 'roof', [x0, p[1], p[0]], [x0, q[1], q[0]], [x1, q[1], q[0]], [x1, p[1], p[0]], ROOF);
    const m = [mid, y0];
    for (const [x, dir] of [[x0, -1], [x1, 1]]) {
      const pts = [[x, m[1], m[0]], [x, p[1], p[0]], [x, q[1], q[0]]];
      tri(out, 'pale', ...(dir < 0 ? pts.reverse() : pts), STONE);
    }
    if (detail > 0)
      for (const x of [x0 - 0.35, x1 + 0.35]) beam(out, 'roof', [x, p[1] + 0.2, p[0]], [x, q[1] + 0.2, q[0]], 0.9, 0.35, LEAD);
  }
  // Flat half-moon window low in the plain end wall.
  const moon = Array.from({ length: steps + 1 }, (_, i) => [mid - 6.6 + (13.2 * i) / steps, y0 + 2.5 * (1 - (-1 + (2 * i) / steps) ** 2)]);
  for (let i = 0; i < steps; i++)
    for (const [x, dir] of [[x0 - 0.06, -1], [x1 + 0.06, 1]]) {
      const pts = [[x, y0 + 0.6, mid], [x, moon[i][1] + 0.6, moon[i][0]], [x, moon[i + 1][1] + 0.6, moon[i + 1][0]]];
      tri(out, 'glass', ...(dir < 0 ? pts.reverse() : pts), GLASS[i % 3]);
    }
  extrude(out, 'pale', [[-14, -35], [15, -35], [15, -27], [-14, -27]], 25, 28.2, WHITE, { topSlot: 'roof', topColor: ROOF });

  const T = [[-10, 11], [12, 11], [12, -15.5], [-10, -15.5]];
  extrude(out, 'pale', T, 22, 34.6, STONE, { topSlot: 'roof', topColor: ROOF });
  // Curved bronze ribs between tower and drum.
  const ribs = pick(detail, 0, 5, 11);
  for (let i = 0; i < ribs; i++) {
    const x = -9.4 + (20.8 * i) / (ribs - 1),
      w = detail === 1 ? 0.7 : 0.35;
    const front = [[17.6, DRUM_TOP - 0.6], [17, 29], [15, 31.4], [11, 32.6]];
    for (let k = 0; k + 1 < front.length; k++) beam(out, 'metal', [x, front[k][1], front[k][0]], [x, front[k + 1][1], front[k + 1][0]], w, 0.8, FRAME);
  }
  if (detail > 0) quad4(out, 'glass', [-10, 26, 11.15], [12, 26, 11.15], [12, 32.4, 11.15], [-10, 32.4, 11.15], GLASS[2]);
  // Name on the river side of the tower.
  if (detail > 1)
    for (let i = 0; i < 15; i++)
      if (i !== 7) {
        const z = 5.5 - i * 1.12;
        out.addQuad('metal', 'palette:#ffffff', [[12.06, 31.5, z + 0.3], [12.06, 31.5, z - 0.3], [12.06, 32.4, z - 0.3], [12.06, 32.4, z + 0.3]], [1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], FRAME);
      }
}

/** The round house: stone drum with arched windows, glass hall, nine columns with bronze figures, canopy. */
function roundFront(out, detail) {
  const n = pick(detail, 14, 28, 42, 63);
  arcWall(out, 'pale', drum.radius, -180, 180, BASE, DRUM_TOP - 0.01, n, STONE);
  const roofSteps = n;
  for (let i = 0; i < roofSteps; i++) {
    const p = polar(drum.radius - 0.5, -180 + (360 * i) / roofSteps),
      q = polar(drum.radius - 0.5, -180 + (360 * (i + 1)) / roofSteps),
      y = DRUM_TOP - 0.7;
    tri(out, 'roof', [drum.center[0], y, drum.center[1]], [p[0], y, p[1]], [q[0], y, q[1]], ROOF);
  }
  ring(out, 'pale', drum.radius - 0.5, DRUM_TOP, drum.radius + 0.35, DRUM_TOP, -180, 180, roofSteps, WHITE);
  arcWall(out, 'pale', drum.radius + 0.35, -180, 180, 24.3, DRUM_TOP, n, WHITE);
  if (detail > 0) ring(out, 'pale', drum.radius, 24.3, drum.radius + 0.35, 24.3, -180, 180, n, SHADE, false);
  // Parapet's inner side.
  for (let i = 0; detail > 0 && i < roofSteps; i++) {
    const p = polar(drum.radius - 0.5, -180 + (360 * i) / roofSteps),
      q = polar(drum.radius - 0.5, -180 + (360 * (i + 1)) / roofSteps);
    quad4(out, 'pale', [q[0], DRUM_TOP - 0.7, q[1]], [p[0], DRUM_TOP - 0.7, p[1]], [p[0], DRUM_TOP, p[1]], [q[0], DRUM_TOP, q[1]], WHITE);
  }
  const window = (deg, y, w, h, color, r = drum.radius) => {
    const P = polar(r + 0.02, deg - 4),
      Q = polar(r + 0.02, deg + 4);
    const F = wallFace(P, Q);
    if (detail === 1) pane(out, 'glass', F, F.length / 2 - w / 2, F.length / 2 + w / 2, y, y + h, 0.07, color);
    else hole(out, detail, F, F.length / 2, y, w, h, { head: 'round', glassSlot: 'glass', frameSlot: 'pale', frame: WHITE, glass: color, frameWidth: 0.3, frameDepth: 0.24, d: 0.1, sill: true });
  };
  for (let i = 0; i < 21; i++) {
    const deg = -1.5 + i * (360 / 21),
      back = Math.abs(((deg + 180) % 360) - 180) > 112;
    if (back) continue;
    if (detail > 0) window(deg, 20.6, 1.45, 2.6, PANE[i % 3]);
  }
  if (detail === 0) arcWall(out, 'glass', drum.radius + 0.25, -110, 110, 20.9, 22.9, 8, PANE[0]);
  // Two storeys of taller arches where the drum shows beside the hall.
  for (const side of [1, -1])
    for (const deg of [90, 99.5, 109]) if (detail > 0) for (const [y, h] of [[5, 4.4], [11.6, 5.6]]) window(side * deg, y, 1.9, h, PANE[(deg | 0) % 3]);

  // Glass hall behind the columns.
  const [h0, h1] = [-79, 77],
    panes = pick(detail, 8, 16, 24, 48);
  arcWall(out, 'glass', bow.glass, h0, h1, 0.4, 19.4, panes, (i) => HALL[(i * 2) % 3]);
  arcWall(out, 'base', bow.glass + 0.12, h0, h1, BASE, 0.5, panes, SHADE);
  for (const deg of [h0, h1]) {
    const p = polar(drum.radius - 0.2, deg),
      q = polar(bow.glass, deg);
    const { F } = face(p, q, polar(17, deg + (deg > 0 ? -10 : 10)));
    pane(out, 'glass', F, 0, F.length, BASE, 19.4, 0, GLASS[2]);
  }
  if (detail > 1) {
    for (let i = 0; i <= 24; i++) {
      const p = polar(bow.glass + 0.06, h0 + ((h1 - h0) * i) / 24);
      beam(out, 'metal', [p[0], 0.4, p[1]], [p[0], 19.2, p[1]], 0.1, 0.1, FRAME);
    }
    for (const y of [4.4, 7.6, 10.8, 14, 17]) arcWall(out, 'metal', bow.glass + 0.09, h0, h1, y - 0.07, y + 0.07, 24, FRAME);
  }
  // Canopy: sloping sheet, dark soffit, pale scalloped edge.
  const [c0, c1] = [-80, 78.5],
    cs = pick(detail, 8, 16, 27, 54);
  ring(out, 'roof', drum.radius, 19.9, bow.canopy, 18.6, c0, c1, cs, WING);
  ring(out, 'metal', drum.radius, 19.3, bow.canopy - 0.4, 17.7, c0, c1, cs, SOFFIT, false);
  for (let i = 0; i < cs; i++) {
    const p = c0 + ((c1 - c0) * i) / cs,
      q = c0 + ((c1 - c0) * (i + 1)) / cs;
    const drop = detail > 1 && i % 3 === 1 ? 0.28 : 0;
    arcWall(out, 'metal', bow.canopy - 0.4, p, q, 17.7 - drop, 18.62, 1, TAN, bow.canopy);
  }
  // Ends of the canopy, where it meets the glass links.
  for (const [deg, turn] of [[c0, 1], [c1, -1]]) {
    const at = (r, y) => [polar(r, deg)[0], y, polar(r, deg)[1]];
    const end = [at(drum.radius, 19.9), at(bow.canopy, 18.6), at(bow.canopy - 0.4, 17.7), at(drum.radius, 19.3)];
    const [u, v] = [1, 3].map((k) => end[k].map((value, axis) => value - end[0][axis]));
    const away = (u[1] * v[2] - u[2] * v[1]) * (polar(1, deg - turn)[0] - polar(1, deg)[0]) + (u[0] * v[1] - u[1] * v[0]) * (polar(1, deg - turn)[1] - polar(1, deg)[1]);
    quad4(out, 'metal', ...(away > 0 ? end : end.reverse()), TAN);
  }
  for (let i = 0; i < 9; i++) {
    const deg = -53 + 13.25 * i,
      p = polar(bow.columns, deg);
    lathe(out, 'pale', p, detail === 0 ? [[0, 0.5, 0.5], [18.4, 0.5, 0.5]] : [[0, 0.62, 0.62], [0.7, 0.5, 0.5], [15.6, 0.44, 0.44], [18.6, detail > 1 ? 1.15 : 0.8, detail > 1 ? 1.15 : 0.8]], pick(detail, 4, 6, 8, 12), STONE, { capTop: false });
    if (detail > 1) {
      const f = polar(bow.columns + 0.55, deg);
      lathe(out, 'bronze', f, [[8.6, 0.12, 0.12], [9.3, 0.42, 0.42], [10.4, 0.3, 0.3], [11, 0.4, 0.4], [11.5, 0.14, 0.14]], 7, PATINA);
      sphere(out, 'bronze', [f[0], 11.75, f[1]], [0.24, 0.3, 0.24], PATINA, 8, 5);
      const g = polar(bow.columns + 0.9, deg + (i % 2 ? 1.6 : -1.6));
      beam(out, 'bronze', [f[0], 11.1, f[1]], [g[0], i % 3 ? 11.9 : 10.5, g[1]], 0.16, 0.16, PATINA);
    }
  }
  // Curved entrance canopy with a balcony on short piers, doors below.
  const es = pick(detail, 3, 6, 10, 16);
  arcWall(out, 'pale', bow.entrance, -24, 24, 4.4, 6.3, es, WHITE);
  ring(out, 'pale', bow.glass, 4.4, bow.entrance, 4.4, -24, 24, es, SHADE, false);
  ring(out, 'pale', bow.glass, 5.3, bow.entrance, 6.3, -24, 24, es, WHITE);
  for (const deg of [-24, 24]) {
    const { F } = face(polar(bow.glass, deg), polar(bow.entrance, deg), polar(21, 0));
    pane(out, 'pale', F, 0, F.length, 4.4, 5.9, 0, WHITE);
  }
  if (detail > 0)
    for (const deg of [-22, -11, 0, 11, 22]) {
      const p = polar(bow.entrance - 0.7, deg);
      lathe(out, 'pale', p, [[BASE, 0.4, 0.4], [4.4, 0.4, 0.4]], pick(detail, 4, 4, 10), STONE, { capTop: false });
    }
  ring(out, 'base', bow.glass, 0.35, bow.entrance + 1.2, 0.35, -40, 40, es, PAVE);
  arcWall(out, 'base', bow.entrance + 1.2, -40, 40, BASE, 0.35, es, PAVE);
}

/** Glass links between drum and wing, blank battered pylons and the flying canopies over them. */
function flanks(out, detail) {
  for (const m of [(p) => p, mirror]) {
    const link = [[14, 20.5], [18.89, 22.5], [23.67, 20.35], [19.47, 13.8], [19.29, 10], [12, 10]].map(m);
    extrude(out, 'glass', link, 0.4, 17.4, GLASS[1], { top: false });
    extrude(out, 'base', link, BASE, 0.4, SHADE, { top: false });
    extrude(out, 'pale', link, 17.4, 18.4, WHITE, { bottom: true, topSlot: 'roof', topColor: ROOF });
    if (detail > 0) {
      const c = m([17, 16]);
      for (const [a, b] of [[1, 2], [2, 3]]) {
        const { F } = face(link[a], link[b], c);
        for (const y of [5.6, 11.6]) fbox(out, 'pale', F, 0, F.length, y, y + 0.55, 0, 0.35, WHITE, { bottom: true });
        for (const u of [0.2, F.length - 0.2]) fbox(out, 'pale', F, u - 0.35, u + 0.35, BASE, 18.4, 0, 0.35, WHITE);
        if (detail > 1) for (let u = 1.6; u < F.length - 1; u += 1.6) fbox(out, 'metal', F, u - 0.05, u + 0.05, 0.4, 17.4, 0, 0.1, FRAME);
      }
    }
    // Pylon, narrowing upwards, with fine courses.
    const foot = pylonRiver.map(m),
      cx = foot.reduce((s, p) => s + p[0], 0) / 4,
      cz = foot.reduce((s, p) => s + p[1], 0) / 4;
    const at = (k, y) => foot.map(([x, z]) => [cx + (x - cx) * k, y, cz + (z - cz) * k]);
    const [lo, hi] = [at(1, BASE), at(0.9, 18.6)];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const pts = [lo[i], lo[j], hi[j], hi[i]];
      quad4(out, 'pale', ...(m === mirror ? pts.reverse() : pts), STONE);
    }
    quad4(out, 'roof', ...(m === mirror ? hi.slice().reverse() : hi), ROOF);
    // Dark glass between the hall and the pylon.
    const g0 = m([20.6, 41.5]),
      g1 = m([24.7, 42.6]);
    const { F } = face(g0, g1, m([18, 30]));
    fbox(out, 'glass', F, 0, F.length, BASE, 17.6, -0.5, 0, GLASS[2]);

    // Canopy: a ribbed sheet that sweeps up and outwards along the pylon.
    const steps = pick(detail, 3, 6, 10, 14);
    const S = (t, w) => {
      const base = [18.6 + 16.4 * t, 47.2 - 12.2 * t];
      const inward = [-0.6 * w, -0.8 * w];
      const p = m([base[0] + inward[0], base[1] + inward[1]]);
      const k = t * t * (3 - 2 * t);
      return [p[0], 17.95 + 4.6 * k - 0.7 * Math.max(0, t - 0.75) - (w > 4 ? 0.25 : 0), p[1]];
    };
    const width = 8.4;
    const under = ([x, y, z]) => [x, y - 0.4, z];
    const put = (slot, pts, color) => quad4(out, slot, ...(m === mirror ? pts.slice().reverse() : pts), color);
    for (let i = 0; i < steps; i++) {
      const [t, u] = [i / steps, (i + 1) / steps];
      const [a, b, c2, d] = [S(t, 0), S(u, 0), S(u, width), S(t, width)];
      put('roof', [a, b, c2, d], WING);
      put('metal', [under(d), under(c2), under(b), under(a)], SOFFIT);
      put('metal', [under(a), under(b), b, a], TAN);
      put('metal', [under(c2), under(d), d, c2], TAN);
    }
    const tip = [S(1, 0), S(1, width)];
    put('metal', [under(tip[0]), under(tip[1]), tip[1], tip[0]], TAN);
    const root = [S(0, width), S(0, 0)];
    put('metal', [under(root[0]), under(root[1]), root[1], root[0]], TAN);
    if (detail > 1)
      for (let i = 0; i <= 14; i++) {
        const [p, q] = [S(i / 14, 0.1), S(i / 14, width - 0.1)];
        beam(out, 'metal', [p[0], p[1] - 0.52, p[2]], [q[0], q[1] - 0.52, q[2]], 0.22, 0.24, WING);
      }
  }
}

/** See-through arch of tan slats from the drum's front over the tower, between two tapering beams. */
function lattice(out, detail) {
  const line = [[43.6, 26.6], [40, 28.2], [34, 31], [27, 33.7], [19, 36], [11, 37.4], [3, 38], [-5, 37.6], [-13, 36.4], [-21, 34.6]];
  const at = (s) => {
    const k = Math.min(line.length - 2, Math.floor(s)),
      f = s - k;
    return [line[k][0] * (1 - f) + line[k + 1][0] * f, line[k][1] * (1 - f) + line[k + 1][1] * f];
  };
  const last = line.length - 1,
    [xl, xm, xr] = [-7.4, 5.3, 18];
  // The front follows the round drum: slats in front of it are shorter.
  const reach = (z) => (z > 30 ? Math.min(12.7, Math.sqrt(Math.max(4, 15.2 ** 2 - (z - drum.center[1]) ** 2))) : 12.7);
  const rows = pick(detail, 9, 16, 34, 46);
  for (let i = detail === 0 ? 1 : 0; i <= rows; i++) {
    const s = (last * i) / rows,
      [z, y] = at(s),
      r = reach(z);
    const w = pick(detail, 1.5, 0.75, 0.26);
    if (detail === 0) {
      const [z2, y2] = at(Math.max(0, s - 0.28));
      for (const up of [1, -1]) {
        const pts = [[xm - r, y, z], [xm - r, y2, z2], [xm + r, y2, z2], [xm + r, y, z]];
        quad4(out, 'roof', ...(up > 0 ? pts : pts.reverse()), TAN);
      }
    } else for (const side of [-1, 1]) beam(out, 'metal', [xm, y + 0.55, z], [xm + side * r, y, z], w, 0.18, TAN);
  }
  if (detail > 0) {
    const posts = pick(detail, 0, [xm], [xl + 3.2, xl + 6.4, xl + 9.6, xm, xr - 9.6, xr - 6.4, xr - 3.2]);
    const parts = pick(detail, 0, 9, 12, 18);
    for (const x of posts)
      for (let i = 0; i < parts; i++) {
        const [a, b] = [at((last * i) / parts), at((last * (i + 1)) / parts)];
        if (Math.abs(x - xm) > reach(a[0])) continue;
        const lift = 0.55 * (1 - Math.abs(x - xm) / 12.7) - 0.25;
        beam(out, 'metal', [x, a[1] + lift, a[0]], [x, b[1] + lift, b[0]], x === xm ? 0.5 : 0.24, 0.3, TAN);
      }
  }
  const pieces = pick(detail, 5, 8, 12, 16);
  for (const x of [xl - 0.5, xr + 0.5])
    for (let i = 0; i < pieces; i++) {
      const [s0, s1] = [1.7 + ((last - 1.7) * i) / pieces, 1.7 + ((last - 1.7) * (i + 1)) / pieces];
      const [a, b] = [at(s0), at(s1)],
        t = (i + 0.5) / pieces,
        deep = 0.35 + 1.25 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.7;
      beam(out, 'pale', [x, a[1] - deep / 2 + 0.2, a[0]], [x, b[1] - deep / 2 + 0.2, b[0]], 0.7, deep, WHITE);
    }
}

/** Stone ship's prow in the pond, its timber rail and neck, and the old theatre's sunken front. */
function prow(out, detail) {
  const along = (path) => {
    const len = [0];
    for (let i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    return (t) => {
      const d = t * len.at(-1),
        i = Math.max(1, len.findIndex((v) => v >= d - 1e-9)),
        f = (d - len[i - 1]) / (len[i] - len[i - 1]);
      return [0, 1].map((n) => path[i - 1][n] * (1 - f) + path[i][n] * f);
    };
  };
  const top = (t) => 1.3 + 7.3 * t ** 3.4,
    steps = pick(detail, 4, 8, 12, 16);
  const smooth = (v) => {
    const c = Math.min(1, Math.max(0, v));
    return c * c * (3 - 2 * c);
  };
  const hull = [along(prowEast), along(prowRiver)];
  // 0 foot, 1 waist, 2 rail: the foot draws in and the stem leans forward towards the tip.
  const at = (k, t, level) => {
    const [x, z] = hull[k](t),
      pull = smooth((t - 0.45) / 0.55) * [1, 0.62, 0][level];
    const axis = 7.4;
    return [x + (axis - x) * 0.42 * pull, [BASE, -0.4 + (top(t) + 0.4) * 0.5, top(t)][level], z - 8.4 * pull];
  };
  const T = Array.from({ length: steps + 1 }, (_, i) => 1 - (1 - i / steps) ** 1.25);
  for (const k of [0, 1])
    for (let i = 0; i < steps; i++)
      for (const level of [0, 1]) {
        const pts = [at(k, T[i], level), at(k, T[i + 1], level), at(k, T[i + 1], level + 1), at(k, T[i], level + 1)];
        if (k === 1) pts.reverse();
        tri(out, 'planks', pts[0], pts[1], pts[2], level ? PLANK : PLANK_DARK);
        tri(out, 'planks', pts[0], pts[2], pts[3], level ? PLANK : PLANK_DARK);
      }
  // Deck behind the rail; it rises from the forecourt towards the stem.
  const deck = (t) => Math.max(0.12, top(t) - 1.25);
  const start = 0.34;
  /** Point just inside the hull at a height, so nothing shows through the leaning stem. */
  const skin = (k, t, y) => {
    const f = Math.min(1, Math.max(0, ((y + 0.4) / (top(t) + 0.4) - 0.5) * 2));
    const [mid, rail] = [at(k, t, 1), at(k, t, 2)];
    const [x, z] = [0, 2].map((n) => mid[n] + (rail[n] - mid[n]) * f);
    return [x + (7.4 - x) * 0.035, y, z - 0.15 * f * t];
  };
  for (let i = 0; i < steps; i++) {
    const [t, u] = [start + ((0.985 - start) * i) / steps, start + ((0.985 - start) * (i + 1)) / steps];
    const inner = (k, v) => skin(k, v, deck(v));
    const [a, b, c, d] = [inner(0, t), inner(0, u), inner(1, u), inner(1, t)];
    tri(out, 'base', a, b, c, PAVE);
    tri(out, 'base', a, c, d, PAVE);
    if (i === 0) {
      // Its lower edge goes into the ground.
      const [A, D] = [a, d].map(([x, , z]) => [x, BASE, z]);
      tri(out, 'base', A, a, d, PAVE);
      tri(out, 'base', A, d, D, PAVE);
    }
  }
  // Inner face of the bulwark, from the forecourt's end to the stem, and its two blunt ends.
  for (const k of [0, 1]) {
    const foot = (t) => skin(k, t, t > start ? deck(t) - 0.3 : -0.5);
    const face4 = (pts) => {
      const q = k === 1 ? pts.slice().reverse() : pts;
      tri(out, 'planks', q[0], q[1], q[2], PLANK);
      tri(out, 'planks', q[0], q[2], q[3], PLANK);
    };
    for (let i = 0; i < steps; i++) face4([foot(T[i + 1]), foot(T[i]), at(k, T[i], 2), at(k, T[i + 1], 2)]);
    const end = [foot(0), at(k, 0, 0), at(k, 0, 2)];
    tri(out, 'planks', ...(k === 1 ? end.reverse() : end), PLANK);
  }
  for (const k of detail > 0 ? [0, 1] : [])
    for (let i = 0; i < steps; i++) {
      const [a, b] = [at(k, T[i], 2), at(k, T[i + 1], 2)];
      beam(out, 'metal', [a[0], a[1] + 0.12, a[2]], [b[0], b[1] + 0.12, b[2]], 0.5, 0.26, TIMBER);
    }
  // Plank joints that follow the sheer.
  if (detail > 1)
    for (const k of [0, 1])
      for (let j = 1; j < 8; j += detail > 2 ? 1 : 2)
        for (let i = 3; i < steps; i++) {
          const f = j / 8;
          const mix = (t) => {
            const [lo, mid, hi] = [0, 1, 2].map((l) => at(k, t, l));
            const water = [0, 1, 2].map((n) => lo[n] + (mid[n] - lo[n]) * 0.4);
            const p = f < 0.5 ? water.map((v, n) => v + (mid[n] - v) * f * 2) : mid.map((v, n) => v + (hi[n] - v) * (f - 0.5) * 2);
            return p;
          };
          beam(out, 'planks', mix(T[i]), mix(T[i + 1]), 0.09, 0.09, PLANK_DARK);
        }
  // Timber cap and the long neck with pegs that reaches over the water.
  const [sx, sz] = prowEast.at(-1);
  beam(out, 'metal', [sx, 8.9, sz - 3.4], [sx, 9.1, sz + 0.8], 1.9, 0.6, TIMBER);
  const neck = [[sx, 9, sz - 1.6], [sx, 16.2, sz + 9]];
  beam(out, 'metal', ...neck, 0.52, 0.52, TIMBER);
  if (detail > 1)
    for (const t of [0.35, 0.52, 0.69, 0.84, 0.94]) {
      const p = neck[0].map((v, n) => v + (neck[1][n] - v) * t);
      beam(out, 'metal', [p[0] - 0.75, p[1], p[2]], [p[0] + 0.75, p[1], p[2]], 0.16, 0.16, LEAD);
    }

  // The old theatre's front lies tilted in the water: gable end low, base high.
  const { center, along: dir, width, length } = oldFront;
  const n = [dir[1], -dir[0]];
  const lay = (u, v, lift = 0) => [center[0] + dir[0] * u + n[0] * v, 0.35 + 1.35 * smooth(u / length + 0.5) + lift, center[1] + dir[1] * u + n[1] * v];
  const half = width / 2;
  const plan = [[length / 2, -half], [length / 2, half], [-length * 0.22, half], [-length / 2, 0], [-length * 0.22, -half]];
  const upper = plan.map(([u, v]) => lay(u, v)),
    lower = upper.map(([x, , z]) => [x, BASE, z]);
  for (let i = 0; i < plan.length; i++) {
    const j = (i + 1) % plan.length;
    const pts = [lower[i], lower[j], upper[j], upper[i]];
    const nx = (pts[1][2] - pts[0][2]) * 1,
      nz = -(pts[1][0] - pts[0][0]);
    const mx = (pts[0][0] + pts[1][0]) / 2 - center[0],
      mz = (pts[0][2] + pts[1][2]) / 2 - center[1];
    const outer = -nx * mx - nz * mz > 0 ? pts : pts.slice().reverse();
    tri(out, 'pale', outer[0], outer[1], outer[2], WHITE);
    tri(out, 'pale', outer[0], outer[2], outer[3], WHITE);
  }
  const lid = (a, b, c) => {
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    tri(out, 'pale', ...(up ? [a, b, c] : [a, c, b]), WHITE);
  };
  lid(upper[0], upper[1], upper[2]);
  lid(upper[0], upper[2], upper[4]);
  lid(upper[2], upper[3], upper[4]);
  if (detail > 0)
    for (const v of [-half * 0.62, 0, half * 0.62]) {
      // Three arched openings of the portal as dark insets.
      const w = width * 0.105;
      const pts = [[length * 0.42, -w], [length * 0.42, w], [0.3, w], [-0.9, w * 0.6], [-1.3, 0], [-0.9, -w * 0.6], [0.3, -w]].map(([u, q]) => lay(u, v + q, 0.09));
      for (let i = 1; i + 1 < pts.length; i++) {
        const [a, b, c] = [pts[0], pts[i], pts[i + 1]];
        const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
        tri(out, 'glass', ...(up ? [a, b, c] : [a, c, b]), GLASS[2]);
      }
    }
}

/** Two tall free-standing columns with a figure on top, either side of the round front. */
function figures(out, detail) {
  for (const p of statueColumns) {
    if (detail === 0) {
      lathe(out, 'pale', p, [[BASE, 0.6, 0.6], [21, 0.6, 0.6], [24, 0.3, 0.3]], 4, STONE);
      continue;
    }
    lathe(out, 'pale', p, [[BASE, 0.75, 0.75], [0.8, 0.75, 0.75], [0.9, 0.55, 0.55], [20, 0.45, 0.45], [20.8, 0.78, 0.78], [21, 0.78, 0.78]], pick(detail, 5, 6, 12), STONE);
    lathe(out, 'pale', p, [[21, 0.5, 0.42], [22.4, 0.34, 0.3], [23.2, 0.48, 0.34], [23.7, 0.16, 0.16]], pick(detail, 4, 6, 9), WHITE);
    if (detail > 1) {
      sphere(out, 'pale', [p[0], 24, p[1]], [0.24, 0.3, 0.26], WHITE, 8, 5);
      beam(out, 'pale', [p[0], 23.2, p[1]], [p[0] + 0.5, 24.7, p[1] + 0.1], 0.18, 0.18, WHITE);
    }
  }
}

function build(sink, detail) {
  const out = withFootprintCaps(sink);
  block(out, detail);
  tower(out, detail);
  roundFront(out, detail);
  flanks(out, detail);
  lattice(out, detail);
  prow(out, detail);
  figures(out, detail);
}
const OVER = { over: ['window', 'trim'] };
export const buildSkyline = layered((out) => build(out, 0), OVER);
export const buildDistrict = layered((out) => build(out, 1), OVER);
export const buildStreet = layered((out) => build(out, 2), OVER);
export const buildMaster = layered((out) => build(out, 3), OVER);
