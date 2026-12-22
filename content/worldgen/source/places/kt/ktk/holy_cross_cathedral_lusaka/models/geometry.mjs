import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outwardRing } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'brick', roughness: 0.87 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Colored cathedral glazing',
    roughness: 0.45,
  },
};
const cream = rgb('c1beb0'),
  gray = rgb('9d9c8e'),
  brick = rgb('a26e55'),
  brickDark = rgb('865742');
const roof = rgb('667a72'),
  roofDark = rgb('4c5e59'),
  black = rgb('4c5047');
const glazed = ['547681', 'a36a54', '7b8570', '8788a0', 'a28558', '566875'].map(rgb);
function block(out, slot, x0, x1, y0, y1, z0, z1, tint) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}
function panel(out, slot, pts, tint) {
  quad(out, slot, pts, normalFor(...pts), tint);
}
function nave(out, detail) {
  block(out, 'concrete', -18, 18, -1.85, 0.43, -28, 30, gray);
  block(out, 'wall', -16.4, 16.4, 0.4, 6.8, -26, 25.5, brick);
  const bays = [5, 8, 10, 10][detail];
  const bayLength = 50.5 / bays;
  for (const sign of [-1, 1]) {
    const x = sign * 16.36;
    for (let bay = 0; bay < bays; bay++) {
      const z = -24.8 + bayLength * bay;
      const end = z + bayLength - 0.35;
      block(
        out,
        'glass',
        x - 0.13,
        x + 0.13,
        6.8,
        12.4,
        z,
        end,
        glazed[(bay * 5 + (sign > 0 ? 1 : 0)) % 6],
      );
      block(out, 'concrete', x - 0.66, x + 0.66, 0.4, 13.35, z - 0.54, z - 0.01, cream);
      if (detail)
        for (const y of [8.1, 10, 11.18])
          block(out, 'trim', x - 0.21, x + 0.21, y, y + 0.11, z, end, roofDark);
      if (detail > 1)
        for (const f of [0.32, 0.67])
          block(
            out,
            'trim',
            x - 0.2,
            x + 0.2,
            6.8,
            12.4,
            z + bayLength * f,
            z + bayLength * f + 0.11,
            roofDark,
          );
    }
    const edge = sign * 17.05;
    const points = [
      [0, 18.7, -27],
      [edge, 12.7, -27],
      [edge, 12.7, 27.1],
      [0, 18.7, 27.1],
    ];
    const upper = sign < 0 ? points : [...points].reverse();
    panel(out, 'roof', upper, roof);
    panel(
      out,
      'roof',
      [...upper].reverse().map(([x, y, z]) => [x, y - 0.34, z]),
      roofDark,
    );
    const seams = [2, 7, 15, 23][detail];
    for (let i = 0; i <= seams; i++) {
      const z = -26.88 + (i * 53.86) / seams;
      beam(out, 'roof', [0, 18.71, z], [edge, 12.72, z], 0.08, 0.05, roofDark);
    }
  }
  for (const z of [-26.1, 25.65]) {
    block(out, 'wall', -16.2, 16.2, 0.4, 12.6, z - 0.26, z + 0.26, brick);
    const points = [
      [-16.4, 12.6, z],
      [16.4, 12.6, z],
      [0.02, 18.54, z],
      [-0.02, 18.54, z],
    ];
    panel(out, 'concrete', z > 0 ? points : points.reverse(), cream);
  }
  const z = 25.65;
  block(out, 'glass', -11.7, 11.7, 1.06, 10.78, z + 0.27, z + 0.39, black);
  const panes = detail ? 10 : 5,
    paneWidth = 23.33 / panes;
  for (let j = 0; j < panes; j++) {
    const x = -11.66 + paneWidth * j;
    block(out, 'glass', x, x + paneWidth - 0.06, 7.55, 10.16, z + 0.39, z + 0.46, glazed[j % 6]);
    block(out, 'concrete', x - 0.09, x + 0.09, 0.48, 11.28, z + 0.42, z + 0.83, cream);
  }
  block(out, 'concrete', -16.3, 16.3, 10.8, 11.35, z + 0.31, z + 2.75, cream);
  for (const x of [-14.8, 14.8])
    block(out, 'concrete', x - 0.44, x + 0.44, 0.43, 11.34, z + 1.86, z + 2.71, cream);
  for (let i = 0; i < 4; i++)
    block(
      out,
      'concrete',
      -12.2,
      12.2,
      -0.09,
      0.61 - i * 0.135,
      26.62 + i * 0.44,
      27.08 + i * 0.44,
      cream,
    );
}
function tower(out, detail) {
  const n = [10, 16, 24, 32][detail];
  const ring = (y, r) => radialRing(y, r, r, n).map(([x, y, z]) => [x - 13.5, y, z + 20.8]);
  loft(out, 'wall', [ring(-0.04, 4.45), ring(3, 4.54), ring(19.8, 4.38)], brickDark);
  loft(out, 'concrete', [ring(19.77, 4.41), ring(20.28, 4.49)], cream);
  loft(out, 'roof', [ring(20.26, 4.41), ring(20.8, 3.94), ring(21.29, 0.25)], roof);
  if (detail) {
    for (let i = 0; i < n; i += detail > 1 ? 2 : 4) {
      const a = (i * Math.PI * 2) / n;
      const point = (y) => [-13.5 + Math.cos(a) * 4.41, y, 20.8 + Math.sin(a) * 4.41];
      beam(out, 'wall', point(3.05), point(19.67), 0.14, 0.13, brick);
    }
  }
  const x = -13.5,
    z = 20.8;
  block(out, 'trim', x - 0.11, x + 0.11, 21.17, 22.6, z - 0.1, z + 0.1, roofDark);
  block(out, 'trim', x - 0.45, x + 0.45, 22.07, 22.26, z - 0.1, z + 0.1, roofDark);
}
// Keep the authored nave and tower profiles while using the measured plan proportions.
function placed(out, transform) {
  const committedFace = (method, slot, ref, points, uv, color) => {
    const aligned = points.map(transform);
    out[method](slot, ref, aligned, normalFor(aligned[0], aligned[1], aligned[2]), uv, color);
  };
  return {
    addTriangle(slot, ref, points, _normal, uv, color) {
      committedFace('addTriangle', slot, ref, points, uv, color);
    },
    addQuad(slot, ref, points, _normal, uv, color) {
      committedFace('addQuad', slot, ref, points, uv, color);
    },
    addConvexPolygon(slot, ref, points, _normal, uv, color) {
      committedFace('addConvexPolygon', slot, ref, points, uv, color);
    },
  };
}

function porch(out, detail) {
  block(out, 'concrete', -5.42, 10.1, -1.85, 0.43, 23.6, 40.7, gray);
  if (detail) {
    block(out, 'concrete', 4.2, 9.58, -0.65, 0.25, 40.7, 41.56, cream);
    block(out, 'concrete', 4.2, 9.58, -0.65, 0.10, 41.56, 42.28, cream);
  }
  for (const z of detail ? [26.0, 32.3, 38.9] : [26.0, 38.9]) {
    for (const x of [-4.61, 9.16])
      block(out, 'concrete', x - 0.37, x + 0.37, 0.42, 10.42, z - 0.24, z + 0.24, cream);
  }
  const left = [[-5.35,10.39,24.0],[2.25,11.52,24.0],[2.25,11.52,40.16],[-5.35,10.39,40.16]];
  const right = [[2.25,11.52,24.0],[9.93,10.38,24.0],[9.93,10.38,40.16],[2.25,11.52,40.16]];
  for (const face of [left, right]) {
    panel(out, 'roof', [...face].reverse(), roof);
    panel(out, 'concrete', face.map(([x,y,z])=>[x,y-0.31,z]), cream);
  }
}

function rearWing(out, footprint, height, detail) {
  const plan = outwardRing(footprint);
  const ring = (y) => plan.map(([x, z]) => [x, y, z]);
  if (detail) loft(out, 'concrete', [ring(-1.85), ring(0.42)], gray);
  loft(out, 'wall', [ring(detail ? 0.41 : -1.85), ring(height)], brick);
  const [x,z] = plan.reduce(([x,z],[a,b])=>[x+a/plan.length,z+b/plan.length],[0,0]);
  const hip = plan.map(([a,b])=>[a+(x-a)*0.15,height+0.72,b+(z-b)*0.15]);
  loft(out, 'roof', [ring(height), hip], roofDark);
}

function build(out, detail) {
  nave(placed(out, ([x, y, z]) => [0.9 + 0.735 * x, y, 5.30 + 0.613 * z]), detail);
  tower(placed(out, ([x, y, z]) => [12.55 + x, y, 15.45 + z]), detail);
  porch(out, detail);
  rearWing(out, [[-12.6,-10.5],[14.05,-10.5],[13.8,-19.8],[-12.6,-19.8]], 6.5, detail);
  rearWing(out, [[-12.62,-12.93],[-19.65,-16.72],[-14.31,-20.82],[-10.43,-20.75],[-6.28,-14.5]], 4.9, detail);
  rearWing(out, [[-13.61,-20.45],[-13.61,-26.64],[-6.28,-27.05],[-6.28,-20.2]], 4.9, detail);
  rearWing(out, [[11.0,-20.80],[22.7,-17.69],[14.0,-12.03],[10.8,-13.0]], 5.2, detail);
  rearWing(out, [[-6.02,-19.5],[10.7,-19.5],[10.43,-29.75],[-5.61,-29.0]], 5.5, detail);
  rearWing(out, [[-4.10,-28.7],[-4.32,-42.15],[3.51,-45.3],[9.89,-43.57],[10.27,-28.8]], 5.4, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
