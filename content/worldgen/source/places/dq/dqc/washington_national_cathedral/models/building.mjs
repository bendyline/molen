/**
 * Washington National Cathedral on Mount St. Alban, George Bodley, Henry Vaughan and Philip Frohman's
 * limestone Gothic of 1907-1990: the west front with its deep central recess and rose, under towers of
 * 71 m; a nine-bay nave with double aisles and massive stepped flying buttresses; the transepts with
 * their roses, porch and south portal; the 92 m central tower; the choir and three-sided apse; and the
 * cloister and administration wing on the north side. Drawn finished, as before the 2011 earthquake.
 *
 * Frame (footprint.json): +X runs along the church to the apse, +Z to the south transept, so the west
 * front faces -X. The church's axis is the line z = AXIS; `w` below is a distance from it, and the
 * transept's axis is x = CX. Y = 0 is 114.3 m above sea level: the hill falls 5 m from west to north
 * east, so walls start at BASE and the west door stands at WEST. Bay lines and roofs are read from the
 * District's orthophoto, storey heights from the published ones and photographs, all listed in the
 * facts. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
};

const STONE = rgb('cfc8b8'),
  WARM = rgb('c0b8a7'),
  PALE = rgb('d9d3c6'),
  SHADE = rgb('8f897c'),
  RECESS = rgb('b7af9f'),
  PIERCED = rgb('7b766b'),
  GRANITE = rgb('b1aca2');
const LEAD = rgb('a9b1b6'),
  LEAD_DARK = rgb('9aa3a9'),
  RUST = rgb('a3918b'),
  AISLE_LEAD = rgb('a19c96');
const GLASS = rgb('3a4046'),
  GLASS_MID = rgb('4c5154'),
  GLASS_FAR = rgb('676864'),
  LOUVRE = rgb('46433d'),
  PORCH = rgb('6b665c'),
  BRONZE = rgb('5f4a33');
const STAINED = ['3f4f66', '4f4356', '43524f', '5a4240'].map(rgb);

const AXIS = 1.2,
  CX = 1.45;
const BASE = -5,
  WEST = 3.9; // the west doors' floor
const HIGH = 7.7, // clerestory walls of nave, choir and transepts
  AISLE = 15.6, // inner aisle wall
  OUTER = 20.9, // the nave's low outer aisles
  ARM = 32.2; // transept fronts
const Y = { outer: 11.2, aisle: 19.8, lean: 24.2, eave: 34.8, ridge: 43.8 };
const NAVE = [-69.8, -62.6, -55.7, -48.7, -41.8, -34.8, -27.9, -21, -14.6, CX - 7.6];
const CHOIR = [CX + 7.6, 17.2, 23.6, 30.4, 37.2, 43.9, 50.7, 57.3];
const ARMS = [HIGH, AISLE, 23.2, ARM];
const TA = [-14.6, 17.6]; // outer walls of the transept's aisles
const FRONT = -86.3,
  TOWER_X = -79.7,
  TOWER_W = 13.3;

const pick = (detail, ...values) => values[detail];
/** The south (+1) or north (-1) face at a distance w from the axis; u is x times s. */
const side = (s, w) => facade([0, AXIS + s * w], [s, 0]);
/** A face looking west; u is the distance south of the axis. */
const west = (x) => facade([x, AXIS], [0, 1]);
/** A face looking east; u is the distance north of the axis. */
const east = (x) => facade([x, AXIS], [0, -1]);
const span = (a, b, s) => (s > 0 ? [a, b] : [-b, -a]);
/** A box between x0..x1 and distances w0..w1 on one side of the axis. */
const sbox = (out, slot, s, [x0, x1], [w0, w1], [y0, y1], color, options) => {
  const z = [AXIS + s * w0, AXIS + s * w1].sort((a, b) => a - b);
  abox(out, slot, [x0, y0, z[0]], [x1, y1, z[1]], color, { bottom: false, ...options });
};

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

/** A string course: its face, top and underside, u0..u1, y0..y1, d0..d1. */
function ledge(out, F, u0, u1, y0, y1, d0, d1, color = PALE) {
  flat(out, 'trim', F, u0, u1, y0, y1, d1, color);
  quad4(out, 'trim', F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  quad4(out, 'trim', F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
}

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
    if (detail === 3) {
      const l = x - w / 2,
        r = x + w / 2,
        top = head + step * 0.3;
      quad4(out, 'trim', F.P(r, low, d + 0.1), F.P(r, low, d - 0.14), F.P(r, top, d - 0.14), F.P(r, top, d + 0.1), WARM);
      quad4(out, 'trim', F.P(l, low, d - 0.14), F.P(l, low, d + 0.1), F.P(l, top, d + 0.1), F.P(l, top, d - 0.14), WARM);
      flat(out, 'trim', F, l, r, low, top, d + 0.1, PALE);
    } else flat(out, 'trim', F, x - w / 2, x + w / 2, low, head + step * 0.3, d, PALE);
  }
  const n = 2;
  for (let i = 0; detail === 3 && i < lights; i++) {
    const c = u - half + (i + 0.5) * step;
    const p = pointedArch(step / 2, step * 0.72, n);
    for (let k = 0; k + 1 < p.length; k++)
      strip(out, F, [c + p[k][0], head + p[k][1]], [c + p[k + 1][0], head + p[k + 1][1]], d, w);
  }
  const m = detail === 3 ? 8 : 5,
    small = 6;
  if (detail === 2 && half < 1.4) return;
  if (detail === 2) return hoop(out, F, u, spring + rise * (lights < 3 ? 0.3 : 0.4), half * 0.42, d, m, w * 1.4);
  if (lights < 3) return hoop(out, F, u, spring + rise * 0.3, half * 0.42, d, m, w);
  hoop(out, F, u, spring + rise * 0.46, half * 0.36, d, m, w);
  for (const s of [-1, 1]) hoop(out, F, u + s * half * 0.45, spring + rise * 0.1, half * 0.27, d, small, w);
  if (half > 1.5)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * Math.PI,
        r = half * 0.36;
      strip(out, F, [u + 0.1 * r * Math.cos(a), spring + rise * 0.46 + 0.1 * r * Math.sin(a)], [u + r * Math.cos(a), spring + rise * 0.46 + r * Math.sin(a)], d, 0.09);
    }
}

/**
 * One bay of wall with a pointed window sunk in it; from afar the glass lies on the wall. `fill` is
 * what closes it: a slot and its colours close by and at street level. No lights, no tracery.
 */
function bay(out, F, [a, b], [y0, y1], win, detail, { slot = 'stone', color = STONE, depth = 0.55, d = 0, lights = 3, far = GLASS_FAR, fill = ['glass', GLASS, GLASS_MID] } = {}) {
  const steps = pick(detail, 1, 1, 2, win.half < 1 ? 3 : 4);
  const o = arch(win, steps);
  if (detail < 2) {
    if (typeof y1 === 'function') pierced(out, slot, F, [a, b], [y0, y1], o, d, color);
    else flat(out, slot, F, a, b, y0, y1, d, color);
    pane(out, fill[0], F, o, d + (typeof y1 === 'function' ? -0.04 : 0.12), far);
    return;
  }
  if (detail === 2 && typeof y1 !== 'function') {
    flat(out, slot, F, a, b, y0, y1, d, color);
    pane(out, fill[0], F, o, d + 0.1, fill[2]);
    if (lights) tracery(out, F, win, d + 0.18, lights, detail);
    return;
  }
  pierced(out, slot, F, [a, b], [y0, y1], o, d, color);
  const inner = arch({ ...win, half: win.half - 0.22, rise: win.rise * (1 - 0.22 / win.half), low: win.low + 0.3 }, steps);
  reveal(out, 'trim', F, o, inner, d, d - depth, WARM);
  // The sloping sill.
  quad4(out, 'trim', F.P(win.u - win.half, win.low, d), F.P(win.u + win.half, win.low, d), F.P(win.u + win.half - 0.22, win.low + 0.3, d - depth), F.P(win.u - win.half + 0.22, win.low + 0.3, d - depth), PALE);
  pane(out, fill[0], F, inner, d - depth, fill[1]);
  if (lights) tracery(out, F, { ...win, half: win.half - 0.22, rise: win.rise * (1 - 0.22 / win.half), low: win.low + 0.3 }, d - depth + 0.16, lights, detail);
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
    lathe(out, slot, [x, z], [[y0, r * 1.1, r * 1.1], [top, 0, 0]], 4, color, turn);
    return;
  }
  if (detail === 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r * 1.08, r * 1.08], [top, 0, 0]], 4, color, turn);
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

/** The little gabled roof on a buttress, its ridge running out from the wall. */
function gabledCap(out, F, [L, R], [y, top], [d0, d1], o = 0) {
  const u = (L + R) / 2;
  tri(out, 'trim', F.P(L - o, y, d1 + o), F.P(R + o, y, d1 + o), F.P(u, top, d1 + o), PALE);
  quad4(out, 'trim', F.P(R + o, y, d1 + o), F.P(R + o, y, d0), F.P(u, top, d0), F.P(u, top, d1 + o), PALE);
  quad4(out, 'trim', F.P(L - o, y, d0), F.P(L - o, y, d1 + o), F.P(u, top, d1 + o), F.P(u, top, d0), PALE);
  tri(out, 'trim', F.P(R + o, y, d0), F.P(L - o, y, d0), F.P(u, top, d0), PALE);
}

/** A stepped buttress: each stage [top, depth] slopes back to the next; the last ends in a gable. */
function buttress(out, F, u, half, base, stages, detail, { back = -0.4, color = STONE, slope = 1.5, cap = true, gabled = false } = {}) {
  let y = base;
  stages.forEach(([top, d], i) => {
    const next = i + 1 < stages.length ? stages[i + 1][1] : null;
    const L = u - half,
      R = u + half;
    flat(out, 'stone', F, L, R, y, top, d, color);
    quad4(out, 'stone', F.P(R, y, d), F.P(R, y, back), F.P(R, top, back), F.P(R, top, d), color);
    quad4(out, 'stone', F.P(L, y, back), F.P(L, y, d), F.P(L, top, d), F.P(L, top, back), color);
    if (next !== null && gabled && detail > 1) gabledCap(out, F, [L, R], [top, top + half * 1.7], [next, d]);
    else if (next !== null) {
      const h = top + slope * (d - next);
      const lip = detail === 3 ? 0.12 : 0;
      quad4(out, 'trim', F.P(L - lip, top - lip, d + lip), F.P(R + lip, top - lip, d + lip), F.P(R + lip, h, next), F.P(L - lip, h, next), PALE);
      tri(out, 'stone', F.P(R, top, d), F.P(R, top, next), F.P(R, h, next), color);
      tri(out, 'stone', F.P(L, top, next), F.P(L, top, d), F.P(L, h, next), color);
      if (lip) flat(out, 'trim', F, L - lip, R + lip, top - lip - 0.3, top - lip, d + lip, PALE);
    } else if (cap) {
      gabledCap(out, F, [L, R], [top, top + half * 2], [back, d], detail === 3 ? 0.1 : 0);
    } else quad4(out, 'trim', F.P(L, top, d), F.P(R, top, d), F.P(R, top, back), F.P(L, top, back), PALE);
    y = top;
  });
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
function portal(out, F, [a, b], y1, { u, half, spring, apex, door, depth, lintel }, detail, { d = 0, floor = WEST, base = BASE, doors = 2, dark = WARM } = {}) {
  if (detail === 0) {
    flat(out, 'stone', F, a, b, base, y1, d, STONE);
    pane(out, 'glass', F, arch({ u, half: half * 0.85, low: floor, spring, rise: (apex - spring) * 0.85 }, 1), d + 0.2, rgb('7a7263'));
    return;
  }
  const steps = pick(detail, 1, 1, 3, 5),
    rise = apex - spring;
  const outline = (k) => {
    const h = half + (door - half) * k;
    return arch({ u, half: h, low: floor, spring, rise: (rise * h) / half }, steps);
  };
  pierced(out, 'stone', F, [a, b], [base, y1], outline(0), d, STONE);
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
        lathe(out, 'trim', [x, z], [[floor, 0.2, 0.2], [floor + 0.5, 0.12, 0.12], [spring - 0.7, 0.12, 0.12], [spring - 0.05, 0.27, 0.27]], 5, PALE, { capTop: true });
      }
  }
  const back = outline(1);
  pane(out, 'trim', F, [[u - door, lintel], ...back.slice(1, -1), [u + door, lintel]], d - depth, detail < 2 ? SHADE : dark);
  flat(out, 'door', F, u - door, u + door, floor, lintel, d - depth, BRONZE);
  flat(out, 'paving', F, a, b, base, floor, d + 0.12, GRANITE);
  quad4(out, 'paving', F.P(a, floor, d + 0.12), F.P(b, floor, d + 0.12), F.P(b, floor, d - depth), F.P(a, floor, d - depth), GRANITE);
  if (detail > 1) {
    fbox(out, 'trim', F, u - door, u + door, lintel - 0.1, lintel + 0.45, d - depth, d - depth + 0.4, PALE);
    // Carved figures in rows over the lintel.
    for (let row = 0; detail === 3 && row < 2; row++) {
      const y = lintel + 0.7 + row * (spring - lintel + (rise * door) / half - 1.4) * 0.42,
        w = door * (row ? 0.62 : 0.86),
        n = row ? 5 : 7;
      for (let i = 0; i < n; i++) {
        const c = u - w + (2 * w * (i + 0.5)) / n;
        fbox(out, 'trim', F, c - (w / n) * 0.55, c + (w / n) * 0.55, y, y + (spring - lintel) * 0.34, d - depth, d - depth + 0.22, PALE);
      }
    }
    if (detail === 3)
      for (let i = 0; i <= doors; i++) {
        const c = u - door * 0.95 + (door * 1.9 * i) / doors;
        fbox(out, 'trim', F, c - 0.14, c + 0.14, floor, lintel - 0.1, d - depth, d - depth + 0.24, WARM);
      }
  }
}

/** Several windows side by side on one stretch of wall, the wall shared out halfway between them. */
function row(out, F, [a, b], ys, wins, detail, options) {
  if (!wins.length) return flat(out, 'stone', F, a, b, ys[0], ys[1], 0, STONE);
  const cut = [a, ...wins.slice(1).map((w, i) => (w.u + wins[i].u) / 2), b];
  if (detail < 2 && typeof ys[1] !== 'function') {
    // One wall behind them all keeps the far levels light.
    flat(out, 'stone', F, a, b, ys[0], ys[1], 0, STONE);
    for (const w of wins) pane(out, options?.fill?.[0] ?? 'glass', F, arch(w, 1), 0.12, options?.far ?? GLASS_FAR);
    return;
  }
  wins.forEach((win, i) => bay(out, F, [cut[i], cut[i + 1]], ys, win, detail, options));
}

const disc = (out, slot, F, u, y, r, d, n, color) =>
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI + Math.PI / 2;
      return F.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
    }),
    color,
  );

/** The two faces of a merlon, for street level. */
function parapet(out, F, a, b, y, Yt, d) {
  flat(out, 'trim', F, a, b, y, Yt, d, WARM);
  quad4(out, 'trim', F.P(b, y, d - 0.35), F.P(a, y, d - 0.35), F.P(a, Yt, d - 0.35), F.P(b, Yt, d - 0.35), WARM);
}

/** A pierced parapet: upright slots between two rails. */
function balustrade(out, F, a, b, y, Yt, d, detail, every = 0.8) {
  if (detail === 0) return;
  if (detail === 1 && Yt - y < 2) return;
  fbox(out, 'trim', F, a, b, y, Yt, d - 0.35, d, WARM, { bottom: detail < 3 });
  if (detail === 1) return;
  const n = detail === 3 ? Math.max(2, Math.round((b - a) / every)) : 1;
  const step = (b - a) / n,
    h = Yt - y;
  for (let i = 0; i < n; i++) {
    const c = a + step * (i + 0.5);
    flat(out, 'trim', F, c - step * 0.28, c + step * 0.28, y + h * 0.24, y + h * 0.8, d + 0.05, detail === 3 ? PIERCED : SHADE);
  }
  if (detail < 3) return;
  fbox(out, 'trim', F, a, b, Yt - 0.02, Yt + 0.18, d - 0.42, d + 0.12, PALE);
  ledge(out, F, a, b, y - 0.28, y + 0.04, d - 0.42, d + 0.18);
}

/** A crenellated parapet. */
function crenel(out, F, a, b, y, d, detail, h = 1.5) {
  if (detail < 2) return;
  fbox(out, 'trim', F, a, b, y, y + h * 0.5, d - 0.35, d, WARM, { bottom: detail < 3 });
  const n = Math.max(1, Math.round((b - a) / (detail === 3 ? 2.1 : 4.6))),
    step = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const c = a + step * (i + 0.5);
    if (detail === 3) fbox(out, 'trim', F, c - step * 0.31, c + step * 0.31, y + h * 0.5, y + h, d - 0.35, d, WARM);
    else parapet(out, F, c - step * 0.31, c + step * 0.31, y + h * 0.5, y + h, d);
  }
  if (detail === 3) ledge(out, F, a, b, y - 0.3, y, d - 0.4, d + 0.18);
}

/** An arcade of little arches in front of a wall or free on a roof's edge, y0 to y1, its face at d. */
function gallery(out, F, a, b, y0, y1, n, d, detail, { gabled = false, back = 0, deep = PIERCED } = {}) {
  const step = (b - a) / n,
    half = step * 0.31,
    low = y0 + (y1 - y0) * 0.14,
    spring = y0 + (y1 - y0) * 0.66;
  fbox(out, 'trim', F, a, b, y0, y1, back, d, STONE);
  if (detail === 0) return;
  if (detail === 1) return flat(out, 'trim', F, a + step * 0.2, b - step * 0.2, low, spring, d + 0.1, SHADE);
  for (let i = 0; i < n; i++) {
    const u = a + step * (i + 0.5);
    pane(out, 'trim', F, arch({ u, half, low, spring, rise: half * 1.7 }, detail === 3 ? 2 : 1), d + 0.05, deep);
    if (gabled) {
      const top = y1 + step * 0.55;
      tri(out, 'trim', F.P(u - step * 0.46, y1 - step * 0.35, d + 0.16), F.P(u + step * 0.46, y1 - step * 0.35, d + 0.16), F.P(u, top, d + 0.16), PALE);
      quad4(out, 'trim', F.P(u + step * 0.46, y1 - step * 0.35, d + 0.16), F.P(u + step * 0.46, y1 - step * 0.35, d - 0.3), F.P(u, top, d - 0.3), F.P(u, top, d + 0.16), PALE);
      quad4(out, 'trim', F.P(u - step * 0.46, y1 - step * 0.35, d - 0.3), F.P(u - step * 0.46, y1 - step * 0.35, d + 0.16), F.P(u, top, d + 0.16), F.P(u, top, d - 0.3), PALE);
    }
    if (detail < 3) continue;
    // The mullion in each arch and the shaft between two.
    flat(out, 'trim', F, u - 0.07, u + 0.07, low, spring + half * 0.8, d + 0.1, PALE);
    if (i) fbox(out, 'trim', F, u - step / 2 - 0.1, u - step / 2 + 0.1, low - 0.1, spring + half, d - 0.05, d + 0.16, PALE);
  }
  if (detail < 3) return;
  if (!gabled) ledge(out, F, a, b, y1 - 0.25, y1 + 0.08, back, d + 0.18);
  ledge(out, F, a, b, y0 - 0.3, y0 + 0.05, back, d + 0.2);
}

/** A convex profile in the plane of F, thickened t either side of it. `open` lists edges left out. */
function fin(out, slot, F, profile, t, color, open = []) {
  fan(out, slot, profile.map(([u, y]) => F.P(u, y, t)), color);
  fan(out, slot, profile.slice().reverse().map(([u, y]) => F.P(u, y, -t)), color);
  profile.forEach(([u, y], i) => {
    if (open.includes(i)) return;
    const [v, Yv] = profile[(i + 1) % profile.length];
    quad4(out, slot, F.P(u, y, t), F.P(u, y, -t), F.P(v, Yv, -t), F.P(v, Yv, t), color);
  });
}

/** A gabled cap lying along F from u0 to u1, hanging a little over a fin of half thickness t. */
function finCap(out, F, u0, u1, y, h, t, detail) {
  const o = detail === 3 ? 0.14 : 0.05,
    T = t + o,
    A = (u, Y0, d) => F.P(u, Y0, d);
  quad4(out, 'trim', A(u0 - o, y, T), A(u1 + o, y, T), A(u1 + o, y + h, 0), A(u0 - o, y + h, 0), SHADE);
  quad4(out, 'trim', A(u1 + o, y, -T), A(u0 - o, y, -T), A(u0 - o, y + h, 0), A(u1 + o, y + h, 0), SHADE);
  tri(out, 'trim', A(u1 + o, y, T), A(u1 + o, y, -T), A(u1 + o, y + h, 0), PALE);
  tri(out, 'trim', A(u0 - o, y, -T), A(u0 - o, y, T), A(u0 - o, y + h, 0), PALE);
}

/**
 * A flying buttress. F runs out from the vessel's axis: u is a distance from it. The arm springs from
 * the clerestory at u = HIGH to a pinnacled pier standing in the aisle wall at `at`; outside that the
 * pier steps down to the ground, its steps roofed with little gables. `nave` piers go on over the outer aisle.
 */
function flyer(out, F, at, detail, { nave = false, foot = BASE, arm = true } = {}) {
  const t = nave ? 0.72 : 0.68;
  const reach = nave ? OUTER + 1.6 - AISLE : 4,
    p = (list) => list.map(([u, y]) => [at + u, y]);
  if (detail === 0) return fin(out, 'stone', F, p([[-0.1, foot], [reach + 2, foot], [-0.1, 30]]), t, STONE, [0]);
  if (detail === 1) fin(out, 'stone', F, p([[-0.1, foot], [reach, foot], [reach, 14.6], [reach * 0.55, 25.6], [-0.1, 27.7]]), t, STONE, [0]);
  else if (nave) {
    fin(out, 'stone', F, p([[-0.1, 10.5], [3.8, 10.5], [3.8, 26.2], [1, 26.2], [-0.1, 27.7]]), t, STONE, [0]);
    finCap(out, F, at + 1.9, at + 3.8, 26.2, 1.5, t, detail);
    fin(out, 'stone', F, p([[3.8, 10.5], [6.1, 10.5], [6.1, 19.4], [4.5, 19.4], [3.8, 23.2]]), t * 0.92, STONE, [0, 4]);
    finCap(out, F, at + 4.5, at + 6.1, 19.4, 1.4, t * 0.92, detail);
    fin(out, 'stone', F, p([[5.2, foot], [7, foot], [7, 13.4], [6.1, 14.9], [5.2, 14.9]]), t * 0.92, STONE, [0, 4]);
  } else {
    fin(out, 'stone', F, p([[-0.1, foot], [2.7, foot], [2.7, 25.4], [0.9, 25.4], [-0.1, 27.7]]), t, STONE, [0]);
    finCap(out, F, at + 1.2, at + 2.7, 25.4, 1.5, t, detail);
    fin(out, 'stone', F, p([[2.7, foot], [4, foot], [4, 15.6], [2.7, 18.4]]), t * 0.92, STONE, [0, 3]);
    finCap(out, F, at + 2.9, at + 4, 15.6, 1.3, t * 0.92, detail);
  }
  if (detail === 3) fin(out, 'trim', F, p([[reach - 0.4, foot], [reach + 0.35, foot], [reach + 0.35, foot + 8], [reach - 0.4, foot + 8.7]]), t + 0.2, WARM, [0, 3]);
  const c = F.P(at + 0.55, 0, 0);
  pinnacle(out, [c[0], c[2]], 0.52, 25, 32.3, 36.8, detail);
  if (!arm) return;
  const n = pick(detail, 1, 1, 2, 6),
    w = 0.42;
  const high = 31.9,
    low = 27.6;
  const top = (k) => high + (low - high) * k;
  const under = (k) => top(k) - 1 - 3.4 * k * k * k - 0.8 * Math.pow(1 - k, 3);
  const u = (k) => HIGH - 0.1 + (at - HIGH + 0.1) * k;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    quad4(out, 'trim', F.P(u(a), under(a), w), F.P(u(b), under(b), w), F.P(u(b), top(b), w), F.P(u(a), top(a), w), STONE);
    quad4(out, 'trim', F.P(u(b), under(b), -w), F.P(u(a), under(a), -w), F.P(u(a), top(a), -w), F.P(u(b), top(b), -w), STONE);
    quad4(out, 'trim', F.P(u(a), under(a), -w), F.P(u(b), under(b), -w), F.P(u(b), under(b), w), F.P(u(a), under(a), w), WARM);
  }
  const lip = w + (detail === 3 ? 0.14 : 0);
  quad4(out, 'trim', F.P(u(0), top(0), lip), F.P(u(1), top(1), lip), F.P(u(1), top(1), -lip), F.P(u(0), top(0), -lip), SHADE);
}

/** A gable end standing between d0 and d1, its raking edges coped. */
function gableEnd(out, F, c, half, y, top, [d0, d1], detail, { leaves = 0 } = {}) {
  tri(out, 'stone', F.P(c - half, y, d1), F.P(c + half, y, d1), F.P(c, top, d1), STONE);
  tri(out, 'stone', F.P(c + half, y, d0), F.P(c - half, y, d0), F.P(c, top, d0), WARM);
  const o = detail > 1 ? 0.14 : 0;
  quad4(out, 'trim', F.P(c + half, y, d1 + o), F.P(c + half, y, d0 - o), F.P(c, top, d0 - o), F.P(c, top, d1 + o), PALE);
  quad4(out, 'trim', F.P(c - half, y, d0 - o), F.P(c - half, y, d1 + o), F.P(c, top, d1 + o), F.P(c, top, d0 - o), PALE);
  if (o)
    for (const s of [-1, 1]) {
      const q = [F.P(c, top - 0.7, d1 + o), F.P(c + s * half, y - 0.7, d1 + o), F.P(c + s * half, y, d1 + o), F.P(c, top, d1 + o)];
      quad4(out, 'trim', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), PALE);
    }
  if (detail < 3 || !leaves) return;
  const z = F.P(0, 0, 0);
  for (const s of [-1, 1]) {
    const e = F.P(s, 0, 0);
    crockets(out, F.P(c + s * half, y, (d0 + d1) / 2), F.P(c, top, (d0 + d1) / 2), [e[0] - z[0], 0, e[2] - z[2]], leaves, 0.5);
  }
}

/** A big corner pinnacle: a shaft with blind panels, four small pinnacles round its foot, the spire. */
function cluster(out, at, half, y0, y1, top, detail) {
  if (detail < 2) return lathe(out, 'trim', at, [[y0, half * 1.7, half * 1.7], [top, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
  pinnacle(out, at, half, y0, y1, top, detail);
  if (detail < 3) return;
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const r = half * 1.02;
    pinnacle(out, [at[0] + dx * r, at[1] + dz * r], half * 0.27, y0, y0 + (y1 - y0) * 0.55, y0 + (y1 - y0) * 1.15, 2);
  }
  for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const F = facade([at[0] - az * half, at[1] + ax * half], [ax, az]);
    pane(out, 'trim', F, arch({ u: 0, half: half * 0.42, low: y0 + 0.6, spring: y1 - half * 1.5, rise: half * 0.7 }, 2), 0.05, SHADE);
  }
}

/** Plain small windows in a row: dark panes with a sill. */
function lights(out, F, a, b, low, spring, n, half, detail) {
  if (detail === 0) return;
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    if (detail < 3) {
      flat(out, 'glass', F, u - half * 0.94, u + half * 0.94, low, spring + half * 0.8, 0.07, GLASS_MID);
      continue;
    }
    pane(out, 'glass', F, arch({ u, half, low, spring, rise: half * 1.3 }, 2), 0.07, GLASS);
    flat(out, 'trim', F, u - 0.07, u + 0.07, low, spring + half * 0.7, 0.12, PALE);
    quad4(out, 'trim', F.P(u - half - 0.2, low - 0.25, 0.2), F.P(u + half + 0.2, low - 0.25, 0.2), F.P(u + half + 0.2, low, 0.06), F.P(u - half - 0.2, low, 0.06), PALE);
  }
}

// --------------------------------------------------------------------------------------- west front

/** One face of a west tower's lower block, 13.2 m wide about c. */
function blockFace(out, F, c, kind, detail) {
  const a = c - 6.6,
    b = c + 6.6;
  if (kind === 'portal') portal(out, F, [a, b], 15, { u: c, half: 2.7, spring: 8.7, apex: 13.4, door: 1.5, depth: 2.6, lintel: 7.4 }, detail, { doors: 1 });
  else bay(out, F, [a, b], [BASE, 15], { u: c, half: 1.9, low: 6.4, spring: 10.8, rise: 2.6 }, detail, { lights: 3 });
  flat(out, 'stone', F, a, b, 15, 19.8, 0, STONE);
  const blind = (u) => ({ u: c + u, half: 2.05, low: 19.8, spring: 28.8, rise: 4.2 });
  row(out, F, [a, b], [19.8, 35.8], [blind(-2.45), blind(2.45)], detail, { depth: 1.4, lights: 0, fill: ['stone', RECESS, RECESS], far: RECESS });
  if (detail > 1) {
    // Balcony over the door, and slits in the blind arches.
    if (kind === 'portal') gallery(out, F, c - 5.1, c + 5.1, 14.8, 18.2, 7, 0.75, detail);
    balustrade(out, F, c - 5.1, c + 5.1, 18.2, 19.5, 0.85, detail);
    for (const u of [-2.45, 2.45]) for (const y of [20.4, 23.4, 26.4]) flat(out, 'glass', F, c + u + 0.7, c + u + 0.95, y, y + 1.4, detail === 3 ? -1.33 : 0.16, LOUVRE);
    fbox(out, 'trim', F, c - 0.2, c + 0.2, 19.8, 29, -0.1, 0.3, PALE);
  }
  for (const u of [-2.6, 2.6]) gallery(out, F, c + u - 2.45, c + u + 2.45, 35.8, 40.4, 4, 0.55, detail);
}

function westTower(out, s, detail) {
  const c = AXIS + s * TOWER_W,
    X = TOWER_X;
  const front = west(FRONT),
    outer = side(s, TOWER_W + 6.6);
  const [w0, w1] = [TOWER_W - 6.6, TOWER_W + 6.6];
  if (detail === 0) {
    sbox(out, 'stone', s, [FRONT - 1.4, -73.1], [w0, w1 + 1.4], [BASE, 40.4], STONE);
    for (const [F, u] of [[front, s * TOWER_W], [outer, X * s]]) {
      pane(out, 'glass', F, arch({ u, half: 2.2, low: WEST, spring: 8, rise: 3 }, 1), 1.6, rgb('7a7263'));
      flat(out, 'stone', F, u - 4, u + 4, 20, 31.5, 1.6, RECESS);
    }
  } else {
    blockFace(out, front, s * TOWER_W, 'portal', detail);
    blockFace(out, outer, X * s, 'window', detail);
    flat(out, 'stone', east(-73.1), ...span(w0, w1, -s), 8, 40.4, 0, STONE);
    flat(out, 'stone', facade([0, AXIS + s * w0], [-s, 0]), ...span(FRONT, -73.1, -s), 33, 40.4, 0, STONE);
    quad4(out, 'lead', [FRONT, 40.38, c + 6.6], [-73.1, 40.38, c + 6.6], [-73.1, 40.38, c - 6.6], [FRONT, 40.38, c - 6.6], AISLE_LEAD);
    // Stepped buttresses with gabled set-offs, on the front and on the outer side.
    const steps = detail === 1 ? [[26, 2.4], [40.2, 1.4]] : [[12.6, 2.6], [26.6, 2], [40.2, 1.3]];
    const at = [[front, s * 7.1], [front, s * 18.6], [outer, (FRONT + 1.3) * s], [outer, -74.4 * s]];
    for (const [F, u] of at) buttress(out, F, u, 1.25, BASE, steps, detail, { gabled: true });
    // The canted stair turret between the two corner buttresses.
    const ring = [[FRONT, w1], [FRONT - 1.75, w1], [FRONT, w1 + 1.75]].map(([x, w]) => [x, AXIS + s * w]);
    const [p, q] = s > 0 ? [ring[1], ring[2]] : [ring[2], ring[1]];
    const F = wallFace(p, q),
      L = F.length;
    const win = { u: L / 2, half: 0.7, low: 20, spring: 30.5, rise: 1.6 };
    if (detail > 1) {
      flat(out, 'stone', F, 0, L, BASE, 19.8, 0, STONE);
      bay(out, F, [0, L], [19.8, 40.4], win, detail, { depth: 0.35, lights: 0, fill: ['stone', RECESS, RECESS] });
      crenel(out, F, -0.2, L + 0.2, 17.2, 0.5, detail, 1.6);
      for (const y of [6, 9, 12, 15]) flat(out, 'glass', F, L / 2 - 0.13, L / 2 + 0.13, y, y + 1.1, 0.05, LOUVRE);
      balustrade(out, F, 0, L, 40.4, 41.8, 0.1, detail);
    } else flat(out, 'stone', F, 0, L, BASE, 40.4, 0, STONE);
    tri(out, 'lead', [p[0], 40.4, p[1]], [q[0], 40.4, q[1]], [FRONT, 40.4, AXIS + s * w1], AISLE_LEAD);
    if (detail > 1)
      for (const [F2, u] of at) {
        const e = F2.P(u, 0, 0.35);
        pinnacle(out, [e[0], e[2]], 0.5, 41, 44, 47.4, 2);
      }
  }
  upperTower(out, [X, c], detail);
}

/** The belfry stage: paired tall windows, clasping buttresses, pierced parapet and eight pinnacles. */
function upperTower(out, [x, z], detail) {
  const h = 5.8;
  const wins = [-2.05, 2.05].map((u) => ({ u, half: 1.2, low: 49.4, spring: 56.8, rise: 2.4 }));
  if (detail === 0) abox(out, 'stone', [x - h - 0.5, 40.4, z - h - 0.5], [x + h + 0.5, 63.6, z + h + 0.5], STONE, { bottom: false });
  for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const F = facade([x - az * h, z + ax * h], [ax, az]);
    if (detail === 0) {
      for (const w of wins) flat(out, 'glass', F, w.u - 1.1, w.u + 1.1, w.low, w.spring + 1.4, 0.62, GLASS_FAR);
      continue;
    }
    row(out, F, [-h, h], [40.4, 62], wins, detail, { depth: 0.9, lights: 2, far: rgb('6d6a62') });
    const clasps = detail === 1 ? [[62, 0.6]] : [[50, 1.15], [62, 0.5]];
    for (const e of [-1, 1]) {
      buttress(out, F, e * (h - 0.95), 1.05, 40.4, clasps, detail, { cap: false });
      if (detail < 2) continue;
      const p = F.P(e * (h - 0.95), 0, 0.75);
      pinnacle(out, [p[0], p[2]], 0.42, 49.6, 52.6, 56.6, 2);
    }
    if (detail > 1) {
      for (const w of wins) {
        for (const e of [-0.55, 0.55]) flat(out, 'glass', F, w.u + e - 0.16, w.u + e + 0.16, 44.4, 47.2, 0.06, LOUVRE);
        if (detail === 3) {
          fbox(out, 'trim', F, w.u - 1.2, w.u + 1.2, 52.8, 53.6, -0.9, -0.55, PALE);
          for (let i = 0; i < 6; i++) flat(out, 'trim', F, w.u - 0.98, w.u + 0.98, 50.3 + i * 1.15, 50.42 + i * 1.15, -0.86, SHADE);
        }
      }
      fbox(out, 'trim', F, -0.35, 0.35, 40.4, 62, 0, 0.45, STONE);
      for (const y of [48.4, 61.6]) ledge(out, F, -h, h, y, y + 0.4, 0, y > 60 ? 0.62 : 0.25);
    }
    for (const e of detail === 1 ? [0] : [-1, 1]) balustrade(out, F, detail === 1 ? -h : e * 2.45 - 1.95, detail === 1 ? h : e * 2.45 + 1.95, 62, 64.3, 0.4, detail);
    const m = F.P(0, 0, 0.15);
    if (detail > 1) pinnacle(out, [m[0], m[2]], 0.42, 61.8, 65.2, 69.4, detail);
  }
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) cluster(out, [x + dx * (h - (detail ? 0.6 : 0.75)), z + dz * (h - (detail ? 0.6 : 0.75))], 1, detail ? 61.8 : 63.5, 68, 74.6, detail);
  if (detail > 0) quad4(out, 'lead', [x - h, 62, z + h], [x + h, 62, z + h], [x + h, 62, z - h], [x - h, 62, z - h], AISLE_LEAD);
  if (detail > 1) lathe(out, 'lead', [x, z], [[61.9, 5.2, 5.2], [64.4, 0, 0]], 8, LEAD_DARK, { rotation: Math.PI / 8 });
}

function westCentre(out, detail) {
  const F = west(FRONT),
    w = TOWER_W - 6.6;
  const depth = 4;
  const outer = { u: 0, half: 5.4, low: BASE, spring: 25.4, rise: 7.8 };
  if (detail === 0) {
    flat(out, 'stone', F, -w, w, BASE, 40, 0, STONE);
    pane(out, 'glass', F, arch({ ...outer, half: 4.9, low: 19 }, 1), 0.2, rgb('77726a'));
    flat(out, 'glass', F, -2.4, 2.4, WEST, 11, 0.2, rgb('7a7263'));
    return;
  }
  // The deep arch: its orders step back to the recessed wall with door, gallery and rose.
  const steps = pick(detail, 1, 2, 4, 8);
  const outline = (k) => arch({ ...outer, half: 5.4 - k * 0.7, rise: 7.8 - k * 0.9 }, steps);
  pierced(out, 'stone', F, [-w, w], [BASE, 35.8], outline(0), 0, STONE);
  const orders = pick(detail, 1, 1, 2, 4);
  for (let i = 0; i < orders; i++) {
    const a = (i / orders) * 0.45,
      b = ((i + 1) / orders) * 0.45;
    if (detail < 2) reveal(out, 'trim', F, outline(0), outline(1), 0, -depth, WARM);
    else {
      reveal(out, 'trim', F, outline(a / 0.45), outline((a + (b - a) * 0.8) / 0.45), -depth * a, -depth * a - 0.1, PALE);
      reveal(out, 'trim', F, outline((a + (b - a) * 0.8) / 0.45), outline(b / 0.45), -depth * a - 0.1, -depth * b, i % 2 ? WARM : STONE);
    }
  }
  if (detail > 1) reveal(out, 'trim', F, outline(1), outline(1), -depth * 0.45, -depth, WARM);
  const G = west(FRONT + depth),
    inner = outline(1),
    h = 4.7;
  portal(out, G, [-h, h], 14.8, { u: 0, half: 3.7, spring: 8.4, apex: 14, door: 2.1, depth: 1.8, lintel: 7.4 }, detail, {});
  pane(out, 'stone', G, [[-h, 14.8], ...inner.slice(1, -1), [h, 14.8]], 0, STONE);
  // The recess's floor.
  quad4(out, 'paving', F.P(-5.4, WEST, 0), F.P(5.4, WEST, 0), F.P(h, WEST, -depth), F.P(-h, WEST, -depth), GRANITE);
  if (detail > 1) {
    gallery(out, G, -h, h, 14.8, 18.6, 7, 0.7, detail, { gabled: detail === 3 });
    balustrade(out, G, -h, h, 19.4, 20.6, 0.8, detail);
  }
  disc(out, 'glass', G, 0, 25.6, 4.05, 0.06, pick(detail, 6, 8, 16, 24), detail === 3 ? GLASS : GLASS_MID);
  rose(out, G, 0, 25.6, 4.05, 0.3, detail);
  ledge(out, F, -w, w, 35.2, 35.8, 0, 0.3);
  gallery(out, F, -5.8, 5.8, 35.8, 40.6, 7, 0.35, detail, { gabled: true, back: -0.35, deep: LOUVRE });
  if (detail > 1) for (const u of [-6, 6]) flat(out, 'glass', F, u - 0.14, u + 0.14, 32.4, 33.8, 0.05, LOUVRE);
  // Walk behind the gallery, and the nave's gable with its cross.
  quad4(out, 'lead', F.P(-w, 35.8, 0), F.P(w, 35.8, 0), F.P(w, 35.8, -2), F.P(-w, 35.8, -2), AISLE_LEAD);
  gableEnd(out, west(-84.5), 0, HIGH, Y.eave, 44.6, [-0.6, 0.1], detail, { leaves: 0 });
  if (detail > 1) {
    disc(out, 'glass', west(-84.5), 0, 41, 1, 0.2, detail === 3 ? 10 : 6, GLASS);
    hoop(out, west(-84.5), 0, 41, 1.05, 0.28, detail === 3 ? 10 : 6, 0.24);
    if (detail === 3) for (let i = 0; i < 3; i++) strip(out, west(-84.5), [Math.cos((i * Math.PI) / 3), 41 + Math.sin((i * Math.PI) / 3)], [-Math.cos((i * Math.PI) / 3), 41 - Math.sin((i * Math.PI) / 3)], 0.26, 0.12);
    const [cx, , cz] = west(-84.5).P(0, 0, -0.25);
    finial(out, [cx, 44.5, cz], 2.6, detail);
    if (detail === 3) fbox(out, 'trim', west(-84.5), -0.75, 0.75, 45.9, 46.25, -0.4, -0.1, PALE, { bottom: true });
  }
}

/** Steps up from the drive before the three west doors. */
function westSteps(out, detail) {
  const n = pick(detail, 1, 2, 4, 5);
  for (let i = 0; i < n; i++) {
    const y = WEST - 0.14 - ((n - 1 - i) * 0.75) / n,
      o = (n - 1 - i) * (3.6 / n);
    abox(out, 'paving', [-90.4 - o, BASE, AXIS - 20.6 - o * 0.5], [-86, y, AXIS + 20.6 + o * 0.5], GRANITE);
  }
}

/** The low halls either side of the west towers: a gabled wing, and flat roofs in its corner. */
function westHall(out, s, detail) {
  const x = [-80.9, -74.6],
    w1 = s < 0 ? 38.9 : 38.2,
    c = -77.75;
  if (detail === 0) {
    sbox(out, 'stone', s, x, [19.9, w1], [BASE, 11], STONE);
    gableRoof(out, 'lead', [c, AXIS + s * 19.9], [c, AXIS + s * w1], 6.3, 11, 14.1, LEAD, { overhang: 0, endSlot: 'stone', endColor: STONE, ends: [false, true] });
    return sbox(out, 'stone', s, [-74.6, -61], [OUTER, 33.6], [BASE, 9.4], STONE);
  }
  const E = facade([c, AXIS + s * w1], [s, 0]);
  if (detail < 2) flat(out, 'stone', E, -3.15, 3.15, BASE, 11, 0, STONE);
  bay(out, E, [-3.15, 3.15], [BASE, detail < 2 ? BASE + 0.1 : 11], { u: 0, half: 1.35, low: 5.6, spring: 8, rise: 1.8 }, detail, { lights: 3, depth: 0.45 });
  gableEnd(out, E, 0, 3.15, 11, 14.4, [-0.6, 0.05], detail);
  for (const [F, k] of [[west(x[0]), s], [east(x[1]), -s]]) {
    const [a, b] = span(19.9, w1, k);
    const n = 3,
      step = (b - a) / n;
    const wins = Array.from({ length: n }, (_, i) => ({ u: a + step * (i + 0.5), half: 1.25, low: 6.2, spring: 8, rise: 1.7 }));
    row(out, F, [a, b], [BASE, 11], wins, detail, { lights: 3, depth: 0.45 });
    balustrade(out, F, a, b, 11, 12, 0.15, detail, 0.7);
    if (detail === 3) for (let i = 1; i < n; i++) buttress(out, F, a + step * i, 0.4, BASE, [[8.6, 0.9]], 2);
  }
  const p = (e, w, y) => [c + e * 3.15, y, AXIS + s * w];
  for (const e of [-1, 1]) {
    const q = [p(e, 19.8, 11), p(e, w1, 11), p(0, w1, 14.1), p(0, 19.8, 14.1)];
    quad4(out, 'lead', ...(e * s > 0 ? [q[1], q[0], q[3], q[2]] : q), LEAD);
  }
  const flatX = s < 0 ? [-74.6, -60.3] : [-74.6, -62.2],
    flatW = s < 0 ? 32.6 : 35;
  sbox(out, 'stone', s, flatX, [OUTER, flatW], [BASE, 9.4], STONE);
  sbox(out, 'lead', s, [flatX[0], flatX[1] - 0.3], [OUTER + 0.1, flatW - 0.3], [9.4, 9.46], AISLE_LEAD);
  if (detail > 1) {
    const F = side(s, flatW),
      G = east(flatX[1]);
    crenel(out, F, ...span(...flatX, s), 9.4, 0.05, detail, 1);
    crenel(out, G, ...span(OUTER + 0.6, flatW, -s), 9.4, 0.05, detail, 1);
    const [a, b] = span(...flatX, s);
    lights(out, F, a + 0.5, b - 0.5, 5.4, 7.2, 5, 0.5, detail);
    const [m, n] = span(OUTER + 1, flatW, -s);
    lights(out, G, m, n, 5.4, 7.2, 4, 0.5, detail);
  }
}

// ------------------------------------------------------------------------------- nave, choir and apse

/** One clerestory bay; the choir and transepts have crenellations and pinnacles, the nave slots. */
function clerestory(out, F, [a, b], detail, { nave = false, lights: n = 3 } = {}) {
  const u = (a + b) / 2,
    half = Math.min(2.3, (b - a) * 0.33);
  if (detail === 0) return flat(out, 'glass', F, u - half * 0.9, u + half * 0.9, 25.4, 32.2, 0.15, GLASS_FAR);
  bay(out, F, [a, b], [23.4, Y.eave], { u, half, low: 25.4, spring: 30.2, rise: half * 1.4 }, detail, { lights: n, depth: 0.6 });
  if (nave) {
    balustrade(out, F, a + (detail === 3 ? 0.3 : 0), b - (detail === 3 ? 0.3 : 0), Y.eave, 36.1, 0.2, detail, 0.7);
    if (detail === 3) fbox(out, 'trim', F, b - 0.32, b + 0.32, 33.2, 36.25, -0.2, 0.28, STONE);
  } else crenel(out, F, a, b, Y.eave, 0.2, detail);
}

/** Pilaster between two clerestory bays, with a pinnacle over the parapet except on the nave. */
function parapetPinnacle(out, F, u, detail) {
  if (detail === 0) return;
  const at = F.P(u, 0, 0.15);
  if (detail === 3) fbox(out, 'stone', F, u - 0.5, u + 0.5, 23.4, 35, -0.2, 0.55, STONE);
  pinnacle(out, [at[0], at[2]], 0.46, detail > 1 ? 34.8 : 33, 37.6, 41.6, detail);
}

function vessels(out, detail) {
  for (const s of [-1, 1]) {
    const H = side(s, HIGH),
      A = side(s, AISLE),
      O = side(s, OUTER);
    // Clerestories. The nave's walls run on, plain, between the towers.
    NAVE.slice(1).forEach((b, i) => clerestory(out, H, span(NAVE[i], b, s), detail, { nave: true }));
    flat(out, 'stone', H, ...span(FRONT + 1.8, detail ? NAVE[0] : CX - 7.6, s), 24, Y.eave, 0, STONE);
    if (detail === 0) {
      flat(out, 'stone', H, ...span(CX + 7.6, 57.3, s), 23.4, Y.eave, 0, STONE);
      flat(out, 'stone', A, ...span(-73.1, TA[0], s), 11, Y.aisle, 0, STONE);
      flat(out, 'stone', O, ...span(-73.1, TA[0], s), BASE, Y.outer, 0, STONE);
      flat(out, 'stone', A, ...span(TA[1], 43.9, s), BASE, Y.aisle, 0, STONE);
    }
    CHOIR.slice(1).forEach((b, i) => clerestory(out, H, span(CHOIR[i], b, s), detail));
    CHOIR.slice(1, -1).forEach((x) => parapetPinnacle(out, H, x * s, detail));
    // Inner aisle wall of the nave over its low outer aisle; the choir's aisle wall down to the ground.
    const aisle = (a, b, low, win) => {
      const [p, q] = span(a, b, s);
      if (detail === 0) return low < 0 && flat(out, 'glass', A, (p + q) / 2 - 1.5, (p + q) / 2 + 1.5, 8, 15.4, 0.15, GLASS_FAR);
      bay(out, A, [p, q], [low, Y.aisle], { u: (p + q) / 2, ...win }, detail, { lights: 2, depth: 0.5 });
      if (detail > 0) balustrade(out, A, p, q, Y.aisle, Y.aisle + 1.1, 0.15, detail, 0.85);
    };
    const bays = NAVE.slice(0, -1);
    bays.slice(1).forEach((b, i) => {
      const a = bays[i];
      aisle(a, b, 10.6, { half: 1.45, low: 13, spring: 16.2, rise: 2.2 });
      const [p, q] = span(a, b, s),
        m = (p + q) / 2;
      const small = { half: 0.72, low: 6.8, spring: 8.6, rise: 1.1 };
      const wins = Math.abs(a - NAVE[0]) < 0.1 ? [{ ...small, u: m, half: 1.5, rise: 1.5 }] : [-1.35, 1.35].map((e) => ({ ...small, u: m + e }));
      if (detail > 0) row(out, O, [p, q], [BASE, Y.outer], wins, detail, { lights: 2, depth: 0.35 });
      if (detail > 1) {
        balustrade(out, O, p, q, Y.outer, Y.outer + 0.9, 0.12, detail, 0.9);
        fbox(out, 'trim', O, p, q, BASE, 4.9, 0, 0.35, WARM);
      }
    });
    const choir = [TA[1], 23.6, 30.4, 37.2, 43.9];
    choir.slice(1).forEach((b, i) => {
      aisle(choir[i], b, BASE, { half: 1.7, low: 8, spring: 13.6, rise: 2.7 });
      const [p, q] = span(choir[i], b, s);
      if (detail > 1) {
        lights(out, A, p + 1.3, q - 1.3, 1.6, 3.2, 1, 0.75, detail);
        ledge(out, A, p, q, 4.6, 5.2, 0, 0.3);
      }
    });
    // Flying buttresses.
    for (const x of NAVE.slice(1, -2)) flyer(out, facade([x, AXIS], [0, s]), AISLE, detail, { nave: true });
    for (const x of choir.slice(1, -1)) flyer(out, facade([x, AXIS], [0, s]), AISLE, detail);
    flyer(out, facade([43.5, AXIS], [0, s]), AISLE, detail);

    // Roofs. Each slope is a quad named from its foot: a, b along the eave, c, d along the top.
    const p = (x, w, y) => [x, y, AXIS + s * w];
    const face = (color, a, b, c, d) => (s > 0 ? quad4(out, 'lead', a, b, c, d, color) : quad4(out, 'lead', b, a, d, c, color));
    const cut = (color, a, b, c) => (s > 0 ? tri(out, 'lead', a, b, c, color) : tri(out, 'lead', b, a, c, color));
    const [l, r] = [CX - 7.6, CX + 7.6];
    const lo = Y.aisle,
      hi = Y.lean;
    const from = detail ? NAVE[0] : -73.1;
    face(AISLE_LEAD, p(from, OUTER, Y.outer), p(TA[0], OUTER, Y.outer), p(TA[0], AISLE, 12.4), p(from, AISLE, 12.4));
    face(RUST, p(from, AISLE, lo), p(TA[0], AISLE, lo), p(TA[0], HIGH, hi), p(from, HIGH, hi));
    cut(AISLE_LEAD, p(TA[0], AISLE, lo), p(l, HIGH, hi), p(TA[0], HIGH, hi));
    face(AISLE_LEAD, p(TA[1], AISLE, lo), p(43.9, AISLE, lo), p(43.9, HIGH, hi), p(TA[1], HIGH, hi));
    cut(AISLE_LEAD, p(TA[1], AISLE, lo), p(TA[1], HIGH, hi), p(r, HIGH, hi));
    face(AISLE_LEAD, p(TA[0], AISLE, lo), p(TA[0], ARM - 1.2, lo), p(l, ARM - 1.2, hi), p(l, HIGH, hi));
    face(AISLE_LEAD, p(TA[1], ARM - 1.2, lo), p(TA[1], AISLE, lo), p(r, HIGH, hi), p(r, ARM - 1.2, hi));
    // High roofs; the nave's lead is old and reddish in its middle.
    const nave = [[FRONT + 1.8, -56, LEAD], [-56, -28, RUST], [-28, l, LEAD]];
    for (const [a, b, color] of nave) face(color, p(a, HIGH, Y.eave), p(b, HIGH, Y.eave), p(b === l ? CX : b, 0, Y.ridge), p(a, 0, Y.ridge));
    face(LEAD, p(r, HIGH, Y.eave), p(57.3, HIGH, Y.eave), p(54.7, 0, Y.ridge), p(CX, 0, Y.ridge));
    const end = ARM - 1.6;
    face(LEAD_DARK, p(l, HIGH, Y.eave), p(l, end, Y.eave), p(CX, end, Y.ridge), p(CX, 0, Y.ridge));
    face(LEAD_DARK, p(r, end, Y.eave), p(r, HIGH, Y.eave), p(CX, 0, Y.ridge), p(CX, end, Y.ridge));
    if (detail === 3) {
      // Standing rolls down the lead.
      const rolls = (x0, x1, n) => {
        for (let i = 1; i < n; i++) {
          const x = x0 + ((x1 - x0) * i) / n,
            e = 0.05;
          const q = [p(x - e, HIGH, Y.eave + 0.07), p(x + e, HIGH, Y.eave + 0.07), p(x + e, 0, Y.ridge + 0.07), p(x - e, 0, Y.ridge + 0.07)];
          quad4(out, 'lead', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), LEAD_DARK);
        }
      };
      rolls(FRONT + 2, l, 44);
      rolls(r, 54.6, 26);
    }
  }
  if (detail > 1) {
    fbox(out, 'lead', facade([0, AXIS + 0.2], [1, 0]), FRONT + 1.8, 54.7, Y.ridge - 0.2, Y.ridge + 0.2, -0.4, 0, LEAD_DARK);
    fbox(out, 'lead', facade([CX - 0.2, AXIS], [0, 1]), -ARM + 1.6, ARM - 1.6, Y.ridge - 0.2, Y.ridge + 0.2, -0.4, 0, LEAD_DARK);
  }
}

function eastEnd(out, detail) {
  // Three sides of the apse, north to south, sheer from the ground.
  const plan = [[43.9, -HIGH], [50.7, -HIGH], [57.3, -HIGH], [62.1, -3.1], [62.1, 3.1], [57.3, HIGH], [50.7, HIGH], [43.9, HIGH]].map(([x, w]) => [x, AXIS + w]);
  const edges = plan.slice(1).map((q, i) => [plan[i], q]);
  const tip = [54.7, Y.ridge, AXIS];
  for (const [i, [a, b]] of edges.entries()) {
    const F = facade(b, [a[0] - b[0], a[1] - b[1]]),
      L = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const straight = i < 2 || i > 4;
    if (straight && detail === 0) flat(out, 'stone', F, 0, L, BASE, 23.4, 0, STONE);
    else if (straight) {
      // Under the last two clerestory bays, which vessels() draws.
      bay(out, F, [0, L], [BASE, 23.4], { u: L / 2, half: 1.5, low: 10, spring: 16, rise: 2.4 }, detail, { lights: 2, depth: 0.5 });
    } else {
      bay(out, F, [0, L], [BASE, Y.eave], { u: L / 2, half: 2, low: 17.5, spring: 30, rise: 3 }, detail, { lights: 3, depth: 0.7 });
      crenel(out, F, 0, L, Y.eave, 0.2, detail);
      tri(out, 'lead', [b[0], Y.eave, b[1]], [a[0], Y.eave, a[1]], tip, i === 3 ? LEAD : LEAD_DARK);
    }
    if (detail > 1) {
      lights(out, F, 0.8, L - 0.8, 0.4, 2.6, 1, 1, detail);
      ledge(out, F, 0, L, 4.6, 5.2, 0, 0.3);
      if (!straight) ledge(out, F, 0, L, 15.6, 16.1, 0, 0.3);
    }
  }
  // End of the choir aisles and the low chapels beyond them.
  for (const s of [-1, 1]) {
    const E = east(43.9);
    const [a, b] = span(HIGH, AISLE, -s);
    flat(out, 'stone', E, a, b, BASE, Y.aisle, 0, STONE);
    const q = [E.P(a, Y.aisle, 0), E.P(b, Y.aisle, 0), E.P(-s * HIGH, Y.lean, 0)];
    tri(out, 'stone', ...q, STONE);
    sbox(out, 'stone', s, [43.9, 49], [HIGH - 0.1, 13], [BASE, 13], STONE);
    if (detail > 1) {
      crenel(out, side(s, 13), ...span(43.9, 49, s), 13, 0.05, detail, 1.1);
      crenel(out, east(49), ...span(HIGH, 13, -s), 13, 0.05, detail, 1.1);
      lights(out, side(s, 13), ...span(44.6, 48.4, s), 6.5, 9.5, 1, 1, detail);
    }
    // Free-standing piers round the apse, tied to it by flyers.
    for (const [from, to] of [
      [[50.7, HIGH], [50.7, 14.4]],
      [[57.3, HIGH], [59.7, 13.4]],
      [[62.1, 3.1], [67.6, 5.2]],
    ]) {
      const dx = to[0] - from[0],
        dw = to[1] - from[1],
        l = Math.hypot(dx, dw);
      const F = facade([from[0] - (dx / l) * HIGH, AXIS + s * (from[1] - (dw / l) * HIGH)], [dx / l, (s * dw) / l]);
      flyer(out, F, HIGH + l - 0.6, detail);
      const c = F.P(HIGH + 0.05, 0, 0);
      if (detail > 1) pinnacle(out, [c[0], c[2]], 0.5, 23, 37.6, 41.6, detail);
    }
  }
  const [cx, , cz] = tip;
  if (detail > 1) {
    fbox(out, 'lead', facade([cx, cz + 0.12], [1, 0]), -0.12, 0.12, Y.ridge, 48.2, -0.24, 0, rgb('7f9a90'));
    fbox(out, 'lead', facade([cx - 0.1, cz], [0, 1]), -1.1, 1.1, 46.6, 46.9, -0.2, 0, rgb('7f9a90'), { bottom: true });
  }
}

// ----------------------------------------------------------------------------------------- transepts

function transept(out, s, detail) {
  const F = side(s, ARM),
    c = CX * s,
    h = 7.6;
  // The front: three lights, the rose in its recess, an arcaded gallery and the gable behind it.
  flat(out, 'stone', F, c - h, c + h, BASE, 14.6, 0, STONE);
  const wins = [-3.6, 0, 3.6].map((u) => ({ u: c + u, half: 0.95, low: 15.6, spring: 19.8, rise: 1.6 }));
  if (detail === 0) flat(out, 'glass', F, c - 4.4, c + 4.4, 16, 21, 0.1, rgb('9a958a'));
  row(out, F, [c - h, c + h], [14.6, 22.4], detail ? wins : [], detail, { lights: 2, depth: 0.6 });
  const hole = { u: c, half: 4.9, low: 23.4, spring: 28.4, rise: 5 };
  bay(out, F, [c - h, c + h], [22.4, Y.eave], hole, detail, { lights: 0, depth: 0.8, fill: ['stone', STONE, STONE], far: RECESS });
  const d = pick(detail, 0.2, 0.2, 0.18, -0.72);
  disc(out, 'glass', F, c, 28.5, 4.1, d, pick(detail, 6, 8, 16, 24), pick(detail, GLASS_FAR, GLASS_FAR, GLASS_MID, GLASS));
  if (detail > 0) rose(out, F, c, 28.5, 4.1, d + 0.2, detail);
  if (detail > 1) ledge(out, F, c - h, c + h, 22.2, 22.8, 0, 0.45);
  if (detail > 0) gallery(out, F, c - 5.9, c + 5.9, Y.eave, 38.7, 12, 0.3, detail, { back: -0.35, gabled: detail === 3, deep: PIERCED });
  const p = (u, w) => [CX + u, Y.eave, AXIS + s * w];
  const q = [p(-h, ARM), p(h, ARM), p(h, ARM - 1.7), p(-h, ARM - 1.7)];
  quad4(out, 'lead', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), AISLE_LEAD);
  const G = side(s, ARM - 1.6);
  gableEnd(out, G, c, h, Y.eave, 45.6, [-0.6, 0.1], detail, { leaves: 0 });
  if (detail > 1) {
    pane(out, 'glass', G, arch({ u: c, half: 0.6, low: 39.4, spring: 41.6, rise: 0.9 }, detail === 3 ? 3 : 1), 0.18, GLASS);
    const [x, , z] = G.P(c, 0, -0.25);
    finial(out, [x, 45.5, z], 2.4, detail);
  }
  // Corner turrets: broad clasping buttresses under clusters of pinnacles.
  for (const e of [-1, 1]) {
    const x = CX + e * 7.3;
    if (detail > 0) sbox(out, 'stone', s, [x - 1.35, x + 1.35], [ARM - 1.6, ARM + 0.9], [BASE, 35], STONE);
    else flat(out, 'stone', e < 0 ? west(CX - h) : east(CX + h), ...span(ARM - 1.2, ARM, -e * s), BASE, 24, 0, STONE);
    const at = [x, AXIS + s * (ARM - 0.3)];
    cluster(out, at, 0.95, detail ? 35 : 34.9, 42.6, 49.6, detail);
    if (detail > 1) {
      const K = side(s, ARM + 0.9),
        u = x * s;
      for (const [y, top] of detail === 3 ? [[9, 0.8], [21.5, 0.45]] : []) buttress(out, K, u, 1, BASE, [[y, top]], detail, { back: -0.1 });
      for (const y of [22.2, 34.6]) ledge(out, K, u - 1.45, u + 1.45, y, y + 0.5, -2.5, 0.12);
      if (detail === 3) pane(out, 'trim', K, arch({ u, half: 0.45, low: 26, spring: 30, rise: 0.8 }, 2), 0.05, SHADE);
    }
  }
  // The aisles either side: raking ends with a window under a small rose, and two bays of side wall.
  for (const e of [-1, 1]) {
    const x0 = CX + e * h,
      x1 = e < 0 ? TA[0] : TA[1];
    const K = side(s, ARM - 1.2);
    const [a, b] = span(Math.min(x0, x1), Math.max(x0, x1), s),
      m = (a + b) / 2;
    const rake = (u) => 21 + ((Y.lean + 0.9 - 21) * Math.abs(u - x1 * s)) / Math.abs(x1 - x0);
    if (detail < 2) {
      quad4(out, 'stone', K.P(a, BASE, 0), K.P(b, BASE, 0), K.P(b, rake(b), 0), K.P(a, rake(a), 0), STONE);
      pane(out, 'glass', K, arch({ u: m, half: 1.6, low: 6.4, spring: 12, rise: 2.4 }, 1), 0.12, GLASS_FAR);
    } else {
      bay(out, K, [a, b], [BASE, rake], { u: m, half: 1.6, low: 6.4, spring: 12, rise: 2.4 }, detail, { lights: 2, depth: 0.6 });
      disc(out, 'glass', K, m, 18, 0.95, 0.06, detail === 3 ? 10 : 6, detail === 3 ? GLASS : GLASS_MID);
      hoop(out, K, m, 18, 1.05, 0.12, detail === 3 ? 10 : 6, 0.3);
      ledge(out, K, a, b, 4.6, 5.2, 0, 0.3);
    }
    const top = [K.P(a, rake(a), 0), K.P(b, rake(b), 0), K.P(b, rake(b), -0.5), K.P(a, rake(a), -0.5)];
    quad4(out, 'trim', ...top, PALE);
    const S = e < 0 ? west(x1) : east(x1),
      k = e < 0 ? s : -s;
    if (detail === 0) {
      flat(out, 'stone', S, ...span(AISLE, ARM - 1.2, k), BASE, Y.aisle, 0, STONE);
      flat(out, 'stone', e < 0 ? west(x0) : east(x0), ...span(HIGH, ARM, k), 23.4, Y.eave, 0, STONE);
    }
    for (const [w0, w1] of [[AISLE, 23.2], [23.2, ARM - 1.2]]) {
      const [g, i] = span(w0, w1, k);
      if (detail === 0) continue;
      bay(out, S, [g, i], [BASE, Y.aisle], { u: (g + i) / 2, half: 1.7, low: 6.4, spring: 12, rise: 2.5 }, detail, { lights: 3, depth: 0.6 });
      if (detail > 1) {
        gallery(out, S, g + 0.6, i - 0.6, 16.4, 19.2, 5, 0.12, detail, { deep: SHADE });
        ledge(out, S, g, i, 4.6, 5.2, 0, 0.3);
      }
      balustrade(out, S, g, i, Y.aisle, Y.aisle + 1.2, 0.15, detail, 0.85);
    }
    // Clerestory of the arm, and its flyers.
    const C = e < 0 ? west(x0) : east(x0);
    ARMS.slice(1).forEach((w1, i) => clerestory(out, C, span(ARMS[i], w1 === ARM ? ARM - 1.5 : w1, k), detail));
    ARMS.slice(1, -1).forEach((w1) => parapetPinnacle(out, C, w1 * k, detail));
    for (const w1 of detail ? [23.2, ARM - 2] : [23.2]) flyer(out, facade([CX, AXIS + s * w1], [e, 0]), Math.abs(x1 - CX), detail, { arm: w1 < 25 || detail > 1 });
    // The pier in the angle with nave or choir.
    const at = [x1, AXIS + s * AISLE];
    if (detail > 0) pinnacle(out, at, detail > 1 ? 0.95 : 0.8, e < 0 ? 10 : BASE, 28.4, 34.4, detail);
  }
}

/** The north porch: open arches under a flat roof with a crenellated, pinnacled parapet. */
function northPorch(out, detail) {
  const s = -1,
    x = [-6.5, 8.9],
    w = [ARM, 42.9],
    top = 11;
  const F = side(s, w[1]),
    floor = 1.7;
  if (detail === 0) {
    sbox(out, 'stone', s, x, w, [BASE, top + 1], STONE);
    return flat(out, 'stone', F, -8, 5.6, floor, 8, 0.1, PORCH);
  }
  const fill = { lights: 0, depth: 1.6, fill: ['stone', PORCH, PORCH], far: PORCH };
  const front = [-6.5, 8.9].map((v) => v * s).sort((a, b) => a - b);
  const at = (n, a, b, half) => Array.from({ length: n }, (_, i) => ({ u: a + ((b - a) * (i + 0.5)) / n, half, low: floor, spring: 6.2, rise: 3 }));
  row(out, F, front, [BASE, top], at(3, front[0] + 0.7, front[1] - 0.7, 1.75), detail, fill);
  for (const [G, k] of [[west(x[0]), s], [east(x[1]), -s]]) {
    const r = span(w[0], w[1], k);
    row(out, G, r, [BASE, top], at(2, r[0] + 0.5, r[1] - 0.5, 1.85), detail, fill);
    crenel(out, G, ...r, top, 0.1, detail);
    if (detail > 1) buttress(out, G, k > 0 ? r[1] - 0.6 : r[0] + 0.6, 0.55, BASE, [[4.4, 1.3], [9.6, 0.8]], detail);
    if (detail > 1) buttress(out, G, (r[0] + r[1]) / 2, 0.4, BASE, [[4.4, 0.9], [9.6, 0.5]], detail);
  }
  crenel(out, F, ...front, top, 0.1, detail);
  sbox(out, 'lead', s, [x[0] + 0.3, x[1] - 0.3], [w[0], w[1] - 0.3], [top - 0.1, top], LEAD);
  if (detail < 1) return;
  for (let i = 0; i <= 3; i++) {
    const u = front[0] + 0.6 + ((front[1] - front[0] - 1.2) * i) / 3;
    if (detail > 1) buttress(out, F, u, i % 3 ? 0.4 : 0.6, BASE, [[4.4, 1.2], [9.6, 0.6]], detail);
    const p = F.P(u, 0, 0);
    if (detail > 1) pinnacle(out, [p[0], p[2]], 0.38, 10.6, 13.6, 16.4, detail);
  }
  if (detail > 1) for (const e of x) for (const v of [38, 33.6]) pinnacle(out, [e, AXIS - v], 0.32, 10.6, 13.2, 15.6, 2);
  // Low annexe in the angle toward the cloister.
  sbox(out, 'stone', s, [8.9, 15.3], [ARM - 1.2, 42.2], [BASE, 8.6], STONE);
  if (detail > 1) {
    crenel(out, side(s, 42.2), -15.3, -8.9, 8.6, 0.05, detail, 1);
    crenel(out, east(15.3), ARM - 1.2, 42.2, 8.6, 0.05, detail, 1);
    lights(out, side(s, 42.2), -15, -9.6, 3.4, 5, 3, 0.45, detail);
    lights(out, east(15.3), ARM, 41.6, 3.4, 5, 3, 0.45, detail);
  }
}

/** The south portal at the head of the Pilgrim Steps. */
function southPorch(out, detail) {
  const s = 1,
    w = 38.8,
    floor = 1.8,
    top = 13.4;
  const F = side(s, w),
    c = 1.75;
  if (detail === 0) {
    sbox(out, 'stone', s, [c - 10.2, c + 10.2], [ARM, w], [BASE, 11.6], STONE);
    return flat(out, 'stone', F, c - 3.4, c + 3.4, floor, 9.6, 0.1, rgb('7a7263'));
  }
  portal(out, F, [c - 6, c + 6], top, { u: c, half: 4, spring: 6.8, apex: 12.2, door: 2.4, depth: 3.2, lintel: 5.8 }, detail, { floor });
  for (const e of [-1, 1]) {
    const x = c + e * 8.1;
    bay(out, F, e < 0 ? [c - 10.2, c - 6] : [c + 6, c + 10.2], [BASE, 11], { u: x, half: 1.2, low: floor, spring: 6, rise: 1.9 }, detail, { lights: 0, depth: 1.2, fill: ['stone', PORCH, PORCH], far: PORCH });
    const G = e < 0 ? west(c - 10.2) : east(c + 10.2);
    const r = span(ARM - 1.2, w, e < 0 ? 1 : -1);
    row(out, G, r, [BASE, 11], [{ u: (r[0] + r[1]) / 2, half: 1.6, low: floor, spring: 6, rise: 2.2 }], detail, { lights: 0, depth: 1.2, fill: ['stone', PORCH, PORCH], far: PORCH });
    sbox(out, 'lead', s, e < 0 ? [c - 10.1, c - 6] : [c + 6, c + 10.1], [ARM - 1.2, w - 0.1], [10.9, 11], LEAD);
    const I = e < 0 ? west(c - 6) : east(c + 6),
      j = span(ARM, w, e < 0 ? 1 : -1);
    flat(out, 'stone', I, ...j, 10.9, top, 0, STONE);
    crenel(out, F, ...(e < 0 ? [c - 10.2, c - 6.6] : [c + 6.6, c + 10.2]), 11, 0.1, detail, 1.2);
    crenel(out, G, ...r, 11, 0.1, detail, 1.2);
    if (detail < 2) continue;
    for (const [u, h] of [[c + e * 6, 0.65], [c + e * 9.9, 0.5]]) {
      buttress(out, F, u, h, BASE, [[4.6, 1.5], [10.4, 0.8]], detail);
      const p = F.P(u, 0, 0.1);
      pinnacle(out, [p[0], p[2]], h * 0.72, 10.6, h > 0.6 ? 15.4 : 13.4, h > 0.6 ? 18.8 : 16, detail);
    }
  }
  sbox(out, 'lead', s, [c - 6, c + 6], [ARM, w - 0.05], [top - 0.1, top], LEAD);
  crenel(out, F, c - 5.4, c + 5.4, top, 0.1, detail, 1.2);
  const n = pick(detail, 1, 2, 4, 6);
  for (let i = 0; i < n; i++) {
    const y = floor - 0.12 - ((n - 1 - i) * 1.7) / n,
      o = (n - 1 - i) * (4.2 / n);
    abox(out, 'paving', [c - 9.6 - o * 0.3, BASE, AXIS + w - 0.2], [c + 9.6 + o * 0.3, y, AXIS + w + 1.6 + o], GRANITE);
  }
}

// ------------------------------------------------------------------------------------ central tower

/** The Gloria in Excelsis tower: two stages of three windows a side, and its crown of pinnacles. */
function centralTower(out, detail) {
  const h = 7.5,
    at = [CX, AXIS];
  if (detail === 0) abox(out, 'stone', [CX - h - 0.4, 34, AXIS - h - 0.4], [CX + h + 0.4, 78.4, AXIS + h + 0.4], STONE, { bottom: false });
  for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const F = facade([at[0] - az * h, at[1] + ax * h], [ax, az]);
    const three = (half, low, spring, rise) => [-3.55, 0, 3.55].map((u) => ({ u, half, low, spring, rise }));
    const lower = three(1.1, 46.4, 52, 2.2),
      upper = three(1.1, 62.6, 70, 2.4);
    if (detail === 0) {
      for (const w of [...lower, ...upper]) flat(out, 'glass', F, w.u - 1, w.u + 1, w.low, w.spring + 1.3, 0.52, GLASS_FAR);
      continue;
    }
    flat(out, 'stone', F, -h, h, 34, 45, 0, STONE);
    row(out, F, [-h, h], [45, 57.4], lower, detail, { lights: 2, depth: 0.8, far: rgb('6d6a62') });
    row(out, F, [-h, h], [57.4, 76], upper, detail, { lights: 2, depth: 0.8, far: rgb('6d6a62') });
    balustrade(out, F, -5.4, 5.4, 75.9, 78.8, 0.35, detail, 0.95);
    if (detail < 2) continue;
    for (const w of upper) {
      gablet(out, F, w, 1.5, 70, 76.6, [-0.05, 0.4], detail, { leaves: 4, leaf: 0.34, tip: 1.2, clear: Infinity, panel: SHADE });
      balustrade(out, F, w.u - 1.35, w.u + 1.35, 57.8, 59.2, 0.42, detail, 0.7);
      for (const e of [-0.5, 0.5]) flat(out, 'glass', F, w.u + e - 0.15, w.u + e + 0.15, 59.8, 61.6, 0.06, LOUVRE);
      if (detail < 3) continue;
      for (let i = 0; i < 7; i++) flat(out, 'trim', F, w.u - 0.88, w.u + 0.88, 63.6 + i * 0.95, 63.72 + i * 0.95, -0.76, SHADE);
      fbox(out, 'trim', F, w.u - 1.08, w.u + 1.08, 49, 49.4, -0.8, -0.5, PALE);
    }
    for (const u of [-1.78, 1.78]) {
      fbox(out, 'trim', F, u - 0.38, u + 0.38, 45, 76, 0, 0.6, STONE);
      const p = F.P(u, 0, 0.15);
      pinnacle(out, [p[0], p[2]], 0.44, 75.8, 80.6, 85, detail);
    }
    for (const y of [44.7, 57.1, 75.8]) ledge(out, F, -h, h, y, y + 0.5, 0, 0.72);
    for (const u of [-6, 6]) flat(out, 'glass', F, u - 0.14, u + 0.14, 39.8, 41.6, 0.05, LOUVRE);
  }
  // Clasping corner piers and the four great pinnacles.
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const c = [at[0] + dx * (detail ? 6.75 : 6.4), at[1] + dz * (detail ? 6.75 : 6.4)];
    if (detail > 0) {
      abox(out, 'stone', [c[0] - 1.45, 34, c[1] - 1.45], [c[0] + 1.45, 79, c[1] + 1.45], STONE, { bottom: false });
      if (detail === 3) for (const y of [44.7, 57.1, 75.8, 78.7]) abox(out, 'trim', [c[0] - 1.6, y, c[1] - 1.6], [c[0] + 1.6, y + 0.5, c[1] + 1.6], PALE);
      if (detail === 3)
        for (const G of [facade([c[0], c[1] + dz * 1.45], [dz, 0]), facade([c[0] + dx * 1.45, c[1]], [0, -dx])])
          for (const [lo, hi] of [[46.4, 55], [59, 65.5], [67, 74]]) for (const e of [-0.62, 0.62]) pane(out, 'trim', G, arch({ u: e, half: 0.32, low: lo, spring: hi - 0.7, rise: 0.6 }, 2), 0.05, SHADE);
    }
    cluster(out, c, 1.2, detail ? 79 : 78.3, 85, 92, detail);
  }
  quad4(out, 'lead', [CX - h, 76, AXIS + h], [CX + h, 76, AXIS + h], [CX + h, 76, AXIS - h], [CX - h, 76, AXIS - h], LEAD_DARK);
}

// ------------------------------------------------------------------- cloister and administration wing

/** A ring of [x, z] as walls with crenellated tops and rows of small windows. */
function wing(out, ring, y1, roof, detail, { rows = [], parapet = 1, only } = {}) {
  extrude(out, 'stone', ring, BASE, y1, STONE, { bottom: true, topSlot: 'lead', topColor: roof });
  if (detail < 2) return;
  const area = ring.reduce((sum, [x, z], i) => sum + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0);
  const r = area > 0 ? ring.slice().reverse() : ring;
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    const F = wallFace(a, b);
    if (only && !only(a, b)) return;
    if (parapet && F.length > 2) (detail === 3 ? crenel(out, F, 0, F.length, y1, 0.05, detail, parapet) : ledge(out, F, 0, F.length, y1 - 0.1, y1 + parapet * 0.7, -0.35, 0.05, WARM));
    if (F.length < 3.4) return;
    for (const [low, spring, half] of rows) lights(out, F, 0.4, F.length - 0.4, low, spring, Math.max(1, Math.round(F.length / 3)), half, detail);
  });
}

function cloister(out, detail) {
  if (detail === 0) {
    gableRoof(out, 'lead', [34.8, -58.5], [62.2, -55.7], 9.9, 8.4, 13, AISLE_LEAD, { overhang: 0, endSlot: 'stone', endColor: STONE });
    wing(out, [[35.3, -62.9], [62.7, -60.3], [61.7, -50.6], [34.4, -54.1]], 8.4, LEAD, detail);
    gableRoof(out, 'lead', [46.1, -18.1], [49.1, -47.4], 5.1, 4.8, 7.4, LEAD, { overhang: 0, endSlot: 'stone', endColor: STONE });
    wing(out, [[43.5, -18.1], [46.7, -47.8], [51.5, -46.8], [48.7, -18]], 4.8, LEAD, detail);
    return wing(out, [[12.1, -45], [34.4, -54.1], [37, -48], [16.9, -40.5]], 7.6, LEAD, detail);
  }
  // The diagonal wing, its corner turret, the east block and the link between them.
  wing(out, [[12.6, -45.5], [30, -54.4], [34.4, -54.1], [34.3, -49], [31.2, -49.3], [16.9, -41.6], [12.1, -40.5]], 7.6, LEAD, detail, { rows: [[1, 2.2, 0.45], [4, 5.6, 0.45]] });
  wing(out, [[33.7, -43.8], [38.4, -43.3], [39.3, -48.4], [34.3, -49]], 11.6, AISLE_LEAD, detail, { rows: [[8.4, 10, 0.35]] });
  wing(out, [[34.4, -54.1], [52.6, -51.5], [52.3, -47], [39.3, -48.4], [34.3, -49]], 6.8, LEAD, detail, { rows: [[3.4, 5, 0.45]] });
  const block = [[35.3, -62.9], [62.7, -60.3], [61.7, -50.6], [34.4, -54.1]];
  wing(out, block, 8.4, LEAD, detail, { parapet: 0, rows: [[-0.2, 1.4, 0.5], [4.2, 6.2, 0.5]] });
  gableRoof(out, 'lead', [34.8, -58.5], [62.2, -55.7], 9.9, 8.4, 13, AISLE_LEAD, { overhang: detail > 1 ? 0.2 : 0, endSlot: 'stone', endColor: STONE });
  if (detail > 1) {
    // Dormers on its south slope and a stack.
    for (const t of [0.2, 0.45, 0.7]) {
      const x = 34.8 + 27.4 * t,
        z = -58.5 + 2.8 * t;
      abox(out, 'stone', [x - 0.9, 8.6, z - 4.4], [x + 0.9, 11.2, z - 1.6], STONE);
      flat(out, 'glass', facade([x, z - 4.4], [-1, 0]), -0.6, 0.6, 9.6, 10.9, 0.05, GLASS);
    }
    abox(out, 'stone', [57, 9, -56.6], [58.4, 15.2, -54.8], STONE, { bottom: false });
  }
  // The cloister walk between the block and the choir: an arcade under a lead roof.
  const walk = [[43.5, -18.1], [46.7, -47.8], [51.5, -46.8], [48.7, -18]];
  wing(out, walk, 4.8, LEAD, detail, { parapet: 0 });
  gableRoof(out, 'lead', [46.1, -18.1], [49.1, -47.4], 5.1, 4.8, 7.4, LEAD, { overhang: detail > 1 ? 0.2 : 0, endSlot: 'stone', endColor: STONE });
  if (detail > 1)
    for (const [a, b] of [[walk[1], walk[0]], [walk[3], walk[2]]]) {
      // Seen from outside each long wall runs with its face to the right.
      const F = wallFace(a, b),
        n = 7;
      for (let i = 0; i < n; i++) {
        const u = (F.length * (i + 0.5)) / n;
        const win = { u, half: 1.3, low: -0.2, spring: 1.8, rise: 1.6 };
        pane(out, 'glass', F, arch(win, detail === 3 ? 3 : 1), 0.06, GLASS_MID);
        if (detail === 3) tracery(out, F, win, 0.14, 3, 2);
        if (i && detail === 3) buttress(out, F, u - F.length / n / 2, 0.3, BASE, [[2, 0.7], [3.9, 0.4]], 2);
      }
    }
  // Vestries in the angles of choir and transept.
  wing(out, [[TA[1], -14.6], [24.5, -14.6], [24.5, -22], [TA[1], -22]], 9.4, AISLE_LEAD, detail, { rows: [[4.6, 7, 0.6]] });
  wing(out, [[TA[1], 17], [23, 17], [23, 23.5], [TA[1], 23.5]], 9.6, AISLE_LEAD, detail, { rows: [[4.6, 7, 0.6]] });
  const n = pick(detail, 5, 6, 8, 10);
  lathe(out, 'stone', [24, 23], detail > 1 ? [[BASE, 1.9, 1.9], [10.4, 1.9, 1.9], [10.5, 2.15, 2.15], [11, 2.15, 2.15]] : [[BASE, 1.9, 1.9], [11, 1.9, 1.9]], n, STONE);
  lathe(out, 'lead', [24, 23], [[11, 2.2, 2.2], [14.6, 0, 0]], n, LEAD_DARK);
}

/** The stair bays that join the west towers to the nave's aisles. */
function stairBays(out, detail) {
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    sbox(out, 'stone', s, [-73.2, NAVE[0]], [HIGH - 1, 19.9], [BASE, 26.4], STONE);
    sbox(out, 'stone', s, [-73.2, NAVE[0]], [19.8, OUTER], [BASE, Y.outer + 0.4], STONE);
    if (detail < 2) continue;
    crenel(out, east(NAVE[0]), ...span(HIGH + 0.4, 19.9, -s), 26.4, 0.02, detail, 1.2);
    crenel(out, side(s, 19.9), ...span(-73.1, NAVE[0], s), 26.4, 0.02, detail, 1.2);
    lights(out, side(s, 19.9), ...span(-73, NAVE[0], s), 15, 18, 1, 0.6, detail);
  }
}

/** The underside, so nothing shows through where the hill falls away. */
function underside(out) {
  const y = BASE;
  for (const [x0, x1, z0, z1] of [
    [-90.4, NAVE[0], AXIS - 22.8, AXIS + 22.8],
    [NAVE[0], -18.9, AXIS - 23.1, AXIS + 23.1],
    [-18.9, 22, AXIS - ARM - 2, AXIS + ARM + 2],
    [22, 43.9, AXIS - 20.2, AXIS + 20.2],
    [43.9, 72.5, AXIS - 19, AXIS + 19],
    [-81, -60.3, -37.8, AXIS - 22.8],
    [-81, -61, AXIS + 22.8, 39.6],
    [-8, 15.4, -43.6, AXIS - ARM - 2],
    [-9.6, 12.6, AXIS + ARM + 2, 41.8],
  ])
    quad4(out, 'paving', [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], GRANITE);
}

function build(out, detail) {
  underside(out);
  for (const s of [-1, 1]) westTower(out, s, detail);
  westCentre(out, detail);
  westSteps(out, detail);
  stairBays(out, detail);
  for (const s of [-1, 1]) westHall(out, s, detail);
  vessels(out, detail);
  eastEnd(out, detail);
  for (const s of [-1, 1]) transept(out, s, detail);
  northPorch(out, detail);
  southPorch(out, detail);
  centralTower(out, detail);
  cloister(out, detail);
}

const rawLevel = (detail) => (out) => build(out, detail);
export const raw = { skyline: rawLevel(0), district: rawLevel(1), street: rawLevel(2), closeup: rawLevel(3) };
const over = { over: ['glass', 'door', 'trim'] };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), over);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), over);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), over);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), over);
