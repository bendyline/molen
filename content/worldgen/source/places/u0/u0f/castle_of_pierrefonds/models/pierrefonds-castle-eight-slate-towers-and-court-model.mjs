import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  buildMappedCastle,
  castleSurfaces,
} from '../../../../../structure-catalog/mapped-castle-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['masonry', 'glass'];

export const surfaces = castleSurfaces;
const C = {
  stone: rgb('bfb9a8'),
  trim: rgb('d0c7b2'),
  slate: rgb('5b6365'),
  glass: rgb('515955'),
};
const grade = site.grade;
const reduced = (ring, n) => ring.filter((_, i) => i % n === 0);

function tower(out, t, detail) {
  const ring = outwardRing(
    detail === 0 ? reduced(t.ring, 3) : detail === 1 ? reduced(t.ring, 2) : t.ring,
  );
  const h = t.grade + t.top;
  const eave = h - (t.id === 714364035 ? 12.22 : 14.38);
  extrude(out, 'ashlar', ring, t.grade - 1.38, eave, C.stone);
  const r = t.radius * 1.019;
  const profile = [
    [eave - 0.14, r],
    [eave + 0.81, r * 0.96],
    [eave + 3.07, r * 0.79],
    [h - 2.05, r * 0.19],
    [h - 0.58, r * 0.074],
    [h, 0.032],
  ];
  lathe(
    out,
    'roof',
    t.center,
    profile.map(([y, r]) => [y, r, r]),
    detail === 0 ? 6 : detail === 1 ? 10 : 20,
    C.slate,
    { capBottom: true },
  );
  if (detail < 2) return;
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 1.5) continue;
    fbox(out, 'trim', W, 0.06, W.length - 0.06, eave - 1.47, eave - 1.18, -0.05, 0.12, C.trim);
    if (i % 2 || W.length < 2.05) continue;
    opening(out, W, W.length * 0.5, eave - 6.54, 0.61, 2.55, {
      d: 0.038,
      glassSlot: 'glass',
      glass: C.glass,
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: 0.142,
      frameDepth: 0.09,
      sill: detail > 1,
    });
  }
}

/** Whether a wall's middle lies on the chapel's outline: the chapel draws its own windows there. */
const onChapel = ([x, , z]) =>
  site.hall.ring.some(([ax, az], i, ring) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    const dx = bx - ax,
      dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(ax + dx * t - x, az + dz * t - z) < 0.1;
  });

function courtRange(out, detail) {
  const outside = detail === 0 ? reduced(site.outline, 3) : site.outline;
  const court = detail === 0 ? reduced(site.court, 2) : site.court;
  const top = grade + 19.58;
  extrude(out, 'ashlar', outside, site.foundation, top, C.stone, {
    holes: [court],
    topSlot: 'roof',
    topColor: C.slate,
  });
  if (detail < 2) return;
  const front = outwardRing(outside);
  const inner = outwardRing(court).reverse();
  for (const ring of [front, inner])
    for (const [i, p] of ring.entries()) {
      const W = wallFace(p, ring[(i + 1) % ring.length]);
      if (W.length < 2.26) continue;
      fbox(out, 'trim', W, 0.03, W.length - 0.03, top - 0.41, top - 0.12, -0.043, 0.083, C.trim);
      if (W.length < 4.1) continue;
      const count = Math.round(W.length / 6.3) || 1;
      for (let j = 0; j < count; j++) {
        const mid = ((j + 0.5) * W.length) / count;
        if (onChapel(W.P(mid, 0))) continue;
        opening(out, W, mid, top - 7.09, 1.31, 2.85, {
          d: 0.034,
          glassSlot: 'glass',
          glass: C.glass,
          frameSlot: 'trim',
          frame: C.trim,
          frameWidth: 0.16,
          frameDepth: 0.124,
          sill: detail > 1,
        });
        if (detail > 1) {
          const p0 = W.P(mid - 0.73, top - 0.18, -0.19),
            p1 = W.P(mid + 0.73, top - 0.18, -0.19),
            ridge = W.P(mid, top + 1.12, -0.89);
          tri(out, 'roof', p0, p1, ridge, C.slate);
        }
      }
    }
}

/** The chapel comes from the shared castle kit; here it is of the castle's own stone and slate. */
const dressed = (out) =>
  Object.fromEntries(
    ['addQuad', 'addTriangle', 'addConvexPolygon'].map((method) => [
      method,
      (slot, ref, points, normal, uv, color) =>
        out[method](
          slot === 'masonry' ? 'ashlar' : slot,
          ref,
          points,
          normal,
          uv,
          { ashlar: C.stone, masonry: C.stone, roof: C.slate }[slot] ?? color,
        ),
    ]),
  );

function build(output, detail) {
  const out = withFootprintCaps(output);
  courtRange(out, detail);
  for (const t of site.towers) tower(out, t, detail);
  if (detail) buildMappedCastle(dressed(output), { ...site, volumes: [site.hall] }, detail);
}

export const buildSkyline = layered((out) => build(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => build(out, 1), { over: LAYERS });
export const buildStreet = layered((out) => build(out, 2), { over: LAYERS });
export const buildCloseup = layered((out) => build(out, 3), { over: LAYERS });
export const buildMaster = buildCloseup;
