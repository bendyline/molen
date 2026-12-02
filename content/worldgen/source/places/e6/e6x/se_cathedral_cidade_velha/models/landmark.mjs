import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  basalt: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.99 },
  cut: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.96 },
  mortar: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
};

const { axis, across, grades, segments, bases, steps } = site;
const rubble = rgb('807358'),
  basalt = rgb('534c40'),
  lime = rgb('c0ab83');
const cut = rgb('ba9d6a'),
  cream = rgb('d4bb8f');
const tones = ['4b4840', '594f40', '675c4c', '726753', '8b795f', '998a70'].map(rgb);
const mix = (a, b, t) => a + (b - a) * t;
const tint = (color, factor) => color.map((v) => v * factor);
const world = (u, y, v) => [u * axis[0] + v * across[0], y, u * axis[1] + v * across[1]];
function grade(u, v) {
  const [x, , z] = world(u, 0, v);
  const r = x + 65,
    s = z + 65,
    i = Math.floor(r),
    j = Math.floor(s);
  return mix(
    mix(grades[j][i], grades[j][i + 1], r - i),
    mix(grades[j + 1][i], grades[j + 1][i + 1], r - i),
    s - j,
  );
}
function box(out, slot, u0, u1, y0, y1, v0, v1, color) {
  fbox(
    out,
    slot,
    facade([v1 * across[0], v1 * across[1]], axis),
    u0,
    u1,
    y0,
    y1,
    v0 - v1,
    0,
    color,
    { bottom: true },
  );
}

function ruinWall(out, wall, level, index) {
  const { a, b, thickness, crest, windows = [], plaster = false } = wall;
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz),
    half = thickness / 2;
  const u = dx / length,
    v = dz / length;
  const evaluate = (x, z) => [a[0] + u * x - v * z, a[1] + v * x + u * z];
  const P = (x, y, z) => {
    const [a, b] = evaluate(x, z);
    return world(a, y, b);
  };
  const ground = (x, z = 0) => grade(...evaluate(x, z));
  const top = (x) => {
    const f = x / length;
    const i = Math.max(0, crest.findIndex(([t]) => t > f) - 1);
    const last = f >= 1 - 1e-8 ? crest.length - 2 : i;
    const [a, y0] = crest[last],
      [b, y1] = crest[last + 1];
    const ripple =
      level === 0 ? 0 : 0.049 * Math.sin(x * 7.216 + index * 1.71) + 0.035 * Math.cos(x * 11.27);
    return ground(x) + mix(y0, y1, Math.max(0, Math.min(1, (f - a) / (b - a)))) + ripple;
  };
  const floor = (x) => Math.min(ground(x, -half), ground(x, half)) - 0.18;
  const range = [
    0,
    length,
    ...crest.map(([x]) => x * length),
    ...windows.flatMap(({ range }) => range.map((x) => x * length)),
  ];
  const pace = [10, 3.1, 1.22, 0.67][level];
  for (let x = pace; x < length - 0.105; x += pace) range.push(x);
  const marks = [...new Set(range.map((x) => Math.round(x * 100000) / 100000))].sort(
    (a, b) => a - b,
  );
  const faces = (x0, y0, x1, y1, h0, h1, color) => {
    quad4(out, 'rubble', P(x0, y0, half), P(x1, y1, half), P(x1, h1, half), P(x0, h0, half), color);
    quad4(
      out,
      'rubble',
      P(x1, y1, -half),
      P(x0, y0, -half),
      P(x0, h0, -half),
      P(x1, h1, -half),
      tint(color, 0.955),
    );
  };
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1],
      b = marks[i];
    const f = (a + b) / (2 * length),
      highA = top(a),
      highB = top(b),
      lowA = floor(a),
      lowB = floor(b);
    const window = windows.find(({ range: [p, q] }) => f > p && f < q);
    const c = tint(rubble, 0.964 + 0.018 * Math.sin(index * 2.18 + i * 1.77));
    if (window) {
      const bottom = ground(((window.range[0] + window.range[1]) * length) / 2) + window.base;
      const opening = Math.min(bottom + window.height, highA - 0.17, highB - 0.17);
      faces(a, lowA, b, lowB, bottom, bottom, c);
      faces(a, opening, b, opening, highA, highB, c);
      quad4(
        out,
        'cut',
        P(a, bottom, -half),
        P(a, bottom, half),
        P(b, bottom, half),
        P(b, bottom, -half),
        cut,
      );
      quad4(
        out,
        'cut',
        P(a, opening, half),
        P(a, opening, -half),
        P(b, opening, -half),
        P(b, opening, half),
        tint(cut, 0.76),
      );
      if (Math.abs(a / length - window.range[0]) < 0.00001)
        quad4(
          out,
          'cut',
          P(a, bottom, -half),
          P(a, opening, -half),
          P(a, opening, half),
          P(a, bottom, half),
          cut,
        );
      if (Math.abs(b / length - window.range[1]) < 0.00001)
        quad4(
          out,
          'cut',
          P(b, bottom, half),
          P(b, opening, half),
          P(b, opening, -half),
          P(b, bottom, -half),
          cut,
        );
    } else faces(a, lowA, b, lowB, highA, highB, c);
    quad4(
      out,
      'basalt',
      P(a, highA, -half),
      P(a, highA, half),
      P(b, highB, half),
      P(b, highB, -half),
      tint(basalt, 1.02 + 0.11 * Math.sin(index * 2.71 + i * 4.11)),
    );
  }
  for (const [x, s] of [
    [0, -1],
    [length, 1],
  ]) {
    const a = P(x, floor(x), -half * s),
      b = P(x, floor(x), half * s),
      c = P(x, top(x), half * s),
      d = P(x, top(x), -half * s);
    quad4(out, 'rubble', b, a, d, c, rubble);
    if (level < 2) continue;
    const pace = level === 2 ? 0.58 : 0.36;
    const start = ground(x) + 0.03,
      end = top(x) - 0.08;
    for (let i = 0, y = start; y + pace * 0.57 < end; i++, y += pace) {
      for (let k = 0; k < 2; k++) {
        const z0 = (k - 0.98) * half + half * 0.095 * Math.sin(index + i * 2.01),
          z1 = z0 + half * 0.84;
        const y1 = Math.min(end, y + pace * (0.71 + 0.13 * Math.cos(i * 2.83 + k)));
        const face = x + s * 0.027;
        const pp = [
          P(face, y + 0.039, z0),
          P(face, y, z1),
          P(face, y1, 0.91 * z1),
          P(face, y1 - 0.037, 0.94 * z0),
        ];
        quad4(
          out,
          'basalt',
          ...(s > 0 ? [pp[1], pp[0], pp[3], pp[2]] : pp),
          tones[(i * 3 + k + index) % tones.length],
        );
      }
    }
  }
  if (level < 2) return;

  const course = level === 2 ? 0.57 : 0.33,
    block = level === 2 ? 0.94 : 0.59;
  const vertical = Math.ceil((Math.max(...crest.map(([, h]) => h)) + 0.15) / course);
  for (let row = 0; row < vertical; row++) {
    const offset = (row % 2) * block * 0.46;
    for (let col = 0; col < Math.ceil(length / block); col++) {
      const seed = row * 12.43 + col * 83.38 + index * 7.15;
      const x = block * (col + 0.55) + offset + block * 0.11 * Math.sin(seed * 1.18);
      if (x < block * 0.44 || x > length - block * 0.39) continue;
      const bottom = ground(x) + row * course + 0.018;
      const ceiling = Math.min(top(x - block * 0.34), top(x + block * 0.34));
      const height = Math.min(
        course * (0.67 + 0.17 * Math.cos(seed * 2.78)),
        ceiling - bottom - 0.059,
      );
      if (height < 0.07) continue;
      if (
        windows.some(
          ({ range: [a, b], base, height: h }) =>
            x + block * 0.43 > a * length &&
            x - block * 0.43 < b * length &&
            bottom + height > ground(((a + b) * length) / 2) + base - 0.11 &&
            bottom < ground(((a + b) * length) / 2) + base + h + 0.11,
        )
      )
        continue;
      for (const s of [-1, 1]) {
        const bias =
          Math.sin(x * 0.54 + row * 0.86 + index * 2.85 + s * 0.64) +
          0.55 * Math.sin(x * 0.27 - row * 1.02);
        if (plaster && s > 0 && row > 1 && bias > 0.82) {
          const a = P(x - block * 0.47, bottom - 0.045, half + 0.014),
            b = P(x + block * 0.47, bottom + 0.021, half + 0.014);
          const c = P(x + block * 0.36, bottom + height + 0.036, half + 0.014),
            d = P(x - block * 0.39, bottom + height + 0.006, half + 0.014);
          quad4(out, 'mortar', a, b, c, d, tint(lime, 0.79 + 0.13 * Math.cos(seed * 1.19)));
          continue;
        }
        const rx = block * (0.34 + 0.096 * Math.cos(seed * 0.92)),
          ry = height * (0.38 + 0.08 * Math.sin(seed * 1.47));
        const y = bottom + height * 0.52,
          depth = half + 0.018;
        const n = level === 2 ? 4 : 5;
        const ring = Array.from({ length: n }, (_, i) => {
          const a = ((i + 0.18) * s * 2 * Math.PI) / n,
            rad = 1 + 0.17 * Math.cos(i * 4.91 + seed);
          return P(x + rx * rad * Math.cos(a), y + ry * rad * Math.sin(a), s * depth);
        });
        const center = P(
          x + rx * 0.08 * Math.cos(seed),
          y + 0.019 * Math.sin(seed),
          s * (depth + 0.024 + 0.038 * Math.sin(seed * 1.05) ** 2),
        );
        const color = tones[(row * 7 + col * 3 + index * 11 + (s === -1 ? 0 : 2)) % tones.length];
        for (let i = 0; i < n; i++)
          tri(
            out,
            'basalt',
            ring[i],
            ring[(i + 1) % n],
            center,
            tint(color, 0.915 + 0.079 * Math.sin(i * 4.81 + seed)),
          );
      }
    }
  }
}

function base(out, item, level, index) {
  const { u, v, w, d, h } = item;
  const y = grade(u, v) - 0.11;
  const layers =
    level === 0
      ? [[-0.05, h, w, d]]
      : [
          [-0.04, h * 0.23, w, d],
          [h * 0.19, h * 0.42, w * 0.86, d * 0.88],
          [h * 0.39, h * 0.68, w * 0.71, d * 0.7],
          [h * 0.64, h, w * 0.61, d * 0.61],
        ];
  for (const [j, [a, b, p, q]] of layers.entries())
    box(
      out,
      'cut',
      u - p / 2,
      u + p / 2,
      y + a,
      y + b,
      v - q / 2,
      v + q / 2,
      tint(j % 2 === 0 ? cut : cream, 0.89 + 0.077 * Math.sin(index * 3.42 + j * 4)),
    );
}

function stepRun(out, info, level) {
  const { u0, u1, v0, v1, count } = info;
  const n = level === 0 ? Math.min(count, 3) : count;
  const run = (u1 - u0) / n,
    range = (v0 + v1) / 2;
  const floor = grade(u0, range);
  const crest = grade(u1, range) + 0.24;
  for (let i = 0; i < n; i++) {
    const a = u0 + i * run,
      b = u0 + (i + 1) * run;
    const bottom = Math.min(grade(a, range) - 0.15, floor - 0.13),
      top = mix(floor + 0.1, crest, (i + 1) / n);
    box(
      out,
      'cut',
      a - 0.035,
      b,
      bottom,
      Math.max(top, bottom + 0.14),
      v0,
      v1,
      tint(cream, 0.91 + 0.063 * Math.sin(i * 3.27)),
    );
    if (level > 1)
      box(out, 'cut', a - 0.045, a + 0.06, top - 0.057, top + 0.011, v0 + 0.04, v1 - 0.05, cut);
  }
}

function build(out, level) {
  segments.forEach((wall, i) => {
    ruinWall(out, wall, level, i);
  });
  bases.forEach((item, i) => {
    if (level > 0 || item.h > 0.4) base(out, item, level, i);
  });
  steps.forEach((item) => {
    stepRun(out, item, level);
  });
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
