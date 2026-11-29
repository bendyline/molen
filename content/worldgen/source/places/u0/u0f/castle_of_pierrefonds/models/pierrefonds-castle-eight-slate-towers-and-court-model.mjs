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

function build(output, detail) {
  const out = withFootprintCaps(output);
  courtRange(out, detail);
  for (const t of site.towers) tower(out, t, detail);
  if (detail) buildMappedCastle(output, { ...site, volumes: [site.hall] }, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
