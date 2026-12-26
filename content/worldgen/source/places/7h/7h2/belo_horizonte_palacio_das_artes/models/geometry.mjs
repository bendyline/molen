/** Palácio das Artes: the 101 m wing with its folded white blades along the avenue, and the white theater blocks behind it. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.88 },
  blade: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5c6d70',
    name: 'Lobby glazing',
    roughness: 0.46,
  },
  water: {
    slot: 'window',
    localRef: 'palette:#2f6aa8',
    name: 'Blue tiled pool',
    roughness: 0.3,
  },
};
const white = rgb('eeeee8'),
  shade = rgb('dcddd6'),
  wallTint = rgb('e6e6df'),
  roofTint = rgb('b4b5ae'),
  stoneTint = rgb('b9b3a4'),
  glass = rgb('5f7477'),
  glassLight = rgb('8a9c9b'),
  dark = rgb('3f4b4c'),
  panel = rgb('dfe2e4'),
  steel = rgb('c9cdcb'),
  blue = rgb('3f7fc0');

// The wing, from the mapped outline: x -56.7 to 44.3, front edge at z 40.8, rear edge at 28.1.
const X0 = -56.7,
  X1 = 44.3,
  FRONT = 40.8,
  REAR = 28.1,
  BAY = 5.05,
  FLOOR = 0.6,
  LOW = 3.7,
  HIGH = 7.8;

/** One quad that always faces `toward`. */
function face(out, slot, points, toward, tint) {
  const n = normalFor(...points.slice(0, 3));
  const ahead = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] > 0;
  const p = ahead ? points : [...points].reverse();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

/** A row of thin vertical blades. Each second one is deep at the top, the others are deep at the foot. */
function blades(out, z, sign, detail) {
  // The blades come out to the mapped edge from a wall 1.1 m behind it.
  const wallZ = z - sign * 1.1;
  const count = [40, 71, 142, 142][detail];
  const half = [0.5, 0.12, 0.06, 0.06][detail];
  for (let i = 0; i <= count; i++) {
    const x = X0 + half + ((X1 - X0 - 2 * half) * i) / count;
    const up = i % 2 === 0;
    const top = up ? 1.1 : 0.3,
      foot = up ? 0.25 : 0.95;
    const at = (dx, y, d) => [x + dx, y, wallZ + sign * d];
    const y1 = HIGH - (up ? 0 : 0.25);
    if (detail === 0) {
      // Far away a blade is only one light and one shaded slope.
      face(
        out,
        'blade',
        [at(-0.6, LOW, 0), at(0, LOW, foot), at(0, y1, top), at(-0.6, y1, 0)],
        [-1, 0, sign],
        white,
      );
      face(
        out,
        'blade',
        [at(0, LOW, foot), at(0.6, LOW, 0), at(0.6, y1, 0), at(0, y1, top)],
        [1, 0, sign],
        shade,
      );
      continue;
    }
    for (const s of [-1, 1])
      face(
        out,
        'blade',
        [at(s * half, LOW, 0), at(s * half, LOW, foot), at(s * half, y1, top), at(s * half, y1, 0)],
        [s, 0, 0],
        s < 0 ? white : shade,
      );
    face(
      out,
      'blade',
      [at(-half, LOW, foot), at(half, LOW, foot), at(half, y1, top), at(-half, y1, top)],
      [0, 0, sign],
      white,
    );
    if (detail < 2) continue;
    face(
      out,
      'blade',
      [at(-half, y1, 0), at(half, y1, 0), at(half, y1, top), at(-half, y1, top)],
      [0, 1, 0],
      white,
    );
    face(
      out,
      'blade',
      [at(-half, LOW, 0), at(half, LOW, 0), at(half, LOW, foot), at(-half, LOW, foot)],
      [0, -1, 0],
      shade,
    );
  }
}

/** The glazed or closed bays between the piers below the blades. */
function bays(out, z, sign, detail, closedFrom) {
  const pane = z - sign * 1.75;
  const span = (a, b, from, to, d0, d1, slot, tint) =>
    box(
      out,
      slot,
      [a, from, Math.min(pane + sign * d0, pane + sign * d1)],
      [b, to, Math.max(pane + sign * d0, pane + sign * d1)],
      tint,
    );
  if (detail < 2) {
    span(X0 + 0.5, X0 + 0.5 + closedFrom * BAY, FLOOR, LOW, -0.1, 0.05, 'glass', glass);
    span(X0 + 0.5 + closedFrom * BAY, X1 - 0.5, FLOOR, LOW - 0.7, -0.1, 0.05, 'wall', panel);
    span(X0 + 0.5 + closedFrom * BAY, X1 - 0.5, LOW - 0.7, LOW, -0.1, 0.02, 'glass', dark);
  }
  for (let k = 0; k <= 20; k++) {
    const x = X0 + k * BAY;
    if (detail > 0 || k % 4 === 0)
      span(
        Math.max(X0 + 0.12, x - 0.25),
        Math.min(X1 - 0.12, x + 0.25),
        -4,
        LOW + 0.1,
        -0.15,
        0.65,
        'wall',
        white,
      );
    if (k === 20 || detail < 2) continue;
    const a = x + 0.25,
      b = x + BAY - 0.25;
    if (k >= closedFrom) {
      span(a, b, FLOOR, LOW - 0.75, -0.1, 0.08, 'wall', panel);
      span(a, b, LOW - 0.75, LOW, -0.1, 0, 'glass', dark);
      continue;
    }
    // Two panes a bay, a transom at door height, and a light curtain behind some of them.
    const m = (a + b) / 2;
    span(a, m - 0.04, FLOOR, LOW - 1, -0.1, 0, 'glass', k % 3 ? glass : dark);
    span(m + 0.04, b, FLOOR, LOW - 1, -0.1, 0, 'glass', k % 3 === 1 ? glassLight : glass);
    span(a, b, LOW - 0.88, LOW, -0.1, 0, 'glass', dark);
    span(a, b, LOW - 1, LOW - 0.88, -0.1, 0.07, 'blade', steel);
    span(m - 0.04, m + 0.04, FLOOR, LOW - 1, -0.1, 0.07, 'blade', steel);
  }
}

function wing(out, detail) {
  // Upper wall, roof with a low rim, and the floor on its stone base.
  box(out, 'wall', [X0 + 0.1, LOW, REAR + 1.1], [X1 - 0.1, HIGH - 0.4, FRONT - 1.1], wallTint);
  box(
    out,
    'roof',
    [X0 + 0.5, HIGH - 0.42, REAR + 1.5],
    [X1 - 0.5, HIGH - 0.36, FRONT - 1.5],
    roofTint,
  );
  box(out, 'stone', [X0 + 0.05, -4, REAR + 1], [X1 - 0.05, FLOOR, FRONT - 1], stoneTint);
  // Closed end walls.
  box(out, 'wall', [X0 + 0.22, FLOOR, REAR + 1.9], [X0 + 0.45, LOW, FRONT - 1.9], wallTint);
  box(out, 'wall', [X1 - 0.45, FLOOR, REAR + 1.9], [X1 - 0.22, LOW, FRONT - 1.9], wallTint);
  blades(out, FRONT, 1, detail);
  blades(out, REAR, -1, detail);
  bays(out, FRONT, 1, detail, 10);
  bays(out, REAR, -1, detail, 20);
  // The long narrow pool with its stone rim in front of the closed bays.
  box(out, 'stone', [-5.8, -4, 40.9], [42.6, 0.32, 44.6], stoneTint);
  box(out, 'water', [-5.3, 0.31, 41.3], [42.1, 0.36, 44.1], blue);
  if (detail > 1)
    for (const [x0, z0, x1, z1] of [
      [-5.8, 40.9, 42.6, 41.3],
      [-5.8, 44.1, 42.6, 44.6],
      [-5.8, 41.3, -5.3, 44.1],
      [42.1, 41.3, 42.6, 44.1],
    ])
      box(out, 'stone', [x0, 0.3, z0], [x1, 0.5, z1], stoneTint);
  // Entrance steps in front of the glazed bays.
  box(out, 'stone', [-46, -4, 39.6], [-12, 0.42, 41.4], stoneTint);
  if (detail > 0) box(out, 'stone', [-46, -4, 41.3], [-12, 0.22, 42.1], stoneTint);
}

/** Upright block over a convex plan ring, with its own roof height at every corner. */
function block(out, ring, heights, tint, foot = -4) {
  const n = ring.length;
  const c = ring.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  for (let i = 0; i < n; i++) {
    const p = ring[i],
      q = ring[(i + 1) % n];
    const away = [q[1] - p[1], 0, p[0] - q[0]];
    const mid = [(p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]];
    const s = away[0] * mid[0] + away[2] * mid[1] > 0 ? 1 : -1;
    face(
      out,
      'wall',
      [
        [p[0], foot, p[1]],
        [q[0], foot, q[1]],
        [q[0], heights[(i + 1) % n], q[1]],
        [p[0], heights[i], p[1]],
      ],
      [away[0] * s, 0, away[2] * s],
      tint,
    );
  }
  for (let i = 1; i < n - 1; i++) {
    const t = [0, i, i + 1].map((j) => [ring[j][0], heights[j], ring[j][1]]);
    const up = normalFor(...t)[1] > 0;
    const p = up ? t : [...t].reverse();
    out.addConvexPolygon(
      'roof',
      'palette:#ffffff',
      p,
      normalFor(...p),
      ([x, , z]) => [x, z],
      roofTint,
    );
  }
}
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

function theaters(out, detail) {
  const flat = (r, h, tint = wallTint, foot = -4) =>
    block(
      out,
      r,
      r.map(() => h),
      tint,
      foot,
    );
  // West group: the tall front with three heights, and the long lower part behind it.
  flat(rect(-40.4, -33.4, -8, 10), 18.8);
  flat(rect(-33.4, -23, -8, 10), 17.4);
  // The rounded tower at the corner.
  const sides = [6, 10, 20, 20][detail];
  const round = Array.from({ length: sides + 1 }, (_, i) => {
    const a = (Math.PI * i) / sides;
    return [-20 + 3 * Math.cos(a), 5 + 5 * Math.sin(a)];
  });
  flat([...round, [-23, -8], [-17, -8]], 19.8);
  flat(rect(-40.4, -17.8, -41, -8), 12.4);
  flat(
    [
      [-40.4, -49.6],
      [-32.9, -51.8],
      [-21.4, -51.8],
      [-17.8, -51.8],
      [-17.8, -41],
      [-40.4, -41],
    ],
    8.6,
  );
  // Auditorium: a fan with a roof that climbs toward the stage tower.
  block(
    out,
    [
      [-17.2, 9.8],
      [8.2, -1.3],
      [8.2, -35],
      [-17.8, -41],
    ],
    [11.5, 16.5, 16.5, 11.5],
    wallTint,
  );
  // Stage tower with the raised middle.
  flat(rect(8.2, 31.2, -44.8, 5.8), 20.5);
  flat(rect(14.6, 23, -14, -3), 22.8, shade, 20.3);
  // Low wings: the link to the avenue, the foyer, the bridge and the east wing.
  flat(rect(-38.2, -13.5, 10, 29.4), 6.6);
  flat(rect(13.2, 33.9, 17.6, 29.4), 6.6);
  flat(rect(31.2, 43.4, -32.6, -26.4), 5.2);
  flat(rect(42.7, 55.5, -40.6, -0.8), 8.2);
  if (detail === 0) return;
  // Glass of the foyer toward the garden court, and the windows of the east wing.
  box(out, 'glass', [-13.55, FLOOR, 12.4], [-13.42, 4.4, 24.8], glass);
  box(out, 'glass', [13.12, FLOOR, 18.6], [13.25, 4.4, 26], glass);
  const rows = detail > 1 ? 9 : 3;
  for (let i = 0; i < rows; i++) {
    const w = 37 / rows,
      z = -39.2 + i * w;
    box(out, 'glass', [55.42, 4.6, z + 0.6], [55.56, 7, z + w - 0.6], i % 2 ? glass : dark);
  }
}

function palace(out, detail) {
  wing(out, detail);
  theaters(out, detail);
}
const over = { over: ['stone', 'glass', 'wall', 'roof', 'blade'] };
export const buildSkyline = layered((out) => palace(out, 0), over);
export const buildDistrict = layered((out) => palace(out, 1), over);
export const buildStreet = layered((out) => palace(out, 2), over);
export const buildCloseup = layered((out) => palace(out, 3), over);
