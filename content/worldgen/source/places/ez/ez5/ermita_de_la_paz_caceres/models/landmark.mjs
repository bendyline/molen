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
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: surface('wall', 'stone_sandstone_raw', 0.89),
  trim: surface('trim', 'stone_ashlar', 0.87),
  rubble: surface('trim', 'stone_granite', 0.89),
  tiles: surface('roof', 'tile_ceramic', 0.82),
  plaster: surface('trim', 'plaster_lime', 0.89),
  iron: surface('trim', 'metal_painted', 0.73, 0.22),
};
const C = palette({
  stone: 'b4a085',
  ashlar: 'c2b397',
  lime: 'd7c8a7',
  warm: 'a89176',
  shadow: '75614c',
  gray: 'a3a094',
  quartz: 'b6a28a',
  char: '5a4d3f',
  tile: '967259',
  tileQuiet: 'a17c60',
  tileShade: '775d4b',
  copper: '6d614e',
  dark: '4b463d',
  metal: '49483f',
});
const {
  outline,
  axis: [U, V],
  ground,
} = JSON.parse(readFileSync(new URL('../ermita-plan.json', import.meta.url), 'utf8'));
const turn = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const down = [0, -1, 0],
  tau = 2 * Math.PI;
const color = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const noise = (x, y, s = 0) =>
  ((((x * 197 + y * 1091 + s * 337 + x * y * 379 + 2731) % 1229) + 1229) % 1229) / 1229;
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const [northWest, southWest, southEast, northEast] = outline;
const sharedCorner = outline[4],
  cornerFraction = (sharedCorner[1] - northWest[1]) / (northEast[1] - northWest[1]);
const parcel = (u, v) => {
  const north =
    v <= cornerFraction
      ? blend(northWest, sharedCorner, v / cornerFraction)
      : blend(sharedCorner, northEast, (v - cornerFraction) / (1 - cornerFraction));
  return blend(north, blend(southWest, southEast, v), u);
};
function adapter(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(turn), turn(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(turn), turn(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(turn), turn(n), u, c);
    },
  };
}
function fill(out, slot, ring, holes, point, normal, shade) {
  const coords = ring.concat(...holes);
  let start = ring.length;
  const offsets = holes.map((r) => {
    const i = start;
    start += r.length;
    return i;
  });
  const triangles = earcut(coords.flat(), offsets);
  for (let i = 0; i < triangles.length; i += 3) {
    const p = triangles.slice(i, i + 3).map((j) => coords[j]);
    const [[a, b], [c, d], [e, f]] = p;
    if (Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 1e-6)
      face(out, slot, p.map(point), normal, shade);
  }
}
function panel(out, slot, w, l, r, b, t, d, shade) {
  face(out, slot, [w.p(l, b, d), w.p(r, b, d), w.p(r, t, d), w.p(l, t, d)], w.normal, shade);
}
function arch(c, r, b, k, h, n) {
  return [
    [c - r, b],
    [c + r, b],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = (i * Math.PI) / n;
      return [c + r * Math.cos(a), k + h * Math.sin(a)];
    }),
  ];
}
function outlineWall(out, w, b, t, variant, lod, holes = [], offset = 0) {
  const loop = [
    [0, b[0]],
    [w.length, b[1]],
    [w.length, t],
    [0, t],
  ];
  const p = ([x, y]) => w.p(x, y, offset);
  const outer = holes.map((q) => arch(q.c, q.r, q.b, q.k, q.h, q.steps));
  fill(out, 'stone', loop, outer, p, w.normal, variant === 'foundation' ? C.gray : C.stone);
  if (lod < 2) return;
  const wd = lod === 2 ? 0.77 : 0.48,
    dy = lod === 2 ? 0.51 : 0.28;
  const table = [C.ashlar, C.gray, C.char, C.stone, C.warm, C.quartz, C.shadow];
  for (let j = 0; j < Math.ceil((t - Math.max(...b)) / dy); j++) {
    const y = Math.max(...b) + j * dy + 0.022;
    if (y + dy > t - 0.018) continue;
    for (let i = 0; i < Math.ceil(w.length / wd); i++) {
      const s = (i + (j % 3) * 0.25 + (noise(i, j, 7) - 0.5) * 0.15) * wd + 0.052,
        a = s + wd * 0.149,
        r = s + wd * (0.75 + 0.2 * noise(i, j, t));
      if (
        r > w.length - 0.05 ||
        holes.some(
          (q) =>
            s < q.c + q.r + 0.14 && r > q.c - q.r - 0.14 && y + dy > q.b && y < q.k + q.h + 0.17,
        )
      )
        continue;
      if (noise(i, j, 15) < 0.44) continue;
      const d = offset + 0.007 + 0.006 * noise(i, j, variant.length),
        h = dy * (0.7 + 0.23 * noise(i, j, 2));
      face(
        out,
        'rubble',
        [
          w.p(s, y + dy * 0.15, d),
          w.p(a, y, d),
          w.p(r, y + dy * 0.16, d),
          w.p(r - 0.05, y + h, d),
          w.p(a + 0.04, y + h, d),
        ],
        w.normal,
        color(C.stone, table[Math.floor(noise(i, j, 4) * table.length)], 0.52),
      );
    }
  }
}
function archTrim(out, w, q, lod) {
  const { c, r, b, k, h, steps } = q;
  const a = arch(c, r, b, k, h, steps),
    outer = arch(c, r + 0.186, b - 0.015, k, h + 0.176, steps);
  for (const [[p, n], i] of pairs(closed(a)).map((v, i) => [v, i])) {
    const j = (i + 1) % a.length;
    if (i === 0) continue;
    face(
      out,
      'trim',
      [w.p(...outer[i], 0.066), w.p(...outer[j], 0.066), w.p(...n, 0), w.p(...p, 0)],
      w.normal,
      color(C.ashlar, C.stone, noise(i, 32) * 0.29),
    );
    const inward = i === 1 || i === a.length - 1 ? (i === 1 ? 1 : -1) : 0;
    face(
      out,
      'trim',
      [w.p(...p, 0), w.p(...n, 0), w.p(...n, -0.43), w.p(...p, -0.43)],
      [inward * w.normal[2], inward ? 0 : -1, -inward * w.normal[0]],
      C.shadow,
    );
  }
  if (lod < 2) return;
  for (let j = 0; j < 5; j++) {
    const y = mix(b, k, j / 5);
    for (const d of [-1, 1]) {
      const x = c + d * r;
      const l = Math.min(x, x + d * 0.195),
        rr = Math.max(x, x + d * 0.195);
      panel(out, 'stone', w, l, rr, y, y + 0.014, 0.067, C.shadow);
    }
  }
}
function gate(out, w, q, lod) {
  const { c, r, b, k, h } = q,
    d = -0.198;
  const width = lod === 0 ? 9 : lod === 1 ? 12 : 17;
  const front = (x, y) => w.p(x, y, d);
  for (let j = 0; j < width; j++) {
    const u = (2 * (j + 0.5)) / width - 1,
      x = c + r * 0.983 * u;
    const top = k + h * Math.sqrt(1 - u * u);
    tube(
      out,
      'iron',
      front(x, b + 0.016),
      front(x, top - 0.03),
      lod === 0 ? 0.027 : 0.017,
      C.metal,
      4,
    );
  }
  for (const y of [b + 0.19, k - 0.14, k + 0.02])
    tube(out, 'iron', front(c - r * 0.95, y), front(c + r * 0.95, y), 0.024, C.metal, 4);
  if (lod > 1) {
    for (const dir of [-1, 1]) {
      const m = c + dir * r * 0.53;
      const curl = Array.from({ length: lod === 3 ? 25 : 13 }, (_, i) => {
        const t = i / (lod === 3 ? 24 : 12),
          angle = dir * t * 1.44 * tau;
        const q = 0.35 * (1 - t) + 0.035;
        return w.p(m + Math.cos(angle) * q, k + 0.28 + Math.sin(angle) * q, d + 0.032);
      });
      tubePath(out, 'iron', curl, 0.018, C.metal, 5);
    }
  }
}
function blockFrame(out, w, l, r, b, t, offset, lod) {
  for (const u of [l, r]) {
    const width = 0.185;
    panel(out, 'trim', w, u - width, u + width, b, t, offset, C.ashlar);
    if (lod > 2)
      for (let j = 0; j < 8; j++)
        panel(
          out,
          'stone',
          w,
          u - width,
          u + width,
          mix(b, t, j / 8),
          mix(b, t, j / 8) + 0.015,
          offset + 0.006,
          C.shadow,
        );
  }
  panel(out, 'trim', w, l - 0.21, r + 0.21, t - 0.047, t + 0.12, offset + 0.021, C.lime);
}
function frieze(out, ring, high, lod) {
  const s = areaSign(ring);
  for (const [a, b] of pairs(closed(ring))) {
    const w = edge(a, b, s);
    panel(out, 'trim', w, 0, w.length, high - 0.21, high - 0.052, 0.075, C.ashlar);
    panel(out, 'plaster', w, 0, w.length, high - 0.062, high + 0.037, 0.104, C.lime);
    face(
      out,
      'trim',
      [
        w.p(0, high - 0.21, 0),
        w.p(w.length, high - 0.21, 0),
        w.p(w.length, high - 0.21, 0.075),
        w.p(0, high - 0.21, 0.075),
      ],
      down,
      C.shadow,
    );
    if (lod < 2) continue;
    for (let j = 0; j < Math.floor(w.length / 0.36); j++) {
      const l = (j + 0.15) * 0.36,
        r = (j + 0.48) * 0.36;
      panel(out, 'trim', w, l, r, high - 0.264, high - 0.15, 0.106, C.ashlar);
    }
  }
}
const porchBack = 0.338;
const strip = (v0, v1, min = 0, max = 1) => [
  parcel(min, v0),
  parcel(max, v0),
  parcel(max, v1),
  parcel(min, v1),
];
const roofPlan = [parcel(0, 0), parcel(1, 0), parcel(1, porchBack), parcel(0, porchBack)];
const portalSign = areaSign(roofPlan);
function porch(out, lod) {
  for (const [index, [a, b]] of pairs(closed(roofPlan)).entries()) {
    const w = edge(a, b, portalSign),
      bottom =
        index === 0
          ? [ground[0] - 0.16, ground[1] - 0.16]
          : index === 1
            ? [ground[1] - 0.15, -0.12]
            : [-1.3, -1.63];
    const openings = [];
    if (index === 0) {
      for (let j = 0; j < 3; j++) {
        const u = (j + 0.5) / 3,
          foot = mix(ground[0], ground[1], u) + 0.018;
        openings.push({
          c: u * w.length,
          r: w.length * 0.113,
          b: foot + 0.07,
          k: foot + 2.63,
          h: 1.18,
          steps: lod === 0 ? 5 : lod === 1 ? 9 : 16,
        });
      }
    }
    if (index === 1)
      openings.push({
        c: w.length * 0.44,
        r: Math.min(1.35, w.length * 0.29),
        b: -0.34,
        k: 2.33,
        h: 1.08,
        steps: lod === 0 ? 5 : lod === 1 ? 9 : 16,
      });
    outlineWall(out, w, bottom, 4.64, 'porch', lod, openings);
    for (const p of openings) {
      archTrim(out, w, p, lod);
      gate(out, w, p, lod);
    }
  }
  face(
    out,
    'trim',
    roofPlan.map((p, i) =>
      at(p, i === 0 ? ground[0] + 0.02 : i === 1 ? ground[1] + 0.025 : i === 2 ? -0.075 : -1.15),
    ),
    up,
    C.ashlar,
  );
  face(
    out,
    'plaster',
    roofPlan.map((p) => at(p, 4.24)),
    down,
    C.lime,
  );
  frieze(out, roofPlan, 4.64, lod);
  roof(out, roofPlan, 4.66, 5.37, lod, 0);
}
const chapel = strip(0.322, 1),
  mappedChapel = [...chapel, sharedCorner];
const highChapel = strip(0.505, 0.934, 0.13, 0.93);
function chapelWalls(out, ring, lo, hi, lod, type) {
  const s = areaSign(ring);
  for (const [[a, b], index] of pairs(closed(ring)).map((v, i) => [v, i])) {
    const w = edge(a, b, s);
    const holes = [];
    if (type === 'nave' && index === 1) {
      const c = w.length * 0.53,
        rr = 0.43,
        b = 1.33,
        t = 3.04;
      holes.push({ c, r: rr, b, k: t - 0.14, h: 0.14, steps: lod === 0 ? 4 : 9 });
    }
    outlineWall(out, w, [lo, lo], hi, type, lod, holes);
    for (const q of holes) {
      const ring = arch(q.c, q.r, q.b, q.k, q.h, q.steps);
      fill(out, 'plaster', ring, [], ([x, y]) => w.p(x, y, -0.28), w.normal, C.shadow);
      archTrim(out, w, q, lod);
      if (lod > 0) gate(out, w, q, lod);
    }
    if (lod >= 1 && index !== 0)
      blockFrame(out, w, 0.21, w.length - 0.22, Math.max(lo, 0.03), hi - 0.19, 0.041, lod);
  }
  frieze(out, ring, hi, lod);
}
function roof(out, ring, eave, ridge, lod, seed) {
  const [A, B, E, D] = ring;
  const U = blend(blend(A, D, 0.5), blend(B, E, 0.5), 0.21);
  const V = blend(blend(A, D, 0.5), blend(B, E, 0.5), 0.79);
  const bounds = [
    [A, B, V, U],
    [B, E, V, V],
    [E, D, U, V],
    [D, A, U, U],
  ];
  for (const [[a, b, c, d], side] of bounds.map((v, i) => [v, i])) {
    const exterior = at(a, eave),
      next = at(b, eave),
      apex = at(c, ridge),
      last = at(d, ridge);
    const triangle = c === d;
    face(
      out,
      'tiles',
      triangle ? [exterior, next, apex] : [exterior, next, apex, last],
      up,
      C.tile,
    );
    if (lod < 2) continue;
    const columns = Math.max(
      2,
      Math.round(Math.hypot(...b.map((v, i) => v - a[i])) / (lod === 2 ? 0.43 : 0.2)),
    );
    const rows = lod === 2 ? 4 : 10;
    const p = (u, v, dy = 0) =>
      at(blend(blend(a, b, u), blend(d, c, u), v), mix(eave, ridge, v) + dy);
    for (let i = 0; i < columns; i++) {
      const u = (i + 0.5) / columns;
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.015) / rows,
          top = (j + 1.015) / rows;
        const n = noise(i, j, seed + side);
        const slot = color(C.tileQuiet, n > 0.54 ? C.tileShade : C.tile, n * 0.61);
        const left = p(u - 0.4 / columns, y, 0.013),
          right = p(u + 0.4 / columns, y, 0.013);
        const rear = p(u - 0.4 / columns, top, 0.014),
          end = p(u + 0.4 / columns, top, 0.014);
        const mid = p(u, y, 0.047),
          midTop = p(u, top, 0.043);
        face(out, 'tiles', [left, mid, midTop, rear], up, slot);
        face(out, 'tiles', [mid, right, end, midTop], up, color(slot, C.shadow, 0.2));
      }
    }
  }
}
function belfry(out, lod) {
  const E = parcel(0.503, 0.52),
    W = parcel(0.503, 0.655);
  const A = [E[0] - 0.805, E[1]],
    B = [E[0] + 0.805, E[1]],
    D = [W[0] - 0.805, W[1]],
    G = [W[0] + 0.805, W[1]];
  const edges = [edge(A, B, -1), edge(B, G, -1), edge(G, D, -1), edge(D, A, -1)];
  const base = 8.88,
    roof = 11.23;
  for (const [i, w] of edges.entries()) {
    const b = [base, base],
      center = w.length * 0.5;
    const openings =
      i === 0 || i === 2
        ? [{ c: center, r: 0.36, b: 9.24, k: 10.14, h: 0.39, steps: lod === 0 ? 4 : 8 }]
        : [];
    outlineWall(out, w, b, roof, 'bell', lod, openings);
    for (const p of openings) archTrim(out, w, p, lod);
  }
  const top = [A, B, G, D];
  face(
    out,
    'trim',
    top.map((p) => at(p, roof + 0.018)),
    up,
    C.ashlar,
  );
  const r = parcel(0.5, 0.586),
    tip = at(r, 11.64);
  for (const [a, b] of pairs(closed(top)))
    face(out, 'tiles', [at(a, roof + 0.02), at(b, roof + 0.02), tip], up, C.tileShade);
  if (lod === 0) return;
  tube(out, 'iron', at(r, 11.63), at(r, 12.04), 0.025, C.metal, 5);
  tube(out, 'iron', [r[0] - 0.151, 11.91, r[1]], [r[0] + 0.151, 11.91, r[1]], 0.019, C.metal, 4);
  const bands = [
    [9.46, 0.24],
    [9.54, 0.22],
    [9.72, 0.15],
    [9.96, 0.095],
    [10.06, 0.047],
  ];
  const p = (a, y, radius) => [r[0] + radius * Math.cos(a), y, r[1] + radius * Math.sin(a)];
  for (const [[lo, rad], [hi, rr]] of pairs(bands))
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10,
        b = ((i + 1) * tau) / 10;
      face(
        out,
        'iron',
        [p(a, lo, rad), p(b, lo, rad), p(b, hi, rr), p(a, hi, rr)],
        [Math.cos((a + b) * 0.5), 0, Math.sin((a + b) * 0.5)],
        C.copper,
      );
    }
}
function build(raw, lod) {
  const out = adapter(raw);
  porch(out, lod);
  chapelWalls(out, mappedChapel, -1.79, 6.67, lod, 'nave');
  roof(out, chapel, 6.69, 7.86, lod, 2);
  chapelWalls(out, highChapel, 6.62, 8.63, lod, 'sanctuary');
  roof(out, highChapel, 8.65, 9.44, lod, 4);
  belfry(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
