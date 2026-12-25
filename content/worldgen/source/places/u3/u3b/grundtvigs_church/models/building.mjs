/**
 * Grundtvig's Church, Copenhagen: P. V. Jensen-Klint's church of six million pale yellow bricks,
 * begun in 1921 and finished by his son Kaare Klint in 1940.
 *
 * Frame (footprint.json): +Z is the west front, +X the south side, the origin on the nave's axis under
 * the tower's back wall. The front is three stepped gables side by side, ribbed like organ pipes, with a
 * fourth, wide one over the porch in front of them. Behind the tower a high nave runs between aisles that
 * break out into three double-peaked gables a side; the choir ends in half an octagon with flying piers.
 * Plan and main levels follow the mapped parts; steps, slots and windows are read from photographs.
 * Every stepped gable is a list of columns [half width, top] with the slot in each column cut into it.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  opening,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.85 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const BRICK = rgb('c8b994'),
  SHADE = rgb('b2a37f'),
  DEEP = rgb('978868'),
  COPING = rgb('ac9d7a'),
  TILE = rgb('91564a'),
  TILE2 = rgb('844d42'),
  GRANITE = rgb('a49c96'),
  DARK = rgb('24221f'),
  GLASS = rgb('57636b'),
  LEAD = rgb('8b8f8c'),
  OAK = rgb('97633f'),
  OAK2 = rgb('855436');

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/* ------------------------------------------------------------------ stepped gables */

/**
 * Columns of a stepped gable from its middle outwards, mirrored to both sides.
 * `list` holds [outer half width, top, slot], where a slot is [centre, half width, foot, head, dark from, dark to].
 */
function mirrored(list, detail, group = 2) {
  let half = list;
  if (detail === 0) {
    // Far off, several steps become one.
    half = [];
    for (let i = 0; i < list.length; i += group) {
      const a = list[i],
        b = list[Math.min(i + group - 1, list.length - 1)];
      half.push([b[0], i === 0 ? a[1] : (a[1] + b[1]) / 2, []]);
    }
  }
  const right = [];
  let from = 0;
  for (const [to, top, slots = []] of half) {
    right.push({ a: from, b: to, top, slots });
    from = to;
  }
  const left = right.map(({ a, b, top, slots }) => ({
    a: -b,
    b: -a,
    top,
    slots: slots.map(([c, ...rest]) => [-c, ...rest]).reverse(),
  }));
  return [...left.reverse(), ...right];
}

/** A stepped gable `thick` deep on facade F, its columns standing on base(u); back faces start at behind(u). */
function gable(out, F, columns, { base, thick = 0.9, behind, detail, depth = 0.32 }) {
  columns.forEach((c, i) => {
    const foot = typeof base === 'function' ? base((c.a + c.b) / 2) : base;
    const slots = detail >= 2 ? c.slots : [];
    let u = c.a;
    for (const [m, half, low, head, d0, d1] of slots) {
      const a = m - half,
        b = m + half,
        q = -depth;
      flat(out, 'brick', F, u, a, foot, c.top, 0, BRICK);
      if (low > foot + 0.01) flat(out, 'brick', F, a, b, foot, low, 0, BRICK);
      flat(out, 'brick', F, a, b, head, c.top, 0, BRICK);
      const sheet = (y, Y, color, slot) => flat(out, slot, F, a, b, y, Y, q, color);
      if (d0 === undefined) sheet(low, head, SHADE, 'brick');
      else {
        sheet(d0, d1, DARK, 'glass');
        sheet(d1, head, SHADE, 'brick');
      }
      quad4(out, 'brick', F.P(a, low, 0), F.P(b, low, 0), F.P(b, low, q), F.P(a, low, q), COPING);
      quad4(out, 'brick', F.P(a, head, q), F.P(b, head, q), F.P(b, head, 0), F.P(a, head, 0), DEEP);
      quad4(out, 'brick', F.P(a, low, q), F.P(a, head, q), F.P(a, head, 0), F.P(a, low, 0), DEEP);
      quad4(out, 'brick', F.P(b, low, 0), F.P(b, head, 0), F.P(b, head, q), F.P(b, low, q), DEEP);
      u = b;
    }
    flat(out, 'brick', F, u, c.b, foot, c.top, 0, BRICK);
    if (detail === 1)
      for (const [m, half, low, head, d0, d1] of c.slots) {
        flat(out, 'brick', F, m - half, m + half, d1 ?? low, head, 0.12, DEEP);
        if (d0 !== undefined) flat(out, 'glass', F, m - half, m + half, d0, d1, 0.12, DARK);
      }
    // Top, back and the riser to a lower neighbour on either side.
    quad4(out, 'brick', F.P(c.a, c.top, 0), F.P(c.b, c.top, 0), F.P(c.b, c.top, -thick), F.P(c.a, c.top, -thick), COPING);
    const back = Math.min(c.top - 0.05, behind ? Math.min(behind(c.a), behind(c.b)) - 0.3 : foot);
    quad4(out, 'brick', F.P(c.b, back, -thick), F.P(c.a, back, -thick), F.P(c.a, c.top, -thick), F.P(c.b, c.top, -thick), BRICK);
    const left = columns[i - 1]?.top ?? foot,
      right = columns[i + 1]?.top ?? foot;
    if (left < c.top) quad4(out, 'brick', F.P(c.a, left, -thick), F.P(c.a, left, 0), F.P(c.a, c.top, 0), F.P(c.a, c.top, -thick), BRICK);
    if (right < c.top) quad4(out, 'brick', F.P(c.b, right, 0), F.P(c.b, right, -thick), F.P(c.b, c.top, -thick), F.P(c.b, c.top, 0), BRICK);
    if (detail === 3 && c.b - c.a > 0.3)
      fbox(out, 'brick', F, c.a - 0.05, c.b + 0.05, c.top - 0.16, c.top + 0.1, -thick - 0.06, 0.07, COPING, { bottom: true });
  });
}

/** An arched outline from its left foot over the head to its right foot. */
const arch = (u, half, low, spring, rise, steps) => [
  [u - half, low],
  ...roundArch(half, steps).map(([a, y]) => [u + a, spring + (y / half) * rise]),
  [u + half, low],
];

/** A wall panel with one arched hole in it. */
function pierced(out, F, [u0, u1], [y0, y1], hole, color) {
  const inner = hole.slice(1, -1),
    left = hole[0][0],
    right = hole.at(-1)[0];
  flat(out, 'brick', F, u0, left, y0, y1, 0, color);
  flat(out, 'brick', F, right, u1, y0, y1, 0, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, 'brick', F.P(a, y, 0), F.P(b, Y, 0), F.P(b, y1, 0), F.P(a, y1, 0), color);
  }
}

/** A portal: arches one inside the other stepping back to an oak door. */
function portal(out, F, u, [wide, narrow], [spring, rise], rings, detail, doorHeight) {
  const steps = detail === 3 ? 12 : 8;
  const at = (k) => {
    const t = k / rings;
    const half = wide + (narrow - wide) * t;
    return arch(u, half, 0, spring - (spring - doorHeight) * t, rise * (half / wide), steps);
  };
  for (let k = 0; k < rings; k++) {
    const a = at(k),
      b = at(k + 1),
      d = -0.28 * k,
      e = d - 0.28;
    for (let i = 0; i + 1 < a.length; i++) {
      quad4(out, 'brick', F.P(...a[i], d), F.P(...a[i], e), F.P(...a[i + 1], e), F.P(...a[i + 1], d), k % 2 ? SHADE : DEEP);
      quad4(out, 'brick', F.P(...a[i], e), F.P(...b[i], e), F.P(...b[i + 1], e), F.P(...a[i + 1], e), k % 2 ? BRICK : SHADE);
    }
  }
  const last = at(rings),
    d = -0.28 * rings - 0.15;
  for (let i = 0; i + 1 < last.length; i++)
    quad4(out, 'brick', F.P(...last[i], d + 0.15), F.P(...last[i], d), F.P(...last[i + 1], d), F.P(...last[i + 1], d + 0.15), DEEP);
  quad4(out, 'stone', F.P(u - wide, 0.03, 0), F.P(u + wide, 0.03, 0), F.P(u + wide, 0.03, d - 0.05), F.P(u - wide, 0.03, d - 0.05), GRANITE);
  fan(out, 'door', last.slice().reverse().map(([a, y]) => F.P(a, y, d)), OAK);
  if (detail === 3) {
    flat(out, 'door', F, u - 0.05, u + 0.05, 0, doorHeight, d + 0.06, OAK2);
    for (const s of [-1, 1])
      for (let y = 0.4; y < doorHeight - 0.5; y += 0.6)
        quad4(out, 'door', F.P(u + s * 0.08, y, d + 0.06), F.P(u + s * (narrow - 0.05), y + 0.5, d + 0.06), F.P(u + s * (narrow - 0.05), y + 0.62, d + 0.06), F.P(u + s * 0.08, y + 0.12, d + 0.06), OAK2);
    fbox(out, 'stone', F, u - wide - 0.1, u + wide + 0.1, -0.3, 0.14, 0, 0.5, GRANITE);
  }
}

/** A round-headed window with a moulded brick frame; a dark pane alone at a distance. */
function light(out, F, u, y, width, height, detail, { lattice = true } = {}) {
  if (detail === 0) return;
  if (detail === 1) {
    flat(out, 'glass', F, u - width / 2, u + width / 2, y, y + height, 0.12, GLASS);
    return;
  }
  opening(out, F, u, y, width, height, {
    head: 'round',
    glassSlot: 'glass',
    frameSlot: 'brick',
    glass: GLASS,
    frame: DEEP,
    frameWidth: 0.2,
    frameDepth: 0.16,
    sill: true,
    mullions: detail === 3 && lattice ? 2 : 0,
    transoms: detail === 3 && lattice ? Math.max(1, Math.round(height / 1.1)) : 0,
    mullionColor: LEAD,
    d: 0.05,
  });
}

/** A buttress against facade F: stages [top, projection] from the ground up, each ending in a sloped shoulder. */
function buttress(out, F, u0, u1, stages) {
  let y = -1.2;
  stages.forEach(([top, d], i) => {
    const next = stages[i + 1]?.[1] ?? 0,
      drop = Math.min(0.9, (d - next) * 1.6);
    flat(out, 'brick', F, u0, u1, y, top - drop, d, BRICK);
    for (const [a, sign] of [
      [u0, -1],
      [u1, 1],
    ]) {
      const q = [F.P(a, y, 0), F.P(a, y, d), F.P(a, top - drop, d), F.P(a, top, next), F.P(a, top, 0)];
      if (next === 0) q.pop();
      fan(out, 'brick', sign < 0 ? q : q.reverse(), BRICK);
    }
    quad4(out, 'brick', F.P(u0, top - drop, d), F.P(u1, top - drop, d), F.P(u1, top, next), F.P(u0, top, next), COPING);
    y = top;
  });
}

/* ------------------------------------------------------------------ the tower */

const TOWER = { front: 15.6, side: 14.4, back: 3.1, half: 11.8, middle: 5.3 };

/** Centre of the front: twelve slots, their dark mouths climbing to the middle. */
const MIDDLE = [
  [0.93, 49, [0.45, 47.6, 32.6, 38.2]],
  [1.86, 48, [1.38, 46.5, 31.5, 37.3]],
  [2.7, 46.9, [2.22, 45.4, 30.4, 36.3]],
  [3.45, 45.7, [3, 44.2, 29.4, 35.3]],
  [4.1, 44.5, [3.7, 42.9, 28.5, 34.2]],
  [4.75, 43.2, [4.4, 41.4, 27.6, 33.1]],
  [TOWER.middle, 41.7, null],
].map(([to, top, s]) => [to, top, s ? [[s[0], 0.21, s[2], s[1], s[2], s[3]]] : []]);

/** The side gables, from the wall of the middle one outwards: [from, to, top, slot centre, head, dark]. */
const SIDE = [
  [5.3, 6, 39.3, 5.72, 38.2, 23.2, 29.5],
  [6, 6.75, 40.4, 6.42, 39.3, 22.9, 29.5],
  [6.75, 8.35, 41.6, 7.18, 40.3, 23.2, 29.4],
  [8.35, 9.1, 40.4, 8.72, 39.1, 21.2, 27.4],
  [9.1, 9.8, 39.2, 9.45, 37.8, 20.3, 26.4],
  [9.8, 10.45, 37.9, 10.12, 36.4, 19.4, 25.4],
  [10.45, 11.1, 36.5, 10.78, 34.8, 18.7, 24.4],
  [11.1, TOWER.half, 35.1],
];

function sideColumns(s, detail, dark) {
  let list = SIDE.map(([a, b, top, c, head, d0, d1]) => ({
    a,
    b,
    top,
    slots:
      c === undefined
        ? []
        : c > 7 && c < 7.5
          ? [
              [7.18, 0.19, d0, head, ...(dark ? [d0, d1] : [])],
              [7.92, 0.19, d0 - 1, head, ...(dark ? [d0 - 1, d1 - 1] : [])],
            ]
          : [[c, 0.19, d0, head, ...(dark ? [d0, d1] : [])]],
  }));
  if (detail === 0)
    list = [
      { a: 5.3, b: 6.4, top: 40, slots: [] },
      { a: 6.4, b: 8.7, top: 41.4, slots: [] },
      { a: 8.7, b: 10.1, top: 38.8, slots: [] },
      { a: 10.1, b: TOWER.half, top: 36, slots: [] },
    ];
  if (s > 0) return list;
  return list
    .map(({ a, b, top, slots }) => ({ a: -b, b: -a, top, slots: slots.map(([c, ...r]) => [-c, ...r]).reverse() }))
    .reverse();
}

/** The tower roof's height at a distance from the axis. */
const towerRoof = (x) => {
  const u = Math.abs(x);
  return u < 5.29 ? 47.4 - (u / 5.3) * 5.4 : 39.3 - ((u - 5.3) / 6.5) * 4.5;
};

function tower(out, detail) {
  const west = facade([0, TOWER.front], [1, 0]),
    flank = facade([0, TOWER.side], [1, 0]),
    east = facade([0, TOWER.back], [-1, 0]);
  const T = 0.95;
  gable(out, west, mirrored(MIDDLE, detail), { base: 15, thick: 1.22, behind: towerRoof, detail });
  for (const s of [-1, 1])
    gable(out, flank, sideColumns(s, detail, true), { base: 15, thick: T, behind: towerRoof, detail });
  if (detail === 0)
    // Far off, two or three neighbouring slots become one dark strip with its blind head above.
    for (const s of [-1, 1]) {
      const strips = [
        [west, 0.92, 0.36, 32, 37.8, 46.4],
        [west, 2.61, 0.36, 29.9, 35.8, 44.2],
        [west, 4.05, 0.36, 28, 33.6, 41.6],
        [flank, 7.2, 0.5, 23, 29.4, 39.4],
        [flank, 9.8, 0.44, 19.8, 25.8, 36],
      ];
      for (const [F, m, half, d0, d1, head] of strips) {
        flat(out, 'glass', F, s * m - half, s * m + half, d0, d1, 0.16, DARK);
        flat(out, 'brick', F, s * m - half, s * m + half, d1, head, 0.16, DEEP);
      }
    }
  // The same gables on the back, blind, above the roofs of nave and aisles.
  const blind = MIDDLE.map(([to, top, s]) => [to, top, s.map(([c, h, , head]) => [c, h, 34, head])]);
  gable(out, east, mirrored(blind, detail), { base: 20, thick: 0.95, behind: towerRoof, detail });
  for (const s of [-1, 1])
    gable(
      out,
      east,
      sideColumns(s, detail, false).map((c) => ({ ...c, slots: c.slots.map(([m, h, low, head]) => [m, h, low + 6, head]) })),
      { base: 12, thick: T, behind: towerRoof, detail },
    );
  // Front walls under the gables, and the returns where the middle stands forward.
  flat(out, 'brick', west, -TOWER.middle, TOWER.middle, -1.2, 15, 0, BRICK);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [TOWER.middle, TOWER.half] : [-TOWER.half, -TOWER.middle];
    flat(out, 'brick', flank, a, b, -1.2, 15, 0, BRICK);
    const R = facade([s * TOWER.middle, 0], [0, -s]);
    const at = (z) => -s * z;
    flat(out, 'brick', R, Math.min(at(TOWER.side), at(TOWER.front)), Math.max(at(TOWER.side), at(TOWER.front)), -1.2, 15, 0, SHADE);
    // Stepped piers in that corner: wide at the foot, gone at the top of the side gable.
    for (const [x0, x1, y] of detail === 0
      ? []
      : [
          [5.3, 5.75, 39.2],
          [5.75, 6.1, 34.8],
          [6.1, 6.45, 31],
          [6.45, 6.85, 24],
        ]) {
      const [a0, b0] = s > 0 ? [x0, x1] : [-x1, -x0];
      flat(out, 'brick', west, a0, b0, -1.2, y - 0.9, 0, BRICK);
      const lift = [y, y - 0.9];
      const [ya, yb] = s > 0 ? lift : [lift[1], lift[0]];
      quad4(out, 'brick', west.P(a0, ya, -1.2), west.P(a0, ya, 0), west.P(b0, yb, 0), west.P(b0, yb, -1.2), COPING);
      if (s > 0) tri(out, 'brick', west.P(a0, y - 0.9, 0), west.P(b0, y - 0.9, 0), west.P(a0, y, 0), BRICK);
      else tri(out, 'brick', west.P(a0, y - 0.9, 0), west.P(b0, y - 0.9, 0), west.P(b0, y, 0), BRICK);
      const E = facade([s * x1, 0], [0, -s]);
      flat(out, 'brick', E, Math.min(at(TOWER.side), at(TOWER.front)), Math.max(at(TOWER.side), at(TOWER.front)), -1.2, y - 0.9, 0, SHADE);
    }
  }
  // The great round niche in the middle of the front.
  if (detail > 0) {
    const n = pick(detail, 0, 12, 20, 32),
      cy = 25.4;
    const ring = (r) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)]);
    const rings = detail === 3 ? 4 : 1;
    for (let k = 0; k < rings; k++) {
      const a = ring(2 - k * 0.14),
        b = ring(2 - (k + 1) * 0.14 - (detail < 3 ? 0.3 : 0)),
        d = 0.18 - k * 0.04;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        quad4(out, 'brick', west.P(...a[i], d), west.P(...a[j], d), west.P(...b[j], d - 0.04), west.P(...b[i], d - 0.04), k % 2 ? SHADE : DEEP);
      }
    }
    fan(out, 'brick', ring(detail === 3 ? 1.46 : 1.58).map((p) => west.P(...p, detail === 1 ? 0.12 : 0.05)), rgb('cfc7b2'));
    if (detail >= 2)
      for (let i = 0; i < n; i++) {
        const o = ring(2),
          j = (i + 1) % n;
        quad4(out, 'brick', west.P(...o[j], 0), west.P(...o[j], 0.18), west.P(...o[i], 0.18), west.P(...o[i], 0), DEEP);
      }
  }
  // Flanks.
  for (const s of [-1, 1]) {
    const F = facade([s * TOWER.half, TOWER.back], [0, -s]);
    const U = (z) => -s * (z - TOWER.back);
    const lo = Math.min(U(TOWER.back), U(TOWER.side)),
      hi = Math.max(U(TOWER.back), U(TOWER.side));
    flat(out, 'brick', F, lo, hi, -1.2, 35.1, 0, BRICK);
    if (detail >= 2) fbox(out, 'brick', F, lo, hi, 34.75, 35.05, 0, 0.22, COPING, { bottom: true });
    for (const z of [5.4, 12.6]) {
      light(out, F, U(z), 3.4, 1.4, 9.8, detail);
      for (const y of [18.4, 26.6, 30.7]) light(out, F, U(z), y, 1.3, 2, detail, { lattice: false });
    }
    if (detail >= 2) for (const y of [17.7, 25.9, 30]) for (const [a, b] of [[4.1, 7], [11.6, 13.6]]) flatBand(out, F, U(a), U(b), y);
    // Corner piers, front and back.
    const stages = detail === 0 ? [[33, 0.7]] : [[16.6, 1.05], [24.6, 0.8], [29.2, 0.52], [33.6, 0.28]];
    const corner = (z0, z1) => {
      const a = U(z0),
        b = U(z1);
      buttress(out, F, Math.min(a, b), Math.max(a, b), stages);
    };
    corner(14.4, 15.75);
    corner(2.5, 4);
    // Fronts of the west corner piers stand forward of the side gables.
    const E = facade([0, TOWER.side], [1, 0]);
    const [a, b] = s > 0 ? [10.55, TOWER.half + 0.02] : [-TOWER.half - 0.02, -10.55];
    buttress(out, E, a, b, detail === 0 ? [[32, 0.9]] : [[16.6, 1.35], [24.6, 1.05], [29.2, 0.7], [32.8, 0.35]]);
    // The stair turret in the middle of the flank, with its little saddle of tiles.
    const p = [
      [s * TOWER.half, 7.2],
      [s * 13.35, 8.5],
      [s * 13.35, 10.2],
      [s * TOWER.half, 11.5],
    ];
    if (s > 0) p.reverse();
    for (let i = 0; i + 1 < p.length; i++) {
      const W = wallFace(p[i], p[i + 1]);
      flat(out, 'brick', W, 0, W.length, -1.2, 30, 0, i === 1 ? BRICK : SHADE);
      if (detail >= 2) {
        for (const y of [16.5, 24, 29]) fbox(out, 'brick', W, -0.05, W.length + 0.05, y, y + 0.3, 0, 0.14, COPING, { bottom: true });
        for (let y = 2.5 + i * 0.8; y < 28; y += 3.6) flat(out, 'glass', W, W.length / 2 - 0.1, W.length / 2 + 0.1, y, y + 0.9, 0.06, DARK);
      }
    }
    const A = [s * TOWER.half, 33, 7.2],
      B = [s * TOWER.half, 33, 11.5];
    const [q0, q1, q2, q3] = s > 0 ? [p[3], p[2], p[1], p[0]] : p;
    const lift = ([x, z], y) => [x, y, z];
    const faces = [
      [lift(q1, 30), lift(q2, 30), B, A],
      [lift(q0, 30), lift(q1, 30), A],
      [lift(q2, 30), lift(q3, 30), B],
    ];
    faces.forEach((f) => {
      const g = s > 0 ? f.slice().reverse() : f;
      if (g.length === 4) quad4(out, 'roof', ...g, TILE);
      else tri(out, 'brick', ...g, COPING);
    });
  }
  // The one great tiled roof between the gables.
  const z0 = TOWER.back + T,
    z1 = TOWER.side - T,
    zm = TOWER.front - 1.2;
  for (const s of [-1, 1]) {
    const face = (x0, x1, Z) => {
      const q = [
        [s * x0, towerRoof(x0), z0],
        [s * x0, towerRoof(x0), Z],
        [s * x1, towerRoof(x1), Z],
        [s * x1, towerRoof(x1), z0],
      ];
      quad4(out, 'roof', ...(s > 0 ? q : q.reverse()), TILE);
    };
    face(0, 5.28, zm);
    face(5.3, TOWER.half + 0.12, z1);
    // The cheek between the middle roof and the lower side roof, and the ridge tiles.
    const K = facade([s * 5.28, 0], [0, -s]);
    flat(out, 'roof', K, Math.min(-s * z0, -s * zm), Math.max(-s * z0, -s * zm), 39, 42.03, 0, TILE2);
    if (detail >= 2 && s > 0) fbox(out, 'roof', facade([0, z0], [0, 1]), 0, z1 - z0, 47.3, 47.55, -0.18, 0.18, TILE2);
  }
}

/** A sloped weathering course under a window. */
function flatBand(out, F, a, b, y) {
  fbox(out, 'brick', F, Math.min(a, b), Math.max(a, b), y, y + 0.22, 0, 0.18, COPING, { bottom: true });
}

/* ------------------------------------------------------------------ the porch */

const PORCH = { z: 20.4, half: 10.35 };
const porchTop = (k) => 17 - k * 0.92;

function porch(out, detail) {
  const F = facade([0, PORCH.z], [1, 0]);
  const list = [[0.85, porchTop(0), [[0.42, 0.13, 5.7, 15.4]]]];
  for (let k = 1; k <= 13; k++) {
    const to = Math.min(PORCH.half, 0.85 + k * 0.731),
      c = to - 0.37,
      low = k <= 5 ? 5.7 : 3.75,
      head = porchTop(k) - 0.75;
    list.push([to, porchTop(k), head - low < 0.5 ? [] : detail === 3 ? [[c - 0.16, 0.085, low, head], [c + 0.16, 0.085, low + Math.max(0, (head - low) * 0.55), head]] : [[c, 0.15, low, head]]]);
  }
  const line = (u) => 16.2 - (Math.abs(u) / PORCH.half) * 11.6;
  gable(out, F, mirrored(list, detail, 4), {
    base: (u) => (Math.abs(u) < 4.5 ? 5.3 : 3.4),
    thick: 0.75,
    behind: line,
    detail,
    depth: 0.26,
  });
  if (detail < 2) {
    flat(out, 'brick', F, -PORCH.half, PORCH.half, -1.2, 3.4, 0, BRICK);
    if (detail === 0) flat(out, 'brick', F, -5.24, 5.24, 3.4, 5.3, 0, BRICK);
    else flat(out, 'brick', F, -4.505, 4.505, 3.4, 5.3, 0, BRICK);
    if (detail === 1)
      for (const [u, w, h] of [
        [0, 1.4, 3.4],
        [-6.7, 0.7, 2.4],
        [6.7, 0.7, 2.4],
      ])
        flat(out, 'door', F, u - w, u + w, 0, h, 0.12, OAK2);
  } else {
    const steps = detail === 3 ? 12 : 8;
    const big = arch(0, 2.4, 0, 2.2, 2.4, steps);
    pierced(out, F, [-4.505, 4.505], [0, 5.3], big, BRICK);
    portal(out, F, 0, [2.4, 1.2], [2.2, 2.4], detail === 3 ? 5 : 2, detail, 2);
    for (const s of [-1, 1]) {
      const u = s * 6.7;
      const edges = s > 0 ? [4.505, PORCH.half] : [-PORCH.half, -4.505];
      pierced(out, F, edges, [0, 3.4], arch(u, 1, 0, 1.95, 1, steps), BRICK);
      portal(out, F, u, [1, 0.62], [1.95, 1], detail === 3 ? 3 : 2, detail, 1.7);
    }
    flat(out, 'stone', F, -PORCH.half, PORCH.half, -1.2, 0, 0, GRANITE);
    for (const [a, b] of [
      [-PORCH.half - 0.08, -7.72],
      [-5.68, -2.42],
      [2.42, 5.68],
      [7.72, PORCH.half + 0.08],
    ])
      fbox(out, 'stone', F, a, b, -0.4, 0.75, 0, 0.09, GRANITE);
  }
  for (const s of [-1, 1]) {
    const W = facade([s * PORCH.half, PORCH.z], [0, -s]);
    const [a, b] = s > 0 ? [0, 6] : [-6, 0];
    flat(out, 'brick', W, a, b, -1.2, 5, 0, BRICK);
    if (detail >= 2)
      for (const m of [1.6, 2.7, 3.8]) light(out, W, s * m, 2.4, 0.7, 1.7, detail, { lattice: false });
    const q = [
      [0, 16.2, TOWER.side],
      [0, 16.2, PORCH.z - 0.7],
      [s * (PORCH.half + 0.25), 4.4, PORCH.z - 0.7],
      [s * (PORCH.half + 0.25), 4.4, TOWER.side],
    ];
    quad4(out, 'roof', ...(s > 0 ? q : q.reverse()), TILE);
  }
}

/* ------------------------------------------------------------------ nave, aisles and choir */

const EAVE = 14.9;
const lean = (x) => 22.6 - ((Math.abs(x) - 5) / 6.6) * 7.7;

/** Half of a double-peaked side gable, middle to edge. */
const TWIN = [
  [0.45, 21.9, [[0, 0.16, 15.1, 20.6]]],
  [1, 22.6, []],
  [2.4, 23.6, [[1.4, 0.16, 15.1, 22.4], [2, 0.16, 15.1, 22.4]]],
  [3.1, 22.4, [[2.72, 0.16, 15.1, 21.2]]],
  [3.7, 21.2, [[3.4, 0.16, 15.1, 20]]],
  [4.3, 20, [[4, 0.16, 15.1, 18.8]]],
  [4.85, 18.8, [[4.56, 0.16, 15.1, 17.6]]],
  [5.35, 17.6, [[5.08, 0.14, 15.1, 16.5]]],
  [5.62, 16.4, []],
];

function twinColumns(detail) {
  if (detail === 0)
    return [
      { a: -5.62, b: -3.5, top: 18.7, slots: [] },
      { a: -3.5, b: 3.5, top: 23, slots: [] },
      { a: 3.5, b: 5.62, top: 18.7, slots: [] },
    ];
  const columns = mirrored(TWIN, detail);
  // The two middle columns share one slot in the valley: draw them as one.
  const m = columns.length / 2;
  columns.splice(m - 1, 2, { a: -0.45, b: 0.45, top: TWIN[0][1], slots: TWIN[0][2] });
  return columns;
}

function aisles(out, detail) {
  const bays = [
    [-2.55, 14.4],
    [-13.65, 16.6],
    [-24.85, 14.5],
  ];
  for (const s of [-1, 1]) {
    for (const [c, X] of bays) {
      const F = facade([s * X, c], [0, -s]);
      const middle = X > 16;
      const lo = -5.62,
        hi = 5.62;
      gable(out, F, twinColumns(detail), {
        base: EAVE - 0.4,
        thick: 0.8,
        behind: (u) => (Math.abs(u) < 1.7 ? 21.3 : Math.max(EAVE, 22.7 - ((Math.abs(u) - 1.7) / 3.92) * 7.8)),
        detail,
        depth: 0.24,
      });
      flat(out, 'brick', F, lo, hi, -1.2, EAVE - 0.4, 0, BRICK);
      // Two tall windows, small ones or doors under them, and a buttress between.
      for (const m of [-2.8, 2.8]) {
        light(out, F, m, 3.5, 1.45, 10, detail);
        if (detail < 2) continue;
        if (middle) {
          opening(out, F, m, 0.05, 1.5, 2.7, { head: 'round', glassSlot: 'door', frameSlot: 'brick', glass: OAK, frame: DEEP, frameWidth: 0.22, frameDepth: 0.2, sill: false, d: 0.06 });
          for (const k of [-1.55, -1.25, 1.25, 1.55]) flat(out, 'glass', F, m + k - 0.1, m + k + 0.1, 1.1, 2, 0.06, DARK);
        } else light(out, F, m, 0.85, 1.35, 1.35, detail, { lattice: false });
      }
      if (detail > 0) {
        const stages = [
          [6.8, 0.95],
          [10.6, 0.7],
          [EAVE - 0.4, 0.4],
        ];
        const slim = detail === 1 ? [[EAVE - 0.4, 0.7]] : stages;
        buttress(out, F, -0.42, 0.42, slim);
        buttress(out, F, lo, lo + 0.75, slim);
        buttress(out, F, hi - 0.75, hi, slim);
      }
      if (detail >= 2)
        for (const [a, b] of middle
          ? [[lo + 0.75, -3.75], [-1.85, -0.42], [0.42, 1.85], [3.75, hi - 0.75]]
          : [[lo + 0.75, -0.42], [0.42, hi - 0.75]])
          fbox(out, 'stone', F, a, b, -0.4, 0.8, 0, 0.08, GRANITE);
      // Returns to the aisle wall or the next gable.
      for (const e of [-1, 1]) {
        const z = c + e * 5.62,
          W = facade([0, z], [e, 0]);
        const a = e * s * 11.4,
          b = e * s * X;
        flat(out, 'brick', W, Math.min(a, b), Math.max(a, b), -1.2, EAVE + (detail === 0 ? 1 : 1.5), 0, SHADE);
      }
      // Two ridges with a valley between, running in to the nave.
      const profile = [
        [-5.62, EAVE],
        [-1.7, 22.7],
        [0, 21.3],
        [1.7, 22.7],
        [5.62, EAVE],
      ];
      for (let i = 0; i + 1 < profile.length; i++) {
        const [u, y] = profile[i],
          [v, Y] = profile[i + 1];
        const P = (w, h, x) => [s * x, h, c - s * w];
        quad4(out, 'roof', P(u, y, X - 0.75), P(v, Y, X - 0.75), P(v, Y, 5), P(u, y, 5), i % 3 ? TILE2 : TILE);
      }
    }
    // The aisle's own roof, seen between the gables and over the choir.
    const roofQuad = (x0, x1, z0, z1, Z0, Z1) => {
      const q = [
        [s * x0, lean(x0), z0],
        [s * x0, lean(x0), z1],
        [s * x1, lean(x1), Z1],
        [s * x1, lean(x1), Z0],
      ];
      quad4(out, 'roof', ...(s > 0 ? q : q.reverse()), TILE);
    };
    roofQuad(5, 7.05, -47, 3.1, -47.6, 3.1);
    roofQuad(7.05, 11.6, -38.4, 3.1, -40.75, 3.1);
    // The plain bay east of the gables, its slanted end and the hip over it.
    const E = facade([s * 11.45, 0], [0, -s]);
    const U = (z) => -s * z;
    flat(out, 'brick', E, Math.min(U(-40.7), U(-30.4)), Math.max(U(-40.7), U(-30.4)), -1.2, EAVE + 0.2, 0, BRICK);
    light(out, E, U(-33.6), 3.5, 1.45, 9.6, detail);
    light(out, E, U(-37.9), 3.5, 1.45, 9.6, detail);
    if (detail > 0) buttress(out, E, U(-35.75) - 0.4, U(-35.75) + 0.4, [[6.8, 0.9], [EAVE - 0.6, 0.5]]);
    const ends = s > 0 ? [[11.45, -40.7], [7.05, -42.8]] : [[-7.05, -42.8], [-11.45, -40.7]];
    const slant = wallFace(...ends);
    flat(out, 'brick', slant, 0, slant.length, -1.2, EAVE + 0.15, 0, SHADE);
    light(out, slant, slant.length / 2, 3.5, 1.2, 8, detail);
    const hip = [
      [s * 11.6, EAVE, -40.75],
      [s * 7.05, EAVE, -42.95],
      [s * 7.05, lean(7.05), -38.4],
    ];
    tri(out, 'roof', ...(s > 0 ? hip : hip.reverse()), TILE2);
    // Clerestory strip and cornice of the nave.
    const N = facade([s * 5.1, 0], [0, -s]);
    flat(out, 'brick', N, Math.min(U(-47), U(3.1)), Math.max(U(-47), U(3.1)), 21.5, 23.55, 0, BRICK);
    if (detail >= 2) fbox(out, 'brick', N, Math.min(U(-47), U(3.1)), Math.max(U(-47), U(3.1)), 23, 23.3, 0, 0.16, COPING, { bottom: true });
    // Nave roof.
    const q = [
      [0, 30, -45.1],
      [0, 30, 3.1],
      [s * 5.35, 23.2, 3.1],
      [s * 5.32, 23.2, -47.17],
    ];
    quad4(out, 'roof', ...(s > 0 ? q : q.reverse()), TILE);
    // Choir wall above the slanted bay.
    const C = facade([s * 7.05, 0], [0, -s]);
    flat(out, 'brick', C, Math.min(U(-47.6), U(-38.4)), Math.max(U(-47.6), U(-38.4)), EAVE - 6, 20.3, 0, BRICK);
    flat(out, 'brick', C, Math.min(U(-47.6), U(-42.8)), Math.max(U(-47.6), U(-42.8)), -1.2, EAVE - 6, 0, BRICK);
    light(out, C, U(-45.2), 5.4, 1.35, 11.5, detail);
  }
  if (detail >= 2) fbox(out, 'roof', facade([0, -45.1], [0, 1]), 0, 48.2, 29.9, 30.14, -0.17, 0.17, TILE2);
}

function choir(out, detail) {
  const lower = [
      [7.05, -47.6],
      [2.8, -52.1],
      [-2.8, -52.1],
      [-7.05, -47.6],
    ],
    upper = [
      [5.1, -47],
      [1.95, -50.2],
      [-1.95, -50.2],
      [-5.1, -47],
    ];
  const grow = ([x, z], d) => {
    const l = Math.hypot(x, z + 44);
    return [x + (x / l) * d, z + ((z + 44) / l) * d];
  };
  for (let i = 0; i < 3; i++) {
    const W = wallFace(lower[i], lower[i + 1]),
      V = wallFace(upper[i], upper[i + 1]);
    flat(out, 'brick', W, 0, W.length, -1.2, 20.45, 0, i === 1 ? BRICK : SHADE);
    light(out, W, W.length / 2, 5.4, 1.7, 11.5, detail);
    flat(out, 'brick', V, 0, V.length, 21.5, 23.55, 0, BRICK);
    if (detail >= 2) fbox(out, 'brick', W, -0.05, W.length + 0.05, 20, 20.3, 0, 0.16, COPING, { bottom: true });
    const e0 = grow(lower[i], 0.25),
      e1 = grow(lower[i + 1], 0.25),
      r0 = grow(upper[i], 0.25),
      r1 = grow(upper[i + 1], 0.25);
    quad4(out, 'roof', [e0[0], 20.2, e0[1]], [e1[0], 20.2, e1[1]], [upper[i + 1][0], 22.6, upper[i + 1][1]], [upper[i][0], 22.6, upper[i][1]], TILE);
    tri(out, 'roof', [r0[0], 23.2, r0[1]], [r1[0], 23.2, r1[1]], [0, 30, -45.1], i === 1 ? TILE2 : TILE);
  }
  // Four flying piers, each a leg away from the wall and a sloped head over a tall gap.
  if (detail === 0) return;
  for (const s of [-1, 1])
    for (const [px, pz, dx, dz, reach] of [
      [2.8, -52.1, 0.44, -0.9, 3.7],
      [7.05, -47.8, 0.93, -0.37, 4.4],
    ]) {
      const F = facade([s * px, pz], [s * dx, dz]);
      const w = 0.45;
      const leg = 1.45,
        gap = 11.6,
        a = reach - leg;
      const side = (d, turn) => {
        const quads = [
          [F.P(a, -1.2, d), F.P(reach, -1.2, d), F.P(reach, gap, d), F.P(a, gap, d)],
          [F.P(0, gap, d), F.P(reach, gap, d), F.P(reach, 13.4, d), F.P(0, 19.2, d)],
        ];
        for (const q of quads) quad4(out, 'brick', ...(turn ? q.reverse() : q), BRICK);
      };
      side(w, false);
      side(-w, true);
      quad4(out, 'brick', F.P(reach, -1.2, w), F.P(reach, -1.2, -w), F.P(reach, 13.4, -w), F.P(reach, 13.4, w), SHADE);
      quad4(out, 'brick', F.P(a, -1.2, -w), F.P(a, -1.2, w), F.P(a, gap, w), F.P(a, gap, -w), SHADE);
      quad4(out, 'brick', F.P(0, gap, -w), F.P(a, gap, -w), F.P(a, gap, w), F.P(0, gap, w), DEEP);
      quad4(out, 'brick', F.P(reach, 13.4, w), F.P(reach, 13.4, -w), F.P(0, 19.2, -w), F.P(0, 19.2, w), COPING);
    }
}

function draw(out, detail) {
  porch(out, detail);
  tower(out, detail);
  aisles(out, detail);
  choir(out, detail);
}

export const raw = {
  skyline: (out) => draw(out, 0),
  district: (out) => draw(out, 1),
  street: (out) => draw(out, 2),
  closeup: (out) => draw(out, 3),
};

const wrap = (level, maxTriangles) =>
  layered(outward(level, { maxTriangles }), { over: ['brick', 'stone', 'roof', 'glass', 'door'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
