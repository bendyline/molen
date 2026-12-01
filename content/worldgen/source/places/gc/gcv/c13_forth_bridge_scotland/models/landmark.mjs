import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  masonry: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  deck: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.96 },
  rails: { slot: 'trim', graph: 'metal_stainless', roughness: 0.72 },
};
const red = rgb('aa5241');
const darkRed = rgb('854033');
const edgeRed = rgb('bf624c');
const baseStone = rgb('b6afa1');
const wetStone = rgb('7d7e71');
const grey = rgb('6b6660');
const iron = rgb('7e807e');
const profile = site.cantileverProfile;
const start = site.decks[0].path[0];
const { roadAxis: along, transverseAxis: across } = profile;
const point = (s, y, t) => [
  start[0] + s * along[0] + t * across[0],
  y,
  start[1] + s * along[1] + t * across[1],
];
const grade = (s) => 46 - 4 * Math.max(0, 1 - s / 320, 1 - (profile.length - s) / 340);

function bar(out, slot, a, b, width, depth, tint) {
  beam(out, slot, point(...a), point(...b), width, depth, tint);
}
function pipe(out, a, b, diameter, level, tint) {
  tube(out, 'steel', point(...a), point(...b), diameter / 2, tint, [4, 6, 8, 12][level]);
}
function block(out, slot, s0, s1, y0, y1, t0, t1, tint) {
  bar(
    out,
    slot,
    [s0, (y0 + y1) / 2, (t0 + t1) / 2],
    [s1, (y0 + y1) / 2, (t0 + t1) / 2],
    t1 - t0,
    y1 - y0,
    tint,
  );
}
function pier(out, s, t, level) {
  const [x, , z] = point(s, 0, t),
    round = [5, 8, 14, 22][level];
  const layers =
    level === 0
      ? [
          [-2.4, 5.65, 5.65],
          [6.55, 5.08, 5.08],
        ]
      : [
          [-2.4, 5.65, 5.65],
          [1.9, 5.65, 5.65],
          [2.48, 5.48, 5.48],
          [5.9, 4.93, 4.93],
          [6.55, 5.08, 5.08],
        ];
  lathe(out, 'granite', [x, z], layers, round, baseStone);
  if (level > 1)
    lathe(
      out,
      'granite',
      [x, z],
      [
        [-2.39, 5.71, 5.71],
        [1.36, 5.71, 5.71],
        [1.43, 5.68, 5.68],
      ],
      round,
      wetStone,
      { capTop: false },
    );
}

function tower(out, group, level) {
  const [left, right] = group.stations;
  const offsets = [group.leftOffset, group.rightOffset];
  const low = 6.37,
    high = profile.towerPeak,
    base = 15.4,
    top = 5.59;
  for (const [i, s] of group.stations.entries()) {
    const offset = offsets[i];
    for (const side of [-1, 1]) {
      const t = side * base + offset,
        u = side * top + offset;
      pier(out, s, t, level);
      pipe(out, [s, low, t], [s, high, u], profile.tubeDiameter, level, red);
      if (level > 0) {
        for (const y of [15, 42, 74, 106]) {
          const c = t + ((u - t) * (y - low)) / (high - low);
          block(out, 'steel', s - 2, s + 2, y, y + 0.42, c - 2, c + 2, edgeRed);
        }
      }
    }
    bar(
      out,
      'steel',
      [s, high - 0.62, -top + offset],
      [s, high - 0.62, top + offset],
      2.95,
      2.65,
      edgeRed,
    );
    if (level > 0) {
      for (const [y0, y1] of [
        [10, 46],
        [46, 79],
        [79, 108],
      ])
        for (const side of [-1, 1]) {
          const a = side * (base + ((top - base) * (y0 - low)) / (high - low));
          const b = -side * (base + ((top - base) * (y1 - low)) / (high - low));
          bar(out, 'steel', [s, y0, a + offset], [s, y1, b + offset], 0.72, 0.73, darkRed);
        }
    }
  }
  for (const side of [-1, 1]) {
    const lower = side * base,
      upper = side * top;
    bar(
      out,
      'steel',
      [left, high - 0.58, upper + offsets[0]],
      [right, high - 0.58, upper + offsets[1]],
      3.12,
      2.45,
      edgeRed,
    );
    bar(
      out,
      'steel',
      [left, 8, lower + offsets[0]],
      [right, 8, lower + offsets[1]],
      2.63,
      2.28,
      red,
    );
    bar(
      out,
      'steel',
      [left, 9, lower + offsets[0]],
      [right, high - 2.15, upper + offsets[1]],
      1.36,
      1.55,
      red,
    );
    bar(
      out,
      'steel',
      [right, 9, lower + offsets[1]],
      [left, high - 2.15, upper + offsets[0]],
      1.36,
      1.55,
      red,
    );
    if (level > 0)
      bar(
        out,
        'steel',
        [left, 55, side * 10.4 + offsets[0]],
        [right, 55, side * 10.4 + offsets[1]],
        0.81,
        1.03,
        darkRed,
      );
  }
  if (level > 0)
    for (const side of [-1, 1]) {
      bar(
        out,
        'steel',
        [left, 107.55, top * side + offsets[0]],
        [right, 107.55, -top * side + offsets[1]],
        1.04,
        0.74,
        darkRed,
      );
    }
}

function arm(out, s, tip, offset, level) {
  const panels = [2, 4, 9, 14][level];
  const P = (f, y, t) => [s + (tip - s) * f, y, t];
  const lower = (f) => 6.6 + (grade(tip) - 6.6) * Math.sin((f * Math.PI) / 2);
  const upper = (f) => profile.towerPeak + (grade(tip) + 4 - profile.towerPeak) * f;
  const halfBase = (f) => 15.4 + (5.78 - 15.4) * f;
  const halfTop = (f) => 5.59 + (5.78 - 5.59) * f;
  for (let j = 0; j < panels; j++) {
    const a = j / panels,
      b = (j + 1) / panels,
      biasA = offset * (1 - a) - a,
      biasB = offset * (1 - b) - b;
    for (const side of [-1, 1]) {
      const lowA = P(a, lower(a), halfBase(a) * side + biasA),
        lowB = P(b, lower(b), halfBase(b) * side + biasB);
      const topA = P(a, upper(a), halfTop(a) * side + biasA),
        topB = P(b, upper(b), halfTop(b) * side + biasB);
      pipe(out, lowA, lowB, 3.8 - (2.2 * (a + b)) / 2, level, red);
      bar(
        out,
        'steel',
        topA,
        topB,
        2.8 - (1.42 * (a + b)) / 2,
        2.04 - (1.12 * (a + b)) / 2,
        edgeRed,
      );
      if (level > 0 || j === 0)
        bar(out, 'steel', lowA, topB, 1.28 - 0.55 * a, 1.15 - 0.58 * a, red);
      if (level > 0) {
        bar(out, 'steel', topA, lowB, 1.07 - 0.37 * a, 0.95 - 0.42 * a, darkRed);
        bar(out, 'steel', lowB, topB, 0.91 - 0.37 * a, 0.88 - 0.39 * a, red);
      }
      if (level > 1) {
        const mid = P(
          (a + b) / 2,
          (topA[1] + lowA[1] + topB[1] + lowB[1]) / 4,
          ((halfBase(a) + halfTop(a) + halfBase(b) + halfTop(b)) / 4) * side + (biasA + biasB) / 2,
        );
        bar(out, 'steel', lowA, mid, 0.47, 0.47, edgeRed);
        bar(out, 'steel', topB, mid, 0.43, 0.44, edgeRed);
      }
    }
    if (level > 0) {
      bar(
        out,
        'steel',
        P(b, lower(b), -halfBase(b) + biasB),
        P(b, lower(b), halfBase(b) + biasB),
        0.8,
        1.25,
        darkRed,
      );
      for (const side of [-1, 1])
        bar(
          out,
          'steel',
          P(a, upper(a), halfTop(a) * side + biasA),
          P(b, upper(b), -halfTop(b) * side + biasB),
          0.63,
          0.67,
          red,
        );
    }
  }
}

function latticeDeck(out, s0, s1, topRise, panelCount, level) {
  const width = 5.2;
  const crown = (f) => topRise * Math.sin(Math.PI * f);
  for (const side of [-1, 1]) {
    const t = side * width - 1;
    for (let i = 0; i < panelCount; i++) {
      const a = i / panelCount,
        b = (i + 1) / panelCount,
        s = s0 + (s1 - s0) * a,
        e = s0 + (s1 - s0) * b;
      bar(out, 'steel', [s, grade(s) - 4.2, t], [e, grade(e) - 4.2, t], 0.91, 1.05, darkRed);
      bar(
        out,
        'steel',
        [s, grade(s) + crown(a) + 0.72, t],
        [e, grade(e) + crown(b) + 0.72, t],
        0.79,
        0.91,
        red,
      );
      bar(
        out,
        'steel',
        [s, grade(s) - 4.2, t],
        [e, grade(e) + crown(b) + 0.72, t],
        0.63,
        0.69,
        edgeRed,
      );
      if (level > 0)
        bar(
          out,
          'steel',
          [s, grade(s) + crown(a) + 0.72, t],
          [e, grade(e) - 4.2, t],
          0.61,
          0.63,
          darkRed,
        );
    }
  }
}

function portal(out, s, level) {
  const y = grade(s),
    high = y + 21,
    spring = y + 11,
    half = 6.27,
    center = -1;
  for (const side of [-1, 1]) {
    const middle = center + side * 9.07;
    block(out, 'masonry', s - 4.35, s + 4.35, -1, high, middle - 2.81, middle + 2.81, baseStone);
    block(out, 'granite', s - 5.61, s + 5.61, -1, 3.05, middle - 3.61, middle + 3.61, wetStone);
  }
  const arch = roundArch(half, level > 0 ? 12 : 6).map(([t, dy]) => [center + t, spring + dy]);
  for (let i = 1; i < arch.length; i++) {
    const [a, b] = [arch[i - 1], arch[i]];
    quad4(
      out,
      'masonry',
      point(s - 4.35, b[1], b[0]),
      point(s - 4.35, a[1], a[0]),
      point(s - 4.35, high, a[0]),
      point(s - 4.35, high, b[0]),
      baseStone,
    );
    quad4(
      out,
      'masonry',
      point(s + 4.35, a[1], a[0]),
      point(s + 4.35, b[1], b[0]),
      point(s + 4.35, high, b[0]),
      point(s + 4.35, high, a[0]),
      baseStone,
    );
    quad4(
      out,
      'masonry',
      point(s - 4.35, a[1], a[0]),
      point(s - 4.35, b[1], b[0]),
      point(s + 4.35, b[1], b[0]),
      point(s + 4.35, a[1], a[0]),
      wetStone,
    );
  }
  block(
    out,
    'granite',
    s - 4.58,
    s + 4.58,
    high,
    high + 0.8,
    center - 12.0,
    center + 12.0,
    baseStone,
  );
}

function approachPier(out, station, level) {
  const y = grade(station) - 2.7;
  const a = [-1, 3.3, 5.95],
    b = [y - 1.4, 1.75, 3.65],
    c = [y, 1.96, 3.96];
  const corners = ([h, halfSpan, halfWidth]) => [
    point(station - halfSpan, h, -1 - halfWidth),
    point(station + halfSpan, h, -1 - halfWidth),
    point(station + halfSpan, h, -1 + halfWidth),
    point(station - halfSpan, h, -1 + halfWidth),
  ];
  const rows = (level === 0 ? [a, c] : [a, b, c]).map(corners);
  for (let i = 1; i < rows.length; i++)
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      quad4(out, 'masonry', rows[i - 1][j], rows[i - 1][k], rows[i][k], rows[i][j], baseStone);
    }
  quad4(out, 'masonry', ...rows.at(-1), baseStone);
}

function approachArches(out, first, last, count, level) {
  const pitch = (last - first) / count;
  for (let i = 0; i < count; i++) {
    const start = first + i * pitch,
      end = start + pitch,
      center = (start + end) / 2;
    const inner = pitch / 2 - 1.9;
    const spring = grade(center) - 10.1;
    const arch = roundArch(inner, [3, 5, 8, 12][level]).map(([x, y]) => [
      center + x,
      spring + y * 0.47,
    ]);
    block(out, 'masonry', start, start + 1.9, -1, grade(start) - 2.2, -6, 4, baseStone);
    block(out, 'masonry', end - 1.9, end, -1, grade(end) - 2.2, -6, 4, baseStone);
    for (let j = 1; j < arch.length; j++) {
      const [[a, y0], [b, y1]] = [arch[j - 1], arch[j]];
      const topA = grade(a) - 2.05,
        topB = grade(b) - 2.05;
      quad4(
        out,
        'masonry',
        point(a, y0, -6),
        point(b, y1, -6),
        point(b, topB, -6),
        point(a, topA, -6),
        baseStone,
      );
      quad4(
        out,
        'masonry',
        point(b, y1, 4),
        point(a, y0, 4),
        point(a, topA, 4),
        point(b, topB, 4),
        baseStone,
      );
      quad4(
        out,
        'masonry',
        point(b, y1, -6),
        point(a, y0, -6),
        point(a, y0, 4),
        point(b, y1, 4),
        wetStone,
      );
    }
  }
}

function trackPairs(out, level) {
  if (level < 2) return;
  const { axisOffsets, gauge, railHeadAboveDeck } = profile.tracks;
  const halfRailSpread = gauge / 2 + 0.036;
  for (let i = 1; i < axisOffsets.length; i++) {
    const [a, ...aTracks] = axisOffsets[i - 1];
    const [b, ...bTracks] = axisOffsets[i];
    for (const [j, offsetA] of aTracks.entries()) {
      const offsetB = bTracks[j];
      bar(
        out,
        'deck',
        [a, grade(a) - 0.16, offsetA],
        [b, grade(b) - 0.16, offsetB],
        2.62,
        0.34,
        grey,
      );
      for (const side of [-1, 1]) {
        const lateral = side * halfRailSpread;
        const head = railHeadAboveDeck - 0.075;
        bar(
          out,
          'rails',
          [a, grade(a) + head, offsetA + lateral],
          [b, grade(b) + head, offsetB + lateral],
          0.072,
          0.15,
          iron,
        );
      }
    }
  }
}

function railway(out, level) {
  const outer = profile.towerGroups.at(-1).tipSouth;
  const north = profile.towerGroups[0].tipNorth;
  const end = profile.length;
  for (const [begin, finish] of [
    [0, north],
    [north, outer],
    [outer, end],
  ])
    bar(
      out,
      'deck',
      [begin, grade(begin) - 1.55, -1],
      [finish, grade(finish) - 1.55, -1],
      profile.deckWidth,
      2.75,
      grey,
    );
  const northStone = 43,
    southStone = end - 59;
  for (const [start, finish, count, northSide] of [
    [northStone, north, 5, true],
    [outer, southStone, 10, false],
  ]) {
    const spacing = (finish - start) / count;
    for (let i = 0; i < count; i++) {
      const station = start + spacing * i;
      latticeDeck(out, station, station + spacing, 0, [1, 2, 3, 4][level], level);
      approachPier(out, northSide ? station : station + spacing, level);
    }
  }
  approachArches(out, 0, northStone, 3, level);
  approachArches(out, southStone, end, 4, level);
  trackPairs(out, level);
}

function build(out, level) {
  const groups = profile.towerGroups;
  railway(out, level);
  for (const g of groups) {
    tower(out, g, level);
    arm(out, g.stations[0], g.tipNorth, g.leftOffset, level);
    arm(out, g.stations[1], g.tipSouth, g.rightOffset, level);
  }
  for (let i = 1; i < groups.length; i++)
    latticeDeck(out, groups[i - 1].tipSouth, groups[i].tipNorth, 9.1, [2, 5, 12, 18][level], level);
  portal(out, groups[0].tipNorth, level);
  portal(out, groups.at(-1).tipSouth, level);
}

function skylineRibbon(out, a, b, width, tint) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ds = ((b[1] - a[1]) / d) * width * 0.5;
  const dy = ((a[0] - b[0]) / d) * width * 0.5;
  const p = point(a[0] + ds, a[1] + dy, a[2]);
  const q = point(a[0] - ds, a[1] - dy, a[2]);
  const r = point(b[0] - ds, b[1] - dy, b[2]);
  const s = point(b[0] + ds, b[1] + dy, b[2]);
  quad4(out, 'steel', p, q, r, s, tint);
  quad4(out, 'steel', s, r, q, p, tint);
}

export function buildSkyline(out) {
  for (const [a, b] of [
    [0, 320],
    [320, profile.length - 340],
    [profile.length - 340, profile.length],
  ])
    bar(
      out,
      'deck',
      [a, grade(a) - 1.55, -1],
      [b, grade(b) - 1.55, -1],
      profile.deckWidth,
      2.75,
      grey,
    );
  for (const group of profile.towerGroups) {
    for (const [i, station] of group.stations.entries()) {
      const offset = i === 0 ? group.leftOffset : group.rightOffset;
      const tip = i === 0 ? group.tipNorth : group.tipSouth;
      for (const side of [-1, 1]) {
        const base = side * 15.4 + offset,
          top = side * 5.59 + offset;
        block(
          out,
          'granite',
          station - 4.2,
          station + 4.2,
          -2.4,
          6.55,
          base - 4.4,
          base + 4.4,
          baseStone,
        );
        bar(out, 'steel', [station, 6.37, base], [station, profile.towerPeak, top], 3.7, 3.7, red);
        const tipStart = [tip, grade(tip) - 4, side * 5.78 - 1],
          tipEnd = [tip, grade(tip) + 4, side * 5.78 - 1];
        const middle = [(station + tip) * 0.5, grade(tip) * 0.73, side * 10.6];
        skylineRibbon(out, [station, profile.towerPeak, top], tipEnd, 2.8, red);
        skylineRibbon(out, [station, 6.6, base], middle, 3.6, red);
        skylineRibbon(out, middle, tipStart, 2.2, red);
        skylineRibbon(
          out,
          middle,
          [middle[0], (profile.towerPeak + tipEnd[1]) * 0.5, side * 6],
          1.1,
          darkRed,
        );
      }
      bar(
        out,
        'steel',
        [station, 109, -5.59 + offset],
        [station, 109, 5.59 + offset],
        2.5,
        2.35,
        edgeRed,
      );
    }
    const [left, right] = group.stations;
    for (const side of [-1, 1]) {
      skylineRibbon(
        out,
        [left, 8, side * 15.4 + group.leftOffset],
        [right, 8, side * 15.4 + group.rightOffset],
        2.6,
        red,
      );
      skylineRibbon(
        out,
        [left, 109, side * 5.59 + group.leftOffset],
        [right, 109, side * 5.59 + group.rightOffset],
        2.5,
        edgeRed,
      );
      skylineRibbon(
        out,
        [left, 9, side * 15.4 + group.leftOffset],
        [right, 106, side * 5.59 + group.rightOffset],
        1.3,
        red,
      );
    }
  }
  const north = profile.towerGroups[0].tipNorth;
  const south = profile.towerGroups.at(-1).tipSouth;
  for (const [a, b, count] of [
    [43, north, 5],
    [south, profile.length - 59, 10],
  ])
    for (let i = 0; i < count; i++) {
      const s = a + ((b - a) * (i + 0.5)) / count;
      block(out, 'masonry', s - 2, s + 2, -1, grade(s) - 2.4, -5.8, 3.8, baseStone);
    }
  for (const s of [north, south]) {
    for (const side of [-1, 1]) {
      const t = -1 + side * 9.07;
      block(out, 'masonry', s - 4.35, s + 4.35, -1, grade(s) + 21, t - 2.81, t + 2.81, baseStone);
    }
    block(out, 'masonry', s - 4.35, s + 4.35, grade(s) + 17.3, grade(s) + 21.8, -12, 10, baseStone);
  }
  for (let i = 1; i < profile.towerGroups.length; i++) {
    const a = profile.towerGroups[i - 1].tipSouth,
      b = profile.towerGroups[i].tipNorth;
    for (const t of [-6.78, 4.78]) {
      const mid = [(a + b) * 0.5, 55, t];
      skylineRibbon(out, [a, 46, t], mid, 1.4, red);
      skylineRibbon(out, mid, [b, 46, t], 1.4, red);
    }
  }
}
export function buildDistrict(out) {
  buildSkyline(out);
  for (const group of profile.towerGroups) {
    for (const [i, station] of group.stations.entries()) {
      const tip = i === 0 ? group.tipNorth : group.tipSouth;
      const offset = i === 0 ? group.leftOffset : group.rightOffset;
      const low = grade(tip) - 4,
        high = grade(tip) + 4;
      for (const side of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          const a = j / 4,
            b = (j + 1) / 4;
          const start = station + (tip - station) * a,
            end = station + (tip - station) * b;
          const lower = 6.6 + (low - 6.6) * Math.sin((a * Math.PI) / 2);
          const upper = profile.towerPeak + (high - profile.towerPeak) * b;
          const near = side * (15.4 + (5.78 - 15.4) * a) + offset * (1 - a) - a;
          const far = side * (5.59 + (5.78 - 5.59) * b) + offset * (1 - b) - b;
          skylineRibbon(out, [start, lower, near], [end, upper, far], 1.1, darkRed);
        }
      }
    }
  }
  const north = profile.towerGroups[0].tipNorth;
  const south = profile.towerGroups.at(-1).tipSouth;
  for (const [a, b] of [
    [43, north],
    [south, profile.length - 59],
  ])
    latticeDeck(out, a, b, 0, Math.ceil((b - a) / 34), 1);
  approachArches(out, 0, 43, 3, 0);
  approachArches(out, profile.length - 59, profile.length, 4, 0);
}

export function buildStreet(out) {
  build(out, 1);
  trackPairs(out, 2);
}
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
