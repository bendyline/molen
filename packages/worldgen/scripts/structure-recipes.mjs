import { buildFireLookout } from '../../../content/worldgen/source/reusable/infrastructure/e20_fire_lookout_tower/models/fire-lookout-geometry.mjs';
import {
  arch,
  box,
  colors,
  facade,
  framedDeck,
  gable,
  profile,
  quad,
  tube,
  tubePath,
} from './structure-mesh.mjs';

const C = colors;

function roofPlant(out, w, d, y, count = 4) {
  for (let i = 0; i < count; i++) {
    const x = -w * 0.35 + (i % 3) * w * 0.3;
    const z = -d * 0.2 + Math.floor(i / 3) * d * 0.35;
    box(out, 'trim', [x - 3, y, z - 2], [x + 3, y + 3, z + 2], C.steel);
  }
}

function canopy(out, x0, x1, y, z0, z1, color = C.roof) {
  box(out, 'roof', [x0, y, z0], [x1, y + 1.2, z1], color);
  for (const x of [x0 + 2, x1 - 2])
    for (const z of [z0 + 2, z1 - 2]) tube(out, 'trim', [x, 0, z], [x, y, z], 0.35, C.steel);
}

function garageSlope(out, x0, x1, z0, z1, y0, y1, depth, color) {
  const slope = (y1 - y0) / (z1 - z0);
  const length = Math.hypot(1, slope);
  const top = [
    [x0, y0, z0],
    [x1, y0, z0],
    [x1, y1, z1],
    [x0, y1, z1],
  ];
  const bottom = top.map(([x, y, z]) => [x, y - depth, z]);
  quad(out, 'foundation', top, [0, 1 / length, -slope / length], color);
  quad(out, 'foundation', bottom, [0, -1 / length, slope / length], color);
  quad(out, 'foundation', [top[0], top[3], bottom[3], bottom[0]], [-1, 0, 0], color);
  quad(out, 'foundation', [top[1], top[2], bottom[2], bottom[1]], [1, 0, 0], color);
}

function parking(out, w, d, h) {
  const floors = 5;
  const left = -w / 2;
  const right = w / 2;
  const north = -d / 2;
  const south = d / 2;
  const shaft = w * 0.31;
  const outerRamp = right - 1.3;
  const rampNorth = -d * 0.35;
  const rampSouth = d * 0.35;
  const slab = 0.7;
  const pitch = h / floors;

  box(out, 'foundation', [left, 0, north], [right, slab, south], C.concrete);
  for (let floor = 1; floor <= floors; floor++) {
    const y = floor * pitch;
    box(out, 'foundation', [left, y, north], [shaft, y + slab, south], C.concrete);
    box(
      out,
      'foundation',
      [shaft - 0.04, y - 0.04, north + 0.04],
      [right, y + slab - 0.04, rampNorth],
      C.concrete,
    );
    box(
      out,
      'foundation',
      [shaft - 0.04, y - 0.04, rampSouth],
      [right, y + slab - 0.04, south - 0.04],
      C.concrete,
    );
    const parapetTop = y + slab + (floor === floors ? 1.1 : 0.86);
    box(
      out,
      'trim',
      [left + 0.09, y + slab - 0.05, north + 0.08],
      [right - 0.09, parapetTop, north + 0.46],
      C.concrete,
    );
    box(
      out,
      'trim',
      [left + 0.09, y + slab - 0.05, south - 0.46],
      [right - 0.09, parapetTop, south - 0.08],
      C.concrete,
    );
    box(
      out,
      'trim',
      [left + 0.04, y + slab - 0.05, north + 0.5],
      [left + 0.46, parapetTop, south - 0.5],
      C.concrete,
    );
  }
  for (const x of [left + 1.65, 0, shaft - 1.7, right - 0.56]) {
    for (const z of [north + 2.3, south - 2.3]) {
      box(
        out,
        'wall',
        [x - 0.45, slab - 0.07, z - 0.58],
        [x + 0.45, h + slab - 0.07, z + 0.58],
        C.paleStone,
      );
    }
  }
  for (let floor = 0; floor < floors; floor++) {
    const lower = floor * pitch + slab;
    const upper = lower + pitch;
    const northHeight = floor % 2 === 0 ? lower : upper;
    const southHeight = floor % 2 === 0 ? upper : lower;
    garageSlope(
      out,
      shaft + 0.1,
      outerRamp,
      rampNorth,
      rampSouth,
      northHeight,
      southHeight,
      0.51,
      C.road,
    );
    garageSlope(
      out,
      outerRamp - 0.09,
      right - 0.06,
      rampNorth + 0.23,
      rampSouth - 0.23,
      northHeight + 0.74,
      southHeight + 0.74,
      0.78,
      C.concrete,
    );
  }
}

function colonnade(out, width, depth, h, cols = 8) {
  box(out, 'wall', [-width / 2, 0, -depth / 2], [width / 2, h * 0.78, depth / 2], C.stone);
  for (let i = 0; i < cols; i++) {
    const x = -width / 2 + ((i + 0.5) * width) / cols;
    tube(out, 'trim', [x, 0, depth / 2 + 5], [x, h * 0.68, depth / 2 + 5], 0.8, C.paleStone, 8);
  }
  box(
    out,
    'roof',
    [-width / 2 - 3, h * 0.68, -depth / 2 - 2],
    [width / 2 + 3, h * 0.83, depth / 2 + 9],
    C.paleStone,
  );
}

function publicEntry(out, center, z, width, height, bays, tint) {
  const left = center - width / 2;
  const right = center + width / 2;
  const trim = 0.16;
  box(out, 'wall', [left - trim, 0.035, z - 0.06], [right + trim, height + trim, z + 0.22], C.dark);
  for (let bay = 0; bay < bays; bay++) {
    const a = left + (bay * width) / bays;
    const b = left + ((bay + 1) * width) / bays;
    box(out, 'window', [a + 0.055, 0.12, z + 0.19], [b - 0.055, height, z + 0.29], tint);
  }
  for (let bay = 0; bay <= bays; bay++) {
    const x = left + (bay * width) / bays;
    box(out, 'trim', [x - 0.045, 0.055, z + 0.28], [x + 0.045, height, z + 0.34], C.steel);
  }
  box(
    out,
    'trim',
    [left - trim, height + 0.015, z + 0.2],
    [right + trim, height + trim, z + 0.35],
    C.paleStone,
  );
  box(out, 'foundation', [left - 0.36, 0.018, z - 0.01], [right + 0.36, 0.1, z + 0.7], C.stone);
}

function urbanPanel(out, face, left, bottom, right, top, color) {
  const [nx, nz, distance] = face;
  const point = (u, y) => [distance * nx + nz * u, y, distance * nz - nx * u];
  quad(
    out,
    'window',
    [point(left, bottom), point(right, bottom), point(right, top), point(left, top)],
    [nx, 0, nz],
    color,
  );
}

function urbanWindows(out, width, depth, floor, top, rows, bays, sideBays, glass = C.blueGlass) {
  const faces = [
    [[0, 1, depth / 2 + 0.045], width, bays],
    [[0, -1, depth / 2 + 0.045], width, bays],
    [[1, 0, width / 2 + 0.045], depth, sideBays],
    [[-1, 0, width / 2 + 0.045], depth, sideBays],
  ];
  const story = (top - floor) / rows;
  for (const [face, span, columns] of faces) {
    const bay = span / columns;
    const pane = Math.min(2.25, bay * 0.34);
    for (let row = 0; row < rows; row++) {
      const y = floor + (row + 0.48) * story;
      for (let column = 0; column < columns; column++) {
        const u = -span / 2 + (column + 0.5) * bay;
        urbanPanel(out, face, u - pane, y - story * 0.23, u + pane, y + story * 0.23, glass);
      }
    }
  }
}

function urbanPodiumResidence(out, w, d, h) {
  const podium = h * 0.22,
    tw = w * 0.53,
    td = d * 0.6;
  box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, podium, d / 2], C.paleStone);
  box(out, 'wall', [-tw / 2, podium - 0.23, -td / 2], [tw / 2, h, td / 2], C.steel);
  urbanWindows(out, tw, td, podium + 1.15, h - 1.3, 14, 7, 4);
  for (const center of [-26, -12, 12, 26])
    urbanPanel(out, [0, 1, d / 2 + 0.045], center - 5.6, 0.72, center + 5.6, 4.95, C.glass);
  urbanWindows(out, w, d, 6.4, podium - 1.2, 2, 7, 4, C.glass);
  box(out, 'roof', [-8, 5.1, d / 2 - 0.17], [8, 5.51, d / 2 + 2.9], C.roof);
  urbanPanel(out, [0, 1, d / 2 + 0.051], -5.4, 0.22, 5.4, 4.58, C.dark);
}

function urbanCornerApartments(out, w, d, h) {
  box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h, d / 2], C.brick);
  urbanWindows(out, w, d, 4.45, h - 0.65, 6, 9, 6, C.glass);
  urbanPanel(out, [0, 1, d / 2 + 0.045], w / 2 - 8.3, 0.28, w / 2 - 0.45, 3.34, C.dark);
  urbanPanel(out, [1, 0, w / 2 + 0.045], -d / 2 + 0.48, 0.28, -d / 2 + 7.2, 3.34, C.dark);
  urbanPanel(out, [0, 1, d / 2 + 0.085], w / 2 - 5.54, 0.31, w / 2 - 2.45, 2.73, C.blueGlass);
  urbanPanel(out, [0, 1, d / 2 + 0.125], w / 2 - 4.03, 0.32, w / 2 - 3.93, 2.73, C.steel);
  box(
    out,
    'foundation',
    [w / 2 - 8.55, 0.026, d / 2 - 0.09],
    [w / 2 + 1.73, 0.22, d / 2 + 1.9],
    C.stone,
  );
  box(out, 'trim', [w / 2 - 8.3, 3.63, d / 2 - 0.14], [w / 2 + 1.8, 4.1, d / 2 + 1.8], C.paleStone);
  box(
    out,
    'trim',
    [w / 2 - 0.14, 3.65, d / 2 - 7.2],
    [w / 2 + 1.76, 4.08, d / 2 - 0.08],
    C.paleStone,
  );
  for (let floor = 0; floor < 5; floor++) {
    const y = 5.7 + floor * 3.87;
    for (const x of [-22, 1, 23]) {
      box(out, 'trim', [x - 2.95, y, d / 2 - 0.16], [x + 2.95, y + 0.23, d / 2 + 1.73], C.stone);
      urbanPanel(out, [0, 1, d / 2 + 1.67], x - 2.78, y + 0.26, x + 2.78, y + 1.18, C.steel);
    }
  }
}

function urbanHotel(out, w, d, h) {
  box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h, d / 2], C.paleStone);
  urbanWindows(out, w, d, 6.2, h - 1, 9, 10, 5);
  box(out, 'foundation', [-18, 0.025, d / 2 - 0.06], [18, 0.19, d / 2 + 9], C.concrete);
  box(out, 'roof', [-14, 4.5, d / 2 - 0.12], [14, 5.08, d / 2 + 7.2], C.roof);
  for (const x of [-12.5, 12.5])
    box(out, 'trim', [x - 0.27, 0.14, d / 2 + 5.9], [x + 0.27, 4.51, d / 2 + 6.45], C.steel);
  urbanPanel(out, [0, 1, d / 2 + 0.048], -9.85, 0.23, 9.85, 4.19, C.blueGlass);
  urbanPanel(out, [0, 1, d / 2 + 0.078], -2.55, 0.24, 2.55, 2.93, C.dark);
}

function urbanHospital(out, w, d, h) {
  box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h - 2.8, d / 2], C.white);
  box(out, 'wall', [-w / 2 + 4.6, h - 3.13, -d / 2 + 3], [-w / 2 + 17, h, d / 2 - 4], C.paleStone);
  box(
    out,
    'wall',
    [-w / 2 + 3.85, 0.018, d / 2 - 0.3],
    [-w / 2 + 10.85, h - 2.2, d / 2 + 1.63],
    C.stone,
  );
  urbanWindows(out, w, d, 5.4, h - 3.55, 6, 5, 3);
  for (const y of [8, 13.2, 18.4, 23.6, 28.8, 34])
    urbanPanel(out, [0, 1, d / 2 + 1.68], -w / 2 + 5.9, y - 1.43, -w / 2 + 8.76, y + 0.28, C.dark);
  for (const x of [9, 21])
    box(out, 'trim', [x - 0.34, 0, d / 2 + 5.1], [x + 0.34, 4.7, d / 2 + 5.77], C.steel);
  box(out, 'roof', [6, 4.66, d / 2 - 0.19], [24, 5.18, d / 2 + 6.7], C.roof);
  urbanPanel(out, [0, 1, d / 2 + 0.053], 8, 0.24, 22, 4.21, C.blueGlass);
  urbanPanel(out, [0, 1, d / 2 + 0.078], 12.58, 0.26, 17.32, 3.5, C.dark);
}

function urbanLaboratory(out, w, d, h) {
  box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h - 0.11, d / 2], C.concrete);
  urbanWindows(out, w, d, 4.9, h - 2, 6, 10, 5);
  for (const x of [-28, -21, -14, -7, 0, 7, 14, 21, 28])
    box(out, 'trim', [x - 0.23, 4.34, d / 2 - 0.24], [x + 0.23, h - 0.83, d / 2 + 1.18], C.stone);
  box(out, 'roof', [-4.8, 3.92, d / 2 - 0.18], [4.8, 4.28, d / 2 + 1.88], C.roof);
  urbanPanel(out, [0, 1, d / 2 + 0.05], -3.1, 0.23, 3.1, 3.49, C.dark);
  roofPlant(out, w, d, h - 0.15, 7);
}

function urbanStorage(out, w, d, h) {
  box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h, d / 2], C.concrete);
  const z = d / 2;
  for (const x of [-29, -17, -5, 7, 19, 31]) {
    urbanPanel(out, [0, 1, z + 0.055], x - 3.8, 0.28, x + 3.1, 4.35, C.steel);
    for (const y of [1.14, 1.93, 2.72, 3.51])
      urbanPanel(out, [0, 1, z + 0.079], x - 3.72, y, x + 3.02, y + 0.075, C.dark);
  }
  box(out, 'foundation', [-w / 2 - 0.3, 0.015, z - 0.06], [w / 2 + 0.3, 0.22, z + 7.8], C.stone);
  box(out, 'roof', [-w / 2 + 0.3, 4.66, z - 0.13], [w / 2 - 0.3, 5.22, z + 3.9], C.roof);
  for (const x of [-33, -23, -11, 1, 13, 25, 33])
    tube(out, 'trim', [x, 3.24, z - 0.025], [x, 4.69, z + 3.35], 0.11, C.steel, 4);
  for (const y of [8, 14, 20, 26]) {
    for (const left of [-30, -10, 10]) {
      urbanPanel(out, [0, 1, z + 0.064], left, y, left + 17, y + 0.8, C.dark);
      urbanPanel(out, [0, -1, z + 0.064], left, y, left + 17, y + 0.8, C.dark);
    }
  }
}

// Facade details for the original D01 and D04 designs.
function shallowFacadePanel(out, slot, z, left, right, bottom, top, color) {
  const corners = [
    [left, bottom, z],
    [right, bottom, z],
    [right, top, z],
    [left, top, z],
  ];
  if (z < 0) corners.reverse();
  quad(out, slot, corners, [0, 0, Math.sign(z)], color);
}

function curtainwallOfficeSlab(out, w, h, d) {
  box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h, d / 2], C.steel);
  const bays = 13;
  const floors = 14;
  const bay = w / bays;
  const story = h / floors;
  for (const direction of [-1, 1]) {
    const z = direction * (d / 2 + 0.075);
    for (let floor = 0; floor < floors; floor++) {
      const bottom = floor * story + (floor === 0 ? 0.72 : 0.28);
      const top = (floor + 1) * story - 0.23;
      for (let column = 0; column < bays; column++) {
        const left = -w / 2 + column * bay;
        shallowFacadePanel(
          out,
          'window',
          z,
          left + 0.21,
          left + bay - 0.21,
          bottom,
          top,
          C.blueGlass,
        );
      }
    }
  }

  // The end of the service volume also expresses the overrun above the roof.
  box(out, 'trim', [w / 2 - 7.1, 0.045, -4.6], [w / 2 + 0.52, h + 3.35, 4.6], C.concrete);
  roofPlant(out, w, d, h);
}

function brickLoftWall(out, w, h, d) {
  box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h, d / 2], C.brick);
  const floors = 5;
  const bays = 9;
  const story = h / floors;
  for (const direction of [-1, 1]) {
    const wall = direction * (d / 2 + 0.06);
    const glazing = direction * (d / 2 + 0.116);
    for (let floor = 0; floor < floors; floor++) {
      const bottom = floor * story + 0.73;
      const top = bottom + 4.73;
      for (let column = 0; column < bays; column++) {
        const centre = -w / 2 + ((column + 0.5) * w) / bays;
        shallowFacadePanel(out, 'trim', wall, centre - 1.84, centre + 1.84, bottom, top, C.dark);
        shallowFacadePanel(
          out,
          'window',
          glazing,
          centre - 1.71,
          centre - 0.065,
          bottom + 0.13,
          top - 0.13,
          C.glass,
        );
        shallowFacadePanel(
          out,
          'window',
          glazing,
          centre + 0.065,
          centre + 1.71,
          bottom + 0.13,
          top - 0.13,
          C.glass,
        );
      }
    }
  }
}

function railwayShedRoof(out, left, center, right, north, south, eaves, ridge) {
  const slope = (ridge - eaves) / (center - left);
  const length = Math.hypot(1, slope);
  const pitches = [
    [
      [
        [left, eaves, north],
        [left, eaves, south],
        [center, ridge, south],
        [center, ridge, north],
      ],
      [-slope / length, 1 / length, 0],
    ],
    [
      [
        [center, ridge, north],
        [center, ridge, south],
        [right, eaves, south],
        [right, eaves, north],
      ],
      [slope / length, 1 / length, 0],
    ],
  ];
  for (const [outline, normal] of pitches) {
    quad(out, 'roof', outline, normal, C.steel);
    quad(
      out,
      'roof',
      outline.map(([x, y, z]) => [x, y - 0.48, z]),
      normal.map((value) => -value),
      C.dark,
    );
  }
  for (const x of [left, right]) {
    box(
      out,
      'trim',
      [x - 0.23, eaves - 0.62, north + 0.06],
      [x + 0.23, eaves + 0.13, south - 0.06],
      C.steel,
    );
  }
  for (const [z, normal] of [
    [north, [0, 0, -1]],
    [south, [0, 0, 1]],
  ]) {
    for (const [x0, y0, x1, y1] of [
      [left, eaves, center, ridge],
      [center, ridge, right, eaves],
    ]) {
      quad(
        out,
        'trim',
        [
          [x0, y0, z],
          [x1, y1, z],
          [x1, y1 - 0.48, z],
          [x0, y0 - 0.48, z],
        ],
        normal,
        C.steel,
      );
    }
  }
  box(
    out,
    'trim',
    [center - 0.32, ridge - 0.34, north + 0.05],
    [center + 0.32, ridge + 0.22, south - 0.05],
    C.paleStone,
  );
}

function railwayTerminal(out, w, d, h) {
  const west = -w / 2;
  const east = w / 2;
  const north = -d / 2;
  const south = d / 2;
  const eaves = h * 0.53;
  const ridge = h * 0.75;
  const span = w * 0.24;
  const roofNorth = north + 4;
  const roofSouth = south - 4;
  box(out, 'foundation', [west, 0, north], [east, 0.19, south], C.concrete);
  for (const center of [-w * 0.35, -w * 0.107, w * 0.136]) {
    const left = center - span / 2;
    const right = center + span / 2;
    railwayShedRoof(out, left, center, right, roofNorth, roofSouth, eaves, ridge);
    for (const x of [left + 0.88, right - 0.88]) {
      for (const z of [north + 6.4, -d * 0.12, south - 6.4]) {
        box(out, 'wall', [x - 0.56, 0.13, z - 0.51], [x + 0.56, eaves + 0.06, z + 0.51], C.steel);
      }
    }
    box(
      out,
      'foundation',
      [center - span * 0.26, 0.15, north + 0.52],
      [center - span * 0.1, 0.96, south - 0.52],
      C.paleStone,
    );
    box(
      out,
      'foundation',
      [center + span * 0.11, 0.14, north + 0.63],
      [center + span * 0.28, 0.94, south - 0.63],
      C.paleStone,
    );
    box(
      out,
      'foundation',
      [center - 2.25, 0.17, north + 0.06],
      [center + 2.25, 0.28, south - 0.06],
      C.dark,
    );
    for (const rail of [center - 0.76, center + 0.76]) {
      box(
        out,
        'trim',
        [rail - 0.06, 0.25, north + 0.035],
        [rail + 0.06, 0.39, south - 0.035],
        C.steel,
      );
    }
  }
  const concourse = w * 0.263;
  const hallY = h * 0.38;
  const hallNorth = north + 7;
  const hallSouth = south - 0.5;
  box(out, 'wall', [concourse, 0.16, hallNorth], [east, hallY, hallSouth], C.stone);
  box(
    out,
    'roof',
    [concourse - 0.6, hallY - 0.08, hallNorth - 0.57],
    [east + 0.54, hallY + 0.95, hallSouth + 0.56],
    C.steel,
  );
  publicEntry(
    out,
    (concourse + east) / 2,
    hallSouth,
    (east - concourse) * 0.71,
    hallY * 0.68,
    4,
    C.blueGlass,
  );
}

// Exterior details for the original D16, D19 and D20 designs.
function angularBoardingIsland(out, left, right, innerEdge) {
  const ring = [
    [left, innerEdge],
    [left, innerEdge + 8.25],
    [right, innerEdge + 3.15],
    [right, innerEdge],
  ];
  const level = 0.27;
  const points = (y) => ring.map(([x, z]) => [x, y, z]);
  quad(out, 'foundation', points(level), [0, 1, 0], C.paleStone);
  quad(out, 'foundation', points(0.07).reverse(), [0, -1, 0], C.stone);
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i];
    const [nextX, nextZ] = ring[(i + 1) % ring.length];
    const span = Math.hypot(nextX - x, nextZ - z);
    quad(
      out,
      'foundation',
      [
        [x, 0.07, z],
        [nextX, 0.07, nextZ],
        [nextX, level, nextZ],
        [x, level, z],
      ],
      [(z - nextZ) / span, 0, (nextX - x) / span],
      C.stone,
    );
  }
}

function busConcourse(out, width, height, depth) {
  const face = depth / 2;
  const eave = height * 0.58;
  box(out, 'wall', [-width / 2, 0, -face], [width / 2, height * 0.76, face], C.concrete);
  box(out, 'roof', [-width / 2, eave, face - 0.25], [width / 2, eave + 0.6, face + 7.6], C.roof);
  const bayWidth = width / 7;
  for (let i = 0; i <= 7; i++) {
    const x = -width / 2 + 0.35 + ((width - 0.7) * i) / 7;
    box(out, 'trim', [x - 0.21, 0, face + 6.35], [x + 0.21, eave, face + 6.77], C.steel);
    if (i === 7) continue;
    const start = -width / 2 + i * bayWidth;
    angularBoardingIsland(out, start + 0.35, start + bayWidth - 0.35, face + 5.18);
    const door = start + bayWidth * 0.5;
    publicEntry(out, door, face, 4.75, 4.15, 1, C.blueGlass);
  }
}

function modularAirportConcourse(out, width, height, depth) {
  const face = depth / 2;
  const eave = height * 0.39;
  const top = height * 0.55;
  box(out, 'wall', [-width / 2, 0, -face], [width / 2, top, face], C.blueGlass);
  box(
    out,
    'roof',
    [-width / 2 - 0.35, top, -face - 0.35],
    [width / 2 + 0.35, top + 0.78, face + 0.8],
    C.steel,
  );
  for (let i = 0; i < 8; i++) {
    const x = -width / 2 + 14 + i * 16;
    box(out, 'roof', [x - 5.5, eave, face - 0.2], [x + 5.5, eave + 0.62, face + 12], C.roof);
    for (const dx of [-4.65, 4.65])
      box(
        out,
        'trim',
        [x + dx - 0.24, 0, face + 10.65],
        [x + dx + 0.24, eave, face + 11.18],
        C.steel,
      );
    publicEntry(out, x, face, 7.1, 5.2, 1, C.glass);
  }
}

function dataCentreExterior(out, width, height, depth) {
  const face = depth / 2;
  box(out, 'wall', [-width / 2, 0, -face], [width / 2, height, face], C.stone);
  for (const x of [-width * 0.27, 0, width * 0.27]) {
    for (const z of [-0.31, -0.1, 0.1, 0.31]) {
      const centre = z * depth;
      box(out, 'trim', [x - 3.2, height, centre - 3], [x + 3.2, height + 2.8, centre + 3], C.steel);
      box(
        out,
        'roof',
        [x - 3, height + 2.8, centre - 2.8],
        [x + 3, height + 3.08, centre + 2.8],
        C.paleStone,
      );
    }
  }
  for (let x = -width / 2 + 7; x < width / 2; x += 13)
    box(out, 'window', [x - 2, height * 0.66, face], [x + 2, height * 0.72, face + 0.1], C.dark);
  publicEntry(out, 0, face, 5.8, 4.2, 2, C.dark);
}

export function buildUrban(out, code, spec) {
  const id = Number(code.slice(1));
  const [w, h, d] = spec.size;
  switch (id) {
    case 1:
      curtainwallOfficeSlab(out, w, h, d);
      break;
    case 2: {
      let y = 0;
      for (const scale of [1, 0.82, 0.64, 0.46]) {
        const height = h / 4;
        const fascia = scale === 0.46 ? 1.35 : 0.5;
        box(
          out,
          'window',
          [(-w * scale) / 2, y, (-d * scale) / 2],
          [(w * scale) / 2, y + height - fascia + 0.08, (d * scale) / 2],
          C.blueGlass,
        );
        box(
          out,
          'trim',
          [(-w * scale) / 2 - 0.6, y + height - fascia, (-d * scale) / 2 - 0.6],
          [(w * scale) / 2 + 0.6, y + height, (d * scale) / 2 + 0.6],
          C.steel,
        );
        y += height;
      }
      break;
    }
    case 3: {
      const front = d / 2;
      const recess = front - 2.4;
      const left = -2.3;
      const right = 3.3;
      box(out, 'foundation', [-w / 2, 0, -d / 2], [w / 2, h, recess], C.concrete);
      box(out, 'foundation', [-w / 2, 0, recess], [left, h, front], C.concrete);
      box(out, 'foundation', [right, 0, recess], [w / 2, h, front], C.concrete);
      box(out, 'wall', [left, 4.3, recess], [right, h, front], C.concrete);
      box(out, 'foundation', [left, 0, recess], [right, 0.18, front + 1.6], C.steel);
      box(
        out,
        'trim',
        [left + 0.48, 0.18, recess + 0.035],
        [right - 0.48, 3.95, recess + 0.13],
        C.dark,
      );
      for (const x of [-1.5, 0.75]) {
        box(out, 'window', [x, 0.32, recess + 0.14], [x + 1.72, 3.62, recess + 0.22], C.glass);
      }
      for (let x = -w / 2 + 4; x < w / 2; x += 9) {
        box(out, 'wall', [x - 1, 0, front], [x + 1, h, front + 2], C.concrete);
      }
      for (let y = 8; y < h; y += 10) {
        box(out, 'window', [-w / 2 + 3, y, front + 0.1], [w / 2 - 3, y + 3, front + 0.2], C.glass);
      }
      break;
    }
    case 4:
      brickLoftWall(out, w, h, d);
      box(out, 'roof', [-w / 2 - 1, h, -d / 2 - 1], [w / 2 + 1, h + 2, d / 2 + 1], C.roof);
      for (let i = 0; i < 4; i++)
        box(
          out,
          'window',
          [-w / 2 + 5 + i * 12, h + 2, -d / 2 + 5],
          [-w / 2 + 10 + i * 12, h + 6, -d / 2 + 10],
          C.glass,
        );
      break;
    case 5:
      urbanPodiumResidence(out, w, d, h);
      break;
    case 6:
      urbanCornerApartments(out, w, d, h);
      break;
    case 7:
      urbanHotel(out, w, d, h);
      break;
    case 8:
      parking(out, w, d, h);
      break;
    case 9:
      urbanHospital(out, w, d, h);
      break;
    case 10:
      urbanLaboratory(out, w, d, h);
      break;
    case 11: {
      const classroomLeft = -w / 2;
      const classroomRight = w * 0.12;
      const classroomEaves = h * 0.67;
      const front = d / 2;
      const rear = -d / 2;
      box(out, 'wall', [classroomLeft, 0, rear], [classroomRight, classroomEaves, front], C.brick);
      gable(out, classroomLeft, classroomRight, rear, front, classroomEaves, h * 0.2, C.roof);
      for (let x = classroomLeft + w * 0.065; x < classroomRight - 2; x += w * 0.113) {
        for (const y of [h * 0.19, h * 0.42]) {
          box(
            out,
            'window',
            [x - 2.25, y, front - 0.06],
            [x + 2.25, y + 2.35, front + 0.12],
            C.blueGlass,
          );
          box(
            out,
            'window',
            [x - 2.25, y, rear - 0.12],
            [x + 2.25, y + 2.35, rear + 0.06],
            C.blueGlass,
          );
        }
      }
      box(
        out,
        'window',
        [classroomRight - 6.4, 0.18, front - 0.08],
        [classroomRight - 3.5, 3.2, front + 0.16],
        C.glass,
      );
      box(
        out,
        'trim',
        [classroomRight - 7.15, 3.27, front - 0.08],
        [classroomRight - 2.75, 3.58, front + 1.22],
        C.steel,
      );

      const gymLeft = w * 0.15;
      const gymRight = w / 2;
      const gymRear = -d * 0.6;
      const gymFront = -d * 0.1;
      const gymRoof = h * 0.6;
      box(out, 'wall', [gymLeft, 0, gymRear], [gymRight, gymRoof - 0.44, gymFront], C.stone);
      box(out, 'roof', [gymLeft, gymRoof - 0.44, gymRear], [gymRight, gymRoof, gymFront], C.roof);
      for (let x = gymLeft + w * 0.057; x < gymRight - 2; x += w * 0.091) {
        box(
          out,
          'window',
          [x - 1.8, gymRoof - 3.12, gymFront - 0.06],
          [x + 1.8, gymRoof - 1.9, gymFront + 0.12],
          C.blueGlass,
        );
        box(
          out,
          'window',
          [x - 1.8, gymRoof - 3.12, gymRear - 0.12],
          [x + 1.8, gymRoof - 1.9, gymRear + 0.06],
          C.blueGlass,
        );
      }
      box(
        out,
        'window',
        [gymRight - 5.9, 0.18, gymFront - 0.08],
        [gymRight - 2.5, 3.65, gymFront + 0.16],
        C.glass,
      );
      break;
    }
    case 12:
      colonnade(out, w, d, h);
      publicEntry(out, 0, d / 2, 8.2, 4.4, 3, C.blueGlass);
      break;
    case 13:
      for (const [x, scale, c] of [
        [-w * 0.24, 0.43, C.steel],
        [0, 0.6, C.paleStone],
        [w * 0.26, 0.38, C.blueGlass],
      ])
        box(
          out,
          'wall',
          [x - (w * scale) / 2, 0, (-d * scale) / 2],
          [x + (w * scale) / 2, h * (0.6 + scale * 0.3), (d * scale) / 2],
          c,
        );
      canopy(out, -w * 0.2, w * 0.2, 8, d * 0.28, d * 0.7, C.white);
      publicEntry(out, 0, d * 0.3, w * 0.32, 6.9, 5, C.blueGlass);
      break;
    case 14:
      box(out, 'wall', [-w / 2, 0, -d / 2], [w / 2, h * 0.8, d / 2], C.stone);
      for (let i = 0; i < 5; i++)
        box(
          out,
          'roof',
          [-w / 2 + (i * w) / 5, h * 0.8, -d / 2],
          [-w / 2 + ((i + 1) * w) / 5, h * (0.9 + (i % 2) * 0.04), d / 2],
          C.roof,
        );
      canopy(out, -w * 0.2, w * 0.2, 6, d / 2, d / 2 + 12);
      publicEntry(out, 0, d / 2, w * 0.36, 4.8, 8, C.blueGlass);
      break;
    case 15:
      railwayTerminal(out, w, d, h);
      break;
    case 16:
      busConcourse(out, w, h, d);
      break;
    case 17:
      box(out, 'foundation', [-w * 0.56, 0, -d * 0.58], [w * 0.53, 0.075, d * 0.65], C.concrete);
      canopy(out, -w / 2, w / 2, h * 0.8, -d / 2, d / 2, C.roof);
      box(out, 'wall', [w * 0.2, 0.055, -d / 2], [w / 2, h * 0.65, d / 2], C.stone);
      publicEntry(out, w * 0.35, d / 2, w * 0.18, 3.9, 3, C.blueGlass);
      for (const x of [-w * 0.32, -w * 0.1]) {
        box(
          out,
          'foundation',
          [x - 1.45, 0.055, -d * 0.27],
          [x + 1.45, 0.22, d * 0.27],
          C.paleStone,
        );
        for (const z of [-d * 0.2, d * 0.2]) {
          box(out, 'trim', [x - 0.62, 0.2, z - 0.4], [x + 0.62, 1.67, z + 0.4], C.steel);
          box(out, 'trim', [x - 0.705, 1.65, z - 0.46], [x + 0.705, 1.92, z + 0.46], C.paleStone);
          box(out, 'window', [x - 0.37, 1.08, z + 0.365], [x + 0.37, 1.48, z + 0.43], C.dark);
        }
      }
      break;
    case 18:
      urbanStorage(out, w, d, h);
      break;
    case 19:
      modularAirportConcourse(out, w, h, d);
      break;
    case 20:
      dataCentreExterior(out, w, h, d);
      break;
    default:
      throw new Error(`Missing urban recipe ${code}`);
  }
}

// Architectural silhouettes for the six scoped reusable infrastructure assets.
function latticeCorner(span, height, corner, y) {
  const radius = (span / 2) * (1 - (0.68 * y) / height);
  return [corner[0] * radius, y, corner[1] * radius];
}

function connectedLattice(out, height, span) {
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const levels = [height * 0.06, height * 0.34, height * 0.65, height];
  for (const corner of corners) {
    tube(
      out,
      'wall',
      latticeCorner(span, height, corner, 0),
      latticeCorner(span, height, corner, height),
      0.55,
      C.steel,
      6,
    );
  }
  for (let edge = 0; edge < corners.length; edge++) {
    const a = corners[edge];
    const b = corners[(edge + 1) % corners.length];
    for (const [index, y] of levels.entries()) {
      tube(
        out,
        'trim',
        latticeCorner(span, height, a, y),
        latticeCorner(span, height, b, y),
        0.24,
        C.steel,
        4,
      );
      if (index === levels.length - 1) continue;
      const low = index % 2 ? b : a;
      const high = index % 2 ? a : b;
      tube(
        out,
        'trim',
        latticeCorner(span, height, low, y),
        latticeCorner(span, height, high, levels[index + 1]),
        0.23,
        C.steel,
        4,
      );
    }
  }
}

function fencedYard(out, width, depth) {
  box(out, 'foundation', [-width / 2, 0, -depth / 2], [width / 2, 0.4, depth / 2], C.concrete);
  for (let column = 0; column < 7; column++)
    for (let row = 0; row < 4; row++) {
      const x = (column - 3) * width * 0.109;
      const z = (row - 1.5) * depth * 0.183;
      box(
        out,
        'wall',
        [x - width * 0.036, 0.4, z - depth * 0.053],
        [x + width * 0.036, 4.8, z + depth * 0.053],
        C.steel,
      );
    }
  const x = width * 0.47;
  const z = depth * 0.46;
  const gate = 3;
  const fenceRuns = [
    [[-x, z], [-gate, z], 3],
    [[gate, z], [x, z], 3],
    [[-x, -z], [x, -z], 6],
    [[-x, -z], [-x, z], 4],
    [[x, -z], [x, z], 4],
  ];
  const posts = new Map();
  for (const [a, b, divisions] of fenceRuns) {
    for (const y of [1.22, 2.94])
      tube(out, 'trim', [a[0], y, a[1]], [b[0], y, b[1]], 0.14, C.dark, 4);
    for (let i = 0; i <= divisions; i++) {
      const t = i / divisions;
      const pt = i === divisions ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      posts.set(pt.join(','), pt);
    }
  }
  for (const [x, z] of posts.values())
    tube(out, 'trim', [x, 0.4, z], [x, 3.18, z], 0.19, C.dark, 4);
  for (const side of [-1, 1]) {
    for (const y of [1.2, 2.95])
      tube(out, 'trim', [side * gate, y, z], [side * 0.09, y, z], 0.14, C.dark, 4);
    tube(out, 'trim', [side * 0.09, 1.2, z], [side * 0.09, 2.95, z], 0.14, C.dark, 4);
  }
}

function lanternTower(out, height) {
  const deck = height * 0.755;
  const glassBottom = height * 0.785;
  const glassTop = height * 0.914;
  const glassRadius = 5.25;
  profile(
    out,
    [
      [0, 8, 8],
      [height * 0.075, 8, 8, 'foundation', C.concrete],
      [height * 0.722, 6.1, 6.1, 'wall', C.white],
      [deck, 7.75, 7.75, 'trim', C.concrete],
      [deck + 0.18, 7.75, 7.75, 'trim', C.concrete],
      [glassBottom, glassRadius, glassRadius, 'roof', C.roof],
      [glassTop, glassRadius, glassRadius, 'window', C.blueGlass],
      [glassTop + 0.12, 6.27, 6.27, 'trim', C.steel],
      [height, 1.25, 1.25, 'roof', C.orange],
    ],
    16,
  );
  const ring = [];
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI * 2) / 12;
    const x = Math.cos(t);
    const z = Math.sin(t);
    ring.push([x * 7.5, deck + 0.94, z * 7.5]);
    tube(out, 'trim', [x * 7.5, deck + 0.1, z * 7.5], ring.at(-1), 0.12, C.steel, 4);
  }
  tubePath(out, 'trim', ring, 0.13, C.steel, 4, true);
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4;
    const x = glassRadius * Math.cos(t);
    const z = glassRadius * Math.sin(t);
    tube(out, 'trim', [x, glassBottom, z], [x, glassTop, z], 0.16, C.steel, 4);
  }
  box(out, 'window', [-0.68, height * 0.45, 6.77], [0.68, height * 0.54, 6.89], C.glass);
  box(out, 'trim', [-1.15, height * 0.075, 7.49], [1.15, height * 0.19, 8.01], C.steel);
}

function pedestrianCrossing(out, width, height) {
  const deckY = Math.min(6, height * 0.75);
  const deckEnd = width * 0.216;
  const foot = width * 0.49;
  const side = 2.3;
  const steps = 29;
  framedDeck(out, deckEnd * 2, side * 2, deckY, C.concrete);
  for (const direction of [-1, 1]) {
    const x = direction * deckEnd * 0.81;
    for (const z of [-side * 0.55, side * 0.55])
      tube(out, 'foundation', [x, 0, z], [x, deckY - 1.1, z], 0.68, C.stone, 6);
    const point = (fraction, y, z) => [direction * (foot + (deckEnd - foot) * fraction), y, z];
    const underside = (fraction) => Math.max(0, deckY * fraction - 0.56);
    for (let i = 0; i < steps; i++) {
      const a = i / steps;
      const b = (i + 1) / steps;
      const y = deckY * b;
      const lower = deckY * a;
      quad(
        out,
        'roof',
        [point(a, y, -side), point(a, y, side), point(b, y, side), point(b, y, -side)],
        [0, 1, 0],
        C.concrete,
      );
      quad(
        out,
        'foundation',
        [point(a, lower, -side), point(a, lower, side), point(a, y, side), point(a, y, -side)],
        [direction, 0, 0],
        C.concrete,
      );
      for (const z of [-side, side])
        quad(
          out,
          'foundation',
          [point(a, underside(a), z), point(b, underside(b), z), point(b, y, z), point(a, y, z)],
          [0, 0, Math.sign(z)],
          C.concrete,
        );
    }
    const begin = 0.56 / deckY;
    quad(
      out,
      'foundation',
      [
        point(begin, 0, -side),
        point(1, underside(1), -side),
        point(1, underside(1), side),
        point(begin, 0, side),
      ],
      [0, -1, 0],
      C.concrete,
    );
    for (const z of [-side, side]) {
      tube(out, 'trim', point(0, 0.98, z), point(1, deckY + 1.15, z), 0.13, C.steel, 4);
      for (const t of [0, 0.25, 0.5, 0.75, 1])
        tube(
          out,
          'trim',
          point(t, deckY * t + 0.08, z),
          point(t, deckY * t + 1.08, z),
          0.1,
          C.steel,
          4,
        );
    }
  }
}

function openPortal(out, width, height, depth) {
  const half = width * 0.3;
  const spring = height * 0.48;
  const rise = height * 0.29;
  const abutment = depth * 0.5;
  box(out, 'foundation', [-width / 2, 0, -abutment], [-half, height, abutment], C.concrete);
  box(out, 'foundation', [half, 0, -abutment], [width / 2, height, abutment], C.concrete);
  box(
    out,
    'roof',
    [-width / 2, height - 0.08, -abutment - 0.06],
    [width / 2 + 0.06, height + 1, abutment + 0.06],
    C.road,
  );
  const arch = Array.from({ length: 13 }, (_, i) => {
    const t = (Math.PI * i) / 12;
    return [-half * Math.cos(t), spring + rise * Math.sin(t)];
  });
  for (let i = 1; i < arch.length; i++) {
    const [x0, y0] = arch[i - 1];
    const [x1, y1] = arch[i];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const length = Math.hypot(dx, dy);
    for (const z of [-abutment, abutment])
      quad(
        out,
        'foundation',
        [
          [x0, y0, z],
          [x1, y1, z],
          [x1, height, z],
          [x0, height, z],
        ],
        [0, 0, Math.sign(z)],
        C.concrete,
      );
    quad(
      out,
      'wall',
      [
        [x0, y0, -abutment],
        [x1, y1, -abutment],
        [x1, y1, abutment],
        [x0, y0, abutment],
      ],
      [dy / length, -dx / length, 0],
      C.stone,
    );
  }
  for (const z of [-abutment - 0.06, abutment + 0.06]) {
    const ring = arch.map(([x, y]) => [x, y + 0.13, z]);
    tubePath(out, 'trim', ring, 0.19, C.steel, 5);
  }
  box(out, 'foundation', [-half + 0.03, 0, -abutment], [half - 0.03, 0.15, abutment], C.road);
}

// Exterior details for the original E04, E05 and E10 designs.
function spillwayMass(out, width, height, bottomRear, bottomFront, topRear, topFront) {
  const half = width / 2;
  const a = [-half, 0, bottomRear];
  const b = [half, 0, bottomRear];
  const c = [half, 0, bottomFront];
  const d = [-half, 0, bottomFront];
  const e = [-half, height, topRear];
  const f = [half, height, topRear];
  const g = [half, height, topFront];
  const i = [-half, height, topFront];
  const frontRun = bottomFront - topFront;
  const rearRun = topRear - bottomRear;
  const frontLength = Math.hypot(height, frontRun);
  const rearLength = Math.hypot(height, rearRun);
  quad(
    out,
    'foundation',
    [d, c, g, i],
    [0, frontRun / frontLength, height / frontLength],
    C.concrete,
  );
  quad(
    out,
    'foundation',
    [b, a, e, f],
    [0, rearRun / rearLength, -height / rearLength],
    C.concrete,
  );
  quad(out, 'foundation', [a, d, i, e], [-1, 0, 0], C.stone);
  quad(out, 'foundation', [c, b, f, g], [1, 0, 0], C.stone);
  quad(out, 'foundation', [i, g, f, e], [0, 1, 0], C.concrete);
  quad(out, 'foundation', [a, b, c, d], [0, -1, 0], C.concrete);
}

function buildGroundReservoir(out, spec) {
  const [width, height, depth] = spec.size;
  const radius = depth * 0.445;
  const wallTop = height - 1.4;
  const galvanized = [0.6, 0.65, 0.66];
  const seams = [0.48, 0.53, 0.54];
  const lid = [0.56, 0.6, 0.61];
  const rail = [0.7, 0.72, 0.7];
  const profileLayers = [
    [0, width / 2, depth / 2],
    [0.36, radius, radius, 'foundation', colors.concrete],
  ];
  const courses = [galvanized, [0.58, 0.63, 0.64], galvanized, [0.61, 0.66, 0.67]];
  for (const [index, color] of courses.entries()) {
    // Use the same smoothed galvanized skin on the cylindrical shell and the lid.
    profileLayers.push([(wallTop * (index + 1)) / courses.length, radius, radius, 'roof', color]);
  }
  profileLayers.push(
    [wallTop + 0.32, radius + 0.1, radius + 0.1, 'roof', rail],
    [height - 0.25, 0.72, 0.72, 'roof', lid],
  );
  profile(out, profileLayers, 24);

  tube(out, 'trim', [0, height - 0.28, 0], [0, height, 0], 0.35, seams, 4);
  const ladderZ = radius + 0.16;
  const ladderWidth = 0.78;
  for (const x of [-ladderWidth / 2, ladderWidth / 2]) {
    tubePath(
      out,
      'trim',
      [
        [x, 0.61, ladderZ],
        [x, wallTop + 0.7, ladderZ],
        [x, wallTop + 0.77, radius - 0.45],
      ],
      0.047,
      rail,
      3,
    );
    for (const y of [1.45, 5.85, 10.25]) {
      tube(out, 'trim', [x, y, radius - 0.13], [x, y, ladderZ + 0.02], 0.043, rail, 3);
    }
  }
  for (let y = 0.82; y < wallTop + 0.25; y += 0.292) {
    tube(
      out,
      'trim',
      [-ladderWidth / 2 - 0.012, y, ladderZ],
      [ladderWidth / 2 + 0.012, y, ladderZ],
      0.035,
      rail,
      3,
    );
  }
  const cage = [
    [-0.4, 0],
    [-0.55, 0.29],
    [-0.36, 0.62],
    [0.36, 0.62],
    [0.55, 0.29],
    [0.4, 0],
  ];
  for (const y of [2.3, 5.2, 8.1, 11.0]) {
    tubePath(
      out,
      'trim',
      cage.map(([x, z]) => [x, y, ladderZ + z]),
      0.035,
      rail,
      3,
    );
  }
  for (const [x, z] of cage.slice(1, -1)) {
    tube(out, 'trim', [x, 2.3, ladderZ + z], [x, 10.99, ladderZ + z], 0.03, rail, 3);
  }
  box(
    out,
    'trim',
    [-0.52, wallTop + 0.25, radius - 0.55],
    [0.52, wallTop + 0.4, radius + 0.05],
    seams,
  );

  const pipeX = radius * 0.71;
  const pipeZ = radius * 0.715;
  tubePath(
    out,
    'trim',
    [
      [pipeX, 0.4, pipeZ],
      [pipeX, wallTop - 0.12, pipeZ],
      [pipeX, wallTop + 0.4, pipeZ - 0.32],
      [pipeX - 0.57, wallTop + 0.4, pipeZ - 0.82],
      [pipeX - 0.79, wallTop + 0.29, pipeZ - 1.18],
    ],
    0.137,
    seams,
    4,
  );
  tube(out, 'trim', [pipeX, 0.65, pipeZ], [pipeX, 0.65, pipeZ + 0.47], 0.19, colors.blueGlass, 4);
}

function concreteSpillwayExterior(out, w, h, d) {
  const base = h * 0.68;
  const crest = h * 0.91;
  const top = h * 0.964;
  const throat = w * 0.28;
  const rear = -d * 0.31;
  const front = d * 0.16;
  spillwayMass(out, w, base, -d / 2, d / 2, rear, front);
  box(
    out,
    'foundation',
    [-w / 2, base - 0.08, rear + 0.06],
    [-throat, crest + 0.08, front - 0.06],
    C.concrete,
  );
  box(
    out,
    'foundation',
    [throat, base - 0.08, rear + 0.06],
    [w / 2, crest + 0.08, front - 0.06],
    C.concrete,
  );
  for (let pier = 1; pier < 5; pier++) {
    const x = -throat + (pier * 2 * throat) / 5;
    box(
      out,
      'wall',
      [x - 1.65, base - 0.08, rear + 0.39],
      [x + 1.65, crest + 0.08, front - 0.39],
      C.stone,
    );
  }
  box(out, 'roof', [-w / 2, crest, rear - 0.5], [w / 2, top, front + 0.5], C.steel);
  for (const side of [rear - 0.16, front + 0.16]) {
    box(
      out,
      'trim',
      [-w / 2 + 0.06, top - 0.085, side - 0.135],
      [w / 2 - 0.06, h, side + 0.135],
      C.concrete,
    );
  }
}

function hydroPowerhouseExterior(out, w, h, d) {
  const wallRear = -d * 0.24;
  const wallFront = d * 0.23;
  const deck = h * 0.13;
  const eave = h * 0.79;
  const half = w * 0.47;
  box(out, 'foundation', [-w / 2, 0, wallRear - 0.65], [w / 2, deck, wallFront + 0.48], C.concrete);
  box(out, 'wall', [-half, deck - 0.08, wallRear], [half, eave, wallFront], C.stone);
  box(
    out,
    'roof',
    [-half - 0.42, eave - 0.095, wallRear - 0.84],
    [half + 0.42, h * 0.855, wallFront + 0.84],
    C.roof,
  );
  roofPlant(out, w * 0.82, d * 0.34, h * 0.855 - 0.045, 3);
  for (let bay = 0; bay < 5; bay++) {
    const x = ((bay - 2) * w) / 5.9;
    box(
      out,
      'window',
      [x - 2.72, h * 0.36, wallFront - 0.055],
      [x + 2.72, h * 0.65, wallFront + 0.22],
      C.blueGlass,
    );
  }

  // A short back gallery presents a dam-side connection while the hall keeps its independent footprint.
  const galleryLeft = -w * 0.32;
  const galleryRight = -w * 0.06;
  const galleryBack = -d / 2 + 0.2;
  box(
    out,
    'wall',
    [galleryLeft, 0.045, galleryBack],
    [galleryRight, h * 0.44, wallRear + 0.31],
    C.concrete,
  );
  box(
    out,
    'roof',
    [galleryLeft - 0.36, h * 0.44 - 0.055, galleryBack + 0.04],
    [galleryRight + 0.36, h * 0.49, wallRear + 0.42],
    C.steel,
  );
  box(
    out,
    'trim',
    [galleryLeft + 2.0, deck, galleryBack - 0.16],
    [galleryRight - 2.0, h * 0.365, galleryBack + 0.12],
    C.dark,
  );

  // Three shadowed outlet faces open towards the low discharge apron.
  const apronStart = wallFront + 0.31;
  const apronEnd = d / 2;
  box(out, 'foundation', [-w * 0.32, 0.045, apronStart], [w * 0.32, deck * 0.32, apronEnd], C.dark);
  for (const x of [-w * 0.31, -w * 0.103, w * 0.103, w * 0.31]) {
    box(
      out,
      'foundation',
      [x - 0.4, 0.09, wallFront + 0.04],
      [x + 0.4, deck * 0.8, apronEnd - 0.04],
      C.stone,
    );
  }
  for (const x of [-w * 0.205, 0, w * 0.205]) {
    box(
      out,
      'trim',
      [x - 3.3, deck * 0.29, wallFront + 0.38],
      [x + 3.3, deck * 0.8, wallFront + 0.56],
      C.dark,
    );
  }
}

function cellularAntennaPair(out, angle, y, radius) {
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const rotate = ([x, height, z]) => [x * cos + z * sin, height, -x * sin + z * cos];
  const face = {
    addQuad(slot, material, points, normal, uv, color) {
      out.addQuad(slot, material, points.map(rotate), rotate(normal), uv, color);
    },
  };
  tube(out, 'trim', [0, y, 0], rotate([0, y, radius]), 0.145, C.steel, 6);
  box(face, 'trim', [-1.23, y - 0.16, radius - 0.31], [1.23, y + 0.16, radius + 0.14], C.steel);
  for (const x of [-0.78, 0.78]) {
    box(
      face,
      'wall',
      [x - 0.41, y - 2.32, radius + 0.055],
      [x + 0.41, y + 2.46, radius + 0.47],
      C.white,
    );
  }
}

function cellularMastExterior(out, height) {
  connectedLattice(out, height * 0.82, 12);
  tube(out, 'trim', [0, height * 0.56, 0], [0, height, 0], 0.47, C.steel, 8);
  for (const [tier, radius] of [
    [0.67, 4.06],
    [0.83, 3.48],
  ]) {
    for (let direction = 0; direction < 3; direction++) {
      cellularAntennaPair(out, (direction * Math.PI * 2) / 3, height * tier, radius);
    }
  }
}

// Exterior details for the original E12, E13 and E16 designs.
function suspendedContainerSpreader(out, x, z, frameHeight, spreaderHeight, bearing) {
  box(
    out,
    'trim',
    [x - 2.83, frameHeight - 1.65, z - 1.41],
    [x + 2.83, frameHeight + 0.49, z + 1.41],
    C.dark,
  );
  const halfX = bearing.x ?? 1.32;
  const halfZ = bearing.z ?? 1.12;
  box(
    out,
    'wall',
    [x - halfX, frameHeight - 0.41, z - halfZ],
    [x + halfX, frameHeight + 0.45, z + halfZ],
    C.steel,
  );
  for (const dx of [-1.82, 1.82]) {
    for (const dz of [-0.87, 0.87]) {
      tube(
        out,
        'trim',
        [x + dx, spreaderHeight + 0.29, z + dz],
        [x + dx, frameHeight - 1.44, z + dz],
        0.125,
        C.dark,
        4,
      );
    }
    box(
      out,
      'trim',
      [x + dx - 0.19, spreaderHeight - 0.13, z - 1.34],
      [x + dx + 0.19, spreaderHeight + 0.36, z + 1.34],
      C.gold,
    );
  }
  box(
    out,
    'trim',
    [x - 2.27, spreaderHeight - 0.17, z - 0.24],
    [x + 2.27, spreaderHeight + 0.33, z + 0.24],
    C.gold,
  );
}

function harborCraneExterior(out, w, h, d) {
  const legs = w * 0.37;
  const aft = -d * 0.43;
  const forward = -d * 0.035;
  const boomNose = d * 0.5;
  const boomRail = h * 0.635;
  const boomTop = boomRail + 4.7;
  const width = w * 0.083;
  for (const x of [-legs, legs]) {
    for (const z of [aft, forward]) {
      box(out, 'foundation', [x - 1.36, 0, z - 2.08], [x + 1.36, 1.65, z + 2.08], C.steel);
      box(out, 'wall', [x - 1.03, 1.57, z - 0.87], [x + 1.03, boomRail + 0.4, z + 0.87], C.orange);
    }
    tube(out, 'wall', [x, boomRail - 0.4, aft], [x, boomRail - 0.4, forward], 0.49, C.orange, 6);
    tube(out, 'wall', [x, boomRail - 0.5, forward], [x, boomRail - 8.6, aft], 0.34, C.orange, 4);
  }
  for (const z of [aft, forward]) {
    box(
      out,
      'wall',
      [-legs - 0.62, boomRail - 1.5, z - 0.63],
      [legs + 0.62, boomRail + 0.72, z + 0.63],
      C.orange,
    );
  }
  for (const x of [-width, width]) {
    for (const height of [boomRail, boomTop]) {
      box(
        out,
        'wall',
        [x - 0.39, height - 0.36, aft - 0.56],
        [x + 0.39, height + 0.36, boomNose],
        C.orange,
      );
    }
    for (let bay = 0; bay < 5; bay++) {
      const z0 = aft + (bay * (boomNose - aft)) / 5;
      const z1 = aft + ((bay + 1) * (boomNose - aft)) / 5;
      const low = bay % 2 === 0 ? boomRail : boomTop;
      const high = bay % 2 === 0 ? boomTop : boomRail;
      tube(out, 'wall', [x, low, z0], [x, high, z1], 0.215, C.orange, 4);
    }
    for (const z of [aft, forward, boomNose - 0.25]) {
      tube(out, 'wall', [x, boomRail + 0.1, z], [x, boomTop - 0.1, z], 0.205, C.orange, 4);
    }
    const mastHead = [x * 0.77, h - 0.65, -d * 0.23];
    tube(out, 'wall', [x, boomTop, aft], mastHead, 0.45, C.orange, 6);
    tube(out, 'wall', [x, boomTop, forward], mastHead, 0.45, C.orange, 6);
    tube(out, 'trim', mastHead, [x, boomTop, d * 0.39], 0.16, C.steel, 4);
  }
  box(
    out,
    'wall',
    [-width * 0.77, h - 1.28, -d * 0.23 - 0.32],
    [width * 0.77, h, -d * 0.23 + 0.32],
    C.orange,
  );
  box(
    out,
    'wall',
    [-width - 0.2, boomTop - 0.38, boomNose - 0.75],
    [width + 0.2, boomTop + 0.38, boomNose],
    C.orange,
  );
  suspendedContainerSpreader(out, 0, d * 0.3, boomRail - 0.28, h * 0.26, { x: width + 0.14 });
}

function terminalLiftGantryExterior(out, w, h, d) {
  const columns = w * 0.437;
  const bridge = h * 0.88;
  const railDepth = d * 0.333;
  const trolleyTrack = 2.55;
  for (const x of [-columns, columns]) {
    for (const z of [-railDepth, railDepth]) {
      box(out, 'foundation', [x - 1.2, 0, z - 2.4], [x + 1.2, 1.55, z + 2.4], C.dark);
      box(out, 'wall', [x - 1.03, 1.475, z - 0.97], [x + 1.03, bridge + 0.2, z + 0.97], C.orange);
    }
    box(
      out,
      'wall',
      [x - 1.01, bridge - 2.88, -railDepth - 0.94],
      [x + 1.01, bridge - 0.1, railDepth + 0.94],
      C.orange,
    );
    for (const z of [-railDepth, railDepth]) {
      tube(out, 'wall', [x, bridge - 6.25, z], [x, bridge - 1.45, z * 0.48], 0.28, C.orange, 4);
    }
  }
  for (const z of [-trolleyTrack, trolleyTrack]) {
    box(
      out,
      'wall',
      [-w / 2 + 0.35, bridge - 0.64, z - 0.35],
      [w / 2 - 0.35, bridge + 0.22, z + 0.35],
      C.orange,
    );
    box(out, 'wall', [-w / 2 + 0.35, h - 0.8, z - 0.35], [w / 2 - 0.35, h, z + 0.35], C.orange);
    for (let bay = 0; bay < 6; bay++) {
      const left = -w / 2 + 0.62 + (bay * (w - 1.24)) / 6;
      const right = left + (w - 1.24) / 6;
      const low = bay % 2 === 0 ? bridge : h - 0.45;
      const high = bay % 2 === 0 ? h - 0.45 : bridge;
      tube(out, 'wall', [left, low, z], [right, high, z], 0.235, C.orange, 4);
    }
  }
  for (const x of [-columns, 0, columns]) {
    box(
      out,
      'wall',
      [x - 0.38, bridge - 0.46, -trolleyTrack - 0.28],
      [x + 0.38, bridge + 0.12, trolleyTrack + 0.28],
      C.orange,
    );
  }
  suspendedContainerSpreader(out, w * 0.11, 0, bridge - 0.17, h * 0.32, { z: trolleyTrack + 0.15 });
}

function railSignalGantryExterior(out, w, h) {
  const span = w * 0.44;
  const girder = h * 0.82;
  const top = h - 0.23;
  for (const x of [-span, span]) {
    box(out, 'foundation', [x - 1.03, 0, -0.81], [x + 1.03, 0.61, 0.81], C.concrete);
    box(out, 'wall', [x - 0.44, 0.545, -0.4], [x + 0.44, top + 0.09, 0.4], C.steel);
    tube(out, 'trim', [x, girder - 2.42, 0], [x * 0.81, girder + 0.18, 0], 0.15, C.steel, 4);
  }
  for (const y of [girder, top]) {
    box(out, 'trim', [-span - 0.62, y - 0.22, -0.34], [span + 0.62, y + 0.22, 0.34], C.steel);
  }
  for (let bay = 0; bay < 8; bay++) {
    const left = -span + (bay * 2 * span) / 8;
    const right = left + (2 * span) / 8;
    const low = bay % 2 === 0 ? girder : top;
    const high = bay % 2 === 0 ? top : girder;
    tube(out, 'trim', [left, low, 0], [right, high, 0], 0.123, C.steel, 4);
  }
  for (const x of [-w * 0.3, -w * 0.1, w * 0.1, w * 0.3]) {
    box(out, 'trim', [x - 0.115, girder - 1.02, 0.18], [x + 0.115, girder + 0.07, 0.58], C.steel);
    box(out, 'wall', [x - 0.46, girder - 2.45, 0.48], [x + 0.46, girder - 0.52, 1.03], C.dark);
    for (const [y, tint] of [
      [girder - 1.89, C.brick],
      [girder - 1.06, C.gold],
    ]) {
      tube(out, 'trim', [x, y, 0.982], [x, y, 1.18], 0.255, tint, 8);
      box(out, 'wall', [x - 0.32, y + 0.178, 0.97], [x + 0.32, y + 0.29, 1.42], C.dark);
    }
  }
}

export function buildInfrastructure(out, code, spec) {
  const id = Number(code.slice(1));
  const [w, h, d] = spec.size;
  switch (id) {
    case 1:
      profile(
        out,
        [
          [0, 3, 3],
          [h * 0.65, 3, 3, 'wall', C.concrete],
          [h * 0.68, 10, 10, 'foundation', C.white],
          [h * 0.9, 10, 10, 'wall', C.white],
          [h, 7, 7, 'roof', C.roof],
        ],
        24,
      );
      break;
    case 2:
      connectedLattice(out, h * 0.75, 19);
      profile(
        out,
        [
          [h * 0.7, 10, 10],
          [h * 0.94, 10, 10, 'wall', C.white],
          [h, 7, 7, 'roof', C.roof],
        ],
        24,
      );
      break;
    case 3:
      buildGroundReservoir(out, spec);
      break;
    case 4:
      concreteSpillwayExterior(out, w, h, d);
      break;
    case 5:
      hydroPowerhouseExterior(out, w, h, d);
      break;
    case 6:
      fencedYard(out, w, d);
      break;
    case 7:
      connectedLattice(out, h, 17);
      for (const y of [h * 0.6, h * 0.83]) {
        const [, , north] = latticeCorner(17, h, [1, -1], y);
        for (const z of [north, -north]) tube(out, 'trim', [-15, y, z], [15, y, z], 0.55, C.steel);
      }
      break;
    case 8:
      tube(out, 'wall', [0, 0, 0], [0, h * 0.82, 0], 2.4, C.white, 12);
      box(out, 'trim', [-4, h * 0.8, -5], [4, h * 0.88, 5], C.steel);
      tube(out, 'trim', [0, h * 0.86, 5], [0, h * 0.86, 8], 1, C.steel, 8);
      for (let i = 0; i < 3; i++) {
        const t = (i * Math.PI * 2) / 3;
        tube(
          out,
          'roof',
          [0, h * 0.86, 8],
          [w * 0.48 * Math.cos(t), h * 0.86 + w * 0.48 * Math.sin(t), 8],
          1.2,
          C.white,
          6,
        );
      }
      break;
    case 9:
      box(out, 'foundation', [-w / 2, 0, -d / 2], [w / 2, 0.4, d / 2], C.concrete);
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 8; i++)
          box(
            out,
            'roof',
            [-w / 2 + 4 + i * 12, 1, -d / 2 + 4 + j * 10],
            [-w / 2 + 14 + i * 12, 2, -d / 2 + 10 + j * 10],
            C.blueGlass,
          );
      for (let i = 0; i < 4; i++)
        box(
          out,
          'wall',
          [-w / 2 + 12 + i * 22, 0, d / 2 - 10],
          [-w / 2 + 22 + i * 22, 5, d / 2 - 2],
          C.stone,
        );
      break;
    case 10:
      cellularMastExterior(out, h);
      break;
    case 11:
      lanternTower(out, h);
      break;
    case 12:
      harborCraneExterior(out, w, h, d);
      break;
    case 13:
      terminalLiftGantryExterior(out, w, h, d);
      break;
    case 14:
      for (let x = -w / 2 + 11; x < w / 2; x += 23)
        profile(
          out,
          [
            [0, 10, 10],
            [h * 0.86, 10, 10, 'wall', C.concrete],
            [h, 8, 8, 'roof', C.roof],
          ],
          16,
          [x, 0],
        );
      break;
    case 15: {
      const railDeck = h * 0.8;
      framedDeck(out, w, d, railDeck, C.steel);
      // Piers enter the deck from below without sharing its top surface.
      for (let x = -w / 2 + 15; x < w / 2; x += 40) {
        box(out, 'foundation', [x - 2, 0, -d * 0.4], [x + 2, railDeck - 1.8, d * 0.4], C.concrete);
      }
      for (const track of [-2.15, 2.15]) {
        box(
          out,
          'trim',
          [-w / 2, railDeck + 0.01, track - 1.26],
          [w / 2, railDeck + 0.16, track + 1.26],
          C.dark,
        );
        for (const rail of [track - 0.72, track + 0.72]) {
          box(
            out,
            'trim',
            [-w / 2, railDeck + 0.15, rail - 0.075],
            [w / 2, railDeck + 0.27, rail + 0.075],
            C.steel,
          );
        }
      }
      break;
    }
    case 16:
      railSignalGantryExterior(out, w, h);
      break;
    case 17:
      pedestrianCrossing(out, w, h);
      break;
    case 18:
      openPortal(out, w, h, d);
      break;
    case 19:
      box(out, 'foundation', [-w / 2, 0, -d / 2], [w / 2, 2, d / 2], C.concrete);
      for (const z of [-d / 2, d / 2 - 5])
        box(out, 'foundation', [-w / 2, 2, z], [w / 2, h * 0.75, z + 5], C.concrete);
      box(out, 'roof', [-w / 2 + 5, 2.1, -d / 2 + 5], [w / 2 - 5, 2.3, d / 2 - 5], C.blueGlass);
      for (const x of [-w * 0.3, w * 0.3]) {
        for (const z of [-d * 0.35, d * 0.35])
          box(out, 'wall', [x - 2, 2, z - 2], [x + 2, h, z + 2], C.steel);
        tube(out, 'trim', [x, 2, -d * 0.32], [x, h * 0.7, 0], 0.45, C.steel);
        tube(out, 'trim', [x, 2, d * 0.32], [x, h * 0.7, 0], 0.45, C.steel);
      }
      break;
    case 20:
      spec.runtimeLodOverlay = {
        module:
          'content/worldgen/source/reusable/infrastructure/e20_fire_lookout_tower/models/fire-lookout-geometry.mjs',
        export: 'buildSkyline',
        level: 'skyline',
        errorMeters: 0.52,
      };
      buildFireLookout(out, spec);
      break;
    default:
      throw new Error(`Missing infrastructure recipe ${code}`);
  }
}
