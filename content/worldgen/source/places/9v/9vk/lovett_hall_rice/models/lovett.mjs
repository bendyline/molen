/** Lovett Hall's pink brick wings, cloisters and axial Sallyport. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', metallic: 0, roughness: 0.86 },
  trim: { slot: 'trim', graph: 'stone_marble', metallic: 0, roughness: 0.83 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'tile_ceramic', metallic: 0, roughness: 0.81 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.04, roughness: 0.51 },
  ceiling: { slot: 'trim', graph: 'stone_sandstone', metallic: 0, roughness: 0.88 },
};

const rose = rgb('a87969');
const darkRose = rgb('8f665b');
const pale = rgb('c9bda9');
const limestone = rgb('bcb19f');
const base = rgb('a79487');
const roofTile = rgb('a07863');
const glazing = rgb('677471');
const shadow = rgb('6a635a');

function arch(
  out,
  detail,
  { center, spring, radius, rise, top, z, sign, depth = 0.4, width = 0.32, backing = false },
) {
  const pt = (x, y, d) => [x, y, z + sign * d];
  const step = (i, inset) => {
    const t = (Math.PI * i) / detail.arc;
    return [center - (radius - inset) * Math.cos(t), spring + (rise - inset * 0.78) * Math.sin(t)];
  };
  const emit = (slot, points, color) => {
    const p = sign === 1 ? points : [...points].reverse();
    quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  };
  for (let i = 0; i < detail.arc; i++) {
    const a = step(i, 0);
    const b = step(i + 1, 0);
    const c = step(i, width);
    const d = step(i + 1, width);
    emit('brick', [pt(a[0], a[1], 0), pt(b[0], b[1], 0), pt(b[0], top, 0), pt(a[0], top, 0)], rose);
    emit(
      'trim',
      [pt(c[0], c[1], 0.14), pt(d[0], d[1], 0.14), pt(b[0], b[1], 0.13), pt(a[0], a[1], 0.13)],
      i % 2 === 0 ? pale : limestone,
    );
    if (detail.arc > 3)
      emit(
        'ceiling',
        [
          pt(c[0], c[1], -depth),
          pt(d[0], d[1], -depth),
          pt(d[0], d[1], 0.14),
          pt(c[0], c[1], 0.14),
        ],
        shadow,
      );
    if (backing)
      emit(
        'glazing',
        [
          pt(c[0], spring - 1.3, -depth),
          pt(d[0], spring - 1.3, -depth),
          pt(d[0], d[1], -depth),
          pt(c[0], c[1], -depth),
        ],
        glazing,
      );
  }
}

const zBox = (out, slot, x0, x1, y0, y1, z, depth, color) =>
  box(out, slot, [x0, y0, z - depth], [x1, y1, z + depth], color);
const ring = (x0, x1, y, z0, z1) => [
  [x0, y, z0],
  [x0, y, z1],
  [x1, y, z1],
  [x1, y, z0],
];

function wing(out, detail, side) {
  const [x0, x1] = side > 0 ? [4.4, 45.72] : [-45.72, -4.4];
  box(out, 'base', [x0, 0, -7.62], [x1, 0.45, 7.62], base);
  box(out, 'brick', [x0, 0.38, -7.5], [x1, 5.97, 4.15], rose);
  box(out, 'brick', [x0, 6, -7.52], [x1, 13.15, 7.55], rose);
  box(out, 'trim', [x0 - 0.08, 5.95, -7.68], [x1 + 0.08, 6.32, 7.75], pale);
  box(out, 'trim', [x0 - 0.12, 12.76, -7.8], [x1 + 0.12, 13.25, 7.83], pale);
  loft(
    out,
    'roof',
    [ring(x0 - 0.15, x1 + 0.15, 13.18, -7.81, 7.79), ring(x0 + 5.6, x1 - 4.1, 15.51, -0.7, 0.8)],
    roofTile,
  );
  const w = (x1 - x0) / 8;
  for (let i = 0; i < 8; i++) {
    const x = x0 + (i + 0.5) * w;
    arch(out, detail, {
      center: x,
      spring: 3.62,
      radius: w * 0.46,
      rise: 1.88,
      top: 6.05,
      z: 7.58,
      sign: 1,
      depth: 1.03,
    });
    zBox(out, 'brick', x - w * 0.55, x - w * 0.45, 0.36, 5.51, 7.12, 0.59, rose);
    if (detail.arc > 3) zBox(out, 'base', x - w * 0.57, x - w * 0.43, 0.35, 0.93, 7.14, 0.63, base);
    for (const z of [-7.58, 7.63]) {
      const sign = Math.sign(z);
      if (detail.arc > 3)
        arch(out, detail, {
          center: x,
          spring: 10.03,
          radius: 1.08,
          rise: 1.08,
          top: 11.39,
          z,
          sign,
          depth: 0.05,
          width: 0.14,
          backing: true,
        });
      if (detail.arc === 3) {
        const p = [
          [x - 1, 7.49, z + sign * 0.16],
          [x + 1, 7.49, z + sign * 0.16],
          [x + 1, 10.7, z + sign * 0.16],
          [x - 1, 10.7, z + sign * 0.16],
        ];
        if (sign < 0) p.reverse();
        quad(out, 'glazing', p, [0, 0, sign], glazing);
        continue;
      }
      zBox(out, 'glazing', x - 0.93, x + 0.93, 7.47, 10.04, z, 0.08, glazing);
      zBox(out, 'trim', x - 1.16, x + 1.16, 7.29, 7.52, z, 0.17, pale);
      if (detail.arc > 6) {
        zBox(out, 'trim', x - 0.04, x + 0.04, 7.49, 10.03, z + sign * 0.1, 0.07, pale);
        zBox(out, 'trim', x - 0.95, x + 0.95, 9.18, 9.26, z + sign * 0.1, 0.07, pale);
      }
    }
    if (detail.arc > 6) {
      zBox(out, 'trim', x - 1.72, x + 1.72, 11.8, 12.1, 7.59, 0.11, pale);
      zBox(out, 'glazing', x - 1.63, x + 1.63, 1.32, 3.2, -7.56, 0.1, glazing);
    }
  }
  zBox(out, 'brick', x1 - 0.31, x1, 0.4, 5.5, 7.06, 0.64, rose);
}

function sallyport(out, detail) {
  for (const side of [-1, 1]) {
    const x = side * 4.13;
    const z = side * 7.65;
    box(out, 'brick', [x - 1.02, 0.35, -8.25], [x + 1.02, 15.09, 8.25], rose);
    zBox(out, 'base', x - 1.05, x + 1.05, 0, 1.08, 0, 8.34, base);
    arch(out, detail, {
      center: 0,
      spring: side > 0 ? 7.15 : 6.68,
      radius: 3.7,
      rise: 3.24,
      top: 12.09,
      z,
      sign: side,
      depth: 7.69,
      width: 0.43,
    });
    zBox(out, 'brick', -4.8, 4.8, 11.97, 15.04, z, 0.63, rose);
    zBox(out, 'trim', -4.67, 4.67, 12.38, 12.78, z + side * 0.65, 0.16, pale);
    for (const x of [-2.05, 0, 2.05]) {
      zBox(out, 'glazing', x - 0.5, x + 0.5, 13.18, 14.26, z + side * 0.64, 0.08, glazing);
      if (detail.arc > 6)
        zBox(out, 'trim', x - 0.65, x + 0.65, 14.27, 14.46, z + side * 0.72, 0.14, pale);
    }
  }
  box(out, 'brick', [-4.82, 11.98, -8.24], [4.82, 15.04, 8.24], rose);
  box(out, 'trim', [-5.06, 14.86, -8.65], [5.06, 15.59, 8.65], pale);
  loft(
    out,
    'roof',
    [ring(-5.07, 5.07, 15.56, -8.65, 8.65), ring(-0.84, 0.84, 17.7, -3.9, 3.9)],
    roofTile,
  );
  for (const x of [-4.02, 4.02])
    for (const z of [-7.75, 7.75]) {
      zBox(out, 'trim', x - 0.72, x + 0.72, 15, 16.89, z, 0.72, limestone);
      zBox(out, 'trim', x - 0.82, x + 0.82, 16.67, 17.02, z, 0.82, pale);
      if (detail.arc > 6)
        for (let i = 0; i < 11; i++) {
          const y = 1.15 + 0.94 * i;
          zBox(
            out,
            'trim',
            x - 0.51,
            x + 0.51,
            y,
            y + 0.19,
            z + Math.sign(z) * 0.57,
            0.25,
            i % 2 === 0 ? pale : darkRose,
          );
        }
    }
}

function build(out, detail) {
  wing(out, detail, -1);
  wing(out, detail, 1);
  sallyport(out, detail);
}

export const buildSkyline = (out) => build(out, { arc: 3 });
export const buildDistrict = (out) => build(out, { arc: 5 });
export const buildStreet = (out) => build(out, { arc: 8 });
export const buildCloseup = (out) => build(out, { arc: 13 });
