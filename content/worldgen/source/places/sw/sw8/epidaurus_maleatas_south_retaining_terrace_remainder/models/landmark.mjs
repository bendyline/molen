/** Bounded exposed east run of the later upper south terrace. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  weathered: surface('wall', 'stone_limestone_weathered', 0.98),
  crown: surface('trim', 'stone_limestone_raw', 0.96),
};
const tones = palette({
  joint: '91877a',
  dark: '9b9489',
  stone: 'b9b3a6',
  pale: 'bdb7ab',
  patina: 'a9a194',
});

function tint(a, b, t) {
  return a.map((value, i) => mix(value, b[i], t));
}
function random(seed, axis) {
  const n = Math.imul(seed + 3127, 141371) + Math.imul(axis + 3, 40739);
  return ((Math.imul(n ^ (n >>> 11), 0x45d9f3b) >>> 16) & 1023) / 1023;
}
function station(i, t, offset, y) {
  const at = (values, k) => mix(values[i][k], values[i + 1][k], t);
  const width = mix(site.widths[i], site.widths[i + 1], t);
  const floor = mix(
    mix(site.frontGround[i], site.frontGround[i + 1], t),
    mix(site.rearGround[i], site.rearGround[i + 1], t),
    offset + 0.5,
  );
  const relief = mix(site.heights[i], site.heights[i + 1], t);
  return [
    at(site.axis, 0) + at(site.normals, 0) * width * offset,
    floor + y * relief,
    at(site.axis, 1) + at(site.normals, 1) * width * offset,
  ];
}
function stone(out, slot, i, from, to, range, heights, detail, seed, color) {
  const [front, rear] = range;
  const [bottom, top] = heights;
  const chip = Math.min(0.105, (to - from) * 0.23);
  const edge = (j) => chip * (0.22 + 0.65 * random(seed, j));
  const corners =
    detail >= 1
      ? [
          [from + edge(0), front],
          [from, mix(front, rear, 0.22)],
          [from, mix(front, rear, 0.76)],
          [from + edge(1), rear],
          [to - edge(2), rear],
          [to, mix(front, rear, 0.79)],
          [to, mix(front, rear, 0.19)],
          [to - edge(3), front],
        ]
      : [
          [from, front],
          [from, rear],
          [to, rear],
          [to, front],
        ];
  const mid = (from + to) / 2;
  const across = (front + rear) / 2;
  const ring = (h, taper, relief) =>
    corners.map(([p, q], j) =>
      station(
        i,
        mix(mid, p, taper),
        mix(across, q, taper),
        h + relief * (random(seed, j + 2) - 0.5),
      ),
    );
  const base = ring(bottom, 1, 0);
  const cap = ring(top, detail === 3 ? 0.93 : 0.98, detail > 1 ? 0.045 : 0);
  const rings = detail === 3 ? [base, ring(mix(bottom, top, 0.68), 1.018, 0.04), cap] : [base, cap];
  loft(out, slot, rings, color);
}
function segment(out, i, detail) {
  const length = Math.hypot(...site.axis[i].map((q, j) => site.axis[i + 1][j] - q));
  const seed = 19 + i * 123;
  stone(out, 'weathered', i, 0, 1, [-0.27, 0.26], [-0.48, 0.875], 0, seed, tones.joint);
  if (detail === 0) {
    stone(out, 'weathered', i, 0, 1, [-0.5, 0.5], [-0.43, 0.73], 0, seed, tones.stone);
    stone(
      out,
      'crown',
      i,
      0,
      1,
      [-0.45, 0.46],
      [0.72, 1],
      0,
      seed,
      tint(tones.pale, tones.patina, 0.24),
    );
    return;
  }
  const layers = detail === 1 ? 2 : 3;
  const step = 1 / layers;
  for (let row = 0; row < layers; row++) {
    const top = row === layers - 1;
    const count = Math.ceil(length / [1.7, 0.95, 0.65, 0.49][detail]);
    const edge = (j) =>
      (j + (j > 0 && j < count ? 0.49 * (random(seed + row * 111, j) - 0.5) : 0)) / count;
    for (let j = 0; j < count; j++) {
      const tag = seed + row * 111 + j * 7;
      const start = edge(j) + 0.012;
      const end = edge(j + 1) - 0.014;
      const rise = top ? 1 - 0.11 * random(tag, 20) : (row + 1) * step + 0.035;
      const floor = row === 0 ? -0.4 : row * step - 0.035;
      const front = -0.49 + 0.065 * random(tag, 12);
      const rear = 0.46 - 0.07 * random(tag, 15);
      const slot = top || random(tag, 19) > 0.54 ? 'crown' : 'weathered';
      const color = top
        ? tint(tones.pale, tones.patina, 0.23 + 0.63 * random(tag, 18))
        : tint(tones.stone, tones.dark, 0.22 + 0.68 * random(tag, 17));
      stone(
        out,
        slot,
        i,
        start,
        end,
        [front, rear],
        [floor, rise],
        detail - 1 + (detail === 3 ? 1 : 0),
        tag,
        color,
      );
    }
  }
}
function build(out, detail) {
  for (let i = 0; i < site.axis.length - 1; i++) segment(out, i, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
