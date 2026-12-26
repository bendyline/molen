/**
 * Atakule with its shopping centre as photographs of November 2025 show them. The tower is a pale
 * concrete shaft of six faces with a rib on each corner and a tall glass slot in every second face,
 * two twelve-sided decks, a round bowl and a glazed dome behind a white triangular lattice. The
 * shopping centre has a round prow with a large screen over the entrance. +Z runs from the tower to
 * that entrance in the south-west. Y = 0 is the ground of the map at the tower.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  soffit: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  metal: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.92, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark blue glass',
    roughness: 0.3,
    metallic: 0.05,
  },
};
const ivory = rgb('dcdacd'),
  shade = rgb('cfccbd'),
  under = rgb('cdc8b8'),
  white = rgb('ecebe4'),
  rail = rgb('a9b0b0'),
  cap = rgb('d5dbdc'),
  glass = rgb('27344a'),
  pane = rgb('3a4c66'),
  frame = rgb('353d44'),
  dark = rgb('1f2730');

// The tower was measured with a head of 11 m radius; the fitted scale enlarges it about the mast tip.
const SCALE = 1.138;
const TIP = 125;
const TURN = -33.5;
const FOOT = 8.1;
const COLLAR = 89.7;
const APOTHEM = 3.6;
const RIB = 0.36;
const rad = Math.PI / 180;
const at = (degrees, r, y, t = 0) => {
  const a = (degrees + TURN) * rad;
  return [
    SCALE * (r * Math.sin(a) + t * Math.cos(a)),
    TIP - (TIP - y) * SCALE,
    SCALE * (r * Math.cos(a) - t * Math.sin(a)),
  ];
};
const ring = (n, r, y, turn = 0) =>
  Array.from({ length: n }, (_, i) => at(turn + (360 * i) / n, r, y));
/** Side faces between rings of equal length, listed from the bottom up or from the inside out. */
function skin(out, slot, rings, color) {
  for (let k = 0; k + 1 < rings.length; k++) {
    const a = rings[k],
      b = rings[k + 1],
      n = a.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad4(out, slot, a[i], a[j], b[j], b[i], Array.isArray(color[0]) ? color[k] : color);
    }
  }
}

/** Outer radius of the ribs, which flare toward the foot. */
const flare = (y) => 6.5 + ((4.12 - 6.5) * y) / COLLAR;

function shaft(out, detail) {
  const root = (APOTHEM - RIB / 2) / Math.cos(30 * rad);
  if (!detail) {
    const n = (r, y) => ring(6, r, y, 30);
    skin(out, 'wall', [n(5.6, FOOT), n(4.2, COLLAR + 4.8)], ivory);
    return;
  }
  const y0 = FOOT,
    y1 = COLLAR + 0.05;
  for (let k = 0; k < 6; k++) {
    const c = 30 + 60 * k;
    // Rib on the corner: two sides and the narrow outer face.
    const p = (r, y, s) => at(c, r, y, s * RIB);
    quad4(out, 'wall', p(root, y0, -1), p(flare(y0), y0, -1), p(flare(y1), y1, -1), p(root, y1, -1), ivory);
    quad4(out, 'wall', p(flare(y0), y0, -1), p(flare(y0), y0, 1), p(flare(y1), y1, 1), p(flare(y1), y1, -1), ivory);
    quad4(out, 'wall', p(flare(y0), y0, 1), p(root, y0, 1), p(root, y1, 1), p(flare(y1), y1, 1), ivory);
    // Face that follows the rib.
    const f = c + 30;
    const half = APOTHEM * Math.tan(30 * rad) - RIB / Math.cos(30 * rad);
    const q = (t, y, r = APOTHEM) => at(f, r, y, t);
    if (k % 2 === 0) {
      quad4(out, 'wall', q(-half, y0), q(half, y0), q(half, y1), q(-half, y1), ivory);
      continue;
    }
    // Glazed face: a slot of two metres between two piers.
    const s = 1,
      deep = APOTHEM - 0.32;
    for (const [a, b] of [
      [-half, -s],
      [s, half],
    ])
      quad4(out, 'wall', q(a, y0), q(b, y0), q(b, y1), q(a, y1), ivory);
    quad4(out, 'wall', q(-s, y0), q(-s, y0, deep), q(-s, y1, deep), q(-s, y1), shade);
    quad4(out, 'wall', q(s, y0, deep), q(s, y0), q(s, y1), q(s, y1, deep), shade);
    quad4(out, 'glass', q(-s, y0, deep), q(s, y0, deep), q(s, y1, deep), q(-s, y1, deep), glass);
    if (detail < 2) continue;
    // The slot on the +Z face holds an open stair with railings; the others are glazed.
    const open = k === 5;
    const step = detail > 2 ? 2.2 : 4.4;
    for (let y = 26; y < COLLAR - 0.6; y += step) {
      beam(out, 'trim', q(-s, y, deep + 0.05), q(s, y, deep + 0.05), 0.12, 0.14, open ? shade : frame);
      if (open && detail > 2)
        beam(out, 'trim', q(-s, y + 1, deep + 0.05), q(s, y + 1, deep + 0.05), 0.07, 0.07, rail);
    }
    if (detail > 2)
      for (const t of [-s + 0.07, s - 0.07])
        beam(out, 'trim', q(t, 24, deep + 0.05), q(t, COLLAR, deep + 0.05), 0.12, 0.12, frame);
  }
  // Plain collar over the ribs.
  const hex = (r, y) => ring(6, r, y, 30);
  skin(out, 'wall', [hex(3.4, COLLAR), hex(4.28, COLLAR), hex(4.28, 94.6)], [under, ivory]);
}

function decks(out, detail) {
  const n = detail ? 12 : 8,
    twelve = (r, y) => ring(n, r, y);
  // Lower deck: shallow funnel, sill, window band.
  skin(
    out,
    'soffit',
    [twelve(3.4, 94.3), twelve(6.55, 94.55), twelve(6.86, 95.3)],
    [under, ivory],
  );
  skin(out, 'glass', [twelve(6.6, 95.3), twelve(6.72, 97.85)], pane);
  skin(out, 'trim', [twelve(6.86, 95.3), twelve(6.6, 95.3)], ivory);
  // Upper deck with its bright edge and terrace.
  skin(
    out,
    'soffit',
    [twelve(6.65, 97.8), twelve(8.88, 98.08), twelve(8.95, 99.06), twelve(7.6, 99.06)],
    [under, white, shade],
  );
  if (detail < 2) return;
  if (detail > 2)
    for (let i = 0; i < 12; i++)
      for (let k = 0; k < 4; k++) {
        const a = ring(12, 6.66, 95.3),
          b = ring(12, 6.78, 97.85),
          t = k / 4;
        const mix = (u) => u[i].map((v, m) => v + (u[(i + 1) % 12][m] - v) * t);
        beam(out, 'trim', mix(a), mix(b), 0.09, 0.09, dark);
      }
  // Railings of the two decks.
  for (const [r, y, h] of [
    [8.8, 99.06, 1.15],
    [6.84, 95.3, 0.95],
  ]) {
    const foot = ring(12, r, y),
      head = ring(12, r, y + h);
    for (let i = 0; i < 12; i++) {
      const j = (i + 1) % 12;
      beam(out, 'trim', head[i], head[j], 0.07, 0.07, rail);
      if (detail > 2)
        for (let k = 0; k < 4; k++) {
          const p = foot[i].map((v, m) => v + ((foot[j][m] - v) * k) / 4);
          beam(out, 'trim', p, [p[0], head[i][1], p[2]], 0.07, 0.07, rail);
        }
    }
  }
}

function bowl(out, detail) {
  const n = [12, 24, 48, 48][detail];
  const round = (r, y) => ring(n, r, y);
  skin(
    out,
    'soffit',
    detail
      ? [
          round(7.4, 98.95),
          round(8.7, 99.45),
          round(9.8, 100.5),
          round(10.65, 101.8),
          round(11.07, 103.23),
        ]
      : [round(7.4, 98.95), round(9.8, 100.5), round(11.07, 103.23)],
    under,
  );
  skin(out, 'wall', [round(11.07, 103.23), round(11.07, 105.4), round(9.6, 105.4)], [ivory, shade]);
  if (detail < 2) return;
  // Outer fence of thin posts.
  const posts = 36;
  const levels = detail > 2 ? [103.3, 104.4, 105.5, 106.5] : [103.3, 106.5];
  const P = levels.map((y) => ring(posts, 11.5, y));
  for (let i = 0; i < posts; i++) {
    beam(out, 'trim', P[0][i], P.at(-1)[i], 0.09, 0.09, rail);
    for (const level of P) beam(out, 'trim', level[i], level[(i + 1) % posts], 0.06, 0.06, rail);
    if (detail > 2) {
      const c = (360 * i) / posts;
      beam(out, 'trim', at(c, 11.05, 103.5), at(c, 11.5, 103.5), 0.07, 0.07, rail);
    }
  }
}

/** Lattice rings from the parapet to the pale cap; they lie on one sphere. */
const RINGS = [
  [10.95, 105.3],
  [10.72, 107.3],
  [10.23, 109.35],
  [9.19, 111.7],
];
const CAP = [
  [6.9, 114.35],
  [3.6, 116.2],
];
const TOP = 116.85;
function dome(out, detail) {
  const n = detail > 1 ? 24 : 12;
  const inner = (r, y) => ring(n, r, y);
  // Glazed floors behind the lattice, with two bright floor bands.
  const rows = [
    [10.1, 105.4, glass],
    [9.95, 107.9, white],
    [9.75, 108.9, pane],
    [9.05, 111.1, white],
    [8.85, 111.6, null],
  ];
  for (let i = 0; i + 1 < rows.length; i++)
    skin(
      out,
      rows[i][2] === white ? 'trim' : 'glass',
      [inner(rows[i][0], rows[i][1]), inner(rows[i + 1][0], rows[i + 1][1])],
      rows[i][2],
    );
  // Pale faceted cap.
  const T = ring(n, RINGS[3][0] - 0.05, RINGS[3][1] + 0.02);
  const caps = [T, ...CAP.map(([r, y]) => ring(n, r, y))];
  skin(out, 'trim', [inner(8.85, 111.6), T], shade);
  skin(out, 'trim', detail ? caps : [T, caps[2]], cap);
  const last = caps.at(-1);
  for (let i = 0; i < n; i++) tri(out, 'trim', last[i], last[(i + 1) % n], at(0, 0, TOP), cap);
  if (!detail) return;
  const nodes = RINGS.map(([r, y], k) => ring(n, r, y, k % 2 ? 0 : 180 / n));
  const w = detail > 1 ? 0.15 : 0.24;
  for (let k = 0; k < nodes.length; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (k) beam(out, 'trim', nodes[k][i], nodes[k][j], w, w, white);
      if (k + 1 === nodes.length) continue;
      const up = nodes[k + 1];
      // A shifted ring stands half a step to one side.
      const [a, b] = k % 2 ? [up[(i + n - 1) % n], up[i]] : [up[i], up[j]];
      beam(out, 'trim', nodes[k][i], a, w, w, white);
      beam(out, 'trim', nodes[k][i], b, w, w, white);
    }
}

function mast(out, detail) {
  const n = detail > 1 ? 10 : 6;
  const parts = [
    [116.6, 120.3, 0.42],
    [120.3, 123.1, 0.27],
    [123.1, 125, 0.09],
  ];
  if (!detail) parts.splice(0, 3, [116.6, 122.5, 0.35]);
  for (const [y0, y1, r] of parts) {
    skin(out, 'trim', [ring(n, r, y0), ring(n, r * 0.94, y1)], white);
    fan(out, 'trim', ring(n, r * 0.94, y1), white);
  }
}

/** Point of the site plan, in metres east and south of the tower axis, in the axes of the model. */
const HEADING = -0.5585;
const site = ([e, n]) => [
  e * Math.cos(HEADING) - n * Math.sin(HEADING),
  e * Math.sin(HEADING) + n * Math.cos(HEADING),
];
// Outline of OpenStreetMap way 681425145: street side to the south-east, prow, avenue side, corner.
const EAST = [48.6, -8.1];
const SE_END = [-19.7, 50.3];
const PROW = [[-22.7, 52.9], [-28.9, 56.1], [-36.4, 55.8], [-42.2, 52.9], [-47.3, 47.7], [-51, 39]];
const W_START = [-53.1, 32.2];
const AVENUE = [[-54.7, 26.3], [-59.3, 3.5], [-61.7, -7.5]];
const NW = [-68.6, -42.1];
const CORNER = [[-58.6, -43.7], [-44.7, -33.1]];
/** Edge between the high block and the lower roof terrace around the tower; assumed. */
const INNER = [[-36, -8], [-22, 11], [-6, 20], [8, 17], [28, 2], [43.2, -14.2]];
const NORTH = [
  [38.9, -15.8], [28.4, -14], [6.2, -13.8], [-3.9, -14.9], [-16.3, -17], [-19.6, -18.3], [-17, -24.5],
  [-19.7, -25.6], [-23.4, -27.1], [-26.5, -21.1], [-38.5, -28.7],
];
const BASE = -9;
const LOW = 13;
const SOFFIT = 16;
const TOP_FLOOR = 27;
const metal = rgb('bcc3c1'),
  mesh = rgb('5b5a56'),
  paving = rgb('b9b6ad'),
  bronze = rgb('4d3a33'),
  screen = rgb('2c2a30'),
  shop = rgb('43535a'),
  mint = rgb('8fa9a4'),
  plaster = rgb('e4e2dc'),
  plants = rgb('6d7c4b');

/** Line moved to the inside of the building by d, with mitered corners; walked clockwise. */
function inset(line, d) {
  return line.map((p, i) => {
    const dir = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    const u = i ? dir(line[i - 1], p) : dir(p, line[1]);
    const v = i + 1 < line.length ? dir(p, line[i + 1]) : u;
    // Inside lies to the right of the walking direction.
    const nx = -(u[1] + v[1]),
      nz = u[0] + v[0];
    const k = d / (1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + nx * k, p[1] + nz * k];
  });
}

function mall(out, detail) {
  const P = (list) => list.map(site);
  // Outer edge of the high block, walked from the east corner round the prow to the north corner.
  const outer = P([EAST, SE_END, ...PROW, W_START, ...AVENUE, NW, ...CORNER]);
  const high = [...outer, ...P(INNER)];
  if (!detail) {
    // Dark glazed base set back under the prow, pale upper floors and the screen.
    extrude(out, 'metal', high, LOW, TOP_FLOOR, metal, { topSlot: 'roof', topColor: paving, bottom: true });
    extrude(out, 'glass', P([EAST, SE_END, [-36, 36.4], W_START, ...AVENUE, NW, ...CORNER, ...INNER]), BASE, LOW, shop, { top: false });
    for (let i = 1; i < PROW.length + 2; i++) {
      const F = wallFace(outer[i + 1], outer[i]);
      quad4(out, 'glass', F.P(0, 18, 0.15), F.P(F.length, 18, 0.15), F.P(F.length, 26.2, 0.15), F.P(0, 26.2, 0.15), screen);
    }
    extrude(out, 'glass', [...P(CORNER.slice(-1)), ...P(NORTH).reverse(), ...P(INNER).reverse()], BASE, SOFFIT, shop, {
      topSlot: 'roof',
      topColor: paving,
    });
    return;
  }
  const n = outer.length;
  const around = [...outer, ...P(NORTH.slice().reverse()), ...P([INNER.at(-1), EAST])];
  const back = inset(around, 1.2);
  // The outline runs clockwise seen from above, so each face is built from its far end.
  const wall = (i, line = outer) => wallFace(line[i + 1], line[i]);
  const plate = (F, slot, y0, y1, color, d = 0, u0 = 0, u1 = F.length) =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  const prow0 = 1,
    prow1 = PROW.length + 1,
    corner0 = n - 1 - CORNER.length;
  // Roof, parapet and the soffits under the overhanging floors.
  const flat = (ring, y, slot, color) => extrude(out, slot, ring, y - 0.3, y, color, { bottom: true });
  flat(high, TOP_FLOOR - 0.6, 'roof', paving);
  const lowOutline = P([EAST, SE_END, [-36, 36.4], W_START, ...AVENUE, NW, ...CORNER]);
  flat([...lowOutline, ...P(INNER)], LOW + 0.3, 'soffit', bronze);
  flat(P([SE_END, ...PROW, W_START, [-37, 38]]), SOFFIT + 0.3, 'soffit', rgb('6b5c52'));
  for (let i = 0; i < n - 1; i++) {
    const F = wall(i),
      L = F.length;
    if (i >= prow0 && i < prow1) {
      // Prow: metal strip, screen, metal rim.
      plate(F, 'metal', SOFFIT, 18, metal);
      plate(F, 'glass', 18, 26.2, screen, -0.12);
      plate(F, 'metal', 26.2, TOP_FLOOR, metal);
      quad4(out, 'metal', F.P(0, 18, 0), F.P(L, 18, 0), F.P(L, 18, -0.12), F.P(0, 18, -0.12), metal);
      quad4(out, 'metal', F.P(0, 26.2, -0.12), F.P(L, 26.2, -0.12), F.P(L, 26.2, 0), F.P(0, 26.2, 0), metal);
      continue;
    }
    if (i >= corner0) {
      // Rounded garden corner: glass floors between dark perforated balustrades.
      const G = wall(i, back);
      plate(G, 'glass', BASE, TOP_FLOOR, shop);
      for (const y of [9.6, 14.6, 20]) {
        fbox(out, 'trim', F, 0, L, y - 1.5, y, -1.25, 0.05, mesh, { bottom: true });
        if (detail > 1) fbox(out, 'glass', F, 0, L, y, y + 0.9, -0.12, -0.05, mint);
      }
      continue;
    }
    plate(F, 'metal', LOW, TOP_FLOOR, metal);
    const G = wall(i, back);
    plate(G, 'glass', BASE, LOW, shop);
    if (detail < 2) continue;
    for (let u = 2.4; u < L - 1; u += detail > 2 ? 2.4 : 4.8)
      fbox(out, 'trim', G, u - 0.07, u + 0.07, BASE + 6, LOW, 0, 0.12, frame);
    for (const y of [17.7, 22.4]) fbox(out, 'trim', F, 0, L, y - 0.05, y + 0.05, 0, 0.06, rail);
  }
  // Ends of the balconies: from the outline back to the glass, on the avenue side and at the terrace.
  plate(wallFace(back[corner0], outer[corner0]), 'metal', LOW, TOP_FLOOR, metal);
  plate(wallFace(outer[n - 1], back[n - 1]), 'glass', SOFFIT - 0.4, TOP_FLOOR, shop);
  // Closing walls of the recess under the prow and inner walls of the high block.
  const recess = P([W_START, [-37, 38], SE_END]);
  for (let i = 0; i + 1 < recess.length; i++) {
    const F = wallFace(recess[i], recess[i + 1]);
    plate(F, 'glass', BASE, SOFFIT + 0.1, shop);
    if (detail > 1)
      for (let u = 2.6; u < F.length - 1; u += 2.6)
        fbox(out, 'trim', F, u - 0.08, u + 0.08, 2, SOFFIT, 0, 0.16, frame);
  }
  const inner = P([CORNER.at(-1), ...INNER, EAST]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const F = wallFace(inner[i + 1], inner[i]);
    plate(F, i < inner.length - 2 ? 'glass' : 'metal', i < inner.length - 2 ? SOFFIT - 0.4 : BASE, TOP_FLOOR, i < inner.length - 2 ? shop : metal);
  }
  // Pale screen of the shop beside the entrance, and the two bronze columns.
  const A = wallFace(site(AVENUE[0]), site(W_START));
  fbox(out, 'trim', A, -7, A.length, 5, LOW, -1.1, 0.08, plaster, { bottom: true });
  const B = wallFace(recess[0], recess[1]);
  fbox(out, 'trim', B, 0.1, 9, 6, SOFFIT, 0, 0.3, plaster, { bottom: true });
  for (const [e, q] of [
    [-45.6, 44.6],
    [-28.6, 52.6],
  ]) {
    const [x, z] = site([e, q]);
    const c = Array.from({ length: 12 }, (_, i) => [
      x + 0.75 * Math.cos((i * Math.PI) / 6),
      z + 0.75 * Math.sin((i * Math.PI) / 6),
    ]);
    extrude(out, 'trim', c, -1, SOFFIT + 0.1, bronze, { top: false });
  }
  // Window fields in the metal walls.
  const field = (F, u0, u1, y0, y1, columns) => {
    fbox(out, 'trim', F, u0, u1, y0, y1, -0.05, 0.1, frame, { bottom: true });
    plate(F, 'glass', y0 + 0.2, y1 - 0.2, pane, 0.13, u0 + 0.2, u1 - 0.2);
    if (detail > 1)
      for (let k = 1; k < columns; k++) {
        const u = u0 + ((u1 - u0) * k) / columns;
        fbox(out, 'trim', F, u - 0.05, u + 0.05, y0 + 0.2, y1 - 0.2, 0.13, 0.2, rail);
      }
  };
  const SE = wallFace(site(SE_END), site(EAST));
  field(SE, 5, 15, 13.6, 17.2, 7);
  field(SE, 36.5, 40, 18.2, 26, 1);
  field(SE, 47, 86, 20.6, 26.3, 20);
  field(SE, 60, 86, 13.8, 18.6, 13);
  const NWF = wallFace(site(NW), site(AVENUE.at(-1)));
  field(NWF, 0.4, 9, 13.8, 19.8, 6);
  field(NWF, 0.4, 5.5, 20.8, 26.4, 4);
  field(NWF, 24, 26.6, 13.4, 19.6, 1);
  // Lower roof terrace around the foot of the tower, with glass floors toward the garden.
  const low = P([CORNER.at(-1), ...NORTH.slice().reverse(), ...INNER.slice().reverse()]);
  flat(low, SOFFIT, 'roof', paving);
  const garden = P([CORNER.at(-1), ...NORTH.slice().reverse(), INNER.at(-1)]);
  for (let i = 0; i + 1 < garden.length; i++) {
    const F = wallFace(garden[i + 1], garden[i]);
    plate(wall(n - 1 + i, back), 'glass', BASE, SOFFIT, shop);
    for (const y of [4.4, 10.2, SOFFIT + 0.2])
      fbox(out, 'trim', F, 0, F.length, y - 1.3, y, -1.25, 0.05, mesh, { bottom: true });
    if (detail > 1) fbox(out, 'glass', F, 0, F.length, SOFFIT + 0.2, SOFFIT + 1.2, -0.1, -0.03, mint);
  }
  // Planting on the roof behind the prow.
  if (detail > 1)
    extrude(out, 'soffit', P([[-24, 49.5], [-29.5, 52.5], [-36, 52.4], [-41, 49.6], [-45, 45], [-40, 41], [-31, 44]]), TOP_FLOOR - 0.7, TOP_FLOOR + 0.5, plants);
}

function tower(out, detail) {
  shaft(out, detail);
  decks(out, detail);
  bowl(out, detail);
  dome(out, detail);
  mast(out, detail);
  mall(out, detail);
}
const OVER = ['roof', 'glass', 'soffit', 'wall', 'metal', 'trim'];
const level = (detail, maxTriangles) =>
  layered(outward((out) => tower(out, detail), { grade: BASE, maxTriangles }), {
    over: OVER,
    grade: BASE,
  });
export const buildCloseup = level(3, 16000);
export const buildStreet = level(2, 16000);
export const buildDistrict = level(1, 4000);
export const buildSkyline = level(0, 1000);
