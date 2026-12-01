/** Williams Tower with projecting vertical bays, stacked shaft and revolving-beacon crown. */
import {
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', metallic: 0, roughness: 0.83 },
  mullion: { slot: 'trim', graph: 'metal_painted', metallic: 0.31, roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.26, roughness: 0.32 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.32, roughness: 0.65 },
};

const granite = rgb('a5968b');
const mullion = rgb('667b85');
const steel = rgb('aaaead');
const light = rgb('a0acb0');
const blueGrey = ['7b8e9a', '7f949d', '8799a3', '8799a1'].map(rgb);
const channelGlass = rgb('516d79');
const recess = rgb('405864');

function wallFrame(side, u, y, depth) {
  if (side === 0) return [u, y, depth];
  if (side === 1) return [depth, y, -u];
  if (side === 2) return [-u, y, -depth];
  return [-depth, y, u];
}

function line(out, side, slot, [u0, u1], [y0, y1], depth, trim, color) {
  const points = [
    wallFrame(side, u0, y0, depth + trim),
    wallFrame(side, u1, y0, depth + trim),
    wallFrame(side, u1, y1, depth + trim),
    wallFrame(side, u0, y1, depth + trim),
  ];
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function facing(out, section, detail) {
  const { lo, hi, width, depth } = section;
  loft(
    out,
    'glass',
    [
      chamferedRectangle(0, lo, 0, width * 2, depth * 2, 1.3),
      chamferedRectangle(0, hi, 0, width * 2, depth * 2, 1.3),
    ],
    blueGrey[0],
  );
  for (let side = 0; side < 4; side++) {
    const w = side % 2 === 0 ? width : depth;
    const d = side % 2 === 0 ? depth : width;
    for (const s of [-1, 1]) {
      const u = s * w * 0.27;
      const a = wallFrame(side, u - 2.47, lo, d - 0.09);
      const b = wallFrame(side, u + 2.47, hi, d + 1.21);
      box(
        out,
        'glass',
        a.map((v, i) => Math.min(v, b[i])),
        a.map((v, i) => Math.max(v, b[i])),
        channelGlass,
      );
      const v = s * w * 0.73;
      line(out, side, 'mullion', [v - 0.65, v + 0.65], [lo, hi], d, 0.03, steel);
      if (detail.vertical > 4)
        for (const offset of [-2.28, -0.72, 0.72, 2.28]) {
          line(out, side, 'mullion', [u + offset, u + offset + 0.095], [lo, hi], d, 1.25, steel);
        }
    }
    for (let i = 0; i < detail.vertical; i++) {
      const t = ((i + 1) / (detail.vertical + 1)) * 2 - 1;
      const x = (w - 1.4) * t;
      const grey = blueGrey[i % blueGrey.length];
      line(out, side, 'glass', [x - 0.5, x + 0.5], [lo, hi], d, 0.03, grey);
      if (detail.vertical > 4)
        line(out, side, 'mullion', [x - 0.065, x + 0.065], [lo, hi], d, 0.065, mullion);
    }
    const count = Math.ceil((hi - lo) / detail.floorSpacing);
    for (let i = 1; i < count; i++) {
      const y = lo + ((hi - lo) * i) / count;
      line(out, side, 'mullion', [-w + 1.3, w - 1.3], [y, y + 0.13], d, 0.055, mullion);
      if (detail.vertical > 4)
        for (const v of [-0.27 * w, 0.27 * w])
          line(out, side, 'mullion', [v - 2.46, v + 2.46], [y, y + 0.14], d, 1.24, steel);
    }
  }
}

function lowerEntry(out, detail) {
  box(out, 'stone', [-26.7, 0, -26.04], [26.7, 1.02, 26.02], granite);
  const side = 1;
  const shape = (i, w, h) => {
    const t = (i / detail.arch) * Math.PI;
    return [-Math.cos(t) * w, 18.4 + Math.sin(t) * h];
  };
  const course = (slot, points, color) => {
    const p = points.map(([u, y, d]) => wallFrame(side, u, y, d));
    quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  };
  for (let i = 0; i < detail.arch; i++) {
    const a = shape(i, 6.63, 7.14);
    const b = shape(i + 1, 6.63, 7.14);
    const c = shape(i, 7.88, 8.48);
    const d = shape(i + 1, 7.88, 8.48);
    course(
      'stone',
      [
        [...a, 27.16],
        [...b, 27.16],
        [...d, 27.21],
        [...c, 27.21],
      ],
      granite,
    );
    course(
      'glass',
      [
        [a[0], 18.23, 26.91],
        [b[0], 18.23, 26.91],
        [...b, 26.91],
        [...a, 26.91],
      ],
      recess,
    );
  }
  for (const [a, b] of [
    [-7.9, -6.55],
    [6.55, 7.9],
  ]) {
    const p = wallFrame(side, a, 0.52, 26.8);
    const q = wallFrame(side, b, 18.57, 27.22);
    box(
      out,
      'stone',
      p.map((v, i) => Math.min(v, q[i])),
      p.map((v, i) => Math.max(v, q[i])),
      granite,
    );
  }
  line(out, side, 'glass', [-6.54, 6.54], [0.53, 18.31], 26.8, 0.16, recess);
  if (detail.vertical > 4)
    for (const u of [-4.9, -2.45, 0, 2.45, 4.9])
      line(out, side, 'mullion', [u, u + 0.14], [0.53, 19.8], 26.8, 0.19, mullion);
}

function crown(out, detail) {
  const sections = [
    { lo: 244.3, hi: 249.85, width: 18.1, depth: 18.2 },
    { lo: 249.8, hi: 256.75, width: 14.7, depth: 14.85 },
    { lo: 256.68, hi: 263.31, width: 10.64, depth: 10.72 },
  ];
  for (const part of sections)
    facing(out, part, { ...detail, floorSpacing: 12, vertical: Math.min(detail.vertical, 7) });
  loft(
    out,
    'roof',
    [
      [263.23, 10.62],
      [264.3, 10.43],
      [272.5, 2.42],
    ].map(([y, r]) => chamferedRectangle(0, y, 0, r * 2, r * 2, Math.min(0.83, r * 0.25))),
    light,
  );
  loft(
    out,
    'glass',
    [radialRing(272.47, 1.82, 1.82, 8), radialRing(274.2, 1.53, 1.53, 8)],
    channelGlass,
  );
  loft(out, 'roof', [radialRing(274.17, 1.65, 1.65, 8), radialRing(274.6, 0.55, 0.55, 8)], steel);
}

function build(out, detail) {
  facing(out, { lo: 0.62, hi: 164.2, width: 26.65, depth: 25.85 }, detail);
  facing(out, { lo: 163.79, hi: 244.39, width: 23.23, depth: 22.9 }, detail);
  lowerEntry(out, detail);
  crown(out, detail);
}

export const buildSkyline = (out) => build(out, { vertical: 2, floorSpacing: 58, arch: 3 });
export const buildDistrict = (out) => build(out, { vertical: 6, floorSpacing: 17, arch: 8 });
export const buildStreet = (out) => build(out, { vertical: 12, floorSpacing: 7.8, arch: 12 });
export const buildCloseup = (out) => build(out, { vertical: 27, floorSpacing: 4.02, arch: 16 });
