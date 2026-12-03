import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import fit from '../group-fit.json' with { type: 'json' };

export const surfaces = {
  chips: surface('roof', 'gravel', 0.94),
  limestone: surface('foundation', 'stone_limestone_raw', 0.96),
};

const colors = palette({
  scree: 'b3a38d',
  light: 'bdb19d',
  cool: 'a5a397',
  dark: '9d8c79',
  chalk: 'c4bca8',
});
const crest = fit.riseAboveMeanTerraceMetres;
const grades = fit.nativeStockGradesMetres;
const limit = (x) => Math.max(0, Math.min(1, x));
const fade = (x) => {
  const t = limit(x);
  return t * t * (3 - 2 * t);
};
const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

function random(a, b) {
  const n = Math.imul(a + 76, 900142523) ^ Math.imul(b + 135, 1597334677);
  const h = Math.imul(n ^ (n >>> 14), 2246822519);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function grade(x, z) {
  const gx = (x - grades.origin[0]) / grades.stepMetres;
  const gz = (z - grades.origin[1]) / grades.stepMetres;
  const ix = Math.floor(gx),
    iz = Math.floor(gz);
  const tx = gx - ix,
    tz = gz - iz;
  return mix(
    mix(grades.rows[iz][ix], grades.rows[iz][ix + 1], tx),
    mix(grades.rows[iz + 1][ix], grades.rows[iz + 1][ix + 1], tx),
    tz,
  );
}

function position(t, angle, level) {
  const index =
    ((((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) * fit.edge.length) / (2 * Math.PI);
  const i = Math.floor(index),
    w = index - i;
  const a = fit.edge[i],
    b = fit.edge[(i + 1) % fit.edge.length];
  const x = t * mix(a[0], b[0], w),
    z = t * mix(a[1], b[1], w);
  const stock = grade(x, z);
  // The broadly rounded core keeps its profile above the narrower approaches cut into the toe.
  const radius = Math.hypot(x, z);
  const inner = radius / (73 + 5 * Math.sin(angle) - 4 * Math.cos(2 * angle));
  const profile = mix(inner, t, fade(Math.max((radius - 19) / 39, (t - 0.53) / 0.47)));
  const roundTop =
    (Math.sqrt(profile * profile + 0.008) - Math.sqrt(0.008)) /
    (Math.sqrt(1.008) - Math.sqrt(0.008));
  const edgeGrade = mix(a[2], b[2], w) - fit.terrainDatum;
  const shoulder = fade((profile - 0.56) / 0.44);
  const shape = mix(crest, shoulder * edgeGrade, roundTop);
  const exposure = fade(radius / 18) * fade((0.99 - t) / 0.25);
  const slips = Math.sin(7 * angle + t * 4.1) * 0.24 + Math.sin(13 * angle - t * 9.7) * 0.13;
  const apron = Math.sin(3 * angle - 0.71) * Math.sin(t * 6) * 0.52;
  const grit =
    level >= 2
      ? (0.034 + 0.025 * (level - 2)) * Math.sin(x * 5.7 + z * 3.4) * Math.sin(z * 2.2 - x * 4.6)
      : 0;
  const toe = fade((t - 0.72) / 0.28);
  const seam = stock - 0.64;
  const y = shape + exposure * (slips + apron + grit) + toe * (seam - edgeGrade);
  return [x, Math.max(stock - 0.64, y), z];
}

function normal(a, b, c) {
  const u = b.map((v, i) => v - a[i]),
    v = c.map((value, i) => value - a[i]);
  const d = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const sign = d[1] < 0 ? -1 : 1;
  return d.map((value) => (sign * value) / Math.hypot(...d));
}

function tint(t, angle, index, variation) {
  const washed = 0.56 + 0.18 * Math.sin(6 * angle + t * 1.8) + 0.1 * Math.sin(13 * angle - t * 6);
  const stripe = 0.5 + 0.5 * Math.sin(12 * angle + t * 3.4 + Math.sin(angle * 5) * 0.7);
  const stone = blend(blend(colors.cool, colors.light, washed), colors.scree, 0.23 + 0.15 * stripe);
  const chips = random(index, variation);
  return blend(stone, chips < 0.36 ? colors.dark : colors.chalk, 0.06 + 0.17 * chips);
}

function slopes(out, level) {
  const radialSteps = [8, 15, 32, 52][level];
  const sectors = [60, 120, 120, 240][level];
  const crown = position(0, 0, level);
  const row = (r) =>
    Array.from({ length: sectors }, (_, index) => {
      const angle = (index * 2 * Math.PI) / sectors;
      const t = r / radialSteps;
      const jitter = 0.27 / radialSteps;
      const change = r === radialSteps ? 0 : (random(r, index) - 0.5) * jitter;
      return position(t + change, angle, level);
    });
  // Near and far tiers keep the same plan, crest and palette. Smaller fragments add only near the camera.
  let inner = row(1);
  for (let i = 0; i < sectors; i++) {
    const a = inner[i],
      b = inner[(i + 1) % sectors];
    face(
      out,
      'chips',
      [crown, b, a],
      normal(crown, a, b),
      tint(0, (i * 2 * Math.PI) / sectors, 0, i),
    );
  }
  for (let j = 2; j <= radialSteps; j++) {
    const outer = row(j);
    for (let i = 0; i < sectors; i++) {
      const k = (i + 1) % sectors;
      const [a, b, c, d] = [inner[i], inner[k], outer[k], outer[i]];
      const angle = ((i + 0.5) * 2 * Math.PI) / sectors;
      const color = tint(j / radialSteps, angle, j, i);
      face(out, 'chips', [a, b, c], normal(a, b, c), color);
      face(out, 'chips', [a, c, d], normal(a, c, d), color);
    }
    inner = outer;
  }
}

function fragments(out, level) {
  const count = [0, 0, 710, 2880][level];
  for (let i = 0; i < count; i++) {
    const angle = random(i, 410) * 2 * Math.PI;
    const t = Math.sqrt(random(i, 911)) * 0.939 + 0.017;
    const [x, y, z] = position(t, angle, level);
    // Small angular chips form the physical scree. Avoid oversized, isolated boulders.
    const size = 0.055 + 0.31 * Math.pow(random(i, 625), 2.5);
    const skew = 0.72 + 0.58 * random(i, 27);
    const rotation = random(i, 556) * 2 * Math.PI;
    const outlying = [0, 1, 2, 3, 4].map((k) => {
      const a = rotation + (k * 2 * Math.PI) / 5;
      const d = size * (0.65 + 0.42 * random(i, 10 + k));
      return [x + Math.cos(a) * d, y - size * 0.44, z + Math.sin(a) * d * skew];
    });
    const vertex = [
      x + size * 0.28 * Math.cos(rotation),
      y + size * (0.26 + 0.3 * random(i, 55)),
      z + size * 0.23 * Math.sin(rotation),
    ];
    const color = blend(
      tint(t, angle, 9, i),
      i % 3 === 0 ? colors.cool : colors.chalk,
      0.24 + random(i, 19) * 0.27,
    );
    for (let j = 0; j < outlying.length; j++) {
      const a = outlying[j],
        b = outlying[(j + 1) % outlying.length];
      face(
        out,
        'limestone',
        [a, b, vertex],
        normal(a, b, vertex),
        blend(color, colors.dark, random(i, j + 100) * 0.22),
      );
    }
  }
}

function build(out, level) {
  slopes(out, level);
  fragments(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
