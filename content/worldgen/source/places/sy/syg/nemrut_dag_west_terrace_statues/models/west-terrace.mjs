import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import fit from '../group-fit.json' with { type: 'json' };

export const surfaces = {
  limestone: surface('foundation', 'stone_limestone_raw', 0.96),
  sandstone: surface('wall', 'stone_sandstone_raw', 0.98),
};
const colors = palette({
  chalk: 'c7c4b7',
  wash: 'b7a68b',
  oldRough: 'b1a99a',
  repairs: 'aeaca3',
  warm: 'c5b69e',
  shadow: '8a887d',
  recessed: '8e8c7e',
  darkerStone: '938878',
  sandstone: 'a29681',
  neutral: 'b7b6ad',
});
const tau = 2 * Math.PI;
const up = [0, 1, 0];
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const gauss = (x) => Math.exp(-x * x);
const clamp = (x) => Math.max(0, Math.min(1, x));
const sqrt = Math.sqrt;
function noise(seed, k) {
  const n = Math.imul(seed + 29, 1166989321) ^ Math.imul(k + 73, 1597334677);
  const h = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
function xyz(x, y, z) {
  return [x * fit.rowAxis[0] + z * fit.frontAxis[0], y, x * fit.rowAxis[1] + z * fit.frontAxis[1]];
}
function poly(out, slot, points, n, tint) {
  face(
    out,
    slot,
    points.map((p) => xyz(...p)),
    xyz(...n),
    tint,
  );
}
function prism(out, slot, [x, y, z], [w, h, d], seed, lod, tint) {
  const ticks = lod === 0 ? 4 : 8;
  function ring(at, width, depth, m) {
    const [a, b] = [width * 0.5, depth * 0.5],
      c = Math.min(a, b) * (0.15 + 0.32 * noise(seed, 14));
    const rect =
      ticks === 4
        ? [
            [-a, -b],
            [a, -b],
            [a, b],
            [-a, b],
          ]
        : [
            [-a + c, -b],
            [a - c, -b],
            [a, -b + c],
            [a, b - c],
            [a - c, b],
            [-a + c, b],
            [-a, b - c],
            [-a, -b + c],
          ];
    const rough = Math.min(width * 0.085, h * 0.14, depth * 0.11);
    return rect.map(([p, q], i) => [
      x + p + rough * (noise(seed, m + 3 * i) - 0.5),
      at + rough * (noise(seed, m + 3 * i + 1) - 0.5),
      z + q + rough * (noise(seed, m + 3 * i + 2) - 0.5),
    ]);
  }
  const lower = ring(y, w * 0.97, d * 0.92, 11),
    top = ring(y + h, w * 0.9, d * 0.85, 35);
  const high = [x + 0.035, y + h, z - 0.08];
  const side = (a, b) => [(a[0] + b[0]) * 0.5 - x, 0, (a[2] + b[2]) * 0.5 - z];
  for (let i = 0; i < ticks; i++) {
    const j = (i + 1) % ticks,
      shade = blend(tint, colors.shadow, 0.12 * noise(seed, i + 48));
    poly(out, slot, [lower[i], lower[j], top[j], top[i]], side(lower[i], lower[j]), shade);
    poly(out, slot, [top[i], top[j], high], up, tint);
  }
}
function crownDimensions(style) {
  switch (style) {
    case 'tiara':
      return { face: 0.51, crown: 0.37, peak: 0.27, tilt: 0.17, min: 0.96 };
    case 'broken':
      return { face: 0.59, crown: 0.35, peak: 0.41, tilt: -0.15, min: 0.97 };
    case 'beard':
      return { face: 0.68, crown: 0.4, peak: 0.68, tilt: -0.02, min: 1.03 };
    case 'diadem':
      return { face: 0.68, crown: 0.38, peak: 0.87, tilt: 0.04, min: 1.05 };
    case 'curls':
      return { face: 0.73, crown: 0.26, peak: 0.79, tilt: 0.036, min: 0.99 };
    default:
      return { face: 0.82, crown: 0.2, peak: 0.67, tilt: 0, min: 1 };
  }
}
function sculpt(out, item, index, lod, stone = 'limestone') {
  const [x, z] = item.center,
    y = item.pedestalMetres,
    width = item.width,
    depth = item.depth,
    height = item.height;
  const rnd = index * 239 + 19,
    standing = item.style.startsWith('standing-');
  const animal = item.style === 'eagle' || standing,
    lion = item.style === 'standing-lion';
  const beard = item.style === 'beard',
    curved = item.style === 'diadem' || item.style === 'curls' || beard;
  const form = crownDimensions(item.style);
  const count = [6, 12, 24, 48][lod];
  const [nu, nv] = [count, [5, 11, 30, 44][lod]];
  const shape = (t, theta) => {
    const r = Math.sin(theta),
      f = Math.cos(theta),
      p = Math.max(0, f);
    let W, D, Y;
    if (animal) {
      const mass = standing
        ? 0.77 +
          0.22 * gauss((t - 0.32) / 0.29) -
          0.29 * gauss((t - 0.68) / 0.11) +
          0.17 * gauss((t - 0.854) / 0.096) -
          0.31 * gauss((t - 0.98) / 0.11)
        : 0.84 + 0.16 * Math.sin((t + 0.105) * Math.PI) - 0.31 * gauss((t - 0.99) / 0.16);
      const headY = standing ? 0.865 : 0.63,
        dist = t - headY;
      const billWidth = lion ? 0.48 : 0.43;
      const beak =
        (standing ? 0.31 : 0.68) *
        gauss((dist + 0.006) / (standing ? 0.107 : 0.213)) *
        gauss(r / billWidth) *
        p *
        p;
      const hook =
        (lion ? 0.055 : 0.153) *
        gauss((dist + 0.115) / (standing ? 0.051 : 0.052)) *
        gauss(r / 0.25) *
        p *
        p;
      const mouth = 0.072 * gauss((dist + 0.088) / 0.026) * gauss(r / 0.69) * p;
      const eye =
        0.126 *
        gauss((dist - 0.105) / (standing ? 0.056 : 0.082)) *
        gauss((Math.abs(r) - 0.68) / 0.22) *
        p;
      const brow = 0.073 * gauss((dist - 0.161) / 0.048) * gauss((Math.abs(r) - 0.67) / 0.25) * p;
      const wing =
        standing && !lion
          ? 0.045 *
            gauss((t - 0.42) / 0.31) *
            gauss((Math.abs(r) - 0.71) / 0.31) *
            Math.sin(33 * t + 9.85 * theta)
          : 0;
      const mane = lion
        ? 0.047 *
          gauss((t - 0.6) / 0.21) *
          (Math.sin(theta * 11 + t * 28) + 0.35 * Math.sin(theta * 17 - t * 35))
        : 0;
      W = width * (mass * 0.48 + wing + mane) * r;
      D =
        depth * (mass * 0.48 + wing + mane) * f +
        (lion ? beak * 0.62 : beak) +
        hook -
        mouth -
        eye +
        brow;
      Y = height * t;
    } else if (t < form.face) {
      const v = t / form.face;
      const neck = 0.87 - 0.29 * gauss((v - 0.015) / 0.17);
      const mass = neck + 0.16 * Math.sin((v + 0.08) * Math.PI) + 0.07 * gauss((v - 0.7) / 0.31);
      const cheek = 0.072 * gauss((Math.abs(r) - 0.51) / 0.29) * gauss((v - 0.44) / 0.27);
      const eyes = 0.112 * gauss((Math.abs(r) - 0.36) / 0.25) * gauss((v - 0.65) / 0.069);
      const eyeGlobe = 0.037 * gauss((Math.abs(r) - 0.32) / 0.18) * gauss((v - 0.645) / 0.046);
      const brow = 0.069 * gauss((v - 0.729) / 0.073) * gauss((Math.abs(r) - 0.28) / 0.53);
      const nose = (beard ? 0.18 : 0.238) * gauss(r / 0.189) * gauss((v - 0.514) / 0.155);
      const septum = 0.068 * gauss(r / 0.3) * gauss((v - 0.5) / 0.054);
      const sockets = 0.038 * gauss((Math.abs(r) - 0.19) / 0.081) * gauss((v - 0.482) / 0.033);
      const lip =
        0.043 * gauss(r / 0.39) * gauss((v - 0.321) / 0.105) -
        0.039 * gauss(r / 0.36) * gauss((v - 0.3) / 0.026);
      const chin = 0.047 * gauss(r / 0.43) * gauss((v - 0.182) / 0.088);
      const fallenBeard = beard
        ? 0.083 *
          gauss(r / 0.67) *
          gauss((v - 0.132) / 0.116) *
          (1 + 0.2 * Math.cos(theta * 28 + 7.8 * v))
        : 0;
      const face =
        brow - eyes + eyeGlobe + cheek + nose + septum - sockets + lip + chin + fallenBeard;
      W = width * 0.51 * mass * r;
      D = depth * 0.53 * mass * f + face * p * p;
      Y = height * t;
    } else {
      const frac = (t - form.face) / (1 - form.face);
      const mass = mix(form.min, form.peak, Math.pow(frac, curved ? 0.72 : 1.46));
      const band = 0.043 * gauss((frac - 0.12) / 0.031) + 0.035 * gauss((frac - 0.24) / 0.034);
      const curl = curved
        ? 0.046 * gauss((frac - 0.35) / 0.37) * (0.45 + 0.55 * Math.sin(theta * 15 + 11 * frac))
        : 0;
      const seam =
        0.024 *
        gauss((frac - (0.75 + 0.072 * Math.cos(theta * 2 + 0.6))) / 0.031) *
        Math.sin(theta * 4 + 2.4);
      W = width * 0.515 * (mass + band + curl + seam) * r + form.tilt * frac * frac;
      D = depth * 0.515 * (mass + band + curl + seam) * f - 0.04 * frac;
      Y =
        height * t +
        frac *
          frac *
          (t > 0.83 ? 0.03 * Math.cos(theta * 5) + 0.037 * Math.cos(theta * 3 + 0.75) : 0);
    }
    const yaw = item.rotation ?? 0,
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    const age =
      0.008 * Math.sin(theta * 8 + 13 * t) + 0.005 * Math.sin(theta * 15 - 11 * t + rnd * 0.03);
    return [
      x + (W + age * r) * c + (D + age * f) * s,
      y + Y,
      z + (D + age * f) * c - (W + age * r) * s,
    ];
  };
  const points = Array.from({ length: nv + 1 }, (_, j) =>
    Array.from({ length: nu }, (_, i) => shape(j / nv, (i * tau) / nu)),
  );
  const aged = stone === 'sandstone' ? colors.sandstone : colors.chalk;
  for (let j = 0; j < nv; j++) {
    const a = points[j],
      b = points[j + 1],
      t = (j + 0.5) / nv;
    for (let i = 0; i < nu; i++) {
      const k = (i + 1) % nu,
        theta = ((i + 0.5) * tau) / nu,
        a1 = a[i],
        a2 = a[k],
        b1 = b[i],
        b2 = b[k];
      const variation =
        0.12 + 0.19 * gauss((t - 0.27) / 0.34) + 0.045 * Math.cos(theta * 3 + t * 16 + rnd);
      const ochre = blend(aged, colors.wash, variation);
      const eyeStain = animal
        ? 0.26 *
          gauss((t - (standing ? 0.925 : 0.738)) / 0.09) *
          gauss((Math.abs(Math.sin(theta)) - 0.67) / 0.24)
        : 0;
      const shade = blend(
        ochre,
        colors.recessed,
        0.038 + 0.084 * gauss((t - 0.54) / 0.085) * gauss(Math.sin(theta) / 0.77) + eyeStain,
      );
      const outward = [(a1[0] + b1[0]) * 0.5 - x, 0, (a1[2] + b1[2]) * 0.5 - z];
      poly(out, stone, [a1, a2, b2], outward, shade);
      poly(out, stone, [a1, b2, b1], outward, shade);
    }
  }
  const cap = points.at(-1),
    center = [x + form.tilt, y + height - 0.018, z - 0.036];
  for (let i = 0; i < nu; i++)
    poly(out, stone, [cap[i], cap[(i + 1) % nu], center], up, blend(aged, colors.neutral, 0.16));
  if (lod >= 2 && !animal) {
    const t = form.face * 0.93;
    const pc = item.style === 'tiara' ? 17 : item.style === 'broken' ? 8 : 0;
    for (let i = 0; i < pc; i++) {
      const theta = 0.13 + 0.275 * i;
      const a = shape(t, theta),
        b = shape(Math.min(0.94, t + 0.44), theta + 0.018);
      const n = [a[0] - x, 0, a[2] - z],
        side = [n[2], 0, -n[0]];
      const q = (v) => [v[0] + n[0] * 0.032, v[1], v[2] + n[2] * 0.032];
      const c = [b[0] + side[0] * 0.017, b[1] + 0.011, b[2] + side[2] * 0.017];
      poly(out, stone, [q(a), q(c), q(b)], n, blend(aged, colors.shadow, 0.27));
    }
  }
}
function ruin(out, item, index, lod) {
  const [x, z] = item.center,
    y = item.pedestalMetres,
    w = item.width,
    d = item.depth,
    h = item.height;
  const seed = 27 + index * 54;
  prism(out, 'limestone', [x, y - 0.53, z], [w * 1.02, 0.84, d * 0.95], seed, lod, colors.repairs);
  if (item.style === 'guardians') {
    for (const [i, style] of ['standing-lion', 'standing-eagle'].entries()) {
      sculpt(
        out,
        {
          center: [x + (i - 0.5) * w * 0.51, z + 0.21],
          pedestalMetres: y + 0.13,
          width: w * 0.34,
          depth: d * 0.7,
          height: h - (i === 0 ? 0.15 : 0),
          style,
          rotation: -0.14 + i * 0.25,
        },
        seed + i,
        lod,
        'sandstone',
      );
    }
    return;
  }
  const blocks = lod === 0 ? 3 : 4;
  for (let j = 0; j < blocks; j++) {
    const low = j / blocks;
    const width = (1 - low * 0.31) * w,
      depth = (1 - low * 0.32) * d,
      y0 = y + h * low;
    const layers = j === 0 || lod === 0 ? 1 : 2;
    for (let i = 0; i < layers; i++) {
      const shift = layers === 1 ? 0 : (i - 0.5) * width * 0.49;
      const f = layers === 1 ? 0.96 : 0.54;
      const shade = blend(
        colors.oldRough,
        j % 2 === 0 ? colors.chalk : colors.shadow,
        0.18 * noise(seed, i + 17 * j),
      );
      prism(
        out,
        'limestone',
        [
          x + shift + (noise(seed, j) - 0.5) * 0.24,
          y0 - 0.077 + i * 0.058,
          z - d * 0.1 - low * d * 0.18,
        ],
        [width * f, h / blocks + 0.105, depth * 0.84],
        seed + j * 30 + i,
        lod,
        shade,
      );
    }
  }
  if (lod > 0)
    for (const sign of [-1, 1]) {
      prism(
        out,
        'limestone',
        [x + sign * w * 0.26, y + 0.2, z + d * 0.33],
        [w * 0.33, h * 0.52, d * 0.48],
        seed + 15 * sign,
        lod,
        colors.warm,
      );
      if (lod > 1)
        prism(
          out,
          'limestone',
          [x + sign * w * 0.365, y + 0.17 + h * 0.33, z + d * 0.1],
          [w * 0.16, h * 0.27, d * 0.46],
          seed + 22 * sign,
          lod,
          colors.repairs,
        );
    }
}
function bankColor(i, j) {
  return blend(colors.warm, colors.neutral, 0.53 + noise(i + 14, j) * 0.35);
}
function immediateGround(out, lod) {
  const bank = fit.shelf.rows;
  const step = [4, 3, 2, 1][lod];
  for (let j = 0; j < bank.length - 1; j += step) {
    const a = bank[j],
      b = bank[Math.min(j + step, bank.length - 1)];
    for (let i = 0; i < a.length - 1; i += step) {
      const k = Math.min(i + step, a.length - 1);
      const color = bankColor(i, j);
      poly(out, 'limestone', [a[i], a[k], b[k]], up, color);
      poly(out, 'limestone', [a[i], b[k], b[i]], up, color);
    }
  }
  if (lod < 1) return;
  for (const [index, item] of fit.bodies.entries()) {
    const [x, z] = item.center;
    for (let i = 0; i < [0, 1, 4, 9][lod]; i++) {
      const w = 0.26 + noise(index, i + 9) * 0.61;
      const tx = x + (noise(index + 13, i) - 0.5) * item.width * 0.78;
      const tz = z + 0.64 + noise(index + 62, i) * 1.85;
      const y = item.pedestalMetres - 0.52 + noise(index + 53, i) * 0.1;
      prism(
        out,
        'limestone',
        [tx, y, tz],
        [w, 0.25 + noise(index + 84, i) * 0.36, w * 0.68],
        i + index * 34,
        lod,
        bankColor(index, i),
      );
    }
  }
}
function build(out, lod) {
  immediateGround(out, lod);
  for (const [i, item] of fit.bodies.entries()) ruin(out, item, i, lod);
  for (const [i, item] of fit.heads.entries()) sculpt(out, item, i, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
