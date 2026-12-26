/**
 * The Basilica of the Sacré-Cœur on Montmartre, Paris: the south front with its three-arched portico
 * under the green equestrian statues of Joan of Arc and Saint Louis, the gabled wall with the niche of
 * Christ between two turrets; the Greek cross of gabled arms; four elongated corner domes on octagons
 * and the great ovoid dome on its colonnaded drum, all with open lanterns; the choir with its conical
 * roof, Saint Michael and the ring of chapels; and the square campanile behind it.
 *
 * Frame (footprint.json): the great dome stands at the origin, +Z runs to the south front and +X to
 * the east. Y = 0 is the ground at the anchor; the hill falls away to the south and east, so walls and
 * steps go down to FOOT. Plan follows the mapped parts; the roofs' heights, the domes' profiles and the
 * front's place are read from IGN's LiDAR HD surface model, storeys from a long-lens photograph. One
 * recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  dome: { slot: 'roof', graph: 'stone_limestone_raw', roughness: 0.92 },
  copper: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const STONE = rgb('e9e3d6'),
  PALE = rgb('f3efe5'),
  WARM = rgb('dcd3c0'),
  SHADE = rgb('b9b0a0'),
  DEEP = rgb('4c463d'),
  DOME = rgb('e6e1d6'),
  DOME_B = rgb('ddd7ca'),
  ROOF = rgb('c9c3b6'),
  COPPER = rgb('6fae98'),
  GLASS = rgb('3a4048'),
  DARK = rgb('2f2c28'),
  DOOR = rgb('4a3a2c');

const FOOT = -7;
const FLOOR = 0.4;
const ARM = 10.5; // half width of nave, transept and choir
const AISLE = 14.5; // top of the low outer walls
const EAVE = 22;
const RIDGE = 30.2;
const END = 24.8; // transept fronts
const SOUTH = 31.6; // the main front
const PORCH = 38.2; // the front of the portico
const TOWER = 14.4; // the corner domes stand at ±TOWER on both axes

const pick = (detail, ...values) => values[detail];
/** The same drawing with every point moved by `to`: the towers are fitted to their surveyed heights. */
const moved = (out, to) => ({
  addTriangle: (slot, ref, points, ...more) => out.addTriangle(slot, ref, points.map(to), ...more),
  addQuad: (slot, ref, points, ...more) => out.addQuad(slot, ref, points.map(to), ...more),
  addConvexPolygon: (slot, ref, points, ...more) => out.addConvexPolygon(slot, ref, points.map(to), ...more),
});
/** Above `from`, heights grow by `tall` and distances from the axis by `wide`. */
const fitted = (out, at, from, tall, wide) =>
  moved(out, ([x, y, z]) => (y > from ? [at[0] + (x - at[0]) * wide, from + (y - from) * tall, at[1] + (z - at[1]) * wide] : [x, y, z]));
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, steps) {
  const head = roundArch(half, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a < 1e-3) continue;
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The reveal between two outlines of one opening: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** An arched band standing on a wall: an archivolt or the frame of a window. */
function band(out, slot, F, a, b, d, color, edge = false) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (edge) quad4(out, slot, F.P(...b[i], 0), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], 0), color);
  }
}

const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
/** The tangent plane of a round wall at angle a; u = 0 is its middle. */
const tangent = ([x, z], r, a) =>
  facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

/** Small arched light on a wall: pane, and nearer by a frame and hood. */
function light(out, F, u, low, half, top, detail, { d = 0, hood = true } = {}) {
  const steps = pick(detail, 2, 2, 3, 5);
  const o = arch(u, half, low, top - half, steps);
  pane(out, 'glass', F, o, d + 0.05, GLASS);
  if (detail < 2 || !hood) return;
  const w = Math.min(0.42, half * 0.55);
  if (detail === 2) return half > 0.4 ? band(out, 'trim', F, o.slice(1, -1), arch(u, half + w, low, top - half, steps).slice(1, -1), d + 0.12, PALE) : undefined;
  band(out, 'trim', F, o, arch(u, half + w, low - 0.12, top - half, steps), d + 0.12, PALE);
}

/** A dome laid in stepped courses of stone tiles. `profile` is [y, r] from the foot up. */
function courses(out, at, profile, n, sides, lip) {
  const length = [0];
  for (let i = 1; i < profile.length; i++)
    length.push(length[i - 1] + Math.hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1]));
  const on = (s) => {
    let i = 1;
    while (i < profile.length - 1 && length[i] < s) i++;
    const t = (s - length[i - 1]) / (length[i] - length[i - 1]);
    return [0, 1].map((k) => profile[i - 1][k] + (profile[i][k] - profile[i - 1][k]) * t);
  };
  for (let i = 0; i < n; i++) {
    const [y, r] = on((length.at(-1) * i) / n),
      [Y, R] = on((length.at(-1) * (i + 1)) / n);
    const layers = [[y, r + lip, r + lip], [Y, R, R]];
    if (lip > 0 && i + 1 < n) layers.push([Y, R + lip, R + lip]);
    lathe(out, 'dome', at, layers, sides, i % 2 ? DOME_B : DOME, { capTop: false, rotation: Math.PI / sides });
  }
}

/** Open lantern: neck, ring of colonnettes, stone cap and cross. */
function lantern(out, at, r, y, detail) {
  // y: neck, columns, cap, apex, top of the cross
  const [y0, y1, y2, y3, y4] = y;
  const sides = pick(detail, 6, 6, 8, 16);
  const turn = { rotation: Math.PI / sides };
  lathe(out, 'trim', at, [[y0 - 0.3, r * 1.2, r * 1.2], [y1, r * 1.1, r * 1.1]], sides, PALE, { ...turn, capTop: detail > 1 });
  if (detail < 2) lathe(out, 'trim', at, [[y1, r * 0.92, r * 0.92], [y2, r * 0.92, r * 0.92]], sides, SHADE, { ...turn, capTop: false });
  else {
    lathe(out, 'door', at, [[y1, r * 0.66, r * 0.66], [y2, r * 0.66, r * 0.66]], 8, DEEP, { capTop: false });
    const n = detail === 3 ? 10 : 7,
      w = r * (detail === 3 ? 0.13 : 0.17);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * 2 * Math.PI,
        c = [at[0] + r * 0.88 * Math.cos(a), at[1] + r * 0.88 * Math.sin(a)];
      lathe(out, 'trim', c, [[y1, w, w], [y2, w, w]], detail === 3 ? 6 : 3, PALE, { capTop: false, rotation: a });
    }
  }
  const h = y3 - y2;
  lathe(
    out,
    'dome',
    at,
    [
      [y2, r * 0.6, r * 0.6],
      [y2, r * 1.1, r * 1.1],
      [y2 + h * 0.13, r * 1.14, r * 1.14],
      [y2 + h * 0.16, r * 1.0, r * 1.0],
      [y2 + h * 0.45, r * 0.86, r * 0.86],
      [y2 + h * 0.75, r * 0.5, r * 0.5],
      [y3, r * 0.12, r * 0.12],
    ].filter((_, i) => detail === 3 || (detail === 2 ? i !== 3 : ![0, 2, 3, 4].includes(i))),
    sides,
    DOME,
    { ...turn, capTop: false },
  );
  const w = r * 0.13,
    t = (y4 - y3) / 2.4;
  if (detail < 2) {
    lathe(out, 'trim', at, [[y3 - 0.1, w * 2, w * 2], [y4, 0, 0]], 3, PALE);
    return;
  }
  box(out, 'trim', [at[0] - w, y3 - 0.1, at[1] - w], [at[0] + w, y4, at[1] + w], PALE);
  box(out, 'trim', [at[0] - t, y4 - t * 1.25, at[1] - w * 0.9], [at[0] + t, y4 - t * 0.75, at[1] + w * 0.9], PALE, true);
}

/** A cornice band round a polygon or circle, standing proud. */
const cornice = (out, at, r, y, Y, proud, sides, rotation, detail) =>
  lathe(
    out,
    'trim',
    at,
    [
      [y, r - 0.15],
      [y, r + proud * 0.5],
      [Y - (Y - y) * 0.35, r + proud],
      [Y, r + proud],
      [Y, r - 0.15],
    ]
      .filter((_, i) => detail === 3 || i !== (detail === 2 ? 1 : 2))
      .slice(detail < 2 ? 1 : 0)
      .map(([h, q]) => [h, q, q]),
    sides,
    PALE,
    { rotation, capTop: false },
  );

/** Little brackets under a cornice along a facade. */
function brackets(out, F, a, b, y, h, d, step, detail) {
  if (detail < 3) {
    if (detail === 2) flat(out, 'trim', F, a, b, y, y + h, d * 0.45, SHADE);
    return;
  }
  const n = Math.max(1, Math.round((b - a) / step));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n,
      p = u - step * 0.22,
      q = u + step * 0.22;
    flat(out, 'trim', F, p, q, y, y + h, d, WARM);
    quad4(out, 'trim', F.P(p, y, 0), F.P(p, y, d), F.P(p, y + h, d), F.P(p, y + h, 0), WARM);
    quad4(out, 'trim', F.P(q, y, d), F.P(q, y, 0), F.P(q, y + h, 0), F.P(q, y + h, d), WARM);
    quad4(out, 'trim', F.P(p, y, 0), F.P(q, y, 0), F.P(q, y, d), F.P(p, y, d), WARM);
  }
}

/** A domed stone pinnacle on a small round or octagonal shaft. */
function turret(out, at, r, y, Y, top, detail, sides = pick(detail, 6, 4, 6, 12)) {
  const rotation = Math.PI / sides;
  lathe(out, 'trim', at, [[y, r, r], [Y, r, r]], sides, STONE, { rotation, capTop: false });
  const h = top - Y;
  lathe(
    out,
    'dome',
    at,
    [
      [Y - 0.02, r, r],
      [Y, r * 1.18, r * 1.18],
      [Y + h * 0.1, r * 1.18, r * 1.18],
      [Y + h * 0.12, r * 1.02, r * 1.02],
      [Y + h * 0.42, r * 0.86, r * 0.86],
      [Y + h * 0.68, r * 0.5, r * 0.5],
      [Y + h * 0.84, r * 0.16, r * 0.16],
      [top, r * 0.1, r * 0.1],
    ].filter((_, i) => detail === 3 || (detail === 2 ? i !== 3 : [1, 5, 7].includes(i))),
    sides,
    DOME,
    { rotation, capTop: detail > 1 },
  );
}

// ------------------------------------------------------------------------------ domes

function greatDome(ground, detail) {
  const at = [0, 0],
    out = fitted(ground, at, 30.2, 1.077, 1.075),
    sides = pick(detail, 12, 20, 20, 40),
    rot = Math.PI / sides;
  lathe(out, 'stone', at, [[24, 10.6, 10.6], [31.2, 10.6, 10.6], [31.6, 10.1, 10.1], [33.2, 9.9, 9.9]].slice(0, detail > 1 ? 4 : 2), sides, STONE, { rotation: rot });
  // The lower storey: twenty tall arched windows between paired colonnettes.
  const n = 20,
    R = 9.6,
    half = R * Math.tan(Math.PI / n);
  for (let i = 0; i < n; i++) {
    const F = tangent(at, R, ((i + 0.5) / n) * 2 * Math.PI);
    if (detail === 1) {
      flat(out, 'stone', F, -half, half, 33, 41.4, 0, STONE);
      light(out, F, 0, 33.6, 0.85, 38.4, 1);
    } else {
      const steps = detail === 3 ? 6 : 3;
      const a = arch(0, 0.92, 33.6, 37.5, steps),
        b = arch(0, 0.82, 33.6, 37.5, steps);
      pierced(out, 'stone', F, [-half, half], [33, 41.4], a, 0, STONE);
      reveal(out, 'trim', F, a, b, 0, -0.55, WARM);
      pane(out, 'glass', F, b, -0.55, GLASS);
      band(out, 'trim', F, a, arch(0, 1.22, 37.5, 37.5, steps).map(([u, y], k, l) => (k === 0 || k === l.length - 1 ? [u, 37.4] : [u, y])), 0.18, PALE, detail === 3);
      if (detail === 3) {
        for (const k of [0.25, 0.5, 0.75]) flat(out, 'door', F, -0.8, 0.8, 33.6 + 4 * k, 33.7 + 4 * k, -0.5, DARK);
        flat(out, 'door', F, -0.05, 0.05, 33.6, 38.2, -0.5, DARK);
      }
      for (const s of [-1, 1]) {
        if (detail === 2) {
          flat(out, 'trim', F, s * 1.24 - 0.16, s * 1.24 + 0.16, 33.3, 37.4, 0.15, PALE);
          continue;
        }
        const c = F.P(s * 1.24, 0, 0.12);
        lathe(out, 'trim', [c[0], c[2]], [[33.3, 0.16, 0.16], [37, 0.16, 0.16], [37.4, 0.3, 0.3]], 5, PALE);
      }
    }
    if (detail === 3) brackets(out, F, -half, half, 40.7, 0.7, 0.75, 1.01, 3);
    // The gallery of small arches under the dome.
    const G = tangent(at, 9.5, ((i + 0.5) / n) * 2 * Math.PI),
      g = 9.5 * Math.tan(Math.PI / n);
    flat(out, 'stone', G, -g, g, 42.6, 47.4, 0, STONE);
    if (detail === 1) flat(out, 'glass', G, -g * 0.55, g * 0.55, 44.8, 46.2, 0.06, DEEP);
    else if (detail === 2) for (const k of [-1, 0, 1]) flat(out, 'glass', G, k * 0.54 - 0.19, k * 0.54 + 0.19, 44.7, 46.15, 0.06, DEEP);
    else {
      for (const k of [-1, 0, 1]) pane(out, 'glass', G, arch(k * 0.54, 0.19, 44.7, 46, 3), 0.06, DEEP);
      if (detail === 3)
        for (const k of [-1.5, -0.5, 0.5, 1.5]) fbox(out, 'trim', G, k * 0.54 - 0.07, k * 0.54 + 0.07, 44.6, 46.1, 0, 0.16, PALE);
      fbox(out, 'trim', G, -g * 0.7, g * 0.7, 44.2, 44.6, 0, 0.22, PALE, { bottom: true });
      const c = G.P(g, 0, 0.1);
      lathe(out, 'trim', [c[0], c[2]], [[43, 0.24, 0.24], [47.4, 0.24, 0.24]], 4, PALE, { capTop: false });
    }
  }
  cornice(out, at, 9.7, 41.3, 42.7, 0.9, sides, rot, detail);
  cornice(out, at, 9.5, 47.3, 48.3, 0.4, sides, rot, detail);
  courses(
    out,
    at,
    [[48.2, 9.05], [50.3, 8.9], [52.3, 8.5], [54.4, 7.95], [56.4, 7.2], [58, 6.35], [59.7, 5.3], [61.3, 4.1], [63, 2.8], [64.6, 2.15], [65.6, 1.9]],
    pick(detail, 5, 5, 8, 18),
    pick(detail, 12, 16, 24, 36),
    pick(detail, 0, 0, 0, 0.11),
  );
  lantern(out, at, 1.55, [65.8, 66.4, 70.6, 75.5, 77.9], detail);
}

/** One of the four corner towers: a square storey with a rose under a great arch on its two outer
 * faces, an octagonal belfry with paired lights, and the dome. */
function cornerTower(out, sx, sz, detail) {
  const at = [sx * TOWER, sz * TOWER],
    up = fitted(out, at, 18.4, 1.045, 1.05),
    h = 5.65;
  box(out, 'stone', [at[0] - h, AISLE - 1, at[1] - h], [at[0] + h, 18.4, at[1] + h], STONE);
  // Weathered broaches from the square to the octagon.
  const oct = 5.3,
    k = oct * Math.tan(Math.PI / 8),
    rot = Math.PI / 8,
    cr = oct / Math.cos(Math.PI / 8);
  for (const cx of [-1, 1])
    for (const cz of [-1, 1]) {
      const c = [at[0] + cx * h, 18.4, at[1] + cz * h],
        e = [at[0] + cx * k, 21.8, at[1] + cz * oct],
        f = [at[0] + cx * oct, 21.8, at[1] + cz * k],
        m = [at[0] + cx * k, 18.4, at[1] + cz * h],
        q = [at[0] + cx * h, 18.4, at[1] + cz * k];
      const face = (...p) => (cx * cz > 0 ? tri(up, 'dome', ...p, ROOF) : tri(up, 'dome', p[0], p[2], p[1], ROOF));
      face(c, f, e);
      face(c, e, m);
      face(c, q, f);
    }
  lathe(up, 'stone', at, [[18, cr, cr], [18.45, cr, cr], [28.6, cr, cr]], 8, STONE, { rotation: rot, capTop: false });
  for (const F of [
    facade([at[0], sz * (TOWER + h)], [sz, 0]),
    facade([sx * (TOWER + h), at[1]], [0, -sx]),
  ]) {
    // The lunette wall, stepped at its shoulders, with the rose in its ten foils.
    const steps = pick(detail, 4, 4, 6, 12);
    const r = 3.5,
      spring = 15.6,
      hole = arch(0, r, AISLE - 0.4, spring, steps),
      back = arch(0, r - 0.25, AISLE - 0.4, spring, steps);
    const T = facade([F.P(0, 0, 0.35)[0], F.P(0, 0, 0.35)[2]], F.along);
    if (detail > 1) {
      pierced(out, 'stone', T, [-h, h], [AISLE - 0.4, 19.9], hole, 0, STONE);
      reveal(out, 'trim', T, hole, back, 0, -0.32, WARM);
      band(out, 'trim', T, hole, arch(0, r + 0.55, AISLE - 0.4, spring, steps), 0.14, PALE, detail === 3);
      fbox(out, 'stone', T, -h, h, 19.9, 20, -0.75, 0, STONE);
      for (const [u, y] of [[3.9, 20.5], [2.9, 21.1], [1.9, 21.7]]) fbox(out, 'stone', T, -u, u, y - 0.65, y, -0.8, 0, PALE);
    } else {
      fbox(out, 'stone', T, -h, h, AISLE - 0.4, 19.9, -0.4, 0, STONE);
      fbox(out, 'stone', T, -2.6, 2.6, 19.8, 21.4, -0.8, 0, STONE);
      pane(out, 'trim', T, hole, 0.06, WARM);
    }
    const E = detail > 1 ? F : T,
      d = detail > 1 ? 0.12 : 0.14,
      foils = 10,
      yr = 17;
    fan(out, 'glass', Array.from({ length: detail === 3 ? 20 : 8 }, (_, i, l = detail === 3 ? 20 : 8) => E.P(1.35 * Math.cos((i / l) * 2 * Math.PI), yr + 1.35 * Math.sin((i / l) * 2 * Math.PI), d)), GLASS);
    if (detail > 1)
      for (let i = 0; i < foils; i++) {
        const a = (i / foils) * 2 * Math.PI,
          m = detail === 3 ? 6 : 4;
        fan(out, 'glass', Array.from({ length: m }, (_, j) => E.P(1.38 * Math.cos(a) + 0.4 * Math.cos((j / m) * 2 * Math.PI), yr + 1.38 * Math.sin(a) + 0.4 * Math.sin((j / m) * 2 * Math.PI), d + 0.05)), GLASS);
      }
  }
  // Gabled pier and small domed turret on the outer corner.
  const c = [sx * (TOWER + 5.7), sz * (TOWER + 5.7)];
  box(out, 'stone', [c[0] - 1.25, AISLE - 1, c[1] - 1.25], [c[0] + 1.25, 18.6, c[1] + 1.25], STONE);
  if (detail > 1) {
    for (const s of [-1, 1]) {
      const y = 18.6,
        Y = 20;
      tri(out, 'stone', [c[0] - s * 1.25, y, c[1] + s * 1.25], [c[0] + s * 1.25, y, c[1] + s * 1.25], [c[0], Y, c[1] + s * 1.25], PALE);
      tri(out, 'stone', [c[0] + s * 1.25, y, c[1] + s * 1.25], [c[0] + s * 1.25, y, c[1] - s * 1.25], [c[0] + s * 1.25, Y, c[1]], PALE);
      for (const t of [-1, 1]) {
        const p = [[c[0] + t * 1.25, y, c[1] + s * 1.25], [c[0], Y, c[1] + s * 1.25], [c[0], Y, c[1]]],
          q = [[c[0] + s * 1.25, y, c[1] + t * 1.25], [c[0] + s * 1.25, Y, c[1]], [c[0], Y, c[1]]];
        tri(out, 'dome', p[0], p[s * t > 0 ? 2 : 1], p[s * t > 0 ? 1 : 2], ROOF);
        tri(out, 'dome', q[0], q[s * t > 0 ? 1 : 2], q[s * t > 0 ? 2 : 1], ROOF);
      }
    }
  }
  turret(out, c, 1.02, 18.5, 21.2, 24.4, detail);
  // Octagon: string course, paired lights with colonnettes, cornice.
  if (detail > 1) cornice(up, at, cr, 21.8, 22.5, 0.32, 8, rot, detail);
  for (let i = 0; i < 8; i++) {
    const F = tangent(at, oct, (i / 8) * 2 * Math.PI);
    if (detail < 2) flat(up, 'glass', F, -1.2, 1.2, 23.9, 26.4, 0.1, DEEP);
    else for (const s of [-1, 1]) {
      const n = detail === 3 ? 5 : 3;
      pane(up, 'glass', F, arch(s * 0.72, 0.48, 23.8, 26, n), 0.06, DARK);
      if (detail === 3) band(up, 'trim', F, arch(s * 0.72, 0.48, 26, 26, n).slice(1, -1), arch(s * 0.72, 0.7, 26, 26, n).slice(1, -1), 0.18, PALE, true);
    }
    if (detail > 1) {
      for (const u of [-1.35, 0, 1.35]) {
        if (detail === 3) {
          const p = F.P(u, 0, 0.14);
          lathe(up, 'trim', [p[0], p[2]], [[23.7, 0.14, 0.14], [25.6, 0.14, 0.14], [26, 0.24, 0.24]], 4, PALE);
        } else flat(up, 'trim', F, u - 0.13, u + 0.13, 23.7, 26, 0.2, PALE);
      }
      if (detail === 3) fbox(up, 'trim', F, -1.6, 1.6, 23.4, 23.75, 0, 0.25, PALE, { bottom: true });
      brackets(up, F, -k, k, 27.7, 0.55, 0.45, 0.55, detail);
      // Shoulder blocks at the angles of the cornice.
      if (detail === 3) {
        const b = [at[0] + cr * 1.02 * Math.cos(((i + 0.5) / 8) * 2 * Math.PI), at[1] + cr * 1.02 * Math.sin(((i + 0.5) / 8) * 2 * Math.PI)];
        lathe(up, 'trim', b, [[29.2, 0.42, 0.42], [30, 0.42, 0.42], [30.5, 0.12, 0.12]], 5, PALE);
      }
    }
  }
  cornice(up, at, cr, 28.3, 29.3, 0.5, 8, rot, detail);
  lathe(up, 'dome', at, [[29.28, cr, cr], [29.9, 4.75, 4.75]], 8, ROOF, { rotation: rot, capTop: detail > 1 });
  const sides = pick(detail, 8, 8, 16, 24);
  courses(
    up,
    at,
    [[29.4, 4.6], [31, 4.6], [32.6, 4.45], [34.3, 4], [35.9, 3.15], [37.1, 2.2], [38.4, 1.3], [39, 1.12]],
    pick(detail, 4, 3, 5, 9),
    sides,
    pick(detail, 0, 0, 0, 0.1),
  );
  lantern(up, at, 0.98, [39, 39.5, 42.3, 45.4, 47], detail);
}

// ------------------------------------------------------------------------------ the cross

/** Gabled roof of an arm running out from the crossing along F's normal, in stepped slabs. */
function armRoof(out, axis, sign, from, to, detail) {
  const n = pick(detail, 1, 1, 1, 9);
  const at = (across, y, along) => (axis === 'x' ? [sign * along, y, across] : [across, y, sign * along]);
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const w = (t) => (ARM + 0.3) * (1 - t),
        y = (t) => EAVE - 0.25 + (RIDGE - EAVE + 0.25) * t;
      const lip = n > 1 ? 0.12 : 0;
      const p = [at(s * w(i / n), y(i / n) + lip, from), at(s * w(i / n), y(i / n) + lip, to), at(s * w((i + 1) / n), y((i + 1) / n), to), at(s * w((i + 1) / n), y((i + 1) / n), from)];
      const flip = (axis === 'x' ? 1 : -1) * sign * s > 0;
      quad4(out, 'dome', ...(flip ? p : p.reverse()), i % 2 ? DOME_B : ROOF);
      if (i === 0) {
        const q = [at(s * (ARM - 0.05), y(0), from), at(s * (ARM - 0.05), y(0), to), at(s * w(0), y(0), to), at(s * w(0), y(0), from)];
        quad4(out, 'dome', ...(flip ? q : q.reverse()), ROOF);
      }
      if (lip > 0) {
        const q = [at(s * w(i / n), y(i / n) - 0.02, from), at(s * w(i / n), y(i / n) - 0.02, to), at(s * w(i / n), y(i / n) + lip, to), at(s * w(i / n), y(i / n) + lip, from)];
        quad4(out, 'dome', ...(flip ? q : q.reverse()), ROOF);
      }
    }
}

/** The raised gable at the end of an arm, coped, on facade F; the wall below is the arm's own. */
function gable(out, F, half, d0, d1, detail, y = EAVE, Y = RIDGE + 0.9) {
  const slope = (u) => Y - ((Y - y - 0.5) * Math.abs(u)) / half;
  for (const s of [-1, 1]) {
    const o = [s * half, y],
      p = [s * half, slope(half)],
      q = [0, Y],
      m = [0, y];
    const front = [o, p, q, m],
      f = s > 0 ? front : front.slice().reverse();
    fan(out, 'stone', f.map(([a, b]) => F.P(a, b, d1)), STONE);
    fan(out, 'stone', f.slice().reverse().map(([a, b]) => F.P(a, b, d0)), STONE);
    const cope = [F.P(...p, d1 + 0.2), F.P(...q, d1 + 0.2), F.P(...q, d0 - 0.1), F.P(...p, d0 - 0.1)],
      face = [F.P(p[0], p[1] - 0.45, d1 + 0.2), F.P(q[0], q[1] - 0.45, d1 + 0.2), F.P(...q, d1 + 0.2), F.P(...p, d1 + 0.2)],
      under = [F.P(p[0], p[1] - 0.45, d1), F.P(q[0], q[1] - 0.45, d1), F.P(q[0], q[1] - 0.45, d1 + 0.2), F.P(p[0], p[1] - 0.45, d1 + 0.2)];
    for (const [k, l] of [[cope, PALE], [face, PALE], [under, WARM]].slice(0, detail > 1 ? 3 : 2)) quad4(out, 'trim', ...(s > 0 ? k.slice().reverse() : k), l);
    quad4(out, 'stone', ...(s > 0 ? [F.P(half, y, d1), F.P(half, y, d0), F.P(half, slope(half), d0), F.P(half, slope(half), d1)] : [F.P(-half, y, d0), F.P(-half, y, d1), F.P(-half, slope(half), d1), F.P(-half, slope(half), d0)]), STONE);
    if (detail === 3)
      for (let i = 0; i < 11; i++) {
        const u = s * half * ((i + 0.5) / 11);
        fbox(out, 'trim', F, u - 0.17, u + 0.17, slope(u) - 0.95, slope(u) - 0.42, d1, d1 + 0.2, WARM, { bottom: true });
      }
  }
}

function transept(out, sx, detail) {
  box(out, 'stone', sx > 0 ? [0, FOOT, -ARM] : [-END, FOOT, -ARM], sx > 0 ? [END, EAVE, ARM] : [0, EAVE, ARM], STONE);
  armRoof(out, 'x', sx, 5, END - 0.6, detail);
  const F = facade([sx * END, 0], [0, -sx]);
  gable(out, F, 8.4, -0.7, 0, detail);
  // Corner turrets: square shafts with hipped caps.
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s * 9.3 - 1.75, s * 9.3 + 1.75, AISLE, 23.6, -3, 0.55, STONE);
    const p = F.P(s * 9.3, 0, -1.22);
    if (detail > 1) {
      fbox(out, 'trim', F, s * 9.3 - 1.95, s * 9.3 + 1.95, 23.6, 24.1, -3.2, 0.75, PALE, { bottom: true });
      light(out, F, s * 9.3, 20.4, 0.2, 21.9, detail, { d: 0.55, hood: false });
      pane(out, 'trim', F, arch(s * 9.3, 0.8, 15.4, 18, detail === 3 ? 6 : 4), 0.61, SHADE);
    }
    lathe(out, 'dome', [p[0], p[2]], [[24.05, 2.7, 2.7], [25.9, 1.35, 1.35], [26.4, 0.3, 0.3]], 4, ROOF, { rotation: Math.PI / 4 });
  }
  // The great arch with three lights and the oculus in the gable.
  const steps = pick(detail, 4, 4, 6, 12);
  const big = arch(0, 3.6, AISLE + 0.5, 18.4, steps);
  if (detail > 1) {
    band(out, 'trim', F, big, arch(0, 4.3, AISLE + 0.5, 18.4, steps), 0.35, PALE, true);
    pane(out, 'stone', F, big, 0.06, SHADE);
    fan(out, 'glass', Array.from({ length: 12 }, (_, i) => F.P(0.8 * Math.cos((i / 6) * Math.PI), 26.2 + 0.8 * Math.sin((i / 6) * Math.PI), 0.07)), GLASS);
    brackets(out, F, -7.4, 7.4, 22.5, 0.5, 0.35, 0.7, detail);
    fbox(out, 'trim', F, -7.6, 7.6, 23, 23.35, 0, 0.45, PALE, { bottom: true });
  } else pane(out, 'trim', F, big, 0.06, WARM);
  for (const [u, top] of [[-2, 18.9], [0, 20.8], [2, 18.9]]) light(out, F, u, 15.6, 0.62, top, detail, { d: 0.1 });
  // The low front between the aisles: buttresses and tall lights.
  fbox(out, 'trim', F, -ARM, ARM, AISLE - 0.5, AISLE + 0.05, -0.1, 0.5, PALE, { bottom: true });
  if (detail > 1) for (const u of [-9.6, -3.9, 3.9, 9.6]) fbox(out, 'stone', F, u - 0.65, u + 0.65, FOOT, 13.2, -0.1, 0.55, STONE);
  for (const u of [-6.75, 0, 6.75])
    for (const [w, low, top] of [[-1.35, 4.6, 8.9], [0, 4.6, 10.6], [1.35, 4.6, 8.9]].slice(0, detail > 1 ? 3 : 2).slice(detail > 1 ? 0 : 1)) light(out, F, u + w, low, detail > 1 ? 0.42 : 0.9, top, detail);
}

/** Low outer walls round the corner towers, with their terraces. */
function aisles(out, detail) {
  for (const sx of [-1, 1]) {
    // South: the corner block steps back from the nave front, then out to the flank.
    const ring = (list) => list.map(([x, z]) => [sx * x, z]);
    extrude(out, 'stone', ring([[9, 9], [24.9, 9], [24.9, 20.4], [20.4, 20.4], [20.4, 25.5], [9, 25.5]]), FOOT, AISLE, STONE, { topSlot: 'dome', topColor: ROOF });
    extrude(out, 'stone', ring([[9, -9], [24.9, -9], [24.9, -20.6], [22, -20.6], [22, -29], [9, -29]]), FOOT, AISLE, STONE, { topSlot: 'dome', topColor: ROOF });
    const S = facade([0, 25.5], [1, 0]),
      E = facade([sx * 24.9, 0], [0, -sx]),
      s = sx > 0 ? -1 : 1; // direction of +u on E as seen in z
    const rail = (F, a, b) => {
      fbox(out, 'trim', F, a, b, AISLE - 0.55, detail > 1 ? AISLE + 0.02 : AISLE + 0.75, -0.1, 0.38, PALE, { bottom: true });
      if (detail < 2) return;
      fbox(out, 'trim', F, a, b, AISLE, AISLE + 0.75, -0.35, 0.1, PALE);
      if (detail > 1) brackets(out, F, a, b, AISLE - 1.1, 0.5, 0.3, 0.8, detail);
    };
    const zu = (z) => s * z;
    const span = (a, b) => [Math.min(a, b), Math.max(a, b)];
    rail(S, ...span(sx * ARM, sx * 20.4));
    rail(E, ...span(zu(ARM), zu(20.4)));
    rail(E, ...span(zu(-ARM), zu(-20.6)));
    if (detail > 1) {
      rail(facade([sx * 20.4, 0], [0, -sx]), ...span(zu(20.4), zu(25.5)));
      rail(facade([0, 20.4], [1, 0]), ...span(sx * 20.4, sx * 24.9));
    }
    // Three lights in each bay, the middle one taller.
    const bay = (F, u) => {
      for (const [w, top] of detail > 1 ? [[-1.9, 7.3], [0, 9.1], [1.9, 7.3]] : [[0, 9]]) light(out, F, u + w, 3.4, detail > 1 ? 0.45 : 0.9, top, detail);
      if (detail > 1) fbox(out, 'trim', F, u - 3.6, u + 3.6, 2.3, 2.6, 0, 0.3, PALE, { bottom: true });
    };
    bay(S, sx * 14.9);
    bay(E, zu(15.6));
    bay(E, zu(-15.6));
    if (detail < 2) continue;
    // Buttresses at the angles.
    const pier = (F, u, w = 0.9) => {
      fbox(out, 'stone', F, u - w, u + w, FOOT, 11.4, -0.1, 0.6, STONE);
      if (detail > 1) fbox(out, 'stone', F, u - w * 0.85, u + w * 0.85, 11.3, 12.9, -0.1, 0.4, PALE);
    };
    for (const u of [11.3, 19.5]) pier(S, sx * u);
    for (const z of [11.4, 19.5, -11.4, -19.7]) pier(E, zu(z));
  }
}

// ------------------------------------------------------------------------------ south front

function front(out, detail) {
  const F = facade([0, SOUTH], [1, 0]),
    steps = pick(detail, 4, 2, 5, 12);
  box(out, 'stone', [-ARM, FOOT, 0], [ARM, EAVE, SOUTH - 0.9], STONE);
  armRoof(out, 'z', 1, 5, SOUTH - 0.05, detail);
  // Side windows of the nave between front and tower.
  for (const s of [-1, 1]) {
    const E = facade([s * ARM, 0], [0, -s]);
    for (const z of detail > 1 ? [22.6, 24.8, 27] : [24.8]) light(out, E, -s * z, 16, detail > 1 ? 0.42 : 1.1, 19.4, detail);
    fbox(out, 'trim', E, Math.min(-s * 20, -s * 31.2), Math.max(-s * 20, -s * 31.2), EAVE - 0.6, EAVE + 0.35, -0.2, 0.45, PALE, { bottom: true });
  }
  // The wall of the front, open to a central window and two side bays.
  const bays = [
    { u: 0, w: 2.7, half: 1.65, low: 11, spring: 18.2, glass: [0.55, 14.6, 19.2] },
    { u: -5, w: 2.3, half: 1.25, low: 11, spring: 18.4, glass: [0.38, 13, 16.9] },
    { u: 5, w: 2.3, half: 1.25, low: 11, spring: 18.4, glass: [0.38, 13, 16.9] },
  ];
  flat(out, 'stone', F, -ARM, ARM, FOOT, 11, 0, STONE);
  for (const b of bays) {
    if (detail > 1) {
      const o = arch(b.u, b.half, b.low, b.spring, steps),
        i = arch(b.u, b.half - 0.22, b.low, b.spring, steps);
      pierced(out, 'stone', F, [b.u - b.w, b.u + b.w], [11, 21.2], o, 0, STONE);
      reveal(out, 'trim', F, o, i, 0, -0.75, WARM);
      pane(out, 'stone', F, i, -0.75, WARM);
      band(out, 'trim', F, arch(b.u, b.half, b.spring, b.spring, steps).slice(1, -1), arch(b.u, b.half + 0.5, b.spring, b.spring, steps).slice(1, -1), 0.22, PALE, detail === 3);
      light(out, F, b.u, b.glass[1], b.glass[0], b.glass[2], detail, { d: -0.72 });
      if (b.u !== 0) {
        // Reliefs of the penitent Magdalene and of the soldier with the lance.
        const p = F.P(b.u, 0, -0.5);
        sphere(out, 'trim', [p[0], 18.2, p[2]], [0.85, 0.55, 0.3], PALE, detail === 3 ? 10 : 6, detail === 3 ? 6 : 4);
        sphere(out, 'trim', [p[0] + 0.1, 19, p[2]], [0.28, 0.33, 0.25], PALE, detail === 3 ? 8 : 5, 4);
        fbox(out, 'trim', F, b.u - 1.2, b.u + 1.2, 17.45, 17.75, -0.72, -0.2, PALE, { bottom: true });
      }
      for (const s of [-1, 1])
        for (const g of b.u === 0 && detail === 3 ? [0.25, 0.72] : [0.3]) {
          const p = F.P(b.u + s * (b.half + g), 0, 0.3),
            r = b.u === 0 ? 0.24 : 0.17;
          lathe(out, 'trim', [p[0], p[2]], [[11, r * 1.5, r * 1.5], [11.9, r * 1.5, r * 1.5], [12, r, r], [17.4, r, r], [18.1, r * 1.6, r * 1.6]].slice(detail === 3 ? 0 : 2), detail === 3 ? 8 : 5, PALE);
        }
    } else {
      flat(out, 'stone', F, b.u - b.w, b.u + b.w, 11, 21.2, 0, STONE);
      pane(out, 'trim', F, arch(b.u, b.half, b.low, b.spring, steps), 0.06, WARM);
      light(out, F, b.u, b.glass[1], b.glass[0], b.glass[2], detail, { d: 0.08 });
    }
  }
  for (const s of [-1, 1]) flat(out, 'stone', F, Math.min(s * 7.3, s * ARM), Math.max(s * 7.3, s * ARM), 11, 21.2, 0, STONE);
  box(out, 'stone', [-ARM, 21.2, SOUTH - 1], [ARM, EAVE + 0.4, SOUTH], STONE);
  fbox(out, 'trim', F, -7.4, 7.4, 21.2, 21.8, -0.1, 0.5, PALE, { bottom: true });
  brackets(out, F, -7.3, 7.3, 20.65, 0.5, 0.4, 0.62, detail);
  if (detail > 1) fbox(out, 'trim', F, -2.75, 2.75, 21.1, 22.5, -0.1, 0.75, PALE, { bottom: true });
  gable(out, F, 7.6, -1, 0, detail, EAVE, 29.6);
  tri(out, 'stone', [-ARM - 0.3, EAVE - 0.3, SOUTH - 0.04], [ARM + 0.3, EAVE - 0.3, SOUTH - 0.04], [0, RIDGE, SOUTH - 0.04], STONE);
  // The niche of Christ over the gable.
  const N = facade([0, SOUTH + 0.45], [1, 0]);
  const hole = arch(0, 1.2, 23.4, 27.4, steps),
    back = arch(0, 1.05, 23.4, 27.4, steps);
  fbox(out, 'stone', N, -2.35, 2.35, 22.4, 23.4, -2.4, 0.25, PALE);
  if (detail > 1) {
    pierced(out, 'stone', N, [-2.35, 2.35], [23.4, 29.2], hole, 0, STONE);
    reveal(out, 'trim', N, hole, back, 0, -1.3, WARM);
    pane(out, 'trim', N, back, -1.3, SHADE);
    band(out, 'trim', N, hole.slice(1, -1), arch(0, 1.6, 23.4, 27.4, steps).slice(1, -1), 0.16, PALE, detail === 3);
    for (const s of [-1, 1]) {
      const E = facade([s * 2.35, SOUTH - 0.75], [0, -s]);
      flat(out, 'stone', E, -1.2, 1.2, 23.4, 29.2, 0, STONE);
      for (const u of [1.5, 2.1]) {
        const p = N.P(s * u, 0, 0.18);
        lathe(out, 'trim', [p[0], p[2]], [[23.4, 0.3, 0.3], [23.8, 0.19, 0.19], [26.7, 0.19, 0.19], [27.2, 0.32, 0.32]], detail === 3 ? 8 : 5, PALE);
      }
    }
    flat(out, 'stone', facade([0, SOUTH - 1.95], [-1, 0]), -2.35, 2.35, 23.4, 29.2, 0, STONE);
  } else {
    fbox(out, 'stone', N, -2.35, 2.35, 23.4, 29.2, -2.4, 0, STONE);
    pane(out, 'trim', N, hole, 0.06, SHADE);
  }
  // Its gabled cap, cross and figure.
  for (const s of [-1, 1]) {
    const p = (u, y, d) => N.P(s * u, y, d),
      q = [p(2.65, 29.1, 0.35), p(0, 31.4, 0.35), p(0, 31.4, -2.7), p(2.65, 29.1, -2.7)],
      f = [p(2.35, 29.2, 0), p(2.35, 29.25, 0), p(0, 31.2, 0), p(0, 29.2, 0)],
      e = [p(2.65, 28.7, 0.35), p(0, 31, 0.35), p(0, 31.4, 0.35), p(2.65, 29.1, 0.35)],
      g = [p(2.65, 28.7, -2.7), p(0, 31, -2.7), p(0, 31, 0.35), p(2.65, 28.7, 0.35)],
      h = [p(2.65, 28.7, -2.7), p(2.65, 28.7, 0.35), p(2.65, 29.1, 0.35), p(2.65, 29.1, -2.7)],
      b = [p(2.65, 29.1, -2.7), p(0, 31.4, -2.7), p(0, 31, -2.7), p(2.65, 28.7, -2.7)],
      k = [p(0, 29, -2.4), p(0, 31.2, -2.4), p(2.35, 29.2, -2.4), p(2.35, 29, -2.4)];
    for (const [r, c, slot] of [[q, ROOF, 'dome'], [f, STONE, 'stone'], [e, PALE, 'trim'], [g, WARM, 'trim'], [h, PALE, 'trim'], [b, PALE, 'trim'], [k, STONE, 'stone']])
      quad4(out, slot, ...(s > 0 ? r : r.slice().reverse()), c);
  }
  box(out, 'trim', [-0.45, 31.2, SOUTH - 0.9], [0.45, 33, SOUTH - 0.45], PALE);
  if (detail > 1) box(out, 'trim', [-0.95, 31.75, SOUTH - 0.85], [0.95, 32.5, SOUTH - 0.5], PALE, true);
  christ(out, [0, 23.4, SOUTH - 0.1], detail);
  // The two turrets of the front.
  for (const s of [-1, 1]) {
    const c = [s * 8.75, SOUTH - 0.7];
    box(out, 'stone', [c[0] - 1.6, FOOT, c[1] - 1.9], [c[0] + 1.6, 18.4, c[1] + 1.5], STONE);
    const r = 1.55 / Math.cos(Math.PI / 8),
      rot = Math.PI / 8;
    lathe(out, 'stone', c, [[18.4, 2.1, 2.1], [19.2, r, r], [25.1, r, r]], 8, STONE, { rotation: rot, capTop: false });
    if (detail > 1) {
      cornice(out, c, r, 21.2, 22.1, 0.2, 8, rot, detail);
      for (const y of [19.4, 23.3])
        for (const i of s > 0 ? [0, 1, 2] : [2, 3, 4]) light(out, tangent(c, 1.55, (i / 4) * Math.PI), 0, y, 0.18, y + 1.4, detail, { hood: false });
      for (const u of [-1.45, 1.45]) {
        const p = F.P(c[0] + u, 0, 0.95);
        lathe(out, 'trim', [p[0], p[2]], [[11, 0.3, 0.3], [11.8, 0.2, 0.2], [17.6, 0.2, 0.2], [18.3, 0.34, 0.34]], detail === 3 ? 8 : 5, PALE);
      }
    }
    turret(out, c, 1.6, 25, 25.4, 28.6, detail, pick(detail, 6, 6, 8, 16));
  }
}

/** Christ blessing: robe, chest, head and raised arm. */
function christ(out, [x, y, z], detail) {
  if (detail < 2) return box(out, 'trim', [x - 0.6, y, z - 0.6], [x + 0.6, y + 4.5, z + 0.7], PALE);
  const n = pick(detail, 4, 5, 6, 10);
  lathe(out, 'trim', [x, z], [[y, 0.7, 0.5], [y + 1.4, 0.58, 0.45], [y + 2.9, 0.66, 0.46], [y + 3.7, 0.6, 0.4], [y + 3.95, 0.2, 0.2]], n, PALE);
  sphere(out, 'trim', [x, y + 4.35, z], [0.3, 0.42, 0.32], PALE, n, detail === 3 ? 6 : 3);
  beam(out, 'trim', [x - 0.5, y + 3.5, z + 0.1], [x - 0.75, y + 2.7, z + 0.5], 0.28, 0.28, PALE);
  beam(out, 'trim', [x - 0.75, y + 2.7, z + 0.5], [x - 0.6, y + 3.7, z + 0.65], 0.22, 0.22, PALE);
  beam(out, 'trim', [x + 0.5, y + 3.5, z + 0.1], [x + 0.55, y + 2.5, z + 0.45], 0.28, 0.28, PALE);
}

/** A bronze horse and rider facing south; `arm` holds a sword or a cross up. */
function rider(out, [x, y, z], side, detail) {
  const at = (u, v, w) => [x + u, y + v, z + w];
  if (detail < 2) {
    beam(out, 'copper', at(0, 1.7, -1.2), at(0, 1.9, 1.1), 0.9, 1, COPPER);
    beam(out, 'copper', at(0, 0, 0), at(0, 4, -0.1), 0.6, 0.7, COPPER);
    return;
  }
  const n = detail === 3 ? 10 : 5,
    m = detail === 3 ? 7 : 3;
  sphere(out, 'copper', at(0, 1.85, -0.1), [0.56, 0.6, 1.35], COPPER, n, m);
  sphere(out, 'copper', at(0, 1.95, -0.95), [0.55, 0.62, 0.65], COPPER, n, m);
  beam(out, 'copper', at(0, 1.9, 0.85), at(0, 3.05, 1.5), 0.42, 0.75, COPPER);
  beam(out, 'copper', at(0, 3.15, 1.35), at(0, 2.75, 2.15), 0.32, 0.4, COPPER);
  for (const [u, w, k] of [[-0.3, 0.85, 0.15], [0.3, 0.75, -0.1], [-0.3, -1.1, -0.15], [0.3, -1, 0.1]]) {
    beam(out, 'copper', at(u, 1.7, w), at(u, 0.85, w + k), 0.3, 0.36, COPPER);
    beam(out, 'copper', at(u, 0.88, w + k), at(u, 0, w), 0.2, 0.22, COPPER);
  }
  beam(out, 'copper', at(0, 2.1, -1.45), at(0, 0.7, -1.85), 0.22, 0.26, COPPER);
  for (const s of [-1, 1]) beam(out, 'copper', at(s * 0.45, 2.3, -0.05), at(s * 0.68, 1, 0.25), 0.26, 0.34, COPPER);
  beam(out, 'copper', at(0, 2.25, -0.15), at(0, 3.6, -0.1), 0.72, 0.5, COPPER);
  sphere(out, 'copper', at(0, 3.95, -0.05), [0.24, 0.32, 0.26], COPPER, n, m);
  beam(out, 'copper', at(side * 0.35, 3.4, -0.1), at(side * 0.75, 4.1, 0.1), 0.2, 0.2, COPPER);
  if (side > 0) beam(out, 'copper', at(0.75, 4.05, 0.1), at(0.8, 5.5, 0), 0.1, 0.1, COPPER);
  else {
    beam(out, 'copper', at(-0.75, 4.05, 0.1), at(-0.75, 4.9, 0.1), 0.12, 0.12, COPPER);
    beam(out, 'copper', at(-1, 4.6, 0.1), at(-0.5, 4.6, 0.1), 0.1, 0.12, COPPER);
  }
}

function portico(out, detail) {
  const z = PORCH,
    F = facade([0, z], [1, 0]),
    half = 9.3,
    top = 10,
    steps = pick(detail, 4, 4, 6, 14);
  // Floor and flights: portico to terrace, terrace to the street.
  box(out, 'trim', [-half, FOOT, SOUTH - 1], [half, FLOOR, z + 0.3], WARM);
  // Back wall: three portals.
  const K = facade([0, SOUTH + 0.02], [1, 0]);
  if (detail > 1) {
    flat(out, 'stone', K, -7.8, 7.8, FLOOR, 9, 0.04, SHADE);
    for (const u of [-4.8, 0, 4.8]) {
      const o = arch(u, 1.35, FLOOR, 5.2, steps);
      band(out, 'trim', K, o, arch(u, 1.85, FLOOR, 5.2, steps), 0.35, WARM, true);
      pane(out, 'stone', K, o, 0.12, SHADE);
      flat(out, 'door', K, u - 1.2, u + 1.2, FLOOR, 4.6, 0.2, DOOR);
    }
  } else {
    flat(out, 'door', K, -7.8, 7.8, FLOOR, 8, 0.05, DEEP);
  }
  const holes = [-4.8, 0, 4.8].map((u) => arch(u, 1.55, FLOOR, 5.1, steps));
  if (detail < 2) {
    box(out, 'stone', [-half, FOOT, SOUTH - 1], [half, 10.9, z], STONE);
    for (const hole of holes) pane(out, 'glass', F, hole, 0.12, DARK);
    for (const s of [-1, 1]) {
      box(out, 'stone', [s * 8.65 - 0.9, FOOT, z - 3.2], [s * 8.65 + 0.9, 11.9, z + 0.6], PALE);
      pane(out, 'glass', facade([s * half, 0], [0, -s]), arch(-s * (PORCH - 3.4), 1.4, FLOOR, 5.1, 2), 0.12, DARK);
      rider(out, [s * 8.65, 11.9, z - 1.6], s, detail);
    }
    return;
  }
  const edges = [[-7.8, -2.4], [-2.4, 2.4], [2.4, 7.8]];
  const B = facade([0, z - 1.7], [-1, 0]);
  holes.forEach((hole, i) => {
    const [a, b] = edges[i];
    pierced(out, 'stone', F, [a, b], [FLOOR, top], hole, 0, STONE);
    pierced(out, 'stone', B, [-b, -a], [FLOOR, top], hole.map(([u, y]) => [-u, y]).reverse(), 0, SHADE);
    reveal(out, 'trim', F, hole, hole, 0, -1.7, WARM);
    if (detail > 1) {
      const u = [-4.8, 0, 4.8][i];
      for (const [w, d] of detail === 3 ? [[0.32, 0.3], [0.72, 0.16]] : [[0.6, 0.2]]) band(out, 'trim', F, hole.slice(1, -1), arch(u, 1.55 + w, 5.1, 5.1, steps).slice(1, -1), d, w > 0.5 && detail === 3 ? WARM : PALE, detail === 3);
    }
  });
  // Clustered shafts in front of the piers.
  if (detail > 1)
    for (const u of [-6.95, -2.4, 2.4, 6.95]) {
      const w = Math.abs(u) > 3 ? 0.6 : 0.85;
      fbox(out, 'trim', F, u - w, u + w, FLOOR, 2, 0, 0.62, PALE);
      fbox(out, 'trim', F, u - w, u + w, 4.75, 5.15, 0, 0.6, PALE, { bottom: true });
      for (const v of w > 0.7 ? [-0.5, 0, 0.5] : [-0.3, 0.3]) {
        const p = F.P(u + v, 0, 0.3);
        lathe(out, 'trim', [p[0], p[2]], [[2, 0.2, 0.2], [4.2, 0.2, 0.2], [4.76, 0.3, 0.3]], detail === 3 ? 8 : 5, PALE);
      }
    }
  // Open ends.
  for (const s of [-1, 1]) {
    const E = facade([s * (half - 0.25), 0], [0, -s]),
      I = facade([s * (half - 1.5), 0], [0, s]),
      m = -s * (PORCH - 3.4),
      hole = arch(m, 1.4, FLOOR, 5.1, steps),
      ends = [Math.min(-s * SOUTH, -s * z), Math.max(-s * SOUTH, -s * z)];
    pierced(out, 'stone', E, ends, [FLOOR, top], hole, 0, STONE);
    pierced(out, 'stone', I, [-ends[1], -ends[0]], [FLOOR, top], hole.map(([u, y]) => [-u, y]).reverse(), 0, SHADE);
    reveal(out, 'trim', E, hole, hole, 0, -1.25, WARM);
    if (detail > 1) band(out, 'trim', E, hole.slice(1, -1), arch(m, 1.9, 5.1, 5.1, steps).slice(1, -1), 0.18, PALE, detail === 3);
    // The piers that carry the riders.
    const c = s * 8.65;
    for (const [w, d, y, Y] of [[0.95, 0.75, FOOT, 7], [0.85, 0.6, 7, 9.2], [0.76, 0.45, 9.2, 11.5]]) box(out, 'stone', [c - w, y, z - 3.2], [c + w, Y, z + d], STONE);
    box(out, 'trim', [c - 0.9, 11.5, z - 3.4], [c + 0.9, 11.9, z + 0.6], PALE, true);
    rider(out, [c, 11.9, z - 1.6], s, detail);
  }
  // Vault, entablature and terrace.
  box(out, 'stone', [-half + 0.3, top - 1.2, SOUTH - 0.5], [half - 0.3, top, z - 0.1], SHADE, true);
  fbox(out, 'trim', F, -7.9, 7.9, 9.1, 9.75, -0.1, 0.5, PALE, { bottom: true });
  brackets(out, F, -7.8, 7.8, 8.5, 0.55, 0.42, 0.72, detail);
  fbox(out, 'trim', F, -7.9, 7.9, 9.7, 10.9, -0.45, 0.2, PALE);
  for (const s of [-1, 1]) box(out, 'trim', s > 0 ? [half - 0.7, 9.7, SOUTH] : [-half + 0.05, 9.7, SOUTH], s > 0 ? [half - 0.05, 10.9, z - 3] : [-half + 0.7, 10.9, z - 3], PALE);
}

/** The railed terrace before the front and the flights down to the street. */
function steps(out, detail) {
  const T = -1.5;
  const ring = [[-23.4, 25], [-23.4, 39], [-20, 39], [-17.2, 42], [-17.2, 45], [17.8, 45], [17.8, 42], [20.4, 39], [23.7, 39], [23.7, 25]];
  extrude(out, 'trim', ring, FOOT, T, WARM, { topColor: PALE });
  const flight = (x0, x1, z0, y0, n, rise, tread) => {
    const S = facade([0, z0], [1, 0]);
    for (let i = 0; i <= n; i++) {
      const y = y0 - rise * (i + 1),
        d = tread * i,
        c = i % 2 ? PALE : WARM;
      flat(out, 'trim', S, x0, x1, i === n ? FOOT : y, y + rise, d, c);
      if (i === n) break;
      quad4(out, 'trim', S.P(x0, y, d + tread), S.P(x1, y, d + tread), S.P(x1, y, d), S.P(x0, y, d), c);
      quad4(out, 'trim', S.P(x1, FOOT, d + tread), S.P(x1, FOOT, d), S.P(x1, y, d), S.P(x1, y, d + tread), WARM);
      quad4(out, 'trim', S.P(x0, FOOT, d), S.P(x0, FOOT, d + tread), S.P(x0, y, d + tread), S.P(x0, y, d), WARM);
    }
  };
  const k = pick(detail, 3, 2, 6, 12);
  flight(-7.6, 7.6, PORCH + 0.3, FLOOR, k - 1, (FLOOR - T) / k, 3.6 / k);
  const g = pick(detail, 4, 2, 8, 16);
  flight(-11.8, 12.8, 45, T, g, 3.3 / g, 5.2 / g);
  if (detail < 2) return;
  // Parapet of the terrace with its railing.
  const pts = [[-23.2, 26], [-23.2, 38.8], [-20, 38.8], [-17, 41.9], [-17, 44.8], [-12, 44.8]];
  for (const s of [1, -1]) {
    const p = pts.map(([x, z]) => [s > 0 ? x : -x + 0.3, z]);
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i],
        b = p[i + 1];
      beam(out, 'trim', [a[0], T + 0.25, a[1]], [b[0], T + 0.25, b[1]], 0.4, 0.7, PALE);
      if (detail === 3) {
        const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1));
        beam(out, 'door', [a[0], T + 1.7, a[1]], [b[0], T + 1.7, b[1]], 0.1, 0.1, DARK);
        for (let j = 0; j <= n; j++) {
          const x = a[0] + ((b[0] - a[0]) * j) / n,
            z = a[1] + ((b[1] - a[1]) * j) / n;
          box(out, 'door', [x - 0.05, T + 0.5, z - 0.05], [x + 0.05, T + 1.9, z + 0.05], DARK);
        }
      }
    }
  }
}

// ------------------------------------------------------------------------------ choir and campanile

const APSE = [0, -32];

function choir(out, detail) {
  // North arm behind the dome, its raised gable, then the lower choir with its cone.
  box(out, 'stone', [-ARM, FOOT, -29], [ARM, EAVE, 0], STONE);
  armRoof(out, 'z', -1, 5, 28.2, detail);
  gable(out, facade([0, -28.9], [-1, 0]), ARM, -0.8, 0, detail);
  box(out, 'trim', [-0.7, RIDGE + 0.8, -28.8], [0.7, RIDGE + 2.2, -28.1], PALE);
  const sides = pick(detail, 12, 12, 24, 32),
    rot = Math.PI / sides;
  const wall = (r, y, Y, color, slot = 'stone', cap = true) => lathe(out, slot, APSE, [[y, r, r], [Y, r, r]], sides, color, { rotation: rot, capTop: cap });
  wall(10.6, 14, 20.4, STONE);
  cornice(out, APSE, 10.6, 19.9, 20.8, 0.55, sides, rot, detail);
  if (detail === 3)
    for (let i = 0; i < 60; i++) {
      const a = ((i + 0.5) / 60) * 2 * Math.PI;
      if (Math.sin(a) > 0.15) continue;
      const F = tangent(APSE, 10.6, a);
      fbox(out, 'trim', F, -0.2, 0.2, 19.35, 19.92, 0, 0.35, WARM, { bottom: true });
    }
  courses(out, APSE, [[20.75, 10.7], [22.3, 9], [24, 6.6], [25.6, 3.9], [26.7, 1.6], [27.3, 0.7]], pick(detail, 2, 2, 4, 10), sides, pick(detail, 0, 0, 0, 0.12));
  michael(out, [0, 27.2, APSE[1]], detail);
  // Ambulatory and its lean-to roof.
  wall(18, FOOT, 16.6, STONE);
  lathe(out, 'dome', APSE, [[16.4, 18.3, 18.3], [16.9, 18.3, 18.3], [18.6, 10.3, 10.3]], sides, ROOF, { rotation: rot, capTop: false });
  for (const s of [-1, 1]) {
    box(out, 'stone', s > 0 ? [9, FOOT, -32] : [-18, FOOT, -32], s > 0 ? [18, 16.6, -19] : [-9, 16.6, -19], STONE);
    // Hipped stair turrets where the chapels begin.
    const c = [s * 20.2, -26.2];
    box(out, 'stone', [c[0] - 1.7, 13, c[1] - 1.7], [c[0] + 1.7, 18.6, c[1] + 1.7], STONE);
    if (detail > 1) box(out, 'trim', [c[0] - 1.9, 18.2, c[1] - 1.9], [c[0] + 1.9, 18.7, c[1] + 1.9], PALE, true);
    lathe(out, 'dome', c, [[18.65, 2.65, 2.65], [21.2, 0.9, 0.9], [21.9, 0.2, 0.2]], 4, ROOF, { rotation: Math.PI / 4 });
  }
  // Six of the seven round chapels; the campanile stands over the seventh.
  for (const deg of [5, 33, 61]) for (const s of [-1, 1]) chapel(out, s, deg, detail);
}

function chapel(out, s, deg, detail) {
  const a = (deg * Math.PI) / 180;
  const at = [s * 19.7 * Math.cos(a), APSE[1] - 19.7 * Math.sin(a)];
  const r = 4.55,
    sides = pick(detail, 8, 7, 12, 18),
    rot = Math.PI / sides;
  const drum = (R, y, Y, color, slot = 'stone') => lathe(out, slot, at, [[y, R, R], [Y, R, R]], sides, color, { rotation: rot, capTop: true });
  if (detail < 2) lathe(out, 'stone', at, [[FOOT, r, r], [13.6, r, r], [14.7, r + 0.4, r + 0.4]], sides, STONE, { rotation: rot, capTop: false });
  else {
    lathe(out, 'stone', at, [[FOOT, r + 0.35, r + 0.35], [1.6, r + 0.35, r + 0.35], [2.1, r, r], [11, r, r]], sides, STONE, { rotation: rot });
    if (detail === 3) cornice(out, at, r, 10.6, 11.1, 0.28, sides, rot, detail);
    drum(r - 0.45, 11, 13.8, SHADE);
  }
  if (detail > 1) cornice(out, at, r, 13.5, 14.7, 0.5, sides, rot, detail);
  courses(out, at, [[14.6, 4.7], [15.6, 3.3], [16.5, 1.3], [16.8, 0.2]], pick(detail, 1, 1, 2, 4), sides, pick(detail, 0, 0, 0, 0.1));
  // Outer side only: the rest is in the ambulatory wall. Bearing of the chapel's own axis.
  const axis = Math.atan2(at[1] - APSE[1], at[0]);
  const lights = detail > 1 ? [-1.62, -0.81, 0, 0.81, 1.62] : [-1, 0, 1];
  for (const t of lights) {
    const F = tangent(at, r * Math.cos(rot), axis + t * 0.95);
    if (detail < 2) {
      flat(out, 'glass', F, -0.7, 0.7, 4.6, 9, 0.25, GLASS);
      continue;
    }
    const st = detail === 3 ? 8 : 3,
      outer = arch(0, 1.15, 3.8, 8.4, st),
      inner = arch(0, 0.62, 5, 8.4, st);
    pane(out, 'trim', F, outer, 0.1, SHADE);
    pane(out, 'glass', F, inner, 0.16, GLASS);
    if (detail < 3) continue;
    band(out, 'trim', F, outer.slice(1, -1), arch(0, 1.5, 3.8, 8.4, st).slice(1, -1), 0.3, PALE, true);
    for (const k of [-1, 1]) {
      const p = F.P(k * 1.32, 0, 0.12);
      lathe(out, 'trim', [p[0], p[2]], [[3.6, 0.15, 0.15], [7.9, 0.15, 0.15], [8.4, 0.28, 0.28]], 5, PALE);
    }
  }
  if (detail < 2) return;
  // The dwarf gallery.
  const n = detail === 3 ? 22 : 14;
  for (let i = 0; i < n; i++) {
    const b = axis + ((i + 0.5) / n - 0.5) * 2 * Math.PI * 0.74;
    const F = tangent(at, r - 0.1, b),
      w = ((r - 0.1) * Math.PI * 2 * 0.74) / n / 2;
    if (detail < 3) {
      flat(out, 'trim', F, -w * 0.3, w * 0.3, 11.05, 13.6, -0.1, PALE);
      continue;
    }
    const p = F.P(-w, 0, -0.1);
    lathe(out, 'trim', [p[0], p[2]], [[11.05, 0.13, 0.13], [12.5, 0.13, 0.13], [12.85, 0.22, 0.22]], 4, PALE, { capTop: false });
    pierced(out, 'trim', F, [-w, w], [12.8, 13.6], arch(0, w - 0.12, 12.8, 12.8, 4), 0, PALE);
  }
}

/** Saint Michael on the choir roof, green like the riders: wings up, sword raised. */
function michael(out, [x, y, z], detail) {
  lathe(out, 'copper', [x, z], [[y - 0.2, 0.55, 0.55], [y + 0.6, 0.38, 0.38], [y + 0.7, 0.5, 0.5], [y + 0.8, 0.3, 0.3], [y + 2.3, 0.34, 0.34], [y + 3.1, 0.42, 0.36], [y + 3.3, 0.15, 0.15], [y + 3.75, 0.12, 0.12]].slice(detail > 1 ? 0 : 3), pick(detail, 4, 4, 6, 8), COPPER);
  if (detail < 2) return;
  for (const s of [-1, 1]) beam(out, 'copper', [x + s * 0.25, y + 2.6, z - 0.2], [x + s * 1.15, y + 4.4, z - 0.5], 0.16, 0.75, COPPER);
  beam(out, 'copper', [x + 0.35, y + 3, z + 0.1], [x + 0.6, y + 4.7, z + 0.25], 0.14, 0.14, COPPER);
}

const BELL = [0, -54.5];

function campanile(ground, detail) {
  const at = BELL,
    out = moved(ground, ([x, y, z]) => (y > 47.4 ? [x * (y > 57 ? 1.05 : 1), 47.4 + (y - 47.4) * 1.1, at[1] + (z - at[1]) * (y > 57 ? 1.05 : 1)] : [x, y, z])),
    h = 6.6;
  box(out, 'stone', [-h, FOOT, at[1] - h], [h, 14.2, at[1] + h], STONE);
  // Battered courses, then four corner piers that lean in, with a recessed screen between them.
  const batter = pick(detail, 1, 1, 3, 5);
  for (let i = 0; i < batter; i++) {
    const r = h - (0.5 * i) / batter;
    box(out, 'trim', [-r, 14.2 + (1.9 * i) / batter, at[1] - r], [r, 14.2 + (1.9 * (i + 1)) / batter, at[1] + r], i % 2 ? WARM : PALE);
  }
  const y0 = 16.1,
    y1 = 47.4,
    half = (y) => 6.1 - ((y - y0) / (57 - y0)) * 0.85;
  const core = 4.5;
  box(out, 'stone', [-core, y0, at[1] - core], [core, y1, at[1] + core], STONE);
  const loftBox = (x0, X0, z0, Z0, x1, X1, z1, Z1, y, Y) => {
    const a = [[x0, y, z0], [X0, y, z0], [X0, y, Z0], [x0, y, Z0]],
      b = [[x1, Y, z1], [X1, Y, z1], [X1, Y, Z1], [x1, Y, Z1]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(out, 'stone', a[j], a[i], b[i], b[j], STONE);
    }
  };
  const inner = 3.05;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const p = (r, s, c) => (s > 0 ? [c + inner, c + r] : [c - r, c - inner]);
      loftBox(...p(half(y0), sx, 0), ...p(half(y0), sz, at[1]), ...p(half(y1), sx, 0), ...p(half(y1), sz, at[1]), y0, y1);
    }
  for (let q = 0; q < 4; q++) {
    const a = (q / 2) * Math.PI;
    const C = tangent(at, core, a);
    const lights = detail > 1 ? [-1.75, 0, 1.75] : [-1.4, 1.4];
    for (const u of lights) {
      const w = detail > 1 ? 0.55 : 0.8;
      pane(out, 'glass', C, arch(u, w, 17.6, 44.9, detail === 3 ? 6 : 3), 0.06, DARK);
      if (detail > 1) {
        for (let k = 0; k < 6; k++) {
          const y = 21.6 + k * 4.35;
          if (detail === 2) flat(out, 'trim', C, u - w, u + w, y, y + 0.75, 0.2, PALE);
          else fbox(out, 'trim', C, u - w, u + w, y, y + 0.75, 0.05, 0.3, PALE, { bottom: true });
        }
        if (detail === 3) band(out, 'trim', C, arch(u, w, 44.9, 44.9, 6).slice(1, -1), arch(u, w + 0.25, 44.9, 44.9, 6).slice(1, -1), 0.3, PALE, true);
      }
    }
    if (detail > 1)
      for (const u of [-2.62, -0.875, 0.875, 2.62]) {
        fbox(out, 'trim', C, u - 0.2, u + 0.2, y0, 44.9, 0, 0.5, PALE);
        if (detail === 3) fbox(out, 'trim', C, u - 0.32, u + 0.32, 44.5, 45, 0, 0.6, PALE, { bottom: true });
      }
    // Belfry stage: a wide arch on each face.
    const r = half(y1),
      F = tangent(at, r, a),
      st = pick(detail, 4, 3, 6, 12);
    const hole = arch(0, 1.85, 48.3, 50.6, st);
    if (detail > 1) {
      pierced(out, 'stone', F, [-r, r], [y1 - 0.2, 56.2], hole, 0, STONE);
      reveal(out, 'trim', F, hole, hole, 0, -1.6, WARM);
      pane(out, 'glass', F, hole, -1.6, DARK);
      band(out, 'trim', F, hole.slice(1, -1), arch(0, 2.65, 50.6, 50.6, st).slice(1, -1), 0.25, PALE, detail === 3);
      fbox(out, 'trim', F, -2.4, 2.4, 47.7, 48.3, 0, 0.4, PALE, { bottom: true });
      flat(out, 'stone', facade([F.P(0, 0, 0)[0], F.P(0, 0, 0)[2]], F.along.map((v) => -v)), -3, 3, y1 - 0.2, y1 + 0.05, 1.5, SHADE);
      for (const u of [-3.6, 3.6]) fbox(out, 'trim', F, u - 0.5, u + 0.5, 50.2, 54.4, 0, 0.3, PALE, { bottom: true });
      brackets(out, F, -r, r, 55.6, 0.6, 0.45, 0.7, detail);
    } else {
      flat(out, 'stone', F, -r, r, y1 - 0.2, 56.2, 0, STONE);
      pane(out, 'glass', F, hole, 0.06, DARK);
    }
    if (detail > 1) quad4(out, 'trim', F.P(-r, y1 - 0.2, 0), F.P(-3, y1 - 0.2, 0), F.P(-3, y1 - 0.2, -1.6), F.P(-r, y1 - 0.2, -1.6), SHADE);
  }
  const r = 5.35;
  box(out, 'trim', [-r - 0.45, 56.1, at[1] - r - 0.45], [r + 0.45, 57.1, at[1] + r + 0.45], PALE, true);
  const sides = pick(detail, 8, 10, 20, 28),
    rot = Math.PI / sides;
  lathe(out, 'stone', at, [[57, 5.75, 5.75], [57.8, 5.5, 5.5], [58.5, 5.2, 5.2]], pick(detail, 8, 8, 16, 32), PALE);
  if (detail > 1)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) lathe(out, 'trim', [sx * 4.75, at[1] + sz * 4.75], [[57, 0.7, 0.7], [58.6, 0.55, 0.55], [59.9, 0.12, 0.12]], detail === 3 ? 6 : 4, PALE);
  // Arcaded gallery, then the tall cone dome.
  lathe(out, 'stone', at, [[58.4, detail > 1 ? 4.35 : 4.9, detail > 1 ? 4.35 : 4.9], [61, detail > 1 ? 4.35 : 4.9, detail > 1 ? 4.35 : 4.9]], sides, detail > 1 ? DEEP : SHADE, { rotation: rot, capTop: false });
  if (detail > 1) {
    const n = 20;
    for (let i = 0; i < n; i++) {
      const F = tangent(at, 4.85, ((i + 0.5) / n) * 2 * Math.PI),
        w = 4.85 * Math.tan(Math.PI / n);
      if (detail === 2) flat(out, 'trim', F, -0.25, 0.25, 58.5, 60.4, 0, PALE);
      else fbox(out, 'trim', F, w - 0.2, w + 0.2, 58.5, 60.4, -0.35, 0.02, PALE);
      if (detail === 3) pierced(out, 'trim', F, [-w, w], [60.2, 61], arch(0, w - 0.18, 60.2, 60.2, 4), 0, PALE);
      else flat(out, 'trim', F, -w, w, 60.4, 61, 0, PALE);
    }
  }
  if (detail > 1) cornice(out, at, 4.85, 60.9, 61.5, 0.3, sides, rot, detail);
  courses(out, at, [[61.4, 5], [62.4, 4.9], [64.3, 4.4], [66.4, 3.6], [68.4, 2.55], [70, 1.8]], pick(detail, 3, 3, 6, 12), sides, pick(detail, 0, 0, 0, 0.1));
  lantern(out, at, 1.6, [70.1, 70.5, 73.1, 77.6, 79], detail);
}

// ------------------------------------------------------------------------------ levels

function skyline(out) {
  const g = Math.PI / 10;
  for (const s of [-1, 1]) {
    box(out, 'stone', s > 0 ? [9, FOOT, -29] : [-24.9, FOOT, -29], s > 0 ? [24.9, AISLE, 25.5] : [-9, AISLE, 25.5], STONE);
    for (const t of [-1, 1]) {
      const at = [s * TOWER, t * TOWER];
      box(out, 'stone', [at[0] - 5.6, 14, at[1] - 5.6], [at[0] + 5.6, 20.5, at[1] + 5.6], STONE);
      lathe(out, 'stone', at, [[20.4, 6, 6], [29.7, 6, 6]], 8, STONE, { rotation: Math.PI / 8 });
      lathe(out, 'dome', at, [[29.7, 5, 5], [34, 4.6, 4.6], [39.5, 1.3, 1.3], [47.6, 0, 0]], 8, DOME, { rotation: Math.PI / 8 });
      flat(out, 'glass', facade([at[0], t * (TOWER + 5.6)], [t, 0]), -1.6, 1.6, 15.6, 18.4, 0.12, GLASS);
      flat(out, 'glass', facade([s * (TOWER + 5.6), at[1]], [0, -s]), -1.6, 1.6, 15.6, 18.4, 0.12, GLASS);
    }
    box(out, 'stone', s > 0 ? [0, FOOT, -ARM] : [-END, FOOT, -ARM], s > 0 ? [END, EAVE, ARM] : [0, EAVE, ARM], STONE);
    armRoof(out, 'x', s, 5, END, 0);
    const F = facade([s * END, 0], [0, -s]);
    tri(out, 'stone', F.P(-ARM, EAVE, 0), F.P(ARM, EAVE, 0), F.P(0, RIDGE, 0), STONE);
    pane(out, 'glass', F, arch(0, 2.6, 15.6, 18.2, 3), 0.12, GLASS);
    for (const u of [-15.6, 0, 15.6]) flat(out, 'glass', F, u - 1.3, u + 1.3, 3.6, 9, 0.25, GLASS);
    armRoof(out, 'z', s, 5, s > 0 ? SOUTH : 28.8, 0);
    box(out, 'stone', [s * 8.75 - 1.6, 14, SOUTH - 2.6], [s * 8.75 + 1.6, 25.4, SOUTH + 0.8], STONE);
    lathe(out, 'dome', [s * 8.75, SOUTH - 0.9], [[25.4, 2.2, 2.2], [28.6, 0, 0]], 4, DOME, { rotation: Math.PI / 4 });
    box(out, 'copper', [s * 8.65 - 0.5, 10.8, PORCH - 2.8], [s * 8.65 + 0.5, 15.2, PORCH - 0.2], COPPER);
    flat(out, 'glass', facade([0, 25.5], [1, 0]), s * 14.9 - 1.8, s * 14.9 + 1.8, 3.6, 8.6, 0.12, GLASS);
    const N = facade([0, s > 0 ? SOUTH : -28.9], [s, 0]);
    tri(out, 'stone', N.P(-ARM, EAVE, 0), N.P(ARM, EAVE, 0), N.P(0, RIDGE, 0), STONE);
  }
  box(out, 'stone', [-ARM, FOOT, -29], [ARM, EAVE, SOUTH], STONE);
  const F = facade([0, SOUTH], [1, 0]);
  fbox(out, 'stone', F, -2.4, 2.4, 22, 30.6, -2, 0.6, PALE);
  flat(out, 'glass', F, -0.9, 0.9, 23.4, 28, 0.75, SHADE);
  for (const u of [-5, 0, 5]) pane(out, 'glass', F, arch(u, 0.9, 12.5, 18, 2), 0.12, GLASS);
  // Portico and steps.
  box(out, 'stone', [-9.5, FOOT, SOUTH], [9.5, 10.9, PORCH + 0.2], PALE);
  for (const u of [-4.8, 0, 4.8]) pane(out, 'glass', facade([0, PORCH + 0.2], [1, 0]), arch(u, 1.6, FLOOR, 5.1, 3), 0.12, DARK);
  box(out, 'trim', [-23.4, FOOT, 25.5], [23.7, -1.5, 42.5], PALE);
  box(out, 'trim', [-12, FOOT, 42], [12.8, -3.2, 48], WARM);
  // Great dome.
  const high = fitted(out, [0, 0], 30.2, 1.077, 1.075);
  lathe(high, 'stone', [0, 0], [[24, 10.6, 10.6], [33, 9.9, 9.9], [41.4, 9.9, 9.9]], 10, STONE, { rotation: g, capTop: false });
  for (let i = 0; i < 10; i++) flat(high, 'glass', tangent([0, 0], 9.9 * Math.cos(g), (i / 5) * Math.PI), -1.6, 1.6, 33.8, 38.2, 0.12, GLASS);
  lathe(high, 'trim', [0, 0], [[41.3, 9.8, 9.8], [41.3, 10.8, 10.8], [42.7, 10.8, 10.8], [42.7, 9.7, 9.7], [48.2, 9.7, 9.7]], 10, WARM, { rotation: g });
  lathe(high, 'dome', [0, 0], [[48.2, 9.2, 9.2], [52.6, 8.7, 8.7], [58, 6.5, 6.5], [63, 2.8, 2.8], [65.8, 1.85, 1.85]], 10, DOME, { rotation: g });
  lathe(high, 'dome', [0, 0], [[65.8, 1.6, 1.6], [71.5, 1.7, 1.7], [77.4, 0, 0]], 6, DOME);
  // Choir, chapels, campanile.
  lathe(out, 'stone', APSE, [[FOOT, 23.2, 23.2], [14.7, 23.2, 23.2], [18.4, 10.9, 10.9], [20.8, 10.9, 10.9]], 10, STONE, { rotation: g, capTop: false });
  lathe(out, 'dome', APSE, [[20.8, 10.9, 10.9], [27.4, 0, 0]], 10, ROOF, { rotation: g });
  box(out, 'copper', [-0.4, 27, -32.4], [0.4, 31, -31.6], COPPER);
  const c = BELL;
  lathe(out, 'stone', c, [[FOOT, 9.2, 9.2], [16, 8.8, 8.8], [58, 7.7, 7.7]], 4, STONE, { rotation: Math.PI / 4 });
  for (let q = 0; q < 4; q++) {
    const G = tangent(c, 6.15, (q / 2) * Math.PI);
    for (const u of [-1.6, 1.6]) flat(out, 'glass', G, u - 1, u + 1, 17.8, 45, 0.15, DARK);
    pane(out, 'glass', G, arch(0, 1.95, 48.4, 51, 3), 0, DARK);
  }
  lathe(out, 'stone', c, [[58, 6, 6], [62.8, 5.4, 5.4]], 8, WARM, { capTop: false });
  lathe(out, 'dome', c, [[62.8, 5.3, 5.3], [68.3, 3.8, 3.8], [72.3, 1.9, 1.9], [76, 1.8, 1.8], [81.6, 0, 0]], 8, DOME);
}

function build(out, detail) {
  steps(out, detail);
  aisles(out, detail);
  for (const s of [-1, 1]) transept(out, s, detail);
  front(out, detail);
  portico(out, detail);
  choir(out, detail);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cornerTower(out, sx, sz, detail);
  greatDome(out, detail);
  campanile(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['stone', 'dome', 'trim', 'copper', 'door', 'glass'],
  });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
