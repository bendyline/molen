import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  clay: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.51 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
};
const render = (s) => rgb(s);
function sculpt(out, slot, x, z, sections, tint) {
  loft(
    out,
    slot,
    sections.map(([y, w, d, c = 0.56]) => chamferedRectangle(x, y, z, w, d, c)),
    tint,
  );
}
function stairs(out, x, z, width, rise, run, count, tint) {
  for (let i = 0; i < count; i++) {
    const t = i / count;
    B(out, 'stone', x, -0.15, z + t * run, width, rise * (1 - t) + 0.15, run / count + 0.3, tint);
  }
}

const cream = render('c4a986');
const rib = render('c6aa84');
const warm = render('a57f58');
const shadow = render('4f6466');
const upper = render('806d57');
const sand = render('bdaf93');
const frames = ['526d70', '587574', '617775'].map(render);

function pointedPortal(out, x, y, z, width, height, color) {
  const pts = [
    [x - width / 2, y, z],
    [x + width / 2, y, z],
    [x + width / 2, y + height * 0.62, z],
    [x + width * 0.27, y + height * 0.82, z],
    [x, y + height, z],
    [x - width * 0.27, y + height * 0.82, z],
    [x - width / 2, y + height * 0.62, z],
  ];
  out.addConvexPolygon('metal', 'palette:#ffffff', pts, [0, 0, 1], (p) => [p[0], p[1]], color);
}

function elevation(out, detail) {
  const facadeCount = detail === 2 ? 19 : detail ? 13 : 7;
  for (let i = 0; i < facadeCount; i++) {
    const t = i / (facadeCount - 1) - 0.5;
    const x = t * 29.9;
    const crown = 71.3 + (Math.abs(t) > 0.4 ? 3.11 : 0);
    for (const side of [-1, 1]) {
      beam(
        out,
        'trim',
        [x, 10.98, side * 12.81],
        [t * 28.25, crown, side * 11.64],
        1.11,
        0.87,
        rib,
      );
      if (detail) {
        const lines = detail === 2 ? 17 : 8;
        const z = side * 11.6;
        for (let j = 0; j < lines; j++) {
          const y = 14.5 + j * (52 / lines);
          if (i < facadeCount - 1)
            B(
              out,
              'metal',
              x + 0.53,
              y,
              z,
              29.9 / (facadeCount - 1) - 0.65,
              0.19,
              0.09,
              frames[(j + i) % 3],
            );
        }
      }
    }
  }
  const flankCount = detail === 2 ? 13 : detail ? 9 : 5;
  for (let i = 0; i < flankCount; i++) {
    const t = i / (flankCount - 1) - 0.5;
    for (const side of [-1, 1]) {
      beam(
        out,
        'trim',
        [side * 15.52, 11, t * 22.9],
        [side * 14.83, 69.54, t * 22.12],
        0.85,
        1.02,
        warm,
      );
    }
  }
}

function emit(out, detail) {
  sculpt(
    out,
    'stone',
    0,
    0,
    [
      [-0.26, 83.6, 49.7, 3.62],
      [0.46, 83.4, 49.67, 3.62],
    ],
    sand,
  );
  sculpt(
    out,
    'clay',
    0,
    -0.82,
    [
      [11, 31.15, 24.24, 1.4],
      [68.8, 29.19, 23.0, 1.22],
      [73.3, 27.7, 22.22, 1.3],
    ],
    warm,
  );
  sculpt(
    out,
    'metal',
    0,
    0,
    [
      [11.2, 28.86, 25.19, 0.45],
      [69.72, 27.4, 23.27, 0.45],
    ],
    shadow,
  );
  for (const side of [-1, 1]) {
    sculpt(
      out,
      'metal',
      side * 13.5,
      0,
      [
        [11.8, 4.39, 22.18],
        [69.54, 2.77, 21.7],
      ],
      shadow,
    );
    sculpt(
      out,
      'trim',
      side * 12.32,
      0,
      [
        [65.9, 4.81, 22.31],
        [73.7, 4.2, 21.5],
        [80, 1.13, 9.67, 0.38],
      ],
      cream,
    );
    sculpt(
      out,
      'clay',
      side * 25.06,
      -2.05,
      [
        [0.4, 25.74, 35, 1.62],
        [7.31, 25.36, 34.6, 1.62],
        [13.27, 18.61, 29.8, 1.06],
      ],
      cream,
    );
    B(out, 'roof', side * 26.1, 7.09, -12.2, 25.96, 0.5, 13.23, upper);
    B(out, 'metal', side * 27.2, 1.21, 15.18, 23.65, 5.36, 0.3, shadow);
    const columns = detail === 2 ? 9 : detail ? 6 : 3;
    for (let i = 0; i < columns; i++) {
      const x = 19.14 + (17.22 * i) / (columns - 1);
      B(out, 'trim', side * x, 0.42, 15.72, 0.67, 6.89, 1.4, rib);
      if (detail) B(out, 'clay', side * x, 8.17, 10.77, 0.53, 4.94, 0.65, warm);
    }
  }
  B(out, 'roof', 0, 73.09, 0, 23.0, 0.66, 21.45, upper);
  sculpt(
    out,
    'clay',
    0,
    6.22,
    [
      [0.37, 35.59, 24.02, 1.03],
      [11.11, 30.85, 23.27, 1.0],
      [14.33, 26.68, 16.84, 0.83],
    ],
    cream,
  );
  B(out, 'trim', 0, 0.76, 17.86, 14.12, 11.05, 0.76, cream);
  pointedPortal(out, 0, 0.83, 18.3, 13.52, 10.82, upper);
  pointedPortal(out, 0, 0.92, 18.38, 10.94, 9.27, shadow);
  B(out, 'trim', 0, -0.2, 20.13, 28.33, 1.05, 8.11, sand);
  stairs(out, 0, 23.94, 17.1, 0.85, 3.93, detail === 2 ? 8 : detail ? 5 : 3, sand);
  B(out, 'trim', 0, 5.71, -17.48, 29.55, 0.52, 4.1, cream);
  B(out, 'clay', 0, 0.41, -13.88, 29.11, 5.6, 8.7, warm);
  for (const x of [-5.03, 5.03]) B(out, 'trim', x, 0.82, 19.83, 0.41, 5.16, 0.43, rib);
  elevation(out, detail);
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
