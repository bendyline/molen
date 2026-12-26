import {
  beam,
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  rustic: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84, metallic: 0 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.4, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.05 },
};

const sage = [0.36, 0.375, 0.335];
const white = [0.8, 0.8, 0.77];
const brown = [0.24, 0.17, 0.115];
const plinth = [0.13, 0.14, 0.14];
const gold = [0.78, 0.45, 0.13];
const sand = [0.42, 0.29, 0.17];
const frieze = [0.42, 0.44, 0.39];
const deck = [0.38, 0.35, 0.31];
const pane = [0.035, 0.045, 0.06];
const step = [0.5, 0.47, 0.42];

const foot = -4;
// Heights above the pavement of Avenida Juárez, read from an open photograph.
const belt = 6.6;
const cornice = 13.5;
const crest = 15.9;
const annexCornice = 7.9;
const annexCrest = 10.05;

const put = (out, slot, x0, x1, y0, y1, z0, z1, color) =>
  box(
    out,
    slot,
    [Math.min(x0, x1), y0, Math.min(z0, z1)],
    [Math.max(x0, x1), y1, Math.max(z0, z1)],
    color,
  );
const push = (out, slot, points, z0, z1, color) =>
  loft(out, slot, [points.map(([x, y]) => [x, y, z0]), points.map(([x, y]) => [x, y, z1])], color);

/** A block with plinth, belt course, cornice and parapet around a flat roof. */
function block(out, x0, x1, z0, z1, low, high, detail, rustic = false) {
  if (rustic) {
    put(out, 'rustic', x0, x1, foot, belt, z0, z1, sage);
    put(out, 'wall', x0, x1, belt, low, z0, z1, sage);
  } else put(out, 'wall', x0, x1, foot, low, z0, z1, sage);
  if (!detail) {
    put(out, 'trim', x0 - 0.2, x1 + 0.2, low, high, z0 - 0.2, z1 + 0.2, white);
    const [a, b, c, d, y] = [x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.3, high + 0.06];
    const top = [
      [a, y, d],
      [b, y, d],
      [b, y, c],
      [a, y, c],
    ];
    quad(out, 'roof', top, [0, 1, 0], deck);
    return;
  }
  put(out, 'roof', x0 + 0.3, x1 - 0.3, low - 0.1, high - 1.1, z0 + 0.3, z1 - 0.3, deck);
  const t = 0.4;
  for (const [a, b, c, d] of [
    [x0, x1, z1 - t, z1],
    [x0, x1, z0, z0 + t],
    [x0, x0 + t, z0 + t, z1 - t],
    [x1 - t, x1, z0 + t, z1 - t],
  ])
    put(out, 'trim', a, b, low - 0.05, high, c, d, white);
  put(out, 'trim', x0 - 0.55, x1 + 0.55, low, low + 0.5, z0 - 0.55, z1 + 0.55, white);
  put(out, 'trim', x0 - 0.28, x1 + 0.28, low - 0.45, low + 0.02, z0 - 0.28, z1 + 0.28, white);
  put(out, 'trim', x0 - 0.06, x1 + 0.06, high - 0.18, high + 0.03, z0 - 0.06, z0 + t, white);
  put(out, 'trim', x0 - 0.06, x1 + 0.06, high - 0.18, high + 0.03, z1 - t, z1 + 0.06, white);
  put(out, 'stone', x0 - 0.09, x1 + 0.09, foot, 1, z0 - 0.09, z1 + 0.09, plinth);
  if (low > 9)
    put(out, 'trim', x0 - 0.16, x1 + 0.16, belt - 0.3, belt + 0.12, z0 - 0.16, z1 + 0.16, white);
  if (detail < 2) return;
  // Dentils below the cornice, on the north side.
  const n = Math.floor((x1 - x0) / 0.62);
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
    put(out, 'trim', x - 0.14, x + 0.14, low - 0.2, low + 0.05, z1 + 0.25, z1 + 0.46, white);
  }
}

/** Opening on a wall: `at(u, v, d)` maps along, up and out of the wall. */
function opening(out, wall, u, half, y0, y1, arched, detail, frame = 0.28, stone = white) {
  const { x, z, nx, nz } = wall;
  const lay = (slot, a, b, lo, hi, d0, d1, color) => {
    const p = (s, d) => [x + nz * s + nx * d, z - nx * s + nz * d];
    const [[ax, az], [bx, bz]] = [p(a, d0), p(b, d1)];
    put(out, slot, ax, bx, lo, hi, az, bz, color);
  };
  const spring = arched ? y1 - half : y1;
  if (detail < 3) {
    // Frame, pane and bars as faces in front of each other.
    const face = (slot, a, b, lo, hi, d, color, grow = 0, bow = false) => {
      const n = bow ? (detail >= 2 ? 8 : 4) : 0;
      const points = [
        [a - grow, lo],
        [b + grow, lo],
        [b + grow, hi],
      ];
      const [r, c] = [(b - a) / 2 + grow, (a + b) / 2];
      for (let i = 1; i < n; i++)
        points.push([c + r * Math.cos((Math.PI * i) / n), hi + r * Math.sin((Math.PI * i) / n)]);
      points.push([a - grow, hi]);
      const at = points.map(([s, y]) => [x + nz * s + nx * d, y, z - nx * s + nz * d]);
      out.addConvexPolygon(
        slot,
        'palette:#ffffff',
        at,
        [nx, 0, nz],
        (p) => [p[0] + p[2], p[1]],
        color,
      );
    };
    const [a, b] = [u - half, u + half];
    face('trim', a, b, y0 - 0.1, arched ? spring : spring + frame, 0.07, stone, frame, arched);
    face('glass', a, b, y0, spring, 0.12, pane, 0, arched);
    if (detail < 2) return;
    const bar = [0.16, 0.18, 0.2];
    for (const s of [-0.33, 0.33])
      face('glass', u + half * 2 * s - 0.03, u + half * 2 * s + 0.03, y0, spring, 0.16, bar);
    for (const f of arched ? [0.35, 0.7, 1] : [0.35, 0.7])
      face('glass', a, b, y0 + (spring - y0) * f - 0.04, y0 + (spring - y0) * f + 0.04, 0.16, bar);
    lay('stone', a - frame - 0.1, b + frame + 0.1, y0 - 0.32, y0 - 0.08, -0.1, 0.24, brown);
    return;
  }
  const curve = (r, d0, d1, slot, color) => {
    const n = 10;
    const pts = Array.from({ length: n + 1 }, (_, i) => [
      r * Math.cos((Math.PI * i) / n),
      spring + r * Math.sin((Math.PI * i) / n),
    ]);
    const lift = (d) =>
      pts.map(([s, y]) => [x + nz * (u + s) + nx * d, y, z - nx * (u + s) + nz * d]);
    loft(out, slot, [lift(d0), lift(d1)], color);
  };
  lay('trim', u - half - frame, u + half + frame, y0 - 0.1, spring, -0.1, 0.1, stone);
  if (arched) curve(half + frame, -0.1, 0.1, 'trim', stone);
  else {
    const top = spring + frame;
    lay('trim', u - half - frame, u + half + frame, spring - 0.02, top, -0.1, 0.1, stone);
  }
  lay(
    'stone',
    u - half - frame - 0.1,
    u + half + frame + 0.1,
    y0 - 0.32,
    y0 - 0.08,
    -0.1,
    0.24,
    brown,
  );
  lay('glass', u - half, u + half, y0, spring, -0.1, 0.16, pane);
  if (arched) curve(half, -0.1, 0.16, 'glass', pane);
  const bar = [0.16, 0.18, 0.2];
  for (const s of [-0.33, 0.33])
    lay('glass', u + half * 2 * s - 0.03, u + half * 2 * s + 0.03, y0, spring, 0.1, 0.2, bar);
  for (const f of [0.35, 0.7])
    lay(
      'glass',
      u - half,
      u + half,
      y0 + (spring - y0) * f - 0.04,
      y0 + (spring - y0) * f + 0.04,
      0.1,
      0.2,
      bar,
    );
  if (arched) lay('glass', u - half, u + half, spring - 0.05, spring + 0.05, 0.1, 0.2, bar);
}

function column(out, x, z, y0, y1, r, detail) {
  if (!detail) return;
  put(out, 'trim', x - r * 1.3, x + r * 1.3, y0, y0 + 0.3, z - r * 1.3, z + r * 1.3, brown);
  tube(out, 'trim', [x, y0 + 0.28, z], [x, y1 - 0.5, z], r, white, detail >= 2 ? 12 : 6);
  put(out, 'stone', x - r * 1.35, x + r * 1.35, y1 - 0.55, y1, z - r * 1.35, z + r * 1.35, brown);
}

const north = (z) => ({ x: 0, z, nx: 0, nz: 1 });
const south = (z) => ({ x: 0, z, nx: 0, nz: -1 });
const side = (x, s) => ({ x, z: 0, nx: s, nz: 0 });

function pavilion(out, detail) {
  const [x0, x1, z0, z1] = [-17.5, 0, 14, 28.9];
  const mid = (x0 + x1) / 2;
  block(out, x0, x1, z0, z1, cornice, crest, detail, true);
  // Pediment with a sculpture on its top.
  push(
    out,
    'trim',
    [
      [mid - 3.9, crest - 0.5],
      [mid + 3.9, crest - 0.5],
      [mid + 3.9, crest + 0.55],
      [mid + 0.6, crest + 1.75],
      [mid - 0.6, crest + 1.75],
      [mid - 3.9, crest + 0.55],
    ],
    z1 - 0.6,
    z1 + 0.16,
    white,
  );
  if (detail) {
    push(
      out,
      'wall',
      [
        [mid - 3.1, crest + 0.55],
        [mid + 3.1, crest + 0.55],
        [mid, crest + 1.5],
      ],
      z1,
      z1 + 0.22,
      frieze,
    );
    put(out, 'wall', mid - 3.25, mid + 3.25, crest - 0.95, crest + 0.25, z1, z1 + 0.2, frieze);
    put(out, 'trim', mid - 3.1, mid + 3.1, crest - 0.8, crest + 0.1, z1, z1 + 0.25, white);
    for (const s of [-1, 1])
      for (const [c, w] of [
        [5.1, 1.05],
        [7.6, 0.75],
      ]) {
        const u = mid + s * c;
        put(out, 'wall', u - w, u + w, crest - 0.95, crest - 0.3, z1, z1 + 0.13, frieze);
        put(out, 'trim', u - w + 0.1, u + w - 0.1, crest - 0.85, crest - 0.4, z1, z1 + 0.17, white);
      }
    sphere(out, 'trim', [mid, crest + 1.95, z1 - 0.2], [0.62, 0.42, 0.36], white, 8, 5);
    tube(out, 'glass', [mid, crest + 1.6, z1 - 0.4], [mid, crest + 7.4, z1 - 0.4], 0.05, plinth, 4);
    if (detail >= 2) {
      // Bronze eagle with raised wings.
      const [y, z] = [crest + 7.5, z1 - 0.4];
      sphere(out, 'glass', [mid, y, z], [0.13, 0.3, 0.15], plinth, 6, 4);
      for (const s of [-1, 1])
        beam(out, 'glass', [mid + s * 0.08, y, z], [mid + s * 0.5, y + 0.3, z], 0.07, 0.42, plinth);
    }
  }
  // Five arched windows between six columns.
  if (!detail) {
    put(out, 'glass', mid - 6.8, mid + 6.8, 8.3, 12, z1 - 0.1, z1 + 0.14, pane);
    put(out, 'stone', mid - 4.6, mid + 4.6, 1.4, 5.4, z1 - 0.1, z1 + 0.3, brown);
  } else {
    for (let i = -2; i <= 2; i++)
      opening(out, north(z1), mid + i * 2.8, 0.92, 8.2, 12.25, true, detail, 0.3, sand);
    for (let i = 0; i < 6; i++)
      column(out, mid + (i - 2.5) * 2.8, z1 + 0.42, 7.75, 12.75, 0.3, detail);
    put(out, 'trim', mid - 7.8, mid + 7.8, 12.72, 13.1, z1, z1 + 0.85, white);
    for (const s of [-1, 1]) {
      put(out, 'trim', mid + s * 8, mid + s * 8.55, 7.4, 13, z1 - 0.05, z1 + 0.14, white);
      put(out, 'wall', mid + s * 8.08, mid + s * 8.47, 7.6, 12.6, z1, z1 + 0.18, sage);
      // Cartouches on the corners of the cornice.
      sphere(
        out,
        'trim',
        [mid + s * 8.5, cornice + 0.3, z1 + 0.45],
        [0.55, 0.75, 0.3],
        white,
        8,
        5,
      );
    }
    // Balcony on four heavy stone brackets, the portal and two plain windows.
    put(out, 'wall', mid - 5, mid + 5, 6.7, 7.75, z1, z1 + 1.15, sage);
    put(out, 'trim', mid - 5.15, mid + 5.15, 6.35, 6.75, z1, z1 + 1.35, white);
    put(out, 'trim', mid - 5.1, mid + 5.1, 7.7, 7.92, z1, z1 + 1.28, white);
    if (detail >= 2)
      for (const c of [-3.05, 0, 3.05])
        for (let i = -3; i <= 3; i++) {
          const x = mid + c + i * 0.37;
          put(out, 'stone', x - 0.09, x + 0.09, 6.9, 7.55, z1 + 1.12, z1 + 1.24, brown);
        }
    put(out, 'stone', mid - 4.7, mid + 4.7, 1.4, 5.75, z1, z1 + 0.28, brown);
    for (const x of [-3.05, 0, 3.05])
      put(out, 'glass', mid + x - 1.02, mid + x + 1.02, 1.4, 4.85, z1 + 0.1, z1 + 0.36, pane);
    for (const x of [-4.35, -1.52, 1.52, 4.35])
      put(out, 'stone', mid + x - 0.34, mid + x + 0.34, 5, 6.4, z1, z1 + 1.05, brown);
    for (const s of [-1, 1]) opening(out, north(z1), mid + s * 6.7, 0.62, 2.2, 4.9, false, detail);
    // Side windows of the projecting front, above a small balcony.
    for (const [x, s] of [
      [x0, -1],
      [x1, 1],
    ]) {
      opening(out, side(x, s), -25.2 * s, 0.72, 8.2, 12, true, detail);
      opening(out, side(x, s), -25.2 * s, 0.62, 2.2, 4.9, false, detail);
      put(out, 'wall', x, x + s * 0.9, 6.9, 7.8, 23.9, 26.5, sage);
      put(out, 'trim', x, x + s * 1.02, 7.75, 7.95, 23.8, 26.6, white);
    }
  }
  // Stairs open on three sides.
  const steps = detail >= 2 ? 9 : 3;
  for (let i = 0; i < steps; i++) {
    const g = ((i + 1) * 4.4) / steps;
    put(
      out,
      'stone',
      mid - 5 - g,
      mid + 5 + g,
      foot,
      1.42 - (1.42 * i) / steps,
      z1 + 0.05,
      z1 + 1.2 + g,
      step,
    );
  }
}

function dome(out, detail) {
  // The hall behind the front carries a ribbed dome of yellow tile with a stone lantern.
  const [cx, cz, cy, r] = [-8.7, 10.5, 12.9, 5.75];
  const n = [10, 16, 24, 32][detail];
  const ring = (y, k) =>
    Array.from({ length: n }, (_, i) => {
      const t = (-2 * Math.PI * i) / n;
      return [cx + k * Math.cos(t), y, cz + k * Math.sin(t)];
    });
  loft(out, 'trim', [ring(cornice, r + 0.5), ring(14.5, r + 0.5)], white);
  const m = [3, 4, 7, 9][detail];
  const slices = Array.from({ length: m + 1 }, (_, i) => {
    const t = 0.2 + ((1.27 - 0.2) * i) / m;
    return ring(cy + r * Math.sin(t), r * Math.cos(t));
  });
  loft(out, 'tile', slices, gold);
  if (detail)
    for (let i = 0; i < 8; i++) {
      const t = ((i + 0.5) / 8) * 2 * Math.PI;
      const pts = Array.from({ length: detail >= 2 ? 7 : 4 }, (_, j, a = detail >= 2 ? 6 : 3) => {
        const q = 0.24 + (1.0 * j) / a;
        return [
          cx + (r + 0.04) * Math.cos(q) * Math.cos(t),
          cy + (r + 0.04) * Math.sin(q),
          cz + (r + 0.04) * Math.cos(q) * Math.sin(t),
        ];
      });
      for (let j = 0; j + 1 < pts.length; j++)
        beam(out, 'stone', pts[j], pts[j + 1], 0.5, 0.36, brown);
      if (detail >= 2)
        sphere(
          out,
          'stone',
          [cx + (r + 0.1) * Math.cos(t), 14.9, cz + (r + 0.1) * Math.sin(t)],
          [0.28, 0.6, 0.28],
          brown,
          6,
          4,
        );
    }
  loft(out, 'stone', [ring(18.1, 1.95), ring(18.55, 2.15), ring(18.8, 1.8)], brown);
  loft(out, 'stone', [ring(18.75, 1.45), ring(20.3, 1.45)], brown);
  if (detail)
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * 2 * Math.PI;
      const u = ((i + 0.5) / 8) * 2 * Math.PI;
      const p = (k, y, a) => [cx + k * Math.cos(a), y, cz + k * Math.sin(a)];
      beam(out, 'glass', p(1.42, 19, t), p(1.42, 20, t), 0.5, 0.2, [0.04, 0.12, 0.13]);
      if (detail >= 2) tube(out, 'stone', p(1.62, 18.7, u), p(1.62, 20.5, u), 0.16, brown, 6);
    }
  loft(out, 'stone', [ring(20.25, 1.75), ring(20.55, 1.75)], brown);
  loft(out, 'tile', [ring(20.5, 1.3), ring(20.95, 0.95), ring(21.1, 0.3)], [0.5, 0.46, 0.32]);
}

function wings(out, detail) {
  // Two-storey main body with end pavilions; the hall and its stage reach south.
  block(out, -31.7, 16.05, -13.6, 21.5, cornice, crest, detail);
  block(out, -18.15, 0.25, -20.7, -12, cornice, crest, detail ? 1 : 0);
  for (const [a, b] of [
    [-32, -26.2],
    [10.6, 16.35],
  ]) {
    block(out, a, b, 15.5, 22, cornice, crest, detail ? 1 : 0, true);
    const mid = (a + b) / 2;
    if (!detail) continue;
    opening(out, north(22), mid, 0.8, 8.2, 12, true, detail);
    opening(out, north(22), mid, 0.62, 2.2, 4.9, false, detail);
    for (const s of [-1, 1]) column(out, mid + s * 1.5, 22.32, 7.75, 12.75, 0.26, detail);
    put(out, 'wall', mid - 2.1, mid + 2.1, 6.9, 7.75, 22, 22.95, sage);
    put(out, 'trim', mid - 2.2, mid + 2.2, 7.7, 7.9, 22, 23.05, white);
    for (const s of [-1, 1])
      put(out, 'stone', mid + s * 1.4 - 0.25, mid + s * 1.4 + 0.25, 5.2, 6.9, 22, 22.8, brown);
  }
  for (const c of [5.2, -22.7]) {
    if (!detail) put(out, 'glass', c - 2.6, c + 2.6, 8.2, 11.6, 21.4, 21.62, pane);
    else {
      for (const d of [-1.55, 1.55])
        opening(out, north(21.5), c + d, 0.72, 8.1, 12, true, detail, 0.4);
      for (const d of [-3.6, -1.2, 1.2, 3.6])
        opening(out, north(21.5), c + d, 0.55, 2, 4.8, false, detail);
    }
  }
  // Side balcony on the east.
  put(out, 'wall', -34.3, -31.5, foot, belt - 0.3, -1.6, 10.4, sage);
  put(out, 'trim', -34.6, -31.5, belt - 0.35, belt + 0.1, -1.9, 10.7, white);
  if (!detail) return;
  for (const z of [-10, -5.5, 12.8, 18]) {
    opening(out, side(-31.7, -1), z, 0.72, 8.1, 12, true, detail);
    opening(out, side(-31.7, -1), z, 0.6, 2, 4.8, false, detail);
  }
  for (const z of [1, 4.4, 7.8]) {
    opening(out, side(-31.7, -1), z, 0.72, 8.1, 12, true, detail);
    opening(out, side(-34.3, -1), z, 0.7, 1.6, 5.4, true, detail);
  }
  for (const x of [-29, -25, -21, 3.5, 7.5, 11.5]) {
    opening(out, south(-13.6), -x, 0.72, 8.1, 12, true, detail);
    opening(out, south(-13.6), -x, 0.6, 2, 4.8, false, detail);
  }
}

/** The lower wing along the west side, with corner pavilions. */
function annex(out, detail) {
  block(out, 16.1, 31.3, -27.4, 29.2, annexCornice, annexCrest, detail);
  const low = detail ? 1 : 0;
  block(out, 25.7, 33.1, 23.3, 31.1, annexCornice, annexCrest, low);
  block(out, 24.9, 32.7, -29.3, -21.3, annexCornice, annexCrest, low);
  block(out, 25, 32.6, -4, 5, annexCornice, annexCrest, low);
  if (!detail) return;
  for (const x of [18.6, 21, 23.4]) {
    opening(out, north(29.2), x, 0.75, 1.9, 6, true, detail, 0.34);
    opening(out, south(-27.4), -x, 0.75, 1.9, 6, true, detail, 0.34);
  }
  opening(out, north(31.1), 29.4, 0.85, 1.9, 6, true, detail, 0.34);
  opening(out, south(-29.3), -28.8, 0.85, 1.9, 6, true, detail, 0.34);
  for (const z of [-18, -13, -8, 9, 14, 19])
    opening(out, side(31.3, 1), -z, 0.75, 1.9, 6, true, detail, 0.34);
  opening(out, side(32.6, 1), -0.5, 0.95, 1.6, 6, true, detail, 0.34);
}

function museum(out, detail) {
  wings(out, detail);
  annex(out, detail);
  pavilion(out, detail);
  dome(out, detail);
}

export const buildSkyline = (out) => museum(out, 0);
export const buildDistrict = (out) => museum(out, 1);
export const buildStreet = (out) => museum(out, 2);
export const buildCloseup = (out) => museum(out, 3);
