/**
 * Nordic Museum, Stockholm, drawn from open sources: the mapped outline (OpenStreetMap, ODbL), heights
 * measured from open photographs whose cameras were solved against that outline, and the published height
 * of the tower. The sources are listed in reference-rights/open-review.md.
 * +Z faces Djurgårdsvägen and the main portal, +X runs along the long hall; units are metres.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import controls from './site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  limestone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.85 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.87 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.72, metallic: 0.1 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'mullioned windows',
    roughness: 0.36,
  },
  timber: { slot: 'door', localRef: 'palette:#ffffff', name: 'oak doors', roughness: 0.87 },
};
const STONE = rgb('b4957a'),
  STONE_DARK = rgb('9d8068'),
  LIME = rgb('cdbd9f'),
  LIME_DARK = rgb('b5a488'),
  GRANITE = rgb('8b8982'),
  GRANITE_DARK = rgb('77756f'),
  SLATE = rgb('54575c'),
  SLATE_PALE = rgb('62666b'),
  GREEN = rgb('6f9a88'),
  GREEN_DARK = rgb('55776b'),
  BROWN = rgb('5d544b'),
  IRON = rgb('4a5550'),
  GOLD = rgb('c39a45'),
  GLASS = rgb('3b464d'),
  GLASS_ROOF = rgb('4a5a66'),
  BAR = rgb('d6d6cf'),
  OAK = rgb('6d5038');

// Heights above the ground at the anchor.
const FLOOR = -5.4,
  PLINTH = 5.7,
  STRING = 13.85,
  EAVE = 19.9,
  RAIL = 22,
  RIDGE = 39,
  RIDGE_Z = -3.25,
  STEP = 29.4,
  STEP_IN = 8.95,
  HALF = 16.15;
const X0 = -64,
  X1 = 65.4,
  FRONT = 13.5,
  BACK = -20,
  CX = 0.85;
const DOOR = 4.6,
  STAIR = [-4.7, 6.1],
  TOE = 32.3,
  PORCH = 21.5;
export const museumOutline = controls.outline;
export const staircaseOutline = [
  [STAIR[0], PORCH],
  [STAIR[1], PORCH],
  [STAIR[1], TOE],
  [STAIR[0], TOE],
];
export const accessOutline = [
  [13.7, 17.6],
  [17.3, 17.6],
  [17.3, 19.6],
  [13.7, 19.6],
];
const T = Math.PI / 8;
const turrets = [
  [63.2, -18.3, true],
  [63.5, 12.3, false],
  [-62, -18.6, true],
  [-62, 11.8, false],
];

/** Upright plate in a facade frame from a [u, y] ring, with its edges; concave rings are allowed. */
function plate(out, slot, F, ring, d0, d1, color, edge = [slot, color]) {
  const area = ring.reduce((a, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return a + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const r = area > 0 ? ring : ring.slice().reverse();
  const index = earcut(r.flat());
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [r[index[i]], r[index[i + 1]], r[index[i + 2]]];
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0;
    const p = turn ? [a, b, c] : [a, c, b];
    tri(out, slot, ...p.map((q) => F.P(q[0], q[1], d1)), color);
    if (d0 !== null)
      tri(out, slot, ...[p[0], p[2], p[1]].map((q) => F.P(q[0], q[1], d0)), color);
  }
  if (d0 === null) return;
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(
      out,
      edge[0],
      F.P(a[0], a[1], d1),
      F.P(a[0], a[1], d0),
      F.P(b[0], b[1], d0),
      F.P(b[0], b[1], d1),
      edge[1],
    );
  }
}
/** Flat panel in front of a wall. */
const panel = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Projecting course: front, top and underside. */
function course(out, slot, F, u0, u1, y0, y1, d, color) {
  panel(out, slot, F, u0, u1, y0, y1, d, color);
  quad4(out, slot, F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
  quad4(out, slot, F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, d), F.P(u0, y0, d), color);
}
/** Projecting upright: front and both flanks. */
function post(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  panel(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** Symmetric outline of a scrolled Renaissance gable from steps [half width, y] and quarter rounds. */
function scroll(steps, cuts) {
  const right = [];
  for (const s of steps) {
    if (s.length === 2) right.push(s);
    else {
      const [w0, y0, w1, y1] = s;
      for (let i = 0; i <= cuts; i++) {
        const a = (i / cuts) * (Math.PI / 2);
        right.push([w1 + (w0 - w1) * Math.cos(a), y0 + (y1 - y0) * Math.sin(a)]);
      }
    }
  }
  const all = [
    ...right,
    ...right
      .slice()
      .reverse()
      .map(([u, y]) => [-u, y]),
  ];
  return all.filter((p, i) => {
    const q = all[(i + 1) % all.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02;
  });
}
const shift = (ring, u) => ring.map(([a, y]) => [a + u, y]);

/** Tall mullioned stone window: `lights` across, `rows` as shares of the height from the sill. */
function crossWindow(out, F, u, y0, y1, width, L, rows, lights = 3) {
  const h = width / 2;
  if (L === 3) {
    post(out, 'limestone', F, u - h - 0.2, u - h, y0, y1, 0, 0.14, LIME_DARK);
    post(out, 'limestone', F, u + h, u + h + 0.2, y0, y1, 0, 0.14, LIME_DARK);
    course(out, 'limestone', F, u - h - 0.3, u + h + 0.3, y0 - 0.22, y0, 0.26, LIME);
  } else if (L === 2) panel(out, 'limestone', F, u - h - 0.22, u + h + 0.22, y0 - 0.22, y1 + 0.1, 0.03, LIME_DARK);
  panel(out, 'glass', F, u - h, u + h, y0, y1, L === 2 ? 0.07 : 0.03, GLASS);
  if (L < 2) return;
  const bar = L === 3 ? 0.09 : 0.1;
  for (let i = 1; i < lights; i++) {
    const c = u - h + (width * i) / lights;
    if (L === 3) post(out, 'limestone', F, c - bar, c + bar, y0, y1, 0.02, 0.13, LIME_DARK);
    else panel(out, 'limestone', F, c - bar, c + bar, y0, y1, 0.11, LIME_DARK);
  }
  for (const share of rows) {
    const y = y0 + (y1 - y0) * share;
    if (L === 3) course(out, 'limestone', F, u - h, u + h, y - 0.08, y + 0.08, 0.12, LIME_DARK);
    else panel(out, 'limestone', F, u - h, u + h, y - 0.08, y + 0.08, 0.11, LIME_DARK);
  }
}
/** Round-headed window or door leaf with a stone surround. */
function archWindow(out, F, u, y0, y1, width, L, { slot = 'glass', color = GLASS, lights = 1, rise, frame = 0.2, frameColor = LIME, transom } = {}) {
  const h = width / 2,
    r = rise ?? h,
    spring = y1 - r,
    n = L === 3 ? 10 : 4;
  const arc = (k) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * Math.PI;
      return [u + (h + k) * Math.cos(a), spring + (r + k) * Math.sin(a)];
    });
  const inner = arc(0);
  fan(out, slot, [[u - h, y0], [u + h, y0], ...inner].map((p) => F.P(p[0], p[1], 0.03)), color);
  if (L < 2) return;
  const outer = arc(frame);
  for (let i = 0; i < n; i++) {
    quad4(
      out,
      'limestone',
      F.P(...inner[i], 0.14),
      F.P(...outer[i], 0.14),
      F.P(...outer[i + 1], 0.14),
      F.P(...inner[i + 1], 0.14),
      frameColor,
    );
    if (L === 3) {
      quad4(
        out,
        'limestone',
        F.P(...outer[i], 0.14),
        F.P(...outer[i], 0),
        F.P(...outer[i + 1], 0),
        F.P(...outer[i + 1], 0.14),
        frameColor,
      );
      quad4(
        out,
        'limestone',
        F.P(...inner[i], 0.03),
        F.P(...inner[i], 0.14),
        F.P(...inner[i + 1], 0.14),
        F.P(...inner[i + 1], 0.03),
        frameColor,
      );
    }
  }
  if (L === 3) {
    post(out, 'limestone', F, u - h - frame, u - h, y0, spring, 0, 0.14, frameColor);
    post(out, 'limestone', F, u + h, u + h + frame, y0, spring, 0, 0.14, frameColor);
  } else {
    panel(out, 'limestone', F, u - h - frame, u - h, y0, spring, 0.14, frameColor);
    panel(out, 'limestone', F, u + h, u + h + frame, y0, spring, 0.14, frameColor);
  }
  for (let i = 1; i < lights; i++) {
    const c = u - h + (width * i) / lights,
      top = spring + r * Math.sqrt(Math.max(0, 1 - ((c - u) / h) ** 2));
    panel(out, 'limestone', F, c - 0.08, c + 0.08, y0, top, 0.09, frameColor);
  }
  for (const t of transom ?? [])
    panel(out, 'limestone', F, u - h, u + h, t - 0.07, t + 0.07, 0.1, frameColor);
}

/** Stone balustrade on a facade between two places, standing on the cornice. */
function balustrade(out, F, u0, u1, L, y0 = EAVE + 0.25, y1 = RAIL, d = 0.1) {
  if (L === 3) fbox(out, 'limestone', F, u0, u1, y1 - 0.28, y1, d - 0.32, d, LIME, { bottom: true });
  else {
    panel(out, 'limestone', F, u0, u1, y1 - 0.28, y1, d, LIME);
    quad4(out, 'limestone', F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, d - 0.32), F.P(u0, y1, d - 0.32), LIME);
  }
  if (L < 2) return;
  const pitch = L === 3 ? 0.62 : 1.7,
    n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i < n; i++) {
    const c = u0 + ((i + 0.5) * (u1 - u0)) / n;
    if (L === 3)
      post(out, 'limestone', F, c - 0.11, c + 0.11, y0, y1 - 0.28, d - 0.28, d - 0.04, LIME_DARK);
    else panel(out, 'limestone', F, c - 0.24, c + 0.24, y0, y1 - 0.28, d - 0.1, LIME_DARK);
  }
}

const DORMER = [
  [2.8, EAVE - 0.3],
  [2.8, 24.65],
  [2.62, 24.75, 1.5, 28],
  [1.55, 28.45],
  [1.3, 28.5, 0.75, 29.5],
  [0.82, 29.6],
  [0.75, 29.6, 0, 30.5],
];
/** Scrolled dormer over one bay with its slate roof running back into the main roof. */
function dormer(out, F, u, L) {
  if (L === 0) return;
  const ring = shift(
    scroll(L === 1 ? [[2.7, EAVE], [2.7, 25.4], [1.4, 28.2], [0.8, 30.2]] : DORMER, L === 3 ? 6 : 2),
    u,
  );
  plate(out, 'stone', F, ring, -0.5, 0.06, STONE, ['limestone', LIME]);
  for (const s of [-1, 1]) {
    const a = F.P(u + s * 2.7, EAVE - 0.4, -0.4),
      b = F.P(u + s * 2.7, 24.5, -0.4),
      c = F.P(u + s * 2.7, 24.5, -4.6);
    if (s > 0) tri(out, 'stone', a, c, b, STONE);
    else tri(out, 'stone', a, b, c, STONE);
    const low0 = F.P(u + s * 3, 24.35, -0.4),
      low1 = F.P(u + s * 3, 24.35, -4.6),
      top0 = F.P(u, 28.9, -0.4),
      top1 = F.P(u, 28.9, -7.4);
    if (s > 0) quad4(out, 'slate', low0, low1, top1, top0, SLATE);
    else quad4(out, 'slate', low1, low0, top0, top1, SLATE);
  }
  if (L < 2) {
    panel(out, 'glass', F, u - 1.3, u + 1.3, 22, 23.7, 0.1, GLASS);
    return;
  }
  const G = { ...F, P: (a, y, d = 0) => F.P(a, y, d + 0.06) };
  crossWindow(out, G, u, 21.3, 23.7, 2.5, L, [0.42]);
  fbox(out, 'limestone', G, u - 2.95, u + 2.95, 24.5, 24.75, -0.2, 0.2, LIME);
  fbox(out, 'limestone', G, u - 1.65, u + 1.65, 28.35, 28.52, -0.2, 0.15, LIME);
  const eye = (r, d, slot, color) =>
    fan(
      out,
      slot,
      Array.from({ length: L === 3 ? 12 : 8 }, (_, i) => {
        const a = (i / (L === 3 ? 12 : 8)) * Math.PI * 2;
        return G.P(u + r * Math.cos(a), 26.25 + r * 1.12 * Math.sin(a), d);
      }),
      color,
    );
  eye(0.82, 0.03, 'limestone', LIME);
  eye(0.55, 0.06, 'glass', GLASS);
  for (const s of [-2.85, 2.85, 0]) {
    const [x, y, z] = G.P(u + s, s ? 24.75 : 30.4, -0.15);
    if (s) lathe(out, 'limestone', [x, z], [[y, 0.2, 0.2], [y + 0.5, 0.2, 0.2], [y + 2.2, 0, 0]], 4, LIME, { rotation: T * 2 });
    else if (L === 3) lathe(out, 'limestone', [x, z], [[y, 0.12, 0.12], [y + 0.45, 0.24, 0.24], [y + 0.8, 0, 0]], 5, LIME);
  }
}

const PITCH = 6.72;
/** One long side between a tower or apse and a corner turret. */
function wing(out, F, uAt, xs, L) {
  xs.forEach((x, i) => {
    const u = uAt(x),
      withDormer = i % 2 === 1;
    if (L > 0) {
      crossWindow(out, F, u, 8.4, 13.4, 2.95, L, [0.52, 0.78]);
      crossWindow(out, F, u, 14.3, 17.95, 2.95, L, [0.34, 0.67]);
    }
    if (withDormer) dormer(out, F, u, L);
    if (L >= 2) {
      archWindow(out, F, u, 2.6, 4.55, 4.1, L, { rise: 1.5, lights: 3, frame: 0.3, frameColor: GRANITE });
      const a = u - PITCH / 2 + 0.5,
        b = u + PITCH / 2 - 0.5;
      balustrade(out, F, a, b, L);
      if (L === 3)
        for (let k = 0; k < 6; k++) {
          const c = a + ((k + 0.5) * (b - a)) / 6;
          fbox(out, 'limestone', F, c - 0.13, c + 0.13, EAVE - 0.6, EAVE - 0.05, 0, 0.32, LIME, { bottom: true });
        }
    }
  });
  if (L < 1) return;
  const ends = xs.map(uAt),
    lo = Math.min(...ends) - PITCH / 2,
    hi = Math.max(...ends) + PITCH / 2;
  if (L === 1) {
    balustrade(out, F, lo, hi, L);
    panel(out, 'limestone', F, lo, hi, EAVE - 0.4, EAVE + 0.2, 0.12, LIME);
    panel(out, 'limestone', F, lo, hi, STRING - 0.15, STRING + 0.1, 0.06, LIME);
  } else {
    fbox(out, 'limestone', F, lo, hi, EAVE - 0.05, EAVE + 0.25, -0.1, 0.42, LIME, { bottom: true });
    course(out, 'limestone', F, lo, hi, STRING - 0.12, STRING + 0.12, 0.16, LIME);
    course(out, 'limestone', F, lo, hi, PLINTH - 0.12, PLINTH + 0.1, 0.14, LIME_DARK);
    for (const y of L === 3 ? [7.3, 10.7, 16.2, 18.6] : [])
      for (const u of ends)
        for (const s of [-1, 1])
          panel(out, 'limestone', F, u + s * 2.26 - 0.55, u + s * 2.26 + 0.55, y - 0.09, y + 0.09, 0.02, LIME_DARK);
  }
  // Wall piers between the bays: strong below the string course, slim above, with an urn on the balustrade.
  for (let i = 0; i <= xs.length; i++) {
    const c = lo + i * PITCH;
    if (i === 0 || i === xs.length) continue;
    fbox(out, 'granite', F, c - 0.62, c + 0.62, FLOOR, PLINTH, -0.1, 1, GRANITE);
    if (L === 1) {
      fbox(out, 'stone', F, c - 0.5, c + 0.5, PLINTH, STRING - 0.4, -0.1, 0.85, STONE);
      continue;
    }
    fbox(out, 'stone', F, c - 0.5, c + 0.5, PLINTH, STRING - 0.35, -0.1, 0.85, STONE);
    if (L === 3) fbox(out, 'limestone', F, c - 0.58, c + 0.58, STRING - 0.4, STRING - 0.1, -0.1, 0.95, LIME);
    post(out, 'stone', F, c - 0.42, c + 0.42, STRING - 0.1, EAVE - 0.4, 0, 0.4, STONE);
    course(out, 'limestone', F, c - 0.52, c + 0.52, EAVE - 0.4, EAVE + 0.25, 0.62, LIME);
    fbox(out, 'limestone', F, c - 0.42, c + 0.42, EAVE + 0.25, RAIL + 0.15, -0.35, 0.3, LIME);
    if (L === 3) {
      const [x, , z] = F.P(c, 0, -0.02);
      lathe(out, 'limestone', [x, z], [[RAIL + 0.15, 0.12, 0.12], [RAIL + 0.55, 0.3, 0.3], [RAIL + 0.9, 0.16, 0.16], [RAIL + 1.05, 0, 0]], 6, LIME_DARK);
    }
  }
}

const sideBays = [1, 2, 3, 4, 5, 6, 7].map((i) => 9.05 + PITCH * i);

function hall(out, L) {
  const long = [
    facade([X0, FRONT], [1, 0]),
    facade([X1, BACK], [-1, 0]),
  ];
  const length = X1 - X0;
  for (const F of long) {
    panel(out, 'granite', F, 0, length, FLOOR, PLINTH, 0, GRANITE);
    panel(out, 'stone', F, 0, length, PLINTH, EAVE + 0.2, 0, STONE);
  }
  const ends = [facade([X1, FRONT], [0, -1]), facade([X0, BACK], [0, 1])];
  for (const [i, F] of ends.entries()) {
    const c = i === 0 ? FRONT - RIDGE_Z : RIDGE_Z - BACK;
    panel(out, 'granite', F, 0, FRONT - BACK, FLOOR, PLINTH, 0, GRANITE);
    panel(out, 'stone', F, 0, FRONT - BACK, PLINTH, 24.3, 0, STONE_DARK);
    const gable =
      L === 0
        ? [[12, 24.2], [8.6, 30.6], [4.8, 35], [2.4, 40]]
        : L === 1
          ? [[12.2, 24.2], [10.6, 28], [8.7, 29.3], [8.7, 31], [5, 34.8], [2.6, 38.4], [1.6, 40.2]]
          : [[12.3, 24.2], [12.3, 24.35, 8.7, 29.2], [8.7, 31], [7.6, 31.05, 4.9, 34.4], [4.9, 34.9], [4.4, 35, 2.7, 37.9], [2.7, 38.3], [2.45, 38.35, 0, 40.7]];
    plate(out, 'stone', F, shift(scroll(gable, L === 3 ? 7 : 3), c), -1, 0, STONE_DARK, ['limestone', LIME]);
    if (L === 0) continue;
    for (const [w, y] of [[12.4, 24.2], [8.8, 30.9], [5, 34.75], [2.8, 38.2]])
      fbox(out, 'limestone', F, c - w, c + w, y - 0.12, y + 0.12, -0.2, 0.16, LIME);
    if (L >= 2) {
      for (const y of [19.6, 22, 27, 28.95, 32.6, 36.4])
        panel(out, 'limestone', F, c - (y > 34 ? 2.8 : y > 31 ? 5.6 : y > 25 ? 8.4 : 11), c + (y > 34 ? 2.8 : y > 31 ? 5.6 : y > 25 ? 8.4 : 11), y - 0.08, y + 0.08, 0.03, LIME_DARK);
      for (const s of [-1, 1]) {
        for (const [w, y0, y1] of [[8.1, 18, 30.8], [4.55, 30.9, 34.6]])
          fbox(out, 'limestone', F, c + s * w - 0.4, c + s * w + 0.4, y0, y1, 0, 0.14, LIME_DARK);
        for (const [w, y, h] of [[8.45, 31, 3], [5, 34.9, 1.2]]) {
          const [x, , z] = F.P(c + s * w, 0, -0.4);
          lathe(out, 'limestone', [x, z], [[y, 0.34, 0.34], [y + h * 0.3, 0.34, 0.34], [y + h, 0, 0]], 4, LIME, { rotation: 2 * T });
        }
        const n = L === 3 ? 14 : 8;
        fan(
          out,
          'limestone',
          Array.from({ length: n }, (_, k) => F.P(c + s * 2.35 + 0.85 * Math.cos((k / n) * 2 * Math.PI), 32.75 + 0.85 * Math.sin((k / n) * 2 * Math.PI), 0.08)),
          LIME,
        );
      }
    }
    // Bronze figure on the gable.
    const [x, , z] = F.P(c, 0, -0.5);
    lathe(out, 'copper', [x, z], [[40.6, 0.5, 0.5], [41, 0.42, 0.42], [42.3, 0.5, 0.5], [43, 0.2, 0.2], [43.6, 0.12, 0.12]], L === 3 ? 6 : 4, GREEN);
  }
  if (L >= 2) lettering(out, ends[0], FRONT - RIDGE_Z);
  const side = (sign) => facade(sign > 0 ? [0, FRONT] : [0, BACK], sign > 0 ? [1, 0] : [-1, 0]);
  for (const sign of [1, -1]) {
    const F = side(sign);
    for (const s of [-1, 1]) wing(out, F, (x) => x * sign, sideBays.map((b) => CX + s * b), L);
  }
}

const GLYPH = {
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  O: [[0.3, 0, 0, 0.5], [0, 0.5, 0.3, 1], [0.3, 1, 0.7, 1], [0.7, 1, 1, 0.5], [1, 0.5, 0.7, 0], [0.7, 0, 0.3, 0]],
  R: [[0, 0, 0, 1], [0, 1, 0.8, 0.9], [0.8, 0.9, 0.8, 0.6], [0.8, 0.6, 0, 0.5], [0.4, 0.5, 1, 0]],
  D: [[0, 0, 0, 1], [0, 1, 0.7, 0.9], [0.7, 0.9, 1, 0.5], [1, 0.5, 0.7, 0.1], [0.7, 0.1, 0, 0]],
  I: [[0.5, 0, 0.5, 1]],
  S: [[0.9, 0.9, 0.2, 0.95], [0.2, 0.95, 0.1, 0.6], [0.1, 0.6, 0.9, 0.4], [0.9, 0.4, 0.8, 0.05], [0.8, 0.05, 0.1, 0.1]],
  K: [[0, 0, 0, 1], [0, 0.45, 0.9, 1], [0.3, 0.6, 1, 0]],
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]],
  M: [[0, 0, 0.1, 1], [0.1, 1, 0.5, 0.2], [0.5, 0.2, 0.9, 1], [0.9, 1, 1, 0]],
  U: [[0, 1, 0.05, 0.25], [0.05, 0.25, 0.5, 0], [0.5, 0, 0.95, 0.25], [0.95, 0.25, 1, 1]],
  E: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0, 0.5, 0.65, 0.5], [0, 0, 0.8, 0]],
  T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]],
};
/** Gilt letters across the north-eastern gable. */
function lettering(out, F, c) {
  const text = 'NORDISKA MUSEET',
    wide = 0.62,
    step = 0.9,
    high = 1.15,
    y0 = 27.45,
    w = 0.075;
  [...text].forEach((ch, i) => {
    const u = c - (text.length * step) / 2 + i * step + 0.14;
    for (const [a, b, p, q] of GLYPH[ch] ?? []) {
      const s = [u + a * wide, y0 + b * high],
        e = [u + p * wide, y0 + q * high],
        l = Math.hypot(e[0] - s[0], e[1] - s[1]),
        n = [(-(e[1] - s[1]) / l) * w, ((e[0] - s[0]) / l) * w];
      quad4(out, 'copper', F.P(s[0] - n[0], s[1] - n[1], 0.12), F.P(e[0] - n[0], e[1] - n[1], 0.12), F.P(e[0] + n[0], e[1] + n[1], 0.12), F.P(s[0] + n[0], s[1] + n[1], 0.12), GOLD);
    }
  });
}

function roofs(out, L) {
  const a = X0 + 0.4,
    b = X1 - 0.4;
  for (const s of [1, -1]) {
    const z = (d) => RIDGE_Z + s * d,
      strip = (d0, y0, d1, y1, slot, color, x0 = a, x1 = b, up = 0) => {
        const p = [[x0, y0 + up, z(d0)], [x1, y0 + up, z(d0)], [x1, y1 + up, z(d1)], [x0, y1 + up, z(d1)]];
        if (s > 0) quad4(out, slot, ...p, color);
        else quad4(out, slot, p[1], p[0], p[3], p[2], color);
      };
    if (L === 0) {
      strip(HALF, EAVE, STEP_IN, STEP, 'slate', SLATE);
      strip(STEP_IN, STEP, 0, RIDGE, 'slate', SLATE);
      continue;
    }
    // Gutter between the foot of the roof and the wall, then the lower slope.
    strip(HALF + 0.65, EAVE + 0.2, HALF + 0.1, EAVE + 0.15, 'slate', SLATE);
    strip(HALF + 0.1, EAVE + 0.15, STEP_IN, STEP, 'slate', SLATE);
    strip(STEP_IN, STEP, STEP_IN, STEP + 0.75, 'copper', GREEN_DARK);
    strip(STEP_IN + 0.35, STEP + 0.55, 0, RIDGE, 'slate', SLATE_PALE);
    const at = (d) => STEP + 0.55 + ((STEP_IN + 0.35 - d) / (STEP_IN + 0.35)) * (RIDGE - STEP - 0.55);
    for (const [x0, x1] of [[CX - 56, CX - 13], [CX + 13, CX + 56]]) {
      strip(4.9, at(4.9), 0.35, at(0.35), 'glass', GLASS_ROOF, x0, x1, 0.12);
      if (L < 2) continue;
      for (const d of [4.95, 3.45, 1.95, 0.4]) strip(d + 0.11, at(d + 0.11), d - 0.11, at(d - 0.11), 'limestone', BAR, x0, x1, 0.18);
      const n = L === 3 ? 20 : 6;
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        strip(5, at(5), 0.35, at(0.35), 'limestone', BAR, x - 0.09, x + 0.09, 0.17);
      }
    }
  }
  if (L > 0) abox(out, 'copper', [a, RIDGE - 0.12, RIDGE_Z - 0.22], [b, RIDGE + 0.1, RIDGE_Z + 0.22], GREEN_DARK);
  // Cross roofs behind the entrance front and over the staircase apse.
  gableRoof(out, 'slate', [CX, FRONT - 0.2], [CX, RIDGE_Z], 26, 21.5, 37.4, SLATE, { overhang: 0.02 });
  gableRoof(out, 'slate', [CX, 19.7], [CX, FRONT - 0.6], 10.9, 28, 37.4, SLATE, { overhang: 0.02 });
  gableRoof(out, 'slate', [CX, -19.5], [CX, RIDGE_Z], 17, 26.4, 35.2, SLATE, { overhang: 0.02 });
}

function cornerTurrets(out, L) {
  for (const [x, z, green] of turrets) {
    const c = [x, z],
      tone = green ? GREEN : BROWN,
      n = L === 0 ? 6 : 8,
      turn = { rotation: T };
    if (L === 0) {
      lathe(out, 'stone', c, [[FLOOR, 4.4, 4.4], [24.5, 4.4, 4.4]], n, STONE, { ...turn, capTop: false });
      lathe(out, 'copper', c, [[24.5, 4.7, 4.7], [28.6, 2.3, 2.3], [38.7, 0, 0]], n, tone, turn);
      continue;
    }
    lathe(out, 'granite', c, [[FLOOR, 4.6, 4.6], [PLINTH, 4.55, 4.55]], n, GRANITE, turn);
    lathe(out, 'stone', c, [[PLINTH, 4.42, 4.42], [24.4, 4.42, 4.42]], n, STONE, { ...turn, capTop: false });
    for (const [y, h] of L === 1 ? [[24.1, 0.5]] : L === 2 ? [[19.4, 0.4], [24, 0.5]] : [[STRING - 0.12, 0.25], [19.4, 0.4], [24, 0.5]])
      lathe(out, 'limestone', c, [[y, 4.42, 4.42], [y, 4.66, 4.66], [y + h, 4.7, 4.7], [y + h, 4.4, 4.4]], n, LIME, { ...turn, capTop: false });
    lathe(
      out,
      'copper',
      c,
      L <= 2
        ? [[24.5, 4.95, 4.95], [25.4, 4.3, 4.3], [27.2, 3.45, 3.45], [28.8, 1.85, 1.85]]
        : [[24.45, 4.95, 4.95], [24.6, 4.95, 4.95], [25.4, 4.3, 4.3], [27, 3.6, 3.6], [28.3, 2.6, 2.6], [28.7, 1.9, 1.9]],
      n,
      tone,
      turn,
    );
    if (L <= 2) lathe(out, 'copper', c, [[28.7, 1.3, 1.3], [31, 1.2, 1.2]], n, IRON, { ...turn, capTop: false });
    else {
      lathe(out, 'copper', c, [[28.6, 0.7, 0.7], [31, 0.7, 0.7]], 6, IRON, { capTop: false });
      for (let i = 0; i < 8; i++) {
        const a = T + (i * Math.PI) / 4;
        beam(out, 'copper', [x + 1.85 * Math.cos(a), 28.6, z + 1.85 * Math.sin(a)], [x + 1.45 * Math.cos(a), 31.1, z + 1.45 * Math.sin(a)], 0.22, 0.22, tone);
      }
    }
    lathe(
      out,
      'copper',
      c,
      L === 1
        ? [[30.9, 2.4, 2.4], [32.3, 1.95, 1.95], [34, 0.95, 0.95], [38.7, 0.08, 0.08]]
        : [[30.9, 1.4, 1.4], [30.95, 2.45, 2.45], [31.25, 2.3, 2.3], [31.6, 1.75, 1.75], [32.2, 2.05, 2.05], [32.9, 1.95, 1.95], [33.8, 1.25, 1.25], [34.3, 0.95, 0.95], [38.7, 0.08, 0.08]],
      n,
      tone,
      turn,
    );
    if (L >= 2) {
      beam(out, 'copper', [x, 38.5, z], [x, 41.2, z], 0.09, 0.09, IRON);
      lathe(out, 'copper', c, [[39.5, 0, 0], [39.8, 0.3, 0.3], [40.1, 0, 0]], 6, GOLD);
      const ring = Array.from({ length: 8 }, (_, i) => [x + 4.42 * Math.cos(T - (i * Math.PI) / 4), z + 4.42 * Math.sin(T - (i * Math.PI) / 4)]);
      for (let i = 0; i < 8; i++) {
        const F = wallFace(ring[i], ring[(i + 1) % 8]),
          m = F.length / 2;
        // The faces that turn into the hall carry no openings.
        const [fx, fz] = F.normal;
        if (fx * Math.sign(x) < -0.5 || (Math.abs(fz) > 0.9 && fz * Math.sign(z) < 0)) continue;
        for (const s of [-0.62, 0.62]) archWindow(out, F, m + s, 20.4, 23.3, 0.95, L, { frame: 0.13 });
        if (Math.abs(fx) > 0.9 || Math.abs(fz) > 0.9) {
          crossWindow(out, F, m, 14.6, 17.6, 1.1, L, [0.6], 2);
          archWindow(out, F, m, 8.6, 11.6, 1, L, { frame: 0.15 });
        }
      }
    }
  }
}

/** Two-storey end pavilions with a steep slate roof, chimneys and a copper lantern. */
function endPavilions(out, L) {
  const pavilions = [
    [[[65.4, 5.53], [73.63, 5.28], [77.67, 1.12], [77.44, -7.5], [73.49, -11.6], [65.08, -11.42]], [70.2, -3.1], 1],
    [[[-63.86, -11.84], [-72.4, -11.74], [-76.21, -7.97], [-76.21, 1.04], [-72.18, 5.01], [-63.85, 4.96]], [-69.2, -3.35], -1],
  ];
  for (const [ring, c, sign] of pavilions) {
    const r = outwardRing(ring),
      apex = L === 0 ? 0 : 0.16;
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        F = wallFace(a, b);
      if (F.normal[0] * sign < -0.7) {
        // No wall toward the hall: the roof runs on as a short ridge into the end gable.
        const y = L === 0 ? 22.4 : 21.8,
          O = (p) => [c[0] + (p[0] - c[0]) * 1.05, 13.9, c[1] + (p[1] - c[1]) * 1.05],
          T0 = (p) => [c[0] + (p[0] - c[0]) * apex, y, c[1] + (p[1] - c[1]) * apex],
          W = [sign > 0 ? X1 : X0, y, c[1]];
        tri(out, 'slate', O(b), T0(b), W, SLATE);
        tri(out, 'slate', O(a), W, T0(a), SLATE);
        if (L > 0) tri(out, 'slate', T0(b), T0(a), W, SLATE);
        continue;
      }
      panel(out, 'granite', F, 0, F.length, FLOOR, PLINTH, 0, GRANITE);
      panel(out, 'stone', F, 0, F.length, PLINTH, 14, 0, STONE);
      const o = 1.05,
        A = [c[0] + (a[0] - c[0]) * o, c[1] + (a[1] - c[1]) * o],
        B = [c[0] + (b[0] - c[0]) * o, c[1] + (b[1] - c[1]) * o],
        P = (p) => [c[0] + (p[0] - c[0]) * apex, 21.8, c[1] + (p[1] - c[1]) * apex];
      if (L === 0) tri(out, 'slate', [A[0], 13.9, A[1]], [B[0], 13.9, B[1]], [c[0], 22.4, c[1]], SLATE);
      else quad4(out, 'slate', [A[0], 13.9, A[1]], [B[0], 13.9, B[1]], P(b), P(a), SLATE);
      if (L === 0) continue;
      const n = F.length > 7.9 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const u = (F.length * (k + 0.5)) / n;
        crossWindow(out, F, u, 8, 11.4, 1.9, L, [0.6], 2);
        if (L >= 2) archWindow(out, F, u, 2.8, 4.7, 2.2, L, { rise: 0.9, lights: 2, frame: 0.25, frameColor: GRANITE });
      }
      if (L < 2) continue;
      course(out, 'limestone', F, 0, F.length, PLINTH - 0.12, PLINTH + 0.1, 0.14, LIME_DARK);
      course(out, 'limestone', F, 0, F.length, 13.5, 14.05, 0.3, LIME);
      if (F.length > 7.9 && Math.abs(F.normal[1]) > 0.9 || Math.abs(F.normal[0]) > 0.9) {
        // Small scrolled dormer in the middle of the three long sides.
        const u = F.length / 2,
          g = scroll([[1.9, 13.6], [1.9, 15.7], [1.7, 15.8, 0.75, 17.4], [0.72, 17.5, 0, 18.3]], L === 3 ? 5 : 2);
        plate(out, 'stone', F, shift(g, u), -0.4, 0.05, STONE, ['limestone', LIME]);
        for (const s of [-1, 1]) {
          const p = [F.P(u + s * 1.9, 13.9, -0.3), F.P(u + s * 1.9, 15.6, -0.3), F.P(u + s * 1.9, 15.6, -1.9)];
          tri(out, 'stone', ...(s > 0 ? [p[0], p[2], p[1]] : p), STONE);
          const q = [F.P(u + s * 1.9, 15.6, -0.3), F.P(u + s * 1.9, 15.6, -1.9), F.P(u, 17.4, -3.6), F.P(u, 17.4, -0.3)];
          quad4(out, 'slate', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), SLATE);
        }
        panel(out, 'glass', F, u - 0.8, u + 0.8, 14.2, 15.5, 0.08, GLASS);
      }
    }
    if (L === 0) continue;
    lathe(out, 'copper', c, [[21.4, 1.75, 1.75], [22, 1.35, 1.35], [22.5, 1.2, 1.2], [23.4, 1.2, 1.2], [23.45, 1.7, 1.7], [24.8, 0.95, 0.95], [28.6, 0.06, 0.06]], L === 1 ? 5 : 8, GREEN_DARK, { rotation: T });
    if (L < 2) continue;
    beam(out, 'copper', [c[0], 28.4, c[1]], [c[0], 30, c[1]], 0.07, 0.07, IRON);
    for (const s of [-1, 1]) {
      abox(out, 'stone', [c[0] - 0.7, 15, c[1] + s * 4.7 - 0.55], [c[0] + 0.7, 21.4, c[1] + s * 4.7 + 0.55], STONE_DARK);
      abox(out, 'limestone', [c[0] - 0.85, 21.4, c[1] + s * 4.7 - 0.7], [c[0] + 0.85, 21.8, c[1] + s * 4.7 + 0.7], LIME);
    }
  }
}

/** Polygonal staircase apse in the middle of the rear front. */
function apse(out, L) {
  const ring = [[13.36, -19.94], [10.74, -24.49], [7.28, -27.93], [3.09, -29.52], [-1.69, -29.5], [-5.62, -27.93], [-8.99, -24.61], [-12.29, -20.19]];
  const c = [0.6, -17.5];
  const inset = (k) => ring.map(([x, z]) => [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k]);
  const upper = inset(0.92);
  const crown = inset(0.38);
  // The roof of the apse runs on into the slope of the hall on both sides, over a short side wall.
  for (const [i, s] of [[0, 1], [ring.length - 1, -1]]) {
    const [[ux, uz], [vx, vz]] = [upper[i], crown[i]],
      roof = [[ux, 26.8, uz], [ux, 26.8, -14], [vx, 31.4, -10.8], [vx, 31.4, vz]],
      side = [[ux, EAVE, uz], [ux, 26.8, uz], [ux, 26.8, -14]];
    quad4(out, 'slate', ...(s > 0 ? roof.toReversed() : roof), SLATE);
    tri(out, 'stone', ...(s > 0 ? side : side.toReversed()), STONE);
  }
  for (let i = 0; i + 1 < ring.length; i++) {
    const F = wallFace(ring[i], ring[i + 1]),
      G = wallFace(upper[i], upper[i + 1]),
      m = F.length / 2,
      mid = i === 3;
    panel(out, 'granite', F, 0, F.length, FLOOR, PLINTH, 0, GRANITE);
    panel(out, 'stone', F, 0, F.length, PLINTH, EAVE + 0.2, 0, STONE);
    panel(out, 'stone', G, 0, G.length, EAVE, 26.9, 0, STONE);
    const top = (p, y) => [p[0], y, p[1]];
    quad4(out, 'limestone', top(ring[i], EAVE + 0.2), top(ring[i + 1], EAVE + 0.2), top(upper[i + 1], EAVE + 0.2), top(upper[i], EAVE + 0.2), LIME_DARK);
    quad4(out, 'slate', top(upper[i], 26.8), top(upper[i + 1], 26.8), top(crown[i + 1], 31.4), top(crown[i], 31.4), SLATE);
    tri(out, L === 0 ? 'slate' : 'glass', top(crown[i], 31.4), top(crown[i + 1], 31.4), [CX, 34.8, -18.6], L === 0 ? SLATE : GLASS_ROOF);
    if (L === 0) continue;
    if (L >= 2) beam(out, 'limestone', top(crown[i], 31.5), [CX, 34.9, -18.6], 0.12, 0.12, BAR);
    balustrade(out, F, 0.3, F.length - 0.3, L);
    if (L === 1) {
      panel(out, 'limestone', F, 0, F.length, EAVE - 0.4, EAVE + 0.2, 0.1, LIME);
      panel(out, 'glass', G, G.length / 2 - 1.4, G.length / 2 + 1.4, 22.4, 24.8, 0.05, GLASS);
      if (i > 0 && i < 6) panel(out, 'glass', F, m - 1.1, m + 1.1, 9, 11.4, 0.05, GLASS);
      continue;
    }
    fbox(out, 'limestone', F, 0, F.length, EAVE - 0.05, EAVE + 0.25, -0.1, 0.42, LIME, { bottom: true });
    course(out, 'limestone', F, 0, F.length, STRING - 0.12, STRING + 0.12, 0.16, LIME);
    course(out, 'limestone', F, 0, F.length, PLINTH - 0.12, PLINTH + 0.1, 0.14, LIME_DARK);
    fbox(out, 'limestone', G, 0, G.length, 26, 26.95, -0.1, 0.3, LIME, { bottom: true });
    if (i === 0 || i === 6) {
      archWindow(out, F, m, 6.9, 11, 0.9, L, { frame: 0.18 });
      archWindow(out, G, G.length / 2, 22.2, 24.9, 0.95, L, { frame: 0.15 });
      continue;
    }
    for (const s of mid ? [-1.35, 0, 1.35] : [-0.8, 0.8]) archWindow(out, G, G.length / 2 + s, 22.2, 24.9, 0.95, L, { frame: 0.15 });
    if (mid || i === 1 || i === 5) {
      archWindow(out, F, m, 2, 4.9, 3.4, L, { rise: 1.5, lights: 3, frame: 0.35, frameColor: GRANITE });
      for (const s of [-0.85, 0.85]) archWindow(out, F, m + s, 8.4, 11.2, 1.05, L, { frame: 0.16 });
      fbox(out, 'limestone', F, m - 2, m + 2, 11.9, 12.15, 0, 1.1, LIME, { bottom: true });
      fbox(out, 'copper', F, m - 2, m + 2, 12.15, 13, 1.02, 1.08, IRON);
      archWindow(out, F, m, 12.2, 15, 1.2, L, { slot: 'timber', color: OAK, rise: 0.25, frame: 0.18 });
      plate(out, 'limestone', F, shift([[1.4, 15.7], [1.1, 16.4], [0, 16.8], [-1.1, 16.4], [-1.4, 15.7]], m), 0, 0.18, LIME);
    }
  }
  if (L < 1) return;
  for (let i = 1; i < ring.length - 1; i++) {
    const [x, z] = ring[i],
      a = Math.atan2(z - c[1], x - c[0]),
      F = facade([x, z], [-Math.sin(a), Math.cos(a)]);
    const N = F.normal[0] * (x - c[0]) + F.normal[1] * (z - c[1]) > 0 ? F : facade([x, z], [Math.sin(a), -Math.cos(a)]);
    fbox(out, 'granite', N, -0.75, 0.75, FLOOR, PLINTH, -0.6, 0.9, GRANITE);
    fbox(out, 'stone', N, -0.6, 0.6, PLINTH, STRING - 0.2, -0.6, 0.75, STONE);
    fbox(out, 'stone', N, -0.5, 0.5, STRING - 0.2, EAVE - 0.2, -0.6, 0.45, STONE);
    if (L >= 2) {
      fbox(out, 'limestone', N, -0.6, 0.6, EAVE - 0.3, EAVE + 0.3, -0.6, 0.65, LIME, { bottom: true });
      fbox(out, 'limestone', N, -0.4, 0.4, EAVE + 0.3, 23.4, -0.7, 0.2, LIME);
    }
    if (![1, 3, 4, 6].includes(i)) continue;
    // Limestone aedicules over the corners of the upper storey.
    const [ux, uz] = upper[i],
      A = facade([ux, uz], N.along);
    fbox(out, 'limestone', A, -0.95, 0.95, 21, 27.6, -0.4, 0.35, LIME);
    fbox(out, 'limestone', A, -0.85, 0.85, 27.6, 30, -1.2, 0.2, LIME);
    if (L >= 2) plate(out, 'limestone', A, [[1.05, 29.9], [0.75, 30.7], [0, 31.05], [-0.75, 30.7], [-1.05, 29.9]], -1.25, 0.28, LIME);
    if (L >= 2) panel(out, 'glass', A, -0.35, 0.35, 28, 29.6, 0.24, GLASS);
    const [fx, , fz] = A.P(0, 0, -0.5);
    lathe(out, 'limestone', [fx, fz], [[30.9, 0.42, 0.42], [32, 0.4, 0.4], [32.6, 0.32, 0.32], [33.2, 0, 0]], L === 3 ? 7 : 4, LIME_DARK);
  }
}

/** The two square entrance towers with their open loggias and copper cupolas, and the gable between. */
function entranceFront(out, L) {
  const pair = [
    [[-12.6, STAIR[0]], BROWN, -1],
    [[STAIR[1], 13.74], GREEN_DARK, 1],
  ];
  const TOP = 28.3;
  for (const [[x0, x1], tone, side] of pair) {
    const k = L === 0 ? 0 : 1.15;
    // The outer front corner is cut off.
    const ring =
      side < 0
        ? [[x0, FRONT - 1], [x0, PORCH - k], [x0 + k, PORCH], [x1, PORCH], [x1, FRONT - 1]]
        : [[x0, FRONT - 1], [x0, PORCH], [x1 - k, PORCH], [x1, PORCH - k], [x1, FRONT - 1]];
    const r = outwardRing(L === 0 ? ring.filter((p, i) => i === 0 || Math.hypot(p[0] - ring[i - 1][0], p[1] - ring[i - 1][1]) > 0.01) : ring);
    const cx = (x0 + x1) / 2,
      cz = (FRONT + PORCH) / 2;
    for (let i = 0; i < r.length; i++) {
      const F = wallFace(r[i], r[(i + 1) % r.length]);
      if (F.normal[1] < -0.9) {
        panel(out, 'stone', F, 0, F.length, 19, TOP, 0, STONE);
        continue;
      }
      panel(out, 'granite', F, 0, F.length, FLOOR, PLINTH, 0, GRANITE);
      const open = L >= 2 && F.length > 5;
      if (!open) panel(out, 'stone', F, 0, F.length, PLINTH, TOP, 0, STONE);
      else {
        // Loggia: two round arches a side, open through the tower.
        panel(out, 'stone', F, 0, F.length, PLINTH, 22.7, 0, STONE);
        const inner = side * F.normal[0] < -0.9,
          m = inner ? F.length / 2 : F.length / 2,
          half = 2.55;
        panel(out, 'stone', F, 0, m - half, 22.7, TOP, 0, STONE);
        panel(out, 'stone', F, m + half, F.length, 22.7, TOP, 0, STONE);
        panel(out, 'stone', F, m - half, m + half, 26.7, TOP, 0, STONE);
        for (const u of [m - half, m, m + half]) fbox(out, 'limestone', F, u - 0.28, u + 0.28, 22.7, 26.75, -0.45, 0.18, LIME_DARK);
        for (const s of [-1, 1]) {
          const u = m + (s * half) / 2,
            w = half / 2 - 0.28,
            n = L === 3 ? 8 : 4;
          for (let j = 0; j < n; j++) {
            const p = (t) => [u + w * Math.cos((t / n) * Math.PI), 25.55 + w * Math.sin((t / n) * Math.PI)];
            const a = p(j),
              b = p(j + 1);
            quad4(out, 'limestone', F.P(a[0], a[1], 0.02), F.P(a[0], 26.75, 0.02), F.P(b[0], 26.75, 0.02), F.P(b[0], b[1], 0.02), LIME);
            quad4(out, 'limestone', F.P(b[0], b[1], 0.02), F.P(b[0], b[1], -0.45), F.P(a[0], a[1], -0.45), F.P(a[0], a[1], 0.02), LIME_DARK);
          }
          balustrade(out, F, u - w, u + w, L, 22.8, 24, 0);
        }
        archPair(out, F, m, L);
      }
      if (L === 0) continue;
      if (L === 1) {
        for (const y of [STRING, 22]) panel(out, 'limestone', F, 0, F.length, y - 0.15, y + 0.15, 0.06, LIME);
        if (F.length > 5) for (const s of [-1.3, 1.3]) panel(out, 'glass', F, F.length / 2 + s - 0.95, F.length / 2 + s + 0.95, 23.2, 26.4, 0.06, GLASS);
        fbox(out, 'limestone', F, 0, F.length, 27.6, TOP + 0.2, 0, 0.45, LIME, { bottom: true });
        continue;
      }
      for (const y of L === 3 ? [PLINTH, 8.4, STRING, 19, 21.95] : [PLINTH, STRING, 21.95]) course(out, 'limestone', F, -0.02, F.length + 0.02, y - 0.12, y + 0.14, 0.17, LIME);
      for (const y of [10.2, 12, 15.8, 17.4]) if (L === 3) panel(out, 'limestone', F, 0, F.length, y - 0.08, y + 0.08, 0.03, LIME_DARK);
      fbox(out, 'limestone', F, -0.05, F.length + 0.05, 27.5, 27.9, 0, 0.3, LIME, { bottom: true });
      fbox(out, 'limestone', F, -0.15, F.length + 0.15, 27.9, TOP + 0.05, 0, 0.75, LIME, { bottom: true });
    }
    const corners = r.map(([x, z]) => [cx + (x - cx) * 1.08, cz + 0.5 + (z - cz - 0.5) * 1.08]);
    const cap = (y, up) => fan(out, up ? 'copper' : 'stone', (up ? corners : r.slice().reverse()).map(([x, z]) => [x, y, z]), up ? GREEN_DARK : STONE_DARK);
    cap(TOP + (L === 0 ? 0 : 0.06), true);
    if (L >= 2) {
      fan(out, 'granite', r.map(([x, z]) => [x, 22.75, z]), GRANITE);
      cap(27.4, false);
      // Copper parapet with gilt candelabra at the corners.
      for (let i = 0; i < corners.length; i++) {
        const F = wallFace(corners[i], corners[(i + 1) % corners.length]);
        fbox(out, 'copper', F, 0, F.length, 29.6, 29.8, -0.2, 0, tone, { bottom: true });
        const n = Math.max(1, Math.round(F.length / (L === 3 ? 0.7 : 3)));
        for (let j = 0; j <= n; j++) fbox(out, 'copper', F, (F.length * j) / n - 0.08, (F.length * j) / n + 0.08, TOP, 29.6, -0.18, -0.02, tone);
        const [x, z] = corners[i];
        if (L === 3) lathe(out, 'copper', [x, z], [[TOP, 0.24, 0.24], [30, 0.2, 0.2], [30.5, 0.26, 0.26], [31.6, 0, 0]], 5, GOLD);
      }
    }
    const c = [cx, cz + 0.2],
      n = L === 0 ? 5 : 8,
      turn = { rotation: T };
    if (L === 0) {
      lathe(out, 'copper', c, [[TOP, 3.4, 3.4], [34.4, 3.9, 3.9], [36.6, 1.8, 1.8], [48.9, 0, 0]], n, tone, turn);
      continue;
    }
    lathe(out, 'copper', c, [[TOP, 3.35, 3.35], [33.4, 3.25, 3.25]], n, tone, { ...turn, capTop: false });
    lathe(
      out,
      'copper',
      c,
      L === 1
        ? [[33.4, 4.2, 4.2], [34.8, 4, 4], [36.4, 2.3, 2.3]]
        : [[33.3, 3.25, 3.25], [33.35, 4.25, 4.25], [33.65, 4.2, 4.2], [33.7, 3.85, 3.85], [34.5, 4.05, 4.05], [35.5, 3.6, 3.6], [36.2, 2.7, 2.7], [36.6, 1.9, 1.9]],
      n,
      tone,
      turn,
    );
    lathe(out, 'copper', c, [[36.4, 1.5, 1.5], [40.8, 1.4, 1.4]], n, L === 1 ? tone : IRON, { ...turn, capTop: false });
    lathe(
      out,
      'copper',
      c,
      L === 1
        ? [[40.8, 1.9, 1.9], [42.4, 1.7, 1.7], [44, 0.8, 0.8], [48.9, 0.08, 0.08]]
        : [[40.75, 1.4, 1.4], [40.8, 1.95, 1.95], [41.1, 1.85, 1.85], [41.6, 1.75, 1.75], [42.4, 1.75, 1.75], [43.2, 1.2, 1.2], [43.5, 0.7, 0.7], [44.2, 0.9, 0.9], [45, 0.62, 0.62], [46.2, 0.36, 0.36], [48.9, 0.08, 0.08]],
      n,
      tone,
      turn,
    );
    if (L < 2) continue;
    beam(out, 'copper', [c[0], 48.7, c[1]], [c[0], 52.2, c[1]], 0.08, 0.08, IRON);
    lathe(out, 'copper', c, [[50.2, 0, 0], [50.5, 0.26, 0.26], [50.8, 0, 0]], 6, GOLD);
    for (let i = 0; i < 8; i++) {
      const a = T + (i * Math.PI) / 4,
        at = (rr, y) => [c[0] + rr * Math.cos(a), y, c[1] + rr * Math.sin(a)];
      beam(out, 'copper', at(3.45, TOP + 1), at(3.45, 33.3), 0.3, 0.3, tone);
      if (L === 3) lathe(out, 'copper', [at(3.8, 0)[0], at(3.8, 0)[2]], [[31.8, 0, 0], [32.3, 0.24, 0.24], [33.1, 0, 0]], 4, GOLD);
      if (L < 3) continue;
      beam(out, 'copper', at(1.62, 36.6), at(1.52, 40.8), 0.24, 0.24, tone);
      beam(out, 'copper', at(2.5, 36.5), at(1.6, 38.6), 0.16, 0.16, GREEN);
    }
  }
  // Recessed middle bay with the great window, the portal and the scrolled gable.
  const F = facade([STAIR[0], 20], [1, 0]),
    w = STAIR[1] - STAIR[0],
    m = w / 2;
  panel(out, 'granite', F, 0, w, FLOOR, DOOR + 0.02, 0, GRANITE);
  panel(out, 'stone', F, 0, w, DOOR, 28.3, 0, STONE);
  const gable =
    L <= 1
      ? [[5.4, 28.2], [4.9, 31.5], [2.9, 33.4], [1.9, 37.2]]
      : [[5.4, 28.2], [5.4, 28.9], [5.1, 29, 3.4, 32.9], [3.45, 33.4], [3.1, 33.5, 1.9, 35.6], [1.95, 35.9], [1.8, 36, 0, 38]];
  plate(out, 'stone', F, shift(scroll(gable, L === 3 ? 6 : 3), m), -0.7, 0, STONE, ['limestone', LIME]);
  archWindow(out, F, m, 16.9, 25, 4.7, L, { lights: 4, transom: [21.4, 22.6], frame: 0.45 });
  archWindow(out, F, m, DOOR, 10, 2.9, L, { slot: 'timber', color: OAK, frame: 0.4, lights: 2 });
  if (L === 0) return;
  fbox(out, 'limestone', F, 0, w, 28.05, 28.45, 0, 0.4, LIME, { bottom: true });
  if (L === 1) return;
  fbox(out, 'limestone', F, m - 2.6, m + 2.6, STRING + 0.4, 16.4, 0, 0.22, LIME_DARK);
  for (const y of [STRING, 15.9 + 0.7, 33.2, 35.75]) fbox(out, 'limestone', F, y > 30 ? m - (y > 35 ? 2.05 : 3.55) : 0, y > 30 ? m + (y > 35 ? 2.05 : 3.55) : w, y - 0.12, y + 0.14, 0, 0.2, LIME);
  for (const s of [-1, 1]) {
    fbox(out, 'limestone', F, m + s * 2.35 - 0.5, m + s * 2.35 + 0.5, DOOR, DOOR + 1.1, 0, 0.95, LIME);
    for (const e of [-0.24, 0.24]) {
      const [x, , z] = F.P(m + s * 2.35 + e, 0, 0.65);
      lathe(out, 'limestone', [x, z], [[DOOR + 1.1, 0.17, 0.17], [10.2, 0.14, 0.14]], L === 3 ? 8 : 5, LIME, { capTop: false });
    }
    const [x, , z] = F.P(m + s * 3.6, 0, -0.3);
    lathe(out, 'limestone', [x, z], [[33.4, 0.24, 0.24], [34, 0.24, 0.24], [35.4, 0, 0]], 4, LIME, { rotation: 2 * T });
  }
  fbox(out, 'limestone', F, m - 3.1, m + 3.1, 10.2, 11.1, 0, 0.95, LIME, { bottom: true });
  plate(out, 'limestone', F, shift([[3.2, 11.1], [0, 13.6], [-3.2, 11.1]], m), 0, 0.95, LIME);
  const [x, , z] = F.P(m, 0, -0.35);
  lathe(out, 'copper', [x, z], [[37.9, 0.22, 0.22], [38.5, 0.3, 0.3], [40, 0, 0]], 5, IRON);
}
/** Small window pairs and slits below the loggias. */
function archPair(out, F, m, L) {
  for (const s of [-1.1, 1.1]) archWindow(out, F, m + s, 19.6, 21.2, 0.8, L, { frame: 0.12, rise: 0.25 });
  for (const s of [-1, 0, 1]) crossWindow(out, F, m + s * 1.15, 6.4, 7.7, 0.5, L, [], 1);
  crossWindow(out, F, m, 11, 16.4, 0.95, L, [0.5, 0.8], 1);
  plate(out, 'limestone', F, shift([[1, 17.2], [0, 18.1], [-1, 17.2]], m), 0, 0.2, LIME);
}

/** Great crossing tower: slate foot, gallery, open belfry, bell dome, lantern and spire. */
function crossingTower(out, L) {
  const c = [0.9, -3.5],
    [x, z] = c,
    turn = { rotation: T };
  const ring = (rr, i) => [x + rr * Math.cos(T - (i * Math.PI) / 4), z + rr * Math.sin(T - (i * Math.PI) / 4)];
  if (L === 0) {
    lathe(out, 'slate', c, [[30, 6, 6], [42, 5.6, 5.6]], 6, SLATE, { capTop: false });
    lathe(out, 'copper', c, [[42, 5.9, 5.9], [44.6, 5.9, 5.9], [48, 3.2, 3.2], [54, 3.2, 3.2], [57.6, 2.4, 2.4], [63.5, 1.4, 1.4], [66.2, 0.7, 0.7], [76.5, 0, 0]], 6, IRON);
    return;
  }
  const n = 8;
  lathe(out, 'slate', c, [[28, 6.4, 6.4], [39.7, 5.55, 5.55]], n, SLATE_PALE, { ...turn, capTop: false });
  lathe(out, 'copper', c, [[39.7, 5.5, 5.5], [41.8, 5.35, 5.35], [42.6, 6, 6], [42.75, 6, 6]], n, IRON, turn);
  lathe(out, 'copper', c, [[42.7, 4.3, 4.3], [45.6, 4.3, 4.3]], n, IRON, { ...turn, capTop: false });
  if (L === 1) lathe(out, 'copper', c, [[42.75, 5.95, 5.95], [44.2, 5.95, 5.95]], n, GREEN, turn);
  else
    for (let i = 0; i < 8; i++) {
      const F = wallFace(ring(6, i), ring(6, i + 1)),
        k = L === 3 ? 9 : 4;
      fbox(out, 'copper', F, 0, F.length, 44.05, 44.25, -0.16, 0.02, GREEN, { bottom: true });
      if (L === 3) fbox(out, 'copper', F, 0, F.length, 42.75, 42.95, -0.16, 0.02, GREEN);
      for (let j = 0; j < k; j++) {
        const u = ((j + 0.5) * F.length) / k;
        if (L === 3) fbox(out, 'copper', F, u - 0.1, u + 0.1, 42.95, 44.05, -0.13, -0.02, GREEN);
        else panel(out, 'copper', F, u - 0.35, u + 0.35, 42.75, 44.05, -0.05, GREEN);
      }
      const [px, pz] = ring(5.8, i);
      beam(out, 'copper', [px, 42.7, pz], [px, 45.6, pz], 0.3, 0.3, IRON);
      archWindow(out, wallFace(ring(5.42, i), ring(5.42, i + 1)), F.length / 2 - 0.22, 39.9, 41.3, 2.1, L, { rise: 0.6, frame: 0.12, frameColor: IRON });
    }
  // Skirt roof with gilt waterspouts.
  lathe(out, 'copper', c, [[45.3, 4.3, 4.3], [45.35, 5.95, 5.95], [45.6, 5.95, 5.95], [46.5, 4.6, 4.6], [47.8, 3.55, 3.55]], n, GREEN_DARK, turn);
  if (L === 1) lathe(out, 'copper', c, [[47.7, 3.1, 3.1], [53.5, 3.05, 3.05]], n, IRON, { ...turn, capTop: false });
  else {
    lathe(out, 'copper', c, [[47.7, 3.3, 3.3], [48.1, 3.3, 3.3]], n, IRON, turn);
    fan(out, 'copper', Array.from({ length: 8 }, (_, i) => ring(3.1, 7 - i)).map(([a, b]) => [a, 53, b]), IRON);
    for (let i = 0; i < 8; i++) {
      const F = wallFace(ring(3.15, i), ring(3.15, i + 1)),
        w = F.length;
      fbox(out, 'copper', F, 0, 0.42, 48.1, 53.5, -0.42, 0, IRON);
      fbox(out, 'copper', F, w - 0.42, w, 48.1, 53.5, -0.42, 0, IRON);
      fbox(out, 'copper', F, 0.42, w - 0.42, 52.1, 53.5, -0.35, 0, IRON, { bottom: true });
      fbox(out, 'copper', F, 0.42, w - 0.42, 48.1, 49.2, -0.2, -0.06, GREEN);
      for (const s of L === 3 ? [-1, 1] : []) {
        const u = w / 2 + s * (w / 2 - 0.42);
        tri(out, 'copper', ...(s > 0 ? [F.P(u, 51.2, -0.02), F.P(u, 52.1, -0.02), F.P(u - 0.55, 52.1, -0.02)] : [F.P(u, 51.2, -0.02), F.P(u + 0.55, 52.1, -0.02), F.P(u, 52.1, -0.02)]), IRON);
        quad4(out, 'copper', ...(s > 0 ? [F.P(u - 0.62, 52.1, 0.03), F.P(u - 0.02, 51.1, 0.03), F.P(u + 0.12, 51.15, 0.03), F.P(u - 0.5, 52.25, 0.03)] : [F.P(u + 0.02, 51.1, 0.03), F.P(u + 0.62, 52.1, 0.03), F.P(u + 0.5, 52.25, 0.03), F.P(u - 0.12, 51.15, 0.03)]), GOLD);
      }
      const a = ring(1, i),
        dx = a[0] - x,
        dz = a[1] - z,
        at = (r, y) => [x + dx * r, y, z + dz * r];
      beam(out, 'copper', at(5.7, 45.5), at(7, 45.75), 0.26, 0.26, GOLD);
      if (L === 2) continue;
      beam(out, 'copper', at(3.2, 53.7), at(4.2, 53.85), 0.2, 0.2, GOLD);
      beam(out, 'copper', at(4.6, 46.2), at(4.6, 48.4), 0.28, 0.28, GOLD);
      beam(out, 'copper', at(4.3, 47.4), at(3.2, 49.8), 0.24, 0.3, IRON);
    }
  }
  const DOME = rgb('5f6a63');
  lathe(
    out,
    'copper',
    c,
    L === 1
      ? [[53.5, 3.8, 3.8], [55.8, 3.3, 3.3], [57.8, 1.95, 1.95]]
      : [[53.4, 3.1, 3.1], [53.45, 3.85, 3.85], [53.75, 3.8, 3.8], [53.95, 3.2, 3.2], [55, 3.45, 3.45], [56, 3.3, 3.3], [57, 2.6, 2.6], [57.9, 2, 2]],
    n,
    DOME,
    turn,
  );
  lathe(out, 'copper', c, L === 1 ? [[57.8, 1.8, 1.8], [63.4, 1.2, 1.2]] : [[57.8, 2.35, 2.35], [58.3, 2.35, 2.35], [58.35, 1.8, 1.8], [60.2, 1.7, 1.7], [60.25, 1.95, 1.95], [60.5, 1.95, 1.95], [60.55, 1.6, 1.6], [61.6, 1.45, 1.45], [61.65, 1.75, 1.75], [61.9, 1.75, 1.75]], n, IRON, turn);
  if (L >= 2) {
    lathe(out, 'copper', c, [[61.8, 0.6, 0.6], [63.5, 0.6, 0.6]], 6, IRON, { capTop: false });
    for (let i = 0; i < 8; i++) {
      const a = ring(1.12, i);
      beam(out, 'copper', [a[0], 61.8, a[1]], [a[0], 63.5, a[1]], 0.22, 0.22, IRON);
      const F = wallFace(ring(1.76, i), ring(1.76, i + 1));
      panel(out, 'glass', F, 0.3, F.length - 0.3, 58.7, 59.9, 0.02, GLASS);
      if (L === 2) continue;
      const g = ring(1.85, i);
      beam(out, 'copper', [g[0], 60.4, g[1]], [g[0], 61.6, g[1]], 0.16, 0.16, GOLD);
    }
  }
  lathe(out, 'copper', c, L === 1 ? [[63.4, 1.6, 1.6], [65, 1.2, 1.2], [66.2, 0.5, 0.5], [71.2, 0.1, 0.1]] : [[63.4, 1.1, 1.1], [63.45, 1.65, 1.65], [63.7, 1.6, 1.6], [63.8, 1.3, 1.3], [64.7, 1.35, 1.35], [65.5, 0.95, 0.95], [66.1, 0.5, 0.5], [67, 0.34, 0.34], [71.2, 0.12, 0.12]], n, GREEN_DARK, turn);
  beam(out, 'copper', [x, 71, z], [x, 76, z], 0.12, 0.12, GREEN_DARK);
  if (L < 2) return;
  lathe(out, 'copper', c, [[71.5, 0, 0], [71.75, 0.26, 0.26], [72.1, 0.26, 0.26], [72.35, 0, 0]], 7, GOLD);
  for (const [y, r] of L === 2 ? [] : [[73, 0.36], [73.6, 0.4], [74.2, 0.3]]) lathe(out, 'copper', c, [[y, r - 0.08, r - 0.08], [y, r, r], [y + 0.28, r + 0.06, r + 0.06], [y + 0.28, r - 0.02, r - 0.02]], 7, GOLD, { capTop: false });
  lathe(out, 'copper', c, [[75.7, 0, 0], [76.05, 0.34, 0.34], [76.4, 0, 0]], 5, GOLD);
}

/** Four square ventilation stacks, stone below and copper above, round the crossing tower. */
function stacks(out, L) {
  for (const x of [CX - 8.3, CX + 8.4])
    for (const z of [RIDGE_Z - 8.05, RIDGE_Z + 8.05]) {
      const r = 1.3;
      if (L === 0) {
        abox(out, 'copper', [x - r, 29, z - r], [x + r, 41, z + r], GREEN, { bottom: false });
        continue;
      }
      abox(out, 'stone', [x - r, 26, z - r], [x + r, 34.5, z + r], STONE_DARK, { bottom: false });
      abox(out, 'copper', [x - r - 0.05, 34.4, z - r - 0.05], [x + r + 0.05, 39.4, z + r + 0.05], GREEN);
      abox(out, 'copper', [x - r + 0.05, 39.4, z - r + 0.05], [x + r - 0.05, 40.2, z + r - 0.05], IRON);
      lathe(out, 'copper', [x, z], [[40.1, 1.5, 1.5], [40.15, 2.25, 2.25], [40.3, 2.2, 2.2], [41.1, 1.3, 1.3], [41.5, 0.3, 0.3]], 4, GREEN, { rotation: 2 * T });
      if (L < 2) continue;
      for (const F of [facade([x - r - 0.05, z + r + 0.05], [1, 0]), facade([x + r + 0.05, z - r - 0.05], [-1, 0]), facade([x + r + 0.05, z + r + 0.05], [0, -1]), facade([x - r - 0.05, z - r - 0.05], [0, 1])]) {
        const w = 2 * r + 0.1;
        if (L === 2) {
          panel(out, 'copper', F, 0.25, w - 0.25, 34.8, 39, 0.06, GREEN_DARK);
          continue;
        }
        for (let i = 0; i <= 3; i++)
          panel(out, 'copper', F, Math.max(0, (w * i) / 3 - 0.14), Math.min(w, (w * i) / 3 + 0.14), 34.6, 39.2, 0.06, GREEN_DARK);
        for (let i = 0; i <= 4; i++) panel(out, 'copper', F, Math.max(0, (w * i) / 4 - 0.12), Math.min(w, (w * i) / 4 + 0.12), 39.4, 40.2, 0.01, GREEN);
        fbox(out, 'copper', F, -0.1, w + 0.1, 39.2, 39.45, 0, 0.12, GREEN, { bottom: true });
      }
    }
}

/** Ground in front of the portal at the foot of the stairs. */
const TOES = [[STAIR[0], -0.72], [-2.5, -0.85], [0.7, -1.02], [3.5, -1.24], [STAIR[1], -1.43]];
function entries(out, L) {
  // The landing lies between the towers; the flight runs down to the forecourt.
  abox(out, 'granite', [STAIR[0], FLOOR, 19.9], [STAIR[1], DOOR, PORCH + 0.02], GRANITE, { bottom: false });
  const count = L === 0 ? 3 : L === 1 ? 9 : L === 2 ? 14 : 34;
  const z = (i) => TOE - ((TOE - PORCH) * i) / count;
  for (let col = 1; col < TOES.length; col++) {
    const [a, ya] = TOES[col - 1],
      [b, yb] = TOES[col],
      at = (y, i) => y + ((DOOR - y) * i) / count;
    for (let i = 0; i < count; i++) {
      const z0 = z(i),
        z1 = z(i + 1),
        A = at(ya, i + 1),
        B = at(yb, i + 1),
        a0 = i ? at(ya, i) : ya - 0.6,
        b0 = i ? at(yb, i) : yb - 0.6;
      quad4(out, 'granite', [a, a0, z0], [b, b0, z0], [b, B, z0], [a, A, z0], GRANITE_DARK);
      quad4(out, 'granite', [a, A, z0], [b, B, z0], [b, B, z1], [a, A, z1], GRANITE);
    }
  }
  // Low granite walls on both sides of the flight.
  for (const [x0, x1, y] of [[STAIR[0] - 0.5, STAIR[0], TOES[0][1]], [STAIR[1], STAIR[1] + 0.5, TOES[4][1]]]) {
    const F = facade([x1, TOE + 0.25], [0, -1]),
      l = TOE + 0.25 - PORCH;
    plate(out, 'granite', F, [[0, FLOOR + 1.5], [l, FLOOR + 1.5], [l, DOOR + 0.75], [l - 0.6, DOOR + 0.75], [0.8, y + 0.95], [0, y + 0.95]], x0 - x1, 0, GRANITE);
    if (L >= 2) {
      const s = (x0 + x1) / 2;
      beam(out, 'copper', [s, y + 1.75, TOE - 0.5], [s, DOOR + 1.6, PORCH + 0.6], 0.07, 0.07, IRON);
    }
  }
  if (L >= 2)
    for (const x of [-1.1, 2.5]) {
      const g = -1.1;
      beam(out, 'copper', [x, g + 0.95, TOE - 0.1], [x, DOOR + 0.95, PORCH + 0.1], 0.07, 0.07, IRON);
      for (let i = 0; i <= (L === 3 ? 5 : 1); i++) {
        const t = 0.02 + i * (L === 3 ? 0.19 : 0.95),
          zz = TOE - (TOE - PORCH) * t,
          y = g + (DOOR - g) * t;
        beam(out, 'copper', [x, y - 0.1, zz], [x, y + 0.95, zz], 0.06, 0.06, IRON);
      }
    }
  const { sill: doorY, outer: walkY } = controls.accessibleApproach;
  const side = facade([13.74, PORCH - 1.15], [0, -1]);
  if (L !== 0) archWindow(out, side, 1.7, doorY, doorY + 3.1, 1.38, L, { slot: 'timber', color: OAK, frameColor: GRANITE });
  const slab = [[13.6, doorY, 17.6], [13.6, doorY, 19.6], [17.3, walkY, 19.6], [17.3, walkY, 17.6]],
    low = slab.map(([x, y, zz]) => [x, y - 0.4, zz]);
  quad4(out, 'granite', ...slab, GRANITE);
  quad4(out, 'granite', low[2], low[3], slab[3], slab[2], GRANITE);
  quad4(out, 'granite', low[1], low[2], slab[2], slab[1], GRANITE);
  quad4(out, 'granite', low[3], low[0], slab[0], slab[3], GRANITE);
}

function build(out, L) {
  hall(out, L);
  roofs(out, L);
  cornerTurrets(out, L);
  endPavilions(out, L);
  apse(out, L);
  entranceFront(out, L);
  crossingTower(out, L);
  stacks(out, L);
  entries(out, L);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
