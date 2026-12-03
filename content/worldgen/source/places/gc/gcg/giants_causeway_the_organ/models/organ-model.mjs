import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  face,
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import fit from '../group-fit.json' with { type: 'json' };

export const surfaces = { basalt: surface('foundation', 'stone_basalt_raw', 0.94) };
const tint = palette({
  gray: '747574',
  cool: '5d6269',
  dark: '484e56',
  spall: '92948d',
  lichen: 'a4a486',
  dry: '8f826c',
  oxide: '886955',
  moss: '676e49',
  turf: '596e3e',
  lightTurf: '74874c',
});
const ground = floorSampler(fit.groundGrid);
const limit = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => {
  const d = limit(x);
  return d * d * (3 - 2 * d);
};
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function random(a, b) {
  let x = Math.imul(a + 77, 73856093) ^ Math.imul(b + 101, 19349663);
  x = Math.imul(x ^ (x >>> 14), 2246822519);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function profile(z) {
  const i = Math.max(
    1,
    fit.faceControls.findIndex((p) => p[1] >= z),
  );
  const [a, b] = fit.faceControls.slice(i - 1, i + 1);
  const x = mix(a[0], b[0], limit((z - a[1]) / (b[1] - a[1])));
  const centre = 1 - ease((Math.abs(z + 1) - 3) / 19);
  const existing = ground([x, z]);
  const base = existing + 1.8 * (1 - centre) + 0.25 * Math.sin(z * 0.22);
  const height = 1.05 + 10.95 * centre + 0.3 * Math.sin(z * 0.47) * centre;
  return { x, base, height, existing, centre };
}

function rock(out, points, normal, color) {
  face(out, 'basalt', points, normal, color);
}

// Angled entablature and ochre seams tuck back into the true ground; the bottom ties to stock.
function bank(out, level) {
  const n = [13, 24, 36, 56][level];
  const rows = Array.from({ length: n + 1 }, (_, i) => {
    const z = mix(-21, 20.8, i / n),
      { x, base, height, centre } = profile(z);
    const roll = ease((Math.abs(z) - 17) / 4);
    const y = (a, height) => mix(height, ground([a, z]) - 0.2, roll);
    const jag = centre * (random(i, 51) - 0.5) * 0.93;
    const upper = base + height;
    return [
      [x - 0.21, ground([x - 0.21, z]) - 0.17, z],
      [x + 0.27, y(x + 0.27, base + 0.2), z],
      [x + 0.81 + jag, y(x + 0.81 + jag, upper + 0.05), z],
      [x + 1.72 + jag, y(x + 1.72 + jag, upper + (1.22 + 0.48 * jag) * centre), z],
      [x + 3.58 - jag, y(x + 3.58 - jag, upper + (3.55 - 0.61 * jag) * centre), z],
      [x + 5.2 + jag, y(x + 5.2 + jag, upper + (4.89 + 0.81 * jag) * centre), z],
      [x + 9.37 + jag, y(x + 9.37 + jag, upper + 5.62 * centre), z],
      [x + 15.2, ground([x + 15.2, z]) - 0.32, z],
      [x + 20.2, ground([x + 20.2, z]) - 0.56, z],
    ];
  });
  const bands = [
    tint.moss,
    tint.dark,
    tint.cool,
    tint.gray,
    tint.cool,
    tint.gray,
    tint.moss,
    tint.turf,
  ];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    for (let j = 1; j < a.length; j++) {
      const fleck = random(i, j),
        base = bands[j - 1];
      const color = blend(
        base,
        fleck > 0.62 ? (j > 6 ? tint.lightTurf : tint.spall) : j === 6 ? tint.oxide : tint.dark,
        0.1 + 0.27 * fleck,
      );
      rock(out, [a[j - 1], b[j - 1], b[j]], [-1, 0.85, 0], color);
      rock(out, [a[j - 1], b[j], a[j]], [-1, 0.85, 0], blend(color, base, 0.31));
    }
  }
}

function pillar(out, level, z, width, index) {
  const { x, base, height, centre } = profile(z);
  const start = base - 0.12 + random(index, 30) * 0.1;
  const top = base + height * (0.94 + 0.056 * random(index, 2));
  const radius = width * 0.56;
  const sides = [5, 6, 6, 6][level];
  const n = [2, 4, 9, 19][level];
  const topLean = 0.25 + random(index, 25) * 0.57;
  const heightStagger = random(index, 31) * 0.2;
  const slice = (t, j, retreat) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (2 * Math.PI * i) / sides + random(index, 12) * 0.43;
      const distort = radius * (0.91 + 0.18 * random(index + 127, i + 15));
      const gap = level > 1 ? 0.01 + 0.015 * random(index, i + j) : 0;
      const wobble = (random(j + index * 6, i) - 0.5) * gap;
      return [
        x + topLean * t + Math.cos(a) * distort * retreat + wobble,
        mix(start, top, t) + (random(index, i) - 0.5) * heightStagger,
        z + Math.sin(a) * distort * retreat + wobble * 0.71,
      ];
    });
  let lower = slice(0, 0, 1);
  const basalt = blend(
    tint.gray,
    random(index, 3) > 0.72 ? tint.spall : tint.cool,
    0.27 + 0.34 * random(index, 14),
  );
  for (let j = 1; j <= n; j++) {
    const control = j === n ? 1 : (j + (random(index, j + 70) - 0.5) * 0.57) / n;
    const cap = slice(control, j, 1);
    const joint = level > 1 && j < n && centre > 0.22 && random(index * 17, j + 142) > 0.21;
    const top = joint ? slice(control - (0.002 + 0.003 * random(index, j + 82)), j, 0.954) : cap;
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides,
        norm = [
          lower[i][0] + lower[k][0] - 2 * (x + topLean * control),
          0.015,
          lower[i][2] + lower[k][2] - 2 * z,
        ];
      const patina = 0.7 * random(index * 19, i + 213) + 0.3 * random(index, j + 128),
        chips = random(index, j * 5 + i);
      const base = patina > 0.49 ? tint.lichen : chips > 0.84 ? tint.oxide : tint.dark;
      const color = blend(basalt, base, 0.13 + 0.43 * patina);
      rock(out, [lower[i], lower[k], top[k], top[i]], norm, color);
      if (joint)
        rock(
          out,
          [top[i], top[k], cap[k], cap[i]],
          norm,
          blend(color, tint.dark, 0.36 + 0.17 * chips),
        );
    }
    lower = cap;
  }
  rock(out, lower, [0, 1, 0], blend(basalt, tint.lichen, 0.35));
}

function colonnade(out, level) {
  const count = [22, 42, 60, 60][level];
  const spacing = 36 / count;
  for (let i = 0; i < count; i++) {
    const z = -18 + (i + 0.5) * spacing + (random(i, 12) - 0.5) * spacing * 0.12;
    pillar(out, level, z, spacing * (0.91 + random(i, 9) * 0.14), i);
  }
}

function talus(out, level) {
  const n = [0, 9, 51, 112][level];
  for (let i = 0; i < n; i++) {
    const z = -19 + 38 * random(i, 33),
      p = profile(z);
    const x = p.x + 0.8 + 6.5 * random(i, 87),
      y = ground([x, z]) - 0.07;
    const d = 0.17 + 0.43 * random(i, 16),
      h = 0.13 + 0.31 * random(i, 37),
      k = 0.53 + 0.61 * random(i, 2);
    const a = [x - d, y, z - d * k],
      b = [x + d, y + 0.04, z - d * 0.65],
      c = [x + d * 0.68, y + 0.04, z + d * 0.72],
      e = [x - d * 0.88, y, z + d];
    const r = [x + 0.07, y + h, z - 0.03],
      color = blend(tint.gray, tint.moss, random(i, 4) * 0.44);
    rock(out, [a, b, r], [0, 0.5, -1], color);
    rock(out, [b, c, r], [1, 0.5, 0], blend(color, tint.lichen, 0.21));
    rock(out, [c, e, r], [0, 0.5, 1], color);
    rock(out, [e, a, r], [-1, 0.5, 0], color);
  }
}

function entablature(out, level) {
  const n = [6, 24, 77, 175][level];
  for (let i = 0; i < n; i++) {
    const z = -17.6 + 35.2 * random(i, 559),
      p = profile(z);
    const along = 0.65 + 4.55 * random(i, 62);
    const x = p.x + along + (random(i, 220) - 0.5) * 0.76;
    const y = p.base + p.height + (along - 0.65) * 0.93 * p.centre;
    const d = 0.18 + 0.42 * random(i, 167),
      h = 0.13 + 0.34 * random(i, 153);
    const a = [x + 0.12, y - h, z - d],
      b = [x + 0.21, y + h * 0.55, z - d * 0.37],
      c = [x + 0.27, y + h * 0.46, z + d * 0.79],
      e = [x + 0.03, y - h * 0.63, z + d];
    const point = [x - 0.27 - 0.16 * random(i, 90), y + 0.038, z + 0.07];
    const color = blend(
      tint.cool,
      random(i, 34) > 0.69 ? tint.oxide : tint.spall,
      0.13 + 0.17 * random(i, 53),
    );
    rock(out, [a, b, point], [-1, 0, -0.2], color);
    rock(out, [b, c, point], [-1, 0.65, 0], blend(color, tint.gray, 0.21));
    rock(out, [c, e, point], [-1, 0, 0.33], color);
    rock(out, [e, a, point], [-1, -0.45, 0], blend(color, tint.dark, 0.26));
  }
}

function build(out, level) {
  bank(out, level);
  colonnade(out, level);
  talus(out, level);
  entablature(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
