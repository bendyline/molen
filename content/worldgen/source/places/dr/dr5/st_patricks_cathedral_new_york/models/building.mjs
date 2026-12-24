/**
 * St. Patrick's Cathedral on Fifth Avenue, James Renwick Jr.'s marble Gothic of 1858-1888: the front
 * with its three gabled portals, rose window and twin 100 m spires; a nave with low side chapels,
 * copper-roofed aisles and a clerestory of gabled windows under a slate roof (no flying buttresses);
 * transepts between octagonal turrets; the five-sided apse; and Charles Mathews's Lady Chapel of 1906
 * with its green roof and flèche, between two small octagonal chapels.
 *
 * Frame (footprint.json): +X runs from Fifth Avenue to Madison Avenue, +Z to 50th Street, so the front
 * faces -X. The church's axis is the line z = AXIS and its ridges cross at x = CROSS. Bay lines, wall
 * planes and pinnacle rows are read from New York State's orthophoto, storey heights from the
 * published measurements, both listed in the facts. One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
};

const STONE = rgb('cfc8b9'),
  WARM = rgb('c3b9a6'),
  PALE = rgb('ddd7ca'),
  SHADE = rgb('8f8878'),
  PIERCED = rgb('7b7568'),
  GRANITE = rgb('b5b0a5');
const SLATE = rgb('50545a'),
  SLATE_DARK = rgb('464a50'),
  CREST = rgb('b7c6bd'),
  COPPER = rgb('90a797'),
  COPPER_DARK = rgb('6e8f7e'),
  FLECHE = rgb('66897a');
const GLASS = rgb('3b4248'),
  GLASS_MID = rgb('4b5155'),
  GLASS_FAR = rgb('656867'),
  LOUVRE = rgb('45433e'),
  BRONZE = rgb('6b5334');
const STAINED = ['3f4f66', '4f4356', '43524f', '5a4240'].map(rgb);

const AXIS = -3.3,
  CROSS = 7;
const FLOOR = 1.4;
const HIGH = 8.1, // half the nave between its clerestory walls
  AISLE = 15.6, // aisle window wall
  CHAPEL = 19, // outer wall of the low chapels
  ARM = 22.4; // transept front
const Y = { chapel: 6.8, aisle: 17.2, lean: 21.3, eave: 31.7, ridge: 42.6 };
const NAVE = [-42.1, -35.5, -28.5, -21.5, -14.5, -8.5];
const CLERE = [-42.1, -35.5, -28.5, -21.5, -14.5, -7.8, CROSS - HIGH];
const CHOIR = [22.6, 29.3, 36.3, 43.8];
const CLERE_E = [CROSS + HIGH, 22.2, 28.8, 35.5];
const APSE = 35.5;
const TOWER_X = -47,
  TOWER_W = 11.8,
  HALF = 4.9;

const pick = (detail, ...values) => values[detail];
/** The south (+1) or north (-1) face at a distance w from the axis; u is x times s. */
const side = (s, w) => facade([0, AXIS + s * w], [s, 0]);
/** A face looking down Fifth Avenue's way; u is the distance south of the axis. */
const west = (x) => facade([x, AXIS], [0, 1]);
/** A face looking to Madison Avenue; u is the distance north of the axis. */
const east = (x) => facade([x, AXIS], [0, -1]);
const span = (a, b, s) => (s > 0 ? [a, b] : [-b, -a]);

const flat = (out, slot, F, a, b, y, Yt, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Yt, d), F.P(a, Yt, d), color);

function arch({ u = 0, half, low, spring, rise }, steps) {
  return [[u - half, low], ...pointedArch(half, rise, steps).map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** A wall panel with one arched hole. Its top may slope: y1 is a height or a function of u. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const top = typeof y1 === 'function' ? y1 : () => y1;
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  quad4(out, slot, F.P(u0, y0, d), F.P(left, y0, d), F.P(left, top(left), d), F.P(u0, top(u0), d), color);
  quad4(out, slot, F.P(right, y0, d), F.P(u1, y0, d), F.P(u1, top(u1), d), F.P(right, top(right), d), color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Yb] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Yb, d), F.P(b, top(b), d), F.P(a, top(a), d), color);
  }
}

function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A strip of tracery between two points of a face. */
function strip(out, F, a, b, d, width, color = PALE) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, 'trim', F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

function hoop(out, F, u, y, r, d, n, width, color = PALE) {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI + Math.PI / 2;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, 'trim', at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** Mullions, pointed heads and a wheel or two over them, just in front of the glass. */
function tracery(out, F, { u, half, low, spring, rise }, d, lights, detail) {
  const step = (2 * half) / lights,
    w = half > 3 ? 0.2 : 0.15;
  const head = spring - step * 0.55;
  for (let i = 1; i < lights; i++) {
    const x = u - half + i * step;
    if (detail === 3) fbox(out, 'trim', F, x - w / 2, x + w / 2, low, head + step * 0.3, d - 0.1, d + 0.1, PALE);
    else flat(out, 'trim', F, x - w / 2, x + w / 2, low, head + step * 0.3, d, PALE);
  }
  const n = 2;
  for (let i = 0; detail === 3 && i < lights; i++) {
    const c = u - half + (i + 0.5) * step;
    const p = pointedArch(step / 2, step * 0.72, n);
    for (let k = 0; k + 1 < p.length; k++)
      strip(out, F, [c + p[k][0], head + p[k][1]], [c + p[k + 1][0], head + p[k + 1][1]], d, w);
  }
  const m = detail === 3 ? 8 : 5;
  if (detail === 2) return hoop(out, F, u, spring + rise * (lights < 3 ? 0.3 : 0.4), half * 0.42, d, m, w * 1.4);
  if (lights < 3) return hoop(out, F, u, spring + rise * 0.3, half * 0.42, d, m, w);
  hoop(out, F, u, spring + rise * 0.46, half * 0.36, d, m, w);
  for (const s of [-1, 1]) hoop(out, F, u + s * half * 0.45, spring + rise * 0.1, half * 0.27, d, m, w);
  if (half > 1.5)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * Math.PI,
        r = half * 0.36;
      strip(out, F, [u + 0.1 * r * Math.cos(a), spring + rise * 0.46 + 0.1 * r * Math.sin(a)], [u + r * Math.cos(a), spring + rise * 0.46 + r * Math.sin(a)], d, 0.09);
    }
}

/** One bay of wall with a pointed window sunk in it; from afar the glass lies on the wall. */
function bay(out, F, [a, b], [y0, y1], win, detail, { slot = 'stone', color = STONE, depth = 0.55, d = 0, lights = 3, far = GLASS_FAR } = {}) {
  const steps = pick(detail, 1, 1, 2, 4);
  const o = arch(win, steps);
  if (detail < 2) {
    if (typeof y1 === 'function') pierced(out, slot, F, [a, b], [y0, y1], o, d, color);
    else flat(out, slot, F, a, b, y0, y1, d, color);
    pane(out, 'glass', F, o, d + (typeof y1 === 'function' ? -0.04 : 0.12), far);
    return;
  }
  if (detail === 2 && typeof y1 !== 'function') {
    flat(out, slot, F, a, b, y0, y1, d, color);
    pane(out, 'glass', F, o, d + 0.1, GLASS_MID);
    return tracery(out, F, win, d + 0.18, lights, detail);
  }
  pierced(out, slot, F, [a, b], [y0, y1], o, d, color);
  const inner = arch({ ...win, half: win.half - 0.22, rise: win.rise * (1 - 0.22 / win.half), low: win.low + 0.3 }, steps);
  reveal(out, 'trim', F, o, inner, d, d - depth, WARM);
  // The sloping sill.
  quad4(out, 'trim', F.P(win.u - win.half, win.low, d), F.P(win.u + win.half, win.low, d), F.P(win.u + win.half - 0.22, win.low + 0.3, d - depth), F.P(win.u - win.half + 0.22, win.low + 0.3, d - depth), PALE);
  pane(out, 'glass', F, inner, d - depth, GLASS);
  tracery(out, F, { ...win, half: win.half - 0.22, rise: win.rise * (1 - 0.22 / win.half), low: win.low + 0.3 }, d - depth + 0.16, lights, detail);
}

/** Leaves climbing an edge from a to b: little pyramids pointing away along n. */
function crockets(out, a, b, n, count, size, color = PALE) {
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const p = a.map((v, k) => v + (b[k] - v) * t);
    lathe(out, 'trim', [p[0] + n[0] * size * 0.5, p[2] + n[2] * size * 0.5], [[p[1] - size * 0.35, size * 0.5, size * 0.5], [p[1] + size * 0.7, 0, 0]], 4, color);
  }
}

/** A cross-topped finial. */
function finial(out, [x, y, z], h, detail, slot = 'trim', color = PALE) {
  if (detail === 0) return;
  const r = h * 0.09;
  if (detail < 3) return lathe(out, slot, [x, z], [[y - 0.3, r * 1.6, r * 1.6], [y + h, 0, 0]], 4, color);
  lathe(out, slot, [x, z], [[y - 0.3, r, r], [y + h, r * 0.6, r * 0.6]], 4, color, { rotation: Math.PI / 4, capTop: true });
  if (detail < 3) return;
  lathe(out, slot, [x, z], [[y + h * 0.42, r, r], [y + h * 0.55, r * 3.2, r * 3.2], [y + h * 0.68, r, r]], 4, color, { rotation: Math.PI / 4 });
}

/**
 * The steep crocketed gable over a window or portal: a panel between the arch and two raking edges,
 * standing d1 proud, free above the parapet, with its back at d0.
 */
function gablet(out, F, { u, half, spring, rise }, reach, foot, top, [d0, d1], detail, { leaves = 5, leaf = 0.42, tip = 1.5, clear = foot, panel = PIERCED } = {}) {
  const slope = (top - foot) / reach;
  const rake = (x) => top - Math.abs(x - u) * slope;
  const A = (x, y, d) => F.P(x, y, d);
  if (detail < 2) {
    tri(out, 'trim', A(u - half, rake(u - half), d1), A(u + half, rake(u + half), d1), A(u, top, d1), WARM);
  } else {
    const p = pointedArch(half, rise, detail === 3 ? 4 : 2).map(([a, y]) => [u + a, spring + y]);
    for (let i = 0; i + 1 < p.length; i++)
      quad4(out, 'trim', A(...p[i], d1), A(...p[i + 1], d1), A(p[i + 1][0], rake(p[i + 1][0]), d1), A(p[i][0], rake(p[i][0]), d1), PALE);
    for (let i = 0; detail === 3 && i + 1 < p.length; i++)
      quad4(out, 'trim', A(...p[i], d1), A(...p[i], 0), A(...p[i + 1], 0), A(...p[i + 1], d1), SHADE);
    for (const s of [-1, 1]) {
      const q = [A(u + s * half, foot, d1), A(u + s * reach, foot, d1), A(u + s * half, rake(u + half), d1)];
      if (s > 0) tri(out, 'trim', ...q, PALE);
      else tri(out, 'trim', q[1], q[0], q[2], PALE);
      if (detail === 3) quad4(out, 'trim', ...(s > 0 ? [A(u + half, foot, d1), A(u + half, foot, 0), A(u + half, rake(u + half), 0), A(u + half, rake(u + half), d1)] : [A(u - half, foot, 0), A(u - half, foot, d1), A(u - half, rake(u + half), d1), A(u - half, rake(u + half), 0)]), SHADE);
    }
    // The pierced trefoil between arch and point.
    const c = (spring + rise + top) / 2 - (top - spring - rise) * 0.12,
      r = Math.min(half * 0.4, (top - spring - rise) * 0.2);
    const n = detail === 3 ? 7 : 4;
    fan(out, 'trim', Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI + Math.PI / 2;
      return A(u + r * Math.cos(a), c + r * Math.sin(a), d1 + 0.06);
    }), panel);
    if (detail === 3) hoop(out, F, u, c, r * 1.12, d1 + 0.11, 7, r * 0.3);
  }
  const f = detail < 2 ? rake(u + half) : foot,
    e = detail < 2 ? half : reach;
  quad4(out, 'trim', A(u + e, f, d1), A(u + e, f, d0), A(u, top, d0), A(u, top, d1), PALE);
  quad4(out, 'trim', A(u - e, f, d0), A(u - e, f, d1), A(u, top, d1), A(u, top, d0), PALE);
  // Its back shows only where it stands free above the wall.
  if (clear < top) {
    const y = Math.max(f, clear),
      b = (top - y) / slope;
    tri(out, 'trim', A(u + b, y, d0), A(u - b, y, d0), A(u, top, d0), WARM);
  }
  if (detail < 2) return;
  finial(out, A(u, top - 0.1, (d0 + d1) / 2), tip, detail);
  if (detail < 3) return;
  const m = (d0 + d1) / 2 + 0.1;
  for (const s of [-1, 1]) {
    const o = F.P(s, 0, 0),
      z = F.P(0, 0, 0);
    crockets(out, A(u + s * reach, foot, m), A(u, top, m), [o[0] - z[0], 0, o[2] - z[2]], leaves, leaf);
  }
}

/** A square shaft with four little gables and a crocketed spirelet. */
function pinnacle(out, [x, z], half, y0, y1, top, detail, { slot = 'trim', color = PALE } = {}) {
  const r = half * Math.SQRT2;
  const turn = { rotation: Math.PI / 4 };
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r], [top, 0, 0]], 4, color, turn);
    return;
  }
  if (detail === 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r], [y1 + 0.05, r * 1.2, r * 1.2], [top, 0, 0]], 4, color, turn);
    return;
  }
  lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r], [y1 + 0.05, r * 1.18, r * 1.18], [y1 + half * 0.35, r * 1.18, r * 1.18], [y1 + half * 0.4, r * 0.8, r * 0.8], [top - half * 0.9, 0.09, 0.09]], 4, color, turn);
  lathe(out, slot, [x, z], [[top - half * 1.2, 0.08, 0.08], [top - half * 0.8, half * 0.5, half * 0.5], [top, 0, 0]], 4, color);
  // Gablets on the four faces, and a mid-height ring of leaves.
  for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const F = facade([x, z], [ax, az]);
    const g = half * 1.12;
    tri(out, slot, F.P(-g, y1 - half * 0.3, g + 0.12), F.P(g, y1 - half * 0.3, g + 0.12), F.P(0, y1 + half * 1.9, g + 0.12), color);
    tri(out, slot, F.P(g, y1 - half * 0.3, g + 0.12), F.P(g, y1 - half * 0.3, g * 0.4), F.P(0, y1 + half * 1.9, g + 0.12), color);
    tri(out, slot, F.P(-g, y1 - half * 0.3, g * 0.4), F.P(-g, y1 - half * 0.3, g + 0.12), F.P(0, y1 + half * 1.9, g + 0.12), color);
  }
}

/** A stepped buttress: each stage [top, depth] slopes back to the next; the last ends in a gable. */
function buttress(out, F, u, half, base, stages, detail, { back = -0.4, color = STONE, slope = 1.5, cap = true } = {}) {
  let y = base;
  stages.forEach(([top, d], i) => {
    const next = i + 1 < stages.length ? stages[i + 1][1] : null;
    const L = u - half,
      R = u + half;
    flat(out, 'stone', F, L, R, y, top, d, color);
    quad4(out, 'stone', F.P(R, y, d), F.P(R, y, back), F.P(R, top, back), F.P(R, top, d), color);
    quad4(out, 'stone', F.P(L, y, back), F.P(L, y, d), F.P(L, top, d), F.P(L, top, back), color);
    if (next !== null) {
      const h = top + slope * (d - next);
      const lip = detail === 3 ? 0.12 : 0;
      quad4(out, 'trim', F.P(L - lip, top - lip, d + lip), F.P(R + lip, top - lip, d + lip), F.P(R + lip, h, next), F.P(L - lip, h, next), PALE);
      tri(out, 'stone', F.P(R, top, d), F.P(R, top, next), F.P(R, h, next), color);
      tri(out, 'stone', F.P(L, top, next), F.P(L, top, d), F.P(L, h, next), color);
      if (lip) flat(out, 'trim', F, L - lip, R + lip, top - lip - 0.3, top - lip, d + lip, PALE);
    } else if (cap) {
      const h = top + half * 2,
        o = detail > 1 ? 0.12 : 0;
      tri(out, 'trim', F.P(L - o, top, d + o), F.P(R + o, top, d + o), F.P(u, h, d + o), PALE);
      quad4(out, 'trim', F.P(R + o, top, d + o), F.P(R + o, top, back), F.P(u, h, back), F.P(u, h, d + o), PALE);
      quad4(out, 'trim', F.P(L - o, top, back), F.P(L - o, top, d + o), F.P(u, h, d + o), F.P(u, h, back), PALE);
    }
    y = top;
  });
}

/** A pierced battlement: solid from afar, rails and a zigzag of posts nearer by. */
function battlement(out, F, a, b, y, Yt, d, detail) {
  if (detail < 2) return;
  fbox(out, 'trim', F, a, b, y, Yt, d - 0.35, d, WARM);
  const n = Math.max(2, Math.round((b - a) / (detail === 3 ? 1.1 : 4.5)));
  const step = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const c = a + step * (i + 0.5),
      h = (Yt - y) * 0.36,
      r = step * 0.33,
      m = (y + Yt) / 2;
    quad4(out, 'trim', F.P(c - r, m, d + 0.06), F.P(c, m - h, d + 0.06), F.P(c + r, m, d + 0.06), F.P(c, m + h, d + 0.06), PIERCED);
  }
  if (detail === 3) {
    fbox(out, 'trim', F, a, b, Yt - 0.02, Yt + 0.2, d - 0.42, d + 0.12, PALE);
    fbox(out, 'trim', F, a, b, y - 0.28, y + 0.04, d - 0.42, d + 0.18, PALE, { bottom: true });
  }
}

/** The rose: glass, rim, twelve inner petals and twenty-four outer ones. */
function rose(out, F, u, y, r, d, detail) {
  const n = pick(detail, 8, 12, 24, 40);
  const on = (a, rad) => [u + rad * Math.cos(a), y + rad * Math.sin(a)];
  const turn = (i, of) => (i / of) * 2 * Math.PI + Math.PI / 2;
  hoop(out, F, u, y, r, d, n, detail < 2 ? 0.5 : 0.36);
  if (detail < 2) return;
  const petals = 12,
    step = (2 * Math.PI) / petals,
    w = 0.15;
  for (let i = 0; i < petals; i++) {
    const a = turn(i, petals);
    if (detail === 3) {
      const at = (t, rad) => F.P(...on(t, rad), d - 0.1);
      quad4(out, 'glass', at(a + step * 0.12, r * 0.24), at(a + step * 0.12, r * 0.54), at(a + step * 0.88, r * 0.54), at(a + step * 0.88, r * 0.24), STAINED[i % 4]);
      hoop(out, F, ...on(a, r * 0.8), r * 0.13, d, 7, 0.13);
    }
    strip(out, F, on(a, r * 0.16), on(a, r * 0.64), d, w);
    strip(out, F, on(a + step / 2, r * 0.62), on(a + step / 2, r * 0.97), d, w);
    strip(out, F, on(a, r * 0.5), on(a + step / 2, r * 0.66), d, w);
    strip(out, F, on(a + step / 2, r * 0.66), on(a + step, r * 0.5), d, w);
  }
  hoop(out, F, u, y, r * 0.16, d + 0.04, 12, 0.2);
}

/** A deep gabled doorway cut through the panel [a, b] up to y1. */
function portal(out, F, [a, b], y1, { u, half, spring, apex, door, depth, lintel }, detail, { d = 0, gable } = {}) {
  if (detail === 0) {
    flat(out, 'stone', F, a, b, -1.5, y1, d, STONE);
    pane(out, 'glass', F, arch({ u, half: half * 0.85, low: FLOOR, spring, rise: (apex - spring) * 0.85 }, 1), d + 0.2, rgb('7a7263'));
    return;
  }
  const steps = pick(detail, 1, 1, 3, 5),
    rise = apex - spring;
  const outline = (k) => {
    const h = half + (door - half) * k;
    return arch({ u, half: h, low: FLOOR, spring, rise: (rise * h) / half }, steps);
  };
  pierced(out, 'stone', F, [a, b], [-1.5, y1], outline(0), d, STONE);
  const orders = pick(detail, 1, 1, 2, 4);
  for (let i = 0; i < orders; i++) {
    const p = outline(i / orders),
      m = outline((i + 0.62) / orders),
      q = outline((i + 1) / orders);
    const dA = d - (depth * i) / orders,
      dB = d - (depth * (i + 1)) / orders;
    if (detail < 2) reveal(out, 'trim', F, p, q, dA, dB, WARM);
    else {
      reveal(out, 'trim', F, p, m, dA, dA - 0.12, i % 2 ? WARM : PALE);
      reveal(out, 'trim', F, m, q, dA - 0.12, dB, SHADE);
    }
    if (detail === 3)
      for (const s of [-1, 1]) {
        // Jamb shafts with their leaf capitals.
        const h = half + (door - half) * ((i + 0.62) / orders);
        const [x, , z] = F.P(u + s * h, 0, dA - 0.05);
        lathe(out, 'trim', [x, z], [[FLOOR, 0.2, 0.2], [FLOOR + 0.5, 0.12, 0.12], [spring - 0.7, 0.12, 0.12], [spring - 0.05, 0.27, 0.27]], 5, PALE, { capTop: true });
      }
  }
  const back = outline(1);
  pane(out, 'trim', F, [[u - door, lintel], ...back.slice(1, -1), [u + door, lintel]], d - depth, detail < 2 ? SHADE : WARM);
  flat(out, 'door', F, u - door, u + door, FLOOR, lintel, d - depth, BRONZE);
  flat(out, 'paving', F, a, b, -1.5, FLOOR, d + 0.12, GRANITE);
  quad4(out, 'paving', F.P(a, FLOOR, d + 0.12), F.P(b, FLOOR, d + 0.12), F.P(b, FLOOR, d - depth), F.P(a, FLOOR, d - depth), GRANITE);
  if (detail > 1) {
    fbox(out, 'trim', F, u - door, u + door, lintel - 0.1, lintel + 0.45, d - depth, d - depth + 0.4, PALE);
    // The screen of glass and tracery in the head of the arch.
    const top = spring + (rise * door) / half;
    pane(out, 'glass', F, arch({ u, half: door * 0.86, low: lintel + 0.8, spring: spring + 0.1, rise: (top - spring) * 0.86 }, steps), d - depth + 0.1, GLASS);
    hoop(out, F, u, spring + (top - spring) * 0.3, door * 0.36, d - depth + 0.22, detail === 3 ? 10 : 6, 0.16);
    for (const s of [-1, 1]) hoop(out, F, u + s * door * 0.45, spring - 0.35, door * 0.26, d - depth + 0.22, detail === 3 ? 8 : 5, 0.14);
    if (detail === 3)
      for (const s of [-1, 0, 1]) fbox(out, 'door', F, u + s * door * 0.94 - 0.09, u + s * door * 0.94 + 0.09, FLOOR, lintel - 0.1, d - depth, d - depth + 0.16, rgb('4e3b24'));
  }
  if (gable) gablet(out, F, { u, half: half + 0.15, spring, rise: rise + 0.2 }, half + (gable.reach ?? 0.9), spring - (gable.drop ?? 1), gable.top, [d - 0.1, d + (gable.out ?? 0.9)], detail, { leaves: 6, leaf: 0.5, tip: gable.tip ?? 1.8, panel: WARM, clear: Infinity });
}

// ------------------------------------------------------------------------------------------- towers

/** Eight-sided faces around a point: calls back with each face's facade and half width. */
function octagon([x, z], apothem, draw) {
  const half = apothem * Math.tan(Math.PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4,
      n = [Math.cos(a), Math.sin(a)];
    draw(facade([x + n[0] * apothem, z + n[1] * apothem], [n[1], -n[0]]), half, k);
  }
}

function tower(out, s, detail) {
  const c = AXIS + s * TOWER_W;
  const T = TOWER_X;
  // front, outer side, back, inner side
  const front = facade([T - HALF, c], [0, 1]),
    outer = facade([T, c + s * HALF], [s, 0]),
    back = facade([T + HALF, c], [0, -1]),
    inner = facade([T, c - s * HALF], [-s, 0]);
  const stage2 = { u: 0, half: 2.2, low: 22.4, spring: 30.6, rise: 4 };
  if (detail === 0) {
    // From afar the buttresses only broaden the shaft.
    abox(out, 'stone', [T - HALF - 1.9, -1.5, c - HALF - 1.1], [T + HALF + 1, 23.5, c + HALF + 1.1], STONE);
    abox(out, 'stone', [T - HALF - 1, 23.5, c - HALF - 0.8], [T + HALF + 0.8, 42.5, c + HALF + 0.8], STONE);
    for (const [F, d] of [[front, 0.95], [outer, 0.75], [back, 0.75]]) pane(out, 'glass', F, arch(stage2, 1), d + 0.2, GLASS_FAR);
    return lantern(out, [T, c], detail);
  }
  for (const F of [front, outer]) {
    portal(out, F, [-HALF, HALF], 20.4, { u: 0, half: 2.6, spring: 6.6, apex: 11.2, door: 1.5, depth: 2.4, lintel: 5.2 }, detail, { gable: { top: 18.4, reach: 0.95, drop: 0.2, out: 0.8 } });
    bay(out, F, [-HALF, HALF], [20.4, 36.4], stage2, detail, { depth: 0.8 });
  }
  flat(out, 'stone', back, -HALF, HALF, 6, 20.4, 0, STONE);
  bay(out, back, [-HALF, HALF], [20.4, 36.4], stage2, detail, { depth: 0.8 });
  flat(out, 'stone', inner, -HALF, HALF, 6, 36.4, 0, STONE);
  for (const F of [front, outer, back, inner]) {
    if (F !== inner && detail > 0) gablet(out, F, stage2, 2.75, 29.6, 40, [-0.1, 0.55], detail, { leaves: 6, clear: Infinity });
    // Third storey: four narrow louvred openings under the cornice.
    flat(out, 'stone', F, -HALF, HALF, 36.4, 42, 0, STONE);
    if (detail > 0) {
      for (const u of [-2.25, -1.25, 1.25, 2.25]) {
        const o = arch({ u, half: 0.36, low: 37, spring: 40, rise: 0.8 }, detail === 3 ? 3 : 1);
        pane(out, 'glass', F, o, 0.1, LOUVRE);
        if (detail === 3) for (const e of [-0.48, 0.48]) flat(out, 'trim', F, u + e - 0.09, u + e + 0.09, 36.7, 40.4, 0.17, PALE);
      }
      battlement(out, F, -HALF - 0.1, HALF + 0.1, 42, 43.6, 0.35, detail);
    }
    if (detail > 1 && F !== inner) {
      fbox(out, 'trim', F, -2.8, 2.8, 20, 20.7, 0, 0.45, PALE, { bottom: true });
      battlement(out, F, -2.75, 2.75, 20.75, 22.1, 0.35, detail);
      fbox(out, 'trim', F, -HALF, HALF, 36.1, 36.6, 0, 0.3, PALE, { bottom: true });
    }
    // Two stepped buttresses on each face, ending in gables and pinnacles.
    const low = F === inner || F === back;
    for (const e of [-3.9, 3.9]) {
      const stages = low
        ? detail === 1 ? [[40.4, 1.2]] : [[33.5, F === inner ? 1.2 : 1.9], [40.4, 1.05]]
        : detail === 1
          ? [[18, 3], [40.4, 1.4]]
          : [[12.4, 3.4], [23.5, 2.7], [33.5, 1.9], [40.4, 1.05]];
      buttress(out, F, e, 1.05, low ? 6 : -1.5, stages, detail);
      if (detail < 2) continue;
      const at = F.P(e, 0, 0.45);
      pinnacle(out, [at[0], at[2]], 0.6, 41, 44.6, 50.5, detail);
      if (detail > 1 && !low) {
        // Canopied niches on the buttress faces.
        for (const [y, d] of [[14.6, 2.7], [26, 1.9]]) {
          const o = arch({ u: e, half: 0.5, low: y, spring: y + 3, rise: 0.9 }, detail === 3 ? 3 : 1);
          pane(out, 'trim', F, o, d + 0.06, SHADE);
          if (detail < 3) continue;
          tri(out, 'trim', F.P(e - 0.85, y + 3.4, d + 0.3), F.P(e + 0.85, y + 3.4, d + 0.3), F.P(e, y + 5.6, d + 0.3), PALE);
          quad4(out, 'trim', F.P(e + 0.85, y + 3.4, d + 0.3), F.P(e + 0.85, y + 3.4, d - 0.1), F.P(e, y + 5.6, d - 0.1), F.P(e, y + 5.6, d + 0.3), PALE);
          quad4(out, 'trim', F.P(e - 0.85, y + 3.4, d - 0.1), F.P(e - 0.85, y + 3.4, d + 0.3), F.P(e, y + 5.6, d + 0.3), F.P(e, y + 5.6, d - 0.1), PALE);
          fbox(out, 'trim', F, e - 0.65, e + 0.65, y - 0.4, y, d - 0.05, d + 0.4, PALE, { bottom: true });
        }
      }
    }
  }
  quad4(out, 'copper', [T - HALF, 42, c + HALF], [T + HALF, 42, c + HALF], [T + HALF, 42, c - HALF], [T - HALF, 42, c - HALF], COPPER_DARK);
  lantern(out, [T, c], detail);
}

/** The octagonal lantern of 1888 and the traceried spire over it. */
function lantern(out, at, detail) {
  const [x, z] = at,
    apo = 4.05,
    y0 = 41.8,
    y1 = 58.4,
    y2 = 96.6;
  const R = 1 / Math.cos(Math.PI / 8);
  const turn = { rotation: Math.PI / 8 };
  if (detail === 0) {
    lathe(out, 'stone', at, [[y0, apo * R, apo * R], [y1, apo * R, apo * R]], 8, STONE, turn);
    lathe(out, 'trim', at, [[y1, 3.8 * R, 3.8 * R], [y2 + 3, 0.05, 0.05]], 8, WARM, turn);
    return;
  }
  const win = { u: 0, half: 1.05, low: 44, spring: 53, rise: 2.4 };
  octagon(at, apo, (F, half) => {
    bay(out, F, [-half, half], [y0, y1], win, detail, { depth: 0.6, lights: 2, far: rgb('6f6a60') });
    gablet(out, F, win, 1.45, 52.4, 61.6, [-0.4, 0.35], detail, { leaves: 5, leaf: 0.36, tip: 1.2, clear: 58.3 });
    if (detail === 3) {
      fbox(out, 'trim', F, -0.85, 0.85, 48, 48.35, -0.5, -0.3, PALE);
      for (const e of [-1.3, 1.3]) fbox(out, 'trim', F, e - 0.09, e + 0.09, 44, 53, 0, 0.18, PALE);
    }
  });
  // Shafts on the eight corners, with pinnacles; and the four clusters filling the tower's corners.
  for (let k = 0; k < 8 && detail > 1; k++) {
    const a = Math.PI / 8 + (k * Math.PI) / 4,
      r = apo * R + 0.1;
    pinnacle(out, [x + r * Math.cos(a), z + r * Math.sin(a)], 0.36, y0, 58.6, 65, 2);
  }
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    pinnacle(out, [x + sx * 3.85, z + sz * 3.85], 0.75, y0, 49.5, 58, detail);
    if (detail === 3) for (const [dx, dz] of [[0.75, 0], [0, 0.75]]) pinnacle(out, [x + sx * (3.85 + dx), z + sz * (3.85 + dz)], 0.3, y0, 46.8, 51.5, 2);
  }
  // Spire: eight faces, their pierced panels, crockets up the ridges, a second ring of gables.
  const width = (y) => 0.22 + ((3.75 - 0.22) * (y2 - y)) / (y2 - y1);
  lathe(out, 'trim', at, [[y1, apo * R, apo * R], [y1 + 0.35, width(y1 + 0.35) * R, width(y1 + 0.35) * R], [y2, 0.22 * R, 0.22 * R]], 8, PALE, turn);
  octagon(at, 0, (F0, _, k) => {
    const a = (k * Math.PI) / 4,
      n = [Math.cos(a), Math.sin(a)];
    const P = (u, y, d = 0.07) => [x + n[0] * (width(y) + d) + n[1] * u, y, z + n[1] * (width(y) + d) - n[0] * u];
    const rows = detail === 1 ? [[63, 69], [72, 78]] : detail === 2 ? [[62, 65.6], [66.2, 69], [72, 76], [77.5, 81.5], [83.5, 87]] : [[62, 65.2], [65.8, 69], [71.5, 74.3], [74.9, 77.5], [79, 81.4], [82, 84.2], [85.4, 87.2], [88, 89.6]];
    for (const [a0, b0] of rows) {
      const m = (a0 + b0) / 2,
        h = width(m) * Math.tan(Math.PI / 8) * 0.5;
      quad4(out, 'trim', P(0, a0), P(h, m), P(0, b0), P(-h, m), SHADE);
    }
    if (detail < 2) return;
    // Upper ring of little gables where the tracery changes.
    const y = 70,
      h = width(y) * Math.tan(Math.PI / 8) * 0.92;
    tri(out, 'trim', P(h, y - 0.8, 0.3), P(-h, y - 0.8, 0.3), P(0, y + 2.6, 0.5), PALE);
    if (detail < 3) return;
    tri(out, 'trim', P(-h, y - 0.8, 0.3), P(-h, y - 0.8, -0.1), P(0, y + 2.6, 0.5), WARM);
    tri(out, 'trim', P(h, y - 0.8, -0.1), P(h, y - 0.8, 0.3), P(0, y + 2.6, 0.5), WARM);
    const b = a + Math.PI / 8;
    for (let i = 0; i < 13; i++) {
      const q = 63 + i * 2.5,
        r = width(q) * R;
      const size = 0.42 - i * 0.015;
      lathe(out, 'trim', [x + (r + size * 0.3) * Math.cos(b), z + (r + size * 0.3) * Math.sin(b)], [[q - size * 0.4, size * 0.5, size * 0.5], [q + size * 0.7, 0, 0]], 3, PALE, { rotation: b });
    }
  });
  if (detail === 1) {
    lathe(out, 'copper', at, [[y2 - 0.5, 0.3, 0.3], [100.4, 0.1, 0.1]], 4, CREST);
    return;
  }
  // The foliate finial and metal cross.
  lathe(out, 'trim', at, [[y2 - 1.6, 0.3, 0.3], [y2 - 0.7, 0.85, 0.85], [y2 - 0.2, 0.35, 0.35], [y2 + 0.3, 0.6, 0.6], [y2 + 0.8, 0.2, 0.2]], 8, PALE);
  lathe(out, 'copper', at, [[y2 + 0.6, 0.12, 0.12], [100.4, 0.08, 0.08]], 5, CREST, { capTop: true });
  beam(out, 'copper', [x, 99.1, z - 0.85], [x, 99.1, z + 0.85], 0.16, 0.16, CREST);
  if (detail === 3) beam(out, 'copper', [x - 0.6, 98.2, z], [x + 0.6, 98.2, z], 0.12, 0.12, CREST);
}

// -------------------------------------------------------------------------------------- Fifth Avenue

function front(out, detail) {
  const X = -52.3,
    F = west(X),
    w = TOWER_W - HALF;
  portal(out, F, [-w, w], 20.4, { u: 0, half: 4.7, spring: 8.4, apex: 15.6, door: 2.7, depth: 3.6, lintel: 6.7 }, detail, { gable: { top: 25.4, reach: 1.15, drop: 0.8, out: 1.2, tip: 2.4 } });
  // Rose storey up to the gable.
  const top = (u) => 46 - Math.abs(u) * 1.5;
  const win = { u: 0, half: 5.2, low: 21.6, spring: 28.6, rise: 9.4 };
  bay(out, F, [-w, w], [20.4, top], win, detail, { depth: 1.3, lights: 6 });
  if (detail > 0) rose(out, F, 0, 29.6, 4.0, detail < 2 ? -0.05 : -0.98, detail);
  // Back and raking edges of the gable, standing over the nave roof.
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [0.6, -1.6] : [-1.6, 0.6];
    quad4(out, 'trim', F.P(s * w, top(w), a), F.P(s * w, top(w), b), F.P(0, top(0), b), F.P(0, top(0), a), PALE);
    if (detail > 1) {
      const p = [F.P(0, top(0) - 0.9, 0.6), F.P(s * w, top(w) - 0.9, 0.6), F.P(s * w, top(w), 0.6), F.P(0, top(0), 0.6)];
      quad4(out, 'trim', ...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), PALE);
      const q = [F.P(0, top(0) - 0.9, 0.6), F.P(s * w, top(w) - 0.9, 0.6), F.P(s * w, top(w) - 0.9, 0), F.P(0, top(0) - 0.9, 0)];
      quad4(out, 'trim', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), SHADE);
      if (detail === 3) {
        const o = F.P(s, 0, 0),
          z = F.P(0, 0, 0);
        crockets(out, F.P(s * w, top(w), 0.2), F.P(0, top(0), 0.2), [o[0] - z[0], 0, o[2] - z[2]], 9, 0.55);
      }
      // Pierced panels in the gable, and Gothic panelling either side of the rose.
      for (const [u, y, r] of [[0, 41, 0.95], [1.75, 38.6, 0.7]]) {
        if (!u && s < 0) continue;
        const n = detail === 3 ? 10 : 6;
        fan(out, 'trim', Array.from({ length: n }, (_, i) => {
          const t = (i / n) * 2 * Math.PI;
          return F.P(s * u + r * Math.cos(t), y + r * Math.sin(t), 0.07);
        }), PIERCED);
        hoop(out, F, s * u, y, r, 0.16, n, 0.24);
      }
      for (const [y, h] of [[21.8, 4.2], [28, 4.6]]) {
        pane(out, 'trim', F, arch({ u: s * 6.05, half: 0.42, low: y, spring: y + h, rise: 0.75 }, detail === 3 ? 3 : 1), 0.07, SHADE);
        if (detail === 3) {
          tri(out, 'trim', F.P(s * 6.05 - 0.6, y + h + 0.5, 0.25), F.P(s * 6.05 + 0.6, y + h + 0.5, 0.25), F.P(s * 6.05, y + h + 2.2, 0.25), PALE);
          fbox(out, 'trim', F, s * 6.05 - 0.55, s * 6.05 + 0.55, y - 0.35, y, 0, 0.4, PALE, { bottom: true });
        }
      }
    }
  }
  tri(out, 'trim', F.P(w, top(w), -1.6), F.P(-w, top(w), -1.6), F.P(0, top(0), -1.6), WARM);
  quad4(out, 'trim', F.P(w, 31, -1.6), F.P(-w, 31, -1.6), F.P(-w, top(w), -1.6), F.P(w, top(w), -1.6), WARM);
  finial(out, F.P(0, top(0), -0.25), 2.2, detail);
  if (detail > 1) {
    // The gallery of gablets that crosses the foot of the rose.
    fbox(out, 'trim', F, -w, w, 19.9, 20.5, 0, 0.7, PALE, { bottom: true });
    for (const u of [-5.6, -4.3, -3, 3, 4.3, 5.6]) {
      tri(out, 'trim', F.P(u - 0.62, 20.5, 0.62), F.P(u + 0.62, 20.5, 0.62), F.P(u, 23.6, 0.62), PALE);
      quad4(out, 'trim', F.P(u + 0.62, 20.5, 0.62), F.P(u + 0.62, 20.5, 0.1), F.P(u, 23.6, 0.1), F.P(u, 23.6, 0.62), PALE);
      quad4(out, 'trim', F.P(u - 0.62, 20.5, 0.1), F.P(u - 0.62, 20.5, 0.62), F.P(u, 23.6, 0.62), F.P(u, 23.6, 0.1), PALE);
      if (detail === 3) {
        pane(out, 'trim', F, arch({ u, half: 0.4, low: 16.6, spring: 18.6, rise: 0.7 }, 2), 0.07, SHADE);
        finial(out, F.P(u, 23.5, 0.36), 0.8, 3);
      }
    }
  }
  // Steps up from the avenue.
  const steps = pick(detail, 1, 2, 4, 8);
  for (let i = 0; i < steps; i++) {
    const y = (FLOOR * (i + 1)) / steps - 0.12,
      o = ((steps - 1 - i) * 2.9) / steps;
    abox(out, 'paving', [-57.4 - o, -1.5, AXIS - 20.4 - o * 0.5], [-49, y, AXIS + 20.4 + o * 0.5], GRANITE);
  }
}

// ------------------------------------------------------------------------------- nave, choir and apse

/** The apse's five sides at a radius, north to south round the east end. */
const apse = (r, x = APSE) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return [x + r * Math.cos(a), AXIS + r * Math.sin(a)];
  });
/** The face over an edge walked north to south round the east. */
const edge = (p, q) => ({ F: facade(q, [p[0] - q[0], p[1] - q[1]]), length: Math.hypot(p[0] - q[0], p[1] - q[1]) });

function clerestory(out, F, [a, b], detail) {
  const u = (a + b) / 2;
  const half = Math.min(2.2, (b - a) * 0.33);
  const win = { u, half, low: 22.4, spring: 27.2, rise: 3.2 + (half - 1.6) };
  bay(out, F, [a, b], [20.6, Y.eave], win, detail, { lights: 4 });
  if (detail === 0) return;
  battlement(out, F, a, b, Y.eave, Y.eave + 1.3, 0.3, detail);
  gablet(out, F, win, half + 0.65, 27.6, 37, [-0.2, 0.5], detail, { leaves: 5, leaf: 0.45, tip: 1.4, clear: Y.eave });
}

/** The pier between two clerestory windows and the pinnacle it carries. */
function pier(out, F, u, detail) {
  if (detail === 0) return;
  const at = F.P(u, 0, 0.3);
  if (detail === 1) return lathe(out, 'trim', [at[0], at[2]], [[20.6, 0.85, 0.85], [34, 0.85, 0.85], [40.2, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
  fbox(out, 'stone', F, u - 0.55, u + 0.55, 20.6, 33.4, -0.3, 0.75, STONE);
  pinnacle(out, [at[0], at[2]], 0.52, 33.2, 35.4, 40.2, detail);
}

function aisleBay(out, F, G, [a, b], detail) {
  const u = (a + b) / 2;
  // Low chapel, its stone slope, and the big window behind.
  if (detail === 0) flat(out, 'stone', G, a, b, -1.5, Y.chapel, 0, STONE);
  else bay(out, G, [a, b], [-1.5, Y.chapel], { u, half: 1.7, low: 3, spring: 4.3, rise: 1.5 }, detail, { depth: 0.45, lights: 3 });
  const drop = CHAPEL - AISLE;
  quad4(out, 'trim', G.P(a, Y.chapel, 0.15), G.P(b, Y.chapel, 0.15), F.P(b, Y.chapel + 1.5, 0), F.P(a, Y.chapel + 1.5, 0), WARM);
  bay(out, F, [a, b], [Y.chapel - drop, Y.aisle], { u, half: 2.05, low: 8.7, spring: 13, rise: 3.3 }, detail, { lights: 3 });
  if (detail > 0) battlement(out, F, a, b, Y.aisle, Y.aisle + 1.3, 0.35, detail);
  if (detail > 1) fbox(out, 'trim', G, a, b, Y.chapel - 0.35, Y.chapel + 0.05, 0, 0.25, PALE, { bottom: true });
}

function aislePier(out, s, x, detail) {
  if (detail === 0) return;
  const F = side(s, AISLE),
    u = x * s;
  buttress(out, F, u, 0.85, -1.5, detail === 1 ? [[14, 4.2]] : [[6.2, 4.4], [12.6, 3.7], [17, 2.4]], detail, { slope: 1.2 });
  const at = F.P(u, 0, 1.3);
  pinnacle(out, [at[0], at[2]], 0.62, 16.5, 20.4, 26, detail);
}

function vessels(out, detail) {
  const eave = HIGH;
  for (const s of [-1, 1]) {
    const H = side(s, HIGH),
      F = side(s, AISLE),
      G = side(s, CHAPEL);
    for (const edges of [CLERE, CLERE_E]) {
      edges.slice(1).forEach((b, i) => clerestory(out, H, span(edges[i], b, s), detail));
      edges.slice(1, -1).forEach((x) => pier(out, H, x * s, detail));
    }
    pier(out, H, APSE * s, detail);
    for (const edges of [NAVE, CHOIR]) edges.slice(1).forEach((b, i) => aisleBay(out, F, G, span(edges[i], b, s), detail));
    for (const x of [...NAVE.slice(1, -1), ...CHOIR.slice(1, -1)]) aislePier(out, s, x, detail);
    // The nave roof between the towers rests on plain walls.
    flat(out, 'stone', H, ...span(-52, -42.1, s), 6, Y.eave, 0, STONE);
    // The chapels stop against the towers' last buttresses.
    {
      const E = west(NAVE[0]),
        [a, b] = span(AISLE, CHAPEL, s);
      flat(out, 'stone', E, a, b, -1.5, Y.chapel, 0, STONE);
      tri(out, 'stone', E.P(a, Y.chapel, 0), E.P(b, Y.chapel, 0), E.P(AISLE * s, Y.chapel + 1.5, 0), STONE);
    }
    // Copper roofs of the aisles, with valleys where the transept's own aisles meet them.
    const p = (x, w, y) => [x, y, AXIS + s * w];
    const face = (a, b, c, d) => (s > 0 ? quad4(out, 'copper', a, b, c, d, COPPER) : quad4(out, 'copper', b, a, d, c, COPPER));
    const cut = (a, b, c) => (s > 0 ? tri(out, 'copper', a, b, c, COPPER) : tri(out, 'copper', b, a, c, COPPER));
    const lo = Y.aisle,
      W = AISLE,
      hi = Y.lean;
    const [l, r] = [CROSS - HIGH, CROSS + HIGH];
    face(p(-42.1, W, lo), p(-8.5, W, lo), p(-8.5, HIGH, hi), p(-42.1, HIGH, hi));
    face(p(22.6, W, lo), p(APSE, W, lo), p(APSE, HIGH, hi), p(22.6, HIGH, hi));
    cut(p(-8.5, W, lo), p(l, HIGH, hi), p(-8.5, HIGH, hi));
    cut(p(22.6, W, lo), p(22.6, HIGH, hi), p(r, HIGH, hi));
    face(p(-8.5, W, lo), p(-8.5, ARM, lo), p(l, ARM, hi), p(l, HIGH, hi));
    face(p(22.6, ARM, lo), p(22.6, W, lo), p(r, HIGH, hi), p(r, ARM, hi));
    // Slate slopes, meeting the transept's in valleys.
    const slope = (a, b, c, d) => (s > 0 ? quad4(out, 'slate', a, b, c, d, SLATE) : quad4(out, 'slate', b, a, d, c, SLATE_DARK));
    slope(p(-51.6, eave, Y.eave), p(CROSS - eave, eave, Y.eave), p(CROSS, 0, Y.ridge), p(-51.6, 0, Y.ridge));
    slope(p(CROSS + eave, eave, Y.eave), p(APSE, eave, Y.eave), p(APSE, 0, Y.ridge), p(CROSS, 0, Y.ridge));
    const arm = (a, b, c, d) => (s > 0 ? quad4(out, 'slate', a, b, c, d, SLATE_DARK) : quad4(out, 'slate', b, a, d, c, SLATE));
    arm(p(CROSS - eave, eave, Y.eave), p(CROSS - eave, ARM - 0.4, Y.eave), p(CROSS, ARM - 0.4, Y.ridge), p(CROSS, 0, Y.ridge));
    arm(p(CROSS + eave, ARM - 0.4, Y.eave), p(CROSS + eave, eave, Y.eave), p(CROSS, 0, Y.ridge), p(CROSS, ARM - 0.4, Y.ridge));
    if (detail > 1) {
      for (const e of [-1, 1]) beam(out, 'copper', p(CROSS + e * eave, eave, Y.eave + 0.3), p(CROSS, 0, Y.ridge + 0.05), 0.42, 0.2, CREST);
      // Copper lucarnes low on the slate.
      for (const x of [-38.6, -25, -11, 18, 32]) {
        const L = side(s, 6.4),
          u = x * s;
        tri(out, 'copper', L.P(u - 0.75, 33.6, 0.5), L.P(u + 0.75, 33.6, 0.5), L.P(u, 36.4, 0.5), COPPER_DARK);
        tri(out, 'copper', L.P(u + 0.75, 33.6, 0.5), L.P(u, 36.4, -1.6), L.P(u, 36.4, 0.5), COPPER);
        tri(out, 'copper', L.P(u, 36.4, -1.6), L.P(u - 0.75, 33.6, 0.5), L.P(u, 36.4, 0.5), COPPER);
      }
    }
  }
  apseEnd(out, detail);
  // Metal cresting along the ridges, the crossing's gilded finial and the cross over the apse.
  if (detail > 0) {
    const crest = (F, a, b) => {
      fbox(out, 'copper', F, a, b, Y.ridge - 0.35, Y.ridge + (detail === 3 ? 0.35 : 1), -0.36, 0, CREST);
      if (detail < 3) return;
      const n = Math.round((b - a) / 1.1);
      for (let i = 0; i < n; i++) {
        const u = a + ((b - a) * (i + 0.5)) / n;
        tri(out, 'copper', F.P(u - 0.4, Y.ridge + 0.3, -0.12), F.P(u + 0.4, Y.ridge + 0.3, -0.12), F.P(u, Y.ridge + 1.5, -0.12), CREST);
        tri(out, 'copper', F.P(u + 0.4, Y.ridge + 0.3, -0.24), F.P(u - 0.4, Y.ridge + 0.3, -0.24), F.P(u, Y.ridge + 1.5, -0.24), CREST);
      }
    };
    crest(facade([0, AXIS + 0.18], [1, 0]), -51, APSE - 0.4);
    crest(facade([CROSS - 0.18, AXIS], [0, 1]), -ARM + 0.6, -0.3);
    crest(facade([CROSS - 0.18, AXIS], [0, 1]), 0.3, ARM - 0.6);
    finial(out, [CROSS, Y.ridge, AXIS], 4.4, detail, 'copper', rgb('c9b46a'));
    finial(out, [APSE, Y.ridge, AXIS], 4.4, detail, 'copper', CREST);
  }
}

function apseEnd(out, detail) {
  const high = apse(HIGH),
    roof = high;
  const lo = Y.aisle;
  // The ambulatory's copper runs out from the five sides to a square end.
  const rim = [
    [APSE, AXIS - AISLE],
    [43.8, AXIS - AISLE],
    [43.8, AXIS - 4.6],
    [43.8, AXIS + 4.6],
    [43.8, AXIS + AISLE],
    [APSE, AXIS + AISLE],
  ];
  for (let i = 0; i < 5; i++) {
    const { F, length } = edge(high[i], high[i + 1]);
    clerestory(out, F, [0, length], detail);
    if (i && detail > 0) {
      fbox(out, 'stone', F, length - 0.45, length + 0.35, 20.6, 33.4, -0.4, 0.7, STONE);
      const d = [high[i][0] - APSE, high[i][1] - AXIS].map((v) => v / HIGH);
      pinnacle(out, [high[i][0] + d[0] * 0.3, high[i][1] + d[1] * 0.3], 0.55, 33.2, 35.4, 40.2, detail);
    }
    tri(out, 'slate', [roof[i + 1][0], Y.eave, roof[i + 1][1]], [roof[i][0], Y.eave, roof[i][1]], [APSE, Y.ridge, AXIS], i % 2 ? SLATE : SLATE_DARK);
    if (detail > 1 && i) beam(out, 'copper', [roof[i][0], Y.eave + 0.3, roof[i][1]], [APSE, Y.ridge + 0.05, AXIS], 0.36, 0.2, CREST);
    quad4(out, 'copper', [rim[i + 1][0], lo, rim[i + 1][1]], [rim[i][0], lo, rim[i][1]], [high[i][0], Y.lean, high[i][1]], [high[i + 1][0], Y.lean, high[i + 1][1]], COPPER);
  }
  // East wall of the ambulatory and the stepped corners.
  const E = east(43.8);
  flat(out, 'stone', E, -AISLE, AISLE, -1.5, Y.aisle, 0, STONE);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [-CHAPEL, -AISLE] : [AISLE, CHAPEL];
    flat(out, 'stone', E, a, b, -1.5, Y.chapel, 0, STONE);
    const p = [E.P(a, Y.chapel, 0), E.P(b, Y.chapel, 0)];
    const q = E.P(s > 0 ? b : a, Y.chapel + 1.5, 0);
    tri(out, 'stone', p[0], p[1], q, STONE);
    if (detail > 0) battlement(out, E, ...(s > 0 ? [-AISLE, -6] : [6, AISLE]), Y.aisle, Y.aisle + 1.3, 0.3, detail);
    // Round-capped stair turret at the corner.
    const at = [43.2, AXIS + s * 15.4];
    const n = pick(detail, 4, 6, 8, 8);
    if (detail === 0) continue;
    if (detail < 2) {
      lathe(out, 'stone', at, [[-1.5, 1.4, 1.4], [27.3, 1.3, 1.3]], n, STONE, { rotation: Math.PI / n, capTop: true });
      continue;
    }
    lathe(out, 'stone', at, [[-1.5, 1.5, 1.5], [22.5, 1.5, 1.5], [22.6, 1.8, 1.8], [23.2, 1.8, 1.8]], n, STONE, { rotation: Math.PI / n });
    lathe(out, 'trim', at, [[23.2, 1.8, 1.8], [23.5, 1.2, 1.2], [26.6, 1.1, 1.1], [26.8, 1.35, 1.35], [27.3, 1.35, 1.35]], n, PALE, { rotation: Math.PI / n, capTop: true });
  }
}

// ----------------------------------------------------------------------------------------- transepts

function transept(out, s, detail) {
  const F = side(s, ARM),
    c = CROSS * s;
  const half = HIGH;
  portal(out, F, [c - half, c + half], 13.4, { u: c, half: 3.6, spring: 6.4, apex: 11.8, door: 2.1, depth: 2.6, lintel: 5.3 }, detail, { gable: { top: 19.4, reach: 0.7, drop: 0.7, out: 1, tip: 2 } });
  const top = (u) => 46.4 - Math.abs(u - c) * 1.55;
  bay(out, F, [c - half, c + half], [13.4, top], { u: c, half: 4.3, low: 14.4, spring: 25.2, rise: 7.2 }, detail, { depth: 1, lights: 6 });
  // The gable's edges and back over the roof.
  for (const e of [-1, 1]) {
    const [a, b] = e > 0 ? [0.4, -0.9] : [-0.9, 0.4];
    quad4(out, 'trim', F.P(c + e * half, top(c + half), a), F.P(c + e * half, top(c + half), b), F.P(c, top(c), b), F.P(c, top(c), a), PALE);
    if (detail > 1) {
      const p = [F.P(c, top(c) - 0.8, 0.4), F.P(c + e * half, top(c + half) - 0.8, 0.4), F.P(c + e * half, top(c + half), 0.4), F.P(c, top(c), 0.4)];
      quad4(out, 'trim', ...(e > 0 ? p : [p[1], p[0], p[3], p[2]]), PALE);
      const q = [F.P(c, top(c) - 0.8, 0.4), F.P(c + e * half, top(c + half) - 0.8, 0.4), F.P(c + e * half, top(c + half) - 0.8, 0), F.P(c, top(c) - 0.8, 0)];
      quad4(out, 'trim', ...(e > 0 ? [q[1], q[0], q[3], q[2]] : q), SHADE);
      if (detail === 3) {
        const o = F.P(e, 0, 0),
          z = F.P(0, 0, 0);
        crockets(out, F.P(c + e * half, top(c + half), 0), F.P(c, top(c), 0), [o[0] - z[0], 0, o[2] - z[2]], 10, 0.5);
      }
    }
  }
  tri(out, 'trim', F.P(c + half, top(c + half), -0.9), F.P(c - half, top(c + half), -0.9), F.P(c, top(c), -0.9), WARM);
  quad4(out, 'trim', F.P(c + half, 31, -0.9), F.P(c - half, 31, -0.9), F.P(c - half, top(c + half), -0.9), F.P(c + half, top(c + half), -0.9), WARM);
  finial(out, F.P(c, top(c), -0.2), 2.4, detail);
  if (detail > 1) {
    // The row of niches at the eaves line, and tracery circles in the gable.
    const n = 10;
    for (let i = 0; i < n; i++) {
      const u = c - half + 1.8 + ((2 * half - 3.6) * i) / (n - 1);
      if (Math.abs(u - c) < 2.4) continue;
      pane(out, 'trim', F, arch({ u, half: 0.4, low: 30.4, spring: 32, rise: 0.7 }, detail === 3 ? 2 : 1), 0.07, SHADE);
    }
    for (const [u, y, r] of [[0, 39, 1.3], [-2.7, 36, 0.8], [2.7, 36, 0.8]]) {
      const m = detail === 3 ? 10 : 6;
      fan(out, 'trim', Array.from({ length: m }, (_, i) => {
        const t = (i / m) * 2 * Math.PI;
        return F.P(c + u + r * Math.cos(t), y + r * Math.sin(t), 0.07);
      }), PIERCED);
      hoop(out, F, c + u, y, r, 0.16, m, 0.26);
    }
  }
  // Aisle ends and the aisles' outer walls.
  for (const e of [-1, 1]) {
    const x0 = CROSS + e * half,
      x1 = e < 0 ? -8.5 : 22.6;
    const [a, b] = span(Math.min(x0, x1), Math.max(x0, x1), s);
    bay(out, F, [a, b], [-1.5, Y.aisle], { u: (a + b) / 2, half: 1.8, low: 5.4, spring: 12, rise: 3 }, detail, { lights: 3 });
    if (detail > 0) battlement(out, F, a, b, Y.aisle, Y.aisle + 1.3, 0.35, detail);
    const S = e < 0 ? west(x1) : east(x1),
      k = e < 0 ? s : -s;
    const [p, q] = span(AISLE, ARM, k);
    bay(out, S, [p, q], [-1.5, Y.aisle], { u: (p + q) / 2, half: 1.8, low: 5.4, spring: 12, rise: 3 }, detail, { lights: 3 });
    if (detail > 0) battlement(out, S, p, q, Y.aisle, Y.aisle + 1.3, 0.35, detail);
    // Clerestory over the transept's aisles: two windows a side.
    const C = e < 0 ? west(x0) : east(x0);
    for (const [w0, w1] of [[HIGH, 15.2], [15.2, ARM]]) clerestory(out, C, span(w0, w1, k), detail);
    pier(out, C, 15.2 * k, detail);
    // Octagonal stair turrets either side of the front, and smaller ones at the outer corners.
    const n = pick(detail, 4, 6, 8, 8);
    const z = AXIS + s * (ARM - 0.2);
    const turret = (x, r, y, tip) => {
      if (detail < 2) return lathe(out, 'stone', [x, z], [[-1.5, r, r], [y + 3, r, r], [tip, 0, 0]], detail ? 6 : 4, STONE, { rotation: Math.PI / (detail ? 6 : 4) });
      lathe(out, 'stone', [x, z], [[-1.5, r, r], [y, r, r]], n, STONE, { rotation: Math.PI / n });
      lathe(out, 'trim', [x, z], [[y, r, r], [y + 0.1, r * 1.2, r * 1.2], [y + 0.8, r * 1.2, r * 1.2], [y + 0.9, r * 0.85, r * 0.85], [y + 3.4, r * 0.8, r * 0.8], [y + 3.5, r * 0.98, r * 0.98], [tip, 0, 0]], n, PALE, { rotation: Math.PI / n });
      if (detail < 3) return;
      for (const h of [6.8, 13.4, 20.6, 28]) if (h < y - 1) lathe(out, 'trim', [x, z], [[h, r, r], [h + 0.05, r + 0.18, r + 0.18], [h + 0.4, r + 0.18, r + 0.18], [h + 0.7, r, r]], n, PALE, { rotation: Math.PI / n });
      lathe(out, 'trim', [x, z], [[tip - 1.3, 0.12, 0.12], [tip - 0.8, 0.4, 0.4], [tip + 0.2, 0.05, 0.05]], 4, PALE);
      if (detail === 3)
        for (let i = 0; i < n; i++) {
          const t = (i / n) * 2 * Math.PI,
            v = [Math.cos(t), Math.sin(t)];
          const T = facade([x + v[0] * r * 0.8, z + v[1] * r * 0.8], [v[1], -v[0]]);
          const h = r * 0.24;
          pane(out, 'trim', T, arch({ u: 0, half: h, low: y + 1.1, spring: y + 2.5, rise: h * 1.6 }, 1), 0.06, SHADE);
        }
    };
    turret(x0, 1.45, 34.4, 47);
    if (detail > 0) turret(x1, 1.2, 19, 30);
  }
}

// ------------------------------------------------------------------------- Lady Chapel and side chapels

function ladyChapel(out, detail) {
  const w = 5.3,
    wall = 16.8,
    ridge = 25,
    x0 = 43.8;
  // North to south round the east end.
  const plan = [[x0, -w], [51.4, -w], [57.2, -w], [62.4, -w], [65.6, -2.5], [65.6, 2.5], [62.4, w], [57.2, w], [51.4, w], [x0, w]].map(([x, z]) => [x, AXIS + z]);
  const edges = plan.slice(1).map((q, i) => [plan[i], q]);
  for (const [i, [p, q]] of edges.entries()) {
    const { F, length } = edge(p, q);
    const half = Math.min(1.75, length * 0.33);
    const win = { u: length / 2, half, low: 6.6, spring: 12.6, rise: half * 1.6 };
    const hidden = i === 0 || i === edges.length - 1;
    if (hidden) flat(out, 'stone', F, 0, length, -1.5, wall, 0, STONE);
    else {
      bay(out, F, [0, length], [-1.5, wall], win, detail, { lights: 3, depth: 0.7 });
      if (detail > 0) gablet(out, F, win, half + 0.5, 12.8, 19.8, [-0.2, 0.45], detail, { leaves: 4, leaf: 0.36, tip: 1.1, clear: wall });
    }
    if (detail > 0) battlement(out, F, 0, length, wall, wall + 1.2, 0.3, detail);
    if (detail > 1) fbox(out, 'trim', F, 0, length, 5.6, 6.1, 0, 0.3, PALE, { bottom: true });
  }
  // Buttresses at the angles.
  for (let i = 1; detail > 0 && i + 1 < plan.length; i++) {
    const p = plan[i];
    const n = edges.slice(i - 1, i + 1).map(([a, b]) => {
      const v = [b[1] - a[1], -(b[0] - a[0])],
        l = Math.hypot(...v);
      return [v[0] / l, v[1] / l];
    });
    const m = [n[0][0] + n[1][0], n[0][1] + n[1][1]],
      l = Math.hypot(...m);
    const v = [m[0] / l, m[1] / l];
    const F = facade(p, [v[1], -v[0]]);
    buttress(out, F, 0, 0.55, -1.5, detail === 1 ? [[15, 1.4]] : [[7.2, 1.9], [13.2, 1.5], [16.2, 0.95]], detail, { slope: 1.3 });
    if (detail > 0) {
      const at = F.P(0, 0, 0.35);
      pinnacle(out, [at[0], at[2]], 0.42, 16, 18.2, 21.8, detail);
    }
  }
  // Steep copper roof with its hipped end.
  const lip = 0;
  const e = [[x0, -w], [62.4, -w], [65.6, -2.5], [65.6, 2.5], [62.4, w], [x0, w]].map(([x, z]) => [x, wall, AXIS + z]);
  const A = [x0, ridge, AXIS],
    B = [59.8, ridge, AXIS];
  quad4(out, 'copper', e[1], e[0], A, B, COPPER);
  quad4(out, 'copper', e[5], e[4], B, A, COPPER);
  for (const [i, j] of [[1, 2], [2, 3], [3, 4]]) tri(out, 'copper', e[j], e[i], B, i === 2 ? COPPER : COPPER_DARK);
  tri(out, 'copper', e[5], e[0], A, COPPER_DARK);
  if (detail > 1) {
    fbox(out, 'copper', facade([0, AXIS + 0.12], [1, 0]), 54, 59.6, ridge - 0.2, ridge + 0.7, -0.24, 0, COPPER_DARK);
    // The Virgin on the roof's point.
    lathe(out, 'copper', [B[0], B[2]], [[ridge - 0.3, 0.6, 0.6], [ridge + 1.2, 0.35, 0.35], [ridge + 1.3, 0.55, 0.55], [ridge + 1.6, 0.3, 0.3], [ridge + 2.9, 0.4, 0.4], [ridge + 3.1, 0.16, 0.16], [ridge + 3.6, 0.2, 0.2], [ridge + 3.9, 0.05, 0.05]], 6, COPPER_DARK);
    const seams = detail === 3 ? 22 : 0;
    for (let i = 1; i < seams; i++) {
      const x = x0 + ((59.8 - x0) * i) / seams;
      for (const s of [-1, 1]) beam(out, 'copper', [x, wall + 0.36, AXIS + s * (w - lip)], [x, ridge + 0.02, AXIS + s * 0.05], 0.07, 0.09, COPPER_DARK);
    }
  }
  fleche(out, [52.5, AXIS], ridge, detail);
}

/** The copper flèche: an open lantern of two stages and a needle. */
function fleche(out, [x, z], y, detail) {
  const n = detail < 2 ? 4 : 8,
    turn = { rotation: Math.PI / n };
  if (detail < 2) {
    lathe(out, 'copper', [x, z], [[y - 1.6, 1.5, 1.5], [y + 6, 1.1, 1.1], [y + 18.6, 0.04, 0.04]], n, FLECHE, turn);
    return;
  }
  lathe(out, 'copper', [x, z], [[y - 1.6, 1.7, 1.7], [y + 0.8, 1.45, 1.45], [y + 0.9, 1.7, 1.7], [y + 1.2, 1.7, 1.7]], n, FLECHE, { ...turn, capTop: true });
  lathe(out, 'copper', [x, z], [[y + 1.2, 0.55, 0.55], [y + 7, 0.45, 0.45]], 4, rgb('2f4a40'));
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + (i * Math.PI) / 4,
      p = [x + 1.35 * Math.cos(a), z + 1.35 * Math.sin(a)];
    lathe(out, 'copper', p, [[y + 1.2, 0.2, 0.2], [y + 6.6, 0.15, 0.15], [y + 6.8, 0.3, 0.3], [y + 8.8, 0.03, 0.03]], 4, FLECHE);
  }
  for (const [h, r] of [[y + 4, 1.45], [y + 6.6, 1.4]]) lathe(out, 'copper', [x, z], [[h, r * 0.6, r * 0.6], [h, r, r], [h + 0.35, r, r], [h + 0.35, r * 0.6, r * 0.6]], n, FLECHE, turn);
  lathe(out, 'copper', [x, z], [[y + 6.9, 0.95, 0.95], [y + 8.6, 0.8, 0.8], [y + 17.4, 0.1, 0.1]], n, FLECHE, turn);
  lathe(out, 'copper', [x, z], [[y + 16.6, 0.1, 0.1], [y + 17.2, 0.4, 0.4], [y + 17.6, 0.08, 0.08], [y + 19, 0.05, 0.05]], 6, FLECHE);
  if (detail === 3)
    for (let k = 0; k < 6; k++)
      for (let i = 0; i < 4; i++) {
        const q = y + 9 + k * 1.3,
          a = Math.PI / 8 + (i * Math.PI) / 2,
          r = 0.8 * (1 - (k * 1.3 + 0.4) / 9.4) + 0.12;
        lathe(out, 'copper', [x + r * Math.cos(a), z + r * Math.sin(a)], [[q - 0.1, 0.16, 0.16], [q + 0.3, 0.02, 0.02]], 3, FLECHE);
      }
}

function sideChapel(out, s, detail) {
  const at = [46.7, AXIS + s * 8.4],
    apo = 4,
    wall = 12.6;
  if (detail === 0) {
    lathe(out, 'stone', at, [[-1.5, 4.3, 4.3], [wall + 0.6, 4.3, 4.3]], 6, STONE);
    lathe(out, 'copper', at, [[wall + 0.6, 4.3, 4.3], [18.4, 0, 0]], 6, COPPER);
    return;
  }
  octagon(at, apo, (F, half, k) => {
    // The faces against the ambulatory and the Lady Chapel stay plain.
    const a = (k * Math.PI) / 4,
      inside = Math.cos(a) < -0.5 || Math.sin(a) * s < -0.5;
    const win = { u: 0, half: 0.95, low: 5.6, spring: 9.2, rise: 1.7 };
    if (inside) flat(out, 'stone', F, -half, half, -1.5, wall, 0, STONE);
    else {
      bay(out, F, [-half, half], [-1.5, wall], win, detail, { lights: 2, depth: 0.45 });
      if (detail > 0) gablet(out, F, win, 1.35, 9.4, 16.2, [-0.3, 0.4], detail, { leaves: 3, leaf: 0.3, tip: 1, clear: wall });
    }
    if (detail > 0) battlement(out, F, -half, half, wall, wall + 1, 0.25, detail);
    if (detail > 1 && !inside) {
      const b = a + Math.PI / 8,
        r = apo / Math.cos(Math.PI / 8) + 0.1;
      pinnacle(out, [at[0] + r * Math.cos(b), at[1] + r * Math.sin(b)], 0.36, -1.5, 14, 18, Math.min(detail, 2));
    }
  });
  const R = apo / Math.cos(Math.PI / 8);
  lathe(out, 'copper', at, [[wall, R, R], [16.6, 0.9, 0.9], [19.4, 0.06, 0.06]], 8, COPPER, { rotation: Math.PI / 8 });
}

/** The underside, so nothing shows through where the ground dips. */
function underside(out) {
  const y = -1.45;
  for (const [x0, x1, w] of [
    [-52.2, 43.7, CHAPEL - 0.05],
    [-8.4, 22.5, ARM - 0.05],
    [43.7, 64.5, 5.2],
  ])
    quad4(out, 'paving', [x0, y, AXIS - w], [x1, y, AXIS - w], [x1, y, AXIS + w], [x0, y, AXIS + w], GRANITE);
}

function build(out, detail) {
  underside(out);
  for (const s of [-1, 1]) tower(out, s, detail);
  front(out, detail);
  vessels(out, detail);
  for (const s of [-1, 1]) transept(out, s, detail);
  ladyChapel(out, detail);
  for (const s of [-1, 1]) sideChapel(out, s, detail);
}

const rawLevel = (detail) => (out) => build(out, detail);
export const raw = { skyline: rawLevel(0), district: rawLevel(1), street: rawLevel(2), closeup: rawLevel(3) };
const over = { over: ['glass', 'door', 'trim'] };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), over);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), over);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), over);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), over);
