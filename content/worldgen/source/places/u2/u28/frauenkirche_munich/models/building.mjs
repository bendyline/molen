/**
 * Frauenkirche, Munich (Jörg von Halspach, 1468-1494; the domes 1525): the great plain hall of brick under one
 * steep tiled roof, and the two brick towers, square below and eight-sided above, under their green copper onion
 * domes. A pale band of tracery panels runs between the roof of the chapels and the main roof.
 *
 * Frame (footprint.json): +X runs east along the ridge to the choir, +Z south; the origin lies on the ridge line.
 * Plan from the map and Bavaria's orthophoto (the towers are 13.7 m wide, the map draws them deeper); heights from
 * a photograph taken on St Peter's tower, whose camera was solved from the plan, the 98.45 and 98.57 m of the
 * towers and the 55 m of the ridge. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const BRICK = rgb('a68d7d'),
  TOWER = rgb('b19d8f'),
  SHAFT = rgb('987b6c'),
  ARCH = rgb('aa7f6c'),
  GRANITE = rgb('9c988e');
const PALE = rgb('bdb09b'),
  LEDGE = rgb('c6bba9'),
  PANEL = rgb('9f8f78'),
  PLASTER = rgb('cdc5b3'),
  WHITE = rgb('e6e3db');
const TILE = rgb('8f5341'),
  RIDGE = rgb('a26a52'),
  COPPER = rgb('a3bfb5'),
  COPPER_DARK = rgb('6f9187'),
  GUTTER = rgb('4e4a46'),
  RAIL = rgb('6d4a40');
const GLASS = rgb('3f4548'),
  BAR = rgb('8f8a80'),
  DARK = rgb('2f2b28'),
  DOOR = rgb('69452c'),
  DIAL = rgb('20262e'),
  GOLD = rgb('dcab38');

const TAU = Math.PI * 2;
const SIDES = [-1, 1];
const pick = (detail, ...values) => values[detail];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const WEST = -39.55; // where the hall meets the towers
const APEX = 35.7; // the east end of the ridge
const HALL = 19.8;
const EAVES = 27.4,
  BAND = [30.8, 32.6],
  RIDGE_Y = 55;
const T = { x: -46.4, z: 12.75, a: 6.5, b: 6.85, pier: 4.2 };
const LEDGES = [1.6, 3.9, 10.7, 17.7, 24.2, 31.4, 39, 47, 57.7];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The four fronts of a square about c, west, south, east and north; d runs out from the axis. */
const fronts = (c) => [[0, 1], [1, 0], [0, -1], [-1, 0]].map((along) => facade(c, along));
/** Face i of an octagon about c, 0 east and on towards south; d runs out from the axis. */
const octo = (c, i) => facade(c, [Math.sin((i * TAU) / 8), -Math.cos((i * TAU) / 8)]);

/** A profile [[r, y], …] turned round a vertical axis: up the outside, outward below, inward on top. */
function turn(out, slot, [x, z], profile, n, color, from = 0) {
  const at = (i, r, y) => [x + r * Math.cos(from + (i / n) * TAU), y, z + r * Math.sin(from + (i / n) * TAU)];
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r, y] = profile[j],
      [R, Y] = profile[j + 1];
    for (let i = 0; i < n; i++) {
      if (r < 1e-6) tri(out, slot, at(i, r, y), at(i, R, Y), at(i + 1, R, Y), color);
      else if (R < 1e-6) tri(out, slot, at(i, r, y), at(i, R, Y), at(i + 1, r, y), color);
      else quad4(out, slot, at(i, r, y), at(i, R, Y), at(i + 1, R, Y), at(i + 1, r, y), color);
    }
  }
}

/** A flat shape standing out of a wall: `points` counterclockwise seen from the front. */
function prism(out, slot, F, points, d0, d1, color) {
  fan(out, slot, points.map(([u, y]) => F.P(u, y, d1)), color);
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    quad4(out, slot, F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), color);
  });
}

/** A thin bar from a to b, n-sided and open at its ends. */
function rod(out, slot, a, b, r, color, n = 3) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const t = b.map((v, i) => (v - a[i]) / l);
  const up = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let v = cross(t, up);
  const m = Math.hypot(...v);
  v = v.map((c) => c / m);
  const w = cross(t, v);
  const at = (p, i) => p.map((c, j) => c + r * (v[j] * Math.cos((i / n) * TAU) + w[j] * Math.sin((i / n) * TAU)));
  for (let i = 0; i < n; i++) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
const arch = (u, half, low, spring, rise, steps) => [
  [u - half, low],
  ...pointedArch(half, rise, steps).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];

/** A wall panel u0..u1, y0..y1 with one opening in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const q = (...p) => quad4(out, slot, ...p.map(([u, y]) => F.P(u, y, d)), color);
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  q([u0, y0], [left, y0], [left, y1], [u0, y1]);
  q([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) q([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    q([a, y], [b, Y], [b, y1], [a, y1]);
  }
}

/** The surface between two outlines of one arch, the first at dA and the second, inside it, at dB. */
function reveal(out, slot, F, a, b, dA, dB, color, sill = false) {
  for (let i = 0; i + 1 < a.length; i++) quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
  if (sill) quad4(out, slot, F.P(...a.at(-1), dA), F.P(...b.at(-1), dB), F.P(...b[0], dB), F.P(...a[0], dA), color);
}
const pane = (out, slot, F, outline, d, color) => fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** A slit with a pointed head, lying dark on its wall. */
const slit = (out, F, u, y, w, h, d, color = DARK) =>
  fan(out, 'glass', [[u - w, y], [u + w, y], [u + w, y + h - w * 1.4], [u, y + h], [u - w, y + h - w * 1.4]].map(([a, b]) => F.P(a, b, d)), color);

let state = 11;
const random = () => {
  state = (state * 48271) % 2147483647;
  return state / 2147483647;
};

// -------------------------------------------------------------------------------------------- the hall

/** The hall's outline at `d` from its axis, from the south-west round the choir to the north-west. */
const shape = (d, west = WEST) => {
  const k = d / HALL;
  const south = [[west, d], [APEX, d], [APEX + 11 * k, 16.2 * k], [APEX + 18.7 * k, 6.5 * k]];
  return [...south, ...south.slice().reverse().map(([x, z]) => [x, -z])];
};
/** A surface rising from one outline to another. */
function skirt(out, slot, lower, y, upper, Y, color) {
  for (let i = 0; i + 1 < lower.length; i++) {
    const [a, b, c, e] = [lower[i], lower[i + 1], upper[i + 1], upper[i]];
    if (Math.hypot(c[0] - e[0], c[1] - e[1]) < 1e-6) tri(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], color);
    else quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], color);
  }
}
/** A moulding along an outline: face, top and soffit. */
function course(out, slot, d, y, Y, proud, color, { path = shape, slope = 0 } = {}) {
  const a = path(d),
    b = path(d + proud);
  skirt(out, slot, a, y, b, y, color);
  skirt(out, slot, b, y, b, Y - slope, color);
  skirt(out, slot, b, Y - slope, a, Y, color);
}

const WINDOW = { half: 1.62, low: 4.7, spring: 23.3, rise: 2.8 };
const BAYS = Array.from({ length: 10 }, (_, i) => -34.7 + 7.4 * i);

/** One tall window: brick arch, splayed reveal, glass with its mullions, iron bars and tracery. */
function tallWindow(out, F, u, low, detail, [u0, u1], [y0, y1]) {
  const { half, spring, rise } = WINDOW;
  if (detail < 2) {
    if (detail) flat(out, 'brick', F, u0, u1, y0, y1, 0, BRICK);
    if (detail) return pane(out, 'glass', F, arch(u, half * 0.85, low, spring, rise, 1), 0.12, GLASS);
    return flat(out, 'glass', F, u - half, u + half, low, spring + 1.6, 0.14, GLASS);
  }
  const steps = detail === 3 ? 4 : 2,
    deep = 0.75,
    g = half - 0.42;
  const hole = arch(u, half, low, spring, rise, steps),
    inner = arch(u, g, low + 0.45, spring, rise - 0.5, steps);
  pierced(out, 'brick', F, [u0, u1], [y0, y1], hole, 0, BRICK);
  reveal(out, 'brick', F, hole, inner, 0, -deep, SHAFT, true);
  pane(out, 'glass', F, inner, -deep, GLASS);
  if (detail < 3) return flat(out, 'glass', F, u - 0.08, u + 0.08, low + 0.45, spring + rise * 0.6, 0.1 - deep, BAR);
  const wide = arch(u, half + 0.42, low, spring, rise + 0.55, steps);
  for (let i = 1; i + 2 < wide.length; i++) quad4(out, 'brick', F.P(...wide[i], 0.06), F.P(...hole[i], 0.06), F.P(...hole[i + 1], 0.06), F.P(...wide[i + 1], 0.06), ARCH);
  const w = (2 * g) / 3;
  for (const k of SIDES) flat(out, 'glass', F, u + (k * w) / 2 - 0.07, u + (k * w) / 2 + 0.07, low + 0.45, spring + 1.15, 0.12 - deep, BAR);
  const rows = Math.round((spring - low) / 1.55);
  for (let i = 1; i <= rows; i++) {
    const y = low + 0.45 + ((spring - low - 0.45) * i) / rows;
    flat(out, 'glass', F, u - g, u + g, y - 0.05, y + 0.05, 0.07 - deep, BAR);
  }
  // Tracery: three little arches and a ring over them.
  for (const k of [-1, 0, 1])
    for (const s of SIDES) {
      const a = u + k * w + (s * w) / 2,
        b = u + k * w,
        e = s * 0.11;
      const p = [F.P(a - e, spring, 0.14 - deep), F.P(a, spring, 0.14 - deep), F.P(b, spring + (k ? 0.75 : 1.3), 0.14 - deep), F.P(b, spring + (k ? 0.58 : 1.1), 0.14 - deep)];
      quad4(out, 'trim', ...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), PANEL);
    }
}

/** A portal under a shortened window: a box of brick before the wall with a deep pointed niche and its door. */
function portal(out, F, u, top, detail, dial) {
  const w = 3.25,
    d = 0.55;
  if (!detail) return dial ? flat(out, 'trim', F, u - 3.05, u + 3.05, 9.7, 18, 0.14, WHITE) : undefined;
  if (detail < 2) {
    fbox(out, 'brick', F, u - w, u + w, 0, top - 0.8, 0, d, BRICK);
    pane(out, 'glass', F, arch(u, 2, 0, 5, 3.3, 1), d + 0.12, detail ? DOOR : DARK);
  } else {
    const steps = detail === 3 ? 5 : 2,
      hole = arch(u, 2.35, 0.3, 5, 3.4, steps),
      inner = arch(u, 2, 0.3, 5, 3, steps);
    pierced(out, 'brick', F, [u - w, u + w], [-1.4, top - 0.8], hole, d, BRICK);
    for (const s of SIDES) {
      const p = [F.P(u + s * w, -1.4, s > 0 ? d : 0), F.P(u + s * w, -1.4, s > 0 ? 0 : d), F.P(u + s * w, top - 0.8, s > 0 ? 0 : d), F.P(u + s * w, top - 0.8, s > 0 ? d : 0)];
      quad4(out, 'brick', ...p, BRICK);
    }
    const back = -1.3;
    reveal(out, 'trim', F, hole, inner, d, back, PLASTER);
    pane(out, 'trim', F, inner, back, PLASTER);
    quad4(out, 'trim', F.P(u - 2.35, 0.3, d), F.P(u + 2.35, 0.3, d), F.P(u + 2, 0.3, back), F.P(u - 2, 0.3, back), GRANITE);
    fbox(out, 'trim', F, u - 2.6, u + 2.6, -1.4, 0.3, d - 0.1, d + 0.9, GRANITE);
    const door = arch(u, 1.25, 0.3, 3.1, 1.5, steps);
    pane(out, 'glass', F, door, back + 0.12, DOOR);
    if (detail === 3) {
      const frame = arch(u, 1.7, 0.3, 3.1, 2.1, steps);
      reveal(out, 'trim', F, frame, door, back + 0.3, back + 0.3, PALE);
      reveal(out, 'trim', F, door, door, back + 0.3, back + 0.12, PANEL);
      flat(out, 'glass', F, u - 0.03, u + 0.03, 0.3, 3.1, back + 0.17, DARK);
      flat(out, 'glass', F, u - 1.2, u + 1.2, 3.05, 3.2, back + 0.18, DARK);
      const lip = arch(u, 2.7, 0.3, 5, 3.9, steps);
      reveal(out, 'trim', F, lip, hole, d + 0.1, d + 0.1, PALE);
    }
  }
  quad4(out, 'copper', F.P(u - w - 0.15, top - 0.85, d + 0.25), F.P(u + w + 0.15, top - 0.85, d + 0.25), F.P(u + w + 0.15, top, 0.02), F.P(u - w - 0.15, top, 0.02), COPPER_DARK);
  if (!dial) return;
  // The sundial: a white field with its golden sun.
  flat(out, 'trim', F, u - 3.05, u + 3.05, 9.7, 18, d + 0.12, WHITE);
  if (detail < 3) return;
  fan(out, 'gold', Array.from({ length: 10 }, (_, i) => F.P(u + 0.35 + 0.55 * Math.cos((i / 10) * TAU), 16.6 + 0.55 * Math.sin((i / 10) * TAU), d + 0.2)), GOLD);
  for (const [a, y] of [[-0.85, 13.4], [0.75, 13.1]]) slit(out, F, u + a, y, 0.24, 1.3, d + 0.2);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.12 + 0.127 * i),
      p = (r, e) => F.P(u + 0.35 + r * Math.cos(a) - e * Math.sin(a), 16.6 + r * Math.sin(a) + e * Math.cos(a), d + 0.17);
    const r = 5.4 - Math.abs(i - 3) * 0.75;
    quad4(out, 'trim', p(0.8, -0.03), p(r, -0.03), p(r, 0.03), p(0.8, 0.03), PANEL);
  }
}

/** A swept dormer: a dark mouth under a tongue of tiles running up the roof. */
function dormer(out, path, i, t, y, Y, lower, upper, detail) {
  const at = (s, h, lift) => {
    const k = (h - y) / (Y - y),
      p = mix(path(lower)[i], path(lower)[i + 1], s),
      q = mix(path(upper)[i], path(upper)[i + 1], s);
    const m = mix(p, q, k);
    return [m[0], h + lift, m[1]];
  };
  const [p, q] = [path(lower)[i], path(lower)[i + 1]],
    len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return (h) => {
    const e = 0.62 / len;
    const a = at(t - e, h, 0),
      b = at(t + e, h, 0),
      A = at(t - e, h, 0.62),
      B = at(t + e, h, 0.62),
      c = at(t, h + 2.1, 0.02);
    const l = at(t - e * 1.2, h + 1.9, 0.02),
      r = at(t + e * 1.2, h + 1.9, 0.02);
    quad4(out, 'glass', a, b, B, A, DARK);
    quad4(out, 'tile', A, B, r, l, TILE);
    if (detail === 3) {
      tri(out, 'tile', a, A, l, TILE);
      tri(out, 'tile', B, b, r, TILE);
    }
    return c;
  };
}

function hall(out, detail) {
  const ring = shape(HALL);
  const low = [];
  for (let i = 0; i + 1 < ring.length; i++) {
    const F = wallFace(ring[i], ring[i + 1]);
    const long = F.length > 30,
      north = i > 3;
    const bays = long ? BAYS.map((x) => (north ? APEX - x : x - WEST)) : [F.length / 2];
    const edges = long ? bays.slice(1).map((u, k) => (u + bays[k]) / 2) : [];
    if (north && long) {
      bays.reverse();
      edges.length = 0;
      bays.slice(1).forEach((u, k) => edges.push((u + bays[k]) / 2));
    }
    const cuts = [0, ...edges, F.length];
    // The foot of the wall, left open at the portals.
    const doors = long ? bays.filter((_, k) => [1, 6].includes(north ? 9 - k : k)) : [];
    const open = detail > 1 ? doors : [];
    const runs = [0, ...open.flatMap((u) => [u - 3.2, u + 3.2]), F.length];
    if (!detail) flat(out, 'brick', F, 0, F.length, -1.4, EAVES, 0, BRICK);
    for (let k = 0; k < runs.length && detail; k += 2) {
      const [a, b] = [runs[k], runs[k + 1]];
      fbox(out, 'trim', F, a, b, -1.4, 1.6, -0.3, 0.3, GRANITE);
      flat(out, 'brick', F, a, b, 1.5, 3.9, 0, BRICK);
      if (detail > 1) fbox(out, 'trim', F, a, b, 4, 4.45, 0, 0.24, PALE, { bottom: true });
    }
    bays.forEach((u, k) => {
      const bay = long ? (north ? 9 - k : k) : -1; // counted from the towers
      const door = bay === 1 || bay === 6,
        dial = bay === 6 && !north;
      let sill = WINDOW.low;
      if (door) sill = dial ? 19.6 : 12;
      else if (north && bay > 6) sill = 14.4;
      else if (north && bay < 0 && i > 3) sill = 19.6;
      const base = door && detail > 1 ? 9.6 : 3.9;
      tallWindow(out, F, u, sill, detail, [cuts[k], cuts[k + 1]], [base, EAVES]);
      if (!door) return;
      if (base > 4) for (const [a, b] of [[cuts[k], u - 3.2], [u + 3.2, cuts[k + 1]]]) flat(out, 'brick', F, a, b, 3.9, base, 0, BRICK);
      portal(out, F, u, dial ? 19.2 : 11.6, detail, dial);
    });
    if (detail > 1)
      cuts.forEach((u, k) => {
        // Flat strips between the bays, and the dark rainwater pipes on every other one.
        if (long && k && k + 1 < cuts.length) fbox(out, 'brick', F, u - 0.75, u + 0.75, 1.5, 26.6, 0, 0.16, BRICK);
        if (detail === 3 && long && k && k + 1 < cuts.length) {
          // Old gravestones let into the wall.
          fbox(out, 'trim', F, u - 0.6, u + 0.6, 1.75, 3.75, 0, 0.3, PANEL);
          flat(out, 'trim', F, u - 0.42, u + 0.42, 1.95, 3.55, 0.36, PALE);
        }
        if (long ? [2, 4, 7, 9, 10].includes(k) : k) fbox(out, 'copper', F, u - 0.2, u - 0.04, 1.6, EAVES, 0, detail === 3 ? 0.36 : 0.34, GUTTER);
      });
    low.push(F);
  }
  if (detail > 1) {
    course(out, 'trim', HALL, 26.7, 27.25, 0.35, PALE);
  }
  // The chapels' roof, the pale band and the great roof.
  const eave = HALL + 0.75,
    foot = 15.5;
  if (detail) {
    skirt(out, 'copper', shape(HALL), 27.2, shape(eave), 27.2, GUTTER);
    skirt(out, 'copper', shape(eave), 27.2, shape(eave), 27.5, GUTTER);
  }
  skirt(out, 'tile', shape(eave), 27.5, shape(foot), BAND[0], TILE);
  skirt(out, 'trim', shape(foot), BAND[0], shape(foot), BAND[1], PALE);
  const over = foot + 0.65,
    top = shape(0);
  if (detail) {
    skirt(out, 'copper', shape(foot), BAND[1] - 0.15, shape(over), BAND[1] - 0.15, GUTTER);
    skirt(out, 'copper', shape(over), BAND[1] - 0.15, shape(over), BAND[1] + 0.1, GUTTER);
  }
  const base = BAND[1] + 0.1;
  skirt(out, 'tile', shape(over), base, top, RIDGE_Y, TILE);
  // The narrow ends of the long walls that show past the towers.
  for (const s of SIDES) flat(out, 'brick', facade([WEST, s * (HALL - 0.2)], [0, 1]), -0.2, 0.2, -1.4, 27.2, 0, BRICK);
  // The roof ends that show past the towers.
  for (const s of SIDES) {
    const p = [[HALL - 0.4, 26.8], [eave, 27.5], [HALL - 0.4, 28.1]].map(([z, y]) => [WEST, y, s * z]);
    tri(out, 'tile', ...(s > 0 ? p : p.reverse()), TILE);
  }
  if (!detail) return turn(out, 'gold', [APEX, 0], [[0.3, RIDGE_Y - 0.2], [0, 60.4]], 3, GOLD);
  const roof = (y) => (over * (RIDGE_Y - y)) / (RIDGE_Y - base),
    lean = (y) => eave - ((eave - foot) * (y - 27.5)) / (BAND[0] - 27.5);
  if (detail > 1) {
    // Hips and ridge under rounded tiles; snow rails across the slopes.
    for (let i = 1; i < 7; i++) {
      const p = (d, y) => { const q = shape(d)[i]; return [q[0], y, q[1]]; };
      rod(out, 'tile', p(eave, 27.55), p(foot, BAND[0] + 0.05), 0.2, RIDGE, detail === 3 ? 4 : 3);
      rod(out, 'tile', p(over, base + 0.05), [APEX, RIDGE_Y, 0], 0.22, RIDGE, detail === 3 ? 4 : 3);
    }
    rod(out, 'tile', [WEST, RIDGE_Y, 0], [APEX, RIDGE_Y, 0], 0.24, RIDGE, 4);
    for (const y of [33.4, 40.9, 49.4]) skirt(out, 'copper', shape(roof(y) + 0.1), y, shape(roof(y) + 0.1), y + 0.3, RAIL);
    skirt(out, 'copper', shape(lean(28.1) + 0.1), 28.1, shape(lean(28.1) + 0.1), 28.45, RAIL);
    for (let i = 0; i < 7; i++) {
      const long = i % 6 === 0,
        n = long ? 11 : 1;
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n;
        for (const y of [35, 43.8, ...(long ? [51.4] : [])]) dormer(out, shape, i, long ? t : 0.5, base, RIDGE_Y, over, 0, detail)(y);
        if (long || i) dormer(out, shape, i, long ? (k + 0.75) / (n + 0.4) : 0.5, 27.5, BAND[0], eave, foot, 2)(28.75);
      }
    }
  }
  // The panels of the band: a post in every bay, tracery squares between.
  const dado = shape(foot);
  for (let i = 0; i < 7; i++) {
    const F = wallFace(dado[i], dado[i + 1]),
      n = Math.round(F.length / 7.4);
    for (let k = 0; k < n; k++) {
      const a = (F.length * k) / n,
        b = (F.length * (k + 1)) / n;
      flat(out, 'trim', F, a + 0.55, b - 0.55, BAND[0] + 0.45, BAND[1] - 0.4, detail > 1 ? 0.06 : 0.12, PANEL);
      if (detail < 2) continue;
      flat(out, 'glass', F, a - (k ? 0.14 : -0.2), a + (k ? 0.14 : 0.45), BAND[0] + 0.5, BAND[1] - 0.45, 0.08, DARK);
      if (detail < 3) continue;
      const m = 6,
        w = (b - a - 1.1) / m,
        y = (BAND[0] + BAND[1]) / 2;
      for (let j = 0; j < m; j++) {
        const u = a + 0.55 + w * (j + 0.5),
          r = 0.42;
        quad4(out, 'trim', F.P(u, y - r, 0.12), F.P(u + r, y, 0.12), F.P(u, y + r, 0.12), F.P(u - r, y, 0.12), PALE);
        quad4(out, 'glass', F.P(u, y - 0.16, 0.18), F.P(u + 0.16, y, 0.18), F.P(u, y + 0.16, 0.18), F.P(u - 0.16, y, 0.18), DARK);
      }
    }
  }
  // The rod with its golden ball at the end of the ridge.
  turn(out, 'gold', [APEX, 0], [[0.3, RIDGE_Y - 0.2], [0.14, 56.6], [0.12, 57.3]], pick(detail, 3, 3, 4, 6), GOLD);
  turn(out, 'gold', [APEX, 0], [[0, 57.2], [0.42, 57.65], [0, 58.1]], pick(detail, 4, 4, 6, 8), GOLD);
  if (detail > 1) {
    turn(out, 'gold', [APEX, 0], [[0.07, 58], [0.05, 60.4]], 3, DIAL);
    const F = facade([APEX, 0], [1, 0]);
    prism(out, 'gold', F, [[-0.7, 59.4], [0.5, 59.4], [0.9, 59.7], [0.5, 60], [-0.7, 60]], -0.03, 0.03, GOLD);
  }
}

// ----------------------------------------------------------------------------- between the towers

const GAP = T.z - T.a - 0.02; // half the width between the towers' inner walls

function west(out, detail) {
  // The hall's gable, a plain wall between the towers with a level coping.
  const G = facade([WEST - 0.7, 0], [0, 1]);
  flat(out, 'brick', G, -GAP, GAP, 40, 55.3, 0, BRICK);
  quad4(out, 'trim', [WEST - 0.85, 55.5, -GAP], [WEST - 0.85, 55.5, GAP], [WEST + 0.15, 55.5, GAP], [WEST + 0.15, 55.5, -GAP], LEDGE);
  flat(out, 'trim', G, -GAP, GAP, 55.1, 55.5, 0.15, LEDGE);
  const E = facade([WEST + 0.15, 0], [0, -1]);
  flat(out, 'trim', E, -GAP, GAP, 46, 55.5, 0, BRICK);
  if (detail === 3) {
    // The line of the older roof on it.
    for (const s of SIDES) rod(out, 'brick', G.P(s * 5.6, 45.6, 0.02), G.P(0, 53.4, 0.02), 0.11, SHAFT);
    for (const y of [47.2, 50]) for (const u of [-3.6, -1.2, 1.2, 3.6]) flat(out, 'glass', G, u - 0.12, u + 0.12, y, y + 0.25, 0.05, DARK);
  }
  // The bay below it: its roof, the great west window and the porch.
  const W = facade([-49.8, 0], [0, 1]);
  quad4(out, 'tile', [-50.4, 31.2, -GAP], [-50.4, 31.2, GAP], [WEST - 0.6, 43.6, GAP], [WEST - 0.6, 43.6, -GAP], TILE);
  if (detail) {
    flat(out, 'copper', W, -GAP, GAP, 30.9, 31.2, 0.6, GUTTER);
    quad4(out, 'trim', W.P(-GAP, 30.9, 0), W.P(GAP, 30.9, 0), W.P(GAP, 30.9, 0.6), W.P(-GAP, 30.9, 0.6), PALE);
  }
  const hole = arch(0, 2.2, 19.4, 26.2, 3.3, pick(detail, 1, 1, 3, 5));
  if (detail < 2) {
    flat(out, 'brick', W, -GAP, GAP, 16.5, 31, 0, BRICK);
    pane(out, 'glass', W, hole, 0.12, GLASS);
  } else {
    const inner = arch(0, 1.75, 20, 26.2, 2.7, detail === 3 ? 5 : 3);
    pierced(out, 'brick', W, [-GAP, GAP], [16.5, 31], hole, 0, BRICK);
    reveal(out, 'brick', W, hole, inner, 0, -0.8, SHAFT, true);
    pane(out, 'glass', W, inner, -0.8, GLASS);
    for (const u of [-0.88, 0, 0.88]) flat(out, 'glass', W, u - 0.07, u + 0.07, 20, 28.2 - Math.abs(u) * 0.9, -0.66, PALE);
    if (detail === 3) {
      for (let y = 21; y < 27; y += 1.05) flat(out, 'glass', W, -1.75, 1.75, y - 0.05, y + 0.05, -0.72, BAR);
      const wide = arch(0, 2.75, 19.4, 26.2, 4, 5);
      for (let i = 1; i + 2 < wide.length; i++) quad4(out, 'brick', W.P(...wide[i], 0.06), W.P(...hole[i], 0.06), W.P(...hole[i + 1], 0.06), W.P(...wide[i + 1], 0.06), ARCH);
      flat(out, 'trim', W, -GAP, GAP, 30.2, 30.9, 0.12, PALE);
      for (const y of [21.5, 25, 28.4]) for (const u of [-4.4, 4.4]) flat(out, 'glass', W, u - 0.12, u + 0.12, y, y + 0.25, 0.05, DARK);
    }
  }
  const P = facade([-53.2, 0], [0, 1]);
  quad4(out, 'tile', P.P(-GAP, 17, 0.45), P.P(GAP, 17, 0.45), W.P(GAP, 19, 0), W.P(-GAP, 19, 0), TILE);
  if (detail) {
    flat(out, 'copper', P, -GAP, GAP, 16.7, 17, 0.45, GUTTER);
    quad4(out, 'copper', P.P(-GAP, 16.7, 0), P.P(GAP, 16.7, 0), P.P(GAP, 16.7, 0.45), P.P(-GAP, 16.7, 0.45), GUTTER);
  }
  if (detail < 2) {
    flat(out, 'brick', P, -GAP, GAP, -1.4, 16.9, 0, BRICK);
    pane(out, 'trim', P, arch(0, 4.1, 0, 8.4, 5.6, detail ? 2 : 1), 0.12, detail ? PLASTER : PANEL);
    if (detail) pane(out, 'glass', P, arch(0, 1.7, 0.4, 3.8, 2, 1), 0.24, DOOR);
    return;
  }
  const n = detail === 3 ? 7 : 3,
    niche = arch(0, 4.2, 0.35, 8.4, 5.9, n),
    rear = arch(0, 3.7, 0.35, 8.4, 5.2, n),
    back = -2.9;
  pierced(out, 'brick', P, [-GAP, GAP], [-1.4, 16.9], niche, 0, BRICK);
  reveal(out, 'trim', P, niche, rear, 0, back, PLASTER);
  pane(out, 'trim', P, rear, back, PLASTER);
  quad4(out, 'trim', P.P(-4.2, 0.35, 0), P.P(4.2, 0.35, 0), P.P(3.7, 0.35, back), P.P(-3.7, 0.35, back), GRANITE);
  fbox(out, 'trim', P, -4.4, 4.4, -1.4, 0.35, -0.1, 0.8, GRANITE);
  const door = arch(0, 1.75, 0.8, 4, 2.2, detail === 3 ? 5 : 2);
  pane(out, 'glass', P, door, back + 0.14, DOOR);
  const frame = arch(0, 2.45, 0.8, 4, 3.2, detail === 3 ? 5 : 2);
  reveal(out, 'trim', P, frame, door, back + 0.35, back + 0.2, PANEL);
  if (detail < 3) return;
  fbox(out, 'trim', P, -3, 3, 0.35, 0.8, back, back + 0.9, GRANITE);
  reveal(out, 'trim', P, arch(0, 4.65, 0.35, 8.4, 6.5, n), niche, 0.08, 0.08, PALE);
  flat(out, 'glass', P, -0.04, 0.04, 0.8, 4, back + 0.2, DARK);
  flat(out, 'glass', P, -1.7, 1.7, 3.9, 4.08, back + 0.21, DARK);
  for (const s of SIDES) {
    // The ogee over the door with its crockets, and the two figures under their canopies.
    const p = [[2.45, 4.1], [1.3, 6.3], [0.3, 7.5], [0, 9.4]].map(([u, y]) => P.P(s * u, y, back + 0.42));
    for (let i = 0; i < 3; i++) rod(out, 'trim', p[i], p[i + 1], 0.13, PALE, 4);
    for (const [u, y] of [[2, 5.3], [1.4, 6.4], [0.75, 7.2]]) fbox(out, 'trim', P, s * u - 0.2 + s * 0.15, s * u + 0.2 + s * 0.15, y, y + 0.4, back, back + 0.55, PALE, { bottom: true });
    fbox(out, 'trim', P, s * 3.05 - 0.22, s * 3.05 + 0.22, 5, 6.7, back, back + 0.5, SHAFT, { bottom: true });
    fbox(out, 'trim', P, s * 3.05 - 0.3, s * 3.05 + 0.3, 7, 7.9, back, back + 0.6, PALE, { bottom: true });
    fbox(out, 'trim', P, s * 3.05 - 0.28, s * 3.05 + 0.28, 4.5, 5, back, back + 0.6, PALE, { bottom: true });
    slit(out, P, s * 5.2, 11.6, 0.22, 1.2, 0.06);
  }
  fbox(out, 'trim', P, -0.45, 0.45, 9.1, 9.7, back, back + 0.6, PALE, { bottom: true });
}

// ------------------------------------------------------------------------------------------ the towers

/** The outline of the square stage with its corner piers, grown by d. */
function towerPlan(c, d) {
  const { a, b, pier } = T,
    side = [[-b - d, b + d], [-pier + d, b + d], [-pier + d, a + d], [pier - d, a + d], [pier - d, b + d]];
  // South, east, north and west in turn, each from its left to its right seen from outside.
  const turns = [([u, v]) => [u, v], ([u, v]) => [v, -u], ([u, v]) => [-u, -v], ([u, v]) => [-v, u]];
  return turns.flatMap((f) => side.map((p) => { const [x, z] = f(p); return [c[0] + x, c[1] + z]; }));
}
const loop = (ring) => [...ring, ring[0]];

/** The square stage, from the ground to the foot of the octagon. */
function shaft(out, s, detail) {
  const c = [T.x, s * T.z];
  const { a, b, pier } = T,
    top = LEDGES.at(-1) + 0.24; // up under the weathered slope
  const F = fronts(c); // west, south, east, north
  const free = [true, s > 0, false, s < 0]; // the fronts with a window at their foot
  if (detail < 2) {
    F.forEach((f, i) => {
      flat(out, 'brick', f, -b, b, -1.4, top, b, TOWER);
      if (free[i] && detail) pane(out, 'glass', f, arch(0, 1.4, 4.6, 9.6, 2.4, 1), b + 0.12, GLASS);
      if (detail) for (const k of SIDES) flat(out, 'brick', f, k * 5.52 - 1.15, k * 5.52 + 1.15, 4, top, b + 0.12, SHAFT);
      for (const y of detail ? LEDGES.slice(3) : [31.4, 47, top]) flat(out, 'trim', f, -b - 0.24, b + 0.24, y - (detail ? 1.35 : 2), y, b + 0.24, PALE);
      if (detail) for (const y of [19.8, 27.4, 34.6, 42.2, 50]) flat(out, 'glass', f, -0.35, 0.35, y, y + 1.6, b + 0.12, DARK);
    });
    return;
  }
  F.forEach((f, i) => {
    // Wall and piers.
    const hole = arch(0, 2, 4.2, 9.2, 3.2, detail === 3 ? 4 : 2);
    if (free[i]) {
      const g = arch(0, 1.35, 4.9, 9.2, 2.2, detail === 3 ? 4 : 2);
      pierced(out, 'brick', f, [-pier, pier], [-1.4, 17], hole, a, TOWER);
      reveal(out, 'brick', f, hole, g, a, a - 0.8, SHAFT, true);
      pane(out, 'glass', f, g, a - 0.8, GLASS);
      flat(out, 'glass', f, -0.08, 0.08, 4.9, 10.6, a - 0.68, BAR);
      flat(out, 'brick', f, -pier, pier, 17, top, a, TOWER);
    } else flat(out, 'brick', f, -pier, pier, -1.4, top, a, TOWER);
    for (const k of SIDES) {
      const [u, v] = k > 0 ? [pier, b] : [-b, -pier];
      flat(out, 'brick', f, u, v, -1.4, top, b, TOWER);
      const e = k * pier,
        p = [f.P(e, -1.4, k > 0 ? a : b), f.P(e, -1.4, k > 0 ? b : a), f.P(e, top, k > 0 ? b : a), f.P(e, top, k > 0 ? a : b)];
      quad4(out, 'brick', ...p, TOWER);
    }
    // Tracery under every ledge, slits and putlog holes on the walls, shafts on the piers.
    LEDGES.forEach((y, j) => {
      if (j < 2) return;
      const h = j < 5 ? 1.55 : 1.3,
        lower = LEDGES[j - 1] + 0.45;
      for (const k of SIDES) {
        const m = k * (pier + b) * 0.5;
        flat(out, 'trim', f, m - 1.12, m + 1.12, y - h - 0.25, y - 0.3, b + 0.07, PALE);
        if (detail < 3) {
          for (const w of [-0.55, 0.55]) flat(out, 'brick', f, m + w - 0.2, m + w + 0.2, lower, y - h - 0.3, b + 0.07, SHAFT);
          continue;
        }
        for (const w of [-0.99, -0.33, 0.33, 0.99]) fbox(out, 'brick', f, m + w - 0.13, m + w + 0.13, lower, y - h - 0.25, b, b + 0.17, SHAFT, { bottom: true });
        for (const w of [-0.66, 0, 0.66]) {
          flat(out, 'brick', f, m + w - 0.1, m + w + 0.1, lower + 0.2, y - h - 0.35, b + 0.05, DARK_BRICK);
          tri(out, 'glass', f.P(m + w - 0.26, y - h - 0.12, b + 0.12), f.P(m + w + 0.26, y - h - 0.12, b + 0.12), f.P(m + w, y - h + 0.45, b + 0.12), DARK_BRICK);
          quad4(out, 'glass', f.P(m + w, y - h + 0.45, b + 0.12), f.P(m + w + 0.18, y - h + 0.7, b + 0.12), f.P(m + w, y - h + 0.95, b + 0.12), f.P(m + w - 0.18, y - h + 0.7, b + 0.12), DARK_BRICK);
        }
      }
      if (j > 4) {
        flat(out, 'trim', f, -pier + 0.05, pier - 0.05, y - h - 0.05, y - 0.3, a + 0.07, PALE);
        for (let n = 0; n < 10 && detail === 3; n++) {
          const u = -3.75 + 0.833 * n;
          tri(out, 'glass', f.P(u - 0.27, y - h + 0.08, a + 0.12), f.P(u + 0.27, y - h + 0.08, a + 0.12), f.P(u, y - h + 0.72, a + 0.12), DARK_BRICK);
        }
      } else if (j === 4) flat(out, 'brick', f, -pier + 0.05, pier - 0.05, y - 1.1, y - 0.3, a + 0.07, ARCH);
      if (j < 4) return;
      const from = j === 4 ? 18.6 : lower;
      const slits = j === 8 ? [from + 1.2, from + 6] : j === 4 ? [from + 1] : [from + 0.5, y - h - 2.4];
      if (i !== 2 || y > 40) slits.forEach((q, n) => {
        // The bell-storey of old: one wider opening with shutters on the west.
        if (j === 6 && i === 0 && n === 1) return pane(out, 'trim', f, arch(0, 0.95, q - 0.9, q + 0.7, 0.95, detail === 3 ? 3 : 2), a + 0.08, PLASTER);
        slit(out, f, 0, q, 0.3, 1.5, a + 0.06);
        if (detail === 3) flat(out, 'trim', f, -0.45, 0.45, q - 0.2, q, a + 0.1, PALE);
      });
      if (detail === 3)
        for (const q of [from + 0.9, (from + y - h) / 2, y - h - 0.9])
          for (const u of [-2.9, -1.4, 1.4, 2.9]) flat(out, 'glass', f, u - 0.12, u + 0.12, q, q + 0.25, a + 0.05, DARK);
    });
  });
  // The ledges, running round the piers, and the granite foot.
  LEDGES.forEach((y, j) => {
    const d = j ? 0.28 : 0.4;
    const color = j ? LEDGE : GRANITE,
      y0 = j ? y - 0.2 : -1.4;
    const plans = [towerPlan(c, 0), towerPlan(c, d)];
    // Under the first two storeys only the piers have a ledge; the tall windows stand between them.
    const parts = j === 2 || j === 3 ? [0, 1, 2, 3].map((k) => plans.map((p) => [3, 4, 5, 6, 7].map((n) => p[(n + 5 * k) % 20]))) : [plans.map(loop)];
    for (const [lower, upper] of parts) {
      if (j) skirt(out, 'trim', lower, y - 0.3, upper, y0, color);
      if (detail > 2) skirt(out, 'trim', upper, y0, upper, y, color);
      skirt(out, 'trim', upper, detail > 2 ? y : y0, lower, y + (detail > 2 ? 0.22 : 0.1), color);
    }
  });
}
const DARK_BRICK = rgb('5f4a3f');

/** A ring round the octagon: from apothem p out to q between two heights. */
const ringed = (out, slot, c, profile, color) => turn(out, slot, c, profile.map(([r, y]) => [r / Math.cos(TAU / 16), y]), 8, color, TAU / 16);

const ONION = [[6.6, 86.9], [6.92, 87.9], [7.04, 89], [6.93, 89.9], [6.45, 91.2], [5.75, 92.3], [4.75, 93.4], [3.55, 94.3], [2.05, 94.95], [0.75, 95.4], [0.24, 96.2], [0.14, 97.4]];

/** The copper dome: eight lobes of standing seams meeting in sharp ribs. */
function dome(out, c, lift, detail) {
  const rows = pick(detail, [0, 2, 4, 6, 8, 11], [0, 2, 4, 6, 7, 8, 9, 11], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ONION.map((_, i) => i)).map((i) => ONION[i]);
  const m = pick(detail, 1, 1, 2, 6);
  // The wall goes up into the dome, and the bulging foot is closed underneath out to its edge.
  if (detail) ringed(out, 'trim', c, [[6.3, 86.5], [6.3, 86.95 + lift]], LEDGE);
  for (let i = 0; i < 8; i++) {
    const F = octo(c, i);
    const at = (t, [r, y]) => F.P((2 * t - 1) * r * Math.tan(TAU / 16), y + lift, r + (m > 1 ? 0.26 * (1 - (2 * t - 1) ** 2) * Math.min(1, r / 5) : 0));
    for (let k = 0; k < m && detail; k++) {
      const foot = [6.2, rows[0][1]],
        inner = (t) => F.P((2 * t - 1) * foot[0] * Math.tan(TAU / 16), foot[1] + lift, foot[0]);
      quad4(out, 'copper', inner(k / m), inner((k + 1) / m), at((k + 1) / m, rows[0]), at(k / m, rows[0]), COPPER_DARK);
    }
    for (let k = 0; k < m; k++) {
      // Rain has washed the seams into lighter and darker strips.
      const tone = mix(COPPER, COPPER_DARK, m > 2 ? 0.1 + 0.5 * random() : 0.2);
      for (let j = 0; j + 1 < rows.length; j++) {
        if (rows[j + 1][0] < 0.5 && k) continue;
        const [t, u] = rows[j + 1][0] < 0.5 ? [0, 1] : [k / m, (k + 1) / m];
        const low = rows[j][0] < 0.5 && m > 1 ? [0, 1] : [t, u];
        quad4(out, 'copper', at(low[0], rows[j]), at(low[1], rows[j]), at(u, rows[j + 1]), at(t, rows[j + 1]), j < 1 ? mix(tone, COPPER_DARK, 0.5) : tone);
      }
    }
    if (detail < 3) continue;
    for (let j = 0; j < 8; j++) rod(out, 'copper', at(0, rows[j]), at(0, rows[j + 1]), 0.13, COPPER_DARK, 3);
    if (i % 2 === 0) for (const [y, r] of [[91.6 + lift, 6.35]]) fbox(out, 'copper', F, -0.22, 0.22, y, y + 0.5, r - 0.4, r + 0.35, DARK, { bottom: true });
  }
  turn(out, 'gold', c, [[0, 97.3 + lift], [0.42, 97.45 + lift], [0.57, 97.87 + lift], [0.42, 98.3 + lift], [0, 98.45 + lift]], pick(detail, 4, 5, 6, 10), GOLD);
}

/** A clock: the white ring with its twelve hours, the dark middle and the golden hands. */
function clock(out, F, y, d, detail) {
  const disc = (r, n) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU)]);
  const n = pick(detail, 6, 8, 12, 24);
  if (detail < 2) {
    fan(out, 'trim', disc(2.4, n).map(([u, v]) => F.P(u, v, d + 0.12)), WHITE);
    if (detail) fan(out, 'glass', disc(1.45, n).map(([u, v]) => F.P(u, v, d + 0.24)), DIAL);
    return;
  }
  prism(out, 'trim', F, disc(2.4, n), d, d + 0.16, WHITE);
  fan(out, 'glass', disc(1.45, n).map(([u, v]) => F.P(u, v, d + 0.22)), DIAL);
  const hand = (deg, r, w) => {
    const [x, z] = [Math.sin((deg / 360) * TAU), Math.cos((deg / 360) * TAU)];
    const p = (a, b) => F.P(a * x + b * z, y + a * z - b * x, d + 0.32);
    quad4(out, 'gold', p(-0.3, -w), p(-0.3, w), p(r, w), p(r, -w), GOLD);
  };
  hand(300, 1.35, 0.13);
  hand(55, 1.95, 0.1);
  if (detail < 3) return;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      p = (r, w) => F.P(r * Math.cos(a) - w * Math.sin(a), y + r * Math.sin(a) + w * Math.cos(a), d + 0.22);
    for (const w of i % 3 ? [-0.1, 0.1] : [-0.16, 0, 0.16]) quad4(out, 'glass', p(1.6, w - 0.035), p(2.2, w - 0.035), p(2.2, w + 0.035), p(1.6, w + 0.035), DIAL);
  }
  // A little pitched hood keeps the rain off.
  for (const s of SIDES) {
    const e = [[s * 2.5, 65.7], [0, 66.6]].map(([u, h]) => [F.P(u, h, d), F.P(u, h, d + 0.55), F.P(u, h - 0.22, d + 0.55), F.P(u, h - 0.22, d)]);
    for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) {
      const q = [e[0][i], e[0][j], e[1][j], e[1][i]];
      quad4(out, 'copper', ...(s > 0 ? q : q.reverse()), GUTTER);
    }
  }
}

/** The octagon with its clocks, bell openings and gallery, and the dome on it. */
function octagon(out, s, detail) {
  const c = [T.x, s * T.z],
    lift = s > 0 ? 0 : 0.12;
  const A = 6.42,
    B = 6.26,
    foot = 57.7,
    waist = 68.5,
    walk = 81.2,
    top = 86.9;
  const half = (r) => r * Math.tan(TAU / 16);
  const dials = [s < 0 ? 6 : 2, 4, 0];
  // The weathered slope from the square to the octagon.
  const square = [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([x, z]) => [c[0] + x * (T.b + 0.28), c[1] + z * (T.b + 0.28)]);
  for (let i = 0; i < 4; i++) {
    const p = square[i],
      q = square[(i + 1) % 4],
      f = octo(c, 2 * i),
      g = octo(c, 2 * i + 1),
      y = foot + 0.2;
    const h = half(A);
    quad4(out, 'trim', [q[0], y, q[1]], [p[0], y, p[1]], f.P(h, 59.1, A), f.P(-h, 59.1, A), LEDGE);
    tri(out, 'trim', [q[0], y, q[1]], g.P(h, 59.1, A), g.P(-h, 59.1, A), LEDGE);
    // Its edge stands out over the wall between the piers: closed underneath.
    if (detail > 1) {
      const w = T.b + 0.28,
        n = T.a - 0.1;
      quad4(out, 'trim', f.P(-n, y, n), f.P(n, y, n), f.P(w, y, w), f.P(-w, y, w), LEDGE);
    }
  }
  for (let i = 0; i < 8; i++) {
    const F = octo(c, i),
      ha = half(A),
      hb = half(B);
    const face = i % 2 === 0;
    if (!detail) {
      // From afar: plain sides, a pale belt under the gallery, one pier on every slanting side.
      flat(out, 'brick', F, -ha, ha, foot + 0.4, 79.7, A, TOWER);
      flat(out, 'trim', F, -ha, ha, 79.7, 81.9, A, LEDGE);
      flat(out, 'brick', F, -ha, ha, 81.9, top, A, TOWER);
      if (face) {
        flat(out, 'glass', F, -1.1, 1.1, 71.6, 77.8, A + 0.14, DARK);
        if (dials.includes(i)) clock(out, F, 63, A, detail);
        continue;
      }
      flat(out, 'brick', F, -1.4, 1.4, foot, 78, 7.3, TOWER);
      quad4(out, 'trim', F.P(-1.4, 78, 7.3), F.P(1.4, 78, 7.3), F.P(1.4, 79.6, A), F.P(-1.4, 79.6, A), LEDGE);
      for (const k of SIDES) {
        const p = [F.P(k * 1.4, foot, 7.3), F.P(k * 1.4, foot, A), F.P(k * 1.4, 79.6, A), F.P(k * 1.4, 78, 7.3)];
        quad4(out, 'brick', ...(k > 0 ? p : p.reverse()), TOWER);
      }
      continue;
    }
    flat(out, 'brick', F, -ha, ha, foot + 0.4, waist, A, TOWER);
    const clocked = dials.includes(i);
    if (clocked) clock(out, F, 63, A, detail);
    if (face) {
      if (detail < 2) {
        flat(out, 'brick', F, -hb, hb, waist, top, B, TOWER);
        pane(out, 'glass', F, arch(0, 1.15, 71.7, 76.6, 2.2, 1), B + 0.12, DARK);
      } else {
        const steps = detail === 3 ? 4 : 2,
          hole = arch(0, 1.75, 71.3, 76.4, 2.7, steps),
          inner = arch(0, 1.1, 71.9, 76.4, 1.9, steps),
          deep = B - 0.75;
        pierced(out, 'brick', F, [-hb, hb], [waist, walk], hole, B, TOWER);
        reveal(out, 'brick', F, hole, inner, B, deep, SHAFT, true);
        pane(out, 'glass', F, inner, deep, DARK);
        flat(out, 'trim', F, -0.1, 0.1, 71.9, 76.6, deep + 0.14, LEDGE);
        if (detail === 3) {
          for (const k of SIDES) {
            for (const [p, q] of [[[0, 76.4], [k * 0.55, 77.3]], [[k * 0.55, 77.3], [k * 1.05, 76.4]], [[k * 0.4, 77.2], [0, 78]]]) rod(out, 'trim', F.P(...p, deep + 0.12), F.P(...q, deep + 0.12), 0.09, LEDGE, 3);
          }
          for (let y = 72.6; y < 76; y += 0.75) flat(out, 'glass', F, -1.1, 1.1, y, y + 0.16, deep + 0.08, RAIL);
        }
        fbox(out, 'trim', F, -1.95, 1.95, 70.6, 71.35, B, B + 0.28, LEDGE, { bottom: true });
        if (!clocked) fbox(out, 'trim', F, -1.9, 1.9, 66, 66.35, A, A + 0.25, LEDGE, { bottom: true });
      }
    } else {
      flat(out, 'brick', F, -hb, hb, waist, walk, B, TOWER);
      if (detail < 2) flat(out, 'brick', F, -hb, hb, walk, top, B, TOWER);
      // The piers on the slanting sides, in two steps with weathered tops.
      const w = detail ? 1.45 : 1.3;
      for (const [y, Y, d, back] of [[foot, 68.2, 7.45, A], [68.2, 79.2, 7.05, B]]) {
        flat(out, 'brick', F, -w, w, y, Y, d, TOWER);
        for (const k of SIDES) {
          const p = [F.P(k * w, y, d), F.P(k * w, y, back), F.P(k * w, Y + 0.9, back), F.P(k * w, Y, d)];
          quad4(out, 'brick', ...(k > 0 ? p : p.reverse()), TOWER);
        }
        const e = detail > 1 ? 0.12 : 0;
        quad4(out, detail > 1 && Y > 70 ? 'copper' : 'trim', F.P(-w - e, Y - e * 0.3, d + e), F.P(w + e, Y - e * 0.3, d + e), F.P(w + e, Y + 1, back), F.P(-w - e, Y + 1, back), Y > 70 ? COPPER_DARK : LEDGE);
      }
      if (detail > 1) {
        fbox(out, 'trim', F, -w - 0.12, w + 0.12, 60.9, 61.7, A, 7.65, LEDGE, { bottom: true });
        const skirtFoot = [F.P(-w - 0.4, foot + 0.6, 8.7), F.P(w + 0.4, foot + 0.6, 8.7), F.P(w + 0.1, 59.9, 7.47), F.P(-w - 0.1, 59.9, 7.47)];
        quad4(out, 'trim', ...skirtFoot, LEDGE);
        for (const k of SIDES) {
          const p = [F.P(k * (w + 0.4), foot + 0.6, 8.7), F.P(k * (w + 0.7), foot + 0.6, 6.9), F.P(k * (w + 0.1), 59.9, 7.2), F.P(k * (w + 0.1), 59.9, 7.47)];
          quad4(out, 'trim', ...(k > 0 ? p : p.reverse()), LEDGE);
        }
      }
    }
    if (detail > 1) {
      // The gallery: two small openings in every face.
      const r = half(B - 0.02);
      for (const k of SIDES) {
        const u = (k * r) / 2,
          hole = arch(u, 0.56, 82.6, 83.95, 0.55, detail === 3 ? 3 : 2);
        const span = k > 0 ? [0, r] : [-r, 0];
        pierced(out, 'brick', F, span, [walk, top], hole, B - 0.02, TOWER);
        reveal(out, 'brick', F, hole, hole, B - 0.02, B - 0.45, SHAFT, true);
        pane(out, 'glass', F, hole, B - 0.45, DARK);
        if (detail === 3) {
          flat(out, 'glass', F, u - 0.04, u + 0.04, 82.6, 84.4, B - 0.38, BAR);
          flat(out, 'glass', F, u - 0.56, u + 0.56, 83.4, 83.5, B - 0.38, BAR);
        }
      }
      for (const [y, Y, d, h] of [[67.35, 68.35, A, ha], [79.7, 81, B, hb], [85.35, 86.35, B, hb]]) {
        const w = h - 0.06;
        if (y < 85 && !face) continue; // the piers stand before it
        flat(out, 'trim', F, -w, w, y, Y, d + 0.07, PALE);
        if (detail < 3) continue;
        const n = 6;
        for (let q = 0; q < n; q++) {
          const u = -w + ((2 * w) / n) * (q + 0.5);
          tri(out, 'glass', F.P(u - 0.25, y + 0.12, d + 0.12), F.P(u + 0.25, y + 0.12, d + 0.12), F.P(u, y + 0.75, d + 0.12), DARK_BRICK);
        }
      }
      if (detail === 3 && face) for (const y of [59.8, 69.8, 74, 77.8]) for (const k of SIDES) flat(out, 'glass', F, k * 2.2 - 0.12, k * 2.2 + 0.12, y, y + 0.25, (y < 68 ? A : B) + 0.05, DARK);
      if (detail === 3 && face && y0(i, dials)) slit(out, F, 0, 59.4, 0.28, 1.2, A + 0.06);
    }
  }
  if (detail) {
    ringed(out, 'trim', c, [[B, 68.35], [A + 0.32, 68.4], [A + 0.32, 68.75], [B, 69.25]], LEDGE);
    ringed(out, 'trim', c, [[B, 81], [B + 0.34, 81.1], [B + 0.34, 81.4], [B, 82.35]], LEDGE);
    ringed(out, 'trim', c, [[B, 86.4], [B + 0.28, 86.5], [B + 0.28, 86.84]], LEDGE);
  }
  dome(out, c, lift, detail);
}
const y0 = (i, dials) => dials.includes(i);

// ---------------------------------------------------------------------------------------- the sacristy

function sacristy(out, detail) {
  const O = [[54.6, -15.5], [49.7, -20.8], [34.9, -25.9], [32.5, -25.9]],
    I = [[50.1, -11.9], [46.7, -16.2], [35.7, -19.8], [32.5, -19.8]];
  const wing = [[32.5, -25.9], [11.8, -25.9]],
    church = [[32.5, -19.8], [11.8, -19.8]];
  const e = 8.8,
    r = 19,
    lowE = 7.5,
    lowR = 13.9;
  const wall = [I[0], ...O, [32.5, -19.8]];
  skirt(out, 'brick', wall.slice(0, 5), -1.4, wall.slice(0, 5), e, BRICK);
  skirt(out, 'tile', O, e, I, r, TILE);
  skirt(out, 'brick', wing, -1.4, wing, lowE, BRICK);
  skirt(out, 'tile', wing, lowE, church, lowR, TILE);
  // The verges.
  tri(out, 'brick', [I[0][0], e, I[0][1]], [O[0][0], e, O[0][1]], [I[0][0], r, I[0][1]], BRICK);
  quad4(out, 'brick', [32.5, lowE, -25.9], [32.5, lowR, -19.8], [32.5, r, -19.8], [32.5, e, -25.9], BRICK);
  const W = wallFace([11.8, -25.9], [11.8, -19.8]);
  flat(out, 'brick', W, 0, W.length, -1.4, lowE, 0, BRICK);
  tri(out, 'brick', W.P(0, lowE, 0), W.P(W.length, lowE, 0), W.P(W.length, lowR, 0), BRICK);
  if (detail < 1) return;
  for (let i = 0; i < 5; i++) {
    const [a, b, y] = i < 4 ? [wall[i], wall[i + 1], e] : [wing[0], wing[1], lowE];
    const F = wallFace(a, b);
    if (F.length < 3) continue;
    if (detail > 1) {
      if (i) fbox(out, 'copper', F, 0, F.length, y - 0.3, y + 0.05, 0, 0.35, GUTTER, { bottom: true });
      fbox(out, 'trim', F, 0, F.length, -1.4, 1.1, 0, 0.2, GRANITE);
    }
    if (i < 4)
      for (const t of F.length > 12 ? [0.3, 0.7] : [0.5]) {
        const o = arch(F.length * t, 0.85, 3, 5.2, 1.4, pick(detail, 1, 1, 2, 3));
        pane(out, 'glass', F, o, detail > 1 ? 0.06 : 0.12, GLASS);
        if (detail > 1) reveal(out, 'trim', F, arch(F.length * t, 1.15, 2.7, 5.2, 1.9, pick(detail, 1, 1, 2, 3)), o, 0.12, 0.12, PALE);
      }
    else for (let k = 0; k < 6; k++) {
      const u = F.length * ((k + 0.5) / 6);
      flat(out, 'glass', F, u - 0.55, u + 0.55, 5, 6.3, 0.12, GLASS);
      if (detail > 1) for (const [p, q, h, H] of [[-0.75, 0.75, 6.3, 6.5], [-0.75, 0.75, 4.8, 5], [-0.75, -0.55, 5, 6.3], [0.55, 0.75, 5, 6.3]]) flat(out, 'trim', F, u + p, u + q, h, H, 0.14, PALE);
    }
  }
}

function build(out, detail) {
  state = 11;
  hall(out, detail);
  west(out, detail);
  for (const s of SIDES) {
    shaft(out, s, detail);
    octagon(out, s, detail);
  }
  sacristy(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const OVER = { over: ['wall', 'trim', 'roof', 'window'] };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), OVER);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), OVER);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), OVER);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), OVER);
