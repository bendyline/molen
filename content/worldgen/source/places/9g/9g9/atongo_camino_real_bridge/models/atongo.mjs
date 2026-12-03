import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  quarry: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.97 },
  paint: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Worn carriageway striping',
    roughness: 0.94,
  },
};
const [warm, moss, cream, yellow, ochre, wet, ash, slate, tar, roadLine] = [
  'd9bb7a',
  '999166',
  'd8c6a4',
  'cfa65d',
  'b5996a',
  '837967',
  'a39988',
  'b3a48b',
  '6c6c68',
  'e6c274',
].map(rgb);
const { east, south } = site.axes;
const { arches, deck, aligned, roadWidth, sideWidth } = site.design;
const x0 = deck[0][0],
  x1 = deck.at(-1)[0],
  halfRoad = roadWidth / 2;
function interp(rows, x) {
  const next = rows.findIndex(([a]) => a >= x),
    i = next < 0 ? rows.length - 1 : Math.max(1, next),
    [a, y] = rows[i - 1],
    [b, z] = rows[i];
  return y + (z - y) * Math.min(1, Math.max(0, (x - a) / (b - a)));
}
const yRoad = (x) => interp(deck, x),
  zLine = (x) => interp(aligned, x);
const P = (x, y, z) => {
  const c = z + zLine(x);
  return [east[0] * x + south[0] * c, y, east[1] * x + south[1] * c];
};
const face = (o, slot, s, a, b, y0, y1, h0, h1, d, c) => {
  const points = [P(a, y0, d), P(b, y1, d), P(b, h1, d), P(a, h0, d)];
  quad4(o, slot, ...(s > 0 ? points : points.toReversed()), c);
};
function skin(o, a, b, slot, y0, y1, c) {
  for (const s of [-1, 1])
    face(o, slot, s, a, b, y0, y1, yRoad(a) - 0.16, yRoad(b) - 0.16, s * (sideWidth - 0.218), c);
}

function deckAndParapets(o, level) {
  const stations = deck.map(([x]) => x);
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1],
      b = stations[i],
      y = yRoad(a),
      h = yRoad(b);
    const strip = (slot, l, r, dy, c) =>
      quad4(o, slot, P(a, y + dy, l), P(a, y + dy, r), P(b, h + dy, r), P(b, h + dy, l), c);
    strip('deck', -halfRoad, halfRoad, 0, tar);
    strip('stone', -sideWidth, -halfRoad, 0.006, slate);
    strip('stone', halfRoad, sideWidth, 0.006, slate);
    if (level >= 1) strip('paint', -0.054, 0.054, 0.018, roadLine);
    for (const s of [-1, 1]) {
      const out = s * sideWidth,
        inside = s * (sideWidth - 0.45);
      const crown = 0.83;
      face(o, 'plaster', s, a, b, y, h, y + crown - 0.13, h + crown - 0.13, out, warm);
      face(o, 'plaster', -s, a, b, y, h, y + crown - 0.13, h + crown - 0.13, inside, ochre);
      face(
        o,
        'stone',
        s,
        a,
        b,
        y + crown - 0.14,
        h + crown - 0.14,
        y + crown,
        h + crown,
        out + s * 0.08,
        cream,
      );
      face(
        o,
        'stone',
        -s,
        a,
        b,
        y + crown - 0.14,
        h + crown - 0.14,
        y + crown,
        h + crown,
        inside - s * 0.08,
        cream,
      );
      strip(
        'stone',
        Math.min(out + s * 0.08, inside - s * 0.08),
        Math.max(out + s * 0.08, inside - s * 0.08),
        crown,
        cream,
      );
      face(o, 'stone', s, a, b, y - 0.32, h - 0.32, y - 0.12, h - 0.12, out + s * 0.028, wet);
      face(o, 'stone', s, a, b, y - 0.12, h - 0.12, y + 0.002, h + 0.002, out + s * 0.098, slate);
    }
  }
  for (const end of [x0, x1]) {
    const y = yRoad(end),
      crown = 0.83;
    const overlap = end + (end < 0 ? -0.56 : 0.56),
      a = Math.min(end, overlap),
      b = Math.max(end, overlap);
    quad4(
      o,
      'deck',
      P(a, y, -halfRoad),
      P(a, y, halfRoad),
      P(b, y, halfRoad),
      P(b, y, -halfRoad),
      tar,
    );
    for (const s of [-1, 1]) {
      const a = s * (sideWidth - 0.45),
        b = s * sideWidth;
      const p = [P(end, y, a), P(end, y, b), P(end, y + crown, b), P(end, y + crown, a)];
      quad4(o, 'plaster', ...(end * s > 0 ? p.toReversed() : p), warm);
    }
  }
}

function vault(o, { center, half, bottom, spring }, level) {
  const n = [4, 7, 14, 23][level],
    width = sideWidth - 0.218;
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [center - half * Math.cos(a), spring + half * Math.sin(a)];
  });
  for (let i = 1; i < points.length; i++) {
    const [a, y] = points[i - 1],
      [b, h] = points[i];
    const depth = 0.027;
    quad4(
      o,
      'plaster',
      P(a, y, -width),
      P(b, h, -width),
      P(b, h, width),
      P(a, y, width),
      i % 6 === 0 ? ochre : warm,
    );
    for (const s of [-1, 1]) {
      face(o, 'plaster', s, a, b, y, h, yRoad(a) - 0.13, yRoad(b) - 0.13, s * width, warm);
      const aa = ((i - 1) * Math.PI) / n,
        bb = (i * Math.PI) / n;
      const radialReach = level >= 2 && i % 2 === 1 ? 0.46 : 0.31;
      const r = half + radialReach;
      const under = i === 1 || i === n ? 0.016 : 0;
      const q = [
        P(a, y + under, s * (width + 0.045 - depth)),
        P(b, h + under, s * (width + 0.045 - depth)),
        P(center - r * Math.cos(bb), spring + r * Math.sin(bb), s * (width + 0.078)),
        P(center - r * Math.cos(aa), spring + r * Math.sin(aa), s * (width + 0.078)),
      ];
      quad4(
        o,
        'quarry',
        ...(s > 0 ? q : q.toReversed()),
        i % 4 === 0 ? wet : i % 3 === 0 ? slate : ash,
      );
    }
  }
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const x = center + t * half,
        q = [P(x, bottom, -width), P(x, bottom, width), P(x, spring, width), P(x, spring, -width)];
      if (s === 1) quad4(o, 'plaster', ...(t > 0 ? q : q.toReversed()), ochre);
      const a = x + Math.min(0, t * 0.33),
        b = x + Math.max(0, t * 0.33);
      const rows = level >= 2 ? 3 : 1;
      for (let i = 0; i < rows; i++) {
        const low = bottom + ((spring - bottom) * i) / rows,
          high = bottom + ((spring - bottom) * (i + 1)) / rows;
        face(
          o,
          'quarry',
          s,
          a,
          b,
          low,
          low,
          high - 0.015,
          high - 0.015,
          s * (width + 0.061),
          i % 2 === 0 ? ash : wet,
        );
      }
    }
}

function abutments(o, level) {
  const runs = [
    [x0, arches[0].center - arches[0].half, -0.79, -4.91],
    [arches[0].center + arches[0].half, arches[1].center - arches[1].half, -4.91, -4.91],
    [arches[1].center + arches[1].half, -4.2, -4.91, -0.92],
    [-4.2, 15.8, -0.92, 0.08],
    [15.8, 28.807307649032264, 0.08, 0.42],
    [28.807307649032264, x1, 0.42, 0.58],
  ];
  for (const [i, [a, b, y, h]] of runs.entries()) {
    skin(o, a, b, 'plaster', y, h, i === 1 ? yellow : warm);
    if (level >= 1 && i < 3) {
      const low = 0.47;
      for (const s of [-1, 1])
        face(o, 'base', s, a, b, y, h, y + low, h + low, s * (sideWidth - 0.17), wet);
    }
  }
  if (level < 1) return;
  const pier = (arches[0].center + arches[0].half + arches[1].center - arches[1].half) / 2;
  for (const s of [-1, 1]) {
    const z = s * (sideWidth - 0.22),
      edge = s * (sideWidth + 1.12);
    const foot = [
      [pier - 1.48, z],
      [pier, edge],
      [pier + 1.48, z],
    ];
    const ground = foot.map(([a, b]) => P(a, -4.93, b)),
      stem = foot.map(([a, b]) => P(a, -3.37, b));
    for (let i = 0; i < 2; i++) {
      const q = [ground[i], ground[i + 1], stem[i + 1], stem[i]];
      quad4(o, 'base', ...(s > 0 ? q : q.toReversed()), wet);
    }
    for (let i = 0; i < 2; i++) {
      const q = [stem[i], stem[i + 1], P(pier, -2.4, z)];
      tri(o, 'stone', ...(s > 0 ? q : q.toReversed()), slate);
    }
    if (level >= 2) {
      for (const { center, half } of arches)
        for (const [j, x] of [center - half - 0.65, center + half + 0.36].entries()) {
          const high = yRoad(x) - 0.24,
            bottom = -3.85;
          face(
            o,
            'base',
            s,
            x,
            x + 0.35,
            bottom + j * 0.44,
            bottom + j * 0.44,
            high,
            high,
            s * (sideWidth - 0.174),
            moss,
          );
        }
    }
  }
  if (level >= 2) {
    const t = arches[0].center + 3.88,
      m = sideWidth + 0.13;
    for (const [i, [y, h, w]] of [
      [0.58, 0.39, 0.35],
      [0.93, 0.29, 0.25],
      [1.18, 0.12, 0.33],
    ].entries()) {
      const q = [P(t - w, y, m), P(t + w, y, m), P(t + w, y + h, m), P(t - w, y + h, m)];
      quad4(o, 'stone', ...q, i === 1 ? slate : cream);
    }
  }
}

export function buildLevel(o, level) {
  deckAndParapets(o, level);
  abutments(o, level);
  for (const arch of arches) vault(o, arch, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
