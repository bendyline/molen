import { readFileSync } from 'node:fs';
import {
  areaSign,
  edge,
  face,
  mix,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  walls: surface('wall', 'stone_limestone_weathered', 0.97),
  masonry: surface('wall', 'stone_limestone_raw', 0.96),
  carving: surface('trim', 'stone_sandstone', 0.93),
  plaster: surface('roof', 'plaster_lime', 0.95),
  timber: surface('door', 'wood_plain', 0.9),
  iron: surface('trim', 'metal_painted', 0.71, 0.32),
  shade: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'mission-window-shadow',
    roughness: 0.88,
  },
};
const {
  axis: [U, V],
  outline: survey,
} = JSON.parse(readFileSync(new URL('../shelter-plan.json', import.meta.url), 'utf8'));
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const target = (o) => ({
  addConvexPolygon: (slot, ref, points, normal, uv, tone) =>
    o.addConvexPolygon(slot, ref, points.map(world), world(normal), uv, tone),
  addTriangle: (slot, ref, points, normal, uv, tone) =>
    o.addTriangle(slot, ref, points.map(world), world(normal), uv, tone),
  addQuad: (slot, ref, points, normal, uv, tone) =>
    o.addQuad(slot, ref, points.map(world), world(normal), uv, tone),
});
const tone = Object.fromEntries(
  Object.entries({
    wall: 'a8987f',
    rubble: '998e78',
    lime: 'c9bfad',
    clay: 'a28b74',
    shadow: '6d655a',
    ivory: 'eee3ce',
    cut: 'c6b292',
    hair: 'a49376',
    wood: '514636',
    iron: '525451',
    pane: '424647',
  }).map(([k, c]) => [k, rgb(c)]),
);
const lerp = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const outline = survey.map(([x, z]) => [x, z]);
const roofY = 10.22,
  aisleY = 5.45,
  portalZ = -16.885,
  naveRoof = 9.54;
const rect = (l, r, n, s) => [
  [l, n],
  [l, s],
  [r, s],
  [r, n],
];
const cyclic = (p) => p.map((v, i) => [v, p[(i + 1) % p.length]]);
const pt = ([x, z], y) => [x, y, z];
function noise(a, b, c) {
  let n = Math.imul(a + 13, 7279) ^ Math.imul(b + 173, 12497) ^ Math.imul(c + 397, 40841);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const box = (o, s, x0, x1, z0, z1, y0, y1, c) =>
  extrude(withFootprintCaps(o), s, outwardRing(rect(x0, x1, z0, z1)), y0, y1, c, { bottom: true });
function cap(o, s, ring, y, tint) {
  const tris = earcut(ring.flat());
  for (let i = 0; i < tris.length; i += 3)
    face(
      o,
      s,
      tris.slice(i, i + 3).map((j) => pt(ring[j], y)),
      up,
      tint,
    );
}
function stoneWall(o, w, a, b, low, high, seed, lod, d = 0, c = tone.wall) {
  if (b - a < 0.012 || high - low < 0.017) return;
  if (lod < 2) {
    face(
      o,
      'walls',
      [w.p(a, low, d), w.p(b, low, d), w.p(b, high, d), w.p(a, high, d)],
      w.normal,
      c,
    );
    return;
  }
  const courses = Math.ceil((high - low) / (lod === 3 ? 0.38 : 0.79));
  const count = Math.ceil((b - a) / (lod === 3 ? 0.49 : 1.07));
  for (let j = 0; j < courses; j++) {
    const y = mix(low, high, j / courses),
      top = mix(low, high, (j + 1) / courses);
    for (let i = 0; i < count; i++) {
      const dither = (index) =>
        index === 0 || index === count ? 0 : (noise(index, j, seed + 13) - 0.5) * 0.48;
      const start = a + ((b - a) * (i + dither(i))) / count;
      const end = a + ((b - a) * (i + 1 + dither(i + 1))) / count;
      const tint = lerp(
        c,
        noise(i, j, seed) > 0.52 ? tone.ivory : tone.shadow,
        0.028 + noise(i, j, seed + 2) * 0.117,
      );
      const s = lod === 3 ? 'masonry' : 'walls';
      face(
        o,
        s,
        [w.p(start, y, d), w.p(end, y, d), w.p(end, top, d), w.p(start, top, d)],
        w.normal,
        tint,
      );
    }
  }
}
function panel(o, s, w, a, b, lo, hi, d, tint) {
  face(o, s, [w.p(a, lo, d), w.p(b, lo, d), w.p(b, hi, d), w.p(a, hi, d)], w.normal, tint);
}
function block(o, s, w, a, b, lo, hi, d, e, tint) {
  const r = facade(
    [w.p(0, 0)[0], w.p(0, 0)[2]],
    w
      .p(1, 0)
      .map((v, i) => v - w.p(0, 0)[i])
      .filter((_, i) => i !== 1),
  );
  const oNormal = r.normal[0] * w.normal[0] + r.normal[1] * w.normal[2];
  const proj = oNormal < 0 ? { P: (u, h, k) => w.p(-u, h, k) } : { P: (u, h, k) => w.p(u, h, k) };
  fbox(o, s, proj, oNormal < 0 ? -b : a, oNormal < 0 ? -a : b, lo, hi, d, e, tint, {
    bottom: true,
  });
}
function reliefRing(o, s, w, outer, inner, d, depth, col) {
  for (const [i, [a, b]] of cyclic(outer).entries()) {
    const c = inner[i],
      e = inner[(i + 1) % inner.length];
    face(o, s, [w.p(...a, d), w.p(...b, d), w.p(...e, depth), w.p(...c, depth)], w.normal, col);
  }
}
function fillProfile(o, slot, w, outline, d, tint) {
  const ix = earcut(outline.flat());
  for (let i = 0; i < ix.length; i += 3)
    face(
      o,
      slot,
      ix.slice(i, i + 3).map((n) => w.p(...outline[n], d)),
      w.normal,
      tint,
    );
}
function fillWallWithOpening(o, w, outer, hole, lod, tint) {
  const vertices = [...outer, ...hole];
  const tris = earcut(vertices.flat(), [outer.length]);
  const material = lod === 3 ? 'masonry' : 'walls';
  for (let i = 0; i < tris.length; i += 3) {
    face(
      o,
      material,
      tris.slice(i, i + 3).map((j) => w.p(...vertices[j])),
      w.normal,
      tint,
    );
  }
}
function reveal(o, w, loop, depth, tint) {
  const tangent = w.p(1, 0).map((v, i) => v - w.p(0, 0)[i]);
  const mid = loop.reduce(([u, y], p) => [u + p[0] / loop.length, y + p[1] / loop.length], [0, 0]);
  for (const [[u, y], [v, h]] of cyclic(loop)) {
    const direct = tangent.map((q, i) =>
      i === 1 ? mid[1] - (y + h) * 0.5 : q * (mid[0] - (u + v) * 0.5),
    );
    face(o, 'carving', [w.p(u, y), w.p(u, y, -depth), w.p(v, h, -depth), w.p(v, h)], direct, tint);
  }
}
function carvedTrack(o, w, points, r, d, col) {
  for (const [a, b] of cyclic(points)) {
    const [x, y] = a,
      [z, h] = b;
    const len = Math.hypot(z - x, h - y),
      nx = ((h - y) * r) / len,
      ny = ((x - z) * r) / len;
    const A = w.p(x + nx, y + ny, d),
      B = w.p(z + nx, h + ny, d),
      C = w.p(z - nx, h - ny, d),
      D = w.p(x - nx, y - ny, d);
    face(o, 'carving', [A, B, C, D], w.normal, col);
  }
}
function rectOpening(o, w, center, width, lo, hi, depth, tint) {
  const l = center - width * 0.5,
    r = center + width * 0.5;
  panel(o, 'shade', w, l, r, lo, hi, -depth, tint);
  const t = w.p(1, 0).map((x, i) => x - w.p(0, 0)[i]);
  face(
    o,
    'walls',
    [w.p(l, lo), w.p(l, hi), w.p(l, hi, -depth), w.p(l, lo, -depth)],
    t,
    tone.shadow,
  );
  face(
    o,
    'walls',
    [w.p(r, lo, -depth), w.p(r, hi, -depth), w.p(r, hi), w.p(r, lo)],
    t.map((x) => -x),
    tone.wall,
  );
  face(
    o,
    'carving',
    [w.p(l, lo), w.p(l, lo, -depth), w.p(r, lo, -depth), w.p(r, lo)],
    up,
    tone.cut,
  );
}
function archCut(o, w, cx, half, base, spring, capY, lod, opt = {}) {
  const { shade = true, depth = 0.45, stone = tone.wall, near = 0, far = w.length } = opt;
  const curve = roundArch(half, [3, 5, 8, 12][lod]).map(([x, y]) => [cx + x, spring + y]);
  stoneWall(o, w, near, cx - half, base, capY, 74, lod, 0, stone);
  stoneWall(o, w, cx + half, far, base, capY, 36, lod, 0, stone);
  for (let j = 1; j < curve.length; j++) {
    const [a, y] = curve[j - 1],
      [b, h] = curve[j];
    face(
      o,
      lod === 3 ? 'masonry' : 'walls',
      [w.p(a, y), w.p(b, h), w.p(b, capY), w.p(a, capY)],
      w.normal,
      stone,
    );
    if (lod > 0) {
      const upNormal =
        curve[j][1] < curve[j - 1][1]
          ? [w.normal[2], -0.4, -w.normal[0]]
          : [-w.normal[2], -0.4, w.normal[0]];
      face(
        o,
        'carving',
        [w.p(a, y, -depth), w.p(b, h, -depth), w.p(b, h), w.p(a, y)],
        upNormal,
        tone.cut,
      );
    }
  }
  if (lod > 0) {
    const wT = w.p(1, 0).map((v, i) => v - w.p(0, 0)[i]);
    const l = cx - half,
      r = cx + half;
    face(
      o,
      'carving',
      [w.p(l, base), w.p(l, spring), w.p(l, spring, -depth), w.p(l, base, -depth)],
      wT,
      tone.cut,
    );
    face(
      o,
      'carving',
      [w.p(r, base), w.p(r, spring), w.p(r, spring, -depth), w.p(r, base, -depth)],
      wT.map((v) => -v),
      tone.cut,
    );
  }
  const shape = [[cx - half, base], ...curve, [cx + half, base]];
  if (shade) fillProfile(o, 'shade', w, shape, -depth, tone.pane);
  return shape;
}
function roofVault(o, slot, x0, x1, z0, z1, y, rise, lod, col, acrossAisle = false) {
  const n = [4, 7, 12, 21][lod];
  const shape = ([x, h, z]) => (acrossAisle ? [z, h, x] : [x, h, z]);
  for (let i = 0; i < n; i++) {
    const t = i / n,
      u = (i + 1) / n;
    const a = mix(x0, x1, t),
      b = mix(x0, x1, u);
    const height = (v) => y + rise * Math.sin(Math.PI * v);
    const ya = height(t),
      yb = height(u);
    const dim = lerp(col, tone.lime, 0.14 * noise(i, n, 3));
    face(
      o,
      slot,
      [
        [a, ya, z0],
        [b, yb, z0],
        [b, yb, z1],
        [a, ya, z1],
      ].map(shape),
      up,
      dim,
    );
    for (const [z, d] of [
      [z0, -1],
      [z1, 1],
    ]) {
      const gable = [
        [a, y, z],
        [b, y, z],
      ];
      if (yb - y > 0.001) gable.push([b, yb, z]);
      if (ya - y > 0.001) gable.push([a, ya, z]);
      face(
        o,
        acrossAisle ? 'plaster' : 'walls',
        gable.map(shape),
        shape([0, 0, d]),
        acrossAisle ? col : tone.wall,
      );
    }
  }
}
function dome(o, x, z, y, r, h, lod, c = tone.ivory) {
  const parts = [5, 8, 12, 20][lod],
    circ = [14, 21, 30, 46][lod];
  const ring = [];
  for (let i = 0; i <= parts; i++) {
    const a = (i * Math.PI) / (2 * parts);
    ring.push([
      y + h * Math.sin(a),
      i === parts ? 0.013 : r * Math.cos(a),
      i === parts ? 0.013 : r * Math.cos(a),
    ]);
  }
  lathe(o, 'plaster', [x, z], ring, circ, c, { bottom: false, top: true });
}
function crossFinial(o, x, y, z, h) {
  const a = 0.055 + 0.021 * h;
  box(o, 'iron', x - a, x + a, z - a, z + a, y, y + h, tone.iron);
  box(o, 'iron', x - 0.27 * h, x + 0.27 * h, z - a, z + a, y + h * 0.58, y + h * 0.69, tone.iron);
}

const bellFront = edge(outline[2], outline[3], areaSign(outline));
const faceFront = edge(outline[3], outline[4], areaSign(outline));
const crestAt = faceFront.length * 0.34;
function churchBody(o, lod) {
  const direction = areaSign(outline);
  const facadeEdges = new Set([2, 3]);
  for (const [i, [a, b]] of cyclic(outline).entries()) {
    if (facadeEdges.has(i) || i === 13) continue;
    const w = edge(a, b, direction);
    const max =
      i === 6
        ? naveRoof
        : i === 1
          ? roofY
          : i === 4
            ? roofY
            : i === 5
              ? roofY
              : i > 15
                ? aisleY
                : Math.max(aisleY, i === 7 || i === 8 ? naveRoof : aisleY);
    const datum = Math.min(survey[i][2], survey[(i + 1) % survey.length][2]) - 0.27;
    stoneWall(o, w, 0, w.length, datum, max, 106 + i, lod, 0);
  }
  cap(o, 'plaster', outline, aisleY, tone.lime);
  box(o, 'walls', -3.442, 7.263, -11.24, 16.36, aisleY - 0.026, naveRoof, tone.wall);
  box(o, 'walls', -7.34, 11.399, portalZ + 0.44, -11.267, aisleY - 0.01, roofY, tone.wall);
  cap(o, 'plaster', rect(-2.423, 11.395, portalZ + 0.024, portalZ + 0.458), 10.123, tone.lime);
  roofVault(o, 'plaster', -3.41, 7.23, -11.23, 16.345, naveRoof, 0.52, lod, tone.ivory);
  for (const [z0, z1] of [
    [-2.46, 3.65],
    [3.69, 9.63],
    [9.69, 16.32],
  ])
    roofVault(o, 'plaster', z0, z1, -9.47, -3.44, aisleY, 0.64, lod, tone.ivory, true);
  const drumCenter = [1.49, 6.37],
    rx = 4.07,
    base = naveRoof + 0.18,
    top = base + 1.43;
  lathe(
    o,
    'walls',
    drumCenter,
    [
      [base, rx, rx],
      [base + 0.15, rx, rx],
      [top, rx - 0.075, rx - 0.075],
    ],
    [12, 18, 28, 42][lod],
    tone.wall,
    { bottom: false, top: true },
  );
  dome(o, ...drumCenter, top, rx - 0.13, 3.62, lod, tone.ivory);
  crossFinial(o, drumCenter[0], top + 3.62, drumCenter[1], 0.68);
  if (lod > 0) {
    for (const z of [-8.53, -1.9, 11.08]) {
      const side = edge([7.29, z - 1.09], [7.29, z + 1.06], 1);
      panel(o, 'shade', side, 0.73, 1.37, 6.95, 8.3, 0.005, tone.pane);
      block(o, 'carving', side, 0.61, 1.47, 8.3, 8.48, -0.013, 0.09, tone.cut);
    }
  }
}
function roseWindow(o, lod) {
  const w = edge(outline[13], outline[14], areaSign(outline));
  const u = w.length * 0.47,
    y = 2.82;
  const outline2 = [
    [-0.52, -0.78],
    [-0.48, -0.54],
    [-0.59, -0.31],
    [-0.52, -0.06],
    [-0.59, 0.14],
    [-0.46, 0.39],
    [-0.31, 0.48],
    [-0.24, 0.68],
    [0, 0.76],
    [0.24, 0.68],
    [0.31, 0.48],
    [0.46, 0.39],
    [0.59, 0.14],
    [0.52, -0.06],
    [0.59, -0.31],
    [0.48, -0.54],
    [0.52, -0.78],
  ];
  const local = outline2.map(([x, h]) => [u + x, y + h]);
  const low = y - 0.795,
    high = y + 0.81,
    outerSpan = 0.65;
  stoneWall(o, w, 0, u - outerSpan, 0.02, aisleY, 270, lod);
  stoneWall(o, w, u + outerSpan, w.length, 0.02, aisleY, 270, lod);
  stoneWall(o, w, u - outerSpan, u + outerSpan, 0.02, low, 271, lod);
  stoneWall(o, w, u - outerSpan, u + outerSpan, high, aisleY, 272, lod);
  const ground = [
    [u - outerSpan, low],
    [u - outerSpan, high],
    [u + outerSpan, high],
    [u + outerSpan, low],
  ];
  fillWallWithOpening(o, w, ground, local, lod, tone.wall);
  if (lod > 0) reveal(o, w, local, 0.204, tone.cut);
  fillProfile(o, 'shade', w, local, -0.203, tone.pane);
  const outer = outline2.map(([x, h]) => [u + x * 1.78, y + h * 1.3]);
  reliefRing(o, 'carving', w, outer, local, 0.053, 0.101, tone.cut);
  if (lod < 2) return;
  carvedTrack(
    o,
    w,
    outline2.map(([x, h]) => [u + x * 1.33, y + h * 1.15]),
    0.028,
    0.129,
    tone.ivory,
  );
  for (const t of [-0.47, -0.236, 0, 0.236, 0.47]) {
    const hi = y + 0.65 - 0.36 * Math.abs(t);
    block(o, 'iron', w, u + t - 0.012, u + t + 0.012, y - 0.763, hi, -0.131, -0.106, tone.iron);
  }
  for (const q of [-0.57, -0.205, 0.16, 0.45])
    block(
      o,
      'iron',
      w,
      u - 0.476,
      u + 0.476,
      y + q - 0.013,
      y + q + 0.013,
      -0.125,
      -0.101,
      tone.iron,
    );
  for (const [base, width] of [
    [y + 1.09, 2.04],
    [y - 1.24, 1.56],
    [y + 1.26, 1.9],
  ])
    block(
      o,
      'carving',
      w,
      u - width * 0.5,
      u + width * 0.5,
      base,
      base + 0.13,
      0.012,
      0.24,
      tone.cut,
    );
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const a = (j - 4) * 0.25;
      const x = sign * (0.85 - 0.09 * Math.cos(a)),
        h = 0.86 * Math.sin(a);
      const details = Array.from({ length: lod === 3 ? 8 : 5 }, (_, i) => {
        const t = (i * 2 * Math.PI) / (lod === 3 ? 8 : 5);
        return [u + x + 0.112 * Math.sin(t), y + h + 0.15 * Math.cos(t)];
      });
      const tips = details.map(([s, v]) => [mix(u + x, s, 0.51), mix(y + h, v, 0.51)]);
      reliefRing(
        o,
        'carving',
        w,
        details,
        tips,
        0.063,
        0.226,
        lerp(tone.cut, tone.ivory, noise(j, 7, 78) * 0.43),
      );
      fillProfile(o, 'carving', w, tips, 0.227, tone.cut);
    }
  }
}
function entrance(o, lod) {
  const w = faceFront,
    u = crestAt,
    half = 1.21,
    spring = 3.46,
    foot = 0.08,
    top = 10.05;
  const archCeiling = 5.08;
  const arch = archCut(o, w, u, half, foot, spring, archCeiling, lod, {
    shade: false,
    depth: 0.64,
    stone: tone.wall,
  });
  fillProfile(o, 'timber', w, arch, -0.53, tone.wood);
  const scaled = arch.map(([x, h]) => [
    mix(u, x, 1.132),
    h === foot ? h : foot + (h - foot) * 1.047,
  ]);
  reliefRing(o, 'carving', w, scaled, arch, 0.095, 0.141, tone.cut);
  const crest = [
    [0, top],
    [1.81, top],
    [2.9, top + 0.25],
    [4.55, top + 0.78],
    [u - 1.14, top + 0.81],
    [u - 0.38, top + 1.15],
    [u, top + 1.2],
    [u + 0.62, top + 1.03],
    [u + 1.72, top + 0.8],
    [u + 3.12, top + 0.39],
    [w.length - 0.67, top + 0.32],
    [w.length, top + 0.3],
    [w.length, top - 0.025],
    [0, top - 0.025],
  ].sort((a, b) => a[0] - b[0]);
  const topLine = crest.filter((p) => p[1] >= top);
  fillProfile(o, 'walls', w, [[0, top - 0.034], ...topLine, [w.length, top - 0.034]], 0, tone.wall);
  const aw = 1.05,
    ay = 6.89,
    n = [10, 14, 20, 32][lod];
  const oval = Array.from({ length: n }, (_, i) => [
    u + aw * 0.72 * Math.cos((i * 2 * Math.PI) / n),
    ay + 1.01 * Math.sin((i * 2 * Math.PI) / n),
  ]);
  fillWallWithOpening(
    o,
    w,
    [
      [0, archCeiling],
      [w.length, archCeiling],
      [w.length, top],
      [0, top],
    ],
    oval,
    lod,
    tone.wall,
  );
  if (lod > 0) reveal(o, w, oval, 0.236, tone.cut);
  fillProfile(o, 'shade', w, oval, -0.235, tone.pane);
  reliefRing(
    o,
    'carving',
    w,
    oval.map(([x, y]) => [mix(u, x, 1.2), mix(ay, y, 1.17)]),
    oval,
    0.047,
    0.08,
    tone.cut,
  );
  if (lod > 0) {
    block(o, 'carving', w, u - 2.31, u + 2.31, 5.29, 5.48, 0.01, 0.23, tone.cut);
    for (const x of [u - 2.43, u + 2.43, u - 1.69, u + 1.69]) {
      block(o, 'carving', w, x - 0.115, x + 0.115, 0.37, 5.21, 0.08, 0.25, tone.cut);
      for (const y of [0.36, 5.02])
        block(o, 'carving', w, x - 0.183, x + 0.183, y, y + 0.15, 0.03, 0.29, tone.cut);
    }
    const niches = [
      [u - 1.54, 5.95],
      [u + 1.56, 5.95],
      [u - 1.06, 8.26],
      [u + 1.09, 8.23],
      [u, 9.52],
    ];
    for (const [x, y] of niches) {
      const arch = roundArch(0.195, lod === 3 ? 10 : 4).map(([a, b]) => [x + a, y + 0.64 + b]);
      const shell = [[x - 0.195, y], ...arch, [x + 0.195, y]];
      const ring = shell.map(([a, b]) => [x + (a - x) * 1.38, y + (b - y) * 1.13]);
      fillProfile(o, 'shade', w, shell, 0.026, tone.shadow);
      reliefRing(o, 'carving', w, ring, shell, 0.063, 0.129, tone.cut);
      if (lod > 1) {
        block(o, 'carving', w, x - 0.115, x + 0.114, y + 0.06, y + 0.38, 0.078, 0.217, tone.cut);
        block(o, 'carving', w, x - 0.068, x + 0.073, y + 0.39, y + 0.568, 0.086, 0.199, tone.ivory);
      }
    }
  }
  if (lod > 1) {
    for (let j = 1; j < 11; j++) {
      const x = u - half + (2 * half * j) / 11;
      block(o, 'timber', w, x - 0.011, x + 0.011, foot + 0.08, 3.42, -0.526, -0.504, tone.wood);
    }
    for (const x of [u - 0.13, u + 0.13])
      block(o, 'iron', w, x - 0.021, x + 0.021, 1.42, 1.53, -0.508, -0.43, tone.iron);
  }
  const [x, , z] = w.p(u, 0, 0.045);
  crossFinial(o, x, top + 1.25, z, 0.91);
}
function bellTower(o, lod) {
  const w = bellFront;
  const l = -7.335,
    r = -2.425,
    n = portalZ + 0.011,
    s = -10.979;
  const centerFront = w.length * 0.48,
    windowL = centerFront - 0.39,
    windowR = centerFront + 0.39;
  if (lod === 0) stoneWall(o, w, 0, w.length, 0.024, 12.11, 73, lod);
  else {
    stoneWall(o, w, 0, windowL, 0.024, 12.11, 73, lod);
    stoneWall(o, w, windowR, w.length, 0.024, 12.11, 74, lod);
    stoneWall(o, w, windowL, windowR, 0.024, 2.36, 75, lod);
    stoneWall(o, w, windowL, windowR, 3.75, 12.11, 76, lod);
    rectOpening(o, w, centerFront, 0.78, 2.36, 3.75, 0.212, tone.pane);
  }
  box(o, 'walls', l, r, n + 0.022, s, 8.43, 12.08, tone.wall);
  for (const addition of [
    [11.91, 12.15, 0.2],
    [12.17, 12.36, 0.27],
    [12.43, 12.59, 0.112],
    [17.07, 17.32, 0.23],
    [17.36, 17.52, 0.117],
  ]) {
    const [a, b, h] = addition;
    box(o, 'carving', l - h, r + h, n - h, s + h, a, b, tone.cut);
  }
  const ring = rect(l + 0.24, r - 0.23, n + 0.26, s - 0.28),
    floor = 12.56,
    top = 17.13,
    center = [(l + r) * 0.5, (n + s) * 0.5];
  const sign = areaSign(ring);
  for (const [i, [a, b]] of cyclic(ring).entries()) {
    const t = edge(a, b, sign);
    const u = t.length * 0.5;
    archCut(o, t, u, 0.64, floor + 0.54, 15.46, top, lod, {
      shade: false,
      depth: 0.62,
      stone: tone.wall,
    });
    stoneWall(o, t, 0, t.length, floor, floor + 0.54, 289 + i, lod);
    if (lod > 0) {
      block(o, 'carving', t, u - 1.08, u - 0.79, floor + 0.37, 15.75, -0.03, 0.19, tone.cut);
      block(o, 'carving', t, u + 0.79, u + 1.08, floor + 0.37, 15.75, -0.03, 0.19, tone.cut);
      block(o, 'carving', t, u - 1.12, u + 1.12, 16.44, 16.62, -0.03, 0.16, tone.cut);
    }
  }
  if (lod > 1)
    lathe(
      o,
      'iron',
      center,
      [
        [14.26, 0.49, 0.49],
        [14.48, 0.45, 0.45],
        [15.04, 0.21, 0.21],
        [15.11, 0.16, 0.16],
      ],
      lod === 3 ? 16 : 9,
      tone.iron,
    );
  for (const x of [l + 0.19, r - 0.19])
    for (const z of [n + 0.24, s - 0.25])
      lathe(
        o,
        'carving',
        [x, z],
        [
          [17.51, 0.15, 0.15],
          [17.77, 0.177, 0.177],
          [18.0, 0.12, 0.12],
          [18.12, 0.04, 0.04],
        ],
        lod < 2 ? 5 : 9,
        tone.cut,
      );
  lathe(
    o,
    'carving',
    center,
    [
      [17.47, 2.2, 2.2],
      [17.78, 2.05, 2.05],
      [18.29, 1.68, 1.68],
      [18.78, 1.04, 1.04],
      [19.24, 0.18, 0.18],
    ],
    [8, 12, 16, 24][lod],
    lerp(tone.cut, tone.lime, 0.45),
    { bottom: false, top: true },
  );
  crossFinial(o, center[0], 19.24, center[1], 0.95);
}
function make(out, lod) {
  const o = target(out);
  churchBody(o, lod);
  entrance(o, lod);
  roseWindow(o, lod);
  bellTower(o, lod);
}
export const buildSkyline = outward((out) => make(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => make(out, 1));
export const buildStreet = outward((out) => make(out, 2));
export const buildCloseup = outward((out) => make(out, 3));
export const buildMaster = buildCloseup;
