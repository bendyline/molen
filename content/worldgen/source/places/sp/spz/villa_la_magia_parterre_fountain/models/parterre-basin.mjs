import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  body: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  rim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
};
const limestone = rgb('c6bfaf');
const warmStone = rgb('bfb6a3');
const dampStone = rgb('a59e8a');
const coping = rgb('cdc7b9');
const copingAlt = rgb('c4bcac');
const rimShade = rgb('a6a28e');
const nozzle = rgb('4a4c41');
const collar = rgb('737661');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const at = ({ point: [x, z], smooth }, distance, height) => {
  const r = Math.hypot(x, z);
  const shoulder = Math.min(1, Math.max(0, distance / 0.14));
  const scale = (r + distance + (smooth - r) * shoulder) / r;
  return [x * scale, height, z * scale];
};

function contactWall(out, lod) {
  const rim = site.rim;
  const profile =
    lod === 0
      ? [
          [0.32, site.base],
          [0.26, rim - 0.1],
          [0.14, rim],
          [-0.087, rim],
          [-0.087, -0.26],
        ]
      : [
          [0.32, site.base],
          [0.32, Math.min(-0.3, rim - 0.28)],
          [0.28, rim - 0.15],
          [0.22, rim - 0.06],
          [0.139, rim],
          [-0.022, rim + 0.01],
          [-0.085, rim - 0.045],
          [-0.09, -0.27],
        ];
  const subdiv = [1, 1, 3, 4][lod];
  // The inner edge follows the water polygon. Round the exposed outer shoulder between its stations.
  const ring = site.waterOutline.flatMap((a, i) => {
    const b = site.waterOutline[(i + 1) % site.waterOutline.length];
    const ar = Math.hypot(...a),
      br = Math.hypot(...b);
    return Array.from({ length: subdiv }, (_, n) => {
      const t = n / subdiv;
      return { point: mix(a, b, t), smooth: ar + (br - ar) * t };
    });
  });
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    for (const [[r0, h0], [r1, h1], segment] of profile
      .slice(0, -1)
      .map((p, i) => [p, profile[i + 1], i])) {
      const lip = segment >= profile.length - 4;
      const pattern = (Math.imul(i + 19, 137) + Math.imul(segment + 13, 53)) % 17;
      const color = lip
        ? pattern < 4
          ? copingAlt
          : segment === profile.length - 2
            ? rimShade
            : coping
        : pattern < 3
          ? dampStone
          : pattern < 9
            ? warmStone
            : limestone;
      quad4(
        out,
        lip ? 'rim' : 'body',
        at(a, r0, h0),
        at(b, r0, h0),
        at(b, r1, h1),
        at(a, r1, h1),
        color,
      );
    }
  }
}

function plumbing(out, lod) {
  const segments = [5, 8, 10, 12][lod];
  const ring = (r, y) =>
    Array.from({ length: segments }, (_, i) => {
      const a = (-i / segments) * Math.PI * 2;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    });
  const start = Math.min(site.centerGrade - 0.11, -0.3);
  const sections =
    lod === 0
      ? [
          [0.061, start],
          [0.047, 0.105],
        ]
      : [
          [0.097, start],
          [0.097, -0.25],
          [0.049, -0.215],
          [0.04, 0.076],
          [0.05, 0.08],
          [0.05, 0.106],
        ];
  loft(
    out,
    'metal',
    sections.map(([r, y]) => ring(r, y)),
    nozzle,
  );
  if (lod >= 2)
    loft(out, 'metal', [ring(0.072, 0.037), ring(0.072, 0.054), ring(0.048, 0.069)], collar, {
      cap: false,
    });
}

function build(out, lod) {
  contactWall(out, lod);
  plumbing(out, lod);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
