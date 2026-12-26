import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from './site-fit.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  varnish: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.98 },
  rim: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
};

const ochre = rgb('c6a081'),
  blush = rgb('c99a78'),
  buff = rgb('d2b799');
const dark = rgb('947351'),
  oxide = rgb('ab7859'),
  scree = rgb('c4a281'),
  bareRock = rgb('a19881');
const { axes, grid, controlBounds, cutStations } = fit;
const [a0, a1, b0, b1] = controlBounds;
const { nu, nv, values } = grid;
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const smooth = (x) => {
  const n = clamp(x);
  return n * n * (3 - 2 * n);
};
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const xyz = (u, y, v) => [
  axes.along[0] * u + axes.across[0] * v,
  y,
  axes.along[1] * u + axes.across[1] * v,
];
function facet(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

/**
 * The arch frame: u runs along the bridge to the south, y up, v across it to the west. Zero is the
 * mapped point on the ground of the open terrain.
 *
 * Sizes are readings from two open photographs, scaled by the people standing in them (taken as
 * 1.7 m tall), so they are estimates good to about a fifth: 17 m from rock wall to rock wall, 9 m
 * of it a slab about 4 m thick, then a hanging block about 7 m deep, and some 15 m from the top of
 * the slab to the rock floor. The rock that climbs above the slab stands on the south side, where
 * the open terrain rises.
 */
const DECK = [
  // u, top, underside, half width
  [-19, 5.3, -1.9, 4.6],
  [-15.8, 5.35, -1.95, 4.6],
  [-13.6, 5.45, -1.9, 4.4],
  [-11.4, 5.3, -1.45, 4.0],
  [-9, 5.05, -0.75, 3.75],
  [-8, 4.35, 0.5, 2.9],
  [-7.4, 4.1, 0.95, 2.7],
  [-6, 4.6, 1.0, 2.75],
  [-2.8, 4.8, 1.0, 2.75],
  [0, 4.7, 0.8, 3.0],
  [1.6, 4.7, 0.5, 3.4],
  [4, 4.8, -0.8, 3.8],
];
const SOUTH_WALL = 1.2,
  NORTH_WALL = -15.8;

function ravine(u, v, edge) {
  const width = v < 0 ? lerp(4.4, 7, smooth((v + 17) / 13)) : lerp(7, 7.6, smooth(v / 15));
  const center = -6.8 + (v < 0 ? -0.8 * v : -0.16 * v);
  const open = 1 - smooth((Math.abs(u - center) - width * 0.55) / (width * 0.67));
  const ends =
    smooth((v - cutStations[0][0]) / 7) * smooth((cutStations.at(-1)[0] - v) / 6);
  return open * ends * smooth(edge / 3.4);
}

function host(u, v) {
  const x = ((u - a0) / (a1 - a0)) * (nu - 1),
    z = ((v - b0) / (b1 - b0)) * (nv - 1);
  const i = clamp(Math.floor(x), 0, nu - 2),
    j = clamp(Math.floor(z), 0, nv - 2);
  return lerp(
    lerp(values[j][i], values[j][i + 1], x - i),
    lerp(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}

/** The rock floor inside the ground opening; its edge keeps the height of the terrain. */
function bed(u, v, left, right) {
  const edge = Math.min(u - left, right - u, v - cutStations[0][0], cutStations.at(-1)[0] - v);
  const cut = edge > 0 ? ravine(u, v, edge) : 0;
  const channel = v < 0 ? lerp(9.4, 13.5, smooth(-v / 13)) : lerp(9.4, 8.2, smooth(v / 14));
  const ripple = cut * 0.29 * Math.sin(u * 0.96 + v * 0.81);
  return { height: host(u, v) - cut * channel + ripple, edge, cut };
}

function bedHeight(u, v) {
  const next = cutStations.findIndex((row) => row[0] > v);
  if (next < 1) return host(u, v);
  const a = cutStations[next - 1],
    b = cutStations[next],
    t = (v - a[0]) / (b[0] - a[0]);
  const left = lerp(a[1], b[1], t),
    right = lerp(a[2], b[2], t);
  return u <= left || u >= right ? host(u, v) : bed(u, v, left, right).height;
}

function floor(out, lod) {
  const columns = [8, 14, 22, 30][lod],
    rows = [];
  for (let j = 0; j < cutStations.length - 1; j++) {
    const a = cutStations[j],
      b = cutStations[j + 1];
    const segments = j >= 2 && j <= 4 ? [2, 3, 5, 7][lod] : [1, 2, 3, 5][lod];
    for (let k = 0; k < segments; k++) rows.push(a.map((x, i) => lerp(x, b[i], k / segments)));
  }
  rows.push(cutStations.at(-1));
  const point = (j, i) => {
    const [v, left, right] = rows[j],
      u = lerp(left, right, i / columns),
      at = bed(u, v, left, right);
    return { position: xyz(u, at.height, v), edge: at.edge, cut: at.cut };
  };
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < columns; i++) {
      const face = [point(j, i), point(j + 1, i), point(j + 1, i + 1), point(j, i + 1)];
      const edge = face.reduce((sum, p) => sum + p.edge, 0) / 4,
        cut = face.reduce((sum, p) => sum + p.cut, 0) / 4;
      const color = mix(
        bareRock,
        mix(scree, blush, 0.31),
        smooth(edge / 4.6) * (0.56 + 0.44 * cut),
      );
      const slot = edge > 2.8 ? 'sandstone' : 'rim',
        corners = face.map((p) => p.position);
      facet(out, slot, ...corners, color);
      // Where the ridge stands above the mapped point the sheet gets a back, buried in the slope.
      if (corners.some((p) => p[1] > 0)) facet(out, slot, ...corners.toReversed(), color);
    }
}

/** The larger of two depths with a rounded edge, and the smaller with a filled corner. */
const roundMax = (a, b, k) => {
  const h = clamp(0.5 + (0.5 * (a - b)) / k);
  return lerp(b, a, h) + k * h * (1 - h);
};
const roundMin = (a, b, k) => -roundMax(-a, -b, k);
const bedding = (u, y, v) => y + 0.045 * u - 0.03 * v + 0.35 * Math.sin(u * 0.21 + v * 0.16);
const lumps = (u, y, v) =>
  0.55 * Math.sin(u * 0.47 + 1.3 * Math.sin(v * 0.29) + y * 0.16) * Math.sin(v * 0.41 - y * 0.2 + 0.7) +
  0.3 * Math.sin(u * 0.93 - v * 0.71 + y * 0.44 + 2.1);
const flutes = (u, y, v) => 0.26 * Math.sin(u * 1.31 + v * 1.57 + 0.5 * Math.sin(y * 0.37));

/** The rock south of the opening climbs about 5.5 m above the slab and runs into the rising ridge. */
function southRock(u, y, v) {
  const wall = SOUTH_WALL + (y > 4.7 ? 0.78 * (y - 4.7) : 0.3 * Math.max(y - 4.7, -16));
  const flank = Math.min(5 + 0.5 * (10.3 - y), 11.5);
  const top = 10.3 - 5 * smooth((u - 9) / 14) + 0.5 * Math.sin(u * 0.5 + v * 0.6);
  const calm = 1 - 0.85 * smooth((u - 12) / 5);
  let d = roundMax(wall - u, Math.abs(v - 1) - flank, 3.2);
  d = roundMax(d, y - top, 2.2) + calm * (lumps(u, y, v) + flutes(u, y, v));
  return Math.max(d, u - 27);
}

/** The rock north of it keeps the height of the hanging block and sinks into the ridge. */
function northRock(u, y, v) {
  const wall = NORTH_WALL + 0.34 * clamp(-2 - y, 0, 7);
  const flank = Math.min(5.2 + 0.52 * (5.4 - y), 11);
  const top = 5.4 - 12.5 * smooth((-20 - u) / 17) + 0.35 * Math.sin(u * 0.62 - v * 0.5);
  const calm = 1 - 0.8 * smooth((-27 - u) / 5);
  let d = roundMax(u - wall, Math.abs(v - 0.5) - flank, 3);
  d = roundMax(d, y - top, 1.8) + calm * (lumps(u + 9, y, v) + flutes(u, y, v));
  return Math.max(d, -39 - u);
}

function slab(u, y, v) {
  const end = Math.max(DECK[0][0] - u, u - DECK.at(-1)[0]);
  const next = clamp(
    DECK.findIndex((row) => row[0] > u),
    1,
    DECK.length - 1,
  );
  const a = DECK[next - 1],
    b = DECK[next],
    t = clamp((u - a[0]) / (b[0] - a[0]));
  const [, top, under, half] = a.map((x, i) => lerp(x, b[i], t));
  const rise = (top - under) / 2,
    dy = Math.abs(y - (top + under) / 2) / rise,
    dv = Math.abs(v + 0.3) / half;
  const round = Math.sqrt(Math.sqrt(dy * dy * dy * dy + dv * dv * dv * dv));
  const d = (round - 1) * Math.min(rise, half) + 0.12 * Math.sin(u * 1.1 + v * 0.9 + y * 0.6);
  return Math.max(d, end);
}

/** Below zero inside the rock. Thin ledges follow the bedding. */
function rockDepth(u, y, v, size) {
  const layer = bedding(u, y, v);
  const ledges =
    0.17 * Math.sin(layer * 3.1) + (size < 1.2 ? 0.1 * Math.sin(layer * 6.9 + 1.1) : 0);
  const walls = Math.min(southRock(u, y, v), northRock(u, y, v));
  return roundMin(walls, slab(u, y, v), 0.7) + ledges;
}

function tone(u, y, v, normal, lod) {
  const layer = bedding(u, y, v);
  const stripe = Math.sin(layer * 1.37 + 0.26 * Math.sin(u * 0.3 + v * 0.4));
  const age = Math.sin(u * 0.31 + v * 0.27 + 0.4) + 0.4 * Math.sin(v * 0.83 - u * 0.52 + y * 0.2);
  let color = mix(ochre, buff, clamp(0.42 + 0.17 * stripe + 0.16 * age + 0.2 * normal[1]));
  if (stripe < -0.72 && lod > 0) color = mix(color, oxide, 0.26);
  // Dark desert varnish hangs in streaks on the steep walls.
  const streak = Math.sin(u * 0.62 + v * 0.77) + 0.5 * Math.sin(u * 1.7 - v * 1.3 + 0.8);
  if (Math.abs(normal[1]) < 0.45 && streak > 0.75) color = mix(color, dark, 0.34);
  return color;
}

/**
 * The surface of the rock as one skin: a vertex in every cell of a slightly shaken lattice that the
 * surface passes through, and a four-sided face across every lattice edge it cuts. What lies more
 * than a few meters under the ground is left out; on the high side it goes down to the mapped point.
 */
function rock(out, lod) {
  const size = [3.35, 1.9, 1.3, 0.88][lod];
  const low = [-40, -20, -14.5],
    counts = [68, 33.5, 31].map((length) => Math.ceil(length / size) + 1);
  const [nx, ny, nz] = counts,
    index = (i, j, k) => (i * ny + j) * nz + k;
  const shake = (i, j, k, salt) => {
    const x = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719 + salt * 11.13) * 43.5453;
    return (x - Math.floor(x) - 0.5) * 0.36 * size;
  };
  const nodes = [],
    depth = [];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++)
      for (let k = 0; k < nz; k++) {
        const p = [i, j, k].map((n, axis) => low[axis] + n * size + shake(i, j, k, axis));
        nodes.push(p);
        depth.push(rockDepth(...p, size));
      }
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n >> 2, (n >> 1) & 1, n & 1]);
  const edges = corners.flatMap((a, m) =>
    corners.flatMap((b, n) =>
      n > m && a.reduce((sum, x, axis) => sum + Math.abs(x - b[axis]), 0) === 1 ? [[a, b]] : [],
    ),
  );
  const cache = new Map();
  const vertex = (i, j, k) => {
    const key = index(i, j, k);
    if (cache.has(key)) return cache.get(key);
    const sum = [0, 0, 0];
    let hits = 0;
    for (const [a, b] of edges) {
      const p = index(i + a[0], j + a[1], k + a[2]),
        q = index(i + b[0], j + b[1], k + b[2]);
      if (depth[p] < 0 === depth[q] < 0) continue;
      const t = depth[p] / (depth[p] - depth[q]);
      for (let axis = 0; axis < 3; axis++) sum[axis] += lerp(nodes[p][axis], nodes[q][axis], t);
      hits++;
    }
    const point = sum.map((x) => x / hits);
    const [u, y, v] = point;
    const ground = Math.min(
      bedHeight(u - 1.6, v),
      bedHeight(u + 1.6, v),
      bedHeight(u, v - 1.6),
      bedHeight(u, v + 1.6),
    );
    const found = { point, buried: y < Math.min(ground - (u < -30 ? 3.6 : 2.4), u > 10 && lod > 0 ? 0 : 99) };
    cache.set(key, found);
    return found;
  };
  const draw = (cells, inward) => {
    const four = cells.map((cell) => vertex(...cell));
    if (four.every((p) => p.buried)) return;
    if (inward) four.reverse();
    const [a, b, c, d] = four.map((p) => p.point);
    // The shorter diagonal folds the face along the rock instead of across it.
    const span = (p, q) => p.reduce((sum, x, axis) => sum + (x - q[axis]) * (x - q[axis]), 0);
    const pairs =
      span(a, c) <= span(b, d)
        ? [
            [a, b, c],
            [a, c, d],
          ]
        : [
            [b, c, d],
            [b, d, a],
          ];
    for (const triangle of pairs) {
      const [p, q, r] = triangle,
        e = q.map((x, axis) => x - p[axis]),
        f = r.map((x, axis) => x - p[axis]);
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const length = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
      if (length < 1e-6) continue;
      const normal = n.map((x) => x / length),
        middle = p.map((x, axis) => (x + q[axis] + r[axis]) / 3);
      const under = normal[1] < -0.45;
      let color = tone(...middle, normal, lod);
      if (under) color = mix(color, dark, 0.3);
      tri(out, under ? 'varnish' : 'sandstone', xyz(...p), xyz(...q), xyz(...r), color);
    }
  };
  for (let i = 1; i < nx - 1; i++)
    for (let j = 1; j < ny - 1; j++)
      for (let k = 1; k < nz - 1; k++) {
        const here = depth[index(i, j, k)] < 0;
        if (here !== depth[index(i + 1, j, k)] < 0)
          draw([[i, j - 1, k - 1], [i, j, k - 1], [i, j, k], [i, j - 1, k]], !here);
        if (here !== depth[index(i, j + 1, k)] < 0)
          draw([[i - 1, j, k - 1], [i - 1, j, k], [i, j, k], [i, j, k - 1]], !here);
        if (here !== depth[index(i, j, k + 1)] < 0)
          draw([[i - 1, j - 1, k], [i, j - 1, k], [i, j, k], [i - 1, j, k]], !here);
      }
}

function build(out, lod) {
  floor(out, lod);
  rock(out, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['rim', 'sandstone', 'varnish'], grade: -11, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['rim', 'sandstone', 'varnish'], grade: -11 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['rim', 'sandstone', 'varnish'], grade: -11 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['rim', 'sandstone', 'varnish'], grade: -11 });
export const buildMaster = buildCloseup;
