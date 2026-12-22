import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  glass: { slot: 'window', graph: 'glass_frit_triangular', roughness: 0.36 },
  clear: {
    slot: 'window',
    localRef: 'palette:#d8ede8',
    roughness: 0.32,
    baseColorFactor: [1, 1, 1, 0.48],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
  metal: { slot: 'trim', graph: 'metal_stainless', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  screen: { slot: 'wall', graph: 'metal_perforated_square', roughness: 0.83 },
};

const C = {
  blue: rgb('6e8b98'),
  green: rgb('738d91'),
  shade: rgb('626e71'),
  silver: rgb('aab1b1'),
  low: rgb('82908e'),
  shell: rgb('93a19e'),
  roof: rgb('929695'),
  stone: rgb('a39f94'),
  bars: rgb('a6abaa'),
  panels: ['78919a', '758999', '698591', '7e929b', '6e8590', '728d98'].map(rgb),
};
const g = site.grade;
const faces = (ring) => outwardRing(ring).map((a, i, p) => wallFace(a, p[(i + 1) % p.length]));
const skin = (out, slot, f, u, U, y, Y, d, color) =>
  quad4(out, slot, f.P(u, y, d), f.P(U, y, d), f.P(U, Y, d), f.P(u, Y, d), color);
const box = (out, slot, f, [a, b, c, d], y, Y, color) =>
  fbox(out, slot, f, a, b, y, Y, c, d, color);
const Y = (h) => g + h;

function grid(out, part, detail) {
  const { name, outline, base, top } = part;
  const roofPart = name === 'east mechanical';
  const sleeve = name === 'beacon court sleeve';
  const floorBase = base === 0 ? 0.14 : base;
  const mesh = withFootprintCaps(out);
  extrude(
    mesh,
    roofPart ? 'screen' : 'glass',
    outline,
    base === 0 ? site.foundation : Y(base),
    Y(top),
    roofPart ? C.shade : top > 209 ? C.shell : C.blue,
    { topSlot: 'roof', topColor: C.roof },
  );
  if (!detail) return;
  const count = Math.max(1, Math.round((top - floorBase) / (detail === 1 ? 8.05 : 4.06)));
  const storey = (top - floorBase) / count;
  for (const [index, f] of faces(outline).entries()) {
    if (f.length < 0.47) continue;
    const narrow = f.length < 1.85;
    const n = Math.max(1, Math.round(f.length / (detail === 3 ? 2.13 : 3.94)));
    for (let j = 0; j < count; j++) {
      const y = Y(floorBase + j * storey),
        topY = y + storey;
      const h = name === 'crown' ? 0.58 : 0.36;
      skin(out, 'metal', f, 0, f.length, y + 0.01, Math.min(topY - 0.016, y + h), 0.062, C.silver);
      if (detail >= 2 && !narrow && !roofPart) {
        for (let k = 0; k < n; k++) {
          const a = (f.length * k) / n,
            b = (f.length * (k + 1)) / n;
          const color = sleeve ? C.green : C.panels[(k + 2 * j + 5 * index) % C.panels.length];
          skin(out, 'glass', f, a + 0.023, b - 0.023, y + h + 0.029, topY - 0.061, 0.029, color);
        }
        if (detail === 3) {
          skin(out, 'metal', f, 0, f.length, topY - 0.106, topY - 0.046, 0.049, C.low);
          if (base === 0 && j < 2)
            skin(
              out,
              'metal',
              f,
              0,
              f.length,
              y + storey * 0.59,
              y + storey * 0.59 + 0.072,
              0.045,
              C.bars,
            );
        }
      }
    }
    if (detail >= 2 && !narrow) {
      for (let k = 1; k < n; k++) {
        const u = (f.length * k) / n;
        const w = detail === 3 ? 0.032 : 0.044;
        skin(out, 'metal', f, u - w, u + w, Y(floorBase), Y(top), 0.048, C.bars);
      }
      if (top < 210 && !sleeve)
        box(
          out,
          'metal',
          f,
          [0.018, f.length - 0.018, -0.09, 0.18],
          Y(top - 0.3),
          Y(top + 0.34),
          C.silver,
        );
    }
  }
}

function porchGlazing(out, detail) {
  const E = wallFace(...site.lexFace),
    center = E.length * 0.54;
  if (!detail) return;
  const w = 5.5;
  skin(out, 'stone', E, center - w, center + w, Y(0.25), Y(9.75), 0.11, C.stone);
  skin(out, 'clear', E, center - 3.69, center + 3.69, Y(0.22), Y(4.13), 0.18, C.green);
  for (const x of [-w, -3.79, 3.79, w])
    box(
      out,
      'metal',
      E,
      [center + x - 0.21, center + x + 0.21, 0.101, 0.419],
      Y(0.19),
      Y(11.45),
      C.silver,
    );
  skin(out, 'metal', E, center - w, center + w, Y(4.41), Y(4.63), 0.24, C.silver);
  box(out, 'roof', E, [center - 4.08, center + 4.08, 0.14, 1.78], Y(4.42), Y(4.61), C.roof);
  if (detail >= 2) {
    for (const x of [-2.73, -1.35, 0, 1.35, 2.73])
      skin(out, 'metal', E, center + x - 0.048, center + x + 0.048, Y(0.2), Y(4.2), 0.216, C.bars);
    const shapes = [
      [
        [0, 1],
        [1, 1],
        [0.44, 0],
      ],
      [
        [0, 0.94],
        [0.74, 1],
        [1, 0.79],
        [0.65, 0.51],
        [0.32, 0.5],
        [0.68, 0.5],
        [1, 0.25],
        [0.76, 0.03],
        [0, 0.09],
      ],
      [
        [0.1, 0.71],
        [0.51, 1],
        [0.51, 0],
      ],
    ];
    const span = 1.15;
    for (const [i, points] of shapes.entries()) {
      const p = ([u, v]) => E.P(center + (i - 1.46) * 1.47 + u * span, Y(6.18 + v * 2.13), 0.184);
      for (let j = 1; j < points.length; j++)
        beam(out, 'metal', p(points[j - 1]), p(points[j]), 0.12, 0.09, C.silver);
    }
  }
}

function court(out, detail) {
  const p = site.pavement,
    mesh = withFootprintCaps(out);
  extrude(mesh, 'stone', p, site.foundation, Y(0.1), C.stone);
  if (!detail) return;
  // The curved sleeve starts over the street-level court. Only frame piers meet the paving.
  const center = site.courtCenter,
    outline = site.courts;
  const interior = faces(outline).filter((f) => {
    const [x, , z] = f.P(f.length * 0.5, 0, 0);
    const toward = (center[0] - x) * f.normal[0] + (center[1] - z) * f.normal[1];
    return (
      toward > 3.2 &&
      Math.hypot(center[0] - x, center[1] - z) < 15.1 &&
      f.length > 0.7 &&
      f.length < 5.1
    );
  });
  for (const [i, f] of interior.entries()) {
    if (i % 3 === 0) {
      const u = f.length * 0.52;
      box(out, 'metal', f, [u - 0.097, u + 0.097, -0.17, 0.11], Y(0.13), Y(5.61), C.silver);
    }
    if (detail >= 2) {
      skin(out, 'clear', f, 0.018, f.length - 0.018, Y(5.48), Y(24.75), 0.048, C.green);
      skin(
        out,
        'metal',
        f,
        f.length * 0.51 - 0.035,
        f.length * 0.51 + 0.035,
        Y(5.36),
        Y(25),
        0.067,
        C.bars,
      );
    }
  }
}

function antenna(out, detail) {
  const { center, height } = site.antenna;
  const r = [7, 8, 10, 14][detail];
  lathe(
    out,
    'metal',
    center,
    [
      [Y(245.95), 0.53, 0.53],
      [Y(253), 0.41, 0.41],
      [Y(271), 0.28, 0.28],
      [Y(height), 0.045, 0.045],
    ],
    r,
    C.bars,
  );
  if (detail >= 1) {
    const F = facade(center, site.axis);
    for (const h of [252.31, 259.12, 267.45, 274.82]) {
      box(out, 'metal', F, [-0.5, 0.5, -0.11, 0.11], Y(h), Y(h + 0.13), C.silver);
      box(out, 'metal', F, [-0.12, 0.12, -0.5, 0.5], Y(h), Y(h + 0.13), C.silver);
    }
  }
}

function build(out, detail) {
  for (const part of site.levels) grid(out, part, detail);
  porchGlazing(out, detail);
  court(out, detail);
  antenna(out, detail);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
