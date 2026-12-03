import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import profile from '../fall-profile.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94, doubleSided: true },
  tufa: { slot: 'trim', graph: 'stone_travertine', roughness: 0.96 },
  water: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.43, doubleSided: true },
  foam: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.76, doubleSided: true },
  brush: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
};

const limestone = rgb('a39b8a'),
  streak = rgb('6f6352'),
  moss = rgb('597041'),
  tufa = rgb('c2a882');
const white = rgb('fbf9ec'),
  pale = rgb('bcd8d0'),
  teal = rgb('539b8a'),
  blue = rgb('2d7770');
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (v) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};
const sheet = (out, slot, a, b, c, d, tone) => {
  tri(out, slot, a, b, c, tone);
  tri(out, slot, a, c, d, tone);
};
const sin = (x) => Math.sin(x);

function groundPoint(a, t, edge, lod) {
  const [x, north, south, grade, raw] = a;
  const z = lerp(north, south, t);
  const k = Math.min(7, Math.floor(t * 8));
  const stock = lerp(raw[k], raw[k + 1], t * 8 - k);
  if (edge || t === 0 || t === 1) return [x, stock + 0.04, z];
  // Side buttresses soften into the surrounding host grade. The pale face around
  // both chutes receives two separate ledges and the shape of the lower pool.
  const breadth = ease(Math.min(t, 1 - t) * 4.8);
  const central = (Math.abs(t - 0.52) < 0.3 ? 1 : 0.85) * breadth;
  const cliff = ease((x + 6) / 10) * (1 - ease((x - 27) / 11));
  const shoulder = cliff * (1 - central) * 8.4 * Math.max(0, sin(z * 0.105 + x * 0.12));
  const wet = ease((Math.min(Math.abs(z - 1), Math.abs(z - 9)) - 3) / 4);
  const fine = lod < 2 ? 0 : 1.2 * sin(z * 0.41 + x * 0.88) + 0.73 * sin(z * 0.29 - x * 0.51);
  const strata = 2.6 * sin(grade * 0.25 + z * 0.15) + 1.7 * sin(z * 0.31 + x * 0.43);
  const texture =
    central *
    (cliff * (wet * (strata + fine) + (1 - wet) * 0.38 * sin(z * 0.21 + x * 0.32)) +
      0.18 * sin(x * 0.43 + z * 0.65));
  return [x, lerp(stock, grade, central) + shoulder + texture, z];
}

function rockFace(out, lod) {
  const sections = profile.sections;
  const count = [8, 12, 23, 39][lod];
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[i],
      b = sections[i + 1];
    const repeats = lod < 3 ? 1 : 2;
    for (let part = 0; part < repeats; part++) {
      const at = (u) => a.map((value, k) => (k === 4 ? mix(value, b[k], u) : lerp(value, b[k], u)));
      const low = at(part / repeats),
        high = at((part + 1) / repeats);
      for (let j = 0; j < count; j++) {
        const t0 = j / count,
          t1 = (j + 1) / count;
        const p = groundPoint(low, t0, i === 0 && part === 0, lod);
        const q = groundPoint(low, t1, i === 0 && part === 0, lod);
        const r = groundPoint(high, t1, i === sections.length - 2 && part === repeats - 1, lod);
        const s = groundPoint(high, t0, i === sections.length - 2 && part === repeats - 1, lod);
        const { 0: x, 2: z } = p;
        const wet = x > -3 && x < 26 && z > -11 && z < 14;
        const ledge =
          (x > 2 && x < 16 && Math.abs(z) > 6) || (x > 16 && x < 36 && Math.abs(z) > 10);
        const patch = 0.5 + 0.5 * sin(p[1] * 0.28 + z * 0.65) * sin(z * 0.22 - x * 0.41);
        const groundMix = lerp(0.1, 0.6, patch);
        const stone = wet ? mix(limestone, streak, groundMix) : mix(limestone, tufa, groundMix);
        const mossy = sin(x * 0.23 - z * 0.32) + sin(z * 0.68 + x * 0.051) > 1.14;
        const tone = mossy && !wet ? mix(stone, moss, 0.56 + 0.14 * patch) : stone;
        sheet(out, ledge ? 'tufa' : 'rock', p, q, r, s, tone);
      }
    }
  }
}

function joinHostBanks(out) {
  const sections = profile.sections;
  const first = sections[0],
    last = sections.at(-1);
  const near = sections.map((s) => groundPoint(s, 0, true, 0));
  const far = sections.map((s) => groundPoint(s, 1, true, 0)).reverse();
  const across = (s) => Array.from({ length: 7 }, (_, i) => groundPoint(s, (i + 1) / 8, true, 0));
  const ring = [...near, ...across(last), ...far, ...across(first).reverse()];
  // Cliffs replace the heightfield inside the cutout. The buried skirt joins the restored
  // cliff to the original shore banks at grazing camera angles and under the plunge pool.
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const low = Math.min(-17, a[1] - 3, b[1] - 3);
    sheet(out, 'rock', a, [a[0], low, a[2]], [b[0], low, b[2]], b, mix(streak, limestone, 0.25));
  }
}

// Split flow. The broad, nearly continuous western curtain and the narrower chute
// below the higher limestone fin widen where they hit the first pool.
const flowRows = [
  [-14, 62.7, 8.8, 2.1],
  [-7, 62.35, 4.9, 2.45],
  [-0.65, 62, 0.37, 2.85],
  [1.15, 60.3, 0.05, 3.02],
  [4.6, 53.1, -0.11, 2.91],
  [8.8, 38.6, 0.5, 2.63],
  [12.7, 25.8, 1.12, 2.83],
  [16.6, 11.2, 2, 3.64],
  [21.9, 0.38, 3.95, 5.06],
];
const sideRows = [
  [-7, 62.4, 8.8, 1],
  [-0.5, 61.9, 8.45, 1.12],
  [2.45, 57.8, 8.4, 1.13],
  [7.3, 44.8, 8.8, 1.05],
  [10.8, 32.1, 9.2, 1.35],
  [15.8, 18.6, 9.96, 1.4],
  [19.2, 7.8, 10.58, 1.6],
  [23.4, 0.36, 10.2, 2.62],
];

function cascade(out, rows, lod, phase) {
  const widthRows = [2, 3, 7, 13][lod];
  const runs = lod > 1 ? 3 : 1;
  const point = (r, u, f) => {
    const [x, y, z, w] = mix(rows[r], rows[r + 1], f);
    const bend = 0.21 * sin(y * 0.238 + u * 9 + phase) * (1 - Math.abs(u));
    return [x + bend, y + 0.1 * sin(u * 8 + phase), z + u * w + 0.12 * sin(y * 0.25 + u * 9)];
  };
  for (let r = 0; r < rows.length - 1; r++)
    for (let j = 0; j < runs; j++)
      for (let i = 0; i < widthRows; i++) {
        const u = -1 + (2 * i) / widthRows,
          v = u + 2 / widthRows;
        const f = j / runs,
          g = (j + 1) / runs;
        const ragged = lerp(0.45, 0.94, 0.5 + 0.5 * sin(i * 1.2 + f * 0.57 + phase + r * 0.12));
        const tone = mix(pale, white, r === 0 ? 0.35 : ragged);
        sheet(out, 'water', point(r, u, f), point(r, u, g), point(r, v, g), point(r, v, f), tone);
      }
}

function pool(out, lod) {
  const rings = [
    [20, 0.14, 4.3, 4.15],
    [24, 0.12, 4.9, 8.8],
    [33, 0.1, 5.2, 9.4],
    [41, 0.038, 6.25, 6.5],
    [51, -0.23, 7, 3.8],
    [58, -0.55, 7, 2.9],
    [65, -0.83, 1.82, 2.52],
    [73, -1.07, -5.25, 2.14],
    [82, -1.29, -11.5, 1.9],
    [91, -1.49, -17.7, 1.46],
    [98, -1.67, -23.5, 1.24],
  ];
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i];
    const point = ([x, y, z, w], t) => [x, y, z + w * t];
    const cols = lod < 2 ? 3 : 7;
    for (let j = 0; j < cols; j++) {
      const a0 = -1 + (2 * j) / cols,
        a1 = a0 + 2 / cols;
      const rim = Math.max(Math.abs(a0), Math.abs(a1));
      const tone = mix(blue, teal, 0.44 + 0.41 * rim + 0.12 * sin(i * 0.247 + j * 0.4));
      sheet(out, 'water', point(b, a0), point(a, a0), point(a, a1), point(b, a1), tone);
    }
  }
  for (let i = 0; i < [6, 13, 31, 51][lod]; i++) {
    const x = 21 + 17 * (0.5 + 0.5 * sin(i * 16.27)),
      z = 4 + 8.8 * sin(i * 5.64) * (0.93 - (x - 21) * 0.025);
    const spread = 0.35 + 1.1 * (0.5 + 0.5 * sin(i * 2.37));
    const y = 0.17 + 0.018 * sin(i * 1.38);
    const foamy = mix(teal, white, 0.54 + 0.39 * (1 - (x - 21) / 17));
    tri(
      out,
      'foam',
      [x - 0.9 * spread, y, z + 0.48 * spread],
      [x + 0.52 * spread, y + 0.016, z + 0.62 * spread],
      [x + 0.72 * spread, y, z - 0.42 * spread],
      foamy,
    );
  }
}

const brushSites = [
  [-15, -11],
  [-11, -18],
  [-5, -20],
  [-13, -5],
  [-11, 16],
  [-8, 20],
  [-11, 27],
  [-17, 23],
  [-5, 27],
  [6, -21],
  [9, 24],
  [15, -18],
  [17, 18],
  [24, -14],
  [29, 19],
  [33, -13],
  [42, 17],
];

function cliffBrush(out, lod) {
  const growth = [5, 9, 14, brushSites.length][lod];
  const bark = rgb('665740'),
    leaves = rgb('536940'),
    glow = rgb('79924f');
  for (let i = 0; i < growth; i++) {
    const [x, z] = brushSites[i];
    const index = profile.sections.findIndex((s) => s[0] >= x);
    const a = profile.sections[index - 1],
      b = profile.sections[index];
    const at = (x - a[0]) / (b[0] - a[0]);
    const row = a.map((value, k) => (k === 4 ? mix(value, b[k], at) : lerp(value, b[k], at)));
    const t = (z - row[1]) / (row[2] - row[1]);
    const y = groundPoint(row, t, false, lod)[1];
    const high = x < 0 ? 2.8 + 0.7 * sin(i * 3.38) : 1.4 + 0.36 * sin(i * 2.21);
    const width = high * (0.65 + 0.11 * sin(i * 1.77));
    if (lod > 0)
      abox(out, 'brush', [x - 0.1, y - 0.39, z - 0.1], [x + 0.1, y + high * 0.58, z + 0.1], bark);
    sphere(
      out,
      'brush',
      [x - 0.2, y + high * 0.61, z],
      [width, high * 0.55, width * 0.85],
      mix(leaves, glow, 0.43 + 0.35 * sin(i * 2.63)),
      lod < 2 ? 5 : 7,
      lod < 2 ? 3 : 5,
    );
    if (lod > 1)
      sphere(
        out,
        'brush',
        [x + 0.45, y + high * 0.73, z + 0.23],
        [width * 0.67, high * 0.38, width * 0.7],
        mix(leaves, glow, 0.56),
        6,
        4,
      );
  }
}

function build(out, lod) {
  rockFace(out, lod);
  joinHostBanks(out);
  cascade(out, flowRows, lod, 0);
  cascade(out, sideRows, lod, 2.1);
  pool(out, lod);
  cliffBrush(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
