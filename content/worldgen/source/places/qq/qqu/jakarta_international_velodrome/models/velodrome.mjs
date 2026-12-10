/** The two membrane half-ovals, ribbed upper enclosure and Rawamangun public approach. */
import { beam, normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  membrane: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'matte PVC membrane',
    roughness: 0.87,
    metallic: 0,
  },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.08 },
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.91, metallic: 0 },
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  polycarbonate: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    roughness: 0.4,
    metallic: 0.08,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.9],
    doubleSided: true,
  },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.23 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96, metallic: 0 },
};

const white = ['e2e3db', 'dddfda', 'e5e6df', 'e0e2de'].map(rgb);
const ribColor = rgb('c8cbc3');
const eaveColor = rgb('788583');
const translucent = ['d7e0dd', 'e0e3dc', 'dce3e0', 'd9e4e4'].map(rgb);
const redBrick = ['9b5245', 'a15846', '905145', 'a55e49'].map(rgb);
const mutedGreen = [rgb('6d8253'), rgb('879163')];
const concrete = rgb('a5a298');
const whiteConcrete = rgb('d8d7ca');
const glassColor = rgb('50666b');
const ridgeColor = rgb('b4baba');
const plinthHeight = 3.4;
const roofRadius = 80;
const foot = -2.2;
const planScale = [61.1 / roofRadius, 53.6 / 43.5];
const stationSets = {
  skyline: [-80, -73, -59, -40, -20, 0, 20, 40, 59, 73, 80],
  district: [-80, -78, -72, -64, -48, -36, -24, -12, 0, 12, 24, 36, 48, 64, 72, 78, 80],
  street: [
    -80, -78, -75, -72, -64, -56, -48, -40, -32, -24, -16, -8, 0, 8, 16, 24, 32, 40, 48, 56, 64, 72,
    75, 78, 80,
  ],
};
stationSets.closeup = stationSets.street;
const profileSets = {
  skyline: [0, 0.18, 0.62, 1],
  district: [0, 0.18, 0.42, 0.67, 0.88, 1],
  street: [0, 0.07, 0.18, 0.39, 0.58, 0.74, 0.88, 0.96, 1],
  closeup: [0, 0.035, 0.1, 0.18, 0.31, 0.44, 0.57, 0.7, 0.82, 0.91, 0.97, 1],
};
const mix = (a, b, t) => a.map((p, axis) => p + (b[axis] - p) * t);
const tint = (colors, i) => colors[i % colors.length];
const atY = (p, y) => [p[0], y, p[2]];

function face(out, slot, a, b, c, d, color) {
  if (b.some((value, axis) => value !== c[axis])) tri(out, slot, a, b, c, color);
  if (a.some((value, axis) => value !== d[axis])) tri(out, slot, a, c, d, color);
}

function surveyedShell(out) {
  const [width, depth] = planScale;
  const fit = ([x, y, z]) => [x * width, y, z * depth];
  const normal = ([x, y, z]) => normalize([x / width, y, z / depth]);
  return {
    addTriangle(slot, ref, points, n, uv, color) {
      out.addTriangle(slot, ref, points.map(fit), normal(n), uv, color);
    },
    addQuad(slot, ref, points, n, uv, color) {
      out.addQuad(slot, ref, points.map(fit), normal(n), uv, color);
    },
    addConvexPolygon(slot, ref, points, n, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(fit), normal(n), uv, color);
    },
  };
}

function roofPoint(x, side, q) {
  const axial = x / roofRadius;
  const end = Math.sqrt(1 - axial * axial);
  const halfWidth = 43.5 * end * (1 + 0.2 * axial * axial);
  const eave = 8.2 + 3.9 * end;
  const rise = side === -1 ? 10.9 : 10.18;
  // Each PVC half arches from a low seam to its crown and returns to its individual eave.
  const arch = Math.cos((Math.abs(q - 0.18) * Math.PI) / 1.64);
  return [x, eave + rise * end * arch, side * halfWidth * (0.016 + 0.984 * q)];
}

function roof(out, stations, profile, level) {
  for (let i = 0; i < stations.length - 1; i++) {
    const x0 = stations[i];
    const x1 = stations[i + 1];
    const north0 = roofPoint(x0, -1, 0);
    const north1 = roofPoint(x1, -1, 0);
    const south0 = roofPoint(x0, 1, 0);
    const south1 = roofPoint(x1, 1, 0);
    face(out, 'edge', south0, south1, north1, north0, ridgeColor);
    for (const side of [-1, 1]) {
      for (let k = 0; k < profile.length - 1; k++) {
        const q0 = profile[k];
        const q1 = profile[k + 1];
        const a = roofPoint(x0, side, q0);
        const b = roofPoint(x1, side, q0);
        const c = roofPoint(x1, side, q1);
        const d = roofPoint(x0, side, q1);
        const color = tint(white, side < 0 ? i + 1 : i);
        if (side < 0) face(out, 'membrane', a, b, c, d, color);
        else face(out, 'membrane', d, c, b, a, color);
        if (
          (level === 'street' || level === 'closeup') &&
          x0 > -roofRadius &&
          x0 < roofRadius &&
          x0 % 8 === 0
        ) {
          beam(out, 'edge', atY(a, a[1] + 0.01), atY(d, d[1] + 0.01), 0.08, 0.045, ribColor);
        }
      }
    }
  }
}

function elevation(out, a, b, entry, level, index) {
  const fine = level === 'street' || level === 'closeup';
  const [nx, nz] = [a[2] - b[2], b[0] - a[0]];
  const length = Math.hypot(nx, nz);
  const p = (u, y, offset = 0) => {
    const at = mix(a, b, u);
    return [at[0] + (nx / length) * offset, y, at[2] + (nz / length) * offset];
  };
  const panel = (slot, u0, u1, y0, y1, color, offset = 0) =>
    face(
      out,
      slot,
      p(u0, y0, offset),
      p(u1, y0, offset),
      p(u1, y1, offset),
      p(u0, y1, offset),
      color,
    );

  panel('podium', 0, 1, foot, 0.35, concrete);
  if (entry) panel('glass', 0, 1, 0.35, plinthHeight, glassColor);
  else {
    panel('brick', 0, 1, 0.35, 1.9, tint(redBrick, index));
    panel('podium', 0, 1, 1.9, plinthHeight, whiteConcrete);
  }
  panel('edge', 0, 1, plinthHeight, plinthHeight + 0.34, eaveColor, 0.065);
  const soffit = plinthHeight + 0.34;
  const sill = entry ? 6.6 : soffit;
  if (entry) {
    panel('glass', 0, 1, soffit, sill, glassColor, 0.055);
    panel('edge', 0, 1, sill - 0.17, sill, ribColor, 0.15);
  }
  const columns = fine ? Math.max(1, Math.round(length / 2.05)) : 1;
  for (let i = 0; i < columns; i++) {
    const left = i / columns;
    const right = (i + 1) / columns;
    const topLeft = mix(a, b, left);
    const topRight = mix(a, b, right);
    face(
      out,
      'polycarbonate',
      p(left, sill),
      p(right, sill),
      topRight,
      topLeft,
      tint(translucent, fine ? index + i : index),
    );
    if (fine) {
      beam(out, 'edge', p(left, soffit, 0.11), p(left, topLeft[1], 0.11), 0.12, 0.13, ribColor);
      if (entry) {
        beam(out, 'edge', p(left, soffit, 0.13), p(left, sill, 0.13), 0.09, 0.11, ribColor);
      } else {
        const center = (left + right) / 2;
        tri(
          out,
          'brick',
          p(left, 1.89, 0.025),
          p(right, 1.89, 0.025),
          p(center, 3.34, 0.025),
          tint(redBrick, index + i),
        );
      }
    }
  }
  if (fine) beam(out, 'edge', a, b, 0.17, 0.21, eaveColor);
}

function shellWalls(out, stations, level) {
  for (let i = 0; i < stations.length - 1; i++) {
    const x0 = stations[i];
    const x1 = stations[i + 1];
    elevation(out, roofPoint(x0, 1, 1), roofPoint(x1, 1, 1), x0 >= -24 && x1 <= 24, level, i);
    elevation(out, roofPoint(x1, -1, 1), roofPoint(x0, -1, 1), false, level, i + 2);
  }
}

function approach(out, level) {
  const steps = { skyline: 4, district: 8, street: 15, closeup: 18 }[level];
  const near = 54.4;
  const far = 71;
  abox(out, 'podium', [-26, 2.97, 49.2], [26, plinthHeight, 56], whiteConcrete);
  for (const x of [-14, -4.7, 4.7, 14]) {
    abox(out, 'podium', [x - 0.24, foot, 54], [x + 0.24, 3.0, 54.55], whiteConcrete);
  }

  // The two elevated stairs flank the lower central forecourt. The lower ends
  // follow separate positions on the retained sloping terrain.
  const fine = level === 'street' || level === 'closeup';
  for (const [side, lower] of [[-1, 0.43], [1, 1.59]]) {
    const left = side < 0 ? -22.2 : 12.6;
    const right = side < 0 ? -12.6 : 22.2;
    const along = t => far + (near - far) * t;
    const rise = t => lower + (plinthHeight - lower) * t;
    for (let i = 0; i < steps; i++) {
      const back = (i + 1) / steps;
      abox(out, 'podium', [left, foot, along(back)], [right, rise(back), along(i / steps)], concrete);
    }
    const slopedEdge = (x, toe) => [x, toe ? lower : plinthHeight, toe ? far : near];
    const retainer = [slopedEdge(side * 10.8, true), slopedEdge(side * 10.8, false)];
    const bottom = retainer.map(p => atY(p, foot));
    const inner = side < 0
      ? [bottom[1], bottom[0], retainer[0], retainer[1]]
      : [bottom[0], bottom[1], retainer[1], retainer[0]];
    face(out, 'podium', ...inner, whiteConcrete);
    const lawn = [
      slopedEdge(side * 22.2, true),
      slopedEdge(side * 38.5, true),
      [side * 35, 2.42, 52.8],
      slopedEdge(side * 22.2, false),
    ];
    if (side < 0) lawn.reverse();
    for (let k = 0; k < lawn.length; k++) {
      const a = lawn[k];
      const b = lawn[(k + 1) % lawn.length];
      tri(out, 'lawn', [side * 28, rise(0.45) - 0.2, 62.5], a, b, tint(mutedGreen, k));
      face(out, 'podium', atY(a, foot), atY(b, foot), b, a, concrete);
    }
    if (fine) {
      for (const x of [left + 0.3, right - 0.3]) {
        beam(out, 'edge', [x, rise(0) + 1.02, far], [x, rise(1) + 1.02, near], 0.09, 0.09, whiteConcrete);
        for (let i = 0; i <= 5; i++) {
          const t = i / 5;
          beam(out, 'edge', [x, rise(t), along(t)], [x, rise(t) + 1.02, along(t)], 0.09, 0.09, whiteConcrete);
        }
      }
    }
  }
}

function build(out, level) {
  const stations = stationSets[level];
  const shell = surveyedShell(out);
  roof(shell, stations, profileSets[level], level);
  shellWalls(shell, stations, level);
  approach(out, level);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
