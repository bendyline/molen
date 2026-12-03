import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  podium: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.48 },
  ribs: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.71 },
};
const C = {
  podium: rgb('a6a599'),
  roof: rgb('a5a8a1'),
  glas: rgb('627381'),
  shadow: rgb('455663'),
  silver: rgb('b8bbb3'),
  white: rgb('c8c8be'),
};
const g = site.grade;
const P = ([x, z], y) => [x, y, z];

function facade(out, p, detail) {
  const top = g + p.top,
    base = g + p.bottom;
  let r = outwardRing(p.ring);
  if (!detail && r.length > 25) r = r.filter((_, i) => i % 2 === 0);
  const hotel = p.kind === 'hotel',
    window = p.kind === 'tower' || hotel || p.kind === 'service' || p.kind === 'atrium';
  if (!window) {
    extrude(out, 'ribs', r, base, top, C.silver, {
      bottom: true,
      topSlot: 'roof',
      topColor: C.roof,
    });
    return;
  }
  for (const [i, a] of r.entries()) {
    const b = r[(i + 1) % r.length],
      F = wallFace(a, b),
      l = F.length;
    if (l < 0.05) continue;
    const color = i % 11 === 4 ? C.shadow : C.glas;
    glassWall(
      out,
      'glass',
      [P(a, base), P(b, base), P(b, top), P(a, top)],
      hotel ? 2.36 : 2.23,
      hotel ? 3.42 : 4.15,
      color,
    );
    if (detail && l > 3.064 && p.top - p.bottom > 45) {
      const n = Math.max(1, Math.round(l / (detail > 1 ? 3.9 : 6.15)));
      for (let k = 0; k < n; k++) {
        const u = (l * (k + 0.5)) / n;
        fbox(out, 'ribs', F, u - 0.072, u + 0.07, base + 0.06, top - 0.046, 0.015, 0.16, C.silver);
      }
    }
    if (detail > 1 && (hotel || p.kind === 'tower') && l > 3.92)
      fbox(out, 'ribs', F, 0.036, l - 0.036, top - 4.39, top - 3.96, -0.03, 0.132, C.white);
  }
  if (
    !out.addCap(
      'roof',
      'metric:uv',
      r,
      [],
      () => top,
      [0, 1, 0],
      (p) => p,
      C.roof,
    )
  )
    throw new Error('Renaissance Center roof could not be capped');
  if (
    !out.addCap(
      'roof',
      'metric:uv',
      r,
      [],
      () => base,
      [0, -1, 0],
      (p) => p,
      C.roof,
    )
  )
    throw new Error('Renaissance Center soffit could not be capped');
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  for (const pod of site.pods) {
    const r = outwardRing(pod.ring);
    const ring = detail ? r : r.filter((_, i) => i % 2 === 0 || r.length < 21);
    extrude(out, 'podium', ring, site.foundation, g + pod.top, C.podium, {
      topSlot: 'roof',
      topColor: C.roof,
    });
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length],
        f = wallFace(a, b);
      if (f.length < 8.22 || !detail) continue;
      for (const [y, h] of [
        [2.36, 6.41],
        [7.31, 11.86],
      ])
        glassWall(
          out,
          'glass',
          [
            f.P(0.26, g + y, 0.034),
            f.P(f.length - 0.27, g + y, 0.034),
            f.P(f.length - 0.27, g + h, 0.034),
            f.P(0.26, g + h, 0.034),
          ],
          2.43,
          2.26,
          C.glas,
        );
    }
  }
  for (const p of site.volumes) if (detail || p.kind !== 'service') facade(out, p, detail);
  const center = site.center,
    r = outwardRing(site.volumes.find((p) => p.id === 30258238).ring);
  if (detail > 1)
    for (const [i, a] of r.entries()) {
      const b = r[(i + 1) % r.length],
        f = wallFace(a, b);
      if (f.length < 2.53) continue;
      const x = f.length * 0.5;
      tri(
        out,
        'ribs',
        f.P(x - 0.15, g + 214.36, 0.31),
        f.P(x + 0.15, g + 214.36, 0.31),
        f.P(x, g + 215.35, 0.31),
        C.white,
      );
    }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
