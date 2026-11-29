import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.9 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.93 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.74 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.89 },
  metal: { slot: 'roof', graph: 'metal_stainless', roughness: 0.74 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
};
const C = {
  ashlar: rgb('787771'),
  trim: rgb('a19883'),
  base: rgb('918a76'),
  glaze: rgb('3d5156'),
  roof: rgb('777b75'),
  metal: rgb('a5a9a8'),
  door: rgb('5b4432'),
};
const { center, grade, radius, rotation } = site;
const y = (h) => grade + h;
const ring = (r, t) => r.map((p) => p.map((x, i) => center[i] + (x - center[i]) * t));
const octagon = outwardRing(site.outline);
const cupola = outwardRing(site.domeRing);

function build(output, detail) {
  const out = withFootprintCaps(output);
  const h = 9.62;
  for (const [i, s] of [1.066, 1.045, 1.023].entries())
    extrude(
      out,
      'foundation',
      ring(octagon, s),
      i ? y(i * 0.23 - 0.04) : site.foundation,
      y((i + 1) * 0.23),
      C.base,
    );
  extrude(out, 'ashlar', octagon, y(0.66), y(h), C.ashlar, { top: false });
  extrude(out, 'trim', ring(octagon, 1.013), y(9.35), y(9.75), C.trim, { top: false });
  const roofRing = ring(octagon, 1.025),
    n = roofRing.length;
  for (const [i, p] of roofRing.entries()) {
    const q = roofRing[(i + 1) % n],
      a = cupola[i],
      b = cupola[(i + 1) % n];
    quad4(
      out,
      'roof',
      [p[0], y(9.73), p[1]],
      [q[0], y(9.73), q[1]],
      [b[0], y(12.91), b[1]],
      [a[0], y(12.91), a[1]],
      C.roof,
    );
  }
  extrude(out, 'ashlar', cupola, y(12.87), y(16.4), C.ashlar, { top: false });
  extrude(out, 'trim', ring(cupola, 1.04), y(16.08), y(16.49), C.trim, { top: false });
  const profile = [
    [16.38, 1.033],
    [16.81, 1.027],
    [17.72, 0.87],
    [18.62, 0.64],
    [19.25, 0.37],
    [19.53, 0.15],
    [19.66, 0.081],
  ];
  lathe(
    out,
    'metal',
    center,
    profile.map(([h, r]) => [y(h), radius * r, radius * r]),
    [8, 12, 24, 36][detail],
    C.metal,
    { rotation },
  );
  const cross = facade(center, [1, 0]);
  fbox(out, 'metal', cross, -0.067, 0.067, y(19.61), y(21.73), -0.067, 0.067, C.metal);
  fbox(out, 'metal', cross, -0.53, 0.53, y(20.84), y(20.98), -0.067, 0.067, C.metal);
  for (const [i, p] of octagon.entries()) {
    const F = wallFace(p, octagon[(i + 1) % n]);
    const w = F.length;
    const main = i % 2 === 0;
    if (detail)
      for (const s of [0.48, w - 0.48])
        fbox(out, 'trim', F, s - 0.2, s + 0.2, y(0.66), y(9.49), -0.035, 0.16, C.trim);
    for (const t of main ? [0.233, 0.5, 0.767] : [0.29, 0.71]) {
      const door = main && t === 0.5;
      opening(out, F, t * w, y(door ? 0.72 : 2.11), door ? 2.05 : 1.31, door ? 4.92 : 4.4, {
        d: 0.032,
        head: 'round',
        glassSlot: door ? 'wood' : 'glazing',
        glass: door ? C.door : C.glaze,
        frameSlot: 'trim',
        frame: C.trim,
        frameWidth: detail ? 0.17 : 0,
        frameDepth: 0.13,
        sill: detail && !door,
      });
      if (detail > 1 && door) {
        const mid = w * 0.5,
          arch = pointedArch(1.22, 0.87, 5);
        for (const [a, b] of arch.slice(1).map((q, i) => [arch[i], q]))
          quad4(
            out,
            'trim',
            F.P(mid + a[0], y(6.12 + a[1]), 0.109),
            F.P(mid + b[0], y(6.12 + b[1]), 0.109),
            F.P(mid + b[0], y(6.29 + b[1]), 0.109),
            F.P(mid + a[0], y(6.29 + a[1]), 0.109),
            C.trim,
          );
      }
    }
    const q = wallFace(cupola[i], cupola[(i + 1) % n]);
    opening(out, q, q.length * 0.5, y(13.2), Math.min(1.25, q.length * 0.52), 2.47, {
      d: 0.03,
      head: 'round',
      glassSlot: 'glazing',
      glass: C.glaze,
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: detail ? 0.13 : 0,
      frameDepth: 0.1,
      sill: detail > 0,
    });
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
