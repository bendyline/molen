/** Historic Scott Market frontage, central clock cupola and original shed courts. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  gable,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.69 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.63 },
  shade: {
    slot: 'trim',
    localRef: 'palette:#554f48',
    name: 'Covered shop recess',
    roughness: 0.82,
  },
};
const cream = rgb('e4d5bd'),
  pale = rgb('cabea7'),
  brick = rgb('a35448');
const red = rgb('a26055'),
  roofRed = rgb('b07161'),
  shade = rgb('665e54'),
  steel = rgb('786c60');
const steps = [3, 5, 8, 12];

function panel(out, a, b, c, d, tint, slot = 'wall') {
  const points = [a, b, c, d];
  quad(out, slot, points, normalFor(a, b, c), tint);
}
function arch(out, x, z, base, top, radius, rise, count, portal = false) {
  const shoulder = top - rise;
  const extent = portal ? 0.38 : 0.2;
  const arc = (angle, margin = 0) => [
    x + (radius + margin) * Math.cos(angle),
    shoulder + (rise + margin) * Math.sin(angle),
    z,
  ];
  for (let i = 0; i < count; i++) {
    const a = arc((Math.PI * i) / count);
    const b = arc((Math.PI * (i + 1)) / count);
    panel(out, a, [a[0], top + 0.43, z], [b[0], top + 0.43, z], b, cream);
    panel(
      out,
      [b[0], b[1], z + 0.08],
      [a[0], a[1], z + 0.08],
      [...arc((Math.PI * i) / count, extent).slice(0, 2), z + 0.08],
      [...arc((Math.PI * (i + 1)) / count, extent).slice(0, 2), z + 0.08],
      red,
      'trim',
    );
  }
  for (const sign of [-1, 1]) {
    const center = x + sign * (radius + 0.22);
    box(out, 'wall', [center - 0.25, base, z - 1.48], [center + 0.25, shoulder, z + 0.2], cream);
  }
}
function front(out, detail) {
  box(out, 'wall', [-50, -0.34, 15], [50, 0.63, 32.5], pale);
  box(out, 'wall', [-49.8, 0.61, 15.2], [49.8, 10.8, 27.6], cream);
  gable(out, -50.4, 50.4, 13.8, 32.4, 11.02, 3.45, roofRed);
  for (const side of [-1, 1]) {
    const lo = side < 0 ? -49.8 : 5.1;
    const hi = side < 0 ? -5.1 : 49.8;
    box(out, 'shade', [lo, 0.8, 27.61], [hi, 10.25, 27.69], shade);
    for (const y of [0.65, 5.18, 10.16]) {
      box(out, 'wall', [lo, y, 26.7], [hi, y + 0.38, 32.06], pale);
      box(out, 'trim', [lo, y + 0.41, 31.81], [hi, y + 0.52, 32.1], brick);
    }
    const bays = detail ? 8 : 3;
    const width = (hi - lo) / bays;
    for (let i = 0; i < bays; i++) {
      const x = lo + (i + 0.5) * width;
      arch(out, x, 31.72, 1.15, 4.83, (width - 0.57) / 2, 1.0, steps[detail]);
      arch(out, x, 31.72, 5.69, 9.86, (width - 0.57) / 2, 0.9, steps[detail]);
      if (detail) {
        beam(
          out,
          'trim',
          [x - width * 0.44, 6.47, 31.4],
          [x + width * 0.44, 6.47, 31.4],
          0.09,
          0.09,
          steel,
        );
        for (let bar = 1; bar < detail * 2 + 2; bar++) {
          const bx = x + width * (-0.43 + (0.86 * bar) / (2 * detail + 2));
          beam(out, 'trim', [bx, 5.58, 31.4], [bx, 6.46, 31.4], 0.055, 0.055, steel);
        }
      }
    }
  }
  box(out, 'wall', [-5.9, 0.3, 20.1], [5.9, 13.05, 31.5], cream);
  box(out, 'shade', [-4.14, 0.55, 31.53], [4.14, 10.53, 31.61], shade);
  arch(out, 0, 32.26, 0.59, 10.4, 4.17, 2.98, steps[detail] + 2, true);
  box(out, 'wall', [-5.92, 10.83, 31.4], [5.92, 12.71, 32.29], cream);
  box(out, 'trim', [-5.97, 12.61, 31.34], [5.97, 12.97, 32.38], brick);
  const cap = [
    [12.78, 4.76],
    [13.47, 4.76],
    [14.54, 4.14],
    [15.66, 3.1],
    [16.34, 1.74],
    [16.58, 0.55],
  ];
  loft(
    out,
    'roof',
    cap.map(([y, r]) => radialRing(y, r, r, [8, 12, 18, 24][detail], [0, 26.86])),
    roofRed,
  );
  box(out, 'trim', [-0.11, 16.57, 26.75], [0.11, 18.6, 26.97], red);
  const ring = radialRing(0, 0.68, 0.68, [8, 12, 16, 20][detail]);
  out.addConvexPolygon(
    'trim',
    'palette:#ffffff',
    ring.map(([x, , y]) => [x, 11.83 - y, 32.31]),
    [0, 0, 1],
    (p) => [p[0], p[1]],
    brick,
  );
  out.addConvexPolygon(
    'wall',
    'palette:#ffffff',
    ring.map(([x, , y]) => [x * 0.77, 11.83 - y * 0.77, 32.35]),
    [0, 0, 1],
    (p) => [p[0], p[1]],
    pale,
  );
  if (detail) {
    beam(out, 'trim', [0, 11.53, 32.38], [0, 12.16, 32.38], 0.064, 0.051, shade);
    beam(out, 'trim', [0, 11.82, 32.39], [0.35, 11.93, 32.39], 0.058, 0.051, shade);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.85;
      beam(
        out,
        'trim',
        [x, 7.46, 32.1],
        [x, 7.45 + 2.62 * Math.sqrt(1 - Math.pow(x / 4.24, 2)), 32.1],
        0.065,
        0.065,
        steel,
      );
    }
  }
}
function sheds(out, detail) {
  for (const x of [-38, -19, 0, 19, 38]) {
    const end = x === 0 ? -31 : -26 + Math.abs(x) * 0.08;
    const r = 7.48;
    box(out, 'wall', [x - r, -0.32, end], [x + r, 6.84, 16.1], pale);
    const p1 = [x - r - 0.56, 6.8, end - 0.8],
      p2 = [x + r + 0.56, 6.8, end - 0.8];
    const p3 = [x, 10.67, end - 0.8],
      p4 = [x, 10.67, 16.9];
    panel(out, p1, [p1[0], 6.8, 16.9], p4, p3, red, 'roof');
    panel(out, p2, p3, p4, [p2[0], 6.8, 16.9], roofRed, 'roof');
    out.addTriangle(
      'wall',
      'palette:#ffffff',
      [p1, p3, p2],
      [0, 0, -1],
      [
        [0, 0],
        [1, 1],
        [1, 0],
      ],
      cream,
    );
    box(out, 'shade', [x - 3.1, 0.55, end - 0.04], [x + 3.1, 5.3, end + 0.09], shade);
    if (detail) {
      for (const sign of [-1, 1]) {
        const px = x + sign * (r + 0.045);
        for (let i = 0; i < 4 + detail; i++) {
          const z = end + 3.4 + (i * (13 - end)) / (4 + detail);
          box(out, 'shade', [px - 0.075, 2.06, z], [px + 0.075, 4.85, z + 2.7], shade);
        }
      }
    }
  }
}
function market(out, detail) {
  front(out, detail);
  sheds(out, detail);
}
export const buildSkyline = (out) => market(out, 0);
export const buildDistrict = (out) => market(out, 1);
export const buildStreet = (out) => market(out, 2);
export const buildCloseup = (out) => market(out, 3);
