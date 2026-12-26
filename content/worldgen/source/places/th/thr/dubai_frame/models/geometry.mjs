import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  cladding: { graph: 'metal_painted', slot: 'wall', roughness: 0.5, metallic: 0.18 },
  ornament: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.62, metallic: 0.12 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.7, metallic: 0.08 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'cool observation glazing',
    slot: 'window',
    roughness: 0.24,
    metallic: 0.16,
  },
};

const gold = [0.78, 0.57, 0.25];
const paleGold = [0.86, 0.66, 0.33];
const reveal = [0.72, 0.53, 0.24];
const ring = [0.84, 0.65, 0.33];
const glass = [0.17, 0.29, 0.33];
const liftGlass = [0.24, 0.42, 0.58];
const roofTop = [0.78, 0.77, 0.73];
const recessedBase = [0.095, 0.105, 0.11];
export const entranceSill = 2.63;

/**
 * The landmark is a picture frame: one section runs around all four sides and meets in mitered
 * corners. `x` counts from the outer flank, `y` from the ground, `top` from the crown.
 * A flat outer border, a band that slopes inward and a narrow inner border.
 */
const section = [
  { side: 0, crown: 0, foot: 0, depth: 7.45 },
  { side: 2.3, crown: 2.3, foot: 2.4, depth: 7.45 },
  { side: 7.4, crown: 7.4, foot: 8, depth: 5.08 },
  { side: 9.2, crown: 9.2, foot: 9.65, depth: 4.95 },
];
// The rings of the flanks stand 5 cm proud and complete the published 93 m.
const halfWidth = 46.45;
const height = 150;
const loop = section.map(({ side, crown, foot, depth }) => ({
  x: halfWidth - side,
  high: height - crown,
  low: foot,
  z: depth,
}));
const sides = ['left', 'crown', 'right', 'foot'];
/** Patterned band per side: the ground behind dense rings, and the average look without them. */
const mesh = { slot: 'ornament', drawn: [0.37, 0.365, 0.35], flat: [0.57, 0.49, 0.35] };
const band = {
  left: mesh,
  right: mesh,
  crown: { slot: 'glazing', drawn: [0.25, 0.42, 0.48], flat: [0.44, 0.49, 0.42] },
  foot: { slot: 'glazing', drawn: [0.34, 0.53, 0.63], flat: [0.5, 0.56, 0.5] },
};

const minus = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** The fewer rings a level draws, the closer the ground comes to the average look. */
function ground(side, details) {
  const { drawn, flat } = band[side];
  return flat.map((v, i) => v + ((drawn[i] - v) * details) / 2);
}

/** A flat face that looks toward `toward`. */
function panel(out, slot, points, toward, color) {
  const n = cross(minus(points[1], points[0]), minus(points[2], points[0]));
  const size = Math.hypot(...n);
  const facing = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] > 0 ? 1 : -1;
  quad(
    out,
    slot,
    facing > 0 ? points : [...points].reverse(),
    n.map((v) => (v * facing) / size),
    color,
  );
}

function plate(out, slot, x0, y0, x1, y1, z, color) {
  panel(
    out,
    slot,
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    [0, 0, z],
    color,
  );
}

/** Start and end corner of one side on one loop. */
function corners(side, { x, high, low, z }, face) {
  const at = {
    left: [
      [-x, low],
      [-x, high],
    ],
    right: [
      [x, low],
      [x, high],
    ],
    crown: [
      [-x, high],
      [x, high],
    ],
    foot: [
      [-x, low],
      [x, low],
    ],
  }[side];
  return at.map(([u, v]) => [u, v, face * z]);
}

/**
 * A row of rings in one plane, 5 cm before it. `at(s, t)` gives the point at `s` along and `t`
 * across the band.
 */
function ringRow(out, at, normal, { from, to, pitch, width, sizes, skip }, details) {
  const cells = Math.round((to - from) / pitch);
  const step = (to - from) / cells;
  const annulus = (s, t, radius, steps) => {
    const point = (angle, r) =>
      at(s + r * Math.cos(angle), t * width + r * Math.sin(angle)).map(
        (v, i) => v + normal[i] * 0.05,
      );
    for (let i = 0; i < steps; i++) {
      const [p, q] = [i, i + 1].map((k) => ((k + 0.5) * 2 * Math.PI) / steps);
      panel(
        out,
        'cladding',
        [point(p, radius * 0.74), point(p, radius), point(q, radius), point(q, radius * 0.74)],
        normal,
        ring,
      );
    }
  };
  for (let i = 0; i < cells; i++) {
    const s = from + (i + 0.5) * step;
    if (skip?.(s)) continue;
    const near = i % 2 === 0;
    sizes.forEach(([along, across, radius, steps], k) => {
      if (details > 1 || k === 0)
        annulus(s + along * step, near ? across : 1 - across, radius, details > 1 ? steps : 6);
    });
  }
}

/** Rings on the sloping band of one side and face. */
function rings(out, side, face, details) {
  const [a, b] = corners(side, loop[1], face);
  const [c] = corners(side, loop[2], face);
  const axis = side === 'left' || side === 'right' ? 1 : 0;
  const across = minus(c, a);
  across[axis] = 0;
  const width = Math.hypot(...across);
  const v = across.map((n) => n / width);
  let normal = cross(axis ? [0, 1, 0] : [1, 0, 0], v);
  if (normal[2] * face < 0) normal = normal.map((n) => -n);
  const at = (s, t) => {
    const point = a.map((value, i) => value + v[i] * t);
    point[axis] = s;
    return point;
  };
  ringRow(
    out,
    at,
    normal,
    {
      // Clear of the miters at both ends.
      from: a[axis] + 3.6,
      to: b[axis] - 3.6,
      pitch: 4.3,
      width,
      sizes: [
        [0, 0.34, 1.78, 10],
        [-0.27, 0.82, 0.92, 7],
        [0.24, 0.8, 1.04, 7],
      ],
      // The vestibule stands before the middle of the rear gallery front.
      skip: side === 'foot' && face < 0 ? (s) => Math.abs(s) < 7.8 : undefined,
    },
    details,
  );
}

/** Outer flank: gold edges, two ring bands and the glass strip of the elevator between them. */
function flank(out, side, details) {
  const x = side * halfWidth;
  const { z: edge } = loop[0];
  const field = (slot, z0, z1, y0, y1, color) =>
    panel(
      out,
      slot,
      [
        [x, y0, z0],
        [x, y0, z1],
        [x, y1, z1],
        [x, y1, z0],
      ],
      [side, 0, 0],
      color,
    );
  const [door, top] = [6.2, height - 1.6];
  field('cladding', -edge, edge, top, height, gold);
  field('glazing', -1.65, 1.65, door, top, liftGlass);
  field('glazing', -1.65, 1.65, 0, door, recessedBase);
  for (const way of [-1, 1]) {
    const pair = (a, b) => (way > 0 ? [a, b] : [-b, -a]);
    field('cladding', ...pair(5.55, edge), 0, top, gold);
    field('ornament', ...pair(2.25, 5.55), 0, top, ground('left', details));
    field('cladding', ...pair(1.65, 2.25), 0, top, gold);
    if (details)
      ringRow(
        out,
        (s, t) => [x, s, way * (2.25 + t)],
        [side, 0, 0],
        {
          from: 0.4,
          to: top - 0.4,
          pitch: details > 1 ? 3.9 : 5.7,
          width: 3.3,
          sizes: [
            [0, 0.42, 1.36, 8],
            [0.5, 0.42, 0.62, 6],
          ],
        },
        details,
      );
  }
  if (details > 1)
    for (let y = door + 3.6; y < top - 1; y += 3.6) {
      const points = [
        [x + side * 0.05, y - 0.07, -1.65],
        [x + side * 0.05, y - 0.07, 1.65],
        [x + side * 0.05, y + 0.07, 1.65],
        [x + side * 0.05, y + 0.07, -1.65],
      ];
      panel(out, 'glazing', points, [side, 0, 0], glass);
    }
}

function entrance(out, details) {
  // The sides and roof run back into the sloping gallery front.
  const back = -5.7;
  const front = -11.45;
  const header = 5.45;
  const roof = 6.25;
  box(out, 'base', [-5.25, 0, front], [5.25, entranceSill, back], recessedBase);
  box(out, 'cladding', [-5.25, header, front], [5.25, roof, back], gold);
  box(out, 'cladding', [-5.25, entranceSill, front], [-4.55, header, back], gold);
  box(out, 'cladding', [4.55, entranceSill, front], [5.25, header, back], gold);
  plate(out, 'base', -4.55, entranceSill, 4.55, header, -10.85, recessedBase);
  plate(out, 'glazing', -0.96, entranceSill, 0.96, 5.16, -11.14, glass);
  if (details) {
    for (const x of [-1.02, -0.03, 0.99]) {
      plate(out, 'cladding', x, entranceSill, x + 0.05, 5.18, -11.21, paleGold);
    }
  }
  for (const center of [-2.86, 2.86]) {
    const steps = details > 1 ? 8 : 4;
    for (let step = 0; step < steps; step++) {
      const a = (step / steps) * Math.PI;
      const b = ((step + 1) / steps) * Math.PI;
      const p = [center + 1.34 * Math.cos(a), -11.13 - 0.34 * Math.sin(a)];
      const q = [center + 1.34 * Math.cos(b), -11.13 - 0.34 * Math.sin(b)];
      const dx = q[0] - p[0];
      const dz = q[1] - p[1];
      const length = Math.hypot(dx, dz);
      quad(
        out,
        'glazing',
        [
          [p[0], entranceSill, p[1]],
          [q[0], entranceSill, q[1]],
          [q[0], 5.08, q[1]],
          [p[0], 5.08, p[1]],
        ],
        [-dz / length, 0, dx / length],
        glass,
      );
      quad(
        out,
        'cladding',
        [
          [p[0], 5.08, p[1]],
          [q[0], 5.08, q[1]],
          [q[0], 5.32, q[1]],
          [p[0], 5.32, p[1]],
        ],
        [-dz / length, 0, dx / length],
        paleGold,
      );
    }
  }
}

function frame(out, details) {
  for (const face of [-1, 1])
    for (const side of sides) {
      for (let i = 0; i < 3; i++) {
        const [a, b] = corners(side, loop[i], face);
        const [d, c] = corners(side, loop[i + 1], face);
        const look =
          i === 1
            ? [band[side].slot, ground(side, details)]
            : ['cladding', gold];
        panel(out, look[0], [a, b, c, d], [0, 0, face], look[1]);
      }
      if (details) rings(out, side, face, details);
    }
  const [outer, inner] = [loop[0], loop[3]];
  for (const side of [-1, 1]) {
    flank(out, side, details);
    panel(
      out,
      'cladding',
      [
        [side * inner.x, inner.low, -inner.z],
        [side * inner.x, inner.low, inner.z],
        [side * inner.x, inner.high, inner.z],
        [side * inner.x, inner.high, -inner.z],
      ],
      [-side, 0, 0],
      reveal,
    );
  }
  const level = (slot, x, z, y, up, color, middle = 0) =>
    panel(
      out,
      slot,
      [
        [middle - x, y, -z],
        [middle + x, y, -z],
        [middle + x, y, z],
        [middle - x, y, z],
      ],
      [0, up, 0],
      color,
    );
  level('roof', outer.x, outer.z, height, 1, roofTop);
  level('base', outer.x, outer.z, 0, -1, recessedBase);
  level('cladding', inner.x, inner.z, inner.high, -1, reveal);
  level('roof', inner.x, inner.z, inner.low, 1, paleGold);
  // Three glazed fields in the underside of the sky bridge.
  for (const x of [-22, 0, 22]) level('glazing', 6.5, 1.25, inner.high - 0.05, -1, glass, x);
  entrance(out, details);
}

export const buildSkyline = layered((out) => frame(out, 0), { grade: 0 });
export const buildDistrict = layered((out) => frame(out, 1), { grade: 0 });
export const buildMaster = layered((out) => frame(out, 2), { grade: 0 });
