import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  bed: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  masonry: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.97 },
  tuff: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  scoria: { slot: 'roof', graph: 'stone_basalt_raw', roughness: 0.99 },
};

const { axis, front, core, frontEdge, wings, figures, caps, grades } = site;
const earth = rgb('82775a');
const masonry = rgb('655a49');
const basalt = rgb('4f4c46');
const scoria = rgb('8e4638');
const tuffs = ['857655', '655d4d', '80765c', '6d6250', '85775b', '736751', '817457', '6d6451'].map(
  rgb,
);
const tau = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const tone = (color, ratio) => color.map((channel) => channel * ratio);
const local = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const sample = (u, v) => {
  const x = u + 68,
    z = v + 36,
    i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(grades[j][i], grades[j][i + 1], x - i),
    mix(grades[j + 1][i], grades[j + 1][i + 1], x - i),
    z - j,
  );
};
const quad = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
};

function loft(out, slot, rings, color, seed) {
  const n = rings[0].length;
  for (let row = 1; row < rings.length; row++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad(
        out,
        slot,
        rings[row - 1][i],
        rings[row - 1][j],
        rings[row][j],
        rings[row][i],
        tone(color, 0.91 + 0.098 * Math.sin(seed + i * 4.3 + row * 2.18)),
      );
    }
  }
  const edge = rings.at(-1);
  const center = edge[0].map(
    (_, component) => edge.reduce((sum, point) => sum + point[component], 0) / n,
  );
  for (let i = 0; i < n; i++)
    tri(
      out,
      slot,
      center,
      edge[i],
      edge[(i + 1) % n],
      tone(color, 0.94 + 0.08 * Math.cos(i * 2.51 + seed)),
    );
}

function stone(out, slot, u, v, base, radius, depth, height, detail, seed, color) {
  const columns = [4, 5, 6, 7][detail];
  const profile =
    detail < 2
      ? [
          [-0.08, 0.84],
          [0.44, 1],
          [1, 0.52],
        ]
      : [
          [-0.08, 0.81],
          [0.28, 1],
          [0.71, 0.88],
          [1, 0.45],
        ];
  const rings = profile.map(([y, taper], row) =>
    Array.from({ length: columns }, (_, col) => {
      const theta = (col * tau) / columns + seed;
      const rough = 1 + 0.17 * Math.sin(col * 2.52 + seed + row * 1.08);
      return local(
        u + Math.cos(theta) * radius * rough * taper + y * radius * 0.11,
        base + height * y + 0.057 * height * Math.sin(col * 4.7 + seed),
        v + Math.sin(theta) * depth * rough * taper,
      );
    }),
  );
  loft(out, slot, rings, color, seed);
}

function wallCrest(u, v, depth, fraction) {
  const main = Math.max(0, 1 - Math.abs(fraction - 0.49) * 1.95);
  const rear = (0.56 + 0.75 * main) * Math.min(1, depth * 0.6);
  return sample(u, v) + rear + 0.047 * Math.sin(u * 1.43);
}

function platform(out, level) {
  const resolution = [1, 2, 4, 7][level];
  const sectors = (core.length - 1) * resolution;
  const around = (row, t) => {
    const i = Math.min(row.length - 2, Math.floor(t));
    return row[i].map((n, j) => mix(n, row[i + 1][j], t - i));
  };
  const edge = (section, depth) => {
    const t = section / resolution;
    const a = around(core, t),
      b = around(frontEdge, t);
    const [u, v] = a.map((n, i) => mix(n, b[i], depth));
    return [u, v + (level ? 0.27 * Math.sin(t * 15.1) * depth * depth : 0)];
  };
  const deck = (section, depth, foot = false) => {
    const [u, v] = edge(section, depth);
    const ground = sample(u, v);
    if (foot) return local(u, ground - 0.22, v);
    const rear = wallCrest(
      ...edge(section, 0),
      Math.hypot(...edge(section, 0).map((n, i) => n - edge(section, 1)[i])),
      section / sectors,
    );
    return local(u, mix(rear, ground + 0.032, depth) + 0.11 * Math.sin(depth * Math.PI), v);
  };
  const depthSteps = [0, 0.21, 0.52, 0.76, 1];
  for (let i = 1; i <= sectors; i++) {
    for (let j = 1; j < depthSteps.length; j++) {
      const a = depthSteps[j - 1],
        b = depthSteps[j];
      quad(
        out,
        j === 1 ? 'masonry' : 'bed',
        deck(i - 1, a),
        deck(i, a),
        deck(i, b),
        deck(i - 1, b),
        tone(j === 1 ? masonry : earth, 0.91 + 0.1 * Math.sin(i * 4.49 + j * 2.51)),
      );
    }
    quad(out, 'basalt', deck(i - 1, 0, true), deck(i, 0, true), deck(i, 0), deck(i - 1, 0), basalt);
    quad(
      out,
      'masonry',
      deck(i, 1, true),
      deck(i - 1, 1, true),
      deck(i - 1, 1),
      deck(i, 1),
      masonry,
    );
  }
  quad(out, 'masonry', deck(0, 1, true), deck(0, 0, true), deck(0, 0), deck(0, 1), masonry);
  quad(
    out,
    'masonry',
    deck(sectors, 0, true),
    deck(sectors, 1, true),
    deck(sectors, 1),
    deck(sectors, 0),
    masonry,
  );
  if (!level) return;
  const count = [0, 40, 69, 92][level];
  for (let i = 1; i < count; i++) {
    const section = ((i + 0.18 * Math.sin(i * 2.98)) * sectors) / count;
    const [u, v] = edge(section, 0);
    const radius = (sectors / count / resolution) * 4.39;
    const height = deck(section, 0)[1] - sample(u, v) + 0.16;
    const columns = level === 1 ? 1 : 2;
    for (let row = 0; row < columns; row++) {
      const h = height / columns;
      stone(
        out,
        'basalt',
        u + (row - 0.5) * radius * 0.56,
        v - 0.12 + row * 0.18,
        sample(u, v) - 0.21 + row * h,
        radius * (1.03 + 0.15 * Math.sin(i * 3.82 + row)),
        0.44,
        h * 1.22,
        level - 1,
        i * 1.32 + row * 5,
        tone(basalt, 0.91 + 0.13 * Math.sin(i * 3.99 + row * 2.17)),
      );
    }
  }
  const speckCount = [0, 31, 118, 268][level];
  for (let i = 1; i <= speckCount; i++) {
    const section = sectors * (0.025 + 0.95 * ((i * 0.618033989) % 1));
    const d = ((i * 0.732050808) % 1) * 0.91 + 0.07;
    const [u, v] = edge(section, d);
    if (figures.some(({ uv: [a, b] }) => Math.hypot(a - u, b - v) < 1.25)) continue;
    const r = 0.16 + 0.26 * (0.5 + 0.5 * Math.sin(i * 5.93));
    stone(out, 'masonry', u, v, deck(section, d)[1] - 0.08, r, r * 0.87, r * 0.49, 0, i, masonry);
  }
  if (level < 2) return;
  const apronCount = level === 2 ? 95 : 174;
  for (let i = 0; i < apronCount; i++) {
    const section = ((i + 0.5) * sectors) / apronCount;
    const [u0, v0] = edge(section, 1);
    const wave = 0.5 + 0.5 * Math.sin(i * 2.8902);
    const u = u0 + 0.18 * Math.cos(i * 4.1),
      v = v0 + 2.55 * wave;
    const r = 0.14 + 0.33 * ((i * 0.61803) % 1);
    stone(
      out,
      'masonry',
      u,
      v,
      sample(u, v) - 0.03,
      r,
      r * 0.73,
      r * 0.59,
      0,
      i * 4.32,
      tone(masonry, 0.83 + 0.15 * wave),
    );
  }
}

function brokenApron(out, ring, level, variant) {
  const center = [0, 1].map((i) => ring.reduce((sum, point) => sum + point[i], 0) / ring.length);
  const base = local(center[0], sample(...center) + 0.44, center[1]);
  const area = ring.reduce((sum, [u, v], i) => {
    const [b, c] = ring[(i + 1) % ring.length];
    return sum + u * c - b * v;
  }, 0);
  const order = area > 0 ? ring : [...ring].reverse();
  for (let i = 0; i < order.length; i++) {
    const [a, b] = order[i],
      [u, v] = order[(i + 1) % order.length];
    tri(
      out,
      'masonry',
      base,
      local(a, sample(a, b) + 0.04, b),
      local(u, sample(u, v) + 0.04, v),
      masonry,
    );
  }
  const count = [0, 22, 76, 156][level];
  for (let i = 1; i <= count; i++) {
    const a = ring[i % ring.length],
      b = ring[(i + 1) % ring.length];
    const u0 = (i * 0.561552813) % 1,
      v0 = Math.sqrt((i * 0.618033989) % 1);
    const [u, v] = [0, 1].map((j) => mix(center[j], mix(a[j], b[j], u0), v0));
    const r = 0.21 + 0.48 * ((i * 0.41421) % 1);
    stone(
      out,
      'masonry',
      u,
      v,
      sample(u, v) + 0.35 * (1 - v0),
      r,
      0.71 * r,
      r * 0.73,
      level >= 3 ? 1 : 0,
      i * 1.83 + variant,
      tone(masonry, 0.87 + 0.13 * Math.sin(i * 4.13 + variant)),
    );
  }
}

const body = [
  [-0.5, 0.37, 0.42],
  [-0.43, 0.48, 0.62],
  [-0.32, 0.5, 0.81],
  [-0.17, 0.47, 0.94],
  [-0.05, 0.44, 1],
  [0.07, 0.31, 0.84],
  [0.165, 0.29, 0.65],
  [0.23, 0.41, 0.64],
  [0.34, 0.44, 0.48],
  [0.45, 0.37, 0.39],
  [0.51, 0.22, 0.23],
];

function recliningMoai(out, form, level, index) {
  const {
    uv: [u, v],
    length,
    width,
    rise,
    skew,
  } = form;
  const [s, c] = [Math.sin(skew), Math.cos(skew)];
  const rows =
    level === 0
      ? [0, 2, 4, 6, 8, 10]
      : level === 1
        ? [0, 2, 3, 4, 5, 6, 8, 10]
        : body.map((_, i) => i);
  const across =
    level === 0
      ? [-1, 0, 1]
      : level === 1
        ? [-1, -0.54, 0, 0.51, 1]
        : [-1, -0.82, -0.55, -0.23, 0.02, 0.26, 0.55, 0.83, 1];
  const base = (row, t, buried = false) => {
    const [long, wide, h] = body[row];
    const blunt = index >= 6 && row < 7 ? 1.15 : 1;
    const x = t * wide * width * blunt + 0.103 * Math.sin(row * 1.52 + index);
    const z = long * length;
    const a = u + x * c + z * s,
      b = v - x * s + z * c;
    const lift = (0.23 + 0.5 * (1 - row / (body.length - 1))) * (1 + 0.12 * Math.cos(index * 3.76));
    const cleft = row === 5 && (index === 3 || index === 6) ? 0.14 : 0;
    const y = buried
      ? -0.11
      : lift +
        h * rise * (1 - 0.61 * Math.pow(Math.abs(t), 2.8)) -
        cleft +
        0.08 * Math.sin(index + row * 4.11 + t * 2.1);
    return local(a, sample(a, b) + y, b);
  };
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    for (let j = 1; j < across.length; j++) {
      const c0 = across[j - 1],
        d0 = across[j];
      quad(
        out,
        'tuff',
        base(a, c0),
        base(a, d0),
        base(b, d0),
        base(b, c0),
        tone(tuffs[index], 0.92 + 0.11 * Math.sin(i * 2.87 + j * 4.32 + index * 1.84)),
      );
    }
    quad(
      out,
      'tuff',
      base(a, -1, true),
      base(a, -1),
      base(b, -1),
      base(b, -1, true),
      tone(tuffs[index], 0.8),
    );
    quad(
      out,
      'tuff',
      base(b, 1, true),
      base(b, 1),
      base(a, 1),
      base(a, 1, true),
      tone(tuffs[index], 0.83),
    );
  }
  for (let i = 1; i < across.length; i++) {
    const a = across[i - 1],
      b = across[i];
    quad(
      out,
      'tuff',
      base(0, a, true),
      base(0, b, true),
      base(0, b),
      base(0, a),
      tone(tuffs[index], 0.86),
    );
    const end = rows.at(-1);
    quad(
      out,
      'tuff',
      base(end, b, true),
      base(end, a, true),
      base(end, a),
      base(end, b),
      tone(tuffs[index], 0.87),
    );
  }
}

function pukao(out, fragment, level, index) {
  const {
    uv: [u, v],
    width,
    depth,
    height,
    type,
  } = fragment;
  const n = [6, 11, 16, 23][level];
  const profile =
    type === 'upright'
      ? [
          [0, 0.9],
          [0.24, 1],
          [0.72, 0.94],
          [0.91, 0.86],
          [1, 0.76],
        ]
      : [
          [0, 0.87],
          [0.25, 1],
          [0.69, 0.91],
          [1, 0.62],
        ];
  const ground = sample(u, v) - 0.11;
  const rings = profile.map(([f, radius], row) =>
    Array.from({ length: n }, (_, i) => {
      const angle = (i * tau) / n + index * 3.71;
      const irregular = radius * (1 + 0.12 * Math.sin(i * 3.77 + row * 2.4));
      const chip = f > 0.7 ? 0.21 * Math.max(0, Math.cos(angle * 2 + index)) : 0;
      return local(
        u + Math.cos(angle) * width * irregular + f * 0.12,
        ground + (f - chip) * height,
        v + Math.sin(angle) * depth * irregular - f * 0.08,
      );
    }),
  );
  loft(out, 'scoria', rings, tone(scoria, 1 - index * 0.082), 1.43 + index * 8.13);
}

function build(out, level) {
  platform(out, level);
  wings.forEach((ring, i) => {
    brokenApron(out, ring, level, i);
  });
  figures.forEach((form, i) => {
    recliningMoai(out, form, level, i);
  });
  caps.forEach((fragment, i) => {
    pukao(out, fragment, level, i);
  });
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
