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

// The mapped toe steps inward at the two terraces. The slope itself follows this toe evened out over
// neighbouring directions, so that each step stays at the foot and does not climb the mound.
const EVEN = (12 * Math.PI) / 180;
const even = fit.edge.map((_, i) => {
  let weight = 0,
    radius = 0,
    height = 0;
  for (const [j, [x, z, y]] of fit.edge.entries()) {
    const away = Math.abs(((j - i + fit.edge.length * 1.5) % fit.edge.length) - fit.edge.length / 2);
    const w = Math.exp(-0.5 * ((away * 2 * Math.PI) / fit.edge.length / EVEN) ** 2);
    weight += w;
    radius += w * Math.hypot(x, z);
    height += w * (y - fit.terrainDatum);
  }
  return [radius / weight, height / weight];
});
/** Metres from a point to the nearest stretch of the mapped toe. */
function toToe(x, z) {
  let best = Infinity;
  for (const [i, a] of fit.edge.entries()) {
    const b = fit.edge[(i + 1) % fit.edge.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const k = limit(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
    best = Math.min(best, Math.hypot(x - a[0] - k * dx, z - a[1] - k * dz));
  }
  return best;
}
/** Width of the strip above the toe in which the even slope comes down to the ground. */
const FOOT = 8;

/** Directions of the mesh columns: half by angle, half by length along the toe, so its steps get enough. */
const toeSides = fit.edge.map((a, i) => {
  const b = fit.edge[(i + 1) % fit.edge.length];
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
});
const toeLength = toeSides.reduce((sum, side) => sum + side, 0);
function direction(share) {
  let rest = share;
  for (const [i, side] of toeSides.entries()) {
    const part = 0.5 / toeSides.length + (0.5 * side) / toeLength;
    if (rest <= part || i === toeSides.length - 1)
      return ((i + Math.min(1, rest / part)) * 2 * Math.PI) / toeSides.length;
    rest -= part;
  }
}

function position(t, angle, level) {
  const index =
    ((((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) * fit.edge.length) / (2 * Math.PI);
  const i = Math.floor(index) % fit.edge.length,
    k = (i + 1) % fit.edge.length,
    w = index - Math.floor(index);
  const a = fit.edge[i],
    b = fit.edge[k];
  const toe = [mix(a[0], b[0], w), mix(a[1], b[1], w)],
    evened = mix(even[i][0], even[k][0], w);
  // Rings start round and take on the mapped outline only toward the foot.
  const stretch = t * mix(evened / Math.hypot(...toe), 1, t ** 3);
  const x = stretch * toe[0],
    z = stretch * toe[1];
  const stock = grade(x, z);
  const radius = Math.hypot(x, z);
  // The broadly rounded core turns into the evened toe on the way down.
  const inner = radius / (73 + 5 * Math.sin(angle) - 4 * Math.cos(2 * angle));
  const reach = radius / evened;
  const profile = Math.min(1, mix(inner, reach, fade((radius - 12) / 39)));
  const roundTop =
    (Math.sqrt(profile * profile + 0.008) - Math.sqrt(0.008)) /
    (Math.sqrt(1.008) - Math.sqrt(0.008));
  const shape = mix(crest, fade((profile - 0.56) / 0.44) * mix(even[i][1], even[k][1], w), roundTop);
  const foot = limit(toToe(x, z) / FOOT);
  const exposure = fade(radius / 18) * fade(foot);
  const slips = Math.sin(7 * angle + profile * 4.1) * 0.24 + Math.sin(13 * angle - profile * 9.7) * 0.13;
  const apron = Math.sin(3 * angle - 0.71) * Math.sin(profile * 6) * 0.52;
  const grit =
    level >= 2
      ? (0.034 + 0.025 * (level - 2)) * Math.sin(x * 5.7 + z * 3.4) * Math.sin(z * 2.2 - x * 4.6)
      : 0;
  const seam = stock - 0.64;
  const y = mix(seam, shape + exposure * (slips + apron + grit), foot * (2 - foot));
  return [x, Math.max(seam, y), z];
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
  const sectors = [58, 120, 120, 240][level];
  const crown = position(0, 0, level);
  const row = (r) =>
    Array.from({ length: sectors }, (_, index) => {
      const angle = direction(index / sectors);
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
      tint(0, direction(i / sectors), 0, i),
    );
  }
  for (let j = 2; j <= radialSteps; j++) {
    const outer = row(j);
    for (let i = 0; i < sectors; i++) {
      const k = (i + 1) % sectors;
      const [a, b, c, d] = [inner[i], inner[k], outer[k], outer[i]];
      const color = tint(j / radialSteps, direction((i + 0.5) / sectors), j, i);
      // The flatter diagonal keeps the banks free of saw teeth.
      const halves =
        Math.abs(a[1] - c[1]) <= Math.abs(b[1] - d[1])
          ? [
              [a, b, c],
              [a, c, d],
            ]
          : [
              [a, b, d],
              [b, c, d],
            ];
      for (const half of halves) face(out, 'chips', half, normal(...half), color);
    }
    inner = outer;
  }
  // The scree goes on under the ground, leaning out, so that the toe stands on lower terrain too.
  for (let i = 0; i < sectors; i++) {
    const a = inner[i],
      b = inner[(i + 1) % sectors];
    const [c, d] = [b, a].map(([x, y, z]) => {
      const r = Math.hypot(x, z);
      return [x + (x / r) * 1.6, y - 3, z + (z / r) * 1.6];
    });
    const color = tint(1, direction((i + 0.5) / sectors), radialSteps + 1, i);
    face(out, 'chips', [a, b, c], normal(a, b, c), color);
    face(out, 'chips', [a, c, d], normal(a, c, d), color);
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
