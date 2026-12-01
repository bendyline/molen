import {
  beam,
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../bridge-plan.json' with { type: 'json' };

export const surfaces = {
  deck: { slot: 'wall', graph: 'wood_plain', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
};

const floorColor = rgb('986e59');
const brown = rgb('855742');
const muted = rgb('4c3834');
const wire = rgb('443b38');
const halfWidth = plan.width / 2;
const halfLength = plan.length / 2;
const mix = (a, b, t) => a + (b - a) * t;

function point(u, side, height) {
  return [
    mix(-halfLength, halfLength, u),
    mix(plan.deckHeights[0], plan.deckHeights[1], u) + height,
    side,
  ];
}

function roundRail(out, a, b, radius, sides, tint) {
  const along = normalize(b.map((value, index) => value - a[index]));
  const crossbar = normalize(cross(along, Math.abs(along[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const side = cross(along, crossbar);
  const ring = (center) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = (2 * Math.PI * i) / sides;
      return center.map(
        (value, index) =>
          value + radius * (Math.cos(angle) * crossbar[index] + Math.sin(angle) * side[index]),
      );
    });
  loft(out, 'metal', [ring(a), ring(b)], tint);
}

function build(out, lod) {
  const boards = [1, 9, 26, 38][lod];
  const gap = lod > 1 ? 0.00022 : 0;
  for (let i = 0; i < boards; i++) {
    const start = i / boards;
    const end = (i + 1) / boards;
    const tint = i % 5 === 1 ? rgb('a27660') : floorColor;
    beam(
      out,
      'deck',
      point(start + gap, 0, -0.063),
      point(end - gap, 0, -0.063),
      plan.width,
      0.126,
      tint,
    );
  }
  for (const side of [-1, 1]) {
    const edge = side * halfWidth;
    beam(out, 'metal', point(0, edge, -0.13), point(1, edge, -0.13), 0.23, 0.13, muted);
    roundRail(out, point(0, edge, 1.055), point(1, edge, 1.055), 0.04, lod > 1 ? 8 : 5, brown);
    const divisions = lod === 0 ? 3 : 7;
    for (let i = 0; i <= divisions; i++) {
      const u = i / divisions;
      beam(out, 'metal', point(u, edge, -0.03), point(u, edge, 1.055), 0.065, 0.063, brown);
    }
    for (let i = 1; i <= (lod > 1 ? 6 : 2); i++) {
      const y = i * (lod > 1 ? 0.127 : 0.26);
      beam(out, 'metal', point(0, edge, y), point(1, edge, y), 0.013, 0.012, wire);
    }
  }
  if (lod > 1)
    for (let i = 0; i <= 5; i++) {
      const u = (i + 0.25) / 5.5;
      beam(
        out,
        'metal',
        point(u, -halfWidth, -0.18),
        point(u, halfWidth, -0.18),
        0.13,
        0.092,
        muted,
      );
    }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
