/** Octagonal, ribbed concrete chimney beside the Van Nelle boiler house. */
import { readFileSync } from 'node:fs';
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  shaft: surface('wall', 'concrete_plain', 0.91),
  plinth: surface('foundation', 'tile_ceramic', 0.84),
  crown: surface('trim', 'metal_painted', 0.83),
};
const colors = palette({
  concrete: 'dcdcd5',
  bevel: 'cccec8',
  rib: 'e2e2d8',
  joint: 'd2d3cb',
  plinth: '343938',
  crown: '31393a',
  railing: '4f5756',
  throat: '252d2c',
});
const phase = Math.PI / 8;
const point = (angle, y, radius) => [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
const octagon = (y, radius, detail) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = phase + (i * Math.PI) / 4;
    const vertex = point(a, y, radius);
    if (!detail) return [vertex];
    const previous = point(a - Math.PI / 4, y, radius);
    const next = point(a + Math.PI / 4, y, radius);
    const inset = (end) => vertex.map((v, k) => mix(v, end[k], 0.1));
    return [
      inset(previous),
      inset(previous).map((v, k) => mix(v, vertex[k], 0.74)),
      point(a, y, radius + 0.063),
      inset(next).map((v, k) => mix(v, vertex[k], 0.74)),
      inset(next),
    ];
  }).flat();

function band(out, slot, lower, upper, color, inside = false) {
  for (const [i, p] of lower.entries()) {
    const j = (i + 1) % lower.length;
    const target = inside ? [-p[0], 0, -p[2]] : [p[0], 0, p[2]];
    face(out, slot, [p, lower[j], upper[j], upper[i]], target, color);
  }
}

function rim(out, slot, outer, inner, color) {
  for (const [i, p] of outer.entries()) {
    const j = (i + 1) % outer.length;
    face(out, slot, [p, outer[j], inner[j], inner[i]], [0, 1, 0], color);
  }
}

function build(out, tier) {
  const grade = site.baseElevation;
  const skirting = octagon(0.88, 1.083, false);
  const underside = octagon(grade, 1.083, false);
  band(out, 'plinth', underside, skirting, colors.plinth);
  face(out, 'plinth', underside, [0, -1, 0], colors.plinth);
  rim(out, 'plinth', skirting, octagon(0.88, 0.999, false), colors.plinth);
  const rings = tier === 0 ? 3 : [3, 10, 12, 17][tier];
  const start = 0.88,
    shoulder = 30.3;
  const radius = (y) => mix(0.999, 0.679, (y - start) / (shoulder - start));
  const profile = Array.from({ length: rings }, (_, i) => mix(start, shoulder, i / (rings - 1)));
  for (const [i, y] of profile.slice(1).entries()) {
    const low = profile[i],
      gap = tier === 3 && i > 0 ? 0.024 : 0;
    if (gap)
      band(
        out,
        'shaft',
        octagon(low, radius(low), true),
        octagon(low + gap, radius(low + gap), true),
        colors.joint,
      );
    band(
      out,
      'shaft',
      octagon(low + gap, radius(low + gap), tier > 0),
      octagon(y, radius(y), tier > 0),
      colors.concrete,
    );
  }
  const crown = [
    [30.3, 0.76],
    [30.42, 0.77],
    [31.02, 0.77],
    [31.16, 0.825],
    [31.39, 0.825],
  ];
  for (const [i, [high, r]] of crown.slice(1).entries()) {
    const [low, previous] = crown[i];
    band(out, 'crown', octagon(low, previous, false), octagon(high, r, false), colors.crown);
  }
  const at = 31.39;
  const lining = octagon(at, 0.5, false);
  rim(out, 'crown', octagon(at, 0.825, false), lining, colors.railing);
  band(out, 'crown', octagon(30.39, 0.5, false), lining, colors.throat, true);
  const flueBottom = octagon(30.39, 0.5, false);
  face(out, 'crown', flueBottom, [0, 1, 0], colors.throat);
  const guard = octagon(32.1, 0.747, false);
  const number = tier < 2 ? 1 : 2;
  for (const [i, a] of guard.entries()) {
    const b = guard[(i + 1) % guard.length];
    beam(out, 'crown', [a[0], at, a[2]], a, 0.038, 0.038, colors.railing);
    for (let row = 0; row < number; row++) {
      const y = a[1] - row * 0.34;
      beam(out, 'crown', [a[0], y, a[2]], [b[0], y, b[2]], 0.034, 0.038, colors.railing);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
