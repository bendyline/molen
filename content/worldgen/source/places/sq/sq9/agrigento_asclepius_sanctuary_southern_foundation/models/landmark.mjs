import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: surface('wall', 'stone_limestone_weathered', 0.96),
  coping: surface('trim', 'stone_limestone_raw', 0.95),
};
const color = palette({
  grayBuff: 'b5a68d',
  pale: 'c2b39a',
  honey: 'bca686',
  weathered: 'ada18c',
  lower: 'a99c87',
});
const shades = [color.grayBuff, color.pale, color.honey, color.weathered, color.grayBuff];

function stone(out, side, at, until, low, high, variation, detail, slot, tint) {
  const next = (side + 1) % 4;
  const point = (across, along, upper, k) => {
    const onEdge = (ring) => ring[side].map((v, i) => mix(v, ring[next][i], along));
    const [x, z] = onEdge(site.outline).map((v, i) => mix(v, onEdge(site.inner)[i], across));
    const grade = mix(
      mix(site.outerGrade[side], site.outerGrade[next], along),
      mix(site.innerGrade[side], site.innerGrade[next], along),
      across,
    );
    const d = detail > 1 ? Math.sin(variation * 0.68 + k * 1.21) * 0.031 : 0;
    return [x + (upper ? d : 0), grade + (upper ? high + d : low), z + (upper ? d * 0.6 : 0)];
  };
  const ring = (upper, bevel) => [
    point(1 - bevel, at + bevel * 0.21, upper, 3),
    point(1 - bevel, until - bevel * 0.21, upper, 2),
    point(bevel, until - bevel * 0.21, upper, 1),
    point(bevel, at + bevel * 0.21, upper, 0),
  ];
  if (detail === 3)
    loft(
      out,
      slot,
      [ring(false, 0), ring(true, 0), ring(true, 0.043).map(([x, y, z]) => [x, y + 0.012, z])],
      tint,
    );
  else loft(out, slot, [ring(false, 0), ring(true, detail === 2 ? 0.026 : 0)], tint);
}

function build(out, detail) {
  for (const [side, start, end, relief] of site.segments) {
    const count = [1, 3, 5, 7][detail];
    const sample = (i) => {
      const perturbation = i > 0 && i < count ? Math.sin(i * 4.62 + side * 2.91) * 0.26 : 0;
      return mix(start, end, (i + perturbation) / count);
    };
    for (let i = 0; i < count; i++) {
      const seed = (side + 2) * 23 + i * 17;
      const gap = detail > 0 ? 0.0035 : 0;
      const a = sample(i) + gap,
        b = sample(i + 1) - gap;
      const wear = detail > 0 ? 0.04 * Math.sin(seed * 0.41) : 0;
      if (detail > 1) {
        stone(out, side, a, b, -0.07, 0.071, seed, detail - 1, 'rubble', color.lower);
        stone(
          out,
          side,
          a + 0.001,
          b - 0.001,
          0.052,
          relief + wear,
          seed,
          detail,
          'coping',
          shades[seed % shades.length],
        );
      } else {
        const slot = side % 2 === 0 ? 'rubble' : 'coping';
        stone(
          out,
          side,
          a,
          b,
          -0.07,
          relief + wear,
          seed,
          detail,
          slot,
          shades[seed % shades.length],
        );
      }
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
