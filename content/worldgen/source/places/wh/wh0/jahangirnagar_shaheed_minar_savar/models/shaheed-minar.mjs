import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.93, metallic: 0 },
  edge: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
};
const brick = [0.4, 0.123, 0.075];
const warmStep = [0.45, 0.17, 0.105];
const edge = [0.49, 0.43, 0.37];
const plinth = 1.12;

// Each side of the triangular grouping joins two piers over a full-height passage.
// The upper forks turn down towards one another at about one third of the pier height.
function arcade(out, side, n) {
  const angle = (side * Math.PI * 2) / 3;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const height = 21.6408;
  const brickwork = (x, y, depth) => {
    const radius = 4.8 - (0.4 * y) / height - depth;
    const u = (x * radius * Math.sqrt(3)) / 2;
    const v = radius / 2;
    return [u * c - v * s, y + plinth, u * s + v * c];
  };
  const face = (points, color = brick) => {
    const corners = points.map((p) => brickwork(...p));
    quad(out, 'brick', corners, normalFor(...corners.slice(0, 3)), color);
  };
  const panel = (l, r, lo, hi, loR = lo, hiR = hi) => {
    face([
      [l, lo, 0],
      [r, loR, 0],
      [r, hiR, 0],
      [l, hi, 0],
    ]);
    face([
      [l, lo, 1],
      [l, hi, 1],
      [r, hiR, 1],
      [r, loR, 1],
    ]);
  };
  const sill = (l, r, lo, hi = lo, up = true) => {
    const rim = [
      [l, lo, 0],
      [r, hi, 0],
      [r, hi, 1],
      [l, lo, 1],
    ];
    face(up ? rim : rim.reverse(), warmStep);
  };
  const edge = (x, low, high, side) => {
    const rim = [
      [x, low, 0],
      [x, low, 1],
      [x, high, 1],
      [x, high, 0],
    ];
    face(side > 0 ? rim : rim.reverse());
  };
  // Match the open frontal photographs: about half of the width is clear at grade.
  const span = 0.53,
    spring = 1.7,
    shoulder = 9;
  for (const sign of [-1, 1]) {
    const l = sign > 0 ? span : -1;
    const r = sign > 0 ? 1 : -span;
    panel(l, r, 0, spring);
    panel(l, r, spring, shoulder);
    panel(l, r, shoulder, height);
    sill(l, r, height);
    edge(sign * span, 0, spring, -sign);
    edge(sign * span, shoulder, height, -sign);
  }
  const section = (i) => {
    const a = (i / n) * Math.PI;
    return [-span * Math.cos(a), spring + 2.1 * Math.sin(a), shoulder - 1.7 * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    const [l, lo, hi] = section(i);
    const [r, loR, hiR] = section(i + 1);
    panel(l, r, lo, hi, loR, hiR);
    sill(l, r, lo, loR, false);
    sill(l, r, hi, hiR);
  }
}

function build(out, sides, detail) {
  for (let step = 0; step < 8; step++) {
    const radius = 7.9248 - step * 0.41;
    const lower = (step / 8) * plinth;
    const upper = ((step + 1) / 8) * plinth;
    loft(
      out,
      step === 0 ? 'edge' : 'brick',
      [radialRing(lower, radius, radius, sides), radialRing(upper, radius, radius, sides)],
      step === 0 ? edge : step % 2 ? warmStep : brick,
    );
  }

  for (let i = 0; i < 3; i++) arcade(out, i, [6, 10, 18][detail]);
}
export const buildSkyline = (out) => build(out, 12, 0);
export const buildDistrict = (out) => build(out, 24, 1);
export const buildMaster = (out) => build(out, 40, 2);
