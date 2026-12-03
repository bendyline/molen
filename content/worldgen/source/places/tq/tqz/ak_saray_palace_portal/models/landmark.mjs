import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
  stones: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96 },
  glazed: { slot: 'trim', graph: 'brick_glazed', roughness: 0.84 },
  inlay: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Weathered blue tile inlay',
    roughness: 0.87,
  },
  shade: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.97 },
};
const clay = ['b28e64', 'ad865d', 'a98460', 'ba9669', '9f7e59', 'b89369'].map(rgb);
const edge = rgb('9a7c57'),
  joint = rgb('837259'),
  exposed = rgb('ad8b65'),
  plain = rgb('bc9e77');
const deep = rgb('57483a'),
  dark = rgb('75614b'),
  honey = rgb('b39b72'),
  wash = rgb('9f8b75');
const blue = ['536b72', '506875', '718681', '637a7c', '87938a', '455e70'].map(rgb);
const ivory = rgb('b7ad8d'),
  turquoise = rgb('7b9390'),
  cobalt = rgb('4e6470');
const { east, south } = site.axes;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xy = (x, z) => {
  const [u, , v] = world([x, 0, z]);
  return [u, v];
};
const rect = (x0, x1, z0, z1) =>
  [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ].map(([x, z]) => xy(x, z));
const face = (x0, z0, x1, z1) => wallFace(xy(x0, z0), xy(x1, z1));
const block = (o, s, f, u, v, lo, hi, d0, d1, c) =>
  fbox(o, s, f, u, v, lo, hi, d0, d1, c, { bottom: true });
const panel = (o, s, f, u, v, lo, hi, d, c) =>
  quad4(o, s, f.P(u, lo, d), f.P(v, lo, d), f.P(v, hi, d), f.P(u, hi, d), c);
const slab = (o, s, r, lo, hi, c) =>
  extrude(withFootprintCaps(o), s, r, lo, hi, c, { bottom: true });
const rand = (i, j) =>
  (((Math.imul(i + 11, 533617421) ^ Math.imul(j + 503, 1299709)) >>> 0) % 1399) / 1398;
const mix = (a, b, t) => a + (b - a) * t;

const shapes = [
  {
    inner: -6.82,
    outer: -23.35,
    north: -8.55,
    rear: 3.22,
    cx: -20.02,
    cz: -8.29,
    rx: 3.72,
    rz: 4.49,
    height: site.towers[0].height,
    panels: [
      [-17.1, -13.8],
      [-12.85, -8.32],
    ],
    wing: [-20.81, -7.16, 2.71, 8.55, 21.3],
  },
  {
    inner: 11.99,
    outer: 27.67,
    north: -8.56,
    rear: 2.61,
    cx: 25.28,
    cz: -7.63,
    rx: 3.54,
    rz: 4.32,
    height: site.towers[1].height,
    panels: [
      [12.99, 16.45],
      [17.3, 21.68],
    ],
    wing: [8.25, 18.78, 1.76, 9.72, 18.7],
  },
];

function ruinedCore(out, p, y, level, index) {
  const x0 = Math.min(p.inner, p.outer),
    x1 = Math.max(p.inner, p.outer);
  const low = rect(x0, x1, p.north, p.rear);
  const tiers = [
    low.map(([x, z]) => [x, y + 0.84, z]),
    low.map(([x, z]) => [x, y + p.height - 5.55, z]),
    rect(x0 + 0.11, x1 - 0.14, p.north, p.rear - 0.24).map(([x, z], i) => [
      x,
      y + p.height - (i % 2 ? 1.32 : 1.83),
      z,
    ]),
  ];
  loft(out, 'brick', tiers, clay[(index + 1) % clay.length]);
  const crest = rect(x0 + 0.39, x1 - 0.31, p.north + 0.25, p.rear - 0.37).map(([x, z], i) => [
    x,
    y + p.height - (i === 0 ? 1.06 : i === 1 ? 0.38 : i === 2 ? 1.02 : 0.16),
    z,
  ]);
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    quad4(
      out,
      'brick',
      tiers.at(-1)[i],
      tiers.at(-1)[n],
      crest[n],
      crest[i],
      clay[(i + index) % clay.length],
    );
  }
  tri(out, 'stones', crest[0], crest[1], crest[2], plain);
  tri(out, 'stones', crest[0], crest[2], crest[3], plain);
  const [a, b, z0, z1, h] = p.wing;
  slab(out, 'brick', rect(a, b, z0, z1), y + 0.4, y + h, clay[(index + 3) % clay.length]);
  slab(
    out,
    'brick',
    rect(a + 0.35, b - 0.38, z0 + 0.14, z1 - 0.22),
    y + h - 0.04,
    y + h + 0.55,
    exposed,
  );
  const core = face(a, z1, b, z1);
  if (index === 0) {
    slab(out, 'brick', rect(a - 3.42, a + 0.21, 3.19, 5.2), y + 0.3, y + 11.33, clay[2]);
    slab(out, 'stones', rect(a - 4.78, a - 1.52, 2.79, 4.37), y + 0.49, y + 4.41, clay[4]);
  } else {
    slab(out, 'brick', rect(3.25, 8.53, 8.7, 12.5), y + 0.39, y + 10.9, clay[2]);
    slab(out, 'stones', rect(2.37, 5.56, 11.3, 15.87), y + 0.5, y + 4.52, exposed);
    slab(out, 'brick', rect(19.73, 27.77, -0.66, 1.42), y + 0.7, y + 15.8, clay[4]);
  }
  niche(
    out,
    core,
    core.length * 0.53,
    y + 1.69,
    index ? 4.3 : 3.5,
    index ? 11.7 : 10.5,
    level,
    true,
  );
  const rear = face(x0, p.rear, x1, p.rear);
  niche(out, rear, rear.length * 0.65, y + 15.9, 2.02, 5.45, level, false);
  niche(out, rear, rear.length * 0.21, y + 23.2, 0.72, 2.37, level, false);
  niche(out, rear, rear.length * 0.47, y + p.height - 6.85, 0.78, 2.37, level, false);
  const inward =
    index === 0 ? face(p.inner, p.rear, p.inner, p.north) : face(p.inner, p.north, p.inner, p.rear);
  niche(out, inward, inward.length * 0.48, y + 3.6, 4.28, 16.05, level, true);
  brokenSpring(out, inward, p.height, y, level, index);
  if (level > 0) {
    block(out, 'stones', inward, 1.12, inward.length - 1.42, y + 20.0, y + 20.7, 0.01, 0.27, plain);
    block(
      out,
      'stones',
      inward,
      1.6,
      inward.length - 0.88,
      y + 28.12,
      y + 29.45,
      0.009,
      0.36,
      plain,
    );
  }
  if (level < 2) return;
  lostBond(out, rear, y, index);
  scarring(out, rear, y + 1, y + p.height - 2.1, level, index + 41);
  scarring(out, inward, y + 6, y + p.height - 2.1, level, index + 11);
  scarring(out, core, y + 0.6, y + h, level, index + 94);
}

function brokenSpring(out, face, height, ground, level, index) {
  const middle = face.length * (index === 0 ? 0.59 : 0.48);
  const layers = [
    [height - 11.4, height - 8.4, 2.31, 0.46],
    [height - 8.42, height - 5.02, 2.13, 0.93],
    [height - 5.04, height - 2.16, 1.87, 1.42],
  ];
  for (const [i, [lo, hi, w, d]] of layers.entries()) {
    block(
      out,
      'brick',
      face,
      middle - w,
      middle + w,
      ground + lo,
      ground + hi,
      -0.058,
      d,
      clay[i + index],
    );
    if (level < 2) continue;
    const stamps = [0, 0.21, 0.48, 0.73, 1];
    for (let j = 0; j + 1 < stamps.length; j++) {
      const a = mix(middle - w, middle + w, stamps[j]),
        b = mix(middle - w, middle + w, stamps[j + 1]);
      const tear = 0.17 + 0.19 * rand(j, i + index * 7);
      block(
        out,
        'brick',
        face,
        a + 0.034,
        b - 0.031,
        ground + hi - tear,
        ground + hi + tear * 0.56,
        d - 0.21,
        d + 0.04 + 0.2 * rand(j + i, index),
        clay[(j + i + 2) % clay.length],
      );
    }
  }
}

function lostBond(out, f, y, index) {
  const start = f.length * (index ? 0.41 : 0.21),
    width = f.length * (index ? 0.51 : 0.56);
  const center = start + width * 0.5;
  const fracture = [
    [start, y + 12.14],
    [start + 0.21 * width, y + 12.59],
    [start + 0.34 * width, y + 12.48],
    [start + 0.48 * width, y + 13.3],
    [start + 0.57 * width, y + 13.92],
    [start + 0.71 * width, y + 14.03],
    [start + 0.87 * width, y + 14.59],
    [start + width, y + 14.75],
  ];
  for (let i = 0; i + 1 < fracture.length; i++) {
    const [a, lo] = fracture[i],
      [b, hi] = fracture[i + 1];
    quad4(
      out,
      'stones',
      f.P(a, lo - 0.42, 0.07),
      f.P(b, hi - 0.39, 0.066),
      f.P(b, hi, 0.22),
      f.P(a, lo, 0.21),
      clay[(i + index + 4) % clay.length],
    );
  }
  block(out, 'brick', f, center - 0.28, center + 0.228, y + 6.85, y + 12.72, 0.043, 0.33, exposed);
}

function niche(out, f, u, base, w, h, level, frame) {
  const rise = Math.min(h * 0.55, w * 0.57),
    spring = base + h - rise;
  const curve = pointedArch(w * 0.5, rise, level < 2 ? 3 : 8).map(([x, y]) => [u + x, spring + y]);
  const outline = [[u - w * 0.5, base], [u + w * 0.5, base], ...curve.slice().reverse()];
  fan(
    out,
    'shade',
    outline.map(([x, y]) => f.P(x, y, 0.026)),
    frame ? dark : deep,
  );
  if (!frame || level === 0) return;
  const d = 0.29 + Math.min(w * 0.11, 0.38),
    ledge = 0.41;
  for (const [a, b] of [
    [u - w * 0.5 - ledge, u - w * 0.5],
    [u + w * 0.5, u + w * 0.5 + ledge],
  ])
    block(out, 'brick', f, a, b, base - 0.17, spring, 0.02, d, edge);
  for (let j = 0; j + 1 < curve.length; j++) {
    const [a, b] = curve[j],
      [c, d0] = curve[j + 1];
    const p = f.P(a, b, d),
      q = f.P(c, d0, d),
      r = f.P(c, d0 + 0.37, d - 0.023),
      s = f.P(a, b + 0.37, d - 0.023);
    quad4(out, 'brick', p, q, r, s, clay[j % clay.length]);
    quad4(out, 'stones', q, p, f.P(a, b, 0.025), f.P(c, d0, 0.025), edge);
  }
}

function scarring(out, f, low, high, level, key) {
  const rows = Math.ceil((high - low) / (level === 3 ? 0.43 : 0.83)),
    cols = Math.ceil(f.length / (level === 3 ? 1.18 : 2.39));
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = rand(i + j * cols, key),
        area = rand(Math.floor(i / 3), key + Math.floor(j / 5));
      if (a > 0.29 || area > 0.75) continue;
      const u = ((i + 0.052) * f.length) / cols,
        v = ((i + 0.94) * f.length) / cols;
      const y = mix(low, high, (j + 0.08) / rows),
        t = mix(low, high, (j + 0.9) / rows);
      panel(out, 'brick', f, u, v, y, t, 0.031 + a * 0.021, clay[(i + j) % clay.length]);
    }
  }
}

function detailTile(out, p, level, salt) {
  const { F, a, b, lo, hi } = p;
  panel(out, 'glazed', F, a, b, lo, hi, 0.04, blue[salt % blue.length]);
  panel(out, 'inlay', F, a + 0.053, b - 0.029, lo + 0.077, hi - 0.11, 0.06, blue[1 + (salt % 4)]);
  for (const d of [a, b - 0.1]) panel(out, 'inlay', F, d, d + 0.095, lo, hi, 0.083, cobalt);
  for (const y of [lo + 0.056, hi - 0.17]) panel(out, 'inlay', F, a, b, y, y + 0.097, 0.093, honey);
  const width = b - a;
  const rows = Math.ceil(
    (hi - lo) / (level === 0 ? 6.5 : level === 1 ? 3.25 : level === 2 ? 1.43 : 0.98),
  );
  const cols = level === 0 ? 1 : level === 1 ? 2 : level === 2 ? 4 : 6;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const ru = width / cols,
        rv = (hi - lo) / rows;
      const x = a + (i + 0.5) * ru,
        y = lo + (j + 0.5) * rv;
      if (rand(j * cols + i, salt) < 0.16) {
        const ks = ru * 0.42,
          kt = rv * 0.38;
        panel(out, 'brick', F, x - ks, x + ks, y - kt, y + kt, 0.097, clay[(i + j) % clay.length]);
      } else {
        const colors = [honey, ivory, turquoise];
        const D = (rx, ry, depth) => [
          F.P(x - rx, y, depth),
          F.P(x, y - ry, depth),
          F.P(x + rx, y, depth),
          F.P(x, y + ry, depth),
        ];
        quad4(
          out,
          'inlay',
          ...D(ru * 0.43, rv * 0.443, 0.099),
          colors[(j + i + salt) % colors.length],
        );
        if (level > 0)
          quad4(out, 'inlay', ...D(ru * 0.3, rv * 0.314, 0.11), blue[(i + j) % blue.length]);
        if (level > 1) quad4(out, 'inlay', ...D(ru * 0.122, rv * 0.134, 0.113), ivory);
      }
    }
  }
}

function cylinder(out, p, y, level, index) {
  const faces = [9, 15, 25, 36][level],
    cx = p.cx,
    cz = p.cz;
  const r = (dir, y0, rx, rz) => [y0, rx * p.rx * dir, rz * p.rz * dir];
  const rings = [
    r(1, y + 0.25, 1, 1),
    r(1, y + 1.83, 1.006, 1.006),
    r(1, y + 3.17, 1, 1),
    r(1, y + p.height - 2.2, 0.91, 0.92),
    r(1, y + p.height, 0.9, 0.91),
  ];
  const base = (t, h, offset = 0) => {
    const taper = mix(1, 0.91, Math.max(0, (h - y - 3) / (p.height - 5)));
    return world([
      cx + (p.rx * taper + offset) * Math.sin(t),
      h,
      cz - (p.rz * taper + offset) * Math.cos(t),
    ]);
  };
  const UVs = rings.map(([h, rx, rz]) =>
    Array.from({ length: faces }, (_, k) => {
      const a = (k * Math.PI * 2) / faces;
      return world([cx + rx * Math.cos(a), h, cz - rz * Math.sin(a)]);
    }),
  );
  loft(out, 'brick', UVs, clay[(index + 2) % clay.length]);
  const strips = [5, 9, 18, 26][level],
    yLo = y + 4.21,
    yHigh = y + p.height - 3.3;
  const rows = [7, 14, 22, 33][level];
  const arc = 0.99 * Math.PI;
  for (let j = 0; j < rows; j++) {
    const lo = mix(yLo, yHigh, j / rows),
      hi = mix(yLo, yHigh, (j + 1) / rows);
    for (let i = 0; i < strips; i++) {
      const a = (i / strips - 0.5) * arc,
        b = ((i + 1) / strips - 0.5) * arc,
        k = rand(i + j * strips, index + 85);
      if ((j > rows * 0.78 && (i > strips * 0.52 || index === 0)) || k < 0.13) continue;
      const seam = (i + 2 * j + index * 3) % 11;
      const c = seam === 0 || seam === 10 ? cobalt : seam === 4 || seam === 6 ? turquoise : ivory;
      const u = (a + b) * 0.5,
        v = (lo + hi) * 0.5;
      const A = base(a, lo, 0.026),
        B = base(b, lo, 0.026),
        C = base(b, hi, 0.026),
        D = base(a, hi, 0.026);
      quad4(
        out,
        'inlay',
        B,
        A,
        D,
        C,
        k < 0.22 ? wash : blue[(Math.floor(i / 4) + Math.floor(j / 5)) % blue.length],
      );
      const p0 = base(a + 0.08 * (b - a), v, 0.028),
        p1 = base(u, lo + 0.08 * (hi - lo), 0.029),
        p2 = base(b - 0.08 * (b - a), v, 0.028),
        p3 = base(u, hi - 0.08 * (hi - lo), 0.029);
      tri(out, 'inlay', p2, p1, p0, c);
      tri(out, 'inlay', p3, p2, p0, c);
    }
  }
}

function build(out, level) {
  for (const [i, p] of shapes.entries()) {
    const y = site.towers[i].grade - site.terrainDatum;
    slab(out, 'stones', site.placementOutlines[i], y - 1.56, y + 0.86, edge);
    ruinedCore(out, p, y, level, i);
    cylinder(out, p, y, level, i);
    const f = face(Math.max(p.inner, p.outer), p.north, Math.min(p.inner, p.outer), p.north);
    const right = Math.max(p.inner, p.outer);
    for (const [j, [a, b]] of p.panels.entries()) {
      detailTile(
        out,
        { F: f, a: right - b, b: right - a, lo: y + 4.48, hi: y + 11.57 },
        level,
        2 + i + j,
      );
      detailTile(
        out,
        { F: f, a: right - b, b: right - a, lo: y + 12.02, hi: y + p.height - 4.53 },
        level,
        8 + i + j,
      );
    }
    const facing =
      i === 0 ? face(p.inner, p.rear, p.inner, p.north) : face(p.inner, p.north, p.inner, p.rear);
    if (level > 0) {
      detailTile(
        out,
        { F: facing, a: 1.02, b: 2.14, lo: y + 5.17, hi: y + p.height - 5.41 },
        level,
        3 + i,
      );
      detailTile(
        out,
        {
          F: facing,
          a: facing.length - 2.65,
          b: facing.length - 1.61,
          lo: y + 4.78,
          hi: y + p.height - 6.2,
        },
        level,
        9 + i,
      );
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
