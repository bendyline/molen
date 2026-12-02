/** The paired rubble niches west of the Maleatas cistern. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  rubble: surface('wall', 'stone_limestone_weathered', 0.98),
  pale: surface('trim', 'stone_limestone_raw', 0.94),
};
const colors = palette({ stone: 'cbbeae', shade: 'ada293', pale: 'c3b6a4', dust: 'aca08e' });
const { origin, spacing, heights } = plan.grade;
const radians = Math.PI / 180;

function grade(x, z) {
  const u = (x - origin[0]) / spacing,
    v = (z - origin[1]) / spacing;
  const i = Math.floor(u),
    j = Math.floor(v);
  return mix(
    mix(heights[j][i], heights[j][i + 1], u - i),
    mix(heights[j + 1][i], heights[j + 1][i + 1], u - i),
    v - j,
  );
}

function noise(seed, index) {
  const code = Math.imul(seed + 2921, 142723) + Math.imul(index + 1, 44131);
  return ((Math.imul(code ^ (code >>> 11), 0x45d9f3b) >>> 16) & 1023) / 1023;
}

function tint(slot, seed) {
  const bright = slot === 'pale' ? colors.pale : colors.stone;
  const shaded = slot === 'pale' ? colors.dust : colors.shade;
  return bright.map((value, i) => mix(value, shaded[i], noise(seed, 9)));
}

function crest(ring, angle) {
  const scaled = ((angle - ring.start) / (ring.end - ring.start)) * (ring.crest.length - 1);
  const j = Math.max(0, Math.min(ring.crest.length - 2, Math.floor(scaled)));
  return mix(ring.crest[j], ring.crest[j + 1], scaled - j);
}

function sector(out, slot, ring, interval, thickness, low, high, seed) {
  const [a, b] = interval;
  const [inside, outside] = thickness;
  const corners = [
    [a, outside],
    [a, inside],
    [b, inside],
    [b, outside],
  ];
  const middle = (a + b) / 2;
  const vertices = (height) =>
    corners.map(([angle, radius]) => {
      const x = ring.center[0] + radius * Math.cos(angle * radians);
      const z = ring.center[1] + radius * Math.sin(angle * radians);
      return [x, grade(x, z) + height(angle, middle), z];
    });
  loft(out, slot, [vertices(low), vertices(high)], tint(slot, seed));
}

function niche(out, ring, detail, seed) {
  const steps = [13, 26, 41, 52][detail];
  const step = (ring.end - ring.start) / steps;
  const at = (i) => ring.start + (i + (i && i < steps ? (noise(seed, i) - 0.5) * 0.31 : 0)) * step;
  for (let i = 0; i < steps; i++) {
    const a = at(i),
      b = at(i + 1);
    const id = seed + i * 701;
    const randomHeight = (noise(id, 7) - 0.5) * 0.16;
    const cores = [ring.inner + 0.033, ring.outer - 0.041];
    sector(
      out,
      'rubble',
      ring,
      [a, b],
      cores,
      () => -0.25,
      (angle) => crest(ring, angle) - 0.12,
      id,
    );
    const gap = i > 0 ? step * 0.023 : 0;
    sector(
      out,
      'rubble',
      ring,
      [a + gap, b - gap],
      [ring.inner + 0.01, ring.outer - 0.013],
      (angle) => crest(ring, angle) - 0.245,
      (angle) => crest(ring, angle) + randomHeight,
      id + 500,
    );
    if (i === 1 || i === steps - 2 || noise(id, 20) > 0.86) {
      const trim = (b - a) * 0.09;
      const r = ring.inner + 0.09 + noise(id, 25) * 0.18;
      sector(
        out,
        'pale',
        ring,
        [a + trim, b - trim],
        [r, r + 0.19],
        (angle) => crest(ring, angle) + randomHeight - 0.035,
        (angle) => crest(ring, angle) + randomHeight + 0.026,
        id + 1120,
      );
    }
    if (detail < 2) continue;
    // Thin independently coursed stones carry the broken faces without gaps through the backing.
    const levels = detail === 2 ? [0.26, 0.56] : [0.15, 0.36, 0.58, 0.75];
    for (const [j, fraction] of levels.entries()) {
      const cellSeed = id + j * 71;
      const insetA = step * (0.03 + 0.25 * noise(cellSeed, 20));
      const insetB = step * (0.035 + 0.22 * noise(cellSeed, 21));
      const limit = detail === 2 ? 0.195 : 0.14;
      const y = (angle) => crest(ring, angle) * fraction + (noise(cellSeed, 17) - 0.5) * 0.14;
      const material = noise(cellSeed, 24) > 0.92 ? 'pale' : 'rubble';
      sector(
        out,
        material,
        ring,
        [a + insetA, b - insetB],
        [ring.inner - 0.032, ring.inner + 0.115],
        (angle) => y(angle) - limit,
        y,
        cellSeed + 49,
      );
      if (detail === 3 || j === 1)
        sector(
          out,
          'rubble',
          ring,
          [a + insetB, b - insetA],
          [ring.outer - 0.115, ring.outer + 0.028],
          (angle) => y(angle) - limit,
          y,
          cellSeed + 107,
        );
    }
  }
}

function run(out, a, b, width, height, detail, seed) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const axis = [dx / length, dz / length];
  function block(slot, start, end, half, low, top, id) {
    const shape = [
      [start, -half],
      [start, half],
      [end, half],
      [end, -half],
    ];
    const ring = (height) =>
      shape.map(([p, q]) => {
        const x = a[0] + p * axis[0] - q * axis[1],
          z = a[1] + p * axis[1] + q * axis[0];
        return [x, grade(x, z) + height, z];
      });
    loft(out, slot, [ring(low), ring(top)], tint(slot, id));
  }
  block('rubble', -0.08, length + 0.08, width * 0.45, -0.24, height - 0.1, seed);
  const count = Math.ceil(length / [2, 1.2, 0.68, 0.46][detail]);
  for (let i = 0; i < count; i++) {
    const slide = length / count,
      id = seed + i;
    const cap = noise(id, 31) > 0.82 ? 'pale' : 'rubble';
    block(
      cap,
      i * slide + 0.013,
      (i + 1) * slide - 0.013,
      width * (0.45 + 0.07 * noise(id, 6)),
      height - 0.21,
      height + (noise(id, 27) - 0.5) * 0.12,
      id,
    );
  }
}

function build(out, detail) {
  for (const [i, ring] of plan.rings.entries()) niche(out, ring, detail, 11 + i * 2001);
  for (const [i, { axis, width, height }] of plan.walls.entries())
    for (const [j, point] of axis.slice(1).entries())
      run(out, axis[j], point, width, height, detail, 300 + i * 70 + j * 17);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
