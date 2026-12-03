import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rose: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.38 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.87 },
};

const { axis, front, geometry } = site;
const { frontV, rearV, left, right, channels } = geometry;
const P = (x, y, z) => [axis[0] * x + front[0] * z, y, axis[1] * x + front[1] * z];
const XZ = (x, z) => [P(x, 0, z)[0], P(x, 0, z)[2]];
const local = { P };
const faceFront = (z) => facade(XZ(0, z), axis);
const faceRear = (z) =>
  facade(
    XZ(0, z),
    axis.map((x) => -x),
  );
const westSide = (x) => facade(XZ(x, 0), front);
const eastSide = (x) =>
  facade(
    XZ(x, 0),
    front.map((x) => -x),
  );
const pink = rgb('d4b1a5'),
  darkPink = rgb('b69488'),
  pale = rgb('e2c9b9'),
  rock = rgb('9b9381'),
  damp = rgb('6a6760'),
  brick = rgb('ab735f'),
  cap = rgb('638079'),
  iron = rgb('4a5553'),
  roof = rgb('404f55'),
  lantern = rgb('8b6b51');
const panes = ['51666a', '566a6d', '506469', '5a6b70', '55696b'].map(rgb);
const fade = (c, f) => c.map((x) => x * f);
const mix = (a, b, u) => a + (b - a) * u;
const block = (out, s, a, b, y, h, c, d, color, base = false) =>
  fbox(out, s, local, a, b, y, h, c, d, color, { bottom: base });
function panel(out, F, slot, a, b, y, h, d, color) {
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), color);
}
function facetedArch(x, width, rise, spring, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI - (Math.PI * i) / n;
    return [x + width * 0.5 * Math.cos(t), spring + rise * Math.sin(t)];
  });
}

function insetArch(
  out,
  level,
  F,
  { a, b, center, width, low, spring, top, rise, colour = panes[0], door = false },
) {
  const n = [4, 6, 9, 13][level],
    r = width / 2,
    d = level === 0 ? 0.013 : -0.14;
  const points = facetedArch(center, width, rise, spring, n);
  const mat = door ? 'timber' : 'glass';
  if (level === 0) {
    panel(out, F, 'rose', a, b, low, top, 0, pink);
  } else {
    panel(out, F, 'rose', a, center - r, low, top, 0, pink);
    panel(out, F, 'rose', center + r, b, low, top, 0, pink);
  }
  panel(out, F, mat, center - r, center + r, low, spring, d, colour);
  for (let i = 0; i < n; i++) {
    const [x, y] = points[i],
      [u, h] = points[i + 1];
    tri(out, mat, F.P(center, spring, d), F.P(u, h, d), F.P(x, y, d), colour);
    if (level === 0) continue;
    quad4(out, 'rose', F.P(x, y, 0), F.P(u, h, 0), F.P(u, top, 0), F.P(x, top, 0), pink);
    quad4(
      out,
      'rose',
      F.P(u, h, d),
      F.P(x, y, d),
      F.P(x, y, -0.005),
      F.P(u, h, -0.005),
      fade(pale, 0.88),
    );
    const tx = (x - center) / r,
      tu = (u - center) / r;
    quad4(
      out,
      'rose',
      F.P(x, y, 0.034),
      F.P(u, h, 0.034),
      F.P(center + tu * (r + 0.154), h + Math.max(0, (h - spring) / rise) * 0.14, 0.034),
      F.P(center + tx * (r + 0.154), y + Math.max(0, (y - spring) / rise) * 0.14, 0.034),
      fade(pale, 0.977 + (i % 3) * 0.017),
    );
  }
  if (level === 0) return;
  for (const x of [center - r, center + r]) {
    fbox(out, 'rose', F, x - 0.027, x + 0.027, low, spring, d, 0.057, fade(pale, 0.9));
  }
  fbox(out, 'rose', F, center - r - 0.087, center + r + 0.087, low - 0.107, low, d, 0.111, pale);
  if (door) {
    fbox(
      out,
      'edge',
      F,
      center + 0.18,
      center + 0.25,
      low + 0.94,
      low + 1.014,
      d + 0.02,
      d + 0.061,
      iron,
    );
    return;
  }
  if (level === 1) return;
  for (const a of [-1 / 3, 0, 1 / 3]) {
    const u = center + a * r;
    panel(
      out,
      F,
      'edge',
      u - 0.019,
      u + 0.019,
      low + 0.026,
      spring + rise * Math.sqrt(1 - a * a) - 0.02,
      d + 0.012,
      iron,
    );
  }
  const count = Math.max(2, Math.round((spring - low) / 0.49));
  for (let j = 1; j <= count; j++) {
    const y = mix(low, spring, j / (count + 1));
    panel(
      out,
      F,
      'edge',
      center - r + 0.025,
      center + r - 0.025,
      y - 0.017,
      y + 0.017,
      d + 0.015,
      iron,
    );
  }
}

function oculus(out, level, F, x, y, r) {
  const n = [6, 8, 12, 20][level],
    d = 0.025;
  for (let j = 0; j < n; j++) {
    const a = (2 * Math.PI * j) / n,
      b = (2 * Math.PI * (j + 1)) / n;
    const point = (t, R, D) => F.P(x + R * Math.cos(t), y + R * Math.sin(t), D);
    tri(out, 'glass', F.P(x, y, d), point(a, r, d), point(b, r, d), panes[1]);
    if (level > 0) {
      const rr = r + (j % 3 === 0 ? 0.205 : 0.153);
      quad4(
        out,
        'brick',
        point(b, r, d + 0.008),
        point(a, r, d + 0.008),
        point(a, rr, 0.103),
        point(b, rr, 0.103),
        fade(brick, 0.94 + 0.016 * (j % 5)),
      );
    }
  }
  if (level > 1) {
    panel(out, F, 'edge', x - 0.022, x + 0.022, y - r + 0.013, y + r - 0.013, d + 0.013, iron);
    panel(out, F, 'edge', x - r + 0.012, x + r - 0.012, y - 0.019, y + 0.019, d + 0.016, iron);
  }
}

function undercroft(out, level) {
  const F = faceFront(frontV);
  const slabY = 0.56,
    bottom = -4.81,
    back = frontV - 4.6;
  let x = left;
  for (const [a, b, spring, rise] of channels) {
    block(out, 'stone', x, a, bottom, slabY, back, frontV, rock);
    const n = [5, 9, 14, 20][level],
      c = (a + b) / 2;
    const p = facetedArch(c, b - a, rise, spring, n);
    for (let i = 0; i < n; i++) {
      const [u, y] = p[i],
        [v, h] = p[i + 1];
      quad4(
        out,
        'stone',
        P(u, y, frontV),
        P(v, h, frontV),
        P(v, slabY, frontV),
        P(u, slabY, frontV),
        rock,
      );
      quad4(
        out,
        'stone',
        P(v, h, frontV),
        P(u, y, frontV),
        P(u, y, back),
        P(v, h, back),
        fade(damp, 0.91 + 0.018 * (i % 5)),
      );
      if (level > 0) {
        const uu = c + (u - c) * 1.035,
          vv = c + (v - c) * 1.035;
        quad4(
          out,
          'stone',
          P(u, y, frontV + 0.067),
          P(v, h, frontV + 0.067),
          P(vv, h + 0.102, frontV + 0.109),
          P(uu, y + 0.102, frontV + 0.109),
          fade(rock, 0.94 + 0.024 * (i % 4)),
        );
      }
    }
    panel(out, F, 'stone', a, b, bottom, slabY, -4.61, fade(damp, 0.83));
    x = b;
  }
  block(out, 'stone', x, right, bottom, slabY, back, frontV, rock);
  block(out, 'stone', left, right, bottom, slabY, rearV, back - 0.017, damp);
  block(
    out,
    'stone',
    left - 0.018,
    right + 0.018,
    0.195,
    0.545,
    frontV - 0.024,
    frontV + 0.104,
    pale,
  );
  if (level > 0) {
    const a = left + 0.09,
      b = right - 0.09;
    for (let j = 1; j < 14; j++) {
      const u = mix(a, b, j / 14);
      panel(out, F, 'stone', u - 0.014, u + 0.014, 0.22, 0.535, 0.111, fade(rock, 0.89));
    }
  }
}

function crown(out, level, F, a, b, y, count) {
  fbox(out, 'brick', F, a, b, y, y + 0.58, -0.33, 0.024, brick);
  const cells = level === 0 ? Math.ceil(count / 2) : count;
  const pitch = (b - a) / cells;
  for (let i = 0; i < cells; i++) {
    const x = a + pitch * i,
      w = pitch * (level > 0 ? 0.58 : 0.57);
    fbox(
      out,
      'brick',
      F,
      x,
      x + w,
      y + 0.58,
      y + 1.38,
      -0.31,
      0.026,
      fade(brick, 0.95 + 0.025 * (i % 4)),
    );
    if (level === 0) continue;
    fbox(out, 'edge', F, x - 0.036, x + w + 0.036, y + 1.38, y + 1.445, -0.36, 0.064, cap);
  }
}

function riverWall(out, level) {
  const F = faceFront(frontV);
  const lower = 2.62,
    top = 9.55;
  const range = [-15.7, 15.22],
    slots = [-14.82, -12.82, -10.75, -7.44, -5.35, -3.26, 0.06, 2.18, 4.27, 7.58, 9.68];
  panel(out, F, 'rose', left, right, 0.55, lower, 0, pink);
  panel(out, F, 'rose', left, right, top, 12.77, 0, pink);
  panel(out, F, 'rose', left, range[0], lower, top, 0, pink);
  panel(out, F, 'rose', range[1], 16.46, lower, top, 0, pink);
  insetArch(out, level, F, {
    a: 16.46,
    b: right,
    center: 17.53,
    width: 1.22,
    low: lower,
    spring: 8.12,
    top,
    rise: 0.66,
    colour: panes[2],
  });
  oculus(out, level, F, 17.5, 10.91, 0.54);
  for (let i = 0; i < slots.length; i++) {
    const center = slots[i],
      a = i === 0 ? range[0] : (slots[i - 1] + center) / 2,
      b = i === slots.length - 1 ? range[1] : (center + slots[i + 1]) / 2;
    insetArch(out, level, F, {
      a,
      b,
      center,
      width: 1.41,
      low: lower,
      spring: 8.06,
      top,
      rise: 0.74,
      colour: panes[i % panes.length],
    });
  }
  for (const x of [-14.8, -10.85, -6.91, -2.97, 0.98, 4.92, 8.86])
    oculus(out, level, F, x, 10.91, 0.54);
  crown(out, level, F, left + 0.08, right - 0.02, 12.77, 14);
  if (level > 1) {
    for (const u of [-13.71, -3.08, 5.83, 10.17, 13.83]) {
      panel(out, F, 'rose', u - 0.058, u + 0.05, 9.55, 12.735, 0.009, fade(darkPink, 1.12));
    }
    fbox(out, 'rose', F, left + 0.04, right - 0.04, 0.899, 0.983, -0.012, 0.108, fade(pale, 0.94));
  }
}

function roundTower(out, level, x, z, rise) {
  const n = [8, 11, 17, 24][level],
    y0 = 0.58,
    y1 = rise;
  const R = 1.05;
  const ring = (y, r) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-2 * Math.PI * i) / n;
      return P(x + r * Math.cos(a), y, z + r * Math.sin(a));
    });
  if (level === 0) {
    loft(out, 'brick', [ring(y0, R * 0.985), ring(y1 + 0.49, R * 1.07)], brick);
    return;
  }
  loft(
    out,
    'brick',
    [
      ring(y0, R * 0.985),
      ring(y1 - 1.25, R),
      ring(y1 - 1.06, R * 1.075),
      ring(y1 - 0.02, R * 1.075),
    ],
    brick,
  );
  for (let j = 0; j < n; j++) {
    if (j % 2 !== 0) continue;
    const a = (-2 * Math.PI * j) / n,
      b = (-2 * Math.PI * (j + 1)) / n;
    const lo = (t, r, y) => P(x + r * Math.cos(t), y, z + r * Math.sin(t));
    const points = (y) => [
      lo(a, R * 0.79, y),
      lo(a, R * 1.075, y),
      lo(b, R * 1.075, y),
      lo(b, R * 0.79, y),
    ];
    loft(out, 'brick', [points(y1 - 0.06), points(y1 + 0.74)], brick);
    loft(out, 'edge', [points(y1 + 0.742), points(y1 + 0.82)], cap);
  }
  if (level > 0) beam(out, 'edge', P(x, y1 + 0.49, z), P(x, y1 + 2.08, z), 0.023, 0.023, iron);
  if (level > 1) {
    for (const y of [5.4, 8.9, 11.22]) oculus(out, level, faceFront(z + R * 0.989), x, y, 0.133);
  }
}

function steepPavilion(out, level) {
  const a = 11.9,
    b = 17.72,
    v = 3.2,
    w = 8.42,
    e = 14.23,
    h = 19.27;
  block(out, 'brick', a, b, 12.08, e, v, w, brick);
  const u = (a + b) / 2,
    z = (v + w) / 2;
  const tip = P(u, h, z);
  const A = P(a, e, w),
    B = P(b, e, w),
    C = P(b, e, v),
    D = P(a, e, v);
  for (const [x, y, f] of [
    [A, B, 1],
    [B, C, 0.94],
    [C, D, 0.89],
    [D, A, 0.97],
  ])
    tri(out, 'roof', x, y, tip, fade(roof, f));
  if (level > 1) {
    for (const [x, z] of [
      [a, w],
      [b, w],
      [b, v],
      [a, v],
    ])
      beam(
        out,
        'edge',
        P(x, e + 0.035, z),
        P(u, h + 0.022, (w + v) / 2),
        0.048,
        0.057,
        fade(roof, 0.76),
      );
    for (const u of [13.05, 16.17])
      panel(out, faceFront(w), 'glass', u - 0.26, u + 0.26, 13.03, 13.56, 0.006, panes[0]);
    beam(out, 'edge', P(u, h - 0.01, z), P(u, h + 0.75, z), 0.045, 0.043, iron);
  }
}

function bodyElse(out, level) {
  const N = westSide(left),
    S = eastSide(right),
    B = faceRear(rearV);
  for (const [F, a, b, wasNorth] of [
    [N, rearV, frontV, true],
    [S, -frontV, -rearV, false],
  ]) {
    const k = wasNorth ? -1.68 : -2.83;
    const from = wasNorth ? 0.89 : 2.33;
    panel(out, F, 'rose', a, b, 0.55, from, 0, pink);
    insetArch(out, level, F, {
      a,
      b,
      center: k,
      width: wasNorth ? 1.62 : 1.39,
      low: from,
      spring: wasNorth ? 3.35 : 7.46,
      top: 9.56,
      rise: 0.78,
      colour: wasNorth ? rgb('5f6353') : panes[3],
      door: wasNorth,
    });
    panel(out, F, 'rose', a, b, 9.56, 12.77, 0, pink);
    for (const u of [-5, 3.91]) oculus(out, level, F, u, 10.91, 0.53);
    crown(out, level, F, a, b, 12.77, 6);
    if (level > 0 && wasNorth) {
      fbox(out, 'stone', F, k - 1.05, k + 1.02, 0.69, from, -0.21, 0.38, pale);
      for (let i = 0; i < 3; i++)
        fbox(
          out,
          'stone',
          F,
          k - 0.92,
          k + 0.93,
          0.21 + i * 0.154,
          0.369 + i * 0.155,
          0.38 + (2 - i) * 0.23,
          0.59 + (2 - i) * 0.23,
          rock,
        );
    }
  }
  panel(out, B, 'rose', -right, -left, 0.55, 12.77, 0, fade(pink, 0.95));
  for (const x of [-14, -6, 2, 10]) oculus(out, level, B, x, 9.37, 0.42);
  crown(out, level, B, -right, -left, 12.77, 13);
  block(
    out,
    'roof',
    left + 0.058,
    right - 0.063,
    12.36,
    12.53,
    rearV + 0.083,
    frontV - 0.178,
    roof,
  );
  if (level > 1) {
    for (const [a, b, v, w] of [
      [-15.18, -11.62, -5.21, -2.83],
      [-6.42, 3.52, -3.3, 1.36],
    ]) {
      block(out, 'roof', a, b, 12.52, 12.67, v, w, fade(roof, 1.16));
      for (let i = 1; i < 9; i++) {
        const x = mix(a, b, i / 9);
        block(out, 'edge', x - 0.018, x + 0.018, 12.67, 12.72, v, w, fade(roof, 0.88));
      }
    }
    const path = [
      [-15.84, 0.74],
      [10.14, 0.74],
    ];
    for (const x of [-15.84, -9.41, -3.08, 3.25, 10.14])
      block(out, 'edge', x - 0.038, x + 0.038, 0.67, 1.316, frontV + 0.107, frontV + 0.171, iron);
    beam(
      out,
      'edge',
      P(path[0][0], 1.312, frontV + 0.145),
      P(path[1][0], 1.312, frontV + 0.145),
      0.044,
      0.04,
      iron,
    );
  }
}

function model(out, level) {
  undercroft(out, level);
  riverWall(out, level);
  bodyElse(out, level);
  roundTower(out, level, -16.42, 7.68, 14.88);
  roundTower(out, level, 15.26, 7.68, 14.93);
  roundTower(out, level, 17.55, -6.83, 14.75);
  roundTower(out, level, -17.51, -6.81, 14.26);
  steepPavilion(out, level);
}

export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
