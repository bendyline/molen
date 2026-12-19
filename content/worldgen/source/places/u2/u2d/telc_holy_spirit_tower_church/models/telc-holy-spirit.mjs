import {
  facade,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.86 },
  tiles: { slot: 'roof', graph: 'clay_fired', roughness: 0.89 },
  recess: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  brass: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.58, metallic: 0.25 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.87 },
};
const { along, across } = site.axes;
const { west, east, north, south } = site.tower.fit;
const { nave, ridge, eaves } = site;
const pts = ([u, v]) => [u * along[0] + v * across[0], u * along[1] + v * across[1]];
const P = (u, v, y) => {
  const [x, z] = pts([u, v]);
  return [x, y, z];
};
const ash = rgb('89877d'),
  oldBase = rgb('9c9685'),
  cream = rgb('d2c7aa'),
  pale = rgb('d9cfb9');
const dull = rgb('858478'),
  sand = rgb('b9af9b'),
  ink = rgb('3b4145'),
  window = rgb('535d65'),
  gold = rgb('be9a4b'),
  oak = rgb('715640');
const blocks = ['888880', '909084', '8f8a80', '818378', '89867b', '939285', '858479', '929084'].map(
  rgb,
);
const roofColors = [
  '555861',
  '4e545b',
  '484d53',
  '505460',
  '50545c',
  '505963',
  '535760',
  '51545e',
].map(rgb);
const red = ['985446', '9d5b49', 'a15c4b', '965546', 'a6614e', '9a594c'].map(rgb);
const lerp = (a, b, t) => a + (b - a) * t;
const towerEdges = [
  [
    [west, north],
    [west, south],
  ],
  [
    [west, south],
    [east, south],
  ],
  [
    [east, south],
    [east, north],
  ],
  [
    [east, north],
    [west, north],
  ],
];
const squareFace = ([a, b]) => wallFace(pts(a), pts(b));

function panel(out, role, F, l, r, lo, hi, tint, depth = 0) {
  if (r - l < 0.004 || hi - lo < 0.004) return;
  quad4(
    out,
    role,
    F.P(l, lo, depth),
    F.P(r, lo, depth),
    F.P(r, hi, depth),
    F.P(l, hi, depth),
    tint,
  );
}

function stoneStrips(out, F, left, right, lo, hi, tier, seed) {
  if (tier < 2 || hi - lo < 0.27 || right - left < 0.3) return;
  const width = right - left,
    height = hi - lo;
  const courses = Math.ceil(height / (tier === 2 ? 0.72 : 0.47));
  const step = width / Math.max(1, Math.round(width / (tier === 2 ? 1.28 : 0.82)));
  for (let i = 0; i < courses; i++) {
    const y0 = lerp(lo, hi, i / courses),
      y1 = lerp(lo, hi, (i + 1) / courses);
    const offset = i % 2 === 0 ? 0 : -step * 0.44;
    for (let n = 0; n * step + offset < width; n++) {
      const a = Math.max(0, n * step + offset) + 0.011,
        b = Math.min(width, (n + 1) * step + offset) - 0.014;
      const shade = (n * 7 + i * 3 + seed * 11) % blocks.length;
      const seam = ((i * 11 + n * 3 + seed) % 5) * 0.009;
      panel(
        out,
        'granite',
        F,
        left + a,
        left + b,
        y0 + 0.022 + seam,
        y1 - 0.018,
        blocks[shade],
        0.009 + shade * 0.0013,
      );
    }
  }
}

function archPoints(half, rise, pointed, detail) {
  if (pointed) return pointedArch(half, rise, detail);
  return Array.from({ length: detail * 2 + 1 }, (_, n) => {
    const a = Math.PI * (1 - n / (detail * 2));
    return [Math.cos(a) * half, Math.sin(a) * rise];
  });
}

function archHole(
  out,
  F,
  role,
  mid,
  y0,
  width,
  jamb,
  rise,
  cap,
  tier,
  {
    pointed = false,
    frame = 0.12,
    fill = ink,
    mainColor = ash,
    rest = 0.37,
    shutters = false,
  } = {},
) {
  const r = width * 0.5,
    spring = y0 + jamb;
  const a = archPoints(r, rise, pointed, tier === 0 ? 1 : tier === 1 ? 4 : tier === 2 ? 6 : 8);
  const b = archPoints(
    r + frame,
    rise + frame,
    pointed,
    tier === 0 ? 2 : tier === 1 ? 4 : tier === 2 ? 6 : 8,
  );
  const curt = 0.024;
  const base = F.P(mid, y0, -rest);
  for (let i = 0; i < a.length - 1; i++) {
    const [u, v] = a[i],
      [s, t] = a[i + 1],
      ya = spring + v,
      yb = spring + t;
    quad4(
      out,
      role,
      F.P(mid + u, ya),
      F.P(mid + s, yb),
      F.P(mid + s, cap),
      F.P(mid + u, cap),
      mainColor,
    );
    if (tier === 0) {
      tri(
        out,
        'recess',
        F.P(mid, y0, -0.025),
        F.P(mid + s, yb, -0.025),
        F.P(mid + u, ya, -0.025),
        fill,
      );
      continue;
    }
    quad4(
      out,
      'stone',
      F.P(mid + u, ya, curt),
      F.P(mid + s, yb, curt),
      F.P(mid + b[i + 1][0], spring + b[i + 1][1], curt),
      F.P(mid + b[i][0], spring + b[i][1], curt),
      sand,
    );
    quad4(
      out,
      'stone',
      F.P(mid + u, ya, curt),
      F.P(mid + u, ya, -rest),
      F.P(mid + s, yb, -rest),
      F.P(mid + s, yb, curt),
      dull,
    );
    tri(
      out,
      'recess',
      base,
      F.P(mid + s, yb, -rest - 0.014),
      F.P(mid + u, ya, -rest - 0.014),
      fill,
    );
  }
  // Set back dark inner recess and the solid side and sill returns of this aperture.
  panel(out, 'recess', F, mid - r, mid + r, y0, spring, fill, -rest - 0.013);
  if (tier === 0) return;
  for (const sign of [-1, 1]) {
    const u = mid + sign * r,
      v = u + sign * frame;
    panel(out, 'stone', F, Math.min(u, v), Math.max(u, v), y0, spring, sand, curt);
    const reveal = [
      F.P(u, y0, curt),
      F.P(u, y0, -rest),
      F.P(u, spring, -rest),
      F.P(u, spring, curt),
    ];
    quad4(out, 'stone', ...(sign > 0 ? reveal : reveal.slice().reverse()), dull);
  }
  fbox(out, 'stone', F, mid - r - 0.095, mid + r + 0.095, y0 - 0.115, y0, -rest, 0.105, sand);
  if (shutters && tier > 1) {
    for (let row = 0; row < 4; row++) {
      const y = y0 + 0.13 + (jamb * row) / 4;
      panel(
        out,
        'recess',
        F,
        mid - r + 0.058,
        mid + r - 0.058,
        y,
        y + 0.052,
        rgb('69615a'),
        -rest + 0.036,
      );
    }
  }
}

function towerFace(out, F, index, tier) {
  const top = site.tower.shaftHeight;
  const width = F.length,
    M = width * 0.5;
  const a =
    index === 0
      ? [{ y: 29.08, w: 0.87, spread: 0.5, j: 1.48, r: 0.41 }]
      : [
          { y: 28.18, w: 0.79, spread: 0.46, j: 1.23, r: 0.395 },
          { y: 31.91, w: 0.82, spread: 0.48, j: 1.2, r: 0.42 },
        ];
  const slits =
    index === 0 || index === 1
      ? [
          { y: 12.45, w: 0.235, spread: 0, j: 0.49, r: 0.12 },
          { y: 20.25, w: 0.245, spread: 0, j: 0.51, r: 0.12 },
        ]
      : [{ y: 15.61, w: 0.24, spread: 0, j: 0.53, r: 0.13 }];
  const rows = tier === 0 ? a.slice(-1) : [...slits, ...a];
  const fill = (left, right, lo, hi) => {
    panel(out, 'granite', F, left, right, lo, hi, lo < 2.0 ? oldBase : ash);
    stoneStrips(out, F, left, right, lo, hi, tier, index + 4);
  };
  fill(0, width, -0.95, 2.32);
  let cursor = 2.32;
  for (const { y, w, spread, j, r } of rows) {
    const cap = y + j + r + 0.17;
    fill(0, width, cursor, y);
    let x = 0;
    const centers = spread > 0 ? [M - spread, M + spread] : [M];
    for (const c of centers) {
      fill(x, c - w * 0.5, y, cap);
      archHole(out, F, 'granite', c, y, w, j, r, cap, tier, {
        frame: spread > 0 ? 0.106 : 0.073,
        rest: spread > 0 ? 0.46 : 0.24,
        shutters: spread > 0,
      });
      x = c + w * 0.5;
    }
    fill(x, width, y, cap);
    cursor = cap;
  }
  fill(0, width, cursor, top);
  if (index === 1 && tier > 0) {
    // The projecting weathered wooden balcony remains clear of the adjoining church roof.
    const center = 1.69;
    fbox(out, 'timber', F, center - 1.15, center + 1.15, 4.06, 4.26, 0, 0.86, oak, {
      bottom: true,
    });
    fbox(out, 'timber', F, center - 1.16, center + 1.16, 4.24, 5.11, 0.77, 0.86, oak);
    for (const x of [center - 1.1, center + 1.1]) {
      fbox(out, 'timber', F, x - 0.057, x + 0.057, 4.21, 5.12, 0.027, 0.85, oak);
      fbox(out, 'timber', F, x - 0.104, x + 0.104, 3.53, 4.13, 0.027, 0.54, oak);
    }
    if (tier > 1)
      for (let i = 0; i < 12; i++) {
        const u = center - 1.09 + i * 0.198;
        fbox(out, 'timber', F, u - 0.025, u + 0.025, 4.23, 5.1, 0.865, 0.887, rgb('84674b'));
      }
    panel(out, 'recess', F, center - 0.44, center + 0.44, 4.21, 5.99, ink, 0.012);
  }
}

function clock(out, F, tier) {
  const u = F.length * 0.5,
    y = 33.48,
    r = 1.16;
  fbox(
    out,
    'recess',
    F,
    u - r - 0.065,
    u + r + 0.065,
    y - r - 0.065,
    y + r + 0.065,
    0.019,
    0.081,
    rgb('3c4042'),
  );
  const count = tier === 0 ? 12 : tier === 1 ? 18 : 32;
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count,
      b = (2 * Math.PI * (i + 1)) / count;
    const p = (t, r) => F.P(u + Math.cos(t) * r, y + Math.sin(t) * r, 0.089);
    quad4(out, 'brass', p(a, r - 0.066), p(a, r - 0.011), p(b, r - 0.011), p(b, r - 0.066), gold);
  }
  const marks = (angle, outer, inner, width) => {
    const x = Math.sin(angle),
      z = Math.cos(angle),
      a = x * outer,
      b = z * outer,
      c = x * inner,
      d = z * inner;
    quad4(
      out,
      'brass',
      F.P(u + c - z * width, y + d + x * width, 0.104),
      F.P(u + c + z * width, y + d - x * width, 0.104),
      F.P(u + a + z * width, y + b - x * width, 0.104),
      F.P(u + a - z * width, y + b + x * width, 0.104),
      gold,
    );
  };
  for (let i = 0; i < 12; i++) marks((i * Math.PI) / 6, 0.955, 0.79, i % 3 === 0 ? 0.052 : 0.036);
  marks(-Math.PI / 3, 0.68, -0.13, 0.051);
  marks(Math.PI * 0.246, 0.85, -0.12, 0.033);
  if (tier > 1) {
    for (const yr of [y - r - 0.06, y + r + 0.011])
      fbox(out, 'stone', F, u - r - 0.071, u + r + 0.071, yr, yr + 0.04, 0.072, 0.116, sand);
  }
}

function towerCornice(out, tier) {
  const layers =
    tier === 0
      ? [
          [35.63, 0],
          [35.86, 0.16],
          [36.71, 0.23],
          [37.02, 0.378],
        ]
      : [
          [35.632, 0],
          [35.693, 0.096],
          [35.81, 0.096],
          [35.857, 0.181],
          [36.236, 0.181],
          [36.27, 0.237],
          [36.442, 0.237],
          [36.487, 0.302],
          [36.852, 0.302],
          [36.875, 0.378],
          [37.02, 0.378],
        ];
  const ring = ([y, m]) => [
    P(west - m, north - m, y),
    P(west - m, south + m, y),
    P(east + m, south + m, y),
    P(east + m, north - m, y),
  ];
  for (let n = 1; n < layers.length; n++) {
    const a = ring(layers[n - 1]),
      b = ring(layers[n]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(out, 'plaster', a[i], a[j], b[j], b[i], n % 3 === 0 ? cream : pale);
    }
  }
}

function brassTip(out, u, v, tip, max, tier, large) {
  if (tier === 0) {
    const q = large ? 0.11 : 0.077;
    const F = facade(pts([u, v]), across);
    fbox(out, 'brass', F, -q, q, tip - 0.08, Math.min(tip + 0.24, max - 0.035), -q, q, gold);
    fbox(
      out,
      'brass',
      F,
      -0.022,
      0.022,
      Math.min(tip + 0.2, max - 0.036),
      max,
      -0.022,
      0.022,
      gold,
    );
    return;
  }
  const r = large ? 0.151 : 0.087;
  const center = pts([u, v]);
  lathe(
    out,
    'brass',
    center,
    [
      [tip - 0.04, r * 0.52, r * 0.52],
      [tip + 0.02, r, r],
      [tip + 0.16, r * 0.65, r * 0.65],
      [tip + 0.2, r * 0.2, r * 0.2],
    ],
    tier > 1 ? 9 : 6,
    gold,
  );
  const F = facade(center, across);
  fbox(out, 'brass', F, -0.024, 0.024, tip + 0.15, max, -0.022, 0.022, gold, { bottom: true });
  if (large && tier > 1) {
    fbox(out, 'brass', F, -0.15, 0.16, max - 0.21, max - 0.18, -0.023, 0.023, gold);
    fbox(out, 'brass', F, -0.035, 0.13, max - 0.116, max - 0.09, -0.023, 0.023, gold);
  }
}

function steeple(out, u, v, half, base, peak, tier, main) {
  const faceCount = main && tier > 0 ? 8 : 4;
  const points = Array.from({ length: faceCount }, (_, i) => {
    const a = -Math.PI * 0.75 - (2 * Math.PI * i) / faceCount;
    return [u + half * Math.cos(a), v + half * Math.sin(a)];
  });
  const heel = main ? 1.05 : 0.35;
  const tip = [u + 0.011, v - 0.014];
  const center = pts(tip);
  for (let i = 0; i < faceCount; i++) {
    const a = points[i],
      b = points[(i + 1) % faceCount];
    const c = a.map((p, j) => lerp(p, tip[j], 0.16)),
      d = b.map((p, j) => lerp(p, tip[j], 0.16));
    const color = roofColors[i % roofColors.length];
    quad4(
      out,
      'slate',
      P(a[0], a[1], base),
      P(b[0], b[1], base),
      P(d[0], d[1], base + heel),
      P(c[0], c[1], base + heel),
      color,
    );
    tri(
      out,
      'slate',
      P(c[0], c[1], base + heel),
      P(d[0], d[1], base + heel),
      [center[0], peak, center[1]],
      color,
    );
  }
}

function crown(out, tier) {
  const u = (west + east) * 0.5,
    v = (north + south) * 0.5;
  const ring = [
    [west - 0.31, north - 0.31],
    [west - 0.31, south + 0.31],
    [east + 0.31, south + 0.31],
    [east + 0.31, north - 0.31],
  ];
  for (let i = 0; i < 4; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 4];
    const c = a.map((r, j) => lerp(r, j === 0 ? u : v, 0.31)),
      d = b.map((r, j) => lerp(r, j === 0 ? u : v, 0.31));
    quad4(
      out,
      'slate',
      P(a[0], a[1], 37.02),
      P(b[0], b[1], 37.02),
      P(d[0], d[1], 37.69),
      P(c[0], c[1], 37.69),
      roofColors[(i + 1) % roofColors.length],
    );
  }
  const cap = ring.map((p) => P(lerp(p[0], u, 0.31), lerp(p[1], v, 0.31), 37.69));
  quad4(out, 'slate', ...cap, roofColors[0]);
  steeple(out, u, v, 2.39, 37.48, 48.11, tier, true);
  brassTip(out, u + 0.011, v - 0.014, 48.08, 49.0, tier, true);
  for (const [x, z] of [
    [west + 0.62, north + 0.6],
    [west + 0.62, south - 0.61],
    [east - 0.62, south - 0.61],
    [east - 0.62, north + 0.6],
  ]) {
    steeple(out, x, z, 0.96, 37.21, 43.02, tier, false);
    brassTip(out, x + 0.011, z - 0.014, 42.98, 43.52, tier, false);
  }
}

function tracery(out, F, u, width, y0, spring, rise, tier) {
  const w = width * 0.5;
  const y1 = y0 + spring;
  for (const offset of tier > 1 ? [-0.31, 0, 0.31] : [0]) {
    const x = u + offset * width;
    fbox(
      out,
      'stone',
      F,
      x - 0.025,
      x + 0.025,
      y0 + 0.016,
      y1 + 0.21 * (1 - Math.abs(offset)),
      -0.24,
      -0.188,
      sand,
    );
  }
  if (tier < 2) return;
  for (const scale of [0.34, 0.56]) {
    const a = u - w + 0.09,
      b = u + w - 0.09;
    fbox(
      out,
      'recess',
      F,
      a,
      b,
      lerp(y0, y1, scale),
      lerp(y0, y1, scale) + 0.039,
      -0.21,
      -0.178,
      dull,
    );
  }
  const arch = pointedArch(w * 0.38, rise * 0.46, 4);
  for (const side of [-1, 1])
    for (let i = 1; i < arch.length; i++) {
      const [a, b] = arch[i - 1],
        [c, d] = arch[i];
      const mid = u + side * w * 0.47;
      quad4(
        out,
        'stone',
        F.P(mid + a, y1 + b - 0.034, -0.18),
        F.P(mid + c, y1 + d - 0.034, -0.18),
        F.P(mid + c, y1 + d + 0.031, -0.18),
        F.P(mid + a, y1 + b + 0.031, -0.18),
        sand,
      );
    }
}

function churchFace(out, a, b, height, tier, windows) {
  const F = squareFace([a, b]),
    width = F.length;
  if (width < 0.11) return;
  const body = rgb('d6cdbb');
  panel(out, 'plaster', F, 0, width, -1.36, 1.97, rgb('b5ad99'));
  if (windows.length === 0) panel(out, 'plaster', F, 0, width, 1.97, height, body);
  else {
    const y = 2.13,
      jamb = 4.2,
      rise = 1.21,
      cap = y + jamb + rise + 0.25;
    panel(out, 'plaster', F, 0, width, 1.97, y, body);
    panel(out, 'plaster', F, 0, width, cap, height, body);
    let left = 0;
    for (const at of windows) {
      const u = width * at,
        span = 1.61;
      if (u - span * 0.5 - left < 0.08 || u + span * 0.5 > width - 0.08) continue;
      panel(out, 'plaster', F, left, u - span * 0.5, y, cap, body);
      archHole(out, F, 'plaster', u, y, span, jamb, rise, cap, tier, {
        pointed: true,
        frame: 0.18,
        rest: 0.26,
        mainColor: body,
        fill: window,
      });
      if (tier > 0) tracery(out, F, u, span, y, jamb, rise, tier);
      left = u + span * 0.5;
    }
    panel(out, 'plaster', F, left, width, y, cap, body);
  }
  fbox(out, 'plaster', F, 0, width, height - 0.133, height + 0.067, -0.16, 0.176, cream);
  if (tier > 0) fbox(out, 'stone', F, 0, width, 0.73, 0.813, -0.043, 0.048, rgb('c0b5a0'));
}

function churchRoof(out, tier) {
  const u0 = nave.left - 0.04,
    u1 = nave.right + 0.13,
    uNorth = -0.98,
    vN = nave.north - 0.158,
    vS = nave.south + 0.165;
  const y = eaves.nave + 0.067,
    height = ridge.nave;
  const [topA, topB] = [P(uNorth, 0, height), P(u1, 0, height)];
  quad4(out, 'tiles', P(uNorth, vN, y), topA, topB, P(u1, vN, y), red[2]);
  quad4(out, 'tiles', topA, P(u0, vS, y), P(u1, vS, y), topB, red[1]);
  tri(out, 'plaster', P(uNorth, vN, y), P(u0, vS, y), topA, pale);
  tri(out, 'plaster', P(u1, vS, y), P(u1, vN, y), topB, pale);
  const join = facade(
    pts([u1, 0]),
    across.map((v) => -v),
  );
  fbox(out, 'plaster', join, -vS, -vN, eaves.apse - 0.11, y, -0.31, 0.022, pale);
  if (tier > 0) {
    const F = facade(pts([uNorth, 0]), along);
    fbox(out, 'tiles', F, 0, u1 - uNorth, height - 0.04, height + 0.079, -0.095, 0.095, red[0]);
  }
  const ring = nave.polygonalApse;
  const hip = [nave.right + 0.04, 0];
  const tip = [20.45, 0];
  for (let i = 0; i < ring.length - 1; i++) {
    const [u, v] = ring[i],
      [u1, v1] = ring[i + 1];
    const a = P(u, v, eaves.apse + 0.085),
      b = P(u1, v1, eaves.apse + 0.085);
    const h0 = u < 20.6 ? hip : tip,
      h1 = u1 < 20.6 ? hip : tip;
    if (h0 === h1) tri(out, 'tiles', b, a, P(h0[0], h0[1], ridge.apse), red[(i + 1) % red.length]);
    else
      quad4(
        out,
        'tiles',
        b,
        a,
        P(h0[0], h0[1], ridge.apse),
        P(h1[0], h1[1], ridge.apse),
        red[(i + 1) % red.length],
      );
  }
}

function church(out, tier) {
  const m = nave.polygonalApse;
  churchFace(out, [nave.right, nave.north], [-0.856, nave.north], eaves.nave, tier, [0.31, 0.68]);
  churchFace(out, [-0.856, nave.north], [-0.835, north], eaves.nave, tier, []);
  churchFace(out, [2.7, 4.279], [nave.right, nave.south], eaves.nave, tier, [0.38, 0.77]);
  churchFace(out, [2.7, south], [2.7, 4.279], eaves.nave, tier, []);
  churchFace(out, m[0], [nave.right, nave.north], eaves.apse, tier, []);
  churchFace(out, [nave.right, nave.south], m.at(-1), eaves.apse, tier, []);
  for (let i = 1; i < m.length; i++) {
    const withWindow = i === 1 || i === 5 ? [0.48] : i === 3 ? [0.51] : [];
    churchFace(out, m[i], m[i - 1], eaves.apse, tier, withWindow);
  }
  churchRoof(out, tier);
}

function build(out, tier) {
  const faces = towerEdges.map(squareFace);
  for (const [i, F] of faces.entries()) towerFace(out, F, i, tier);
  clock(out, faces[0], tier);
  towerCornice(out, tier);
  crown(out, tier);
  church(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
