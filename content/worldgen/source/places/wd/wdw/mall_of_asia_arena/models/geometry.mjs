/** Original exterior geometry for the eye-fronted arena at Bay City, Pasay. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.35 },
  roof: { slot: 'roof', graph: 'metal_stainless', roughness: 0.7, metallic: 0.18 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque blue-gray arena glazing',
    roughness: 0.37,
    metallic: 0.27,
  },
};
const silver = rgb('b2b6b2');
const pale = rgb('d9d9cc');
const bright = rgb('edede0');
const concrete = rgb('c4c3b8');
const roof = rgb('c8cbc5');
const shade = rgb('426777');
const frame = rgb('83959a');
const pane = ['5c7d8b', '668694', '537582', '6b8b98', '5f7f8e', '648392'].map(rgb);

function mass(out, slot, profiles, color) {
  loft(
    out,
    slot,
    profiles.map(([z, y, w, d, c]) => chamferedRectangle(0, y, z, w, d, c)),
    color,
  );
}

function tri(out, slot, points, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

function face(out, slot, a, b, c, d, color) {
  tri(out, slot, [a, b, c], color);
  tri(out, slot, [a, c, d], color);
}

function eye(out, detail, direction, depthOffset) {
  const at = ([x, y, z]) => [direction * x, y, direction * (z + depthOffset)];
  const segments = [8, 16, 22, 32][detail];
  const divisions = [1, 3, 5, 7][detail];
  const points = (i) => {
    const fraction = (2 * i) / segments - 1;
    const arc = Math.pow(Math.max(0, 1 - fraction * fraction), 0.78);
    return {
      x: fraction * 50.65,
      z: 66 + arc * 9.9,
      lower: 17.7 - 9.4 * arc,
      upper: 17.7 + 14.3 * arc,
    };
  };
  const edge = (shape) =>
    Array.from({ length: segments + 1 }, (_, i) => {
      const { x, z, lower, upper } = points(i);
      return [x, shape === 'low' ? lower : upper, z + 0.28];
    });
  const position = (i, k) => {
    const { x, z, lower, upper } = points(i);
    return [x, lower + ((upper - lower) * k) / divisions, z];
  };
  for (let i = 0; i < segments; i++) {
    for (let k = 0; k < divisions; k++) {
      const a = position(i, k),
        b = position(i + 1, k),
        c = position(i + 1, k + 1),
        d = position(i, k + 1);
      const tint = pane[(i + k * 3 + (direction < 0 ? 2 : 0)) % pane.length];
      if (i > 0) tri(out, 'glass', [a, b, d].map(at), tint);
      if (i < segments - 1) tri(out, 'glass', [d, b, c].map(at), tint);
      if (detail >= 2 && k > 0) {
        const lo = at([a[0], a[1] - .035, a[2] + .054]);
        const hi = at([b[0], b[1] - .035, b[2] + .054]);
        const upperHi = at([b[0], b[1] + .035, b[2] + .054]);
        const upperLo = at([a[0], a[1] + .035, a[2] + .054]);
        face(out, 'metal', lo, hi, upperHi, upperLo, frame);
      }
    }
    if (detail && i > 0) {
      const lo = position(i, 0),
        hi = position(i, divisions);
      beam(
        out,
        'metal',
        at([lo[0], lo[1], lo[2] + .066]),
        at([hi[0], hi[1], hi[2] + .066]),
        .105,
        .10,
        frame,
      );
    }
  }
  for (const [band, width, depth] of [
    ['low', 3.4, 1.3],
    ['high', 5.2, 1.75],
  ]) {
    const path = edge(band);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      const backA = [a[0], a[1], 63.95];
      const backB = [b[0], b[1], 63.95];
      const shell = band === 'high' ? [a, b, backB, backA] : [a, backA, backB, b];
      face(out, 'metal', ...shell.map(at), silver);
    }
    beamPath(out, 'metal', path.map(at), width, depth, pale);
    if (detail) beamPath(
      out,
      'metal',
      path.map(([x, y, z]) => at([x, y + (band === 'low' ? -0.88 : 1.31), z + 0.83])),
      0.44,
      0.31,
      bright,
    );
  }
}

function barrelRoof(out, detail) {
  const segments = [8, 14, 20, 24][detail];
  const surface = (x, z, y) => [x, y ?? 38.1 - 7.8 * Math.pow(x / 54.8, 2), z];
  const skins = [];
  for (let i = 0; i <= segments; i++) {
    const x = -54.8 + 109.6 * i / segments;
    // The barrel sits over the complete rectangular plan. Its two ends bow gently.
    const bow = 1.2 * (1 - Math.pow(x / 54.8, 2));
    skins.push([surface(x, -75.15, 28.9), surface(x, -75.15 + bow),
      surface(x, 71.7 - bow), surface(x, 71.7, 28.9)]);
  }
  loft(out, 'roof', skins, roof);
  // Rooftop plant is omitted: no open source documents its positions.
}

function entrance(out, detail, half, wallZ, canopyZ, apronZ, toe, floor, soffit) {
  const sign = Math.sign(wallZ);
  const range = (a, b) => [Math.min(a, b), Math.max(a, b)];
  const direction = ([x, y, d]) => [x * sign, y, d * sign];
  const at = (x, y, z) => direction([x, y, z]);
  const [canopyLow, canopyHigh] = range(wallZ - sign * .9, canopyZ);
  box(out, 'metal', [-half, soffit, canopyLow], [half, soffit + .68, canopyHigh], bright);
  const wingExtent = half + 20.5;
  const [lower, upper] = [Math.abs(wallZ), Math.abs(wallZ) - 5.2];
  face(out, 'glass', at(-wingExtent, floor, lower), at(wingExtent, floor, lower),
    at(wingExtent - 6.7, 20.5, upper), at(-wingExtent + 6.7, 20.5, upper), shade);
  for (const corner of [-1, 1]) {
    beam(out, 'metal', at(corner * wingExtent, floor, lower), at(corner * (wingExtent - 6.7), 20.5, upper),
      1.45, 1.05, pale);
  }
  const entryDepth = lower + .25;
  const doorTop = floor + 2.62;
  face(out, 'glass', at(-half + .5, floor, entryDepth), at(half - .5, floor, entryDepth),
    at(half - .5, doorTop, entryDepth), at(-half + .5, doorTop, entryDepth), pane[3]);
  if (detail) {
    const row = Math.ceil(half / 3);
    for (let i = -row + 1; i < row; i++) {
      const x = i * 2.85;
      beam(out, 'metal', at(x, floor, entryDepth + .05), at(x, doorTop + .07, entryDepth + .05),
        .13, .12, pale);
    }
    beam(out, 'metal', at(-half + .45, doorTop, entryDepth + .05), at(half - .45, doorTop, entryDepth + .05),
      .19, .13, frame);
  }
  const steps = [3, 5, 8, 10][detail];
  for (let i = 0; i < steps; i++) {
    const landing = apronZ - sign * i * .67;
    const [low, high] = range(wallZ, landing);
    box(out, 'wall', [-half + 1 + i * .08, toe - 1.1, low],
      [half - 1 - i * .08, toe + (i + 1) * (floor - toe) / steps, high], concrete);
  }
  if (detail) {
    for (const walk of [-1, 1]) {
      const local = (width, y, d) => at(walk * width, y, d);
      const ramp = [local(half + 9, toe, Math.abs(apronZ) - 2.3),
        local(half + 9, toe, Math.abs(apronZ) - 6.6),
        local(half - .8, floor, lower + 1.9), local(half - .8, floor, lower + 6.2)];
      const slab = walk < 0 ? [...ramp].reverse() : ramp;
      face(out, 'wall', ...slab, concrete);
    }
  }
  const posts = detail ? [-.83, -.5, -.17, .17, .5, .83] : [-.7, .7];
  for (const fraction of posts) {
    const x = half * fraction;
    beam(out, 'metal', [x, toe, canopyZ - sign * 2.0], [x, soffit, canopyZ - sign * 2.38], .51, .48, pale);
  }
}

// Generic east entry: a 24 m canopy centred on the body's transverse centreline (z -1.8),
// projecting 8 m beyond the door line, with the stair run starting 3 m beyond the canopy edge.
function dioknoEntry(out, detail) {
  box(out, 'metal', [-60.9, 5.76, -13.8], [-52.9, 6.44, 10.2], pale);
  box(out, 'glass', [-53.2, 1.69, -13.3], [-51.4, 5.8, 9.7], shade);
  const steps = [1, 4, 6, 8][detail];
  for (let i = 0; i < steps; i++) {
    box(out, 'wall', [-63.9 + 6.7 * i / steps, -1.32, -13.8],
      [-51.2, -1.05 + (i + 1) * 2.75 / steps, 10.2], concrete);
  }
  if (detail) for (const z of [-12, -8, -4, 0, 4, 8]) {
    beam(out, 'metal', [-53.28, 1.72, z], [-53.28, 5.7, z], .13, .12, pale);
  }
}

function buildArena(out, detail) {
  mass(out, 'wall', [[-1.8, -2.1, 100, 140.4, 2.5], [-1.8, 2.3, 100, 140.4, 2.5], [-1.7, 7.58, 106, 137.7, 4]], concrete);
  mass(
    out,
    'metal',
    [
      [-2.3, 6.7, 102, 136.5, 4.3],
      [-2.1, 14.2, 108.7, 134.4, 4.9],
      [-2.5, 29.4, 109.6, 134.5, 4.8],
      [-2.5, 30.2, 109.6, 134.5, 2.3],
    ],
    silver,
  );
  barrelRoof(out, detail);
  entrance(out, detail, 28.2, 73.0, 79.1, 87.6, -.52, 1.84, 6.68);
  // Coral (south) plan mirrors the mapped Marina canopy (OSM way 1416361102) about the body centre z -1.8.
  entrance(out, detail, 28.2, -76.6, -82.7, -91.2, 2.31, 4.0, 8.02);
  dioknoEntry(out, detail);
  eye(out, detail, 1, 0);
  eye(out, detail, -1, 3.6);
  if (detail) {
    for (const [z, entranceY] of [[63.2, 5.35], [-66.7, 4.9]]) {
      box(out, 'metal', [49.7, entranceY - .32, z - 3.1], [56.0, entranceY, z + 3.1], pale);
      box(out, 'glass', [54.26, entranceY, z - 2.95], [54.86, entranceY + 3.1, z + 2.95], shade);
    }
  }
  if (detail) {
    for (const side of [-1, 1]) {
      for (const z of [-61, -49, -37, -25, -13, -1, 11, 23, 35, 47, 59]) {
        const x = side * 54.63;
        box(out, 'glass', [x - .18, 12.24, z - 4.06], [x + .18, 16.54, z + 4.06], shade);
        if (detail >= 2) beam(out, 'metal', [x, 16.7, z], [x, 28.95, z], .24, .21, frame);
      }
    }
  }
}

export const buildSkyline = layered((out) => buildArena(out, 0));
export const buildDistrict = layered((out) => buildArena(out, 1));
export const buildStreet = layered((out) => buildArena(out, 2));
export const buildCloseup = layered((out) => buildArena(out, 3));
