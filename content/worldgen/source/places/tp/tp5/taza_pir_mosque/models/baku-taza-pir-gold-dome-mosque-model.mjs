import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  gold: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  trim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.89 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.66 },
  roof: { slot: 'roof', graph: 'stone_marble', roughness: 0.88 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
};
const y = site.grade;
const C = {
  stone: rgb('d1bf9d'),
  plinth: rgb('ab9d87'),
  trim: rgb('dfcba8'),
  gold: rgb('cbb47b'),
  dark: rgb('6d6658'),
  roof: rgb('aeb0a6'),
  door: rgb('564139'),
};
function dome(out, detail) {
  const spring = y + site.wallH + 3.08,
    r = site.radius;
  const steps = [4, 7, 12, 17][detail],
    sides = [12, 18, 32, 44][detail];
  const layers = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i / steps) * Math.PI * 0.5,
      w = i === steps ? 0 : r * Math.cos(a);
    return [spring + 9.33 * Math.sin(a), w, w];
  });
  extrude(out, 'limestone', site.roof, y + site.wallH - 0.04, spring, C.stone);
  lathe(out, 'gold', site.dome, layers, sides, C.gold);
  if (detail > 1)
    lathe(
      out,
      'gold',
      site.dome,
      [
        [spring + 9.22, 0.22, 0.22],
        [spring + 9.76, 0.14, 0.14],
        [spring + 10.15, 0, 0],
      ],
      8,
      C.gold,
    );
}
function minaret(out, t, detail) {
  const r = t.r,
    n = [8, 12, 18, 24][detail],
    h = t.height;
  const lower = [
    [0, r],
    [6.02, r],
    [7.69, r * 0.79],
    [h - 11.05, r * 0.65],
    [h - 10.65, r * 0.8],
    [h - 8.98, r * 0.8],
    [h - 8.62, r * 0.6],
    [h - 3.01, r * 0.49],
  ];
  const shape = detail === 0 ? [lower[0], lower[2], lower[5], lower[7]] : lower;
  extrude(out, 'ashlar', t.ring, site.foundation, y + 3.42, C.plinth);
  lathe(
    out,
    'limestone',
    t.center,
    shape.map(([h, r]) => [y + h, r, r]),
    n,
    C.stone,
    { capTop: false },
  );
  lathe(
    out,
    'gold',
    t.center,
    [
      [y + h - 3.01, r * 0.49, r * 0.49],
      [y + h - 1.53, r * 0.41, r * 0.41],
      [y + h, 0, 0],
    ],
    n,
    C.gold,
  );
  if (detail >= 2) {
    lathe(
      out,
      'trim',
      t.center,
      [
        [y + h - 10.69, r * 0.83, r * 0.83],
        [y + h - 10.13, r * 0.86, r * 0.86],
      ],
      n,
      C.trim,
    );
  }
}
function facade(out, detail) {
  const ring = outwardRing(site.outline),
    h = y + site.wallH;
  extrude(out, 'ashlar', ring, site.foundation, y + 1.42, C.plinth, { top: false });
  extrude(out, 'limestone', ring, y + 1.42, h, C.stone, { topSlot: 'roof', topColor: C.roof });
  ribbon(out, 'trim', ring, h - 0.61, h + 0.1, C.trim, { offset: 0.22 });
  if (!detail) return;
  for (const [i, p] of ring.entries()) {
    const F = wallFace(p, ring[(i + 1) % ring.length]),
      n = Math.round(F.length / 5.31);
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * F.length) / n;
      if (detail > 1)
        fbox(out, 'trim', F, u - 2.5, u - 2.12, y + 1.5, h - 0.72, -0.02, 0.33, C.trim);
      const front = F.normal[0] > 0.7 && j === Math.floor(n / 2);
      opening(out, F, u, y + (front ? 0.21 : 4.15), front ? 3.55 : 1.28, front ? 6.45 : 7.56, {
        head: 'pointed',
        d: 0.029,
        glassSlot: front ? 'door' : 'glass',
        glass: front ? C.door : C.dark,
        frameSlot: 'trim',
        frame: C.trim,
        frameWidth: 0.22,
        frameDepth: 0.11,
        sill: !front && detail >= 2,
        mullions: detail >= 2 && !front ? 1 : 0,
      });
    }
  }
}
function boundary(out, detail) {
  const p = site.courtWall,
    base = site.wallFooting;
  for (let i = 1; i < p.length; i++) {
    const W = wallFace(p[i - 1], p[i]);
    const low = Math.min(base[i - 1], base[i]),
      top = Math.max(base[i - 1], base[i]) + 1.75;
    fbox(out, 'limestone', W, 0, W.length, low, top, -0.25, 0.25, C.stone);
    if (detail) fbox(out, 'trim', W, 0.03, W.length - 0.03, top, top + 0.17, -0.31, 0.31, C.trim);
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  facade(out, detail);
  dome(out, detail);
  for (const t of site.minarets) minaret(out, t, detail);
  boundary(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
