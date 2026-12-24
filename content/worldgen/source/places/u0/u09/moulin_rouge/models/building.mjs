/**
 * The Moulin Rouge, Paris: the cabaret of 1889 on the Boulevard de Clichy as rebuilt after the fire of
 * 1915. The low front with its two flared cinema canopies carries the red windmill and the letters of
 * the name; to the right a six-storey house stands over the entrance, whose bowed marquee and striped
 * turret read "Bal du Moulin Rouge". The halls behind the front (the ballroom and La Machine) fill the
 * block up the slope towards Rue Lepic and are drawn as plain masses.
 *
 * Frame (footprint.json): +Z faces the boulevard, +X runs along it to the south-east (Place Blanche),
 * and the front wall stands at z = 6.6. Y = 0 is the pavement at the entrance; the ground behind rises
 * about five metres. Plan and heights are read from IGN's LiDAR HD surface model, details from
 * photographs. The sails stand still, in the plane the survey caught them in (30 degrees towards the
 * place). One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
};

const CREAM = rgb('e3d6bb'),
  PALE = rgb('efe7d6'),
  BUFF = rgb('cdb98f'),
  BACK = rgb('d8cfbe'),
  RED = rgb('a92f29'),
  MILL = rgb('b2382c'),
  ROSE = rgb('d06a5f'),
  WINE = rgb('7d1522'),
  WHITE = rgb('f1ece2'),
  ZINC = rgb('8c949b'),
  ZINC_B = rgb('7b838b'),
  HOOD = rgb('4a4346'),
  DECK = rgb('8d7259'),
  IRON = rgb('3b3b3f'),
  GLASS = rgb('3a4450'),
  WARM = rgb('6e5a3c'),
  DARK = rgb('241d1c'),
  POSTER = rgb('8f2624'),
  POSTER_B = rgb('6f1f20'),
  AWNING = rgb('b5693c'),
  BRICK = rgb('a5846c');

const FOOT = -3;
const FRONT = 6.6;
const ROOF = 7.4;

// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);


/** A convex flat polygon turned to face `dir`. */
function facing(out, slot, points, dir, color) {
  const [a, b, c] = points,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}


const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
/** The tangent plane of a round wall at angle a; u = 0 is its middle. */
const tangent = ([x, z], r, a) =>
  facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

/** Four walls, open above and below. */
function walls(out, slot, [x0, z0, x1, z1], y, Y, color) {
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]])
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
}


/** A ridge roof over [x0, z0, x1, z1] running along `axis`; each end is a hip of that run, or a gable (0)
 * closed with `end` stone. `ridge` moves the ridge off the middle. */
function roof(out, slot, [x0, z0, x1, z1], y, Y, axis, color, { hips = [null, null], over = 0.35, ridge, gable, eaves = true } = {}) {
  const P = (a, h, c) => (axis === 'x' ? [a, h, c] : [c, h, a]);
  const [A, B, C, D] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const m = ridge ?? (C + D) / 2,
    [ha, hb] = hips.map((v) => (v === null ? Math.min((D - C) / 2, (B - A) / 2 - 0.05) : v)),
    a0 = ha ? A - over : A,
    b0 = hb ? B + over : B,
    c = C - over,
    d = D + over,
    side = (s) => P(0, 0.7, s);
  const ra = P(A + ha, Y, m),
    rb = P(B - hb, Y, m);
  facing(out, slot, [P(a0, y, d), P(b0, y, d), rb, ra], side(1), color);
  facing(out, slot, [P(a0, y, c), P(b0, y, c), rb, ra], side(-1), color);
  if (ha) facing(out, slot, [P(a0, y, c), P(a0, y, d), ra], P(-1, 0.7, 0), color);
  else if (gable) facing(out, gable[0], [P(A, y, C), P(A, y, D), ra], P(-1, 0, 0), gable[1]);
  if (hb) facing(out, slot, [P(b0, y, c), P(b0, y, d), rb], P(1, 0.7, 0), color);
  else if (gable) facing(out, gable[0], [P(B, y, C), P(B, y, D), rb], P(1, 0, 0), gable[1]);
}


/** A plain block: four walls and a flat top of its own. */
function mass(out, rect, y, Y, wall, [slot, color]) {
  const [x0, z0, x1, z1] = rect;
  walls(out, 'render', rect, y, Y, wall);
  quad4(out, slot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], color);
  quad4(out, 'render', [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], wall);
}

/** Letters as strokes in a box one wide and one high. */
const GLYPH = {
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.36], [0.8, 0.36]]],
  B: [[[0, 0], [0, 1], [0.7, 1], [1, 0.8], [0.7, 0.53], [1, 0.27], [0.7, 0], [0, 0]], [[0, 0.53], [0.7, 0.53]]],
  C: [[[1, 0.8], [0.7, 1], [0.3, 1], [0, 0.76], [0, 0.24], [0.3, 0], [0.7, 0], [1, 0.2]]],
  D: [[[0, 0], [0, 1], [0.6, 1], [1, 0.74], [1, 0.26], [0.6, 0], [0, 0]]],
  E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.52], [0.75, 0.52]]],
  F: [[[1, 1], [0, 1], [0, 0]], [[0, 0.52], [0.75, 0.52]]],
  G: [[[1, 0.8], [0.7, 1], [0.3, 1], [0, 0.76], [0, 0.24], [0.3, 0], [0.7, 0], [1, 0.2], [1, 0.48], [0.6, 0.48]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.52], [1, 0.52]]],
  I: [[[0.5, 0], [0.5, 1]]],
  L: [[[0, 1], [0, 0], [1, 0]]],
  M: [[[0, 0], [0, 1], [0.5, 0.35], [1, 1], [1, 0]]],
  N: [[[0, 0], [0, 1], [1, 0], [1, 1]]],
  O: [[[0.3, 0], [0.7, 0], [1, 0.24], [1, 0.76], [0.7, 1], [0.3, 1], [0, 0.76], [0, 0.24], [0.3, 0]]],
  R: [[[0, 0], [0, 1], [0.7, 1], [1, 0.76], [0.7, 0.48], [0, 0.48]], [[0.5, 0.48], [1, 0]]],
  U: [[[0, 1], [0, 0.24], [0.3, 0], [0.7, 0], [1, 0.24], [1, 1]]],
};
function letter(out, F, char, u, y, width, height, d, stroke, color) {
  for (const line of GLYPH[char])
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]],
        length = Math.hypot((b[0] - a[0]) * width, (b[1] - a[1]) * height),
        e = (stroke * 0.42) / length;
      const at = (t) => F.P(u + (a[0] + (b[0] - a[0]) * t) * width, y + (a[1] + (b[1] - a[1]) * t) * height, d);
      beam(out, 'paint', at(-e), at(1 + e), stroke, stroke, color);
    }
}
/** Relative widths, so that M is wide and I is narrow. */
const SPAN = { M: 1.25, I: 0.35, L: 0.8, E: 0.85, ' ': 1.1 };
function spaced(text) {
  let at = 0;
  const list = [...text].map((char) => {
    const w = SPAN[char] ?? 1,
      item = { char, at, w };
    at += w + 0.32;
    return item;
  });
  return { list, total: at - 0.32 };
}

// ------------------------------------------------------------------------------ the low front

const S = facade([0, FRONT], [1, 0]);

/** A cinema canopy between x = a and b: a hollow soffit rising to a flat fascia. */
function canopy(out, detail, a, b, low, reach, color) {
  const high = ROOF - 0.62;
  const line = detail > 1
    ? [[0.02, low], [reach * 0.42, low + (high - low) * 0.22], [reach * 0.78, low + (high - low) * 0.56], [reach, high]]
    : [[0.02, low], [reach, high]];
  for (let i = 0; i + 1 < line.length; i++)
    facing(out, 'paint', [S.P(a, line[i][1], line[i][0]), S.P(b, line[i][1], line[i][0]), S.P(b, line[i + 1][1], line[i + 1][0]), S.P(a, line[i + 1][1], line[i + 1][0])], [0, -1, 0.4], color);
  const top = ROOF + 0.08;
  flat(out, 'render', S, a, b, high, top, reach, PALE);
  quad4(out, 'render', S.P(a, top, reach), S.P(b, top, reach), S.P(b, top, -0.3), S.P(a, top, -0.3), PALE);
  for (const [u, s] of [[a, -1], [b, 1]])
    facing(out, 'render', [S.P(u, low, 0.02), ...line.slice(1).map(([d, y]) => S.P(u, y, d)), S.P(u, top, reach), S.P(u, top, 0.02)], [s, 0, 0], CREAM);
  // Ribs of the pressed soffit.
  if (detail > 2)
    for (let u = a + 0.7; u < b - 0.3; u += 0.7)
      for (let i = 0; i + 1 < line.length; i++)
        beam(out, 'paint', S.P(u, line[i][1] - 0.02, line[i][0]), S.P(u, line[i + 1][1] - 0.02, line[i + 1][0]), 0.09, 0.07, BUFF);
}

function lowFront(out, detail) {
  const x0 = -6.2,
    x1 = 16.7,
    split = 1.6;
  mass(out, [x0, -5.8, x1, FRONT], FOOT, ROOF, CREAM, ['zinc', DECK]);
  // Doors, tickets and posters.
  fbox(out, 'paint', S, split, 15.8, 2.95, 5.65, 0, 0.32, POSTER, { bottom: true });
  fbox(out, 'paint', S, x0 + 0.15, split - 0.12, 2.95, 5.5, 0, 0.3, POSTER_B, { bottom: true });
  flat(out, 'glass', S, split + 0.1, 15.7, 0.15, 2.85, detail > 1 ? 0.08 : 0.14, DARK);
  flat(out, 'paint', S, x0 + 0.2, split - 0.2, 0.5, 2.85, detail > 1 ? 0.06 : 0.14, RED);
  if (detail > 1) {
    const bays = 9;
    for (let i = 0; i <= bays; i++) {
      const u = split + 0.16 + (i / bays) * (15.6 - split - 0.12);
      fbox(out, 'paint', S, u - 0.07, u + 0.07, 0.1, 2.95, 0, 0.18, WINE);
    }
    fbox(out, 'paint', S, split + 0.1, 15.7, 2.35, 2.5, 0, 0.17, WINE, { bottom: true });
    fbox(out, 'paint', S, x0 + 0.1, 15.8, 2.8, 2.97, 0, 0.7, RED, { bottom: true });
    for (const u of [-5.2, -3.7, -2.2, -0.7]) flat(out, 'glass', S, u, u + 0.95, 1.1, 2.3, 0.12, GLASS);
  }
  // The boards' lettering: the club on the left, the revue on the right.
  if (detail > 1) {
    const words = [['LA MACHINE', x0 + 0.9, 6, 3.85, 0.75, 0.36, 0.13, WHITE], ['FEERIE', 5.2, 7.2, 3.55, 1.5, 0.38, 0.22, ROSE]];
    for (const [text, from, width, y, height, d, stroke, color] of words) {
      const { list, total } = spaced(text),
        k = width / total;
      for (const { char, at, w } of list) if (char !== ' ') letter(out, S, char, from + at * k, y, w * k, height, d, stroke, color);
    }
  }
  canopy(out, detail, x0, split - 0.05, 5.5, 1, BUFF);
  canopy(out, detail, split, 15.85, 5.65, 1.35, BUFF);
  fbox(out, 'render', S, 15.85, x1, FOOT, ROOF + 0.12, 0, 0.42, CREAM);
  if (detail > 1) {
    // Rails along the terrace, and the name standing on the canopy.
    const rail = detail > 2 ? 0.07 : 0.1;
    for (const y of detail > 2 ? [ROOF + 0.55, ROOF + 1.05] : [ROOF + 1])
      beam(out, 'paint', S.P(x0 + 0.2, y, 0.1), S.P(x1 - 0.1, y, 0.1), rail, rail, WHITE);
    for (let i = 0; i <= (detail > 2 ? 14 : 7); i++) {
      const u = x0 + 0.2 + (i / (detail > 2 ? 14 : 7)) * (x1 - x0 - 0.3);
      beam(out, 'paint', S.P(u, ROOF, 0.1), S.P(u, ROOF + 1.08, 0.1), rail, rail, WHITE);
    }
    const { list, total } = spaced('MOULIN ROUGE'),
      k = 13 / total;
    for (const { char, at, w } of list)
      if (char !== ' ') letter(out, S, char, -3.4 + at * k, ROOF + 0.24, w * k, 1.16, 0.8, detail > 2 ? 0.17 : 0.2, RED);
    for (const y of [ROOF + 0.2]) beam(out, 'paint', S.P(-3.6, y, 0.62), S.P(9.8, y, 0.62), 0.08, 0.16, WINE);
  } else fbox(out, 'paint', S, -3.4, 9.6, ROOF + 0.3, ROOF + 1.3, 0.75, 0.9, RED, { bottom: true });
}

// ------------------------------------------------------------------------------ the windmill

const MILL_AT = [5.5, 1.8];
const TURN = (30 * Math.PI) / 180;
/** The plane of the sails: u to the right of someone facing the mill, d towards them. */
const SAILS = facade([MILL_AT[0] + Math.sin(TURN) * 4.2, MILL_AT[1] + Math.cos(TURN) * 4.2], [Math.cos(TURN), -Math.sin(TURN)]);
const HUB = 16.35;

function mill(out, detail) {
  const [x, z] = MILL_AT,
    sides = pick(detail, 10, 12, 24, 24),
    turn = Math.PI / 2 - TURN + Math.PI / sides;
  const drum = detail > 1
    ? [[ROOF, 3.2], [ROOF + 1.6, 3.1], [12.85, 2.98], [12.9, 3.1], [13.12, 3.1], [13.17, 2.96], [15.35, 2.96]]
    : [[ROOF, 3.2], [15.35, 2.96]];
  lathe(out, 'paint', MILL_AT, drum.map(([y, r]) => [y, r, r]), sides, MILL, { rotation: turn, capTop: false });
  // The hood: a wide brim and a low cone, dark inside.
  lathe(out, 'zinc', MILL_AT, [[15.2, 3.86, 3.86], [15.36, 3.95, 3.95], [15.78, 3, 3], [16.2, 2, 2], [16.85, 0.95, 0.95], [17.3, 0, 0]].filter((_, i) => detail > 1 || [0, 1, 3, 5].includes(i)).map(([y, a, b]) => [y, a, b]), sides, HOOD, { rotation: turn, capTop: false, capBottom: true });
  if (detail > 0) {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const F = tangent(MILL_AT, 3.04 * Math.cos(Math.PI / sides) + (detail > 1 ? 0 : 0.06), Math.PI / 2 - TURN + ((i + (detail > 1 ? 0 : 0.5)) / n) * 2 * Math.PI);
      const w = 0.36,
        shape = (g) => [[-w - g, 9.9 - g], [w + g, 9.9 - g], [w + g, 11.15 + g * 0.5], [0, 11.75 + g * 1.3], [-w - g, 11.15 + g * 0.5]];
      fan(out, 'glass', shape(0).map(([u, y]) => F.P(u, y, detail > 1 ? 0.08 : 0.12)), GLASS);
      if (detail < 2) continue;
      const a = shape(0),
        b = shape(0.1);
      for (let k = 0; k < 5; k++) {
        const m = (k + 1) % 5;
        quad4(out, 'paint', F.P(...b[k], 0.13), F.P(...b[m], 0.13), F.P(...a[m], 0.13), F.P(...a[k], 0.13), RED);
        quad4(out, 'paint', F.P(...b[k], -0.1), F.P(...b[m], -0.1), F.P(...b[m], 0.13), F.P(...b[k], 0.13), RED);
        if (detail > 2) quad4(out, 'paint', F.P(...a[k], 0.13), F.P(...a[m], 0.13), F.P(...a[m], 0.08), F.P(...a[k], 0.08), RED);
      }
      if (detail > 2) {
        for (const [p, q] of [[[-w, 10.1], [w, 10.85]], [[-w, 10.75], [w * 0.6, 11.4]], [[w, 10.1], [-w, 10.85]], [[w, 10.75], [-w * 0.6, 11.4]]])
          beam(out, 'paint', F.P(...p, 0.12), F.P(...q, 0.12), 0.05, 0.05, WARM);
        // The small lozenge over and between the windows.
        const G = tangent(MILL_AT, 3.0 * Math.cos(Math.PI / sides), Math.PI / 2 - TURN + ((i + 0.5) / n) * 2 * Math.PI);
        fan(out, 'glass', [G.P(-0.22, 12.2, 0.09), G.P(0, 12.02, 0.09), G.P(0.22, 12.2, 0.09), G.P(0, 12.38, 0.09)], DARK);
      }
    }
  }
  // Windshaft and hub.
  const c = Math.cos(TURN),
    s = Math.sin(TURN);
  beam(out, 'paint', [x + s * 1.6, HUB, z + c * 1.6], SAILS.P(0, HUB, 0.02), 0.7, 0.7, MILL);
  const disc = (r, d0, d1, n, color) => {
    const at = (i, d) => SAILS.P(r * Math.cos((i / n) * 2 * Math.PI), HUB + r * Math.sin((i / n) * 2 * Math.PI), d);
    fan(out, 'paint', Array.from({ length: n }, (_, i) => at(i, d1)), color);
    fan(out, 'paint', Array.from({ length: n }, (_, i) => at(n - i, d0)), color);
    for (let i = 0; i < n; i++) quad4(out, 'paint', at(i, d0), at(i + 1, d0), at(i + 1, d1), at(i, d1), color);
  };
  disc(0.72, -0.12, 0.16, pick(detail, 6, 8, 12, 16), RED);
  if (detail > 2) {
    disc(0.5, 0.16, 0.23, 16, ROSE);
    disc(0.26, 0.23, 0.32, 12, RED);
  }
  for (let i = 0; i < 4; i++) {
    const a = ((41 + 90 * i) * Math.PI) / 180,
      rail = pick(detail, 0.3, 0.2, 0.15, 0.13);
    const P = (r, v, d = 0) => SAILS.P(r * Math.cos(a) - v * Math.sin(a), HUB + r * Math.sin(a) + v * Math.cos(a), d);
    const half = (r) => 0.3 + (r / 7.1) * 0.46;
    const [r0, r1] = [0.6, 7.1];
    if (detail === 0) {
      for (const v of [-1, 1]) beam(out, 'paint', P(r0, v * half(r0)), P(r1, v * half(r1)), rail, 0.15, RED);
      for (const r of [3.6, 7]) beam(out, 'paint', P(r, -half(r)), P(r, half(r)), rail, 0.15, RED);
      continue;
    }
    for (const v of [-1, 0, 1]) beam(out, 'paint', P(r0, v * half(r0)), P(r1, v * half(r1)), v ? rail : rail * 1.15, rail, RED);
    const n = pick(detail, 2, 5, 8, 8);
    for (let k = 0; k <= n; k++) {
      const r = r0 + 0.5 + ((r1 - r0 - 0.55) * k) / n,
        q = r0 + 0.5 + ((r1 - r0 - 0.55) * (k + 1)) / n,
        h = half(r) + 0.12;
      beam(out, 'paint', P(r, -h, 0.05), P(r, h, 0.05), rail * 0.85, rail * 0.85, RED);
      if (detail > 1 && k < n)
        for (const v of [-1, 1]) {
          beam(out, 'paint', P(r, v * half(r)), P(q, 0), 0.07, 0.07, ROSE);
          if (detail > 2) beam(out, 'paint', P(r, 0), P(q, v * half(q)), 0.07, 0.07, ROSE);
        }
    }
  }
}

// ------------------------------------------------------------------------------ the house over the entrance

const HOUSE = [16.7, 24.2];
const DOOR = [17.35, 23.6];
const BOW = { x: 20.45, half: 3.78, depth: 2.35 };
const bowAt = (t, g = 0) => [BOW.x - (BOW.half + g) * Math.cos(t), FRONT + (BOW.depth + g) * Math.sin(t)];

/** A bowed band of the marquee, closed above or below where that is seen. */
function bow(out, slot, y, Y, grow, n, color, { top, bottom } = {}) {
  const p = Array.from({ length: n + 1 }, (_, i) => bowAt((i / n) * Math.PI, grow));
  for (let i = 0; i < n; i++)
    quad4(out, slot, [p[i][0], y, p[i][1]], [p[i + 1][0], y, p[i + 1][1]], [p[i + 1][0], Y, p[i + 1][1]], [p[i][0], Y, p[i][1]], color);
  if (top) facing(out, slot, p.map(([a, b]) => [a, Y, b]), [0, 1, 0], top);
  if (bottom) facing(out, slot, p.map(([a, b]) => [a, y, b]), [0, -1, 0], bottom);
}

function windowAt(out, detail, F, u, y, w, h, balcony) {
  if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, GLASS);
  flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.06, GLASS);
  const t = 0.09;
  for (const [a, b, c, d] of [[-w / 2 - t, -w / 2, y, y + h], [w / 2, w / 2 + t, y, y + h], [-w / 2 - t, w / 2 + t, y + h, y + h + t]])
    fbox(out, 'render', F, u + a, u + b, c, d, 0, 0.13, PALE, { bottom: true });
  if (detail > 2) {
    fbox(out, 'paint', F, u - 0.04, u + 0.04, y, y + h, 0, 0.11, WHITE);
    fbox(out, 'paint', F, u - w / 2, u + w / 2, y + h * 0.68, y + h * 0.68 + 0.07, 0, 0.1, WHITE);
  }
  fbox(out, 'render', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y - 0.12, y, 0, 0.2, PALE, { bottom: true });
  if (!balcony) return;
  if (detail > 2) {
    for (const Y of [y + 0.08, y + 0.5]) fbox(out, 'paint', F, u - w / 2 - 0.08, u + w / 2 + 0.08, Y, Y + 0.06, 0.16, 0.22, IRON, { bottom: true });
    for (let i = 0; i < 6; i++) {
      const a = u - w / 2 + (i / 5) * w;
      fbox(out, 'paint', F, a - 0.025, a + 0.025, y + 0.08, y + 0.5, 0.16, 0.21, IRON);
    }
  } else fbox(out, 'paint', F, u - w / 2 - 0.08, u + w / 2 + 0.08, y + 0.05, y + 0.45, 0.14, 0.2, IRON, { bottom: true });
}

function house(out, detail) {
  const [x0, x1] = HOUSE;
  // Storeys over an open entrance.
  if (detail > 1) {
    box(out, 'render', [x0, 5.4, -10], [x1, 15.4, FRONT], CREAM, true);
    box(out, 'render', [x0, FOOT, -10], [x1, 5.45, 3.6], CREAM);
    for (const [a, b] of [[x0, DOOR[0]], [DOOR[1], x1]]) box(out, 'render', [a, FOOT, 3.55], [b, 5.45, FRONT], CREAM);
    const D = facade([0, 3.6], [1, 0]);
    flat(out, 'glass', D, DOOR[0], DOOR[1], 0.2, 5.4, 0.05, DARK);
    for (let i = 0; i <= 6; i++) {
      const u = DOOR[0] + 0.1 + (i / 6) * (DOOR[1] - DOOR[0] - 0.2);
      fbox(out, 'paint', D, u - 0.08, u + 0.08, 0.2, 3.1, 0, 0.14, WINE);
      if (detail > 2 && i < 6) flat(out, 'glass', D, u + 0.18, u + 0.82, 0.5, 2.8, 0.09, WARM);
    }
    fbox(out, 'paint', D, DOOR[0], DOOR[1], 3, 3.25, 0, 0.16, WINE, { bottom: true });
    flat(out, 'paint', D, DOOR[0] + 0.8, DOOR[1] - 0.8, 3.6, 4.4, 0.1, rgb('c9a23a'));
    box(out, 'paint', [DOOR[0], FOOT, 3.6], [DOOR[1], 0.2, 7.4], WINE);
  } else {
    box(out, 'render', [x0, FOOT, -10], [x1, 15.4, FRONT], CREAM);
    flat(out, 'glass', S, DOOR[0], DOOR[1], 0.2, 5.4, 0.15, DARK);
  }
  // Fluted red jambs that carry the marquee.
  for (const s of [-1, 1]) {
    const u = s < 0 ? 17.15 : 23.75;
    fbox(out, 'paint', S, u - 0.4, u + 0.4, FOOT, 5.5, 0, 0.85, RED);
    if (detail > 1) for (const g of [-0.25, 0, 0.25]) fbox(out, 'paint', S, u + g - 0.06, u + g + 0.06, 0.9 + Math.abs(g) * 2, 5.2, 0.85, 0.94, WHITE, { bottom: true });
  }
  // The marquee.
  const n = pick(detail, 5, 6, 12, 20);
  bow(out, 'paint', 5.45, 8, 0, n, detail > 1 ? CREAM : RED, { top: detail > 1 ? undefined : WINE, bottom: detail > 1 ? undefined : WINE });
  if (detail > 1) {
    bow(out, 'paint', 7.78, 8.1, 0.14, n, WINE, { top: WINE, bottom: WINE });
    bow(out, 'paint', 5.35, 5.7, 0.14, n, RED, { top: RED, bottom: WINE });
    if (detail > 2) for (const g of [-0.35, -0.7]) bow(out, 'paint', 5.24, 5.36, g, n, WHITE, { bottom: g < -0.5 ? DARK : WHITE });
    // The name round the bow, by distance along it.
    const steps = 200,
      run = [0];
    for (let i = 1; i <= steps; i++) {
      const [a, b] = bowAt(((i - 1) / steps) * Math.PI),
        [c, d] = bowAt((i / steps) * Math.PI);
      run.push(run[i - 1] + Math.hypot(c - a, d - b));
    }
    const angleAt = (l) => (run.findIndex((v) => v >= l) / steps) * Math.PI;
    const { list, total } = spaced('MOULIN ROUGE'),
      k = (run[steps] - 0.5) / total;
    for (const { char, at, w } of list) {
      if (char === ' ') continue;
      const t = angleAt(0.25 + (at + w / 2) * k),
        [a, b] = bowAt(t),
        nx = -Math.cos(t) / BOW.half,
        nz = Math.sin(t) / BOW.depth,
        l = Math.hypot(nx, nz);
      letter(out, facade([a, b], [nz / l, -nx / l]), char, (-w * k) / 2, 5.92, w * k, 1.66, 0.15, detail > 2 ? 0.19 : 0.22, RED);
    }
  }
  // Windows, string courses, cornice with its balcony, and the attic behind.
  const us = [18.0, 19.62, 21.28, 22.9];
  for (const [y, h] of [[8.35, 1.2], [10.45, 1.65], [13.25, 1.65]])
    for (const u of us) {
      windowAt(out, detail, S, u, y, 0.98, h, y > 9);
      if (detail > 1 && y > 10 && y < 11) fbox(out, 'paint', S, u - 0.5, u + 0.5, y + h - 0.28, y + h, 0.1, 0.3, AWNING, { bottom: true });
    }
  const trims = detail > 0 ? [[9.95, 10.12, 0.14], [12.75, 12.95, 0.18], [15.2, 15.5, 0.6]] : [[15.2, 15.5, 0.6]];
  for (const [y, Y, d] of trims) fbox(out, 'render', S, x0, x1, y, Y, 0, d, PALE, { bottom: true });
  box(out, 'render', [x0 + 0.05, 15.4, -9.95], [x1 - 0.05, 17.8, FRONT - 0.8], CREAM);
  roof(out, 'zinc', [x0 + 0.3, -9.9, x1 - 0.3, FRONT - 0.8], 17.8, 19, 'x', ZINC, { hips: [0, 0], over: 0.15 });
  const A = facade([0, FRONT - 0.8], [1, 0]);
  for (const u of us) windowAt(out, detail, A, u, 15.6, 1, 1.75, false);
  if (detail > 1) {
    const N = detail > 2 ? 26 : 0;
    for (const y of [15.65, 16.4]) fbox(out, 'paint', S, x0 + 0.05, x1 - 0.05, y, y + 0.08, 0.46, 0.54, IRON, { bottom: true });
    for (let i = 0; i <= N; i++) if (N) fbox(out, 'paint', S, x0 + 0.08 + (i / N) * (x1 - x0 - 0.22), x0 + 0.13 + (i / N) * (x1 - x0 - 0.22), 15.5, 16.4, 0.47, 0.53, IRON);
    if (!N) fbox(out, 'paint', S, x0 + 0.05, x1 - 0.05, 15.75, 16.4, 0.48, 0.52, IRON, { bottom: true });
  }
  // Party walls with their stacks.
  for (const [a, b] of [[x0, x0 + 0.45], [x1 - 0.45, x1]]) {
    box(out, 'render', [a, 15.3, -4.2], [b, 19.35, FRONT - 0.7], CREAM);
    for (const [c, d] of [[1.4, 3.6], [-3, -1.2]]) {
      box(out, 'render', [a - 0.02, 19.2, c], [b + 0.12, 20.1, d], BRICK);
      if (detail > 2) for (let z = c + 0.3; z < d - 0.1; z += 0.5) lathe(out, 'render', [(a + b) / 2, z], [[20.05, 0.13, 0.13], [20.5, 0.11, 0.11]], 6, AWNING);
    }
  }
  if (detail > 0) turret(out, detail);
}

/** The striped turret on the marquee: "BAL DU". */
function turret(out, detail) {
  const at = [BOW.x, FRONT + 1.35],
    n = detail > 1 ? 16 : 8;
  const P = (r, y, i) => [at[0] + r * Math.cos((i / n) * 2 * Math.PI), y, at[1] + r * Math.sin((i / n) * 2 * Math.PI)];
  lathe(out, 'paint', at, [[7.9, 0.95, 0.95], [8.65, 0.72, 0.72]], n, WINE, { capTop: false });
  if (detail < 2) lathe(out, 'paint', at, [[8.6, 0.7, 0.7], [10.5, 0.7, 0.7]], n, RED, { capTop: false });
  for (const [y, r, up] of detail > 1 ? [[8.65, 0.98, 0.34], [10.45, 1.02, 0.36]] : [[10.45, 1.02, 0.36]])
    for (let i = 0; i < n; i++) {
      const color = i % 2 ? RED : WHITE;
      quad4(out, 'paint', P(r, y, i + 1), P(r, y, i), P(r - 0.04, y + up, i), P(r - 0.04, y + up, i + 1), color);
      if (y > 9) tri(out, 'paint', P(r - 0.04, y + up, i + 1), P(r - 0.04, y + up, i), [at[0], 11.75, at[1]], color);
      else tri(out, 'paint', P(r - 0.04, y + up, i + 1), P(r - 0.04, y + up, i), [at[0], y + up + 0.1, at[1]], WINE);
      tri(out, 'paint', P(r, y, i), P(r, y, i + 1), [at[0], y + 0.02, at[1]], WINE);
    }
  if (detail < 2) return;
  lathe(out, 'paint', at, [[11.6, 0.09, 0.09], [11.95, 0.14, 0.14], [12.15, 0, 0]], 6, RED, { capTop: false });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * 2 * Math.PI,
      [x, z] = [at[0] + 0.72 * Math.cos(a), at[1] + 0.72 * Math.sin(a)];
    beam(out, 'paint', [x, 8.95, z], [x, 10.5, z], 0.1, 0.1, RED);
  }
  lathe(out, 'paint', at, [[8.95, 0.3, 0.3], [10.5, 0.3, 0.3]], 6, WINE, { capTop: false });
  ['B', 'A', 'L'].forEach((char, i) => {
    const a = Math.PI / 2 + ((1 - i) * 52 * Math.PI) / 180;
    letter(out, tangent(at, 0.8, a), char, -0.3, 9.08, 0.6, 1.24, 0.02, 0.15, RED);
  });
  ['D', 'U'].forEach((char, i) => {
    const a = Math.PI / 2 + ((0.5 - i) * 34 * Math.PI) / 180;
    letter(out, tangent(at, 0.88, a), char, -0.15, 8.14, 0.3, 0.42, 0, 0.09, ROSE);
  });
}

// ------------------------------------------------------------------------------ the halls behind

function halls(out, detail) {
  const FLAT = ['zinc', ZINC],
    DIM = ['zinc', ZINC_B];
  // The long wing behind the house, and the low halls beside it.
  walls(out, 'render', [17.2, -36, 24.3, -9.9], FOOT, 16.3, CREAM);
  roof(out, 'zinc', [17.2, -36, 24.3, -9.9], 16.3, 17.4, 'z', ZINC, { hips: [0, 0], over: 0.1, gable: ['render', CREAM] });
  mass(out, [5, -36, 17.3, -5.7], FOOT, 12.4, BACK, DIM);
  mass(out, [-18.6, -16.2, 5.1, -9.3], FOOT, 10.8, BACK, FLAT);
  mass(out, [-6, -9.35, 5.05, -5.75], FOOT, 11, BACK, FLAT);
  mass(out, [-6.5, -36, 5.1, -16.1], FOOT, 8.3, BACK, DIM);
  mass(out, [-19.6, -38, -6.4, -16.1], FOOT, 4.3, BACK, ['zinc', DECK]);
  // The ballroom's block up the slope.
  mass(out, [-19, -61.8, -8.8, -37.8], FOOT, 17.5, BACK, FLAT);
  mass(out, [-9, -61, 8, -37.4], FOOT, 13.6, BACK, DIM);
  mass(out, [-9, -47.4, 8, -37.4], 13, 16.2, BACK, FLAT);
  mass(out, [-4.8, -59.6, 6.2, -48.2], 13, 18.3, BACK, FLAT);
  mass(out, [-13, -69.6, 11, -60.9], FOOT, 13.5, BACK, DIM);
  mass(out, [-16.9, -77.8, 3.8, -69.5], FOOT, 16.8, BACK, FLAT);
  walls(out, 'render', [7.9, -65, 24.2, -36], FOOT, 17.7, BACK);
  roof(out, 'zinc', [7.9, -65, 24.2, -36], 17.7, 20.8, 'x', ZINC, { hips: [0, 0], over: 0.1, ridge: -52, gable: ['render', BACK] });
  mass(out, [24.1, -62.6, 42, -37], FOOT, 19.2, BACK, DIM);
  walls(out, 'render', [24.6, -57, 37.2, -43], 19, 21.6, BACK);
  roof(out, 'zinc', [24.6, -57, 37.2, -43], 21.6, 23.3, 'x', ZINC, { hips: [0, 0], over: 0.1, gable: ['render', BACK] });
  mass(out, [24.1, -37.1, 49.6, -34.3], FOOT, 14.6, BACK, FLAT);
  walls(out, 'render', [41.9, -60.4, 52, -37], FOOT, 26, CREAM);
  roof(out, 'zinc', [41.9, -60.4, 52, -37], 26, 28.3, 'x', ZINC, { hips: [0, 0], over: 0.15, gable: ['render', CREAM] });
  mass(out, [10.9, -65.4, 55.5, -60.3], FOOT, 14.6, BACK, DIM);
  for (const [a, b, c, d] of [[17.2, -36, 24.3, -9.9], [7.9, -65, 24.2, -36], [41.9, -60.4, 52, -37]])
    quad4(out, 'render', [a, FOOT, b], [c, FOOT, b], [c, FOOT, d], [a, FOOT, d], BACK);
  if (detail < 2) return;
  // Vents, lift head and rows of windows on the walls that show over the terrace.
  for (const [lo, hi] of [[[14.6, 19.6, -45.2], [21.4, 21.5, -40]], [[-2.8, 11, -8.6], [-0.4, 12.2, -6.8]], [[8.5, 12.4, -16], [10, 13.6, -12]], [[12, 12.4, -28], [14.4, 13.5, -24]], [[44, 27, -61], [46.8, 28, -58.6]]])
    box(out, 'zinc', lo, hi, ZINC_B);
  const row = (F, a, b, count, y, h) => {
    for (let i = 0; i < count; i++) windowAt(out, 2, F, a + ((i + 0.5) / count) * (b - a), y, 1, h, false);
  };
  row(facade([0, -36], [1, 0]), 8.4, 16.8, 4, 13.6, 1.8);
  row(facade([0, -37], [1, 0]), 42.2, 51.7, 5, 16.6, 1.9);
  row(facade([0, -37], [1, 0]), 42.2, 51.7, 5, 20, 1.9);
  row(facade([0, -37], [1, 0]), 42.2, 51.7, 5, 23.2, 1.7);
  row(facade([0, -37.8], [1, 0]), -18.6, -9.4, 4, 8.6, 1.8);
  row(facade([0, -37.8], [1, 0]), -18.6, -9.4, 4, 12.6, 1.8);
  row(facade([0, -37.4], [1, 0]), -8.4, 4.6, 6, 10.2, 1.8);
}

function build(out, detail) {
  lowFront(out, detail);
  mill(out, detail);
  house(out, detail);
  halls(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['render', 'zinc', 'paint', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
