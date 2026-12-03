import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = { stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 } };
const { monolith: stone } = site;
const azimuth = (stone.bearing * Math.PI) / 180;
const c = Math.cos(azimuth),
  s = Math.sin(azimuth);
const sandstone = rgb(stone.color),
  moss = rgb(stone.moss);
const blend = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
const clampUnit = (x) => Math.max(0, Math.min(1, x));

function model(out, level) {
  const samples =
    level === 0 ? [0, 2, 4, 6] : level === 1 ? [0, 1, 2, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
  const silhouette =
    level < 2
      ? [
          [-0.48, -0.39],
          [0.47, -0.42],
          [0.44, 0.38],
          [-0.5, 0.42],
        ]
      : level === 2
        ? [
            [-0.5, -0.17],
            [-0.36, -0.47],
            [0.3, -0.43],
            [0.48, -0.22],
            [0.5, 0.27],
            [0.31, 0.48],
            [-0.31, 0.45],
            [-0.46, 0.26],
          ]
        : [
            [-0.5, -0.18],
            [-0.37, -0.43],
            [-0.27, -0.48],
            [-0.12, -0.37],
            [0.03, -0.5],
            [0.19, -0.41],
            [0.32, -0.48],
            [0.48, -0.22],
            [0.5, 0.23],
            [0.32, 0.47],
            [0.17, 0.41],
            [0.02, 0.48],
            [-0.09, 0.37],
            [-0.26, 0.48],
            [-0.43, 0.37],
            [-0.48, 0.2],
          ];
  const rings = samples.map((row) => {
    const [height, width, lean, fracture] = stone.contour[row];
    return silhouette.map(([u, v], i) => {
      const noise = level >= 2 ? Math.sin(i * 1.64 + row * 0.54 + stone.width) * 0.028 * height : 0;
      const x = (u * width + lean + noise) * stone.width;
      const z = (v * (1 - 0.19 * height) + fracture * (i % 2 ? 0.65 : -0.4)) * stone.thickness;
      const top = height > 0.74 ? (height - 0.74) * (stone.crest * u + noise) : 0;
      const h = height === 0 ? -0.57 : (height + top) * stone.height;
      return [x * c - z * s, h, x * s + z * c];
    });
  });
  for (let layer = 1; layer < rings.length; layer++) {
    const low = rings[layer - 1],
      high = rings[layer];
    for (let i = 0; i < low.length; i++) {
      const j = (i + 1) % low.length;
      const height = stone.contour[samples[layer]][0];
      const film = clampUnit(0.09 + height * 0.59 + Math.cos(i * 2.48 + layer * 0.7) * 0.17);
      const color = blend(sandstone, moss, film);
      tri(out, 'stone', low[i], high[i], high[j], color);
      tri(out, 'stone', low[i], high[j], low[j], blend(color, moss, 0.08));
    }
  }
  // The uneven upper cross-section preserves the chipped crown at all four detail levels.
  const rim = rings.at(-1);
  const center = rim.reduce((xy, p) => xy.map((v, i) => v + p[i] / rim.length), [0, 0.028, 0]);
  for (let i = 0; i < rim.length; i++)
    tri(out, 'stone', center, rim[(i + 1) % rim.length], rim[i], blend(sandstone, moss, 0.54));
}

export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
