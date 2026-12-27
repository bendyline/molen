/**
 * Puente de Occidente, Santa Fe de Antioquia (José María Villa, 1887-1895): a suspension bridge of 291 m over the Cauca with
 * a timber deck. Four towers, two at each end, are corrugated-iron pyramids on brick bases with small hipped roofs over the
 * cable saddles. A narrow roadway runs between two dark timber trusses, with a footpath outside each; the footpaths pass
 * through the tower bases. In the west the cables enter a brick anchorage cut into the hill, with tall arched niches and a
 * statue of the Virgin on its terrace; in the east they fan out over a small square.
 *
 * Frame: +X along the bridge to the east bank, +Z south, Y = 0 the road at both ends. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  sheet: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.6 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  rock: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 1 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const BRICK = rgb('a9826e'),
  BAND = rgb('87604f'),
  SHADE = rgb('5b4238'),
  DARK = rgb('2b2320'),
  SHUTTER = rgb('6e2f2b');
const SHEET = rgb('dcdfe2'),
  HIP = rgb('eef0f1'),
  EAVE = rgb('5b5f62');
const CABLE = rgb('c3c6c4'),
  ROPE = rgb('d3d5d2'),
  STAY = rgb('55524e'),
  WHITE = rgb('dcdcd6');
const TIMBER = rgb('45403c'),
  PLANK = [rgb('91877b'), rgb('877d72'), rgb('9a9084')],
  JOIST = rgb('6f6a66');
const PAVING = rgb('77736c');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const lerp = (a, b, t) => a + (b - a) * t;

/** Ends of the mapped bridge; the towers stand 291 m apart, the western ones where the map has them. */
export const WEST = -155.64,
  EAST = 155.9;
const TOWERS = [-155.2, 135.8],
  MID = -9.7,
  HALF = 145.5,
  AXIS = 4.4,
  SADDLE = 10.75;
const ROADWAY = 1.45,
  TRUSS = 1.62,
  PATH = [2.5, 3.8];

/** Height of the timber deck: level with the squares at both ends, a hand higher in the middle. */
export const deck = (x) => 0.1 + 0.3 * Math.max(0, 1 - ((x - MID) / (HALF - 3)) ** 2);

/** The four cables: height, and distance from the middle; the inner one hangs beside the truss, the outer one beside the path. */
const sag = (x) => 1.75 + (SADDLE - 1.75) * ((x - MID) / HALF) ** 2;
const side = (x, outer) => {
  const u = ((x - MID) / HALF) ** 2;
  return outer ? lerp(4.08, 4.85, u) : lerp(2.06, 3.95, u);
};

/** A four-sided face turned towards the direction n. */
function face(out, slot, a, b, c, d, color, n) {
  const u = b.map((v, i) => v - a[i]),
    w = d.map((v, i) => v - a[i]);
  const s = (u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2];
  if (s >= 0) quad4(out, slot, a, b, c, d, color);
  else quad4(out, slot, d, c, b, a, color);
}
/** A straight bar from a to b without ends: n sides, r thick. */
function rod(out, slot, a, b, r, n, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cross(t, u);
  const at = (c, i) => {
    const q = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k]));
  };
  for (let i = 0; i < n; i++) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
/** A flat strip along the bridge between two points of its cross-section [z, height over the deck], over the given x. */
function strip(out, slot, xs, p, q, colors, n) {
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const at = (x, [z, y]) => [x, deck(x) + y, z];
    face(out, slot, at(a, p), at(b, p), at(b, q), at(a, q), Array.isArray(colors[0]) ? colors[i % colors.length] : colors, n);
  }
}
/** A long timber along the bridge: a box w wide from y to Y over the deck. */
function rail(out, xs, z, w, y, Y, color, { top = color, bottom = true, slot = 'timber' } = {}) {
  for (const s of [-1, 1]) strip(out, slot, xs, [z + (s * w) / 2, y], [z + (s * w) / 2, Y], color, [0, 0, s]);
  strip(out, slot, xs, [z - w / 2, Y], [z + w / 2, Y], top, [0, 1, 0]);
  if (bottom) strip(out, slot, xs, [z - w / 2, y], [z + w / 2, y], color, [0, -1, 0]);
}
/** An upright of rectangular section without ends. */
function upright(out, slot, x, z, y, Y, a, b, color) {
  const c = [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];
  const N = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
  c.forEach(([X, Z], i) => {
    const [U, W] = c[(i + 1) % 4];
    face(out, slot, [X, y, Z], [U, y, W], [U, Y, W], [X, Y, Z], color, N[i]);
  });
}

/** Deck between the towers: planks, trusses, footpaths, cross-beams, cables and the hangers between them. */
function span(out, detail) {
  const PITCH = 3,
    first = TOWERS[0] + 3,
    last = TOWERS[1] - 3;
  const joints = range(96).map((i) => MID + PITCH * (i - 47.5)).filter((x) => x > first + 0.4 && x < last - 0.4);
  const step = [48, 16, 8, 3][detail];
  const n = Math.round((last - first) / step);
  const xs = range(n + 1).map((i) => lerp(first, last, i / n));
  if (detail === 0) {
    const w = PATH[1] + 0.2;
    strip(out, 'timber', xs, [-w, 0.25], [w, 0.25], PLANK[1], [0, 1, 0]);
    strip(out, 'timber', xs, [-w, -0.45], [w, -0.45], TIMBER, [0, -1, 0]);
    for (const s of [-1, 1]) strip(out, 'timber', xs, [s * w, -0.45], [s * w, 1], TIMBER, [0, 0, s]);
    for (const s of [-1, 1]) strip(out, 'timber', xs, [s * w, 0.25], [s * w, 1], TIMBER, [0, 0, -s]);
  } else {
    const board = detail === 3 ? range((n * 2) + 1).map((i) => lerp(first, last, i / (n * 2))) : xs;
    const tone = detail === 1 ? PLANK[0] : PLANK;
    strip(out, 'timber', board, [-ROADWAY, 0], [ROADWAY, 0], tone, [0, 1, 0]);
    strip(out, 'timber', xs, [-ROADWAY, -0.2], [ROADWAY, -0.2], JOIST, [0, -1, 0]);
    for (const s of [-1, 1]) {
      strip(out, 'timber', board, [s * PATH[0], 0.02], [s * PATH[1], 0.02], tone, [0, 1, 0]);
      strip(out, 'timber', xs, [s * PATH[0], -0.12], [s * PATH[1], -0.12], JOIST, [0, -1, 0]);
      if (detail === 1) {
        rail(out, xs, s * TRUSS, 0.2, 0.95, 1.35, TIMBER);
        rail(out, xs, s * TRUSS, 0.2, -0.3, 0.3, TIMBER);
        rail(out, xs, s * (PATH[1] + 0.08), 0.14, 0.8, 1.05, TIMBER);
        rail(out, xs, s * (PATH[1] + 0.08), 0.14, -0.3, 0.1, TIMBER, { bottom: false });
        continue;
      }
      rail(out, xs, s * TRUSS, 0.24, 1.18, 1.36, TIMBER);
      rail(out, xs, s * TRUSS, 0.24, -0.22, 0.1, TIMBER);
      if (detail === 3) rail(out, xs, s * TRUSS, 0.12, 0.6, 0.7, TIMBER);
      for (const z of [PATH[0] - 0.06, PATH[1] + 0.06]) {
        rail(out, xs, s * z, 0.13, 0.92, 1.04, TIMBER);
        if (detail === 3) for (const y of [0.3, 0.6]) strip(out, 'steel', xs, [s * z, y], [s * z, y + 0.025], STAY, [0, 0, s]);
      }
    }
  }
  if (detail > 1) joints.forEach((x) => {
    const y = deck(x);
    const w = 4.25;
    // The cross-beam and its white ends under the hangers.
    upright2(out, x, y - 0.42, y - 0.12, 0.09, w, JOIST, detail);
    if (detail === 3) for (const s of [-1, 1]) abox(out, 'steel', [x - 0.16, y - 0.5, s > 0 ? w - 0.35 : -w - 0.1], [x + 0.16, y - 0.18, s > 0 ? w + 0.1 : -w + 0.35], WHITE);
    for (const s of [-1, 1]) {
      const posts = detail === 3 ? [x, x + PITCH / 2] : [x];
      for (const p of posts) {
        const h = deck(p);
        upright(out, 'timber', p, s * TRUSS, h + 0.1, h + 1.18, 0.08, 0.1, TIMBER);
        if (detail === 3) upright(out, 'timber', p, s * (PATH[0] - 0.06), h - 0.12, h + 0.92, 0.05, 0.05, TIMBER);
        upright(out, 'timber', p, s * (PATH[1] + 0.06), h - 0.12, h + 0.92, 0.05, 0.05, TIMBER);
      }
      const d = detail === 3 ? PITCH / 2 : PITCH;
      for (const p of posts) {
        rod(out, 'timber', [p, y + 0.1, s * (TRUSS + 0.04)], [p + d, y + 1.18, s * (TRUSS + 0.04)], 0.055, detail === 3 ? 4 : 3, TIMBER);
        if (detail === 3) rod(out, 'timber', [p, y + 1.18, s * (TRUSS - 0.04)], [p + d, y + 0.1, s * (TRUSS - 0.04)], 0.055, 4, TIMBER);
      }
    }
  });
  // Cables and hangers.
  const m = [6, 12, 24, 48][detail];
  const cx = range(m + 1).map((i) => lerp(TOWERS[0], TOWERS[1], i / m));
  for (const s of [-1, 1]) {
    if (detail === 0) {
      for (let i = 0; i < m; i++) rod(out, 'steel', [cx[i], sag(cx[i]), s * AXIS], [cx[i + 1], sag(cx[i + 1]), s * AXIS], 0.2, 3, CABLE);
      continue;
    }
    for (const o of [false, true]) {
      for (let i = 0; i < m; i++) {
        const [a, b] = [cx[i], cx[i + 1]];
        rod(out, 'steel', [a, sag(a), s * side(a, o)], [b, sag(b), s * side(b, o)], [0, 0.12, 0.09, 0.085][detail], detail === 3 ? 6 : detail === 2 ? 4 : 3, CABLE);
      }
      joints.forEach((x, i) => {
        if (detail === 1 && i % 4 !== 1) return;
        const y = sag(x),
          foot = deck(x) - 0.2;
        if (y - foot > 0.3) rod(out, 'steel', [x, foot, s * side(MID, o)], [x, y, s * side(x, o)], [0, 0.05, 0.028, 0.022][detail], 3, ROPE);
      });
    }
  }
}
/** A cross-beam: a level box across the bridge, open at the ends. */
function upright2(out, x, y, Y, a, w, color, detail) {
  for (const s of [-1, 1]) face(out, 'timber', [x + s * a, y, -w], [x + s * a, y, w], [x + s * a, Y, w], [x + s * a, Y, -w], color, [s, 0, 0]);
  face(out, 'timber', [x - a, y, -w], [x + a, y, -w], [x + a, y, w], [x - a, y, w], color, [0, -1, 0]);
  if (detail === 3) for (const s of [-1, 1]) for (const [p, q] of [[ROADWAY, PATH[0]]]) face(out, 'timber', [x - a, Y, s * p], [x + a, Y, s * p], [x + a, Y, s * q], [x - a, Y, s * q], color, [0, 1, 0]);
}

/** Wall between u0 and u1 with one arched opening: the brick round it, its reveal and what is behind it. */
function archWall(out, F, u0, u1, y, Y, { u, half, low, top, deep = 0.35, back = DARK, slot = 'brick', open = false }, color, n) {
  const put = (a, b, c, d) => quad4(out, 'brick', F.P(...a), F.P(...b), F.P(...c), F.P(...d), color);
  const spring = top - half;
  put([u0, y], [u - half, y], [u - half, Y], [u0, Y]);
  put([u + half, y], [u1, y], [u1, Y], [u + half, Y]);
  if (low > y + 0.01) put([u - half, y], [u + half, y], [u + half, low], [u - half, low]);
  const head = roundArch(half, n).map(([a, b]) => [u + a, spring + b]);
  for (let i = 0; i < n; i++) put(head[i], head[i + 1], [head[i + 1][0], Y], [head[i][0], Y]);
  const line = [[u - half, low], ...head, [u + half, low]];
  for (let i = 0; i + 1 < line.length; i++) quad4(out, 'brick', F.P(...line[i], 0), F.P(...line[i], -deep), F.P(...line[i + 1], -deep), F.P(...line[i + 1], 0), i === 0 || i === line.length - 2 ? BAND : SHADE);
  quad4(out, 'brick', F.P(u - half, low, 0), F.P(u + half, low, 0), F.P(u + half, low, -deep), F.P(u - half, low, -deep), BAND);
  if (!open) fan(out, slot, line.map(([a, b]) => F.P(a, b, -deep)).reverse(), back);
}
/** A dark arch laid on a wall, for the light levels. */
const darkArch = (out, F, { u, half, low, top }, n, color = SHADE) => fan(out, 'brick', [[u - half, low], ...roundArch(half, n).map(([a, b]) => [u + a, top - half + b]), [u + half, low]].reverse().map(([a, b]) => F.P(a, b, 0.05)), color);

/** Plan of a tower base: a rectangle with cut corners, r larger all round. */
const eight = (cx, cz, a, b, c) => [[cx - a + c, cz + b], [cx + a - c, cz + b], [cx + a, cz + b - c], [cx + a, cz - b + c], [cx + a - c, cz - b], [cx - a + c, cz - b], [cx - a, cz - b + c], [cx - a, cz + b - c]];
/** Sloping sides between two rings of the same count. */
function skirt(out, slot, low, y, high, Y, color, shade = color) {
  const n = low.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad4(out, slot, [low[i][0], y, low[i][1]], [low[j][0], y, low[j][1]], [high[j][0], Y, high[j][1]], [high[i][0], Y, high[i][1]], i % 2 ? shade : color);
  }
}

/** One tower: brick base over a plinth that runs down the bank, iron pyramid, saddle, roof. */
function tower(out, x, s, detail) {
  const cz = s * AXIS,
    land = x < 0 ? -1 : 1;
  const TOP = 3.75;
  if (detail === 0) {
    extrude(out, 'brick', [[x - 3, cz - 2.75], [x + 3, cz - 2.75], [x + 3, cz + 2.75], [x - 3, cz + 2.75]], -10, TOP, BRICK);
    skirt(out, 'sheet', eight(x, cz, 2.75, 2.5, 2.4).filter((_, i) => i % 2), TOP, eight(x, cz, 1.1, 1.05, 1).filter((_, i) => i % 2), 11.4, SHEET);
    const e = outwardRing([[x - 1.9, cz - 1.9], [x + 1.9, cz - 1.9], [x + 1.9, cz + 1.9], [x - 1.9, cz + 1.9]]);
    range(4).forEach((i) => {
      const [a, b] = [e[i], e[(i + 1) % 4]];
      tri(out, 'sheet', [a[0], 11.4, a[1]], [b[0], 11.4, b[1]], [x, 13.45, cz], SHEET);
    });
    return;
  }
  // Plinth with two steps.
  extrude(out, 'brick', eight(x, cz, 3.3, 3.05, 0.95), -12, -2.7, BRICK, { top: true });
  extrude(out, 'brick', eight(x, cz, 3.12, 2.87, 0.92), -2.8, -0.3, BRICK, { top: detail === 1 });
  if (detail > 1) for (const y of [-3, -0.3]) extrude(out, 'brick', eight(x, cz, y < -1 ? 3.4 : 3.24, y < -1 ? 3.15 : 2.99, 0.98), y, y + 0.32, BAND, { bottom: true });
  const plan = outwardRing(eight(x, cz, 3, 2.75, 0.9));
  if (detail === 1) {
    extrude(out, 'brick', plan, -0.3, TOP, BRICK, { top: false });
    for (const e of [-1, 1]) {
      const F = e > 0 ? facade([x + 3, cz], [0, -1]) : facade([x - 3, cz], [0, 1]);
      for (const z of [-1.25, 1.1]) darkArch(out, F, { u: e > 0 ? -z * s : z * s, half: 0.62, low: 0.1, top: 2.6 }, 4);
    }
  } else plan.forEach((a, i) => {
    const b = plan[(i + 1) % 8],
      F = wallFace(a, b),
      L = F.length,
      [nx, nz] = F.normal;
    const n = detail === 3 ? 10 : 6;
    if (L < 2) {
      quad4(out, 'brick', F.P(0, 0, 0), F.P(L, 0, 0), F.P(L, TOP, 0), F.P(0, TOP, 0), BRICK);
      return;
    }
    // Along the bridge: the footpath's way through on the inner side, a barred arch beside it. Across: two windows on the outer side, one within.
    if (Math.abs(nx) > 0.5) {
      const mid = L / 2,
        inner = s * nx * -1; // +1 where +u points towards the road
      const way = mid + Math.sign(F.along[1] * -s) * (AXIS - 3.15);
      const other = mid - Math.sign(F.along[1] * -s) * 1.1;
      const [lo, hi] = way < other ? [way, other] : [other, way];
      const cut = (lo + hi) / 2;
      const hole = (u) => (u === way ? { u, half: 0.66, low: 0.02, top: 2.62, deep: 3, open: true } : { u, half: 0.6, low: nx === land ? 0.05 : 0.75, top: 2.55, back: nx === land ? DARK : SHUTTER });
      archWall(out, F, 0, cut, 0, TOP, hole(lo), BRICK, n);
      archWall(out, F, cut, L, 0, TOP, hole(hi), BRICK, n);
      if (detail === 3) for (const u of [lo, hi]) hood(out, F, u, 0.66, 2.6, n);
      if (inner === 0) return;
    } else if (nz * s > 0) {
      archWall(out, F, 0, L / 2, 0, TOP, { u: L * 0.27, half: 0.5, low: 0.95, top: 2.55, back: SHUTTER }, BRICK, n);
      archWall(out, F, L / 2, L, 0, TOP, { u: L * 0.73, half: 0.55, low: 0.05, top: 2.55 }, BRICK, n);
      if (detail === 3) for (const u of [0.27, 0.73]) hood(out, F, L * u, 0.56, 2.56, n);
    } else archWall(out, F, 0, L, 0, TOP, { u: L / 2, half: 0.5, low: 0.95, top: 2.5, back: SHUTTER }, BRICK, n);
  });
  const lid = eight(x, cz, 3.16, 2.91, 0.95);
  extrude(out, 'brick', eight(x, cz, 3.08, 2.83, 0.93), TOP - 0.3, TOP - 0.1, BAND, { top: false, bottom: true });
  extrude(out, 'brick', lid, TOP - 0.1, TOP + 0.18, BAND, { bottom: true });
  // The iron pyramid, its hips a little lighter, and the saddle under the roof.
  const y = TOP + 0.18;
  const foot = outwardRing(eight(x, cz, 2.75, 2.5, 0.85)),
    neck = outwardRing(eight(x, cz, 1.1, 1.02, 0.36));
  skirt(out, 'sheet', foot, y, neck, 10.2, SHEET, HIP);
  if (detail === 3) {
    for (let k = 1; k < 5; k++) {
      const at = (f) => foot.map((p, i) => [lerp(p[0], neck[i][0], f) + (p[0] - x) * 0.004, lerp(p[1], neck[i][1], f) + (p[1] - cz) * 0.004]);
      skirt(out, 'sheet', at(k / 5 - 0.006), lerp(y, 10.2, k / 5 - 0.006), at(k / 5), lerp(y, 10.2, k / 5), EAVE);
    }
  }
  const box = detail > 1;
  abox(out, 'steel', [x - 1.3, 10.2, cz - 1.15], [x + 1.3, box ? 10.55 : 11.4, cz + 1.15], box ? CABLE : EAVE);
  if (box) abox(out, 'steel', [x - 0.95, 10.55, cz - 0.95], [x + 0.95, 11.45, cz + 0.95], EAVE);
  const e = 1.93;
  const corners = [[x - e, 11.4, cz + e], [x + e, 11.4, cz + e], [x + e, 11.4, cz - e], [x - e, 11.4, cz - e]];
  const up = (p, d) => [p[0], p[1] + d, p[2]];
  // The roof curves out a little towards its eaves.
  const waist = corners.map((p) => [lerp(p[0], x, 0.5), 12.3, lerp(p[2], cz, 0.5)]);
  range(4).forEach((i) => {
    const j = (i + 1) % 4;
    quad4(out, 'sheet', up(corners[i], 0.08), up(corners[j], 0.08), waist[j], waist[i], SHEET);
    tri(out, 'sheet', waist[i], waist[j], [x, 13.4, cz], SHEET);
    if (detail > 1) quad4(out, 'sheet', corners[i], corners[j], up(corners[j], 0.08), up(corners[i], 0.08), EAVE);
    if (detail === 3) {
      rod(out, 'sheet', up(corners[i], 0.1), waist[i], 0.06, 4, HIP);
      rod(out, 'sheet', waist[i], [x, 13.42, cz], 0.06, 4, HIP);
      rod(out, 'timber', [lerp(corners[i][0], x, 0.12), 11.36, lerp(corners[i][2], cz, 0.12)], [lerp(corners[i][0], x, 0.55), 10.6, lerp(corners[i][2], cz, 0.55)], 0.07, 4, TIMBER);
    }
  });
  quad4(out, 'timber', corners[3], corners[2], corners[1], corners[0], TIMBER);
  if (detail === 3) lathe(out, 'sheet', [x, cz], [[13.25, 0.2, 0.2], [13.42, 0.14, 0.14], [13.55, 0.03, 0.03]], 8, HIP);
}
/** A ring of bricks standing out over an arch. */
function hood(out, F, u, half, top, n) {
  const at = (r) => roundArch(r, n).map(([a, b]) => [u + a, top - half + b]);
  const [a, b] = [at(half + 0.02), at(half + 0.24)];
  for (let i = 0; i < n; i++) {
    quad4(out, 'brick', F.P(...b[i], 0.05), F.P(...a[i], 0.05), F.P(...a[i + 1], 0.05), F.P(...b[i + 1], 0.05), BAND);
    quad4(out, 'brick', F.P(...b[i], 0), F.P(...b[i], 0.05), F.P(...b[i + 1], 0.05), F.P(...b[i + 1], 0), BAND);
  }
}

/** Behind the towers each cable opens into a bundle of strands: into the tunnels in the west, over the square in the east. */
function backstays(out, detail) {
  for (const [x, land] of [[TOWERS[0], -1], [TOWERS[1], 1]]) for (const s of [-1, 1]) {
    const west = land < 0;
    const end = west ? { x: -173.4, y: [8.7, 10.1], z: [[4.75, 5.6], [5.75, 6.5]] } : { x: 176, y: [0.7, 2.7], z: [[4.9, 6.1], [6.7, 7.9]] };
    if (detail === 0) {
      rod(out, 'steel', [x, SADDLE, s * AXIS], [end.x, west ? 9.4 : 1.6, s * (west ? 5.6 : 6.4)], 0.22, 3, CABLE);
      continue;
    }
    for (const o of [0, 1]) {
      const from = [x + land * 0.6, SADDLE, s * (o ? 4.85 : 3.95)],
        collar = [x + land * 4.6, west ? SADDLE - 0.25 : SADDLE - 1, s * (o ? 5.05 : 4.05)];
      rod(out, 'steel', from, collar, 0.1, detail === 3 ? 6 : 3, CABLE);
      const [m, k] = [[0, 0], [1, 2], [1, 4], [2, 5]][detail];
      for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) {
        const z = lerp(...end.z[o], m === 1 ? 0.5 : i),
          y = lerp(...end.y, k === 1 ? 0.5 : j / (k - 1));
        rod(out, 'steel', collar, [end.x, y, s * z], [0, 0.09, 0.055, 0.045][detail], detail === 3 ? 4 : 3, i ? CABLE : ROPE);
      }
      if (detail === 3) lathe(out, 'steel', [collar[0], collar[2]], [[collar[1] - 0.14, 0.1, 0.1], [collar[1], 0.17, 0.17], [collar[1] + 0.14, 0.1, 0.1]], 6, CABLE);
    }
    if (detail > 1) for (const d of detail === 3 ? range(9) : [2, 5, 8]) {
      // Stays from the tower tops down to the trusses.
      const X = x - land * (9 + 6 * d);
      rod(out, 'steel', [x - land * 0.8, 10.4, s * 3.6], [X, deck(X) + 1.2, s * (TRUSS + 0.2)], 0.022, 3, STAY);
    }
  }
  if (detail > 1) for (const x of TOWERS) for (const d of [-0.9, 0.9]) rod(out, 'steel', [x + d, 11.1, -AXIS + 0.9], [x + d, 11.1, AXIS - 0.9], 0.03, 3, STAY);
}

/** Both ends: planks between the western towers, the paved square between low brick walls behind the eastern ones. */
function ends(out, detail) {
  const y = 0.1;
  const flat = (x0, x1, z, slot, color) => face(out, slot, [x0, y, -z], [x1, y, -z], [x1, y, z], [x0, y, z], color, [0, 1, 0]);
  const first = TOWERS[0] + 3,
    last = TOWERS[1] - 3;
  flat(WEST, first, 1.62, 'timber', PLANK[0]);
  flat(last, 138.7, 1.62, 'timber', PLANK[0]);
  flat(138.7, EAST, 8.9, 'rock', PAVING);
  for (const s of [-1, 1]) {
    // Sills under the deck ends and floors of the ways through the bases.
    if (detail > 1) for (const x of TOWERS) face(out, 'timber', [x - 3, y + 0.02, s * 2.45], [x + 3, y + 0.02, s * 2.45], [x + 3, y + 0.02, s * 3.85], [x - 3, y + 0.02, s * 3.85], PLANK[1], [0, 1, 0]);
    if (detail === 0) continue;
    abox(out, 'brick', [138.9, -13, s > 0 ? 8.5 : -9], [EAST, 1, s > 0 ? 9 : -8.5], BRICK, { bottom: false });
    if (detail > 1) abox(out, 'brick', [138.8, 1, s > 0 ? 8.42 : -9.08], [EAST + 0.05, 1.14, s > 0 ? 9.08 : -8.42], BAND);
    // Blocks that hold the strands beside the gatehouse.
    abox(out, 'brick', [175, -6, s > 0 ? 4.6 : -8.3], [177.4, 3, s > 0 ? 8.3 : -4.6], BRICK, { bottom: false });
  }
  // The square stands on walls that go down into the bank on every side.
  for (const [x, d] of [[138.9, -1], [EAST, 1]]) face(out, 'brick', [x, -13, -8.8], [x, -13, 8.8], [x, y - 0.03, 8.8], [x, y - 0.03, -8.8], BRICK, [d, 0, 0]);
  for (const [x, d] of [[first, -1], [last, 1]]) face(out, 'brick', [x + d * 0.05, -9, -1.75], [x + d * 0.05, -9, 1.75], [x + d * 0.05, y - 0.02, 1.75], [x + d * 0.05, y - 0.02, -1.75], BRICK, [-d, 0, 0]);
}

function build(out, detail) {
  ends(out, detail);
  span(out, detail);
  for (const x of TOWERS) for (const s of [-1, 1]) tower(out, x, s, detail);
  backstays(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['brick', 'sheet', 'timber'], GROUND = [];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

