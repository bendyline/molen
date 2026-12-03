import {
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.94 },
};

const top = rgb('e0d9c8');
const sides = ['c8bdab', 'ccc4b4', 'c5bbaa'].map(rgb);
const { width, height } = controls.evidence.chairDimensions;
const half = height / 2;
const sin = Math.sin(controls.axisAngle);
const cos = Math.cos(controls.axisAngle);
// Lower bowl profiles reflected about the seam. Distant forms retain the pinched silhouette.
const profiles = [
  [
    [0, 1],
    [half, 0.23],
  ],
  [
    [0, 0.99],
    [0.055, 1],
    [0.155, 0.83],
    [half, 0.18],
  ],
  [
    [0, 0.97],
    [0.013, 1],
    [0.07, 0.991],
    [0.13, 0.88],
    [0.18, 0.7],
    [0.228, 0.47],
    [half, 0.18],
  ],
  [
    [0, 0.97],
    [0.011, 1],
    [0.048, 0.999],
    [0.092, 0.967],
    [0.137, 0.866],
    [0.174, 0.73],
    [0.211, 0.56],
    [0.246, 0.35],
    [half, 0.18],
  ],
];

function ringAt(y, size, steps, place) {
  const [x, z] = place.position;
  const point = (u, v) => [x + u * cos + v * sin, place.floor + y, z - u * sin + v * cos];
  if (!steps)
    return [point(size, -size), point(-size, -size), point(-size, size), point(size, size)];
  const radius = Math.min(size * 0.64, 0.009 + Math.min(y, height - y) * 0.12);
  const inset = size - radius;
  const result = [];
  for (let side = 0; side < 4; side++) {
    const middle = (-(side + 0.5) * Math.PI) / 2;
    const u = Math.sign(Math.cos(middle)) * inset;
    const v = Math.sign(Math.sin(middle)) * inset;
    for (let i = 0; i <= steps; i++) {
      const angle = middle + Math.PI / 4 - (i * Math.PI) / (2 * steps);
      result.push(point(u + radius * Math.cos(angle), v + radius * Math.sin(angle)));
    }
  }
  return result;
}

function chair(out, tier, place, tint) {
  const lower = profiles[tier];
  const upper = lower
    .slice(0, -1)
    .reverse()
    .map(([y, width]) => [height - y, width]);
  const stations = [...lower, ...upper];
  if (tier >= 2) stations.splice(lower.length, 0, [half + 0.0011, lower.at(-1)[1] * 0.92]);
  const rings = stations.map(([y, size]) => ringAt(y, (width * size) / 2, tier, place));
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1],
      b = rings[j];
    for (let i = 0; i < a.length; i++) {
      const next = (i + 1) % a.length;
      quad4(out, 'stone', a[i], a[next], b[next], b[i], tint);
    }
  }
  fan(out, 'stone', rings.at(-1), top);
  fan(out, 'stone', [...rings[0]].reverse(), tint);
}

function build(out, tier) {
  for (const group of controls.groups) {
    group.seats.forEach((seat, index) => {
      chair(out, tier, seat, sides[index]);
    });
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
