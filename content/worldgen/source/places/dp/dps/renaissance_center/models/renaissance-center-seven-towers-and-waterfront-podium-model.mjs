import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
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
  office: rgb('4a4f53'),
  silver: rgb('b8bbb3'),
  white: rgb('c8c8be'),
};
const g = site.grade;
const P = ([x, z], y) => [x, y, z];

// The map draws each tall office tower as eight corners and two nearly full circles, its lift shafts. From the
// river the shaft away from the hotel stands 8.7 m above the roof and the one toward it ends at 92 m.
function officeTower(p) {
  const ring = outwardRing(p.ring),
    n = ring.length,
    run = (i) => wallFace(ring[i % n], ring[(i + 1) % n]).length,
    corner = (i) => run(i + n - 1) > 3 && run(i) > 3,
    first = ring.findIndex((_, i) => corner(i) && !corner(i + 1)),
    body = [],
    shafts = [];
  for (let k = 1; k <= n; k++) {
    const i = (first + k) % n;
    if (corner(i)) body.push(ring[i]);
    else if (corner((i + n - 1) % n)) shafts.push([ring[i]]);
    else shafts.at(-1).push(ring[i]);
  }
  const reach = (r) =>
    Math.hypot(
      r.reduce((s, q) => s + q[0], 0) / r.length - site.center[0],
      r.reduce((s, q) => s + q[1], 0) / r.length - site.center[1],
    );
  const [outer, inner] = shafts.sort((a, b) => reach(b) - reach(a));
  return [
    { ...p, ring: body, office: true },
    { ...p, ring: outer, top: p.top + 8.7, joint: p.top },
    { ...p, ring: inner, top: 92, joint: 92 },
  ];
}

function facade(out, p, detail) {
  const top = g + p.top,
    base = g + p.bottom;
  let r = outwardRing(p.ring);
  if (!detail && p.joint) r = r.filter((_, i) => i === r.length - 1 || (i % 2 === 0 && i < r.length - 2));
  else if (!detail && r.length > 25) r = r.filter((_, i) => i % 2 === 0);
  const hotel = p.kind === 'hotel',
    window = p.kind === 'tower' || hotel || p.kind === 'service' || p.kind === 'atrium';
  if (!window) {
    extrude(out, 'roof', r, base, top, C.silver, {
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
    // A shaft's last side lies on the tower wall and shows only above the roof.
    const foot = p.joint && i === r.length - 1 ? g + p.joint : base;
    if (foot >= top) continue;
    const color = p.office ? C.office : p.joint || hotel ? C.glas : C.shadow;
    glassWall(
      out,
      'glass',
      [P(a, foot), P(b, foot), P(b, top), P(a, top)],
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
    if (!detail || !(hotel || p.office)) continue;
    // Light band: at the roof edge of the office towers, 13 m below it on the hotel.
    const [lo, hi] = hotel ? [top - 15, top - 13] : [top - 1.7, top - 0.1];
    if (detail > 1) fbox(out, 'roof', F, 0.036, l - 0.036, lo, hi, -0.03, 0.2, C.white);
    else
      quad4(out, 'roof', F.P(0, lo, 0.15), F.P(l, lo, 0.15), F.P(l, hi, 0.15), F.P(0, hi, 0.15), C.white);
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
            f.P(0.26, g + y, 0.12),
            f.P(f.length - 0.27, g + y, 0.12),
            f.P(f.length - 0.27, g + h, 0.12),
            f.P(0.26, g + h, 0.12),
          ],
          2.43,
          2.26,
          C.glas,
        );
    }
  }
  for (const p of site.volumes)
    if (p.kind === 'tower' && p.ring.length > 40)
      for (const part of officeTower(p)) facade(out, part, detail);
    else if (detail || p.kind !== 'service') facade(out, p, detail);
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
