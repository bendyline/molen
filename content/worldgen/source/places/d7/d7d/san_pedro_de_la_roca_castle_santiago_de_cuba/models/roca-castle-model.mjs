import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 1 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.98 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  court: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.95 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.94 },
};
const C = {
  rock: rgb('9c9175'),
  stone: rgb('aa9f89'),
  rubble: rgb('a89a7d'),
  court: rgb('aa9f86'),
  trim: rgb('beb29a'),
  dark: rgb('6c6252'),
  wood: rgb('725f4b'),
};
const mix = (a, b, t) => a + (b - a) * t;
const xz = ([x, , z]) => [x, z];
const keyed = (out, slot, F, [a, b, c, d], g, h, c0, options) =>
  fbox(out, slot, F, a, b, g, h, c, d, c0, options);
const bridgeFrame = facade(site.origin, site.axis);
const upperGate = site.bridge.path[0];
const ditchFloor = 34.72;
const ditchEdgeDistance = ([x, z]) =>
  Math.min(
    ...site.ditch.map(([ax, az], i) => {
      const [bx, bz] = site.ditch[(i + 1) % site.ditch.length];
      const dx = bx - ax,
        dz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - ax - t * dx, z - az - t * dz);
    }),
  );

function wallBand(out, outer, inner, base, top, slot, color) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const xyz = ([x, z], y) => [x, y, z];
    quad4(
      out,
      slot,
      xyz(outer[i], base),
      xyz(outer[j], base),
      xyz(inner[j], top),
      xyz(inner[i], top),
      color,
    );
  }
}

function terrace(out, zone, level) {
  const { outline, top, base } = zone;
  const paper = outwardRing(outline);
  const center = paper.reduce((s, p) => s.map((v, i) => v + p[i] / paper.length), [0, 0]);
  const shrink = (r, t) => r.map((p) => p.map((v, i) => mix(v, center[i], t)));
  const knee = shrink(paper, 0.031),
    eave = shrink(paper, 0.077);
  const spring = Math.max(top - 8.4, base + 0.25);
  wallBand(out, paper, knee, base, spring, 'rock', C.rock);
  wallBand(out, knee, eave, spring, top, 'stone', C.stone);
  withFootprintCaps(out).addCap(
    'court',
    'palette:#ffffff',
    eave,
    [],
    () => top,
    [0, 1, 0],
    () => [0, 0],
    C.court,
  );
  for (let i = 0; i < eave.length; i++) {
    // Edges introduced by splitting the native outline are open between the successive terraces.
    const a = eave[i],
      b = eave[(i + 1) % eave.length];
    const A = paper[i],
      B = paper[(i + 1) % paper.length];
    if (Math.abs(A[0] - B[0]) < 0.001 && [7, 17.2, 28.5].some((x) => Math.abs(x - A[0]) < 0.002))
      continue;
    const f = wallFace(a, b);
    if (f.length < 0.13) continue;
    const spans = [[0, f.length]];
    const road =
      f.origin[0] >= 38 &&
      b[0] >= 38 &&
      Math.min(a[1], b[1]) < upperGate[1] + 2.42 &&
      Math.max(a[1], b[1]) > upperGate[1] - 2.42;
    if (road) {
      const u = (upperGate[0] - a[0]) * f.along[0] + (upperGate[1] - a[1]) * f.along[1];
      spans.splice(0, 1, [0, Math.min(f.length, u - 2.35)], [Math.max(0, u + 2.35), f.length]);
    }
    for (const [p, q] of spans) {
      if (q - p < 0.08) continue;
      fbox(out, 'stone', f, p, q, top - 0.02, top + 0.69, -0.44, 0.02, C.stone);
      if (level >= 1) {
        const n = Math.max(1, Math.floor((q - p) / 4.35));
        const w = (q - p) / n;
        for (let k = 0; k < n; k++) {
          const u = p + k * w,
            U = u + w * 0.72;
          fbox(out, 'stone', f, u, U, top + 0.67, top + 1.25, -0.44, 0.022, C.stone);
          if (level >= 2) fbox(out, 'trim', f, u, U, top + 1.23, top + 1.315, -0.47, 0.051, C.trim);
        }
      }
    }
  }
}

// Where the mapped entrance path crosses the two outwork parapets: [x, z, level of the opening].
const pathGaps = [
  [63.95, 2.45, 41.3],
  [61.93, -2.15, 42.1],
];
const gapWidth = 3.4;

/** Shift along the wall, per meter in front of it, that brings two neighboring walls to one corner. */
function miter(before, W, after) {
  const at = (F) => {
    const dot = F.normal[0] * W.normal[0] + F.normal[1] * W.normal[1];
    if (dot < -0.7) return 0;
    return (
      ((F.normal[0] + W.normal[0]) * W.along[0] + (F.normal[1] + W.normal[1]) * W.along[1]) /
      (1 + dot)
    );
  };
  return [at(before), at(after)];
}

function shoreWall(out, part, level) {
  const points = outwardRing(part.outline);
  const heights = new Map(part.outline.map((p, i) => [p.join(','), part.heights[i]]));
  const walls = points.map((a, i) => wallFace(a, points[(i + 1) % points.length]));
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const W = walls[i],
      L = W.length;
    const h = heights.get(a.join(',')),
      H = heights.get(b.join(','));
    // The outwork parapets beside the ditch are the top of its outer wall, so they reach its floor.
    const retains = [a, b].every((p) => ditchEdgeDistance(p) < 3);
    const lows = [h - 1.72, H - 1.72].map((y) =>
      retains ? ditchFloor - 1.2 : Math.max(y, part.base),
    );
    const [s, S] = miter(walls.at(i - 1), W, walls[(i + 1) % walls.length]);
    const P = (u, y, d) => W.P(u + d * (u === 0 ? s : u === L ? S : 0), y, d);
    const low = (u) => mix(...lows, u / L);
    // Spans of the wall as [from, to, top at from, top at to].
    const spans = [[0, L, h, H]];
    for (const [x, z, y] of level >= 1 ? pathGaps : []) {
      const u = (x - a[0]) * W.along[0] + (z - a[1]) * W.along[1],
        d = (x - a[0]) * W.normal[0] + (z - a[1]) * W.normal[1];
      const [p, q] = [u - gapWidth / 2, u + gapWidth / 2];
      if (Math.abs(d) > 0.6 || p < 0.5 || q > L - 0.5) continue;
      const [Y, Z] = [p, q].map((t) => mix(h, H, t / L));
      spans.splice(0, 1, [0, p, h, Y], [p, q, y, y], [q, L, Z, H]);
      for (const [t, top, k, K] of [
        [p, Y, 0, -0.47],
        [q, Z, -0.47, 0],
      ])
        quad4(out, 'rubble', P(t, y, k), P(t, y, K), P(t, top, K), P(t, top, k), C.rubble);
    }
    for (const [u, U, y, Y] of spans) {
      quad4(out, 'stone', P(u, low(u), 0), P(U, low(U), 0), P(U, Y, 0), P(u, y, 0), C.rubble);
      if (level === 0) continue;
      const over = 0.045;
      quad4(out, 'trim', P(u, y, over), P(U, Y, over), P(U, Y, -0.48), P(u, y, -0.48), C.trim);
      quad4(
        out,
        'rubble',
        P(U, Y, -0.47),
        P(U, low(U), -0.47),
        P(u, low(u), -0.47),
        P(u, y, -0.47),
        C.rubble,
      );
    }
    // Seen from far off, a wall that holds the ditch is one sheet with two faces.
    if (retains && level === 0)
      quad4(out, 'rubble', P(L, H, 0), P(L, lows[1], 0), P(0, lows[0], 0), P(0, h, 0), C.rubble);
    // The mapped floor stops up to 0.8 m before this wall.
    if (retains && level >= 1) {
      const y = ditchFloor - 0.06;
      quad4(out, 'rock', W.P(0, y, 1.2), W.P(L, y, 1.2), W.P(L, y, 0), W.P(0, y, 0), C.rock);
    }
  }
}

// The ravelin: a pointed outwork in the ditch that carries the outer end of the bridge. Its faces run
// 3 m inside the mapped ditch edge. Points: end of the north face, tip, end of the south face.
const ravelin = [
  [58, -17.15],
  [67.4, -10.37],
  [58, -3.45],
];
// The court falls toward the opening where the path arrives.
const ravelinCourt = (z) => 43 - 0.115 * Math.max(0, z - ravelin[1][1]);

function ravelinWork(out, level) {
  const [north, tip, south] = ravelin;
  const low = ditchFloor - 0.4,
    batter = 0.7,
    thick = 0.8;
  const p3 = ([x, z]) => [x, ravelinCourt(z), z];
  const back = [north[0], tip[1]];
  if (level === 0) fan(out, 'court', [north, south, tip].map(p3), C.court);
  else {
    fan(out, 'court', [north, back, tip].map(p3), C.court);
    fan(out, 'court', [back, south, tip].map(p3), C.court);
  }
  const faces = [wallFace(tip, north), wallFace(south, tip)];
  const point = miter(faces[1], faces[0], faces[1])[0];
  faces.forEach((F, i) => {
    const L = F.length,
      flush = -F.normal[0] / F.along[0];
    const [s, S] = i === 0 ? [point, flush] : [flush, -point];
    const P = (u, y, d) => F.P(u + d * (u === 0 ? s : u === L ? S : 0), y, d);
    const court = (u) => ravelinCourt(F.P(u, 0)[2]);
    const face = (u, U, y, Y) =>
      quad4(out, 'stone', P(u, low, batter), P(U, low, batter), P(U, Y, 0), P(u, y, 0), C.rubble);
    if (level === 0) {
      face(0, L, court(0), court(L));
      return;
    }
    const [p, q] = [1.55, 4.8],
      top = 44.35,
      floor = 42;
    if (i === 1) face(p, q, court(p), court(q));
    for (const [u, U] of i === 1
      ? [
          [0, p],
          [q, L],
        ]
      : [[0, L]]) {
      face(u, U, top, top);
      quad4(
        out,
        'trim',
        P(u, top, 0),
        P(U, top, 0),
        P(U, top, -thick),
        P(u, top, -thick),
        C.trim,
      );
      for (const [e, k, E, K] of [
        [U, -thick, u, -thick],
        [u, -thick, u, 0],
        [U, 0, U, -thick],
      ])
        quad4(out, 'rubble', P(e, floor, k), P(E, floor, K), P(E, top, K), P(e, top, k), C.rubble);
    }
  });
  // The straight back wall under the end of the bridge.
  const x = north[0],
    foot = 0.865;
  const top = level === 0 ? [south, north] : [south, back, north];
  const feet = [
    [x, low, north[1] - foot],
    [x, low, south[1] + foot],
  ];
  fan(out, 'stone', [...feet, ...top.map(p3)], C.rubble);
}

// The parapets turn away from the ditch at both ends. There a wall of its own closes the edge, with a
// low kerb over the ground outside. Points run with the ditch on the outward side: [x, z, top].
const ditchEnds = [
  [
    [46.21, -44.2, 36.1],
    [46, -46.9, 35.4],
    [45.51, -52.1, 46.95],
    [51.3, -51.66, 46.95],
    [60, -51, 46.2],
  ],
  [
    [56.85, 36.89, 36.9],
    [56.3, 36.3, 36.8],
    [51.9, 32.78, 34.95],
  ],
];

function ditchEnd(out, all, level) {
  const thick = level === 0 ? 0 : 0.5,
    low = ditchFloor - 0.4;
  // The far level keeps the tall north wall and draws the low south one as a single piece.
  const points = level > 0 ? all : all.length > 3 ? all.slice(1) : [all[0], all.at(-1)];
  for (let i = 1; i < points.length; i++) {
    const [ax, az, h] = points[i - 1],
      [bx, bz, H] = points[i];
    const W = wallFace([ax, az], [bx, bz]),
      u = W.length;
    quad4(
      out,
      'stone',
      W.P(0, low, 0.03),
      W.P(u, low, 0.03),
      W.P(u, H, 0.03),
      W.P(0, h, 0.03),
      C.rubble,
    );
    quad4(
      out,
      'rubble',
      W.P(u, low, -thick),
      W.P(0, low, -thick),
      W.P(0, h, -thick),
      W.P(u, H, -thick),
      C.rubble,
    );
    if (level === 0) continue;
    quad4(
      out,
      'trim',
      W.P(0, h, 0.03),
      W.P(u, H, 0.03),
      W.P(u, H, -thick),
      W.P(0, h, -thick),
      C.trim,
    );
    if (i === 1)
      quad4(
        out,
        'rubble',
        W.P(0, low, -thick),
        W.P(0, low, 0.03),
        W.P(0, h, 0.03),
        W.P(0, h, -thick),
        C.rubble,
      );
    if (i === points.length - 1)
      quad4(
        out,
        'rubble',
        W.P(u, low, 0.03),
        W.P(u, low, -thick),
        W.P(u, H, -thick),
        W.P(u, H, 0.03),
        C.rubble,
      );
  }
}

function garita(out, center, g, r, level) {
  const segments = [6, 9, 14, 20][level],
    top = g + 2.51;
  lathe(
    out,
    'stone',
    center,
    [
      [g - 0.35, r * 0.87, r * 0.87],
      [g + 0.29, r, r],
      [top - 0.13, r, r],
      [top, r * 1.09, r * 1.09],
    ].filter((_, i) => level > 0 || i !== 1),
    segments,
    C.stone,
  );
  const scale = r * 1.12;
  const roof = [
    [0, 1],
    [0.18, 0.98],
    [0.45, 0.86],
    [0.7, 0.63],
    [0.89, 0.39],
    [1, 0.16],
  ];
  lathe(
    out,
    'trim',
    center,
    roof
      .filter(
        (_, i) =>
          level >= 2 || (level === 1 && i % 2 === 0) || i === 0 || i === 2 || i === roof.length - 1,
      )
      .map(([y, t]) => [top + y * 1.18 * scale, scale * t, scale * t]),
    segments,
    C.trim,
  );
  const F = facade(center, [1, 0]);
  keyed(out, 'trim', F, [-0.09, 0.09, -0.09, 0.09], top + 1.17 * scale, top + 1.47 * scale, C.trim);
  if (level >= 1)
    for (const [a, b, d] of [
      [0.1, 0.24, r + 0.013],
      [-0.23, -0.06, -r - 0.014],
    ]) {
      fbox(out, 'wood', F, a, b, g + 1.07, g + 1.79, d - 0.015, d + 0.015, C.dark);
    }
}

function enclosedRange(out, A, B, width, base, top, level) {
  const F = wallFace(A, B);
  keyed(out, 'rubble', F, [0, F.length, -width, 0], base, top, C.rubble);
  keyed(
    out,
    'trim',
    F,
    [-0.12, F.length + 0.12, -width - 0.11, 0.1],
    top - 0.08,
    top + 0.19,
    C.trim,
  );
  if (level === 0) return;
  const n = Math.max(1, Math.floor(F.length / 4.1));
  for (let i = 0; i < n; i++) {
    const u = (F.length * (i + 0.5)) / n;
    opening(out, F, u, base + 0.15, 1.44, 2.54, {
      head: 'round',
      glassSlot: 'wood',
      frameSlot: 'trim',
      glass: C.dark,
      frame: C.trim,
      frameWidth: 0.12,
      frameDepth: 0.055,
      sill: false,
      mullions: 0,
      transoms: 0,
    });
  }
}

function steps(out, A, B, start, end, width, level) {
  const F = wallFace(A, B);
  const count = Math.max(3, Math.ceil((end - start) / (level >= 2 ? 0.23 : 0.63)));
  for (let i = 0; i < count; i++) {
    const t = i / count;
    fbox(
      out,
      'court',
      F,
      t * F.length,
      F.length,
      mix(start, end, t) - 0.25,
      mix(start, end, (i + 1) / count),
      -width * 0.5,
      width * 0.5,
      C.court,
    );
  }
  fbox(
    out,
    'court',
    F,
    F.length,
    F.length + 1.48,
    start - 0.17,
    end,
    -width * 0.57,
    width * 0.57,
    C.court,
  );
  if (level >= 1)
    for (const d of [-1, 1]) {
      const span = width * d * 0.5;
      const bars = level >= 2 ? 5 : 3;
      for (let i = 0; i <= bars; i++) {
        const t = i / bars,
          u = t * F.length,
          y = mix(start, end, t);
        fbox(
          out,
          'wood',
          F,
          u - 0.049,
          u + 0.049,
          y - 0.12,
          y + 0.78,
          span - 0.047,
          span + 0.047,
          C.wood,
        );
      }
      beam(
        out,
        'wood',
        F.P(0, start + 0.75, width * d * 0.5),
        F.P(F.length, end + 0.75, width * d * 0.5),
        0.083,
        0.085,
        C.wood,
      );
    }
}

function bridge(out, level) {
  const B = site.bridge,
    F = bridgeFrame,
    length = B.length,
    w = B.width * 0.5;
  const Y = (u) => mix(...B.deckHeights, u / length);
  const rail = (d, u, y) => F.P(u, Y(u) + y, d);
  const board = (a, b, y) => [rail(-w, a, y), rail(w, a, y), rail(w, b, y), rail(-w, b, y)];
  quad4(out, 'wood', ...board(0, length, 0), C.wood);
  for (const s of [-1, 1]) {
    const d = s * w;
    const [a, b] = s === 1 ? [0, length] : [length, 0];
    quad4(out, 'wood', rail(d, a, -0.24), rail(d, b, -0.24), rail(d, b, 0), rail(d, a, 0), C.wood);
    if (level >= 1) {
      beam(out, 'wood', rail(d, 0, 0.91), rail(d, length, 0.91), 0.1, 0.14, C.wood);
      beam(out, 'wood', rail(d, 0, 0.51), rail(d, length, 0.51), 0.07, 0.074, C.wood);
      const n = level >= 2 ? 13 : 6;
      for (let i = 0; i <= n; i++) {
        const u = (length * i) / n,
          y = Y(u);
        fbox(out, 'wood', F, u - 0.055, u + 0.055, y, y + 0.95, d - 0.056, d + 0.056, C.wood);
      }
    }
    if (level >= 2) {
      beam(out, 'wood', rail(d, 0, -3.6), rail(d, length * 0.44, -0.27), 0.16, 0.21, C.dark);
      beam(out, 'wood', rail(d, length, -4.3), rail(d, length * 0.62, -0.27), 0.16, 0.21, C.dark);
    }
  }
}

function gate(out, level) {
  const g = site.bridge.deckHeights[0],
    F = facade(upperGate, [-site.axis[1], site.axis[0]]);
  const a = -4.14,
    b = 4.14,
    c = -0.46,
    d = 2.57,
    spring = g + 2.21,
    r = 1.53,
    Y = g + 5.19;
  for (const [u, U] of [
    [a, -r],
    [r, b],
  ])
    keyed(out, 'stone', F, [u, U, c, d], g - 0.4, Y, C.stone);
  const arc = roundArch(r, [5, 7, 11, 16][level]);
  for (let i = 1; i < arc.length; i++) {
    const [x, h] = arc[i - 1],
      [z, H] = arc[i];
    quad4(
      out,
      'stone',
      F.P(x, spring + h, d),
      F.P(z, spring + H, d),
      F.P(z, Y, d),
      F.P(x, Y, d),
      C.stone,
    );
    quad4(
      out,
      'stone',
      F.P(z, spring + H, c),
      F.P(x, spring + h, c),
      F.P(x, Y, c),
      F.P(z, Y, c),
      C.rubble,
    );
    quad4(
      out,
      'trim',
      F.P(z, spring + H, d),
      F.P(x, spring + h, d),
      F.P(x, spring + h, c),
      F.P(z, spring + H, c),
      C.trim,
    );
  }
  keyed(out, 'trim', F, [a - 0.13, b + 0.13, c - 0.13, d + 0.13], Y - 0.14, Y + 0.17, C.trim);
  keyed(out, 'court', F, [-r, r, c, d], g - 0.19, g, C.court);
}

function build(out, level) {
  // The far level leaves out the corners of the ditch that lie within a meter of the one before.
  const ditch =
    level > 0
      ? site.ditch
      : site.ditch.filter(([x, z], i, ring) => {
          const [X, Z] = ring.at(i - 1);
          return Math.hypot(x - X, z - Z) > 1;
        });
  extrude(withFootprintCaps(out), 'rock', ditch, site.sea + 1, ditchFloor, C.rock);
  for (const points of ditchEnds) ditchEnd(out, points, level);
  // The mapped ditch ends short of the battered fort wall: carry the floor under its foot.
  if (level >= 1)
    quad4(
      out,
      'rock',
      [40.2, ditchFloor - 0.06, -8.4],
      [43.4, ditchFloor - 0.06, -8.4],
      [43.4, ditchFloor - 0.06, -26.8],
      [40.2, ditchFloor - 0.06, -26.8],
      C.rock,
    );
  // The corner of the parapet stands out over the north end; this lid joins it to the end wall.
  if (level >= 1)
    fan(
      out,
      'court',
      [
        [45.97, 46.9, -52.06],
        [47.21, 46.9, -50.74],
        [49.7, 46.9, -51.79],
      ],
      C.court,
    );
  for (const z of site.zones) terrace(out, z, level);
  for (const p of site.retaining) shoreWall(out, p, level);
  ravelinWork(out, level);
  bridge(out, level);
  gate(out, level);
  garita(out, [47.1, -41.51], 42.37, 1.05, level);
  garita(out, [53.33, 21.62], 42.37, 1.08, level);
  garita(out, [27.54, -30.49], 31.3, 0.91, level);
  garita(out, [3.12, -34.64], 1.32, 0.89, level);
  enclosedRange(out, [29.35, -39.05], [40.2, -39.41], 3.35, 42.37, 46.97, level);
  enclosedRange(out, [38.17, 11.22], [30.68, 11.13], 3.81, 42.37, 46.15, level);
  enclosedRange(out, [13.12, -27.52], [16.76, -22.28], 2.84, 14.2, 17.52, level);
  if (level >= 1) {
    steps(out, [29.65, -18.21], [38.95, -20.45], 42.42, 44.86, 2.08, level);
    steps(out, [20.08, -21.96], [27.83, -19.2], 31.38, 33.58, 1.85, level);
    steps(out, [8.22, -27.13], [14.87, -24.71], 14.25, 16.26, 1.8, level);
    steps(out, [-14.82, -29.45], [-2.58, -25.06], 1.36, 4.28, 1.68, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
