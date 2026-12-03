import {
  fbox,
  quad4,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.96 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  blue: { slot: 'trim', graph: 'wood_plain', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.84, metalness: 0.23 },
  louvers: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metalness: 0.42 },
  footing: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
};
const cream = [0.834, 0.748, 0.558],
  pale = [0.881, 0.792, 0.601],
  earth = [0.687, 0.545, 0.411];
const blue = [0.204, 0.433, 0.641],
  glint = [0.319, 0.556, 0.727],
  deepBlue = [0.121, 0.243, 0.389];
const iron = [0.274, 0.318, 0.324],
  wood = [0.376, 0.279, 0.193],
  roof = [0.653, 0.484, 0.333];
const baseBlue = [0.208, 0.412, 0.563],
  feet = [0.534, 0.448, 0.36];
const { width: W, depth: D, eave: E, ridge: R } = site,
  { base, u, v } = site.frame;
const xz = (x, z) => [base[0] + x * u[0] + z * v[0], base[1] + x * u[1] + z * v[1]];
const P = (x, y, z) => {
  const [a, b] = xz(x, z);
  return [a, y, b];
};
const f = (a, z, b, Q) => wallFace(xz(a, z), xz(b, Q));
const front = f(0, 0, W, 0);
const shade = (c, s) => c.map((x) => x * s);
const mix = (a, b, t) => a + (b - a) * t;
const random = (i) => ((i * 83 + (i % 7) * 49 + 32) % 151) / 150;
function strip(out, mat, F, a, b, lo, hi, d, c) {
  quad4(out, mat, F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d), c);
}

function shutter(out, F, x, w, h, detail) {
  const half = w * 0.5,
    y = 0.105,
    radius = 0.415,
    spring = h - radius;
  const a = x - half,
    b = x + half;
  const n = [4, 7, 12, 18][detail];
  const face = Array.from({ length: n + 1 }, (_, i) => {
    const angle = Math.PI * (1 - i / n);
    return [x + half * Math.cos(angle), spring + radius * Math.sin(angle)];
  });
  for (let i = 1; i < face.length; i++) {
    const [a, y] = face[i - 1],
      [b, Y] = face[i];
    quad4(out, 'brick', F.P(a, y), F.P(b, Y), F.P(b, E), F.P(a, E), cream);
    const q = ([a, b], d) => F.P(a, b, d);
    quad4(
      out,
      'lime',
      q([b, Y], 0),
      q([a, y], 0),
      q([a, y], -0.18),
      q([b, Y], -0.18),
      shade(cream, 0.73),
    );
    quad4(
      out,
      'blue',
      F.P(a, spring - 0.018, -0.17),
      F.P(b, spring - 0.018, -0.17),
      F.P(b, Y, -0.17),
      F.P(a, y, -0.17),
      shade(blue, 0.98 + i * 0.006),
    );
    if (detail >= 1) {
      const outward = (s, h) => F.P(x + (s - x) * 1.067, h + 0.102, 0.012);
      quad4(
        out,
        'brick',
        F.P(a, y, 0.012),
        F.P(b, Y, 0.012),
        outward(b, Y),
        outward(a, y),
        shade(pale, 0.9 + 0.14 * random(i)),
      );
    }
  }
  strip(out, 'blue', F, a, b, y, spring, -0.17, blue);
  const verts = [
    [
      [a, y],
      [a, spring],
    ],
    [
      [b, spring],
      [b, y],
    ],
  ];
  for (const [[a, y], [b, Y]] of verts) {
    quad4(out, 'lime', F.P(b, Y), F.P(a, y), F.P(a, y, -0.18), F.P(b, Y, -0.18), shade(pale, 0.76));
  }
  if (detail >= 1) {
    fbox(
      out,
      'blue',
      F,
      a - 0.047,
      a + 0.029,
      y,
      spring + 0.005,
      -0.179,
      -0.085,
      shade(deepBlue, 1.11),
    );
    fbox(
      out,
      'blue',
      F,
      b - 0.029,
      b + 0.047,
      y,
      spring + 0.005,
      -0.179,
      -0.085,
      shade(deepBlue, 1.11),
    );
    for (const y of [0.45, 1.32, 2.02])
      fbox(out, 'blue', F, a + 0.031, b - 0.032, y, y + 0.074, -0.171, -0.092, shade(blue, 0.91));
    fbox(
      out,
      'blue',
      F,
      x - 0.032,
      x + 0.032,
      0.14,
      h - 0.076,
      -0.173,
      -0.088,
      shade(deepBlue, 1.13),
    );
  }
  if (detail >= 2) {
    for (let i = 1; i <= 7; i++) {
      const t = i / 8,
        u = mix(a, b, t);
      const hi = spring + 0.415 * Math.sqrt(1 - (2 * t - 1) ** 2) - 0.032;
      strip(out, 'blue', F, u - 0.01, u + 0.01, 0.14, hi, -0.086, shade(deepBlue, 1.07));
    }
    for (const j of [-1, 1]) {
      const u = x + j * 0.11;
      fbox(out, 'louvers', F, u - 0.019, u + 0.019, 1.351, 1.46, -0.099, -0.061, iron);
    }
  }
}

function window(out, F, x, y, w, h, detail) {
  const a = x - w * 0.5,
    b = x + w * 0.5;
  strip(out, 'louvers', F, a, b, y, y + h, 0.01, shade(iron, 0.69));
  if (detail >= 1) {
    for (const u of [a, x - 0.022, b - 0.045])
      fbox(out, 'blue', F, u, u + 0.046, y - 0.054, y + h + 0.053, 0.016, 0.082, blue);
    for (const yy of [y - 0.045, y + h])
      fbox(out, 'blue', F, a - 0.049, b + 0.049, yy, yy + 0.047, 0.016, 0.082, blue);
    for (let i = 1; i <= (detail >= 2 ? 7 : 4); i++) {
      const Y = y + (i * h) / (detail >= 2 ? 8 : 5);
      quad4(
        out,
        'louvers',
        F.P(a + 0.052, Y - 0.032, 0.047),
        F.P(b - 0.052, Y - 0.032, 0.047),
        F.P(b - 0.052, Y + 0.038, 0.026),
        F.P(a + 0.052, Y + 0.038, 0.026),
        shade(iron, 0.94 + 0.28 * random(i)),
      );
    }
  }
}
function smallDoor(out, F, x, detail) {
  strip(out, 'blue', F, x - 0.425, x + 0.425, 0.099, 2.31, 0.012, blue);
  if (detail > 0) {
    for (const u of [x - 0.436, x + 0.387])
      fbox(out, 'blue', F, u, u + 0.053, 0.088, 2.358, 0.016, 0.066, shade(deepBlue, 1.15));
    fbox(out, 'blue', F, x - 0.437, x + 0.439, 2.305, 2.364, 0.011, 0.062, shade(deepBlue, 1.15));
    for (const Y of [0.49, 1.28, 1.96])
      strip(out, 'blue', F, x - 0.4, x + 0.41, Y, Y + 0.061, 0.042, shade(blue, 0.91));
  }
}

const glyphs = {
  M: [22, 31, 21, 17, 17],
  A: [14, 17, 31, 17, 17],
  U: [17, 17, 17, 17, 14],
  R: [30, 17, 30, 18, 17],
  E: [31, 16, 30, 16, 31],
  L: [16, 16, 16, 16, 31],
  F: [31, 16, 30, 16, 16],
  S: [15, 16, 14, 1, 30],
};
function nameplate(out, detail) {
  if (detail === 0) return;
  const center = 0.5 * W,
    start = center - 0.622,
    end = center + 0.622;
  fbox(out, 'lime', front, start, end, 3.177, 3.388, 0.002, 0.049, [0.868, 0.842, 0.755]);
  if (detail < 2) return;
  const text = 'MAUREL FRERES';
  const tile = 0.0139;
  const x0 = center - text.length * tile * 3;
  for (const [i, c] of Array.from(text).entries()) {
    if (!glyphs[c]) continue;
    for (const [row, mask] of glyphs[c].entries()) {
      for (let col = 0; col < 5; col++) {
        if ((mask & (16 >> col)) === 0) continue;
        const x = x0 + (i * 6 + col) * tile,
          y = 3.305 - row * tile;
        strip(out, 'blue', front, x, x + tile, y - tile, y, 0.051, shade(deepBlue, 0.83));
      }
    }
  }
  // Painted exhibition panel and entry frame observed beside the shutter.
  fbox(out, 'blue', front, W * 0.192, W * 0.281, 1.94, 2.69, 0.012, 0.085, shade(deepBlue, 1.18));
  fbox(out, 'lime', front, W * 0.205, W * 0.271, 2.01, 2.344, 0.086, 0.092, [0.742, 0.737, 0.63]);
}

function verticalFacade(out, detail) {
  const centers = [0.138, 0.499, 0.864].map((t) => t * W);
  let prev = 0;
  for (const [i, c] of centers.entries()) {
    const w = [1.94, 2.18, 1.96][i],
      a = c - w * 0.5,
      b = c + w * 0.5;
    strip(out, 'brick', front, prev, a, 0.02, E, 0, shade(cream, 0.94 + 0.08 * random(i + 9)));
    strip(out, 'brick', front, a, b, 0.02, 0.105, 0, shade(cream, 0.91));
    shutter(out, front, c, w, 2.66, detail);
    prev = b;
  }
  strip(out, 'brick', front, prev, W, 0.02, E, 0, cream);
  for (const t of [0.327, 0.663]) window(out, front, t * W, 1.25, 1.12, 1.27, detail);
  nameplate(out, detail);
  if (detail >= 2) {
    for (const [a, b, h] of [
      [0.03, W * 0.068, 0.5],
      [W * 0.192, W * 0.295, 0.55],
      [W * 0.586, W * 0.682, 0.46],
      [W * 0.902, W - 0.055, 0.54],
    ]) {
      const B = front.P(a, 0.245, 0.016),
        A = front.P(b, 0.245, 0.016),
        C = front.P(b, h * 0.71, 0.016);
      tri(out, 'lime', B, A, C, shade(earth, 1.08));
      tri(out, 'lime', B, C, front.P(mix(a, b, 0.37), h, 0.015), shade(earth, 1.11));
    }
  }
}

function shell(out, detail) {
  const underEave = E + ((R - E) * 0.41) / (D * 0.5 + 0.41);
  const set = [
    { F: f(0, -D, 0, 0), side: true },
    { F: f(W, 0, W, -D), side: true },
    { F: f(W, -D, 0, -D), side: false },
    { F: front, side: false, main: true },
  ];
  for (const { F, side, main } of set) {
    const span = F.length;
    if (!main) strip(out, 'brick', F, 0, span, 0.02, E, 0, shade(pale, 0.987));
    strip(out, 'brick', F, 0, span, E, underEave, 0, shade(pale, 0.94));
    if (side) tri(out, 'brick', F.P(0, underEave), F.P(span, underEave), F.P(span * 0.5, R), pale);
    if (!main) {
      const positions = side ? [0.24, 0.792] : [0.241, 0.69];
      if (side) smallDoor(out, F, 0.39 * span, detail);
      for (const t of positions) window(out, F, t * span, 1.36, 0.78, 1.16, detail);
    }
    fbox(out, 'footing', F, 0, F.length, -0.41, 0.221, -0.19, 0.074, baseBlue);
    if (detail >= 1) {
      const count = Math.floor(span / 0.448);
      for (let j = 0; j < count; j++) {
        const x = ((j + 0.5) * span) / count;
        fbox(
          out,
          'blue',
          F,
          x - 0.039,
          x + 0.039,
          E - 0.123,
          E - 0.067,
          -0.015,
          0.244,
          shade(wood, 0.86 + 0.18 * random(j)),
        );
      }
    }
  }
}

function gableRoof(out, detail) {
  const over = 0.43,
    overZ = 0.41;
  const L = -over,
    H = W + over,
    front = overZ,
    rear = -D - overZ,
    c = -D * 0.5;
  quad4(out, 'roof', P(L, E, front), P(H, E, front), P(H, R, c), P(L, R, c), roof);
  quad4(out, 'roof', P(H, E, rear), P(L, E, rear), P(L, R, c), P(H, R, c), shade(roof, 0.95));
  for (const f0 of [f(L, front, H, front), f(H, rear, L, rear)])
    fbox(out, 'blue', f0, 0, f0.length, E - 0.111, E - 0.031, -0.3, 0.05, wood);
  if (detail >= 1) {
    tube(
      out,
      'roof',
      P(L - 0.017, R + 0.014, c),
      P(H + 0.015, R + 0.014, c),
      0.071,
      shade(roof, 1.07),
      detail === 1 ? 5 : 7,
    );
    for (const x of [L, H])
      for (const z of [front, rear])
        tube(out, 'blue', P(x, E - 0.035, z), P(x, R - 0.036, c), 0.048, shade(wood, 0.9), 5);
  }
  if (detail >= 2) {
    const n = detail === 2 ? 24 : 42;
    for (let i = 0; i < n; i++) {
      const x = mix(L, H, (i + 0.5) / n);
      const tint = shade(roof, 0.87 + 0.21 * random(i));
      for (const [z, S] of [
        [front, -1],
        [rear, 1],
      ]) {
        const a = P(x - 0.029, E + 0.009, z + 0.015),
          b = P(x + 0.029, E + 0.009, z + 0.015);
        const Q = P(x + 0.029, E + 0.062, z + 0.157 * S),
          q = P(x - 0.029, E + 0.062, z + 0.157 * S);
        quad4(out, 'roof', ...(S === -1 ? [a, b, Q, q] : [b, a, q, Q]), tint);
      }
    }
  }
}

function foundation(out, detail) {
  fbox(out, 'footing', front, 0, W, -0.88, 0.047, -D, 0.047, feet);
  if (detail >= 1)
    fbox(out, 'footing', front, 0.018, W - 0.042, -0.18, 0.08, -0.022, 0.35, baseBlue);
  for (const t of [0.138, 0.499, 0.864])
    fbox(
      out,
      'footing',
      front,
      t * W - 1.1,
      t * W + 1.1,
      -0.19,
      0.086,
      0.017,
      0.62,
      shade(baseBlue, 1.04),
    );
}
function build(out, detail) {
  foundation(out, detail);
  verticalFacade(out, detail);
  shell(out, detail);
  gableRoof(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
