import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  body: { graph: 'plaster_lime', slot: 'wall', roughness: 0.91, metallic: 0 },
  limestone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.88, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.92, metallic: 0 },
  stone: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  joinery: { graph: 'metal_painted', slot: 'trim', roughness: 0.69, metallic: 0.21 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.43, metallic: 0.12 },
};
const cream = [0.93, 0.89, 0.78];
const light = [0.98, 0.93, 0.82];
const raised = [0.84, 0.79, 0.68];
const clay = [0.65, 0.32, 0.23];
const stone = [0.69, 0.64, 0.52];
const glass = [0.26, 0.33, 0.31];
const frame = [0.34, 0.35, 0.29];
const footing = -3.8;
const porticoFront = 14.66;
const frontPavilions = [
  [-37.01, -19.12, -14.16, 7.88],
  [17.74, 37.01, -14.51, 7.78],
];
const centralHall = [-19.12, 17.74, -10.68, 4.43];
const entranceHall = [-11.48, 9.95, 4.4, porticoFront];

function tier(out, left, right, back, front, y, top, slope, rim) {
  const ring = (x0, x1, z0, z1, level) => [
    [x0, level, z1],
    [x1, level, z1],
    [x1, level, z0],
    [x0, level, z0],
  ];
  loft(
    out,
    'roof',
    [
      ring(left - rim, right + rim, back - rim, front + rim, y),
      ring(left + slope, right - slope, (front + back) / 2 - 0.42, (front + back) / 2 + 0.42, top),
    ],
    clay,
  );
}

function arch(out, x, bottom, front, width, shoulder, rise, steps, surround) {
  const r = width / 2;
  const z = front + 0.041;
  const deck = [
    [x - r, bottom, z],
    [x + r, bottom, z],
    [x + r, bottom + shoulder, z],
    [x - r, bottom + shoulder, z],
  ];
  quad(out, 'glass', deck, [0, 0, 1], glass);
  const a = (i, extra, depth) => {
    const angle = (i * Math.PI) / steps;
    return [
      x + (r + extra) * Math.cos(angle),
      bottom + shoulder + (rise + extra) * Math.sin(angle),
      depth,
    ];
  };
  for (let i = 0; i < steps; i++) {
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      [[x, bottom + shoulder, z], a(i, 0, z), a(i + 1, 0, z)],
      [0, 0, 1],
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      glass,
    );
    if (surround) {
      const d = z + 0.05;
      quad(
        out,
        'limestone',
        [a(i, 0, d), a(i, 0.19, d), a(i + 1, 0.19, d), a(i + 1, 0, d)],
        [0, 0, 1],
        light,
      );
    }
  }
  if (surround) {
    box(
      out,
      'limestone',
      [x - r - 0.22, bottom - 0.17, z - 0.06],
      [x + r + 0.22, bottom, z + 0.15],
      light,
    );
    box(
      out,
      'joinery',
      [x - 0.042, bottom, z],
      [x + 0.042, bottom + shoulder + rise - 0.05, z + 0.045],
      frame,
    );
    box(
      out,
      'joinery',
      [x - r + 0.015, bottom + shoulder - 0.04, z],
      [x + r - 0.015, bottom + shoulder + 0.045, z + 0.045],
      frame,
    );
  }
}

function mass(out, left, right, back, front, y, top, overhang) {
  box(out, 'stone', [left, footing, back], [right, 0.51, front], stone);
  box(out, 'body', [left, 0.51, back], [right, y, front], cream);
  box(
    out,
    'limestone',
    [left - overhang, y - 0.39, back - overhang],
    [right + overhang, y, front + overhang],
    light,
  );
  tier(out, left, right, back, front, y, top, 3.4, overhang);
}

function cityHall(out, detail) {
  // The central projection is the entrance on the fountain side of the retained outline.
  for (const pavilion of frontPavilions) mass(out, ...pavilion, 13.72, 17.75, 0.25);
  mass(out, ...centralHall, 12.64, 15.73, 0.24);
  mass(out, ...entranceHall, 11.06, 13.07, 0.19);
  // The center stair bridges the change between the retained plaza and the raised entrance.
  box(out, 'stone', [-8.15, -1.18, porticoFront], [8.15, 0.35, 16.06], stone);
  const treadCount = detail === 0 ? 3 : 6;
  for (let i = 0; i < treadCount; i++) {
    const fraction = i / (treadCount - 1);
    box(out, 'stone', [-7.92, -1.18, 16.05], [7.92, -0.19 + 0.53 * fraction, 17.02 - 0.95 * fraction], stone);
  }
  box(out, 'limestone', [-7.91, 0.35, porticoFront], [7.91, 0.69, 15.76], raised);
  box(out, 'body', [-6.32, 0.69, porticoFront], [6.32, 7.35, 15.16], cream);
  box(out, 'limestone', [-7.63, 6.3, 14.98], [7.63, 7.6, 16.08], light);
  box(out, 'limestone', [-5.82, 7.6, 14.98], [5.82, 8.73, 15.78], light);
  box(out, 'joinery', [-3.23, 7.94, 15.78], [3.23, 8.31, 15.88], [0.53, 0.44, 0.31]);
  const count = [5, 7, 9, 10][detail];
  arch(out, 0, 0.69, 15.16, 4.8, 3.49, 1.05, count, detail > 0);
  for (const x of [-6.28, -3.91, 3.91, 6.28]) {
    box(out, 'limestone', [x - 0.34, 0.69, 15.29], [x + 0.34, 6.3, 15.81], light);
    if (detail > 0) {
      for (const y of [0.7, 5.91]) {
        box(out, 'limestone', [x - 0.46, y, 15.21], [x + 0.46, y + 0.23, 15.89], raised);
      }
    }
  }

  for (const [front, xs] of [
    [frontPavilions[0][3], [-33.61, -28.3, -22.99]],
    [frontPavilions[1][3], [22.99, 28.3, 33.61]],
    [centralHall[3], [-16.18, -12.97, 11.72, 15.27]],
  ]) {
    for (const x of xs) {
      if (Math.abs(x) > 8) arch(out, x, 1.21, front, 2.1, 2.85, 0.69, count, detail >= 2);
      arch(out, x, 5.32, front, 2.32, 1.85, 0.54, count, detail >= 2);
      if (detail > 0 || Math.abs(x) > 18) {
        arch(out, x, 9.33, front, 1.93, 1.9, 0.37, count, detail >= 2);
      }
      if (detail > 0) {
        box(
          out,
          'limestone',
          [x - 1.47, 8.17, front - 0.06],
          [x + 1.47, 8.35, front + 0.12],
          raised,
        );
      }
    }
  }
  for (const x of [-9.45, 8.45]) {
    arch(out, x, 1.21, porticoFront, 1.7, 2.52, 0.54, count, detail > 0);
    arch(out, x, 5.32, porticoFront, 1.7, 1.54, 0.48, count, detail > 0);
  }
  if (detail > 0) {
    for (const [left, right, back, front] of [...frontPavilions, centralHall]) {
      for (const y of [4.77, 8.65, 12.3]) {
        box(out, 'limestone', [left, y, front - 0.04], [right, y + 0.16, front + 0.1], light);
        box(out, 'limestone', [left, y, back - 0.08], [right, y + 0.16, back + 0.04], light);
      }
      if (detail === 3) {
        for (let x = left + 3.1; x < right - 1.4; x += 4.2) {
          for (const y of [2.02, 5.81, 9.55]) {
            box(
              out,
              'glass',
              [x - 0.78, y, back - 0.033],
              [x + 0.78, y + 1.72, back + 0.02],
              glass,
            );
          }
        }
      }
    }
  }
}

export const buildSkyline = (out) => cityHall(out, 0);
export const buildDistrict = (out) => cityHall(out, 1);
export const buildStreet = (out) => cityHall(out, 2);
export const buildMaster = (out) => cityHall(out, 3);
