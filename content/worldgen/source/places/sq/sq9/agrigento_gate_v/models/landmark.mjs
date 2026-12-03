/** The present low gate shoulders and rampart of Porta V sit on the stock hillside. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.94),
  weathered: surface('wall', 'stone_limestone_weathered', 0.97),
};
const c = palette({
  buff: 'b2a489',
  cream: 'bdae92',
  honey: 'b8a789',
  silt: 'c5bba3',
  gray: 'c9c0a8',
  shade: 'bfb69e',
  warm: 'b6a78e',
});
const ashlar = [c.buff, c.honey, c.silt, c.warm, c.cream, c.honey, c.buff];
const fragments = [c.gray, c.silt, c.shade, c.warm, c.gray, c.buff];

function stone(out, slot, a, b, width, lower, upper, color, seed, wear) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    d = Math.hypot(dx, dz),
    ux = dx / d,
    uz = dz / d;
  const ring = (fraction, top) =>
    [
      [a, -1],
      [a, 1],
      [b, 1],
      [b, -1],
    ].map(([p, sign], i) => {
      const chip = top ? (((seed + i * 13) % 17) * wear) / 17 : 0;
      const along = (i < 2 ? 1 : -1) * chip;
      const across = sign * (width * 0.5 - chip * 0.6);
      return [
        p[0] + ux * along - uz * across,
        p[2] + mix(lower, upper, fraction) - chip * 0.62,
        p[1] + uz * along + ux * across,
      ];
    });
  loft(out, slot, [ring(0, false), ring(1, true)], color);
}

function wall(out, section, tier, index) {
  const { controls, width, rise } = section;
  for (let i = 1; i < controls.length; i++) {
    const a = controls[i - 1],
      b = controls[i],
      south = index >= 3;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const height = (rise[i - 1] + rise[i]) * 0.5;
    const courses = tier === 0 ? 1 : Math.max(1, Math.round(height / (south ? 0.43 : 0.39)));
    stone(out, 'weathered', a, b, width * 0.84, -0.33, height * 0.56, c.silt, index + i, 0.024);
    for (let course = 0; course < courses; course++) {
      const bottom = (height * course) / courses - (course === 0 ? 0.22 : 0),
        top = (height * (course + 1)) / courses;
      const count = Math.max(1, Math.round(length / [9, 2.1, 1.18, 0.92][tier]));
      const middle = count > 1 && course % 2 === 1 ? 0.19 / count : 0;
      for (let j = 0; j < count; j++) {
        const k0 = j === 0 ? 0 : j / count + middle;
        const k1 = j === count - 1 ? 1 : (j + 1) / count + middle;
        const p = a.map((m, k) => mix(m, b[k], k0));
        const q = a.map((m, k) => mix(m, b[k], k1 - (tier >= 2 ? 0.016 / length : 0.004 / length)));
        const seed = index * 31 + i * 17 + course * 23 + j * 11;
        const rough = height < 0.49 || index === 4 || seed % 15 < 2;
        const colors = rough ? fragments : ashlar;
        const eased = course === courses - 1 ? (seed % 7) * 0.023 : 0;
        stone(
          out,
          rough ? 'weathered' : 'dressed',
          p,
          q,
          width * (1 - course * 0.058),
          bottom,
          top - eased,
          colors[seed % colors.length],
          seed,
          tier >= 2 ? (rough ? 0.16 : 0.073) : 0.028,
        );
      }
    }
  }
}

function build(out, tier) {
  for (const [i, section] of site.sections.entries()) wall(out, section, tier, i);
  for (const [i, [x, z, y, sx, sz, rise, angle]] of site.rubble.entries()) {
    if (tier === 0 && i % 3 !== 0) continue;
    if (tier === 1 && i % 3 === 1) continue;
    const dx = Math.cos(angle) * sx * 0.5,
      dz = Math.sin(angle) * sx * 0.5;
    stone(
      out,
      'weathered',
      [x - dx, z - dz, y],
      [x + dx, z + dz, y],
      sz,
      -0.27,
      rise,
      fragments[i % fragments.length],
      i + 13,
      0.195,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
