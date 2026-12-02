import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.93, metallic: 0 },
  edge: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
};
const brick = [0.56, 0.24, 0.18];
const warmStep = [0.6, 0.32, 0.24];
const edge = [0.49, 0.43, 0.37];
const plinth = 1.12;

function pillarRing(y, angle, radial, halfWidth, depth) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    [halfWidth, radial + depth * 0.33],
    [-halfWidth, radial + depth * 0.33],
    [0, radial - depth * 0.67],
  ].map(([u, v]) => [v * c - u * s, y, v * s + u * c]);
}

function build(out, sides, detail) {
  for (let step = 0; step < 8; step++) {
    const radius = 7.9248 - step * 0.41;
    const lower = (step / 8) * plinth;
    const upper = ((step + 1) / 8) * plinth;
    loft(
      out,
      'brick',
      [radialRing(lower, radius, radius, sides), radialRing(upper, radius, radius, sides)],
      step % 2 ? warmStep : brick,
    );
  }

  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
    const ring = ([y, radial, span, depth]) => pillarRing(plinth + y, angle, radial, span, depth);
    const sections = [
      [0, 1.91, 0.96, 1.62],
      [3.2, 1.8, 0.93, 1.71],
      [5.4, 1.58, 0.9, 2.71],
      [7.5, 1.48, 0.86, 2.49],
      [9.45, 1.68, 0.82, 1.31],
      [15.9, 2.04, 0.74, 1.14],
      [21.6408, 2.31, 0.66, 1.03],
    ];
    loft(
      out,
      'brick',
      (detail ? sections : [sections[0], sections[2], sections[4], sections[6]]).map(ring),
      brick,
    );
    if (detail > 1) {
      loft(out, 'edge', [ring([0.004, 1.91, 1.0, 1.67]), ring([0.13, 1.91, 1.0, 1.67])], edge);
    }
  }
}

export const buildSkyline = (out) => build(out, 12, 0);
export const buildDistrict = (out) => build(out, 24, 1);
export const buildMaster = (out) => build(out, 40, 2);
