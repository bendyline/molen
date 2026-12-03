import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.74 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
};
const C = {
  wall: rgb('d8cdb0'),
  stone: rgb('a8a08a'),
  trim: rgb('c7b998'),
  lead: rgb('777c77'),
  glass: rgb('5a5b4f'),
  door: rgb('6d5b44'),
  oxide: rgb('666d68'),
  light: rgb('ded3bd'),
};
const G = site.grade,
  S = wallFace(...site.entry);
const box = (out, s, F, a, b, y, h, d, e, color = C[s]) =>
  fbox(out, s, F, a, b, G + y, G + h, d, e, color);

function frontage(out, level) {
  const w = 1.59,
    h = 2.66,
    r = w * 0.5,
    u = S.length * 0.5;
  const P = (x, y, d = 0.057) => S.P(u + x, G + y + 0.16, d);
  const curve = roundArch(r, level === 0 ? 4 : level === 1 ? 6 : 10).reverse();
  fan(out, 'door', [P(-r, 0), P(r, 0), ...curve.map(([x, y]) => P(x, h - r + y))], C.door);
  for (const x of [-r - 0.071, r + 0.071])
    box(out, 'trim', S, u + x - 0.077, u + x + 0.077, 0.11, 2.1, -0.062, 0.171, C.trim);
  box(out, 'stone', S, u - 1.08, u + 1.08, -0.22, 0.19, -0.064, 0.53);
  if (level >= 1) {
    for (let i = 0; i < curve.length - 1; i++) {
      const [a, h1] = curve[i],
        [b, h2] = curve[i + 1];
      quad4(
        out,
        'trim',
        P(b, h - r + h2, 0.133),
        P(a, h - r + h1, 0.133),
        P(a * 1.12, h - r + h1 * 1.12, 0.14),
        P(b * 1.12, h - r + h2 * 1.12, 0.14),
        C.trim,
      );
    }
    box(out, 'trim', S, u - 0.092, u + 0.092, 2.76, 3.01, -0.015, 0.184, C.light);
  }
}
function shell(out, level) {
  const rim = outwardRing(site.outline);
  extrude(out, 'stone', rim, site.foundation, G + 0.35, C.stone);
  extrude(out, 'wall', rim, G + 0.31, G + 5.2, C.wall, { topSlot: 'lead', topColor: C.lead });
  for (let i = 0; i < rim.length; i++) {
    const F = wallFace(rim[i], rim[(i + 1) % rim.length]);
    if (F.length < 0.85) continue;
    box(out, 'trim', F, -0.022, F.length + 0.025, 5.0, 5.26, -0.12, 0.187, C.trim);
    if (level >= 1) box(out, 'trim', F, 0.01, F.length - 0.01, 4.91, 5.02, -0.083, 0.151, C.light);
    const front = F.normal[0] * S.normal[0] + F.normal[1] * S.normal[1];
    if (front > 0.45 || F.length < 2.11) continue;
    const u = F.length * 0.53,
      P = (v, h) => F.P(u + v, G + 2.91 + h, 0.045);
    quad4(out, 'glass', P(-0.31, 0), P(0.31, 0), P(0.31, 1.02), P(-0.31, 1.02), C.glass);
    if (level >= 2) {
      box(out, 'trim', F, u - 0.42, u + 0.42, 2.81, 2.94, -0.015, 0.098);
      box(out, 'trim', F, u - 0.42, u + 0.42, 3.95, 4.1, -0.014, 0.088);
    }
  }
  frontage(out, level);
}

function roof(out, level) {
  const { center } = site;
  const layers = [
    [5.15, 5.25, 4.72],
    [5.37, 5.31, 4.71],
    [5.63, 5.14, 4.57],
    [6.3, 4.62, 4.11],
    [7.12, 3.77, 3.34],
    [7.75, 2.59, 2.4],
    [8.09, 1.43, 1.34],
    [8.22, 1.02, 0.96],
  ];
  const dome = level === 0 ? layers.filter((_, i) => ![1, 3, 6].includes(i)) : layers;
  const sides = [8, 12, 18, 24][level];
  lathe(
    out,
    'lead',
    center,
    dome.map(([h, x, z]) => [G + h, x, z]),
    sides,
    C.lead,
  );
  const base = [8.1, 8.35, 8.53, 8.67, 9.69, 9.85, 10.1, 10.39, 10.66, 10.86],
    radii = [1.09, 1.15, 0.91, 0.87, 0.83, 1.02, 0.96, 0.72, 0.39, 0.21];
  const rows = base.map((h, i) => [G + h, radii[i], radii[i] * 0.98]);
  lathe(
    out,
    'lead',
    center,
    level === 0 ? rows.filter((_, i) => ![1, 3, 5, 7].includes(i)) : rows,
    level === 0 ? 6 : level === 1 ? 8 : 12,
    C.oxide,
  );
  const F = facade(center, site.frame.axis);
  box(out, 'lead', F, -0.05, 0.05, 10.78, 12.15, -0.05, 0.05, C.oxide);
  box(out, 'lead', F, -0.33, 0.33, 11.48, 11.57, -0.041, 0.041, C.oxide);
  if (level >= 1) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.229,
        r = 0.841;

      const P = (d, h) => [
        center[0] + r * Math.cos(a) - d * Math.sin(a),
        G + h,
        center[1] + r * Math.sin(a) + d * Math.cos(a),
      ];
      quad4(
        out,
        'glass',
        P(0.149, 8.77),
        P(-0.149, 8.77),
        P(-0.149, 9.53),
        P(0.149, 9.53),
        C.glass,
      );
    }
  }
  if (level >= 2) {
    const n = level === 2 ? 12 : 18;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        span = 0.009;
      for (let j = 1; j < layers.length - 1; j++) {
        const P = ([h, r, z], d) => [
          center[0] + (r + 0.021) * Math.cos(a + d),
          G + h,
          center[1] + (z + 0.021) * Math.sin(a + d),
        ];
        quad4(
          out,
          'lead',
          P(layers[j], span),
          P(layers[j], -span),
          P(layers[j + 1], -span),
          P(layers[j + 1], span),
          C.oxide,
        );
      }
    }
  }
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  shell(out, level);
  roof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
