/**
 * Hamburg Planetarium: the former water tower in the Stadtpark on its mapped building parts.
 * +Z faces the park meadow; y = 0 is the park path in front. See reference-rights/open-review.md.
 */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.62 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74 },
  white: { slot: 'trim', graph: 'plaster_lime', roughness: 0.8 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4a5354',
    name: 'Recessed tinted glazing',
    roughness: 0.42,
  },
  gold: { slot: 'trim', localRef: 'palette:#d9b767', name: 'Gilded letters', roughness: 0.5 },
  hedge: { slot: 'trim', localRef: 'palette:#50643a', name: 'Clipped hedge', roughness: 0.97 },
};

const brick = rgb('a05c49');
const brickPale = rgb('a9644f');
const brickDeep = rgb('7d4638');
const brickShade = rgb('56332b');
const crest = rgb('7a2f2b');
const stone = rgb('a8a297');
const stoneDark = rgb('8b877e');
const paving = rgb('9a958b');
const roofDark = rgb('5b5b58');
const white = rgb('dedbd0');
const coping = rgb('a3a49b');
const domeBrown = rgb('74605b');
const patina = rgb('9dbcab');
const pane = rgb('49514f');
const paneDark = rgb('30302e');
const gold = rgb('dcbb6d');
const hedge = rgb('566b40');

const RAD = Math.PI / 180;
/** True while a far level is built. */
let flat = false;
const BOW = { radius: 17.04, z: -0.24 };
const SHAFT = 14.5;
const FRONT = 16.5;
const PLINTH = 3.8;
const TOWER_TOP = 39.2;
const DECK = 38.4;
const DRUM = 13.33;

/** Angle from the park axis (0 = +Z, positive toward +X) and radius to [x, z]. */
const at = (degrees, r, z = 0) => [
  r * Math.sin(degrees * RAD),
  z + r * Math.cos(degrees * RAD),
];
/** Wall between two angles of a round wall, facing outward. */
const roundWall = (from, to, r, z = 0) => wallFace(at(from, r, z), at(to, r, z));
const arc = (from, to, steps, r, z = 0) =>
  Array.from({ length: steps + 1 }, (_, i) => at(from + ((to - from) * i) / steps, r, z));

const rect = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Upright solid over a possibly concave [x, z] outline, open below unless `bottom`. */
function extrude(out, slot, outline, y0, y1, color, options = {}) {
  const { topSlot = slot, topColor = color, bottom = false } = options;
  const ring = outwardRing(
    outline.filter((p, i, all) => {
      const q = all[(i + 1) % all.length];
      return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4;
    }),
  );
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    rect(out, slot, F, 0, F.length, y0, y1, 0, color);
  }
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((n) => ring[n]);
    const turn = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    const [q, r] = turn > 0 ? [b, c] : [c, b];
    const P = ([x, z], y) => [x, y, z];
    tri(out, topSlot, P(a, y1), P(q, y1), P(r, y1), topColor);
    if (bottom) tri(out, slot, P(a, y0), P(r, y0), P(q, y0), color);
  }
}

/** Side, sill and head faces of a rectangular recess between depths d0 (front) and d1. */
function reveal(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
}

/**
 * Wall u0..u1, y0..y1 at depth d with openings stacked in one column. Each opening is
 * { u, w, y0, y1, depth, slot, color, inner }; `inner` places a second opening in its back wall.
 */
function wall(out, F, u0, u1, y0, y1, openings, color, d = 0) {
  if (flat) {
    // Far levels: openings lie as thin panes on an unbroken wall.
    rect(out, 'brick', F, u0, u1, y0, y1, d, color);
    for (const { u, w, inner, ...hole } of openings) {
      const pick = inner ?? { u, w, ...hole };
      rect(out, pick.slot, F, u - pick.w / 2, u + pick.w / 2, pick.y0, pick.y1, d + 0.12, pick.color);
    }
    return;
  }
  let y = y0;
  for (const hole of [...openings].sort((a, b) => a.y0 - b.y0)) {
    const a = hole.u - hole.w / 2,
      b = hole.u + hole.w / 2;
    if (hole.y0 > y + 1e-6) rect(out, 'brick', F, u0, u1, y, hole.y0, d, color);
    if (a > u0 + 1e-6) rect(out, 'brick', F, u0, a, hole.y0, hole.y1, d, color);
    if (b < u1 - 1e-6) rect(out, 'brick', F, b, u1, hole.y0, hole.y1, d, color);
    const back = d - hole.depth;
    reveal(out, 'brick', F, a, b, hole.y0, hole.y1, d, back, hole.edge ?? color);
    if (hole.inner) wall(out, F, a, b, hole.y0, hole.y1, [hole.inner], hole.color, back);
    else rect(out, hole.slot, F, a, b, hole.y0, hole.y1, back, hole.color);
    y = hole.y1;
  }
  if (y < y1 - 1e-6) rect(out, 'brick', F, u0, u1, y, y1, d, color);
}

/** Wall with one round-headed niche; the head springs at `spring` over `half`. */
function archWall(out, F, u0, u1, y0, y1, { half, base, spring, depth, steps, back }, color, d = 0) {
  const head = roundArch(half, steps).map(([u, y]) => [u, spring + y]);
  if (base > y0 + 1e-6) rect(out, 'brick', F, u0, u1, y0, base, d, color);
  rect(out, 'brick', F, u0, -half, base, spring, d, color);
  rect(out, 'brick', F, half, u1, base, spring, d, color);
  rect(out, 'brick', F, u0, -half, spring, y1, d, color);
  rect(out, 'brick', F, half, u1, spring, y1, d, color);
  const outline = [[-half, base], ...head, [half, base]];
  for (let i = 0; i + 1 < head.length; i++) {
    const [ua, ya] = head[i],
      [ub, yb] = head[i + 1];
    quad4(out, 'brick', F.P(ua, ya, d), F.P(ub, yb, d), F.P(ub, y1, d), F.P(ua, y1, d), color);
  }
  for (let i = 0; i + 1 < outline.length; i++) {
    const [ua, ya] = outline[i],
      [ub, yb] = outline[i + 1];
    quad4(
      out,
      'brick',
      F.P(ub, yb, d),
      F.P(ua, ya, d),
      F.P(ua, ya, d - depth),
      F.P(ub, yb, d - depth),
      color,
    );
  }
  quad4(
    out,
    'brick',
    F.P(-half, base, d),
    F.P(half, base, d),
    F.P(half, base, d - depth),
    F.P(-half, base, d - depth),
    color,
  );
  fan(
    out,
    'brick',
    [[-half, base], [half, base], ...head.slice().reverse().slice(0, -1), [-half, spring]]
      .filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-6)
      .map(([u, y]) => F.P(u, y, d - depth)),
    back,
  );
}

/** Band around a round wall, open at the ends: front, top and underside. */
function roundBand(out, slot, from, to, steps, r0, r1, y0, y1, color, z = 0) {
  const inner = arc(from, to, steps, r0, z),
    outer = arc(from, to, steps, r1, z);
  for (let i = 0; i < steps; i++) {
    const [a, b] = [outer[i], outer[i + 1]],
      [c, d] = [inner[i], inner[i + 1]];
    const P = ([x, zz], y) => [x, y, zz];
    quad4(out, slot, P(a, y0), P(b, y0), P(b, y1), P(a, y1), color);
    quad4(out, slot, P(a, y1), P(b, y1), P(d, y1), P(c, y1), color);
    quad4(out, slot, P(c, y0), P(d, y0), P(b, y0), P(a, y0), color);
  }
}

const mirror = (points) => points.map(([x, z]) => [-x, z]);
const PLINTH_REAR = arc(94, 266, 20, 25.05, -1.02);
const bowEdge = (r, half, steps) => arc(-half, half, steps, r, BOW.z);

/** Stone plinth, 2017 foyer ring with hedge, basin steps and the two park stairs. */
function base(out, tier) {
  const rough = tier < 1;
  const basin = bowEdge(17.24, 29.4, rough ? 4 : 10);
  const outline = [
    ...basin,
    [8.46, FRONT + 0.67],
    [18.7, FRONT + 0.67],
    [18.7, 6.5],
    [25, 6.5],
    ...(rough ? arc(94, 266, 8, 25.05, -1.02) : PLINTH_REAR),
    [-24.72, 6.5],
    [-18.75, 6.5],
    [-18.75, FRONT + 0.67],
    [-8.46, FRONT + 0.67],
  ];
  extrude(out, 'stone', outline, -1.5, PLINTH, stone, { topColor: paving });
  const steps = [8, 14, 20][tier];
  const ringInner = [[25, 6.5], ...arc(94, 266, steps, 25.05, -1.02), [-24.72, 6.5]];
  const ringOuter = [[27.4, 6.48], ...arc(92, 268, steps, 27.44, -1.0), [-27.28, 6.6]];
  extrude(out, 'brick', [...ringInner, ...ringOuter.slice().reverse()], -1.5, 3.45, brickPale, {
    topSlot: 'stone',
    topColor: roofDark,
  });
  if (tier < 2) return;
  const lip = (r) => [[r + 0.02, 6.4], ...arc(92, 268, steps, r, -1.0), [-r + 0.1, 6.4]];
  extrude(out, 'stone', [...lip(27.0), ...lip(27.52).reverse()], 3.45, 3.95, stoneDark);
  const green = (r) => [[r, 6], ...arc(92, 268, steps, r, -1.0), [-r, 6]];
  extrude(out, 'hedge', [...green(25.25), ...green(26.35).reverse()], 3.45, 4.95, hedge);
  // Low basin steps under the bow and the two stone blocks beside them.
  for (const [r, top, half, tint] of [
    [19.39, 1.35, 25.9, stone],
    [20.72, 0.55, 29.3, stoneDark],
  ]) {
    const outer = bowEdge(r, half, 10);
    const back = r < 20 ? 17.1 : 17.16;
    extrude(out, 'stone', [...outer, [8.45, back], [-8.45, back]], -1.5, top, tint);
  }
  for (const s of [-1, 1]) {
    const x = s * 11.56;
    abox(out, 'stone', [x - 1.46, -1.5, 17.1], [x + 1.46, 3.35, 18], stone);
  }
  // Courses of the ashlar plinth and the coping line of the basin wall.
  for (const [a, b] of [
    [[8.46, 17.17], [10.1, 17.17]],
    [[13.02, 17.17], [18.7, 17.17]],
    [[-18.75, 17.17], [-13.02, 17.17]],
    [[-10.1, 17.17], [-8.46, 17.17]],
  ]) {
    const F = wallFace(a, b);
    fbox(out, 'stone', F, 0, F.length, 3.45, PLINTH + 0.03, 0, 0.08, stoneDark);
    fbox(out, 'stone', F, 0, F.length, -0.6, 0.55, 0, 0.12, stoneDark);
  }
  roundBand(out, 'stone', -29.2, 29.2, 14, 17.0, 17.42, 3.5, PLINTH + 0.03, stoneDark, BOW.z);
  // Ground-level doors of the foyer ring: north, south and west.
  for (const angle of [90, 180, 270]) {
    const [x, z] = at(angle, 27.5, angle === 180 ? -1 : -0.9);
    const F = facade([x, z], [Math.cos(angle * RAD), -Math.sin(angle * RAD)]);
    fbox(out, 'white', F, -2.7, 2.7, -0.4, 3.1, -0.4, 0.22, coping);
    rect(out, 'glass', F, -2.35, 2.35, 0.02, 2.75, 0.25, paneDark);
    for (const u of [-2.35, -1.2, 0, 1.2, 2.35])
      fbox(out, 'white', F, u - 0.05, u + 0.05, 0.02, 2.75, 0.22, 0.31, coping);
  }
}

function stairs(out, tier) {
  const count = [4, 7, 25][tier];
  const depth = 10.1 / count;
  for (const s of [-1, 1]) {
    const [x0, x1] = s > 0 ? [18.72, 24.55] : [-24.4, -18.77];
    for (let i = 0; i < count; i++) {
      const top = PLINTH - (PLINTH * i) / count;
      const z = 6.52 + i * depth;
      // Tread and riser; the plinth closes one side and the cheek wall the other.
      const next = i + 1 === count ? -1.2 : PLINTH - (PLINTH * (i + 1)) / count;
      quad4(out, 'stone', [x0, top, z + depth], [x1, top, z + depth], [x1, top, z], [x0, top, z], paving);
      quad4(
        out,
        'stone',
        [x0, next, z + depth],
        [x1, next, z + depth],
        [x1, top, z + depth],
        [x0, top, z + depth],
        stoneDark,
      );
    }
    // Sloping cheek wall on the outer side.
    const [a, b] = s > 0 ? [x1 - 0.02, x1 + 0.45] : [x0 - 0.45, x0 + 0.02];
    const [za, zb] = [6.48, 17.0];
    const [ya, yb] = [PLINTH + 0.75, 0.75];
    const low = -1.5;
    quad4(out, 'stone', [a, yb, zb], [b, yb, zb], [b, ya, za], [a, ya, za], stoneDark);
    quad4(out, 'stone', [a, low, zb], [b, low, zb], [b, yb, zb], [a, yb, zb], stone);
    quad4(out, 'stone', [b, low, zb], [b, low, za], [b, ya, za], [b, yb, zb], stone);
    quad4(out, 'stone', [a, low, za], [a, low, zb], [a, yb, zb], [a, ya, za], stone);
    quad4(out, 'stone', [b, low, za], [a, low, za], [a, ya, za], [b, ya, za], stone);
  }
}

// Mapped piers of the colonnade; the two corner piers at the front are drawn separately.
const PIERS = [
  [-2.2, -17.55],
  [2.2, -17.55],
  [6.7, -16.5],
  [10.65, -14.35],
  [13.9, -11.1],
  [16.25, -7.2],
  [17.5, -2.95],
  [17.8, 1.7],
  [17.8, 6.2],
  [17.8, 10.75],
];
const COLONNADE_OUT = [[18.47, FRONT], ...arc(90, 270, 24, 18.46), [-18.47, FRONT]];
const COLONNADE_IN = [[16.1, 13.2], ...arc(90, 270, 24, 16.26), [-16.1, 13.2]];

function colonnade(out, tier) {
  const step = [3, 2, 1][tier];
  const pick = (ring) => ring.filter((_, i) => i % step === 0 || i === ring.length - 1);
  const tidy = (ring) => (step === 1 ? ring : [ring[0], ...pick(ring.slice(1, -1)), ring.at(-1)]);
  const outer = tidy(COLONNADE_OUT),
    inner = tidy(COLONNADE_IN);
  const ring = [...outer, [-SHAFT - 0.02, FRONT], [-SHAFT - 0.02, 13.2], ...inner.slice().reverse(), [SHAFT + 0.02, 13.2], [SHAFT + 0.02, FRONT]];
  extrude(out, 'white', ring, 10.5, 11.25, white, { bottom: true });
  // Copper sheets on the roof ring, one shallow slab set back from the cornice edge.
  const shrink = (points, by) =>
    points.map(([x, z]) => (z > 1 ? [x - Math.sign(x) * by, z > 14 ? z - 0.15 : z] : [x, z]).map((v, i, p) => (p[1] > 1 ? v : v * (1 - by / 17))));
  const sheet = [
    ...shrink(outer, 0.16),
    [-SHAFT - 0.05, FRONT - 0.15],
    [-SHAFT - 0.05, 13.25],
    ...inner.slice().reverse(),
    [SHAFT + 0.05, 13.25],
    [SHAFT + 0.05, FRONT - 0.15],
  ];
  extrude(out, 'copper', sheet, 11.25, 11.45, patina);
  const piers = [...PIERS, ...mirror(PIERS).filter(([x]) => Math.abs(x) > 2.5)];
  for (const [i, [x, z]] of piers.entries()) {
    if (tier === 0 && i % 2) continue;
    const angle = z > 0 ? (x > 0 ? 90 : 270) : Math.atan2(x, z) / RAD;
    const F = facade([x, z], [Math.cos(angle * RAD), -Math.sin(angle * RAD)]);
    fbox(out, 'brick', F, -0.42, 0.42, PLINTH, 10.52, -0.42, 0.42, brickPale);
    if (tier > 1) {
      fbox(out, 'stone', F, -0.48, 0.48, PLINTH, 4.1, -0.48, 0.48, stoneDark);
      fbox(out, 'white', F, -0.47, 0.47, 9.98, 10.5, -0.47, 0.47, white);
    }
  }
  for (const s of [-1, 1]) {
    abox(out, 'brick', [s > 0 ? 17.02 : -18.48, PLINTH, 15.05], [s > 0 ? 18.48 : -17.02, 10.52, 16.52], brickPale);
    if (tier) {
      // Beam between corner pier and tower base, with dentils in front.
      abox(out, 'white', [s > 0 ? SHAFT : -17.1, 9.95, 15.4], [s > 0 ? 17.1 : -SHAFT, 10.52, 16.3], white);
      if (tier > 1)
        for (let i = 0; i < 6; i++) {
          const x = s * (14.95 + i * 0.38);
          abox(out, 'white', [x - 0.09, 10.12, 16.28], [x + 0.09, 10.48, 16.44], white);
        }
    }
  }
  // White string course round the shaft at the same height.
  if (tier)
    for (const F of shaftFacets().map((f) => f.F))
      fbox(out, 'white', F, -0.02, F.length + 0.02, 10.6, 11.2, -0.05, 0.38, white);
}

/** Facets of the shaft: a wall strip for each window axis and plain strips between them. */
function shaftFacets() {
  const list = [];
  const half = 3.76;
  // Rear half circle, counterclockwise seen from above: +X side to -X side.
  for (let k = 0; k < 12; k++) {
    const c = 97.5 + 15 * k;
    list.push({ F: roundWall(c - 7.5, c - half, SHAFT) });
    list.push({ F: roundWall(c - half, c + half, SHAFT), window: true });
    list.push({ F: roundWall(c + half, c + 7.5, SHAFT) });
  }
  return list;
}

/** The three openings in one window axis: tall window, small window, slit under the parapet. */
function axisOpenings(u) {
  return [
    {
      u,
      w: 1.86,
      y0: 13.6,
      y1: 23.6,
      depth: 0.32,
      color: brickDeep,
      inner: { u, w: 1.15, y0: 13.9, y1: 22.2, depth: 0.3, slot: 'glass', color: pane, edge: brickDeep },
    },
    { u, w: 0.62, y0: 29.55, y1: 30.5, depth: 0.35, slot: 'glass', color: paneDark },
    { u, w: 0.42, y0: 32.8, y1: 35.9, depth: 0.35, slot: 'glass', color: paneDark },
  ];
}

function glazingBars(out, F, u) {
  const d = -0.6;
  for (let i = 1; i < 14; i++) {
    const y = 13.9 + (8.3 * i) / 14;
    rect(out, 'white', F, u - 0.55, u + 0.55, y - 0.035, y + 0.035, d, coping);
  }
  for (const du of [-0.2, 0.2])
    rect(out, 'white', F, u + du - 0.03, u + du + 0.03, 13.95, 22.15, d + 0.03, coping);
}

function shaft(out, tier) {
  const y0 = PLINTH - 0.02;
  if (tier === 0) {
    const ring = [[SHAFT, FRONT], ...arc(90, 270, 10, SHAFT), [-SHAFT, FRONT], [-8.6, FRONT], [-8.6, 14.47], [8.6, 14.47], [8.6, FRONT]];
    extrude(out, 'brick', ring, y0, TOWER_TOP, brick, { topSlot: 'stone', topColor: roofDark });
    for (let k = 0; k < 12; k += 1) {
      const F = roundWall(97.5 + 15 * k - 2.2, 97.5 + 15 * k + 2.2, SHAFT + 0.12);
      rect(out, 'glass', F, 0, F.length, 13.8, 22.6, 0, pane);
    }
    for (const s of [-1, 1])
      for (const z of [3.6, 8.5]) {
        const F = facade([s * (SHAFT + 0.12), z], [0, -s]);
        rect(out, 'glass', F, -0.6, 0.6, 13.8, 22.6, 0, pane);
      }
    return;
  }
  for (const { F, window } of shaftFacets()) {
    const holes = window ? axisOpenings(F.length / 2) : [];
    wall(out, F, 0, F.length, y0, TOWER_TOP, holes, brick);
    if (window && tier > 1) glazingBars(out, F, F.length / 2);
  }
  for (const s of [-1, 1]) {
    // Straight flank: two more window axes and a column of small stair windows.
    const F = s > 0 ? wallFace([SHAFT, FRONT], [SHAFT, 0]) : wallFace([-SHAFT, 0], [-SHAFT, FRONT]);
    const u = (z) => (s > 0 ? FRONT - z : z);
    const cuts = [0, 1.2, 6.05, 10.4, FRONT].map(u).sort((a, b) => a - b);
    const axes = [3.6, 8.5, 12.3].map(u);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const axis = axes.find((a) => a > cuts[i] && a < cuts[i + 1]);
      const small = axis === u(12.3);
      const holes =
        axis === undefined
          ? []
          : small
            ? [14.6, 19.2, 23.8, 29.55, 33.4].map((y) => ({
                u: axis,
                w: 0.62,
                y0: y,
                y1: y + 1.05,
                depth: 0.35,
                slot: 'glass',
                color: paneDark,
              }))
            : axisOpenings(axis);
      wall(out, F, cuts[i], cuts[i + 1], y0, TOWER_TOP, holes, brick);
      if (axis !== undefined && !small && tier > 1) glazingBars(out, F, axis);
    }
    // Front of the corner tower with the long slot under the coping.
    const G = s > 0 ? wallFace([8.6, FRONT], [SHAFT, FRONT]) : wallFace([-SHAFT, FRONT], [-8.6, FRONT]);
    wall(
      out,
      G,
      0,
      G.length,
      10,
      TOWER_TOP,
      [{ u: 2.95, w: 0.4, y0: 33.8, y1: 38.9, depth: 0.28, slot: 'glass', color: paneDark, edge: brickDeep }],
      brick,
    );
    if (tier > 1) fbox(out, 'white', G, 2.7, 3.2, 33.35, 33.8, 0, 0.14, coping);
    // Return into the recess behind the bow.
    const R = s > 0 ? wallFace([8.6, 14.47], [8.6, FRONT]) : wallFace([-8.6, FRONT], [-8.6, 14.47]);
    rect(out, 'brick', R, 0, R.length, y0, TOWER_TOP, 0, brick);
    towerBase(out, G, tier);
  }
  recess(out, tier);
}

/** Lower front of a corner tower: a shallow panel with a blind arch. */
function towerBase(out, G, tier) {
  const F = facade([G.P(2.95, 0)[0], FRONT + 0.22], G.along);
  const half = 3.1;
  rect(out, 'brick', F, -half, -1.8, PLINTH, 10.5, 0, brickPale);
  rect(out, 'brick', F, 1.8, half, PLINTH, 10.5, 0, brickPale);
  rect(out, 'brick', F, -1.8, 1.8, 9.75, 10.5, 0, brickPale);
  reveal(out, 'brick', F, -1.8, 1.8, PLINTH, 9.75, 0, -0.12, brickPale);
  archWall(
    out,
    F,
    -1.8,
    1.8,
    PLINTH,
    9.75,
    { half: 1.3, base: 4.05, spring: 8, depth: 0.38, steps: tier > 1 ? 12 : 6, back: brickDeep },
    brickPale,
    -0.12,
  );
  for (const u of [-half, half]) {
    const e = u < 0 ? [F.P(u, 0, -0.5), F.P(u, 0, 0)] : [F.P(u, 0, 0), F.P(u, 0, -0.5)];
    const E = wallFace([e[0][0], e[0][2]], [e[1][0], e[1][2]]);
    rect(out, 'brick', E, 0, E.length, PLINTH, 10.5, 0, brickPale);
  }
  fbox(out, 'white', F, -half - 0.12, half + 0.12, 10.5, 11.25, -0.6, 0.16, white, { bottom: true });
  if (tier > 1) fbox(out, 'white', F, -half - 0.05, half + 0.05, 10.3, 10.5, -0.5, 0.08, white, { bottom: true });
}

/** Wall behind the bow with the great arched niche and the coat of arms. */
function recess(out, tier) {
  const F = facade([0, 14.47], [1, 0]);
  const niche = { half: 6.4, base: 26.4, spring: 27.4, depth: 1.5, steps: tier > 1 ? 24 : 12, back: brickPale };
  archWall(out, F, -8.6, 8.6, 25.5, 38.95, niche, brick);
  // Flush ring of standing bricks around the arch, drawn as a thin darker band.
  const ring = (r) => roundArch(r, niche.steps).map(([u, y]) => [u, niche.spring + y]);
  const a = ring(6.42),
    b = ring(7.75);
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, 'brick', F.P(...a[i], 0.05), F.P(...a[i + 1], 0.05), F.P(...b[i + 1], 0.05), F.P(...b[i], 0.05), brickDeep);
  fbox(out, 'brick', F, -1.75, 1.75, 29.7, 33.3, -1.5, -1.3, crest);
  if (tier > 1) {
    // Hamburg arms in low relief: gate wall, three towers and the two supporting lions.
    const S = (u0, u1, y0, y1) => fbox(out, 'brick', F, u0, u1, y0, y1, -1.3, -1.12, brickShade);
    S(-0.75, 0.75, 30.1, 31.2);
    for (const u of [-0.55, 0, 0.55]) S(u - 0.16, u + 0.16, 31.2, u ? 31.75 : 32.1);
    for (const s of [-1, 1]) {
      S(s * 1.25 - 0.22, s * 1.25 + 0.22, 30, 32.2);
      S(s * 1.05 - 0.2, s * 1.05 + 0.2, 32.2, 32.7);
    }
    fbox(out, 'brick', F, 3.2, 4.6, 26.4, 28.1, -1.5, -1.35, crest);
  }
}

/** Bow with five loggia openings, lion spouts, gilded name and white cornices. */
function bow(out, tier) {
  const { radius: r, z } = BOW;
  const y0 = 0;
  if (tier === 0) {
    const ring = [...arc(-30.3, 30.3, 6, r, z), [8.6, 14.3], [-8.6, 14.3]];
    extrude(out, 'brick', ring, y0, 25.2, brick);
    extrude(out, 'white', [...arc(-30.2, 30.2, 6, r + 0.3, z), [8.5, 14.4], [-8.5, 14.4]], 25.2, 25.9, white);
    for (let k = -2; k <= 2; k++) {
      const F = roundWall(9.8 * k - 2.95, 9.8 * k + 2.95, r + 0.12, z);
      rect(out, 'glass', F, 0, F.length, 11.1, 21.4, 0, brickShade);
    }
    return;
  }
  for (let k = -2; k <= 2; k++) {
    const c = 9.8 * k;
    const F0 = roundWall(c - 2.95, c + 2.95, r, z);
    const F = facade(F0.P(F0.length / 2, 0).filter((_, i) => i !== 1), F0.along);
    const w = F0.length / 2;
    // Lion spout panel, sill and loggia opening.
    wall(
      out,
      F,
      -w,
      w,
      y0,
      10.35,
      [{ u: 0, w: 1.3, y0: 4.9, y1: 9.7, depth: 0.22, slot: 'brick', color: brickDeep }],
      brick,
    );
    fbox(out, 'white', F, -w - 0.02, w + 0.02, 10.35, 11.1, -0.1, 0.16, white, { bottom: true });
    const loggia = { half: w - 0.03, base: 11.1, spring: 20.82, depth: 1.75, steps: tier > 1 ? 12 : 6, back: brickShade };
    archWall(out, F, -w, w, 11.0, 22, loggia, brickPale);
    wall(
      out,
      F,
      -w,
      w,
      22,
      25.3,
      [{ u: 0, w: w * 1.6, y0: 22.25, y1: 23.25, depth: 0.12, slot: 'brick', color: brickDeep }],
      brick,
    );
    if (tier > 1) {
      fbox(out, 'stone', F, -0.32, 0.32, 5.55, 6.25, -0.22, 0.28, stoneDark, { bottom: true });
      fbox(out, 'stone', F, -0.16, 0.16, 5.7, 6.0, 0.28, 0.5, stoneDark, { bottom: true });
      fbox(out, 'brick', F, -0.45, 0.45, 9.0, 9.5, -0.22, -0.08, brickShade);
      // Railing in the opening.
      fbox(out, 'glass', F, -w + 0.05, w - 0.05, 12.1, 12.18, -0.45, -0.37, paneDark, { bottom: true });
      for (let i = 0; i <= 8; i++) {
        const u = -w + 0.1 + ((2 * w - 0.2) * i) / 8;
        rect(out, 'glass', F, u - 0.02, u + 0.02, 11.1, 12.1, -0.4, paneDark);
      }
    }
  }
  // Four piers between the openings stand proud and run up to the frieze.
  for (const c of [-14.7, -4.9, 4.9, 14.7]) {
    const F = roundWall(c - 1.95, c + 1.95, r, z);
    fbox(out, 'brick', F, 0, F.length, PLINTH - 0.02, 23.4, -0.3, 0.3, brickPale);
    rect(out, 'brick', F, 0, F.length, 23.4, 25.3, 0, brick);
  }
  for (const [a, b] of [
    [-30.3, -26.4],
    [-26.4, -22.55],
    [22.55, 26.4],
    [26.4, 30.3],
  ]) {
    const F = roundWall(a, b, r, z);
    rect(out, 'brick', F, 0, F.length, y0, 25.3, 0, brick);
  }
  const steps = tier > 1 ? 18 : 10;
  roundBand(out, 'white', -30.1, 30.1, steps, r - 0.4, r + 0.18, 25.2, 25.5, white, z);
  roundBand(out, 'white', -30, 30, steps, r - 0.4, r + 0.36, 25.5, 25.9, white, z);
  extrude(out, 'stone', [...arc(-30.2, 30.2, 10, r - 0.3, z), [8.55, 14.4], [-8.55, 14.4]], 25.1, 25.7, roofDark);
  if (tier > 1) name(out);
}

// Strokes of the capitals in a unit box.
const O = 0.16;
const STROKES = {
  P: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0.8, 1, 0.8, 0.48], [0.8, 0.48, 0, 0.48]],
  L: [[0, 1, 0, 0], [0, 0, 0.8, 0]],
  A: [[0, 0, 0.45, 1], [0.45, 1, 0.9, 0], [0.18, 0.36, 0.72, 0.36]],
  N: [[0, 0, 0, 1], [0, 1, 0.85, 0], [0.85, 0, 0.85, 1]],
  E: [[0, 0, 0, 1], [0, 1, 0.78, 1], [0, 0.5, 0.68, 0.5], [0, 0, 0.78, 0]],
  T: [[0, 1, 0.9, 1], [0.45, 1, 0.45, 0]],
  R: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0.8, 1, 0.8, 0.5], [0.8, 0.5, 0, 0.5], [0.35, 0.5, 0.85, 0]],
  I: [[0.45, 0, 0.45, 1]],
  U: [[0, 1, 0, 0.05], [0, 0, 0.85, 0], [0.85, 0.05, 0.85, 1]],
  M: [[0, 0, 0, 1], [0, 1, 0.45, 0.3], [0.45, 0.3, 0.9, 1], [0.9, 1, 0.9, 0]],
};

function name(out) {
  const word = 'PLANETARIUM';
  const pitch = 4.45;
  for (let i = 0; i < word.length; i++) {
    const [x, z] = at((i - 5) * pitch, BOW.radius, BOW.z);
    const t = (i - 5) * pitch * RAD;
    const F = facade([x, z], [Math.cos(t), -Math.sin(t)]);
    for (const [a, b, c, d] of STROKES[word[i]]) {
      const [ua, ub] = [(a - 0.45) * 0.95, (c - 0.45) * 0.95];
      const [ya, yb] = [23.82 + b * 1.05, 23.82 + d * 1.05];
      const len = Math.hypot(ub - ua, yb - ya);
      const [tu, ty] = [((ub - ua) / len) * (O / 2), ((yb - ya) / len) * (O / 2)];
      const q = [
        [ua - tu + ty, ya - ty - tu],
        [ub + tu + ty, yb + ty - tu],
        [ub + tu - ty, yb + ty + tu],
        [ua - tu - ty, ya - ty + tu],
      ];
      const front = q.map(([u, y]) => F.P(u, y, 0.2)),
        back = q.map(([u, y]) => F.P(u, y, 0.06));
      quad4(out, 'gold', ...front, gold);
      for (let j = 0; j < 4; j++) {
        const n = (j + 1) % 4;
        quad4(out, 'gold', back[j], back[n], front[n], front[j], gold);
      }
    }
  }
}

/** Copings, roof deck and the low roof houses on the two corner towers. */
function roofDeck(out, tier) {
  if (tier === 0) return;
  const outline = [[SHAFT, FRONT], ...arc(90, 270, 24, SHAFT), [-SHAFT, FRONT], [-8.6, FRONT], [-8.6, 14.47], [8.6, 14.47], [8.6, FRONT]];
  extrude(out, 'stone', outline.map(([x, z]) => [x * 0.995, z * 0.995]), DECK - 0.5, DECK, roofDark);
  // Parapet coping, open toward the deck.
  const cap = (ring, y0, y1, inset, outset) => {
    for (let i = 0; i + 1 < ring.length; i++) {
      const F = wallFace(ring[i], ring[i + 1]);
      fbox(out, 'white', F, -0.04, F.length + 0.04, y0, y1, -inset, outset, coping, { bottom: true });
      rect(out, 'brick', wallFace(ring[i + 1], ring[i]), 0, F.length, DECK, y0, inset - 0.08, brick);
    }
  };
  cap([[8.6, FRONT], [SHAFT, FRONT], ...arc(90, 270, 24, SHAFT), [-SHAFT, FRONT], [-8.6, FRONT]].slice(0, 2), TOWER_TOP - 0.05, TOWER_TOP + 0.25, 0.42, 0.14);
  cap([[SHAFT, FRONT], ...arc(90, 270, 24, SHAFT), [-SHAFT, FRONT]], TOWER_TOP - 0.05, TOWER_TOP + 0.25, 0.42, 0.14);
  cap([[-SHAFT, FRONT], [-8.6, FRONT]], TOWER_TOP - 0.05, TOWER_TOP + 0.25, 0.42, 0.14);
  cap([[-8.6, 14.47], [8.6, 14.47]], 38.9, 39.15, 0.42, 0.12);
  // Inner sides of the two towers toward the recess.
  cap([[8.6, 14.5], [8.6, FRONT - 0.4]], TOWER_TOP - 0.02, TOWER_TOP + 0.22, 0.42, 0.1);
  cap([[-8.6, FRONT - 0.4], [-8.6, 14.5]], TOWER_TOP - 0.02, TOWER_TOP + 0.22, 0.42, 0.1);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [9.15, 13.75] : [-13.75, -9.15];
    abox(out, 'brick', [a, DECK - 0.1, 7.2], [b, 40.15, 13.15], brickPale);
    abox(out, 'copper', [a - 0.15, 40.15, 7.1], [b + 0.15, 40.4, 13.3], patina);
  }
  abox(out, 'brick', [-11.0, DECK - 0.1, 13.35], [-8.75, 41.9, 14.3], crest);
}

/** Tank drum of thirty bays, white cornices and the shallow brown metal dome. */
function drum(out, tier) {
  const bays = tier === 0 ? 20 : 30;
  if (tier === 0) {
    lathe(out, 'brick', [0, 0], [[DECK - 1, DRUM, DRUM], [49.9, DRUM, DRUM]], bays, brick, { capTop: false });
    lathe(out, 'white', [0, 0], [[49.9, DRUM, DRUM], [50, 14.1, 14.1], [50.9, 14.1, 14.1]], bays, white, { capTop: false });
    lathe(out, 'dome', [0, 0], [[50.9, 14.1, 14.1], [52.7, 11.7, 11.7], [55.9, 7.6, 7.6], [58.6, 0, 0]], bays, domeBrown, { capTop: false });
    for (let k = 0; k < bays; k += 2) {
      const F = roundWall(k * 18 - 3, k * 18 + 3, DRUM + 0.08);
      rect(out, 'glass', F, 0, F.length, 41, 45.6, 0, pane);
    }
    return;
  }
  for (let k = 0; k < bays; k++) {
    const c = k * 12;
    const F = roundWall(c - 3, c + 3, DRUM);
    const G = roundWall(c + 3, c + 9, DRUM);
    const m = F.length / 2;
    wall(
      out,
      F,
      0,
      F.length,
      DECK - 0.5,
      49.95,
      [
        {
          u: m,
          w: F.length - 0.02,
          y0: 40.5,
          y1: 46,
          depth: 0.2,
          color: brickDeep,
          inner: { u: m, w: 0.62, y0: 42.6, y1: 45.7, depth: 0.2, slot: 'glass', color: paneDark, edge: brickShade },
        },
      ],
      brick,
    );
    rect(out, 'brick', G, 0, G.length, DECK - 0.5, 49.95, 0, brick);
    // Round window with a thin brick ring.
    if (tier < 2 && k % 2) continue;
    const O2 = facade(F.P(m, 0).filter((_, i) => i !== 1), F.along);
    const n = tier > 1 ? 12 : 5;
    const disc = (r, d) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return O2.P(r * Math.cos(a), 48.55 + r * Math.sin(a), d);
      });
    fan(out, 'brick', disc(0.62, 0.05), brickDeep);
    fan(out, 'glass', disc(0.42, 0.09), paneDark);
    if (tier > 1)
      for (const H of [F, G])
        for (const u of [0.25, 0.75])
          fbox(out, 'white', H, H.length * u - 0.18, H.length * u + 0.18, 49.45, 49.92, 0, 0.34, white, { bottom: true });
  }
  const sides = tier > 1 ? 60 : 24;
  const turn = Math.PI / sides;
  const lathed = (slot, layers, color) => lathe(out, slot, [0, 0], layers.map(([y, r]) => [y, r, r]), sides, color, { capTop: false, rotation: turn });
  lathed('white', [[46.15, DRUM - 0.05], [46.2, DRUM + 0.2], [46.75, DRUM + 0.2], [46.85, DRUM - 0.05]], white);
  lathed('white', [[49.9, DRUM - 0.05], [49.92, 13.85], [50.35, 13.85], [50.4, 14.12], [50.9, 14.12], [51, 13.9]], white);
  const cap = (r) => 58.35 - 15.02 + Math.sqrt(15.02 ** 2 - r ** 2);
  const curve = [11.7, 10.6, 9.2, 7.6, 5.8, 3.9, 2, 0].map((r) => [cap(r), r]);
  lathed('dome', [[50.98, 14.0], [51.25, 13.9], [52.35, 12.15], [52.62, 11.95], ...curve], domeBrown);
  // Service platform on the crown and the ladder rail down the rear.
  lathe(out, 'white', [0, 0], [[58.2, 1.15, 1.15], [58.42, 1.15, 1.15]], tier > 1 ? 12 : 6, coping);
  if (tier < 2) return;
  for (let i = 0; i < 8; i++) {
    const [x, z] = at(i * 45, 1.05);
    abox(out, 'white', [x - 0.03, 58.4, z - 0.03], [x + 0.03, 59.3, z + 0.03], coping);
    const F = roundWall(i * 45, (i + 1) * 45, 1.05);
    fbox(out, 'white', F, 0, F.length, 59.22, 59.3, -0.03, 0.03, coping, { bottom: true });
  }
  const radii = [1.1, 3, 5, 7, 9, 10.6, 11.6];
  for (const s of [-0.4, 0.4])
    for (let i = 0; i + 1 < radii.length; i++) {
      const P = (r, up, side) => {
        const [x, z] = at(217, r);
        const [ex, ez] = [Math.cos(217 * RAD), -Math.sin(217 * RAD)];
        return [x + ex * (s + side), cap(r) + up, z + ez * (s + side)];
      };
      const [r0, r1] = [radii[i], radii[i + 1]];
      quad4(out, 'white', P(r1, 0.35, -0.06), P(r1, 0.35, 0.06), P(r0, 0.35, 0.06), P(r0, 0.35, -0.06), coping);
      quad4(out, 'white', P(r1, -0.1, 0.06), P(r0, -0.1, 0.06), P(r0, 0.35, 0.06), P(r1, 0.35, 0.06), coping);
      quad4(out, 'white', P(r0, -0.1, -0.06), P(r1, -0.1, -0.06), P(r1, 0.35, -0.06), P(r0, 0.35, -0.06), coping);
    }
}

function build(out, tier) {
  flat = tier < 2;
  base(out, tier);
  stairs(out, tier);
  colonnade(out, tier);
  shaft(out, tier);
  bow(out, tier);
  roofDeck(out, tier);
  drum(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 2);
