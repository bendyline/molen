/** Open athletics bowl framing the classical gate and former Royal Pavilion. */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  opening,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.89, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.15 },
  pitch: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96, metallic: 0 },
  seat: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.81, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.15 },
};

const wall = rgb('c8bda6');
const edge = rgb('d4c9b0');
const paving = rgb('aca593');
const track = rgb('a16f61');
const grass = rgb('748a55');
const cut = rgb('829462');
const blue = rgb('6b8593');
const pale = rgb('a9ada2');
const glass = rgb('676354');
const metal = rgb('7d8883');
const fieldLine = rgb('dbd9be');
const levels = {
  skyline: { circle: 18, rows: 1, bays: 0, arch: 5, lamps: 0, fine: false },
  district: { circle: 32, rows: 4, bays: 12, arch: 8, lamps: 0, fine: false },
  street: { circle: 54, rows: 9, bays: 32, arch: 12, lamps: 7, fine: true },
  closeup: { circle: 76, rows: 14, bays: 44, arch: 16, lamps: 12, fine: true },
};

const oval = (rx, rz, y, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = (-2 * Math.PI * i) / n;
    return [rx * Math.cos(a), y, rz * Math.sin(a)];
  });

function ringStrip(out, slot, outer, inner, color, tint = color) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    quad4(out, slot, outer[i], outer[j], inner[j], inner[i], i % 9 > 5 ? tint : color);
  }
}

function field(out, options) {
  const n = options.circle;
  fan(out, 'paving', oval(123, 75.5, 0, n), paving);
  fan(out, 'pitch', oval(108, 58.6, 0.46, n), track);
  fan(out, 'pitch', oval(94.2, 44.25, 0.53, n), grass);
  if (options.fine) {
    for (let lane = 1; lane <= 4; lane++) {
      const rx = 94.5 + lane * 2.0;
      const rz = 44.55 + lane * 2.0;
      ringStrip(
        out,
        'pitch',
        oval(rx + 0.08, rz + 0.08, 0.475, n),
        oval(rx, rz, 0.475, n),
        fieldLine,
      );
    }
    for (let i = 0; i < 12; i++) {
      const x = -54.5 + (109 * i) / 12;
      abox(
        out,
        'pitch',
        [x, 0.532, -34.5],
        [x + 109 / 12 + 0.015, 0.541, 34.5],
        i % 2 ? grass : cut,
      );
    }
  }
  for (const x of [-54.5, 0, 54.5]) {
    abox(out, 'pitch', [x - 0.065, 0.54, -34.5], [x + 0.065, 0.555, 34.5], fieldLine);
  }
  for (const z of [-34.5, 34.5]) {
    abox(out, 'pitch', [-54.51, 0.54, z - 0.065], [54.51, 0.555, z + 0.065], fieldLine);
  }
}

function stands(out, options) {
  const n = options.circle;
  for (let row = 0; row < options.rows; row++) {
    const a = row / options.rows;
    const b = (row + 1) / options.rows;
    const y = 0.88 + 8.36 * b;
    const inner = oval(108 + 12.45 * a, 58.8 + 14.1 * a, options.rows === 1 ? 0.88 : y, n);
    const outer = oval(108 + 12.45 * b, 58.8 + 14.1 * b, y, n);
    ringStrip(out, 'seat', outer, inner, row % 3 === 0 ? pale : blue, row % 2 ? blue : pale);
    if (options.rows > 1) {
      const prev = oval(108 + 12.45 * a, 58.8 + 14.1 * a, 0.88 + 8.36 * a, n);
      loft(out, 'paving', [inner, prev], paving, { cap: false });
    }
  }
  loft(out, 'wall', [oval(120.4, 72.87, 0, n), oval(120.52, 72.98, 9.33, n)], wall, { cap: false });
  loft(out, 'wall', [oval(121.11, 73.35, 8.85, n), oval(121.11, 73.35, 9.5, n)], edge, {
    cap: false,
  });
  if (options.bays) {
    const ring = oval(120.64, 73.03, 1, options.bays);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const F = wallFace([a[0], a[2]], [b[0], b[2]]);
      opening(out, F, F.length / 2, 1.76, Math.min(3.3, F.length * 0.33), 4.2, {
        head: options.fine ? 'round' : 'flat',
        glassSlot: 'glass',
        frameSlot: 'wall',
        glass,
        frame: edge,
        frameWidth: options.fine ? 0.15 : 0,
        frameDepth: 0.14,
        d: 0.037,
      });
    }
  }
}

function triumph(out, options) {
  const F = facade([0, 87.75], [1, 0]);
  for (const x of [-14.12, 14.12]) {
    fbox(out, 'wall', F, x - 8.02, x + 8.02, 0, 10.63, -4.4, 0.03, wall);
    fbox(out, 'wall', F, x - 8.45, x + 8.45, 10.57, 11.48, -4.55, 0.45, edge);
    fbox(out, 'wall', F, x - 8.02, x + 8.02, 11.45, 13.08, -4.4, 0.03, wall);
  }
  const arc = roundArch(6.03, options.arch);
  for (let i = 0; i < arc.length - 1; i++) {
    const [a, h] = arc[i];
    const [b, k] = arc[i + 1];
    const lo = 6.13 + h;
    const hi = 6.13 + k;
    quad4(out, 'wall', F.P(a, lo), F.P(b, hi), F.P(b, 13.1), F.P(a, 13.1), wall);
    quad4(
      out,
      'wall',
      F.P(b, hi, -4.32),
      F.P(a, lo, -4.32),
      F.P(a, 13.1, -4.32),
      F.P(b, 13.1, -4.32),
      wall,
    );
    quad4(out, 'wall', F.P(a, lo, -4.32), F.P(b, hi, -4.32), F.P(b, hi), F.P(a, lo), edge);
    quad4(
      out,
      'wall',
      F.P(a, lo, 0.09),
      F.P(b, hi, 0.09),
      F.P(b * 1.125, 6.13 + k * 1.115, 0.09),
      F.P(a * 1.125, 6.13 + h * 1.115, 0.09),
      edge,
    );
  }
  fbox(out, 'wall', F, -22.5, 22.5, 12.99, 14.42, -4.53, 0.54, edge);
  fbox(out, 'wall', F, -12.5, 12.5, 14.37, 16.85, -4.05, 0.22, wall);
  fbox(out, 'wall', F, -12.86, 12.86, 16.79, 17.31, -4.47, 0.6, edge);
  for (const x of [-18.6, -8.32, 8.32, 18.6]) {
    fbox(out, 'wall', F, x - 0.68, x + 0.68, 0.0, 10.67, -0.05, 0.55, edge);
    if (options.fine) fbox(out, 'wall', F, x - 0.85, x + 0.85, 9.9, 10.6, 0.04, 0.8, edge);
  }
}

function pavilion(out, options) {
  abox(out, 'wall', [-23.9, 4.14, 56.5], [23.9, 17.35, 70.1], wall);
  abox(out, 'wall', [-24.54, 17.28, 55.91], [24.54, 18.01, 70.71], edge);
  abox(out, 'wall', [-10.5, 17.79, 57.9], [10.5, 19.1, 68.9], wall);
  const F = facade([24.0, 56.5], [-1, 0]);
  const n = options.fine ? 9 : 5;
  for (let i = 0; i < n; i++) {
    const u = (47.85 * (i + 0.51)) / n;
    opening(out, F, u, 9.05, i === Math.floor(n / 2) ? 3.72 : 2.66, 4.81, {
      head: options.fine ? 'round' : 'flat',
      glassSlot: 'glass',
      frameSlot: 'wall',
      glass,
      frame: edge,
      frameWidth: options.fine ? 0.24 : 0,
      frameDepth: 0.14,
    });
  }
  fbox(out, 'wall', F, 3.5, 44.35, 7.26, 8.02, -0.11, 1.17, edge);
  fbox(out, 'frame', F, 8.37, 39.32, 9.29, 9.44, 0.85, 0.98, metal);
  for (const u of [11.88, 18.21, 29.64, 35.98]) {
    fbox(out, 'wall', F, u - 0.51, u + 0.51, 8.06, 16.94, 0.004, 0.63, edge);
  }
}

function floodlighting(out, options) {
  for (const x of [-96.9, 96.9])
    for (const z of [-66.8, 66.8]) {
      abox(out, 'paving', [x - 0.76, 0, z - 0.78], [x + 0.76, 0.57, z + 0.78], paving);
      beam(out, 'frame', [x, 0, z], [x, 33.36, z], 0.67, 0.71, metal);
      abox(out, 'frame', [x - 3.43, 31.68, z - 0.57], [x + 3.43, 34, z + 0.57], metal);
      for (let i = 0; i < options.lamps; i++) {
        const u = x - 3.15 + (6.3 * i) / options.lamps;
        abox(out, 'glass', [u, 32.2, z + 0.56], [u + 0.38, 33.55, z + 0.69], pale);
      }
    }
}

function build(out, options) {
  field(out, options);
  stands(out, options);
  triumph(out, options);
  pavilion(out, options);
  floodlighting(out, options);
}

export const buildSkyline = outward((out) => build(out, levels.skyline));
export const buildDistrict = outward((out) => build(out, levels.district));
export const buildStreet = outward((out) => build(out, levels.street));
export const buildCloseup = outward((out) => build(out, levels.closeup));
