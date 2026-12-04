/** Apartment clusters arranged around Mirador's open, elevated garden. */

import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  opening,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import native from './native-frame.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_panel', roughness: 0.84, metallic: 0 },
  ceramic: { slot: 'wall', graph: 'tile_ceramic', roughness: 0.79, metallic: 0 },
  red: { slot: 'trim', graph: 'metal_painted', roughness: 0.71, metallic: 0.13 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.12 },
  plant: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};

const cream = rgb('d9d1bd');
const charcoal = rgb('565a57');
const silver = rgb('a6aca6');
const linen = rgb('c7c4b8');
const gray = rgb('777e7b');
const windowTint = rgb('465a5b');
const roof = rgb('9c9d95');
const brickRed = rgb('ab4239');
const lightRed = rgb('bb4c43');
const sand = rgb('aaa292');
const sedum = rgb('687353');

const levels = {
  skyline: { floors: 0.46, columns: 0.35, rails: 2, trim: false },
  district: { floors: 0.76, columns: 0.58, rails: 5, trim: false },
  street: { floors: 0.85, columns: 0.89, rails: 10, trim: true },
  closeup: { floors: 1, columns: 1, rails: 15, trim: true },
};

const blocks = [
  { x: [-22.8, -10.6], y: [0.4, 15.1], z: [-8.4, 8.9], color: charcoal, columns: 4, glazing: 0.48 },
  { x: [-10.6, 7.65], y: [0.4, 16.7], z: [-7.9, 7.6], color: cream, columns: 6, glazing: 0.39 },
  { x: [7.65, 23.8], y: [0.4, 20.15], z: [-8.9, 9.8], color: silver, columns: 6, glazing: 0.64 },
  { x: [-22.8, -6.0], y: [15.0, 36.91], z: [-8.95, 9.72], color: cream, columns: 6, glazing: 0.43 },
  { x: [-6.0, 7.65], y: [16.6, 37.1], z: [-8.31, 8.75], color: gray, columns: 5, glazing: 0.55 },
  {
    x: [7.65, 23.8],
    y: [20.05, 36.92],
    z: [-8.6, 9.34],
    color: charcoal,
    columns: 5,
    glazing: 0.64,
  },
  {
    x: [-22.35, -15.15],
    y: [36.74, 50.5],
    z: [-8.95, 9.7],
    color: gray,
    columns: 3,
    glazing: 0.64,
  },
  { x: [10.35, 23.8], y: [36.77, 51.08], z: [-8.6, 9.8], color: linen, columns: 5, glazing: 0.45 },
  {
    x: [-22.35, -7.1],
    y: [50.3, 63.4],
    z: [-8.95, 9.47],
    color: charcoal,
    columns: 5,
    glazing: 0.58,
  },
  { x: [-7.1, 9.5], y: [49.93, 63.4], z: [-9.23, 9.76], color: silver, columns: 5, glazing: 0.44 },
  { x: [9.5, 23.8], y: [50.85, 61.14], z: [-8.64, 9.53], color: cream, columns: 5, glazing: 0.43 },
];

function windows(out, face, run, floor, h, bays, proportion, options, variant) {
  const columns = Math.max(1, Math.round(bays * options.columns));
  const rows = Math.max(1, Math.round((h * options.floors) / 3.15));
  const width = run / columns;
  const rise = h / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const offset = (((row + 3 * col + variant) % 5) - 2) * 0.035;
      const u = width * (col + 0.5 + offset);
      const y = floor + row * rise + 0.47 * rise;
      if ((col + 2 * row + variant) % 7 === 4 && columns > 2) continue;
      opening(out, face, u, y - 0.14 * rise, width * proportion, Math.min(1.91, rise * 0.42), {
        frameSlot: 'stone',
        glassSlot: 'glass',
        glass: windowTint,
        frame: roof,
        frameWidth: options.trim ? 0.055 : 0,
        frameDepth: 0.185,
        d: 0.026,
        mullions: options.columns === 1 && proportion > 0.5 ? 1 : 0,
      });
    }
  }
}

function apartments(out, options) {
  for (const [i, cell] of blocks.entries()) {
    const {
      x: [xl, xr],
      y: [yb, yt],
      z: [zb, zf],
      color,
      columns,
      glazing,
    } = cell;
    const slot = i % 3 === 0 ? 'ceramic' : 'stone';
    abox(out, slot, [xl, yb, zb], [xr, yt, zf], color);
    windows(out, facade([xl, zf], [1, 0]), xr - xl, yb, yt - yb, columns, glazing, options, i);
    windows(
      out,
      facade([xr, zb], [-1, 0]),
      xr - xl,
      yb,
      yt - yb,
      columns,
      glazing + 0.036,
      options,
      i + 3,
    );
    if (i % 3 === 0)
      windows(out, facade([xl, zb], [0, 1]), zf - zb, yb, yt - yb, 4, glazing, options, i + 1);
    if (i % 3 === 2)
      windows(out, facade([xr, zf], [0, -1]), zf - zb, yb, yt - yb, 4, glazing, options, i + 1);
  }
}

function plaza(out, options) {
  const left = -15.15;
  const right = 10.35;
  const y = 36.85;
  abox(out, 'stone', [left, y - 0.73, -8.8], [right, y, 9.92], linen);
  abox(out, 'stone', [left, 49.0, -8.86], [right, 49.94, 9.62], charcoal);
  abox(out, 'paving', [-10.8, y, -4.65], [4.15, y + 0.079, 5.81], sand);
  abox(out, 'plant', [-13.48, y + 0.04, 1.1], [-10.9, y + 0.23, 7.1], sedum);
  abox(out, 'plant', [5.8, y + 0.04, -7.8], [8.5, y + 0.24, 6.77], sedum);
  for (const z of [-8.62, 9.85]) {
    beam(out, 'red', [left, y + 1.31, z], [right, y + 1.31, z], 0.155, 0.15, brickRed);
    for (let i = 0; i <= options.rails; i++) {
      const x = left + ((right - left) * i) / options.rails;
      beam(out, 'red', [x, y, z], [x, y + 1.34, z], 0.09, 0.09, brickRed);
    }
  }
}

function circulation(out, options) {
  const core = facade([0, 9.92], [1, 0]);
  fbox(out, 'red', core, -9.93, -6.98, 0.39, 35.75, -1.1, 0.48, brickRed);
  fbox(out, 'red', core, -9.93, -0.62, 15.7, 17.13, -0.99, 0.69, lightRed);
  fbox(out, 'red', core, -3.1, -0.62, 16.45, 36.32, -0.97, 0.79, brickRed);
  fbox(out, 'red', core, -15.15, -0.62, 35.0, 36.33, -0.91, 0.79, lightRed);
  fbox(out, 'red', core, -16.7, -15.18, 36.15, 50.45, -0.94, 0.27, brickRed);
  fbox(out, 'red', core, 10.39, 12.48, 47.92, 60.6, -0.94, 0.26, brickRed);
  if (options.trim) {
    for (let i = 0; i < 10; i++) {
      const y = 3.8 + i * 3;
      fbox(out, 'glass', core, -8.91, -7.38, y, y + 1.13, 0.471, 0.53, windowTint);
    }
    for (let i = 0; i < 6; i++) {
      const y = 18.44 + i * 2.83;
      fbox(out, 'glass', core, -2.41, -1.2, y, y + 0.82, 0.78, 0.85, windowTint);
    }
  }
  const rear = facade([0, -9.0], [-1, 0]);
  fbox(out, 'red', rear, 3.19, 5.32, 0.39, 36.92, -0.53, 0.21, brickRed);
  fbox(out, 'red', rear, -7.42, 4.74, 17.35, 18.36, -0.61, 0.3, brickRed);
}

function foundationHeight(x, z) {
  const { front, rear } = native.foundation;
  const u = (x + 30) / 60;
  const v = (z + 8) / 17;
  return mix(mix(...rear, u), mix(...front, u), v);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function mapX(x) {
  const source = [-22.8, -15.15, 10.35, 23.8];
  const target = native.plan.x;
  const i = x <= source[1] ? 0 : x <= source[2] ? 1 : 2;
  return mix(target[i], target[i + 1], (x - source[i]) / (source[i + 1] - source[i]));
}

function mappedGeometry(out) {
  const { sz, tz } = native.plan;
  function pointsInFootprint(points) {
    return points.map(([x, y, z]) => {
      const mappedX = mapX(x);
      const mappedZ = z * sz + tz;
      const footingWeight = Math.max(0, Math.min(1, (5.44 - y) / 5));
      return [mappedX, y + footingWeight * (foundationHeight(mappedX, mappedZ) - .44), mappedZ];
    });
  }
  function write(method) {
    return (slot, ref, points, _, uv, color) => {
      const fitted = pointsInFootprint(points);
      out[method](slot, ref, fitted, normalFor(...fitted.slice(0, 3)), uv, color);
    };
  }
  return {
    addQuad: write('addQuad'),
    addTriangle: write('addTriangle'),
    addConvexPolygon: write('addConvexPolygon'),
  };
}

function base(out) {
  const ring = native.ring;
  const at = ([x, z], y) => [x, y, z];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    quad4(out, 'paving', at(b, native.foundation.bottom), at(a, native.foundation.bottom),
      at(a, foundationHeight(...a)), at(b, foundationHeight(...b)), sand);
  }
  const top = ring.toReversed().map(p => at(p, foundationHeight(...p)));
  quad4(out, 'paving', ...top, sand);
  const bottom = ring.map(p => at(p, native.foundation.bottom));
  quad4(out, 'paving', ...bottom, sand);
}

function entrance(out) {
  const { portalX, facadeZ, threshold, toe } = native.entry;
  const face = facade([portalX, facadeZ], [1, 0]);
  fbox(out, 'red', face, -1.42, 1.42, threshold, threshold + 2.78, 0, .195, brickRed);
  for (const offset of [-.65, .65]) {
    fbox(out, 'glass', face, offset - .57, offset + .57, threshold + .06, threshold + 2.55, .191, .226, windowTint);
  }
  const back = toe.map(([x]) => [x, threshold, 7.69]);
  const front = toe.map(([x, z, ground]) => [x, ground + .035, z]);
  for (let i = 1; i < front.length; i++) {
    quad4(out, 'paving', back[i], back[i - 1], front[i - 1], front[i], sand);
  }
  for (const i of [0, 2]) {
    const a = back[i], b = front[i];
    const edge = [[a[0], a[1] - .48, a[2]], [b[0], b[1] - .48, b[2]], b, a];
    quad4(out, 'paving', ...(i === 0 ? edge.toReversed() : edge), sand);
  }
}

function build(out, options) {
  const fit = mappedGeometry(out);
  base(out);
  apartments(fit, options);
  circulation(fit, options);
  plaza(fit, options);
  entrance(out);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
