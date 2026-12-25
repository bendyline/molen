/**
 * Fuzhou Confucius Temple: the mapped walled compound, 63.8 by 119.9 m, on its south-north axis.
 *
 * From the south: the forecourt with the stone Lingxing Gate, the half-round pool, the Yimen gate
 * hall, the paved court between two open galleries, and the double-eaved Dacheng Hall behind its
 * 33 by 9 by 1.4 m terrace. Local +Z faces south, y 0 is the court's paving.
 */
import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fan,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  wood: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.86 },
};
const paving = rgb('8f8d86'),
  granite = rgb('c0b29c'),
  graniteDark = rgb('a89b87'),
  column = rgb('b3a795'),
  plaster = rgb('d6d1c5'),
  tiles = rgb('77766f'),
  tilesDark = rgb('5d5d58'),
  ridgePlaster = rgb('c9c5ba'),
  red = rgb('8d4335'),
  redDark = rgb('5e3029'),
  redEdge = rgb('a24a39'),
  plaque = rgb('2f4468'),
  water = rgb('55645a');

const LEVELS = {
  master: { rank: 2, across: 12, rows: 5, sides: 10 },
  district: { rank: 1, across: 6, rows: 3, sides: 6 },
  skyline: { rank: 0, across: 2, rows: 2, sides: 4 },
};
/** Concave tiled slope: 0 at the eave, 1 at the ridge. */
const sweep = (s) => 0.55 * s + 0.45 * s * s;

/**
 * A hipped skirt with upswept corners. `run` is how far it climbs inward; with `gable` the front and
 * back slopes go on to a ridge between two gables, as on the hall's upper roof.
 */
function sweptRoof(out, r, L) {
  const { x: cx = 0, z: cz, w, d, eave, top, run, lift, gable } = r;
  const total = gable ? d : run;
  const y = (s) => eave + (top - eave) * sweep(s / total);
  // side 0 front, 1 right, 2 back, 3 left; u runs -1..1 along the eave, s climbs inward.
  const at = (side, u, s) => {
    const inset = Math.min(s, run),
      along = (side % 2 === 0 ? w : d) - inset,
      depth = (side % 2 === 0 ? d : w) - s,
      k = Math.abs(u),
      up = lift * k ** 7 * (1 - inset / run) ** 2,
      a = u * along,
      h = y(s) + up;
    if (side === 0) return [cx + a, h, cz + depth];
    if (side === 1) return [cx + depth, h, cz - a];
    if (side === 2) return [cx - a, h, cz - depth];
    return [cx - depth, h, cz + a];
  };
  const low = ([a, b, c]) => [a, b - 0.24, c];
  for (let side = 0; side < 4; side++) {
    const n = side % 2 === 0 ? L.across : Math.max(2, L.across >> 1),
      us = Array.from({ length: n + 1 }, (_, i) => {
        const t = (2 * i) / n - 1;
        return L.rank === 0 ? t : Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.35);
      });
    if (L.rank === 0) us.splice(0, us.length, -1, -0.8, 0.8, 1);
    const stops = Array.from({ length: L.rows + 1 }, (_, j) => (run * j) / L.rows);
    if (gable && side % 2 === 0)
      for (let j = 1; j <= L.rows; j++) stops.push(run + ((d - run) * j) / L.rows);
    for (let i = 0; i + 1 < us.length; i++) {
      for (let j = 0; j + 1 < stops.length; j++) {
        const a = at(side, us[i], stops[j]),
          b = at(side, us[i + 1], stops[j]),
          c = at(side, us[i + 1], stops[j + 1]),
          e = at(side, us[i], stops[j + 1]);
        tri(out, 'tile', a, b, c, tiles);
        tri(out, 'tile', a, c, e, tiles);
      }
      // Red eave board and the shaded underside back to the wall.
      const a = at(side, us[i], 0),
        b = at(side, us[i + 1], 0);
      quad4(out, 'wood', low(a), low(b), b, a, redEdge);
      if (L.rank > 0) {
        const c = at(side, us[i], run * 0.8),
          e = at(side, us[i + 1], run * 0.8);
        c[1] = eave - 0.1;
        e[1] = eave - 0.1;
        tri(out, 'wood', low(b), low(a), c, redDark);
        tri(out, 'wood', low(b), c, e, redDark);
      }
    }
    if (L.rank > 0) {
      const hip = Array.from({ length: L.rows + 1 }, (_, j) => {
        const q = at(side, 1, (run * j) / L.rows);
        return [q[0], q[1] + 0.12, q[2]];
      });
      beamPath(out, 'tile', hip, 0.34, 0.34, tilesDark);
    }
  }
  if (!gable) return;
  const gx = w - run;
  for (const side of [-1, 1]) {
    const x = cx + side * gx,
      base = y(run),
      half = d - run,
      foot = [x, base, cz + side * half],
      far = [x, base, cz - side * half],
      peak = [x, top, cz];
    tri(out, 'wall', foot, far, peak, plaster);
  }
  // Pale plastered ridge with swallow-tail ends.
  const end = gx + 0.5;
  abox(out, 'wall', [cx - end, top - 0.15, cz - 0.24], [cx + end, top + 0.55, cz + 0.24], ridgePlaster);
  for (const side of [-1, 1]) {
    const tail = [
      [end - 2.6, top + 0.55],
      [end - 0.5, top + 0.8],
      [end + 0.9, top + 1.35],
      [end - 0.1, top + 0.45],
      [end - 2.6, top + 0.45],
    ];
    for (const face of [-1, 1]) {
      const ring = tail.map(([a, b]) => [cx + side * a, b, cz + face * 0.2]);
      fan(out, 'wall', side * face < 0 ? ring : ring.slice().reverse(), ridgePlaster);
    }
  }
}

/** A plain tiled gable roof along x or z, with a slightly hollow slope. */
function gableRoof(out, { lo, hi, eave, top, axis }, L, ends = true) {
  const [a0, a1, c0, c1] =
    axis === 'x' ? [lo[0], hi[0], lo[1], hi[1]] : [lo[1], hi[1], lo[0], hi[0]];
  const mid = (c0 + c1) / 2,
    half = (c1 - c0) / 2,
    point = (a, c, h) => (axis === 'x' ? [a, h, c] : [c, h, a]);
  const rows = L.rank === 0 ? [0, 1] : [0, 0.5, 1];
  for (const side of [-1, 1]) {
    const forward = axis === 'x' ? side > 0 : side < 0;
    for (let j = 0; j + 1 < rows.length; j++) {
      const p = (t, a) => point(a, mid + side * half * (1 - t), eave + (top - eave) * sweep(t));
      const q = [p(rows[j], a0), p(rows[j], a1), p(rows[j + 1], a1), p(rows[j + 1], a0)];
      if (forward) quad4(out, 'tile', q[0], q[1], q[2], q[3], tiles);
      else quad4(out, 'tile', q[1], q[0], q[3], q[2], tiles);
    }
    const e = [a0, a1].map((a) => point(a, mid + side * half, eave)),
      down = ([x, y, z]) => [x, y - 0.2, z];
    if (forward) quad4(out, 'wood', down(e[0]), down(e[1]), e[1], e[0], redEdge);
    else quad4(out, 'wood', down(e[1]), down(e[0]), e[0], e[1], redEdge);
  }
  // Ceiling at the eave closes the attic from below.
  const under = [
    point(a0, c0, eave - 0.2),
    point(a1, c0, eave - 0.2),
    point(a1, c1, eave - 0.2),
    point(a0, c1, eave - 0.2),
  ];
  if (axis === 'x') quad4(out, 'wood', under[0], under[1], under[2], under[3], redDark);
  else quad4(out, 'wood', under[3], under[2], under[1], under[0], redDark);
  const ridge = (from, to, h0, h1, t) =>
    axis === 'x'
      ? abox(out, 'wall', [from, h0, mid - t], [to, h1, mid + t], ridgePlaster)
      : abox(out, 'wall', [mid - t, h0, from], [mid + t, h1, to], ridgePlaster);
  ridge(a0, a1, top - 0.1, top + 0.35, 0.18);
  if (!ends) return;
  for (const [a, turn] of [
    [a0, axis === 'x' ? -1 : 1],
    [a1, axis === 'x' ? 1 : -1],
  ]) {
    const ring = [point(a, c0, eave - 0.2), point(a, c1, eave - 0.2), point(a, mid, top)];
    if (turn > 0) tri(out, 'wall', ring[1], ring[0], ring[2], plaster);
    else tri(out, 'wall', ring[0], ring[1], ring[2], plaster);
  }
}
const post = (out, x, z, y0, y1, r, L, color = column, slot = 'stone') =>
  L.rank === 0
    ? abox(out, slot, [x - r, y0, z - r], [x + r, y1, z + r], color)
    : lathe(
        out,
        slot,
        [x, z],
        [
          [y0, r, r],
          [y1, r * 0.9, r * 0.9],
        ],
        L.sides,
        color,
        { capTop: false },
      );

const FLOOR = 1.4;
/** Column axes of the seven bays, read from the frontal photograph at the scale of the terrace. */
const BAYS = [-15.7, -12.3, -7.8, -3.3, 3.3, 7.8, 12.3, 15.7];
/** The Dacheng Hall: `z` is its middle. */
function dachengHall(out, z, L) {
  abox(out, 'stone', [-17.6, 0, z - 11.6], [17.6, FLOOR, z + 11.7], graniteDark);
  // Plastered end and back walls round a dark red timber front set back behind the porch.
  abox(out, 'wall', [-15.9, FLOOR, z - 10], [15.9, 7.2, z + 6], plaster);
  for (const side of [-1, 1])
    abox(out, 'wall', [side * 15.6 - 0.3, FLOOR, z + 5.9], [side * 15.6 + 0.3, 7.2, z + 9.3], plaster);
  abox(out, 'wood', [-15.3, FLOOR, z + 5.8], [15.3, 7.2, z + 6.2], redDark);
  if (L.rank === 2)
    for (let i = 0; i + 1 < BAYS.length; i++) {
      const n = i === 3 ? 6 : 4,
        a = BAYS[i] + 0.55,
        w = (BAYS[i + 1] - BAYS[i] - 1.1) / n;
      for (let j = 0; j < n; j++)
        abox(out, 'wood', [a + j * w + 0.06, FLOOR + 0.15, z + 6.2], [a + (j + 1) * w - 0.06, 5.6, z + 6.28], red);
    }
  if (L.rank > 0) for (const x of BAYS) post(out, x, z + 10, FLOOR, 6.75, 0.42, L);
  else for (const x of [BAYS[0], BAYS[3], BAYS[4], BAYS[7]]) post(out, x, z + 10, FLOOR, 6.75, 0.5, L);
  abox(out, 'wood', [-16.2, 6.3, z + 9.65], [16.2, 7.2, z + 10.35], red);
  // Upper storey: a red wall under a deep band of brackets, with the blue name board.
  abox(out, 'wood', [-12.8, 7.2, z - 6.7], [12.8, 10.8, z + 6.7], red);
  abox(out, 'wood', [-13.5, 10.8, z - 7.4], [13.5, 12.3, z + 7.4], redDark);
  if (L.rank === 2)
    for (let i = 0; i < 17; i++)
      abox(
        out,
        'wood',
        [-12.96 + i * 1.62 - 0.42, 10.95, z + 7.4],
        [-12.96 + i * 1.62 + 0.42, 11.75, z + 8.1],
        red,
      );
  if (L.rank > 0) abox(out, 'wood', [-1, 9.75, z + 7.3], [1, 12.1, z + 8.35], plaque);
  sweptRoof(out, { z, w: 19.4, d: 13.4, eave: 7.35, top: 9.7, run: 6.6, lift: 2.8 }, L);
  sweptRoof(out, { z, w: 16.2, d: 10.4, eave: 12, top: 18.2, run: 4.2, lift: 2.6, gable: true }, L);
}
/** The terrace before the hall: 33 by 9 by 1.4 m, balustrade, wide middle steps with a carved slab. */
function terrace(out, back, L) {
  const front = back + 9;
  abox(out, 'stone', [-16.5, 0, back - 0.4], [16.5, FLOOR, front], granite);
  const run = 3.4,
    steps = L.rank === 0 ? 0 : 5;
  const ramp = [
    [front, FLOOR],
    [front + run, 0],
  ];
  const slope = (x0, x1, lift, color) => {
    quad4(out, 'stone', [x0, lift, ramp[1][0]], [x1, lift, ramp[1][0]], [x1, FLOOR + lift, front], [x0, FLOOR + lift, front], color);
    for (const x of [x0, x1]) {
      const p = [
        [x, 0, front],
        [x, 0, ramp[1][0]],
        [x, lift, ramp[1][0]],
        [x, FLOOR + lift, front],
      ];
      fan(out, 'stone', x === x1 ? p.slice().reverse() : p, color);
    }
    quad4(out, 'stone', [x0, 0, ramp[1][0]], [x1, 0, ramp[1][0]], [x1, lift, ramp[1][0]], [x0, lift, ramp[1][0]], color);
  };
  slope(-3, 3, 0.12, granite);
  for (const side of [-1, 1]) {
    if (steps === 0) slope(side > 0 ? 3 : -5.2, side > 0 ? 5.2 : -3, 0.05, graniteDark);
    for (let i = 0; i < steps; i++) {
      const a = Math.min(side * 3, side * 5.2),
        b = Math.max(side * 3, side * 5.2);
      abox(out, 'stone', [a, 0, front - 0.1], [b, FLOOR * (1 - i / steps) - 0.02, front + (run * (i + 1)) / steps], graniteDark);
    }
    if (L.rank === 0) continue;
    // Side stairs at the terrace's ends.
    for (let i = 0; i < 4; i++) {
      const reach = 16.5 + (1.9 * (i + 1)) / 4;
      abox(
        out,
        'stone',
        [side > 0 ? 16.4 : -reach, 0, front - 4.6],
        [side > 0 ? reach : -16.4, FLOOR * (1 - i / 4) - 0.02, front - 2.2],
        graniteDark,
      );
    }
  }
  if (L.rank === 0) return;
  // Balustrade: panels between posts along the front and the two ends.
  const rail = (a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      n = Math.max(1, Math.round(Math.hypot(dx, dz) / (L.rank === 2 ? 1.9 : 5.5)));
    abox(
      out,
      'stone',
      [Math.min(a[0], b[0]) - 0.1, FLOOR, Math.min(a[1], b[1]) - 0.1],
      [Math.max(a[0], b[0]) + 0.1, FLOOR + 0.85, Math.max(a[1], b[1]) + 0.1],
      granite,
    );
    if (L.rank === 2)
      for (let i = 0; i <= n; i++) {
        const x = a[0] + (dx * i) / n,
          zz = a[1] + (dz * i) / n;
        abox(out, 'stone', [x - 0.17, FLOOR, zz - 0.17], [x + 0.17, FLOOR + 1.25, zz + 0.17], granite);
      }
  };
  for (const side of [-1, 1]) {
    rail([side * 5.4, front - 0.2], [side * 16.3, front - 0.2]);
    rail([side * 16.3, front - 2], [side * 16.3, front - 0.5]);
    rail([side * 16.3, back + 0.3], [side * 16.3, front - 4.8]);
  }
}
/** The open galleries east and west of the court: stone columns, a red inner wall, a gabled roof. */
function galleries(out, z0, z1, L) {
  for (const side of [-1, 1]) {
    const x = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
    const [p0, p1] = x(19.4, 28.6),
      [b0, b1] = x(23.6, 28.4),
      [r0, r1] = x(18.7, 29);
    abox(out, 'stone', [p0, 0, z0], [p1, 0.35, z1], graniteDark);
    abox(out, 'wall', [b0, 0.35, z0 + 0.1], [b1, 3.6, z1 - 0.1], plaster);
    const [w0, w1] = x(23.45, 23.7);
    abox(out, 'wood', [w0, 0.35, z0 + 0.4], [w1, 3.6, z1 - 0.4], redDark);
    const n = Math.round((z1 - z0) / 4.65);
    for (let i = 0; i <= n; i++) {
      if (L.rank === 0 && i % 3) continue;
      const z = z0 + 0.4 + ((z1 - z0 - 0.8) * i) / n;
      post(out, side * 20, z, 0.35, 3.4, L.rank === 0 ? 0.3 : 0.24, L);
      if (L.rank === 2) abox(out, 'wood', [Math.min(side * 20, side * 23.5), 3.05, z - 0.12], [Math.max(side * 20, side * 23.5), 3.35, z + 0.12], red);
    }
    const [l0, l1] = x(19.85, 20.15);
    if (L.rank > 0) abox(out, 'wood', [l0, 3.2, z0], [l1, 3.6, z1], red);
    gableRoof(out, { lo: [r0, z0 - 0.4], hi: [r1, z1 + 0.4], eave: 3.85, top: 6.1, axis: 'z' }, L);
  }
}
/** The Yimen gate hall across the south end of the court. */
function yimen(out, z, L) {
  abox(out, 'stone', [-19.2, 0, z - 5.6], [19.2, 0.6, z + 5.6], graniteDark);
  for (const side of [-1, 1]) {
    abox(out, 'wall', [side > 0 ? 12.4 : -18.6, 0.6, z - 3.4], [side > 0 ? 18.6 : -12.4, 5.2, z + 3.4], plaster);
    abox(out, 'wall', [side * 18.4 - 0.25, 0.6, z - 4.9], [side * 18.4 + 0.25, 5.2, z + 4.9], plaster);
  }
  abox(out, 'wood', [-12.4, 0.6, z - 0.2], [12.4, 5.2, z + 0.2], redDark);
  const xs = [-17.8, -12.4, -7.2, -2.6, 2.6, 7.2, 12.4, 17.8];
  for (const x of xs)
    for (const side of [-1, 1]) {
      if (L.rank === 0 && Math.abs(x) !== 7.2) continue;
      post(out, x, z + side * 4.7, 0.6, 4.7, 0.3, L);
    }
  if (L.rank === 2)
    for (const x of [-4.9, 0, 4.9])
      for (const side of [-1, 1])
        for (const leaf of [-1, 1])
          abox(
            out,
            'wood',
            [x + leaf * 1 - 0.92, 0.7, z + side * 0.24 - 0.06],
            [x + leaf * 1 + 0.92, 4.1, z + side * 0.24 + 0.06],
            red,
          );
  if (L.rank > 0)
    for (const side of [-1, 1])
      abox(out, 'wood', [-18.4, 4.5, z + side * 4.7 - 0.2], [18.4, 5.2, z + side * 4.7 + 0.2], red);
  gableRoof(out, { lo: [-19.4, z - 6.2], hi: [19.4, z + 6.2], eave: 5.4, top: 9, axis: 'x' }, L);
  // Low side rooms tie the gate hall to the galleries.
  for (const side of [-1, 1]) {
    const a = side > 0 ? 19.4 : -28.6,
      b = side > 0 ? 28.6 : -19.4;
    abox(out, 'wall', [a, 0, z - 3], [b, 3.4, z + 3], plaster);
    gableRoof(out, { lo: [a, z - 3.6], hi: [b, z + 3.6], eave: 3.6, top: 5.8, axis: 'x' }, L);
  }
}
/** The half-round pool with its bridge, and the three-bay stone Lingxing Gate behind the south wall. */
function forecourt(out, z, L) {
  const r = 9,
    n = L.rank === 0 ? 5 : 12,
    rim = Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [r * Math.cos(a), z + r * 0.75 * Math.sin(a)];
    });
  fan(out, 'stone', rim.map(([x, c]) => [x, 0.06, c]).reverse(), water);
  const curb = [...rim, rim[0]];
  for (let i = 0; i + 1 < curb.length && L.rank > 0; i++) {
    const [a, b] = [curb[i], curb[i + 1]];
    beamPath(
      out,
      'stone',
      [
        [a[0], 0.42, a[1]],
        [b[0], 0.42, b[1]],
      ],
      0.2,
      0.8,
      granite,
    );
  }
  abox(out, 'stone', [-1.6, 0, z - 0.6], [1.6, 0.7, z + r * 0.75 + 0.6], granite);
  const gate = z + 13;
  for (const x of [-6.6, -2.3, 2.3, 6.6]) {
    const h = Math.abs(x) < 3 ? 6.4 : 5.2;
    abox(out, 'stone', [x - 0.32, 0, gate - 0.32], [x + 0.32, h, gate + 0.32], granite);
    if (L.rank > 0) abox(out, 'stone', [x - 0.55, 0, gate - 0.95], [x + 0.55, 1.1, gate + 0.95], graniteDark);
  }
  for (const [a, b, h] of [
    [-6.6, -2.3, 3.9],
    [-2.3, 2.3, 4.8],
    [2.3, 6.6, 3.9],
  ])
    abox(out, 'stone', [a + 0.32, h, gate - 0.2], [b - 0.32, h + 0.7, gate + 0.2], granite);
}
const W = 31.9,
  D = 59.95,
  DEEP = -4.2;
/** Paved platform and the red-washed boundary wall on the mapped rectangle, open at the south gate. */
function compound(out, L) {
  abox(out, 'stone', [-W, DEEP, -D], [W, 0, D], paving);
  const t = 0.45,
    h = 3.1,
    strips = [
      [
        [-W, -D],
        [W, -D + t],
      ],
      [
        [-W, -D + t],
        [-W + t, D - t],
      ],
      [
        [W - t, -D + t],
        [W, D - t],
      ],
      [
        [-W, D - t],
        [-4.2, D],
      ],
      [
        [4.2, D - t],
        [W, D],
      ],
    ];
  for (const [a, b] of strips) {
    abox(out, 'wall', [a[0], 0, a[1]], [b[0], h, b[1]], wallRed);
    if (L.rank > 0) abox(out, 'tile', [a[0] - 0.2, h, a[1] - 0.2], [b[0] + 0.2, h + 0.35, b[1] + 0.2], tilesDark);
  }
  for (const side of [-1, 1])
    abox(out, 'wall', [side * 4.6 - 0.45, 0, D - 0.7], [side * 4.6 + 0.45, h + 0.9, D + 0.1], wallRed);
}
const wallRed = rgb('a9786a');
function build(out, detail) {
  const L = LEVELS[detail];
  compound(out, L);
  dachengHall(out, -42.6, L);
  terrace(out, -30.9, L);
  galleries(out, -35, 17.6, L);
  yimen(out, 23.4, L);
  forecourt(out, 33.6, L);
}
export const buildMaster = layered(outward((out) => build(out, 'master'), { maxTriangles: 16000 }));
export const buildDistrict = layered(outward((out) => build(out, 'district'), { maxTriangles: 4000 }));
export const buildSkyline = layered(outward((out) => build(out, 'skyline'), { maxTriangles: 1000 }));
