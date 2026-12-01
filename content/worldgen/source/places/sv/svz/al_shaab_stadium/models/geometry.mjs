/** Baghdad's open bowl, one roofed main grandstand, and blue running track. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  roof: { slot: 'trim', graph: 'metal_painted', roughness: 0.66 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.57 },
  ground: {
    slot: 'trim',
    localRef: 'palette:#848977',
    name: 'Track and football pitch',
    roughness: 0.96,
  },
};
const ivory = rgb('d4d1bd');
const stone = rgb('a8a48f');
const light = rgb('c6c3ac');
const shadow = rgb('626b63');
const blue = rgb('628898');
const track = rgb('527790');
const white = rgb('d9dfd4');
const green = rgb('7b8a58');
const lawn = rgb('8a9763');
const steel = rgb('b8bec1');

function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function oval(radius, height, segments) {
  const points = [];
  for (const end of [1, -1]) {
    for (let step = 0; step <= segments; step++) {
      const angle = Math.PI * (step / segments + (end === 1 ? 0 : 1));
      points.push([radius * Math.cos(angle), height, end * 40.5 + radius * Math.sin(angle)]);
    }
  }
  return points;
}
function band(out, slot, outer, inner, tint) {
  for (let i = 0; i < outer.length; i++) {
    const n = (i + 1) % outer.length;
    quad(
      out,
      slot,
      outer[i],
      inner[i],
      inner[n],
      outer[n],
      typeof tint === 'function' ? tint(i) : tint,
    );
  }
}
function field(out, detail) {
  const n = [10, 16, 24, 36][detail];
  const infield = oval(38.05, 0.44, n);
  for (let i = 0; i < infield.length; i++) {
    const next = (i + 1) % infield.length;
    tri(out, 'ground', [0, 0.44, 0], infield[next], infield[i], green);
  }
  const outer = oval(47.4, 0.48, n);
  band(out, 'ground', outer, oval(38, 0.48, n), track);
  if (detail) {
    const lanes = detail === 1 ? [0, 3, 6] : [0, 1, 2, 3, 4, 5, 6, 7];
    for (const lane of lanes) {
      const radius = 38.27 + 1.08 * lane;
      band(out, 'ground', oval(radius + 0.13, 0.49, n), oval(radius, 0.49, n), ivory);
    }
  }
  const strips = detail ? 8 : 4;
  for (let i = 0; i < strips; i++) {
    const z = -52.5 + (i * 105) / strips;
    quad(
      out,
      'ground',
      [-34, 0.52, z],
      [-34, 0.52, z + 105 / strips],
      [34, 0.52, z + 105 / strips],
      [34, 0.52, z],
      i % 2 === 0 ? green : lawn,
    );
  }
  const line = 0.17;
  function mark(x, z, xx, zz) {
    quad(out, 'ground', [x, 0.54, z], [x, 0.54, zz], [xx, 0.54, zz], [xx, 0.54, z], white);
  }
  for (const sign of [-1, 1]) {
    const x = sign * 34,
      z = sign * 52.5,
      goalBox = sign * 36;
    mark(x - line, -52.5, x + line, 52.5);
    mark(-34, z - line, 34, z + line);
    if (detail) {
      mark(-20.16, goalBox - line, 20.16, goalBox + line);
      const lo = Math.min(z, goalBox),
        hi = Math.max(z, goalBox);
      for (const wing of [-1, 1]) {
        mark(wing * 20.16 - line, lo, wing * 20.16 + line, hi);
      }
      for (const wing of [-1, 1]) {
        beam(out, 'trim', [wing * 3.66, 0.55, z], [wing * 3.66, 2.99, z], 0.11, 0.11, white);
      }
      beam(out, 'trim', [-3.66, 2.99, z], [3.66, 2.99, z], 0.11, 0.11, white);
    }
  }
  mark(-34, -line, 34, line);
  if (detail) {
    const steps = [0, 12, 20, 24][detail];
    for (let step = 0; step < steps; step++) {
      const a = (2 * Math.PI * step) / steps;
      const b = (2 * Math.PI * (step + 1)) / steps;
      const point = (angle, r) => [r * Math.cos(angle), 0.55, r * Math.sin(angle)];
      quad(out, 'ground', point(a, 9.25), point(a, 9.1), point(b, 9.1), point(b, 9.25), white);
    }
  }
}
function bowl(out, detail) {
  const n = [10, 16, 24, 36][detail];
  const edge = oval(74, 15.25, n);
  band(out, 'wall', oval(75, -0.3, n), oval(74.7, 6.7, n), stone);
  band(out, 'wall', oval(74.7, 6.7, n), edge, (i) => (i % 3 === 0 ? light : stone));
  band(out, 'wall', edge, oval(71.9, 15.28, n), ivory);
  band(out, 'wall', oval(49.36, 1.46, n), oval(47.4, 0.48, n), light);
  const sections = [3, 6, 10, 15][detail];
  for (let j = 0; j < sections; j++) {
    const f = j / sections;
    const r = 49.36 + 22.54 * f;
    const h = 1.46 + 13.82 * f;
    const next = 22.54 / sections,
      rise = 13.82 / sections;
    const bottom = oval(r, h, n);
    const tread = oval(r + next * 0.75, h, n);
    band(out, 'wall', tread, bottom, (i) =>
      (Math.floor(i / (detail ? 3 : 2)) + Math.floor(j / 3)) % 4 === 0 ? ivory : blue,
    );
    band(out, 'wall', oval(r + next, h + rise, n), tread, j % 3 === 2 ? stone : blue);
  }
  if (detail) {
    for (const sign of [-1, 1]) {
      for (const z of [-49, -23, 20, 46]) {
        beam(out, 'wall', [sign * 71, 6.6, z], [sign * 79, 0.12, z + 5.85], 2.1, 0.7, light);
      }
    }
  }
}
function pavilion(out, detail) {
  box(out, 'wall', [-83.4, -0.3, -65.2], [-69.4, 12.85, 63.6], light);
  box(out, 'wall', [-82.7, 12.3, -66.5], [-56.5, 14.45, 65.1], ivory);
  if (detail) {
    const bays = [0, 7, 11, 15][detail];
    for (let i = 0; i < bays; i++) {
      const z = -64.6 + (128 * i) / bays;
      const length = 128 / bays;
      box(out, 'wall', [-83.51, 2.4, z + 0.35], [-83.4, 8.5, z + length - 0.35], shadow);
      box(out, 'wall', [-83.2, 12.75, z], [-80.5, 23.3, z + 1.04], i % 2 ? stone : light);
      if (detail > 1) {
        beam(out, 'trim', [-82.2, 21.85, z], [-50, 26.5, z], 0.38, 0.43, steel);
      }
    }
  } else {
    for (const z of [-64, 0, 63]) {
      box(out, 'wall', [-83.2, 12.75, z - 0.7], [-80.5, 23.3, z + 0.7], light);
    }
  }
  const quadRoof = (n) => {
    for (let i = 0; i < n; i++) {
      const a = -68.7 + (136.9 * i) / n;
      const b = -68.7 + (136.9 * (i + 1)) / n;
      quad(
        out,
        'roof',
        [-85.2, 23.35, a],
        [-85.2, 23.35, b],
        [-49.68, 26.81, b],
        [-49.68, 26.81, a],
        i % 2 ? ivory : light,
      );
      quad(
        out,
        'roof',
        [-85.2, 22.96, a],
        [-49.68, 26.45, a],
        [-49.68, 26.45, b],
        [-85.2, 22.96, b],
        shadow,
      );
    }
  };
  quadRoof([1, 5, 9, 13][detail]);
  beam(out, 'roof', [-49.69, 26.58, -68.7], [-49.69, 26.58, 68.2], 0.39, 0.5, ivory);
}
function lights(out, detail) {
  for (const x of [-64.5, 65.5]) {
    for (const z of [-90, 91]) {
      const sx = Math.sign(x),
        sz = Math.sign(z);
      box(out, 'wall', [x - 1.08, -0.3, z - 1.15], [x + 1.08, 2.2, z + 1.15], stone);
      beam(out, 'trim', [x, 1.9, z], [x - 1.78 * sx, 35.52, z - 1.25 * sz], 0.7, 0.64, steel);
      box(out, 'trim', [x - 3.9, 34.65, z - 1.72], [x + 1.1, 37, z + 0.27], shadow);
      if (detail > 0) {
        const lamps = [0, 3, 5, 8][detail];
        for (let i = 0; i < lamps; i++) {
          const off = x - 3.58 + (i * 4.44) / lamps;
          const face = sz > 0 ? z - 1.74 : z + 0.29;
          box(out, 'trim', [off, 35.1, face - 0.09], [off + 0.47, 36.5, face + 0.09], ivory);
        }
      }
    }
  }
}
function stadium(out, detail) {
  field(out, detail);
  bowl(out, detail);
  pavilion(out, detail);
  lights(out, detail);
}
export const buildSkyline = (out) => stadium(out, 0);
export const buildDistrict = (out) => stadium(out, 1);
export const buildStreet = (out) => stadium(out, 2);
export const buildCloseup = (out) => stadium(out, 3);
