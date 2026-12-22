import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  edge,
  face,
  mix,
  palette,
  panel,
  rect,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.94),
  stone: surface('foundation', 'stone_sandstone_raw', 0.96),
  brick: surface('foundation', 'brick', 0.98),
  roof: surface('roof', 'tile_ceramic', 0.93),
  glass: surface('window', 'window_grid', 0.7),
  wood: surface('door', 'wood_plain', 0.87),
  metal: surface('trim', 'metal_painted', 0.85),
};
const c = palette({
  ochre: 'dac393',
  portico: 'e1c58e',
  limestone: 'c5b99e',
  warm: 'bea474',
  shade: 'b7a786',
  wear: 'aaa58b',
  roof: 'aa795e',
  roofCool: '8e695a',
  ridge: '775d4f',
  brown: '734f3c',
  woodLight: '8e6248',
  slate: '858d86',
  darkStone: '69726a',
  glass: '758c97',
  masonry: 'a49384',
  brick: '937b6e',
  brickRed: 'a07763',
  lamp: '60655e',
  bell: '5e6555',
  clock: 'd8ceb6',
  shadow: '444643',
});
const [across, inward] = site.axes;
const at = ([x, z]) => [x * across[0] + z * inward[0], x * across[1] + z * inward[1]];
const p = (q, y) => {
  const [x, z] = at(q);
  return [x, y, z];
};
const up = [0, 1, 0];
const flat = site.churchOutline;
const w = site.width / 2;
const arcadeBack = 4.72;
const arcadeBase = 0.78;
const porticoTop = 7.76;
const mark = [-5.8, -2.91, 0, 2.91, 5.8];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const front = (left, right, z) => edge(at([left, z]), at([right, z]), -1);
const walls = (loop) => {
  const q = loop.map(at),
    s = areaSign(q);
  return q.map((a, i) => edge(a, q[(i + 1) % q.length], s));
};

function cap(out, loop, y, slot, color) {
  const tri = earcut(loop.flat());
  for (let i = 0; i < tri.length; i += 3)
    face(
      out,
      slot,
      tri.slice(i, i + 3).map((j) => p(loop[j], y)),
      up,
      color,
    );
}
function prism(out, loop, from, to, slot, color) {
  for (const wall of walls(loop)) panel(out, slot, wall, 0, wall.length, from, to, 0, color);
  cap(out, loop, to, slot, color);
}
function wallBody(out, wall, y0, y1, color, lod) {
  const n = lod > 0 ? Math.ceil(wall.length / 3.65) : 1;
  for (let j = 0; j < n; j++) {
    const l = (wall.length * j) / n,
      r = (wall.length * (j + 1)) / n;
    panel(out, 'plaster', wall, l, r, y0, y1, 0, tint(color, c.limestone, (j % 4) * 0.032));
    if (lod > 0)
      panel(out, 'plaster', wall, l, r, y0, y0 + 0.54, 0.012, tint(c.wear, color, (j % 3) * 0.26));
  }
}
function pane(out, wall, u, y, w, h, lod, closed = false) {
  const l = u - w / 2,
    r = u + w / 2;
  panel(out, closed ? 'wood' : 'glass', wall, l, r, y, y + h, 0.036, closed ? c.brown : c.glass);
  if (lod === 0) return;
  trimBlock(out, 'stone', wall, l - 0.08, r + 0.08, y - 0.118, y + 0.009, 0.02, 0.1, c.limestone);
  panel(out, 'stone', wall, l - 0.084, r + 0.084, y + h, y + h + 0.104, 0.086, c.warm);
  for (const q of [l, r])
    panel(out, 'stone', wall, q - 0.042, q + 0.042, y, y + h, 0.1, c.limestone);
  if (lod < 2) return;
  for (const q of [-0.25, 0, 0.25])
    panel(
      out,
      'wood',
      wall,
      u + q * w - 0.025,
      u + q * w + 0.025,
      y + 0.035,
      y + h - 0.035,
      0.07,
      c.woodLight,
    );
  panel(
    out,
    'wood',
    wall,
    l + 0.035,
    r - 0.035,
    y + h * 0.5 - 0.025,
    y + h * 0.5 + 0.025,
    0.069,
    c.woodLight,
  );
}

function roundWindow(out, wall, x, y, r, lod, clock = false) {
  const count = [10, 14, 24, 32][lod];
  const loop = (scale, d) =>
    Array.from({ length: count }, (_, i) => {
      const a = (2 * Math.PI * i) / count;
      return wall.p(x + r * scale * Math.cos(a), y + r * scale * Math.sin(a), d);
    });
  face(out, 'stone', loop(1.11, 0.092), wall.normal, c.limestone);
  face(out, clock ? 'stone' : 'glass', loop(0.92, 0.121), wall.normal, clock ? c.clock : c.glass);
  if (lod < 2) return;
  for (let i = 0; i < (clock ? 12 : 8); i++) {
    const a = (i * Math.PI) / (clock ? 6 : 4),
      u = x + Math.cos(a) * r * 0.73,
      v = y + Math.sin(a) * r * 0.73;
    if (clock) panel(out, 'metal', wall, u - 0.028, u + 0.028, v - 0.048, v + 0.048, 0.144, c.lamp);
    else
      beam(
        out,
        'metal',
        wall.p(x, y, 0.14),
        wall.p(x + (u - x) * 1.12, y + (v - y) * 1.12, 0.14),
        0.029,
        0.027,
        c.slate,
      );
  }
  if (clock) {
    beam(
      out,
      'metal',
      wall.p(x, y, 0.155),
      wall.p(x - 0.086, y + r * 0.63, 0.155),
      0.035,
      0.042,
      c.shadow,
    );
    beam(
      out,
      'metal',
      wall.p(x, y, 0.163),
      wall.p(x + r * 0.44, y + 0.085, 0.163),
      0.039,
      0.045,
      c.shadow,
    );
  }
}

function archSpandrel(out, wall, center, base, spring, peak, rx, depth, lod, slot, paint) {
  const n = [4, 6, 11, 15][lod];
  const point = (i) => {
    const a = (Math.PI * i) / n;
    return [center - rx * Math.cos(a), spring + rx * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    const [x, y] = point(i),
      [u, v] = point(i + 1);
    face(
      out,
      slot,
      [wall.p(x, y), wall.p(u, v), wall.p(u, peak), wall.p(x, peak)],
      wall.normal,
      paint,
    );
    if (lod > 0)
      face(
        out,
        slot,
        [wall.p(x, y), wall.p(u, v), wall.p(u, v, -depth), wall.p(x, y, -depth)],
        [0, -1, 0],
        c.shade,
      );
  }
  for (const sign of [-1, 1]) {
    const x = center + sign * rx;
    face(
      out,
      slot,
      [wall.p(x, base), wall.p(x, spring), wall.p(x, spring, -depth), wall.p(x, base, -depth)],
      [wall.normal[2] * sign, 0, -wall.normal[0] * sign],
      c.shade,
    );
  }
}
function archedDoor(out, wall, u, low, spring, r, lod) {
  panel(out, 'wood', wall, u - r, u + r, low, spring, 0.039, c.brown);
  const n = [5, 7, 10, 14][lod];
  face(
    out,
    'wood',
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return wall.p(u + r * Math.cos(a), spring + r * Math.sin(a), 0.042);
    }),
    wall.normal,
    c.brown,
  );
  if (lod > 1)
    for (const y of [low + 0.45, low + 1.08, low + 1.8])
      panel(
        out,
        'wood',
        wall,
        u - r + 0.105,
        u + r - 0.105,
        y - 0.044,
        y + 0.044,
        0.071,
        c.woodLight,
      );
}
function door(out, wall, u, y, lod) {
  pane(out, wall, u, y, 1.72, 2.94, lod, true);
  if (lod < 2) return;
  trimBlock(out, 'stone', wall, u - 0.99, u + 0.99, y + 2.95, y + 3.12, 0.02, 0.187, c.wear);
  panel(out, 'wood', wall, u - 0.023, u + 0.023, y + 0.078, y + 2.88, 0.093, c.woodLight);
}

function gableRoof(out, left, right, z0, z1, eave, top, lod) {
  const x = (left + right) * 0.5;
  const parts = [
    [
      [left, z0 - 0.07, eave],
      [x, z0 - 0.07, top],
      [x, z1, top],
      [left, z1, eave],
    ],
    [
      [x, z0 - 0.07, top],
      [right, z0 - 0.07, eave],
      [right, z1, eave],
      [x, z1, top],
    ],
  ];
  for (const [i, points] of parts.entries())
    face(
      out,
      'roof',
      points.map(([x, z, y]) => p([x, z], y)),
      up,
      i === 0 ? c.roof : c.roofCool,
    );
  if (lod > 0)
    beam(out, 'roof', p([x, z0 - 0.11], top + 0.022), p([x, z1], top + 0.022), 0.19, 0.15, c.ridge);
}
function leanRoof(out, x0, x1, z0, z1, y0, y1) {
  face(
    out,
    'roof',
    [p([x0, z0], y0), p([x1, z0], y1), p([x1, z1], y1), p([x0, z1], y0)],
    up,
    c.roof,
  );
}

function portico(out, lod) {
  const wall = front(-w, w, 0);
  let last = 0;
  const centers = [
    ...mark.map((x) => [x, arcadeBase, 3.7, 1.11]),
    [-8.25, 0, 2.87, 0.8],
    [8.23, 0, 3.02, 0.88],
  ].sort((a, b) => a[0] - b[0]);
  for (const [x, base, spring, r] of centers) {
    const u = x + w;
    panel(out, 'plaster', wall, last, u - r, -0.17, porticoTop, 0, c.portico);
    archSpandrel(out, wall, u, base, spring, porticoTop, r, 0.53, lod, 'plaster', c.portico);
    if (base > 0 && x !== 0) panel(out, 'plaster', wall, u - r, u + r, -0.17, base, 0, c.portico);
    last = u + r;
  }
  panel(out, 'plaster', wall, last, wall.length, -0.17, porticoTop, 0, c.portico);
  for (const x of [-5.81, -2.9, 2.9, 5.79]) pane(out, wall, x + w, 5.9, 0.81, 0.4, lod);
  const back = front(-w + 0.08, w - 0.08, arcadeBack);
  wallBody(out, back, -0.22, porticoTop - 0.12, c.shade, lod);
  for (const x of [-5.8, 0, 5.8]) door(out, back, x + back.length * 0.5, 0.87, lod);
  archedDoor(out, front(-w, w, 0.44), 8.23 + w, 0.08, 3.02, 0.82, lod);
  archedDoor(out, front(-w, w, 0.39), -8.25 + w, 0.08, 2.87, 0.75, lod);
  for (const x of [-w, w]) {
    const side = edge(at([x, 0]), at([x, arcadeBack]), Math.sign(x));
    wallBody(out, side, -0.22, porticoTop, x < 0 ? c.ochre : c.portico, lod);
  }
  const deck = rect(-w + 0.045, 0.025, w - 0.045, arcadeBack + 0.02);
  prism(out, deck, 0.2, arcadeBase, 'stone', c.slate);
  for (let j = 0; j < 4; j++) {
    const base = j * 0.182;
    prism(out, rect(-1.17, 0.03 + j * 0.26, 1.17, 1.09), base, base + 0.187, 'stone', c.darkStone);
  }
  const soffit = rect(-w + 0.16, 0.15, w - 0.16, arcadeBack).map((q) => p(q, 5.18));
  face(out, 'plaster', soffit, [0, -1, 0], c.shade);
  face(
    out,
    'roof',
    [
      p([-w - 0.15, -0.14], porticoTop),
      p([w + 0.15, -0.14], porticoTop),
      p([w + 0.15, arcadeBack + 0.1], porticoTop + 0.87),
      p([-w - 0.15, arcadeBack + 0.1], porticoTop + 0.87),
    ],
    up,
    c.roof,
  );
  if (lod > 0) {
    trimBlock(
      out,
      'stone',
      wall,
      0,
      wall.length,
      porticoTop - 0.095,
      porticoTop + 0.055,
      -0.02,
      0.14,
      c.warm,
    );
    for (let i = 0; i < 7; i++) {
      const x = (wall.length * (i + 1)) / 8;
      trimBlock(
        out,
        'metal',
        wall,
        x - 0.067,
        x + 0.067,
        porticoTop - 0.42,
        porticoTop - 0.29,
        0.014,
        0.17,
        c.lamp,
      );
    }
  }
}
// The left aisle is two mapped walls in one line, and the portico's end wall stands in front of its first
// 4.7 m: its windows share the length that is left.
function windowsAlong(body, i) {
  const [first, second] = body;
  const even = (n, from, to) =>
    Array.from({ length: n }, (_, j) => from + ((to - from) * (j + 0.5)) / n);
  const count = (wall) => Math.round(wall.length / 6.05);
  if (i > 1) return even(count(body[i]), 0, body[i].length);
  const aisle = even(count(first) + count(second), arcadeBack, first.length + second.length);
  return i === 0
    ? aisle.filter((u) => u < first.length)
    : aisle.filter((u) => u >= first.length).map((u) => u - first.length);
}
function church(out, lod) {
  const body = walls(flat);
  for (const [i, wall] of body.entries()) {
    if (i === 6 || i === 7) continue;
    const high = i === 2 ? 10.05 : 7.33;
    wallBody(out, wall, -0.22, high, c.ochre, lod);
    if (wall.length < 8.4) continue;
    for (const u of windowsAlong(body, i)) pane(out, wall, u, 5.2, 0.74, 0.75, lod);
    if (i === 3) door(out, wall, wall.length * 0.63, 0.29, lod);
    if (lod > 0)
      trimBlock(
        out,
        'stone',
        wall,
        0,
        wall.length,
        high - 0.15,
        high + 0.028,
        0.005,
        0.098,
        c.limestone,
      );
  }
  const nave = rect(-5.12, 4.74, 4.87, 35.75);
  for (const wall of walls(nave)) wallBody(out, wall, 7.28, 11.49, c.ochre, lod);
  for (const z of [4.74, 35.75]) {
    const wall = z < 10 ? front(-5.12, 4.87, z) : edge(at([4.87, z]), at([-5.12, z]), -1);
    const ends = [wall.p(0, 11.46), wall.p(wall.length, 11.46), wall.p(wall.length * 0.5, 14.02)];
    face(out, 'plaster', ends, wall.normal, c.ochre);
    beamPath(out, 'stone', [ends[0], ends[2], ends[1]], 0.18, 0.2, c.limestone);
    if (z < 10) {
      roundWindow(out, wall, wall.length * 0.5, 9.66, 0.97, lod);
      trimBlock(out, 'stone', wall, 0, wall.length, 11.34, 11.53, -0.026, 0.169, c.limestone);
      for (const x of [0.38, wall.length - 0.38])
        trimBlock(out, 'stone', wall, x - 0.15, x + 0.15, 8.12, 11.32, -0.014, 0.121, c.warm);
      beam(
        out,
        'metal',
        wall.p(wall.length * 0.5, 14.05, 0.02),
        wall.p(wall.length * 0.5, 14.79, 0.02),
        0.05,
        0.05,
        c.lamp,
      );
      beam(
        out,
        'metal',
        wall.p(wall.length * 0.5 - 0.26, 14.53, 0.02),
        wall.p(wall.length * 0.5 + 0.26, 14.53, 0.02),
        0.047,
        0.052,
        c.lamp,
      );
    }
  }
  gableRoof(out, -5.21, 4.96, 4.59, 35.96, 11.51, 14.11, lod);
  leanRoof(out, -8.91, -5.1, 4.75, 35.93, 7.33, 8.51);
  leanRoof(out, 4.9, 7.67, 4.75, 35.91, 8.58, 7.33);
  leanRoof(out, 7.65, 10.12, 4.78, 9.15, 7.53, 7.37);
  portico(out, lod);
}
function tower(out, lod) {
  const loop = site.towerOutline;
  const bottom = Math.min(-0.28, site.towerStockGrade - site.terrainDatum - 0.37);
  const [low, spring, top] = [21.24, 23.11, 25.81];
  for (const [i, wall] of walls(loop).entries()) {
    const cy = wall.length * 0.5,
      r = 0.7;
    panel(out, 'stone', wall, 0, wall.length, bottom, 1.02, 0, c.masonry);
    panel(out, 'brick', wall, 0, wall.length, 1.02, low, 0, c.brick);
    panel(out, 'brick', wall, 0, cy - r, low, top, 0, c.brickRed);
    panel(out, 'brick', wall, cy + r, wall.length, low, top, 0, c.brickRed);
    archSpandrel(out, wall, cy, low, spring, top, r, 0.55, lod, 'brick', c.brickRed);
    if (i === 2) roundWindow(out, wall, cy, 18.37, 1.17, lod, true);
    if (lod === 0) continue;
    for (const y of [1.02, 15.7, 20.45, top - 0.28, top])
      trimBlock(out, 'brick', wall, 0, wall.length, y - 0.07, y + 0.14, -0.014, 0.14, c.brickRed);
    for (const [x, y] of [
      [0.71, 3.8],
      [2.8, 7.3],
      [1.2, 10.8],
      [2.6, 13.4],
      [3.84, 17.3],
    ]) {
      panel(out, 'brick', wall, x - 0.128, x + 0.128, y - 0.067, y + 0.067, 0.015, c.shadow);
    }
    if (lod > 1) {
      for (let j = 0; j < 7; j++) {
        const x = ((j + 0.5) * wall.length) / 7;
        panel(out, 'brick', wall, x - 0.13, x + 0.13, top - 0.75, top - 0.49, 0.043, c.shadow);
      }
      if (i === 1) archedDoor(out, wall, cy, 1.03, 2.78, 0.84, lod);
      for (const d of [-0.4, 0.4])
        beam(
          out,
          'metal',
          wall.p(cy + d, low + 0.15, -0.3),
          wall.p(cy + d * 0.37, spring - 0.17, -0.3),
          0.086,
          0.078,
          c.bell,
        );
    }
  }
  cap(out, loop, top + 0.051, 'roof', c.roofCool);
}
function build(out, lod) {
  church(out, lod);
  tower(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -7 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -7 });
export const buildStreet = outward((out) => build(out, 2), { grade: -7 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -7 });
export const buildMaster = buildCloseup;
