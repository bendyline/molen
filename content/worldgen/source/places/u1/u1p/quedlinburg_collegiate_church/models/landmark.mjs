import {
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.62 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.9 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.73, metallic: 0.27 },
};

const stone = rgb('b1a086');
const light = rgb('b8a88d');
const foot = rgb('8e8677');
const terra = rgb('9f5d42');
const lead = rgb('555e5d');
const dark = rgb('3c474c');
const door = rgb('574739');
const bronze = rgb('73664e');
const { east, south } = site.axes;
const at = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = ([x, z]) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const mix = (a, b, t) => a + (b - a) * t;
const mul = (color, value) => color.map((c) => Math.min(0.98, c * value));
const variance = (i, j = 0) => 0.91 + ((i * 23 + j * 17 + 403) % 18) / 100;
const rise = (u, y, width, height, type = 'round', field = 'glass') => ({
  u,
  y,
  width,
  height,
  type,
  field,
});
const face = (out, slot, f, l, r, y0, y1, d, col) =>
  quad4(out, slot, f.P(l, y0, d), f.P(r, y0, d), f.P(r, y1, d), f.P(l, y1, d), col);
function rectangles(x0, x1, z0, z1) {
  return [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
}

function frames(ring) {
  const r = outwardRing(ring).map(xz);
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
}

function flat(out, f, l, r, lo, hi, seed) {
  if (hi - lo < 0.0005 || r - l < 0.0005) return;
  face(out, 'ashlar', f, l, r, lo, hi, 0, mul(stone, variance(seed)));
}

function archOutline(o, level) {
  const half = o.width / 2;
  const headRise = o.type === 'point' ? 1.48 * half : half;
  return {
    spring: o.y + o.height - headRise,
    path:
      o.type === 'point'
        ? pointedArch(half, headRise, level === 3 ? 5 : 2)
        : roundArch(half, level === 3 ? 10 : 4),
  };
}

function stoneArch(out, f, u, spring, path, depth, thick, seed) {
  const s = 1 + thick / Math.abs(path[0][0]);
  const pt = ([a, b], scale, z) => f.P(u + a * scale, spring + b * scale, z);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    quad4(
      out,
      'carved',
      pt(a, 1, depth),
      pt(b, 1, depth),
      pt(b, s, depth + 0.045),
      pt(a, s, depth + 0.045),
      mul(light, variance(seed, i)),
    );
  }
}

function cutout(out, f, o, level, seed) {
  const { u, y, width, height, field } = o;
  const l = u - width / 2,
    r = u + width / 2;
  const { spring, path } = archOutline(o, level);
  const deep = field === 'wood' ? 0.75 : 0.34;
  const col = field === 'wood' ? door : field === 'glass' ? dark : mul(stone, 0.64);
  const paint = ([x, a], d) => f.P(u + x, spring + a, d);
  fan(
    out,
    field,
    [f.P(l, y, -deep), f.P(r, y, -deep), ...path.toReversed().map((p) => paint(p, -deep))],
    col,
  );
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    quad4(
      out,
      'ashlar',
      paint(a, 0),
      paint(b, 0),
      f.P(u + b[0], y + height + 0.021),
      f.P(u + a[0], y + height + 0.021),
      mul(stone, variance(seed, i)),
    );
    quad4(out, 'carved', paint(a, -deep), paint(b, -deep), paint(b, 0), paint(a, 0), foot);
  }
  quad4(out, 'carved', f.P(l, y), f.P(l, y, -deep), f.P(l, spring, -deep), f.P(l, spring), foot);
  quad4(out, 'carved', f.P(r, y, -deep), f.P(r, y), f.P(r, spring), f.P(r, spring, -deep), foot);
  quad4(out, 'carved', f.P(l, y), f.P(r, y), f.P(r, y, -deep), f.P(l, y, -deep), light);
  if (level < 2) return;
  const thick = field === 'wood' ? 0.28 : 0.15;
  stoneArch(out, f, u, spring, path, 0.07, thick, seed);
  if (field === 'wood') {
    stoneArch(
      out,
      f,
      u,
      spring,
      path.map(([a, b]) => [a * 1.1, b * 1.1]),
      0.17,
      0.18,
      seed + 3,
    );
    stoneArch(
      out,
      f,
      u,
      spring,
      path.map(([a, b]) => [a * 1.23, b * 1.23]),
      0.27,
      0.15,
      seed + 5,
    );
  }
  if (level === 3) {
    for (const k of [l - thick, r]) {
      fbox(out, 'carved', f, k, k + thick, y - 0.04, spring, -0.04, 0.11, light);
    }
    if (field === 'glass' && width > 1.08) {
      face(out, 'bronze', f, u - 0.045, u + 0.045, y + 0.12, spring + 0.15, -deep + 0.02, foot);
      for (const a of [0.25, 0.54, 0.8]) {
        const h = mix(y, spring, a);
        face(out, 'bronze', f, l + 0.05, r - 0.05, h, h + 0.037, -deep + 0.02, foot);
      }
    }
    if (field === 'wood') {
      fbox(
        out,
        'wood',
        f,
        u - 0.026,
        u + 0.026,
        y + 0.03,
        spring + 0.1,
        -deep,
        -deep + 0.027,
        foot,
      );
      for (const i of [-1, 1]) {
        const handle = u + 0.2 * i;
        fbox(
          out,
          'bronze',
          f,
          handle - 0.045,
          handle + 0.045,
          y + 1.1,
          y + 1.22,
          -deep,
          -deep + 0.09,
          bronze,
        );
      }
    }
  }
}

function wall(out, f, lo, hi, holes, level, seed) {
  if (level < 2) {
    flat(out, f, 0, f.length, lo, hi, seed);
    for (const o of holes) {
      const { spring, path } = archOutline(o, level);
      const d = 0.041;
      fan(
        out,
        o.field,
        [
          f.P(o.u - o.width / 2, o.y, d),
          f.P(o.u + o.width / 2, o.y, d),
          ...path.toReversed().map(([u, y]) => f.P(o.u + u, spring + y, d)),
        ],
        o.field === 'wood' ? door : o.field === 'glass' ? dark : mul(stone, 0.64),
      );
    }
    return;
  }
  const cuts = [
    ...new Set([0, f.length, ...holes.flatMap(({ u, width }) => [u - width / 2, u + width / 2])]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i];
    let bottom = lo;
    const apertures = holes
      .filter((h) => h.u - h.width / 2 < b - 0.002 && h.u + h.width / 2 > a + 0.002)
      .sort((a, b) => a.y - b.y);
    for (const o of apertures) {
      flat(out, f, a, b, bottom, o.y, seed);
      bottom = o.y + o.height + 0.021;
    }
    flat(out, f, a, b, bottom, hi, seed);
  }
  for (const o of holes) cutout(out, f, o, level, seed);
}

function band(out, f, y, h, d, level, color = light, l = 0, r = f.length) {
  if (level < 2) face(out, 'carved', f, l, r, y, y + h, Math.min(d, 0.055), color);
  else fbox(out, 'carved', f, l, r, y, y + h, -0.027, d, color);
}

function stoneBase(out, ring, hi, level, seed) {
  frames(ring).forEach((f, i) => {
    face(out, 'ashlar', f, 0, f.length, -3.63, hi, 0, mul(foot, variance(seed, i)));
    if (level > 0) band(out, f, hi - 0.18, 0.18, 0.14, level, foot);
  });
}

function top(out, slot, a, b, c, col) {
  const cross = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  if (cross < 0) tri(out, slot, a, b, c, col);
  else tri(out, slot, a, c, b, col);
}

function roofFace(out, slot, a, b, c, d, col) {
  top(out, slot, a, b, c, col);
  top(out, slot, a, c, d, col);
}

function gable(out, f, y, h, level) {
  const m = f.length / 2;
  tri(out, 'ashlar', f.P(0, y), f.P(f.length, y), f.P(m, y + h), light);
  if (level < 1) return;
  for (const [l, r, lo, hi] of [
    [0, m, y, y + h],
    [m, f.length, y + h, y],
  ]) {
    quad4(
      out,
      'carved',
      f.P(l, lo - 0.24, 0.13),
      f.P(r, hi - 0.24, 0.13),
      f.P(r, hi, 0.16),
      f.P(l, lo, 0.16),
      light,
    );
  }
}

function pitchedRoof(out, box, eave, peak, transverse, level) {
  const [x0, x1, z0, z1] = box;
  const [a, b, c, d] = [
    [x0 - 0.35, z0 - 0.38],
    [x0 - 0.35, z1 + 0.38],
    [x1 + 0.35, z1 + 0.38],
    [x1 + 0.35, z0 - 0.38],
  ];
  const p = ([x, z]) => at(x, eave, z);
  if (transverse) {
    const middle = (x0 + x1) / 2;
    const t = at(middle, peak, z0 - 0.38),
      q = at(middle, peak, z1 + 0.38);
    roofFace(out, 'tile', p(a), p(b), q, t, mul(terra, 1.05));
    roofFace(out, 'tile', p(c), p(d), t, q, terra);
  } else {
    const middle = (z0 + z1) / 2;
    const t = at(x0 - 0.35, peak, middle),
      q = at(x1 + 0.35, peak, middle);
    roofFace(out, 'tile', p(d), p(a), t, q, mul(terra, 1.05));
    roofFace(out, 'tile', p(b), p(c), q, t, terra);
  }
  const faces = frames(rectangles(...box));
  for (const i of transverse ? [1, 3] : [0, 2]) gable(out, faces[i], eave, peak - eave, level);
  const span = transverse ? x1 - x0 : z1 - z0;
  const overhang = transverse ? 0.35 : 0.38;
  const enclosure = eave + ((peak - eave) * overhang) / (span / 2 + overhang) + 0.008;
  for (const i of transverse ? [0, 2] : [1, 3]) {
    const f = faces[i];
    face(out, 'ashlar', f, 0, f.length, eave, enclosure, 0, stone);
  }
}

function bounds(ring) {
  const x = ring.map((p) => p[0]),
    z = ring.map((p) => p[1]);
  return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)];
}

function walls(out, ring, top, level, holes, seed, bottom = -0.09) {
  if (bottom < 0.2) stoneBase(out, ring, bottom, level, seed);
  for (const [i, f] of frames(ring).entries()) {
    wall(out, f, bottom, top, level === 0 ? [] : holes(f, i), level, seed + i);
  }
}

function steppedPier(out, f, u, y, h, w, depth, level) {
  const l = u - w / 2,
    r = u + w / 2;
  fbox(out, 'ashlar', f, l, r, y, y + h * 0.42, -0.055, depth, stone);
  fbox(
    out,
    'ashlar',
    f,
    l + 0.055,
    r - 0.055,
    y + h * 0.42,
    y + h * 0.72,
    -0.055,
    depth * 0.79,
    stone,
  );
  fbox(
    out,
    'ashlar',
    f,
    l + 0.085,
    r - 0.085,
    y + h * 0.72,
    y + h - 0.22,
    -0.055,
    depth * 0.61,
    stone,
  );
  tri(
    out,
    'carved',
    f.P(l + 0.085, y + h - 0.22, depth * 0.61),
    f.P(r - 0.085, y + h - 0.22, depth * 0.61),
    f.P(u, y + h + 0.02, depth * 0.58),
    light,
  );
  if (level >= 3)
    for (const t of [0.42, 0.72, 1])
      band(
        out,
        f,
        y + h * t - 0.19,
        0.15,
        depth * (1 - (t - 0.35) * 0.65),
        level,
        light,
        l - 0.075,
        r + 0.075,
      );
}

function arcade(out, f, y, wGap, r, l, level, seed) {
  if (level < 2) return;
  const count = Math.max(1, Math.round((r - l) / wGap));
  const width = (r - l) / count;
  for (let j = 0; j < count; j++) {
    const u = l + (j + 0.5) * width,
      radius = width * 0.31;
    const spring = y - 0.11;
    const path = roundArch(radius, level === 3 ? 7 : 4);
    stoneArch(out, f, u, spring, path, 0.071, 0.071, seed + j);
    face(
      out,
      'carved',
      f,
      u - radius - 0.059,
      u - radius + 0.014,
      y - 0.42,
      spring,
      0.075,
      mul(light, variance(seed, j)),
    );
    face(
      out,
      'carved',
      f,
      u + radius - 0.012,
      u + radius + 0.053,
      y - 0.42,
      spring,
      0.075,
      mul(light, variance(seed, j)),
    );
  }
}

function pointTracery(out, f, u, y, w, h, level) {
  if (level < 2) return;
  const spread = w * 0.3,
    spring = y + h - w * 0.74;
  for (const s of [-1, 1]) {
    const x = u + s * spread;
    face(out, 'carved', f, x - 0.029, x + 0.029, y + 0.07, spring - 0.17, -0.312, light);
    const head = pointedArch(spread * 0.82, spread * 0.92, level === 3 ? 4 : 2);
    for (let j = 1; j < head.length; j++) {
      const [a, b] = head[j - 1],
        [c, d] = head[j];
      quad4(
        out,
        'carved',
        f.P(x + a, spring + b - 0.31, -0.308),
        f.P(x + c, spring + d - 0.31, -0.308),
        f.P(x + c, spring + d - 0.25, -0.308),
        f.P(x + a, spring + b - 0.25, -0.308),
        light,
      );
    }
  }
  if (level < 3) return;
  for (let i = 0; i < 10; i++) {
    const p = (j, r) =>
      f.P(
        u + r * Math.cos((j * Math.PI) / 5),
        spring + 0.47 + r * Math.sin((j * Math.PI) / 5),
        -0.297,
      );
    quad4(out, 'carved', p(i, 0.27), p(i + 1, 0.27), p(i + 1, 0.22), p(i, 0.22), light);
  }
}

function oculus(out, f, u, y, r, level) {
  const n = level >= 3 ? 18 : 12;
  const pt = (i, R, d) =>
    f.P(u + R * Math.cos((i * Math.PI * 2) / n), y + R * Math.sin((i * Math.PI * 2) / n), d);
  fan(
    out,
    'carved',
    Array.from({ length: n }, (_, i) => pt(i, r + 0.15, 0.034)),
    light,
  );
  fan(
    out,
    'glass',
    Array.from({ length: n }, (_, i) => pt(i, r, 0.069)),
    dark,
  );
  if (level >= 2) {
    for (let i = 0; i < n; i += 3)
      tri(out, 'carved', pt(i, 0, 0.086), pt(i - 0.11, r, 0.086), pt(i + 0.11, r, 0.086), light);
  }
}

function upperTower(out, part, level, north) {
  const r = outwardRing(part.ring);
  const eave = 39.88;
  walls(
    out,
    r,
    eave,
    level,
    (f) => {
      const u = f.length / 2;
      const holes = [rise(u, 26.12, 1.34, 3.19)];
      for (const s of [-1, 1]) holes.push(rise(u + s * 0.805, 32.36, 1.16, 4.01));
      if (level >= 2) holes.push(rise(u, 15.21, 0.76, 2.72));
      return holes;
    },
    north ? 37 : 39,
  );
  for (const [i, f] of frames(r).entries()) {
    for (const y of level === 0
      ? [18.1, 30.83, 39.57]
      : [11.13, 18.1, 23.41, 30.83, 37.46, 39.57]) {
      band(out, f, y, y > 38 ? 0.3 : 0.19, y > 38 ? 0.23 : 0.14, level, light);
    }
    if (level >= 2) {
      for (const u of [f.length * 0.09, f.length * 0.91]) {
        fbox(out, 'ashlar', f, u - 0.17, u + 0.17, 30.9, 39.32, -0.04, 0.14, mul(stone, 1.06));
      }
      arcade(out, f, 38.81, 0.58, f.length - 0.27, 0.27, level, i);
      const arched = roundArch(1.6, level === 3 ? 10 : 6);
      stoneArch(out, f, f.length / 2, 35.14, arched, 0.107, 0.108, i + 12);
      if (level === 3) {
        for (let j = 0; j < 8; j++) {
          const u = (f.length * (j + 0.5)) / 8;
          band(out, f, 39.28, 0.16, 0.24, level, foot, u - 0.104, u + 0.104);
        }
      }
    }
  }
  const [x0, x1, z0, z1] = bounds(r);
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2;
  const eaves = r.map((p) => [x + (p[0] - x) * 1.083, z + (p[1] - z) * 1.08]);
  const apex = at(x, north ? 47.06 : 47.11, z);
  for (let j = 0; j < eaves.length; j++) {
    const [u, v] = eaves[j],
      [a, b] = eaves[(j + 1) % eaves.length];
    top(
      out,
      'tile',
      at(u, eave - 0.017, v),
      at(a, eave - 0.017, b),
      apex,
      mul(terra, variance(7, j)),
    );
  }
  const f = wallFace(xz([x - 1, z]), xz([x + 1, z]));
  if (level > 0) {
    fbox(out, 'bronze', f, 0.97, 1.03, 47.01, 48, -0.035, 0.035, bronze);
    fbox(out, 'bronze', f, 0.73, 1.27, 47.63, 47.685, -0.027, 0.027, bronze);
    if (level >= 2) fbox(out, 'bronze', f, 0.918, 1.082, 47.21, 47.43, -0.075, 0.075, bronze);
  } else face(out, 'bronze', f, 0.975, 1.025, 47.02, 48, 0, bronze);
}

function westwork(out, level) {
  const { westwork, westExtension, northTower, southTower } = site.structures;
  upperTower(out, northTower, level, true);
  upperTower(out, southTower, level, false);
  const bridge = bounds(westwork.ring),
    r = rectangles(...bridge);
  walls(
    out,
    r,
    28.65,
    level,
    (f, i) => {
      const u = f.length / 2;
      return i === 0 || i === 2 ? [-1, 1].map((s) => rise(u + s * 2.14, 20.71, 2.68, 6.34)) : [];
    },
    33,
  );
  pitchedRoof(out, bridge, 28.65, 34, true, level);
  for (const [i, f] of frames(r).entries()) {
    band(out, f, 20.02, 0.22, 0.143, level);
    band(out, f, 28.37, 0.28, 0.21, level);
    arcade(out, f, 28.0, 0.75, f.length - 0.38, 0.38, level, i);
  }
  const vault = bounds(westExtension.ring),
    ext = rectangles(...vault);
  walls(
    out,
    ext,
    15.64,
    level,
    (f, i) => {
      const u = f.length / 2;
      return i === 0
        ? [rise(u, -0.075, 2.41, 5.44, 'round', 'wood'), rise(u, 8.26, 1.67, 3.66)]
        : i === 1 || i === 3
          ? [rise(u, 7.62, 1.37, 3.06)]
          : [];
    },
    61,
  );
  pitchedRoof(out, vault, 15.64, 22.0, false, level);
  if (level >= 2) {
    const f = frames(ext)[0],
      u = f.length / 2;
    for (const x of [u - 1.45, u + 1.45]) steppedPier(out, f, x, -0.1, 4.7, 0.31, 0.24, level);
    for (let i = 0; i < 3; i++)
      fbox(
        out,
        'carved',
        f,
        u - 1.76,
        u + 1.76,
        -1.67,
        mix(-0.98, -0.04, (i + 1) / 3),
        0.48 * (2 - i),
        0.48 * (3 - i),
        foot,
      );
  }
}

function naveAndTransept(out, level) {
  const { nave, transept, aisles } = site.structures;
  const body = bounds(nave.ring),
    r = rectangles(...body);
  walls(
    out,
    r,
    20.28,
    level,
    (f, i) => {
      if (i % 2 === 0) return [];
      return [0.13, 0.29, 0.45, 0.61, 0.77, 0.89].map((q) => rise(q * f.length, 14.9, 1.36, 3.88));
    },
    19,
  );
  pitchedRoof(out, body, 20.28, 28.0, false, level);
  for (const [i, f] of frames(r).entries()) {
    if (i % 2 === 0) continue;
    band(out, f, 19.98, 0.31, 0.22, level);
    arcade(out, f, 19.7, 0.81, f.length - 0.47, 0.47, level, i);
    if (level >= 2) {
      const count = 5;
      for (let j = 1; j <= count; j++) {
        const u = 0.33 + ((f.length - 0.66) * j) / (count + 1);
        fbox(out, 'ashlar', f, u - 0.081, u + 0.081, 14.55, 20.03, -0.038, 0.111, mul(stone, 1.07));
      }
    }
  }
  const tr = bounds(transept.ring),
    rr = rectangles(...tr);
  walls(
    out,
    rr,
    20.91,
    level,
    (f, i) => {
      if (i % 2 === 0) return [];
      const m = f.length / 2;
      return [rise(m - 2.08, 8.66, 1.51, 7.63, 'round'), rise(m + 2.12, 8.66, 1.51, 7.63, 'round')];
    },
    27,
  );
  pitchedRoof(out, tr, 20.91, 27.92, true, level);
  for (const f of frames(rr)) band(out, f, 20.55, 0.29, 0.2, level);
  const [x0, x1, z0, z1] = bounds(aisles.ring);
  const aislesZ = [
    [z0, body[2] + 0.2],
    [body[3] - 0.2, z1],
  ];
  for (const [i, [za, zb]] of aislesZ.entries()) {
    const lane = rectangles(x0, x1, za, zb),
      topY = 12.33;
    walls(
      out,
      lane,
      topY,
      level,
      (f, j) => {
        if (j !== (i === 0 ? 3 : 1)) return [];
        return [0.11, 0.26, 0.4, 0.55, 0.71, 0.86].map((s) => rise(s * f.length, 5.63, 1.09, 3.11));
      },
      13 + i * 6,
    );
    const [outer, inner] = i === 0 ? [za, zb] : [zb, za];
    const a = at(x0 - 0.18, topY, outer + (i === 0 ? -0.23 : 0.23)),
      b = at(x1 + 0.2, topY, outer + (i === 0 ? -0.23 : 0.23));
    roofFace(
      out,
      'slate',
      a,
      b,
      at(x1 + 0.18, 16.46, inner),
      at(x0 - 0.22, 16.46, inner),
      mul(lead, i % 2 ? 1.05 : 0.94),
    );
    for (const [j, f] of frames(lane).entries()) {
      band(out, f, topY - 0.29, 0.3, 0.19, level, foot);
      if (j % 2) face(out, 'ashlar', f, 0, f.length, topY, topY + 0.23, 0, stone);
    }
  }
}

function aisledApse(out, ring, level, north) {
  const r = outwardRing(ring);
  const Y = 13.45;
  const corners = bounds(r);
  const roofX = corners[0] + (corners[1] - corners[0]) * 0.35,
    roofZ = (corners[2] + corners[3]) / 2;
  const f = frames(r);
  for (const [i, q] of f.entries()) {
    wall(out, q, -0.09, Y + 0.18, [], level, 39 + i);
    if (level >= 1 && i === Math.ceil(r.length * 0.42)) {
      const w = Math.min(0.44, q.length * 0.59),
        m = q.length / 2;
      const pts = [
        [m - w / 2, 6.0],
        [m + w / 2, 6.0],
        [m + w / 2, 7.65],
        [m, 7.9],
        [m - w / 2, 7.65],
      ];
      fan(
        out,
        'glass',
        pts.map(([a, b]) => q.P(a, b, 0.032)),
        dark,
      );
    }
    if (level >= 1) band(out, q, Y - 0.19, 0.21, 0.13, level, foot);
    const p = ([x, z]) => at(x + (x - roofX) * 0.035, Y, z + (z - roofZ) * 0.064);
    top(
      out,
      'slate',
      p(r[i]),
      p(r[(i + 1) % r.length]),
      at(roofX, 16.17, roofZ),
      mul(lead, variance(i, north ? 2 : 5)),
    );
  }
  stoneBase(out, r, -0.09, 0, 32);
}

function gothicChoir(out, level) {
  const { choir, gothicApse, northApse, southApse } = site.structures;
  const main = outwardRing(choir.ring),
    east = outwardRing(gothicApse.ring);
  const eave = 20.73;
  walls(
    out,
    main,
    eave + 0.3,
    level,
    (f) => {
      if (f.length < 9) return [];
      const h = 9.65;
      return [
        rise(f.length * 0.28, 8.0, 1.95, h, 'point'),
        rise(f.length * 0.64, 8.0, 1.95, h, 'point'),
      ];
    },
    32,
  );
  for (const f of frames(main)) {
    band(out, f, eave - 0.33, 0.31, 0.23, level);
    if (level >= 2 && f.length > 9) {
      for (const u of [0.28 * f.length, 0.64 * f.length])
        pointTracery(out, f, u, 8.0, 1.95, 9.65, level);
    }
  }
  const apseTip = at(31.92, 29.87, 0.14);
  for (const [i, f] of frames(east).entries()) {
    const j = (i + 1) % east.length,
      u = f.length / 2;
    const midpoint = (east[i][0] + east[j][0]) / 2;
    const outer = midpoint > 31.1;
    const spots =
      outer && level > 0 ? [rise(u, 7.92, Math.min(2.08, f.length * 0.55), 10.38, 'point')] : [];
    wall(out, f, -0.086, eave + 0.32, spots, level, i + 77);
    if (outer) {
      band(out, f, 7.26, 0.22, 0.22, level, light);
      band(out, f, eave - 0.39, 0.32, 0.22, level, light);
      if (level >= 2) {
        for (const q of spots) pointTracery(out, f, q.u, q.y, q.width, q.height, level);
        if (i % 2 === 0) steppedPier(out, f, 0.25, -0.12, 18.89, 0.54, 0.37, level);
        if (midpoint > 36.1) oculus(out, f, u, 4.01, 0.84, level);
      }
    }
    const base = ([x, z]) => at(x + (x - 31.92) * 0.036, eave, z + (z - 0.14) * 0.042);
    top(out, 'tile', base(east[i]), base(east[j]), apseTip, mul(terra, variance(13, i)));
  }
  const [x0, x1, z0, z1] = bounds(main);
  const pitchFront = at(x0 - 0.19, 29.87, (z0 + z1) / 2);
  roofFace(
    out,
    'tile',
    at(x0 - 0.24, eave, z0 - 0.26),
    at(x1 - 0.18, eave, z0 - 0.26),
    apseTip,
    pitchFront,
    terra,
  );
  roofFace(
    out,
    'tile',
    at(x1 - 0.14, eave, z1 + 0.24),
    at(x0 - 0.22, eave, z1 + 0.24),
    pitchFront,
    apseTip,
    mul(terra, 1.06),
  );
  const front = frames(rectangles(x0, x1, z0, z1))[0];
  gable(out, front, eave, 29.87 - eave, level);
  stoneBase(out, east, -0.087, level, 49);
  aisledApse(out, northApse, level, true);
  aisledApse(out, southApse, level, false);
}

function build(out, level) {
  westwork(out, level);
  naveAndTransept(out, level);
  gothicChoir(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
