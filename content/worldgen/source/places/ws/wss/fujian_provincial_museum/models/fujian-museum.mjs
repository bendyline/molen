import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  relief: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  step: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.65 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};

const cream = rgb('d0c7b7');
const pale = rgb('ded5c4');
const ash = rgb('ada99d');
const steps = rgb('bfb9aa');
const frame = rgb('676968');
const glass = ['596468', '647478', '5d6a70', '69787c'].map(rgb);
const zinc = ['a5aaa9', 'b0b3b0', 'b9bbb6', 'aab0ae'].map(rgb);
const relief = ['b0a291', 'bbaa94', 'a99b87', 'c9bba5'].map(rgb);

// Outline of the named exhibition building, in local metres along its retained rear wall.
export const museumOutline = [
  [-60.9835, -11.3693],
  [-57.57, -36.1183],
  [6.736, -36.1183],
  [5.8594, -29.8682],
  [52.5532, -30.9348],
  [51.6229, -22.9897],
  [60.8528, -22.4429],
  [58.2644, -7.6785],
  [47.6302, -6.7427],
  [46.2606, 7.0423],
  [60.9467, 6.7438],
  [58.9498, 32.3011],
  [24.0429, 30.8565],
  [19.1804, 37.0653],
  [12.2001, 40.4923],
  [4.5065, 39.6548],
  [-4.152, 34.4601],
  [-34.7698, 36.8842],
  [-33.9983, 28.5946],
  [-24.3045, 27.8835],
  [-22.6329, -11.5125],
];
const inside = outwardRing(museumOutline);
const ringBase = -6;
const ringTop = 16.7;
const landing = 5.55;
const front = wallFace(museumOutline[17], museumOutline[16]);
const faceTop = (face, start, end, low, high, material, color, out) => {
  const p = (u, y) => face.P(u, y);
  quad4(out, material, p(start, low), p(end, low), p(end, high), p(start, high), color);
};

function entrance(out, detail) {
  const left = 3.25;
  const right = front.length - 1.75;
  faceTop(front, 0, left, 1.4, ringTop, 'wall', cream, out);
  faceTop(front, right, front.length, 1.4, ringTop, 'wall', cream, out);
  faceTop(front, left, right, 1.4, landing, 'wall', pale, out);
  faceTop(front, left, right, 13.45, ringTop, 'wall', pale, out);
  const aperture = wallFace(
    front.P(left, 0, -1.15).filter((_, i) => i !== 1),
    front.P(right, 0, -1.15).filter((_, i) => i !== 1),
  );
  fbox(out, 'wall', front, left - 0.2, left, landing, 13.45, -1.18, 0.08, pale);
  fbox(out, 'wall', front, right, right + 0.2, landing, 13.45, -1.18, 0.08, pale);
  fbox(out, 'wall', front, left, right, 13.45, 13.7, -1.18, 0.08, pale);
  fbox(out, 'step', front, left, right, landing - 0.18, landing, -1.18, 0, steps);
  const n = detail === 'master' ? 14 : detail === 'district' ? 7 : 3;
  for (let i = 0; i < n; i++) {
    const a = (aperture.length * i) / n;
    const b = (aperture.length * (i + 1)) / n;
    faceTop(aperture, a, b, landing, 13.45, 'glass', glass[i % 4], out);
    if (detail === 'skyline') continue;
    fbox(out, 'frame', aperture, a, a + 0.095, landing, 13.45, 0, 0.05, frame);
    fbox(out, 'frame', aperture, a, b, 8.7, 8.82, 0, 0.05, frame);
  }
  fbox(out, 'wall', front, 3.9, 28.1, 16.5, 17.2, -0.09, 1.58, pale);
  for (const u of detail === 'master' ? [4.4, 10.1, 16, 21.9, 27.5] : [4.4, 16, 27.5]) {
    const [x, , z] = front.P(u, 0, 1.0);
    lathe(
      out,
      'wall',
      [x, z],
      [
        [landing - 0.35, 0.43, 0.43],
        [landing + 0.1, 0.37, 0.37],
        [16.52, 0.29, 0.29],
      ],
      detail === 'master' ? 10 : 6,
      pale,
    );
  }
}

function sideShell(out, detail) {
  extrude(out, 'step', inside, ringBase, 1.4, ash, { top: false });
  for (let i = 0; i < inside.length; i++) {
    const a = inside[i];
    const b = inside[(i + 1) % inside.length];
    if (a === museumOutline[17] && b === museumOutline[16]) continue;
    const face = wallFace(a, b);
    const round =
      [12, 13, 14, 15, 16].includes(museumOutline.indexOf(a)) &&
      [12, 13, 14, 15, 16].includes(museumOutline.indexOf(b));
    if (round) {
      faceTop(face, 0, face.length, 1.4, 4.4, 'wall', cream, out);
      faceTop(face, 0, face.length, 4.4, 13.7, 'glass', glass[i % 4], out);
      faceTop(face, 0, face.length, 13.7, ringTop, 'wall', pale, out);
      if (detail !== 'skyline')
        for (let u = 1; u < face.length - 0.4; u += 1.1)
          fbox(out, 'frame', face, u, u + 0.085, 4.4, 13.7, 0, 0.045, frame);
      continue;
    }
    faceTop(face, 0, face.length, 1.4, ringTop, 'wall', i % 4 === 0 ? pale : cream, out);
    if (face.normal[1] > 0.75 && face.length > 17 && detail !== 'skyline') {
      const n = detail === 'master' ? 24 : 10;
      for (let j = 0; j < n; j++) {
        const u = 2 + ((face.length - 4) * j) / n;
        const v = u + ((face.length - 4) * 0.72) / n;
        tri(
          out,
          'relief',
          face.P(u, 4.1 + 0.45 * (j % 4), 0.065),
          face.P(v, 6.7, 0.075),
          face.P((u + v) / 2, 13.0 + 1.2 * Math.sin(j * 1.8), 0.11),
          relief[j % 4],
        );
      }
    }
  }
  const roofTriangles = [
    [1, 0, 20],
    [2, 1, 20],
    [3, 2, 20],
    [4, 3, 20],
    [5, 4, 20],
    [6, 5, 20],
    [7, 6, 20],
    [8, 7, 20],
    [9, 8, 20],
    [11, 10, 9],
    [12, 11, 9],
    [14, 13, 12],
    [15, 14, 12],
    [16, 15, 12],
    [17, 16, 12],
    [18, 17, 12],
    [19, 18, 12],
    [20, 19, 12],
    [9, 20, 12],
  ];
  for (const triangle of roofTriangles) {
    const [a, b, c] = triangle.map((i) => [museumOutline[i][0], ringTop, museumOutline[i][1]]);
    tri(out, 'roof', a, b, c, zinc[0]);
  }
}

function roofPoint(u, v, drop = 0) {
  const z = -21 + 56.75 * v;
  const apron = Math.max(0, (z - 29) / 6.75);
  const left = -22 - 10.7 * apron;
  const right = 20.8 - 4.0 * v;
  const x = left + (right - left) * u;
  const profile = u < 0.36 ? (u * 0.5) / 0.36 : 0.5 + ((u - 0.36) * 0.5) / 0.64;
  const curvedSpan = Math.sin(profile * Math.PI);
  const y = 17.22 + (7.8 - 1.65 * v) * curvedSpan + 0.35 * v + drop;
  return [x, y, z];
}

function saddle(out, detail) {
  const nx = detail === 'master' ? 28 : detail === 'district' ? 14 : 7;
  const nz = detail === 'master' ? 10 : detail === 'district' ? 5 : 3;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const u = i / nx,
        v = j / nz,
        nextU = (i + 1) / nx,
        nextV = (j + 1) / nz;
      const a = roofPoint(u, v),
        b = roofPoint(u, nextV),
        c = roofPoint(nextU, nextV),
        d = roofPoint(nextU, v);
      tri(out, 'roof', a, b, c, zinc[i % 4]);
      tri(out, 'roof', a, c, d, zinc[i % 4]);
      if (j === 0) {
        quad4(out, 'frame', a, d, roofPoint(nextU, v, -0.46), roofPoint(u, v, -0.46), frame);
        quad4(out, 'wall', [d[0], ringTop, d[2]], [a[0], ringTop, a[2]], a, d, pale);
      }
      if (j === nz - 1) {
        quad4(
          out,
          'frame',
          c,
          b,
          roofPoint(u, nextV, -0.46),
          roofPoint(nextU, nextV, -0.46),
          frame,
        );
        quad4(out, 'glass', [b[0], ringTop, b[2]], [c[0], ringTop, c[2]], c, b, glass[i % 4]);
      }
      if (i === 0)
        quad4(out, 'frame', b, a, roofPoint(u, v, -0.46), roofPoint(u, nextV, -0.46), frame);
      if (i === nx - 1)
        quad4(
          out,
          'frame',
          d,
          c,
          roofPoint(nextU, nextV, -0.46),
          roofPoint(nextU, v, -0.46),
          frame,
        );
      if (j === nz - 1 && detail !== 'skyline') beam(out, 'roof', b, c, 0.17, 0.2, zinc[1]);
    }
}

// The two-storey public stair lies in front of the exhibition hall and stops before the campus road.
const toe = 54.15;
const frontZ = (x) => front.origin[1] + ((x - front.origin[0]) * front.along[1]) / front.along[0];
const stepGrade = [
  [-31.2, 0.295],
  [-27, 0.605],
  [-21, 0.99],
  [-15, 1.28],
  [-9, 1.55],
  [-5.35, 1.673],
];
export const stairOutline = [
  [stepGrade[0][0], frontZ(stepGrade[0][0])],
  [stepGrade.at(-1)[0], frontZ(stepGrade.at(-1)[0])],
  [stepGrade.at(-1)[0], toe],
  [stepGrade[0][0], toe],
];
function stair(out, detail) {
  const count = detail === 'skyline' ? 4 : detail === 'district' ? 10 : 22;
  for (let col = 1; col < stepGrade.length; col++) {
    const [a, ay] = stepGrade[col - 1];
    const [b, by] = stepGrade[col];
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const u = (i + 1) / count;
      const elevation = i / (count - 1);
      const prev = (i - 1) / (count - 1);
      const startA = toe + (frontZ(a) - 0.06 - toe) * t;
      const startB = toe + (frontZ(b) - 0.06 - toe) * t;
      const endA = toe + (frontZ(a) - 0.06 - toe) * u;
      const endB = toe + (frontZ(b) - 0.06 - toe) * u;
      const topA = ay + (landing - ay) * elevation;
      const topB = by + (landing - by) * elevation;
      quad4(
        out,
        'step',
        [a, topA, startA],
        [b, topB, startB],
        [b, topB, endB],
        [a, topA, endA],
        steps,
      );
      const prevA = i > 0 ? ay + (landing - ay) * prev : ay - 0.9;
      const prevB = i > 0 ? by + (landing - by) * prev : by - 0.9;
      quad4(
        out,
        'step',
        [a, prevA, startA],
        [b, prevB, startB],
        [b, topB, startB],
        [a, topA, startA],
        ash,
      );
      if (col === 1)
        quad4(
          out,
          'step',
          [a, -0.9, endA],
          [a, -0.9, startA],
          [a, topA, startA],
          [a, topA, endA],
          ash,
        );
      if (col === stepGrade.length - 1)
        quad4(
          out,
          'step',
          [b, -0.9, startB],
          [b, -0.9, endB],
          [b, topB, endB],
          [b, topB, startB],
          ash,
        );
    }
  }
}

// Stone forecourt contact stations are measured in the normal-grade retained viewer.
const apronRows = [54.15, 56.9, 60.1, 63.25, 65.15];
const apronHeights = [
  [0.2387, 0.2505, 0.2743, 0.2977, 0.2567],
  [0.534, 0.5439, 0.5552, 0.5663, 0.5746],
  [0.9182, 0.9117, 0.9044, 0.8972, 0.8928],
  [1.2091, 1.2147, 1.2212, 1.2245, 1.2202],
  [1.4804, 1.4861, 1.4925, 1.4988, 1.4995],
  [1.6415, 1.6377, 1.6243, 1.611, 1.603],
];
export const apronOutline = [
  [stepGrade[0][0], apronRows[0]],
  [stepGrade.at(-1)[0], apronRows[0]],
  [stepGrade.at(-1)[0], apronRows.at(-1)],
  [stepGrade[0][0], apronRows.at(-1)],
];
function forecourt(out) {
  const flagstones = [rgb('b4afa1'), rgb('bab5a8'), rgb('b1ac9f'), rgb('b8b3a6')];
  const point = (i, j) => [stepGrade[i][0], apronHeights[i][j], apronRows[j]];
  const ground = ([x, y, z]) => [x, y - 0.24, z];
  for (let i = 1; i < stepGrade.length; i++) {
    for (let j = 1; j < apronRows.length; j++) {
      const a = point(i - 1, j - 1),
        b = point(i - 1, j);
      const c = point(i, j),
        d = point(i, j - 1);
      quad4(out, 'step', a, b, c, d, flagstones[(j + (i % 2)) % 4]);
      if (i === 1) quad4(out, 'step', b, a, ground(a), ground(b), ash);
      if (i === stepGrade.length - 1) quad4(out, 'step', d, c, ground(c), ground(d), ash);
      if (j === apronRows.length - 1) quad4(out, 'step', c, b, ground(b), ground(c), ash);
    }
  }
}

function make(out, detail) {
  sideShell(out, detail);
  entrance(out, detail);
  saddle(out, detail);
  stair(out, detail);
  forecourt(out);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
