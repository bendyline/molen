import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall, glazedLoft } from './curtain-wall-landmark-geometry.mjs';

export const glazedTowerSurfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.5 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.72 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
};
const C = {
  glaze: [rgb('536b76'), rgb('627887'), rgb('5a7480')],
  white: rgb('d6d2c5'),
  pale: rgb('c5c8c0'),
  silver: rgb('c1c5bd'),
  canopy: rgb('667d83'),
  wall: rgb('adad9d'),
  roof: rgb('909790'),
};
const style = {
  slot: 'glass',
  frame: 'trim',
  colors: C.glaze,
  frameColor: C.silver,
  bay: 2.31,
  floor: 4.08,
};

function cap(out, ring, y, color = C.roof) {
  if (
    !out.addCap(
      'roof',
      'metric:uv',
      ring,
      [],
      () => y,
      [0, 1, 0],
      (p) => p,
      color,
    )
  )
    throw new Error('The surveyed glazing outline could not be capped');
}

function saoPaulo(out, site, detail) {
  const g = site.grade,
    h = g + site.top;
  const ring = outwardRing(site.outline);
  extrude(out, 'wall', ring, site.foundation, h, C.white, { topSlot: 'roof', topColor: C.pale });
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 0.8) continue;
    const panel = (a, b, y0, y1, d = 0.033) =>
      glassWall(
        out,
        'glass',
        [W.P(a, y0, d), W.P(b, y0, d), W.P(b, y1, d), W.P(a, y1, d)],
        2.31,
        3.85,
        C.glaze[0],
      );
    const core = W.length > 12 && i % 4 < 2;
    if (core)
      panel(W.length * 0.19, W.length * 0.81, g + 6.12, g + (i % 3 === 0 ? 58 : 73.8), 0.047);
    else if (i % 3 === 0) {
      panel(0.42, W.length - 0.42, g + 7.22, h - 2.59);
      continue;
    }
    if (W.length < 2.6) continue;
    const n = Math.max(1, Math.round(W.length / 3.39));
    const floors = detail >= 2 ? 32 : detail === 1 ? 23 : 11;
    const pitch = (h - g - 9.8) / floors;
    for (let row = 0; row < floors; row++)
      for (let x = 0; x < n; x++) {
        const u = (W.length * (x + 0.5)) / n;
        if (core && u > W.length * 0.2 && u < W.length * 0.81 && row * pitch < 50) continue;
        const y = g + 6.67 + row * pitch,
          w = Math.min(1.09, (W.length / n) * 0.34);
        quad4(
          out,
          'glass',
          W.P(u - w, y, 0.04),
          W.P(u + w, y, 0.04),
          W.P(u + w, y + pitch * 0.67, 0.04),
          W.P(u - w, y + pitch * 0.67, 0.04),
          C.glaze[1],
        );
      }
    if (detail) fbox(out, 'trim', W, 0, W.length, g + 4.7, g + 5.06, -0.035, 0.28, C.pale);
    panel(0.17, W.length - 0.17, g + 0.26, g + 4.66, 0.28);
  }
}

function dubai(out, site, detail) {
  const g = site.grade,
    h = site.top;
  extrude(out, 'wall', site.outline, site.foundation, g + 17.3, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  glazedLoft(
    out,
    site.core,
    site.center,
    [[g + 14.8], [g + 87], [g + 148], [g + 229], [g + h - 24, 0.88, 0.88]],
    style,
    detail,
  );
  const scaled = (s) =>
    site.core.map((p) => p.map((v, i) => site.center[i] + (v - site.center[i]) * s));
  extrude(out, 'trim', scaled(0.884), g + h - 25.81, g + h - 22.97, C.silver, {
    topSlot: 'roof',
    topColor: C.pale,
  });
  const ring = outwardRing(site.core);
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 2.5 || i % 3 === 1) continue;
    const upper = Math.min(h - 29, 224);
    fbox(out, 'trim', W, 0.04, W.length - 0.04, g + 112.3, g + 116.19, -0.08, 0.18, C.silver);
    fbox(out, 'trim', W, 0.04, W.length - 0.04, g + upper, g + upper + 3.28, -0.08, 0.18, C.silver);
    if (detail && W.length > 8)
      for (const u of [0.12, 0.81]) {
        const p = W.length * u;
        fbox(out, 'wall', W, p - 0.72, p + 0.72, g + 17, g + upper, -0.035, 0.28, C.pale);
      }
  }
  const mast = [
    [h - 23.1, 0.92],
    [h - 21.9, 0.85],
    [h - 3.4, 0.21],
    [h, 0.095],
  ];
  lathe(
    out,
    'trim',
    site.center,
    mast.map(([y, r]) => [g + y, r, r]),
    detail ? 12 : 6,
    C.pale,
  );
}

function houston(out, site, detail) {
  const g = site.grade,
    h = site.top;
  const floor = g + 203.41;
  extrude(out, 'foundation', site.outline, site.foundation, g + 2.05, C.pale, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const lower = glazedLoft(out, site.outline, site.center, [[g + 1.62], [floor]], style, detail);
  const upper = glazedLoft(
    out,
    site.core,
    site.center,
    [[floor - 0.19], [g + h - 1.45], [g + h]],
    style,
    detail,
  );
  cap(out, lower, floor);
  cap(out, upper, g + h);
  if (detail)
    for (const [i, p] of lower.entries()) {
      const W = wallFace(p, lower[(i + 1) % lower.length]);
      if (W.length > 3)
        fbox(out, 'trim', W, 0.05, W.length - 0.05, g + 13.91, g + 14.22, -0.035, 0.124, C.pale);
    }
}

export function buildMappedGlazedTower(output, site, detail) {
  const out = withFootprintCaps(output);
  if (site.variant === 'eldorado') saoPaulo(out, site, detail);
  else if (site.variant === 'hhhrTower') dubai(out, site, detail);
  else houston(out, site, detail);
}
