import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../museum-plan.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.86 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.82, metallic: 0.22 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'colored-window-glass',
    roughness: 0.32,
  },
};
const [X, Z] = plan.axis;
const F = facade([0, 0], X);
const P = F.P;
const ivory = rgb('d6bf93'),
  stone = rgb('cdb386'),
  shadowStone = rgb('ad9878'),
  light = rgb('dec8a0');
const oldBase = rgb('a49b85'),
  coloredWood = rgb('664839'),
  greenWood = rgb('67715d');
const iron = rgb('494b43'),
  glass = rgb('4b4d46'),
  door = rgb('524a41'),
  tile = rgb('a56c57');
const mix = (a, b, t) => a + (b - a) * t;
const noise = (i, j, k = 0) =>
  ((((i * 437 + j * 641 + k * 383 + 151) % 1049) + 1049) % 1049) / 1048;
const shade = (col, s) => col.map((v) => v * s);
const front = -9.3,
  eaves = 14.42,
  ridge = 16.82,
  span = [-21.46, 21.46];
const profiles = [
  { arc: 5, depth: 0, rail: 0, roof: 0 },
  { arc: 8, depth: 1, rail: 1, roof: 1 },
  { arc: 15, depth: 2, rail: 2, roof: 2 },
  { arc: 23, depth: 3, rail: 3, roof: 3 },
];
const ground = (x) => mix(0.77, -1.13, (x + 21.5) / 43);

function box(out, slot, a, b, y, Y, d, D, c, bottom = false) {
  fbox(out, slot, F, a, b, y, Y, d, D, c, { bottom });
}
function frontQuad(out, slot, a, b, y, Y, d, c) {
  quad4(out, slot, P(b, y, d), P(a, y, d), P(a, Y, d), P(b, Y, d), c);
}
function arch(center, w, Y, rise, n, pointed = 0) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      a = t * Math.PI;
    const curve = Math.sin(a);
    return [
      center - w * 0.5 * Math.cos(a),
      Y - rise + rise * (pointed ? curve * (0.8 + 0.2 * curve) : curve),
    ];
  });
}

/** Arched glazing sits behind a physical stone surround and dark timber casement. */
function bay(out, cfg, options) {
  const {
    a,
    b,
    y,
    Y,
    cx,
    width,
    low,
    high,
    rise,
    depth = front,
    material = 'limestone',
    isDoor = false,
    pointed = false,
    central = false,
  } = options;
  const archPoints = arch(cx, width, high, rise, cfg.arc, pointed);
  const stone = material === 'plinth' ? oldBase : ivory;
  const d = depth + 0.37;
  const l = cx - width / 2,
    r = cx + width / 2;
  if (cfg.depth === 0) {
    frontQuad(out, 'glass', l, r, low, high - rise, depth - 0.015, isDoor ? door : glass);
    for (let i = 0; i < archPoints.length - 1; i++) {
      const [u, h] = archPoints[i],
        [v, k] = archPoints[i + 1];
      tri(
        out,
        'glass',
        P(cx, high - rise, depth - 0.017),
        P(u, h, depth - 0.017),
        P(v, k, depth - 0.017),
        isDoor ? door : glass,
      );
    }
    return;
  }
  box(out, material, a, l, y, Y, depth, d, stone);
  box(out, material, r, b, y, Y, depth, d, stone);
  if (low > y + 0.015) box(out, material, l, r, y, low, depth, d, stone);
  const glassZ = depth + 0.24;
  const doorColor = isDoor ? door : glass;
  frontQuad(out, 'glass', l, r, low, high - rise, glassZ, doorColor);
  for (let i = 0; i < archPoints.length - 1; i++) {
    const [u, h] = archPoints[i],
      [v, k] = archPoints[i + 1];
    const hp = (heightPoint) => heightPoint + 0.025;
    quad4(out, material, P(v, k, depth), P(u, h, depth), P(u, Y, depth), P(v, Y, depth), stone);
    quad4(out, 'trim', P(u, h, depth), P(v, k, depth), P(v, k, d), P(u, h, d), shade(stone, 0.79));
    tri(out, 'glass', P(cx, high - rise, glassZ), P(u, h, glassZ), P(v, k, glassZ), doorColor);
    if (cfg.depth >= 2) {
      const surround = depth - 0.045,
        widening = 1 + 0.11 / width;
      quad4(
        out,
        'trim',
        P(v, k, surround),
        P(u, h, surround),
        P(cx + (u - cx) * widening, hp(h) + 0.11, surround),
        P(cx + (v - cx) * widening, hp(k) + 0.11, surround),
        shade(light, 0.936 + noise(i, cx * 7) * 0.07),
      );
    }
  }
  const frame = central ? coloredWood : greenWood;
  const tx = cfg.depth >= 2 ? 0.072 : 0.06;
  for (const [u, v] of [
    [l + 0.045, l + 0.045 + tx],
    [r - tx - 0.045, r - 0.045],
    [cx - tx * 0.52, cx + tx * 0.52],
  ])
    box(out, 'wood', u, v, low + 0.035, high - rise + 0.04, glassZ - 0.055, glassZ + 0.012, frame);
  if (cfg.depth >= 2) {
    box(
      out,
      'wood',
      l + 0.052,
      r - 0.052,
      high - rise - 0.089,
      high - rise + 0.013,
      glassZ - 0.055,
      glassZ + 0.012,
      frame,
    );
    if (!isDoor)
      box(
        out,
        'trim',
        l - 0.1,
        r + 0.1,
        low - 0.115,
        low + 0.025,
        depth - 0.102,
        depth + 0.05,
        light,
      );
  }
  if (central && cfg.depth >= 2) {
    const center = P(cx, high - rise + 0.015, glassZ - 0.001);
    const palette = [rgb('627269'), rgb('72949a'), rgb('945246'), rgb('6a786c'), rgb('a18057')];
    for (let i = 1; i < archPoints.length - 1; i++) {
      const [u, h] = archPoints[i],
        [v, k] = archPoints[i + 1];
      tri(
        out,
        'glass',
        center,
        P(u, h - 0.025, glassZ - 0.002),
        P(v, k - 0.02, glassZ - 0.002),
        palette[Math.floor((i * 5) / cfg.arc)],
      );
    }
    if (cfg.depth === 3)
      box(
        out,
        'wood',
        cx - 0.022,
        cx + 0.022,
        high - rise,
        high - 0.035,
        glassZ - 0.051,
        glassZ - 0.007,
        frame,
      );
  }
}

function belt(out, a, b, y, h, d = front, material = 'trim', color = light) {
  box(out, material, a, b, y, y + h, d - 0.16, d + 0.19, color);
}

function ironwork(out, a, b, y, d, cfg) {
  if (cfg.rail === 0) return;
  const peak = y + (cfg.rail === 1 ? 0.66 : 0.82);
  box(out, 'iron', a, b, peak, peak + 0.045, d - 0.018, d + 0.018, iron);
  box(out, 'iron', a, b, y + 0.115, y + 0.142, d - 0.013, d + 0.013, iron);
  const posts = Math.ceil((b - a) / (cfg.rail === 1 ? 0.67 : 0.281));
  for (let i = 0; i <= posts; i++) {
    const x = mix(a, b, i / posts);
    box(out, 'iron', x - 0.019, x + 0.019, y + 0.06, peak + 0.018, d - 0.019, d + 0.019, iron);
  }
  if (cfg.rail === 3) {
    for (let i = 0; i < posts; i += 2) {
      const x = mix(a, b, (i + 0.5) / posts),
        h = y + 0.47;
      const ring = [
        [x - 0.09, h],
        [x, h + 0.14],
        [x + 0.09, h],
        [x, h - 0.14],
      ];
      for (let k = 0; k < 4; k++) {
        const [u, v] = ring[k],
          [w, z] = ring[(k + 1) % 4];
        quad4(
          out,
          'iron',
          P(w, z, d - 0.005),
          P(u, v, d - 0.005),
          P(u + 0.019, v, d - 0.005),
          P(w + 0.019, z, d - 0.005),
          iron,
        );
      }
    }
  }
}

function balcony(out, cx, span, y, cfg, small = false) {
  const a = cx - span * 0.5,
    b = cx + span * 0.5,
    d = front - (small ? 0.38 : 0.91);
  box(out, 'trim', a, b, y - 0.21, y + 0.055, d - 0.04, front + 0.09, light, true);
  if (cfg.rail >= 2) {
    for (let i = 1; i <= 3; i++) {
      const x = mix(a, b, i / 4);
      box(
        out,
        'trim',
        x - 0.095,
        x + 0.095,
        y - 0.41,
        y - 0.12,
        d + 0.12,
        front + 0.08,
        shadowStone,
      );
    }
  }
  ironwork(out, a + 0.035, b - 0.035, y + 0.065, d, cfg);
}

function facadeRelief(out, cfg, cx, w, y, h) {
  if (cfg.depth < 2) return;
  const natural = arch(cx, w, y + h, h, cfg.arc);
  for (let i = 0; i < natural.length - 1; i++) {
    const [u, v] = natural[i],
      [x, k] = natural[i + 1];
    const t = front - 0.052;
    quad4(
      out,
      'trim',
      P(x, k, t),
      P(u, v, t),
      P(cx + (u - cx) * 1.015, v + 0.11, t),
      P(cx + (x - cx) * 1.015, k + 0.11, t),
      shade(shadowStone, 0.95 + noise(i, cx) * 0.14),
    );
  }
}

function streetFace(out, cfg) {
  const [lo, hi] = span;
  box(out, 'limestone', lo, hi, -2.43, eaves, front + 0.4, 0.56, stone);
  if (cfg.depth === 0) {
    box(out, 'plinth', lo, hi, -2.43, 4.0, front, front + 0.46, oldBase);
    box(out, 'limestone', lo, hi, 4.0, eaves, front, front + 0.46, ivory);
  }
  const groundEdges = [lo, -15.51, -9.37, -3.16, 3.11, 9.39, 15.44, hi];
  for (let i = 0; i < 7; i++) {
    const a = groundEdges[i],
      b = groundEdges[i + 1],
      cx = (a + b) * 0.5;
    bay(out, cfg, {
      a,
      b,
      y: -2.42,
      Y: 3.99,
      cx,
      width: Math.min(3.88, b - a - 0.63),
      low: ground(cx) + 0.05,
      high: 3.05 + ground(cx) * 0.35,
      rise: 0.79,
      material: 'plinth',
      isDoor: true,
    });
  }
  const edges = [lo, -16.7, -12.36, -8.03, -3.8, 0.05, 3.92, 8.24, 12.63, 17.02, hi];
  for (let i = 0; i < edges.length - 1; i++) {
    const a = edges[i],
      b = edges[i + 1],
      cx = (a + b) * 0.5,
      central = i >= 3 && i <= 5;
    bay(out, cfg, {
      a,
      b,
      y: 3.98,
      Y: 8.97,
      cx,
      width: central ? 1.89 : 1.78,
      low: 4.39,
      high: 7.47,
      rise: 0.7,
      central,
      pointed: true,
    });
    const topCenter = i >= 3 && i <= 5;
    bay(out, cfg, {
      a,
      b,
      y: 8.96,
      Y: eaves,
      cx,
      width: topCenter ? 1.93 : 1.76,
      low: 9.72,
      high: 13.21,
      rise: topCenter ? 0.84 : 0.39,
      central: topCenter,
    });
    if (cfg.depth >= 2) {
      const x = a + 0.11;
      if (i > 0 && i < 8)
        box(
          out,
          'trim',
          x - 0.14,
          x + 0.14,
          9.64,
          13.89,
          front - 0.096,
          front + 0.05,
          shade(light, 0.95),
        );
    }
  }
  for (const [y, h] of [
    [3.99, 0.16],
    [8.78, 0.24],
    [9.47, 0.17],
    [13.86, 0.15],
    [14.22, 0.22],
  ])
    belt(out, lo - 0.025, hi + 0.025, y, h, front, 'trim', y < 9 ? oldBase : light);
  if (cfg.depth) {
    for (const a of [-15.05, 0, 15.05])
      facadeRelief(out, cfg, a, a === 0 ? 11.9 : 10.92, 7.63, a === 0 ? 1.05 : 0.72);
    balcony(out, -12.55, 9.12, 9.62, cfg, true);
    balcony(out, 0.075, 10.68, 9.58, cfg);
    balcony(out, 13.47, 8.3, 9.62, cfg, true);
    balcony(out, -12.3, 8.1, 4.26, cfg, true);
    balcony(out, 0, 9.77, 4.25, cfg, true);
  } else {
    box(out, 'trim', -5.22, 5.24, 9.37, 9.64, front - 0.84, front + 0.01, light);
  }
}

function slopingRoof(out, a, b, z, Z0, y, Y, h, cfg) {
  const back = Z0,
    ctr = (z + Z0) * 0.5;
  const left = P(a, y, z),
    right = P(b, y, z),
    farLeft = P(a, y, back),
    farRight = P(b, y, back);
  const hL = P(a + h, Y, ctr),
    hR = P(b - h, Y, ctr);
  tri(out, 'tile', left, farLeft, hL, tile);
  // Two long hipped planes and both end triangles use the same clay tile graph.
  quad4(out, 'tile', left, hL, hR, right, tile);
  quad4(out, 'tile', farRight, hR, hL, farLeft, shade(tile, 0.93));
  tri(out, 'tile', right, hR, farRight, shade(tile, 0.95));
  if (cfg.roof) {
    box(out, 'tile', a + h, b - h, Y - 0.04, Y + 0.07, ctr - 0.062, ctr + 0.062, tile);
  }
}

function rearWindows(out, a, b, z, row, cfg) {
  if (cfg.depth === 0) return;
  const y = 11.34,
    n = row;
  for (let i = 1; i <= n; i++) {
    const x = mix(a, b, i / (n + 1)),
      w = 0.44 + noise(i, n) * 0.22;
    quad4(
      out,
      'glass',
      P(x - w, y, z),
      P(x + w, y, z),
      P(x + w, y + 1.08, z),
      P(x - w, y + 1.08, z),
      glass,
    );
    if (cfg.depth >= 2)
      box(out, 'trim', x - w - 0.09, x + w + 0.09, y - 0.12, y + 0.02, z - 0.062, z + 0.11, stone);
  }
}
function endWindows(out, cfg) {
  if (cfg.depth < 2) return;
  const rows = [
    [[-8.16, -6.49, -4.82, -3.12, -1.32], 10.61, 12.96],
    [[-7.06, -5.1, -3.18], 6.55, 8.65],
  ];
  for (const sign of [-1, 1])
    for (const [centers, low, top] of rows) {
      for (const [i, z] of centers.entries()) {
        if (sign < 0 && centers.length === 3 && i === 2) continue;
        const w = centers.length === 5 ? 0.95 : 1.15,
          rise = centers.length === 5 ? 0.39 : 0.51;
        const x = sign * 21.469,
          spring = top - rise;
        const C = (u, y, d = 0) => P(x + sign * d, y, z + sign * u);
        const a = C(w / 2, low),
          b = C(-w / 2, low),
          c = C(-w / 2, spring),
          d = C(w / 2, spring);
        quad4(out, 'glass', a, b, c, d, glass);
        const ar = arch(0, w, top, rise, Math.max(6, Math.floor(cfg.arc / 2)));
        for (let j = 0; j < ar.length - 1; j++) {
          const [u, y] = ar[j],
            [v, Y] = ar[j + 1];
          tri(out, 'glass', C(0, spring), C(v, Y), C(u, y), glass);
          quad4(
            out,
            'trim',
            C(v, Y, 0.029),
            C(u, y, 0.029),
            C(u * 1.14, y + 0.1, 0.035),
            C(v * 1.14, Y + 0.1, 0.035),
            light,
          );
        }
        const [l, r] = [z - w / 2 - 0.074, z + w / 2 + 0.074],
          xx = Math.min(x, x + sign * 0.115),
          XX = Math.max(x, x + sign * 0.115);
        box(out, 'trim', xx, XX, low - 0.107, low + 0.028, l, r, light);
        box(
          out,
          'wood',
          xx,
          xx + 0.036,
          low + 0.02,
          spring - 0.037,
          z - 0.035,
          z + 0.035,
          greenWood,
        );
      }
    }
}
function rear(out, cfg) {
  box(out, 'limestone', -21.46, -10.07, 3.76, 13.61, 0.47, 8.95, stone);
  box(out, 'limestone', 4.92, 19.72, 3.02, 13.83, 0.43, 8.76, ivory);
  box(out, 'plinth', -10.08, 4.95, 3.88, 10.12, 0.47, 6.97, oldBase);
  box(out, 'limestone', -5.81, 2.12, 7.36, 12.55, 0.55, 3.36, stone);
  slopingRoof(out, -21.52, -9.98, 0.32, 9.03, 13.64, 15.12, 2.91, cfg);
  slopingRoof(out, 4.86, 19.76, 0.27, 8.87, 13.83, 15.74, 3.19, cfg);
  rearWindows(out, -21.46, -10.07, 8.958, 3, cfg);
  rearWindows(out, 4.92, 19.72, 8.768, 4, cfg);
  rearWindows(out, -5.81, 2.12, 3.368, 2, cfg);
  if (cfg.depth) {
    box(out, 'trim', -10.11, 4.97, 10.04, 10.25, 6.73, 7.04, light);
    const edge = 'plinth';
    const n = cfg.depth === 1 ? 8 : 15;
    for (let i = 0; i < n; i++) {
      const bottom = 0.53 + (i * 8.7) / n,
        top = bottom + 8.7 / n + 0.01;
      const y = 6.48 + (i * 2.87) / n;
      box(out, edge, 19.92, 21.51, 5.95, y, bottom, top, shade(oldBase, 0.94 + noise(i, 2) * 0.11));
    }
    box(out, edge, 19.92, 21.51, 6, 9.16, 8.55, 9.21, oldBase);
  }
}

function streetApron(out, cfg) {
  const N = cfg.depth === 0 ? 4 : 10;
  const outside = (x) => {
    const row = plan.outerApron;
    const u = (x + 21.49) * ((row.length - 1) / 42.98);
    const i = Math.min(row.length - 2, Math.floor(u));
    return mix(row[i], row[i + 1], u - i);
  };
  for (let i = 0; i < N; i++) {
    const a = mix(-21.49, 21.49, i / N),
      b = mix(-21.49, 21.49, (i + 1) / N),
      z = -11.435;
    quad4(
      out,
      'plinth',
      P(a, outside(a), z),
      P(a, ground(a) + 0.046, front + 0.1),
      P(b, ground(b) + 0.046, front + 0.1),
      P(b, outside(b), z),
      shade(oldBase, 0.94 + noise(i, 4) * 0.08),
    );
  }
}

function build(out, cfg) {
  streetFace(out, cfg);
  endWindows(out, cfg);
  rear(out, cfg);
  slopingRoof(out, span[0] - 0.11, span[1] + 0.11, front - 0.13, 0.64, eaves, ridge, 4.9, cfg);
  streetApron(out, cfg);
}
export const buildSkyline = (out) => build(out, profiles[0]);
export const buildDistrict = (out) => build(out, profiles[1]);
export const buildStreet = (out) => build(out, profiles[2]);
export const buildCloseup = (out) => build(out, profiles[3]);
export const buildMaster = buildCloseup;
