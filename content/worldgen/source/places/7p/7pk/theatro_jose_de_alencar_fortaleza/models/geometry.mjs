import {
  beam,
  beamPath,
  loft,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.86, metallic: 0 },
  tile: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.88, metallic: 0 },
  sheet: { graph: 'metal_painted', slot: 'roof', roughness: 0.74, metallic: 0.05 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.15 },
  steps: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.05 },
};

const pale = [0.61, 0.66, 0.52];
const white = [0.82, 0.83, 0.79];
const cream = [0.78, 0.71, 0.52];
const orange = [0.62, 0.17, 0.075];
const tan = [0.56, 0.32, 0.12];
const red = [0.5, 0.06, 0.05];
const sage = [0.5, 0.52, 0.34];
const dark = [0.035, 0.035, 0.035];
const pane = [0.09, 0.11, 0.13];
const bronze = [0.2, 0.17, 0.07];
const gold = [0.5, 0.33, 0.12];
const paving = [0.42, 0.36, 0.3];

const foot = -2;
// Plan and heights follow the mapped parts of the building.
const street = 23.5;
const yardNorth = 15.4;
const yardSouth = -0.2;
const stageNorth = -25;
const stageSouth = -38.8;
const back = -44;
const half = 12.6;
const lowCornice = 6.7;
const parapetTop = 14.1;
const bandLow = 7.2;
const bandHigh = 9.2;

const put = (out, slot, x, w, y0, y1, z0, z1, color) =>
  box(out, slot, [x - w, y0, z0], [x + w, y1, z1], color);
/** Convex outline in x and y, counterclockwise from the front, pushed along +Z. */
const push = (out, slot, points, z0, z1, color) =>
  loft(out, slot, [points.map(([x, y]) => [x, y, z0]), points.map(([x, y]) => [x, y, z1])], color);
const arc = (x, y, w, rise, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI * i) / n;
    return [x + w * Math.cos(t), y + rise * Math.sin(t)];
  });
/** Segment of a circle over a chord, from right to left. */
const bow = (x, y, w, rise, n) => {
  const r = (w * w + rise * rise) / (2 * rise);
  const a = Math.asin(w / r);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = a - (2 * a * i) / n;
    return [x + r * Math.sin(t), y + r * Math.cos(t) - (r - rise)];
  });
};
const flat = (points, z) => points.map(([x, y]) => [x, y, z]);

function slope(out, slot, points, color, thick = 0.22) {
  const n = normalFor(points[0], points[1], points[2]);
  const up = n[1] < 0 ? points.toReversed() : points;
  loft(out, slot, [up.map(([x, y, z]) => [x, y - thick, z]), up], color);
}

function archedDoor(out, x, w, y0, spring, z, fill, detail, frame = 0.2) {
  const n = detail === 2 ? 10 : 4;
  const shape = (g) => [[x - w - g, y0], [x + w + g, y0], ...arc(x, spring, w + g, w + g, n)];
  if (detail === 2) push(out, 'trim', shape(frame), z - 0.05, z + 0.1, white);
  push(out, 'glass', shape(0), z - 0.05, z + 0.14, fill);
}

function finial(out, x, y, z, s, detail) {
  if (detail < 2)
    return put(out, 'trim', x, 0.2 * s, y, y + 0.9 * s, z - 0.2 * s, z + 0.2 * s, white);
  put(out, 'trim', x, 0.16 * s, y, y + 0.35 * s, z - 0.16 * s, z + 0.16 * s, white);
  sphere(out, 'trim', [x, y + 0.62 * s, z], [0.28 * s, 0.32 * s, 0.28 * s], white, 10, 6);
}

function window(out, x, w, y0, y1, z, detail) {
  if (detail === 2) put(out, 'trim', x, w, y0, y1, z - 0.05, z + 0.08, cream);
  else {
    put(out, 'glass', x, w - 0.14, y0 + 0.12, y1 - 0.12, z, z + 0.12, pane);
    return;
  }
  const columns = w > 0.8 ? 4 : 2;
  const step = (2 * w - 0.16) / columns;
  const rise = (y1 - y0 - 0.16) / 3;
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < 3; j++) {
      const cx = x - w + 0.08 + step * (i + 0.5);
      put(
        out,
        'glass',
        cx,
        step / 2 - 0.06,
        y0 + 0.08 + rise * j + 0.07,
        y0 + 0.08 + rise * (j + 1) - 0.07,
        z,
        z + 0.12,
        pane,
      );
    }
}

function foyer(out, detail) {
  const upper = 9.6;
  // Lower storey with side wings, upper storey with its projecting centre.
  put(out, 'wall', 0, half, foot, lowCornice - 0.4, yardNorth, street + 0.35, pale);
  put(out, 'wall', 0, upper, lowCornice - 0.5, parapetTop - 0.9, yardNorth, street, pale);
  put(out, 'wall', 0, 4.7, lowCornice - 0.5, parapetTop - 0.9, street - 0.1, street + 0.4, pale);
  put(
    out,
    'trim',
    0,
    half + 0.35,
    lowCornice - 0.45,
    lowCornice,
    yardNorth - 0.1,
    street + 0.75,
    white,
  );
  put(
    out,
    'trim',
    0,
    upper + 0.35,
    parapetTop - 0.95,
    parapetTop - 0.5,
    yardNorth - 0.3,
    street + 0.4,
    white,
  );
  put(out, 'trim', 0, 5, parapetTop - 0.97, parapetTop - 0.48, street, street + 0.85, white);
  for (const [z0, z1] of [
    [street - 0.15, street + 0.2],
    [yardNorth, yardNorth + 0.3],
  ])
    put(out, 'trim', 0, upper + 0.1, parapetTop - 0.55, parapetTop, z0, z1, white);
  for (const s of [-1, 1])
    box(
      out,
      'trim',
      [Math.min(s * upper, s * (upper - 0.3)), parapetTop - 0.55, yardNorth],
      [Math.max(s * upper, s * (upper - 0.3)), parapetTop, street],
      white,
    );
  // Hipped tile roof behind the parapet.
  const [e, r] = [parapetTop - 0.5, parapetTop + 1.4];
  const [x, z0, z1, mid] = [upper - 0.4, yardNorth + 0.4, street - 0.3, (yardNorth + street) / 2];
  const tiles = (points) =>
    quad(out, 'tile', points, normalFor(points[0], points[1], points[2]), orange);
  tiles([
    [-x, e, z1],
    [x, e, z1],
    [x - 3.4, r, mid],
    [-x + 3.4, r, mid],
  ]);
  tiles([
    [x, e, z0],
    [-x, e, z0],
    [-x + 3.4, r, mid],
    [x - 3.4, r, mid],
  ]);
  for (const s of [1, -1]) {
    const q =
      s > 0
        ? [
            [x, e, z1],
            [x, e, z0],
            [x - 3.4, r, mid],
          ]
        : [
            [-x, e, z0],
            [-x, e, z1],
            [-x + 3.4, r, mid],
          ];
    out.addTriangle(
      'tile',
      'palette:#ffffff',
      q,
      normalFor(...q),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      orange,
    );
  }
  // Broken pediment, tablet and crest.
  const f = street + 0.45;
  for (const s of [-1, 1]) {
    const wing =
      s > 0
        ? [
            [2.4, parapetTop - 0.5],
            [4.9, parapetTop - 0.5],
            [4.9, parapetTop - 0.2],
            [2.4, parapetTop + 0.7],
          ]
        : [
            [-4.9, parapetTop - 0.5],
            [-2.4, parapetTop - 0.5],
            [-2.4, parapetTop + 0.7],
            [-4.9, parapetTop - 0.2],
          ];
    push(out, 'trim', wing, f - 0.3, f + 0.1, white);
  }
  put(out, 'trim', 0, 1.6, parapetTop - 0.5, parapetTop + 0.95, f - 0.35, f + 0.2, white);
  put(out, 'trim', 0, 1.8, parapetTop + 0.9, parapetTop + 1.1, f - 0.4, f + 0.3, white);
  push(
    out,
    'trim',
    arc(0, parapetTop + 1.08, 1.05, 1.05, detail === 2 ? 10 : 5),
    f - 0.15,
    f + 0.12,
    white,
  );
  if (!detail) {
    for (const [cx, w] of [
      [-7.3, 1.5],
      [0, 2.8],
      [7.3, 1.5],
    ])
      put(out, 'glass', cx, w, 8, 10.6, street, street + 0.45, pane);
    put(out, 'glass', 0, 3.8, 0.4, 4, street + 0.3, street + 0.42, dark);
    for (const s of [-1, 1])
      put(out, 'glass', s * 6.9, 1.6, 0.2, 3.8, street + 0.3, street + 0.42, bronze);
    put(out, 'trim', 0, 4.9, lowCornice - 0.8, lowCornice + 0.02, street, street + 1.9, white);
    for (const cx of [-4.3, -1.55, 1.55, 4.3])
      put(out, 'trim', cx, 0.33, foot, 5.9, street + 1.1, street + 1.76, white);
    return;
  }
  // Quoins and pilasters.
  for (const s of [-1, 1]) {
    for (const [cx, w, z] of [
      [half - 0.35, 0.4, 0.35],
      [upper + 0.35, 0.4, 0.35],
    ])
      put(
        out,
        'trim',
        s * cx,
        w,
        foot,
        lowCornice - 0.4,
        street + z - 0.1,
        street + z + 0.12,
        white,
      );
    for (const [cx, z] of [
      [upper - 0.3, 0],
      [5, 0],
    ])
      put(
        out,
        'trim',
        s * cx,
        0.32,
        lowCornice,
        parapetTop - 0.9,
        street + z - 0.1,
        street + z + 0.13,
        white,
      );
    put(
      out,
      'trim',
      s * 4.4,
      0.24,
      lowCornice,
      parapetTop - 0.9,
      street + 0.3,
      street + 0.52,
      white,
    );
    box(
      out,
      'trim',
      [s > 0 ? half - 0.1 : -half - 0.12, foot, street - 0.55],
      [s > 0 ? half + 0.12 : -half + 0.1, lowCornice - 0.4, street + 0.4],
      white,
    );
  }
  put(out, 'trim', 0, half + 0.1, foot, 0.75, street + 0.1, street + 0.5, white);
  // Upper windows.
  const top = street;
  for (const s of [-1, 1]) {
    for (const d of [-1.03, 1.03]) window(out, s * 7.3 + d, 0.6, 7.9, 10.45, top, detail);
    put(out, 'trim', s * 7.3, 2, 10.5, 10.75, top - 0.05, top + 0.3, white);
    push(
      out,
      'trim',
      bow(s * 7.3, 10.72, 2, 1.1, detail === 2 ? 10 : 5),
      top - 0.05,
      top + 0.24,
      white,
    );
    push(out, 'wall', bow(s * 7.3, 10.8, 1.6, 0.82, detail === 2 ? 10 : 5), top, top + 0.29, pale);
    if (detail === 2)
      for (const d of [-1.85, -0.2, 0.2, 1.85])
        tube(
          out,
          'trim',
          [s * 7.3 + d, 7.9, top + 0.14],
          [s * 7.3 + d, 10.5, top + 0.14],
          0.12,
          white,
          6,
        );
    put(out, 'iron', s * 7.3, 1.95, 6.95, 7.85, top + 0.24, top + 0.34, sage);
    // Centre bay side windows with small gables.
    window(out, s * 2.75, 0.48, 7.9, 10.45, top + 0.4, detail);
    put(out, 'trim', s * 2.75, 0.8, 10.5, 10.7, top + 0.35, top + 0.66, white);
    push(
      out,
      'trim',
      [
        [s * 2.75 - 0.8, 10.68],
        [s * 2.75 + 0.8, 10.68],
        [s * 2.75, 11.3],
      ],
      top + 0.35,
      top + 0.62,
      white,
    );
  }
  window(out, 0, 1.1, 7.9, 10.6, top + 0.4, detail);
  put(out, 'trim', 0, 2.1, 11.35, 11.6, top + 0.35, top + 0.8, white);
  push(out, 'trim', bow(0, 11.58, 2.1, 0.95, detail === 2 ? 12 : 6), top + 0.35, top + 0.72, white);
  push(out, 'wall', bow(0, 11.66, 1.7, 0.66, detail === 2 ? 12 : 6), top + 0.4, top + 0.77, pale);
  put(out, 'trim', 0, 1.9, 7.05, 7.85, top + 0.35, top + 1, white);
  // Porch: four columns on plinths, an entablature and three arches.
  put(out, 'trim', 0, 4.85, 5.75, lowCornice + 0.02, street + 0.2, street + 1.85, white);
  put(out, 'trim', 0, 5.1, lowCornice - 0.12, lowCornice + 0.1, street + 0.2, street + 2.1, white);
  for (const cx of [-4.3, -1.55, 1.55, 4.3]) {
    put(out, 'trim', cx, 0.46, 0, 1.5, street + 0.95, street + 1.87, white);
    tube(
      out,
      'trim',
      [cx, 1.5, street + 1.41],
      [cx, 5.6, street + 1.41],
      0.31,
      white,
      detail === 2 ? 12 : 6,
    );
    put(out, 'trim', cx, 0.4, 5.55, 5.78, street + 1.01, street + 1.81, white);
  }
  for (const [cx, w] of [
    [-2.95, 0.92],
    [0, 1.15],
    [2.95, 0.92],
  ])
    archedDoor(out, cx, w, 0.45, 3.15, street + 0.38, dark, detail, 0.17);
  for (const s of [-1, 1]) {
    for (const cx of [5.75, 7.9]) {
      archedDoor(out, s * cx, 0.62, 0.05, 3.2, street + 0.38, bronze, detail, 0.18);
      if (detail === 2)
        push(
          out,
          'trim',
          arc(s * cx, 3.25, 0.55, 0.55, detail === 2 ? 8 : 4),
          street + 0.4,
          street + 0.56,
          white,
        );
    }
    // Blind niche of each wing.
    push(
      out,
      'trim',
      [
        [s * 11.1 - 0.95, 1.1],
        [s * 11.1 + 0.95, 1.1],
        ...arc(s * 11.1, 3.5, 0.95, 0.95, detail === 2 ? 10 : 6),
      ],
      street + 0.3,
      street + 0.42,
      white,
    );
    push(
      out,
      'wall',
      [
        [s * 11.1 - 0.72, 1.25],
        [s * 11.1 + 0.72, 1.25],
        ...arc(s * 11.1, 3.5, 0.72, 0.72, detail === 2 ? 10 : 6),
      ],
      street + 0.3,
      street + 0.46,
      pale,
    );
    // Roof terrace of each wing: balustrade and balls.
    const [a, b] = [s * (half - 0.05), s * (upper + 0.25)];
    const rail = (p, q) => {
      beam(
        out,
        'trim',
        [p[0], lowCornice + 1.02, p[1]],
        [q[0], lowCornice + 1.02, q[1]],
        0.3,
        0.16,
        white,
      );
      const n = detail === 2 ? Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.42) : 2;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const [px, pz] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        put(
          out,
          'trim',
          px,
          0.07,
          lowCornice - 0.02,
          lowCornice + 0.96,
          pz - 0.07,
          pz + 0.07,
          white,
        );
      }
    };
    rail([a, street + 0.3], [b, street + 0.3]);
    rail([a, yardNorth + 0.2], [a, street + 0.3]);
    for (const [cx, cz] of [
      [a, street + 0.3],
      [b, street + 0.3],
      [a, yardNorth + 0.2],
    ]) {
      put(out, 'trim', cx, 0.24, lowCornice - 0.02, lowCornice + 1.15, cz - 0.24, cz + 0.24, white);
      finial(out, cx, lowCornice + 1.12, cz, 1, detail);
    }
    finial(out, s * 4.7, parapetTop - 0.1, f - 0.1, 1.15, detail);
    finial(out, s * 1.5, parapetTop + 1.08, f - 0.05, 0.7, detail);
    // Gilded statues on the corners.
    const [sx, sy, sz] = [s * (upper - 0.35), parapetTop, street];
    put(out, 'trim', sx, 0.34, sy - 0.05, sy + 0.3, sz - 0.34, sz + 0.34, white);
    const body = (y, w) => [
      [sx - w, y, sz + w * 0.8],
      [sx + w, y, sz + w * 0.8],
      [sx + w, y, sz - w * 0.8],
      [sx - w, y, sz - w * 0.8],
    ];
    loft(
      out,
      'iron',
      [body(sy + 0.28, 0.24), body(sy + 0.95, 0.15), body(sy + 1.35, 0.24), body(sy + 1.5, 0.08)],
      gold,
    );
    sphere(out, 'iron', [sx, sy + 1.62, sz], [0.13, 0.16, 0.13], gold, 6, 4);
    // Windows to the side and to the yard.
    if (detail === 2)
      for (const cz of [17.2, 19.5, 21.8])
        box(
          out,
          'glass',
          [s > 0 ? upper - 0.05 : -upper - 0.06, 7.9, cz - 0.55],
          [s > 0 ? upper + 0.06 : -upper + 0.05, 10.4, cz + 0.55],
          pane,
        );
  }
  for (const cx of [-7.2, -4.3, -1.45, 1.45, 4.3, 7.2]) {
    if (detail === 2)
      put(out, 'trim', cx, 0.72, 7.7, 10.6, yardNorth - 0.08, yardNorth + 0.05, white);
    put(out, 'glass', cx, 0.52, 7.9, 10.4, yardNorth - 0.12, yardNorth + 0.05, pane);
    put(out, 'glass', cx, 0.6, 0.1, 3.2, yardNorth - 0.12, yardNorth + 0.05, dark);
  }
  // Steps to the street.
  for (let i = 0; i < 3; i++)
    put(
      out,
      'steps',
      0,
      5.2 + i * 0.4,
      foot,
      0.42 - i * 0.14,
      street + 0.3,
      street + 2.2 + i * 0.4,
      paving,
    );
}

const glassColors = [
  [0.02, 0.05, 0.3],
  [0.28, 0.02, 0.03],
  [0.12, 0.07, 0.03],
  [0.01, 0.12, 0.13],
  [0.05, 0.02, 0.16],
  [0.1, 0.12, 0.04],
];

/** The iron and stained-glass front of the hall, seen across the courtyard. */
function ironFront(out, detail) {
  const z = yardSouth;
  const bays = 9;
  const width = 2.55;
  const edge = (bays * width) / 2;
  put(out, 'iron', 0, edge, bandHigh - 0.12, bandHigh + 0.14, z - 0.3, z + 0.16, sage);
  put(out, 'iron', 0, edge, bandLow - 0.14, bandLow + 0.12, z - 0.3, z + 0.16, sage);
  put(out, 'glass', 0, edge, bandLow, bandHigh, z - 0.25, z, glassColors[0]);
  const fan = (cx, w, rise, n) => {
    const rim = bow(cx, bandHigh + 0.1, w, rise, n);
    push(out, 'sheet', rim, z - 3, z - 0.1, cream);
    if (detail) {
      const inner = bow(cx, bandHigh + 0.1, w - 0.3, rise - 0.28, n);
      for (let i = 0; i < n; i++)
        push(
          out,
          'glass',
          [[cx, bandHigh + 0.12], inner[i], inner[i + 1]],
          z - 0.12,
          z - 0.02,
          glassColors[(i * 5 + (i >> 1)) % 6],
        );
      beamPath(
        out,
        'iron',
        flat(bow(cx, bandHigh + 0.02, w - 0.02, rise - 0.02, n), z + 0.02),
        0.34,
        0.3,
        sage,
      );
    } else
      push(
        out,
        'glass',
        bow(cx, bandHigh + 0.12, w - 0.5, rise - 0.5, 6),
        z - 0.12,
        z - 0.02,
        glassColors[0],
      );
    if (detail === 2) {
      push(
        out,
        'iron',
        bow(cx, bandHigh + 0.12, w * 0.36, rise * 0.34, 8),
        z - 0.05,
        z + 0.08,
        sage,
      );
      push(
        out,
        'glass',
        bow(cx, bandHigh + 0.12, w * 0.25, rise * 0.22, 8),
        z,
        z + 0.12,
        glassColors[2],
      );
      for (const s of [-1, 1])
        sphere(
          out,
          'iron',
          [cx + s * w * 0.42, bandHigh + 0.35, z + 0.04],
          [w * 0.05, w * 0.05, 0.08],
          sage,
          8,
          4,
        );
    }
    // Palmette on the crown.
    const y = bandHigh + rise;
    push(
      out,
      'iron',
      [
        [cx - w * 0.16, y],
        [cx + w * 0.16, y],
        [cx + w * 0.05, y + w * 0.14],
        [cx, y + w * 0.26],
        [cx - w * 0.05, y + w * 0.14],
      ],
      z - 0.08,
      z + 0.08,
      sage,
    );
  };
  fan(0, 2.5 * width, 3.1, [6, 11, 23][detail]);
  for (const s of [-1, 1]) fan(s * 3.5 * width, width * 0.98, 1.65, [4, 6, 11][detail]);
  const discs = [
    [
      [0.1, 0.05, 0.03],
      [0.02, 0.06, 0.35],
    ],
    [
      [0.35, 0.03, 0.04],
      [0.09, 0.15, 0.03],
    ],
    [
      [0.03, 0.04, 0.05],
      [0.12, 0.16, 0.22],
    ],
    [
      [0.24, 0.4, 0.04],
      [0.75, 0.2, 0.02],
    ],
    [
      [0.45, 0.02, 0.05],
      [0.02, 0.05, 0.5],
    ],
  ];
  for (let i = 0; i < bays; i++) {
    const cx = -edge + (i + 0.5) * width;
    const pick = discs[Math.min(i, bays - 1 - i)];
    const y = (bandLow + bandHigh) / 2;
    if (detail)
      for (const [k, r] of detail === 1
        ? [[1, 0.72]]
        : [
            [0, 0.86],
            [1, 0.55],
          ]) {
        const n = detail === 2 ? 14 : 6;
        const disc = Array.from({ length: n }, (_, j) => [
          cx + r * Math.cos((2 * Math.PI * j) / n),
          y + r * Math.sin((2 * Math.PI * j) / n),
        ]);
        push(out, 'glass', disc, z - 0.02, z + 0.04 + k * 0.04, pick[k]);
      }
    if (detail === 2)
      for (const [dx, dy] of [
        [1.1, 0],
        [0, 0.9],
        [0.78, 0.78],
        [-0.78, 0.78],
      ])
        beam(out, 'iron', [cx - dx, y - dy, z + 0.1], [cx + dx, y + dy, z + 0.1], 0.05, 0.05, sage);
  }
  // Two open storeys on slender columns, with railings.
  put(out, 'glass', 0, edge, 0, bandLow, z - 2.7, z - 2.4, dark);
  put(out, 'iron', 0, edge, 3.75, 4.1, z - 2.6, z + 0.1, sage);
  for (let i = 0; i <= bays; i++) {
    const cx = -edge + i * width;
    if (detail)
      tube(
        out,
        'iron',
        [cx, foot, z - 0.05],
        [cx, bandHigh, z - 0.05],
        0.1,
        sage,
        detail === 2 ? 8 : 5,
      );
    else if (i % 3 === 0) put(out, 'iron', cx, 0.1, foot, bandHigh, z - 0.15, z + 0.05, sage);
    if (i === bays || !detail) continue;
    put(out, 'iron', cx + width / 2, width / 2, 4.95, 5.03, z - 0.08, z + 0.02, sage);
    put(out, 'iron', cx + width / 2, width / 2, 4.1, 4.95, z - 0.05, z - 0.02, [0.3, 0.32, 0.21]);
    if (detail === 2) {
      beamPath(
        out,
        'iron',
        flat(arc(cx + width / 2, 2.6, width / 2 - 0.1, 1.15, 8), z - 0.05),
        0.1,
        0.1,
        sage,
      );
      push(
        out,
        'iron',
        bow(cx + width / 2, 3.05, width / 2 - 0.12, 0.68, 6),
        z - 0.12,
        z - 0.08,
        [0.3, 0.32, 0.21],
      );
    }
  }
  for (const s of [-1, 1]) {
    put(out, 'wall', s * (half - 0.35), 0.6, foot, bandHigh + 0.7, z - 1, z + 0.25, white);
    if (detail) finial(out, s * (half - 0.35), bandHigh + 0.68, z - 0.3, 1.3, detail);
  }
}

function hall(out, detail) {
  put(out, 'wall', 0, half, foot, bandLow, stageNorth, yardSouth - 2.6, white);
  put(out, 'wall', 0, half, bandLow - 0.1, bandHigh, stageNorth, yardSouth - 0.35, white);
  put(out, 'wall', 0, half, foot, bandHigh, stageSouth, stageNorth + 0.05, white);
  const ridge = 13.3;
  const ends = [
    [-half, bandHigh],
    [half, bandHigh],
    [0, ridge - 0.25],
  ];
  push(out, 'wall', ends, stageNorth - 0.05, yardSouth - 1.2, white);
  for (const s of [-1, 1]) {
    const strip = (z0, z1, color, lift) =>
      slope(
        out,
        'sheet',
        [
          [0, ridge + lift, z1],
          [0, ridge + lift, z0],
          [s * (half + 0.35), bandHigh - 0.05 + lift, z0],
          [s * (half + 0.35), bandHigh - 0.05 + lift, z1],
        ],
        color,
      );
    strip(stageNorth, yardSouth - 3.6, tan, 0);
    strip(yardSouth - 3.62, yardSouth - 1, red, 0.04);
    // Tiled lean-to roofs beside the stage tower.
    slope(
      out,
      'tile',
      [
        [s * 6.7, 12.4, stageNorth],
        [s * 6.7, 12.4, stageSouth],
        [s * (half + 0.3), bandHigh, stageSouth],
        [s * (half + 0.3), bandHigh, stageNorth],
      ],
      orange,
    );
    push(
      out,
      'wall',
      s > 0
        ? [
            [6.7, bandHigh - 0.1],
            [half, bandHigh - 0.1],
            [6.7, 12.2],
          ]
        : [
            [-half, bandHigh - 0.1],
            [-6.7, bandHigh - 0.1],
            [-6.7, 12.2],
          ],
      stageSouth,
      stageNorth - 0.05,
      white,
    );
  }
  // Roof monitor.
  if (detail) put(out, 'sheet', 0, 0.9, ridge - 0.6, ridge + 0.75, -11.4, -9.4, red);
  for (const s of [-1, 1])
    slope(
      out,
      'sheet',
      [
        [0, ridge + 1.35, -9.1],
        [0, ridge + 1.35, -11.7],
        [s * 1.25, ridge + 0.7, -11.7],
        [s * 1.25, ridge + 0.7, -9.1],
      ],
      tan,
      0.1,
    );
  // Stage tower and the low block behind it.
  put(out, 'wall', 0, 6.75, bandHigh - 0.2, 15.4, stageSouth, stageNorth, cream);
  push(
    out,
    'wall',
    [
      [-6.75, 15.35],
      [6.75, 15.35],
      [0, 17.2],
    ],
    stageSouth,
    stageNorth,
    cream,
  );
  for (const s of [-1, 1])
    slope(
      out,
      'tile',
      [
        [0, 17.5, stageNorth + 0.2],
        [0, 17.5, stageSouth - 0.2],
        [s * 7, 15.55, stageSouth - 0.2],
        [s * 7, 15.55, stageNorth + 0.2],
      ],
      orange,
    );
  put(out, 'wall', 0, 6.7, foot, 12.4, back, stageSouth + 0.05, white);
  put(out, 'trim', 0, 6.85, 12.35, 12.8, back - 0.15, stageSouth, white);
  if (!detail) return;
  for (const s of [-1, 1]) {
    finial(out, s * 6.6, 15.5, stageNorth + 0.1, 1.2, detail);
    box(
      out,
      'trim',
      [s > 0 ? half - 0.1 : -half - 0.2, bandHigh - 0.4, stageSouth],
      [s > 0 ? half + 0.2 : -half + 0.1, bandHigh - 0.1, yardSouth - 0.4],
      white,
    );
    for (let i = 0; i < 9; i++) {
      const cz = -4.4 - i * 3.75;
      for (const [y0, y1] of detail === 2
        ? [
            [0.3, 3.1],
            [4.7, 7.1],
          ]
        : [[0.6, 7]])
        box(
          out,
          'glass',
          [s > 0 ? half - 0.05 : -half - 0.07, y0, cz - 0.6],
          [s > 0 ? half + 0.07 : -half + 0.05, y1, cz + 0.6],
          pane,
        );
    }
  }
}

/** Covered galleries on both sides of the courtyard. */
function galleries(out, detail) {
  for (const s of [-1, 1]) {
    const span = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    const slab = (slot, a, b, y0, y1, z0, z1, color) => {
      const [x0, x1] = span(a, b);
      box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
    };
    slab('wall', half - 0.35, half - 0.02, foot, 5, yardSouth + 0.2, yardNorth + 0.05, white);
    slab('iron', 10.4, half - 0.05, 3.75, 4.1, yardSouth, yardNorth + 0.05, sage);
    slab('iron', 6.6, 10.45, 3.75, 4.08, yardSouth, 2.2, sage);
    slope(
      out,
      'sheet',
      [
        [s * 10.2, 7.75, yardNorth],
        [s * 10.2, 7.75, yardSouth + 0.3],
        [s * (half + 0.1), 7.45, yardSouth + 0.3],
        [s * (half + 0.1), 7.45, yardNorth],
      ],
      tan,
      0.14,
    );
    slope(
      out,
      'sheet',
      [
        [s * 6.5, 7.9, 0.2],
        [s * 6.5, 7.6, 2.4],
        [s * 10.3, 7.6, 2.4],
        [s * 10.3, 7.9, 0.2],
      ],
      tan,
      0.14,
    );
    if (!detail) continue;
    const posts = [
      [10.45, 15],
      [10.45, 11.8],
      [10.45, 8.6],
      [10.45, 5.4],
      [10.45, 2.2],
      [6.65, 2.2],
    ];
    for (const [x, z] of posts)
      tube(out, 'iron', [s * x, foot, z], [s * x, 7.65, z], 0.08, sage, detail === 2 ? 6 : 4);
    for (let i = 0; i + 1 < posts.length; i++) {
      const [p, q] = [posts[i], posts[i + 1]];
      if (detail === 2)
        beam(out, 'iron', [s * p[0], 5, p[1]], [s * q[0], 5, q[1]], 0.08, 0.08, sage);
      beam(out, 'iron', [s * p[0], 4.5, p[1]], [s * q[0], 4.5, q[1]], 0.03, 0.8, [0.3, 0.32, 0.21]);
    }
  }
  box(
    out,
    'steps',
    [-half + 0.4, foot, yardSouth - 0.4],
    [half - 0.4, 0.02, yardNorth + 0.1],
    paving,
  );
}

function theatre(out, detail) {
  foyer(out, detail);
  galleries(out, detail);
  ironFront(out, detail);
  hall(out, detail);
}

export const buildSkyline = (out) => theatre(out, 0);
export const buildDistrict = (out) => theatre(out, 1);
export const buildMaster = (out) => theatre(out, 2);
