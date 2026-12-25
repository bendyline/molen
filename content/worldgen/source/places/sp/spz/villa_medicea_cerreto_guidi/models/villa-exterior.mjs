/**
 * Villa Medicea di Cerreto Guidi: the plain cream house with its stone window frames and deep eaves,
 * the garden front with its two tiers of loggias, the lawn terrace in front of the door and the four
 * brick flights ("ponti medicei") that climb to it from the street.
 * +X is east, +Z south, y = 0 is the lawn. Plan lines follow OpenStreetMap; heights and openings are
 * measured in open photographs (see reference-rights/open-review.md).
 */
import {
  beam,
  beamPath,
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
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.94),
  ashlar: surface('foundation', 'stone_sandstone_raw', 0.98),
  brick: surface('foundation', 'brick', 0.98),
  roof: surface('roof', 'tile_ceramic', 0.94),
  window: surface('window', 'window_grid', 0.71),
  wood: surface('door', 'wood_plain', 0.89),
  iron: surface('trim', 'metal_painted', 0.86),
  lawn: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};
const c = palette({
  cream: 'eadcb2',
  foot: 'e6cf96',
  garden: 'ded6cd',
  gardenShade: 'b9b1a8',
  patch: 'b99c72',
  stone: '8f8d80',
  arms: '857a63',
  step: '8d8c82',
  tread: 'a5a498',
  coping: 'a9a696',
  brick: 'b0644a',
  brickDark: '8f5341',
  lichen: '98907f',
  weathered: '9d8272',
  damp: '96685a',
  red: 'a2503f',
  rust: '6b3f34',
  roof: 'a4795a',
  tileEdge: '6f5a49',
  rafter: '4b3d32',
  soffit: '6a5746',
  chimney: 'b8ab92',
  glass: '77858c',
  casement: 'a5713f',
  dark: '33302c',
  door: 'a4683a',
  iron: '4a4743',
  lawn: '5d8236',
  paving: '9f9a8c',
  floor: '9a6a55',
});
const FOOT = -14;
/** Walls round the terrace reach below the lawn, for ground that falls away. */
const DEEP = -2.6;
const LANDING = -5;
const STRING = -5.2;
const EAVE = 13.2;
const RIDGE = 16.9;
const NW = [-11.46, -19.21];
const SW = [-10.02, 20.3];
const SE = [11.11, 19.54];
const NE = [10.51, -20.66];

/** Wall as a plane seen from outside, u to the right of `a`; the lower part may lean out. */
function wallFrom(a, b, toward, batter = 0, below = 0) {
  const trial = edge(a, b);
  const w = trial.normal[0] * toward[0] + trial.normal[2] * toward[1] > 0 ? trial : edge(a, b, -1);
  if (!batter) return w;
  return {
    ...w,
    p: (u, y, d = 0) => {
      const lean = batter * Math.max(0, below - y);
      // A little longer where it leans out, so that neighboring faces still meet
      return w.p(u + (0.075 * lean * (2 * u - w.length)) / w.length, y, d + lean);
    },
  };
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
/** Two wooden casements with glazing bars. */
const casements = (out, lod, color) => (wall, loop, d) => {
  const [a, b, e, f] = extent(loop);
  for (const u of [a + 0.06, (a + b) / 2, b - 0.06])
    panel(out, 'wood', wall, u - 0.055, u + 0.055, e, f, d + 0.05, color);
  for (const v of [e + 0.06, f - 0.06])
    panel(out, 'wood', wall, a, b, v - 0.055, v + 0.055, d + 0.05, color);
  if (lod < 3) return;
  for (const t of [1 / 3, 2 / 3]) {
    const v = mix(e, f, t);
    panel(out, 'wood', wall, a, b, v - 0.022, v + 0.022, d + 0.09, color);
  }
};
const cornice = (out, wall, u, half, y, high, reach) =>
  trimBlock(out, 'ashlar', wall, u - half, u + half, y, y + high, 0, reach, c.stone);

function stoneWindow(out, lod, wall, u, v, [w, h], crown = true) {
  const loop = oblong(u, v, w, h);
  const hole = opening(out, lod, wall, loop, {
    fill: c.glass,
    bars: casements(out, lod, c.casement),
  });
  if (lod > 1) {
    cornice(out, wall, u, w / 2 + 0.36, v - h / 2 - 0.36, 0.13, 0.17);
    if (crown) cornice(out, wall, u, w / 2 + 0.42, v + h / 2 + 0.3, 0.14, 0.22);
  }
  return hole;
}

/** West front to the lawn. */
function front(out, lod) {
  const wall = wallFrom(NW, SW, [-1, 0]);
  const holes = [];
  const door = 18.9;
  for (const s of [-17.2, -10.9, -4, 3.4, 10.5, 17.3])
    for (const y of [3.9, 8.85]) holes.push(stoneWindow(out, lod, wall, s - NW[1], y, [1.2, 2.05]));
  if (lod > 0) {
    // Stone doorcase: flat jambs, archivolt and a cornice on a plain frieze
    const loop = arched(door, 1.9, 1, 3.85, lod > 1 ? 14 : 6);
    const panelled = (w, l, d) => {
      panel(out, 'wood', w, door - 0.03, door + 0.03, 1, 4.78, d + 0.05, c.rust);
      if (lod < 3) return;
      for (const k of [-0.47, 0.47])
        for (const [e, f] of [
          [1.25, 1.95],
          [2.15, 3.6],
        ])
          panel(out, 'wood', w, door + k - 0.33, door + k + 0.33, e, f, d + 0.05, c.casement);
    };
    const outer = oblong(door, 3.36, 3.1, 4.72);
    if (lod > 1) {
      sheet(out, 'ashlar', wall, outer, [loop], 0.16, c.stone);
      sides(out, 'ashlar', wall, outer, 0, 0.16, c.stone, false);
      sides(out, 'ashlar', wall, loop, 0.16, -0.3, c.stone);
      sheet(out, 'wood', wall, loop, [], -0.3, c.door);
      panelled(wall, loop, -0.3);
      for (const k of [-1, 1])
        trimBlock(
          out,
          'ashlar',
          wall,
          door + k * 1.3 - 0.17,
          door + k * 1.3 + 0.17,
          1,
          5.05,
          0.16,
          0.25,
          c.stone,
        );
      const crown = arched(door, 1.9, 3.85, 3.85, 14);
      for (const [a, b] of pairs(crown.slice(2)))
        beam(out, 'ashlar', wall.p(...a, 0.2), wall.p(...b, 0.2), 0.16, 0.16, c.coping);
      cornice(out, wall, door, 1.6, 5.05, 0.16, 0.3);
      cornice(out, wall, door, 1.85, 5.72, 0.3, 0.5);
      holes.push(oblong(door, 3.36, 2.6, 4.7));
    } else {
      sheet(out, 'ashlar', wall, outer, [], 0.05, c.stone);
      sheet(out, 'wood', wall, loop, [], 0.1, c.door);
    }
    // Coat of arms on a patch of old plaster
    sheet(out, 'wall', wall, round(door, 9.05, 1.35, 1.75, lod > 1 ? 18 : 8), [], 0.04, c.patch);
    shield(out, lod, wall, door, 9.05, 0.72, 1.15);
  }
  const kept = holes.filter(Boolean);
  const u = wall.length;
  const low = kept.filter((h) => extent(h)[2] < 1.9);
  const high = kept.filter((h) => extent(h)[2] >= 1.9);
  if (lod < 2) {
    panel(out, 'wall', wall, 0, u, DEEP, 2.3, 0, c.foot);
    panel(out, 'wall', wall, 0, u, 2.3, EAVE, 0, c.cream);
  } else {
    const jambs = [door - 1.3, door + 1.3];
    panel(out, 'wall', wall, 0, jambs[0], DEEP, 2.3, 0, c.foot);
    panel(out, 'wall', wall, jambs[1], u, DEEP, 2.3, 0, c.foot);
    panel(out, 'wall', wall, jambs[0], jambs[1], DEEP, 1.02, 0, c.foot);
    const top = extent(low[0])[3];
    sheet(
      out,
      'wall',
      wall,
      [
        [0, 2.3],
        [jambs[0], 2.3],
        [jambs[0], top],
        [jambs[1], top],
        [jambs[1], 2.3],
        [u, 2.3],
        [u, EAVE],
        [0, EAVE],
      ],
      high,
      0,
      c.cream,
    );
  }
  // Six low steps spread out on three sides
  const n = lod > 1 ? 6 : lod;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const reach = mix(2.9, 0.75, t);
    const half = mix(5, 2.6, t);
    trimBlock(
      out,
      'ashlar',
      wall,
      door - half,
      door + half,
      i ? t : -1,
      (i + 1) / n,
      0,
      reach,
      i % 2 ? c.step : c.tread,
    );
  }
}
function shield(out, lod, wall, u, v, half, tall) {
  const n = lod > 1 ? 12 : 6;
  const outline = Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * (i + 0.5)) / n;
    const y = Math.sin(t);
    return [u + half * Math.cos(t) * (y < 0 ? 0.92 : 1), v + tall * y];
  });
  sheet(out, 'ashlar', wall, outline, [], 0.2, c.arms);
  sides(out, 'ashlar', wall, outline, 0, 0.2, c.arms, false);
  if (lod < 3) return;
  const core = outline.map(([a, b]) => [u + (a - u) * 0.6, v - 0.1 + (b - v) * 0.6]);
  sheet(out, 'ashlar', wall, core, [], 0.32, c.stone);
  sides(out, 'ashlar', wall, core, 0.2, 0.32, c.stone, false);
  for (const [a, b] of [
    [0, 0.33],
    [-0.2, 0.05],
    [0.2, 0.05],
    [-0.16, -0.32],
    [0.16, -0.32],
    [0, -0.55],
  ])
    sphere(out, 'ashlar', wall.p(u + a, v + b, 0.33), [0.09, 0.09, 0.09], c.arms, 6, 4);
}

/** East front to the garden: three arches on two floors at each end. */
function garden(out, lod) {
  const wall = wallFrom(SE, NE, [1, 0]);
  const u1 = wall.length;
  const centres = [4.9, 8.6, 12.3];
  const bays = [...centres, ...centres.map((u) => u1 - u).reverse()];
  const n = [4, 6, 12, 18][lod];
  const holes = [];
  const w = 2.5;
  for (const [i, u] of bays.entries())
    for (const [sill, spring] of [
      [0.12, 3.6],
      [6.85, 9.85],
    ]) {
      const loop = arched(u, w, sill, spring, n);
      if (lod === 0) {
        sheet(out, 'wall', wall, loop, [], 0.08, c.dark);
        continue;
      }
      holes.push(loop);
      sides(out, 'wall', wall, loop, 0, -0.55, c.garden);
      if (lod < 2) continue;
      for (const k of [-1, 1]) {
        const side = u + (k * w) / 2;
        const [a, b] = k < 0 ? [side - 0.42, side + 0.07] : [side - 0.07, side + 0.42];
        trimBlock(out, 'ashlar', wall, a, b, spring - 0.1, spring + 0.08, -0.55, 0.12, c.stone);
      }
      if (sill > 1) {
        const reach = [u - 1.42, u + 1.42];
        trimBlock(out, 'ashlar', wall, ...reach, 6.77, 6.9, -0.5, 0.1, c.stone);
        trimBlock(out, 'ashlar', wall, ...reach, 5.86, 6.02, 0, 0.09, c.stone);
      }
      if (lod > 2 && i % 3 === 1 && sill < 1)
        trimBlock(out, 'ashlar', wall, u - 1.6, u + 1.6, -0.6, 0.1, 0, 0.5, c.tread);
    }
  // Loggia rooms, two floors each side
  if (lod > 0)
    for (const [a, b] of [
      [3.1, 14.1],
      [u1 - 14.1, u1 - 3.1],
    ])
      for (const [low, high] of [
        [0.05, 5.4],
        [6.2, 12.3],
      ])
        room(out, lod, wall, a, b, low, high);
  if (lod > 1) {
    for (const u of [3.05, 6.75, 10.45, 14.15].flatMap((v) => [v, u1 - v]))
      trimBlock(out, 'wall', wall, u - 0.31, u + 0.31, -0.2, EAVE, 0, 0.09, c.garden);
    const ledge = c.tread;
    trimBlock(out, 'ashlar', wall, 0.3, u1 - 0.3, DEEP, 0.05, 0, 1.15, ledge);
  }
  const middle = u1 / 2;
  if (lod > 0) {
    for (const u of [16.05, u1 - 16.05]) {
      holes.push(stoneWindow(out, lod, wall, u, 9.3, [1.1, 2.1]));
      const low = oblong(u, 4.05, 1.1, 1.75);
      holes.push(
        opening(out, lod, wall, low, { fill: c.dark, trim: 0.3, bars: grille(out, lod, 0.22) }),
      );
    }
    const gate = arched(middle, 1.5, 0.1, 2.9, lod > 1 ? 12 : 6);
    holes.push(
      opening(out, lod, wall, gate, {
        fill: c.glass,
        trim: 0.24,
        bars: (at, _, d) => {
          for (const k of [-0.7, 0, 0.7])
            panel(
              out,
              'wood',
              at,
              middle + k - 0.05,
              middle + k + 0.05,
              0.1,
              2.9,
              d + 0.06,
              c.stone,
            );
          panel(out, 'wood', at, middle - 0.75, middle + 0.75, 2.82, 2.98, d + 0.1, c.stone);
          panel(out, 'wood', at, middle - 0.75, middle + 0.75, 0.1, 0.8, d + 0.03, c.stone);
        },
      }),
    );
    holes.push(
      opening(out, lod, wall, oblong(middle, 12.15, 0.75, 0.42), { fill: c.dark, trim: 0.1 }),
    );
    for (const u of [1.5, u1 - 1.5])
      for (const y of [3.5, 8.2, 11.45])
        holes.push(
          opening(out, lod, wall, oblong(u, y, 0.62, 0.72), {
            fill: c.dark,
            trim: 0.26,
            bars: grille(out, lod, 0.2),
          }),
        );
  }
  sheet(
    out,
    'wall',
    wall,
    [
      [0, DEEP],
      [u1, DEEP],
      [u1, EAVE],
      [0, EAVE],
    ],
    holes.filter(Boolean),
    0,
    c.garden,
  );
}
function room(out, lod, wall, a, b, low, high) {
  const deep = -4.2;
  const q = (list, target, slot, color) =>
    face(
      out,
      slot,
      list.map((p) => wall.p(...p)),
      target,
      color,
    );
  const n = wall.normal;
  q(
    [
      [a, low, deep],
      [b, low, deep],
      [b, high, deep],
      [a, high, deep],
    ],
    n,
    'wall',
    c.gardenShade,
  );
  q(
    [
      [a, low, 0],
      [b, low, 0],
      [b, low, deep],
      [a, low, deep],
    ],
    up,
    'ashlar',
    c.floor,
  );
  q(
    [
      [a, high, -0.02],
      [b, high, -0.02],
      [b, high, deep],
      [a, high, deep],
    ],
    [0, -1, 0],
    'wood',
    c.soffit,
  );
  for (const [u, k] of [
    [a, 1],
    [b, -1],
  ])
    q(
      [
        [u, low, 0],
        [u, low, deep],
        [u, high, deep],
        [u, high, 0],
      ],
      [
        k * Math.sign(wall.p(1, 0)[0] - wall.p(0, 0)[0] || 0),
        0,
        k * Math.sign(wall.p(1, 0)[2] - wall.p(0, 0)[2]),
      ],
      'wall',
      c.gardenShade,
    );
  if (lod < 2) return;
  const mid = (a + b) / 2;
  for (const [u, w, h] of [
    [mid - 3.4, 1.3, 2],
    [mid, 1.2, 2.5],
    [mid + 3.4, 1.3, 2],
  ]) {
    const base = low + (w > 1.25 ? 0.9 : 0);
    panel(
      out,
      'ashlar',
      wall,
      u - w / 2 - 0.2,
      u + w / 2 + 0.2,
      base,
      base + h + 0.2,
      deep + 0.05,
      c.stone,
    );
    panel(out, 'wood', wall, u - w / 2, u + w / 2, base, base + h, deep + 0.1, c.rust);
  }
}

/** The two short sides; the church stands against the eastern half of the north one. */
function ends(out, lod) {
  const south = wallFrom(SW, SE, [0, 1]);
  const north = wallFrom(NW, NE, [0, -1]);
  const holes = [[], []];
  if (lod > 0) {
    for (const u of [3.2, 9.4])
      for (const y of [3.9, 8.85]) holes[1].push(stoneWindow(out, lod, north, u, y, [1.2, 2.05]));
    for (const y of [3.5, 8.2, 11.45])
      holes[0].push(
        opening(out, lod, south, oblong(south.length - 2.1, y, 0.62, 0.72), {
          fill: c.dark,
          trim: 0.26,
          bars: grille(out, lod, 0.2),
        }),
      );
  }
  for (const [i, wall] of [south, north].entries()) {
    const all = holes[i].filter(Boolean);
    const u = wall.length;
    panel(out, 'wall', wall, 0, u, DEEP, 2.3, 0, c.foot);
    sheet(
      out,
      'wall',
      wall,
      [
        [0, 2.3],
        [u, 2.3],
        [u, EAVE],
        [0, EAVE],
      ],
      all,
      0,
      c.cream,
    );
  }
}

/** Hipped tile roof on deep dark rafters. */
function roof(out, lod) {
  const reach = 1.3;
  const eave = [
    [NW[0] - reach, NW[1] - reach],
    [NE[0] + reach, NE[1] - reach],
    [SE[0] + reach, SE[1] + reach],
    [SW[0] - reach, SW[1] + reach],
  ];
  const low = EAVE + 0.02;
  const lip = EAVE + 0.3;
  const half = (NE[0] - NW[0]) / 2 + reach;
  const ends = [
    [-0.45, eave[0][1] + half, RIDGE],
    [0.55, eave[2][1] - half, RIDGE],
  ].map(([x, z, y]) => [x, y, z]);
  const at = ([x, z], y) => [x, y, z];
  const slopes = [
    [at(eave[0], lip), at(eave[1], lip), ends[0]],
    [at(eave[1], lip), at(eave[2], lip), ends[1], ends[0]],
    [at(eave[2], lip), at(eave[3], lip), ends[1]],
    [at(eave[3], lip), at(eave[0], lip), ends[0], ends[1]],
  ];
  for (const s of slopes) {
    if (s.length === 3) face(out, 'roof', s, up, c.roof);
    else {
      face(out, 'roof', [s[0], s[1], s[2]], up, c.roof);
      face(out, 'roof', [s[0], s[2], s[3]], up, c.roof);
    }
  }
  const inner = [NW, NE, SE, SW];
  eave.forEach((a, i) => {
    const b = eave[(i + 1) % 4];
    const w = wallFrom(
      a,
      b,
      [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ][i],
    );
    panel(out, 'roof', w, 0, w.length, low, lip, 0, c.tileEdge);
    face(
      out,
      'wood',
      [at(a, low), at(b, low), at(inner[(i + 1) % 4], low), at(inner[i], low)],
      [0, -1, 0],
      c.soffit,
    );
    if (lod < 2) return;
    const step = lod > 2 ? 0.62 : 1.24;
    const n = Math.floor((w.length - 2 * reach) / step);
    for (let k = 0; k <= n; k++) {
      const u = reach + ((w.length - 2 * reach) * k) / n;
      const [o, e] = [w.p(u, low - 0.09, -0.08), w.p(u, low - 0.09, -reach - 0.02)];
      beam(out, 'wood', o, e, 0.14, 0.17, c.rafter);
    }
    // Ridge tiles on the hips
    if (i % 2 === 0)
      for (const p of [a, b])
        beam(out, 'roof', at(p, lip + 0.03), ends[i / 2], 0.3, 0.14, c.tileEdge);
  });
  if (lod > 1) beam(out, 'roof', ends[0], ends[1], 0.34, 0.18, c.tileEdge);
  const chimney = (x, z, base, top, wide) => {
    box(out, 'wall', [x - wide, base, z - wide], [x + wide, top, z + wide], c.chimney);
    const rim = wide + 0.14;
    const tip = [x, top + 0.75, z];
    const corners = [
      [x - rim, z - rim],
      [x + rim, z - rim],
      [x + rim, z + rim],
      [x - rim, z + rim],
    ];
    for (const [k, p] of corners.entries())
      face(
        out,
        'ashlar',
        [at(p, top + 0.06), at(corners[(k + 1) % 4], top + 0.06), tip],
        [p[0] + corners[(k + 1) % 4][0] - 2 * x, 1, p[1] + corners[(k + 1) % 4][1] - 2 * z],
        c.stone,
      );
    if (lod > 1)
      box(out, 'ashlar', [x - rim, top - 0.06, z - rim], [x + rim, top + 0.06, z + rim], c.stone);
  };
  for (const [z, top] of [
    [-10.6, 15.75],
    [-3.6, 15.75],
    [5.7, 16.3],
    [12.2, 15.75],
  ])
    chimney(-8.6 + (z + 3.6) * 0.03, z, 13.9, top, 0.34);
  // Square block and round lookout in the middle of the roof
  box(out, 'wall', [-1, 15.8, 3.2], [1.6, 18.9, 5.6], c.chimney);
  face(
    out,
    'roof',
    [
      [-1.25, 18.92, 2.95],
      [1.85, 18.92, 2.95],
      [1.85, 19.25, 5.85],
      [-1.25, 19.25, 5.85],
    ],
    up,
    c.roof,
  );
  const n = [6, 8, 14, 20][lod];
  ring(
    out,
    'wall',
    [0.4, 0.2],
    [
      [15.8, 1.05],
      [18.6, 1.05],
    ],
    n,
    c.chimney,
  );
  const disc = Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    return [0.4 + 1.12 * Math.cos(t), 0.2 + 1.12 * Math.sin(t)];
  });
  cap(out, 'ashlar', disc, 18.62, c.coping);
  if (lod > 1) {
    const rail = disc.map(([x, z]) => [x, 19.55, z]);
    beamPath(out, 'iron', rail, 0.05, 0.05, c.iron, true);
    for (const [i, [x, z]] of disc.entries())
      if (lod > 2 || i % 2 === 0)
        beam(out, 'iron', [x, 18.6, z], [x, 19.55, z], 0.035, 0.035, c.iron);
  }
}

// Ramps ------------------------------------------------------------------------------------------
const along = (points) => (s) => {
  const list = points[0][1] < points[points.length - 1][1] ? points : [...points].reverse();
  let i = 0;
  while (i < list.length - 2 && s > list[i + 1][1]) i++;
  const [a, b] = [list[i], list[i + 1]];
  return a[0] + ((b[0] - a[0]) * (s - a[1])) / (b[1] - a[1]);
};
const spine = [
  [-24.1, -17],
  [-25.8, -2.6],
  [-25.8, 4.9],
  [-23.5, 19.6],
];
const terraceWall = [
  [-20.9, -22.6],
  [-20.2, -3.7],
  [-20.4, 3.9],
  [-19.6, 25.1],
];
const outerNorth = [
  [-29.3, -2.4],
  [-30.4, -23],
];
const outerSouth = [
  [-28.4, 5.4],
  [-28.4, 25.4],
];
const spineAt = along(spine);
const terraceAt = along(terraceWall);
const THICK = 0.55;
/** Parapet tops along the walls. */
const spineTop = (s) =>
  s < -2.6 ? mix(-4.15, 1, (s + 17) / 14.4) : s > 4.9 ? mix(1, -4.15, (s - 4.9) / 14.7) : 1;
const lowTop = (t) => (t < 1 ? mix(-10.45, -4.1, Math.max(0, t)) : -4.1);

/** Wall top: stone coping that follows the slope, `line` in plan with a height each. */
function coping(out, lod, points) {
  if (lod < 2) return;
  beamPath(out, 'ashlar', points, THICK + 0.18, 0.2, c.coping);
}
/** Brick wall with a face to the street, a face to the stairs and a level or sloping top. */
function parapet(out, a, b, ya, yb, foot, inFoot, toward) {
  const w = wallFrom(a, b, toward);
  const q = (list, target, color) =>
    face(
      out,
      'brick',
      list.map((p) => w.p(...p)),
      target,
      color,
    );
  const u = w.length;
  if (foot !== null)
    q(
      [
        [0, foot, 0],
        [u, foot, 0],
        [u, yb, 0],
        [0, ya, 0],
      ],
      w.normal,
      c.brick,
    );
  q(
    [
      [0, inFoot[0], -THICK],
      [u, inFoot[1], -THICK],
      [u, yb, -THICK],
      [0, ya, -THICK],
    ],
    w.normal.map((v) => -v),
    c.brick,
  );
  q(
    [
      [0, ya, 0],
      [u, yb, 0],
      [u, yb, -THICK],
      [0, ya, -THICK],
    ],
    up,
    c.lichen,
  );
}
/** Steps between two plan lines from (s0, y0) up to (s1, y1). */
function flight(out, lod, inner, outer, s0, y0, s1, y1, n) {
  const p = (s, y, k) => [k ? outer(s) : inner(s), y, s];
  const back = [0, 0, Math.sign(s0 - s1)];
  if (lod < 2) {
    face(out, 'ashlar', [p(s0, y0, 0), p(s0, y0, 1), p(s1, y1, 1), p(s1, y1, 0)], up, c.step);
    return;
  }
  const rise = (y1 - y0) / n;
  const run = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [s0 + i * run, s0 + (i + 1) * run];
    const [low, high] = [y0 + i * rise, y0 + (i + 1) * rise];
    const nose = a - run * 0.09;
    const quad4 = (sa, ya, sb, yb, target, color) =>
      face(out, 'ashlar', [p(sa, ya, 0), p(sa, ya, 1), p(sb, yb, 1), p(sb, yb, 0)], target, color);
    if (lod < 3) {
      quad4(a, low, a, high, back, c.step);
      quad4(a, high, b, high, up, c.tread);
      continue;
    }
    quad4(a, low, a, high - 0.09, back, c.step);
    quad4(a, high - 0.09, nose, high - 0.05, [0, -1, back[2]], c.step);
    quad4(nose, high - 0.05, a, high, [0, 1, back[2]], c.tread);
    quad4(a, high, b, high, up, c.tread);
  }
}

/** The great front wall with its windows, doors, string course and weathered foot. */
function greatWall(out, lod) {
  const [n0, n1, s1, s0] = spine;
  const wings = [
    { wall: wallFrom(n0, n1, [-1, 0], 0.055, STRING), from: n0[1], to: n1[1] },
    { wall: wallFrom(n1, s1, [-1, 0], 0.055, STRING), from: n1[1], to: s1[1] },
    { wall: wallFrom(s1, s0, [-1, 0], 0.055, STRING), from: s1[1], to: s0[1] },
  ];
  const square = (w, h) => (u, v) => oblong(u, v, w, h);
  const barred = { fill: c.dark, trim: 0.17, depth: 0.35, bars: grille(out, lod, 0.2) };
  const things = [
    [-7.5, -4.5, square(1.15, 0.75)],
    [-1.6, -4.5, square(1.15, 0.75)],
    [4.2, -4.5, square(1.1, 0.75)],
    [10, -4.5, square(1.05, 0.75)],
    [1.25, -1.9, square(0.85, 1.05)],
    [-7.5, -2.2, (u, v) => round(u, v, 0.42, 0.33, 12)],
    [10, -2.2, (u, v) => round(u, v, 0.42, 0.33, 12)],
    [-1.5, -9.5, square(1.2, 0.8)],
    [4.5, -9.5, square(1.2, 0.8)],
    [-7.4, -8.9, square(1.2, 0.75)],
    [10.2, -8.9, square(1.2, 0.75)],
  ];
  for (const [k, { wall, from, to }] of wings.entries()) {
    const u = (s) => ((s - from) / (to - from)) * wall.length;
    const top = [spineTop(from), spineTop(to)];
    const upper = [];
    const lower = [];
    if (lod > 0)
      for (const [s, y, shape] of things)
        if (s > from && s < to) {
          const h = opening(out, lod, wall, shape(u(s), y), barred);
          if (h) (y > STRING ? upper : lower).push(h);
        }
    if (k === 1 && lod > 0) {
      const mid = u(1.3);
      const gate = arched(mid, 2.2, -11.75, -9.35, lod > 1 ? 10 : 6, 0.65);
      const boards = (w, _, d) => {
        panel(out, 'wood', w, mid - 0.02, mid + 0.02, -11.6, -8.75, d + 0.04, c.rust);
        if (lod > 2)
          for (let i = 1; i < 11; i++)
            panel(
              out,
              'wood',
              w,
              mid - 1.06,
              mid + 1.06,
              -11.6 + i * 0.24,
              -11.57 + i * 0.24,
              d + 0.04,
              c.rust,
            );
      };
      const look = { fill: c.red, slot: 'wood', trim: 0.2, depth: 0.3, bars: boards };
      const h = opening(out, lod, wall, gate, look);
      if (h) lower.push(h);
      const blind = opening(out, lod, wall, oblong(u(1.3), -7.05, 1.5, 1.2), {
        fill: c.lichen,
        slot: 'wall',
        trim: 0.17,
        depth: 0.18,
      });
      if (blind) lower.push(blind);
      shield(out, lod, wall, mid, -3.75, 0.48, 0.62);
      trimBlock(out, 'ashlar', wall, mid - 0.62, mid + 0.62, -5.05, -4.42, 0, 0.22, c.arms);
    }
    if (k !== 1 && lod > 0) {
      const s = k ? 16 : -15.4;
      const way = oblong(u(s), -5.32, 1.05, 1.95);
      const hole = opening(out, lod, wall, way, {
        fill: c.dark,
        slot: 'wood',
        trim: 0,
        depth: 0.5,
        jamb: 'brick',
        stone: c.brickDark,
      });
      if (hole) upper.push(hole);
    }
    // One sheet over and one under the string course; the little doors cut both
    const ways = upper.filter((h) => extent(h)[2] < STRING);
    const split = ways.length ? extent(ways[0]) : null;
    const cut = split ? split[2] - 0.05 : STRING;
    sheet(
      out,
      'brick',
      wall,
      split
        ? [
            [0, STRING],
            [split[0] - 0.02, STRING],
            [split[0] - 0.02, cut],
            [split[1] + 0.02, cut],
            [split[1] + 0.02, STRING],
            [wall.length, STRING],
            [wall.length, top[1]],
            [0, top[0]],
          ]
        : [
            [0, STRING],
            [wall.length, STRING],
            [wall.length, top[1]],
            [0, top[0]],
          ],
      upper,
      0,
      c.brick,
    );
    sheet(
      out,
      'brick',
      wall,
      [
        [0, FOOT],
        [wall.length, FOOT],
        [wall.length, STRING],
        ...(split
          ? [
              [split[1] + 0.02, STRING],
              [split[1] + 0.02, cut],
              [split[0] - 0.02, cut],
              [split[0] - 0.02, STRING],
            ]
          : []),
        [0, STRING],
      ],
      lower,
      0,
      k === 1 ? c.weathered : c.damp,
    );
    if (lod > 1) {
      const runs = split
        ? [
            [0, split[0] - 0.02],
            [split[1] + 0.02, wall.length],
          ]
        : [[0, wall.length]];
      for (const [a, b] of runs)
        trimBlock(out, 'brick', wall, a, b, STRING - 0.12, STRING + 0.1, 0, 0.13, c.brickDark);
      const y = (t) => mix(top[0], top[1], t) - 0.95;
      beam(
        out,
        'brick',
        wall.p(0, y(0), 0.02),
        wall.p(wall.length, y(1), 0.02),
        0.2,
        0.2,
        c.brickDark,
      );
      if (lod > 2)
        for (const s of [-9.8, -5.5, -3.4, 5.9, 8, 12.4])
          if (s > from && s < to) {
            const v = spineTop(s) - 1.25;
            sheet(out, 'brick', wall, round(u(s), v, 0.13, 0.13, 8), [], 0.04, c.dark);
          }
    }
    // Side to the stairs and the flat top under the coping
    const a = [spineAt(from), from];
    const b = [spineAt(to), to];
    parapet(
      out,
      a,
      b,
      ...top,
      null,
      top.map((v) => v - 1.35),
      [-1, 0],
    );
  }
  coping(
    out,
    lod,
    spine.map(([x, z]) => [x + THICK / 2, spineTop(z) + 0.08, z]),
  );
  // Posts where the parapet ends on the landings
  for (const [x, z, k] of [
    [n0[0], n0[1], -1],
    [s0[0], s0[1], 1],
  ]) {
    box(
      out,
      'brick',
      [x - 0.02, LANDING - 1.2, Math.min(z, z + k * 0.5)],
      [x + THICK + 0.02, spineTop(z) + 0.02, Math.max(z, z + k * 0.5)],
      c.brick,
    );
    if (lod > 1)
      box(
        out,
        'ashlar',
        [x - 0.12, spineTop(z) - 0.02, Math.min(z, z + k * 0.62)],
        [x + THICK + 0.12, spineTop(z) + 0.2, Math.max(z, z + k * 0.62)],
        c.coping,
      );
  }
}

/** Outer wall of a lower flight: slopes up from the street, then runs level round the landing. */
function outerWall(out, lod, line, turn, bend) {
  const [toe, end] = line;
  const total = end[1] - toe[1];
  const at = (t) => [mix(toe[0], end[0], t), mix(toe[1], end[1], t)];
  const knee = (bend - toe[1]) / total;
  const wall = wallFrom(toe, end, [-1, 0]);
  const holes = [];
  const u = (s) => ((s - toe[1]) / total) * wall.length;
  const north = total < 0;
  const barred = { fill: c.dark, trim: 0.17, depth: 0.3, bars: grille(out, lod, 0.2) };
  if (lod > 0) {
    const list = north
      ? [
          [-10, -9.9, 0.8, 0.75],
          [-17.1, -9.75, 1.7, 0.95],
          [-21.6, -6.9, 1.7, 1.6],
          [-21.6, -10.6, 1.4, 1],
        ]
      : [
          [12.4, -9.3, 0.8, 0.75],
          [16.6, -9, 1.1, 0.75],
        ];
    for (const [s, y, w, h] of list)
      holes.push(opening(out, lod, wall, oblong(u(s), y, w, h), barred));
    if (north) {
      const mid = u(-14);
      const gate = arched(mid, 2.5, -12.75, -10.1, lod > 1 ? 10 : 6, 0.75);
      const boards = (w, _, d) => {
        for (let i = 1; i < 12; i++)
          if (lod > 2 || i === 6)
            panel(
              out,
              'wood',
              w,
              mid - 1.2 + i * 0.2 - 0.015,
              mid - 1.2 + i * 0.2 + 0.015,
              -12.7,
              -9.6,
              d + 0.04,
              c.rust,
            );
      };
      const look = {
        fill: c.red,
        slot: 'wood',
        trim: 0.12,
        depth: 0.3,
        stone: c.brickDark,
        bars: boards,
      };
      holes.push(opening(out, lod, wall, gate, look));
    }
  }
  const k = knee * wall.length;
  sheet(
    out,
    'brick',
    wall,
    [
      [0, FOOT],
      [wall.length, FOOT],
      [wall.length, lowTop(1)],
      [k, lowTop(1)],
      [0, lowTop(0)],
    ],
    holes.filter(Boolean),
    0,
    c.brick,
  );
  const corner = at(knee);
  parapet(
    out,
    toe,
    corner,
    lowTop(0),
    lowTop(1),
    null,
    [lowTop(0) - 1.6, lowTop(1) - 1.2],
    [-1, 0],
  );
  parapet(
    out,
    corner,
    end,
    lowTop(1),
    lowTop(1),
    null,
    [lowTop(1) - 1.2, lowTop(1) - 1.2],
    [-1, 0],
  );
  // Toe of the wall at the foot of the steps
  const side = north ? 1 : -1;
  const z = toe[1];
  const inner = toe[0] + THICK;
  face(
    out,
    'brick',
    [
      [toe[0], FOOT, z],
      [inner, FOOT, z],
      [inner, lowTop(0), z],
      [toe[0], lowTop(0), z],
    ],
    [0, 0, side],
    c.brick,
  );
  const path = [at(0), corner, end].map(([x, s], i) => [
    x + THICK / 2,
    (i ? lowTop(1) : lowTop(0)) + 0.08,
    s,
  ]);
  if (turn) {
    path[2][2] += THICK / 2;
    path.push([turn[0], lowTop(1) + 0.08, turn[1] + THICK / 2]);
    parapet(
      out,
      end,
      turn,
      lowTop(1),
      lowTop(1),
      FOOT,
      [lowTop(1) - 1.2, lowTop(1) - 1.2],
      [0, -1],
    );
  }
  coping(out, lod, path);
  if (lod > 1) {
    const y = (v) => v - 0.75;
    beam(
      out,
      'brick',
      wall.p(0.05, y(lowTop(0)), 0.02),
      wall.p(k, y(lowTop(1)), 0.02),
      0.18,
      0.18,
      c.brickDark,
    );
    beam(
      out,
      'brick',
      wall.p(k, y(lowTop(1)), 0.02),
      wall.p(wall.length, y(lowTop(1)), 0.02),
      0.18,
      0.18,
      c.brickDark,
    );
  }
}
function ramps(out, lod) {
  greatWall(out, lod);
  outerWall(out, lod, outerNorth, [-20.9, -22.6], -17.5);
  outerWall(out, lod, outerSouth, null, 20);
  const north = along(outerNorth);
  const south = along(outerSouth);
  const n = lod > 2 ? 36 : 18;
  const m = lod > 2 ? 32 : 16;
  const wallSide = (s) => spineAt(Math.max(-17, Math.min(19.6, s))) - 0.02;
  flight(out, lod, wallSide, (s) => north(s) + THICK, -3.1, -11.75, -17.5, LANDING, n);
  flight(out, lod, wallSide, (s) => south(s) + THICK, 5.9, -11.5, 20, LANDING, n);
  const stairSide = (s) => spineAt(s) + THICK;
  flight(out, lod, terraceAt, stairSide, -17, LANDING, -2.6, 0, m);
  flight(out, lod, terraceAt, stairSide, 19.6, LANDING, 4.9, 0, m);
  // Landings and the bridge to the lawn
  const flat = (outline, y, color) => cap(out, 'ashlar', outline, y, color);
  flat(
    [
      [north(-17.5) + THICK, -17.5],
      [spineAt(-17), -17.5],
      [spineAt(-17), -17],
      [terraceAt(-17), -17],
      [-20.9, -22.6],
      [-30.35, -22.98],
    ],
    LANDING,
    c.tread,
  );
  flat(
    [
      [-27.85, 20],
      [-23.5, 20],
      [-23.5, 19.6],
      [terraceAt(19.6), 19.6],
      [-19.6, 25.1],
      [-27.85, 25.4],
    ],
    LANDING,
    c.tread,
  );
  flat(
    [
      [-25.25, -2.6],
      [-25.25, 4.9],
      [terraceAt(4.9), 4.9],
      [-20.4, 3.9],
      [terraceAt(-2.6), -2.6],
    ],
    0,
    c.tread,
  );
  // South end of the landing, where the next house stands
  const closing = wallFrom([-28.4, 25.4], [-19.6, 25.1], [0, 1]);
  panel(out, 'brick', closing, 0, closing.length, FOOT, LANDING, 0, c.brick);
}

/** Lawn terrace behind its retaining wall. */
function terrace(out, lod) {
  const wall = (a, b, ya, yb) => {
    const w = wallFrom(a, b, [-1, 0]);
    panel(out, 'brick', w, 0, w.length, LANDING - 1.5, ya, 0, c.brick);
    parapet(out, a, b, ya, yb, null, [-0.6, -0.6], [-1, 0]);
    if (lod > 1) trimBlock(out, 'brick', w, 0, w.length, -0.16, 0.04, 0, 0.13, c.brickDark);
    coping(out, lod, [
      [a[0] + THICK / 2, ya + 0.08, a[1]],
      [b[0] + THICK / 2, yb + 0.08, b[1]],
    ]);
  };
  wall([-20.9, -22.6], [-20.2, -3.7], 0.8, 0.8);
  wall([-20.4, 3.9], [-19.6, 25.1], 0.8, 0.8);
  // Ends of the two walls at the bridge
  for (const [x, z, k] of [
    [-20.2, -3.7, 1],
    [-20.4, 3.9, -1],
  ])
    face(
      out,
      'brick',
      [
        [x, -0.6, z],
        [x + THICK, -0.6, z],
        [x + THICK, 0.8, z],
        [x, 0.8, z],
      ],
      [0, 0, k],
      c.brick,
    );
  const plate = [
    [-20.3, -19.55],
    [NW[0], NW[1]],
    [SW[0], SW[1]],
    [-10.2, 24.75],
    [-19.6, 25.1],
    [-20.4, 3.9],
    [-20.2, -3.7],
  ];
  if (lod < 1) {
    cap(out, 'lawn', plate, 0, c.lawn);
  } else {
    cap(out, 'ashlar', plate, 0, c.paving);
    // Two lawns in paved borders, cut back at the path that widens to the steps
    const west = [-18.9, -18.5];
    cap(
      out,
      'lawn',
      [
        [west[0], -18.4],
        [-12.6, -18.1],
        [-12.3, -7],
        [-14.2, -6.9],
        [-14.6, -2.7],
        [west[1], -2.6],
      ],
      0.045,
      c.lawn,
    );
    cap(
      out,
      'lawn',
      [
        [west[1], 2.7],
        [-14.4, 2.6],
        [-14, 6.6],
        [-11.9, 6.5],
        [-11.4, 21.5],
        [-17.9, 23.7],
      ],
      0.045,
      c.lawn,
    );
  }
  // Low wall and iron rail toward the church square, wall and gate at the south
  const north = wallFrom([-20.6, -19.6], NW, [0, -1]);
  trimBlock(out, 'brick', north, 0, north.length, DEEP, 0.12, -0.45, 0, c.lichen);
  const south = wallFrom([-19.6, 25.1], [-10.2, 24.75], [0, 1]);
  trimBlock(out, 'brick', south, 0, south.length, DEEP, 0.95, -0.4, 0, c.brick);
  face(
    out,
    'brick',
    [
      south.p(0, -0.1, -0.4),
      south.p(south.length, -0.1, -0.4),
      south.p(south.length, 0.95, -0.4),
      south.p(0, 0.95, -0.4),
    ],
    [0, 0, -1],
    c.brick,
  );
  if (lod < 2) return;
  const posts = 5;
  const at = (i, y) => north.p((north.length * i) / posts, y, -0.22);
  for (let i = 0; i <= posts; i++) beam(out, 'iron', at(i, 0.1), at(i, 1.05), 0.05, 0.05, c.rust);
  beam(out, 'iron', at(0, 1.05), at(posts, 1.05), 0.06, 0.05, c.rust);
  for (let i = 0; i < posts; i++) {
    beam(out, 'iron', at(i, 0.15), at(i + 1, 1), 0.03, 0.03, c.rust);
    beam(out, 'iron', at(i, 1), at(i + 1, 0.15), 0.03, 0.03, c.rust);
  }
  for (const z of [21.1, 24.3]) {
    box(out, 'wall', [-10.6, -0.5, z - 0.35], [-9.9, 2.6, z + 0.35], c.lichen);
    box(out, 'ashlar', [-10.75, 2.6, z - 0.5], [-9.75, 2.85, z + 0.5], c.stone);
  }
  for (let i = 0; i <= 14; i++) {
    const z = mix(21.45, 23.95, i / 14);
    beam(out, 'iron', [-10.25, 0.1, z], [-10.25, 2.2, z], 0.03, 0.03, c.iron);
  }
  for (const y of [0.3, 1.9])
    beam(out, 'iron', [-10.25, y, 21.4], [-10.25, y, 24], 0.05, 0.05, c.iron);
}

function build(out, lod) {
  front(out, lod);
  garden(out, lod);
  ends(out, lod);
  roof(out, lod);
  terrace(out, lod);
  ramps(out, lod);
}
const ground = { grade: -12 };
export const buildSkyline = outward((out) => build(out, 0), ground);
export const buildDistrict = outward((out) => build(out, 1), ground);
export const buildStreet = outward((out) => build(out, 2), ground);
export const buildCloseup = outward((out) => build(out, 3), ground);
export const buildMaster = buildCloseup;
