import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  cap,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  wall: surface('wall', 'stone_sandstone_raw', 0.91),
  rock: surface('trim', 'stone_granite', 0.91),
  ashlar: surface('trim', 'stone_ashlar', 0.86),
};
const C = palette({
  base: 'a79780',
  nStone: 'ad9a82',
  beige: 'c0aa8e',
  cream: 'b8ab94',
  pewter: '94918a',
  slate: '726f69',
  red: '9a765c',
  brown: '8e765f',
  old: 'bab3a1',
  lich: '878271',
  light: 'bcae90',
  dark: '494036',
  plaster: 'a69f90',
});
const {
  center,
  outline,
  ground,
  sharedIndices,
  windows: windowControls,
  shaftHeight: crest,
} = JSON.parse(readFileSync(new URL('../tower-plan.json', import.meta.url), 'utf8'));
const sign = areaSign(outline),
  seam = new Set(sharedIndices),
  stations = [0];
const edges = pairs(closed(outline)).map(([a, b], i) => {
  const wall = edge(a, b, sign);
  const begin = stations[i],
    end = begin + wall.length;
  stations.push(end);
  return { wall, begin, end };
});
const stoneColors = [
  C.cream,
  C.nStone,
  C.pewter,
  C.beige,
  C.brown,
  C.slate,
  C.old,
  C.red,
  C.plaster,
  C.lich,
];
function noise(k, j, s = 0) {
  return ((((k * 223 + j * 1447 + s * 541 + k * j * 502 + 881) % 1297) + 1297) % 1297) / 1297;
}
function color(a, b, t) {
  return a.map((v, i) => mix(v, b[i], t));
}
const radial = (b) => [Math.sin(b), -Math.cos(b)];
function centerAt(bearing) {
  const u = radial((bearing * Math.PI) / 180);
  const target = [center[0] + u[0] * 3.0369, center[1] + u[1] * 3.0369];
  let best = { distance: Infinity, s: 0 };
  for (const { wall, begin } of edges) {
    const a = wall.p(0, 0),
      b = wall.p(1, 0);
    const u = [b[0] - a[0], b[2] - a[2]];
    const x = Math.min(
      wall.length,
      Math.max(0, (target[0] - a[0]) * u[0] + (target[1] - a[2]) * u[1]),
    );
    const v = wall.p(x, 0),
      distance = Math.hypot(target[0] - v[0], target[1] - v[2]);
    if (distance < best.distance) best = { distance, s: begin + x };
  }
  return best.s;
}
const windows = windowControls.map((q) => ({ ...q, r: q.width * 0.5, s: centerAt(q.bearing) }));
const taperY = 11.85;
function pAt(w, x, y, d = 0) {
  const p = w.p(x, y);
  const factor = 1 - 0.012 * Math.max(0, Math.min(1, (y - taperY) / (crest - taperY)));
  return [
    center[0] + (p[0] - center[0]) * factor + w.normal[0] * d,
    y,
    center[1] + (p[2] - center[1]) * factor + w.normal[2] * d,
  ];
}
function openingTop(q, s) {
  const u = (s - q.s) / q.r;
  return q.spring + q.crown * Math.sqrt(Math.max(0, 1 - u * u));
}
function span(out, slot, w, a, b, lowA, lowB, highA, highB, d, tint, normal = w.normal) {
  face(
    out,
    slot,
    [pAt(w, a, lowA, d), pAt(w, b, lowB, d), pAt(w, b, highB, d), pAt(w, a, highA, d)],
    normal,
    tint,
  );
}
function wallStripe(out, w, a, b, lo, hi, stone) {
  if (lo[0] < taperY && lo[1] < taperY && hi[0] > taperY && hi[1] > taperY) {
    span(out, 'wall', w, a, b, lo[0], lo[1], taperY, taperY, 0, stone);
    span(out, 'wall', w, a, b, taperY, taperY, hi[0], hi[1], 0, stone);
    return;
  }
  span(out, 'wall', w, a, b, lo[0], lo[1], hi[0], hi[1], 0, stone);
}
function segmentStops(begin, end, count) {
  const output = [begin, end];
  for (const q of windows) {
    for (let k = 0; k <= count; k++) {
      const s = q.s + q.r * Math.cos((k * Math.PI) / count);
      if (s > begin + 1e-5 && s < end - 1e-5) output.push(s);
    }
  }
  return [...new Set(output)].sort((a, b) => a - b);
}
function shaftWall(out, lod) {
  const samples = [5, 8, 14, 20][lod];
  for (const [{ wall: w, begin, end }, i] of edges.map((q, i) => [q, i])) {
    const gradeA = ground[i] - 0.89,
      gradeB = ground[(i + 1) % outline.length] - 0.89;
    const stone = color(C.base, stoneColors[i % stoneColors.length], 0.19 * noise(i, 0));
    for (const [start, finish] of pairs(segmentStops(begin, end, samples))) {
      const mid = (start + finish) * 0.5;
      const a = start - begin,
        b = finish - begin;
      let lows = [mix(gradeA, gradeB, a / w.length), mix(gradeA, gradeB, b / w.length)];
      const aligned = windows
        .filter((q) => Math.abs(q.s - mid) < q.r)
        .sort((a, b) => a.base - b.base);
      for (const q of aligned) {
        const hA = openingTop(q, start),
          hB = openingTop(q, finish);
        wallStripe(out, w, a, b, lows, [q.base, q.base], stone);
        lows = [hA, hB];
        const inset = -q.recess;
        span(out, 'ashlar', w, a, b, q.base, q.base, hA, hB, inset, C.dark);
        face(
          out,
          'ashlar',
          [pAt(w, a, hA), pAt(w, b, hB), pAt(w, b, hB, inset), pAt(w, a, hA, inset)],
          [0, -1, 0],
          color(C.light, C.dark, 0.44),
        );
        face(
          out,
          'ashlar',
          [
            pAt(w, a, q.base),
            pAt(w, b, q.base),
            pAt(w, b, q.base, inset),
            pAt(w, a, q.base, inset),
          ],
          up,
          C.light,
        );
        for (const [global, x, dir] of [
          [start, a, 1],
          [finish, b, -1],
        ]) {
          if (Math.abs(Math.abs(q.s - global) - q.r) > 1e-6) continue;
          const tangent = w.p(1, 0).map((value, j) => value - w.p(0, 0)[j]);
          const normal = tangent.map((value) => value * dir);
          face(
            out,
            'ashlar',
            [
              pAt(w, x, q.base),
              pAt(w, x, q.spring),
              pAt(w, x, q.spring, inset),
              pAt(w, x, q.base, inset),
            ],
            normal,
            color(C.light, C.dark, 0.29),
          );
        }
      }
      wallStripe(out, w, a, b, lows, [crest, crest], stone);
    }
  }
}
function overlay(out, w, begin, i, lod) {
  const rowHeight = lod === 1 ? 0.65 : lod === 2 ? 0.36 : 0.235;
  const groups = lod === 1 ? 1 : lod === 2 ? 2 : Math.ceil(w.length / 0.29);
  const segment = w.length / groups;
  const base = Math.max(ground[i], ground[(i + 1) % outline.length]) - 0.08;
  for (let j = 0; j < Math.ceil((crest - base) / rowHeight); j++) {
    const h = base + j * rowHeight;
    for (let q = 0; q < groups; q++) {
      const random = noise(q, j, i);
      if (random < (lod === 1 ? 0.6 : lod === 2 ? 0.22 : 0.09)) continue;
      const joined = seam.has(i) && seam.has((i + 1) % outline.length) && h < 11.12;
      const left = Math.max(0.014, (q + 0.012 + (noise(i + q, j, 5) - 0.5) * 0.24) * segment);
      const right = Math.min(w.length - 0.009, left + segment * (0.86 + 0.16 * noise(i + q, j, 4)));
      if (right - left < 0.05) continue;
      const low = h + rowHeight * (noise(q, i + j, 7) - 0.5) * 0.12,
        top = low + rowHeight * (0.83 + 0.13 * noise(q + i, j, 12));
      if (
        top > crest - 0.055 ||
        windows.some(
          (v) =>
            begin + right > v.s - v.r - 0.19 &&
            begin + left < v.s + v.r + 0.19 &&
            top > v.base - 0.14 &&
            low < v.spring + v.crown + 0.19,
        )
      )
        continue;
      const tint = color(
        C.base,
        stoneColors[Math.floor(noise(i + q, j, 31) * stoneColors.length)],
        lod === 1 ? 0.48 : 0.66,
      );
      const thickness = joined ? 0.0025 : 0.014 + 0.036 * random;
      const width = right - left,
        height = top - low;
      const piece = [
        [left + width * 0.08, low + height * 0.3],
        [left + width * (0.2 + 0.13 * noise(j, i, 27)), low],
        [right - width * 0.105, low + height * 0.095],
        [right, low + height * 0.6],
        [right - width * 0.17, top - height * 0.075],
        [left + width * 0.285, top],
      ];
      face(
        out,
        'rock',
        piece.map(([x, y]) => pAt(w, x, y, thickness)),
        w.normal,
        tint,
      );
      if (lod === 3 && !joined && random > 0.86) {
        const rim = piece[4],
          anchor = piece[5];
        const top = [
          pAt(w, ...rim),
          pAt(w, ...anchor),
          pAt(w, ...anchor, thickness),
          pAt(w, ...rim, thickness),
        ];
        face(out, 'rock', top, up, color(tint, C.beige, 0.24));
      }
    }
  }
}
function segmentPoint(s, y, d = 0) {
  const i = Math.max(0, stations.findIndex((p) => p > s) - 1);
  const { wall, begin } = edges[i];
  return pAt(wall, s - begin, y, d);
}
function windowCollars(out, lod) {
  for (const q of windows) {
    if (q.width < 0.3 && lod === 0) continue;
    const R = q.r + (0.17 + q.width * 0.03);
    const hs = q.crown + 0.17;
    const count = [6, 10, 14, 20][lod];
    const side = (s, y, d = 0) => segmentPoint(s, y, d);
    for (let i = 0; i < count; i++) {
      const t0 = (i * Math.PI) / count,
        t1 = ((i + 1) * Math.PI) / count;
      const shell = (r, h, t, d) => side(q.s + r * Math.cos(t), q.spring + h * Math.sin(t), d);
      const [x, z] = radial((q.bearing * Math.PI) / 180);
      const tint = color(C.light, i % 3 === 0 ? C.pewter : C.cream, noise(i, count) * 0.38);
      face(
        out,
        'ashlar',
        [
          shell(q.r, q.crown, t0, 0.032),
          shell(R, hs, t0, 0.053),
          shell(R, hs, t1, 0.05),
          shell(q.r, q.crown, t1, 0.033),
        ],
        [x, 0, z],
        tint,
      );
    }
    for (const d of [-1, 1]) {
      const a = q.s + d * q.r,
        b = q.s + d * R,
        [x, z] = radial((q.bearing * Math.PI) / 180);
      const levels =
        lod === 0 ? [q.base, q.spring] : [q.base, mix(q.base, q.spring, 0.49), q.spring];
      for (const [low, high] of pairs(levels))
        face(
          out,
          'ashlar',
          [
            side(a, low, 0.043),
            side(b, low, 0.046),
            side(b, high - 0.008, 0.045),
            side(a, high - 0.008, 0.043),
          ],
          [x, 0, z],
          color(C.light, C.pewter, noise(d, count, 3) * 0.38),
        );
    }
    const a = q.s - R - 0.03,
      b = q.s + R + 0.03,
      g = q.base - 0.125;
    const [x, z] = radial((q.bearing * Math.PI) / 180);
    face(
      out,
      'ashlar',
      [side(a, g, 0.015), side(b, g, 0.015), side(b, q.base, 0.106), side(a, q.base, 0.106)],
      [x, 0, z],
      C.light,
    );
    face(
      out,
      'ashlar',
      [
        side(a, q.base, 0.106),
        side(b, q.base, 0.106),
        side(b, q.base, -0.11),
        side(a, q.base, -0.11),
      ],
      up,
      C.cream,
    );
  }
}
function towerTop(out, lod) {
  const inset = (p, f) => [mix(center[0], p[0], f), mix(center[1], p[1], f)];
  const floor = crest - 0.28,
    inside = outline.map((p) => inset(p, 0.806));
  cap(out, 'ashlar', inside, floor, C.plaster);
  for (const i of outline.keys()) {
    const { wall: w } = edges[i];
    const I = inside[i],
      J = inside[(i + 1) % inside.length];
    const t0 = pAt(w, 0, crest),
      t1 = pAt(w, w.length, crest);
    face(
      out,
      'rock',
      [t0, t1, at(J, crest - 0.023), at(I, crest - 0.023)],
      up,
      color(C.base, C.cream, noise(i, 9) * 0.45),
    );
    face(
      out,
      'ashlar',
      [at(I, floor), at(J, floor), at(J, crest - 0.023), at(I, crest - 0.023)],
      w.normal.map((v) => -v),
      C.cream,
    );
    if (lod >= 2) {
      const Y = crest - 0.19 + 0.067 * noise(i, 7);
      const pos = [
        pAt(w, 0, Y, 0.013),
        pAt(w, w.length, Y, 0.014),
        pAt(w, w.length, crest - 0.012, 0.022),
        pAt(w, 0, crest - 0.012, 0.022),
      ];
      face(
        out,
        'rock',
        pos,
        w.normal,
        color(C.base, stoneColors[Math.floor(noise(i, 4) * stoneColors.length)], 0.62),
      );
    }
  }
}
function build(out, lod) {
  shaftWall(out, lod);
  windowCollars(out, lod);
  if (lod > 0)
    for (const [{ wall, begin }, i] of edges.map((p, i) => [p, i]))
      overlay(out, wall, begin, i, lod);
  towerTop(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
