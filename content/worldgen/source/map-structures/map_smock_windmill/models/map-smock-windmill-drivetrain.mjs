import {
  beam,
  loft,
  normalFor,
  torus,
} from '../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const steel = [0.25, 0.24, 0.22];
const steelEdge = [0.35, 0.33, 0.3];
const timber = [0.39, 0.29, 0.18];
const gearTeeth = [0.66, 0.52, 0.35];
const caseTimber = [0.46, 0.33, 0.22];
const shaftTilt = (10 * Math.PI) / 180;
const shaftAxis = [0, Math.sin(shaftTilt), Math.cos(shaftTilt)];
const shaftRadial = [0, Math.cos(shaftTilt), -Math.sin(shaftTilt)];
const intersectionY = 19.2 - 4.6 * Math.tan(shaftTilt);
const brakeCenter = [0, intersectionY + 0.46 * shaftAxis[1], 0.46 * shaftAxis[2]];
const topDrivenY = brakeCenter[1] - 1.4 * shaftRadial[1];
const greatSpurY = 11.8;
const spurRadius = 1.3;
const nutRadius = (spurRadius * 20) / 56;
const stoneSpindleX = -(spurRadius + nutRadius);
const driveX = [1, 0, 0];
const up = [0, 1, 0];
const horizontalRadial = [0, 0, -1];

export const driveJoints = [
  {
    key: 'upright',
    name: 'UprightShaft',
    parent: 'base',
    origin: [0, topDrivenY, 0],
    axis: up,
    ratio: -2,
    yawRatio: 1,
  },
  {
    key: 'stone',
    name: 'RunnerStone',
    parent: 'base',
    origin: [stoneSpindleX, greatSpurY, 0],
    axis: up,
    ratio: 5.6,
    yawRatio: -2.8,
  },
];

const translate = (p, v, distance) => p.map((coordinate, axis) => coordinate + v[axis] * distance);
function wheel(out, { center, axis, radial, radius, teeth, spokes, faceTeeth = false, detailed }) {
  const angleAt = (i) => (i * Math.PI * 2) / teeth;
  const point = (angle, r, h = 0) =>
    translate(
      translate(translate(center, axis, h), driveX, Math.cos(angle) * r),
      radial,
      Math.sin(angle) * r,
    );
  const rim = (distance, sides) =>
    Array.from({ length: sides }, (_, i) => point((i * Math.PI * 2) / sides, distance));
  // One open cast ring with spokes, and a separate row of pale wooden teeth.
  const rimSides = detailed ? teeth : Math.min(teeth, 24);
  const inner = rim(radius - 0.17, rimSides);
  const outer = rim(radius - 0.035, rimSides);
  for (const [i, a] of inner.entries()) {
    const j = (i + 1) % rimSides;
    const annularStrip = [a, outer[i], outer[j], inner[j]];
    const [low, high] = [-0.075, 0.075].map((h) => annularStrip.map((p) => translate(p, axis, h)));
    const sides = [
      low.toReversed(),
      high,
      [low[1], low[2], high[2], high[1]],
      [low[3], low[0], high[0], high[3]],
    ];
    for (const side of sides) quad(out, 'trim', side, normalFor(side[0], side[1], side[2]), steel);
  }
  for (let i = 0; i < spokes; i++) {
    const a = (i * Math.PI * 2) / spokes;
    beam(out, 'trim', point(a, 0.05), point(a, radius - 0.105), 0.13, 0.12, steelEdge);
  }
  tube(out, 'trim', translate(center, axis, -0.16), translate(center, axis, 0.16), 0.18, steel, 16);
  for (let i = 0; i < teeth; i++) {
    const middle = angleAt(i),
      halfAngle = (Math.PI / teeth) * 0.44;
    const outside = faceTeeth ? radius + 0.0005 : radius + 0.047;
    const profile = (h, width) => [
      point(middle - halfAngle * width, radius - 0.105, h),
      point(middle - halfAngle * width, outside, h),
      point(middle + halfAngle * width, outside, h),
      point(middle + halfAngle * width, radius - 0.105, h),
    ];
    loft(out, 'timber', [profile(-0.072, 1), profile(faceTeeth ? 0.15 : 0.076, 0.85)], gearTeeth);
  }
}

function runnerAssembly(out, base, x) {
  const y = 12.25;
  tube(out, 'foundation', [x, y + 0.11, 0], [x, y + 0.39, 0], 0.69, [0.45, 0.41, 0.35], 32);
  tube(base, 'foundation', [x, y + 0.015, 0], [x, y + 0.103, 0], 0.7, [0.43, 0.41, 0.37], 32);
  torus(base, 'timber', [x, y + 0.23, 0], 0.73, 0.075, caseTimber, 32, 6);
  const trough = (r) => [
    [x - r, 0, -r],
    [x - r, 0, r],
    [x + r, 0, r],
    [x + r, 0, -r],
  ];
  const hopperRows = [
    [y + 0.46, 0.14],
    [y + 1.03, 0.43],
  ];
  const shell = (height, size) => trough(size).map((p) => [p[0], height, p[2]]);
  for (let side = 0; side < 4; side++) {
    const polygon = (height, size) => [
      shell(height, size)[side],
      shell(height, size)[(side + 1) % 4],
      shell(height + 0.05, size - 0.04)[(side + 1) % 4],
      shell(height + 0.05, size - 0.04)[side],
    ];
    loft(
      base,
      'timber',
      hopperRows.map(([height, size]) => polygon(height, size)),
      caseTimber,
    );
  }
  for (const dz of [-0.53, 0.53])
    beam(base, 'timber', [x - 0.73, y + 0.36, dz], [x + 0.73, y + 0.36, dz], 0.095, 0.13, timber);
  for (const dx of [-0.49, 0.49]) {
    for (const dz of [-0.53, 0.53]) {
      beam(
        base,
        'timber',
        [x + dx, y + 0.37, dz],
        [x + dx * 0.75, y + 0.91, dz * 0.73],
        0.085,
        0.085,
        caseTimber,
      );
    }
    beam(
      base,
      'timber',
      [x + dx * 0.75, y + 0.89, -0.4],
      [x + dx * 0.75, y + 0.89, 0.4],
      0.085,
      0.085,
      caseTimber,
    );
  }
  box(base, 'timber', [x - 0.13, y + 0.4, -0.12], [x + 0.13, y + 0.52, 0.34], caseTimber);
  for (const angle of [0.25, 1.82, 3.39, 4.96]) {
    const p = (a, r) => [x + r * Math.cos(a), y + 0.391, r * Math.sin(a)];
    quad(
      out,
      'foundation',
      [p(angle, 0.31), p(angle + 0.04, 0.31), p(angle + 0.31, 0.66), p(angle + 0.27, 0.66)],
      [0, 1, 0],
      [0.31, 0.29, 0.25],
    );
  }
}

export function buildMillingDrivetrain({ base, cap, windshaft, upright, stone }, detailed) {
  wheel(windshaft, {
    center: brakeCenter,
    axis: shaftAxis,
    radial: shaftRadial,
    radius: 1.4,
    teeth: 60,
    spokes: 6,
    faceTeeth: true,
    detailed,
  });
  const brakeOuter = (angle) => [
    1.48 * Math.cos(angle),
    brakeCenter[1] + 1.48 * shaftRadial[1] * Math.sin(angle),
    brakeCenter[2] + 1.48 * shaftRadial[2] * Math.sin(angle),
  ];
  for (let i = 0; i < 24; i++) {
    const angle = -0.22 + (i * 1.63 * Math.PI) / 24;
    beam(
      cap,
      'trim',
      brakeOuter(angle),
      brakeOuter(angle + (1.63 * Math.PI) / 24),
      0.11,
      0.15,
      [0.5, 0.31, 0.18],
    );
  }
  beam(cap, 'timber', [0.95, 18.6, 0.22], [2.1, 18.1, -1.05], 0.13, 0.19, timber);
  for (const z of [-2.06, 2.32]) {
    const y = intersectionY + z * Math.tan(shaftTilt);
    beam(cap, 'timber', [-2.28, y - 0.56, z], [2.28, y - 0.56, z], 0.31, 0.33, timber);
    box(cap, 'trim', [-0.45, y - 0.45, z - 0.245], [0.45, y - 0.26, z + 0.245], steel);
    const bearingPoint = (i, radius, advance) => {
      const angle = (i * Math.PI) / 8;
      return translate(
        translate(
          translate([0, y, z], driveX, radius * Math.cos(angle)),
          shaftRadial,
          radius * Math.sin(angle),
        ),
        shaftAxis,
        advance,
      );
    };
    for (let i = 0; i < 16; i++) {
      const strip = (advance) => [
        bearingPoint(i, 0.23, advance),
        bearingPoint(i, 0.33, advance),
        bearingPoint(i + 1, 0.33, advance),
        bearingPoint(i + 1, 0.23, advance),
      ];
      loft(cap, 'trim', [strip(-0.14), strip(0.14)], steel);
    }
    for (const x of [-0.34, 0.34])
      beam(cap, 'trim', [x, y - 0.32, z], [x * 0.68, y + 0.11, z], 0.09, 0.13, steel);
  }
  wheel(upright, {
    center: [0, topDrivenY, 0],
    axis: up,
    radial: horizontalRadial,
    radius: 0.7,
    teeth: 30,
    spokes: 4,
    detailed,
  });
  wheel(upright, {
    center: [0, greatSpurY, 0],
    axis: up,
    radial: horizontalRadial,
    radius: spurRadius,
    teeth: 56,
    spokes: 6,
    detailed,
  });
  beam(upright, 'timber', [0, 10.9, 0], [0, topDrivenY + 0.3, 0], 0.25, 0.25, timber);
  beam(base, 'timber', [0, 10.85, -2.85], [0, 10.85, 2.85], 0.29, 0.31, timber);
  box(base, 'trim', [-0.21, 10.97, -0.19], [0.21, 11.14, 0.19], steel);
  wheel(stone, {
    center: [stoneSpindleX, greatSpurY, 0],
    axis: up,
    radial: horizontalRadial,
    radius: nutRadius,
    teeth: 20,
    spokes: 4,
    detailed,
  });
  tube(stone, 'trim', [stoneSpindleX, 11.28, 0], [stoneSpindleX, 12.48, 0], 0.095, steel, 16);
  runnerAssembly(stone, base, stoneSpindleX);
}
