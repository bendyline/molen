/**
 * Zhongshan Bridge, Lanzhou: five steel through trusses of 45.9 m, 5.1 m high, on four river piers.
 *
 * The parallel-chord trusses of 1909 carry the arched ribs added in 1954: each rib starts as the
 * truss's own sloped end post, passes the top chord and rises to twice its height. Local +X runs
 * south along the deck, y 0 is the river's surface.
 */
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  truss: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  edge: { slot: 'trim', graph: 'metal_corrugated', roughness: 0.89 },
};
const iron = rgb('99a1a6'),
  ironLight = rgb('adb4b8'),
  ironDark = rgb('828a90'),
  road = rgb('8a8985'),
  walk = rgb('a39c92'),
  rail = rgb('b6bcc0'),
  pier = rgb('a19a8c'),
  pierDark = rgb('8b8578');

const LENGTH = 233.5,
  SPANS = 5,
  SPAN = 45.9,
  /** Road surface over the river. */
  DECK = 8.5,
  /** Truss planes either side of the 6 m roadway, and the outer edge of the walks. */
  PLANE = 3.5,
  EDGE = 5.6,
  FOOT = -2.6,
  PANELS = 10,
  CHORD = 5.1;
/** Rib heights over the deck at the panel points, read from the photographs in truss heights. */
const RIB = [0.15, 5.1, 7.5, 9.1, 10, 10.3, 10, 9.1, 7.5, 5.1, 0.15];

const flat = (out, slot, a, b, w, color) => {
  // A two-sided upright strip along the bridge, for the far level only.
  quad4(out, slot, [a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w, b[1], b[2]], [b[0] - w, b[1], b[2]], color);
  quad4(out, slot, [a[0] + w, a[1], a[2]], [a[0] - w, a[1], a[2]], [b[0] - w, b[1], b[2]], [b[0] + w, b[1], b[2]], color);
};
function span(out, middle, rank) {
  const x = (i) => middle - SPAN / 2 + 0.55 + ((SPAN - 1.1) * i) / PANELS,
    at = (i, y, z) => [x(i), DECK + y, z];
  for (const side of [-1, 1]) {
    const z = side * PLANE,
      points = rank === 0 ? [0, 1, 3, 5, 7, 9, 10] : RIB.map((_, i) => i);
    beamPath(out, 'truss', points.map((i) => at(i, RIB[i], z)), 0.42, 0.5, ironLight);
    if (rank === 0) {
      quad4(out, 'truss', at(1, CHORD - 0.25, z), at(9, CHORD - 0.25, z), at(9, CHORD + 0.25, z), at(1, CHORD + 0.25, z), iron);
      quad4(out, 'truss', at(9, CHORD - 0.25, z), at(1, CHORD - 0.25, z), at(1, CHORD + 0.25, z), at(9, CHORD + 0.25, z), iron);
      for (const i of [3, 5, 7]) flat(out, 'truss', at(i, 0, z), at(i, RIB[i], z), 0.16, iron);
      continue;
    }
    beam(out, 'truss', at(1, CHORD, z), at(9, CHORD, z), 0.34, 0.42, iron);
    for (let i = 1; i < PANELS; i++)
      beam(out, 'truss', at(i, 0, z), at(i, RIB[i], z), 0.26, 0.24, iron);
    // Pratt diagonals fall towards the middle of the span; the two middle panels are crossed.
    for (let i = 1; i < PANELS - 1; i++) {
      const left = i < PANELS / 2;
      if (rank === 1 && i > 2 && i < 7) continue;
      beam(out, 'truss', at(left ? i : i + 1, CHORD, z), at(left ? i + 1 : i, 0.1, z), 0.12, 0.2, ironDark);
      if (rank === 2 && (i === 4 || i === 5))
        beam(out, 'truss', at(left ? i + 1 : i, CHORD, z), at(left ? i : i + 1, 0.1, z), 0.1, 0.12, ironDark);
    }
    if (rank === 2)
      for (let i = 1; i < PANELS; i++) {
        for (const y of i === 1 || i === PANELS - 1 ? [CHORD] : [CHORD, RIB[i]])
          abox(out, 'truss', [x(i) - 0.42, DECK + y - 0.36, z - 0.24], [x(i) + 0.42, DECK + y + 0.3, z + 0.24], ironDark);
      }
  }
  // Struts and crossed bracing between the two ribs.
  for (let i = 1; i < PANELS; i++) {
    if (rank === 0) {
      if (i === 3 || i === 7) quadStrut(out, x(i), RIB[i]);
      continue;
    }
    if (rank === 2 || i % 2)
      beam(out, 'truss', at(i, RIB[i], -PLANE), at(i, RIB[i], PLANE), 0.24, 0.3, iron);
    if (i === PANELS - 1) continue;
    beam(out, 'truss', at(i, RIB[i], -PLANE), at(i + 1, RIB[i + 1], PLANE), 0.14, 0.14, ironLight);
    if (rank === 2)
      beam(out, 'truss', at(i, RIB[i], PLANE), at(i + 1, RIB[i + 1], -PLANE), 0.14, 0.14, ironLight);
  }
  if (rank === 0) return;
  // Portal beams at the ends of the top chord.
  for (const i of [1, PANELS - 1])
    abox(out, 'truss', [x(i) - 0.14, DECK + CHORD - 0.95, -PLANE], [x(i) + 0.14, DECK + CHORD - 0.2, PLANE], iron);
}
function quadStrut(out, x, y) {
  const a = [x - 0.2, DECK + y, -PLANE],
    b = [x - 0.2, DECK + y, PLANE],
    c = [x + 0.2, DECK + y, PLANE],
    d = [x + 0.2, DECK + y, -PLANE];
  quad4(out, 'truss', a, b, c, d, iron);
  quad4(out, 'truss', d, c, b, a, iron);
}
function deck(out, rank) {
  const half = LENGTH / 2;
  abox(out, 'deck', [-half, DECK - 0.35, -PLANE + 0.24], [half, DECK, PLANE - 0.24], road);
  for (const side of [-1, 1]) {
    const lo = side > 0 ? PLANE - 0.24 : -EDGE,
      hi = side > 0 ? EDGE : -PLANE + 0.24;
    abox(out, 'edge', [-half, DECK - 0.25, lo], [half, DECK + 0.12, hi], walk);
    // Lower chord and the walk's outer girder.
    abox(out, 'truss', [-half, DECK - 1.05, side * PLANE - 0.22], [half, DECK - 0.25, side * PLANE + 0.22], ironDark);
    if (rank === 0) {
      for (const turn of [0, 1]) {
        const a = turn ? half : -half;
        quad4(out, 'truss', [a, DECK + 0.95, side * EDGE], [-a, DECK + 0.95, side * EDGE], [-a, DECK + 1.2, side * EDGE], [a, DECK + 1.2, side * EDGE], rail);
      }
      continue;
    }
    abox(out, 'truss', [-half, DECK - 0.6, side * EDGE - 0.09], [half, DECK + 0.12, side * EDGE + 0.09], iron);
    for (const [y, t] of rank === 2 ? [
      [0.45, 0.05],
      [0.78, 0.05],
      [1.15, 0.09],
    ] : [
      [0.6, 0.06],
      [1.15, 0.09],
    ])
      abox(out, 'truss', [-half, DECK + y - t, side * EDGE - t], [half, DECK + y + t, side * EDGE + t], rail);
    const posts = rank === 2 ? 100 : 15;
    for (let i = 0; i <= posts; i++) {
      const x = -half + 0.06 + ((LENGTH - 0.12) * i) / posts;
      if (rank === 2) abox(out, 'truss', [x - 0.05, DECK + 0.12, side * EDGE - 0.05], [x + 0.05, DECK + 1.1, side * EDGE + 0.05], rail);
      else flat(out, 'truss', [x, DECK + 0.12, side * EDGE], [x, DECK + 1.1, side * EDGE], 0.09, rail);
    }
  }
  if (rank < 2) return;
  // Floor beams carry the roadway and reach out under the walks.
  for (let s = 0; s < SPANS; s++)
    for (let i = 0; i <= PANELS; i++) {
      const x = (s - SPANS / 2) * SPAN + 0.55 + ((SPAN - 1.1) * i) / PANELS;
      abox(out, 'truss', [x - 0.12, DECK - 0.95, -EDGE + 0.1], [x + 0.12, DECK - 0.4, EDGE - 0.1], ironDark);
    }
}
/** Concrete-cased river piers with pointed cutwaters, longer than the bridge is wide. */
function supports(out, rank) {
  for (let i = 1; i < SPANS; i++) {
    const x = (i - SPANS / 2) * SPAN;
    const ring = (w, l) => [
      [x - w, -l],
      [x, -l - w * 0.9],
      [x + w, -l],
      [x + w, l],
      [x, l + w * 0.9],
      [x - w, l],
    ];
    if (rank === 0) {
      extrude(out, 'stone', ring(1.6, 5.1), FOOT, DECK - 1.05, pier, { top: false });
      continue;
    }
    extrude(out, 'stone', ring(1.75, 5.2), FOOT, 1.6, pierDark);
    extrude(out, 'stone', ring(1.5, 5), 1.6, DECK - 1.75, pier);
    abox(out, 'stone', [x - 1.75, DECK - 1.75, -5.6], [x + 1.75, DECK - 1.05, 5.6], pier);
    if (rank === 2)
      for (const side of [-1, 1])
        for (const e of [-0.62, 0.62])
          abox(out, 'truss', [x + e - 0.3, DECK - 1.05, side * PLANE - 0.32], [x + e + 0.3, DECK - 0.95, side * PLANE + 0.32], ironDark);
  }
  // Abutments stop where the mapped squares begin; a low back wall closes the end of the deck.
  const near = (SPANS * SPAN) / 2 - 0.2,
    far = LENGTH / 2 + 0.5;
  for (const side of [-1, 1]) {
    const block = (a, b, y0, y1) =>
      abox(out, 'stone', [Math.min(side * a, side * b), y0, -6.2], [Math.max(side * a, side * b), y1, 6.2], pier);
    block(near, far, FOOT, DECK - 1.05);
    if (rank > 0) block(LENGTH / 2, far, DECK - 1.05, DECK);
  }
}
function build(out, rank) {
  deck(out, rank);
  supports(out, rank);
  for (let i = 0; i < SPANS; i++) span(out, (i + 0.5 - SPANS / 2) * SPAN, rank);
}
export const buildMaster = layered((out) => build(out, 2));
export const buildDistrict = layered((out) => build(out, 1));
export const buildSkyline = layered((out) => build(out, 0));
