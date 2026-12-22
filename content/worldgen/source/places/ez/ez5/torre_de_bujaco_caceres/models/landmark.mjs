import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: surface('wall', 'stone', 0.89),
  ashlar: surface('wall', 'stone_ashlar', 0.86),
  rubble: surface('trim', 'stone_granite', 0.91),
  brick: surface('trim', 'brick', 0.88),
  deck: surface('roof', 'stone_limestone_raw', 0.9),
  iron: surface('trim', 'metal_painted', 0.75, 0.22),
};
const C = palette({
  warm: 'a8957e',
  rubble: 'a89173',
  mortar: 'b2a08a',
  gold: 'b8a084',
  rock: '998a74',
  umber: '795f47',
  sandstone: 'c0ab8e',
  sill: 'c3b499',
  stone: 'a99b86',
  gray: '938f82',
  brick: 'a77059',
  green: '8b8a70',
  shadow: '615342',
  recess: '514337',
  wood: '655240',
  deck: '9f9682',
  light: 'bcad94',
  iron: '454841',
});
const {
  outline,
  axis: [U, V],
  ground,
  plazaGround,
} = JSON.parse(readFileSync(new URL('../bujaco-plan.json', import.meta.url), 'utf8'));
const HEAD = 21.66,
  PARAPET = 22.39,
  BASIN = 20.84,
  TOP = plazaGround + 25;
const sign = areaSign(outline),
  down = [0, -1, 0];
const turn = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const noise = (x, y, k = 0) =>
  ((((x * 6647 + y * 1031 + k * 1531 + x * y * 337 + 6121) % 1447) + 1447) % 1447) / 1447;
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const offset = (p, y) => at(p, y);
const inverse = (n) => n.map((k) => -k);
function rotated(out) {
  return {
    addTriangle(slot, ref, p, n, u, c) {
      out.addTriangle(slot, ref, p.map(turn), turn(n), u, c);
    },
    addQuad(slot, ref, p, n, u, c) {
      out.addQuad(slot, ref, p.map(turn), turn(n), u, c);
    },
    addConvexPolygon(slot, ref, p, n, u, c) {
      out.addConvexPolygon(slot, ref, p.map(turn), turn(n), u, c);
    },
  };
}
function poly(out, slot, outer, holes, position, normal, c) {
  const coords = outer.concat(...holes);
  let a = outer.length;
  const starts = holes.map((h) => {
    const j = a;
    a += h.length;
    return j;
  });
  const triangles = earcut(coords.flat(), starts);
  for (let i = 0; i < triangles.length; i += 3) {
    const trip = triangles.slice(i, i + 3).map((j) => coords[j]);
    const [[x, y], [b, d], [e, f]] = trip;
    if (Math.abs((b - x) * (f - y) - (d - y) * (e - x)) > 1e-6)
      face(out, slot, trip.map(position), normal, c);
  }
}
function panel(out, slot, w, a, b, lo, hi, offset, c) {
  face(
    out,
    slot,
    [w.p(a, lo, offset), w.p(b, lo, offset), w.p(b, hi, offset), w.p(a, hi, offset)],
    w.normal,
    c,
  );
}
function slab(out, w, l, r, lo, hi, d0, d1, slot, color) {
  const p = (u, y, d) => w.p(u, y, d);
  const span = [w.normal[2], 0, -w.normal[0]];
  panel(out, slot, w, l, r, lo, hi, d1, color);
  panel(out, slot, { ...w, normal: inverse(w.normal) }, l, r, lo, hi, d0, color);
  face(
    out,
    slot,
    [p(l, hi, d0), p(r, hi, d0), p(r, hi, d1), p(l, hi, d1)],
    up,
    tint(color, C.light, 0.24),
  );
  face(
    out,
    slot,
    [p(l, lo, d0), p(r, lo, d0), p(r, lo, d1), p(l, lo, d1)],
    down,
    tint(color, C.shadow, 0.28),
  );
  for (const [x, s] of [
    [l, -sign],
    [r, sign],
  ]) {
    const normal = span.map((n) => n * s);
    face(out, slot, [p(x, lo, d0), p(x, lo, d1), p(x, hi, d1), p(x, hi, d0)], normal, color);
  }
}
function arch(c, r, lo, knee, top, count) {
  return [
    [c - r, lo],
    [c + r, lo],
    ...Array.from({ length: count + 1 }, (_, i) => {
      const a = (i * Math.PI) / count;
      return [c + r * Math.cos(a), knee + (top - knee) * Math.sin(a)];
    }),
  ];
}
function window(out, w, window, lod) {
  const { c, r, lo, knee, top, port = false } = window;
  const count = lod === 0 ? 3 : lod === 1 ? 5 : 10;
  const inner = arch(c, r, lo, knee, top, count),
    outer = arch(c, r + 0.127, lo - 0.06, knee, top + 0.155, count);
  const point =
    (d) =>
    ([a, b]) =>
      w.p(a, b, d);
  poly(out, port ? 'brick' : 'stone', inner, [], point(-0.298), w.normal, port ? C.wood : C.recess);
  for (const [[a, b], i] of pairs(closed(inner)).map((q, i) => [q, i])) {
    const j = (i + 1) % inner.length;
    face(
      out,
      'ashlar',
      [w.p(...a, -0.282), w.p(...b, -0.282), w.p(...outer[j], 0.036), w.p(...outer[i], 0.036)],
      w.normal,
      tint(C.sandstone, C.shadow, noise(i, 7) * 0.17),
    );
  }
  if (port && lod > 1)
    for (let j = -2; j <= 2; j++)
      tube(
        out,
        'iron',
        w.p(c + j * r * 0.27, lo + 0.052, -0.276),
        w.p(c + j * r * 0.27, knee + 0.052, -0.276),
        0.019,
        C.iron,
        4,
      );
}
const stoneColors = [
  C.gray,
  C.sill,
  C.rubble,
  C.rock,
  C.umber,
  C.green,
  C.sandstone,
  C.warm,
  C.gray,
  C.stone,
];
function stipple(out, w, min, max, voids, lod, index) {
  if (lod < 2) return;
  const width = lod === 2 ? 0.62 : 0.32,
    height = lod === 2 ? 0.44 : 0.185;
  const step = Math.floor((max - min) / height);
  for (let j = 0; j < step; j++) {
    const y = min + (j + 0.072) * height;
    for (let i = 0; i < Math.floor(w.length / width) + 1; i++) {
      const u = (i + (j % 3) * 0.26) * width + 0.045,
        r = u + width * (0.66 + noise(i, j, index) * 0.26);
      if (
        u < w.length * 0.092 ||
        r > w.length * 0.917 ||
        voids.some(
          (k) =>
            u < k.c + k.r + 0.151 &&
            r > k.c - k.r - 0.151 &&
            y + height >= k.lo - 0.14 &&
            y <= k.top + 0.2,
        )
      )
        continue;
      const n = noise(j, i, index),
        d = 0.018 + n * 0.044;
      const relief = tint(
        stoneColors[Math.floor(noise(i, j, index + 7) * stoneColors.length)],
        C.rubble,
        0.31,
      );
      const p = (x, y) => w.p(x, y, d);
      const b = 0.66 + noise(i + 3, j, index) * 0.24;
      face(
        out,
        'rubble',
        [
          p(u, y + 0.12 * height),
          p(u + width * 0.2, y),
          p(r, y + 0.17 * height),
          p(r - width * 0.09, y + height * b),
          p(u + width * 0.24, y + height * (0.57 + n * 0.3)),
        ],
        w.normal,
        relief,
      );
    }
  }
}
function quoins(out, w, foot, i, lod) {
  if (lod < 1) return;
  const height = lod === 1 ? 0.9 : lod === 2 ? 0.56 : 0.39;
  const levels = Math.ceil((HEAD - foot) / height);
  for (let j = 0; j < levels; j++) {
    const y = mix(foot, HEAD, j / levels),
      top = mix(foot, HEAD, (j + 1) / levels) - 0.012;
    const width = 0.49 + (j % 2 ? 0.46 : 0.18) + noise(i, j) * 0.09;
    for (const side of [-1, 1]) {
      if ((i === 1 && side === -1) || (i === 2 && side === 1)) continue;
      const a = side === 1 ? 0 : Math.max(0, w.length - width);
      const b = side === 1 ? Math.min(w.length, width) : w.length;
      panel(
        out,
        'ashlar',
        w,
        a,
        b,
        y,
        top,
        0.041 + noise(i, j, 13) * 0.028,
        tint(C.sandstone, C.stone, noise(j, i) * 0.43),
      );
    }
  }
}
function masonry(out, w, i, lo, hi, windows, lod) {
  const facade = [
    [0, lo],
    [w.length, lo],
    [w.length, hi],
    [0, hi],
  ];
  const cut = windows.map((q) =>
    arch(q.c, q.r, q.lo, q.knee, q.top, lod === 0 ? 3 : lod === 1 ? 5 : 10),
  );
  poly(out, 'stone', facade, cut, ([x, y]) => w.p(x, y), w.normal, C.mortar);
  for (const q of windows) window(out, w, q, lod);
  stipple(out, w, lo, hi, windows, lod, i);
}
function bracket(out, w, c, width, foot, head, depth) {
  const [a, b] = [c - width * 0.5, c + width * 0.5],
    shape = [
      [foot, 0.052],
      [foot + (head - foot) * 0.38, depth * 0.44],
      [foot + (head - foot) * 0.79, depth * 0.82],
      [head, depth],
    ];
  for (const [[y, d], [top, dp]] of pairs(shape)) {
    face(
      out,
      'ashlar',
      [w.p(a, y, d), w.p(b, y, d), w.p(b, top, dp), w.p(a, top, dp)],
      w.normal,
      C.stone,
    );
    for (const [x, n] of [
      [a, [-w.normal[2], 0, w.normal[0]]],
      [b, [w.normal[2], 0, -w.normal[0]]],
    ])
      face(
        out,
        'ashlar',
        [w.p(x, y, 0.0), w.p(x, y, d), w.p(x, top, dp), w.p(x, top, 0.0)],
        n,
        C.rock,
      );
  }
}
function merlon(out, w, c, width, y, top, inward, outward, lod, slot = 'ashlar') {
  const a = c - width * 0.5,
    b = c + width * 0.5,
    climb = top - 0.49;
  slab(out, w, a, b, y, climb, inward, outward, slot, slot === 'brick' ? C.brick : C.sandstone);
  const points = [
    w.p(a, climb, inward),
    w.p(b, climb, inward),
    w.p(b, climb, outward),
    w.p(a, climb, outward),
  ];
  const apex = w.p(c, top, (inward + outward) * 0.5);
  for (const [i, [a, b]] of pairs(closed(points)).entries()) {
    const target = i === 0 ? inverse(w.normal) : i === 2 ? w.normal : up;
    face(out, 'deck', [a, b, apex], target, C.stone);
  }
  if (lod > 2) {
    for (let j = 1; j < 4; j++) {
      const level = y + ((climb - y) * j) / 4;
      panel(out, 'stone', w, a + 0.006, b - 0.006, level, level + 0.017, outward + 0.008, C.rock);
    }
  }
}
function lookout(out, w, lod, front) {
  const width = Math.min(3.84, w.length * 0.4),
    l = (w.length - width) * 0.5,
    r = l + width;
  const bottom = 20.43,
    edgeTop = 22.76,
    d = lod === 0 ? 0.54 : 0.85;
  slab(
    out,
    w,
    l,
    r,
    bottom,
    edgeTop,
    0.002,
    d,
    front ? 'brick' : 'stone',
    front ? C.brick : C.warm,
  );
  if (lod >= 2) {
    const outer = { ...w, length: width, p: (u, y, offset = 0) => w.p(l + u, y, d + offset) };
    stipple(out, outer, bottom + 0.052, edgeTop, [], lod, 9);
    slab(
      out,
      w,
      l - 0.07,
      r + 0.07,
      bottom - 0.065,
      bottom + 0.166,
      0,
      d + 0.11,
      'ashlar',
      C.sandstone,
    );
  }
  const braces = lod === 0 ? 2 : 4;
  for (let i = 0; i < braces; i++)
    bracket(
      out,
      w,
      mix(l + 0.27, r - 0.27, i / (braces - 1)),
      0.36,
      18.83,
      bottom + 0.018,
      d * 0.91,
    );
  const count = lod === 0 ? 2 : 3;
  for (let i = 0; i < count; i++)
    merlon(
      out,
      w,
      l + (width * (i + 0.5)) / count,
      (width / count) * 0.72,
      edgeTop,
      TOP,
      0.37,
      d + 0.035,
      lod,
      'brick',
    );
  return [l, r];
}
function crown(out, w, lod, index) {
  const lookoutSide = index === 4 || index === 0 || index === 3;
  const [left, right] = lookoutSide ? lookout(out, w, lod, index === 4) : [-1, -1];
  slab(out, w, 0, w.length, BASIN, PARAPET, -0.64, 0.052, 'stone', C.warm);
  const count = Math.max(1, Math.round(w.length / 1.81));
  for (let i = 0; i < count; i++) {
    const c = (w.length * (i + 0.47)) / count;
    if (c > left - 0.3 && c < right + 0.3) continue;
    merlon(
      out,
      w,
      c,
      Math.min(1.13, (w.length / count) * 0.67),
      PARAPET,
      TOP - 0.2,
      -0.6,
      0.085,
      lod,
    );
  }
}
function fueros(out, w, lod) {
  const center = w.length * 0.197;
  const y = 6.73,
    l = center - 1.04,
    r = center + 1.04;
  const d = lod === 0 ? 0.49 : 0.89;
  slab(out, w, l - 0.11, r + 0.11, y - 0.14, y + 0.129, -0.01, d + 0.08, 'ashlar', C.sill);
  slab(out, w, l, r, y + 0.127, y + 0.84, d - 0.243, d, 'ashlar', C.sandstone);
  for (const [start, end] of [
    [l, l + 0.15],
    [r - 0.15, r],
  ])
    slab(out, w, start, end, y + 0.13, y + 0.86, 0, d, 'ashlar', C.sandstone);
  for (const c of [l + 0.24, center, r - 0.24])
    bracket(out, w, c, 0.3, y - 1.07, y - 0.11, d * 0.88);
  if (lod >= 2) {
    for (const b of [y + 0.36, y + 0.71])
      slab(out, w, l - 0.036, r + 0.036, b, b + 0.077, d - 0.257, d + 0.046, 'deck', C.stone);
  }
  return { c: center, r: 0.728, lo: y + 0.077, knee: y + 1.27, top: y + 1.63, port: true };
}
function roof(out, lod) {
  poly(out, 'deck', outline, [], (p) => offset(p, BASIN), up, C.deck);
  if (lod < 1) return;
  const x = 2.05,
    z = -1.5;
  const base = BASIN,
    H = base + 0.64;
  const range = [
    [-1.24, -0.94],
    [1.24, -0.94],
    [1.24, 1.0],
    [-1.24, 1.0],
  ].map(([a, b]) => [a + x, b + z]);
  const orientation = areaSign(range);
  for (const [a, b] of pairs(closed(range))) {
    const w = edge(a, b, orientation);
    panel(out, 'ashlar', w, 0, w.length, base, H, 0, C.shadow);
  }
  poly(out, 'brick', range, [], ([x, z]) => [x, H + 0.16 * (z - 1), z], up, C.brick);
  if (lod < 2) return;
  const corners = [
    [-2.7, -2.4],
    [0.6, -2.4],
    [0.6, 0.05],
    [-2.7, 0.05],
  ];
  poly(out, 'deck', corners, [], (p) => at(p, BASIN + 0.159), up, C.light);
  for (const [a, b] of pairs(corners)) {
    const w = edge(a, b, 1);
    const height = BASIN + 0.95;
    tube(out, 'iron', w.p(0, height), w.p(w.length, height), 0.02, C.iron, 5);
    for (let i = 0; i <= 6; i++)
      tube(
        out,
        'iron',
        w.p((w.length * i) / 6, BASIN + 0.16),
        w.p((w.length * i) / 6, height),
        0.016,
        C.iron,
        4,
      );
  }
}
function build(raw, lod) {
  const out = rotated(raw);
  const walls = pairs(closed(outline));
  for (const [i, [a, b]] of walls.entries()) {
    const w = edge(a, b, sign),
      base = Math.min(ground[i], ground[(i + 1) % outline.length]) - 0.39;
    const front = i === 4;
    const openings = front ? [fueros(out, w, lod)] : [];
    if (lod > 0) {
      if (front || i === 0 || i === 3)
        for (const k of [0.308, 0.674]) {
          openings.push({
            c: w.length * k,
            r: 0.11,
            lo: 15.46 + (i % 2) * 0.34,
            knee: 16.46 + (i % 2) * 0.34,
            top: 16.54 + (i % 2) * 0.34,
          });
        }
      if (i === 3)
        openings.push({ c: w.length * 0.67, r: 0.57, lo: 3.22, knee: 4.59, top: 5.12, port: true });
    }
    masonry(out, w, i, base, HEAD, openings, lod);
    quoins(out, w, base, i, lod);
    panel(
      out,
      'ashlar',
      w,
      0,
      w.length,
      base,
      Math.max(ground[i], ground[(i + 1) % outline.length]) + 0.4,
      0.022,
      C.warm,
    );
    crown(out, w, lod, i);
  }
  roof(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
