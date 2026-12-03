import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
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
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.74 },
};
const C = {
  wall: rgb('ddd9cd'),
  stone: rgb('a8a194'),
  trim: rgb('b5b2a7'),
  roof: rgb('ae7257'),
  wood: rgb('625545'),
  glass: rgb('666b65'),
  quoins: rgb('9c9893'),
  lead: rgb('827e70'),
  joints: rgb('c6ba9f'),
  light: rgb('e3ded0'),
};
const F = facade(site.frame.origin, site.frame.axis),
  G = site.grade;
const P = (u, h, d = 0) => F.P(u, G + h, d);
const width = Math.hypot(site.front[1][0] - site.front[0][0], site.front[1][1] - site.front[0][1]);
const box = (out, s, S, a, b, h, k, d, e, c = C[s]) => fbox(out, s, S, a, b, G + h, G + k, d, e, c);
const eave = 9.18,
  crest = 12.71,
  gateHeader = 3.57;

function pediment(out, S, u, y, half, h, level) {
  const start = level === 0 ? 4 : level === 1 ? 6 : 9,
    d = 0.156;
  const A = (v, k, e = d) => S.P(u + v, G + y + k, e);
  const rim = roundArch(half, start).map(([x, v]) => [x, (v * h) / half]);
  fan(
    out,
    'trim',
    rim
      .slice()
      .reverse()
      .map(([x, v]) => A(x, v)),
    C.trim,
  );
  box(out, 'trim', S, u - half - 0.1, u + half + 0.1, y - 0.097, y + 0.048, -0.082, 0.199, C.light);
  if (level < 2) return;
  for (let i = 0; i < rim.length - 1; i++) {
    const [a, b] = rim[i],
      [c, e] = rim[i + 1],
      scale = 1.099;
    quad4(
      out,
      'trim',
      A(a, b, 0.184),
      A(c, e, 0.184),
      A(c * scale, e * scale, 0.18),
      A(a * scale, b * scale, 0.18),
      C.joints,
    );
  }
  for (const offset of [-0.55, -0.27, 0, 0.27, 0.55]) {
    const x = offset * half,
      l = Math.max(0.14, h * (1 - Math.abs(offset)) * 0.77);
    quad4(
      out,
      'trim',
      A(x - 0.036, 0.06, 0.186),
      A(x + 0.036, 0.06, 0.186),
      A(x + 0.036, l, 0.186),
      A(x - 0.036, l, 0.186),
      C.light,
    );
  }
}
function window(out, S, u, y, w, k, level, ornament = false) {
  const r = w * 0.5,
    P = (s, h, d = 0.059) => S.P(u + s, G + y + h, d);
  quad4(out, 'glass', P(-r, 0), P(r, 0), P(r, k), P(-r, k), C.glass);
  for (const offset of [-r - 0.102, r + 0.102])
    box(
      out,
      'trim',
      S,
      u + offset - 0.056,
      u + offset + 0.056,
      y - 0.084,
      y + k + 0.11,
      -0.075,
      0.16,
      C.trim,
    );
  box(out, 'trim', S, u - r - 0.17, u + r + 0.17, y - 0.204, y - 0.031, -0.05, 0.227, C.light);
  box(
    out,
    'trim',
    S,
    u - r - 0.15,
    u + r + 0.15,
    y + k + 0.008,
    y + k + 0.164,
    -0.064,
    0.186,
    C.light,
  );
  if (level >= 1) {
    const strip = (a, b, h, l) =>
      quad4(out, 'wood', P(a, h, 0.076), P(b, h, 0.076), P(b, l, 0.076), P(a, l, 0.076), C.wood);
    strip(-0.034, 0.034, 0, k);
    strip(-r, r, k * 0.58, k * 0.58 + 0.065);
    if (level >= 2) {
      strip(-r, r, k * 0.26, k * 0.26 + 0.051);
      strip(-r, r, k * 0.82, k * 0.82 + 0.044);
    }
  }
  if (ornament) pediment(out, S, u, y + k + 0.285, r + 0.223, 0.5, level);
}
function doorway(out, level) {
  const { center: u, halfWidth: r, depth } = site.doorway,
    spring = 1.99,
    rise = 1.25;
  const arc = pointedArch(r, rise, [4, 6, 8, 11][level]);
  const B = (x, h, d = 0) => P(u + x, h, d);
  for (let j = 0; j + 1 < arc.length; j++) {
    const [a, k] = arc[j],
      [b, h] = arc[j + 1],
      v = spring + k,
      w = spring + h;
    quad4(
      out,
      'wall',
      B(a, v, 0.006),
      B(b, w, 0.006),
      B(b, gateHeader, 0.006),
      B(a, gateHeader, 0.006),
      C.wall,
    );
    quad4(out, 'trim', B(b, w), B(a, v), B(a, v, -depth + 0.038), B(b, w, -depth + 0.038), C.trim);
    quad4(
      out,
      'trim',
      B(a, v, 0.104),
      B(b, w, 0.104),
      B(b * 1.16, w + 0.155, 0.106),
      B(a * 1.16, v + 0.155, 0.106),
      C.quoins,
    );
  }
  for (const sign of [-1, 1]) {
    const a = u + sign * r,
      b = u + sign * (r + 0.172);
    box(
      out,
      'trim',
      F,
      Math.min(a, b),
      Math.max(a, b),
      0.03,
      spring + 0.157,
      -0.037,
      0.104,
      C.quoins,
    );
  }
  const d = -0.869;
  const leaf = [
    B(-r, 0.055, d),
    B(r, 0.055, d),
    ...arc
      .slice()
      .reverse()
      .map(([x, h]) => B(x, h + spring, d)),
  ];
  fan(out, 'wood', leaf, C.wood);
  if (level >= 1) {
    for (const x of [-0.75, 0, 0.75]) {
      const h = x === 0 ? 3.2 : 2.44;
      quad4(
        out,
        'wood',
        B(x - 0.031, 0.14, d + 0.036),
        B(x + 0.031, 0.14, d + 0.036),
        B(x + 0.031, h, d + 0.036),
        B(x - 0.031, h, d + 0.036),
        C.lead,
      );
    }
    box(out, 'stone', F, u - r - 0.077, u + r + 0.077, -0.19, 0.133, -depth, 0.154, C.stone);
  }
}

function upperRoof(out, level) {
  const [r0, r1, r2, r3, r4] = site.outline;
  const V = ([x, z]) => [x, G + eave, z],
    [a, d, e, c, b] = [r0, r1, r2, r3, r4].map(V);
  const R1 = P(width * 0.52, crest, -6.02),
    R2 = P(width * 0.52, crest, -13.72);
  tri(out, 'roof', a, b, R1, C.roof);
  quad4(out, 'roof', b, c, R2, R1, C.roof);
  tri(out, 'roof', c, e, R2, C.roof);
  tri(out, 'roof', e, d, R2, C.roof);
  quad4(out, 'roof', d, a, R1, R2, C.roof);
  const roofY = (d) => eave - (d * (crest - eave)) / 6.02 + 0.039;
  for (const u of [width * 0.342, width * 0.686]) {
    tri(
      out,
      'glass',
      P(u - 0.46, roofY(-2.17), -2.17),
      P(u + 0.46, roofY(-2.17), -2.17),
      P(u, roofY(-3.09), -3.09),
      C.glass,
    );
    if (level >= 2)
      tri(
        out,
        'roof',
        P(u - 0.51, roofY(-2.2) + 0.06, -2.2),
        P(u, roofY(-3.17) + 0.08, -3.17),
        P(u - 0.35, roofY(-2.2) + 0.07, -2.2),
        C.roof,
      );
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  for (const [r, ...holes] of site.lower)
    extrude(out, 'wall', r, site.foundation, G + gateHeader, C.wall, { holes, top: false });
  extrude(out, 'wall', site.outline, G + gateHeader, G + eave, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  box(out, 'stone', F, 0, site.doorway.center - site.doorway.halfWidth, -0.16, 0.38, -0.06, 0.09);
  box(
    out,
    'stone',
    F,
    site.doorway.center + site.doorway.halfWidth,
    width,
    -0.14,
    0.38,
    -0.06,
    0.091,
  );
  for (const [a, b, h, k, d] of [
    [-0.03, width + 0.04, 8.94, 9.22, 0.179],
    [0.03, width - 0.03, 4.24, 4.34, 0.092],
  ])
    box(out, 'trim', F, a, b, h, k, -0.05, d, C.light);
  doorway(out, level);
  for (const u of [1.92, 4.97, 7.66]) window(out, F, u, 5.64, 1.2, 1.72, level, true);
  window(out, F, 1.91, 1.15, 1.13, 1.72, level, true);
  if (level >= 1) {
    pediment(out, F, 4.74, 3.08, 0.75, 0.42, level);
    for (const h of [2.1, 2.49, 2.63])
      quad4(
        out,
        'trim',
        P(4.22, h, 0.064),
        P(5.28, h, 0.064),
        P(5.28, h + 0.055, 0.064),
        P(4.22, h + 0.055, 0.064),
        C.trim,
      );
    for (const x of [0.19, width - 0.19])
      for (let i = 0; i < 16; i++) {
        const w = i % 2 === 0 ? 0.169 : 0.261,
          y = 0.49 + i * 0.514;
        box(
          out,
          'trim',
          F,
          Math.max(-0.051, x - w),
          Math.min(width + 0.052, x + w),
          y,
          y + 0.329,
          -0.052,
          0.106,
          i % 3 ? C.quoins : C.joints,
        );
      }
    const ring = outwardRing(site.outline);
    for (const [i, a] of ring.entries()) {
      const S = wallFace(a, ring[(i + 1) % ring.length]);
      if (S.normal[0] * F.normal[0] + S.normal[1] * F.normal[1] > -0.85 || S.length < 6) continue;
      window(out, S, S.length * 0.62, 2.1, 0.91, 1.16, level);
      window(out, S, S.length * 0.44, 5.49, 0.89, 1.18, level);
    }
  }
  upperRoof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
