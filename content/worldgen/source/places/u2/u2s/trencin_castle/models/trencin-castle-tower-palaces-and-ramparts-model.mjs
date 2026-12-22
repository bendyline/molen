import {
  buildMappedCastle,
  castleSurfaces,
} from '../../../../../structure-catalog/mapped-castle-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import {
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = castleSurfaces;
const ashlar = rgb('ab9d89');

/**
 * The walls of the pitched palaces, carried up to their roof. The shared builder ends every wall at the
 * eaves, but a palace's plan has bays, notches and ends that cut the slopes above them.
 */
function gables(out, p) {
  const { mid, lo, hi } = p.roof,
    axis = p.roof.axis ? p.cross : p.axis,
    half = (hi - lo) / 2,
    top = p.grade + p.wallHeight;
  const across = ([x, z]) => (x - p.center[0]) * axis[0] + (z - p.center[1]) * axis[1] - mid;
  const ring = outwardRing(p.ring);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      W = wallFace(a, b),
      from = across(a),
      turn = (across(b) - from) / W.length;
    const height = (u) => p.peak * Math.max(0, 1 - Math.abs(from + turn * u) / half);
    const ticks = [-half, 0, half]
      .map((x) => (x - from) / turn)
      .filter((u) => u > 0.01 && u < W.length - 0.01);
    ticks.push(0, W.length);
    ticks.sort((x, y) => x - y);
    for (let j = 1; j < ticks.length; j++) {
      const [s, e] = [ticks[j - 1], ticks[j]];
      if (e - s < 0.01) continue;
      const foot = [W.P(s, top), W.P(e, top)],
        head = [W.P(s, top + height(s)), W.P(e, top + height(e))];
      if (height(e) > 0.02) tri(out, 'ashlar', foot[0], foot[1], head[1], ashlar);
      if (height(s) > 0.02) tri(out, 'ashlar', foot[0], head[1], head[0], ashlar);
    }
  }
}
function castle(out, detail) {
  buildMappedCastle(out, site, detail);
  // The skyline draws these blocks as plain boxes with pyramids.
  if (detail) for (const p of site.volumes) if (p.kind !== 'tower' && p.peak) gables(out, p);
}
export const buildSkyline = outward((out) => castle(out, 0), { grade: -55, maxTriangles: 1000 });
export const buildDistrict = outward((out) => castle(out, 1), { grade: -55, maxTriangles: 4000 });
export const buildStreet = outward((out) => castle(out, 2), { grade: -55, maxTriangles: 16000, dropUnseen: true });
export const buildCloseup = outward((out) => castle(out, 3), { grade: -55 });
export const buildMaster = buildCloseup;
