import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall, glazedLoft } from './curtain-wall-landmark-geometry.mjs';

export const casinoSurfaces = (glass) => ({
  glass: { slot: 'window', graph: glass, roughness: 0.64 },
  crown: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  rail: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.92 },
  base: { slot: 'wall', graph: 'concrete_plain', roughness: 0.96 },
});

export function buildCasino(output, site, detail) {
  const out = withFootprintCaps(output);
  const palette = { ...site.colors, glass: site.colors.glass.map(rgb) };
  const colors = Object.fromEntries(
    ['frame', 'cap', 'wall', 'roof'].map((key) => [key, rgb(palette[key])]),
  );
  const y = site.grade;
  const base = y + site.podiumHeight;
  extrude(out, 'base', site.outline, site.foundation, base, colors.wall, {
    topSlot: 'roof',
    topColor: colors.roof,
  });
  for (const part of site.annex) {
    if (detail === 0 && (part.canopy || part.height < site.podiumHeight + 7)) continue;
    const top = y + part.height;
    extrude(
      out,
      part.canopy ? 'crown' : 'base',
      part.ring,
      part.canopy ? top - 0.78 : site.foundation,
      top,
      part.canopy ? colors.cap : colors.wall,
      {
        topSlot: 'roof',
        topColor: colors.roof,
      },
    );
    if (!part.canopy || !detail) continue;
    const ring = outwardRing(part.ring);
    for (let i = 0; i < ring.length; i++) {
      const edge = wallFace(ring[i], ring[(i + 1) % ring.length]);
      if (edge.length < 13) continue;
      for (let u = 6; u < edge.length - 3; u += 12) {
        fbox(out, 'base', edge, u - 0.41, u + 0.41, y, top - 0.78, -1.3, -0.48, colors.wall);
      }
    }
  }
  const gold = site.id === 'mandalay_bay';
  for (const { ring, height, cap } of site.towers) {
    const outline = outwardRing(ring);
    const top = y + height;
    const skinTop = top - cap;
    const style = {
      slot: 'glass',
      frame: 'rail',
      colors: palette.glass,
      floor: gold ? 3.1 : 2.96,
      bay: gold ? 2.94 : 3.22,
      frameColor: colors.frame,
    };
    glazedLoft(out, outline, [0, 0], [[base - 0.18], [skinTop]], style, detail > 1 ? 2 : 0);
    extrude(out, 'crown', outline, skinTop, top, colors.cap, {
      topSlot: 'roof',
      topColor: colors.roof,
    });
    if (!gold || detail === 0) continue;
    for (const [i, point] of outline.entries()) {
      const face = wallFace(point, outline[(i + 1) % outline.length]);
      const divisions = Math.floor(face.length / 7);
      for (let k = 1; k < divisions; k++) {
        const u = (k * face.length) / divisions;
        fbox(
          out,
          'rail',
          face,
          u - 0.36,
          u + 0.36,
          base + 0.4,
          skinTop - 0.85,
          0.015,
          0.2,
          colors.frame,
        );
      }
    }
  }
  if (detail < 2) return;
  const ring = outwardRing(site.outline);
  for (const [i, p] of ring.entries()) {
    const face = wallFace(p, ring[(i + 1) % ring.length]);
    if (face.length < 10) continue;
    glassWall(
      out,
      'glass',
      [
        face.P(0.45, y + 2.2, 0.028),
        face.P(face.length - 0.45, y + 2.2, 0.028),
        face.P(face.length - 0.45, y + 6.4, 0.028),
        face.P(0.45, y + 6.4, 0.028),
      ],
      3.9,
      4.2,
      palette.glass[0],
    );
  }
}
