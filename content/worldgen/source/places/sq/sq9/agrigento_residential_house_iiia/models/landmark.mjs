/** The surviving masonry of House III A in the Roman residential quarter at Agrigento. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  stone: surface('trim', 'stone_limestone_raw', 0.96),
  worn: surface('foundation', 'stone_limestone_weathered', 0.98),
};
const tones = palette({
  buff: 'c6af8a',
  cream: 'cebc9f',
  gray: 'b0a696',
  ochre: 'bba17e',
  soil: 'a3947d',
  floor: 'd6cdb8',
});
const pattern = (n) => ((n * n * 13 + n * 23 + 11) % 151) / 150;
const tint = (a, b, t) => a.map((value, i) => mix(value, b[i], t));

function bed(wall, t, field) {
  const last = wall.grade.length - 1;
  const lower = Math.min(Math.floor(t * last), last - 1);
  return mix(wall.grade[lower][field], wall.grade[lower + 1][field], t * last - lower);
}

function block(out, wall, tier, slot, u, U, offset, width, seed) {
  const [x, z] = wall.start;
  const [X, Z] = wall.end;
  const span = Math.hypot(X - x, Z - z);
  const ex = (X - x) / span,
    ez = (Z - z) / span;
  const outer = width * 0.5;
  const cut =
    tier > 1
      ? Math.min(0.075 + 0.066 * pattern(seed + 14), (U - u) * span * 0.16, width * 0.23)
      : 0;
  const capNoise = tier === 3 ? 0.135 : tier === 2 ? 0.059 : 0;
  const color =
    slot === 'worn'
      ? tint(
          tones.gray,
          pattern(seed + 1) > 0.56 ? tones.soil : tones.buff,
          0.18 + pattern(seed + 3) * 0.51,
        )
      : tint(
          tones.buff,
          pattern(seed + 4) > 0.51 ? tones.cream : tones.ochre,
          0.18 + pattern(seed + 9) * 0.56,
        );
  const topJitter = slot === 'stone' && tier > 0 ? capNoise * 1.04 * (pattern(seed + 2) - 0.5) : 0;
  function joint(t) {
    return Math.min(bed(wall, t, 'top') - 0.145, bed(wall, t, 'bottom') + 0.42);
  }
  function ring(elevation, inset, noise) {
    const start = u + (cut / span) * inset;
    const end = U - (cut / span) * inset;
    const south = offset + outer - cut * inset;
    const north = offset - outer + cut * inset;
    const facets =
      cut > 0
        ? [
            [start, north + cut],
            [start, south - cut],
            [start + cut / span, south],
            [end - cut / span, south],
            [end, south - cut],
            [end, north + cut],
            [end - cut / span, north],
            [start + cut / span, north],
          ]
        : [
            [start, north],
            [start, south],
            [end, south],
            [end, north],
          ];
    return facets.map(([t, side], i) => {
      const worn = tier === 3 ? 0.094 * (pattern(seed + i * 19) - 0.5) : 0;
      const lateral = side + worn;
      return [
        x + ex * t * span - ez * lateral,
        elevation(t) + noise * (pattern(seed + i * 7) - 0.5),
        z + ez * t * span + ex * lateral,
      ];
    });
  }
  const bottom = slot === 'worn' ? (t) => bed(wall, t, 'bottom') : (t) => joint(t) - 0.026;
  const top = slot === 'worn' ? joint : (t) => bed(wall, t, 'top') + topJitter;
  const rings = [ring(bottom, 0.22, 0)];
  if (tier > 1 && slot === 'stone') rings.push(ring((t) => top(t) - 0.078, 0, capNoise * 0.26));
  rings.push(ring(top, 0.45, capNoise));
  loft(out, slot, rings, color);
}

function course(out, wall, tier, slot, seed) {
  const length = Math.hypot(wall.end[0] - wall.start[0], wall.end[1] - wall.start[1]);
  const pitch = slot === 'worn' ? [6.4, 2, 1.34, 0.85][tier] : [6.4, 1.3, 1.06, 0.67][tier];
  const count = Math.ceil(length / pitch);
  const divisions = Array.from(
    { length: count + 1 },
    (_, i) =>
      i / count +
      (i > 0 && i < count && tier > 0 ? (0.4 * (pattern(seed + i * 37) - 0.5)) / count : 0),
  );
  for (let i = 0; i < count; i++) {
    const k = seed + i * 11;
    const seam = tier > 0 ? (0.007 + pattern(k + 7) * 0.014) / length : 0;
    const start = divisions[i] + seam;
    const end = divisions[i + 1] - seam;
    const width = wall.width * (slot === 'worn' ? 1 : 0.92 - 0.09 * pattern(k + 2));
    const offset = tier > 0 && slot === 'stone' ? 0.07 * (pattern(k + 3) - 0.5) : 0;
    block(out, wall, tier, slot, start, end, offset, width, k);
  }
}
function build(out, tier) {
  for (const [i, wall] of plan.walls.entries()) {
    course(out, wall, tier, 'worn', 31 + i * 143);
    course(out, wall, tier, 'stone', 17 + i * 79);
  }
  for (const { corners } of plan.floors) {
    const top = [...corners].reverse();
    const bottom = top.map(([x, y, z]) => [x, y - 0.21, z]);
    loft(out, 'stone', [bottom, top], tones.floor);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
