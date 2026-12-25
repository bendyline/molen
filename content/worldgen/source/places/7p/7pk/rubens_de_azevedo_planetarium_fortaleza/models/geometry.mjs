import {
  beam,
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'stucco', roughness: 0.82, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.92, metallic: 0 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.8, metallic: 0 },
  panel: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.35 },
  joint: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0.1 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
};

const white = [0.8, 0.8, 0.77];
const rail = [0.76, 0.77, 0.77];
const concrete = [0.2, 0.185, 0.165];
const floor = [0.27, 0.27, 0.265];
const red = [0.36, 0.045, 0.028];
const joint = [0.075, 0.09, 0.1];
const dark = [0.035, 0.038, 0.042];
const plate = [0.32, 0.35, 0.37];
// Blue-gray mirror panels; each takes one of these tones.
const tones = [
  [0.3, 0.4, 0.49],
  [0.38, 0.48, 0.56],
  [0.25, 0.35, 0.45],
  [0.45, 0.54, 0.61],
  [0.34, 0.44, 0.53],
];

const foot = -3;
const terrace = 7.3;
const drumTop = 9.5;
const drum = 6.15;
const ringRadius = 7.2;
const domeRadius = 5.95;
// The foot bridge: its side edges and the slanting edge of the terrace where it ends.
const [bridgeWest, bridgeEast] = [-0.95, 1.95];
const [farWest, farEast] = [15.1, 12.2];

const circle = (r, n, y, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const t = turn - (2 * Math.PI * i) / n;
    return [r * Math.cos(t), y, r * Math.sin(t)];
  });
const round = (out, slot, stations, color, n, cap = true) =>
  loft(
    out,
    slot,
    stations.map(([r, y]) => circle(r, n, y)),
    color,
    { cap },
  );

/** Triangles of an upright geodesic hemisphere: an icosahedron with every edge cut in `f`. */
function hemisphere(f) {
  const h = 1 / Math.sqrt(5);
  const w = 2 / Math.sqrt(5);
  const at = (i, half, y) => {
    const t = (2 * Math.PI * (i + half)) / 5;
    return [w * Math.cos(t), y, w * Math.sin(t)];
  };
  const faces = [];
  for (let i = 0; i < 5; i++) {
    faces.push([[0, 1, 0], at(i, 0, h), at(i + 1, 0, h)]);
    faces.push([at(i, 0, h), at(i, 0.5, -h), at(i + 1, 0, h)]);
    faces.push([at(i, 0.5, -h), at(i + 1, 0, h), at(i + 1, 0.5, -h)]);
  }
  const triangles = [];
  for (const [a, b, c] of faces) {
    const p = (i, j) => normalize(a.map((v, k) => v + ((b[k] - v) * i) / f + ((c[k] - v) * j) / f));
    for (let i = 0; i < f; i++)
      for (let j = 0; j < f - i; j++) {
        triangles.push([p(i, j), p(i + 1, j), p(i, j + 1)]);
        if (i + j < f - 1) triangles.push([p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]);
      }
  }
  return triangles.filter((t) => t[0][1] + t[1][1] + t[2][1] > 0.02);
}

function dome(out, detail) {
  const lift = ([x, y, z], r) => [x * r, drumTop + Math.max(0, y) * r, z * r];
  const face = (slot, points, color) => {
    const n = normalize(
      cross(
        points[1].map((v, i) => v - points[0][i]),
        points[2].map((v, i) => v - points[0][i]),
      ),
    );
    const out3 = n[0] * points[0][0] + n[1] * (points[0][1] - drumTop) + n[2] * points[0][2] > 0;
    const [q, m] = out3 ? [points, n] : [[...points].reverse(), n.map((v) => -v)];
    out.addConvexPolygon(slot, 'palette:#ffffff', q, m, (p) => [p[0], p[2]], color);
  };
  const triangles = hemisphere(detail ? 4 : 2);
  triangles.forEach((t, i) => {
    const color = tones[(i * 7 + Math.floor(i / 6) * 3) % tones.length];
    if (!detail) {
      face(
        'panel',
        t.map((v) => lift(v, domeRadius)),
        tones[1],
      );
      return;
    }
    const points = t.map((v) => lift(v, domeRadius));
    if (detail === 1) {
      face('panel', points, color);
      return;
    }
    // Dark frame below, the panel a little smaller and in front of it.
    face(
      'joint',
      t.map((v) => lift(v, domeRadius - 0.05)),
      joint,
    );
    const mid = [0, 1, 2].map((k) => (points[0][k] + points[1][k] + points[2][k]) / 3);
    face(
      'panel',
      points.map((v) => v.map((c, k) => mid[k] + (c - mid[k]) * 0.945)),
      color,
    );
  });
}

function body(out, detail) {
  const n = [16, 24, 48][detail];
  round(
    out,
    'paving',
    [
      [7.7, foot],
      [7.7, 0.14],
    ],
    floor,
    n,
  );
  // Raised ring: concrete, white and concrete again, on round columns.
  round(
    out,
    'concrete',
    [
      [ringRadius, 3.3],
      [ringRadius, 4.62],
    ],
    concrete,
    n,
  );
  round(
    out,
    'white',
    [
      [ringRadius - 0.03, 4.6],
      [ringRadius - 0.03, 6.06],
    ],
    white,
    n,
    false,
  );
  round(
    out,
    'concrete',
    [
      [ringRadius, 6.04],
      [ringRadius, terrace - 0.08],
    ],
    concrete,
    n,
  );
  round(
    out,
    'white',
    [
      [ringRadius + 0.05, terrace - 0.09],
      [ringRadius + 0.05, terrace],
    ],
    white,
    n,
  );
  round(
    out,
    'white',
    [
      [drum, terrace - 0.05],
      [drum, drumTop - 0.1],
    ],
    white,
    n,
  );
  round(
    out,
    'white',
    [
      [drum + 0.05, drumTop - 0.14],
      [drum + 0.05, drumTop + 0.03],
    ],
    white,
    n,
  );
  const columns = detail ? 10 : 6;
  for (let i = 0; i < columns; i++) {
    const t = (2 * Math.PI * (i + 0.5)) / columns;
    const [x, z] = [5.95 * Math.cos(t), 5.95 * Math.sin(t)];
    const sides = [4, 6, 14][detail];
    if (!detail) {
      tube(out, 'white', [x, 0, z], [x, 3.4, z], 0.42, white, sides);
      continue;
    }
    tube(out, 'concrete', [x, 0, z], [x, 1.9, z], 0.43, concrete, sides);
    tube(out, 'white', [x, 1.85, z], [x, 3.35, z], 0.39, white, sides);
    if (detail === 2 && i % 2 === 0) {
      const [u, v] = [2.7 * Math.cos(t), 2.7 * Math.sin(t)];
      tube(out, 'concrete', [u, 0, v], [u, 1.9, v], 0.33, concrete, 10);
      tube(out, 'white', [u, 1.85, v], [u, 3.35, v], 0.29, white, 10);
    }
  }
  if (!detail) return;
  // Small triangular openings in the white band.
  const openings = 14;
  for (let i = 0; i < openings; i++) {
    const t = (2 * Math.PI * (i + 0.5)) / openings;
    const r = ringRadius * (detail === 2 ? 1 : 0.995) + 0.02;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const p = (u, y) => [c * r - s * u, y, s * r + c * u];
    out.addConvexPolygon(
      'joint',
      'palette:#ffffff',
      [p(-0.31, 4.72), p(0.31, 4.72), p(0, 5.36)],
      [c, 0, s],
      (q) => [q[0] + q[2], q[1]],
      dark,
    );
  }
}

function lattice(out, a, b, y, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (s, h) => [
    a[0] + ((b[0] - a[0]) * s) / length,
    y + h,
    a[1] + ((b[1] - a[1]) * s) / length,
  ];
  beam(out, 'steel', at(0, 1.08), at(length, 1.08), 0.09, 0.07, rail);
  if (detail < 2) {
    beam(out, 'steel', at(0, 0.5), at(length, 0.5), 0.05, 0.5, rail);
    return;
  }
  for (const h of [0.14, 0.84]) beam(out, 'steel', at(0, h), at(length, h), 0.05, 0.05, rail);
  const n = Math.max(1, Math.round(length / 1.05));
  for (let i = 0; i <= n; i++) {
    const s = (length * i) / n;
    beam(out, 'steel', at(s, -0.1), at(s, 1.08), 0.07, 0.07, rail);
    if (i === n) continue;
    const t = (length * (i + 1)) / n;
    beam(out, 'steel', at(s, 0.14), at(t, 0.84), 0.035, 0.05, rail);
    beam(out, 'steel', at(s, 0.84), at(t, 0.14), 0.03, 0.05, rail);
  }
}

/** Steel foot bridge from the upper terrace of the arts center, and the gate at its end. */
function bridge(out, detail) {
  const edge = (x) =>
    farWest + ((farEast - farWest) * (x - bridgeWest)) / (bridgeEast - bridgeWest);
  const plan = (grow, z0) => [
    [bridgeWest - grow, z0],
    [bridgeEast + grow, z0],
    [bridgeEast + grow, edge(bridgeEast + grow)],
    [bridgeWest - grow, edge(bridgeWest - grow)],
  ];
  prism(out, 'paving', plan(0, 6.4), terrace - 0.12, terrace + 0.03, floor);
  if (!detail) return;
  for (const x of [bridgeWest + 0.06, bridgeEast - 0.06]) {
    beam(
      out,
      'steel',
      [x, terrace - 0.4, 6.9],
      [x, terrace - 0.4, edge(x) - 0.08],
      0.16,
      0.56,
      red,
    );
    lattice(out, [x, 7.1], [x, edge(x) - 0.1], terrace, detail);
  }
  if (detail === 2)
    for (let i = 0; i < 4; i++) {
      const [z0, z1] = [7.6 + i * 1.5, 7.6 + (i + 1) * 1.5];
      const [w, e] = [bridgeWest + 0.1, bridgeEast - 0.1];
      if (z1 > edge(e)) continue;
      beam(out, 'steel', [w, terrace - 0.42, z0], [e, terrace - 0.42, z0], 0.12, 0.3, red);
      beam(out, 'steel', [w, terrace - 0.4, z0], [e, terrace - 0.4, z1], 0.08, 0.1, red);
      beam(out, 'steel', [e, terrace - 0.44, z0], [w, terrace - 0.44, z1], 0.08, 0.1, red);
    }
  // Gate house with white lattice doors against the drum, and the gray name plate beside it.
  const [g0, g1] = [-1.35, 2.35];
  box(out, 'concrete', [g0, terrace - 0.02, 4.4], [g0 + 0.2, 10.4, 6.75], concrete);
  box(out, 'concrete', [g1 - 0.2, terrace - 0.02, 4.4], [g1, 10.4, 6.75], concrete);
  box(out, 'white', [g0 + 0.1, terrace, 4.4], [g1 - 0.1, 10.35, 6.62], white);
  box(out, 'steel', [2.45, terrace - 0.05, 6.85], [2.62, 10.75, 7.5], plate);
  if (detail < 2) return;
  for (const x of [g0 + 0.05, 0.5, g1 - 0.05])
    beam(out, 'steel', [x, terrace, 6.86], [x, 10.55, 6.86], 0.1, 0.1, rail);
  for (const y of [7.42, 8.4, 9.4, 10.4])
    beam(out, 'steel', [g0, y, 6.86], [g1, y, 6.86], 0.09, 0.09, rail);
  for (const [a, b] of [
    [g0 + 0.05, 0.5],
    [0.5, g1 - 0.05],
  ])
    for (const y of [7.42, 8.4, 9.4]) {
      beam(out, 'steel', [a, y, 6.85], [b, y + 1, 6.85], 0.07, 0.05, rail);
      beam(out, 'steel', [b, y, 6.87], [a, y + 1, 6.87], 0.07, 0.05, rail);
    }
}

function planetarium(out, detail) {
  body(out, detail);
  dome(out, detail);
  bridge(out, detail);
}

export const buildSkyline = (out) => planetarium(out, 0);
export const buildDistrict = (out) => planetarium(out, 1);
export const buildMaster = (out) => planetarium(out, 2);
