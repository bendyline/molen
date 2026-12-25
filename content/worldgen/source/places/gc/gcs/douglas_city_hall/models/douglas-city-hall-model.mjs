/** The 2013 exterior of Douglas City Hall, on Ridgeway Street in the Isle of Man. */
import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const read = (name) => JSON.parse(readFileSync(new URL(`../${name}.json`, import.meta.url)));
const plan = read('plan-controls');
const frame = read('map-frame');
const terrain = read('terrain-grid');
const ring = frame.geometry.polygons[0];
const eaves = plan.wallEaves;
const front = (ring[7][1] + ring[8][1]) / 2;
const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.93, metallic: 0 },
  // Smooth dressed stone: the plain grain, since the weathered limestone is too blotchy for it.
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.89, metallic: 0 },
  cap: { slot: 'roof', graph: 'metal_painted', roughness: 0.66, metallic: 0.22 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.88, metallic: 0 },
  detail: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.62, metallic: 0.1 },
};
const colors = Object.fromEntries(
  Object.entries({
    rubble: '5b544c',
    warmRubble: '5f564d',
    mortar: '443f3a',
    stoneBrown: '5e564d',
    stoneGray: '57534e',
    stoneWarm: '675c50',
    stoneDark: '4d4742',
    stonePale: '6c655b',
    base: '55524d',
    shadow: '575650',
    trim: 'bdb29d',
    pale: 'c8bda8',
    darkTrim: 'a0957f',
    tile: '80534a',
    tileRidge: '6c463d',
    brick: '98574a',
    metal: 'a9b7c2',
    metalShade: '8d9ba7',
    pane: '4b5254',
    mullion: 'bcb19c',
    lead: '636766',
    wood: '695249',
    clock: '23262a',
    gold: 'c8ab69',
    white: 'e3e4df',
    black: '26282a',
  }).map(([name, value]) => [name, rgb(value)]),
);
const lerp = (a, b, f) => a + (b - a) * f;
const rect = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

function grade(x, z) {
  const u = (x - terrain.origin[0]) / terrain.stepMeters,
    v = (z - terrain.origin[1]) / terrain.stepMeters;
  const i = Math.floor(u),
    j = Math.floor(v),
    h = terrain.heightsMeters;
  return (
    lerp(lerp(h[j][i], h[j][i + 1], u - i), lerp(h[j + 1][i], h[j + 1][i + 1], u - i), v - j) -
    terrain.modelDatumElevationMeters
  );
}

function wallSection(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const ux = dx / length,
    uz = dz / length,
    normal = [-uz, 0, ux];
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2;
  return {
    length,
    normal,
    p: (u, y, d = 0) => [x + u * ux + d * normal[0], y, z + u * uz + d * normal[2]],
  };
}

function direct(out, slot, points, normal, tint) {
  const n = normalFor(...points);
  const p = n.reduce((dot, v, i) => dot + v * normal[i], 0) > 0 ? points : points.toReversed();
  if (p.length === 4) face(out, slot, p, tint);
  else triangle(out, slot, p, tint);
}

function planar(out, s, slot, outer, tint, d = 0, holes = []) {
  const points = [...outer],
    starts = [];
  for (const hole of holes) {
    starts.push(points.length);
    points.push(...hole);
  }
  const mesh = earcut(points.flat(), starts);
  for (let i = 0; i < mesh.length; i += 3)
    direct(
      out,
      slot,
      mesh.slice(i, i + 3).map((j) => s.p(...points[j], d)),
      s.normal,
      tint,
    );
}

/** Level being built: the far levels leave out the edges of shallow mouldings. */
let level = 3;

function band(out, s, slot, x0, y0, x1, y1, d0, d1, tint) {
  const corners = rect(x0, y0, x1, y1);
  direct(
    out,
    slot,
    corners.map((p) => s.p(...p, d1)),
    s.normal,
    tint,
  );
  if (level < 2 && d1 - d0 < (level ? 0.21 : 0.42)) return;
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4];
    face(out, slot, [s.p(...a, d0), s.p(...b, d0), s.p(...b, d1), s.p(...a, d1)], tint);
  }
}

function round(x, y, r, steps) {
  return Array.from({ length: steps }, (_, i) => [
    x + r * Math.cos((i * Math.PI * 2) / steps),
    y + r * Math.sin((i * Math.PI * 2) / steps),
  ]);
}

function ringFace(out, s, slot, x, y, inner, outer, d, tint, steps) {
  const a = round(x, y, inner, steps),
    b = round(x, y, outer, steps);
  for (let i = 0; i < steps; i++) {
    const j = (i + 1) % steps;
    direct(
      out,
      slot,
      [a[i], b[i], b[j], a[j]].map((p) => s.p(...p, d)),
      s.normal,
      tint,
    );
  }
}

function reveal(out, s, outline, depth) {
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    face(out, 'trim', [s.p(...a), s.p(...b), s.p(...b, depth), s.p(...a, depth)], colors.darkTrim);
  }
}

function opening(out, s, w, lod) {
  const { x, width, low, high, door } = w,
    a = x - width / 2,
    b = x + width / 2,
    surround = w.surround ?? (w.large ? 0.32 : 0.2),
    frame = w.white ? colors.white : colors.mullion,
    bar = w.white ? 'detail' : 'trim',
    transom = lerp(low, high, w.large ? 0.6 : 0.52);
  const aperture = rect(a, low, b, high);
  if (lod < 2) {
    planar(
      out,
      s,
      'trim',
      rect(a - surround, low - surround, b + surround, high + surround),
      colors.pale,
      0.027,
    );
    planar(out, s, door ? 'door' : 'detail', aperture, door ? colors.wood : colors.pane, 0.031);
    if (lod === 1 && !door) {
      planar(out, s, bar, rect(x - 0.055, low, x + 0.055, high), frame, 0.04);
      const y = transom;
      planar(out, s, bar, rect(a, y - 0.04, b, y + 0.04), frame, 0.041);
    }
    return;
  }
  const depth = -0.17;
  reveal(out, s, aperture, depth - 0.003);
  planar(
    out,
    s,
    door ? 'door' : 'detail',
    aperture,
    door ? colors.wood : colors.pane,
    depth - 0.003,
  );
  band(out, s, 'trim', a - surround, low, a, high, 0, 0.045, colors.pale);
  band(out, s, 'trim', b, low, b + surround, high, 0, 0.045, colors.pale);
  band(out, s, 'trim', a - surround, high, b + surround, high + surround, 0, 0.08, colors.pale);
  band(out, s, 'trim', a - surround, low - surround, b + surround, low, 0, 0.13, colors.trim);
  const cols = door ? 2 : (w.cols ?? 2);
  for (let i = 1; i < cols; i++) {
    const u = a + (i * width) / cols,
      half = w.white ? 0.032 : w.large && i === Math.floor(cols / 2) ? 0.194 : 0.049;
    band(out, s, bar, u - half, low, u + half, high, depth, 0.022, frame);
  }
  if (!door) {
    const y = transom;
    const rail = w.large ? 0.104 : 0.062;
    band(out, s, bar, a, y - rail, b, y + rail, depth, 0.022, frame);
    if (w.white)
      for (const [x0, y0, x1, y1] of [
        [a, low, a + 0.07, high],
        [b - 0.07, low, b, high],
        [a, low, b, low + 0.08],
        [a, high - 0.07, b, high],
      ])
        planar(out, s, bar, rect(x0, y0, x1, y1), frame, -0.02);
    if (lod === 3 && w.large) {
      for (let i = 0; i < cols * 3; i++) {
        if (i % 3 === 0) continue;
        const u = a + (i * width) / (cols * 3);
        planar(out, s, 'detail', rect(u - 0.01, low, u + 0.01, high), colors.lead, depth + 0.009);
      }
      for (let y = low + 0.45; y < high - 0.1; y += 0.45)
        planar(out, s, 'detail', rect(a, y - 0.01, b, y + 0.01), colors.lead, depth + 0.013);
    }
  } else if (lod >= 2) {
    band(out, s, 'trim', a, high - 0.68, b, high - 0.58, depth, 0.018, colors.mullion);
    planar(
      out,
      s,
      'detail',
      rect(a + 0.07, high - 0.58, b - 0.07, high - 0.03),
      colors.pane,
      depth + 0.014,
    );
  }
}

const stoneTints = [
  colors.stoneBrown,
  colors.stoneGray,
  colors.stoneBrown,
  colors.stoneDark,
  colors.stoneWarm,
  colors.stoneGray,
  colors.stoneBrown,
  colors.stoneDark,
  colors.stonePale,
];

/** Thin coursed rubble between the limits [from, to, from, to ...] that `limitsAt` gives a course. */
function stones(out, s, lod, low, high, order, limitsAt, lift = 0) {
  const scale = lod === 3 ? 0.58 : 1;
  const courses = [0.39, 0.48, 0.42, 0.52, 0.44];
  for (let row = 0, y = high; y > low + 0.075; row++) {
    const bottom = Math.max(low, y - scale * courses[(row + order) % courses.length]);
    const limits = limitsAt(bottom, y);
    for (let span = 0; span < limits.length; span += 2) {
      let x = limits[span] + 0.012;
      const end = limits[span + 1] - 0.012;
      for (let index = 0; x < end - 0.09; index++) {
        const seed = row * 13 + index * 17 + span * 7 + order * 23;
        const right = Math.min(
          end,
          x + scale * ((index === 0 && row % 2 ? 0.31 : 0.6) + (seed % 7) * 0.11),
        );
        const relief = lift + 0.011 + (seed % 5) * 0.004;
        const points = [
          [x, bottom + 0.012],
          [right, bottom + 0.012],
          [right - (seed % 3) * 0.008, y - 0.01],
          [x + (seed % 2) * 0.01, y - 0.012],
        ];
        direct(
          out,
          'wall',
          points.map((p) => s.p(...p, relief)),
          s.normal,
          stoneTints[(seed * 5 + row + Math.floor(seed / 7)) % stoneTints.length],
        );
        x = right + 0.018;
      }
    }
    y = bottom;
  }
}

/** Long and short blocks of pale stone up a corner or a window jamb; `side` is where the wall lies. */
function quoins(out, s, lod, u, side, low, high, long = 0.62, short = 0.36) {
  const strip = (reach, y0, y1, tint) => {
    const [a, b] = side > 0 ? [u, u + reach] : [u - reach, u];
    if (lod === 3) band(out, s, 'trim', a, y0, b, y1, 0, 0.042, tint);
    else planar(out, s, 'trim', rect(a, y0, b, y1), tint, 0.036);
  };
  if (lod < 2) {
    strip((long + short) / 2, low, high, colors.trim);
    return;
  }
  const n = Math.max(2, Math.round((high - low) / (lod === 3 ? 0.36 : 0.52)));
  for (let i = 0; i < n; i++)
    strip(
      i % 2 ? short : long,
      lerp(low, high, i / n),
      lerp(low, high, (i + 1) / n),
      i % 3 === 1 ? colors.pale : colors.trim,
    );
}

/** Plain wall over any outline: rubble in courses, kept clear of the openings and of the `blocks`. */
function wallFace(out, s, lod, { outline, windows = [], blocks = [], from, tint = colors.rubble, order = 0 }) {
  const holes =
    lod < 2 ? [] : windows.map((w) => rect(w.x - w.width / 2, w.low, w.x + w.width / 2, w.high));
  planar(out, s, 'wall', outline, lod < 2 ? tint : colors.mortar, 0, holes);
  for (const w of windows) opening(out, s, w, lod);
  if (lod < 2) return;
  const used = [
    ...windows.map((w) => [w.x - w.width / 2 - 0.19, w.low - 0.19, w.x + w.width / 2 + 0.19, w.high + 0.19]),
    ...blocks,
  ];
  const across = (y) => {
    const at = [];
    for (let i = 0; i < outline.length; i++) {
      const [a, b] = [outline[i], outline[(i + 1) % outline.length]];
      if (a[1] < y !== b[1] < y) at.push(lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])));
    }
    return at.length ? [Math.min(...at), Math.max(...at)] : null;
  };
  const top = Math.max(...outline.map((p) => p[1]));
  stones(out, s, lod, from, top, order, (bottom, y) => {
    const [a, b] = [across(bottom + 0.01), across(y - 0.02)];
    if (!a || !b) return [];
    let free = [[Math.max(a[0], b[0]) + 0.02, Math.min(a[1], b[1]) - 0.02]];
    for (const [x0, y0, x1, y1] of used)
      if (y > y0 + 0.02 && bottom < y1 - 0.02)
        free = free.flatMap(([l, r]) =>
          x1 <= l || x0 >= r
            ? [[l, r]]
            : [
                [l, x0],
                [x1, r],
              ],
        );
    return free.filter(([l, r]) => r - l > 0.12).flat();
  });
}

/** A block standing on a wall face, closed on all six sides. */
function blockOn(out, s, slot, x0, y0, x1, y1, d0, d1, tint) {
  band(out, s, slot, x0, y0, x1, y1, d0, d1, tint);
  direct(
    out,
    slot,
    rect(x0, y0, x1, y1).map((p) => s.p(...p, d0)),
    s.normal.map((v) => -v),
    tint,
  );
}

/** Edges and back of a gable that rises free above the roof. `path` runs along its top. */
function gableBack(out, s, path, thick, edge, tint, closing) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    face(out, 'trim', [s.p(...a, 0.06), s.p(...b, 0.06), s.p(...b, -thick), s.p(...a, -thick)], edge);
  }
  const mesh = earcut([...path, ...closing].flat()),
    all = [...path, ...closing];
  for (let i = 0; i < mesh.length; i += 3)
    direct(
      out,
      'wall',
      mesh.slice(i, i + 3).map((j) => s.p(...all[j], -thick)),
      s.normal.map((v) => -v),
      tint,
    );
}

/** Coping stones along the top of a gable. */
function coping(out, s, path, width, high, tint) {
  if (level === 0) return;
  for (let i = 1; i < path.length; i++)
    beam(out, 'trim', s.p(...path[i - 1], -0.12), s.p(...path[i], -0.12), width, high, tint);
}

/** Pale strips over and under a window, so that each bay reads as one tall stone panel. */
function windowPanel(out, s, w, y0, y1, lod) {
  const [a, b] = [w.x - w.width / 2 - 0.2, w.x + w.width / 2 + 0.2];
  if (lod === 0) return;
  for (const [low, high] of [
    [y0, w.low - 0.2],
    [w.high + 0.2, y1],
  ])
    if (high - low > 0.05) {
      if (lod === 1) planar(out, s, 'trim', rect(a, low, b, high), colors.trim, 0.028);
      else band(out, s, 'trim', a, low, b, high, 0, 0.044, colors.trim);
    }
}

const course = { low: 5.2, high: 5.45 };
const upper = { low: 6.02, high: 7.98 };
const lower = { low: 2.85, high: 4.6 };
const frieze = eaves - 0.72;
const parapet = eaves + 0.5;

/** Dentilled cornice between x0 and x1. */
function cornice(out, s, x0, x1, lod, d = 0) {
  band(out, s, 'trim', x0, frieze, x1, eaves - 0.46, d, d + 0.06, colors.trim);
  band(out, s, 'trim', x0, eaves - 0.3, x1, eaves, d - 0.04, d + 0.36, colors.pale);
  if (lod === 0) return;
  const step = lod === 1 ? 1 : 0.46,
    n = Math.max(1, Math.floor((x1 - x0) / step));
  for (let i = 0; i < n; i++) {
    const u = lerp(x0, x1, (i + 0.5) / n);
    band(out, s, 'trim', u - 0.1, eaves - 0.5, u + 0.1, eaves - 0.28, d, d + 0.25, colors.darkTrim);
  }
}

/** Foot of a wall: a dark plinth that follows the ground, with a pale moulding on it. */
function plinth(out, s, x0, x1, lod, d = 0) {
  const at = (x) => {
    const [px, , pz] = s.p(x, 0);
    return grade(px, pz);
  };
  const [g0, g1] = [at(x0), at(x1)];
  const strip = (a, b, tint, off) =>
    planar(
      out,
      s,
      'wall',
      [
        [x0, g0 + a],
        [x1, g1 + a],
        [x1, g1 + b],
        [x0, g0 + b],
      ],
      tint,
      d + off,
    );
  strip(-0.55, 0.52, colors.base, 0.059);
  if (lod > 0) strip(0.52, 0.68, colors.trim, 0.075);
}

/** Half-round basement light at the foot of the wall. */
function basementLight(out, s, x, lod) {
  if (lod < 2) return;
  const [px, , pz] = s.p(x, 0),
    y = grade(px, pz) + 0.02,
    n = lod === 3 ? 10 : 6;
  const arc = (r) =>
    Array.from({ length: n + 1 }, (_, i) => [
      x + r * Math.cos((i * Math.PI) / n),
      y + r * Math.sin((i * Math.PI) / n),
    ]);
  const [inner, outer] = [arc(0.44), arc(0.62)];
  planar(out, s, 'detail', inner, colors.pane, 0.082);
  for (let i = 0; i < n; i++)
    planar(out, s, 'trim', [inner[i], outer[i], outer[i + 1], inner[i + 1]], colors.pale, 0.09);
}

/** Window with a round head: pale arch, white bars. */
function archWindow(out, s, x, width, low, spring, lod) {
  const r = width / 2,
    n = [4, 6, 8, 12][lod];
  const path = (q, foot) => [
    [x - q, foot],
    ...Array.from({ length: n + 1 }, (_, i) => [
      x - q * Math.cos((i * Math.PI) / n),
      spring + q * Math.sin((i * Math.PI) / n),
    ]),
    [x + q, foot],
  ];
  const [inner, outer] = [path(r, low), path(r + 0.22, low)];
  planar(out, s, 'detail', inner, colors.pane, 0.035);
  for (let i = 1; i < inner.length; i++)
    planar(out, s, 'trim', [inner[i - 1], outer[i - 1], outer[i], inner[i]], colors.pale, 0.05);
  band(out, s, 'trim', x - r - 0.25, low - 0.16, x + r + 0.25, low, 0, 0.12, colors.trim);
  if (lod < 2) return;
  for (const u of [-r / 3, r / 3])
    planar(out, s, 'detail', rect(x + u - 0.035, low, x + u + 0.035, spring + r * 0.9), colors.white, 0.045);
  for (const [a, b] of [
    [spring - 0.05, spring + 0.05],
    [(low + spring) / 2 - 0.03, (low + spring) / 2 + 0.03],
    [low, low + 0.08],
  ])
    planar(out, s, 'detail', rect(x - r, a, x + r, b), colors.white, 0.055);
}

// ------------------------------------------------------------------ Ridgeway Street
/** The street front. `at(u)` counts metres from the John Street corner, as the photograph was read. */
const street = wallSection(ring[8], ring[7]);
const at = (u) => street.length / 2 - u;
const streetGround = (u) => grade(...[0, 2].map((i) => street.p(at(u), 0)[i]));
const tall = { center: 18.05, half: 5.15, eave: 10.3 };
const west = { crown: 33.2, right: 29.7 };
const sash = (u, width, level, more = {}) => ({ x: at(u), width, ...level, cols: 2, white: true, ...more });

function streetFront(out, lod) {
  const s = street,
    base = (u) => streetGround(u) - 0.58;
  const uppers = [1.5, 5.5, 8.65, 10.85].map((u, i) => sash(u, i < 2 ? 0.98 : 1.08, upper));
  const lowers = [1.5, 5.5].map((u) => sash(u, 0.98, lower));
  const panel = [at(4.25), 5.62, at(2.6), frieze],
    plaque = [at(4.5), 2.62, at(2.6), 4.12];
  // Main range from the corner: four tall sashes, a panel of red brick behind the clock.
  wallFace(out, s, lod, {
    outline: [
      [at(13), base(13)],
      [at(0), base(0)],
      [at(0), parapet],
      [at(13), parapet],
    ],
    windows: [...uppers, ...lowers],
    blocks: [panel, plaque, [at(11.2), 0, at(8.1), 5.4], [at(13), 5.05, at(0), 5.5], [at(13), frieze, at(0), parapet]],
    from: 1.35,
    order: 7,
  });
  for (const w of uppers) windowPanel(out, s, w, course.high, frieze, lod);
  for (const w of lowers) windowPanel(out, s, w, streetGround(3) + 0.6, course.low, lod);
  band(out, s, 'trim', ...panel, 0, 0.03, colors.brick);
  if (lod > 0)
    for (const y of [6.0, 7.2]) planar(out, s, 'trim', rect(panel[0], y, panel[2], y + 0.16), colors.pale, 0.036);
  band(out, s, 'trim', at(13), course.low, at(-0.1), course.high, 0, 0.13, colors.pale);
  cornice(out, s, at(13), at(-0.34), lod);
  // The parapet hides the gutter of the steep roof behind it.
  blockOn(out, s, 'trim', at(13), eaves - 0.05, at(0.36), parapet, -0.32, 0.03, colors.trim);
  band(out, s, 'trim', at(13), parapet - 0.02, at(0.36), parapet + 0.1, -0.36, 0.08, colors.pale);
  if (lod > 0) {
    // Name tablet with its moulded frame and pointed apron.
    band(out, s, 'trim', ...plaque, 0, 0.13, colors.pale);
    const [x0, y0, x1, y1] = plaque;
    planar(out, s, 'trim', rect(x0 + 0.16, y0 + 0.16, x1 - 0.16, y1 - 0.16), colors.trim, 0.136);
    planar(out, s, 'trim', [[x0 + 0.25, y0], [(x0 + x1) / 2, y0 - 0.42], [x1 - 0.25, y0]], colors.pale, 0.05);
    if (lod === 3)
      for (const [row, count] of [
        [0, 9],
        [1, 9],
        [2, 7],
      ])
        for (let j = 0; j < count; j++) {
          const a = (x0 + x1) / 2 + (j - (count - 1) / 2) * 0.145,
            b = y1 - 0.5 - row * 0.32;
          planar(out, s, 'detail', rect(a - 0.045, b, a + 0.045, b + 0.17), colors.darkTrim, 0.14);
        }
    // Notice board under a small dark hood.
    const g = streetGround(7.4);
    band(out, s, 'door', at(8.0), g + 1.15, at(6.85), g + 2.2, 0, 0.16, colors.black);
    planar(out, s, 'detail', rect(at(7.8), g + 1.4, at(7.05), g + 2.02), colors.white, 0.165);
    band(out, s, 'door', at(8.15), g + 2.2, at(6.7), g + 2.32, 0, 0.34, colors.black);
    // Rainwater pipes at the joints of the ranges.
    for (const u of [12.85, 23.45]) blockOn(out, s, 'cap', at(u) - 0.07, streetGround(u) + 0.5, at(u) + 0.07, frieze, 0.02, 0.17, colors.black);
  }
  tallGable(out, lod, base);
  westRange(out, lod, base);
  for (const u of [1.5, 5.5, 14.9]) basementLight(out, s, at(u), lod);
  for (const [a, b] of [
    [39.35, 26.75],
    [23.55, 11.15],
    [8.1, 0],
  ])
    plinth(out, s, at(a), at(b), lod);
}

/** The tall stepped gable of the middle range. */
function tallGable(out, lod, base) {
  const s = street,
    { center, half, eave } = tall,
    c = at(center),
    y1 = 12.3,
    y2 = 12.9;
  const slope = [
    [c + half, eave],
    [c + 2.42, y1],
    [c + 2.42, y2],
    [c - 2.42, y2],
    [c - 2.42, y1],
    [c - half, eave],
  ];
  const windows = [14.5, 16.95, 19.15, 21.7].map((u) => sash(u, 1.06, { low: 5.98, high: 8.12 }));
  const lowers = windows.map((w) => ({ ...w, ...lower, low: 2.7 }));
  const middle = [c - 2.3, 8.35, c + 2.3, 12.5];
  wallFace(out, s, lod, {
    outline: [[c - half, base(center + half)], [c + half, base(center - half)], ...slope],
    windows: [...windows, ...lowers],
    blocks: [middle, [c - half, 5.05, c + half, 5.5], [c - half, 9.98, c + half, 10.2]],
    from: 0.95,
    tint: colors.warmRubble,
    order: 3,
  });
  for (const w of windows) windowPanel(out, s, w, course.high, Math.abs(w.x - c) < 2 ? 8.35 : 8.5, lod);
  for (const w of lowers) windowPanel(out, s, w, streetGround(center) + 0.6, course.low, lod);
  band(out, s, 'trim', c - half, course.low, c + half, course.high, 0, 0.13, colors.pale);
  if (lod > 0) {
    band(out, s, 'trim', c - half, 9.98, c - 2.3, 10.2, 0, 0.05, colors.pale);
    band(out, s, 'trim', c + 2.3, 9.98, c + half, 10.2, 0, 0.05, colors.pale);
    // Blind segment heads over the outer sashes.
    for (const w of [windows[0], windows[3]]) {
      const n = lod === 1 ? 4 : 8;
      const lunette = Array.from({ length: n + 1 }, (_, i) => [
        w.x + 0.78 * Math.cos((i * Math.PI) / n),
        8.6 + 0.56 * Math.sin((i * Math.PI) / n),
      ]);
      planar(out, s, 'trim', lunette, colors.pale, 0.05);
      band(out, s, 'trim', w.x - 0.84, 8.5, w.x + 0.84, 8.6, 0, 0.1, colors.pale);
    }
  }
  // Pale middle bay: three small windows, three round-headed lights over them, a cornice.
  band(out, s, 'trim', ...middle, 0, 0.07, colors.trim);
  band(out, s, 'trim', c - 2.4, 9.4, c + 2.4, 9.6, 0, 0.16, colors.pale);
  band(out, s, 'trim', c - 2.62, 12.5, c + 2.62, y2, -0.3, 0.26, colors.pale);
  for (const u of [-1.2, 0, 1.2]) {
    planar(out, s, 'detail', rect(c + u - 0.31, 9.75, c + u + 0.31, 10.72), colors.pane, 0.075);
    const n = [2, 4, 6, 10][lod];
    const head = [
      [c + u - 0.31, 11.05],
      [c + u + 0.31, 11.05],
      ...Array.from({ length: n + 1 }, (_, i) => [
        c + u + 0.31 * Math.cos((i * Math.PI) / n),
        11.92 + 0.31 * Math.sin((i * Math.PI) / n),
      ]),
    ];
    planar(out, s, 'detail', head, colors.shadow, 0.075);
    if (lod < 2) continue;
    band(out, s, 'trim', c + u - 0.42, 11.86, c + u - 0.31, 11.98, 0.07, 0.14, colors.pale);
    band(out, s, 'trim', c + u + 0.31, 11.86, c + u + 0.42, 11.98, 0.07, 0.14, colors.pale);
    for (let i = 0; i < n; i++) {
      const p = (r, j) => [c + u + r * Math.cos((j * Math.PI) / n), 11.98 + r * Math.sin((j * Math.PI) / n)];
      planar(out, s, 'trim', [p(0.33, i), p(0.45, i), p(0.45, i + 1), p(0.33, i + 1)], colors.pale, 0.12);
    }
  }
  if (lod > 0) {
    band(out, s, 'trim', c - 2.4, 10.8, c + 2.4, 10.96, 0.07, 0.15, colors.pale);
    for (const u of [-2.2, -0.6, 0.6, 2.2]) band(out, s, 'trim', c + u - 0.1, 8.4, c + u + 0.1, 12.5, 0.07, 0.13, colors.pale);
  }
  // Head with hollow sides under a small flat gable.
  const n = [1, 3, 5, 8][lod];
  const side = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / 2 / n;
    return [1.15 + 0.75 * (1 - Math.sin(a)), y2 + 1.35 * (1 - Math.cos(a))];
  });
  const head = [
    ...side.map(([u, y]) => [c + u, y]),
    [c + 1.15, 14.3],
    [c, 14.95],
    [c - 1.15, 14.3],
    ...side.toReversed().map(([u, y]) => [c - u, y]),
  ];
  planar(out, s, 'wall', head, colors.warmRubble, 0.02);
  gableBack(out, s, head, 0.42, colors.trim, colors.rubble, []);
  if (lod > 0) {
    band(out, s, 'trim', c - 1.3, 14.18, c + 1.3, 14.36, -0.46, 0.14, colors.pale);
    coping(out, s, [[c + 1.36, 14.34], [c, 15.05]], 0.7, 0.13, colors.pale);
    coping(out, s, [[c, 15.05], [c - 1.36, 14.34]], 0.7, 0.13, colors.pale);
    for (const u of [-2.3, 2.3])
      loft(
        out,
        'trim',
        [
          [0, 0.13],
          [0.25, 0.13],
          [0.3, 0.07],
          [1.05, 0.02],
        ].map(([y, r]) => radialRing(y2 + y, r, r, 6, [0, 2].map((i) => s.p(c + u, 0, -0.05)[i]))),
        colors.darkTrim,
      );
  }
  gableBack(out, s, slope, 0.42, colors.trim, colors.rubble, [
    [c - half, 8],
    [c + half, 8],
  ]);
  coping(out, s, slope.slice(0, 2), 0.66, 0.16, colors.pale);
  coping(out, s, slope.slice(4), 0.66, 0.16, colors.pale);
  for (const u of [-half + 0.17, half - 0.17]) {
    blockOn(out, s, 'trim', c + u - 0.2, streetGround(center - u) + 0.5, c + u + 0.2, eave + 0.22, -0.45, 0.14, colors.trim);
    if (lod > 0) ball(out, s.p(c + u, eave + 0.22, -0.13), 0.17, lod);
  }
}

function ball(out, [x, y, z], r, lod) {
  loft(
    out,
    'trim',
    [
      [0, 0.8],
      [0.35, 0.55],
      [0.7, 0.95],
      [1.25, 1.18],
      [1.85, 1],
      [2.25, 0.5],
      [2.4, 0.1],
    ].map(([h, q]) => radialRing(y + h * r, q * r, q * r, lod === 3 ? 12 : 7, [x, z])),
    colors.darkTrim,
  );
}

/** The lower link with the second porch, and the end range with its own gable. */
function westRange(out, lod, base) {
  const s = street,
    end = street.length;
  const link = { from: tall.center + tall.half, to: west.right };
  const triple = (u, width, low, high, cols) => ({ x: at(u), width, low, high, cols, white: true });
  const small = [24.9, 28.4].map((u) => triple(u, 1.5, 6.0, 7.3, 3));
  const gable = [
    [at(west.right), 9.05],
    [at(west.crown - 0.75), 11.75],
    [at(west.crown - 0.75), 12.05],
    [at(west.crown), 12.3],
    [at(west.crown + 0.75), 12.05],
    [at(west.crown + 0.75), 11.75],
    [at(end), 8.95],
  ];
  const great = triple(33.1, 3.1, 5.8, 8.05, 3),
    side = [sash(37, 0.95, { low: 5.85, high: 7.95 }), sash(37, 0.95, { low: 1.65, high: 3.8 })];
  wallFace(out, s, lod, {
    outline: [
      [at(link.to), base(link.to)],
      [at(link.from), base(link.from)],
      [at(link.from), 8.42],
      [at(link.to), 8.42],
    ],
    windows: small,
    blocks: [
      [at(26.95), 0, at(23.4), 5.9],
      [at(link.to), 7.55, at(link.from), 8.5],
      [at(29.9), 1.4, at(27.35), 4.1],
    ],
    from: 0.6,
    order: 5,
  });
  wallFace(out, s, lod, {
    outline: [[at(end), base(end - 0.01)], [at(link.to), base(link.to)], ...gable],
    windows: [great, ...side],
    blocks: [
      [at(34.8), 5.0, at(31.4), 5.65],
      [at(33.75), 1.4, at(31.4), 4.1],
      [at(end), 4.72, at(link.to), 5.0],
      [at(end), 8.3, at(link.to), 8.5],
    ],
    from: 0.1,
    tint: colors.warmRubble,
    order: 2,
  });
  band(out, s, 'trim', at(link.to), 7.58, at(link.from), 7.86, 0, 0.16, colors.trim);
  blockOn(out, s, 'trim', at(link.to), 7.84, at(link.from), 8.42, -0.3, 0.04, colors.trim);
  band(out, s, 'trim', at(link.to), 8.4, at(link.from), 8.52, -0.34, 0.1, colors.pale);
  band(out, s, 'trim', at(end), 4.74, at(link.to), 4.98, 0, 0.12, colors.pale);
  band(out, s, 'trim', at(34.75), 5.05, at(31.45), 5.6, 0, 0.03, colors.brick);
  if (lod > 0) band(out, s, 'trim', at(end), 8.3, at(link.to), 8.48, 0, 0.05, colors.pale);
  archWindow(out, s, at(32.6), 1.9, 1.75, 3.1, lod);
  archWindow(out, s, at(28.65), 1.9, 1.75, 3.1, lod);
  for (const u of [30.25, 36.25])
    blockOn(out, s, 'trim', at(u) - 0.15, streetGround(u) + 0.5, at(u) + 0.15, u < 31 ? 9.5 : 9.9, -0.4, 0.13, colors.trim);
  gableBack(out, s, gable, 0.4, colors.trim, colors.rubble, [
    [at(end), 7.6],
    [at(west.right), 7.6],
  ]);
  for (const part of [gable.slice(0, 2), gable.slice(2, 5), gable.slice(5)]) coping(out, s, part, 0.6, 0.15, colors.pale);
}

/** A stone doorway standing before the wall: gabled for the main door, a round lead hood for the other. */
function portal(out, lod, { u, half, reach, sill, spring, wide, hood }) {
  const s = street,
    c = at(u),
    ground = streetGround(u),
    r = wide / 2,
    top = spring + r + 0.42;
  const foot = ground - 0.3;
  for (const side of lod === 0 ? [] : [-1, 1]) {
    const [a, b] = side < 0 ? [-half, -half + 0.46] : [half - 0.46, half];
    blockOn(out, s, 'trim', c + a, foot, c + b, top, 0, reach, colors.trim);
    if (lod > 1) {
      band(out, s, 'trim', c + a - 0.05, foot, c + b + 0.05, ground + 0.6, reach - 0.1, reach + 0.06, colors.pale);
      band(out, s, 'trim', c + a - 0.05, top - 0.3, c + b + 0.05, top, reach - 0.1, reach + 0.06, colors.pale);
    }
  }
  const n = [2, 4, 8, 12][lod],
    plate = reach - 0.14;
  const arch = Array.from({ length: n + 1 }, (_, i) => [
    c - r * Math.cos((i * Math.PI) / n),
    spring + r * Math.sin((i * Math.PI) / n),
  ]);
  const way = [[c - r, sill], ...arch, [c + r, sill]];
  const inner = lod === 0 ? half : half - 0.46;
  planar(out, s, 'trim', [[c - inner, foot], [c - r, foot], ...way, [c + r, foot], [c + inner, foot], [c + inner, top], [c - inner, top]], colors.pale, plate);
  if (lod > 0)
    for (let i = 1; i < way.length; i++)
      face(out, 'trim', [s.p(...way[i - 1], 0.05), s.p(...way[i], 0.05), s.p(...way[i], plate), s.p(...way[i - 1], plate)], colors.darkTrim);
  planar(out, s, 'door', way, hood ? colors.black : colors.wood, 0.05);
  if (lod > 1) {
    // Fanlight, meeting rail and the joint between the leaves.
    planar(out, s, 'detail', arch.map(([x, y]) => [c + (x - c) * 0.88, spring + 0.06 + (y - spring) * 0.86]), colors.pane, 0.07);
    band(out, s, 'door', c - 0.03, sill, c + 0.03, spring, 0.05, 0.085, colors.black);
  }
  // Steps from the pavement.
  const count = lod === 0 ? 0 : Math.max(1, Math.round((sill - ground) / 0.17));
  for (let i = 0; i < count; i++)
    blockOn(out, s, 'trim', c - r - 0.32, foot, c + r + 0.32, sill - i * ((sill - ground) / count), plate - 0.02 + i * 0.3, plate + (i + 1) * 0.3, colors.trim);
  blockOn(out, s, 'trim', c - half - 0.12, top, c + half + 0.12, top + 0.32, 0, reach + 0.14, colors.pale);
  const y0 = top + 0.32,
    m = hood ? [3, 5, 8, 12][lod] : 2,
    wing = half + 0.16,
    rise = hood ? 0.95 : 0.78;
  const profile = Array.from({ length: m + 1 }, (_, i) =>
    hood
      ? [c - wing * Math.cos((i * Math.PI) / m), y0 + rise * Math.sin((i * Math.PI) / m)]
      : [c + wing * (i - 1), y0 + (i === 1 ? rise : 0)],
  );
  for (let i = 1; i <= m; i++) {
    const [a, b] = [profile[i - 1], profile[i]];
    face(out, hood ? 'cap' : 'trim', [s.p(...a, 0), s.p(...b, 0), s.p(...b, reach + 0.2), s.p(...a, reach + 0.2)], hood ? colors.metalShade : colors.pale);
  }
  planar(out, s, 'trim', profile, colors.pale, reach + 0.2);
  if (lod > 1)
    planar(out, s, 'trim', profile.map(([x, y]) => [c + (x - c) * 0.72, y0 + 0.1 + (y - y0) * 0.68]), colors.darkTrim, reach + 0.215);
}

// ------------------------------------------------------------------ John Street and the rear
/** Gable wall at the corner: a projecting ashlar bay with leaded lights in both storeys. */
function gableWall(out, lod) {
  const s = wallSection(ring[7], ring[6]),
    half = s.length / 2;
  const [g0, g1] = [grade(...ring[7]), grade(...ring[6])];
  const bay = { left: -1.55, right: 1.65, reach: 0.62 };
  wallFace(out, s, lod, {
    outline: [
      [-half, g0 - 0.58],
      [half, g1 - 0.58],
      [half, eaves],
      [-half, eaves],
    ],
    blocks: [
      [bay.left, 0, bay.right, eaves + 0.1],
      [-half, 5.05, half, 5.5],
      [-half, frieze, half, eaves + 0.1],
    ],
    from: 1.8,
    order: 1,
  });
  if (lod > 0)
    for (const side of [-1, 1]) quoins(out, s, lod, side * (half + 0.036), -side, g1 + 0.55, frieze, 0.5, 0.3);
  for (const [a, b] of [
    [-half, bay.left],
    [bay.right, half],
  ]) {
    band(out, s, 'trim', a, course.low, b, course.high, 0, 0.13, colors.pale);
    cornice(out, s, a - (a < 0 ? 0.34 : 0), b, lod);
    plinth(out, s, a, b, lod);
  }
  // The bay: front with 2 x 4 lights in each storey, one narrow light in each side.
  const f = wallSection([0, 2].map((i) => s.p(bay.left, 0, bay.reach)[i]), [0, 2].map((i) => s.p(bay.right, 0, bay.reach)[i]));
  const w = f.length / 2,
    foot = Math.min(g0, g1) - 0.4;
  const lights = [
    { x: 0, width: 2.66, cols: 4, large: true, surround: 0.2, low: 6.05, high: 8.02 },
    { x: 0, width: 2.66, cols: 4, large: true, surround: 0.2, low: 2.85, high: 4.75 },
  ];
  planar(
    out,
    f,
    'trim',
    rect(-w, foot, w, 8.35),
    colors.trim,
    0,
    lod < 2 ? [] : lights.map((l) => rect(-l.width / 2, l.low, l.width / 2, l.high)),
  );
  for (const l of lights) opening(out, f, l, lod);
  for (const side of [-1, 1]) {
    const u = side < 0 ? bay.left : bay.right;
    const ends = [s.p(u, 0, 0), s.p(u, 0, bay.reach)].map((p) => [p[0], p[2]]);
    const e = side < 0 ? wallSection(...ends) : wallSection(...ends.toReversed());
    planar(out, e, 'trim', rect(-e.length / 2, foot, e.length / 2, 8.35), colors.darkTrim);
    if (lod > 0)
      for (const l of lights) planar(out, e, 'detail', rect(-0.15, l.low, 0.17, l.high), colors.pane, 0.012);
  }
  const wrap = (y0, y1, more, tint) =>
    blockOn(out, s, 'trim', bay.left - more, y0, bay.right + more, y1, 0, bay.reach + more, tint);
  if (lod > 0) wrap(course.low, course.high, 0.13, colors.pale);
  wrap(8.3, 8.52, 0.2, colors.darkTrim);
  wrap(8.52, eaves + 0.05, 0.02, colors.pale);
  if (lod > 0) {
    wrap(5.86, 6.0, 0.1, colors.pale);
    wrap(2.62, 2.78, 0.1, colors.pale);
    band(out, f, 'trim', -0.2, course.high, 0.2, 8.3, 0, 0.07, colors.pale);
    band(out, f, 'trim', -w, foot, w, g1 + 0.5, 0, 0.1, colors.trim);
  }
  cornerGable(out, lod, s);
}

/** Round-headed gable with the oculus, set back behind the cornice of the corner wall. */
function cornerGable(out, lod, wall) {
  const half = plan.cornerGable.width / 2,
    top = plan.cornerGable.top,
    low = eaves - 0.05,
    back = 0.55;
  const s = wallSection([0, 2].map((i) => wall.p(-half, 0, -back)[i]), [0, 2].map((i) => wall.p(half, 0, -back)[i]));
  const kneel = [1.45, 10.1],
    shoulder = [0.66, 10.92],
    spring = 11.04,
    n = [3, 6, 10, 14][lod];
  const arc = (r, i) => {
    const a = (i * Math.PI) / n;
    return [r * Math.cos(a), spring + (top - spring - shoulder[0] + r) * Math.sin(a)];
  };
  const path = [
    [half, 10.1],
    kneel,
    shoulder,
    ...Array.from({ length: n + 1 }, (_, i) => arc(shoulder[0], i)),
    [-shoulder[0], shoulder[1]],
    [-kneel[0], kneel[1]],
    [-half, 10.1],
  ];
  const cy = 10.0,
    [r, outer] = [0.33, 0.52],
    sides = [8, 12, 20, 28][lod];
  wallFace(out, s, lod, {
    outline: [[-half, low], [half, low], ...path],
    blocks: [
      [-outer, cy - outer * 0.8, outer, cy + outer * 0.8],
      [-0.5, spring, 0.5, top],
    ],
    from: low + 0.05,
    order: 4,
  });
  gableBack(out, s, path, 0.4, colors.trim, colors.rubble, [
    [-half, 8.5],
    [half, 8.5],
  ]);
  coping(out, s, path.slice(0, 3), 0.56, 0.13, colors.trim);
  coping(out, s, path.slice(-3), 0.56, 0.13, colors.trim);
  if (lod > 0)
    for (let i = 0; i < n; i++)
      planar(out, s, 'trim', [arc(0.42, i), arc(0.68, i), arc(0.68, i + 1), arc(0.42, i + 1)], colors.pale, 0.07);
  planar(out, s, 'detail', round(0, cy, r + 0.02, sides), colors.pane, 0.03);
  ringFace(out, s, 'trim', 0, cy, r, outer, 0.075, colors.pale, sides);
  if (lod > 1)
    for (const u of [-0.11, 0.11]) {
      const reach = Math.sqrt(r * r - u * u);
      planar(out, s, 'detail', rect(u - 0.018, cy - reach, u + 0.018, cy + reach), colors.white, 0.045);
      planar(out, s, 'detail', rect(-reach, cy + u - 0.018, reach, cy + u + 0.018), colors.white, 0.052);
    }
  if (lod > 0)
    for (const side of [-1, 1]) {
      blockOn(out, s, 'trim', side * (half - 0.05) - 0.19, low, side * (half - 0.05) + 0.19, 9.95, -0.1, 0.34, colors.trim);
      ball(out, s.p(side * (half - 0.05), 9.95, 0.12), 0.18, lod);
    }
}

/** The other walls: John Street curves away from the corner, the rear was not seen. */
function sideWalls(out, lod) {
  for (const i of [5, 4, 3, 2, 1, 0]) {
    const s = wallSection(ring[(i + 1) % ring.length], ring[i]),
      half = s.length / 2;
    const [g0, g1] = [grade(...ring[(i + 1) % ring.length]), grade(...ring[i])];
    const john = i > 1,
      door = i === 4 ? 0 : null;
    const windows = [];
    const add = (x, width, white = true) => {
      const [wx, , wz] = s.p(x, 0),
        low = Math.max(lower.low, grade(wx, wz) + 0.72);
      windows.push({ x, width, ...upper, cols: 2, white, ...(white ? {} : { low: 6, high: 8 }) });
      if (x !== door) windows.push({ x, width, low, high: 4.7, cols: 2, white: true });
    };
    if (i === 5) {
      add(-half + 1.02, 1.15, false);
      add(-half + 3.4, 1.08);
    } else if (s.length > 4 && (john || lod > 0)) {
      const count = Math.max(1, Math.floor(s.length / (john ? 2.6 : 4.2)));
      for (let k = 0; k < count; k++) add(-half + ((k + 0.5) * s.length) / count, 1.08);
    }
    const [dx, , dz] = s.p(0, 0),
      sill = grade(dx, dz) + 0.11;
    if (door !== null) windows.push({ x: 0, width: 1.5, low: sill, high: 4.75, door: true });
    wallFace(out, s, lod, {
      outline: [
        [-half, g0 - 0.58],
        [half, g1 - 0.58],
        [half, eaves],
        [-half, eaves],
      ],
      windows,
      blocks: [
        [-half, 5.05, half, 5.5],
        [-half, frieze, half, eaves + 0.1],
      ],
      from: Math.min(g0, g1) + 0.45,
      tint: i % 3 === 0 ? colors.warmRubble : colors.rubble,
      order: i,
    });
    if (john) for (const w of windows) if (w.low > 5.5) windowPanel(out, s, w, course.high, frieze, lod);
    for (const [a, b] of door === null
      ? [[-half, half]]
      : [
          [-half, -1],
          [1, half],
        ])
      plinth(out, s, a, b, lod);
    band(out, s, 'trim', -half, course.low, half, course.high, -0.02, 0.12, colors.pale);
    if (john || lod > 1) cornice(out, s, -half, half, john ? lod : 0);
    else band(out, s, 'trim', -half, eaves - 0.3, half, eaves, -0.04, 0.36, colors.pale);
    if (john) {
      // The bay under the turret has no parapet.
      blockOn(out, s, 'trim', -half + (i === 5 ? 2.25 : 0), eaves - 0.05, half, parapet, -0.32, 0.03, colors.trim);
      if (lod > 0) {
        const joint = i === 5 ? -half + 2.05 : half - 0.2;
        band(out, s, 'trim', joint - 0.2, Math.max(g0, g1) + 0.6, joint + 0.2, frieze, 0, 0.09, colors.pale);
      }
      if (lod > 1 && i === 5)
        blockOn(out, s, 'cap', -half + 2.32, grade(dx, dz) + 0.5, -half + 2.46, frieze, 0.02, 0.17, colors.black);
    }
    if (door !== null) band(out, s, 'trim', -1.1, sill - 0.35, 1.1, sill, -0.08, 0.5, colors.trim);
  }
}

// ------------------------------------------------------------------ roofs
const tile = (out, points, up, tint = colors.tile) => direct(out, 'roof', points, up, tint);

function wallStrip(out, a, b, y0, y1) {
  const s = wallSection(a, b);
  planar(out, s, 'wall', rect(-s.length / 2, y0, s.length / 2, y1), colors.rubble);
}

function roofs(out, lod) {
  const X = (u) => ring[7][0] - u;
  // Steep roof along Ridgeway Street behind the parapet, ending in the round-headed corner gable.
  {
    const [x0, x1] = [X(tall.center - tall.half), ring[7][0] - 0.85],
      [zf, zr, zb] = [front - 0.3, 10.95, ring[6][1]],
      [y0, y1] = [eaves + 0.1, plan.cornerGable.ridge];
    tile(out, [[x0, y0, zf], [x1, y0, zf], [x1, y1, zr], [x0, y1, zr]], [0, 1, 1]);
    tile(out, [[x0, y0, zb], [x1, y0, zb], [x1, y1, zr], [x0, y1, zr]], [0, 1, -1]);
    if (lod > 0) beam(out, 'roof', [x0, y1 + 0.03, zr], [x1, y1 + 0.03, zr], 0.16, 0.12, colors.tileRidge);
  }
  // The middle range runs back from its tall gable and ends in a hip.
  {
    const [x0, xr, x1] = [X(tall.center + tall.half) + 0.05, X(tall.center), X(tall.center - tall.half) - 0.05],
      [zf, zr, zb] = [front - 0.4, 1.5, -3],
      [y0, y1] = [10.2, 13.5];
    tile(out, [[x0, y0, zf], [xr, y1, zf], [xr, y1, zr], [x0, y0, zb]], [-1, 1, 0]);
    tile(out, [[x1, y0, zf], [xr, y1, zf], [xr, y1, zr], [x1, y0, zb]], [1, 1, 0]);
    tile(out, [[x0, y0, zb], [x1, y0, zb], [xr, y1, zr]], [0, 1, -1]);
    wallStrip(out, [x0, zb], [x0, zf], 8, y0);
    wallStrip(out, [x1, zf], [x1, zb], 8, y0);
    wallStrip(out, [x1, zb], [x0, zb], 8, y0);
    if (lod > 0) beam(out, 'roof', [xr, y1 + 0.03, zf], [xr, y1 + 0.03, zr], 0.16, 0.12, colors.tileRidge);
  }
  // The end range: ridge towards the street, a long slope to the outer wall.
  {
    const [wa, wb] = [ring[8], ring[9]],
      rearRight = ring[0],
      xr = X(west.crown),
      xe = X(west.right);
    const f = (xr - wb[0]) / (rearRight[0] - wb[0]),
      zb = lerp(wb[1], rearRight[1], f),
      [ye, y1] = [8.9, 11.75],
      zf = front - 0.38;
    const near = lerp(wa[0], wb[0], 0.38 / (wa[1] - wb[1]));
    tile(out, [[near, ye, zf], [xr, y1, zf], [xr, y1, zb], [wb[0], ye, wb[1]]], [-1, 2, 0]);
    tile(out, [[xe, ye, zf], [xr, y1, zf], [xr, y1, zb], [rearRight[0], ye, rearRight[1]]], [1, 1, 0]);
    if (lod > 0) beam(out, 'roof', [xr, y1 + 0.03, zf], [xr, y1 + 0.03, zb], 0.16, 0.12, colors.tileRidge);
    wallStrip(out, [xe, zf], [rearRight[0], rearRight[1]], 7.9, ye);
    // Its rear gable and the outer wall, both unseen.
    const rear = wallSection(rearRight, wb),
      h = rear.length / 2,
      gr = [grade(...rearRight), grade(...wb)];
    wallFace(out, rear, lod, {
      outline: [
        [-h, gr[0] - 0.58],
        [h, gr[1] - 0.58],
        [h, ye],
        [h - f * rear.length, y1],
        [-h, ye],
      ],
      windows: lod === 0 ? [] : [-3.4, 0, 3.4].flatMap((x) => [sashAt(x, 6.02, 7.9), sashAt(x, 2.6, 4.6)]),
      from: Math.min(...gr) + 0.45,
      order: 6,
    });
    plinth(out, rear, -h, h, lod);
    const outer = wallSection(wb, wa),
      k = outer.length / 2,
      go = [grade(...wb), grade(...wa)];
    wallFace(out, outer, lod, {
      outline: [
        [-k, go[0] - 0.58],
        [k, go[1] - 0.58],
        [k, ye],
        [-k, ye],
      ],
      windows: lod === 0 ? [] : [-4.6, 0, 4.6].flatMap((x) => [sashAt(x, 6.02, 7.9), sashAt(x, 2.2, 4.3)]),
      from: Math.min(...go) + 0.45,
      order: 8,
    });
    plinth(out, outer, -k, k, lod);
    band(out, outer, 'trim', -k, ye - 0.22, k, ye + 0.04, -0.05, 0.22, colors.trim);
  }
  // Flat lead roof over the link.
  const [l0, l1] = [X(west.right), X(tall.center + tall.half)];
  direct(out, 'cap', [[l0, 8.05, ring[6][1]], [l1, 8.05, ring[6][1]], [l1, 8.05, front - 0.2], [l0, 8.05, front - 0.2]], [0, 1, 0], colors.metalShade);
  // Rear block: a hipped roof with a flat top, as an estimate.
  const outline = [[ring[1][0], ring[6][1]], ring[6], ring[5], ring[4], ring[3], ring[2], ring[1]],
    reach = 3.5,
    [y0, y1] = [eaves, eaves + 1.6];
  const line = (i) => {
    const [a, b] = [outline[i], outline[(i + 1) % outline.length]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // The outline runs clockwise seen from above, so the inside lies to the right of each edge.
    const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const inside = n[0] * (0 - a[0]) + n[1] * (-1 - a[1]) > 0 ? 1 : -1;
    return { n: n.map((v) => v * inside), c: (n[0] * a[0] + n[1] * a[1]) * inside + reach };
  };
  const inner = outline.map((_, i) => {
    const p = line((i + outline.length - 1) % outline.length),
      q = line(i),
      det = p.n[0] * q.n[1] - p.n[1] * q.n[0];
    return [(p.c * q.n[1] - p.n[1] * q.c) / det, (p.n[0] * q.c - p.c * q.n[0]) / det];
  });
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length,
      n = line(i).n;
    tile(
      out,
      [
        [outline[i][0], y0, outline[i][1]],
        [outline[j][0], y0, outline[j][1]],
        [inner[j][0], y1, inner[j][1]],
        [inner[i][0], y1, inner[i][1]],
      ],
      [-n[0], 1.5, -n[1]],
    );
  }
  const flat = earcut(inner.flat());
  for (let i = 0; i < flat.length; i += 3)
    direct(out, 'cap', flat.slice(i, i + 3).map((k) => [inner[k][0], y1, inner[k][1]]), [0, 1, 0], colors.metalShade);
  wallStrip(out, [ring[1][0], ring[6][1]], [l1, ring[6][1]], 7.9, eaves);
}
const sashAt = (x, low, high) => ({ x, width: 1.06, low, high, cols: 2, white: true });

/** White dormers with flat lead tops behind the parapets. */
function dormers(out, lod) {
  const john = wallSection(ring[5], ring[4]);
  for (const [s, x0, x1, d] of [
    [street, at(8.35), at(4.43), -0.69],
    [street, at(11.7), at(9.96), -0.69],
    [john, -3.5, -0.5, -1.15],
    [john, 0.6, 3.6, -1.15],
  ]) {
    blockOn(out, s, 'detail', x0, 9, x1, 11.15, -3.1, d, colors.white);
    if (lod > 0) blockOn(out, s, 'cap', x0 - 0.12, 11.15, x1 + 0.12, 11.27, -3.1, d + 0.16, colors.metalShade);
    if (lod === 0) continue;
    const n = Math.max(2, Math.round((x1 - x0) / 0.66)),
      pitch = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const u = x0 + (i + 0.5) * pitch;
      planar(out, s, 'detail', rect(u - pitch * 0.37, 10.15, u + pitch * 0.37, 11), colors.pane, d + 0.012);
      if (lod > 1) planar(out, s, 'detail', rect(u - pitch * 0.37, 10.55, u + pitch * 0.37, 10.61), colors.white, d + 0.024);
    }
  }
  if (lod === 0) return;
  // Louvred lead ventilator beside the tall gable.
  const spot = [0, 2].map((i) => street.p(at(23.9), 0, -1.5)[i]);
  loft(
    out,
    'cap',
    [
      [8, 0.42],
      [10.1, 0.42],
      [10.16, 0.58],
      [10.3, 0.5],
      [10.75, 0.12],
      [11.6, 0.03],
    ].map(([y, r]) => radialRing(y, r, r, 8, spot, Math.PI / 8)),
    colors.lead,
  );
}

function turret(out, lod) {
  const { x, z, width, depth, head } = plan.turret,
    w = width / 2,
    d = depth / 2;
  const corners = [
    [x - w, z + d],
    [x + w, z + d],
    [x + w, z - d],
    [x - w, z - d],
  ];
  const sill = 10.12,
    lintel = 10.98;
  for (let i = 0; i < 4; i++) {
    const s = wallSection(corners[i], corners[(i + 1) % 4]),
      half = s.length / 2;
    const pair = [-0.36, 0.36].map((u) => ({
      x: u,
      width: 0.6,
      low: sill,
      high: lintel,
      cols: 2,
      white: true,
      surround: 0.06,
    }));
    wallFace(out, s, lod, {
      outline: rect(-half, eaves - 0.2, half, head),
      windows: pair,
      blocks: [
        [-half, eaves - 0.2, half, sill - 0.08],
        [-half, lintel + 0.08, half, head],
        [-0.9, sill - 0.1, 0.9, lintel + 0.1],
      ],
      from: eaves,
      order: i,
    });
    // Pale apron and frieze, strips beside the pair of sashes, and quoins at the corners.
    const strip = (...[x0, y0, x1, y1, d0, d1, tint]) =>
      lod === 0
        ? planar(out, s, 'trim', rect(x0, y0, x1, y1), tint, d1)
        : band(out, s, 'trim', x0, y0, x1, y1, d0, d1, tint);
    strip(-half - 0.05, eaves - 0.2, half + 0.05, sill - 0.08, 0, 0.05, colors.trim);
    strip(-half - 0.03, lintel + 0.07, half + 0.03, head - 0.2, 0, 0.05, colors.trim);
    if (lod > 0) {
      for (const side of [-1, 1]) {
        const u = side * 0.8;
        band(out, s, 'trim', u - 0.09, sill - 0.08, u + 0.09, head - 0.2, 0, 0.085, colors.pale);
        quoins(out, s, lod, side * (half + 0.036), -side, sill - 0.08, lintel + 0.07, 0.3, 0.17);
      }
    }
    if (lod === 3)
      for (let u = -half + 0.09; u < half; u += 0.2)
        band(out, s, 'trim', u - 0.05, head - 0.28, u + 0.05, head - 0.2, 0.04, 0.12, colors.pale);
    strip(-half - 0.1, head - 0.2, half + 0.1, head - 0.07, -0.02, 0.15, colors.darkTrim);
    band(out, s, 'trim', -half - 0.2, head - 0.08, half + 0.2, head + 0.08, -0.11, 0.22, colors.pale);
  }
  // A square lead bell: sides almost upright, round shoulders, then a hollow curve up to the post.
  const steps = [8, 16, 24, 32][lod];
  const profile = [
    [0.02, 0.98, 0.2],
    [0.5, 0.97, 0.2],
    [0.95, 0.93, 0.22],
    [1.32, 0.84, 0.25],
    [1.58, 0.7, 0.3],
    [1.76, 0.52, 0.4],
    [1.93, 0.33, 0.55],
    [2.25, 0.18, 0.78],
    [2.95, 0.11, 1],
  ].filter((_, i) => lod > 0 || i % 2 === 0);
  const shell = profile.map(([y, r, e]) =>
    radialRing(head + y, w * r, d * r, steps, [x, z], Math.PI / 4).map(([px, py, pz]) => {
      const square = (v) => Math.sign(v) * Math.pow(Math.abs(v), e);
      return [x + w * r * square((px - x) / (w * r)), py, z + d * r * square((pz - z) / (d * r))];
    }),
  );
  loft(out, 'cap', shell, colors.metal);
  if (lod >= 2) {
    for (let j = 0; j < steps; j += 2)
      for (let i = 1; i < 6; i++)
        beam(out, 'cap', shell[i - 1][j], shell[i][j], 0.04, 0.04, colors.metalShade);
  }
  box(
    out,
    'cap',
    [x - 0.2, head + 2.94, z - 0.2],
    [x + 0.2, head + 3.06, z + 0.2],
    colors.metalShade,
  );
  // Weathervane: a rod with four scrolled arms, a swallow-tailed banner and a ball.
  const y0 = head + 3.06;
  beam(out, 'cap', [x, y0, z], [x, y0 + 1.95, z], 0.05, 0.05, colors.black);
  if (lod === 0) return;
  for (const [dx, dz] of [
    [0.42, 0],
    [0, 0.42],
  ]) {
    beam(out, 'cap', [x - dx, y0 + 0.55, z - dz], [x + dx, y0 + 0.55, z + dz], 0.035, 0.035, colors.black);
    if (lod < 2) continue;
    for (const side of [-1, 1]) {
      const at = (f, y) => [x + side * dx * f, y0 + y, z + side * dz * f];
      beam(out, 'cap', at(0.1, 0.28), at(0.85, 0.52), 0.025, 0.025, colors.black);
      beam(out, 'cap', at(0.1, 0.82), at(0.85, 0.58), 0.025, 0.025, colors.black);
    }
  }
  const flag = wallSection([x - 0.5, z - 0.12], [x + 0.5, z + 0.12]);
  const banner = [
    [-0.55, 1.12],
    [0.3, 1.2],
    [0.52, 1.36],
    [0.3, 1.5],
    [-0.55, 1.42],
    [-0.35, 1.27],
  ].map(([u, y]) => [u, y0 + y]);
  planar(out, flag, 'cap', banner, colors.gold, 0.02);
  for (const [a, b, c] of [
    [1, 2, 3],
    [0, 1, 5],
    [1, 3, 5],
    [3, 4, 5],
  ])
    direct(
      out,
      'cap',
      [a, b, c].map((i) => flag.p(...banner[i], -0.02)),
      flag.normal.map((v) => -v),
      colors.gold,
    );
  loft(
    out,
    'cap',
    [
      [1.84, 0.03],
      [1.89, 0.08],
      [1.97, 0.08],
      [2.02, 0.03],
    ].map(([y, r]) => radialRing(y0 + y, r, r, 8, [x, z])),
    colors.black,
  );
}

/** Square lantern clock before the brick panel: black case, gold edges, a dial on every side. */
function clock(out, lod) {
  const x = ring[7][0] - 3.2,
    z = front + 0.9,
    y = 7.05,
    half = 0.43,
    r = 0.37,
    steps = [10, 14, 20, 28][lod];
  box(out, 'detail', [x - half, y - half, z - half], [x + half, y + half, z + half], colors.black);
  if (lod === 0) {
    for (const d of [-1, 1]) {
      const dial = [-0.3, 0.3].flatMap((a) => [-0.3, 0.3].map((h) => [a, h]));
      const order = [0, 1, 3, 2].map((i) => dial[i]);
      direct(out, 'detail', order.map(([a, h]) => [x + a, y + h, z + d * (half + 0.03)]), [0, 0, d], colors.gold);
      direct(out, 'detail', order.map(([a, h]) => [x + d * (half + 0.03), y + h, z + a]), [d, 0, 0], colors.gold);
    }
    return;
  }
  const square = (h, size) =>
    [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ].map(([a, b]) => [x + a * size, y + h, z + b * size]);
  loft(out, 'detail', [square(half, 0.49), square(half + 0.07, 0.49), square(half + 0.2, 0.16)], colors.black);
  loft(out, 'detail', [square(-half - 0.42, 0.08), square(-half - 0.07, 0.47), square(-half, 0.47)], colors.black);
  loft(
    out,
    'detail',
    [
      [0.22, 0.07],
      [0.27, 0.14],
      [0.37, 0.14],
      [0.43, 0.05],
    ].map(([h, size]) => radialRing(y + half + h, size, size, 8, [x, z])),
    colors.gold,
  );
  // Iron arms from the wall above and below the case.
  for (const h of [y - half - 0.12, y + half + 0.05])
    beam(out, 'detail', [x, h, front - 0.02], [x, h, z], 0.09, 0.09, colors.black);
  const corners = [
    [x - half, z + half],
    [x + half, z + half],
    [x + half, z - half],
    [x - half, z - half],
  ];
  for (let side = 0; side < 4; side++) {
    const s = wallSection(corners[side], corners[(side + 1) % 4]);
    if (lod === 0) {
      ringFace(out, s, 'detail', 0, y, r - 0.06, r, 0.034, colors.gold, 6);
      continue;
    }
    planar(out, s, 'detail', round(0, y, r - 0.02, steps), colors.clock, 0.031);
    ringFace(out, s, 'detail', 0, y, r - 0.03, r + 0.012, 0.034, colors.gold, steps);
    for (const [x0, y0, x1, y1] of [
      [-half, -half, half, -half + 0.045],
      [-half, half - 0.045, half, half],
      [-half, -half + 0.045, -half + 0.045, half - 0.045],
      [half - 0.045, -half + 0.045, half, half - 0.045],
    ])
      planar(out, s, 'detail', rect(x0, y + y0, x1, y + y1), colors.gold, 0.033);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const at = (radius, offset) => [
        Math.sin(a) * radius + Math.cos(a) * offset,
        y + Math.cos(a) * radius - Math.sin(a) * offset,
      ];
      planar(
        out,
        s,
        'detail',
        [at(0.24, -0.02), at(0.32, -0.02), at(0.32, 0.02), at(0.24, 0.02)],
        colors.gold,
        0.062,
      );
    }
    for (const [dx, dy] of [
      [0.16, -0.06],
      [-0.13, -0.25],
    ]) {
      const n = Math.hypot(dx, dy),
        [px, py] = [(-dy / n) * 0.022, (dx / n) * 0.022];
      const hand = [
        [px, y + py],
        [-px, y - py],
        [dx - px * 0.4, y + dy - py * 0.4],
        [dx + px * 0.4, y + dy + py * 0.4],
      ];
      planar(out, s, 'detail', hand, colors.gold, 0.066);
    }
  }
}

function build(out, lod) {
  level = lod;
  streetFront(out, lod);
  portal(out, lod, { u: 9.7, half: 1.55, reach: 0.55, sill: 1.5, spring: 3.5, wide: 1.36 });
  portal(out, lod, { u: 25.2, half: 1.62, reach: 0.78, sill: 0.95, spring: 3.05, wide: 1.36, hood: true });
  gableWall(out, lod);
  sideWalls(out, lod);
  roofs(out, lod);
  dormers(out, lod);
  turret(out, lod);
  clock(out, lod);
}
export const hallSkyline = (out) => build(out, 0);
export const hallDistrict = (out) => build(out, 1);
export const hallStreet = (out) => build(out, 2);
export const hallCloseup = (out) => build(out, 3);
const recipe = 'douglas-city-hall-model.mjs';
const camera = [44, 20, 47],
  lookAt = [-1.5, 5.6, 3.6];
export const hallModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  recipeDependencies: ['heritage-tower-detail-mesh.mjs', 'polygon-triangulation.mjs'],
  surfaces,
  build: hallCloseup,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'The Isle of Man’s Douglas City Hall with thin dark local rubble and pale Bath stone: a long front to Ridgeway Street with tall white sashes, a stepped gable, red tiled roofs, two stone doorways and a square lantern clock, and at the John Street corner a round-headed gable over an ashlar window bay beside a square turret with a bell-shaped lead roof.',
  camera,
  lookAt,
  sunDirection: [38, 42, 40],
  mediumFiContext: {
    scale: 1.1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  buildingCutout: {
    outline: ring,
    outlines: [ring],
    minimumCoverage: 0.92,
    basis: 'Mapped civic building outline on Ridgeway Street and John Street.',
  },
  embeddedCanonicalGraphs: [
    'stone_limestone_raw',
    'concrete_plain',
    'tile_flat',
    'metal_painted',
    'wood_plain',
  ],
  qaCameras: [
    { name: 'ridgeway-street-gable-and-clock', position: [25.5, 3.2, 27], lookAt: [1.6, 6.4, 9.4] },
    { name: 'john-street-gable-and-turret', position: [29, 3.8, 14.5], lookAt: [13.2, 8.4, 8.4] },
    { name: 'west-range-and-porch', position: [-17.5, 3.2, 35], lookAt: [-9.5, 6.2, 11] },
    { name: 'john-street-entrance', position: [31, 6.5, -4.5], lookAt: [12, 5.6, -0.4] },
    { name: 'turret-and-returning-roofs', position: [30, 25, -27], lookAt: [0, 8, 4] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-hall-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: 'content/worldgen/source/places/' + plan.cell + '/' + plan.model + '/models/' + recipe,
    level: 'skyline',
    export: 'hallSkyline',
    errorMeters: 1.07,
    surfaces,
    authoredLevels: Object.fromEntries(
      [
        ['district', 'hallDistrict', 0.48],
        ['street', 'hallStreet', 0.16],
        ['closeup', 'hallCloseup', 0.058],
      ].map(([level, name, errorMeters]) => [level, { export: name, errorMeters, surfaces }]),
    ),
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under the repository license. Mapped footprint is ODbL. The photographer released both exact Qualla photos to the public domain; the street view of the whole front is CC BY-SA 2.0.',
};
