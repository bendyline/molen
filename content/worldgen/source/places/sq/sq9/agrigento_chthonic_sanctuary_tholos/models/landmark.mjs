/** Extant annular masonry of the circular ruin on the east Gate V terrace. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  bedding: surface('foundation', 'stone_limestone_weathered', 0.98),
  ashlar: surface('trim', 'stone_limestone_raw', 0.97),
};
const colors = palette({
  bed: 'b8ab92',
  ochre: 'baa687',
  weathered: 'a49883',
  shade: '9b8d78',
  pale: 'cec1a7',
  worn: 'bbb09b',
  gray: 'aca58e',
});
const rad = Math.PI / 180;
const chance = (n) => ((17 * n * n + 19 * n + 43) % 173) / 172;
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function floor(ring, angle) {
  const f = ((angle + 360) % 360) / 3;
  const i = Math.floor(f);
  return mix(ring.gradeByDegree[i], ring.gradeByDegree[i + 1], f - i);
}

function wedge(out, ring, slot, a, b, inner, outer, y, h, shade, tier, seed) {
  const clip = Math.min(0.34, (b - a) * 0.132);
  const recess = Math.min(0.13, (outer - inner) * 0.17);
  const at = (r, theta, delta) => [
    ring.center[0] + r * Math.cos(theta * rad),
    floor(ring, theta) + delta,
    ring.center[1] + r * Math.sin(theta * rad),
  ];
  const course = (height, cut, irregularity) => {
    const left = a + cut * clip;
    const right = b - cut * clip;
    const min = inner + cut * recess;
    const max = outer - cut * recess;
    const corner = (right - left) * (0.06 + 0.07 * chance(seed + 9));
    const chamfer = (max - min) * (0.07 + 0.15 * chance(seed + 5));
    const shape =
      tier === 3
        ? [
            [min + chamfer, left],
            [min, left + corner],
            [min, right - corner],
            [min + chamfer, right],
            [max - chamfer, right],
            [max, right - corner],
            [max, left + corner],
            [max - chamfer, left],
          ]
        : [
            [min, left],
            [min, right],
            [max, right],
            [max, left],
          ];
    return shape.map(([r, theta], i) => {
      const offset = irregularity * (chance(seed + i * 7) - 0.5);
      return at(r + 0.34 * offset, theta, height + offset);
    });
  };
  const plates = [course(y, 0.35, 0), course(h, tier >= 2 ? 1 : 0, tier === 3 ? 0.052 : 0.01)];
  if (tier >= 2) plates.splice(1, 0, course(h - 0.071, 0, 0.024));
  loft(out, slot, plates, shade);
}

function segmented(out, record, tier, ringIdx) {
  const step = (ringIdx === 0 ? [20, 12, 8.6, 6.9] : [26, 14, 10.5, 8.5])[tier];
  const size = record.width * 0.5;
  for (const [leg, [start, end]] of record.sectors.entries()) {
    const blocks = Math.max(1, Math.round((end - start) / step));
    const d = (end - start) / blocks;
    for (let i = 0; i < blocks; i++) {
      const seed = ringIdx * 300 + leg * 73 + i * 11;
      const joint = (n) =>
        n > 0 && n < blocks && tier >= 2
          ? (chance(ringIdx * 87 + leg * 26 + n * 31) - 0.5) * d * 0.48
          : 0;
      const a = start + i * d + joint(i);
      const b = start + (i + 1) * d + joint(i + 1);
      const sep = tier === 0 ? 0.08 : 0.13 + chance(seed + 4) * 0.23;
      const color = blend(
        colors.pale,
        chance(seed) > 0.66 ? colors.gray : colors.worn,
        0.22 + chance(seed + 2) * 0.54,
      );
      const footing = blend(
        colors.bed,
        chance(seed + 2) > 0.57 ? colors.shade : colors.ochre,
        chance(seed + 5) * 0.54,
      );
      const r0 = record.radius - size;
      const r1 = record.radius + size;
      const level = record.maxHeight * (0.46 + chance(seed + 10) * 0.495);
      const worn = tier === 3 ? 0.17 * Math.sin((a + b) * 1.3 * rad) : 0;
      const baseOuter = r1 + worn * 0.27 + 0.038 * chance(seed + 1);
      wedge(
        out,
        record,
        'bedding',
        a,
        b,
        r0 - 0.027,
        baseOuter,
        -0.37,
        level * 0.4,
        footing,
        tier,
        seed,
      );
      const margin = i === 0 || i === blocks - 1 ? 0.1 : 0;
      wedge(
        out,
        record,
        'ashlar',
        a + sep,
        b - sep,
        r0 + 0.051 + worn * 0.12,
        r1 - 0.06 - margin + worn * 0.47,
        level * 0.36,
        level - margin * 0.36,
        color,
        tier,
        seed + 2,
      );
      if (tier === 3 && chance(seed) > 0.76 && i > 0 && i < blocks - 1) {
        wedge(
          out,
          record,
          'bedding',
          a + sep * 2,
          a + (b - a) * 0.33,
          r1 - 0.04,
          r1 + 0.105 * chance(seed + 6),
          -0.11,
          0.068 + chance(seed + 2) * 0.092,
          blend(footing, colors.weathered, 0.48),
          1,
          seed + 20,
        );
      }
    }
  }
}
function build(out, tier) {
  for (const [i, ring] of plan.rings.entries()) segmented(out, ring, tier, i);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
