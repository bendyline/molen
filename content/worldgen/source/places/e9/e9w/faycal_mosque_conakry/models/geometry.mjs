/**
 * Grande Mosquée Fayçal on the outline OpenStreetMap maps (relation 6638722): a hall stepped in
 * four sizes, an open court behind the porch at each end, four minarets beside the two low wings
 * and five gold domes over a green metal roof. +X runs along the short side to the east, +Z to the
 * south. Heights were read from cameras fitted to two open aerial photographs.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tower,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.92, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.88, metallic: 0 },
  ceramic: { graph: 'tile_glazed', slot: 'trim', roughness: 0.6, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.72, metallic: 0.1 },
  gold: {
    localRef: 'palette:#ffffff',
    slot: 'trim',
    roughness: 0.32,
    metallic: 0.55,
    name: 'Polished gold dome sheets',
  },
  window: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.55,
    metallic: 0.08,
    name: 'Dark lattice screens',
  },
};

const apricot = rgb('d8a883');
const shadeWall = rgb('cb9c78');
const cream = rgb('ebe3d3');
const turquoise = rgb('3cb4b8');
const teal = rgb('2f9d93');
const tile = rgb('7cc2bd');
const lattice = rgb('4c4b47');
const plinth = rgb('4b4643');
const paving = rgb('c9c2b2');
const sage = rgb('8fa98c');
const sageDark = rgb('6d8a70');
const flashing = rgb('d5d1c4');
const goldLight = rgb('d9a92e');
const goldDeep = rgb('c3922a');
const black = rgb('2b2a26');

const BASE = -4.6;
const EAVE = 13.5;
const TOP = 14.5;

/** Corner list of the hall with both courts and porches cut out as notches. */
const quarter = [
  [38.6, -39.6],
  [29.6, -39.6],
  [29.6, -56.2],
  [18.4, -56.2],
  [18.4, -62],
  [12.9, -62],
  [12.9, -40.5],
];
const mirrorX = (ring) => ring.map(([x, z]) => [-x, z]).reverse();
const mirrorZ = (ring) => ring.map(([x, z]) => [x, -z]).reverse();
const north = [...quarter, ...mirrorX(quarter)];
/** Counterclockwise seen from above, so wallFace(ring[i], ring[i + 1]) looks out. */
const outline = [...north, ...mirrorZ(north)];

/** Moves every corner of a right-angled ring outward (inward when negative). */
function offset(ring, d) {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[(i + 1) % ring.length];
    const n1 = facade(a, [p[0] - a[0], p[1] - a[1]]).normal;
    const n2 = facade(p, [b[0] - p[0], b[1] - p[1]]).normal;
    return [p[0] + d * (n1[0] + n2[0]), p[1] + d * (n1[1] + n2[1])];
  });
}

function pane(out, slot, F, u, y0, w, h, d, color, pointed = false, steps = 3) {
  const half = w / 2;
  const rise = half * 1.15;
  const head = pointed
    ? pointedArch(half, rise, steps).map(([du, dy]) => [u + du, y0 + h - rise + dy])
    : [
        [u - half, y0 + h],
        [u + half, y0 + h],
      ];
  const ring = [[u - half, y0], [u + half, y0], ...head.reverse()];
  fan(
    out,
    slot,
    ring.map(([a, y]) => F.P(a, y, d)),
    color,
  );
}

/** A sloping turquoise canopy of tiles on a wall, from yHigh at the wall to yLow at its edge. */
function hood(out, F, u0, u1, yLow, yHigh, depth, color = turquoise, trim = [0, 0], plain = false) {
  const a = F.P(u0, yHigh, 0);
  const b = F.P(u1, yHigh, 0);
  const c = F.P(u1 + trim[1], yLow, depth);
  const d = F.P(u0 - trim[0], yLow, depth);
  const drop = ([x, y, z]) => [x, y - 0.22, z];
  quad4(out, 'ceramic', d, c, b, a, color);
  if (plain) return;
  quad4(out, 'ceramic', drop(d), drop(c), c, d, color);
  quad4(out, 'ceramic', F.P(u0, yLow - 0.22, 0), F.P(u1, yLow - 0.22, 0), drop(c), drop(d), color);
  if (!trim[0]) fan(out, 'ceramic', [F.P(u0, yLow - 0.22, 0), drop(d), d, a], color);
  if (!trim[1]) fan(out, 'ceramic', [drop(c), F.P(u1, yLow - 0.22, 0), b, c], color);
}

/** The tall pointed window bays of the prayer hall. */
function tallArch(out, F, u, detail) {
  const steps = detail === 2 ? 4 : 2;
  pane(out, 'ceramic', F, u, 0.95, 3.5, 9.7, 0.05, turquoise, detail > 0, steps);
  if (!detail) return pane(out, 'window', F, u, 1.2, 2.3, 8.8, 0.12, lattice);
  pane(out, 'plaster', F, u, 1.0, 2.85, 9.2, 0.11, cream, true, steps);
  pane(out, 'window', F, u, 1.15, 2.3, 3.6, 0.17, lattice);
  pane(out, 'window', F, u, 5.5, 2.3, 0.9, 0.17, lattice);
  pane(out, 'window', F, u, 7.1, 2.3, 2.75, 0.17, lattice, true, steps);
  if (detail === 2) pane(out, 'plaster', F, u, 7.55, 0.85, 0.85, 0.23, cream);
}

/** A pale panel with lattice windows on two floors and a small tile plaque between them. */
function windowPanel(out, F, u, w, columns, detail) {
  pane(out, 'plaster', F, u, 1.5, w, 8.9, 0.05, cream);
  if (detail === 1) {
    pane(out, 'window', F, u, 1.95, w - 0.5, 2.75, 0.11, lattice);
    return pane(out, 'window', F, u, 7.05, w - 0.5, 2.75, 0.11, lattice);
  }
  const step = w / columns;
  for (let i = 0; i < columns; i++) {
    const at = u - w / 2 + (i + 0.5) * step;
    const width = Math.min(step - 0.34, 1.35);
    pane(out, 'window', F, at, 1.95, width, 2.75, 0.11, lattice);
    pane(out, 'window', F, at, 7.05, width, 2.75, 0.11, lattice);
    if (detail === 2)
      for (const y of [2.6, 3.35, 4.1, 7.7, 8.45, 9.2])
        pane(out, 'plaster', F, at, y - 0.05, width, 0.1, 0.17, cream);
  }
  if (detail === 2 && w > 3) pane(out, 'ceramic', F, u, 5.6, w * 0.55, 0.55, 0.11, tile);
}

function hall(out, detail) {
  extrude(out, 'plaster', outline, BASE, EAVE, apricot, { topSlot: 'roof', topColor: sage });
  if (detail) {
    extrude(out, 'plaster', outline, EAVE, TOP, apricot, { holes: [offset(outline, -0.45)] });
    const foot = offset(outline, 0.12);
    extrude(out, 'stone', foot, BASE, 0.85, plinth, { top: true });
  }
  for (const end of [1, -1]) {
    // Porch, seen from its own front: +u runs to the right of a visitor who faces it.
    const F = facade([0, end * 62], [end, 0]);
    fbox(out, 'stone', F, -12.9, 12.9, BASE, 1.0, -21.5, 0, paving);
    for (let i = 0; i < [0, 1, 3][detail]; i++)
      fbox(out, 'stone', F, -13.2, 13.2, BASE, 0.75 - i * 0.25, 0, 0.8 * (i + 1), paving);
    fbox(out, 'plaster', F, -12.9, 12.9, 5.3, EAVE, -4.5, -0.35, apricot, { bottom: true });
    if (!detail) {
      fbox(out, 'plaster', F, -12.9, 12.9, 1.0, 5.3, -4.5, -3.9, shadeWall);
      pane(out, 'window', F, 0, 1.2, 23, 4.0, -3.8, lattice);
      pane(out, 'plaster', F, 0, 5.7, 24.6, 4.6, -0.28, cream);
      hood(out, F, -12.9, 12.9, 11.9, 13.0, 0.9, turquoise, [0, 0], true);
      continue;
    }
    fbox(out, 'plaster', F, -12.9, 12.9, EAVE, TOP, -0.8, -0.35, apricot);
    for (let i = 0; i <= 5; i++) {
      const u = Math.max(-12.35, Math.min(12.35, -12.9 + 5.16 * i));
      const w = i % 5 ? 0.85 : 0.55;
      fbox(out, 'plaster', F, u - w, u + w, 1.0, 5.3, -4.5, -3.9, shadeWall);
      if (detail === 2) fbox(out, 'ceramic', F, u - w, u + w, 1.0, 2.6, -3.9, -3.86, teal);
    }
    const front = facade([0, end * 61.65], [end, 0]);
    for (let i = 0; i < 5; i++) {
      const u = -10.32 + 5.16 * i;
      pane(out, 'ceramic', front, u, 8.0, 4.0, 3.9, 0.05, tile);
      pane(out, 'plaster', front, u, 5.55, 4.0, 5.5, 0.11, cream, true, detail + 1);
      pane(out, 'window', front, u, 6.9, 1.7, 2.6, 0.17, lattice, true, detail + 1);
      if (i < 4 && detail === 2)
        for (const s of [-0.42, 0.42])
          tower(out, 'plaster', [end * (u + 2.58 + s), end * 61.2], 0.2, 6, 1.0, 5.3, cream, {
            top: false,
          });
    }
    if (detail === 1)
      for (const u of [-7.74, -2.58, 2.58, 7.74])
        fbox(out, 'plaster', F, u - 0.4, u + 0.4, 1.0, 5.3, -1.0, -0.6, cream);
    hood(out, front, -12.9, 12.9, 11.95, 13.05, 1.1);
    // Court side of the hall wall.
    const court = facade([0, end * 40.5], [end, 0]);
    hood(out, court, -12.9, 12.9, 11.2, 12.2, 0.8);
    for (let i = 0; i < 5; i++)
      pane(out, 'window', court, -10.32 + 5.16 * i, 1.1, 2.6, 6.5, 0.05, lattice, true, detail);
  }
  for (const [sx, sz] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const wall = (a, b) => {
      const p = [sx * a[0], sz * a[1]];
      const q = [sx * b[0], sz * b[1]];
      return sx * sz < 0 ? wallFace(p, q) : wallFace(q, p);
    };
    const side = wall([38.6, 22], [38.6, 39.6]);
    const turn = wall([38.6, 39.6], [29.6, 39.6]);
    const flank = wall([29.6, 39.6], [29.6, 56.2]);
    const front = wall([29.6, 56.2], [18.4, 56.2]);
    const pylonSide = wall([18.4, 56.2], [18.4, 62]);
    const pylon = wall([18.4, 62], [12.9, 62]);
    const first = sx * sz < 0;
    const cut = (f, corner) => (first ? corner : [corner[1], corner[0]]);
    // The tile canopy turns the corners of the two middle steps.
    const depth = detail ? 1.0 : 0.8;
    hood(out, side, 0, side.length, 11.2, 12.35, depth, turquoise, cut(side, [0, depth]), !detail);
    hood(
      out,
      turn,
      0,
      turn.length,
      11.2,
      12.35,
      depth,
      turquoise,
      cut(turn, [depth, -depth]),
      !detail,
    );
    hood(
      out,
      flank,
      0,
      flank.length,
      11.2,
      12.35,
      depth,
      turquoise,
      cut(flank, [-depth, depth]),
      !detail,
    );
    hood(
      out,
      front,
      0,
      front.length,
      11.2,
      12.35,
      depth,
      turquoise,
      cut(front, [depth, 0]),
      !detail,
    );
    const at = (f, u) => (first ? u : f.length - u);
    for (const u of [2.9, 7.9, 12.9]) tallArch(out, side, at(side, u + 0.6), detail);
    for (const u of detail ? [2.55, 6.6] : [4.5]) tallArch(out, turn, at(turn, u), detail);
    if (!detail) {
      pane(out, 'plaster', flank, 8.3, 1.5, 13, 8.9, 0.05, cream);
      pane(out, 'plaster', front, 5.6, 1.5, 8.6, 8.9, 0.05, cream);
      pane(out, 'window', flank, 8.3, 7.0, 12, 2.8, 0.13, lattice);
      pane(out, 'window', front, 5.6, 7.0, 7.8, 2.8, 0.13, lattice);
      pane(out, 'window', flank, 8.3, 1.9, 12, 2.8, 0.13, lattice);
      pane(out, 'window', front, 5.6, 1.9, 7.8, 2.8, 0.13, lattice);
      continue;
    }
    windowPanel(out, flank, at(flank, 8.3), 5.6, 3, detail);
    windowPanel(out, flank, at(flank, 2.3), 1.7, 1, detail);
    windowPanel(out, flank, at(flank, 14.3), 1.7, 1, detail);
    for (const u of [3.0, 8.0]) windowPanel(out, front, at(front, u), 3.7, 2, detail);
    windowPanel(out, pylon, at(pylon, 2.75), 1.7, 1, detail);
    windowPanel(out, pylonSide, at(pylonSide, 2.9), 1.7, 1, detail);
    hood(out, pylon, 1.55, 3.95, 10.45, 11.15, 0.6);
    hood(out, pylonSide, at(pylonSide, 2.9) - 1.2, at(pylonSide, 2.9) + 1.2, 10.45, 11.15, 0.6);
  }
  if (detail === 2) slots(out);
}

/** The groups of four short slots in the top of the parapet. */
function slots(out) {
  for (let i = 0; i < outline.length; i++) {
    const F = wallFace(outline[i], outline[(i + 1) % outline.length]);
    if (F.length < 7) continue;
    const groups = Math.round(F.length / 5.2);
    for (let g = 0; g < groups; g++)
      for (let k = 0; k < 4; k++) {
        const u = ((g + 0.5) * F.length) / groups + (k - 1.5) * 0.62;
        pane(out, 'plaster', F, u, 13.72, 0.24, 0.72, 0.05, rgb('8c6a52'));
      }
  }
}

/** Low side wing between two minarets. */
function wings(out, detail) {
  for (const s of [1, -1]) {
    const F = wallFace([s * 47, s * 18.2], [s * 47, s * -18.2]);
    fbox(out, 'plaster', F, 0, 36.4, BASE, 5.75, -8.4, 0, apricot);
    fbox(out, 'stone', F, -0.1, 36.5, BASE, 0.8, -4.1, 0.1, plinth);
    const eave = [F.P(-0.3, 5.75, 0.35), F.P(36.7, 5.75, 0.35)];
    const ridge = [F.P(36.7, 7.1, -8.4), F.P(-0.3, 7.1, -8.4)];
    const up = ([x, y, z]) => [x, y + 0.3, z];
    quad4(out, 'roof', up(eave[0]), up(eave[1]), ridge[0], ridge[1], sage);
    quad4(out, 'plaster', eave[0], eave[1], up(eave[1]), up(eave[0]), cream);
    const low = [F.P(36.7, 5.75, -8.4), F.P(-0.3, 5.75, -8.4)];
    fan(out, 'plaster', [eave[1], low[0], ridge[0], up(eave[1])], cream);
    fan(out, 'plaster', [low[1], eave[0], up(eave[0]), ridge[1]], cream);
    const upper = wallFace([s * 38.6, s * 18.1], [s * 38.6, s * -18.1]);
    hood(out, upper, 0, 36.2, 11.2, 12.35, 1.0, turquoise, [0, 0], !detail);
    if (!detail) {
      pane(out, 'window', F, 18.2, 2.0, 30, 2.2, 0.06, lattice);
      continue;
    }
    for (const u of [5.6, 11.8, 24.4, 30.6]) {
      pane(out, 'plaster', upper, u, 7.7, 1.5, 2.6, 0.05, cream, true, detail);
      pane(out, 'window', upper, u, 8.0, 0.95, 2.0, 0.11, lattice, true, detail);
    }
    for (const [u, w, n] of [
      [2.2, 1.5, 1],
      [8.0, 4.4, 2],
      [14.0, 3.0, 2],
      [22.4, 3.0, 2],
      [28.4, 4.4, 2],
      [34.2, 1.5, 1],
    ]) {
      pane(out, 'plaster', F, u, 1.35, w, 3.0, 0.05, cream);
      if (detail === 1) pane(out, 'window', F, u, 1.6, w - 0.5, 2.5, 0.11, lattice);
      else
        for (let i = 0; i < n; i++)
          pane(
            out,
            'window',
            F,
            u + ((i + 0.5) / n - 0.5) * w,
            1.6,
            w / n - 0.45,
            2.5,
            0.11,
            lattice,
          );
      hood(out, F, u - w / 2 - 0.1, u + w / 2 + 0.1, 4.5, 5.1, 0.6, turquoise, [0, 0], detail < 2);
    }
    pane(out, 'window', F, 18.2, 0.85, 1.7, 2.9, 0.05, rgb('5a3f31'));
  }
}

/** The green roof: a cross of raised naves and four hipped quarters under the small domes. */
function roofs(out, detail) {
  const face = (points, color) => fan(out, 'roof', points, color);
  const H = 16.8;
  for (const [ax, az] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    // (u, d) along the nave: d out from the centre, u to the right when looking out.
    const at = (u, y, d) => [ax * d - az * u, y, az * d + ax * u];
    const end = ax ? 38.1 : 40.0;
    const half = ax ? 13.6 : 12.4;
    face(
      [at(8.4, H, 8.4), at(half, 14.35, end), at(-half, 14.35, end), at(-8.4, H, 8.4)].reverse(),
      sage,
    );
    if (!detail) continue;
    // Dark upstands where the nave stands above the quarters.
    for (const s of [1, -1]) {
      const a = at(s * 8.4, H, 8.4);
      const b = at(s * half, 14.35, end);
      const low = ([x, , z]) => [x, 13.5, z];
      face(s > 0 ? [a, b, low(b), low(a)] : [b, a, low(a), low(b)], sageDark);
    }
    face(
      [
        at(half, 14.35, end),
        at(half, 13.5, end),
        at(-half, 13.5, end),
        at(-half, 14.35, end),
      ].reverse(),
      sageDark,
    );
  }
  for (const sx of [1, -1])
    for (const sz of [1, -1]) {
      const p = (x, y, z) => [sx * x, y, sz * z];
      const inner = [
        p(12.9, 13.9, 13.9),
        p(38.1, 13.7, 13.9),
        p(38.1, 13.7, 39.1),
        p(12.9, 13.7, 39.1),
      ];
      const top = [
        p(14.2, 15.4, 15.7),
        p(23.8, 15.4, 15.7),
        p(23.8, 15.4, 25.3),
        p(14.2, 15.4, 25.3),
      ];
      for (let i = 0; i < 4; i++) {
        const k = (i + 1) % 4;
        const q = [inner[i], inner[k], top[k], top[i]];
        face(sx * sz > 0 ? q.reverse() : q, sage);
      }
      dome(out, [sx * 19, sz * 20.5], 15.4, 4.5, detail, false);
      if (!detail) continue;
      // Hipped roof over the rooms beside the court.
      const b = [
        p(13.4, 13.6, 40.1),
        p(29.1, 13.6, 40.1),
        p(29.1, 13.6, 55.7),
        p(13.4, 13.6, 55.7),
      ];
      const peak = p(21.2, 14.6, 48.3);
      for (let i = 0; i < 4; i++) {
        const t = [b[i], b[(i + 1) % 4], peak];
        face(sx * sz > 0 ? t.reverse() : t, sage);
      }
    }
  dome(out, [0, 0], H, 6.7, detail, true);
}

/** Skirt of pale metal, black band with gold studs, bulbous gold shell, spindle and ring. */
function dome(out, [x, z], y, r, detail, main) {
  const s = main ? 8.45 : 4.85;
  const k = main ? 1.3 : 0.95;
  const sides = [main ? 8 : 6, 12, 24][detail];
  const skirt = [
    [x - s, z + s],
    [x + s, z + s],
    [x + s, z - s],
    [x - s, z - s],
  ];
  const ring = Array.from({ length: 4 }, (_, i) => {
    const c = r * 1.03;
    const [a, b] = [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ][i];
    return [x + a * c, y + k, z + b * c];
  });
  for (let i = 0; i < 4; i++) {
    const a = skirt[i];
    const b = skirt[(i + 1) % 4];
    quad4(out, 'roof', [a[0], y, a[1]], [b[0], y, b[1]], ring[(i + 1) % 4], ring[i], flashing);
  }
  fan(out, 'roof', ring, flashing);
  const f = r / 6.7;
  const base = y + k;
  const at = (h) => base + h * f;
  lathe(
    out,
    'window',
    [x, z],
    [
      [base, r * 0.97, r * 0.97],
      [at(1.45), r * 0.97, r * 0.97],
    ],
    sides,
    black,
    { capTop: false },
  );
  const shell = [
    [at(1.45), r * 0.99, r * 0.99],
    [at(3.2), r * 1.01, r * 1.01],
    [at(5.2), r * 0.95, r * 0.95],
    [at(7.0), r * 0.79, r * 0.79],
    [at(8.5), r * 0.55, r * 0.55],
    [at(9.5), r * 0.28, r * 0.28],
    [at(10.1), r * 0.07, r * 0.07],
  ];
  lathe(
    out,
    'gold',
    [x, z],
    detail === 2 ? shell : [0, 2, 4, 6].map((i) => shell[i]),
    sides,
    goldLight,
  );
  if (detail === 2)
    for (let i = 0; i < sides; i++) {
      const a = ((i + 0.5) / sides) * Math.PI * 2;
      const c = r * 0.985;
      const F = facade(
        [x + c * Math.cos(a), z + c * Math.sin(a)],
        [-Math.sin(a), Math.cos(a)].map((v) => -v),
      );
      const w = 0.42 * f + 0.1;
      const mid = at(0.72);
      fan(
        out,
        'gold',
        [F.P(0, mid - w, 0.05), F.P(w, mid, 0.05), F.P(0, mid + w, 0.05), F.P(-w, mid, 0.05)],
        goldLight,
      );
    }
  finial(out, [x, z], at(9.9), main ? 4.2 : 3.6, detail);
}

function finial(out, [x, z], y, h, detail) {
  const n = [3, 4, 8][detail];
  if (detail < 2)
    return lathe(
      out,
      'gold',
      [x, z],
      [
        [y, 0.42, 0.42],
        [y + h, 0.12, 0.12],
      ],
      n,
      goldDeep,
      { capTop: detail > 0 },
    );
  lathe(
    out,
    'gold',
    [x, z],
    [
      [y, 0.5, 0.5],
      [y + h * 0.18, 0.26, 0.26],
      [y + h * 0.3, 0.34, 0.34],
      [y + h * 0.42, 0.14, 0.14],
      [y + h * 0.72, 0.1, 0.1],
    ],
    n,
    goldDeep,
  );
  // The open ring at the tip, flat across the short side.
  const c = y + h * 0.86;
  const R = h * 0.14;
  const F = facade([x, z], [1, 0]);
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const b = ((i + 1) / steps) * Math.PI * 2;
    const p = (t, r, d) => F.P(r * Math.cos(t), c + r * Math.sin(t), d);
    const [o, m] = [R, R * 0.66];
    quad4(out, 'gold', p(a, m, 0.08), p(a, o, 0.08), p(b, o, 0.08), p(b, m, 0.08), goldDeep);
    quad4(out, 'gold', p(a, o, -0.08), p(a, m, -0.08), p(b, m, -0.08), p(b, o, -0.08), goldDeep);
    quad4(out, 'gold', p(a, o, 0.08), p(a, o, -0.08), p(b, o, -0.08), p(b, o, 0.08), goldDeep);
    quad4(out, 'gold', p(a, m, -0.08), p(a, m, 0.08), p(b, m, 0.08), p(b, m, -0.08), goldDeep);
  }
}

function minaret(out, x, z, detail) {
  const w = 1.85;
  const sides = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ].map(([nx, nz]) => facade([x + nx * w, z + nz * w], [nz, -nx]));
  const [F0] = sides;
  fbox(out, 'plaster', F0, -w, w, BASE, 41.2, -2 * w, 0, apricot);
  if (detail) fbox(out, 'stone', F0, -w - 0.1, w + 0.1, BASE, 1.0, -2 * w - 0.1, 0.1, plinth);
  fbox(out, 'ceramic', F0, -w - 0.08, w + 0.08, 38.1, 39.7, -2 * w - 0.08, 0.08, turquoise);
  // Balcony ring, open upper stage and the tapering head.
  const rot = Math.PI / 8;
  const eight = detail ? 8 : 4;
  const turn = detail ? rot : Math.PI / 4;
  const l = (slot, layers, color, options = {}) =>
    lathe(out, slot, [x, z], layers, eight, color, { rotation: turn, ...options });
  l(
    'plaster',
    [
      [41.2, 1.8, 1.8],
      [49.2, 1.72, 1.72],
    ],
    cream,
    { capTop: detail > 0 },
  );
  if (detail)
    l(
      'ceramic',
      [
        [49.2, 1.98, 1.98],
        [50.3, 1.98, 1.98],
      ],
      turquoise,
    );
  l(
    'plaster',
    detail
      ? [
          [50.3, 1.94, 1.94],
          [54.4, 1.66, 1.66],
          [58.2, 0.95, 0.95],
        ]
      : [
          [49.2, 1.72, 1.72],
          [58.2, 0.95, 0.95],
        ],
    cream,
    { capTop: detail > 0 },
  );
  l(
    'ceramic',
    [
      [58.2, 0.78, 0.78],
      [60.5, 1.28, 1.28],
      [61.2, 0.62, 0.62],
    ],
    teal,
    { capBottom: detail > 0 },
  );
  finial(out, [x, z], 61.1, 5.4, detail);
  sides.forEach((F) => {
    if (!detail) return pane(out, 'window', F, 0, 4.2, 1.2, 28.5, 0.06, rgb('8d877b'));
    pane(out, 'plaster', F, 0, 3.6, 1.35, 30.6, 0.05, cream, true, detail);
    const parts = detail === 2 ? 5 : 1;
    const step = 26 / parts;
    for (let i = 0; i < parts; i++)
      pane(out, 'window', F, 0, 4.2 + i * step, 0.95, step - 0.75, 0.11, lattice);
    fbox(out, 'plaster', F, -1.15, 1.15, 41.2, 43.6, -0.9, 0.62, apricot, { bottom: true });
    pane(out, 'window', F, 0, 43.7, 0.85, 2.6, -0.1, lattice);
    hood(out, F, -1.05, 1.05, 47.0, 47.9, 0.55, turquoise, [0, 0], detail < 2);
    if (detail === 2) {
      pane(out, 'ceramic', F, 0, 35.6, 1.1, 1.1, 0.05, tile);
      for (const s of [-0.55, 0, 0.55]) pane(out, 'window', F, s, 42.5, 0.26, 0.42, 0.67, lattice);
    }
  });
}

function build(out, detail) {
  hall(out, detail);
  wings(out, detail);
  roofs(out, detail);
  for (const x of [-41, 41]) for (const z of [-20.05, 20.05]) minaret(out, x, z, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
