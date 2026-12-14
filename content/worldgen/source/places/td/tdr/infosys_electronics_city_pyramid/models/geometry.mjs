/** Architectural shell, recessed studio entry and paired reflecting basins. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.82 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.38, roughness: 0.52 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue studio glazing',
    roughness: 0.32,
    metallic: 0.32,
  },
};

const white = 'palette:#ffffff';
const wall = rgb('737972');
const pavement = rgb('a2a095');
const trim = rgb('738894');
const fascia = rgb('344654');
const seam = rgb('344755');
const entry = rgb('334952');
const poolLip = rgb('6b8a9e');
const shading = [
  ['50768d', '557c92', '537990', '5a8096', '52768c'],
  ['47657b', '4c6d83', '4a667d', '506d82', '45677d'],
  ['486176', '45617b', '49647b', '4b687c', '4b6477'],
  ['53758a', '547a92', '56798b', '577b91', '507387'],
].map((colors) => colors.map(rgb));
const halfX = 18.025;
const halfZ = 18.71;
const base = 0.25;
const crown = 22;
const entryTop = 2.77;
const entryHalfBase = 4.05;
const entryHalfTop = 3.48;
const frontZ = (y) => (halfZ * (crown - y)) / (crown - base);

function facePoint(side, [x, y], offset = 0) {
  const scale = (crown - y) / (crown - base);
  if (side === 0) return [x, y, halfZ * scale + offset];
  if (side === 1) return [halfX * scale + offset, y, -x];
  if (side === 2) return [-x, y, -halfZ * scale - offset];
  return [-halfX * scale - offset, y, x];
}

function apertureFaces(half, front) {
  if (!front)
    return [
      [
        [-half, base],
        [half, base],
        [0, crown],
      ],
    ];
  const top = (half * (crown - entryTop)) / (crown - base);
  return [
    [
      [-half, base],
      [-entryHalfBase, base],
      [-entryHalfTop, entryTop],
      [-top, entryTop],
    ],
    [
      [entryHalfBase, base],
      [half, base],
      [top, entryTop],
      [entryHalfTop, entryTop],
    ],
    [
      [-top, entryTop],
      [top, entryTop],
      [0, crown],
    ],
  ];
}

function intersectConvex(subject, region) {
  let points = subject;
  for (let i = 0; i < region.length && points.length; i++) {
    const a = region[i],
      b = region[(i + 1) % region.length];
    const signed = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const clipped = [];
    for (let j = 0; j < points.length; j++) {
      const p = points[(j + points.length - 1) % points.length],
        q = points[j];
      const dp = signed(p),
        dq = signed(q);
      if (dp > 0 !== dq > 0) {
        const mix = dp / (dp - dq);
        clipped.push([p[0] + (q[0] - p[0]) * mix, p[1] + (q[1] - p[1]) * mix]);
      }
      if (dq > 0) clipped.push(q);
    }
    points = clipped.filter(
      (p, j) =>
        Math.hypot(
          p[0] - clipped[(j + clipped.length - 1) % clipped.length][0],
          p[1] - clipped[(j + clipped.length - 1) % clipped.length][1],
        ) > 0.0001,
    );
  }
  const area = points.reduce((n, [x, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    return n + x * v - y * u;
  }, 0);
  return area > 0.0003 ? points : [];
}

function glazing(out, detail) {
  const spacing = [5.1, 3.38, 2.6, 2.27][detail];
  const point = (u, v) => [(u + v) / 2, base + (u - v) / 1.6];
  for (let side = 0; side < 4; side++) {
    const half = side % 2 ? halfZ : halfX;
    const face = apertureFaces(half, side === 0);
    const normal = normalFor(
      ...[
        [-half, base],
        [half, base],
        [0, crown],
      ].map((p) => facePoint(side, p)),
    );
    function polygon(region, offset, color) {
      const points = region.map((p) => facePoint(side, p, offset));
      out.addConvexPolygon('glass', white, points, normal, (p) => [p[0], p[1]], color);
    }
    for (const piece of face) polygon(piece, 0, seam);
    for (
      let i = -Math.ceil(half / spacing);
      i < Math.ceil(((crown - base) * 0.8) / spacing) + 2;
      i++
    ) {
      for (
        let j = -Math.ceil(((crown - base) * 0.8) / spacing) - 2;
        j < Math.ceil(half / spacing);
        j++
      ) {
        const gap = detail > 1 ? 0.0135 : 0.008;
        const l = i * spacing + gap,
          r = (i + 1) * spacing - gap,
          b = j * spacing + gap,
          t = (j + 1) * spacing - gap;
        const pane = [point(l, b), point(l, t), point(r, t), point(r, b)];
        for (const piece of face) {
          const region = intersectConvex(pane, piece);
          if (region.length >= 3)
            polygon(region, 0.014, shading[side][(((i * 11 + j * 7) % 5) + 5) % 5]);
        }
      }
    }
    beam(
      out,
      'steel',
      facePoint(side, [-half, base], 0.006),
      facePoint(side, [0, crown], 0.04),
      0.099,
      0.075,
      trim,
    );
    if (detail >= 2) {
      for (const [x, y] of [
        [-0.4, 18.7],
        [-2.0, 15.9],
        [1.55, 15.9],
      ]) {
        const vent = [
          [x - 0.57, y + 0.16],
          [x + 0.57, y + 0.16],
          [x, y + 0.87],
        ];
        polygon(vent, 0.025, entry);
      }
    }
  }
}

function horizontal(out, slot, outline, upper, lower, color) {
  loft(
    out,
    slot,
    [lower, upper].map((y) => outline.map(([x, z]) => [x, y, z])),
    color,
  );
}

function approach(out, detail) {
  const thresholdZ = 14.44;
  const entryFloor = 0.16;
  const outerDoor = frontZ(entryTop);
  const recessCorners = [
    [-entryHalfBase, entryFloor, halfZ],
    [-entryHalfTop, entryTop, outerDoor],
  ];
  for (const sign of [-1, 1]) {
    const side = recessCorners.map(([x, y, z]) => [x * sign, y, z]);
    const inside = side.map(([x, y]) => [x, y, thresholdZ]);
    let pts = [side[0], side[1], inside[1], inside[0]];
    if (sign === -1) pts = pts.reverse();
    quad(out, 'steel', pts, normalFor(...pts), fascia);
  }
  const canopy = [
    [-entryHalfTop, entryTop, thresholdZ],
    [entryHalfTop, entryTop, thresholdZ],
    [entryHalfTop, entryTop, outerDoor],
    [-entryHalfTop, entryTop, outerDoor],
  ];
  quad(out, 'steel', canopy, normalFor(...canopy), fascia);
  box(
    out,
    'glass',
    [-entryHalfTop, entryFloor, thresholdZ - 0.15],
    [entryHalfTop, entryTop, thresholdZ],
    entry,
  );
  for (const x of detail ? [-3.4, -2.27, -1.13, 0, 1.13, 2.27, 3.4] : [-3.4, 0, 3.4]) {
    beam(
      out,
      'steel',
      [x, entryFloor, thresholdZ + 0.018],
      [x, entryTop, thresholdZ + 0.018],
      0.087,
      0.09,
      trim,
    );
  }

  const pools = [
    [
      [-18.456, 18.506],
      [-3.282, 19.002],
      [-2.837, 43.634],
      [-18.616, 25.448],
    ],
    [
      [2.411, 43.694],
      [3.015, 19.074],
      [17.872, 19.001],
      [16.375, 29.965],
    ],
  ];
  for (const rim of pools) {
    const rimPoints = (level) =>
      rim.map(([x, z]) => [x, level + 0.19 * Math.max(0, (z - 19) / 25), z]);
    beamPath(out, 'stone', rimPoints(0.16), 0.37, 0.29, pavement, true);
    beamPath(out, 'steel', rimPoints(0.315), 0.088, 0.056, poolLip, true);
  }
  const path = (left, right, back, front, y) =>
    horizontal(
      out,
      'stone',
      [
        [left, back],
        [left, front],
        [right, front],
        [right, back],
      ],
      y,
      -0.73,
      pavement,
    );
  const rampBase = [
    [-2.66, -0.73, 22.84],
    [-2.66, -0.73, 44],
    [2.22, -0.73, 44],
    [2.22, -0.73, 22.84],
  ];
  const ramp = rampBase.map(([x, , z]) => [x, z > 30 ? 0.39 : 0.29, z]);
  loft(out, 'stone', [rampBase, ramp], pavement);
  path(-2.99, 2.71, 20.12, 23.4, 0.25);
  path(-3.37, 2.91, 17.6, 20.45, 0.2);
  path(-3.96, 3.69, thresholdZ, 17.88, entryFloor);
}

function buildPyramid(out, detail) {
  box(out, 'stone', [-halfX, -1.72, -halfZ], [halfX, 0.245, 13.95], wall);
  box(out, 'stone', [-halfX, -1.72, 13.95], [-4.02, 0.245, halfZ], wall);
  box(out, 'stone', [4.02, -1.72, 13.95], [halfX, 0.245, halfZ], wall);
  glazing(out, detail);
  approach(out, detail);
}

export const buildSkyline = (out) => buildPyramid(out, 0);
export const buildDistrict = (out) => buildPyramid(out, 1);
export const buildStreet = (out) => buildPyramid(out, 2);
export const buildCloseup = (out) => buildPyramid(out, 3);
