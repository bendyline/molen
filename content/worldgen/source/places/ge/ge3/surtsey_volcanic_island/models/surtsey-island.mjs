import { createRequire } from 'node:module';
import {
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const terrain = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
);
const worldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { intersection, union } = terrain('polygon-clipping');
const earcut = worldgen('earcut').default;

export const surfaces = {
  basalt: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.94 },
  tuff: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  sediments: { slot: 'trim', graph: 'gravel', roughness: 0.97 },
  grass: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Moss and pioneer grasses',
    roughness: 0.98,
  },
  corrugated: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.76 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.65 },
};

const shore = outwardRing(site.outline);
const boundary = shore.map((p, i) => [p, shore[(i + 1) % shore.length]]);
const island = [[...shore, shore[0]]];
const limits = [0, 1].map((i) => [
  Math.min(...shore.map((v) => v[i])),
  Math.max(...shore.map((v) => v[i])),
]);
const clamp = (t) => Math.max(0, Math.min(1, t));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const [dark, gray, violet, dust, tephra, buff, grit, moss, grass, ash] = [
  '55504b',
  '746d68',
  '6b5c59',
  '8c7d6c',
  '957f66',
  'b59a73',
  'a69981',
  '7c8556',
  '8c925f',
  '5c5552',
].map(rgb);
const sea = 2.15;

function edgeDistance(x, z) {
  let best = Infinity;
  for (const [[a, b], [c, d]] of boundary) {
    const u = c - a,
      v = d - b;
    const t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v || 1));
    best = Math.min(best, (x - a - u * t) ** 2 + (z - b - v * t) ** 2);
  }
  return Math.sqrt(best);
}

function isWithin([x, z], ring) {
  return ring.slice(0, -1).reduce((found, [a, b], i) => {
    const [c, d] = ring[i + 1];
    return found !== (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b));
  }, false);
}

function cliff(x, z) {
  const northFace = smooth(clamp((285 - z) / 180)) * smooth(clamp((z + 438) / 189));
  const west = smooth(clamp((-x - 356) / 249));
  return west * northFace * (84 + 17 * Math.sin(z * 0.012 + x * 0.009) + 9 * Math.cos(z * 0.036));
}

function rimHeight(x, z) {
  const lowLava =
    smooth(clamp((z - 153) / 195)) * smooth(clamp((874 - z) / 86)) * (12 + 0.037 * Math.max(0, -x));
  const openSouth = lowLava * smooth(clamp((Math.hypot(x, z) - 350) / 250));
  return sea + cliff(x, z) + openSouth;
}

function bowlFrame(control, x, z) {
  const [a, b] = control.center,
    [rx, rz] = control.radii;
  const [u, v] = [x - a, z - b];
  const cosine = Math.cos(control.aspectAngle),
    sine = Math.sin(control.aspectAngle);
  const p = (u * cosine - v * sine) / rx,
    q = (u * sine + v * cosine) / rz;
  const length = Math.hypot(p, q);
  return [length, length > 0 ? p / length : 0, length > 0 ? q / length : 0];
}

const cones = site.cones.map((c) => ({ ...c, normalizedCrest: bowlFrame(c, ...c.crest) }));
function coneHeight(cone, x, z, stage) {
  const [r, u, v] = bowlFrame(cone, x, z);
  const [crest, dx, dz] = cone.normalizedCrest;
  const direction = 0.5 + 0.5 * (u * dx + v * dz);
  const axisWave = 0.066 * Math.sin(u * 2.1 + v * 2.5) + 0.043 * Math.cos(v * 6.28 - u * 3.31);
  const ring = crest + axisWave * (1 - direction);
  const shoulder = cone.lowerLip + (cone.elevation - cone.lowerLip) * Math.pow(direction, 0.7);
  const floor = cone.craterFloor + 3.4 * Math.sin(x * 0.025 - z * 0.011);
  const inside = floor + (shoulder - floor) * Math.pow(Math.min(1, r / ring), 4.2);
  const apron = shoulder * Math.pow(clamp(1 - (r - ring) / 0.99), 1.5);
  const ravine = Math.sin(x * 0.051 + z * 0.073) * 0.62 + Math.cos(x * 0.135 - z * 0.06) * 0.31;
  return Math.min(
    cone.elevation - 0.015,
    (r < ring ? inside : apron) + ravine * [0.6, 1.2, 2.5, 3.4][stage],
  );
}

function field(x, z) {
  const north = smooth(clamp((z + 740) / 302));
  const outer = 24 + 31 * smooth(clamp((875 - z) / 465));
  const lavaRoll =
    6.5 * Math.cos(x * 0.01 - z * 0.006) +
    4.7 * Math.sin(z * 0.019 + x * 0.013) +
    2.8 * Math.cos(x * 0.032 - z * 0.018);
  const [a, b] = site.volcanicVent;
  const vent = 22 * Math.max(0, 1 - Math.hypot((x - a) / 105, (z - b) / 82));
  return Math.max(sea + 0.4, (outer + lavaRoll + vent) * north);
}

export function siteHeight(x, z, stage) {
  for (const c of cones)
    if (Math.hypot(x - c.crest[0], z - c.crest[1]) < 0.00008) return c.elevation;
  const distance = edgeDistance(x, z);
  const slope = smooth(clamp(distance / (z < -535 ? 30 : 56)));
  const terrain = Math.max(
    field(x, z),
    ...cones.map((c) => coneHeight(c, x, z, stage)),
    cliff(x, z),
  );
  const debris =
    clamp(distance / 53) *
    (0.71 * Math.sin(x * 0.12 - z * 0.122) + 0.39 * Math.cos(z * 0.141 - x * 0.073)) *
    stage;
  const fill = Math.min(154.985, terrain + debris);
  const land = rimHeight(x, z) * (1 - slope) + slope * fill;
  const [stationX, stationZ] = site.station.position;
  const stationBlend = smooth(clamp(1 - Math.hypot(x - stationX, z - stationZ) / 38));
  return land + (site.station.elevation - land) * stationBlend;
}

function materials(x, z, y) {
  const margin = edgeDistance(x, z);
  const silt =
    0.48 + 0.2 * Math.sin(x * 0.021 + z * 0.024) + 0.21 * Math.sin(z * 0.044 + x * 0.041);
  if (z < -450 && y < 33) return ['sediments', mix(grit, buff, clamp(silt * 0.72))];
  const green = site.grassland.some(
    ([outer, ...holes]) => isWithin([x, z], outer) && !holes.some((r) => isWithin([x, z], r)),
  );
  if (green && y < 77 && margin > 15)
    return [
      'grass',
      mix(mix(moss, grass, clamp(silt)), dust, 0.28 + 0.19 * Math.sin(x * 0.033 + z * 0.012)),
    ];
  const isRing = cones.some((c) => bowlFrame(c, x, z)[0] < 1.47);
  const ashBand =
    0.45 + 0.31 * Math.cos(y * 0.245 + z * 0.016) + 0.16 * Math.sin(z * 0.104 - x * 0.06);
  if (isRing && x > -552 && margin > 20) {
    const heavy = cones.some((c) => bowlFrame(c, x, z)[0] < 0.76);
    return ['tuff', mix(mix(heavy ? ash : dust, tephra, clamp(silt)), buff, clamp(ashBand * 0.6))];
  }
  const c = mix(
    mix(dark, violet, clamp(silt)),
    gray,
    0.31 + Math.sin(0.041 * x - 0.026 * z) * 0.17,
  );
  return ['basalt', mix(c, dust, clamp(ashBand * 0.29 + (1 - clamp(margin / 17)) * 0.19))];
}

function cuts(a, b, step, fixed) {
  const stops = [a, ...fixed.filter((p) => p > a && p < b).sort((x, y) => x - y), b];
  const points = [];
  for (let i = 1; i < stops.length; i++) {
    const [x, y] = [stops[i - 1], stops[i]];
    const n = Math.ceil((y - x) / step);
    for (let j = 0; j < n; j++) points.push(x + ((y - x) * j) / n);
  }
  return [...points, b];
}

const signed = (a, b, c) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
function fromFace(x, z, [a, b, c]) {
  const p = [x, 0, z],
    n = signed(a, b, c);
  const u = signed(p, b, c) / n,
    v = signed(a, p, c) / n;
  return a[1] * u + b[1] * v + c[1] * (1 - u - v);
}

function coastalWall(out, stage, xs, zs) {
  for (const [[x, z], [u, v]] of boundary) {
    const along = [0, 1];
    if (u !== x)
      along.push(...xs.map((n) => (n - x) / (u - x)).filter((t) => t > 0.000001 && t < 0.999999));
    if (v !== z)
      along.push(...zs.map((n) => (n - z) / (v - z)).filter((t) => t > 0.000001 && t < 0.999999));
    along.sort((a, b) => a - b);
    const strip = along
      .filter((t, i) => i === 0 || t - along[i - 1] > 0.000001)
      .map((t) => [x + (u - x) * t, z + (v - z) * t]);
    for (let i = 1; i < strip.length; i++) {
      const [a, b] = strip[i - 1],
        [c, d] = strip[i];
      const h1 = rimHeight(a, b),
        h2 = rimHeight(c, d);
      const layers =
        stage < 2 || Math.max(h1, h2) < 18
          ? [0, 1]
          : stage === 2
            ? [0, 0.44, 1]
            : [0, 0.18, 0.38, 0.62, 0.81, 1];
      const nearSpit = (b + d) / 2 < -461;
      for (let j = 1; j < layers.length; j++) {
        const p = [a, -3.4 + (h1 + 3.4) * layers[j], b],
          q = [c, -3.4 + (h2 + 3.4) * layers[j], d];
        const r = [c, -3.4 + (h2 + 3.4) * layers[j - 1], d],
          s = [a, -3.4 + (h1 + 3.4) * layers[j - 1], b];
        const strata =
          0.22 +
          0.17 * Math.sin((b + d) * 0.028 + j * 1.98) +
          0.11 * Math.cos((a + c) * 0.029 - j * 0.63);
        const wet = nearSpit ? mix(grit, dust, strata) : mix(dark, gray, strata);
        const slot = nearSpit ? 'sediments' : 'basalt';
        tri(out, slot, p, r, q, wet);
        tri(out, slot, p, s, r, wet);
      }
    }
  }
}

function islandSkin(out, stage) {
  const step = [115, 55, 28, 16][stage];
  const [xs, zs] = limits.map(([a, b], axis) =>
    cuts(a, b, step, [
      ...cones.map((c) => c.crest[axis]),
      ...cones.map((c) => c.center[axis]),
      ...(stage > 0 ? [site.station.position[axis]] : []),
    ]),
  );
  const faces = new Map();
  for (let i = 1; i < xs.length; i++)
    for (let j = 1; j < zs.length; j++) {
      const [x, u] = [xs[i - 1], xs[i]],
        [z, v] = [zs[j - 1], zs[j]];
      const block = [
        [
          [x, z],
          [u, z],
          [u, v],
          [x, v],
          [x, z],
        ],
      ];
      const subFaces = [];
      for (const [ring] of intersection(island, block)) {
        const coords = ring.slice(0, -1);
        const xyz = coords.map(([x, z]) => [x, siteHeight(x, z, stage), z]);
        const mesh = earcut(coords.flat());
        for (let k = 0; k < mesh.length; k += 3) {
          const [a, b, c] = mesh.slice(k, k + 3).map((index) => xyz[index]);
          const area = signed(a, b, c);
          if (Math.abs(area) < 0.00001) continue;
          const [x, y, z] = a.map((v, i) => (v + b[i] + c[i]) / 3);
          const [slot, tint] = materials(x, z, y);
          tri(out, slot, a, ...(area > 0 ? [b, c] : [c, b]), tint);
          subFaces.push([a, b, c]);
        }
      }
      if (subFaces.length) faces.set(i + xs.length * j, subFaces);
    }
  coastalWall(out, stage, xs, zs);
  return { xs, zs, faces };
}

function pathRibbons() {
  const out = [];
  for (const { id, polyline } of site.researchRoutes) {
    const width = id === 35185424942230 ? 1.07 : 0.73;
    const stations = polyline.map(([x, z], i) => {
      const a = polyline[Math.max(0, i - 1)],
        b = polyline[Math.min(polyline.length - 1, i + 1)];
      const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const u = (width * (b[1] - a[1])) / n,
        v = (width * (a[0] - b[0])) / n;
      return [
        [x + u, z + v],
        [x - u, z - v],
      ];
    });
    for (let i = 1; i < stations.length; i++) {
      const [a, b] = stations[i - 1],
        [c, d] = stations[i];
      out.push([[a, b, d, c, a]]);
    }
  }
  return union(...out);
}

const routes = pathRibbons();
function routeMesh(out, { xs, zs, faces }) {
  for (const [cell, subFaces] of faces) {
    const i = cell % xs.length,
      j = Math.floor(cell / xs.length);
    if (xs[i] < 190 || xs[i - 1] > 465 || zs[j] < 214 || zs[j - 1] > 414) continue;
    for (const face of subFaces) {
      const flat = face.map(([x, , z]) => [x, z]);
      for (const [r] of intersection(routes, [[...flat, flat[0]]])) {
        const points = r.slice(0, -1);
        const xyz = points.map(([x, z]) => [x, fromFace(x, z, face) + 0.12, z]);
        const ids = earcut(points.flat());
        for (let k = 0; k < ids.length; k += 3) {
          const [a, b, c] = ids.slice(k, k + 3).map((index) => xyz[index]);
          const sign = signed(a, b, c);
          if (Math.abs(sign) < 0.00001) continue;
          const tint = mix(tephra, grit, 0.45 + 0.17 * Math.cos(a[0] * 0.09 + a[2] * 0.061));
          tri(out, 'sediments', a, ...(sign > 0 ? [b, c] : [c, b]), tint);
        }
      }
    }
  }
}

function rubble(out, skin, stage) {
  if (stage < 2) return;
  const count = stage === 2 ? 95 : 221;
  for (let i = 0; i < count; i++) {
    const x = -460 + 1010 * ((0.169 + i * 0.61803398875) % 1),
      z = -360 + 1150 * ((0.831 + i * 0.75487766625) % 1);
    if (!isWithin([x, z], island[0]) || edgeDistance(x, z) < 9) continue;
    const y = datumOf([x, z], skin, stage);
    const rad = 0.85 + 2 * Math.pow(0.5 + 0.5 * Math.cos(i * 1.62), 1.55);
    const rim = Array.from({ length: 5 }, (_, j) => {
      const a = (-j * Math.PI * 2) / 5 + i * 0.62;
      const p = [x + rad * Math.cos(a), z + rad * 0.73 * Math.sin(a)];
      return atHeight(p, datumOf(p, skin, stage) - 0.17);
    });
    const crest = [x - rad * 0.14, y + rad * 0.57, z + rad * 0.13];
    for (let j = 0; j < rim.length; j++)
      tri(
        out,
        'basalt',
        crest,
        rim[j],
        rim[(j + 1) % rim.length],
        mix(dark, dust, 0.25 + 0.24 * Math.sin(i * 0.79 + j * 0.74)),
      );
  }
}

function datumOf([x, z], { xs, zs, faces }, stage) {
  const i = xs.findIndex((u) => u > x);
  const j = zs.findIndex((v) => v > z);
  const point = [x, 0, z];
  for (const [a, b, c] of faces.get(i + xs.length * j) ?? []) {
    const sign = Math.sign(signed(a, b, c));
    if (
      [signed(point, b, c), signed(a, point, c), signed(a, b, point)].every(
        (d) => sign * d >= -1e-6,
      )
    )
      return fromFace(x, z, [a, b, c]);
  }
  return siteHeight(x, z, stage);
}

const atHeight = ([x, z], y) => [x, y, z];
const midpoint = (a, b) => mix(a, b, 0.5);
function heightWall(out, slot, a, b, floor, top, tint) {
  quad4(
    out,
    slot,
    atHeight(a, floor),
    atHeight(b, floor),
    atHeight(b, top),
    atHeight(a, top),
    tint,
  );
}

function box(out, slot, [x, z], width, depth, floor, height, tint) {
  const ring = outwardRing([
    [x - width / 2, z - depth / 2],
    [x + width / 2, z - depth / 2],
    [x + width / 2, z + depth / 2],
    [x - width / 2, z + depth / 2],
  ]);
  const top = floor + height;
  for (let i = 0; i < 4; i++) heightWall(out, slot, ring[i], ring[(i + 1) % 4], floor, top, tint);
  quad4(out, slot, ...ring.map((point) => atHeight(point, top)), tint);
}

function hut(out, footprint, skin, stage) {
  const { outline, main, crest } = footprint;
  const ring = outwardRing(outline);
  const length = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  if (length(ring[0], ring[1]) < length(ring[1], ring[2])) ring.push(ring.shift());
  const [a, b, c, d] = ring;
  const cornerHeights = ring.map((p) => datumOf(p, skin, stage));
  const floor = Math.max(...cornerHeights) + 0.08;
  const plinth = Math.min(...cornerHeights) - 0.18;
  const top = floor + (main ? 2.48 : crest ? 1.83 : 1.92);
  const ridge = top + (main ? 1.37 : crest ? 0.14 : 0.27);
  const tint = rgb(main ? '778563' : crest ? '807c72' : 'b2b3ac');
  for (let i = 0; i < 4; i++) {
    const p = ring[i],
      q = ring[(i + 1) % 4];
    heightWall(out, 'basalt', p, q, plinth, floor, dark);
    heightWall(out, 'corrugated', p, q, floor, top, tint);
  }
  const g1 = atHeight(midpoint(b, c), ridge),
    g2 = atHeight(midpoint(d, a), ridge);
  const [ahi, bhi, chi, dhi] = ring.map((p) => atHeight(p, top));
  const roofing = rgb(main ? '879473' : crest ? '908981' : 'aaaca5');
  tri(out, 'corrugated', bhi, chi, g1, tint);
  tri(out, 'corrugated', dhi, ahi, g2, tint);
  quad4(out, 'corrugated', ahi, bhi, g1, g2, roofing);
  quad4(out, 'corrugated', chi, dhi, g2, g1, roofing);
  if (!main || stage < 2) return;
  const [p, q] = midpoint(b, c)[1] > midpoint(d, a)[1] ? [b, c] : [d, a];
  const sideLength = length(p, q);
  const offset = [((p[1] - q[1]) * 0.027) / sideLength, ((q[0] - p[0]) * 0.027) / sideLength];
  const front = (u) => mix(p, q, u).map((v, i) => v + offset[i]);
  for (const left of [0.22, 0.58]) {
    heightWall(
      out,
      'steel',
      front(left),
      front(left + 0.16),
      floor + 0.66,
      top - 0.25,
      rgb('464f44'),
    );
  }
}

function weatherMast(out) {
  const {
    position: [x, z],
    elevation: y,
    anemometerHeight: height,
  } = site.station;
  const graySteel = rgb('a5a8a3');
  box(out, 'steel', [x, z], 0.19, 0.19, y - 0.28, height + 0.28, graySteel);
  box(out, 'steel', [x + 0.22, z], 0.47, 0.26, y + 1.1, 0.62, rgb('7c8380'));
  box(out, 'steel', [x + 0.36, z], 0.86, 0.1, y + height - 0.14, 0.12, graySteel);
  box(out, 'steel', [x + 0.71, z], 0.24, 0.25, y + height - 0.02, 0.23, graySteel);
}

function build(out, stage) {
  const skin = islandSkin(out, stage);
  routeMesh(out, skin);
  rubble(out, skin, stage);
  if (stage === 0) return;
  for (const footprint of site.researchHuts) hut(out, footprint, skin, stage);
  const crest = site.researchStructures.find(({ id }) => id === site.alternateWeatherFootprint);
  hut(out, { ...crest, crest: true }, skin, stage);
  weatherMast(out);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
