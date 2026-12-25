/** Single-plane extradosed span and its two pylons, each opening around a louvered bud. */
import {
  loft,
  normalize,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.82 },
  rails: { slot: 'trim', graph: 'metal_painted', metallic: 0.22, roughness: 0.58 },
  cable: { slot: 'trim', graph: 'metal_painted', metallic: 0.28, roughness: 0.52 },
  road: { slot: 'foundation', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.89 },
  lines: { slot: 'trim', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.84 },
};

const concrete = rgb('c2c6c2');
const whitewash = rgb('dfe1dc');
const louver = rgb('b9c3c0');
const louverGap = rgb('7d8a8a');
const soffit = rgb('b2b4ab');
const steel = rgb('aeb5b3');
const stays = rgb('dce6e4');
const asphalt = rgb('41484b');
const ivory = rgb('e3e3d5');
const dark = rgb('515759');
const yellow = rgb('c5a64d');
const deckY = 19;
const deckHalf = 12.98;
const pylonZ = 233.85 / 2;
export const eastJoint = pylonZ + 96;
export const westJoint = -pylonZ - 97.66;

export const placementElevation = 560.21;
const westDeckElevation = 577.69;
const eastDeckElevation = 580.71;
const crossGrade = (eastDeckElevation - westDeckElevation) / (eastJoint - westJoint);

export function roadY(station) {
  return westDeckElevation - placementElevation + (station - westJoint) * crossGrade;
}

// Keep the section-building coordinates above the published centre plane and use +X as
// the longitudinal placement axis. The gentle grade joins the retained road pair.
function placementFrame(out) {
  const point = ([x, y, station]) => [station, y + roadY(station) - deckY, -x];
  const normal = ([nx, ny, nz]) => normalize([nz - crossGrade * ny, ny, -nx]);
  const draw = (method) => (surface, ref, points, n, uv, color) =>
    out[method](surface, ref, points.map(point), normal(n), uv, color);
  return {
    addTriangle: draw('addTriangle'),
    addQuad: draw('addQuad'),
    addConvexPolygon: draw('addConvexPolygon'),
  };
}

function rectangle(y, halfWidth, centerZ, halfLength) {
  return [
    [halfWidth, y, centerZ + halfLength],
    [halfWidth, y, centerZ - halfLength],
    [-halfWidth, y, centerZ - halfLength],
    [-halfWidth, y, centerZ + halfLength],
  ];
}

function support(out, z, direction, detail) {
  const footing = direction > 0 ? 0 : 1.55;
  box(out, 'concrete', [-4.6, footing, z - 3.55], [4.6, footing + 1.2, z + 3.55], soffit);
  loft(
    out,
    'concrete',
    [rectangle(footing + 0.8, 3.5, z, 2.5), rectangle(deckY - 0.65, 2.25, z, 1.9)],
    soffit,
  );
  pylon(out, z, detail);
}

// Side view of the pylon over the deck, read from the daylight aerial photograph and scaled by
// the published 28 m of its concrete part: [height, half-length].
const shaft = [
  [-0.15, 2.7],
  [9, 2.6],
  [15.5, 2.9],
  [18.4, 3.4],
  [22, 4.6],
  [25.2, 6.3],
  [27.1, 7],
  [28, 6.75],
];
const fork = 18.4; // The shaft opens here and holds the louvered bud.
const bud = [
  [fork, 0],
  [28, 4.45],
  [30, 4.25],
  [33, 3.25],
  [35.8, 1.8],
  [38, 0.6],
];
const armHalf = 1.75;
const budHalf = 1.5;
const read = (line, h) => {
  const i = Math.max(
    1,
    line.findIndex(([y]) => y >= h),
  );
  const [a, b] = [line[i - 1], line[i]];
  return a[1] + ((b[1] - a[1]) * (h - a[0])) / (b[0] - a[0]);
};

function pylon(out, z, detail) {
  const face = (slot, points, toward, color) => {
    const placed = points.map(([x, h, along]) => [x, deckY + h, z + along]);
    const n = normalFor(...placed.slice(0, 3));
    if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) placed.reverse();
    quad(out, slot, placed, normalFor(...placed.slice(0, 3)), color);
  };
  const outer = detail.slices > 1 ? shaft : shaft.filter((_, i) => i !== 1 && i !== 2 && i !== 5);
  for (let i = 1; i < outer.length; i++) {
    const [low, a] = outer[i - 1];
    const [high, b] = outer[i];
    const inner = (h) => (h <= fork ? 0 : read(bud, h));
    for (const end of [-1, 1]) {
      // The outer edge that carries the stays, then the arm's two broad sides.
      face(
        'concrete',
        [
          [-armHalf, low, end * a],
          [armHalf, low, end * a],
          [armHalf, high, end * b],
          [-armHalf, high, end * b],
        ],
        [0, 0, end],
        whitewash,
      );
      for (const side of [-1, 1]) {
        face(
          'concrete',
          [
            [side * armHalf, low, end * inner(low)],
            [side * armHalf, low, end * a],
            [side * armHalf, high, end * b],
            [side * armHalf, high, end * inner(high)],
          ],
          [side, 0, 0],
          whitewash,
        );
        if (low < fork) continue;
        // The step from the arm in to the bud.
        face(
          'concrete',
          [
            [side * armHalf, low, end * inner(low)],
            [side * armHalf, high, end * inner(high)],
            [side * budHalf, high, end * inner(high)],
            [side * budHalf, low, end * inner(low)],
          ],
          [0, 1, -end],
          whitewash,
        );
      }
    }
  }
  for (const end of [-1, 1]) {
    const [h, b] = shaft.at(-1);
    face(
      'concrete',
      [
        [-armHalf, h, end * read(bud, h)],
        [armHalf, h, end * read(bud, h)],
        [armHalf, h, end * b],
        [-armHalf, h, end * b],
      ],
      [0, 1, 0],
      whitewash,
    );
  }
  for (let i = 1; i < bud.length; i++) {
    const [low, a] = bud[i - 1];
    const [high, b] = bud[i];
    for (const side of [-1, 1]) {
      if (a === 0) {
        const points = [
          [side * budHalf, deckY + low, z],
          [side * budHalf, deckY + high, z + b],
          [side * budHalf, deckY + high, z - b],
        ];
        if (normalFor(...points)[0] * side < 0) points.reverse();
        out.addTriangle(
          'rails',
          'palette:#ffffff',
          points,
          normalFor(...points),
          [
            [0, 0],
            [1, 0],
            [1, 1],
          ],
          louver,
        );
      } else {
        face(
          'rails',
          [
            [side * budHalf, low, -a],
            [side * budHalf, low, a],
            [side * budHalf, high, b],
            [side * budHalf, high, -b],
          ],
          [side, 0, 0],
          louver,
        );
      }
    }
    if (a === 0) continue;
    for (const end of [-1, 1]) {
      face(
        'rails',
        [
          [-budHalf, low, end * a],
          [budHalf, low, end * a],
          [budHalf, high, end * b],
          [-budHalf, high, end * b],
        ],
        [0, 0.2, end],
        whitewash,
      );
    }
  }
  const [tip, half] = bud.at(-1);
  face(
    'rails',
    [
      [-budHalf, tip, -half],
      [budHalf, tip, -half],
      [budHalf, tip, half],
      [-budHalf, tip, half],
    ],
    [0, 1, 0],
    whitewash,
  );
  if (detail.slices < 3) return;
  const gap = detail.slices > 3 ? 1.3 : 2.6;
  for (let h = fork + 2; h < tip - 1; h += gap) {
    const reach = Math.min(read(bud, h), read(bud, h + 0.28)) - 0.12;
    for (const side of [-1, 1]) {
      face(
        'rails',
        [
          [side * (budHalf + 0.05), h, -reach],
          [side * (budHalf + 0.05), h, reach],
          [side * (budHalf + 0.05), h + 0.28, reach],
          [side * (budHalf + 0.05), h + 0.28, -reach],
        ],
        [side, 0, 0],
        louverGap,
      );
    }
  }
  // The shallow upright groove in the middle of each broad side.
  for (const side of [-1, 1]) {
    face(
      'concrete',
      [
        [side * (armHalf + 0.04), 0.4, -0.16],
        [side * (armHalf + 0.04), 0.4, 0.16],
        [side * (armHalf + 0.04), fork - 0.6, 0.16],
        [side * (armHalf + 0.04), fork - 0.6, -0.16],
      ],
      [side, 0, 0],
      soffit,
    );
  }
}

function deckSection(z) {
  const proximity = Math.max(0, 1 - Math.abs(Math.abs(z) - pylonZ) / 99);
  const bottom = 16.45 - 3.9 * proximity * proximity;
  return [
    [-deckHalf, 18.95],
    [-deckHalf, 18.37],
    [-9.8, 17.72],
    [-3.2, bottom],
    [3.2, bottom],
    [9.8, 17.72],
    [deckHalf, 18.37],
    [deckHalf, 18.95],
  ].map(([x, y]) => [x, y, z]);
}

const curb = (width, side) => Math.min(width * side, (width + 0.43) * side);

function deck(out, detail) {
  const samples = [westJoint, -pylonZ, 0, pylonZ, eastJoint];
  const sections = samples.flatMap((a, i) =>
    i === samples.length - 1
      ? [a]
      : Array.from(
          { length: detail.slices },
          (_, j) => a + ((samples[i + 1] - a) * j) / detail.slices,
        ),
  );
  for (let i = 1; i < sections.length; i++) {
    const firstZ = sections[i - 1];
    const nextZ = sections[i];
    const a = deckSection(firstZ);
    const b = deckSection(nextZ);
    for (let j = 0; j < a.length; j++) {
      const k = (j + 1) % a.length;
      const points = [a[j], a[k], b[k], b[j]];
      quad(out, 'concrete', points, normalFor(...points.slice(0, 3)), j === 7 ? concrete : soffit);
    }
    for (const [x0, x1] of [
      [-11.08, -0.72],
      [0.72, 11.08],
    ]) {
      quad(
        out,
        'road',
        [
          [x0, deckY, nextZ],
          [x1, deckY, nextZ],
          [x1, deckY, firstZ],
          [x0, deckY, firstZ],
        ],
        [0, 1, 0],
        asphalt,
      );
    }
    for (const side of [-1, 1]) {
      const outer = curb(12.5, side);
      const inner = curb(10.8, side);
      box(out, 'concrete', [outer, 18.76, firstZ], [outer + 0.43, 19.67, nextZ], concrete);
      box(out, 'rails', [outer, 20.18, firstZ], [outer + 0.19, 20.38, nextZ], steel);
      box(out, 'concrete', [inner, 18.95, firstZ], [inner + 0.43, 19.56, nextZ], dark);
      if (detail.markings === 0) continue;
      const edge = 10.53 * side;
      box(out, 'lines', [edge - 0.067, deckY, firstZ], [edge + 0.067, deckY + 0.01, nextZ], ivory);
    }
    box(out, 'concrete', [-0.7, 18.76, firstZ], [0.7, 19.84, nextZ], soffit);
  }
  for (const z of [westJoint, eastJoint]) {
    const profile = deckSection(z);
    for (let i = 1; i < profile.length - 1; i++) {
      const points =
        z === eastJoint
          ? [profile[0], profile[i], profile[i + 1]]
          : [profile[0], profile[i + 1], profile[i]];
      out.addTriangle(
        'concrete',
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        soffit,
      );
    }
  }
  for (const direction of [-1, 1]) {
    const outer = curb(12.5, direction);
    const inner = curb(10.8, direction);
    for (let z = westJoint + 3; z < eastJoint; z += detail.railStep) {
      box(out, 'rails', [outer, 19.55, z - 0.07], [outer + 0.19, 20.34, z + 0.07], steel);
    }
    if (detail.markings === 0) continue;
    for (let z = westJoint + 2; z < eastJoint - 5; z += detail.markings) {
      box(out, 'lines', [inner + 0.015, 19.31, z], [inner + 0.4, 19.564, z + 2.6], yellow);
      for (const link of [4.0, 7.33]) {
        const x = link * direction;
        box(out, 'lines', [x - 0.057, deckY, z], [x + 0.057, deckY + 0.012, z + 3], ivory);
      }
    }
  }
  for (const z of [westJoint + 2.8, eastJoint - 2.8]) {
    box(out, 'concrete', [-8.5, 4.2, z - 2.6], [8.5, 16.9, z + 2.6], soffit);
    box(out, 'concrete', [-11.8, 16.7, z - 3.0], [11.8, 18.35, z + 3.0], concrete);
  }
}

function cableFans(out, detail) {
  for (const shore of [-1, 1]) {
    const z = pylonZ * shore;
    support(out, z, shore, detail);
    for (const sign of [-1, 1]) {
      const reach = sign === shore ? 91 : 106.5;
      for (let i = 0; i < detail.cables; i++) {
        const fraction = i / (detail.cables - 1);
        const toe = z + sign * (13 + (reach - 13) * fraction);
        const height = 10.8 + fraction * 13;
        const head = z + sign * (read(shaft, height) - 0.15);
        tube(
          out,
          'cable',
          [0, 19.67, toe],
          [0, deckY + height, head],
          detail.cableRadius,
          stays,
          detail.sides,
        );
        if (detail.slices > 3)
          box(out, 'concrete', [-0.37, 19.74, toe - 0.32], [0.37, 20.22, toe + 0.32], soffit);
      }
    }
  }
}

function build(out, detail) {
  const frame = placementFrame(out);
  deck(frame, detail);
  cableFans(frame, detail);
}

export const buildSkyline = (out) =>
  build(out, { slices: 1, markings: 0, railStep: 460, cables: 5, cableRadius: 0.22, sides: 3 });
export const buildDistrict = (out) =>
  build(out, { slices: 3, markings: 27, railStep: 30, cables: 9, cableRadius: 0.17, sides: 4 });
export const buildStreet = (out) =>
  build(out, { slices: 5, markings: 17, railStep: 12, cables: 13, cableRadius: 0.13, sides: 5 });
export const buildCloseup = (out) =>
  build(out, { slices: 8, markings: 9, railStep: 6, cables: 13, cableRadius: 0.105, sides: 6 });
