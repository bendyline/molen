/**
 * Pieve di San Leonardo at Cerreto Guidi: the ochre parish church beside the Medici villa, with its
 * five-arched portico under a long plain wall, the gabled nave behind it, the side door on the lane
 * and the free-standing brick bell tower with its pierced parapet and white clock.
 * +X is east, +Z south, y = 0 is the middle of the paved square. Plan lines follow OpenStreetMap;
 * heights and openings are measured in open photographs (see reference-rights/open-review.md).
 */
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cap,
  edge,
  face,
  mix,
  pairs,
  palette,
  panel,
  ring,
  surface,
  trimBlock,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.94),
  ashlar: surface('foundation', 'stone_sandstone_raw', 0.96),
  brick: surface('foundation', 'brick', 0.98),
  roof: surface('roof', 'tile_ceramic', 0.93),
  window: surface('window', 'window_grid', 0.7),
  wood: surface('door', 'wood_plain', 0.87),
  iron: surface('trim', 'metal_painted', 0.85),
  clock: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.8, metallic: 0 },
};
const c = palette({
  ochre: 'e9c573',
  foot: 'e8b85a',
  moulding: 'd9ac66',
  lane: 'dfd0a6',
  inner: 'c79f5c',
  stone: '8f8d80',
  step: '8d8c82',
  tread: 'a5a498',
  roof: 'a4795a',
  tileEdge: '6f5a49',
  glass: '7d929d',
  dark: '33302c',
  door: '6d3a26',
  gate: '9a5a33',
  iron: '4a4743',
  brick: '9c6a55',
  brickLow: 'a98a75',
  brickRed: 'a35c47',
  brickDark: '7d5243',
  rubble: '8f8777',
  clay: 'b0743f',
  bell: '4d564f',
  clock: 'e6dfca',
});
const DEEP = -3;
const FLOOR = 1.05;
const EAVE = 8.95;
const NAVE = 12.6;
const APEX = 14.5;
const TOWER_TOP = 21.9;
const TOWER_FOOT = 3.9;

// Plan: `u` runs along the west front from its north end, `t` eastward along the church
const FRONT = [
  [-0.859, -9.952],
  [0.866, 9.888],
];
const WIDTH = Math.hypot(FRONT[1][0] - FRONT[0][0], FRONT[1][1] - FRONT[0][1]);
const AXIS = [0.99956, -0.02959];
const plan = (u, t) =>
  [0, 1].map((k) => FRONT[0][k] + ((FRONT[1][k] - FRONT[0][k]) * u) / WIDTH + AXIS[k] * t);
const MIDDLE = 9.957;
const NAVE_N = 5.2;
const NAVE_S = 15.55;
const PORCH = 3;
const BACK = 33.6;
const TOWER = [
  [40.762, -1.973],
  [42.703, 2.771],
  [38.174, 4.712],
  [36.233, -0.032],
];

/** Wall as a plane seen from outside, u to the right of `a`; the lower part may lean out. */
function wallFrom(a, b, toward, batter = 0, below = 0) {
  const trial = edge(a, b);
  const w = trial.normal[0] * toward[0] + trial.normal[2] * toward[1] > 0 ? trial : edge(a, b, -1);
  if (!batter) return w;
  return { ...w, p: (u, y, d = 0) => w.p(u, y, d + batter * Math.max(0, below - y)) };
}
const oblong = (u, v, w, h) => [
  [u - w / 2, v - h / 2],
  [u + w / 2, v - h / 2],
  [u + w / 2, v + h / 2],
  [u - w / 2, v + h / 2],
];
const round = (u, v, a, b, n) =>
  Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * (i + 0.5)) / n;
    return [u + a * Math.cos(t), v + b * Math.sin(t)];
  });
const arched = (u, w, sill, spring, n, rise = w / 2) => [
  [u - w / 2, sill],
  [u + w / 2, sill],
  ...Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI * i) / n;
    return [u + (w / 2) * Math.cos(t), spring + rise * Math.sin(t)];
  }),
];
/** Flat sheet with holes in a wall plane, `d` in front of it. */
function sheet(out, slot, wall, outline, holes, d, color) {
  const all = [outline, ...holes].flat();
  const starts = [];
  holes.reduce((at, hole) => {
    starts.push(at);
    return at + hole.length;
  }, outline.length);
  const t = earcut(all.flat(), starts);
  for (let i = 0; i < t.length; i += 3) {
    const [p, q, r] = t.slice(i, i + 3).map((k) => all[k]);
    if (Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) < 1e-7) continue;
    face(
      out,
      slot,
      [p, q, r].map(([u, y]) => wall.p(u, y, d)),
      wall.normal,
      color,
    );
  }
}
/** Sides of a convex loop between two depths, looking into the loop or away from it. */
function sides(out, slot, wall, loop, near, far, color, inside = true) {
  const mid = [0, 1].map((k) => loop.reduce((s, p) => s + p[k], 0) / loop.length);
  const o = wall.p(mid[0], mid[1], 0);
  loop.forEach((a, i) => {
    const b = loop[(i + 1) % loop.length];
    const m = wall.p((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
    face(
      out,
      slot,
      [wall.p(...a, near), wall.p(...b, near), wall.p(...b, far), wall.p(...a, far)],
      m.map((v, k) => (inside ? o[k] - v : v - o[k])),
      color,
    );
  });
}
const grown = (loop, by) => {
  const us = loop.map((p) => p[0]);
  const vs = loop.map((p) => p[1]);
  const [a, b, e, f] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  return loop.map(([u, v]) => [
    (a + b) / 2 + ((u - (a + b) / 2) * (b - a + 2 * by)) / (b - a),
    (e + f) / 2 + ((v - (e + f) / 2) * (f - e + 2 * by)) / (f - e),
  ]);
};
/** Opening with a flat stone frame; near levels get a real recess, whose loop is returned. */
function opening(out, lod, wall, loop, look) {
  const { fill, slot = 'window', trim = 0.24, stone = c.stone, depth = 0.26, bars } = look;
  const outer = trim ? grown(loop, trim) : loop;
  if (lod < 2) {
    if (lod === 1 && trim) sheet(out, 'ashlar', wall, outer, [], 0.05, stone);
    sheet(out, slot, wall, loop, [], 0.1, fill);
    return null;
  }
  if (trim) {
    sheet(out, 'ashlar', wall, outer, [loop], 0.07, stone);
    sides(out, 'ashlar', wall, outer, 0, 0.07, stone, false);
  }
  sides(out, trim ? 'ashlar' : (look.jamb ?? 'wall'), wall, loop, trim ? 0.07 : 0, -depth, stone);
  sheet(out, slot, wall, loop, [], -depth, fill);
  bars?.(wall, loop, -depth);
  return loop;
}
const extent = (loop) => [
  Math.min(...loop.map((p) => p[0])),
  Math.max(...loop.map((p) => p[0])),
  Math.min(...loop.map((p) => p[1])),
  Math.max(...loop.map((p) => p[1])),
];
/** Iron grille in front of a pane. */
const grille = (out, lod, step) => (wall, loop, d) => {
  if (lod < 3) return;
  const [a, b, e, f] = extent(loop);
  const n = Math.round((b - a) / step);
  const m = Math.round((f - e) / step);
  for (let i = 1; i < n; i++) {
    const u = mix(a, b, i / n);
    panel(out, 'iron', wall, u - 0.018, u + 0.018, e, f, d + 0.12, c.iron);
  }
  for (let j = 1; j < m; j++) {
    const v = mix(e, f, j / m);
    panel(out, 'iron', wall, a, b, v - 0.018, v + 0.018, d + 0.16, c.iron);
  }
};
const spot = ([x, z], y) => [x, y, z];
const plate = (out, slot, points, color, target = up) => face(out, slot, points, target, color);

/** Wooden door with panels, seen in the plane of its opening. */
const boards = (out, lod, color) => (wall, loop, d) => {
  const [a, b, e, f] = extent(loop);
  const mid = (a + b) / 2;
  panel(out, 'wood', wall, mid - 0.025, mid + 0.025, e, f - 0.06, d + 0.05, c.dark);
  if (lod < 3) return;
  for (const [u, v] of [
    [a + 0.12, mid - 0.1],
    [mid + 0.1, b - 0.12],
  ])
    for (const [s, t] of [
      [0.06, 0.28],
      [0.34, 0.8],
    ])
      panel(out, 'wood', wall, u, v, mix(e, f, s), mix(e, f, t), d + 0.05, color);
};
function portal(out, lod, wall, u, sill, w, h, crown = 0.3) {
  const loop = oblong(u, sill + h / 2, w, h);
  const hole = opening(out, lod, wall, loop, {
    fill: c.door,
    slot: 'wood',
    trim: 0.22,
    bars: boards(out, lod, c.gate),
  });
  if (lod > 1) {
    const half = w / 2 + 0.24;
    trimBlock(
      out,
      'ashlar',
      wall,
      u - half,
      u + half,
      sill + h + 0.22,
      sill + h + 0.42,
      0,
      0.1,
      c.stone,
    );
    trimBlock(
      out,
      'ashlar',
      wall,
      u - half - 0.16,
      u + half + 0.16,
      sill + h + 0.42,
      sill + h + 0.56,
      0,
      crown,
      c.stone,
    );
  }
  return hole;
}
function lunette(out, lod, wall, u, base, r, grow = 0.26) {
  const n = [4, 6, 12, 16][lod];
  const glass = [
    [u - r, base],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI - (Math.PI * i) / n;
      return [u + r * Math.cos(a), base + r * 0.9 * Math.sin(a)];
    }).slice(1, -1),
    [u + r, base],
  ];
  if (lod < 2) {
    sheet(out, 'window', wall, glass, [], 0.06, c.glass);
    return null;
  }
  const recess = glass.map(([x, y]) => [u + (x - u) * (1 + grow / r), y + (y - base) * grow]);
  sides(out, 'wall', wall, recess, 0, -0.32, c.ochre);
  sheet(out, 'wall', wall, recess, [glass], -0.32, c.ochre);
  sides(out, 'wall', wall, glass, -0.32, -0.36, c.ochre);
  sheet(out, 'window', wall, glass, [], -0.36, c.glass);
  if (lod > 2)
    for (const k of [-0.36, 0.36])
      panel(
        out,
        'iron',
        wall,
        u + k * r - 0.025,
        u + k * r + 0.025,
        base,
        base + r * 0.82,
        -0.32,
        c.iron,
      );
  return recess;
}

/** Long front wall with five arches, the low passage at the north and the house door at the south. */
function portico(out, lod) {
  const wall = wallFrom(...FRONT, [-1, 0]);
  const n = [4, 6, 12, 18][lod];
  const holes = [];
  const arches = [-5.6, -2.5, 0.55, 3.65, 6.6].map((v) => v + MIDDLE);
  const depth = -0.42;
  for (const [i, u] of arches.entries()) {
    const sill = i === 2 ? FLOOR : 1.22;
    const loop = arched(u, 2.12, sill, 3.84, n);
    if (lod === 0) {
      sheet(out, 'wall', wall, loop, [], 0.08, c.inner);
      continue;
    }
    holes.push(loop);
    sides(out, 'wall', wall, loop, 0, depth, c.ochre);
    if (lod > 1 && i !== 2)
      trimBlock(
        out,
        'ashlar',
        wall,
        u - 1.14,
        u + 1.14,
        sill - 0.09,
        sill + 0.02,
        depth,
        0.07,
        c.stone,
      );
  }
  const passage = arched(1.26, 2.1, -1.1, 2.3, n, 0.67);
  if (lod === 0) sheet(out, 'wall', wall, passage, [], 0.08, c.dark);
  else {
    holes.push(passage);
    sides(out, 'wall', wall, passage, 0, depth, c.ochre);
    panel(out, 'wall', wall, 0.21, 2.31, -1.1, 2.97, -2.6, c.inner);
    const [a, b] = [0.21, 2.31];
    for (const [u, k] of [
      [a, 1],
      [b, -1],
    ]) {
      const run = wall.p(1, 0).map((v, j) => (v - wall.p(0, 0)[j]) * k);
      plate(
        out,
        'wall',
        [
          wall.p(u, -1.1, depth),
          wall.p(u, -1.1, -2.6),
          wall.p(u, 2.97, -2.6),
          wall.p(u, 2.97, depth),
        ],
        c.inner,
        run,
      );
    }
    plate(
      out,
      'wall',
      [
        wall.p(a, 2.97, depth),
        wall.p(b, 2.97, depth),
        wall.p(b, 2.97, -2.6),
        wall.p(a, 2.97, -2.6),
      ],
      c.inner,
      [0, -1, 0],
    );
    if (lod > 1) {
      panel(out, 'wood', wall, 1.35, 2.2, -0.5, 1.75, -2.55, c.dark);
      panel(out, 'window', wall, 0.4, 1.05, 0.7, 1.7, -2.55, c.glass);
    }
  }
  // House door, arched, on the higher paving
  const gate = arched(MIDDLE + 9.05, 1.6, 0.6, 3.05, n);
  holes.push(
    opening(out, lod, wall, gate, {
      fill: c.gate,
      slot: 'wood',
      trim: 0.13,
      depth: 0.22,
      bars: boards(out, lod, c.door),
    }),
  );
  for (const v of [-5.5, -2.42, 3.65, 6.6])
    if (lod > 0)
      holes.push(
        opening(out, lod, wall, oblong(MIDDLE + v, 6.97, 1.02, 0.56), {
          fill: c.glass,
          trim: 0,
          depth: 0.16,
          stone: c.moulding,
          bars: grille(out, lod, 0.25),
        }),
      );
  const all = holes.filter(Boolean);
  const [low, high] = [
    all.filter((h) => extent(h)[3] < 5.2),
    all.filter((h) => extent(h)[3] > 5.2),
  ];
  sheet(
    out,
    'wall',
    wall,
    [
      [0, DEEP],
      [WIDTH, DEEP],
      [WIDTH, 5.2],
      [0, 5.2],
    ],
    low,
    0,
    c.ochre,
  );
  sheet(
    out,
    'wall',
    wall,
    [
      [0, 5.2],
      [WIDTH, 5.2],
      [WIDTH, EAVE],
      [0, EAVE],
    ],
    high,
    0,
    c.ochre,
  );
  // Tiled top of the wall with clay spouts under it
  trimBlock(out, 'roof', wall, 0, WIDTH, EAVE, EAVE + 0.16, -0.62, 0.16, c.tileEdge);
  panel(
    out,
    'wall',
    { ...wall, normal: wall.normal.map((v) => -v) },
    0,
    WIDTH,
    8.1,
    EAVE,
    -0.5,
    c.ochre,
  );
  if (lod > 1)
    for (const v of [-7, -3.9, -1, 2.1, 5.1, 8.05])
      beam(
        out,
        'roof',
        wall.p(MIDDLE + v, 8.32, -0.05),
        wall.p(MIDDLE + v, 8.22, 0.4),
        0.2,
        0.2,
        c.clay,
      );
  // Roof of the portico and the end walls
  const roofTop = [plan(0, 0.4), plan(WIDTH, 0.4), plan(WIDTH, PORCH), plan(0, PORCH)];
  plate(
    out,
    'roof',
    [spot(roofTop[0], 8.2), spot(roofTop[1], 8.2), spot(roofTop[2], 8.6), spot(roofTop[3], 8.6)],
    c.roof,
  );
  for (const [u, toward] of [
    [0, [0, -1]],
    [WIDTH, [0, 1]],
  ]) {
    const side = wallFrom(plan(u, 0), plan(u, PORCH), toward);
    panel(out, 'wall', side, 0, side.length, DEEP, u ? EAVE : EAVE, 0, u ? c.ochre : c.lane);
  }
  if (lod === 0) return;
  // Porch room: floor, ceiling and the church wall with three doors
  const [a, b] = [2.75, 17.9];
  const back = wallFrom(plan(a, PORCH), plan(b, PORCH), [-1, 0]);
  const doors = [-5.8, 0.5, 6.8].map((v, i) => {
    const big = i === 1;
    return portal(out, lod, back, MIDDLE + v - a, FLOOR, big ? 1.5 : 1.35, big ? 2.75 : 2.6);
  });
  sheet(
    out,
    'wall',
    back,
    [
      [0, FLOOR - 0.08],
      [back.length, FLOOR - 0.08],
      [back.length, 5.4],
      [0, 5.4],
    ],
    doors.filter(Boolean),
    0,
    c.inner,
  );
  const [p, q, r, s] = [plan(a, 0.4), plan(b, 0.4), plan(b, PORCH), plan(a, PORCH)];
  plate(
    out,
    'ashlar',
    [p, q, r, s].map((v) => spot(v, FLOOR)),
    c.tread,
  );
  plate(
    out,
    'wall',
    [p, q, r, s].map((v) => spot(v, 5.4)),
    c.inner,
    [0, -1, 0],
  );
  for (const [u, toward] of [
    [a, [0, 1]],
    [b, [0, -1]],
  ]) {
    const side = wallFrom(plan(u, 0.4), plan(u, PORCH), toward);
    panel(out, 'wall', side, 0, side.length, FLOOR, 5.4, 0, c.inner);
  }
  const steps = lod > 1 ? 5 : 2;
  for (let i = 0; i < steps; i++) {
    const reach = mix(1.15, 0.1, i / (steps - 1));
    const wide = i < steps - 2 || lod < 2 ? 1.3 : 1.05;
    trimBlock(
      out,
      'ashlar',
      wall,
      arches[2] - wide,
      arches[2] + wide,
      i ? (FLOOR * i) / steps : DEEP,
      (FLOOR * (i + 1)) / steps,
      depth,
      reach,
      i % 2 ? c.step : c.tread,
    );
  }
}

/** Gable front of the nave above the portico roof. */
function gable(out, lod) {
  const [a, b] = [plan(NAVE_N, PORCH), plan(NAVE_S, PORCH)];
  const wall = wallFrom(a, b, [-1, 0]);
  const w = wall.length;
  const mid = w / 2;
  const eye = round(mid, 10.5, 0.78, 0.78, [6, 8, 18, 28][lod]);
  const outline = [
    [0, 8.3],
    [w, 8.3],
    [w, NAVE],
    [mid, APEX],
    [0, NAVE],
  ];
  let holes = [];
  if (lod < 2) sheet(out, 'window', wall, eye, [], 0.08, c.glass);
  else {
    const rim = round(mid, 10.5, 1.04, 1.04, eye.length);
    sheet(out, 'wall', wall, rim, [eye], 0.09, c.moulding);
    sides(out, 'wall', wall, rim, 0, 0.09, c.moulding, false);
    sides(out, 'wall', wall, eye, 0.09, -0.25, c.moulding);
    sheet(out, 'window', wall, eye, [], -0.25, c.glass);
    holes = [eye];
  }
  sheet(out, 'wall', wall, outline, holes, 0, c.ochre);
  if (lod === 0) return;
  for (const [u, v] of [
    [0, 0.72],
    [w - 0.72, w],
  ]) {
    trimBlock(out, 'wall', wall, u, v, 8.3, 11.75, 0, 0.1, c.moulding);
    if (lod > 1)
      trimBlock(out, 'wall', wall, u - 0.05, v + 0.05, 11.45, 11.75, 0, 0.16, c.moulding);
  }
  trimBlock(out, 'wall', wall, -0.05, w + 0.05, 11.75, 12.02, 0, 0.14, c.moulding);
  trimBlock(out, 'wall', wall, -0.15, w + 0.15, 12.3, 12.52, 0, 0.36, c.moulding);
  if (lod < 2) return;
  for (const [u, v] of [
    [-0.15, mid],
    [w + 0.15, mid],
  ]) {
    beam(
      out,
      'wall',
      wall.p(u, NAVE - 0.05, 0.13),
      wall.p(v, APEX - 0.08, 0.13),
      0.3,
      0.26,
      c.moulding,
    );
  }
  if (lod < 3) return;
  // Trace of the older roof
  for (const k of [-1, 1])
    beam(
      out,
      'wall',
      wall.p(mid + k * 4.3, 10.72, 0.02),
      wall.p(mid + k * 1.12, 11.55, 0.02),
      0.07,
      0.07,
      c.foot,
    );
}

/** Gabled roof between two eaves lines, with a dark tile edge. */
function saddle(out, lod, u0, u1, t0, t1, eave, top) {
  const over = 0.38;
  const mid = (u0 + u1) / 2;
  const fall = (top - eave) / (mid - u0);
  const [n, s] = [u0 - over, u1 + over];
  const low = eave + 0.16 - over * fall;
  const high = top + 0.16;
  const [w, e] = [t0 - 0.42, t1 + 0.3];
  const at = (u, t, y) => spot(plan(u, t), y);
  for (const [u, k] of [
    [n, -1],
    [s, 1],
  ]) {
    plate(out, 'roof', [at(u, w, low), at(u, e, low), at(mid, e, high), at(mid, w, high)], c.roof);
    plate(
      out,
      'roof',
      [at(u, w, low - 0.16), at(u, e, low - 0.16), at(u, e, low), at(u, w, low)],
      c.tileEdge,
      [0, 0, k],
    );
    for (const [t, way] of [
      [w, -1],
      [e, 1],
    ])
      plate(
        out,
        'roof',
        [at(u, t, low - 0.16), at(mid, t, high - 0.16), at(mid, t, high), at(u, t, low)],
        c.tileEdge,
        [way, 0, 0],
      );
    if (lod > 0)
      plate(
        out,
        'wood',
        [
          at(u, w, low - 0.16),
          at(u, e, low - 0.16),
          at(mid, e, high - 0.16),
          at(mid, w, high - 0.16),
        ],
        c.tileEdge,
        [0, -1, 0],
      );
  }
  if (lod > 1) beam(out, 'roof', at(mid, w, high), at(mid, e, high), 0.3, 0.2, c.tileEdge);
}
/** Lean-to roof: a sheet between four corners given as [u, t, y], with its tile edge. */
function lean(out, corners, fascia) {
  const at = ([u, t, y]) => spot(plan(u, t), y);
  plate(out, 'roof', corners.map(at), c.roof);
  for (const [i, target] of fascia) {
    const [a, b] = [corners[i], corners[(i + 1) % 4]];
    plate(
      out,
      'roof',
      [at([a[0], a[1], a[2] - 0.16]), at([b[0], b[1], b[2] - 0.16]), at(b), at(a)],
      c.tileEdge,
      target,
    );
  }
}

function church(out, lod) {
  portico(out, lod);
  gable(out, lod);
  saddle(out, lod, NAVE_N, NAVE_S, PORCH, BACK, NAVE, APEX);
  const long = (u, t0, t1, toward) => wallFrom(plan(u, t0), plan(u, t1), toward);
  // Nave walls over the aisle and to the garden, each with half-round windows under the eaves
  const wide = [
    { wall: long(NAVE_N, PORCH, BACK, [0, -1]), foot: 8.2, color: c.ochre },
    { wall: long(NAVE_S, PORCH, BACK, [0, 1]), foot: DEEP, color: c.ochre },
  ];
  for (const { wall, foot, color } of wide) {
    const holes = lod
      ? [12.5, 19.5, 26.6].map((t) => lunette(out, lod, wall, t, 10.35, 0.95)).filter(Boolean)
      : [];
    sheet(
      out,
      'wall',
      wall,
      [
        [0, foot],
        [wall.length, foot],
        [wall.length, NAVE],
        [0, NAVE],
      ],
      holes,
      0,
      color,
    );
  }
  const end = wallFrom(plan(NAVE_N, BACK), plan(NAVE_S, BACK), [1, 0]);
  const w = end.length;
  sheet(
    out,
    'wall',
    end,
    [
      [0, 8.6],
      [w, 8.6],
      [w, NAVE],
      [w / 2, APEX],
      [0, NAVE],
    ],
    [],
    0,
    c.ochre,
  );
  // Aisle with the side door to the lane
  const SAC = 29.6;
  const lane = long(0, PORCH, SAC, [0, -1]);
  const at = (t) => t - PORCH;
  const holes = [];
  if (lod > 0) {
    holes.push(portal(out, lod, lane, at(23.1), 1.15, 1.4, 3.15, 0.34));
    holes.push(lunette(out, lod, lane, at(23.1), 6, 0.88));
    holes.push(lunette(out, lod, lane, at(28.7), 4.1, 0.58));
    if (lod > 1)
      for (const [t, y, wide2, tall] of [
        [26.2, 5.4, 0.75, 1.95],
        [19.4, 6.1, 1.2, 2.35],
      ]) {
        const loop = oblong(at(t), y, wide2, tall);
        sides(out, 'wall', lane, loop, 0, -0.06, c.lane);
        sheet(out, 'wall', lane, loop, [], -0.06, c.lane);
        holes.push(loop);
      }
    const steps = lod > 1 ? 4 : 1;
    for (let i = 0; i < steps; i++) {
      const half = mix(3.1, 1.55, steps > 1 ? i / (steps - 1) : 0.6);
      const reach = mix(1.75, 0.6, steps > 1 ? i / (steps - 1) : 0.6);
      trimBlock(
        out,
        'ashlar',
        lane,
        at(23.1) - half,
        at(23.1) + half,
        i ? 0.4 + 0.19 * i : DEEP,
        0.4 + (0.75 * (i + 1)) / steps,
        0,
        reach,
        i % 2 ? c.step : c.tread,
      );
    }
    if (lod > 1)
      for (const t of [17.4, 29.45])
        beam(out, 'iron', lane.p(at(t), 0.3, 0.09), lane.p(at(t), 8.2, 0.09), 0.11, 0.11, c.iron);
  }
  sheet(
    out,
    'wall',
    lane,
    [
      [0, DEEP],
      [lane.length, DEEP],
      [lane.length, 8.3],
      [0, 8.3],
    ],
    holes.filter(Boolean),
    0,
    c.lane,
  );
  lean(
    out,
    [
      [-0.35, PORCH, 8.36],
      [-0.35, SAC, 8.36],
      [NAVE_N, SAC, 9.75],
      [NAVE_N, PORCH, 9.75],
    ],
    [[0, [0, 0, -1]]],
  );
  const cheek = wallFrom(plan(0, PORCH), plan(NAVE_N, PORCH), [-1, 0]);
  sheet(
    out,
    'wall',
    cheek,
    [
      [0, 8.1],
      [cheek.length, 8.1],
      [cheek.length, 9.72],
      [0, 8.34],
    ],
    [],
    0,
    c.ochre,
  );
  // Sacristy at the northeast corner, a storey higher than the aisle
  const EAST = 35.2;
  const top = 9.9;
  const sac = [long(0, SAC, EAST, [0, -1]), wallFrom(plan(0, EAST), plan(NAVE_N, EAST), [1, 0])];
  const windows = lod
    ? [
        opening(out, lod, sac[1], oblong(2.3, 4.9, 1.15, 1.7), {
          fill: c.dark,
          trim: 0.12,
          bars: grille(out, lod, 0.22),
        }),
        opening(out, lod, sac[1], oblong(2.3, 8.3, 0.6, 0.85), { fill: c.glass, trim: 0 }),
      ]
    : [];
  for (const [i, wall] of sac.entries())
    sheet(
      out,
      'wall',
      wall,
      [
        [0, DEEP],
        [wall.length, DEEP],
        [wall.length, top],
        [0, top],
      ],
      i ? windows.filter(Boolean) : [],
      0,
      c.ochre,
    );
  const step = wallFrom(plan(0, SAC), plan(NAVE_N, SAC), [-1, 0]);
  panel(out, 'wall', step, 0, step.length, 8.2, top, 0, c.ochre);
  lean(
    out,
    [
      [-0.35, SAC - 0.3, top + 0.06],
      [-0.35, EAST + 0.35, top + 0.06],
      [NAVE_N, EAST + 0.35, top + 1.3],
      [NAVE_N, SAC - 0.3, top + 1.3],
    ],
    [
      [0, [0, 0, -1]],
      [1, [1, 0, 0]],
      [3, [-1, 0, 0]],
    ],
  );
  for (const [t, toward] of [
    [SAC, [-1, 0]],
    [EAST, [1, 0]],
  ]) {
    const g = wallFrom(plan(0, t), plan(NAVE_N, t), toward);
    const lift = g.p(0, 0)[2] < g.p(g.length, 0)[2] ? [top, top + 1.2] : [top + 1.2, top];
    sheet(
      out,
      'wall',
      g,
      [
        [0, top],
        [g.length, top],
        [g.length, lift[1] + 0.001],
        [0, lift[0] + 0.001],
      ],
      [],
      0,
      c.ochre,
    );
  }
  const tail = long(NAVE_N, BACK, EAST, [0, 1]);
  panel(out, 'wall', tail, 0, tail.length, 8.6, top + 1.2, 0, c.ochre);
  // Low choir bay behind the nave
  const FAR = 36.42;
  const low = 8.75;
  const bay = [
    long(NAVE_N, EAST, FAR, [0, -1]),
    wallFrom(plan(NAVE_N, FAR), plan(NAVE_S, FAR), [1, 0]),
    long(NAVE_S, BACK, FAR, [0, 1]),
  ];
  for (const [i, wall] of bay.entries()) {
    panel(out, 'wall', wall, 0, wall.length, DEEP, low, 0, c.ochre);
    if (i === 1) continue;
    // Side under the sloping roof, highest at the nave
    const rise = (u) => {
      const [x, , z] = wall.p(u, 0);
      const t = (x - FRONT[0][0]) * AXIS[0] + (z - FRONT[0][1]) * AXIS[1];
      return low + 0.05 + (0.9 * (FAR + 0.35 - t)) / (FAR + 0.35 - BACK);
    };
    const u = wall.length;
    sheet(
      out,
      'wall',
      wall,
      [
        [0, low],
        [u, low],
        [u, rise(u)],
        [0, rise(0)],
      ],
      [],
      0,
      c.ochre,
    );
  }
  lean(
    out,
    [
      [NAVE_N - 0.3, FAR + 0.35, low + 0.05],
      [NAVE_S + 0.3, FAR + 0.35, low + 0.05],
      [NAVE_S + 0.3, BACK, low + 0.95],
      [NAVE_N - 0.3, BACK, low + 0.95],
    ],
    [
      [0, [1, 0, 0]],
      [1, [0, 0, 1]],
      [3, [0, 0, -1]],
    ],
  );
  // House south of the portico, against the villa
  const s0 = plan(NAVE_S, PORCH);
  const s1 = plan(WIDTH, PORCH);
  const e1 = [9.924, 9.241];
  const e0 = [9.708, 5.575];
  const west = wallFrom(s0, s1, [-1, 0]);
  const high = 10.95;
  const niche = arched(18.07 - NAVE_S, 1.4, 9.2, 9.95, [4, 6, 10, 14][lod]);
  if (lod > 1) {
    sides(out, 'wall', west, niche, 0, -0.45, c.ochre);
    sheet(out, 'wall', west, niche, [], -0.45, c.inner);
  }
  sheet(
    out,
    'wall',
    west,
    [
      [0, 8.3],
      [west.length, 8.3],
      [west.length, high + 0.12],
      [0, high + 0.12],
    ],
    lod > 1 ? [niche] : [],
    0,
    c.ochre,
  );
  const flank = wallFrom(s1, e1, [0, 1]);
  panel(out, 'wall', flank, 0, flank.length, DEEP, high, 0, c.ochre);
  const rear = wallFrom(e0, e1, [1, 0]);
  panel(out, 'wall', rear, 0, rear.length, DEEP, high, 0, c.ochre);
  const cover = [plan(NAVE_S, PORCH - 0.35), plan(WIDTH, PORCH - 0.35), [10.2, 9.45], [10.0, 5.4]];
  plate(
    out,
    'roof',
    [
      spot(cover[0], high + 0.1),
      spot(cover[1], high + 0.1),
      spot(cover[2], high + 0.75),
      spot(cover[3], high + 0.75),
    ],
    c.roof,
  );
  const lip = wallFrom(cover[0], cover[1], [-1, 0]);
  panel(out, 'roof', lip, 0, lip.length, high - 0.06, high + 0.1, 0, c.tileEdge);
  sheet(
    out,
    'wall',
    flank,
    [
      [0, high],
      [flank.length, high],
      [flank.length, flank.p(0, 0)[0] < flank.p(1, 0)[0] ? high + 0.74 : high + 0.12],
      [0, flank.p(0, 0)[0] < flank.p(1, 0)[0] ? high + 0.12 : high + 0.74],
    ],
    [],
    0,
    c.ochre,
  );
  panel(out, 'wall', rear, 0, rear.length, high, high + 0.74, 0, c.ochre);
  if (lod < 1) return;
  // Clay finial and iron cross on the gable
  const peak = spot(plan((NAVE_N + NAVE_S) / 2, PORCH - 0.25), 0);
  ring(
    out,
    'roof',
    [peak[0], peak[2]],
    [
      [APEX + 0.1, 0.34],
      [APEX + 0.45, 0.2],
      [APEX + 0.85, 0.05],
    ],
    lod > 1 ? 10 : 6,
    c.clay,
  );
  const cross = (y0, y1, z0, z1) =>
    beam(out, 'iron', [peak[0], y0, peak[2] + z0], [peak[0], y1, peak[2] + z1], 0.05, 0.05, c.iron);
  cross(APEX + 0.8, APEX + 2.1, 0, 0);
  cross(APEX + 1.65, APEX + 1.65, -0.38, 0.38);
}

/** Bell tower: rubble foot, light brick shaft, red belfry stage and a parapet with pointed holes. */
function tower(out, lod) {
  const T = (y) => TOWER_TOP - y;
  const out4 = [
    [0.92, -0.38],
    [0.38, 0.92],
    [-0.92, 0.38],
    [-0.38, -0.92],
  ];
  const line = T(9.1);
  for (const [i, a] of TOWER.entries()) {
    const side = wallFrom(a, TOWER[(i + 1) % 4], out4[i]);
    const w = side.length;
    // Lower stage widens toward the ground; the faces meet at the corners
    const wall = {
      ...side,
      p: (u, y, d = 0) => {
        const e = 0.012 * Math.max(0, line - y);
        return side.p(u + (1.03 * e * (2 * u - w)) / w, y, d + e);
      },
    };
    const mid = w / 2;
    const north = i === 3;
    const n = [4, 6, 12, 18][lod];
    const bell = arched(mid, 1.5, T(6.15), T(3.8), n);
    const holes = [];
    if (lod === 0) sheet(out, 'window', wall, bell, [], 0.06, c.dark);
    else {
      holes.push(bell);
      sides(out, 'brick', wall, bell, 0, -0.7, c.brickDark);
      if (lod > 1) {
        const arc = arched(mid, 1.5, T(3.8), T(3.8), n).slice(2);
        const wide = arc.map(([u, y]) => [mid + (u - mid) * 1.38, T(3.8) + (y - T(3.8)) * 1.38]);
        sheet(out, 'brick', wall, [...arc, ...[...wide].reverse()], [], 0.045, c.brickRed);
      }
    }
    const top = T(1.25);
    sheet(
      out,
      'brick',
      wall,
      [
        [0, line],
        [w, line],
        [w, top],
        [0, top],
      ],
      holes,
      0,
      c.brick,
    );
    const foot = [];
    if (lod > 1 && north) {
      const door = arched(mid + 0.4, 0.95, TOWER_FOOT + 0.1, TOWER_FOOT + 1.5, 10);
      foot.push(
        opening(out, lod, wall, door, {
          fill: c.gate,
          slot: 'wood',
          trim: 0.16,
          stone: c.brickRed,
          bars: boards(out, lod, c.door),
        }),
      );
      foot.push(
        opening(out, lod, wall, oblong(mid + 0.95, T(14.9), 0.36, 0.5), { fill: c.dark, trim: 0 }),
      );
    }
    const rubble = TOWER_FOOT + 2.7;
    sheet(
      out,
      'ashlar',
      wall,
      [
        [0, DEEP],
        [w, DEEP],
        [w, rubble],
        [0, rubble],
      ],
      foot.slice(0, 1),
      0,
      c.rubble,
    );
    sheet(
      out,
      'brick',
      wall,
      [
        [0, rubble],
        [w, rubble],
        [w, line],
        [0, line],
      ],
      foot.slice(1),
      0,
      c.brickLow,
    );
    // Clock with twelve lilies, on the lane side and the garden side
    if (i % 2 === 1) {
      const m = [8, 12, 24, 36][lod];
      sheet(out, 'clock', wall, round(mid, T(7.75), 0.98, 0.98, m), [], 0.07, c.clock);
      if (lod > 1) {
        const rim = round(mid, T(7.75), 1.1, 1.1, m);
        sheet(out, 'brick', wall, rim, [round(mid, T(7.75), 0.98, 0.98, m)], 0.1, c.brickRed);
        sides(out, 'brick', wall, rim, 0, 0.1, c.brickRed, false);
        const ray = (r0, r1, t, wide, color, d) => {
          const [s, k] = [Math.sin(t), Math.cos(t)];
          const p = (r, e) => wall.p(mid + r * s + e * k, T(7.75) + r * k - e * s, d);
          plate(
            out,
            'iron',
            [p(r0, -wide), p(r1, -wide), p(r1, wide), p(r0, wide)],
            color,
            wall.normal,
          );
        };
        for (let h = 0; h < 12; h++) ray(0.6, 0.86, (h * Math.PI) / 6, 0.035, c.gate, 0.105);
        ray(-0.12, 0.76, 0.02, 0.035, c.dark, 0.14);
        ray(-0.1, 0.5, Math.PI + 0.05, 0.045, c.dark, 0.14);
      }
    }
    if (lod > 1) {
      trimBlock(
        out,
        'brick',
        wall,
        -0.08,
        w + 0.08,
        line - 0.12,
        line + 0.12,
        0,
        0.12,
        c.brickDark,
      );
      trimBlock(out, 'brick', wall, -0.12, w + 0.12, top - 0.2, top, 0, 0.14, c.brickDark);
      for (const [u, y] of [
        [0.9, 2.1],
        [w - 0.9, 2.1],
        [0.8, 5.2],
        [w - 0.8, 5.2],
        [1.4, 11.2],
        [2.3, 12.9],
        [3.6, 10.4],
        [3.9, 14],
      ])
        sheet(out, 'brick', wall, oblong(u, T(y), 0.2, 0.2), [], 0.04, c.dark);
      if (north) {
        const arc = Array.from({ length: 9 }, (_, k) => {
          const t = Math.PI * (0.12 + (0.76 * k) / 8);
          return [mid + 0.95 + 1.5 * Math.cos(t), T(15.6) + 1.45 * Math.sin(t)];
        });
        for (const [p, q] of pairs(arc))
          beam(out, 'brick', wall.p(...p, 0.02), wall.p(...q, 0.02), 0.09, 0.34, c.brickRed);
      }
    }
    // Parapet with eight pointed openings
    const deck = top;
    const crown = T(0);
    const cuts = [];
    if (lod > 1)
      for (let k = 0; k < 8; k++) {
        const u = 0.42 + ((w - 0.84) * (k + 0.5)) / 8;
        const h = 0.19;
        cuts.push([
          [u - h, deck + 0.3],
          [u + h, deck + 0.3],
          [u + h, deck + 0.68],
          [u, deck + 0.98],
          [u - h, deck + 0.68],
        ]);
      }
    const outer = [
      [-0.06, deck],
      [w + 0.06, deck],
      [w + 0.06, crown],
      [-0.06, crown],
    ];
    sheet(out, 'brick', wall, outer, cuts, 0.06, c.brickRed);
    if (lod > 0) {
      const inside = { ...wall, normal: wall.normal.map((v) => -v) };
      sheet(out, 'brick', inside, outer, cuts, -0.24, c.brickRed);
      for (const cut of cuts) sides(out, 'brick', wall, cut, 0.06, -0.24, c.brickDark);
    }
    trimBlock(out, 'brick', wall, -0.1, w + 0.1, crown, crown + 0.12, -0.3, 0.13, c.brickDark);
  }
  cap(out, 'ashlar', TOWER, T(1.25) + 0.02, c.rubble);
  if (lod < 1) return;
  const mid = [0, 1].map((k) => TOWER.reduce((s, p) => s + p[k], 0) / 4);
  cap(out, 'ashlar', TOWER, T(6.2), c.rubble);
  // Bell in the open belfry
  const y = T(5.3);
  ring(
    out,
    'iron',
    mid,
    [
      [y - 0.45, 0.52],
      [y - 0.1, 0.38],
      [y + 0.35, 0.3],
      [y + 0.55, 0.06],
    ],
    lod > 1 ? 14 : 6,
    c.bell,
  );
  if (lod > 1) {
    const [a, b] = [TOWER[3], TOWER[0]];
    const dir = [b[0] - a[0], b[1] - a[1]].map((v) => v / 5.06);
    const p = (k) => [mid[0] + dir[0] * k, y + 0.72, mid[1] + dir[1] * k];
    beam(out, 'wood', p(-2.2), p(2.2), 0.24, 0.3, c.dark);
    sphere(out, 'iron', [mid[0], y - 0.5, mid[1]], [0.11, 0.14, 0.11], c.bell, 6, 4);
  }
}

function build(out, lod) {
  church(out, lod);
  tower(out, lod);
}
const ground = { grade: -0.6 };
export const buildSkyline = outward((out) => build(out, 0), ground);
export const buildDistrict = outward((out) => build(out, 1), ground);
export const buildStreet = outward((out) => build(out, 2), ground);
export const buildCloseup = outward((out) => build(out, 3), ground);
export const buildMaster = buildCloseup;
