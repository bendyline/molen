import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  limestone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.85 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.87 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.72, metallic: 0.16 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'mullioned windows',
    roughness: 0.36,
  },
  timber: { slot: 'door', localRef: 'palette:#ffffff', name: 'oak doors', roughness: 0.87 },
};
const sandstone = ['a49a87', 'b3a592', 'ab9e8a', 'a89b87'].map(rgb);
const limestone = rgb('c4b8a0');
const stoneDark = rgb('978b78');
const granite = rgb('8d8a83');
const slate = ['535354', '5b5b5d', '626164', '57575b'].map(rgb);
const copper = ['527369', '607c70', '4f6c61'].map(rgb);
const glass = ['4f5b5f', '546164', '59676a'].map(rgb);
const oak = rgb('604c41');
const cream = rgb('d7cbb6');
const eave = 28.1;
const ridge = 47.35;
const sill = 0.68;
const front = 21.49;
const toe = 32.3;
const apertureX = -0.53;
const geometryFloor = -5.4;
const nichePoints = controls.stairToe;
export const museumOutline = controls.outline;
export const staircaseOutline = [
  [-4.9, front - 0.025],
  [3.8, front - 0.025],
  [3.8, toe],
  [-4.9, toe],
];
export const accessOutline = [
  [13.7, 17.6],
  [17.3, 17.6],
  [17.3, 19.6],
  [13.7, 19.6],
];
const outer = outwardRing(museumOutline);

function band(out, face, y, height, color = limestone) {
  quad4(
    out,
    'limestone',
    face.P(0.015, y, 0.13),
    face.P(face.length - 0.015, y, 0.13),
    face.P(face.length - 0.015, y + height, 0.13),
    face.P(0.015, y + height, 0.13),
    color,
  );
}

function openedArch(out, face, center, sillY, width, height, detail, material = 'glass') {
  const radius = width / 2;
  const spring = sillY + height - radius;
  const cuts = detail === 'closeup' ? 9 : detail === 'street' ? 7 : 4;
  const arc = (r, d) =>
    Array.from({ length: cuts + 1 }, (_, i) => {
      const a = (i * Math.PI) / cuts;
      return face.P(center + r * Math.cos(a), spring + r * Math.sin(a), d);
    });
  const glazing = arc(radius, 0.068);
  if (detail === 'district' || detail === 'skyline') {
    const tone = material === 'timber' ? oak : glass[0];
    quad4(
      out,
      material,
      face.P(center - radius, sillY, 0.068),
      face.P(center + radius, sillY, 0.068),
      glazing[0],
      glazing.at(-1),
      tone,
    );
    for (let i = 1; i < glazing.length; i++)
      tri(out, material, face.P(center, spring, 0.068), glazing[i - 1], glazing[i], tone);
    return;
  }
  const edge = arc(radius + 0.14, 0.048);
  const left = face.P(center - radius, sillY, 0.068);
  const right = face.P(center + radius, sillY, 0.068);
  const tint = material === 'timber' ? oak : glass[Math.round(center * 3) % 3];
  quad4(out, material, left, right, glazing[0], glazing.at(-1), tint);
  for (let i = 1; i < glazing.length; i++) {
    tri(out, material, face.P(center, spring, 0.068), glazing[i - 1], glazing[i], tint);
    quad4(out, 'limestone', glazing[i - 1], edge[i - 1], edge[i], glazing[i], limestone);
  }
  for (const x of [center - radius - 0.14, center + radius])
    fbox(out, 'limestone', face, x, x + 0.14, sillY - 0.095, spring, -0.018, 0.12, limestone);
  if (detail === 'street' || detail === 'closeup') {
    fbox(
      out,
      'limestone',
      face,
      center - 0.035,
      center + 0.035,
      sillY,
      spring + radius - 0.1,
      0.065,
      0.142,
      stoneDark,
    );
    if (material === 'glass')
      fbox(
        out,
        'limestone',
        face,
        center - radius,
        center + radius,
        sillY + height * 0.48,
        sillY + height * 0.48 + 0.07,
        0.061,
        0.126,
        stoneDark,
      );
  }
  fbox(
    out,
    'limestone',
    face,
    center - radius - 0.22,
    center + radius + 0.22,
    sillY - 0.15,
    sillY,
    -0.01,
    0.19,
    cream,
  );
}

function baseWalls(out, detail) {
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i],
      b = outer[(i + 1) % outer.length];
    const face = wallFace(a, b);
    const ag = controls.lowerStoneDatum[museumOutline.indexOf(a)];
    const bg = controls.lowerStoneDatum[museumOutline.indexOf(b)];
    quad4(
      out,
      'granite',
      [a[0], geometryFloor, a[1]],
      [b[0], geometryFloor, b[1]],
      [b[0], bg, b[1]],
      [a[0], ag, a[1]],
      granite,
    );
    quad4(
      out,
      'stone',
      [a[0], ag, a[1]],
      [b[0], bg, b[1]],
      [b[0], eave, b[1]],
      [a[0], eave, a[1]],
      sandstone[i % 4],
    );
    if (detail === 'skyline' || face.length < 2.0) continue;
    band(out, face, 2.86, 0.28);
    band(out, face, 10.46, 0.25, stoneDark);
    band(out, face, 19.3, 0.32);
    band(out, face, 26.63, 0.59);
    band(out, face, 27.61, 0.26, cream);
    const isPortal =
      face.normal[1] > 0.8 && Math.abs((a[0] + b[0]) / 2) < 18 && (a[1] + b[1]) / 2 > 19;
    const isAccess =
      face.normal[0] > 0.8 && Math.abs((a[0] + b[0]) / 2 - 13.75) < 0.25 && (a[1] + b[1]) / 2 > 15;
    if (isPortal || isAccess || face.length < 4.6) continue;
    const pitch = detail === 'district' ? 8.6 : 6.4;
    const n = Math.max(1, Math.floor(face.length / pitch));
    for (let j = 0; j < n; j++) {
      const u = (face.length * (j + 0.5)) / n;
      openedArch(out, face, u, 4.55, 1.42, 4.12, detail);
      openedArch(out, face, u, 12.08, 1.86, 5.91, detail);
      if (detail !== 'district') openedArch(out, face, u, 21.12, 1.31, 3.9, detail);
      if (detail === 'closeup' && face.length > 7) {
        const offset = (face.length / n) * 0.4;
        fbox(
          out,
          'stone',
          face,
          u - offset - 0.09,
          u - offset + 0.09,
          3.1,
          26.5,
          0,
          0.17,
          stoneDark,
        );
      }
    }
  }
  for (const face of controls.roofPlanTriangles) {
    const [a, b, c] = face.map((i) => [museumOutline[i][0], eave, museumOutline[i][1]]);
    tri(out, 'slate', a, b, c, slate[1]);
  }
}

function roof(out, detail) {
  const x0 = -61.2,
    x1 = 62.6,
    ridgeZ = -3.2;
  const count = detail === 'skyline' ? 2 : detail === 'district' ? 4 : 12;
  for (let i = 0; i < count; i++) {
    const a = x0 + ((x1 - x0) * i) / count,
      b = x0 + ((x1 - x0) * (i + 1)) / count;
    quad4(
      out,
      'slate',
      [a, eave, 13.45],
      [b, eave, 13.45],
      [b, ridge, ridgeZ],
      [a, ridge, ridgeZ],
      slate[(i + 1) % 4],
    );
    quad4(
      out,
      'slate',
      [b, eave, -20.04],
      [a, eave, -20.04],
      [a, ridge, ridgeZ],
      [b, ridge, ridgeZ],
      slate[i % 4],
    );
  }
  const towerSpires = [
    [-62.5, 12.75],
    [-62.9, -19.25],
    [63.8, 13.02],
    [63.7, -19.3],
  ];
  for (const [x, z] of towerSpires) {
    const n = detail === 'skyline' ? 5 : detail === 'district' ? 8 : 12;
    lathe(
      out,
      'stone',
      [x, z],
      [
        [25.8, 2.84, 2.55],
        [33.86, 2.82, 2.52],
        [34.25, 3.03, 2.77],
      ],
      n,
      sandstone[1],
    );
    lathe(
      out,
      'copper',
      [x, z],
      detail === 'skyline'
        ? [
            [34.15, 2.92, 2.55],
            [37.8, 1.96, 1.76],
            [49.6, 0.15, 0.14],
          ]
        : [
            [34.15, 2.92, 2.55],
            [36.0, 2.75, 2.45],
            [37.8, 1.96, 1.76],
            [42.35, 1.03, 0.92],
            [46.25, 0.54, 0.49],
            [49.6, 0.15, 0.14],
          ],
      n,
      copper[0],
    );
  }
  for (const x of [x0, x1]) {
    const sign = Math.sign(x);
    for (let i = 0; i < 5; i++) {
      const depth = 15.7 - i * 2.7;
      abox(
        out,
        'stone',
        [x - 1.08, 27.7 + i * 3.8, ridgeZ - depth],
        [x + 1.08, 31.65 + i * 3.8, ridgeZ + depth],
        sandstone[sign === 1 ? 2 : 0],
      );
      if (detail !== 'skyline')
        abox(
          out,
          'limestone',
          [x - 1.18, 31.2 + i * 3.8, ridgeZ - depth - 0.15],
          [x + 1.18, 31.52 + i * 3.8, ridgeZ + depth + 0.15],
          stoneDark,
        );
    }
  }
  lathe(
    out,
    'slate',
    [0.7, -19.65],
    [
      [28, 12.25, 9.72],
      [32.5, 10.1, 7.95],
      [40.2, 3.3, 2.95],
      [41.7, 0.31, 0.29],
    ],
    detail === 'skyline' ? 6 : 12,
    slate[0],
  );
  if (detail === 'skyline') return;
  for (const x of [-50, -38, -26, 26, 38, 50]) {
    for (const z of [-13.55, 8.45]) {
      const sign = Math.sign(z);
      const frontZ = z + 1.8 * sign;
      const h = 33 + (sign > 0 ? 2 : 0);
      const face = wallFace([x - 1.35, frontZ], [x + 1.35, frontZ]);
      abox(
        out,
        'stone',
        [x - 1.32, h - 2.5, z - 1.58],
        [x + 1.32, h + 3.32, z + 1.58],
        sandstone[0],
      );
      tri(
        out,
        'stone',
        [x - 1.58, h + 3.3, frontZ],
        [x + 1.58, h + 3.3, frontZ],
        [x, h + 5.14, frontZ],
        sandstone[1],
      );
      quad4(
        out,
        'slate',
        [x - 1.58, h + 3.28, z + 1.95],
        [x - 1.58, h + 3.28, z - 1.95],
        [x, h + 5.17, z - 1.95],
        [x, h + 5.17, z + 1.95],
        slate[2],
      );
      quad4(
        out,
        'slate',
        [x + 1.58, h + 3.28, z - 1.95],
        [x + 1.58, h + 3.28, z + 1.95],
        [x, h + 5.17, z + 1.95],
        [x, h + 5.17, z - 1.95],
        slate[1],
      );
      if (detail !== 'district' && sign > 0)
        openedArch(out, face, face.length / 2, h, 1.12, 2.6, detail);
    }
  }
}

function tower(out, detail) {
  const fine = detail === 'closeup' || detail === 'street';
  abox(out, 'stone', [-11.65, 27.7, -12.6], [12.75, 39.7, front - 5.62], sandstone[1]);
  abox(out, 'stone', [-9.05, 39.62, -11.9], [10.16, 46.35, front - 5.65], sandstone[2]);
  abox(out, 'stone', [-6.45, 46.28, -10.93], [7.56, 49.9, front - 5.67], sandstone[1]);
  const steps = [
    [-12.35, 13.33, 27.95, 32.95],
    [-11.2, 12.24, 32.75, 37.65],
    [-9.55, 10.62, 37.45, 42.45],
    [-8.18, 9.17, 42.25, 47.36],
    [-6.45, 7.45, 47.14, 52.95],
  ];
  for (const [a, b, y, t] of steps) {
    abox(out, 'stone', [a, y, front - 5.8], [b, t, front - 0.035], sandstone[0]);
    if (detail !== 'skyline')
      abox(
        out,
        'limestone',
        [a - 0.135, t - 0.28, front - 5.9],
        [b + 0.135, t + 0.02, front + 0.1],
        limestone,
      );
  }
  const n = detail === 'skyline' ? 5 : detail === 'district' ? 8 : 12;
  lathe(
    out,
    'stone',
    [0.35, 5.55],
    [
      [47.0, 8.06, 7.7],
      [51.2, 7.91, 7.52],
      [53.1, 7.24, 6.85],
      [56.5, 6.98, 6.47],
      [57.0, 7.51, 7.14],
    ],
    n,
    sandstone[2],
  );
  lathe(
    out,
    'slate',
    [0.35, 5.55],
    [
      [56.65, 7.45, 7.01],
      [58.0, 7.02, 6.85],
      [63.2, 5.59, 5.47],
      [64.2, 4.69, 4.54],
      [66.65, 2.43, 2.32],
    ],
    n,
    slate[1],
  );
  lathe(
    out,
    'copper',
    [0.35, 5.55],
    [
      [66.34, 2.53, 2.5],
      [67.85, 2.24, 2.21],
      [69.4, 2.13, 2.08],
      [72.1, 1.58, 1.48],
      [76.5, 0.56, 0.55],
      [79.94, 0.095, 0.09],
    ],
    n,
    copper[1],
  );
  beam(out, 'limestone', [0.35, 79.8, 5.55], [0.35, 81, 5.55], 0.12, 0.12, cream);
  if (fine) {
    const upper = wallFace([-7.5, front + 0.025], [8.9, front + 0.025]);
    openedArch(out, upper, 7.53, 29.45, 3.01, 8.78, detail);
    openedArch(out, upper, 7.53, 40.5, 2.58, 7.44, detail);
    for (const x of [-4.92, 6.21]) openedArch(out, upper, x + 7.5, 30.1, 1.35, 5.7, detail);
    for (const x of [-5.82, 6.62])
      lathe(
        out,
        'limestone',
        [x, front - 1.2],
        [
          [47.1, 0.52, 0.51],
          [51.7, 0.48, 0.48],
          [53.4, 0.16, 0.17],
        ],
        6,
        limestone,
      );
  }
  const face = wallFace([-12.6, front + 0.027], [13.7, front + 0.027]);
  openedArch(out, face, apertureX + 12.6, sill, 4.12, 9.3, detail, 'timber');
  if (detail === 'skyline') return;
  openedArch(out, face, apertureX + 12.6, 13.0, 4.97, 10.08, detail);
  for (const x of [-8.5, 7.54]) {
    openedArch(out, face, x + 12.6, 5.35, 1.64, 4.8, detail);
    openedArch(out, face, x + 12.6, 13.61, 1.83, 5.84, detail);
    abox(
      out,
      'limestone',
      [x - 0.21, 1.3, front - 0.14],
      [x + 0.21, 25.25, front + 0.3],
      stoneDark,
    );
  }
  for (const x of [apertureX - 2.84, apertureX + 2.84]) {
    abox(out, 'stone', [x - 0.24, sill, front - 0.1], [x + 0.24, 9.1, front + 0.39], sandstone[2]);
    abox(out, 'limestone', [x - 0.4, 8.65, front - 0.08], [x + 0.4, 9.16, front + 0.53], limestone);
  }
  abox(out, 'limestone', [-5.45, 10.37, front - 0.16], [4.41, 10.67, front + 0.48], cream);
}

function entries(out, detail) {
  const count = detail === 'skyline' ? 3 : 11;
  // The short first nosing meets the service-road pavement beyond the high mapped stair ribbon.
  const firstRun = 0.19;
  const upperRun = toe - firstRun - front + 0.026;
  const depthAt = (step) =>
    step === 0 ? toe : toe - firstRun - (upperRun * (step - 1)) / (count - 1);
  for (let col = 1; col < nichePoints.length; col++) {
    const [a, ay] = nichePoints[col - 1],
      [b, by] = nichePoints[col];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1),
        prev = (i - 1) / (count - 1);
      const z = depthAt(i);
      const back = depthAt(i + 1);
      const yA = ay + (sill - ay) * t,
        yB = by + (sill - by) * t;
      const priorA = i > 0 ? ay + (sill - ay) * prev : ay - 0.5;
      const priorB = i > 0 ? by + (sill - by) * prev : by - 0.5;
      quad4(out, 'granite', [a, yA, z], [b, yB, z], [b, yB, back], [a, yA, back], granite);
      quad4(out, 'granite', [a, priorA, z], [b, priorB, z], [b, yB, z], [a, yA, z], stoneDark);
      if (col === 1)
        quad4(out, 'granite', [a, -2.5, back], [a, -2.5, z], [a, yA, z], [a, yA, back], granite);
      if (col === nichePoints.length - 1)
        quad4(out, 'granite', [b, -2.5, z], [b, -2.5, back], [b, yB, back], [b, yB, z], granite);
    }
  }
  const { sill: doorY, outer: walkY } = controls.accessibleApproach;
  const side = wallFace([13.76, 21.45], [13.76, 13.55]);
  if (detail !== 'skyline') openedArch(out, side, 2.85, doorY, 1.38, 3.1, detail, 'timber');
  quad4(
    out,
    'granite',
    [13.71, doorY, 17.6],
    [13.71, doorY, 19.6],
    [17.3, walkY, 19.6],
    [17.3, walkY, 17.6],
    granite,
  );
  quad4(
    out,
    'granite',
    [17.3, walkY - 0.3, 19.6],
    [17.3, walkY - 0.3, 17.6],
    [17.3, walkY, 17.6],
    [17.3, walkY, 19.6],
    granite,
  );
  quad4(
    out,
    'granite',
    [13.71, doorY - 0.3, 17.6],
    [17.3, walkY - 0.3, 17.6],
    [17.3, walkY, 17.6],
    [13.71, doorY, 17.6],
    granite,
  );
  quad4(
    out,
    'granite',
    [17.3, walkY - 0.3, 19.6],
    [13.71, doorY - 0.3, 19.6],
    [13.71, doorY, 19.6],
    [17.3, walkY, 19.6],
    granite,
  );
}

function build(out, detail) {
  baseWalls(out, detail);
  roof(out, detail);
  tower(out, detail);
  entries(out, detail);
}
export const buildSkyline = outward((out) => build(out, 'skyline'), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 'district'), { grade: -5 });
export const buildStreet = outward((out) => build(out, 'street'), { grade: -5, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 'closeup'), { grade: -5 });
