/**
 * Benjamin Mkapa National Stadium, Dar es Salaam: a two-tier oval bowl round a running track under a
 * ring roof of sixty white folds. The outer edge, the front of the stands and the track come from
 * OpenStreetMap; roof opening, tiers, heights and ramps were measured in an openly licensed aerial
 * photograph with a camera fitted to those mapped lines. Local -Z is north, -X the entrance side.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { abox, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  aisles,
  band,
  face,
  hoop,
  pitch,
  ribbon,
  seats,
  slab,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  membrane: { graph: 'metal_painted', slot: 'roof', metallic: 0.02, roughness: 0.7 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.08, roughness: 0.6 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  turf: { localRef: 'palette:#ffffff', slot: 'wall', metallic: 0, roughness: 0.96 },
  seat: { localRef: 'palette:#ffffff', slot: 'wall', metallic: 0, roughness: 0.78 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', metallic: 0, roughness: 0.3 },
};
const white = rgb('eceee6');
const cream = rgb('dcdfd6');
const lining = rgb('b9beb8');
const gutter = rgb('a3aea1');
const steel = rgb('d9dcda');
const pale = rgb('bdbab0');
const gray = rgb('a3a39c');
const dim = rgb('6f7572');
const recess = rgb('3b4548');
const pane = ['33464f', '3d525b', '2c3d45'].map(rgb);
const apron = rgb('7f9d92');
const cinder = rgb('8f3f40');
const lane = rgb('9a4a49');
const lawn = [rgb('5f7b42'), rgb('5b773f')];
const orange = ['bf6d50', 'ba664a', 'c37457'].map(rgb);
const blue = ['4a67a3', '45619c', '526fa9'].map(rgb);
const faded = ['8d97b0', '949db4', '868fa9'].map(rgb);
const green = ['2f5c52', '2b564c', '346358'].map(rgb);

// Sixty folds: five on each straight side, twenty-five round each end. s runs once round, from the
// south-east corner north along the east side.
const FOLDS = 60;
const oval = (r, c, y) => (s) => {
  const m = (((s % 1) + 1) % 1) * FOLDS;
  if (m < 5) return [r, y, c - (2 * c * m) / 5];
  if (m < 30) {
    const a = ((m - 5) / 25) * Math.PI;
    return [r * Math.cos(a), y, -c - r * Math.sin(a)];
  }
  if (m < 35) return [-r, y, -c + (2 * c * (m - 30)) / 5];
  const a = ((m - 35) / 25) * Math.PI;
  return [-r * Math.cos(a), y, c + r * Math.sin(a)];
};
const inRange = (s, from, to) => s * FOLDS > from && s * FOLDS < to;

const DECK = 12;
const LANDING = 6.4;
const FOOT = -0.6;
const GANGWAY = { r: 76, c: 36.6, y: 6.6 };
const BACK = { r: 104, c: 36, y: 23.4 };
const CREST = 25.4;
const BLUE_SHARE = 0.46;
const rakeLower = (t) =>
  oval(58.4 + (GANGWAY.r - 58.4) * t, 40 + (GANGWAY.c - 40) * t, 1.9 + (GANGWAY.y - 1.9) * t);
const rakeUpper = (t) =>
  oval(76.6 + (BACK.r - 76.6) * t, 36.6 + (BACK.c - 36.6) * t, 8.6 + (BACK.y - 8.6) * (0.92 * t + 0.08 * t * t));

function field(out, n) {
  const round = [20, 30, 60][n];
  const flat = (r, c, y) => oval(r, c, y);
  band(out, 'turf', round, flat(46.3, 42.2, 0.3), flat(58.6, 40, 0.3), apron, 'up');
  band(out, 'turf', round, flat(36.5, 42.2, 0.3), flat(46.3, 42.2, 0.3), cinder, 'up');
  if (n > 1)
    for (const r of [39.4, 43])
      band(out, 'turf', round, flat(r, 42.2, 0.34), flat(r + 0.7, 42.2, 0.34), lane, 'up');
  // The red ends behind the goals.
  const at = steps(round).map((s) => flat(36.5, 42.2, 0.3)(s));
  for (let i = 1; i < at.length; i++) {
    const [a, b] = [at[i - 1], at[i]];
    const foot = (p) => [p[0], 0.3, Math.sign(p[2]) * 42];
    if (Math.abs(a[2]) < 42.19 || Math.abs(b[2]) < 42.19) continue;
    face(out, 'turf', [foot(a), foot(b), b, a], cinder, [0, 1, 0]);
  }
  face(
    out,
    'turf',
    [
      [-36.5, 0.3, -42],
      [36.5, 0.3, -42],
      [36.5, 0.3, 42],
      [-36.5, 0.3, 42],
    ],
    cinder,
    [0, 1, 0],
  );
  if (n > 0)
    pitch(out, n - 1, {
      y: 0.42,
      half: [33.4, 52],
      apron: [34.6, 54.4],
      grass: lawn,
      surround: lawn[0],
      depth: 0.12,
      marks: 'frame',
      frames: 'frame',
    });
  else
    face(
      out,
      'turf',
      [
        [-34.6, 0.44, -54.4],
        [34.6, 0.44, -54.4],
        [34.6, 0.44, 54.4],
        [-34.6, 0.44, 54.4],
      ],
      lawn[0],
      [0, 1, 0],
    );
}

function stands(out, n) {
  const tone = (list, i) => list[i % list.length];
  const low = n === 2 ? aisles(30, 1, 0.07) : { cuts: steps([20, 30][n]), isAisle: () => false };
  const high = n === 2 ? aisles(60, 1, 0.09) : { cuts: steps([20, 60][n]), isAisle: () => false };
  // Openings in the lower tier at the two northern corners, seen in the photograph.
  const mouth = (s) => inRange(s, 9.8, 10.8) || inRange(s, 24.2, 25.2);
  seats(out, {
    cuts: low.cuts,
    rows: [1, 2, 7][n],
    rake: rakeLower,
    color: (cell, row, s) =>
      n === 2 && mouth(s) && row < 5
        ? recess
        : inRange(s, 27.8, 37.2)
          ? tone(faded, cell + row)
          : tone(orange, cell + row),
    aisle: (cell) => (low.isAisle(cell) ? pale : undefined),
    slot: 'seat',
    stepped: n === 2,
    floor: rgb('a8806f'),
  });
  seats(out, {
    cuts: high.cuts,
    rows: [2, 4, 10][n],
    rake: n === 0 ? (t) => rakeUpper(t < 0.4 ? 0 : t < 0.6 ? BLUE_SHARE : 1) : rakeUpper,
    color: (cell, row) => {
      const t = (row + 0.5) / [2, 4, 10][n];
      if (t > BLUE_SHARE) return tone(green, cell + row);
      return n === 2 && t < 0.15 ? tone(faded, cell + row) : tone(blue, cell + row);
    },
    aisle: (cell) => (high.isAisle(cell) ? pale : undefined),
    slot: 'seat',
    stepped: n === 2,
    floor: rgb('5b6784'),
  });
  const round = [20, 60, 60][n];
  if (n > 0)
    band(out, 'concrete', [0, 30, 60][n], oval(58.4, 40, 0.2), oval(58.4, 40, 1.9), pale, 'in');
  // The dark gangway between the tiers under the pale front of the upper one.
  if (n === 2) {
    band(out, 'concrete', round, oval(76.4, 36.6, 6.5), oval(76.4, 36.6, 7.7), recess, 'in');
    // Its floor, which closes the joint behind the last row.
    band(out, 'concrete', round, oval(75.4, 36.6, 6.42), oval(76.4, 36.6, 6.5), recess, 'up');
  }
  const lip = oval(76.3, 36.6, n === 2 ? 7.7 : 6.5);
  band(out, 'concrete', round, lip, oval(76.3, 36.6, 9.2), pale, 'in');
  if (n === 2)
    band(out, 'concrete', round, oval(76.3, 36.6, 9.2), oval(76.7, 36.6, 9.2), pale, 'up');
  // Back of the upper tier over the deck.
  band(out, 'concrete', [30, 60, 60][n], oval(104.4, 36, DECK), oval(104.4, 36, CREST), dim, 'out');
  if (n > 0)
    band(out, 'concrete', round, oval(104, 36, 23.3), oval(104.4, 36, CREST), dim, 'in');
  if (n < 2) return;
  // Stair heads in the green upper rows, one to two folds.
  for (let i = 0; i < 30; i++) {
    const s = (2 * i + 1.5) / FOLDS;
    const [front, back] = [rakeUpper(0.56)(s), rakeUpper(0.7)(s)];
    const away = [back[0] - front[0], back[2] - front[2]];
    const long = Math.hypot(...away);
    const [ux, uz] = away.map((v) => v / long);
    const at = (along, side, y) => [front[0] + ux * along - uz * side, y, front[2] + uz * along + ux * side];
    const [y0, y1] = [front[1] - 0.2, back[1] + 1.9];
    for (const side of [-1.5, 1.5])
      face(
        out,
        'concrete',
        [at(0, side, y0), at(long, side, y0), at(long, side, y1), at(0, side, y1)],
        pale,
        [-uz * side, 0, ux * side],
      );
    face(out, 'concrete', [at(0, -1.5, y1), at(0, 1.5, y1), at(long, 1.5, y1), at(long, -1.5, y1)], pale, [0, 1, 0]);
    face(out, 'concrete', [at(0, -1.5, y0), at(0, 1.5, y0), at(0, 1.5, y1), at(0, -1.5, y1)], recess, [-ux, 0, -uz]);
  }
}

const HUB = { r: 79.4, c: 36, y: 31.6 };
const RIDGE = { r: 113.6, c: 36, y: 30.4 };
const VALLEY = { r: 110.2, c: 36, y: 26.4 };

function roof(out, n) {
  const at = ({ r, c, y }, m, drop = 0) => oval(r, c, y - drop)(m / FOLDS);
  // A little below the hub ring the folds begin; they grow toward the outer edge.
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const depth = [1, 1, 2][n];
  for (let i = 0; i < FOLDS; i++) {
    for (const [side, m] of [
      [0, i],
      [1, i + 1],
    ]) {
      const ridge = (t, drop) => mix(at(HUB, i + 0.5, drop), at(RIDGE, i + 0.5, drop), t);
      const valley = (t, drop) => {
        const p = mix(at(HUB, m, drop), at(VALLEY, m, drop), t);
        if (t === 0.5) p[1] -= 0.55;
        return p;
      };
      for (let k = 0; k < depth; k++) {
        const [t0, t1] = [k / depth, (k + 1) / depth];
        const tint = side ? cream : white;
        face(out, 'membrane', [ridge(t0, 0), valley(t0, 0), valley(t1, 0), ridge(t1, 0)], tint, [0, 1, 0]);
        // The lining starts one corner later, so that both sheets fold along the same diagonal.
        if (n === 2)
          face(
            out,
            'membrane',
            [valley(t0, 0.35), valley(t1, 0.35), ridge(t1, 0.35), ridge(t0, 0.35)],
            lining,
            [0, -1, 0],
          );
      }
      if (n === 0) continue;
      const [a, b] = [ridge(1, 0), valley(1, 0)];
      const out0 = [a[0] + b[0], 0, (a[2] + b[2]) * 0.6];
      face(out, 'frame', [ridge(1, 0.35), valley(1, 0.35), b, a], steel, out0);
    }
  }
  if (n === 2) {
    hoop(out, 'frame', 60, oval(HUB.r - 0.2, 36, HUB.y), 1.9, 1.1, gutter);
    return;
  }
  const round = [20, 60][n];
  const [low, high] = [oval(HUB.r - 0.3, 36, HUB.y - 0.6), oval(HUB.r - 0.3, 36, HUB.y + 0.4)];
  band(out, 'membrane', round, low, oval(109, 36, 26), lining, 'down');
  band(out, 'frame', round, low, high, gutter, 'in');
  if (n > 0) band(out, 'frame', round, high, oval(HUB.r + 1, 36, HUB.y + 0.4), gutter, 'up');
}

/** White ring beam on the deck, the zigzag of struts up to the valleys and the V legs below. */
function skeleton(out, n) {
  const round = [30, 60, 60][n];
  const wall = [oval(98, 36, FOOT), oval(98, 36, DECK - 0.8)];
  band(out, 'concrete', round, ...wall, n === 2 ? recess : dim, 'out');
  const rim = [oval(110, 36, DECK - 0.9), oval(110, 36, DECK + (n === 2 ? 0 : 1.5))];
  band(out, 'concrete', round, ...rim, n === 2 ? pale : steel, 'out');
  if (n > 0) band(out, 'concrete', round, oval(97.8, 36, DECK), oval(110, 36, DECK), pale, 'up');
  if (n === 2) {
    band(out, 'concrete', round, oval(97.8, 36, DECK - 0.9), rim[0], pale, 'down');
    hoop(out, 'frame', round, oval(109.6, 36, DECK + 0.75), 0.9, 1.5, steel);
  }
  // From far away a bar is one flat strip that looks outward.
  const bar = (slot, a, b, width, color) =>
    n === 2
      ? strut(out, slot, a, b, width, width, color)
      : ribbon(out, slot, a, b, width * [1.9, 1.3][n], color, [a[0] + b[0], 0, a[2] + b[2]]);
  for (let i = 0; i < FOLDS; i += n === 0 ? 3 : 1) {
    const at = (r, y, m) => oval(r, 36, y)(m / FOLDS);
    if (n > 0)
      for (const m of [i, i + 1])
        bar('frame', at(109.6, DECK + 1.2, i + 0.5), at(109.8, 26.3, m), 0.5, steel);
    // The west entrance stands in the place of the legs there.
    if (i >= 31 && i <= 33) continue;
    const half = n === 0 ? 0 : 0.3;
    for (const side of n === 0 ? [0] : [-1, 1])
      bar('concrete', at(105, FOOT, i + 0.5), at(107.6, DECK - 0.8, i + 0.5 + side * half), 0.8, pale);
    if (n === 2 && i % 2) strut(out, 'frame', at(103.6, 23, i), at(103.6, 26.95, i), 0.45, 0.45, steel);
  }
  if (n === 0) return;
  // Glazed ground floor between pale piers, doors of the deck behind the struts.
  for (let i = 0; i < FOLDS; i++) {
    const glazed = [i + 0.14, i + 0.86].map((m) => m / FOLDS);
    const row = (r, y0, y1, k) =>
      band(out, 'glass', glazed, oval(r, 36, y0), oval(r, 36, y1), pane[k % 3], 'out');
    row(98.08, 1, n === 2 ? 4.4 : 9.6, i);
    if (n < 2) continue;
    row(98.08, 6, 9.8, i + 1);
    row(104.48, DECK + 0.4, DECK + 3.4, i + 2);
    const pier = [i - 0.07, i + 0.07].map((m) => m / FOLDS);
    band(out, 'concrete', pier, oval(98.12, 36, FOOT), oval(98.12, 36, DECK - 0.8), gray, 'out');
  }
}

/** A sloping walkway: `path` gives [x, z] at the middle, `rise` the height, both at t from 0 to 1. */
function walkway(out, n, path, rise, half, count, legs) {
  const at = steps(count).map((t) => {
    const e = 0.001;
    const [a, b] = [path(Math.max(0, t - e)), path(Math.min(1, t + e))];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
    const [x, z] = path(t);
    const edge = (side, y) => [x - uz * side * half, y, z + ux * side * half];
    return { y: rise(t), edge, normal: [-uz, 0, ux], x, z, along: [ux, uz] };
  });
  for (let i = 1; i < at.length; i++) {
    const [a, b] = [at[i - 1], at[i]];
    const under = (p) => Math.max(FOOT, p.y - 0.8);
    face(out, 'concrete', [a.edge(-1, a.y), a.edge(1, a.y), b.edge(1, b.y), b.edge(-1, b.y)], gray, [0, 1, 0]);
    if (n === 2)
      face(out, 'concrete', [a.edge(-1, under(a)), a.edge(1, under(a)), b.edge(1, under(b)), b.edge(-1, under(b))], dim, [0, -1, 0]);
    for (const side of [-1, 1]) {
      const look = a.normal.map((v) => v * side);
      const parapet = n > 0 ? 1.1 : 0.4;
      face(out, 'concrete', [a.edge(side, under(a)), b.edge(side, under(b)), b.edge(side, b.y + parapet), a.edge(side, a.y + parapet)], pale, look);
      if (n === 2) {
        const inner = (p, y) => p.edge(side * (1 - 0.3 / half), y);
        face(out, 'concrete', [inner(a, a.y), inner(b, b.y), inner(b, b.y + 1.1), inner(a, a.y + 1.1)], pale, look.map((v) => -v));
        face(out, 'concrete', [inner(a, a.y + 1.1), inner(b, b.y + 1.1), b.edge(side, b.y + 1.1), a.edge(side, a.y + 1.1)], pale, [0, 1, 0]);
      }
    }
  }
  if (n === 0) return;
  for (let i = 0; i < legs; i++) {
    const t = (i + 0.5) / legs;
    const p = at[Math.min(count, Math.round(t * count))];
    if (p.y < 3) continue;
    const spread = n === 2 ? Math.min(3, p.y * 0.3) : 0;
    for (const way of n === 2 ? [-1, 1] : [1])
      strut(
        out,
        'concrete',
        [p.x, FOOT, p.z],
        [p.x + p.along[0] * way * spread, p.y - 0.75, p.z + p.along[1] * way * spread],
        0.7,
        1.4,
        pale,
      );
  }
}

function ramps(out, n) {
  const count = [2, 4, 7][n];
  // Two flights at each end: from the ground at the corners to a landing in the middle, and from
  // there back up to the deck at both corners.
  for (const middle of [17.5, 47.5]) {
    for (const way of [-1, 1]) {
      const along = (r) => (t) => {
        const [x, , z] = oval(r, 36, 0)((middle + way * (0.45 + 5.75 * t)) / FOLDS);
        return [x, z];
      };
      walkway(out, n, along(120.8), (t) => LANDING * (1 - t) + 0.12, 3, count, [0, 2, 5][n]);
      walkway(out, n, along(114), (t) => LANDING + (DECK - LANDING) * t, 3.2, count, [0, 3, 5][n]);
      if (n === 0) continue;
      // The short bridge from the upper end to the deck.
      const cut = [middle + way * 5.4, middle + way * 6.4].map((m) => m / FOLDS).sort((a, b) => a - b);
      slab(out, 'concrete', cut, oval(109.9, 36, DECK - 0.04), oval(111, 36, DECK - 0.04), 0.8, gray, ['in', 'out']);
    }
    const cut = [middle - 0.5, middle + 0.5].map((m) => m / FOLDS);
    slab(out, 'concrete', cut, oval(110.6, 36, LANDING + 0.06), oval(124, 36, LANDING + 0.06), 0.9, gray, n === 2 ? ['in'] : ['in', 'down']);
    if (n === 2) for (const m of cut) for (const r of [112.5, 122.5]) strut(out, 'concrete', oval(r, 36, FOOT)(m), oval(r, 36, LANDING - 0.8)(m), 0.8, 0.8, pale);
  }
  // Two S-shaped ramps from the western forecourt, on the lines OpenStreetMap maps as footbridges.
  const line = [
    [-190, 101],
    [-164, 105],
    [-143, 118.6],
    [-125, 121],
    [-115, 116.5],
    [-108.5, 104],
    [-107.5, 91],
    [-110, 79],
    [-112.8, 66],
    [-112.8, 48],
  ];
  const reach = [0];
  for (let i = 1; i < line.length; i++)
    reach.push(reach[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = reach.at(-1);
  for (const side of [-1, 1]) {
    const path = (t) => {
      const d = t * total;
      let i = 1;
      while (i < reach.length - 1 && reach[i] < d) i++;
      const f = (d - reach[i - 1]) / (reach[i] - reach[i - 1]);
      const [a, b] = [line[i - 1], line[i]];
      return [a[0] + (b[0] - a[0]) * f, side * (a[1] + (b[1] - a[1]) * f)];
    };
    walkway(out, n, path, (t) => 0.15 + (DECK - 0.1) * Math.min(1, t / 0.88), 2.7, [3, 9, 17][n], [0, 4, 8][n]);
  }
}

/** The west entrance: two gray piers with glazing and a canopy between them. */
function entrance(out, n) {
  const top = 19.5;
  for (const side of [-1, 1]) {
    const [z0, z1] = [side * 10.5, side * 16.5].sort((a, b) => a - b);
    abox(out, 'concrete', [-118.5, FOOT, z0], [-103, top, z1], gray, { bottom: false });
  }
  abox(out, 'concrete', [-116, 14.4, -10.5], [-103, 17.4, 10.5], pale);
  face(out, 'glass', [[-112, FOOT, -10.5], [-112, FOOT, 10.5], [-112, 14.4, 10.5], [-112, 14.4, -10.5]], pane[2], [-1, 0, 0]);
  if (n === 0) return;
  abox(out, 'concrete', [-121, 4.6, -10.4], [-111.9, 5.3, 10.4], pale);
  for (const y of [8.4, 11.6]) abox(out, 'concrete', [-112.6, y, -10.5], [-111.9, y + 0.7, 10.5], pale);
  for (let i = -3; i <= 3; i++) abox(out, 'frame', [-112.35, FOOT, i * 3 - 0.15], [-111.95, 14.4, i * 3 + 0.15], steel, { bottom: false });
}

function scoreboard(out) {
  abox(out, 'frame', [-7, 26.4, -115.2], [7, 30.6, -114.4], steel);
  face(out, 'glass', [[-6.5, 26.9, -114.36], [6.5, 26.9, -114.36], [6.5, 30.1, -114.36], [-6.5, 30.1, -114.36]], recess, [0, 0, 1]);
}

function build(out, n) {
  field(out, n);
  stands(out, n);
  skeleton(out, n);
  roof(out, n);
  ramps(out, n);
  entrance(out, n);
  if (n > 0) scoreboard(out);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildMaster = layered((out) => build(out, 2));
