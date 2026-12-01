import {
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../enserkerk-plan.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.96 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  wood: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'enserkerk-dark-arched-glass', roughness: 0.37 },
  bell: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.81 },
};
const brick = rgb('785249'),
  brickDark = rgb('6f514b'),
  black = rgb('353639'),
  slate = rgb('4b555e');
const ivory = rgb('ddd9c7'),
  oldIvory = rgb('cfccb8'),
  blue = rgb('42555c'),
  olive = rgb('36433b');
const red = rgb('925c4f'),
  brass = rgb('b3a56c'),
  brown = rgb('68584a');
const [e, s] = plan.axis;
const map = (x, z) => [e[0] * x + s[0] * z, e[1] * x + s[1] * z];
const P = (x, y, z) => {
  const [a, b] = map(x, z);
  return [a, y, b];
};
const localFacade = (x, z, side = 0) => {
  const bases = [e, s, e.map((v) => -v), s.map((v) => -v)];
  return facade(map(x, z), bases[side]);
};
const add = (a, b) => a.map((v, i) => v + b[i]);
const across = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, value) => c.map((v) => v * value);
const faceFor = (a, b) => wallFace(plan.world[b], plan.world[a]);
const eave = 4.52;
const woodline = (out, F, u, v, lo, hi, depth, color = ivory, slot = 'wood') =>
  quad4(
    out,
    slot,
    F.P(u, lo, depth),
    F.P(v, lo, depth),
    F.P(v, hi, depth),
    F.P(u, hi, depth),
    color,
  );
function shell(out, detail) {
  const raw =
    detail === 0
      ? [0, 2, 3, 5, 10, 11, 13, 14, 30, 34, 39, 44, 57].map((i) => plan.world[i])
      : plan.world;
  const ring = outwardRing(raw);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (across(a, b) < 0.015) continue;
    const F = wallFace(a, b),
      g = F.length;
    woodline(out, F, 0, g, -0.28, 0.62, 0, tint(black, 0.94 + (i % 5) * 0.023), 'stone');
    woodline(out, F, 0, g, 0.62, eave, 0, tint(brick, 0.96 + (i % 7) * 0.012), 'brick');
    woodline(out, F, 0, g, eave - 0.121, eave + 0.124, 0.048, ivory);
    if (detail >= 2) {
      woodline(out, F, 0, g, eave - 0.146, eave - 0.125, 0.044, oldIvory);
      woodline(out, F, 0, g, 0.54, 0.61, 0.016, brown, 'brick');
    }
  }
}

const nave = [
  [-11.99, -1.81],
  [-10.0, -3.79],
  [0.55, -3.63],
  [0.55, 4.19],
  [-10.01, 4.19],
  [-11.99, 2.08],
];
const annex = [
  [0.49, -6.11],
  [9.48, -6.1],
  [9.48, 5.55],
  [0.49, 5.55],
];
function roofFace(out, points, color = slate) {
  const [a, b, c] = points;
  const signed = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  const ps = signed < 0 ? points : points.slice().reverse();
  if (ps.length === 4) quad4(out, 'slate', ...ps, color);
  else tri(out, 'slate', ...ps, color);
}
function verticalBeam(out, a, b, width, color, slot = 'wood') {
  const [x, , z] = a,
    [X, , Z] = b,
    delta = [Z - z, x - X];
  const l = Math.hypot(...delta);
  if (l < 1e-5) return;
  const off = [(delta[0] / l) * width, 0, (delta[1] / l) * width],
    shift = (p, f) =>
      add(
        p,
        off.map((v) => v * f),
      );
  quad4(out, slot, shift(a, 1), shift(a, -1), shift(b, -1), shift(b, 1), color);
}
function roof(out, detail) {
  const Y = eave + 0.1,
    ridge = plan.roofHeight;
  const n = nave.map(([x, z]) => P(x, Y, z)),
    m = annex.map(([x, z]) => P(x, Y - 0.025, z));
  const tip = P(-8.48, ridge, 0.18),
    valley = P(4.73, ridge, 0.18);
  roofFace(out, [n[0], n[5], tip], tint(slate, 0.92));
  roofFace(out, [n[0], tip, n[1]], slate);
  roofFace(out, [n[5], n[4], tip], tint(slate, 0.96));
  roofFace(out, [n[1], n[2], valley, tip], tint(slate, 1.045));
  roofFace(out, [n[4], tip, valley, n[3]], slate);
  const nw = P(5.01, 8.57, -2.3),
    sw = P(5.01, 8.57, 1.74);
  roofFace(out, [m[0], nw, m[1]], slate);
  roofFace(out, [m[1], nw, sw, m[2]], tint(slate, 0.99));
  roofFace(out, [m[2], sw, m[3]], tint(slate, 0.96));
  roofFace(out, [m[3], sw, nw, m[0]], tint(slate, 1.04));
  if (detail >= 1) {
    for (const [x, z] of [nave[0], nave[5], nave[1], nave[4]]) {
      verticalBeam(
        out,
        P(x, Y + 0.024, z),
        P(-8.48, ridge + 0.044, 0.18),
        detail >= 2 ? 0.054 : 0.036,
        ivory,
      );
    }
    for (const [a, b] of [
      [0, nw],
      [1, nw],
      [2, sw],
      [3, sw],
    ]) {
      const p = m[a];
      verticalBeam(out, add(p, [0, 0.017, 0]), add(b, [0, 0.048, 0]), 0.046, ivory);
    }
    verticalBeam(
      out,
      P(-8.44, ridge + 0.06, 0.18),
      P(4.7, ridge + 0.06, 0.18),
      0.055,
      tint(slate, 1.3),
      'iron',
    );
  }
  const chimney = localFacade(4.88, -2.24);
  fbox(out, 'brick', chimney, -0.415, 0.415, 8.17, 9.81, -0.35, 0.35, brickDark);
  fbox(out, 'stone', chimney, -0.465, 0.465, 9.76, 9.88, -0.4, 0.4, oldIvory);
  if (detail >= 2) {
    fbox(out, 'brick', chimney, -0.335, 0.335, 9.8, 9.98, -0.27, 0.26, brick);
    for (const side of [-1, 1]) {
      const l = localFacade(4.73, side * 5.15, side < 0 ? 2 : 0);
      if (side < 0) fbox(out, 'wood', l, -0.34, 0.34, 5.55, 6.72, -0.21, 0.04, ivory);
      else fbox(out, 'wood', l, -0.34, 0.34, 5.5, 6.65, -0.2, 0.04, ivory);
      opening(out, l, 0, 5.67, 0.42, 0.82, {
        glassSlot: 'glass',
        frameSlot: 'wood',
        frameWidth: 0.037,
        frameDepth: 0.061,
        d: 0.054,
        sill: false,
        glass: blue,
        mullions: 1,
      });
    }
  }
}
const south = [
  [18, 19],
  [22, 23],
  [26, 27],
  [14, 15],
];
const north = [
  [46, 47],
  [50, 51],
  [54, 55],
  [1, 2],
];
function roundWindow(out, F, u, base, w, h, detail) {
  const dense = detail >= 2;
  opening(out, F, u, base, w, h, {
    head: 'round',
    glassSlot: 'glass',
    frameSlot: 'wood',
    glass: tint(blue, detail === 0 ? 0.85 : 0.74),
    frame: ivory,
    frameWidth: dense ? 0.044 : 0.038,
    frameDepth: dense ? 0.051 : 0.029,
    sill: false,
    d: 0.021,
    mullions: dense ? 3 : 1,
    transoms: dense ? 4 : 1,
    mullionColor: ivory,
  });
  if (detail >= 2) {
    const r = w * 0.5,
      spring = base + h - r;
    woodline(
      out,
      F,
      u - r - 0.06,
      u + r + 0.06,
      base - 0.08,
      base - 0.018,
      0.055,
      tint(black, 1.08),
      'stone',
    );
    const n = detail === 3 ? 6 : 4;
    for (let i = 1; i < n; i++) {
      const a = (Math.PI * i) / n,
        x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      const ps = [
        F.P(u - 0.016, spring, 0.064),
        F.P(u + 0.016, spring, 0.064),
        F.P(u + x + 0.022, spring + y - 0.053, 0.064),
        F.P(u + x - 0.022, spring + y - 0.053, 0.064),
      ];
      quad4(out, 'wood', ...ps, oldIvory);
    }

    if (detail === 3) {
      const c = F.P(u, spring + 0.27, 0.069);
      const g = facade([c[0], c[2]], F.along);
      for (let k = 0; k < 10; k++) {
        const a = (k * Math.PI) / 5,
          b = ((k + 1) * Math.PI) / 5;
        const t = (p, r) => g.P(Math.cos(p) * r, spring + 0.27 + Math.sin(p) * r, 0);
        quad4(out, 'wood', t(a, 0.142), t(b, 0.142), t(b, 0.168), t(a, 0.168), ivory);
      }
    }
  }
}
function fenestration(out, detail) {
  for (const edge of [...south, ...north, [31, 32], [41, 42]]) {
    const F = faceFor(...edge);
    const u = F.length * 0.5,
      w = Math.min(1.38, F.length * 0.72);
    roundWindow(out, F, u, 1.4, w, 2.62, detail);
  }
  const entry = faceFor(36, 37),
    u = entry.length * 0.5;
  roundWindow(out, entry, u, 2.39, 1.0, 1.69, detail);
  woodline(out, entry, u - 0.56, u + 0.56, 0.17, 2.28, 0.028, olive);
  fbox(out, 'wood', entry, u - 0.64, u - 0.53, 0.15, 2.28, 0.009, 0.078, oldIvory);
  fbox(out, 'wood', entry, u + 0.53, u + 0.64, 0.15, 2.28, 0.009, 0.078, oldIvory);
  fbox(out, 'stone', entry, u - 0.68, u + 0.68, 2.24, 2.33, 0.008, 0.094, oldIvory);
  fbox(out, 'stone', entry, u - 0.72, u + 0.72, -0.023, 0.17, 0.0, 0.328, black);
  if (detail >= 1) {
    const casing = (F, u, y, w, h) => {
      opening(out, F, u, y, w, h, {
        glassSlot: 'glass',
        frameSlot: 'wood',
        glass: blue,
        frame: oldIvory,
        frameWidth: 0.037,
        frameDepth: 0.044,
        sill: false,
        d: 0.023,
        mullions: 1,
        transoms: detail >= 2 ? 2 : 1,
      });
      woodline(out, F, u - w * 0.6, u + w * 0.6, y - 0.083, y - 0.03, 0.045, black, 'stone');
    };
    for (const F of [faceFor(3, 4), faceFor(10, 11)]) {
      for (const portion of [0.43, 0.76]) casing(F, F.length * portion, 1.17, 1.11, 2.43);
    }

    for (const F of [faceFor(5, 6), faceFor(9, 10)]) casing(F, F.length * 0.46, 1.32, 1.0, 2.05);
    if (detail >= 2) {
      for (const F of [faceFor(3, 4), faceFor(10, 11)]) {
        const c = F.length * 0.12;
        woodline(out, F, c - 0.4, c + 0.4, 0.11, 2.14, 0.04, olive);
        opening(out, F, c, 3.55, 0.58, 0.68, {
          head: 'round',
          glassSlot: 'glass',
          frameSlot: 'wood',
          frameWidth: 0.045,
          frameDepth: 0.044,
          sill: false,
          d: 0.026,
          glass: blue,
        });
      }
    }
  }
}
function clock(out, F, detail) {
  const y = 9.44,
    r = 0.428,
    d = 0.733,
    N = detail === 3 ? 26 : 16;
  for (let i = 0; i < N; i++) {
    const a = (i * 2 * Math.PI) / N,
      b = ((i + 1) * 2 * Math.PI) / N;
    const p = (angle, scale, depth) =>
      F.P(Math.sin(angle) * r * scale, y + Math.cos(angle) * r * scale, depth);
    tri(out, 'iron', F.P(0, y, d), p(b, 1, d), p(a, 1, d), black);
    if (detail >= 1)
      quad4(
        out,
        'iron',
        p(b, 0.95, d + 0.004),
        p(a, 0.95, d + 0.004),
        p(a, 1, d + 0.004),
        p(b, 1, d + 0.004),
        brass,
      );
  }
  if (detail >= 1) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        l = i % 3 === 0 ? 0.112 : 0.064;
      const at = (offset, radius) =>
        F.P(
          Math.sin(a) * radius + Math.cos(a) * offset,
          y + Math.cos(a) * radius - Math.sin(a) * offset,
          d + 0.012,
        );
      quad4(
        out,
        'iron',
        at(-0.019, 0.35 - l),
        at(0.019, 0.35 - l),
        at(0.019, 0.35),
        at(-0.019, 0.35),
        brass,
      );
    }
    const hand = (dx, dy) => {
      const low = F.P(-0.019, y - 0.019, d + 0.021),
        hi = F.P(0.019, y + 0.019, d + 0.021);
      quad4(
        out,
        'iron',
        low,
        hi,
        F.P(dx + 0.014, y + dy + 0.012, d + 0.021),
        F.P(dx - 0.014, y + dy - 0.012, d + 0.021),
        brass,
      );
    };
    hand(0.21, 0.15);
    hand(-0.1, 0.3);
  }
}
function turret(out, detail) {
  const [x, z] = plan.turretCenter,
    center = localFacade(x, z);
  const pad = (slot, width, a, b, color) =>
    fbox(out, slot, center, -width, width, a, b, -width, width, color);
  pad('wood', 0.727, 8.15, 10.109, ivory);
  const steps = detail === 0 ? 6 : 13,
    from = 10.33,
    to = 11.73;
  for (let side = 0; side < 4; side++) {
    const F = localFacade(x, z, side);
    woodline(out, F, -0.59, 0.59, 8.91, 9.99, 0.729, black, 'iron');
    clock(out, F, detail);
    for (const side of [-1, 1])
      fbox(out, 'wood', F, side * 0.58 - 0.084, side * 0.58 + 0.084, from, to, 0.49, 0.661, ivory);
    const apex = (x) => 11.04 + 0.43 * Math.sqrt(Math.max(0, 1 - (x / 0.51) ** 2));
    for (let i = 0; i < steps; i++) {
      const a = mix(-0.51, 0.51, i / steps),
        b = mix(-0.51, 0.51, (i + 1) / steps);
      quad4(
        out,
        'wood',
        F.P(a, apex(a), 0.665),
        F.P(b, apex(b), 0.665),
        F.P(b, to, 0.665),
        F.P(a, to, 0.665),
        ivory,
      );
      if (detail >= 2)
        quad4(
          out,
          'wood',
          F.P(a, apex(a), 0.47),
          F.P(b, apex(b), 0.47),
          F.P(b, apex(b), 0.665),
          F.P(a, apex(a), 0.665),
          oldIvory,
        );
    }
  }
  pad('wood', 0.75, 10.082, 10.33, oldIvory);
  pad('wood', 0.764, 11.735, 11.83, ivory);
  const [cx, cz] = map(x, z);
  const dome = detail === 0 ? 8 : 16;
  lathe(
    out,
    'tile',
    [cx, cz],
    [
      [11.8, 0.765, 0.765],
      [11.97, 0.63, 0.63],
      [12.16, 0.433, 0.433],
      [12.33, 0.243, 0.243],
      [12.39, 0.055, 0.055],
    ],
    dome,
    red,
    { rotation: Math.PI / 4 },
  );
  if (detail >= 1)
    lathe(
      out,
      'bell',
      [cx, cz],
      [
        [10.53, 0.29, 0.29],
        [10.58, 0.29, 0.29],
        [10.67, 0.219, 0.219],
        [10.96, 0.186, 0.186],
        [11.08, 0.049, 0.049],
      ],
      detail >= 2 ? 14 : 10,
      brass,
    );
  pad('iron', 0.031, 12.37, 13.02, brass);
  if (detail >= 1) {
    fbox(out, 'iron', center, -0.23, 0.23, 12.83, 12.866, -0.017, 0.017, brass);
    fbox(out, 'iron', center, -0.019, 0.019, 12.7, 12.728, -0.19, 0.19, brass);
    fbox(out, 'iron', center, -0.034, 0.034, 12.41, 12.48, -0.034, 0.034, brass);
  }
}

function build(out, detail) {
  shell(out, detail);
  roof(out, detail);
  if (detail >= 1) fenestration(out, detail);
  turret(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
