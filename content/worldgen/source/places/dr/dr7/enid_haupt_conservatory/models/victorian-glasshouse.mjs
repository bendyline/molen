/** The Haupt Conservatory: domed Palm House, four pavilions and the vaulted galleries between them. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.05 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.62, metallic: 0 },
};

const limestone = rgb('b7ab98');
const white = rgb('e4e7e2');
const cream = rgb('d3d6d0');
const pane = rgb('3d4b4c');
// Wall glass of the far levels, with the color of the frames that they leave out.
const paneFar = rgb('687372');
const paneCoarse = rgb('4e5b5b');
const archFar = rgb('7f8a88');
const skyGlass = rgb('86a29f');
const domeGlass = rgb('8fa5ab');
const roofGlass = rgb('b3cdc8');
const roofGray = rgb('9b9c97');

/** Meters. The plan is symmetrical about x = -0.1; +z faces the lawn. */
const bottom = -2;
const sill = 1.15;
const turn = Math.PI * 2;
const ref = 'palette:#ffffff';

// ---- Faces, rings and planes --------------------------------------------------------------------

/** Flat face with three or four corners, turned to look `toward`. */
function face(out, slot, corners, toward, color) {
  const points = corners.filter((p, i) => {
    const q = corners[(i + corners.length - 1) % corners.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-4;
  });
  if (points.length < 3) return;
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]);
  const v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const facing = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0 ? -1 : 1;
  const normal = n.map((w) => (w * facing) / Math.hypot(...n));
  const turned = facing < 0 ? points.toReversed() : points;
  if (turned.length === 4) quad(out, slot, turned, normal, color);
  else
    out.addTriangle(
      slot,
      ref,
      turned,
      normal,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
}

const edges = (ring, closed) =>
  Array.from({ length: ring.length - (closed ? 0 : 1) }, (_, i) => [i, (i + 1) % ring.length]);

/** Outward normal of the edge a-b of a ring in the plan. */
function outward([ax, az], [bx, bz]) {
  const length = Math.hypot(bx - ax, bz - az);
  return [(bz - az) / length, (ax - bx) / length];
}

/** Move a ring outward by `d`, with mitered corners. */
function offset(ring, d, closed) {
  if (!d) return ring;
  return ring.map((p, i) => {
    const before = closed || i > 0 ? ring[(i + ring.length - 1) % ring.length] : undefined;
    const after = closed || i < ring.length - 1 ? ring[(i + 1) % ring.length] : undefined;
    const m = before ? outward(before, p) : outward(p, after);
    const n = after ? outward(p, after) : m;
    const scale = d / (1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] + (m[0] + n[0]) * scale, p[1] + (m[1] + n[1]) * scale];
  });
}

const lift = ([x, z], y) => [x, y, z];

/** Upright plane over a-b: `at(u, y, d)` runs along it, up, and d meters outward. */
function plane(a, b) {
  const [nx, nz] = outward(a, b);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return {
    length,
    normal: [nx, 0, nz],
    at: (u, y, d) => [a[0] + t[0] * u + nx * d, y, a[1] + t[1] * u + nz * d],
  };
}

function panel(out, slot, on, [u0, u1, y0, y1], d, color) {
  face(
    out,
    slot,
    [on.at(u0, y0, d), on.at(u1, y0, d), on.at(u1, y1, d), on.at(u0, y1, d)],
    on.normal,
    color,
  );
}

const polygon = (sides, radius, phase = 0, [cx, cz] = [0, 0]) =>
  Array.from({ length: sides }, (_, i) => {
    const angle = phase + (i / sides) * turn;
    return [cx + radius * Math.cos(angle), cz + radius * Math.sin(angle)];
  });

/** Plus-shaped plan: arms `reach` long and 2 * `half` wide. */
const cross = ([cx, cz], reach, half) =>
  [
    [reach, -half],
    [reach, half],
    [half, half],
    [half, reach],
    [-half, reach],
    [-half, half],
    [-reach, half],
    [-reach, -half],
    [-half, -half],
    [-half, -reach],
    [half, -reach],
    [half, -half],
  ].map(([x, z]) => [cx + x, cz + z]);

/** Turned bands: rings of `sides` corners through [radius, y] steps. */
function turned(out, slot, steps, sides, phase, center, color) {
  for (let k = 1; k < steps.length; k++) {
    const [r0, y0] = steps[k - 1];
    const [r1, y1] = steps[k];
    const low = polygon(sides, r0, phase, center);
    const high = polygon(sides, r1, phase, center);
    for (const [i, j] of edges(low, true)) {
      const [nx, nz] = outward(polygon(sides, 1, phase)[i], polygon(sides, 1, phase)[j]);
      face(
        out,
        slot,
        [lift(low[i], y0), lift(low[j], y0), lift(high[j], y1), lift(high[i], y1)],
        [nx * (y1 - y0), r0 - r1, nz * (y1 - y0)],
        color,
      );
    }
  }
}

// ---- Glass roofs --------------------------------------------------------------------------------

/** Curved rafter: steep at the eave, flat at the ridge. Returns [inward, up] steps. */
function rafter(width, rise, steps, bend = 0.56) {
  const chord = Math.hypot(width, rise);
  const [cx, cy] = [width / chord, rise / chord];
  const radius = chord / 2 / Math.sin(bend);
  return Array.from({ length: steps + 1 }, (_, k) => {
    if (k === 0) return [0, 0];
    if (k === steps) return [width, rise];
    const angle = -bend + (2 * bend * k) / steps;
    const along = chord / 2 + radius * Math.sin(angle);
    const out = radius * (Math.cos(angle) - Math.cos(bend));
    return [along * cx - out * cy, along * cy + out * cx];
  });
}

/** Strip that runs up a roof facet at the share `f` of its width. */
function strip(out, [a, b, c, d], toward, f, width, height, color) {
  const mix = (p, q, share) => p.map((v, i) => v + (q[i] - v) * share);
  const u = b.map((v, i) => v - a[i]);
  const v = d.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const sign = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0 ? -1 : 1;
  const size = Math.hypot(...n);
  const raise = (p) => p.map((w, i) => w + (n[i] / size) * sign * height);
  const cut = (p, q) => {
    const length = Math.hypot(...q.map((w, i) => w - p[i]));
    if (length < 0.02) return [p, p];
    const half = width / 2 / length;
    return [mix(p, q, Math.max(0, f - half)), mix(p, q, Math.min(1, f + half))];
  };
  const [p, q] = cut(a, b);
  const [s, t] = cut(d, c);
  face(out, 'frame', [raise(p), raise(q), raise(t), raise(s)], toward, color);
}

/** Glass between rings [ring, y]; ribs stand on the bay lines and on the corners. */
function glassRoof(out, layers, closed, { bay, color, minor = 2 }, detail) {
  const [base] = layers[0];
  for (const [i, j] of edges(base, closed)) {
    const [nx, nz] = outward(base[i], base[j]);
    const toward = [nx, 0.6, nz];
    const length = Math.hypot(base[j][0] - base[i][0], base[j][1] - base[i][1]);
    const bays = Math.max(1, Math.round(length / bay));
    for (let k = 1; k < layers.length; k++) {
      const [low, y0] = layers[k - 1];
      const [high, y1] = layers[k];
      const facet = [lift(low[i], y0), lift(low[j], y0), lift(high[j], y1), lift(high[i], y1)];
      const [a, b, c, d] = facet;
      const pieces = detail.fine ? bays : 1;
      const between = (p, q, share) => p.map((v, m) => v + (q[m] - v) * share);
      for (let s = 0; s < pieces; s++) {
        const shade = 0.98 + (((i * 5 + k * 7 + s * 11) % 8) / 8) * 0.04;
        const [f0, f1] = [s / pieces, (s + 1) / pieces];
        face(
          out,
          'glass',
          [between(a, b, f0), between(a, b, f1), between(d, c, f1), between(d, c, f0)],
          toward,
          color.map((v) => v * shade),
        );
      }
      if (!detail.ribs) continue;
      for (let s = 0; s <= bays; s++) strip(out, facet, toward, s / bays, 0.13, 0.07, white);
      if (!detail.fine) continue;
      for (let s = 0; s < bays; s++)
        for (let m = 1; m <= minor; m++)
          strip(out, facet, toward, (s + m / (minor + 1)) / bays, 0.045, 0.05, white);
    }
  }
}

/** Roof over a ring whose edges all rise along the same rafter. */
function vault(out, ring, closed, eave, width, rise, options, detail) {
  const layers = rafter(width, rise, detail.steps).map(([inward, up]) => [
    offset(ring, -inward, closed),
    eave + up,
  ]);
  glassRoof(out, layers, closed, { color: roofGlass, bay: 2.3, ...options }, detail);
}

// ---- Glass walls --------------------------------------------------------------------------------

/** White band around a ring, `d` meters proud, closed above and below. */
function cornice(out, ring, closed, y0, y1, d, detail) {
  const color = white;
  const rim = offset(ring, detail.coarse ? 0.13 : d, closed);
  for (const [i, j] of edges(ring, closed)) {
    const [nx, nz] = outward(ring[i], ring[j]);
    face(
      out,
      'frame',
      [lift(rim[i], y0), lift(rim[j], y0), lift(rim[j], y1), lift(rim[i], y1)],
      [nx, 0, nz],
      color,
    );
    if (detail.coarse) continue;
    for (const [y, up] of [
      [y0, -1],
      [y1, 1],
    ])
      face(
        out,
        'frame',
        [lift(ring[i], y), lift(ring[j], y), lift(rim[j], y), lift(rim[i], y)],
        [0, up, 0],
        color,
      );
  }
}

/** Band of glass between two heights with posts, a transom and mullions. */
function glazing(out, ring, closed, y0, y1, { bay = 2.3, transom, mullions = 2, color = pane }, detail) {
  for (const [i, j] of edges(ring, closed)) {
    const on = plane(ring[i], ring[j]);
    const { length } = on;
    const flat = detail.far ? paneFar : detail.coarse ? paneCoarse : pane;
    panel(out, 'glass', on, [0, length, y0, y1], 0, color === pane ? flat : color);
    if (detail.far) continue;
    const bays = Math.max(1, Math.round(length / (detail.coarse ? 2 * bay : bay)));
    const width = length / bays;
    for (let s = 0; s <= bays; s++)
      panel(
        out,
        'frame',
        on,
        [Math.max(0, s * width - 0.11), Math.min(length, s * width + 0.11), y0, y1],
        0.1,
        white,
      );
    if (!detail.frames) continue;
    const head = transom ?? y1;
    if (transom) panel(out, 'frame', on, [0, length, head, head + 0.12], 0.05, white);
    for (let s = 0; s < bays; s++)
      for (let m = 1; m <= mullions; m++) {
        const u = (s + m / (mullions + 1)) * width;
        panel(out, 'frame', on, [u - 0.04, u + 0.04, y0, head], 0.05, white);
        if (transom && detail.fine)
          panel(out, 'frame', on, [u - 0.04, u + 0.04, head + 0.12, y1], 0.05, white);
      }
  }
}

/** Limestone base, glass and eave of a house. */
function walls(out, ring, closed, eave, options, detail) {
  const proud = detail.frames ? 0.12 : 0;
  const foot = offset(ring, proud, closed);
  for (const [i, j] of edges(ring, closed)) {
    const [nx, nz] = outward(ring[i], ring[j]);
    face(
      out,
      'stone',
      [lift(foot[i], bottom), lift(foot[j], bottom), lift(foot[j], sill), lift(foot[i], sill)],
      [nx, 0, nz],
      limestone,
    );
    if (proud)
      face(
        out,
        'stone',
        [lift(ring[i], sill), lift(ring[j], sill), lift(foot[j], sill), lift(foot[i], sill)],
        [0, 1, 0],
        limestone,
      );
  }
  glazing(out, ring, closed, sill, eave, options, detail);
  if (!detail.far) cornice(out, ring, closed, eave - 0.18, eave + 0.12, 0.2, detail);
}

/** Vaulted gallery between two points on its axis. */
function gallery(out, a, b, half, eave, ridge, detail) {
  const [nx, nz] = outward(a, b);
  const side = ([x, z], s) => [x + nx * half * s, z + nz * half * s];
  for (const ring of [
    [side(a, 1), side(b, 1)],
    [side(b, -1), side(a, -1)],
  ]) {
    walls(out, ring, false, eave, { transom: eave - 0.62 }, detail);
    vault(out, ring, false, eave, half, ridge - eave, {}, detail);
  }
  if (detail.far) return;
  const lo = [Math.min(a[0], b[0]), Math.min(a[1], b[1])];
  const hi = [Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  const [wx, wz] = [Math.abs(nx) * 0.18, Math.abs(nz) * 0.18];
  box(
    out,
    'frame',
    [lo[0] - wx, ridge - 0.12, lo[1] - wz],
    [hi[0] + wx, ridge + 0.2, hi[1] + wz],
    cream,
  );
}

/** White door leaf with dark glass, standing in the stone base of a wall. */
function door(out, on, u, detail) {
  if (!detail.frames) return;
  const [a, b] = [on.at(u - 0.95, -0.4, -0.1), on.at(u + 0.95, 2.45, 0.24)];
  box(
    out,
    'frame',
    a.map((v, i) => Math.min(v, b[i])),
    a.map((v, i) => Math.max(v, b[i])),
    white,
  );
  for (const s of [-1, 1])
    panel(out, 'glass', on, [u + s * 0.43 - 0.3, u + s * 0.43 + 0.3, 0.75, 2.2], 0.29, pane);
}

// ---- Arches -------------------------------------------------------------------------------------

/** White wall with one round-arched opening; the glass stands behind it. */
function archedWall(out, on, [u0, u1, y0, y1], { at, half, spring, from = y0 }, d, steps) {
  panel(out, 'frame', on, [u0, at - half, y0, y1], d, white);
  panel(out, 'frame', on, [at + half, u1, y0, y1], d, white);
  if (from > y0) panel(out, 'frame', on, [at - half, at + half, y0, from], d, white);
  for (let k = 0; k < steps; k++) {
    const point = (m) => {
      const angle = Math.PI * (1 - m / steps);
      return [at + half * Math.cos(angle), spring + half * Math.sin(angle)];
    };
    const [p, q] = [point(k), point(k + 1)];
    face(
      out,
      'frame',
      [on.at(p[0], p[1], d), on.at(q[0], q[1], d), on.at(q[0], y1, d), on.at(p[0], y1, d)],
      on.normal,
      white,
    );
  }
}

/** Fan light: bars that spread from the middle of the transom. */
function fanlight(out, on, { at, half, spring }, d, bars) {
  for (let k = 1; k <= bars; k++) {
    const angle = (Math.PI * k) / (bars + 1);
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const point = (r, side) => on.at(at + c * r - s * side, spring + s * r + c * side, d);
    face(
      out,
      'frame',
      [point(0.45, -0.035), point(half, -0.035), point(half, 0.035), point(0.45, 0.035)],
      on.normal,
      white,
    );
  }
}

// ---- Palm House ---------------------------------------------------------------------------------

function palmHouse(out, detail) {
  // Twenty bays, one of them in the middle of the lawn side.
  const bays = detail.far ? 10 : 20;
  const phase = Math.PI / 2 - turn / bays / 2;
  const ring = polygon(bays, 14.45, phase);
  const foot = polygon(bays, detail.frames ? 14.75 : 14.45, phase);
  const shell = polygon(bays, 14.57, phase);
  for (const [i, j] of edges(ring, true)) {
    const on = plane(ring[i], ring[j]);
    // The galleries hide the lower walls of the bays at 0 and 180 degrees, the porch three bays.
    const angle = Math.round((((phase + ((i + 0.5) / bays) * turn) % turn) * 360) / turn);
    const hidden = [0, 180, 360].includes(angle) || Math.abs(angle - 90) < 20;
    const top = detail.far ? 6.9 : 7.3;
    if (!hidden || detail.far)
      panel(out, 'glass', on, [0, on.length, sill, top], 0, detail.far ? archFar : pane);
    face(
      out,
      'stone',
      [lift(foot[i], bottom), lift(foot[j], bottom), lift(foot[j], sill), lift(foot[i], sill)],
      on.normal,
      limestone,
    );
    if (detail.far) continue;
    if (detail.frames)
      face(
        out,
        'stone',
        [lift(ring[i], sill), lift(ring[j], sill), lift(foot[j], sill), lift(foot[i], sill)],
        [0, 1, 0],
        limestone,
      );
    const front = plane(shell[i], shell[j]);
    const middle = front.length / 2;
    if (hidden) {
      panel(out, 'frame', front, [0, front.length, sill, 7.3], 0, white);
      continue;
    }
    const arch = { at: middle, half: 1.72, spring: 5.35 };
    archedWall(out, front, [0, front.length, sill, 7.3], arch, 0, detail.frames ? 10 : 6);
    // Fluted pilaster on every corner, drawn as two raised strips.
    panel(out, 'frame', front, [0, 0.22, sill, 7.3], 0.08, cream);
    panel(out, 'frame', front, [front.length - 0.22, front.length, sill, 7.3], 0.08, cream);
    if (!detail.frames) continue;
    const at = on.length / 2;
    for (const [y0, y1] of [
      [5.2, 5.38],
      [4.35, 4.47],
    ])
      panel(out, 'frame', on, [at - 1.8, at + 1.8, y0, y1], 0.06, white);
    panel(out, 'frame', on, [at - 0.09, at + 0.09, sill, 4.35], 0.06, white);
    if (!detail.fine) continue;
    for (const u of [-1.29, -0.86, -0.43, 0, 0.43, 0.86, 1.29])
      panel(out, 'frame', on, [at + u - 0.03, at + u + 0.03, 4.47, 5.2], 0.06, white);
    fanlight(out, on, { at, half: 1.75, spring: 5.38 }, 0.06, 7);
  }
  turned(
    out,
    'frame',
    detail.far
      ? [
          [14.45, 6.9],
          [14.6, 8.9],
        ]
      : detail.coarse
        ? [
            [14.4, 7.3],
            [14.72, 7.3],
            [15.02, 8.85],
            [14.2, 8.95],
          ]
        : [
          [14.4, 7.3],
          [14.72, 7.3],
          [14.72, 8.3],
          [15.02, 8.45],
          [15.02, 8.85],
          [14.2, 8.95],
        ],
    bays,
    phase,
    [0, 0],
    white,
  );

  const dome = detail.far
    ? [
        [14.6, 8.9],
        [12.3, 12.9],
        [6.5, 17.4],
      ]
    : detail.coarse
      ? [
          [14.2, 8.9],
          [12.6, 12.5],
          [10, 15.15],
          [6.55, 17.4],
        ]
      : [
        [14.2, 8.9],
        [13.5, 11.1],
        [12.25, 12.9],
        [10.6, 14.6],
        [8.65, 16.2],
        [6.55, 17.4],
      ];
  const lofted = (steps, options) =>
    glassRoof(
      out,
      steps.map(([r, y]) => [polygon(bays, r, phase), y]),
      true,
      { bay: 9, minor: 4, color: domeGlass, ...options },
      detail,
    );
  lofted(dome);

  // Upper drum, its bracketed cornice and the small dome.
  const drum = polygon(bays, 6.45, phase);
  glazing(out, drum, true, 17.4, 19.3, { bay: 3, transom: 18.75, mullions: 1, color: skyGlass }, detail);
  turned(
    out,
    'frame',
    detail.far
      ? [
          [6.45, 19.3],
          [6.9, 19.95],
        ]
      : detail.coarse
        ? [
            [6.4, 19.3],
            [7.1, 19.9],
            [6.6, 20],
          ]
        : [
          [6.4, 19.3],
          [6.7, 19.3],
          [7.1, 19.65],
          [7.1, 19.95],
          [6.6, 20],
        ],
    bays,
    phase,
    [0, 0],
    white,
  );
  lofted(
    !detail.frames
      ? [
          [detail.far ? 6.9 : 6.7, 19.95],
          [5, 22.6],
          [1.1, 24.4],
        ]
      : [
          [6.7, 19.95],
          [6.2, 21.3],
          [5, 22.6],
          [3.3, 23.7],
          [1.3, 24.4],
        ],
  );
  if (detail.fine)
    for (const [i, j] of edges(drum, true)) {
      // Cresting on the cornice.
      const on = plane(...[i, j].map((m) => polygon(bays, 7, phase)[m]));
      for (const u of [0.35, 1.1, 1.85])
        panel(out, 'frame', on, [u - 0.09, u + 0.09, 19.94, 20.35], 0, cream);
    }

  const sides = detail.far ? 4 : 8;
  turned(
    out,
    'frame',
    [
      [1.35, 24.3],
      [1.35, 24.6],
      [0.95, 24.6],
      [0.95, 25.9],
      [1.25, 25.9],
      [1.25, 26.1],
      [0.75, 26.6],
      [0.12, 26.95],
      [0.12, 27.2],
      [0.001, 27.43],
    ].filter((_, k) => detail.frames || [1, 5, 7, 9].includes(k)),
    sides,
    0,
    [0, 0],
    white,
  );
  if (detail.far) return;
  for (const [i, j] of edges(polygon(sides, 0.95), true)) {
    const on = plane(...[i, j].map((m) => polygon(sides, 0.95)[m]));
    panel(out, 'glass', on, [0.17, on.length - 0.17, 24.8, 25.7], 0.04, pane);
  }
}

/** Classical entrance on the lawn side. */
function entrance(out, detail) {
  const front = 15.6;
  const flank = 15;
  if (detail.far) {
    box(out, 'stone', [-6.6, bottom, 12], [6.6, sill, flank], limestone);
    box(out, 'frame', [-6.6, sill, 12], [6.6, 9.3, flank], white);
    box(out, 'frame', [-2.75, bottom, flank], [2.75, 9.6, front], white);
    const on = plane([2.75, front], [-2.75, front]);
    panel(out, 'glass', on, [1.3, 4.2, 0.1, 6], 0.06, pane);
    for (const s of [-1, 1]) {
      const beside = plane([s * 4.2 + 1.4, flank], [s * 4.2 - 1.4, flank]);
      panel(out, 'glass', beside, [0, 2.8, sill, 5.9], 0.06, pane);
    }
    return;
  }
  const steps = detail.frames ? 10 : 6;
  for (const s of [-1, 1]) {
    // Side bay with its arched window, and the return wall towards the rotunda.
    const inner = s * 2.75;
    const outer = s * 6.6;
    const on =
      s > 0 ? plane([outer, flank], [inner, flank]) : plane([inner, flank], [outer, flank]);
    const middle = s > 0 ? 6.6 - 4.2 : 4.2 - 2.75;
    const arch = { at: middle, half: 1.35, spring: 4.95 };
    panel(out, 'stone', on, [0, 3.85, bottom, sill], 0.12, limestone);
    face(
      out,
      'stone',
      [on.at(0, sill, 0), on.at(3.85, sill, 0), on.at(3.85, sill, 0.12), on.at(0, sill, 0.12)],
      [0, 1, 0],
      limestone,
    );
    panel(out, 'glass', on, [0, 3.85, sill, 6.6], -0.2, pane);
    archedWall(out, on, [0, 3.85, sill, 6.6], arch, 0, steps);
    const pier = s > 0 ? [0.12, 1.02] : [2.83, 3.73];
    panel(out, 'frame', on, [...pier, sill, 6.6], 0.14, cream);
    if (detail.frames) {
      for (const [y0, y1] of [
        [4.78, 4.98],
        [4.05, 4.17],
      ])
        panel(out, 'frame', on, [middle - 1.5, middle + 1.5, y0, y1], -0.14, white);
      panel(out, 'frame', on, [middle - 0.1, middle + 0.1, sill, 4.05], -0.14, white);
      if (detail.fine) fanlight(out, on, { at: middle, half: 1.45, spring: 4.98 }, -0.14, 7);
    }
    const back =
      s > 0 ? plane([outer, 12.4], [outer, flank]) : plane([outer, flank], [outer, 12.4]);
    panel(out, 'stone', back, [s > 0 ? 0 : -0.12, s > 0 ? 2.72 : 2.6, bottom, sill], 0.12, limestone);
    panel(out, 'frame', back, [0, 2.6, sill, 6.6], 0, white);
    // Return of the center bay.
    const jamb =
      s > 0 ? plane([inner, flank], [inner, front]) : plane([inner, front], [inner, flank]);
    panel(out, 'frame', jamb, [0, 0.6, bottom, 6.6], 0, white);
  }

  // Center bay: arched door between two pilasters.
  const on = plane([2.75, front], [-2.75, front]);
  const arch = { at: 2.75, half: 1.5, spring: 4.95 };
  panel(out, 'glass', on, [0.4, 5.1, bottom, 6.6], -0.32, pane);
  archedWall(out, on, [0, 5.5, bottom, 6.6], arch, 0, steps);
  for (const u of [0.1, 4.45]) panel(out, 'frame', on, [u, u + 0.95, sill, 6.6], 0.14, cream);
  for (const x of [-2.87, 1.62])
    box(out, 'stone', [x, bottom, flank - 0.05], [x + 1.25, sill, front + 0.24], limestone);
  for (const [y0, y1] of [
    [4.72, 4.98],
    [3.35, 3.6],
  ])
    panel(out, 'frame', on, [1.1, 4.4, y0, y1], -0.24, white);
  if (detail.frames) {
    panel(out, 'frame', on, [1.1, 4.4, bottom, 0.95], -0.24, white);
    for (const u of [1.25, 1.98, 2.75, 3.52, 4.25])
      panel(out, 'frame', on, [u - 0.13, u + 0.13, 0.95, 3.35], -0.24, white);
    if (detail.fine) fanlight(out, on, { at: 2.75, half: 1.6, spring: 4.98 }, -0.24, 9);
  }
  box(out, 'stone', [-2.3, bottom, front - 0.4], [2.3, 0.12, front + 0.75], limestone);

  // Entablature, balustrade and the shell-shaped crest.
  const depth = (z) => [
    [-6.75, 12.4, 6.75, flank + z],
    [-2.95, flank + z, 2.95, front + z],
  ];
  for (const [y0, y1, z] of [
    [6.6, 7.7, 0.2],
    [7.7, 8.25, 0.45],
  ])
    for (const [x0, z0, x1, z1] of depth(z))
      box(
        out,
        'frame',
        [x0 - (z - 0.2), y0, z0],
        [x1 + (z - 0.2), y1, z1],
        y0 > 7 ? cream : white,
      );
  const rail = (x0, x1, z) => {
    box(out, 'frame', [x0, 8.25, z - 0.3], [x1, 8.45, z], white);
    box(out, 'frame', [x0, 9.15, z - 0.3], [x1, 9.35, z], white);
    if (!detail.frames) {
      box(out, 'frame', [x0, 8.45, z - 0.2], [x1, 9.15, z - 0.1], cream);
      return;
    }
    const count = Math.round((x1 - x0) / (detail.fine ? 0.34 : 0.6));
    for (let k = 0; k < count; k++) {
      const x = x0 + ((k + 0.5) / count) * (x1 - x0);
      box(out, 'frame', [x - 0.08, 8.45, z - 0.23], [x + 0.08, 9.15, z - 0.07], cream);
    }
  };
  rail(-5.5, -2.9, flank + 0.2);
  rail(2.9, 5.5, flank + 0.2);
  box(out, 'frame', [-1.95, 8.25, front - 0.25], [1.95, 9.35, front + 0.05], white);
  for (const [x, z] of [
    [-6.05, flank + 0.25],
    [6.05, flank + 0.25],
    [-2.42, front + 0.2],
    [2.42, front + 0.2],
  ]) {
    box(out, 'frame', [x - 0.46, 8.25, z - 0.9], [x + 0.46, 9.5, z], white);
    if (detail.frames)
      box(out, 'frame', [x - 0.24, 9.5, z - 0.68], [x + 0.24, 9.95, z - 0.22], cream);
  }
  const crest = [
    [-1.5, 9.35],
    [-0.75, 9.8],
    [0, 10.3],
    [0.75, 9.8],
    [1.5, 9.35],
  ];
  for (let k = 1; k < crest.length; k++) {
    const [[x0, y0], [x1, y1]] = [crest[k - 1], crest[k]];
    for (const [z, side] of [
      [front + 0.05, 1],
      [front - 0.25, -1],
    ])
      face(
        out,
        'frame',
        [
          [x0, 9.35, z],
          [x1, 9.35, z],
          [x1, y1, z],
          [x0, y0, z],
        ],
        [0, 0, side],
        white,
      );
    face(
      out,
      'frame',
      [
        [x0, y0, front - 0.25],
        [x0, y0, front + 0.05],
        [x1, y1, front + 0.05],
        [x1, y1, front - 0.25],
      ],
      [y0 - y1, 1, 0],
      white,
    );
  }
}

// ---- Pavilions ----------------------------------------------------------------------------------

/** Classical vestibule: `base` on the glass wall, `out` its direction, sizes in meters. */
function vestibule(out, [bx, bz], [dx, dz], width, depth, height, detail) {
  const point = (u, y, w) => [bx + dz * u + dx * w, y, bz - dx * u + dz * w];
  const block = (slot, [u0, y0, w0], [u1, y1, w1], color) => {
    const [a, b] = [point(u0, y0, w0), point(u1, y1, w1)];
    box(
      out,
      slot,
      a.map((v, i) => Math.min(v, b[i])),
      a.map((v, i) => Math.max(v, b[i])),
      color,
    );
  };
  const half = width / 2;
  const cap = height + 0.55;
  const ridge = cap + half * 0.95;
  if (detail.far) {
    if (half < 2) return;
    block('frame', [-half, bottom, -0.4], [half, cap, depth], white);
  } else {
    block('stone', [-half, bottom, -0.4], [half, sill, depth], limestone);
    block('frame', [-half + 0.1, sill, -0.4], [half - 0.1, height, depth - 0.1], white);
    block('frame', [-half - 0.12, height, -0.4], [half + 0.12, cap, depth + 0.12], cream);
  }
  // Glass gable roof that runs back into the curved roof behind it.
  const gable = depth - 0.35;
  for (const s of [-1, 1])
    face(
      out,
      'glass',
      [
        point(s * half, cap, -2.6),
        point(s * half, cap, gable),
        point(0, ridge, gable),
        point(0, ridge, -2.6),
      ],
      [dz * s, 1, -dx * s],
      roofGlass,
    );
  face(
    out,
    'frame',
    [point(-half, cap, gable), point(half, cap, gable), point(0, ridge, gable)],
    [dx, 0, dz],
    white,
  );
  if (detail.far) return;
  const [p, q] = [point(half, 0, depth - 0.1), point(-half, 0, depth - 0.1)];
  const on = plane([p[0], p[2]], [q[0], q[2]]);
  if (detail.frames) block('frame', [-0.95, -0.4, depth - 0.3], [0.95, 3, depth + 0.08], white);
  panel(out, 'glass', on, [half - 0.72, half + 0.72, 0.35, 2.75], 0.24, pane);
  for (const s of [-1, 1]) {
    // Corner turret with a low dome.
    if (detail.coarse && half < 2) continue;
    const u = s * (half - 0.32);
    block('frame', [u - 0.45, cap, depth - 0.78], [u + 0.45, cap + 1.15, depth + 0.12], white);
    if (detail.coarse) continue;
    const [cx, , cz] = point(u, 0, depth - 0.33);
    turned(
      out,
      'frame',
      [
        [0.78, cap + 1.15],
        [0.5, cap + 1.45],
        [0.001, cap + 1.6],
      ],
      4,
      Math.PI / 4,
      [cx, cz],
      cream,
    );
    const back = plane(
      ...(s > 0
        ? [point(half - 0.1, 0, 0), point(half - 0.1, 0, depth)]
        : [point(-half + 0.1, 0, depth), point(-half + 0.1, 0, 0)]
      ).map(([x, , z]) => [x, z]),
    );
    panel(out, 'glass', back, [depth * 0.25, depth * 0.75, 1.7, height - 0.5], 0.05, pane);
    if (half > 1.8)
      panel(out, 'glass', on, [half + s * 1.7 - 0.35, half + s * 1.7 + 0.35, 1.7, 3], 0.05, pane);
  }
}

/** Large cross-shaped pavilion with a clerestory. */
function largePavilion(out, center, detail) {
  const ring = cross(center, 12.6, 7.5);
  walls(out, ring, true, 4.9, { bay: 2.5, transom: 4.1 }, detail);
  vault(out, ring, true, 4.9, 4.4, 5.2, { bay: 2.5 }, detail);
  const upper = cross(center, 8.2, 3.1);
  glazing(out, upper, true, 10.1, 11.6, { bay: 2.1, mullions: 2, color: skyGlass }, detail);
  if (!detail.far) {
    cornice(out, upper, true, 11.45, 11.7, 0.18, detail);
    if (detail.frames) cornice(out, upper, true, 10.05, 10.25, 0.16, detail);
  }
  const lid = detail.far ? { ...detail, steps: 1 } : detail;
  vault(out, upper, true, 11.6, 3.1, 2.4, { bay: 2.1 }, lid);
}

/** Small pavilion: a square with cut corners below an eight-sided lantern. */
function smallPavilion(out, [cx, cz], detail) {
  const [half, flat] = [7.55, 5.65];
  const ring = [
    [half, -flat],
    [half, flat],
    [flat, half],
    [-flat, half],
    [-half, flat],
    [-half, -flat],
    [-flat, -half],
    [flat, -half],
  ].map(([x, z]) => [cx + x, cz + z]);
  const eave = 3.8;
  walls(out, ring, true, eave, { bay: 2.3, transom: 3.15 }, detail);
  const eight = (radius) => polygon(8, radius, -Math.PI / 8, [cx, cz]);
  const neck = eight(3.4);
  glassRoof(
    out,
    rafter(4.4, 3.9, detail.steps).map(([inward, up]) => [
      ring.map((p, i) => p.map((v, k) => v + ((neck[i][k] - v) * inward) / 4.4)),
      eave + up,
    ]),
    true,
    { bay: 2.3, color: roofGlass },
    detail,
  );
  glazing(out, neck, true, 7.7, 8.5, { bay: 1.3, mullions: 0, color: skyGlass }, detail);
  if (!detail.far) cornice(out, neck, true, 8.4, 8.62, 0.2, detail);
  const cap = detail.far
    ? [
        [3.4, 8.5],
        [0.6, 10.7],
      ]
    : [
        [3.4, 8.5],
        [3.05, 9.4],
        [2.15, 10.15],
        [0.3, 10.7],
      ];
  glassRoof(
    out,
    cap.map(([r, y]) => [eight(r), y]),
    true,
    { bay: 5, color: roofGlass },
    detail,
  );
  if (detail.far) return;
  turned(
    out,
    'frame',
    [
      [0.45, 10.6],
      [0.45, 10.9],
      [0.18, 11.05],
      [0.001, 11.5],
    ],
    6,
    0,
    [cx, cz],
    white,
  );
}

/** Return gallery: straight vault that ends in a five-sided apse. */
function returnGallery(out, m, detail) {
  const [half, eave, ridge] = [5.6, 3, 7.92];
  const [start, end, axis] = [60.6, 30.4, -43.72];
  const x = (value) => (m > 0 ? value : -0.2 - value);
  const apse = Array.from({ length: 6 }, (_, k) => {
    const angle = Math.PI / 2 + Math.PI / 12 + (k * Math.PI) / 6;
    const radius = half / Math.cos(Math.PI / 12);
    return [x(end + radius * Math.cos(angle)), axis + radius * Math.sin(angle)];
  });
  const ring = [[x(start), axis + half], ...apse, [x(start), axis - half]];
  if (m < 0) ring.reverse();
  walls(out, ring, false, eave, { transom: eave - 0.6 }, detail);
  vault(out, ring, false, eave, half, ridge - eave, {}, detail);
  if (detail.far) return;
  const [a, b] = [x(start), x(end)];
  box(
    out,
    'frame',
    [Math.min(a, b), ridge - 0.12, axis - 0.18],
    [Math.max(a, b), ridge + 0.2, axis + 0.18],
    cream,
  );
  const court = m > 0 ? plane([x(56), axis + half], [x(31), axis + half]) : plane([x(31), axis + half], [x(56), axis + half]);
  door(out, court, m > 0 ? 22 : 3, detail);
}

/** Flat service rooms on the northeast side. */
function serviceWing(out, detail) {
  for (const [x0, z0, x1, z1, top] of [
    [67.4, -33.4, 78.8, -15.8, 3.2],
    [78.8, -34.4, 85, -15.1, 3.5],
  ]) {
    if (detail.far) {
      box(out, 'frame', [x0, bottom, z0], [x1, top, z1], cream);
      continue;
    }
    box(out, 'stone', [x0, bottom, z0], [x1, 0.6, z1], limestone);
    box(out, 'frame', [x0 + 0.08, 0.6, z0 + 0.08], [x1 - 0.08, top - 0.25, z1 - 0.08], cream);
    box(out, 'stone', [x0, top - 0.25, z0], [x1, top, z1], roofGray);
  }
  if (detail.far) return;
  const on = plane([85 - 0.08, -34.4], [85 - 0.08, -15.1]);
  for (const u of [2.5, 6.1, 9.7, 13.3, 16.9])
    panel(out, 'glass', on, [u - 0.75, u + 0.75, 1.3, 2.6], 0.05, pane);
}

function build(out, detail) {
  palmHouse(out, detail);
  entrance(out, detail);
  for (const m of [1, -1]) {
    const x = (value) => (m > 0 ? value : -0.2 - value);
    const axis = -0.18;
    gallery(out, [x(13), axis], [x(53.2), axis], 4.37, 3.66, 7.92, detail);
    gallery(out, [x(63.42), -10.8], [x(63.42), -38], 4.17, 2.7, 6.2, detail);
    largePavilion(out, [x(63.75), -0.2], detail);
    smallPavilion(out, [x(63.5), -43.7], detail);
    returnGallery(out, m, detail);
    vestibule(out, [x(63.75), 12.4], [0, 1], 5, 2.5, 4.3, detail);
    vestibule(out, [x(76.35), -0.2], [m, 0], 5, 2.55, 4.3, detail);
    vestibule(out, [x(63.5), -51.25], [0, -1], 2.6, 1.9, 3, detail);
    vestibule(out, [x(71.05), -43.75], [m, 0], 2.7, 1.9, 3, detail);
    // Door from the pool court into the cross gallery.
    const court =
      m > 0
        ? plane([x(63.42) - 4.17, -12], [x(63.42) - 4.17, -36])
        : plane([x(63.42) + 4.17, -36], [x(63.42) + 4.17, -12]);
    door(out, court, 12, detail);
  }
  serviceWing(out, detail);
}

export const buildSkyline = (out) => build(out, { far: true, steps: 2 });
export const buildDistrict = (out) => build(out, { coarse: true, steps: 3 });
export const buildStreet = (out) => build(out, { ribs: true, frames: true, steps: 4 });
export const buildMaster = (out) => build(out, { ribs: true, frames: true, fine: true, steps: 5 });
