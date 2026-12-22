import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import map from '../native-map.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  shale: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  wet: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.83 },
  grass: { slot: 'wall', graph: 'earth_rammed', roughness: 0.99 },
};

const stone = rgb('a9a295');
const paleBed = rgb('c5b9a4');
const marl = rgb('77756b');
const splash = rgb('6c685a');
const turf = rgb('7d8460');
const foldedMarl = rgb('6b675a');
const foldedLimestone = rgb('9a9584');
const lerp = (a, b, w) => a + (b - a) * w;
const cubic = (n) => {
  const t = Math.min(1, Math.max(0, n));
  return t * t * (3 - 2 * t);
};
const tileNoise = (x, y, z) =>
  0.54 * Math.sin(0.89 * x + 0.53 * y - 0.34 * z) +
  0.29 * Math.sin(1.59 * y - 0.35 * x + 0.83 * z) +
  0.17 * Math.sin(2.39 * x - 1.02 * y + 0.24 * z);

function sections(x) {
  const upper = Math.max(
    1,
    map.sections.findIndex((row) => row.x >= x - 1e-9),
  );
  const a = map.sections[upper - 1];
  const b = map.sections[upper];
  const t = (x - a.x) / (b.x - a.x);
  return {
    inshore: lerp(a.inshore, b.inshore, t),
    crest: lerp(a.crest, b.crest, t),
    seaward: lerp(a.seaward, b.seaward, t),
    height: lerp(a.height, b.height, t),
    endGrade: a.endGrade.map((v, i) => lerp(v, b.endGrade[i], t)),
  };
}

function bedPhase(x, y, z) {
  const foldStrength = cubic((x - 55) / 25) * cubic((37 - z) / 11);
  const lowerBeds = y * 0.32 - x * 0.31 + z * 0.26;
  const foldCenter = 69.45 + y * 0.53 + 0.037 * y * y;
  const crumple = 0.43 * Math.hypot(x - foldCenter, (y - 4) * 0.45) + z * 0.29 - y * 0.14;
  return lerp(lowerBeds, crumple, foldStrength);
}

function rockPoint(x, level, cross, lod) {
  const s = sections(x);
  const side = Math.abs(cross);
  const depth = cross < 0 ? s.crest - s.inshore : s.seaward - s.crest;
  const endBlend = 1 - cubic((x + 24) / 3) + cubic((x - 82.5) / 9.1);
  let bottom = lerp(-1.32, (cross < 0 ? s.endGrade[0] : s.endGrade[2]) - 0.85, endBlend);
  for (const {
    center,
    radii: [width, height],
    seawardShift,
    low,
  } of map.openings) {
    const offset = (x - center - seawardShift * (cross + 1) * 0.5) / width;
    if (Math.abs(offset) < 1)
      bottom = Math.max(bottom, low + height * Math.sqrt(1 - offset * offset));
  }
  const crown = Math.max(
    bottom + 0.75,
    s.height - side * (1.55 + 0.065 * depth) + 0.19 * tileNoise(x, s.height, s.crest),
  );
  const y = lerp(bottom, crown, level);
  const ledgeWeight = cubic(y / 3.4) * (1 - endBlend);
  const bed = bedPhase(x, y, s.crest + cross * depth);
  const ribs = (0.27 * Math.sin(bed * 6.283185307179586) + 0.1 * Math.sin(2.3 * bed)) * ledgeWeight;
  const drift = (0.12 + lod * 0.09) * tileNoise(x, y, s.crest) * ledgeWeight;
  const tilt = 0.63 * Math.sin(x * 0.154) * level * (1 - endBlend);
  let recess = 0;
  for (const cave of map.recesses) {
    if (cross * cave.side <= 0) continue;
    const xf = (x - cave.x) / cave.width;
    const yf = (y - 1.1) / cave.height;
    recess = Math.max(recess, cave.depth * cubic(1 - (xf * xf + yf * yf)) * side * side);
  }
  return [x, y, s.crest + cross * (depth * (1 - 0.34 * level) + ribs + drift - recess) + tilt];
}

function finish(points, kind, lod) {
  const [x, y, z] = points[0].map((_, i) => points.reduce((n, p) => n + p[i], 0) * 0.25);
  const n = tileNoise(x, y, z);
  const phase = bedPhase(x, y, z);
  const band = phase - Math.floor(phase);
  if (y < 2.4 + n * 0.36) return ['wet', splash.map((v) => v * (0.88 + 0.07 * n))];
  if (kind === 'crest' && (x < -9 || x > 58 || n > 0.37))
    return ['grass', turf.map((v) => v * (0.95 + 0.085 * n))];
  if (kind === 'fold') {
    const bedding = Math.cos(phase * (lod < 2 ? 1.6 : 2.55));
    const wetLayer = cubic((y - 1.8) / 5);
    const top = cubic((y - 15.5) / 11);
    const isGrass = top * (0.8 + 0.32 * Math.sin(x * 0.67 + z * 0.58)) > 0.56;
    if (isGrass) return ['grass', turf.map((v) => 0.87 * v)];
    const brightness = (0.91 + 0.035 * n) * (0.78 + 0.22 * wetLayer);
    const bedMix = 0.5 + 0.36 * bedding;
    return ['wall', foldedMarl.map((v, i) => lerp(v, foldedLimestone[i], bedMix) * brightness)];
  }
  const stratum = lod > 1 && band < 0.068 + 0.013 * n;
  const mix = cubic((0.46 - band) / 0.28);
  const color = stratum
    ? marl.map((v, i) => lerp(v, stone[i], 0.65))
    : stone.map((v, i) => lerp(v, paleBed[i], mix * 0.42));
  return [stratum ? 'shale' : 'wall', color.map((v) => v * (0.96 + 0.074 * n))];
}

const difference = (a, b) => a.map((value, i) => value - b[i]);
function quads(out, grid, kind, reverse, lod) {
  for (let i = 0; i + 1 < grid.length; i++) {
    for (let j = 0; j + 1 < grid[i].length; j++) {
      const [a, b, c, d] = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
      const [slot, color] = finish([a, b, c, d], kind, lod);
      const points = reverse ? [d, c, b, a] : [a, b, c, d];
      const normal = normalize(
        cross(difference(points[2], points[0]), difference(points[3], points[1])),
      );
      const uv = points.map(([x, y, z]) => {
        if (kind === 'fold') return [z, y + x * 0.38];
        if (kind === 'crest' || Math.abs(normal[1]) > 0.83) return [x, z];
        return [x + z * 0.24, y];
      });
      const [v, w, x, y] = points;
      const up = difference(x, v);
      const winding = [cross(difference(w, v), up), cross(up, difference(y, v))];
      if (
        winding.some((n) => n.reduce((sum, value, axis) => sum + value * normal[axis], 0) < 1e-7)
      ) {
        tri(out, slot, v, w, x, color);
        tri(out, slot, v, x, y, color);
      } else out.addQuad(slot, 'metric:uv', points, normal, uv, color);
    }
  }
}

function build(out, lod) {
  const step = [5.8, 2.7, 1.2, 0.67][lod];
  const heightDetail = [2, 6, 16, 25][lod];
  const crownDetail = [3, 5, 10, 14][lod];
  const anchors = [
    ...new Set([
      ...map.sections
        .filter((r, i) => lod > 0 || !i || i === map.sections.length - 1 || i % 2 === 0)
        .map((r) => r.x),
      ...map.openings.flatMap((o) => [
        o.center - o.radii[0],
        o.center,
        o.center + o.radii[0],
        o.center + o.seawardShift,
      ]),
      ...(lod < 2 ? [2.8, 4.1, 5.1, 6.3, 7.25, 8.25, 9.25, 10.3, 11.35] : []),
    ]),
  ].sort((a, b) => a - b);
  const axis = anchors.flatMap((x, i) => {
    const next = anchors[i + 1];
    if (next === undefined) return [x];
    const n = Math.ceil((next - x) / step);
    return Array.from({ length: n }, (_, j) => lerp(x, next, j / n));
  });
  for (const side of [-1, 1]) {
    const face = axis.map((x) =>
      Array.from({ length: heightDetail + 1 }, (_, i) => rockPoint(x, i / heightDetail, side, lod)),
    );
    quads(out, face, 'cliff', side < 0, lod);
  }
  for (const level of [0, 1]) {
    const surface = axis.map((x) =>
      Array.from({ length: crownDetail + 1 }, (_, i) =>
        rockPoint(x, level, (2 * i) / crownDetail - 1, lod),
      ),
    );
    quads(out, surface, level === 1 ? 'crest' : 'cliff', level === 1, lod);
  }
  for (const [i, x] of [axis[0], axis.at(-1)].entries()) {
    const grid = Array.from({ length: heightDetail + 1 }, (_, j) =>
      Array.from({ length: crownDetail + 1 }, (_, k) =>
        rockPoint(x, j / heightDetail, (2 * k) / crownDetail - 1, lod),
      ),
    );
    quads(out, grid, 'cliff', i === 0, lod);
  }
  addEastFace(out, lod);
}

function eastFacePoint(z, fraction, lod) {
  const rows = map.eastFace;
  const i = Math.max(
    1,
    rows.findIndex((row) => row[0] >= z - 1e-9),
  );
  const [za, loA, hiA, heightsA] = rows[i - 1];
  const [zb, loB, hiB, heightsB] = rows[i];
  const w = (z - za) / (zb - za);
  const lo = lerp(loA, loB, w),
    hi = lerp(hiA, hiB, w);
  const x = lerp(lo, hi, fraction);
  const sample = fraction * 10;
  const shelf = Math.min(9, Math.floor(sample));
  const ground = lerp(
    lerp(heightsA[shelf], heightsA[shelf + 1], sample - shelf),
    lerp(heightsB[shelf], heightsB[shelf + 1], sample - shelf),
    w,
  );
  const fade =
    cubic(fraction / 0.22) *
    cubic((1 - fraction) / 0.21) *
    cubic((z - 3) / 7) *
    cubic((45 - z) / 6);
  const strata = bedPhase(x, ground, z);
  const relief =
    (0.1 * Math.sin(strata * 6.283185307179586) + 0.055 * tileNoise(x, ground, z)) *
    (0.48 + 0.17 * lod);
  return [x, ground - 0.11 + fade * (0.63 + relief), z];
}

function addEastFace(out, lod) {
  const zSamples = map.eastFace.flatMap(([z], i) => {
    const next = map.eastFace[i + 1]?.[0];
    if (next === undefined) return [z];
    const n = [1, 2, 3, 5][lod];
    return Array.from({ length: n }, (_, j) => lerp(z, next, j / n));
  });
  const uSamples = [4, 9, 19, 27][lod];
  const grid = zSamples.map((z) =>
    Array.from({ length: uSamples + 1 }, (_, j) => eastFacePoint(z, j / uSamples, lod)),
  );
  quads(out, grid, 'fold', false, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['grass', 'wall', 'wet'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['grass', 'wall', 'wet'], maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['grass', 'wall', 'wet'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['grass', 'wall', 'wet'] });

export const buildMaster = buildCloseup;
