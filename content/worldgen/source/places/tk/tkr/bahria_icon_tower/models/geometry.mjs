/**
 * Bahria Icon Tower: the taller tower of the pair, on its own stone podium.
 * +Z faces northwest (street side), +X southwest (sea side). Metres over the street.
 */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.82 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  panel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.22 },
};
const pale = rgb('c9cbc6');
const paleShade = rgb('b7bab7');
const white = rgb('dddeda');
const bandGlass = rgb('6d8797');
const bandGlassDeep = rgb('5b7484');
const skin = ['424d59', '3c4752', '47525e'].map(rgb);
const skinLine = rgb('5b6670');
const skinCap = rgb('4d5761');
const louvre = rgb('20262b');
const tan = rgb('9c8f7c');
const bare = rgb('b9b1a2');
const bareDark = rgb('9d968a');
const gravel = rgb('9fa09b');
const plinth = rgb('9b9c98');
const shade = rgb('333c44');
const glazing = rgb('4b5d69');

const foot = -5;
const deck = 25;
const rise = (232 - deck) / 54; // one storey
const skinTop = 191;
const glassTop = 232;
const roofTop = 243.6;
const bend = 64; // the cut corners start here and widen upwards

// Podium and shaft in plan.
const pod = { x0: -25.2, x1: 25.9, z0: -23.5, z1: 24.2 };
const S = { x0: -24.8, x1: 22.2, z0: -21.6, z1: 23.4 }; // dark glass skin, northwest and northeast
const B = { x0: -23.2, x1: 23.6, z0: -23.4, z1: 21.8 }; // banded body, southwest and southeast
const core = { x0: -14, x1: 10, z0: -8, z1: 10 };
const clamp = (v) => Math.min(1, Math.max(0, v));
const northCut = (y) => 7 * clamp((y - bend) / (skinTop - bend));
const southCut = (y) => 7.3 * clamp((y - bend) / (roofTop - bend));

function patch(out, surface, points, wanted, tint) {
  for (const t of [
    [points[0], points[1], points[2]],
    [points[0], points[2], points[3]],
  ]) {
    if (t.some((p) => !p)) continue;
    const u = t[1].map((v, i) => v - t[0][i]);
    const w = t[2].map((v, i) => v - t[0][i]);
    const area = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]);
    if (area < 1e-3) continue;
    const n = normalFor(...t);
    const list = n[0] * wanted[0] + n[1] * wanted[1] + n[2] * wanted[2] < 0 ? [t[0], t[2], t[1]] : t;
    const flat = Math.abs(wanted[1]) > 0.7;
    const along = Math.abs(wanted[0]) > Math.abs(wanted[2]) ? 2 : 0;
    out.addTriangle(
      surface,
      surfaces[surface].localRef ?? 'palette:#ffffff',
      list,
      normalFor(...list),
      list.map((p) => (flat ? [p[0], p[2]] : [p[along], p[1]])),
      tint,
    );
  }
}
function sheet(out, surface, ring, y, tint, up = 1) {
  const list = earcut(ring.flat());
  for (let i = 0; i < list.length; i += 3) {
    const [a, b, c] = list.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]);
    patch(out, surface, [a, b, c], [0, up, 0], tint);
  }
}
/** Upright band between two corners, which may move with the height: side(y) = [from, to]. */
function band(out, surface, side, y0, y1, tint, from = 0, to = 1) {
  if (y1 - y0 < 0.01) return;
  const at = (y, t) => {
    const [a, b] = side(y);
    return [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
  };
  const [a, b] = side(y1);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (l < 0.01) return;
  const n = [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l];
  patch(out, surface, [at(y0, from), at(y0, to), at(y1, to), at(y1, from)], n, tint);
}
const fixed = (a, b) => () => [a, b];

const sides = {
  southwest: (y) => [[B.x1, B.z0 + southCut(y)], [B.x1, B.z1]],
  south: (y) => [[B.x1 - southCut(y), B.z0], [B.x1, B.z0 + southCut(y)]],
  southeast: (y) => [[B.x0, B.z0], [B.x1 - southCut(y), B.z0]],
  westTip: fixed([B.x1, B.z1], [S.x1, B.z1]),
  eastTip: fixed([B.x0, S.z0], [B.x0, B.z0]),
  westFold: fixed([S.x1, B.z1], [12.5, 9]),
  eastFold: fixed([-13, -10.5], [B.x0, S.z0]),
  northwest: (y) => [[S.x1, S.z1], [S.x0 + northCut(y), S.z1]],
  north: (y) => [[S.x0 + northCut(y), S.z1], [S.x0, S.z1 - northCut(y)]],
  northeast: (y) => [[S.x0, S.z1 - northCut(y)], [S.x0, S.z0]],
  westEnd: fixed([S.x1, B.z1], [S.x1, S.z1]),
  eastEnd: fixed([S.x0, S.z0], [B.x0, S.z0]),
};

/** White panels over glass, storey by storey; the glass grows in steps towards the south corner. */
function banded(out, tier, side, bottom, { south = 0 } = {}) {
  const group = tier ? 1 : 3;
  const h = rise * group;
  for (let k = 0; k < 54 / group; k++) {
    const y0 = Math.max(bottom, deck + k * h);
    const y1 = deck + (k + 1) * h;
    if (y1 - y0 < 0.1) continue;
    const line = Math.max(y0, y1 - h * 0.58);
    band(out, 'glass', side, y0, line, k % 2 ? bandGlass : bandGlassDeep);
    if (tier < 2 || !south) {
      band(out, 'panel', side, line, y1, white);
      continue;
    }
    const reach = 0.08 + 0.48 * (1 - ((k + (south < 0 ? 5 : 0)) % 13) / 12);
    const step = line + 0.95;
    const [a, b] = south > 0 ? [0, reach] : [1 - reach, 1];
    const [c, d] = south > 0 ? [reach, 1] : [0, 1 - reach];
    band(out, 'glass', side, line, step, bandGlassDeep, a, b);
    band(out, 'panel', side, step, y1, white, a, b);
    band(out, 'panel', side, line, y1, white, c, d);
  }
}

function darkSkin(out, tier) {
  const cap = deck + 41 * rise;
  const faces = [sides.northwest, sides.north, sides.northeast];
  if (tier === 0)
    for (const side of faces) {
      band(out, 'glass', side, deck, bend, skin[0]);
      band(out, 'glass', side, bend, skinTop, skin[0]);
    }
  else {
    const group = tier === 1 ? 2 : 1;
    for (const side of faces) {
      for (let k = 0; k < 41; k += group) {
        const y0 = deck + k * rise;
        const y1 = Math.min(cap, y0 + rise * group);
        const tint = skin[(k + (k >> 2)) % 3];
        band(out, 'glass', side, y0, y1 - 0.4, tint);
        band(out, 'glass', side, y1 - 0.4, y1, skinLine);
      }
      band(out, 'glass', side, cap, skinTop, skinCap);
    }
  }
  for (const side of [sides.westEnd, sides.eastEnd]) band(out, 'glass', side, deck, skinTop, skin[1]);
  if (tier === 3)
    for (let i = 1; i < 16; i++) {
      // Upright joints end where the cut corner reaches them.
      const reach = (d) => (d > 7 ? cap : bend + (d / 7) * (skinTop - bend) - 1);
      const x = S.x0 + (i * (S.x1 - S.x0)) / 16;
      const z = S.z1 - (i * (S.z1 - S.z0)) / 16;
      beam(out, 'panel', [x, deck, S.z1 + 0.03], [x, reach(x - S.x0), S.z1 + 0.03], 0.09, 0.1, skinLine);
      beam(out, 'panel', [S.x0 - 0.03, deck, z], [S.x0 - 0.03, reach(S.z1 - z), z], 0.1, 0.09, skinLine);
    }
  sheet(
    out,
    'roof',
    [
      [S.x1, S.z1],
      [S.x1, B.z1],
      [12.5, 9],
      [-13, 9],
      [-13, -10.5],
      [B.x0, S.z0],
      [S.x0, S.z0],
      [S.x0, S.z1 - 7],
      [S.x0 + 7, S.z1],
    ],
    skinTop,
    gravel,
  );
}

/** Louvred plant storeys: two rows of openings between posts. */
function plant(out, tier) {
  if (!tier) return;
  const rows = (P, n, tint, y) => {
    for (const s of [0, 1.15]) patch(out, 'panel', [P(0, y + s), P(1, y + s), P(1, y + s + 0.95), P(0, y + s + 0.95)], n, tint);
    if (tier === 3)
      for (let i = 1; i < 12; i++) beam(out, 'panel', P(i / 12, y), P(i / 12, y + 2.1), 0.2, 0.2, tint === louvre ? skinLine : white);
  };
  for (const y of [98.5, 142]) {
    rows((t, h) => [-8.9 + 21.4 * t, h, S.z1 + 0.06], [0, 0, 1], louvre, y);
    rows((t, h) => [S.x0 - 0.06, h, -11.6 + 20.3 * t], [-1, 0, 0], louvre, y);
  }
  for (const y of [98.5, 142, 189.5]) rows((t, h) => [B.x1 + 0.06, h, -10.6 + 20.8 * t], [1, 0, 0], tan, y);
}

const upper = (y) => [
  [B.x0, B.z0],
  [B.x1 - southCut(y), B.z0],
  [B.x1, B.z0 + southCut(y)],
  [B.x1, B.z1],
  [S.x1, B.z1],
  [12.5, 9],
  [-13, 9],
  [-13, -10.5],
  [B.x0, S.z0],
];

/** The three top storeys stood open when last photographed: floor slabs, posts and a dark inside. */
function openStoreys(out, tier) {
  const inner = [
    [-17.6, -21.2],
    [B.x1 - 8.2, -21.2],
    [B.x1 - 2.2, -15.2],
    [B.x1 - 2.2, 17.1],
    [13.6, 6.8],
    [-10.8, 6.8],
    [-10.8, -12],
  ];
  for (let i = 0; i < inner.length; i++)
    band(out, 'glass', fixed(inner[i], inner[(i + 1) % inner.length]), glassTop, roofTop - 0.5, shade);
  const levels = [glassTop + 0.45, 235.9, 239.75, roofTop];
  for (const y of levels) {
    const ring = upper(y);
    const last = y === roofTop;
    for (let i = 0; i < ring.length; i++)
      band(out, 'concrete', fixed(ring[i], ring[(i + 1) % ring.length]), y - 0.45, y, last ? bare : bareDark);
    if (y > glassTop + 1) sheet(out, 'concrete', ring, y - 0.45, bareDark, -1);
    sheet(out, last ? 'roof' : 'concrete', ring, y, last ? gravel : bareDark);
  }
  if (tier < 2) return;
  const post = (x, z) => beam(out, 'concrete', [x, glassTop + 0.45, z], [x, roofTop - 0.45, z], 0.7, 0.7, bare);
  for (let i = 0; i < 6; i++) post(B.x1 - 0.8, -14.6 + i * 6.9);
  for (let i = 0; i < 6; i++) post(-22 + i * 7.2, B.z0 + 0.8);
  for (const t of [0.12, 0.5, 0.88]) {
    post(S.x1 - 9.7 * t + 0.6, B.z1 - 12.8 * t - 0.6);
    post(-13 - 10.2 * t + 0.4, -10.5 - 11.1 * t - 0.6);
  }
}

/** Bare concrete core: two walls folded round the north corner rise to the spike. */
function sail(out, tier) {
  const { x0, x1, z0, z1 } = core;
  const box = 249.2;
  const w = 1.9;
  const peak = 254.2;
  const face = (points, n, tint = bare) => patch(out, 'concrete', points, n, tint);
  // Outer faces, each as a rectangle and a sloping part under the spike.
  face([[x1, skinTop, z1], [x0, skinTop, z1], [x0, box, z1], [x1, box, z1]], [0, 0, 1]);
  face([[x1, box, z1], [x0 + w, box, z1], [x0 + w, peak, z1], [x1, box + 0.2, z1]], [0, 0, 1]);
  face([[x0 + w, box, z1], [x0, box, z1], [x0, peak, z1], [x0 + w, peak, z1]], [0, 0, 1]);
  face([[x0, skinTop, z0], [x0, skinTop, z1], [x0, box, z1], [x0, box, z0]], [-1, 0, 0]);
  face([[x0, box, z0], [x0, box, z1 - w], [x0, peak, z1 - w], [x0, box + 0.4, z0]], [-1, 0, 0]);
  face([[x0, box, z1 - w], [x0, box, z1], [x0, peak, z1], [x0, peak, z1 - w]], [-1, 0, 0]);
  // Ends and back of the core over the lower roofs.
  face([[x1, skinTop, z0], [x1, skinTop, z1], [x1, box, z1], [x1, box, z0]], [1, 0, 0]);
  face([[x0, skinTop, z0], [x1, skinTop, z0], [x1, box, z0], [x0, box, z0]], [0, 0, -1]);
  // Inner sides and sloping tops of the two walls, 1.2 m thick.
  const t = 1.2;
  sheet(out, 'concrete', [[x0 + t, z0], [x1, z0], [x1, z1 - t], [x0 + t, z1 - t]], box, bareDark);
  face([[x0 + w, box, z1 - t], [x1, box, z1 - t], [x1, box + 0.2, z1 - t], [x0 + w, peak, z1 - t]], [0, 0, -1], bareDark);
  face([[x0 + w, peak, z1], [x1, box + 0.2, z1], [x1, box + 0.2, z1 - t], [x0 + w, peak, z1 - t]], [0, 1, 0]);
  face([[x1, box, z1 - t], [x1, box, z1], [x1, box + 0.2, z1], [x1, box + 0.2, z1 - t]], [1, 0, 0]);
  face([[x0 + t, box, z0], [x0 + t, box, z1 - w], [x0 + t, peak, z1 - w], [x0 + t, box + 0.4, z0]], [1, 0, 0], bareDark);
  face([[x0, peak, z1 - w], [x0, box + 0.4, z0], [x0 + t, box + 0.4, z0], [x0 + t, peak, z1 - w]], [0, 1, 0]);
  face([[x0, box, z0], [x0 + t, box, z0], [x0 + t, box + 0.4, z0], [x0, box + 0.4, z0]], [0, 0, -1]);
  // Post of the spike.
  const top = 266.3;
  const q = { x0, x1: x0 + w, z0: z1 - w, z1 };
  face([[q.x1, peak, q.z1], [q.x0, peak, q.z1], [q.x0, top, q.z1], [q.x1, top, q.z1]], [0, 0, 1]);
  face([[q.x0, peak, q.z0], [q.x0, peak, q.z1], [q.x0, top, q.z1], [q.x0, top, q.z0]], [-1, 0, 0]);
  face([[q.x1, box, q.z0], [q.x1, box, q.z1 - t], [q.x1, top, q.z1 - t], [q.x1, top, q.z0]], [1, 0, 0]);
  face([[q.x1, peak, q.z1 - t], [q.x1, peak, q.z1], [q.x1, top, q.z1], [q.x1, top, q.z1 - t]], [1, 0, 0]);
  face([[q.x0 + t, box, q.z0], [q.x1, box, q.z0], [q.x1, top, q.z0], [q.x0 + t, top, q.z0]], [0, 0, -1]);
  face([[q.x0, peak, q.z0], [q.x0 + t, peak, q.z0], [q.x0 + t, top, q.z0], [q.x0, top, q.z0]], [0, 0, -1]);
  face([[q.x0, top, q.z0], [q.x1, top, q.z0], [q.x1, top, q.z1], [q.x0, top, q.z1]], [0, 1, 0]);
  // Lattice tip.
  const c = [(q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2];
  if (tier < 2) {
    beam(out, 'panel', [c[0], top, c[1]], [c[0], 273, c[1]], 1.1, 1.1, white);
    return;
  }
  const leg = (sx, sz, y) => [c[0] + 0.62 * sx, y, c[1] + 0.62 * sz];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    beam(out, 'panel', leg(...a, top), leg(...a, 273), 0.18, 0.18, white);
    const bays = tier === 3 ? 5 : 3;
    const h = (272.8 - top) / bays;
    for (let k = 0; k < bays; k++) {
      const [p, q2] = k % 2 ? [a, b] : [b, a];
      beam(out, 'panel', leg(...p, top + k * h), leg(...q2, top + (k + 1) * h), 0.1, 0.1, white);
    }
  }
}

/** Openings of the podium: [along from, along to, bottom, top]. */
const northwestWindows = [
  [-14.6, -0.3, 17.8, 18.8],
  [-7.5, 17.7, 13.4, 15.1],
  [-11.2, -4, 9.1, 10.1],
  [4.7, 10.4, 8.6, 10.2],
  [-22.2, -18.6, 5.8, 6.8],
  [-9.5, 1.2, 4.3, 6.1],
  [5, 8.6, 4.3, 6],
];
const southwestWindows = [
  [-15.9, 7.2, 15.2, 16.2],
  [-19.5, -1.4, 9.5, 11],
  [-12.8, -3.5, 6, 7.3],
  [17.7, 21.4, 14.9, 16],
  [-20.8, -18.3, 2.4, 3.8],
];
const northeastWindows = [
  [1.5, 14.5, 21.3, 22.4],
  [14.2, 16.4, 15.4, 16.6],
  [12.5, 15.9, 9.9, 11.8],
  [12, 13.8, 5.1, 6.1],
  [8.6, 10.6, 0, 3],
];
function podium(out, tier) {
  const { x0, x1, z0, z1 } = pod;
  const ring = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  ring.forEach((a, i) => {
    const side = fixed(a, ring[(i + 1) % 4]);
    band(out, 'concrete', side, foot, -0.6, plinth);
    band(out, 'stone', side, -0.6, deck, pale);
  });
  sheet(out, 'roof', ring, deck, gravel);
  // Entrance block on the northeast side.
  const e = { x0: -30, z0: -9, z1: 4, top: 21 };
  const block = [[x0, e.z0], [x0, e.z1], [e.x0, e.z1], [e.x0, e.z0]];
  for (const [i, j] of [[1, 2], [2, 3], [3, 0]]) {
    const side = fixed(block[i], block[j]);
    band(out, 'concrete', side, foot, -0.6, plinth);
    band(out, 'stone', side, -0.6, e.top, i === 2 ? pale : paleShade);
  }
  sheet(out, 'roof', block, e.top, gravel);
  if (!tier) return;
  const northwest = (u, y, d = 0.05) => [u, y, z1 + d];
  const southwest = (u, y, d = 0.05) => [x1 + d, y, u];
  const northeast = (u, y, d = 0.05) => [x0 - d, y, u];
  const pane = (F, n, [a, b, y0, y1]) => {
    patch(out, 'glass', [F(a, y0), F(b, y0), F(b, y1), F(a, y1)], n, glazing);
    if (tier < 3) return;
    const parts = Math.round((b - a) / 3.4);
    for (let i = 1; i < parts; i++) {
      const u = a + ((b - a) * i) / parts;
      beam(out, 'panel', F(u, y0, 0.08), F(u, y1, 0.08), 0.22, 0.12, shade);
    }
    beam(out, 'panel', F(a, y1, 0.1), F(b, y1, 0.1), 0.16, 0.16, shade);
  };
  for (const w of northwestWindows) pane(northwest, [0, 0, 1], w);
  for (const w of southwestWindows) pane(southwest, [1, 0, 0], w);
  for (const w of northeastWindows) pane(northeast, [-1, 0, 0], w);
  // Leaning glazed slots, one on each street front.
  const slot = (F, n, bottom, top) => {
    const w = 0.85;
    patch(out, 'glass', [F(bottom[0] - w, bottom[1]), F(bottom[0] + w, bottom[1]), F(top[0] + w, top[1]), F(top[0] - w, top[1])], n, bandGlass);
    if (tier < 2) return;
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      const u = bottom[0] + (top[0] - bottom[0]) * t;
      const y = bottom[1] + (top[1] - bottom[1]) * t;
      beam(out, 'panel', F(u - w, y, 0.09), F(u + w, y, 0.09), 0.5, 0.12, shade);
    }
    for (const s of [-w, w]) beam(out, 'panel', F(bottom[0] + s, bottom[1], 0.1), F(top[0] + s, top[1], 0.1), 0.18, 0.16, shade);
  };
  slot(northwest, [0, 0, 1], [-13.4, 0.2], [-19, 24]);
  slot(southwest, [1, 0, 0], [14.8, 1.5], [11.6, 20]);
  // Tall slot beside the entrance block and the open street floor.
  patch(out, 'glass', [northeast(4.3, 0), northeast(7, 0), northeast(7, 19.3), northeast(4.3, 19.3)], [-1, 0, 0], shade);
  if (tier >= 2)
    for (const y of [3.6, 7.2, 10.8, 14.4]) beam(out, 'stone', northeast(4.4, y, 0.1), northeast(6.9, y, 0.1), 0.3, 0.2, pale);
  for (const [a, b] of [[-9.6, -4.4], [-3.6, 2.2], [3, 10.7]])
    patch(out, 'glass', [northwest(a, 0), northwest(b, 0), northwest(b, 3.2), northwest(a, 3.2)], [0, 0, 1], shade);
}

function build(out, tier) {
  podium(out, tier);
  darkSkin(out, tier);
  banded(out, tier, sides.southwest, deck, { south: 1 });
  banded(out, tier, sides.south, deck);
  banded(out, tier, sides.southeast, deck, { south: -1 });
  banded(out, tier, sides.westTip, deck);
  banded(out, tier, sides.eastTip, deck);
  banded(out, tier, sides.westFold, skinTop);
  banded(out, tier, sides.eastFold, skinTop);
  band(out, 'glass', fixed([12.5, 9], [10, 9]), skinTop, glassTop, skinCap);
  band(out, 'glass', fixed([-13, -8], [-13, -10.5]), skinTop, glassTop, skinCap);
  plant(out, tier);
  openStoreys(out, tier);
  sail(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
