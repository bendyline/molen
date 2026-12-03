import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  rough: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  clock: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.83 },
};
const {
  axis,
  front,
  shape: { tower, gate, attic },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const plaster = rgb('c7af8e'),
  foundation = rgb('998874'),
  linen = rgb('c8b79c'),
  trim = rgb('b6a183'),
  wood = rgb('594f44'),
  woodGray = rgb('8a7f74'),
  tile = rgb('8e5e49'),
  tileDark = rgb('79523e'),
  clockWhite = rgb('e4dfcd'),
  iron = rgb('474038');
const stoneColors = ['a7947e', '9e8974', 'b79d81', 'ae9377', '987c67'].map(rgb);
const tint = (c, v) => c.map((x) => Math.max(0, Math.min(1, x + v)));
const bounds = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const box = (out, slot, l, r, b, f, y0, y1, color, opts) =>
  extrude(out, slot, outwardRing(bounds(l, r, b, f).map(X)), y0, y1, color, opts);
const quad = (out, s, pts, c) => quad4(out, s, ...pts.map((p) => P(...p)), c);
const across = [-1, 1];
const half = gate.width * 0.5;

function vault(out, tier) {
  const { left: l, right: r, back: b, front: f, base, upper } = tower;
  const { u, backSpring, frontSpring, crownRise, backGround, frontGround } = gate;
  const sideHeight = 4.379;
  for (const [a, c] of [
    [l, u - half],
    [u + half, r],
  ]) {
    box(out, 'rough', a, c, b, f, base, 0.624, foundation);
    box(out, 'wall', a, c, b, f, 0.599, sideHeight + 0.069, plaster);
  }
  box(out, 'wall', l, r, b, f, sideHeight, upper, plaster);
  const n = [6, 10, 16, 22][tier];
  const arch = (t, k, v, spring) => [
    u + k * Math.cos(t),
    spring + (crownRise + k - half) * Math.sin(t),
    v,
  ];
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 - i / n),
      c = Math.PI * (1 - (i + 1) / n);
    const A = arch(a, half, b, backSpring),
      B = arch(c, half, b, backSpring),
      C = arch(c, half, f, frontSpring),
      D = arch(a, half, f, frontSpring);
    quad(out, 'stone', [D, C, B, A], stoneColors[(i * 3) % stoneColors.length]);
    for (const [e, g, v, dir, Spring] of [
      [A, B, b, -1, backSpring],
      [D, C, f, 1, frontSpring],
    ]) {
      const corners = [e, g, [g[0], sideHeight + 0.015, v], [e[0], sideHeight + 0.015, v]];
      if (dir > 0) corners.reverse();
      quad(out, 'wall', corners, plaster);
      if (tier > 0) {
        const z = v + dir * 0.058,
          rr = half + 0.287;
        const surround = [
          arch(a, half, z, Spring),
          arch(c, half, z, Spring),
          arch(c, rr, z, Spring),
          arch(a, rr, z, Spring),
        ];
        if (dir > 0) surround.reverse();
        quad(out, 'stone', surround, stoneColors[i % stoneColors.length]);
      }
    }
  }
  for (const dir of across) {
    const v = dir < 0 ? b : f;
    for (const x of [u - half - 0.186, u + half + 0.186]) {
      box(
        out,
        'stone',
        x - 0.16,
        x + 0.16,
        v - (dir < 0 ? 0.075 : 0),
        v + (dir > 0 ? 0.075 : 0),
        base,
        (dir < 0 ? backSpring : frontSpring) + 0.087,
        trim,
      );
    }
  }
  const ramp = [
    [u - half + 0.036, backGround, b - 0.021],
    [u - half + 0.036, frontGround, f + 0.021],
    [u + half - 0.037, frontGround, f + 0.021],
    [u + half - 0.037, backGround, b - 0.021],
  ];
  quad(out, 'rough', ramp.reverse(), foundation);
}

function surroundStair(out, tier) {
  if (tier === 0) return;
  const { left, front } = tower;
  const A = -3.187,
    B = -2.133,
    base = gate.frontGround + 0.054;
  for (let i = 0; i < 6; i++) {
    const face = front + 0.074 + 0.151 * (6 - i);
    box(out, 'wood', A, B, front - 0.016, face, base + i * 0.248, base + i * 0.248 + 0.149, wood);
  }
  for (const u of [A + 0.106, B - 0.103])
    beam(
      out,
      'wood',
      P(u, base + 0.016, front + 1.06),
      P(u, base + 1.533, front - 0.014),
      0.142,
      0.153,
      wood,
    );
  const F0 = F([tower.right, front], [left, front]);
  opening(out, F0, tower.right - (A + B) * 0.5, base + 1.46, 0.903, 1.463, {
    head: 'round',
    glass: wood,
    glassSlot: 'wood',
    frame: trim,
    frameSlot: 'stone',
    frameDepth: 0.101,
    frameWidth: 0.11,
    sill: false,
  });
  const hood = [
    [A - 0.141, base + 3.09, front - 0.018],
    [B + 0.146, base + 3.09, front - 0.018],
    [B + 0.146, base + 2.184, front + 0.861],
    [A - 0.141, base + 2.184, front + 0.861],
  ];
  quad(out, 'roof', hood, tileDark);
  quad(out, 'wood', hood.map(([u, y, v]) => [u, y - 0.057, v]).reverse(), wood);
  if (tier > 1) {
    for (const u of [A, B]) {
      for (const [v, y] of [
        [front + 0.983, base + 0.101],
        [front + 0.427, base + 0.967],
      ])
        beam(out, 'wood', P(u, y, v), P(u, y + 0.775, v), 0.065, 0.069, wood);
      beam(
        out,
        'wood',
        P(u, base + 0.831, front + 1.056),
        P(u, base + 2.228, front + 0.007),
        0.079,
        0.082,
        woodGray,
      );
    }
  }
}

function gallery(out, tier) {
  const { left: l, right: r, back: b, front: f, upper, roofEave } = tower;
  const over = 0.607;
  const lp = l - over,
    rp = r + over,
    bp = b - over,
    fp = f + over;
  const bottom = upper - 0.144,
    deck = upper + 0.077,
    top = upper + 1.503;
  box(out, 'wood', lp, rp, bp, fp, bottom, deck, wood, { bottom: true });
  box(
    out,
    'wood',
    l + 0.236,
    r - 0.237,
    b + 0.242,
    f - 0.243,
    deck - 0.014,
    roofEave + 0.032,
    wood,
  );
  const pairs = bounds(lp, rp, bp, fp);
  const frames = pairs.map((p, i) => F(p, pairs[(i + 1) % 4]));
  for (const f0 of frames) {
    fbox(out, 'wood', f0, 0, f0.length, deck - 0.025, top, -0.095, 0.017, woodGray);
    fbox(out, 'wood', f0, 0, f0.length, top - 0.117, top + 0.048, -0.107, 0.046, wood);
    fbox(out, 'wood', f0, 0, f0.length, roofEave - 0.274, roofEave - 0.13, -0.087, 0.066, wood);
    const n = [4, 7, 11, 13][tier];
    for (let k = 0; k <= n; k++) {
      const u = Math.max(0.046, Math.min(f0.length - 0.046, (f0.length * k) / n)),
        p = f0.P;
      beam(
        out,
        'wood',
        p(u, top - 0.005, -0.029),
        p(u, roofEave - 0.15, -0.029),
        tier === 0 ? 0.176 : 0.134,
        0.161,
        wood,
      );
      if (tier > 0) {
        beam(
          out,
          'wood',
          p(u, deck + 0.024, -0.03),
          p(u, upper - 0.906, -over + 0.043),
          0.151,
          0.156,
          wood,
        );
        if (k > 0 && k < n)
          beam(
            out,
            'wood',
            p(u - 0.241, top + 0.013, 0.004),
            p(u, roofEave - 0.244, 0.006),
            0.094,
            0.109,
            wood,
          );
        if (tier > 1 && k > 0) {
          for (const frac of [0.24, 0.48, 0.72]) {
            const x = (f0.length * (k - frac)) / n;
            beam(
              out,
              'wood',
              p(x, deck + 0.063, 0.026),
              p(x, top - 0.091, 0.026),
              0.028,
              0.025,
              tint(woodGray, -0.059),
            );
          }
        }
      }
    }
  }
}

function roof(out, tier) {
  const { left: l, right: r, back: b, front: f, roofEave, clockBase, clockTop, peak } = tower;
  const frame = [...bounds(l - 0.826, r + 0.837, b - 0.829, f + 0.833)],
    top = bounds(attic.left - 0.031, attic.right + 0.031, attic.back - 0.031, attic.front + 0.031);
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    quad(
      out,
      'roof',
      [
        [frame[i][0], roofEave, frame[i][1]],
        [frame[n][0], roofEave, frame[n][1]],
        [top[n][0], clockBase + 0.066, top[n][1]],
        [top[i][0], clockBase + 0.066, top[i][1]],
      ],
      tint(tile, (i - 2) * 0.018),
    );
  }
  extrude(out, 'wood', outwardRing(frame.map(X)), roofEave - 0.189, roofEave + 0.032, tileDark, {
    bottom: true,
    top: false,
  });
  box(
    out,
    'wood',
    attic.left,
    attic.right,
    attic.back,
    attic.front,
    clockBase - 0.138,
    clockTop,
    wood,
  );
  const small = bounds(
    attic.left - 0.27,
    attic.right + 0.27,
    attic.back - 0.269,
    attic.front + 0.283,
  );
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    tri(
      out,
      'roof',
      P(small[i][0], clockTop - 0.071, small[i][1]),
      P(small[j][0], clockTop - 0.071, small[j][1]),
      P(0.038, peak, -0.032),
      tileDark,
    );
  }
  const finial = [
    [peak - 0.122, 0.041],
    [peak + 0.152, 0.083],
    [peak + 0.284, 0.154],
    [peak + 0.431, 0.147],
    [peak + 0.525, 0.048],
    [peak + 0.673, 0],
  ];
  lathe(
    out,
    'iron',
    X([0.038, -0.032]),
    finial.map(([y, r]) => [y, r, r]),
    tier > 1 ? 10 : 6,
    iron,
  );
  for (const v of [attic.back, attic.front]) {
    const south = v > 0;
    const f = F(
      south ? [attic.right, v] : [attic.left, v],
      south ? [attic.left, v] : [attic.right, v],
    );
    const c = f.length * 0.5,
      y = (clockBase + clockTop) * 0.5 + 0.018;
    fbox(out, 'stone', f, c - 0.877, c + 0.877, y - 0.741, y + 0.741, -0.027, 0.048, linen);
    dial(out, f, c, y, tier);
  }
}

function dial(out, f, c, y, tier) {
  const n = [12, 20, 32, 44][tier],
    r = 0.703;
  const points = Array.from({ length: n }, (_, i) =>
    f.P(c + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n), 0.062),
  );
  fan(out, 'clock', points, clockWhite);
  if (tier === 0) return;
  for (let i = 0; i < 12; i++) {
    const a = (-i * Math.PI) / 6 + Math.PI * 0.5,
      major = i % 3 === 0;
    const s = major ? 0.489 : 0.537,
      e = 0.63;
    const d = tier === 3 ? 0.032 : 0.025;
    beam(
      out,
      'iron',
      f.P(c + s * Math.cos(a), y + s * Math.sin(a), 0.074),
      f.P(c + e * Math.cos(a), y + e * Math.sin(a), 0.076),
      d,
      d,
      iron,
    );
  }
  for (const [a, l, w] of [
    [2.603, 0.371, 0.038],
    [0.764, 0.483, 0.029],
  ]) {
    beam(
      out,
      'iron',
      f.P(c - 0.075 * Math.cos(a), y - 0.075 * Math.sin(a), 0.079),
      f.P(c + l * Math.cos(a), y + l * Math.sin(a), 0.08),
      w,
      w,
      iron,
    );
  }
}

function slits(out, tier) {
  if (tier === 0) return;
  const { left: l, right: r, back: b, front: f } = tower;
  const corners = bounds(l, r, b, f);
  for (let q = 0; q < 4; q++) {
    const w = F(corners[q], corners[(q + 1) % 4]);
    for (const [i, y] of [6.038, 8.949, 11.39, 13.466].entries()) {
      if (tier < 2 && i % 2 === 1) continue;
      const u = w.length * (0.31 + ((i * 7 + q * 3) % 5) * 0.09);
      fbox(out, 'wall', w, u - 0.14, u + 0.142, y - 0.048, y + 0.647, -0.02, 0.039, linen);
      fbox(out, 'wood', w, u - 0.066, u + 0.069, y, y + 0.594, 0.034, 0.056, iron);
    }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  vault(out, tier);
  surroundStair(out, tier);
  gallery(out, tier);
  roof(out, tier);
  slits(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
