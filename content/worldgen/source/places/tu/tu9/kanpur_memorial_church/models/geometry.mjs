/** All Souls' red masonry church, with its attached southwest campanile. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
  roof,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.89 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.91 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.73 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4c5153',
    name: 'Stained and dark lancet glass',
    roughness: 0.41,
  },
};

const brick = rgb('a45f4d'),
  darkBrick = rgb('8e5144'),
  brickShade = rgb('985b4b');
const red = rgb('ae6950'),
  tan = rgb('cfb28b'),
  pale = rgb('d4be9a');
const slate = rgb('606760'),
  glass = rgb('47524f'),
  dark = rgb('414946'),
  step = rgb('a19884');

const west =
  (z) =>
  (u, y, d = 0) => [u, y, z + d];
const east =
  (z) =>
  (u, y, d = 0) => [-u, y, z - d];
const north =
  (x) =>
  (u, y, d = 0) => [x + d, y, -u];
const south =
  (x) =>
  (u, y, d = 0) => [x - d, y, u];

function masonry(out, slot, x0, x1, z0, z1, y0, y1, color) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
}

function curve(x, y, width, height, pointed, n) {
  const r = width / 2;
  if (!pointed)
    return Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [x + r * Math.cos(a), y + height * Math.sin(a)];
    });
  return Array.from({ length: n + 1 }, (_, i) => {
    const q = 1 - (2 * i) / n;
    return [x + r * q, y + height * (1 - Math.pow(Math.abs(q), 1.62))];
  });
}

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points), color);
}

function lancet(out, plane, x, y, w, h, detail, pointed = true, topColor = tan) {
  const riser = h * (pointed ? 0.63 : 0.54);
  const parts = [4, 6, 8, 10][detail];
  const arch = curve(x, y + riser, w, h - riser, pointed, parts);
  const frame = curve(x, y + riser, w + 0.15, h - riser + 0.07, pointed, parts);
  const r = w / 2;
  const polygon = [[x - r, y], [x + r, y], ...arch].map(([u, v]) => plane(u, v, 0.044));
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    polygon,
    normalFor(...polygon),
    (p) => [p[0] + p[2], p[1]],
    glass,
  );
  if (detail === 0) return;
  if (detail === 1) {
    const trim = [[x - r - 0.08, y - 0.1], [x + r + 0.08, y - 0.1], ...frame].map(([u, v]) =>
      plane(u, v, 0.027),
    );
    out.addConvexPolygon(
      'stone',
      'palette:#ffffff',
      trim,
      normalFor(...trim),
      (p) => [p[0] + p[2], p[1]],
      topColor,
    );
    return;
  }
  const arc = frame.map(([u, v]) => plane(u, v, 0.092));
  beamPath(out, 'stone', arc, 0.14, 0.18, topColor);
  for (const s of [-1, 1]) {
    const edge = x + s * (r + 0.078);
    beam(
      out,
      'stone',
      plane(edge, y - 0.04, 0.096),
      plane(edge, y + riser, 0.096),
      0.16,
      0.17,
      topColor,
    );
  }
  beam(
    out,
    'stone',
    plane(x - r - 0.17, y - 0.12, 0.115),
    plane(x + r + 0.17, y - 0.12, 0.115),
    0.16,
    0.16,
    topColor,
  );
  if (detail > 1)
    beam(out, 'metal', plane(x, y, 0.073), plane(x, y + h - 0.06, 0.073), 0.06, 0.07, dark);
}

function rose(out, plane, x, y, r, detail) {
  const n = [8, 16, 20, 24][detail];
  const p = (r, a, d) => plane(x + r * Math.cos(a), y + r * Math.sin(a), d);
  const inner = Array.from({ length: n }, (_, i) => p(r, (2 * Math.PI * i) / n, 0.055));
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    inner,
    normalFor(...inner),
    (v) => [v[0], v[1]],
    glass,
  );
  if (detail === 0) return;
  const border = Array.from({ length: n }, (_, i) => p(r + 0.13, (2 * Math.PI * i) / n, 0.128));
  beamPath(out, 'stone', border, 0.19, 0.21, tan, true);
  const core = Array.from({ length: 12 }, (_, i) => p(r * 0.3, (2 * Math.PI * i) / 12, 0.152));
  beamPath(out, 'stone', core, 0.12, 0.13, pale, true);
  const rays = detail > 1 ? 12 : 8;
  for (let i = 0; i < rays; i++) {
    const a = (2 * Math.PI * i) / rays;
    beam(out, 'stone', p(r * 0.29, a, 0.15), p(r * 0.97, a, 0.15), 0.088, 0.12, pale);
  }
}

function aisles(out, detail) {
  for (const s of [-1, 1]) {
    const left = s < 0 ? -11.8 : 6.62,
      right = s < 0 ? -6.62 : 11.8;
    masonry(out, 'brick', left, right, -24.7, 23.65, 0.08, 8.3, brick);
    masonry(out, 'stone', left - 0.18, right + 0.18, -24.8, 23.78, 8.02, 8.3, tan);
    if (detail > 0)
      masonry(out, 'stone', left - 0.045, right + 0.045, -24.73, 23.69, 2.86, 3.03, tan);
    const x0 = s * 11.97,
      x1 = s * 6.52;
    const top = [
      [x0, 8.25, -25],
      [x0, 8.25, 24],
      [x1, 11.15, 24],
      [x1, 11.15, -25],
    ];
    panel(out, 'roof', s < 0 ? top : [...top].reverse(), slate);
    for (const [z, facing] of [
      [-24.72, -1],
      [23.67, 1],
    ]) {
      const triangle = [
        [x0, 8.29, z],
        [x1, 8.29, z],
        [x1, 11.15, z],
      ];
      const edge = facing * s < 0 ? triangle : [...triangle].reverse();
      out.addConvexPolygon(
        'brick',
        'palette:#ffffff',
        edge,
        normalFor(...edge),
        (p) => [p[0], p[1]],
        brickShade,
      );
    }

    const pane = s > 0 ? north(11.8) : south(-11.8);
    const high = s > 0 ? north(6.88) : south(-6.88);
    if (detail > 0) {
      const bays = [-21, -15.6, 0, 5.4, 10.8, 16.2, 21.6];
      for (const z of bays) {
        const sign = s > 0 ? -1 : 1;
        lancet(out, pane, z * sign, 3.05, 1.26, 3.59, detail);
        lancet(out, high, z * sign, 11.05, 1.0, 2.55, detail);
      }
    }
    for (const z of detail > 1
      ? [-23, -18.4, -12.8, -1.9, 3.4, 8.8, 14.2, 19.4, 23]
      : [-23, -12.8, 3.4, 14.2, 23]) {
      const margin = s * 0.92;
      masonry(
        out,
        'brick',
        Math.min(x0, x0 + margin),
        Math.max(x0, x0 + margin),
        z - 0.34,
        z + 0.34,
        0.08,
        6.62,
        darkBrick,
      );
      if (detail)
        masonry(
          out,
          'stone',
          Math.min(x0, x0 + margin),
          Math.max(x0, x0 + margin),
          z - 0.41,
          z + 0.41,
          6.62,
          6.86,
          tan,
        );
    }
  }
}

function nave(out, detail) {
  masonry(out, 'foundation', -11.9, 11.9, -25.15, 24.1, -0.5, 0.32, step);
  masonry(out, 'brick', -6.88, 6.88, -27.05, 24.15, 0.08, 14.5, brick);
  masonry(out, 'stone', -7.0, 7.0, -27.15, 24.23, 14.12, 14.53, tan);
  for (const side of [-1, 1]) {
    const x = side * 7.29;
    const span = [
      [x, 14.48, -27.17],
      [x, 14.48, 24.43],
      [0, 22.66, 24.43],
      [0, 22.66, -27.17],
    ];
    panel(out, 'roof', side < 0 ? span : [...span].reverse(), slate);
  }
  for (const [z, side] of [
    [24.43, 1],
    [-27.17, -1],
  ]) {
    const face = [
      [side * -7.29, 14.48, z],
      [side * 7.29, 14.48, z],
      [0, 22.66, z],
    ];
    out.addConvexPolygon(
      'brick',
      'palette:#ffffff',
      face,
      normalFor(...face),
      (p) => [p[0], p[1]],
      brick,
    );
  }
  const westWall = west(24.54);
  rose(out, westWall, 0, 15.85, 2.14, detail);
  lancet(out, west(24.17), 0, 0.64, 2.45, 5.1, detail);
  if (detail > 0) {
    for (const x of [-4.06, 4.06]) lancet(out, west(24.18), x, 8.45, 1.05, 3.11, detail);
    for (const x of [-6.35, 6.35]) {
      masonry(out, 'stone', x - 0.27, x + 0.27, 24.12, 24.62, 0.12, 14.47, tan);
      beam(out, 'roof', [x, -0.01 + 14.55, 24.49], [x * 0.02, 22.46, 24.49], 0.25, 0.24, slate);
    }
  }
}

function porch(out, detail) {
  masonry(out, 'foundation', -7.6, 7.6, 24.01, 29.17, -0.35, 0.52, step);
  for (const [i, z] of [
    [0, 30],
    [1, 29.59],
    [2, 29.17],
  ])
    masonry(out, 'stone', -6.9 + i * 0.07, 6.9 - i * 0.07, 27.75, z, 0.04, 0.23 + i * 0.17, tan);
  masonry(out, 'roof', -6.85, 6.85, 24.0, 28.63, 6.9, 7.3, slate);
  for (const x of [-5.68, -2.08, 2.08, 5.68]) {
    masonry(out, 'brick', x - 0.55, x + 0.55, 27.68, 28.43, 0.47, 5.57, brickShade);
    masonry(out, 'stone', x - 0.66, x + 0.66, 27.58, 28.57, 0.47, 0.93, tan);
    masonry(out, 'stone', x - 0.68, x + 0.68, 27.56, 28.59, 4.56, 4.85, pale);
  }
  for (const [x, w, rise, pointed] of [
    [-3.88, 2.58, 1.36, false],
    [0, 3.25, 2.18, true],
    [3.88, 2.58, 1.36, false],
  ]) {
    const n = [4, 6, 8, 10][detail];
    const path = curve(x, 4.48, w, rise, pointed, n);
    for (let i = 1; i < path.length; i++) {
      const [a, u] = path[i - 1],
        [b, v] = path[i];
      const pts = [
        [b, v, 28.43],
        [a, u, 28.43],
        [a, 6.92, 28.43],
        [b, 6.92, 28.43],
      ];
      panel(out, 'brick', pts, red);
      const opening = [
        [a, u, 28.43],
        [b, v, 28.43],
        [b, v, 27.68],
        [a, u, 27.68],
      ];
      panel(out, 'stone', opening, tan);
    }
    beamPath(
      out,
      'stone',
      path.map(([u, v]) => [u, v, 28.49]),
      0.155,
      0.157,
      pale,
    );
  }
  masonry(out, 'stone', -6.82, 6.82, 27.65, 28.7, 6.91, 7.12, tan);
}

function transept(out, detail) {
  for (const s of [-1, 1]) {
    const tip = s * 16.45,
      join = s * 4.65;
    const lo = Math.min(tip, join),
      hi = Math.max(tip, join);
    masonry(out, 'brick', lo, hi, -11.75, 0.25, 0.02, 13.56, brickShade);
    masonry(out, 'stone', lo - 0.05, hi + 0.05, -11.94, 0.43, 13.32, 13.67, tan);
    const z = -5.72;
    const local = (u, y, d = 0) => [tip + s * d, y, z - s * u];
    const shape = [local(-6.3, 13.58), local(6.3, 13.58), local(0, 21.3)];
    out.addConvexPolygon(
      'brick',
      'palette:#ffffff',
      shape,
      normalFor(...shape),
      (p) => [p[2], p[1]],
      brick,
    );
    for (const direction of [-1, 1]) {
      const side = z + direction * 6.35,
        a = tip + s * 0.31,
        b = join;
      const p = [
        [a, 13.53, side],
        [b, 13.53, side],
        [b, 21.22, z],
        [a, 21.22, z],
      ];
      panel(out, 'roof', s * direction < 0 ? p : [...p].reverse(), slate);
    }
    rose(out, local, 0, 15.6, 1.32, detail);
    if (detail > 0) {
      for (const u of [-2.8, 0, 2.8]) lancet(out, local, u, 4.75, 1.08, 4.54, detail);
      for (const u of [-5.54, 5.54])
        beam(out, 'stone', local(u, 2.8, 0.16), local(u, 13.5, 0.16), 0.36, 0.35, tan);
    }
  }
}

function apse(out, detail) {
  const ring = [
    [-5.9, -25],
    [-6.01, -29.65],
    [-4.2, -33.22],
    [0, -35.69],
    [4.2, -33.22],
    [6.01, -29.65],
    [5.9, -25],
  ];
  const shell = [...ring].reverse();
  loft(
    out,
    'brick',
    [0, 10.8].map((y) => shell.map(([x, z]) => [x, y, z])),
    brickShade,
  );
  loft(
    out,
    'roof',
    [
      shell.map(([x, z]) => [x * 1.038, 10.75, (z + 25) * 1.03 - 25]),
      shell.map(([x, z]) => [x * 0.14, 15.35, (z + 29) * 0.19 - 29]),
    ],
    slate,
  );
  if (detail === 0) return;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [x, z] = ring[i];
    const dx = x - a,
      dz = z - b,
      len = Math.hypot(dx, dz);
    const plane = (u, y, d = 0) => [
      (a + x) / 2 + (dx * u) / len + (dz * d) / len,
      y,
      (b + z) / 2 + (dz * u) / len - (dx * d) / len,
    ];
    lancet(out, plane, 0, 4.0, 0.97, 5.03, detail);
  }
}

function tower(out, detail) {
  const x = -13.6,
    z = 17.6;
  const courses = [
    [0.08, 6.84, brickShade],
    [7.2, 6.64, brick],
    [14.34, 6.08, brick],
    [20.5, 5.36, brickShade],
    [26.4, 4.68, brick],
  ];
  for (let i = 0; i < courses.length; i++) {
    const [y, w, col] = courses[i],
      top = courses[i + 1]?.[0] ?? 29.0;
    masonry(out, 'brick', x - w / 2, x + w / 2, z - w / 2, z + w / 2, y, top, col);
    if (i > 0)
      masonry(
        out,
        'stone',
        x - w / 2 - 0.17,
        x + w / 2 + 0.17,
        z - w / 2 - 0.17,
        z + w / 2 + 0.17,
        y - 0.3,
        y + 0.12,
        tan,
      );
    if (i === 0 || detail === 0) continue;
    const planes = [west(z + w / 2), east(z - w / 2), north(x + w / 2), south(x - w / 2)];
    const centers = [x, -x, -z, z];
    for (let j = 0; j < 4; j++)
      lancet(
        out,
        planes[j],
        centers[j],
        y + 0.53,
        i === 4 ? 1.31 : 0.96,
        Math.min(top - y - 0.7, i === 4 ? 2.05 : 3.9),
        detail,
        true,
        tan,
      );
  }
  masonry(out, 'stone', x - 2.65, x + 2.65, z - 2.65, z + 2.65, 28.83, 29.37, pale);
  loft(
    out,
    'roof',
    [
      chamferedRectangle(x, 29.36, z, 5.12, 5.12, 0.56),
      chamferedRectangle(x, 32.18, z, 4.03, 4.03, 0.58),
      radialRing(39.95, 0.74, 0.74, 8, [x, z], (-Math.PI * 5) / 8),
      radialRing(42.34, 0.14, 0.14, 8, [x, z], (-Math.PI * 5) / 8),
    ],
    slate,
  );
  beam(out, 'metal', [x, 42.28, z], [x, 43.2, z], 0.095, 0.095, dark);
  beam(out, 'metal', [x - 0.33, 42.88, z], [x + 0.33, 42.88, z], 0.095, 0.095, dark);
}

function build(out, detail) {
  nave(out, detail);
  aisles(out, detail);
  transept(out, detail);
  apse(out, detail);
  porch(out, detail);
  tower(out, detail);
  if (detail > 0) {
    for (const z of [-26.9, 24.15]) {
      B(out, 'metal', 0, 22.63, z, 0.11, 1.29, 0.11, dark);
      B(out, 'metal', 0, 23.32, z, 0.75, 0.1, 0.1, dark);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
