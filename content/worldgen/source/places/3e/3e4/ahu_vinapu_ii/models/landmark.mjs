import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tuff: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  scoria: { slot: 'roof', graph: 'stone_basalt_raw', roughness: 0.99 },
};
const moss = rgb('7e7951'),
  basalt = rgb('756c58'),
  tuff = rgb('85745f'),
  red = rgb('8e4b38'),
  lichen = rgb('a88c72');
const { axis, front, shape, grades, sculptures, pillar } = site;
const tau = Math.PI * 2;
const tint = (c, t) => c.map((v) => v * t);
const lerp = (a, b, t) => a + (b - a) * t;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const quad = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
};
function grade(u, v) {
  const x = u + 62,
    z = v + 19,
    i = Math.floor(x),
    j = Math.floor(z),
    a = x - i,
    b = z - j;
  return lerp(
    lerp(grades[j][i], grades[j][i + 1], a),
    lerp(grades[j + 1][i], grades[j + 1][i + 1], a),
    b,
  );
}
const height = (u, v) => {
  const center = Math.max(0, 1 - Math.abs(v - 0.45) / 6.9),
    ends = Math.max(0, 1 - Math.abs(u) / 21.5);
  return (
    grade(u, v) +
    0.22 +
    center * ends * (0.62 + 0.093 * Math.sin(u * 0.72)) +
    0.037 * Math.cos(v * 3.44 + u * 1.52)
  );
};
const platformIncludes = (u, v) =>
  u > shape[0][0] && u < shape[1][0] && v > shape[0][1] && v < shape[2][1];
const elevation = (u, v) => (platformIncludes(u, v) ? height(u, v) : grade(u, v));

function rockLoft(out, slot, rings, color, capTint) {
  const n = rings[0].length;
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const c = capTint?.(j, i) ?? tint(color, 0.96 + 0.061 * Math.cos(i * 4.3 + j * 1.74));
      quad(out, slot, rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i], c);
    }
  }
  const top = rings.at(-1),
    center = top[0].map((_, j) => top.reduce((sum, p) => sum + p[j], 0) / n);
  for (let i = 0; i < n; i++)
    tri(out, slot, center, top[i], top[(i + 1) % n], capTint?.(rings.length, i) ?? color);
}

function terrace(out, level) {
  const [a, b, c, d] = shape;
  const strips = [6, 11, 20, 31][level],
    rows = [0, 0.24, 0.52, 0.76, 1];
  const plan = (x, z) =>
    [0, 1].map((i) => lerp(lerp(a[i], b[i], x / strips), lerp(d[i], c[i], x / strips), z));
  const top = (x, z, foot = false) => {
    const [u, v] = plan(x, z);
    return P(u, foot ? grade(u, v) - 0.2 : height(u, v), v);
  };
  for (let i = 1; i <= strips; i++) {
    for (let j = 1; j < rows.length; j++) {
      const r = rows[j - 1],
        t = rows[j];
      quad(
        out,
        'earth',
        top(i - 1, r),
        top(i - 1, t),
        top(i, t),
        top(i, r),
        tint(moss, 0.945 + 0.058 * Math.sin(i * 3.48 + j * 3.1)),
      );
    }
    quad(out, 'rubble', top(i - 1, 0, true), top(i - 1, 0), top(i, 0), top(i, 0, true), basalt);
    quad(out, 'rubble', top(i - 1, 1, true), top(i, 1, true), top(i, 1), top(i - 1, 1), basalt);
  }
  quad(out, 'rubble', top(0, 0, true), top(0, 1, true), top(0, 1), top(0, 0), basalt);
  quad(
    out,
    'rubble',
    top(strips, 0, true),
    top(strips, 0),
    top(strips, 1),
    top(strips, 1, true),
    basalt,
  );
  if (level === 0) return;
  const count = [0, 31, 44, 60][level];
  for (const side of [0, 1]) {
    for (let i = 1; i <= count; i++) {
      const seed = 0.5 + 0.5 * Math.sin(i * 6.133 + side * 4.1);
      if (seed < 0.12) continue;
      const [u, v0] = plan((strips * (i - 0.5)) / count, side);
      const r = 0.44 + 0.16 * Math.sin(i * 3.49 + side),
        v = v0 + (side - 0.5) * 0.14;
      const bed = grade(u, v) - 0.15,
        h = 0.25 + 0.44 * seed;
      const n = level === 1 ? 4 : 6;
      const rings = [
        [0, 0.93],
        [0.32, 1],
        [0.84, 0.83],
        [1, 0.62],
      ].map(([f, s], row) =>
        Array.from({ length: n }, (_, j) => {
          const a0 = i * 1.02 - (j * tau) / n,
            bump = 1 + 0.116 * Math.sin(i * 4.2 + j * 2.81);
          return P(
            u + r * s * bump * Math.cos(a0),
            bed + h * f + 0.031 * Math.sin(j * 3.69 + row),
            v + r * s * bump * 0.6 * Math.sin(a0),
          );
        }),
      );
      rockLoft(out, 'rubble', rings, tint(basalt, 0.81 + 0.18 * seed));
    }
  }
  if (level < 2) return;
  const stride = level === 2 ? 1.05 : 0.63;
  let count0 = 0;
  for (let v = -5.9; v < 6.22; v += stride) {
    for (let u = -20.13; u < 20.15; u += stride) {
      count0++;
      const w = 0.5 + 0.5 * Math.sin(count0 * 9.373);
      if (w > (Math.abs(v) > 3.8 ? 0.7 : 0.47)) continue;
      const x = u + stride * 0.24 * Math.cos(count0 * 7.31),
        z = v + stride * 0.24 * Math.sin(count0 * 3.81);
      if (sculptures.some(({ uv: [a, b] }) => Math.hypot(a - x, b - z) < 1.32)) continue;
      const h = height(x, z) - 0.043,
        r = stride * (0.28 + 0.24 * w),
        n = level === 2 ? 5 : 7;
      const ring = Array.from({ length: n }, (_, j) => {
        const a = count0 * 0.54 - (j * tau) / n,
          f = 1 + 0.08 * Math.sin(j * 5.22 + count0);
        return P(x + r * f * Math.cos(a), h, z + r * f * 0.78 * Math.sin(a));
      });
      const center = P(x + r * 0.12, h + r * 0.6, z - r * 0.14);
      for (let j = 0; j < n; j++)
        tri(out, 'rubble', ring[j], ring[(j + 1) % n], center, tint(basalt, 0.88 + 0.2 * w));
    }
  }
}

function scoriaPillar(out, level) {
  const {
    uv: [u, v],
    height,
  } = pillar;
  const y = grade(u, v) - 0.19,
    n = [6, 9, 15, 22][level];
  const profile = [
    [-0.025, 0.31, 0.295, -0.018],
    [0.09, 0.346, 0.31, -0.022],
    [0.29, 0.329, 0.289, -0.024],
    [0.49, 0.321, 0.28, -0.019],
    [0.69, 0.317, 0.265, -0.023],
    [0.835, 0.282, 0.249, -0.008],
    [0.915, 0.224, 0.216, -0.011],
    [0.966, 0.145, 0.174, -0.051],
    [1, 0.079, 0.103, -0.08],
  ];
  const rings = profile.map(([h, r, d, lean], row) =>
    Array.from({ length: n }, (_, j) => {
      const a = Math.PI / 2 - (j * tau) / n,
        chip = level >= 2 ? 0.016 * Math.sin(j * 5.37 + row * 3.88) : 0;
      return P(
        u + (r + chip) * Math.cos(a) + lean,
        y + h * (height + 0.19) + 0.027 * Math.sin(j * 3.11 + row * 2.72),
        v + (d + chip) * Math.sin(a) + 0.075 * h,
      );
    }),
  );
  rockLoft(out, 'scoria', rings, red, (row, j) => {
    const seed = Math.sin(j * 7.82 + row * 4.13);
    return row > 6 && seed > 0.35 ? tint(lichen, 0.9 + 0.1 * seed) : tint(red, 0.88 + 0.14 * seed);
  });
}

// Only present exposed prone forms are authored. Section depth is limited by
// the face-down position and carried over the source terrain at each station.
const body = [
  [-0.5, 0.19, 0.24],
  [-0.42, 0.34, 0.41],
  [-0.28, 0.44, 0.49],
  [-0.11, 0.5, 0.55],
  [0.035, 0.5, 0.57],
  [0.14, 0.34, 0.39],
  [0.215, 0.31, 0.34],
  [0.276, 0.42, 0.47],
  [0.367, 0.43, 0.46],
  [0.445, 0.37, 0.4],
  [0.5, 0.21, 0.27],
];
function fallen(out, form, level, index) {
  const {
    uv: [u, v],
    length,
    width,
    bearing,
  } = form;
  const angle = ((bearing - site.platformBearing) * Math.PI) / 180;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const warp = (x, z) => [u + x * c - z * s, v + x * s + z * c];
  const rows =
    level === 0
      ? [0, 2, 4, 6, 8, 10]
      : level === 1
        ? [0, 1, 3, 4, 5, 6, 8, 9, 10]
        : body.map((_, i) => i);
  const across =
    level < 2 ? [-1, -0.49, 0, 0.49, 1] : [-1, -0.81, -0.5, -0.19, 0, 0.23, 0.54, 0.83, 1];
  const shape = (row, d) => {
    const [long, wide, rise] = body[row];
    const x = d * wide * width + 0.055 * Math.sin(row * 3.2 + index),
      z = long * length;
    const [a, b] = warp(x, z);
    const top = rise * width * (1 - 0.74 * Math.pow(Math.abs(d), 1.83)) - 0.1;
    return P(a, elevation(a, b) + top + 0.055 * Math.sin(row * 4.19 + d * 7.41 + index), b);
  };
  for (let i = 1; i < rows.length; i++) {
    for (let j = 1; j < across.length; j++) {
      const a = rows[i - 1],
        b = rows[i],
        x = across[j - 1],
        z = across[j];
      quad(
        out,
        'tuff',
        shape(a, x),
        shape(b, x),
        shape(b, z),
        shape(a, z),
        tint(tuff, 0.89 + 0.13 * Math.sin(i * 2.51 + j * 3.2 + index)),
      );
    }
  }
  for (const edge of [-1, 1]) {
    for (let j = 1; j < rows.length; j++) {
      const a = shape(rows[j - 1], edge),
        b = shape(rows[j], edge);
      const lowA = a.map((v, i) => (i === 1 ? v - 0.21 : v)),
        lowB = b.map((v, i) => (i === 1 ? v - 0.21 : v));
      quad(out, 'tuff', ...(edge < 0 ? [a, b, lowB, lowA] : [a, lowA, lowB, b]), tint(tuff, 0.82));
    }
  }
  for (const [row, far] of [
    [rows[0], false],
    [rows.at(-1), true],
  ]) {
    for (let j = 1; j < across.length; j++) {
      const a = shape(row, across[j - 1]),
        b = shape(row, across[j]);
      const lowA = a.map((v, i) => (i === 1 ? v - 0.21 : v)),
        lowB = b.map((v, i) => (i === 1 ? v - 0.21 : v));
      quad(out, 'tuff', ...(far ? [a, lowA, lowB, b] : [a, b, lowB, lowA]), tint(tuff, 0.83));
    }
  }
}

function build(out, level) {
  terrace(out, level);
  scoriaPillar(out, level);
  sculptures.forEach((form, i) => {
    fallen(out, form, level, i);
  });
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['earth'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['earth'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['earth'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['earth'] });
export const buildMaster = buildCloseup;
