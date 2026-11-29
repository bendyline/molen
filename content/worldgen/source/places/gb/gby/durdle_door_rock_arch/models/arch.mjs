import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import fit from '../native-map.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  wet: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  strata: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  turf: { slot: 'wall', graph: 'earth_rammed', roughness: 0.99 },
  sea: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.08 },
};

const { across, front } = fit;
const xz = (u, v) => [u * across[0] + v * front[0], u * across[1] + v * front[1]];
const crest = [
  [-75, 31.7],
  [-68, 34.4],
  [-60, 39.2],
  [-55, 40.5],
  [-50, 40.1],
  [-45, 39.7],
  [-41, 38.3],
  [-36, 37.0],
  [-32.5, 34.4],
  [-29, 33.0],
  [-25, 34.5],
  [-21, 32.7],
  [-17, 29.2],
  [-13.8, 25.6],
  [-10, 21.7],
  [-6, 20.0],
  [-2.7, 19.4],
  [0.9, 20.3],
  [4.1, 22.1],
  [7.6, 24.2],
  [10.9, 24.4],
  [14, 23.75],
  [16.6, 24.65],
  [18.4, 25.0],
  [20.5, 24.0],
  [22.0, 21.0],
  [23.05, 16.92],
];
const aperture = [
  [-75, -1.7],
  [-4.25, -1.74],
  [-2.65, -0.22],
  [-2.26, 1.8],
  [-1.86, 4.25],
  [-1.1, 7.3],
  [0.22, 9.8],
  [1.72, 11.31],
  [3.68, 12.08],
  [5.93, 12.44],
  [6.95, 12.51],
  [8.84, 11.92],
  [10.25, 10.9],
  [12.09, 8.35],
  [13.65, 5.15],
  [14.48, 2.72],
  [14.8, -0.13],
  [16.12, -1.55],
  [23.05, -1.6],
];
const belt = fit.sections.map(({ u, shore }) => [u, shore]);

const color = {
  stone: rgb('ada99c'),
  pale: rgb('b9b4a6'),
  shade: rgb('979783'),
  cream: rgb('c2bba8'),
  joint: rgb('8b9182'),
  dark: rgb('6a746f'),
  tide: rgb('7a7763'),
  inside: rgb('85847c'),
  turf: rgb('83866b'),
  turfDark: rgb('757e60'),
};
function bracket(keys, u) {
  let i = keys.findIndex((x) => x[0] >= u - 1e-10);
  if (i < 0) i = keys.length - 1;
  if (i === 0) i = 1;
  const [a, x] = keys[i - 1],
    [b, y] = keys[i];
  return [x, y, (u - a) / (b - a)];
}
const lerp = (a, b, t) => a + (b - a) * t;
const sample = (keys, u) => lerp(...bracket(keys, u));
const smooth = (t) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};
const wave = (u, y) =>
  Math.sin(u * 0.634 + y * 0.48) * 0.61 +
  Math.sin(u * 1.344 - y * 0.95) * 0.31 +
  Math.sin(u * 2.056 + y * 1.74) * 0.08;
const rockBand = (u, y) =>
  y + 0.143 * u + 1.95 * Math.sin(u * 0.071 + 0.57) + 0.46 * Math.sin(y * 0.49 - u * 0.33);
const narrow = (u, y) =>
  smooth((u - 11.5) / 11.6) *
  (-3.65 * Math.exp(-Math.pow((y - 7.34) / 4.3, 2)) + 0.07 * Math.sin(y * 0.5));

function rockPoint(u, f, t, lod) {
  const [shore0, shore1, p] = bracket(belt, u);
  const half0 = (shore0[1] - shore0[0]) * 0.5,
    half1 = (shore1[1] - shore1[0]) * 0.5;
  const center = lerp((shore0[0] + shore0[1]) * 0.5, (shore1[0] + shore1[1]) * 0.5, p);
  const half = lerp(half0, half1, p);
  const nominalFloor = sample(aperture, u),
    nominalCrest = sample(crest, u);
  const shelf = 1 - Math.abs(t),
    isVoid = smooth((u + 4.25) / 3) * smooth((16.12 - u) / 3);
  const tie = 1 - smooth((u + 75) / 10.5);
  const [off, mid, on] = fit.terrain.profile[0].levels.map(({ elevation }) => elevation);
  const embedded = t < 0 ? lerp(mid, off, -t) : lerp(mid, on, t);
  const cap = lerp(
    nominalCrest +
      (0.2 + (0.9 * lod) / 3) * wave(u, nominalCrest) -
      (0.75 + Math.min(2, half * 0.13)) * Math.abs(t),
    embedded - 0.28,
    tie,
  );
  const foot = lerp(
    nominalFloor - 0.47 * isVoid * shelf + 0.16 * isVoid * wave(u, nominalFloor + 0.13 * t),
    embedded - 1.68,
    tie,
  );
  const y = lerp(foot, cap, f);
  const weight = smooth(y / 6) * smooth((28 - y) / 3);
  const rough = lod === 0 ? 0.09 : lod === 1 ? 0.17 : lod === 2 ? 0.25 : 0.36;
  const region = 0.6 + 0.34 * Math.sin(u * 0.096 + y * 0.17);
  const drift = wave(u + t * 1.26, y) * rough * weight * region;
  const rib =
    (0.19 * Math.sin(rockBand(u, y) * 1.72) + 0.44 * Math.sin(u * 0.32 - y * 0.28)) * weight;
  const width = half * (1 - 0.23 * f) + 1.26 * smooth((u - 15) / 8) * smooth(y / 5);
  const v = center + t * (width + drift + rib) + 0.88 * f * Math.sin(u * 0.095 + 0.32);
  const dx = narrow(u, y) + 0.43 * weight * Math.sin(y * 0.79 + u * 0.57);
  const [x, z] = xz(u + dx, v);
  return { p: [x, y, z], u, y, t };
}

function tint(rgb, s) {
  return rgb.map((v) => Math.min(1, v * s));
}
function colorOf({ u, y, t }, kind, lod) {
  if (y < 0.51) return ['wet', tint(color.tide, 0.91 + 0.06 * wave(u, y))];
  if (y < 1.7 + 0.43 * Math.sin(u * 0.63 + t * 0.21))
    return ['wet', tint(color.dark, 0.91 + 0.07 * wave(u, y))];
  if (kind === 'belly')
    return y > 1.58 ? ['strata', tint(color.inside, 0.82 + 0.1 * wave(u, y))] : ['wet', color.dark];
  const band = rockBand(u, y) / 2.65,
    frac = band - Math.floor(band);
  const patch =
    Math.sin(u * 0.185 + y * 0.23) * 0.63 +
    Math.sin(u * 0.47 - y * 0.176) * 0.29 +
    0.08 * Math.sin(u * 1.36 - y * 0.84);
  if (kind === 'crown' && ((u < -8 && patch > -0.38) || patch > 0.71))
    return ['turf', patch > 0.49 ? color.turfDark : color.turf];
  if ((u < -8 && y > 6 && patch > (lod === 0 ? 0.79 : 0.61)) || patch > 0.8)
    return ['turf', tint(color.turf, 0.95 + 0.045 * wave(u, y))];
  if (lod > 0 && frac < 0.13 + 0.035 * Math.sin(u * 0.71))
    return ['strata', tint(color.joint, 0.96 + 0.065 * wave(u, y))];
  const base = patch < -0.37 ? color.pale : patch < 0.16 ? color.stone : color.shade;
  return ['limestone', tint(base, 0.97 + 0.06 * wave(u, y) + (kind === 'crown' ? 0.03 : 0))];
}

function tile(out, a, b, c, d, side, lod, diagonal) {
  const q = (a.u + b.u + c.u + d.u) * 0.25,
    y = (a.y + b.y + c.y + d.y) * 0.25,
    t = (a.t + b.t + c.t + d.t) * 0.25;
  const [slot, col] = colorOf({ u: q, y, t }, side, lod);
  if (diagonal) {
    tri(out, slot, a.p, b.p, d.p, col);
    tri(out, slot, b.p, c.p, d.p, col);
  } else {
    tri(out, slot, a.p, b.p, c.p, col);
    tri(out, slot, a.p, c.p, d.p, col);
  }
}

function stations(lod) {
  const mandatory = [
    -75, -65, -55, -45, -34, -26, -17, -12, -7, -4.25, -2.65, -1.1, 1.72, 4.1, 6.95, 10.25, 12.09,
    14.8, 16.12, 18.4, 20.5, 23.05,
  ];
  if (lod === 0) return mandatory;
  const rate = [0, 2.95, 1.27, 0.61][lod];
  return mandatory.flatMap((a, i) => {
    if (i + 1 === mandatory.length) return [a];
    const b = mandatory[i + 1],
      n = Math.ceil((b - a) / rate);
    return Array.from({ length: n }, (_, j) => lerp(a, b, j / n));
  });
}

function build(out, lod) {
  const us = stations(lod),
    fCount = [5, 10, 18, 27][lod],
    depthCount = [3, 5, 10, 16][lod];
  for (const side of [-1, 1]) {
    const rows = us.map((u) =>
      Array.from({ length: fCount + 1 }, (_, i) => rockPoint(u, i / fCount, side, lod)),
    );
    for (let i = 0; i + 1 < rows.length; i++)
      for (let j = 0; j < fCount; j++) {
        const a = rows[i][j],
          b = rows[i + 1][j],
          c = rows[i + 1][j + 1],
          d = rows[i][j + 1];
        if (side === 1) tile(out, a, b, c, d, 'face', lod, (i + j) % 2 === 0);
        else tile(out, b, a, d, c, 'face', lod, (i + j) % 2 === 0);
      }
  }
  for (const f of [0, 1]) {
    const rows = us.map((u) =>
      Array.from({ length: depthCount + 1 }, (_, i) =>
        rockPoint(u, f, -1 + (2 * i) / depthCount, lod),
      ),
    );
    for (let i = 0; i + 1 < rows.length; i++)
      for (let j = 0; j < depthCount; j++) {
        const a = rows[i][j],
          b = rows[i + 1][j],
          c = rows[i + 1][j + 1],
          d = rows[i][j + 1];
        if (f === 0) tile(out, a, b, c, d, 'belly', lod, (i + j) % 2 === 0);
        else tile(out, d, c, b, a, 'crown', lod, (i + j) % 2 === 0);
      }
  }
  for (const [i, u] of [us[0], us.at(-1)].entries()) {
    const rows = Array.from({ length: fCount + 1 }, (_, j) =>
      Array.from({ length: depthCount + 1 }, (_, k) =>
        rockPoint(u, j / fCount, -1 + (2 * k) / depthCount, lod),
      ),
    );
    for (let j = 0; j < fCount; j++)
      for (let k = 0; k < depthCount; k++) {
        const a = rows[j][k],
          b = rows[j][k + 1],
          c = rows[j + 1][k + 1],
          d = rows[j + 1][k];
        if (i === 0) tile(out, a, b, c, d, 'face', lod, (j + k) % 2 === 0);
        else tile(out, b, a, d, c, 'face', lod, (j + k) % 2 === 0);
      }
  }
  // The generalized ocean polygon stops at the outside of the rock. Cover only
  // its gap under the modeled arch and leave native water and waves around it.
  const caps = withFootprintCaps(out);
  for (const [outer, ...holes] of fit.apertureWaterPolygons)
    caps.addCap(
      'sea',
      'palette:#ffffff',
      outer.slice(0, -1),
      holes.map((r) => r.slice(0, -1)),
      () => -0.035,
      [0, 1, 0],
      (p) => p,
      rgb('1b4450'),
    );
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
