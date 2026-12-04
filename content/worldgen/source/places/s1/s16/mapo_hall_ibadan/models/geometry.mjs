/** Architectural exterior of the ceremonial civic hall atop Mapo Hill. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  cast: { slot: 'trim', graph: 'concrete_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#465359',
    name: 'Recessed hall glazing',
    roughness: 0.45,
  },
};
const stone = rgb('a6a292'),
  pale = rgb('dfdcd0'),
  cream = rgb('d5d0c1'),
  trim = rgb('e1ddd3');
const roof = rgb('77786d'),
  bevel = rgb('bcb9a9'),
  glass = rgb('515d58'),
  metal = rgb('60665b');

function B(out, slot, x0, x1, z0, z1, y0, y1, color) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
}

function face(out, slot, p, c) {
  quad(out, slot, p, normalFor(...p), c);
}

function collar(out, x, z, low, high, rb, rt, n, color) {
  loft(
    out,
    'cast',
    [radialRing(low, rb, rb, n, [x, z]), radialRing(high, rt, rt, n, [x, z])],
    color,
  );
}

function column(out, x, z, detail) {
  const n = [6, 9, 13, 16][detail];
  B(out, 'cast', x - 0.66, x + 0.66, z - 0.6, z + 0.6, 3.42, 3.71, cream);
  collar(out, x, z, 3.66, 4.05, 0.57, 0.48, n, trim);
  collar(out, x, z, 4.0, 12.11, 0.45, 0.37, n, pale);
  collar(out, x, z, 11.98, 12.41, 0.39, 0.66, n, cream);
  B(out, 'cast', x - 0.72, x + 0.72, z - 0.61, z + 0.61, 12.34, 12.67, trim);
  if (detail > 1) {
    collar(out, x, z, 4.03, 4.15, 0.483, 0.46, n, cream);
    collar(out, x, z, 11.89, 12.08, 0.42, 0.45, n, trim);
  }
}

function window(out, plane, u, y, width, height, detail) {
  const n = [4, 6, 8, 10][detail];
  const outline = (w, h) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [u + (w * Math.cos(a)) / 2, y + h - w / 2 + (w * Math.sin(a)) / 2];
    });
  const r = width / 2;
  const p = [[u - r, y], [u + r, y], ...outline(width, height)].map(([x, v]) => plane(x, v, 0.036));
  out.addConvexPolygon(
    'glazing',
    'palette:#ffffff',
    p,
    normalFor(...p),
    (v) => [v[0] + v[2], v[1]],
    glass,
  );
  if (detail === 0) return;
  const w = width + 0.18;
  const trimPoly = [[u - w / 2, y - 0.1], [u + w / 2, y - 0.1], ...outline(w, height + 0.11)].map(
    ([x, v]) => plane(x, v, 0.023),
  );
  out.addConvexPolygon(
    'cast',
    'palette:#ffffff',
    trimPoly,
    normalFor(...trimPoly),
    (v) => [v[0] + v[2], v[1]],
    bevel,
  );
  if (detail > 1) {
    beam(out, 'metal', plane(u, y, 0.052), plane(u, y + height - 0.08, 0.052), 0.068, 0.074, metal);
    beam(
      out,
      'metal',
      plane(u - r, y + height * 0.51, 0.052),
      plane(u + r, y + height * 0.51, 0.052),
      0.068,
      0.074,
      metal,
    );
  }
}

function hip(out, x, z, halfX, halfZ, y, top, ridgeHalfX) {
  loft(
    out,
    'roof',
    [
      chamferedRectangle(x, y, z, halfX * 2, halfZ * 2, 0.1),
      chamferedRectangle(x, top, z, ridgeHalfX * 2, 0.95, 0.11),
    ],
    roof,
  );
}

function hall(out, detail) {
  B(out, 'base', -25, 25, -15.3, 15.3, -2.05, 0.62, stone);
  B(out, 'plaster', -24.6, 24.6, -14.96, 15, 0.52, 3.34, cream);
  B(out, 'cast', -25.07, 25.07, -15.3, 15.38, 3.16, 3.47, pale);
  B(out, 'plaster', -23.54, 23.54, -14.62, 10.91, 3.41, 15.94, cream);
  B(out, 'cast', -23.9, 23.9, -14.9, 11.19, 14.98, 15.28, trim);
  B(out, 'cast', -24.0, 24, -15.05, 11.25, 15.77, 16.13, pale);
  hip(out, 0, -1.88, 24.1, 13.2, 16.1, 21.4, 14.1);

  B(out, 'plaster', -24.97, -15.18, 10.8, 15.0, 3.42, 12.53, cream);
  B(out, 'plaster', 15.18, 24.97, 10.8, 15, 3.42, 12.53, cream);
  B(out, 'cast', -25.08, -14.9, 10.72, 15.3, 12.42, 12.76, trim);
  B(out, 'cast', 14.9, 25.08, 10.72, 15.3, 12.42, 12.76, trim);
  hip(out, -20.06, 12.95, 5.23, 2.48, 12.73, 14.05, 2.99);
  hip(out, 20.06, 12.95, 5.23, 2.48, 12.73, 14.05, 2.99);
  const north = (u, y, d) => [u, y, 10.91 + d];
  const south = (u, y, d) => [-u, y, -14.62 - d];
  const front = (u, y, d) => [u, y, 15.05 + d];
  const right = (u, y, d) => [23.54 + d, y, -u];
  const left = (u, y, d) => [-23.54 - d, y, u];

  const central = [-11.3, -6.8, -2.25, 2.25, 6.8, 11.3];
  for (const x of central) {
    if (Math.abs(x) > 3) window(out, north, x, 5.2, 2.32, 4.53, detail);
    window(out, south, x, 5.58, 2.05, 4.31, detail);
    if (detail > 0) window(out, south, x, 11.17, 1.5, 2.81, detail);
  }
  window(out, north, 0, 3.47, 3.51, 6.51, detail);
  for (const x of [-22, -18.5, 18.5, 22]) {
    window(out, front, x, 5.1, 1.75, 3.89, detail);
    if (detail > 0) window(out, front, x, 10.51, 1.41, 1.53, detail);
  }
  if (detail > 0)
    for (const side of [left, right])
      for (const u of [-9.6, -4.75, 0.1, 4.96, 9.8]) {
        window(out, side, u, 5.35, 1.66, 4.05, detail);
        window(out, side, u, 11.12, 1.66, 2.68, detail);
      }
}

function portico(out, detail) {
  B(out, 'base', -16.2, 16.2, 8.96, 17.88, -2.05, 3.43, stone);
  B(out, 'cast', -16.46, 16.46, 11.02, 18.01, 3.26, 3.56, pale);
  const count = [5, 8, 12, 14][detail];
  for (let step = 0; step < count; step++) {
    const low = 18 + (step / count) * 6.34,
      high = 18 + ((step + 1) / count) * 6.34;
    const h = 3.4 * (1 - step / count),
      width = 12.2 + (0.6 * step) / count;
    B(out, 'base', -width, width, low, high, -2.05, h, step % 2 ? stone : bevel);
  }
  for (const x of [-13.98, -8.42, -2.82, 2.82, 8.42, 13.98]) column(out, x, 16.46, detail);
  B(out, 'cast', -15.84, 15.84, 12.6, 17.96, 12.58, 13.21, cream);
  B(out, 'plaster', -15.76, 15.76, 12.65, 17.77, 13.15, 14.04, cream);
  B(out, 'cast', -16.06, 16.06, 12.56, 18.03, 13.91, 14.42, pale);
  B(out, 'roof', -15.94, 15.94, 12.52, 17.95, 14.41, 14.65, roof);
  if (detail > 0)
    for (const x of [-15, 15]) {
      B(out, 'base', x - 0.28, x + 0.28, 17.52, 21.91, 0.02, 1.09, stone);
      beam(out, 'metal', [x, 1.17, 21.9], [x, 3.93, 17.48], 0.1, 0.094, metal);
    }
}

function clockPediment(out, detail) {
  const z = 17.98;
  const gable = [
    [-8.66, 14.39, z],
    [8.66, 14.39, z],
    [0, 19.17, z],
  ];
  out.addConvexPolygon(
    'plaster',
    'palette:#ffffff',
    gable,
    normalFor(...gable),
    (p) => [p[0], p[1]],
    pale,
  );
  const r = 0.96,
    y = 16.09;
  const n = detail > 1 ? 20 : 10;
  const edge = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [r * Math.cos(a), y + r * Math.sin(a), z + 0.047];
  });
  out.addConvexPolygon(
    'glazing',
    'palette:#ffffff',
    edge,
    normalFor(...edge),
    (p) => [p[0], p[1]],
    glass,
  );
  for (const dir of [-1, 1]) {
    const low = [dir * 8.78, 14.42, z + 0.15],
      high = [0, 19.28, z + 0.15];
    const back = [0, 19.28, 7.1],
      outer = [dir * 8.78, 14.42, 7.1];
    const p = [low, high, back, outer];
    face(out, 'roof', dir < 0 ? p : [...p].reverse(), roof);
  }
  if (detail === 0) return;
  beamPath(
    out,
    'cast',
    edge.map((p) => [p[0] * 1.1, y + (p[1] - y) * 1.1, z + 0.095]),
    0.13,
    0.12,
    trim,
    true,
  );
  beam(out, 'cast', [0, y, z + 0.11], [-0.43, y + 0.54, z + 0.11], 0.08, 0.06, trim);
  beam(out, 'cast', [0, y, z + 0.11], [0.44, y + 0.14, z + 0.11], 0.08, 0.06, trim);
}

// Preserve the colonnade proportions while fitting the broad retained front block.
function fittedFront(out, roofOnlyHeight = false) {
  const planZ = (z) => z < 0
    ? 9.25 + 0.2 * z
    : z <= 18 ? 9.25 + 0.311 * z : 9.25 + 0.311 * 18 + 0.722 * (z - 18);
  const align = ([x,y,z]) => [
    4.25 + 0.964 * x,
    roofOnlyHeight && y > 16.1 ? 16.1 + (y - 16.1) * 0.46 : y,
    planZ(z),
  ];
  const face = (method, slot, ref, points, uv, color) => {
    const placed=points.map(align);
    out[method](slot,ref,placed,normalFor(placed[0],placed[1],placed[2]),uv,color);
  };
  return {
    addTriangle(slot,ref,points,_normal,uv,color) {
      face('addTriangle',slot,ref,points,uv,color);
    },
    addQuad(slot,ref,points,_normal,uv,color) {
      face('addQuad',slot,ref,points,uv,color);
    },
    addConvexPolygon(slot,ref,points,_normal,uv,color) {
      face('addConvexPolygon',slot,ref,points,uv,color);
    },
  };
}

function upperHall(out, detail) {
  B(out,'base',-8.7,16.68,-27.56,6.41,-2.05,.60,stone);
  B(out,'plaster',-8.57,16.53,-27.43,6.26,.52,16.03,cream);
  const hipPlan = (height,x,z) => chamferedRectangle(3.99,height,-10.50,x,z,.12);
  loft(out,'roof',[hipPlan(16.05,25.43,34.0),hipPlan(21.4,1.15,20.4)],roof);
  if (!detail) return;
  B(out,'cast',-8.66,16.62,-27.51,6.32,3.16,3.47,pale);
  B(out,'cast',-8.65,16.61,-27.52,6.33,15.72,16.08,pale);
  const left = (u,y,d) => [-8.57-d,y,u];
  const right = (u,y,d) => [16.53+d,y,-u];
  const rear = (u,y,d) => [-u,y,-27.43-d];
  for (const level of [-22.5,-16.2,-9.9,-3.6,2.7]) {
    window(out,left,level,5.75,1.9,4.63,detail);
    window(out,right,-level,5.75,1.9,4.63,detail);
  }
  for (const x of [-12.4,-7.2,-2.0,3.2]) window(out,rear,x,5.75,1.79,4.56,detail);
}

function build(out, detail) {
  hall(fittedFront(out,true),detail);
  const front=fittedFront(out);
  portico(front,detail);
  clockPediment(front,detail);
  upperHall(out,detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
