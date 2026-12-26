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
const entry = rgb('222b2e');
const poolLip = rgb('7f8fce');
const sill = rgb('d9dcdc');
const recess = rgb('2b3134');
const band = rgb('5c5f5d');
// The three lowest rows look greener in every photograph: the dark ground shows through them.
const low = ['4b7a80', '50808a', '4e7c86', '548489', '4a7781'].map(rgb);
const shading = [
  ['50768d', '557c92', '537990', '5a8096', '52768c'],
  ['47657b', '4c6d83', '4a667d', '506d82', '45677d'],
  ['486176', '45617b', '49647b', '4b687c', '4b6477'],
  ['53758a', '547a92', '56798b', '577b91', '507387'],
].map((colors) => colors.map(rgb));
const halfX = 18.025;
const halfZ = 18.71;
const base = 0.25;
const crown = 22.8;
// Twenty-one panes along each side: eight, the five over the entrance, and eight again.
const panes = 21;
const row = (crown - base) / panes;
const entryTop = base + 2 * row;
const entryHalfBase = (halfX * 5) / panes;
const entryHalfTop = (halfX * 4) / panes;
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

/** Lozenge panes whose seams run parallel to the slanting edges, as on the real shell. */
function glazing(out, detail) {
  const count = detail ? panes : panes / 3;
  const step = (crown - base) / count;
  const gap = [0.02, 0.014, 0.016, 0.018][detail];
  for (let side = 0; side < 4; side++) {
    const half = side % 2 ? halfZ : halfX;
    const wide = (2 * half) / count;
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
    // Seam crossing `k` on the level line `r` steps above the foot.
    const knot = (r, k) => [-half + (k + r / 2) * wide, base + r * step];
    for (let r = -1; r < count - 1; r++)
      for (let k = 0; k < count - 1 - r; k++) {
        const pane =
          r < 0
            ? k < count
              ? [knot(0, k), knot(0, k + 1), knot(1, k)]
              : null
            : k < count - 1 - r
              ? [knot(r, k + 1), knot(r + 1, k + 1), knot(r + 2, k), knot(r + 1, k)]
              : null;
        if (!pane) continue;
        const centre = [0, 1].map((i) => pane.reduce((n, q) => n + q[i], 0) / pane.length);
        const small = pane.map((q) => {
          const d = [q[0] - centre[0], q[1] - centre[1]];
          const l = Math.hypot(...d);
          return [centre[0] + d[0] * (1 - (gap * 1.5) / l), centre[1] + d[1] * (1 - (gap * 1.5) / l)];
        });
        const top = Math.max(...pane.map((q) => q[1]));
        const tints = top < base + 3.1 * row ? low : shading[side];
        const color = tints[(((r * 11 + k * 7) % 5) + 5) % 5];
        for (const piece of side === 0 && small.some((q) => q[1] < entryTop) ? face : [null]) {
          const region = piece ? intersectConvex(small, piece) : small;
          if (region.length >= 3) polygon(region, 0.014, color);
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
      // Three smoke vents, framed triangles that hang point down from the seam lines.
      for (const [r, k] of [
        [18, 1],
        [16, 1],
        [16, 3],
      ]) {
        const vent = [knot(r, k), knot(r, k + 1), knot(r - 1, k + 1)];
        for (let i = 0; i < 3; i++)
          beam(
            out,
            'steel',
            facePoint(side, vent[i], 0.04),
            facePoint(side, vent[(i + 1) % 3], 0.04),
            0.075,
            0.05,
            entry,
          );
      }
    }
  }
  if (detail) beam(out, 'steel', [0, crown - 0.05, 0], [0, crown + 1.5, 0], 0.07, 0.07, trim);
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
    const pts = [side[0], side[1], inside[1], inside[0]];
    // Both cheeks look towards the middle of the entrance.
    let n = normalFor(...pts);
    if (n[0] * side[0][0] > 0) n = n.map((v) => -v);
    quad(out, 'steel', pts, n, fascia);
    beam(out, 'steel', side[0], side[1], 0.13, 0.13, sill);
  }
  const canopy = [
    [-entryHalfTop, entryTop, thresholdZ],
    [entryHalfTop, entryTop, thresholdZ],
    [entryHalfTop, entryTop, outerDoor],
    [-entryHalfTop, entryTop, outerDoor],
  ];
  quad(out, 'steel', canopy, [0, -1, 0], fascia);
  beam(
    out,
    'steel',
    [-entryHalfTop, entryTop, outerDoor],
    [entryHalfTop, entryTop, outerDoor],
    0.13,
    0.13,
    sill,
  );
  box(
    out,
    'glass',
    [-entryHalfTop, entryFloor, thresholdZ - 0.15],
    [entryHalfTop, entryTop, thresholdZ],
    entry,
  );
  // The wall round the doors fills the slanting corners beside them.
  const back = [
    [-entryHalfBase, entryFloor, thresholdZ - 0.06],
    [entryHalfBase, entryFloor, thresholdZ - 0.06],
    [entryHalfTop, entryTop, thresholdZ - 0.06],
    [-entryHalfTop, entryTop, thresholdZ - 0.06],
  ];
  quad(out, 'glass', back, [0, 0, 1], entry);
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
      [-3.282, 19.002],
      [-2.837, 43.634],
      [-18.616, 25.448],
      [-18.456, 18.506],
    ],
    [
      [17.872, 19.001],
      [16.375, 29.965],
      [2.411, 43.694],
      [3.015, 19.074],
    ],
  ];
  for (const rim of pools) {
    const rimPoints = (level) =>
      rim.map(([x, z]) => [x, level + 0.19 * Math.max(0, (z - 19) / 25), z]);
    // Rims on three sides only: along the pyramid the water meets the dark joint under the glass.
    // They reach down into the ground, which falls away on the west side.
    beamPath(out, 'stone', rimPoints(-0.27), 0.37, 1.15, pavement);
    beamPath(out, 'steel', rimPoints(0.315), 0.31, 0.056, poolLip);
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
  if (detail)
    for (const z of [24.6, 30.4, 36.2, 42])
      box(out, 'stone', [-2.6, 0.2, z - 0.3], [2.16, z > 30 ? 0.415 : 0.365, z + 0.3], band);
}

function buildPyramid(out, detail) {
  box(out, 'stone', [-halfX, -1.72, -halfZ], [halfX, 0.245, 13.95], wall);
  box(out, 'stone', [-halfX, -1.72, 13.95], [-4.02, 0.245, halfZ], wall);
  box(out, 'stone', [4.02, -1.72, 13.95], [halfX, 0.245, halfZ], wall);
  // White sill under the glass, over the dark joint towards the basins.
  if (detail) {
    for (const [a, b] of [
      [-halfX, -4.35],
      [4.35, halfX],
    ]) {
      box(out, 'steel', [a, 0.14, halfZ - 0.05], [b, 0.25, halfZ + 0.07], sill);
      box(out, 'stone', [a, -0.9, halfZ - 0.05], [b, 0.14, halfZ + 0.03], recess);
      box(out, 'stone', [a, -0.9, halfZ], [b, 0.02, halfZ + 0.42], recess);
    }
    box(out, 'steel', [-halfX - 0.07, 0.14, -halfZ], [-halfX + 0.05, 0.25, halfZ], sill);
    box(out, 'steel', [halfX - 0.05, 0.14, -halfZ], [halfX + 0.07, 0.25, halfZ], sill);
    box(out, 'steel', [-halfX, 0.14, -halfZ - 0.07], [halfX, 0.25, -halfZ + 0.05], sill);
  }
  glazing(out, detail);
  approach(out, detail);
}

export const buildSkyline = (out) => buildPyramid(out, 0);
export const buildDistrict = (out) => buildPyramid(out, 1);
export const buildStreet = (out) => buildPyramid(out, 2);
export const buildCloseup = (out) => buildPyramid(out, 3);
