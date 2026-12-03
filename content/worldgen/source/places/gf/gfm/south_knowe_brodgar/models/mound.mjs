import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  turf: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
};

const { siteSurface: field } = site;
const grass = rgb('888657'),
  crest = rgb('81804f'),
  hollow = rgb('706b44'),
  rock = rgb('9b8d70');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function terrain(x, z) {
  const [nx, nz] = field.count;
  const u = clamp((x - field.origin[0]) / field.step, 0, nx - 1),
    v = clamp((z - field.origin[1]) / field.step, 0, nz - 1);
  const i = Math.min(nx - 2, Math.floor(u)),
    j = Math.min(nz - 2, Math.floor(v));
  const a = u - i,
    b = v - j,
    k = j * nx + i;
  return (
    (field.y[k] * (1 - a) + field.y[k + 1] * a) * (1 - b) +
    (field.y[k + nx] * (1 - a) + field.y[k + nx + 1] * a) * b
  );
}

const slopeX = (terrain(11, 0) - terrain(-11, 0)) / 22;
const slopeZ = (terrain(0, 11) - terrain(0, -11)) / 22;
function build(out, level) {
  const rings =
    level === 0
      ? [
          [0.17, 1.25, hollow],
          [0.3, 1.8, crest],
          [0.42, 1.72, crest],
          [0.67, 1.0, grass],
          [0.88, 0.08, grass],
          [1, 0, grass],
        ]
      : [
          [0.115, 1.13, hollow],
          [0.185, 1.42, hollow],
          [0.29, 1.8, crest],
          [0.37, 1.79, crest],
          [0.48, 1.6, grass],
          [0.59, 1.32, grass],
          [0.73, 0.81, grass],
          [0.87, 0.18, grass],
          [1, 0, grass],
        ];
  const count = [24, 36, 48, 72][level];
  const profiles = rings.map(([r, y]) =>
    Array.from({ length: count }, (_, j) => {
      const ang = (j * Math.PI * 2) / count;
      const range =
        r * (1 + r * (1 - r) * (0.16 * Math.cos(ang * 3 - 0.17) + 0.1 * Math.sin(ang * 5 + 0.22)));
      const x = 11.1 * range * Math.cos(ang) - 0.29 * (1 - r);
      const z = 11.1 * (0.88 + 0.12 * r) * range * Math.sin(ang) + 0.15 * (1 - r);
      const base = x * slopeX + z * slopeZ;
      const t = clamp((1 - r) / 0.23, 0, 1);
      const grade = terrain(x, z) * (1 - t) + base * t;
      return [x, grade + y * (1 + 0.037 * Math.sin(ang * 3 + 0.38)), z];
    }),
  );
  const core = [-0.29, 1.11, 0.15];
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    tri(out, 'turf', core, profiles[0][j], profiles[0][i], hollow);
    for (let k = 1; k < profiles.length; k++) {
      const inner = profiles[k - 1],
        outer = profiles[k];
      const tint = rings[k][2].map(
        (c) => c * (0.97 + 0.04 * Math.sin((i * 2 * Math.PI) / count + k * 0.45)),
      );
      tri(out, 'turf', inner[i], inner[j], outer[j], tint);
      tri(out, 'turf', inner[i], outer[j], outer[i], tint);
    }
  }
  const a = [-0.26, 1.177, 0.05],
    b = [0.2, 1.191, 0.18],
    c = [0.11, 1.161, 0.5],
    d = [-0.4, 1.151, 0.42],
    peak = [-0.09, 1.285, 0.25];
  tri(out, 'stone', a, peak, b, rock);
  tri(out, 'stone', b, peak, c, rock);
  tri(out, 'stone', c, peak, d, rock);
  tri(out, 'stone', d, peak, a, rock);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
