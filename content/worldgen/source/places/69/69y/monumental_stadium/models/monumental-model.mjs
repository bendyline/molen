import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  roundedStand,
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#d4e2e7', roughness: 0.45 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: 0.93 },
};
const charcoal = [
  '555d62',
  '596167',
  '4f575d',
  '5a5f65',
  '777c7e',
  '565d63',
  '626766',
  '9b4748',
].map(rgb);
const granite = [
  '73797a',
  '686e73',
  '6b7174',
  '707676',
  'a0494a',
  '686e73',
  '646a6d',
  '8d4648',
].map(rgb);
const gray = rgb('a9aba3'),
  light = rgb('c5c7bd'),
  floor = rgb('a6aaa0'),
  pale = rgb('b7bdb1');
const cladding = rgb('af4e48'),
  red = rgb('a04345'),
  white = rgb('e4ddd0'),
  shadow = rgb('767d78');
const glass = rgb('566d75'),
  slate = rgb('485b63');
const frame = footballFrame(site),
  { p, xy } = frame;
const h = (y) => site.fieldY + y;
const at = ([u, v], y) => p(u, y, v);
const edge = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

const tiers = [
  { front: [61.7, 42.05, 8.6], back: [75.6, 53.18, 18.8], height: [0.72, 6.1], rows: 19 },
  { front: [77.35, 54.72, 20.3], back: [91.55, 65.6, 30.05], height: [7.06, 13.92], rows: 24 },
  { front: [93.65, 68.45, 33.09], back: [105.65, 79.1, 43.25], height: [15.15, 22.3], rows: 22 },
  { front: [108.46, 81.29, 46.25], back: [123.2, 99.2, 60.8], height: [23.92, 34.61], rows: 32 },
];
const glyphs = {
  1: ['011', '111', '011', '011', '011', '111'],
  9: ['111', '101', '111', '001', '101', '111'],
  0: ['111', '101', '101', '101', '101', '111'],
};

const upperOutline = roundedStand(tiers.at(-1).back, 8, 8);
const upperScale = site.sections.map(({ foot }, i) => {
  const angle = (i * 2 * Math.PI) / site.sections.length,
    direction = [Math.cos(angle), Math.sin(angle)];
  const cross = ([x, z], [X, Z]) => x * Z - z * X;
  let nominal = 0;
  for (const [j, a] of upperOutline.entries()) {
    const b = upperOutline[(j + 1) % upperOutline.length],
      tangent = [b[0] - a[0], b[1] - a[1]];
    const d = cross(direction, tangent);
    if (Math.abs(d) < 1e-8) continue;
    const t = cross(a, direction) / d;
    if (t >= 0 && t <= 1) nominal = Math.max(nominal, cross(a, tangent) / d);
  }
  return Math.min(1, (Math.hypot(...foot) - 2.15) / nominal);
});

function upperPosition(u, y, v) {
  const n = upperScale.length;
  const theta = (Math.atan2(v, u) + 2 * Math.PI) % (2 * Math.PI);
  const t = (theta * n) / (2 * Math.PI),
    i = Math.floor(t),
    scale = mix(upperScale[i], upperScale[(i + 1) % n], t - i);
  return p(u * scale, y, v * scale);
}

function seatsAndDecks(out, level) {
  const fitted = {
    ...out,
    addQuad(slot, _ref, [a, b, c, d], _normal, _uv, color) {
      tri(out, slot, a, b, c, color);
      tri(out, slot, a, c, d, color);
    },
  };
  for (const [i, tier] of tiers.entries()) {
    const seatLevel = level === 2 && i === 2 ? 1 : level;
    if (i === 3) spectatorTier(fitted, { p: upperPosition }, tier, granite, seatLevel);
    else spectatorTier(out, frame, tier, charcoal, seatLevel);
    if (i === tiers.length - 1) continue;
    const g = roundedStand(
      tier.back.map((v, k) => v + (k === 2 ? 0.28 : 0.12)),
      [2, 3, 6, 6][level],
      level > 1 ? 3 : 1,
    ).reverse();
    const y = tier.height[1];
    stadiumBand(out, 'concrete', frame, g, y - 0.24, g, y + 0.54, light);
    stadiumBand(out, 'frame', frame, g, y + 0.54, g, y + 0.92, i === 1 ? white : red);
    stadiumBand(out, 'glass', frame, g, y + 0.92, g, tiers[i + 1].height[0] + 0.045, slate);
  }
  if (level < 2) return;
  const markBack = -74.48,
    width = 0.48,
    depth = 0.54,
    label = '1901';
  // The 1901 mark sits on the pale north end walkway.
  frame.rect(out, 'concrete', markBack - 1.46, markBack + 2.46, -5.5, 5.5, 6.5, white);
  for (const [i, letter] of [...label].entries()) {
    for (const [j, line] of glyphs[letter].entries())
      for (const [k, bit] of [...line].entries()) {
        if (bit === '0') continue;
        const v = -3.76 + i * 2.01 + k * width,
          u = markBack + 1.91 - j * depth;
        frame.rect(out, 'frame', u - depth, u + 0.006, v, v + width + 0.008, 6.515, red);
      }
  }
}

function facade(out, level) {
  const ring = site.sections.filter((_, i) => i % [5, 3, 2, 2][level] === 0);
  const tints = [gray, pale, light, floor];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const point = (q, y, k) => p(q.foot[0] * k, y, q.foot[1] * k);
    const strip = (slot, lo, hi, scale, tint) => {
      const A = point(a, lo, scale),
        B = point(b, lo, scale),
        C = point(b, hi, scale),
        D = point(a, hi, scale);
      quad4(out, slot, B, A, D, C, tint);
    };
    const lower = Math.min(3.2, a.grade - site.fieldY - 0.9, b.grade - site.fieldY - 0.9);
    strip('concrete', lower, 5.78, 0.96, shadow);
    strip('wall', 5.78, 10.31, 0.959, pale);
    strip('frame', 10.31, 11.39, 0.96, red);
    strip('wall', 11.39, 16.53, 0.959, tints[i % 4]);
    strip('glass', 16.63, 19.13, 0.959, glass);
    strip('frame', 19.14, 20.51, 0.963, cladding);
    const a0 = point(a, 20.51, 0.958),
      b0 = point(b, 20.51, 0.958);
    const a1 = point(a, a.roofY, 1),
      b1 = point(b, b.roofY, 1);
    tri(out, 'wall', b0, a0, a1, shadow);
    tri(out, 'wall', b0, a1, b1, shadow);
    tri(out, 'concrete', a1, b1, point(b, b.roofY - 0.69, 1.003), light);
    tri(
      out,
      'concrete',
      a1,
      point(b, b.roofY - 0.69, 1.003),
      point(a, a.roofY - 0.69, 1.003),
      light,
    );
    if (level >= 1) {
      const q = point(a, 9.5, 0.965),
        Q = point(a, 20.6, 0.966);
      beam(out, 'concrete', q, Q, 0.654, 0.719, gray);
      beam(out, 'concrete', Q, point(a, a.roofY - 0.28, 1.007), 0.748, 0.89, light);
    }
    if (level >= 2) {
      const c = point(b, b.roofY - 0.74, 0.982),
        d = point(a, a.roofY - 0.74, 0.982);
      beam(out, 'frame', d, c, 0.095, 0.13, pale);
      const F = wallFace(xy(...b.foot.map((v) => v * 0.959)), xy(...a.foot.map((v) => v * 0.959)));
      const w = F.length;
      if (w > 2.6) {
        fbox(out, 'glass', F, 0.32, w - 0.31, h(7.71), h(9.73), 0.031, 0.078, slate);
        fbox(out, 'glass', F, 0.32, w - 0.31, h(13.09), h(15.71), 0.033, 0.081, glass);
        fbox(
          out,
          'frame',
          F,
          w * 0.5 - 0.102,
          w * 0.5 + 0.103,
          h(7.88),
          h(18.89),
          0.089,
          0.162,
          gray,
        );
      }
    }
  }
}

function stairs(out, level) {
  if (level === 0) return;
  for (const i of [16, 43, 62, 77, 103]) {
    const a = site.sections[i],
      b = site.sections[i + 2];
    const f = wallFace(xy(...b.foot), xy(...a.foot)),
      w = f.length;
    const u = w * 0.49;
    const low = Math.min(4.0, a.grade - site.fieldY - 0.9);
    fbox(out, 'wall', f, u - 5.45, u - 4.78, h(low), h(27.9), -5.15, -0.56, gray);
    fbox(out, 'wall', f, u + 5.01, u + 5.72, h(low), h(27.9), -5.15, -0.51, gray);
    for (let j = 0; j < 5; j++) {
      const y = 7.31 + 4.24 * j;
      if (level === 1 && j % 2 === 1) continue;
      fbox(out, 'concrete', f, u - 5.25, u + 5.55, h(y - 0.47), h(y), -5.05, 0.42, light);
      fbox(out, 'wall', f, u - 5.26, u + 5.54, h(y - 0.09), h(y + 0.95), 0.24, 0.46, pale);
      if (level >= 2 && j < 4) {
        const s = j % 2 === 0 ? 1 : -1;
        const A = f.P(u - s * 4.87, h(y + 0.11), -0.82),
          B = f.P(u + s * 4.89, h(y + 3.31), -4.31);
        beam(out, 'concrete', A, B, 0.62, 0.43, gray);
      }
    }
  }
}

function signAndWing(out, mesh, level) {
  for (const { id, outline, grade } of site.ext) {
    if (id === 1272613126) {
      extrude(mesh, 'glass', outline, h(34.4), h(43.1), slate, {
        topSlot: 'frame',
        topColor: shadow,
      });
    } else if (id === 1272613075) {
      extrude(mesh, 'wall', outline, h(Math.min(grade - site.fieldY - 1.4, 4.4)), h(17.33), gray, {
        topSlot: 'roof',
        topColor: light,
      });
    } else {
      const ring = level === 0 ? outline.filter((_, i) => i % 3 === 0) : outline;
      extrude(mesh, 'concrete', ring, h(Math.min(grade - site.fieldY - 0.7, 3)), h(44.63), pale, {
        topSlot: 'frame',
        topColor: gray,
      });
    }
  }
  if (level === 0) return;
  const f = wallFace(xy(-129.81, 11.411), xy(-129.76, -11.027));
  fbox(out, 'frame', f, 1.46, 20.99, h(34.69), h(43.06), 0.002, 0.14, slate);
  fbox(out, 'frame', f, 1.65, 20.73, h(34.62), h(35.09), 0.089, 0.185, red);
  if (level >= 2) {
    const text = ['M', 'O', 'N', 'U', 'M', 'E', 'N', 'T', 'A', 'L'];
    const segments = {
      M: [
        [0, 0, 0, 1],
        [0, 1, 0.5, 0.43],
        [0.5, 0.43, 1, 1],
        [1, 1, 1, 0],
      ],
      O: [
        [0, 0, 1, 0],
        [0, 1, 1, 1],
        [0, 0, 0, 1],
        [1, 0, 1, 1],
      ],
      N: [
        [0, 0, 0, 1],
        [0, 1, 1, 0],
        [1, 0, 1, 1],
      ],
      U: [
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [1, 0, 1, 1],
      ],
      E: [
        [0, 0, 0, 1],
        [0, 0, 1, 0],
        [0, 0.5, 0.7, 0.5],
        [0, 1, 1, 1],
      ],
      T: [
        [0.5, 0, 0.5, 1],
        [0, 1, 1, 1],
      ],
      A: [
        [0, 0, 0.5, 1],
        [0.5, 1, 1, 0],
        [0.23, 0.42, 0.77, 0.42],
      ],
      L: [
        [0, 1, 0, 0],
        [0, 0, 1, 0],
      ],
    };
    for (const [i, c] of text.entries())
      for (const [a, b, A, B] of segments[c]) {
        const p = (u, y) => f.P(4.8 + i * 1.34 + u * 0.94, h(37.3 + y * 1.88), 0.17);
        beam(out, 'mark', p(a, b), p(A, B), 0.088, 0.109, white);
      }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  const shape =
    level === 0
      ? { ...site, outline: site.sections.filter((_, i) => i % 6 === 0).map((a) => xy(...a.foot)) }
      : site;
  markedFootballPitch(out, mesh, frame, shape, level);
  seatsAndDecks(out, level);
  facade(out, level);
  stairs(out, level);
  signAndWing(out, mesh, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
