/**
 * Bundeskunsthalle, Bonn. +Z faces the Museumsplatz, -X the avenue with the steel columns.
 * Outlines come from exterior-fit.json (OpenStreetMap); heights, windows, stairs, portal and
 * cones from open photographs. See reference-rights/open-review.md.
 */
import plan from './exterior-fit.json' with { type: 'json' };
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.9 },
  paving: { graph: 'stone_granite', slot: 'foundation', roughness: 0.94 },
  mosaic: { graph: 'tile_mosaic', slot: 'roof', roughness: 0.4 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.55 },
  corten: { graph: 'metal_painted', slot: 'trim', roughness: 0.86 },
  glass: {
    localRef: 'palette:#4b5a5e',
    name: 'Dark window glass',
    slot: 'window',
    roughness: 0.4,
  },
  pale: {
    localRef: 'palette:#b9c6ca',
    name: 'Clear cone glazing',
    slot: 'window',
    roughness: 0.35,
  },
  garden: { localRef: 'palette:#6f8a45', name: 'Roof garden', slot: 'trim', roughness: 1 },
};

const wallTone = rgb('dcd8cd');
const wallShade = rgb('cdc9be');
const stripe = rgb('c2a496');
const plinthTone = rgb('d3cbbc');
const deckTone = rgb('a9a59b');
const cobble = rgb('8f8c86');
const lawn = rgb('78934a');
const hedge = rgb('4f6a36');
const pane = rgb('56656a');
const paneDark = rgb('3d474b');
const metal = rgb('a9aeb0');
const metalDark = rgb('62676a');
const louver = rgb('4a4441');
const rust = rgb('5d4037');
const turquoise = [rgb('3fa9bd'), rgb('49b4c6'), rgb('389fb5')];
const clear = rgb('c3ced1');
const tread = rgb('a49f94');
const screen = rgb('4d5570');

const BASE = -2.2;
const TOP = 13;
const DECK = 12;
const PITCH = 2.72;
const SOFFIT = 9.5;
/** True while a far level is built. */
let flat = false;

const rect = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Flat surface over a possibly concave [x, z] outline with holes. */
function deck(out, slot, outline, y, color, holes = [], up = true) {
  const rings = [outline, ...holes];
  const all = rings.flat();
  const starts = [];
  let n = outline.length;
  for (const hole of holes) {
    starts.push(n);
    n += hole.length;
  }
  const index = earcut(all.flat(), starts);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((k) => all[k]);
    const turn = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    const [q, r] = turn > 0 === up ? [b, c] : [c, b];
    tri(out, slot, [a[0], y, a[1]], [q[0], y, q[1]], [r[0], y, r[1]], color);
  }
}

/** Upright solid over an outline, open below. */
function solid(out, slot, outline, y0, y1, color, topSlot = slot, topColor = color) {
  const ring = outwardRing(outline);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length > 1e-4) rect(out, slot, F, 0, F.length, y0, y1, 0, color);
  }
  deck(out, topSlot, ring, y1, topColor);
}

/** Wall strip u0..u1 with openings { u, w, y0, y1, depth, slot, color } stacked in one column. */
function strip(out, F, u0, u1, y0, y1, openings, color) {
  if (flat) {
    rect(out, 'stone', F, u0, u1, y0, y1, 0, color);
    for (const o of openings)
      if (o.w > 0.5) rect(out, o.slot, F, o.u - o.w / 2, o.u + o.w / 2, o.y0, o.y1, 0.1, o.color);
    return;
  }
  let y = y0;
  for (const o of [...openings].sort((p, q) => p.y0 - q.y0)) {
    const a = o.u - o.w / 2,
      b = o.u + o.w / 2,
      d = -o.depth;
    if (o.y0 > y + 1e-6) rect(out, 'stone', F, u0, u1, y, o.y0, 0, color);
    if (a > u0 + 1e-6) rect(out, 'stone', F, u0, a, o.y0, o.y1, 0, color);
    if (b < u1 - 1e-6) rect(out, 'stone', F, b, u1, o.y0, o.y1, 0, color);
    const P = F.P;
    quad4(out, 'stone', P(a, o.y0, 0), P(a, o.y0, d), P(a, o.y1, d), P(a, o.y1, 0), color);
    quad4(out, 'stone', P(b, o.y0, d), P(b, o.y0, 0), P(b, o.y1, 0), P(b, o.y1, d), color);
    quad4(out, 'stone', P(a, o.y0, 0), P(b, o.y0, 0), P(b, o.y0, d), P(a, o.y0, d), color);
    quad4(out, 'stone', P(a, o.y1, d), P(b, o.y1, d), P(b, o.y1, 0), P(a, o.y1, 0), color);
    rect(out, o.slot, F, a, b, o.y0, o.y1, d, o.color);
    if (o.bars)
      for (let k = 1; k < o.bars; k++) {
        const u = a + ((b - a) * k) / o.bars;
        rect(out, 'steel', F, u - 0.04, u + 0.04, o.y0, o.y1, d + 0.04, metalDark);
      }
    if (o.rail) rect(out, 'steel', F, a, b, o.rail - 0.06, o.rail + 0.06, d + 0.04, metalDark);
    y = o.y1;
  }
  if (y < y1 - 1e-6) rect(out, 'stone', F, u0, u1, y, y1, 0, color);
}

const upper = (u) => ({ u, w: 1, y0: 7.35, y1: 9.8, depth: 0.45, slot: 'glass', color: pane });
const lower = (u) => ({ u, w: 1, y0: 1.95, y1: 4.55, depth: 0.45, slot: 'glass', color: pane });
const vent = (u) => ({ u, w: 0.38, y0: 11.3, y1: 11.68, depth: 0.25, slot: 'glass', color: paneDark });
const door = (u, w, y1, bars) => ({ u, w, y0: 0.7, y1, depth: 0.5, slot: 'glass', color: paneDark, bars, rail: 3.1 });

/**
 * A long wall. `axes` lists { u, openings } from left to right; plain strips fill the gaps.
 * `gaps` are the stretches [from, to] where doors or stairs interrupt the sloped plinth.
 */
function front(out, a, b, axes, gaps, tier, y0 = BASE) {
  const F = wallFace(a, b);
  const sorted = [...axes].sort((p, q) => p.u - q.u);
  let u = 0;
  if (flat) {
    rect(out, 'stone', F, 0, F.length, y0, TOP, 0, wallTone);
    for (const { openings } of sorted)
      for (const o of openings)
        if (o.w > 0.5) rect(out, o.slot, F, o.u - o.w / 2, o.u + o.w / 2, o.y0, o.y1, 0.1, o.color);
    u = F.length;
  }
  for (const { u: c, half = PITCH / 2, openings, top = TOP } of flat ? [] : sorted) {
    if (c - half > u + 1e-6) strip(out, F, u, c - half, y0, TOP, [], wallTone);
    strip(out, F, Math.max(u, c - half), c + half, y0, top, openings, wallTone);
    u = c + half;
  }
  if (u < F.length - 1e-6) strip(out, F, u, F.length, y0, TOP, [], wallTone);
  if (tier < 1) return F;
  // Sloped plinth and the three thin red courses above it.
  let from = 0;
  for (const [g0, g1] of [...gaps, [F.length, F.length]]) {
    if (g0 > from + 0.3) {
      const P = F.P,
        d = 0.5;
      quad4(out, 'stone', P(from, 0.1, d), P(g0, 0.1, d), P(g0, 1, 0), P(from, 1, 0), plinthTone);
      rect(out, 'stone', F, from, g0, y0, 0.1, d, plinthTone);
      for (const [e, s] of [
        [from, -1],
        [g0, 1],
      ]) {
        const side = [P(e, 0.1, 0), P(e, 0.1, d), P(e, 1, 0)];
        const low = [P(e, y0, 0), P(e, y0, d), P(e, 0.1, d), P(e, 0.1, 0)];
        tri(out, 'stone', ...(s < 0 ? side : [side[1], side[0], side[2]]), plinthTone);
        quad4(out, 'stone', ...(s < 0 ? low : [low[1], low[0], low[3], low[2]]), plinthTone);
      }
      if (tier > 1)
        for (const [s0, s1] of [
          [1.1, 1.32],
          [1.48, 1.6],
          [1.74, 1.82],
        ])
          rect(out, 'stone', F, from + 0.05, g0 - 0.05, s0, s1, 0.04, stripe);
    }
    from = Math.max(from, g1);
  }
  return F;
}

const R = plan.shell.rings[0];
const COURT = plan.shell.rings[1];
const row = (first, count) => Array.from({ length: count }, (_, k) => first + PITCH * k);

function walls(out, tier) {
  // Avenue side, x = -48: thirty-one window axes on two floors.
  const street = wallFace(R[40], R[39]);
  front(
    out,
    R[40],
    R[39],
    row(7.9, 31).map((u, i) => ({ u, openings: [lower(u), upper(u), ...(i % 2 ? [] : [vent(u)])] })),
    [],
    tier,
  );
  // Rear, z = -48.5, seen from the park: windows, two pairs of small ones and the raised entrance.
  const rear = wallFace(R[0], R[40]);
  const xu = (x) => 48 - x;
  const small = (u) => ({ u, w: 0.95, y0: 7.35, y1: 8.4, depth: 0.45, slot: 'glass', color: pane });
  front(
    out,
    R[0],
    R[40],
    [
      ...row(xu(40.1), 11).map((u, i) => ({ u, openings: [lower(u), upper(u), ...(i % 2 ? [vent(u)] : [])] })),
      { u: xu(10.15), half: 0.8, openings: [small(xu(10.15))] },
      { u: xu(8.5), half: 0.8, openings: [small(xu(8.5))] },
      {
        u: xu(1.05),
        half: 0.95,
        top: tier ? DECK : TOP,
        openings: [{ u: xu(1.05), w: 1.89, y0: 6.2, y1: DECK - 0.35, depth: 1.6, slot: 'stone', color: wallShade }],
      },
      { u: xu(-6.4), half: 0.8, openings: [small(xu(-6.4))] },
      { u: xu(-8.05), half: 0.8, openings: [small(xu(-8.05))] },
      ...row(xu(-10.9), 10).map((u, i) => ({ u, openings: [lower(u), upper(u), ...(i % 2 ? [vent(u)] : [])] })),
    ],
    [[xu(13), xu(-11)]],
    tier,
  );
  // Side toward the service yard.
  front(
    out,
    R[1],
    R[0],
    row(7.9, 24).map((u, i) => ({ u, openings: [lower(u), upper(u), ...(i % 2 ? [] : [vent(u)])] })),
    [],
    tier,
  );
  // Museumsplatz, right of the roof stair: twelve windows, glazed doors and small windows.
  const right = (x) => x + 0.02;
  front(
    out,
    R[2],
    R[1],
    [
      { u: right(1.95), half: 1, openings: [door(right(1.95), 1.5, 6.3, 3)] },
      ...row(right(10.9), 12).map((u, i) => ({
        u,
        openings: [
          ...(i >= 2 && i < 6 ? [door(u, 1.35, 4.4, 2)] : []),
          ...(i >= 9 ? [{ u, w: 1.1, y0: 1.9, y1: 3.3, depth: 0.4, slot: 'glass', color: pane }] : []),
          upper(u),
          ...(i % 2 ? [vent(u)] : []),
        ],
      })),
    ],
    [
      [0, 3.4],
      [right(14.6), right(26)],
    ],
    tier,
  );
  // Museumsplatz, between portal and stair: a plain wall with one tall door.
  const mid = (x) => x - R[6][0];
  front(
    out,
    R[6],
    R[5],
    [
      ...[-25, -19.8, -14.5, -9.2].map((x) => ({ u: mid(x), half: 0.8, openings: [vent(mid(x))] })),
      { u: mid(-4), half: 1, openings: [door(mid(-4), 1.5, 6.3, 3)] },
    ],
    [[mid(-5.6), R[5][0] - R[6][0]]],
    tier,
  );
  // Museumsplatz, left of the portal, with the large screen.
  const L = front(
    out,
    R[39],
    R[38],
    [-46, -40.5, -35].map((x) => ({ u: x - R[39][0], half: 0.8, openings: [vent(x - R[39][0])] })),
    [],
    tier,
  );
  if (tier) {
    const [a, b] = [-46.6 - R[39][0], -38.4 - R[39][0]];
    fbox(out, 'steel', L, a, b, 5, 9.3, 0, 0.35, metalDark, { bottom: true });
    rect(out, 'glass', L, a + 0.15, b - 0.15, 5.15, 9.15, 0.38, screen);
  }
  // Inner faces of the portal and the stair slot.
  for (const [i, j] of [
    [38, 37],
    [37, 36],
    [36, 35],
    [7, 6],
    [8, 7],
    [5, 4],
    [4, 3],
    [3, 2],
  ]) {
    const F = wallFace(R[i], R[j]);
    rect(out, 'stone', F, 0, F.length, BASE, TOP, 0, wallShade);
  }
  if (tier < 1) return;
  // Upper blocks that close the portal to a narrow slit.
  for (const [x0, x1, z0] of [
    [R[38][0] - 0.02, -29.72, 40.31],
    [-28.92, R[6][0] + 0.02, 40.05],
  ])
    abox(out, 'stone', [x0, SOFFIT, z0], [x1, TOP - 0.01, 47.98], wallTone);
  if (tier < 2) return;
  rect(out, 'glass', rear, xu(1.05) - 0.8, xu(1.05) + 0.8, 6.2, 8.5, -1.55, paneDark);
  // Sun screens at the avenue end of the rear wall.
  for (let k = 0; k < 3; k++) {
    const u0 = xu(-43) + k * 1.04;
    const P = rear.P;
    const [y0, y1] = [5.7, 11.1];
    quad4(out, 'steel', P(u0, y0, 0.04), P(u0 + 0.94, y0, 0.95), P(u0 + 0.94, y1, 0.95), P(u0, y1, 0.04), louver);
    for (let i = 0; i < 12; i++) {
      const y = y0 + 0.3 + i * 0.42;
      quad4(out, 'steel', P(u0, y, 0.07), P(u0 + 0.94, y, 0.98), P(u0 + 0.94, y + 0.14, 0.98), P(u0, y + 0.14, 0.07), metalDark);
    }
    fbox(out, 'steel', rear, u0 + 0.94, u0 + 1.02, y0, y1, 0, 0.98, metal, { bottom: true });
    tri(out, 'steel', P(u0, y1, 0.04), P(u0 + 0.94, y1, 0.95), P(u0 + 0.94, y1, 0.04), metal);
  }
  // Name of the house beside the portal, a thin dark line of small letters.
  rect(out, 'steel', L, -38 - R[39][0] + 0.4, -31.4 - R[39][0], 2.25, 2.4, 0.03, louver);
  if (street.length < 90) throw new Error('unexpected plan');
}

/** Wavy glass front of the entrance court, with a metal band above. */
function court(out, tier) {
  const wave = R.slice(8, 36);
  const step = tier ? 1 : 3;
  const pts = wave.filter((_, i) => i % step === 0 || i === wave.length - 1);
  let run = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const F = wallFace(pts[i + 1], pts[i]);
    rect(out, 'paving', F, 0, F.length, BASE, 0.5, 0, deckTone);
    rect(out, 'glass', F, 0, F.length, 0.5, 10.3, 0, pane);
    rect(out, 'steel', F, 0, F.length, 10.3, TOP, 0, metal);
    if (tier > 1) {
      fbox(out, 'steel', F, -0.09, 0.09, 0.5, 10.3, -0.05, 0.12, metal);
      const mid = F.length / 2;
      if (F.length > 1.1) fbox(out, 'steel', F, mid - 0.04, mid + 0.04, 0.5, 10.3, 0, 0.07, metalDark);
      for (const y of [3.1, 5.5, 7.9]) fbox(out, 'steel', F, 0, F.length, y - 0.05, y + 0.05, 0, 0.07, metalDark, { bottom: true });
      rect(out, 'steel', F, 0, F.length, 10.3, 10.48, 0.05, metalDark);
      run += F.length;
    }
  }
  if (tier < 2) return;
  // Entrance: dark double doors in the middle waves.
  for (const i of [13, 15]) {
    const F = wallFace(wave[i + 1], wave[i]);
    fbox(out, 'steel', F, 0.05, F.length - 0.05, 0.45, 3.1, 0, 0.16, paneDark);
  }
  if (run < 20) throw new Error('unexpected court');
}

function roof(out, tier) {
  // Terrace one metre below the wall tops, with the inner faces and tops of the parapets.
  deck(out, 'paving', R, tier ? DECK : TOP, deckTone, [COURT]);
  const inner = R.map((v, i) => {
    // Mitred point 0.4 m inside each corner.
    const F = wallFace(v, R.at(i - 1));
    const G = wallFace(R[(i + 1) % R.length], v);
    const k = 0.4 / (1 + F.normal[0] * G.normal[0] + F.normal[1] * G.normal[1]);
    return [v[0] - k * (F.normal[0] + G.normal[0]), v[1] - k * (F.normal[1] + G.normal[1])];
  });
  const slot = [48 - 1.05 - 0.95, 48 - 1.05 + 0.95];
  for (let i = 0; i < R.length; i++) {
    if (tier === 0) break;
    const j = (i + 1) % R.length; // R runs clockwise from above, so j to i faces out
    const parapet = (a, b, a1, b1) => {
      const up = ([x, z], y) => [x, y, z];
      quad4(out, 'stone', up(a, TOP), up(b, TOP), up(b1, TOP), up(a1, TOP), plinthTone);
      quad4(out, 'stone', up(b1, DECK), up(a1, DECK), up(a1, TOP), up(b1, TOP), wallShade);
    };
    if (i !== 40) {
      parapet(R[j], R[i], inner[j], inner[i]);
      continue;
    }
    // The rear parapet is open above the raised entrance.
    const F = wallFace(R[j], R[i]);
    const p = (u, d) => {
      const [x, , z] = F.P(u, 0, d);
      return [x, z];
    };
    parapet(R[j], p(slot[0], 0), inner[j], p(slot[0], -0.4));
    parapet(p(slot[1], 0), R[i], p(slot[1], -0.4), inner[i]);
    for (const [q, r] of [
      [p(slot[0], 0), p(slot[0], -0.4)],
      [p(slot[1], -0.4), p(slot[1], 0)],
    ]) {
      const E = wallFace(q, r);
      rect(out, 'stone', E, 0, E.length, DECK - 0.03, TOP, 0, wallShade);
    }
    for (const y of [0.35, 0.7, 1.05]) fbox(out, 'steel', F, ...slot, DECK + y - 0.03, DECK + y + 0.03, -0.25, -0.19, metalDark, { bottom: true });
  }
  const light = COURT;
  const rim = tier ? DECK + 0.6 : TOP;
  for (let i = 0; i < light.length; i++) {
    // Walls of the light court look inward.
    const [a, b] = [light[i], light[(i + 1) % light.length]];
    const G = wallFace(b, a);
    const facesIn = G.normal[0] * (19.9 - a[0]) + G.normal[1] * (-16 - a[1]) > 0;
    const W = facesIn ? G : wallFace(a, b);
    const n = tier ? Math.floor(W.length / 4.4) : 0;
    let u = 0;
    for (let k = 0; k < n; k++) {
      const c = (W.length * (k + 0.5)) / n;
      strip(out, W, u, c + 1.2, BASE, rim, [{ u: c, w: 1, y0: 7.2, y1: 9.4, depth: 0.3, slot: 'glass', color: pane }], wallShade);
      u = c + 1.2;
    }
    rect(out, 'stone', W, u, W.length, BASE, rim, 0, wallShade);
    if (tier) fbox(out, 'stone', W, -0.3, W.length + 0.3, DECK - 0.02, DECK + 0.6, -0.3, -0.004, wallTone);
  }
  // Lawns either side of the cobbled path from the park stair to the plaza stair.
  const lawns = [
    [3.4, 13.4, -42, -18],
    [27, 44, -42, 30],
    [12, 25, -4, 30],
    [-44, -23.5, -40, 14],
    [-21, -1.6, -40, -13.5],
    [-8, -1.6, -2, 30],
    [3.4, 10.4, 12, 30],
  ];
  if (tier < 1) {
    for (const [x0, x1, z0, z1] of lawns) quad4(out, 'garden', [x0, TOP + 0.1, z1], [x1, TOP + 0.1, z1], [x1, TOP + 0.1, z0], [x0, TOP + 0.1, z0], lawn);
    return;
  }
  for (const [x0, x1, z0, z1] of lawns) abox(out, 'garden', [x0, DECK - 0.02, z0], [x1, DECK + 0.16, z1], lawn, { bottom: false });
  abox(out, 'paving', [-1, DECK - 0.02, -46], [2.8, DECK + 0.05, -17.5], cobble, { bottom: false });
  // Glazed roof lights: long lean-to lights and small pyramids.
  const shed = (x0, x1, z0, z1, s) => {
    const [y0, y1] = [DECK + 0.5, DECK + 2.1];
    abox(out, 'stone', [x0, DECK - 0.02, z0], [x1, y0, z1], wallTone, { bottom: false });
    const [lo, hi] = s > 0 ? [x1, x0] : [x0, x1];
    const A = [lo, y0, s > 0 ? z1 : z0],
      B = [lo, y0, s > 0 ? z0 : z1],
      C = [hi, y1, s > 0 ? z0 : z1],
      D = [hi, y1, s > 0 ? z1 : z0];
    quad4(out, 'pale', A, B, C, D, clear);
    quad4(out, 'steel', [hi, y0, B[2]], [hi, y0, A[2]], D, C, metal);
    tri(out, 'steel', [hi, y0, A[2]], A, D, metal);
    tri(out, 'steel', B, [hi, y0, B[2]], C, metal);
    if (tier > 1)
      for (let z = z0 + 1.5; z < z1 - 0.5; z += 1.5)
        quad4(
          out,
          'steel',
          [lo, y0 + 0.04, z + (s > 0 ? 0.05 : -0.05)],
          [lo, y0 + 0.04, z - (s > 0 ? 0.05 : -0.05)],
          [hi, y1 + 0.04, z - (s > 0 ? 0.05 : -0.05)],
          [hi, y1 + 0.04, z + (s > 0 ? 0.05 : -0.05)],
          metalDark,
        );
  };
  shed(-35, -31, -34, 4, 1);
  shed(33.5, 37.5, -34, 4, -1);
  if (tier < 2) return;
  for (const [x, z] of [
    [18, 6],
    [18, 20],
    [-5, 22],
  ]) {
    const [y, s] = [DECK + 0.3, 1.9];
    abox(out, 'stone', [x - s, DECK, z - s], [x + s, y, z + s], wallTone, { bottom: false });
    const q = [[x - s, z + s], [x + s, z + s], [x + s, z - s], [x - s, z - s]];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [q[i], q[(i + 1) % 4]];
      tri(out, 'pale', [a[0], y, a[1]], [b[0], y, b[1]], [x, y + 1.7, z], clear);
    }
  }
  // Air shafts beside the portal and the two plant rooms behind the plaza wall.
  for (const [x, z] of [
    [-35, 43.4],
    [-24.6, 43.4],
    [-19.8, 43.4],
  ]) {
    const ring = Array.from({ length: 16 }, (_, i) => [x + 1.1 * Math.cos((i * Math.PI) / 8), z + 1.1 * Math.sin((i * Math.PI) / 8)]);
    solid(out, 'steel', ring, DECK, DECK + 2.7, rgb('d5d6d2'));
  }
  for (const [x0, x1] of [
    [-8.4, -5.2],
    [3, 6.2],
  ]) {
    abox(out, 'steel', [x0, DECK, 37], [x1, DECK + 2.6, 42], metalDark, { bottom: false });
    const F = facade([x0, 42], [1, 0]);
    for (const u of [0.35, 1.25, 2.15]) rect(out, 'pale', F, u, u + 0.7, DECK + 1.2, DECK + 2.1, 0.04, clear);
  }
  abox(out, 'garden', [-22, DECK, 34.5], [-3, DECK + 1.5, 35.4], hedge, { bottom: false });
}

/** Closed stair from the plaza to the roof between two solid parapets. */
function plazaStair(out, tier) {
  const [zTop, zFoot] = [41.1, 62.3];
  const foot = 0.62;
  const cx = (z) => -1.09 + ((z - 40.97) * 0.73) / 21.29;
  const count = [6, 14, 70][tier];
  const inner = 0.98,
    outer = 1.4;
  const at = (i) => {
    const z = zTop + ((zFoot - zTop) * i) / count;
    return [z, DECK - ((DECK - foot) * i) / count, cx(z)];
  };
  for (let i = 0; i < count; i++) {
    const [z0, y0, c0] = at(i),
      [z1, y1, c1] = at(i + 1);
    quad4(out, 'paving', [c1 - inner, y0, z1], [c1 + inner, y0, z1], [c0 + inner, y0, z0], [c0 - inner, y0, z0], tread);
    quad4(out, 'paving', [c1 - inner, y1, z1], [c1 + inner, y1, z1], [c1 + inner, y0, z1], [c1 - inner, y0, z1], cobble);
  }
  rect(out, 'paving', facade([cx(zFoot), zFoot], [1, 0]), -inner, inner, BASE, foot, 0, cobble);
  for (const s of [-1, 1]) {
    // One parapet: outer face to the ground, inner face to below the treads, sloping top.
    const z0 = 47.6,
      z1 = 62.9;
    const y = (z) => DECK - ((DECK - foot) * (z - zTop)) / (zFoot - zTop) + 1.05;
    const [xo, xi] = [s * outer, s * inner];
    const P = (z, x, yy) => [cx(z) + x, yy, z];
    const flip = (q) => (s > 0 ? q : [q[1], q[0], q[3], q[2]]);
    quad4(out, 'stone', ...flip([P(z1, xo, BASE), P(z0, xo, BASE), P(z0, xo, y(z0)), P(z1, xo, y(z1))]), wallTone);
    quad4(out, 'stone', ...flip([P(z0, xi, BASE), P(z1, xi, BASE), P(z1, xi, y(z1)), P(z0, xi, y(z0))]), wallShade);
    quad4(out, 'stone', ...flip([P(z1, xi, y(z1)), P(z1, xo, y(z1)), P(z0, xo, y(z0)), P(z0, xi, y(z0))]), plinthTone);
    quad4(out, 'stone', ...flip([P(z1, xi, BASE), P(z1, xo, BASE), P(z1, xo, y(z1)), P(z1, xi, y(z1))]), wallTone);
  }
  if (tier < 2) return;
  const F = facade([cx(51.2) + outer, 51.2], [0, -1]);
  rect(out, 'glass', F, -0.55, 0.55, 0.5, 3.4, 0.04, louver);
}

/** Two flights to the raised entrance on the park side, behind one gabled wall. */
function parkStair(out, tier) {
  const c = 1.05;
  const [zw, zo] = [-48.6, -50.6];
  const top = 6.15;
  const run = 11.6;
  const n = tier > 1 ? 18 : 4;
  const F = facade([c, zo], [-1, 0]);
  const G = facade([c, zo + 0.35], [1, 0]);
  // Gabled parapet wall, outside and inside.
  const shape = [
    [-run, BASE],
    [run, BASE],
    [run, 1.5],
    [1.4, 7.35],
    [-1.4, 7.35],
    [-run, 1.5],
  ];
  fan(out, 'stone', shape.map(([u, y]) => F.P(u, y)), wallTone);
  fan(out, 'stone', shape.map(([u, y]) => G.P(u, y)), wallShade);
  const caps = [[-run, 1.5], [-1.4, 7.35], [1.4, 7.35], [run, 1.5]];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [caps[i], caps[i + 1]];
    quad4(out, 'stone', F.P(a[0], a[1]), F.P(b[0], b[1]), F.P(b[0], b[1], -0.35), F.P(a[0], a[1], -0.35), plinthTone);
  }
  for (const s of [-1, 1]) {
    const E = s > 0 ? wallFace([c + run, zo + 0.35], [c + run, zo]) : wallFace([c - run, zo], [c - run, zo + 0.35]);
    rect(out, 'stone', E, 0, E.length, BASE, 1.5, 0, wallTone);
    for (let i = 0; i < n; i++) {
      const [x0, x1] = [1.4 + ((run - 1.4) * i) / n, 1.4 + ((run - 1.4) * (i + 1)) / n];
      const [y0, y1] = [top - ((top - 0.3) * i) / n, top - ((top - 0.3) * (i + 1)) / n];
      const T = [c + s * x0, c + s * x1];
      const [lo, hi] = [Math.min(...T), Math.max(...T)];
      quad4(out, 'paving', [lo, y0, zw], [hi, y0, zw], [hi, y0, zo + 0.35], [lo, y0, zo + 0.35], tread);
      const S = s > 0 ? wallFace([c + x1, zw], [c + x1, zo + 0.35]) : wallFace([c - x1, zo + 0.35], [c - x1, zw]);
      rect(out, 'paving', S, 0, S.length, i + 1 === n ? BASE : y1, y0, 0, cobble);
    }
  }
  abox(out, 'paving', [c - 1.4, top - 0.4, zo + 0.35], [c + 1.4, top, zw + 0.1], tread);
  if (tier) rect(out, 'glass', F, -0.85, 0.85, 0.2, 3.6, 0.04, louver);
}

/** Straight cones: turquoise tile, three glazed tiers, a dark louvre and a steel tip. */
function cone(out, { rim, center, height }, tier) {
  const sides = [8, 16, 32][tier];
  const radius = rim.reduce((sum, [x, z]) => sum + Math.hypot(x - center[0], z - center[1]), 0) / rim.length;
  const r = (t) => radius * (t < 0.52 ? 1 - 0.925 * t : 0.519 * (1 - (t - 0.52) / 0.48));
  const y = (t) => DECK + (height - DECK) * t;
  const at = (t, k, grow = 0) => {
    const a = (k / sides) * Math.PI * 2;
    return [center[0] + (r(t) + grow) * Math.sin(a), y(t), center[1] + (r(t) + grow) * Math.cos(a)];
  };
  const band = (slot, t0, t1, color, grow = 0) => {
    for (let k = 0; k < sides; k++) {
      const tone = Array.isArray(color[0]) ? color[k % color.length] : color;
      if (t1 > 0.999) tri(out, slot, at(t0, k, grow), at(t0, k + 1, grow), [center[0], height, center[1]], tone);
      else quad4(out, slot, at(t0, k, grow), at(t0, k + 1, grow), at(t1, k + 1, grow), at(t1, k, grow), tone);
    }
  };
  if (tier === 0) {
    band('mosaic', 0, 0.52, turquoise);
    band('pale', 0.52, 0.84, clear);
    band('steel', 0.84, 1, metal);
    return;
  }
  band('steel', -0.01, 0.018, metalDark, 0.03);
  const tiles = tier > 1 ? [0.018, 0.15, 0.28, 0.4, 0.52] : [0.018, 0.52];
  for (let i = 0; i + 1 < tiles.length; i++)
    band('mosaic', tiles[i], tiles[i + 1], [turquoise[i % 3], turquoise[(i + 1) % 3], turquoise[(i + 2) % 3], turquoise[(i + 1) % 3]]);
  band('pale', 0.52, 0.79, clear);
  band('glass', 0.79, 0.86, paneDark);
  band('steel', 0.86, 1, metal);
  if (tier < 2) return;
  // Steel rings and ribs over the glazing.
  const ring = (t, half, grow) => {
    const [a, b] = [t - half, t + half];
    band('steel', a, b, metalDark, grow);
    for (let k = 0; k < sides; k++) quad4(out, 'steel', at(b, k, grow), at(b, k + 1, grow), at(b, k + 1), at(b, k), metal);
  };
  ring(0.522, 0.008, 0.16);
  for (const t of [0.645, 0.74, 0.79]) ring(t, 0.005, 0.07);
  ring(0.858, 0.01, 0.18);
  for (let k = 0; k < sides; k += 2)
    for (const [t0, t1] of [[0.52, 0.86]]) {
      const w = 0.12;
      const P = (t, d, grow) => at(t, k + (d * sides) / (2 * Math.PI * r(t)), grow);
      quad4(out, 'steel', P(t0, -w, 0.09), P(t0, w, 0.09), P(t1, w * 0.6, 0.09), P(t1, -w * 0.6, 0.09), metalDark);
    }
}

/** Sixteen round steel columns, 8.04 m apart, in one line along the avenue. */
function columns(out, tier) {
  const sides = [4, 6, 14][tier];
  for (const [x, z] of plan.columns) {
    const ring = Array.from({ length: sides }, (_, i) => {
      const a = ((i + 0.5) / sides) * Math.PI * 2;
      return [x + 0.47 * Math.cos(a), z + 0.47 * Math.sin(a)];
    });
    solid(out, 'corten', ring, BASE, 16.4, rust);
  }
}

function build(out, tier) {
  flat = tier < 2;
  walls(out, tier);
  court(out, tier);
  roof(out, tier);
  plazaStair(out, tier);
  parkStair(out, tier);
  for (const item of plan.cones) cone(out, item, tier);
  columns(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 2);
