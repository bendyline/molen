import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98 },
  gravel: { slot: 'wall', graph: 'gravel', roughness: 0.93 },
  grass: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Crater grass and ground cover',
    roughness: 0.97,
  },
};
const soil = rgb('567044'),
  meadow = rgb('66884e'),
  ridgeGrass = rgb('526d49');
const stone = ['77786c', '63675b', '4f5a53', '717264', '777665'].map(rgb);
const dark = rgb('494b42'),
  moss = rgb('788367'),
  green = rgb('5f7c53');
const { controlSections, outline, craterCentre } = site;
const signedArea = outline.reduce((value, [x, z], i) => {
  const [u, v] = outline[(i + 1) % outline.length];
  return value + x * v - z * u;
}, 0);
const tour = signedArea < 0 ? controlSections : controlSections.slice().reverse();
const levels = [
  [0, 8, 13],
  [0, 2, 4, 6, 8, 9, 11, 13, 15],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (n) => Math.max(0, Math.min(1, n));
const [cx, , cz] = craterCentre;
const angles = tour.map((row) => Math.atan2(row[0][2] - cz, row[0][0] - cx));
const angleSteps = angles.map((a, i) => {
  const delta = a - angles[(i + 1) % angles.length];
  return Math.max(0.002, Math.min(0.4, Math.atan2(Math.sin(delta), Math.cos(delta))));
});
const angularSum = angleSteps.reduce((sum, angle) => sum + angle, 0);
let angularOffset = angles[0];
const orderedAngles = angleSteps.map((step) => {
  const a = angularOffset;
  angularOffset -= (step * Math.PI * 2) / angularSum;
  return a;
});

function wrapAround(i) {
  return (i + tour.length) % tour.length;
}

function smoothPoint(k, i) {
  const sector = wrapAround(i);
  const current = tour[sector][k];
  if (k < 5 || current[1] === 182) return current;
  const neighbours = mix(tour[wrapAround(i - 1)][k], tour[wrapAround(i + 1)][k], 0.5);
  const [x, y, z] = mix(current, neighbours, k >= 10 ? 0.34 : 0.18);
  // Parallel inner contours use a monotone angle order. The exact shore may wrap
  // back into small coves, which must stay in the coast rather than fold the crater.
  const angle = Math.atan2(z - cz, x - cx);
  const delta = orderedAngles[sector] - angle;
  const change = Math.atan2(Math.sin(delta), Math.cos(delta)) * 0.67 * Math.min(1, (k - 4) / 5);
  const r = Math.hypot(x - cx, z - cz);
  return [
    Math.max(-74.99, cx + r * Math.cos(angle + change)),
    y,
    cz + r * Math.sin(angle + change),
  ];
}

function ring(k, mult) {
  return tour.flatMap((_, i) => {
    const from = smoothPoint(k, i);
    const next = smoothPoint(k, i + 1);
    return Array.from({ length: mult }, (_, j) => {
      const point = mix(from, next, j / mult);
      if (k < 2 || j === 0) return point;
      const [x, y, z] = point;
      const wiggle = Math.sin(i * 15.341 + j * 7.17 + k * 0.41);
      const p = Math.sin((Math.PI * j) / mult) * (0.86 + 0.22 * Math.sin(k * 0.78));
      const r = Math.max(3, Math.hypot(x - cx, z - cz));
      const relief = (k < 9 ? 1.3 : 0.13) * wiggle * p;
      return [
        x + ((x - cx) * relief) / r,
        Math.min(181.74, y + (k < 9 ? 1.23 : 0.18) * p * wiggle),
        z + ((z - cz) * relief) / r,
      ];
    });
  });
}

function faceTone(layer, a, b, c, i, j) {
  const x = (a[0] + b[0] + c[0]) / 3;
  const z = (a[2] + b[2] + c[2]) / 3;
  const y = (a[1] + b[1] + c[1]) / 3;
  const atWest = clamp((x + 76) / 55);
  const patch = clamp(
    0.36 + 0.23 * Math.cos(x * 0.021 + z * 0.036) + 0.22 * Math.sin(x * 0.11 - z * 0.081),
  );
  if (layer >= 9) {
    const landscape = clamp(
      0.49 + 0.28 * Math.cos(x * 0.023 + z * 0.017) + 0.11 * Math.sin(x * 0.036 - z * 0.055),
    );
    return mix(mix(ridgeGrass, soil, 0.78), meadow, landscape);
  }
  const drip = 0.48 + 0.3 * Math.cos(i * 0.71 + z * 0.013) + 0.14 * Math.sin(i * 1.9 - z * 0.07);
  const shade = clamp(
    0.4 + 0.25 * Math.sin(x * 0.061 + z * 0.055) + 0.19 * Math.sin(y * 0.095 - z * 0.068),
  );
  const exposed = mix(
    mix(stone[(i + j) % stone.length], stone[2], 0.39 + 0.29 * shade),
    dark,
    0.14 + 0.29 * drip,
  );
  const foliage = clamp(
    (1 - atWest) * 0.51 +
      (layer >= 8 ? 0.52 : 0.08) +
      patch * 0.31 -
      0.16 * Math.sin(layer * 0.59 + y * 0.18),
  );
  return mix(exposed, moss, foliage);
}

function build(out, layer) {
  const list = levels[layer];
  const density = [1, 1, 2, 3][layer];
  const rows = list.map((k) => ring(k, density));
  const width = rows[0].length;
  const next = (i) => (i + 1) % width;
  for (let k = 1; k < rows.length; k++) {
    const band = list[k],
      outer = rows[k - 1],
      inner = rows[k];
    for (let i = 0; i < width; i++) {
      const a = outer[i],
        b = outer[next(i)],
        c = inner[next(i)],
        d = inner[i];
      const material =
        band >= 11 || (layer === 0 && band > 8) ? 'grass' : band <= 2 ? 'gravel' : 'tuff';
      const color = faceTone(band, a, b, c, i, k);
      tri(out, material, a, b, c, color);
      tri(out, material, a, c, d, mix(color, band >= 9 ? green : dark, 0.09));
    }
  }
  const edge = rows[0],
    last = rows.at(-1);
  for (let i = 0; i < width; i++) {
    const j = next(i),
      a = edge[i],
      b = edge[j];
    // Only the native coast and the concealed contact wall at the inland seam reach the seabed.
    const lo = [a[0], -4.6, a[2]],
      hi = [b[0], -4.6, b[2]];
    tri(out, 'tuff', lo, hi, b, dark);
    tri(out, 'tuff', lo, b, a, dark);
    // The basin floor stays the same turf across its center instead of showing radial color seams.
    tri(out, 'grass', craterCentre, last[i], last[j], mix(soil, meadow, 0.47));
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
