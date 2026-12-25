/**
 * Saint Sophia Cathedral, Kyiv: the eleventh-century five-aisled church in its Baroque dress (white walls,
 * green sheet-metal roofs, a gilded main dome among ten green ones with gilded lanterns), and the
 * four-tiered bell tower on Sofiiska Square, white stucco ornament on turquoise.
 *
 * Frame: metres, +Y up, Y = 0 at the ground round the cathedral, 3.8 m above the ground of the bell tower.
 * +X looks east-northeast (the apses), -X is the west front, +Z the south side. The plan is the mapped one;
 * heights were read from five photographs fitted together over the mapped plan.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  relief: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  metal: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.1 },
  gilt: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const WHITE = rgb('f6f2ea'),
  WALL = rgb('f2ede4'),
  SHADE = rgb('ddd7cc'),
  PLINTH = rgb('827d7d');
const GREEN = rgb('7fab93'),
  GREEN_LIGHT = rgb('84af98'),
  GREEN_DARK = rgb('66947d'),
  TRIM_GREEN = rgb('5f9a7a');
const GOLD = rgb('d8aa44'),
  GOLD_LIGHT = rgb('deb14c'),
  GOLD_DARK = rgb('9c7429'),
  CORE = rgb('4a3526');
const BRICK = rgb('d6bba8'),
  BRICK_DARK = rgb('bf9f8b'),
  MOSAIC = rgb('b58e5f');
const PANE = rgb('4a5560'),
  BAR = rgb('8a5a44'),
  STEEL = rgb('4b5058'),
  DOOR = rgb('7a4438'),
  VOID = rgb('2c2a2b');
const TURQ = rgb('b9dce2'),
  TURQ_DEEP = rgb('a3ced6');

const pick = (detail, ...values) => values[detail];
const TAU = Math.PI * 2;

// ------------------------------------------------------------------------------------- vocabulary

/** The facade standing r out from c in the direction a (from +Z towards +X). */
const radial = (c, r, a) =>
  facade([c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A box without the back that stands against a wall. */
function bump(out, slot, F, a, b, y, Y, d0, d1, color, { top = true, under = false, topSlot = slot, topColor = color } = {}) {
  flat(out, slot, F, a, b, y, Y, d1, color);
  quad4(out, slot, F.P(a, y, d0), F.P(a, y, d1), F.P(a, Y, d1), F.P(a, Y, d0), color);
  quad4(out, slot, F.P(b, y, d1), F.P(b, y, d0), F.P(b, Y, d0), F.P(b, Y, d1), color);
  if (top) quad4(out, topSlot, F.P(a, Y, d1), F.P(b, Y, d1), F.P(b, Y, d0), F.P(a, Y, d0), topColor);
  if (under) quad4(out, slot, F.P(a, y, d0), F.P(b, y, d0), F.P(b, y, d1), F.P(a, y, d1), color);
}
const round = (out, slot, c, layers, sides, color, options = {}) =>
  lathe(out, slot, c, layers.map(([y, r]) => [y, r, r]), sides, color, options);
/** A regular prism whose flats (radius to the flats) look along the axes. */
const prism = (out, slot, c, n, layers, color, options = {}) => {
  const e = Math.PI / n;
  round(out, slot, c, layers.map(([y, r]) => [y, r / Math.cos(e)]), n, color, { rotation: e, ...options });
};
function head(half, rise, n, peak = 0) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (i / n) * Math.PI;
    const lift = peak * Math.pow(Math.max(0, 1 - Math.abs(Math.cos(a)) / 0.4), 1.5);
    return [half * Math.cos(a), rise * Math.sin(a) + lift];
  });
}
/** The strip between two heads: its front at d1 and, where asked, its edges back to d0. */
function band(out, slot, F, u, y, inner, outer, d0, d1, color, { rim = true, soffit = true, rimSlot = slot, rimColor = color } = {}) {
  const at = ([x, h], d) => F.P(u + x, y + h, d);
  for (let i = 0; i + 1 < inner.length; i++) {
    quad4(out, slot, at(inner[i], d1), at(inner[i + 1], d1), at(outer[i + 1], d1), at(outer[i], d1), color);
    if (rim) quad4(out, rimSlot, at(outer[i], d1), at(outer[i + 1], d1), at(outer[i + 1], d0), at(outer[i], d0), rimColor);
    if (soffit) quad4(out, slot, at(inner[i], d0), at(inner[i + 1], d0), at(inner[i + 1], d1), at(inner[i], d1), color);
  }
}
const field = (out, slot, F, u, y, points, d, color) =>
  fan(out, slot, [...points].reverse().map(([x, h]) => F.P(u + x, y + h, d)), color);
/** An arched pane from `low` up to `spring` plus its round head. */
function pane(out, slot, F, u, low, half, spring, d, n, color) {
  if (n < 2) {
    flat(out, slot, F, u - half, u + half, low, spring + half * 0.8, d, color);
    return;
  }
  const h = head(half, half, n);
  field(out, slot, F, u, spring, [[-half, low - spring], ...h, [half, low - spring]], d, color);
}
function disc(out, slot, F, u, y, r, n, d, color) {
  fan(out, slot, Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU), d)), color);
}
function ringBand(out, slot, F, u, y, r0, r1, n, d0, d1, color) {
  const p = (r, i, d) => F.P(u + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU), d);
  for (let i = 0; i < n; i++) {
    quad4(out, slot, p(r0, i, d1), p(r1, i, d1), p(r1, i + 1, d1), p(r0, i + 1, d1), color);
    quad4(out, slot, p(r1, i, d0), p(r1, i + 1, d0), p(r1, i + 1, d1), p(r1, i, d1), color);
  }
}
/** A curl of scrollwork, flat on its ground. */
function curl(out, slot, F, u, y, r0, r1, n, _, d, color) {
  const p = (r, i) => F.P(u + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU), d);
  for (let i = 0; i < n; i++) quad4(out, slot, p(r0, i), p(r1, i), p(r1, i + 1), p(r0, i + 1), color);
}
function normalOf(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}
/** A ring moved outward by d. */
function offset(ring, d) {
  const r = outwardRing(ring),
    n = r.length;
  return r.map((p, i) => {
    const n1 = normalOf(r[(i + n - 1) % n], p),
      n2 = normalOf(p, r[(i + 1) % n]);
    const k = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    return [p[0] + ((n1[0] + n2[0]) * d) / k, p[1] + ((n1[1] + n2[1]) * d) / k];
  });
}
/** A moulding running round a plan: front, top and underside. */
function course(out, slot, ring, y, Y, d, color, { under = true, back = -0.25, topSlot = slot, topColor = color } = {}) {
  const o = offset(ring, d),
    w = offset(ring, back);
  const v = (p, h) => [p[0], h, p[1]];
  for (let i = 0; i < o.length; i++) {
    const j = (i + 1) % o.length;
    quad4(out, slot, v(o[i], y), v(o[j], y), v(o[j], Y), v(o[i], Y), color);
    quad4(out, topSlot, v(o[i], Y), v(o[j], Y), v(w[j], Y), v(w[i], Y), topColor);
    if (under) quad4(out, slot, v(w[i], y), v(w[j], y), v(o[j], y), v(o[i], y), color);
  }
}
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** A hipped roof on a rectangle; the ridge runs along x, its ends drawn in by h0 and h1. */
function hip(out, slot, x0, z0, x1, z1, y, Y, h0, h1, color) {
  const m = (z0 + z1) / 2;
  const a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], d = [x0, y, z1];
  const e = [x0 + h0, Y, m], f = [x1 - h1, Y, m];
  quad4(out, slot, d, c, f, e, color);
  quad4(out, slot, b, a, e, f, color);
  tri(out, slot, a, d, e, color);
  tri(out, slot, c, b, f, color);
}

// ------------------------------------------------------------------------------------- domes

/** A faceted dome: alternate shingle rows and gores in two close tones, ribs where close. */
function shell(out, slot, c, n, profile, tones, detail) {
  if (detail < 3) {
    prism(out, slot, c, n, profile, tones[0], { capTop: false });
    return;
  }
  const e = Math.PI / n;
  const at = (i, j, k) => {
    // k = 0..1 across the gore's flat.
    const [y, r] = profile[i];
    const R = r / Math.cos(e);
    const p = (g) => [c[0] + R * Math.cos(e + (g * TAU) / n), c[1] + R * Math.sin(e + (g * TAU) / n)];
    const a = p(j), b = p(j + 1);
    return [a[0] + (b[0] - a[0]) * k, y, a[1] + (b[1] - a[1]) * k];
  };
  for (let i = 0; i + 1 < profile.length; i++)
    for (let j = 0; j < n; j++) {
      const wide = profile[i][1] > profile.reduce((m, p) => Math.max(m, p[1]), 0) * 0.45 && n <= 8;
      const parts = wide ? 2 : 1;
      for (let k = 0; k < parts; k++)
        quad4(out, slot, at(i, j, k / parts), at(i + 1, j, k / parts), at(i + 1, j, (k + 1) / parts), at(i, j, (k + 1) / parts), tones[(i + j * parts + k) % 2]);
    }
}

const reach = (rows, detail) => (detail === 3 ? rows : detail === 2 ? rows.filter((_, i) => i % 2 === 0 || i === rows.length - 1) : rows.filter((_, i) => i % 3 === 0 || i === rows.length - 1));

/** An ornate cross with rays, its arms along the facade F. */
function cross(out, F, y, Y, detail) {
  const s = Y - y;
  const w = 0.09;
  if (detail < 2) {
    fbox(out, 'gilt', F, -w, w, y, Y, -w, w, GOLD);
    if (detail === 1) fbox(out, 'gilt', F, -s * 0.3, s * 0.3, y + s * 0.6, y + s * 0.6 + 2 * w, -w, w, GOLD, { bottom: true });
    return;
  }
  fbox(out, 'gilt', F, -w, w, y, Y, -w, w, GOLD_LIGHT);
  const c = y + s * 0.64;
  fbox(out, 'gilt', F, -s * 0.31, s * 0.31, c - w, c + w, -w, w, GOLD_LIGHT, { bottom: true });
  if (detail < 3) return;
  for (const [u, v] of [[-s * 0.31, c], [s * 0.31, c], [0, Y]])
    fbox(out, 'gilt', F, u - 0.17, u + 0.17, v - 0.17, v + 0.17, -w * 1.2, w * 1.2, GOLD_LIGHT, { bottom: true });
  // Rays between the arms.
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU;
    const p = (r, t, d) => F.P(r * Math.cos(a + t), c + r * Math.sin(a + t), d);
    const l = s * 0.2;
    tri(out, 'gilt', p(0.12, -0.6, 0.05), p(l, 0, 0), p(0.12, 0.6, 0.05), GOLD);
    tri(out, 'gilt', p(0.12, 0.6, -0.05), p(l, 0, 0), p(0.12, -0.6, -0.05), GOLD);
  }
}

/** The gilded lantern on a dome's neck: posts round a dark core, cornice, bulb, ball and cross. */
function lantern(out, c, y, k, detail, { posts = 12, up = 1, foot = 1.42 * k, F = facade(c, [0, 1]) } = {}) {
  const Y = (h) => y + h * up;
  const n = pick(detail, 4, 4, 6, 8);
  round(out, 'gilt', c, [[Y(-0.02), foot / Math.cos(Math.PI / n)], [Y(0.06), 1.02 * k], [Y(1.35), 1.02 * k]], n, detail > 2 ? CORE : GOLD_DARK, { capTop: false });
  if (detail > 2) {
    round(out, 'gilt', c, [[Y(-0.3), 1.12 * k], [Y(-0.12), 1.3 * k], [Y(0.12), 1.3 * k], [Y(0.2), 1 * k]].filter((_, i) => detail > 2 || i !== 1), n, GOLD_LIGHT, { capTop: false });
    if (detail === 3)
      for (let i = 0; i < posts; i++) {
        const f = radial(c, 1.02 * k, ((i + 0.5) / posts) * TAU);
        bump(out, 'gilt', f, -0.075 * k - 0.02, 0.075 * k + 0.02, Y(0.15), Y(1.36), -0.05, 0.15 * k, GOLD_LIGHT, { top: false });
      }
  }
  const cornice = [[Y(1.3), 1.06 * k], [Y(1.42), 1.22 * k], [Y(1.62), 1.5 * k], [Y(1.8), 1.5 * k], [Y(2.05), 0.92 * k], [Y(2.3), 0.76 * k]];
  round(out, 'gilt', c, detail === 3 ? cornice : detail === 2 ? [cornice[0], cornice[3], cornice[5]] : [cornice[0], [Y(1.8), 1.4 * k]], n, GOLD, { capTop: false, capBottom: false });
  const bulb = [[Y(2.3), 0.76 * k], [Y(2.55), 1 * k], [Y(2.95), 1.12 * k], [Y(3.35), 1.05 * k], [Y(3.7), 0.8 * k], [Y(3.98), 0.45 * k], [Y(4.35), 0.2 * k], [Y(5), 0.09 * k]];
  round(out, 'gilt', c, detail === 3 ? bulb : detail === 2 ? [0, 2, 4, 5, 7].map((i) => bulb[i]) : [[Y(1.8), 1.4 * k], [Y(2.95), 1.12 * k], [Y(4.35), 0.2 * k], [Y(5), 0.09 * k]], n, GOLD_LIGHT, { capTop: false });
  if (detail > 1) {
    const b = Y(5.05), r = 0.27 * k + 0.02;
    round(out, 'gilt', c, detail === 3 ? [[b - r, 0.05], [b - r * 0.6, r * 0.8], [b, r], [b + r * 0.6, r * 0.8], [b + r, 0.05]] : [[b - r, 0.05], [b, r], [b + r, 0.05]], pick(detail, 4, 4, 5, 8), GOLD, { capTop: false });
  }
  cross(out, F, Y(5), Y(5) + 2.65 * k, detail);
}

const TOWER_DOME = [[20.35, 5.05], [20.6, 4.75], [21, 4.2], [21.5, 3.78], [22.1, 3.52], [22.8, 3.55], [23.5, 3.62], [24.2, 3.5], [24.8, 3.2], [25.4, 2.72], [25.9, 2.24], [26.4, 1.8], [26.9, 1.45], [27.4, 1.25]];
/** One of the six large octagonal towers; `rich` ones have moulded panels and wider windows. */
function largeTower(out, x, z, k, rich, box, detail) {
  const c = [x, z],
    R = 4.42 * k;
  prism(out, 'plaster', c, 8, [[13, R], [19.75, R]], WALL, { capTop: false, capBottom: detail === 1 });
  if (box && detail > 0) {
    const b = R + 0.15;
    const ring = rect(x - b, z - b, x + b, z + b);
    extrude(out, 'plaster', ring, 13, box, WALL, { topSlot: 'metal', topColor: GREEN });
    // Little hips in the box's corners, up against the octagon.
    const o = b + 0.3, t = R * Math.tan(Math.PI / 8);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
      const p = [x + sx * o, box, z + sz * o], q = [x + sx * t, box + 0.75, z + sz * R], r = [x + sx * R, box + 0.75, z + sz * t];
      const a = [x + sx * t, box, z + sz * o], d = [x + sx * o, box, z + sz * t];
      const add = (u, v, w) => (sx * sz > 0 ? tri(out, 'metal', u, v, w, GREEN) : tri(out, 'metal', u, w, v, GREEN));
      add(a, p, q);
      add(p, r, q);
      add(p, d, r);
    }
    for (let i = 0; i < 4; i++) {
      const F = radial(c, R, (i * TAU) / 4);
      const w = R * Math.tan(Math.PI / 8);
      quad4(out, 'metal', F.P(-w, box, 0.45), F.P(w, box, 0.45), F.P(w, box + 0.3, 0), F.P(-w, box + 0.3, 0), GREEN_DARK);
      if (detail > 1) bump(out, 'metal', F, -b - 0.3, b + 0.3, box - 0.14, box, -0.1, 0.45, GREEN_DARK, { under: true, top: false });
    }
  }
  if (detail > 1) prism(out, 'relief', c, 8, [[19.2, R + 0.02], [19.3, R + 0.14], [19.6, R + 0.14], [19.72, R + 0.3], [20, R + 0.42], detail > 2 ? [20.2, R + 0.5] : [20.35, 5.05 * k]].filter((_, i) => detail > 2 || ![1, 2, 3].includes(i)), WHITE, { capTop: false });
  else prism(out, 'relief', c, 8, [[19.7, R], [20.35, 5.05 * k]], SHADE, { capTop: false });
  const rows = TOWER_DOME.map(([y, r]) => [y, r * k]);
  if (detail > 2) prism(out, 'metal', c, 8, [[20.18, R + 0.45], [20.18, 5.05 * k], [20.35, 5.05 * k]], GREEN_DARK, { capTop: false });
  shell(out, 'metal', c, 8, reach(rows, detail), [GREEN, GREEN_LIGHT], detail);
  lantern(out, c, 27.4, k, detail, { up: 0.96 });
  const half = rich ? 0.62 : 0.5;
  for (let i = 0; i < 8; i++) {
    const F = radial(c, R, (i / 8) * TAU);
    if (detail < 1) continue;
    const low = rich ? 15.95 : 15.5, spring = rich ? 18.35 : 17.95;
    if (detail < 3) {
      pane(out, 'glass', F, 0, low, half, spring, detail === 1 ? 0.13 : 0.06, pick(detail, 0, 1, 4), PANE);
      if (detail === 2) band(out, 'relief', F, 0, spring, head(half, half, 4), head(half + 0.2, half + 0.2, 4), 0, 0.12, WHITE, { soffit: false, rim: false });
      if (detail === 2 && rich) for (const s of [-1, 1]) bump(out, 'relief', F, s * 1.6 - 0.18, s * 1.6 + 0.18, 15.5, 19.2, 0, 0.14, WHITE, { top: false });
      continue;
    }
    pane(out, 'glass', F, 0, low, half, spring, 0.05, 8, PANE);
    for (let j = 1; j < 6; j++) flat(out, 'relief', F, -half, half, low + j * 0.47 - 0.03, low + j * 0.47 + 0.03, 0.1, BAR);
    for (const u of [-half * 0.36, half * 0.36]) flat(out, 'relief', F, u - 0.03, u + 0.03, low, spring + half * 0.85, 0.1, BAR);
    band(out, 'relief', F, 0, spring, head(half, half, 8), head(half + 0.16, half + 0.16, 8), 0, 0.16, WHITE);
    for (const s of [-1, 1]) bump(out, 'relief', F, s * (half + 0.08) - 0.08, s * (half + 0.08) + 0.08, low, spring, 0, 0.16, WHITE, { top: false });
    bump(out, 'metal', F, -half - 0.3, half + 0.3, low - 0.12, low, 0, 0.24, TRIM_GREEN, { under: true });
    if (rich) {
      for (const s of [-1, 1]) {
        bump(out, 'relief', F, s * 1.55 - 0.26, s * 1.55 + 0.26, 15.2, 19.2, 0, 0.16, WHITE, { top: false });
        bump(out, 'relief', F, s * 0.98 - 0.06, s * 0.98 + 0.06, 15.5, 19, 0, 0.1, SHADE, { top: false });
      }
      bump(out, 'relief', F, -1.04, 1.04, 15.4, 15.56, 0, 0.12, SHADE, { under: true });
      bump(out, 'relief', F, -1.04, 1.04, 18.98, 19.1, 0, 0.12, SHADE, { under: true });
    }
  }
}

const MAIN_DOME = [[27.1, 5.15], [27.35, 4.95], [27.9, 4.45], [28.5, 4.05], [29.1, 3.82], [29.7, 3.72], [30.3, 3.8], [30.9, 3.84], [31.5, 3.72], [32.1, 3.36], [32.7, 2.84], [33.3, 2.32], [33.9, 1.92], [34.6, 1.66], [35.45, 1.5]];
/** The gilded main dome on its white drum of twelve bays. */
function mainDome(out, detail) {
  const c = [0, 0],
    R = 4.55;
  const n = pick(detail, 6, 8, 12, 12);
  const N = 12;
  // The square foot in the crossing and its low green skirts.
  if (detail > 0) {
    extrude(out, 'plaster', rect(-5.3, -5.3, 5.3, 5.3), 12, 18.42, WALL, { top: false });
    for (let i = 0; i < 4; i++) {
      const F = radial(c, 5.3, (i * TAU) / 4);
      quad4(out, 'metal', F.P(-5.6, 18.2, 0.3), F.P(5.6, 18.2, 0.3), F.P(3.2, 19.7, -2.1), F.P(-3.2, 19.7, -2.1), GREEN);
    }
  }
  prism(out, 'plaster', c, n, [[18, R], [26.2, R]], WALL, { capTop: false, capBottom: detail < 3 });
  if (detail > 1) prism(out, 'relief', c, N, [[25.95, R], [26.05, R + 0.1], [26.35, R + 0.1], [26.5, R + 0.25], [26.75, R + 0.42], [26.95, R + 0.5]].filter((_, i) => detail > 2 || ![1, 3].includes(i)), WHITE, { capTop: false });
  else prism(out, 'relief', c, n, [[26.2, R], [27.1, 5.15]], SHADE, { capTop: false });
  if (detail > 1) prism(out, 'gilt', c, N, [[26.93, R + 0.45], [26.93, 5.15], [27.1, 5.15]], GOLD_DARK, { capTop: false });
  shell(out, 'gilt', c, n, reach(MAIN_DOME, detail), [GOLD, GOLD_LIGHT], detail);
  lantern(out, c, 35.5, 1.42, detail, { posts: 12, up: 1.32, foot: 1.72 });
  if (detail < 1) return;
  for (let i = 0; i < N; i++) {
    const F = radial(c, R, (i / N) * TAU);
    const w = R * Math.tan(Math.PI / N);
    if (detail === 1) {
      if (i % 2 === 0) continue;
      const f = radial(c, R + 0.08, ((i >> 1) / 8) * TAU);
      if (i < 16) flat(out, 'glass', f, -0.6, 0.6, 19.9, 24, 0.1, PANE);
      continue;
    }
    const low = 20, spring = 23.35, half = 0.56;
    pane(out, 'glass', F, 0, low, half, spring, 0.06, pick(detail, 0, 0, 4, 8), PANE);
    // A half column on every angle.
    const G = radial(c, R / Math.cos(Math.PI / N), ((i + 0.5) / N) * TAU);
    bump(out, 'relief', G, -0.26, 0.26, 18.4, 24.1, -0.25, 0.14, WHITE, { top: false });
    if (detail < 3) continue;
    for (let j = 1; j < 9; j++) flat(out, 'relief', F, -half, half, low + j * 0.42 - 0.025, low + j * 0.42 + 0.025, 0.1, BAR);
    for (const u of [-half * 0.36, half * 0.36]) flat(out, 'relief', F, u - 0.025, u + 0.025, low, spring + half * 0.85, 0.1, BAR);
    band(out, 'relief', F, 0, spring, head(half, half, 8), head(half + 0.2, half + 0.2, 8), 0, 0.18, WHITE);
    for (const s of [-1, 1]) bump(out, 'relief', F, s * (half + 0.1) - 0.1, s * (half + 0.1) + 0.1, low, spring, 0, 0.14, WHITE, { top: false });
    bump(out, 'relief', G, -0.36, 0.36, 24.1, 24.45, -0.25, 0.26, WHITE, { under: true, topSlot: 'metal', topColor: TRIM_GREEN });
    // Stucco: a cartouche of leaves over every other window, and the small arcaded frieze.
    if (i % 2 === 0) {
      for (const [u, v, r] of [[0, 25.15, 0.4], [-0.55, 25.35, 0.24], [0.55, 25.35, 0.24], [-0.42, 24.75, 0.22], [0.42, 24.75, 0.22], [0, 25.7, 0.2]])
        curl(out, 'relief', F, u, v, r * 0.45, r, 6, 0, 0.1, SHADE);
    }
    for (let j = -3; j <= 3; j++) bump(out, 'relief', F, (j * w) / 3.6 - 0.07, (j * w) / 3.6 + 0.07, 25.75, 25.96, 0, 0.08, SHADE, { under: true, top: false });
  }
}

/** The four inner domes: tall arched windows, a green cap and a gilded tent lantern with a star. */
function smallDome(out, x, z, k, low, detail) {
  const c = [x, z],
    R = 2.72 * k,
    e = R + 0.5;
  prism(out, 'plaster', c, pick(detail, 6, 6, 8, 8), [[detail ? 10.5 : 12, R], [16.8, R]], WALL, { capTop: false });
  if (detail > 1) prism(out, 'relief', c, 8, detail > 2 ? [[16.35, R], [16.5, R + 0.14], [16.75, R + 0.2], [16.95, R + 0.36]] : [[16.4, R], [17.08, e]], WHITE, { capTop: false });
  else prism(out, 'relief', c, 6, [[16.7, R], [17.1, R + 0.5]], SHADE, { capTop: false });
  if (detail > 2) prism(out, 'metal', c, 8, [[16.93, R + 0.3], [16.93, e], [17.08, e]], GREEN_DARK, { capTop: false });
  const cap = [[17.08, e], [17.4, e - 0.22], [17.9, e - 0.3], [18.5, e - 0.42], [19.1, e - 0.72], [19.7, e - 1.2], [20.2, e - 1.75], [20.6, e - 2.35 * k], [20.85, 0.78 * k]];
  shell(out, 'metal', c, pick(detail, 6, 6, 8, 8), reach(cap, detail), [GREEN, GREEN_LIGHT], detail);
  const n = pick(detail, 4, 4, 6, 8);
  round(out, 'gilt', c, [[20.83, (0.96 * k) / Math.cos(Math.PI / n)], [20.92, 0.72 * k], [22.1, 0.68 * k]], n, detail > 2 ? CORE : GOLD_DARK, { capTop: false });
  if (detail === 3) {
    round(out, 'gilt', c, [[20.7, 0.95 * k], [21, 0.95 * k], [21.1, 0.7 * k]], 8, GOLD_LIGHT, { capTop: false });
    for (let i = 0; i < 8; i++) bump(out, 'gilt', radial(c, 0.7 * k, ((i + 0.5) / 8) * TAU), -0.09, 0.09, 21, 22.15, -0.05, 0.12, GOLD_LIGHT, { top: false });
  }
  const tent = [[22, 0.72 * k], [22.15, 1.22 * k], [22.3, 1.22 * k], [22.7, 0.78 * k], [23.3, 0.5 * k], [24.2, 0.28 * k], [25.2, 0.14 * k], [26.3, 0.07]];
  round(out, 'gilt', c, detail === 3 ? tent : [tent[0], tent[2], tent[4], tent[7]], n, GOLD, { capTop: false });
  if (detail > 1) {
    round(out, 'gilt', c, [[26.2, 0.05], [26.45, 0.26], [26.7, 0.05]], 6, GOLD_LIGHT, { capTop: false });
    const F = facade(c, [0, 1]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      const p = (r, t, d) => F.P(r * Math.cos(a + t), 27.35 + r * Math.sin(a + t), d);
      for (const s of [1, -1]) quad4(out, 'gilt', ...(s > 0 ? [p(0.42, 0, 0.02), p(0.1, 1.57, 0.02), p(0.42, 3.1416, 0.02), p(0.1, 4.71, 0.02)] : [p(0.42, 0, -0.02), p(0.1, 4.71, -0.02), p(0.42, 3.1416, -0.02), p(0.1, 1.57, -0.02)]), GOLD_LIGHT);
    }
    round(out, 'gilt', c, [[26.6, 0.07], [27.3, 0.06]], 4, GOLD, { capTop: false });
  } else round(out, 'gilt', c, [[26.2, 0.1], [27.6, 0.08]], 3, GOLD, { capTop: false });
  for (let i = 0; i < 8; i++) {
    if (detail < 1 || (detail === 1 && i % 2 === 0)) continue;
    const F = detail === 1 ? radial(c, R, ((i - 1) / 2 / 3) * TAU) : radial(c, R, (i / 8) * TAU);
    if (detail === 1 && i > 5) continue;
    const half = 0.4 * k, spring = 15.4;
    pane(out, 'glass', F, 0, low, half, spring, detail === 1 ? 0.13 : 0.06, pick(detail, 0, 1, 4, 6), PANE);
    if (detail < 3) continue;
    for (let y = low + 0.45; y < spring + 0.2; y += 0.45) flat(out, 'relief', F, -half, half, y - 0.025, y + 0.025, 0.1, BAR);
    flat(out, 'relief', F, -0.025, 0.025, low, spring + half * 0.9, 0.1, BAR);
    band(out, 'relief', F, 0, spring, head(half, half, 6), head(half + 0.16, half + 0.16, 6), 0, 0.14, WHITE);
    for (const s of [-1, 1]) bump(out, 'relief', F, s * (half + 0.08) - 0.08, s * (half + 0.08) + 0.08, low, spring, 0, 0.14, WHITE, { top: false });
    const G = radial(c, R / Math.cos(Math.PI / 8), ((i + 0.5) / 8) * TAU);
    bump(out, 'relief', G, -0.14, 0.14, low - 0.3, 15.7, -0.12, 0.14, WHITE, { topSlot: 'metal', topColor: TRIM_GREEN });
  }
}

/** The low domes without lanterns beside the towers. */
function lowDome(out, x, z, detail) {
  if (detail < 1) return;
  const c = [x, z], R = 1.9, n = detail === 1 ? 6 : 8;
  prism(out, 'plaster', c, n, [[11, R], [14.6, R]], WALL, { capTop: false });
  if (detail > 1) prism(out, 'relief', c, 8, [[14.3, R], [14.6, R + 0.3]], WHITE, { capTop: false });
  const e = R + 0.34;
  if (detail === 1) prism(out, 'relief', c, n, [[14.5, R], [14.6, e]], WHITE, { capTop: false });
  const cap = [[14.6, e], [15.1, e - 0.12], [15.6, e - 0.35], [16.05, e - 0.75], [16.4, e - 1.3], [16.65, 0.06]];
  shell(out, 'metal', c, n, detail < 3 ? [cap[0], cap[2], cap[5]] : cap, [GREEN, GREEN_LIGHT], detail);
  if (detail < 2) return;
  for (let i = 0; i < 8; i += 2) {
    const F = radial(c, R, (i / 8) * TAU);
    pane(out, 'glass', F, 0, 12.4, 0.36, 13.5, 0.06, pick(detail, 0, 0, 4, 6), PANE);
    if (detail === 3) band(out, 'relief', F, 0, 13.5, head(0.36, 0.36, 6), head(0.52, 0.52, 6), 0, 0.12, WHITE, { soffit: false });
  }
}

// ------------------------------------------------------------------------------------- the church

const EAVE = 13.6;
const X0 = -24.3, X1 = 12.9, ZS = 29.5, ZN = -28.6;
const FS = facade([0, ZS], [1, 0]);
const FN = facade([0, ZN], [-1, 0]);
const FE = facade([X1, 0], [0, -1]);
const FW = facade([X0, 0], [0, 1]);

/** An upper window: baluster frame, sill and an ogee hood edged in green. */
function upperWindow(out, F, u, detail) {
  const low = 8.7, half = 0.52, spring = 10.45;
  pane(out, 'glass', F, u, low, half + (detail === 1 ? 0.1 : 0), spring, detail === 1 ? 0.13 : 0.06, pick(detail, 0, 1, 4, 8), PANE);
  if (detail < 2) return;
  const n = pick(detail, 0, 0, 4, 10);
  const inner = head(0.86, 0.86, n), hood = head(1.02, 0.95, n, 0.42);
  if (detail === 2) {
    band(out, 'metal', F, u, 11.7, inner, hood, 0, 0.2, TRIM_GREEN, { soffit: false });
    field(out, 'relief', F, u, 11.7, inner, 0.12, SHADE);
    bump(out, 'relief', F, u - 1.02, u + 1.02, 8.3, 8.55, 0, 0.24, WHITE, { topSlot: 'metal', topColor: TRIM_GREEN });
    for (const s of [-1, 1]) flat(out, 'relief', F, u + s * 0.8 - 0.16, u + s * 0.8 + 0.16, 8.5, 11.7, 0.14, SHADE);
    return;
  }
  band(out, 'relief', F, u, 11.7, inner.map(([x, h]) => [x * 0.55, h * 0.55]), inner, 0, 0.12, WHITE, { rim: false });
  band(out, 'metal', F, u, 11.7, inner, hood, 0, 0.24, TRIM_GREEN);
  bump(out, 'relief', F, u - 1.08, u + 1.08, 11.42, 11.7, 0, 0.24, WHITE, { under: true });
  bump(out, 'relief', F, u - 1.02, u + 1.02, 8.3, 8.5, 0, 0.24, WHITE, { under: true, topSlot: 'metal', topColor: TRIM_GREEN });
  for (const s of [-1, 1]) {
    bump(out, 'relief', F, u + s * 0.82 - 0.13, u + s * 0.82 + 0.13, 8.5, 11.42, 0, 0.14, WHITE, { top: false });
    if (detail === 3) {
      for (let j = 0; j < 4; j++) bump(out, 'relief', F, u + s * 0.82 - 0.2, u + s * 0.82 + 0.2, 8.7 + j * 0.68, 8.98 + j * 0.68, 0, 0.21, WHITE, { under: true });
      bump(out, 'relief', F, u + s * 0.6 - 0.05, u + s * 0.6 + 0.05, low, 11.1, 0, 0.1, SHADE, { top: false });
    }
  }
  if (detail < 3) return;
  bars(out, F, u, low, half, spring, 4);
  band(out, 'relief', F, u, spring, head(half, half, 8), head(half + 0.1, half + 0.1, 8), 0, 0.12, BAR, { soffit: false });
}
function bars(out, F, u, low, half, spring, rows, d = 0.1) {
  const h = spring - low;
  for (let j = 1; j <= rows; j++) flat(out, 'relief', F, u - half, u + half, low + (j * h) / rows - 0.03, low + (j * h) / rows + 0.03, d, BAR);
  flat(out, 'relief', F, u - 0.035, u + 0.035, low, spring + half * 0.94, d, BAR);
}
function lowerWindow(out, F, u, half, low, spring, detail) {
  pane(out, 'glass', F, u, low, half + (detail === 1 ? 0.1 : 0), spring, detail === 1 ? 0.13 : 0.06, pick(detail, 0, 1, 4, 8), PANE);
  if (detail < 2) return;
  const n = pick(detail, 0, 0, 4, 8);
  band(out, 'relief', F, u, spring, head(half, half, n), head(half + 0.13, half + 0.13, n), 0, 0.13, BAR, { soffit: detail > 2 });
  if (detail < 3) return;
  bars(out, F, u, low, half, spring, Math.max(2, Math.round((spring - low) / 0.6)));
  bump(out, 'metal', F, u - half - 0.2, u + half + 0.2, low - 0.12, low, 0, 0.2, TRIM_GREEN, { under: true });
  // The shallow blind arch the window stands in.
  band(out, 'relief', F, u, spring + 0.3, head(half + 0.42, half + 0.42, 8), head(half + 0.56, half + 0.56, 8), 0, 0.1, WHITE, { soffit: true });
}
/** Two half columns on a pedestal, under a bracketed piece of entablature. */
function columns(out, F, u, detail) {
  if (detail < 2) return;
  if (detail === 2) {
    bump(out, 'relief', F, u - 0.6, u + 0.6, 7.35, 12.9, 0, 0.2, WHITE, { top: false });
    return;
  }
  bump(out, 'relief', F, u - 0.62, u + 0.62, 7.35, 8.2, 0, 0.18, WHITE);
  bump(out, 'relief', F, u - 0.72, u + 0.72, 8.2, 8.45, 0, 0.3, WHITE, { under: true });
  for (const s of [-1, 1]) {
    const w = 0.24, c = u + s * 0.33;
    const half = [[-w, 0.02], [-w * 0.7, w * 0.9], [w * 0.7, w * 0.9], [w, 0.02]];
    for (let i = 0; i < 3; i++) quad4(out, 'relief', F.P(c + half[i][0], 8.45, half[i][1]), F.P(c + half[i + 1][0], 8.45, half[i + 1][1]), F.P(c + half[i + 1][0], 12, half[i + 1][1]), F.P(c + half[i][0], 12, half[i][1]), WHITE);
    bump(out, 'relief', F, c - 0.29, c + 0.29, 12, 12.25, 0, 0.3, WHITE, { under: true });
  }
  bump(out, 'relief', F, u - 0.66, u + 0.66, 12.25, 13, 0, 0.24, WHITE, { under: true, top: false });
  bump(out, 'relief', F, u - 0.6, u + 0.6, 1.1, 7.05, 0, 0.14, WHITE, { top: false });
}
/** A stepped buttress with a lean-to roof running up to the wall's eave. */
function buttress(out, F, a, b, reachOut, detail, top = 12.8) {
  const D = reachOut;
  if (detail < 2) {
    const y = 9.5;
    fbox(out, 'plaster', F, a, b, detail ? -1.2 : 0, y, -0.2, D, WALL);
    shed(out, F, a, b, y, top, D, 0);
    return;
  }
  bump(out, 'relief', F, a - 0.14, b + 0.14, -1.2, 1.05, -0.2, D + 0.14, PLINTH);
  bump(out, 'plaster', F, a, b, 1, 3.15, -0.2, D, WALL);
  bump(out, 'metal', F, a - 0.14, b + 0.14, 3.1, 3.3, -0.2, D + 0.14, TRIM_GREEN, { under: true });
  bump(out, 'plaster', F, a + 0.12, b - 0.12, 3.25, 7.05, -0.2, D - 0.18, WALL);
  bump(out, 'relief', F, a - 0.02, b + 0.02, 6.9, 7.2, -0.2, D, WHITE, { under: true, topSlot: 'metal', topColor: TRIM_GREEN });
  bump(out, 'plaster', F, a + 0.2, b - 0.2, 7.15, 9.62, -0.2, D - 0.4, WALL);
  shed(out, F, a, b, 9.4, top, D, 0.35);
}
function shed(out, F, a, b, y, Y, D, over) {
  if (!over) {
    // A plain closed wedge on the pier.
    quad4(out, 'metal', F.P(a, y, D), F.P(b, y, D), F.P(b, Y, -0.05), F.P(a, Y, -0.05), GREEN);
    tri(out, 'plaster', F.P(a, y, -0.05), F.P(a, y, D), F.P(a, Y, -0.05), WALL);
    tri(out, 'plaster', F.P(b, y, D), F.P(b, y, -0.05), F.P(b, Y, -0.05), WALL);
    return;
  }
  const e = 0.14 + over * 0.3;
  const low = y - 0.05, d = D + (over ? 0.02 : 0);
  // Cheeks under the slope, then the roof itself with its thickness.
  const ck = over ? 0.2 : 0;
  tri(out, 'plaster', F.P(a + ck, y, -0.2), F.P(a + ck, y, d - 0.3), F.P(a + ck, Y, -0.2), WALL);
  tri(out, 'plaster', F.P(b - ck, y, d - 0.3), F.P(b - ck, y, -0.2), F.P(b - ck, Y, -0.2), WALL);
  const q = (u, t, up) => F.P(u, low + (Y - low) * t + up, d + 0.12 - (d + 0.12) * t);
  quad4(out, 'metal', q(a - e, 0, 0.14), q(b + e, 0, 0.14), q(b + e, 1, 0.14), q(a - e, 1, 0.14), GREEN);
  if (!over) return;
  quad4(out, 'metal', q(b + e, 0, 0), q(a - e, 0, 0), q(a - e, 1, 0), q(b + e, 1, 0), GREEN_DARK);
  quad4(out, 'metal', q(a - e, 0, 0), q(b + e, 0, 0), q(b + e, 0, 0.14), q(a - e, 0, 0.14), GREEN_DARK);
  quad4(out, 'metal', q(a - e, 1, 0), q(a - e, 0, 0), q(a - e, 0, 0.14), q(a - e, 1, 0.14), GREEN_DARK);
  quad4(out, 'metal', q(b + e, 0, 0), q(b + e, 1, 0), q(b + e, 1, 0.14), q(b + e, 0, 0.14), GREEN_DARK);
  const n = Math.max(3, Math.round((b - a) / 0.6));
  for (let i = 1; i < n; i++) {
    const u = a + ((b - a) * i) / n;
    quad4(out, 'metal', q(u - 0.035, 0.01, 0.19), q(u + 0.035, 0.01, 0.19), q(u + 0.035, 0.99, 0.19), q(u - 0.035, 0.99, 0.19), GREEN_DARK);
  }
}
/** A Baroque gable on a wing's end: volutes, cartouche, small pediment, gilded sun and a corner turret. */
function pediment(out, F, u, side, detail) {
  const y = EAVE + 0.1;
  const w = 1.9;
  if (detail < 1) return;
  // The roof behind it.
  const deep = 6.5;
  const g = (s, h, d) => F.P(u + s, h, d);
  quad4(out, 'metal', g(w + 0.25, 16, 0.12), g(w + 0.25, 16, -deep), g(0, 17.25, -deep), g(0, 17.25, 0.12), GREEN);
  quad4(out, 'metal', g(-w - 0.25, 16, -deep), g(-w - 0.25, 16, 0.12), g(0, 17.25, 0.12), g(0, 17.25, -deep), GREEN);
  const block = [[-w, y - 0.4], [w, y - 0.4], [w, 16.05], [0, 17.1], [-w, 16.05]];
  fan(out, 'plaster', block.map(([s, h]) => g(s, h, -0.1)), WHITE);
  fan(out, 'plaster', block.toReversed().map(([s, h]) => g(s, h, -deep)), WALL);
  quad4(out, 'plaster', g(-w, y - 0.4, -deep), g(-w, y - 0.4, -0.1), g(-w, 16.05, -0.1), g(-w, 16.05, -deep), WALL);
  quad4(out, 'plaster', g(w, y - 0.4, -0.1), g(w, y - 0.4, -deep), g(w, 16.05, -deep), g(w, 16.05, -0.1), WALL);
  if (detail < 2) return;
  bump(out, 'relief', F, u - w - 0.2, u + w + 0.2, 15.75, 15.98, -0.1, 0.22, WHITE, { under: true });
  // Volutes stepping down to the eave.
  for (const s of [-1, 1]) {
    const curve = [[w, 15.6], [w + 0.35, 15.1], [w + 0.45, 14.6], [w + 0.9, 14.1], [w + 1.15, y]];
    for (let i = 0; i + 1 < curve.length; i++) {
      const [a, h] = curve[i], [b, k] = curve[i + 1];
      const p = [g(s * w, y, -0.12), g(s * b, k, -0.12), g(s * a, h, -0.12)];
      tri(out, 'relief', ...(s > 0 ? p : [p[0], p[2], p[1]]), WHITE);
      const r = [g(s * a, h, -0.12), g(s * b, k, -0.12), g(s * b, k, -0.6), g(s * a, h, -0.6)];
      quad4(out, 'relief', ...(s > 0 ? r : [r[3], r[2], r[1], r[0]]), SHADE);
    }
  }
  const c = facade(F.P(u, 0, -0.1).filter((_, i) => i !== 1), F.along);
  if (detail === 3) {
    for (const [a, b] of [[-1.55, -1.3], [1.3, 1.55]]) bump(out, 'relief', c, a, b, y, 15.75, 0, 0.16, WHITE, { top: false });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + TAU / 8;
      ringBand(out, 'relief', c, 0.38 * Math.cos(a), 14.75 + 0.38 * Math.sin(a), 0.32, 0.5, 8, 0, 0.12, SHADE);
    }
    for (const [a, b] of [[-0.95, 15.35], [0.95, 15.35], [-0.95, 14.1], [0.95, 14.1]]) curl(out, 'relief', c, a, b, 0.08, 0.2, 5, 0, 0.09, SHADE);
    curl(out, 'relief', c, 0, 16.42, 0.08, 0.3, 8, 0, 0.09, SHADE);
  } else ringBand(out, 'relief', c, 0, 14.75, 0.5, 0.85, 6, 0, 0.12, SHADE);
  // The gilded sun on its stem.
  const n = pick(detail, 0, 0, 6, 12);
  const at = g(0, 0, -0.1);
  round(out, 'gilt', [at[0], at[2]], [[17, 0.06], [17.8, 0.05]], 4, GOLD, { capTop: false });
  for (const s of [1, -1]) {
    const S = s > 0 ? c : facade([at[0], at[2]], F.along.map((v) => -v));
    disc(out, 'gilt', S, 0, 18.2, 0.27, 8, 0.05, GOLD_LIGHT);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, t = 0.2;
      tri(out, 'gilt', S.P(0.25 * Math.cos(a - t), 18.2 + 0.25 * Math.sin(a - t), 0.03), S.P(0.25 * Math.cos(a + t), 18.2 + 0.25 * Math.sin(a + t), 0.03), S.P(0.58 * Math.cos(a), 18.2 + 0.58 * Math.sin(a), 0.03), GOLD);
    }
  }
  // The corner turret with its own green cap.
  const q = g(side * 3.4, 0, -0.75);
  const T = [q[0], q[2]];
  prism(out, 'plaster', T, 4, [[13.4, 0.55], [15.05, 0.55]], WHITE, { capTop: false });
  prism(out, 'relief', T, 4, [[15, 0.5], [15.08, 0.72], [15.2, 0.72]], WHITE, { capTop: false });
  prism(out, 'metal', T, 4, [[15.18, 0.8], [15.65, 0.35], [16.05, 0.05]], GREEN, { capTop: false, capBottom: true });
  if (detail === 3) {
    round(out, 'gilt', T, [[16, 0.04], [16.25, 0.13], [16.5, 0.04], [16.7, 0.16], [16.9, 0.03]], 6, GOLD_LIGHT, { capTop: false });
    for (let i = 0; i < 4; i++) pane(out, 'relief', radial(T, 0.55, (i * TAU) / 4), 0, 13.9, 0.24, 14.5, 0.06, 4, SHADE);
  }
}

function walls(out, detail) {
  const south = rect(X0, 9.6, X1, ZS),
    north = rect(X0, ZN, X1, -8.9);
  const low = -1.2;
  for (const ring of [south, north]) {
    extrude(out, 'plaster', ring, low, EAVE, WALL, { top: false });
    if (detail > 1) {
      course(out, 'relief', ring, low, 1.05, 0.14, PLINTH, { under: false });
      course(out, 'relief', ring, 7.02, 7.3, 0.16, WHITE, { topSlot: 'metal', topColor: TRIM_GREEN });
      course(out, 'relief', ring, 12.95, 13.45, 0.26, WHITE);
      course(out, 'metal', ring, 13.42, 13.62, 0.55, GREEN_DARK);
      if (detail === 3) course(out, 'relief', ring, 12.7, 12.95, 0.12, WHITE);
    }
  }
  // The middle, lower and behind the west gallery.
  extrude(out, 'plaster', rect(-15.2, -9.2, 12.7, 9.9), low, 12.8, WALL, { topSlot: 'metal', topColor: GREEN });
  const o = detail > 1 ? 0.55 : 0;
  hip(out, 'metal', X0 - o, 9.6 - o, X1 + o, ZS + o, 13.6, 16.7, 9, 9, GREEN);
  hip(out, 'metal', X0 - o, ZN - o, X1 + o, -8.9 + o, 13.6, 16.7, 9, 9, GREEN);
}

/** The barrel roofs of the cross, with the white gable arches at their ends. */
function vaults(out, detail) {
  const n = pick(detail, 3, 4, 8, 12);
  const run = (half, rise, y, F, d0, d1, color) => {
    const h = head(half, rise, n);
    for (let i = 0; i < n; i++) quad4(out, 'metal', F.P(h[i][0], y + h[i][1], d1), F.P(h[i + 1][0], y + h[i + 1][1], d1), F.P(h[i + 1][0], y + h[i + 1][1], d0), F.P(h[i][0], y + h[i][1], d0), color);
  };
  const west = facade([0, 0], [0, 1]), east = facade([0, 0], [0, -1]), so = facade([0, 0], [1, 0]), no = facade([0, 0], [-1, 0]);
  run(5.05, 4, 13.6, west, 3, 14.9, GREEN);
  run(5.05, 4, 13.6, east, 3, 12.8, GREEN);
  for (const F of [so, no]) {
    run(4.4, 3.6, 13.7, F, 3, 17, GREEN);
    field(out, 'metal', F, 0, 13.7, head(4.4, 3.6, n), 17, GREEN_DARK);
  }
}

/** The west front between the wings: gable with its great window, terraces and the five-arched gallery. */
function westFront(out, detail) {
  const G = facade([-15.2, 0], [0, 1]);
  const n = pick(detail, 0, 4, 10, 20);
  // Gable wall standing 0.5 m before the terraces.
  const arc = head(5.4, 4.3, n);
  const d = 0.5;
  field(out, 'plaster', G, 0, 13.6, [[-5.4, -13], ...arc, [5.4, -13]], d, WALL);
  for (const s of [-1, 1]) {
    const q = [G.P(s * 5.4, 0.6, -0.4), G.P(s * 5.4, 0.6, d), G.P(s * 5.4, 13.6, d), G.P(s * 5.4, 13.6, -0.4)];
    quad4(out, 'plaster', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), WALL);
  }
  band(out, 'relief', G, 0, 13.6, head(4.6, 3.55, n), arc.map(([x, h]) => [x * 1.04, h * 1.04]), -0.6, d + 0.35, WHITE, { rimSlot: 'metal', rimColor: GREEN_DARK });
  // The barrel's end seen from behind.
  field(out, 'plaster', facade([-14.8, 0], [0, -1]), 0, 13.6, [[-5.4, -1], ...arc, [5.4, -1]], 0, WALL);
  if (detail < 2) {
    pane(out, 'glass', G, 0, 10, 2.05, 12.85, d + 0.13, 4, PANE);
  } else {
    bump(out, 'relief', G, -5.75, -4.35, 13.3, 13.65, 0, d + 0.45, WHITE, { under: true });
    bump(out, 'relief', G, 4.35, 5.75, 13.3, 13.65, 0, d + 0.45, WHITE, { under: true });
    for (const s of [-1, 1]) bump(out, 'relief', G, s * 5 - 0.5, s * 5 + 0.5, 8, 13.3, d, d + 0.14, WHITE, { top: false });
    // The mosaic band, an inner archivolt, and the window.
    const k = Math.floor(n * 0.17);
    const a = head(3.15, 2.75, n).slice(k, n + 1 - k), b = head(4.2, 3.4, n).slice(k, n + 1 - k);
    band(out, 'relief', G, 0, 13.6, a.map(([x, h]) => [x, h]), b, d, d + 0.08, MOSAIC, { rim: false, soffit: false });
    band(out, 'relief', G, 0, 12.85, head(2.05, 2.05, n), head(2.6, 2.6, n), d, d + 0.16, WHITE);
    for (const s of [-1, 1]) bump(out, 'relief', G, s * 2.32 - 0.27, s * 2.32 + 0.27, 10, 12.85, d, d + 0.16, WHITE, { top: false });
    pane(out, 'glass', G, 0, 10, 2.05, 12.85, d + 0.06, n, PANE);
    for (const u of [-0.72, 0.72]) flat(out, 'relief', G, u - 0.07, u + 0.07, 10, 14.7, d + 0.13, BAR);
    for (const y of [11.4, 12.85]) flat(out, 'relief', G, -2.05, 2.05, y - 0.07, y + 0.07, d + 0.13, BAR);
    if (detail === 3) {
      for (let j = 0; j < 9; j++) if (j !== 3) flat(out, 'relief', G, -1.95, 1.95, 10.35 + j * 0.45 - 0.02, 10.35 + j * 0.45 + 0.02, d + 0.1, BAR);
      for (const u of [-1.6, -1.15, -0.35, 0, 0.35, 1.15, 1.6]) flat(out, 'relief', G, u - 0.02, u + 0.02, 10, 12.85 + Math.sqrt(2.05 ** 2 - u ** 2) * 0.97, d + 0.1, BAR);
      for (let j = 0; j < 9; j++) {
        // Lettering of the mosaic, as darker strokes.
        const t = Math.PI * (0.24 + (j / 8) * 0.52);
        const p = (r, s) => G.P(-r * 3.68 * Math.cos(t + s), 13.6 + r * 3.08 * Math.sin(t + s), d + 0.13);
        quad4(out, 'relief', p(0.95, -0.03), p(0.95, 0.03), p(1.06, 0.03), p(1.06, -0.03), BRICK_DARK);
      }
    }
    bump(out, 'metal', G, -2.4, 2.4, 9.85, 10, d, d + 0.24, TRIM_GREEN, { under: true });
    const F0 = facade([-15.35, 0], [0, 1]);
    round(out, 'gilt', [-15.35, 0], [[17.8, 0.06], [18.5, 0.05]], 4, GOLD, { capTop: false });
    for (const [S] of [[F0], [facade([-15.35, 0], [0, -1])]]) {
      disc(out, 'gilt', S, 0, 18.95, 0.32, 8, 0.05, GOLD_LIGHT);
      for (let i = 0; i < 12; i++) {
        const t = (i / 12) * TAU;
        tri(out, 'gilt', S.P(0.3 * Math.cos(t - 0.2), 18.95 + 0.3 * Math.sin(t - 0.2), 0.03), S.P(0.3 * Math.cos(t + 0.2), 18.95 + 0.3 * Math.sin(t + 0.2), 0.03), S.P(0.68 * Math.cos(t), 18.95 + 0.68 * Math.sin(t), 0.03), GOLD);
      }
    }
  }
  // Terraces either side: windows, piers and iron railings.
  for (const s of [-1, 1]) {
    lowerWindow(out, G, s * 7.05, 0.62, 8.5, 10.6, detail);
    if (detail < 2) continue;
    bump(out, 'relief', G, s * 9 - 0.42, s * 9 + 0.42, 6, 13.9, -0.4, 0.3, WHITE, { topSlot: 'metal', topColor: TRIM_GREEN });
    bump(out, 'relief', G, Math.min(s * 5.5, s * 8.6), Math.max(s * 5.5, s * 8.6), 12.45, 12.82, 0, 0.3, WHITE, { under: true, topSlot: 'metal', topColor: TRIM_GREEN });
    if (detail === 3) {
      for (const y of [13.05, 13.6]) fbox(out, 'metal', G, Math.min(s * 5.5, s * 8.6), Math.max(s * 5.5, s * 8.6), y, y + 0.09, 0, 0.09, GREEN_DARK, { bottom: true });
      for (let j = 0; j <= 10; j++) fbox(out, 'metal', G, s * (5.6 + j * 0.29) - 0.04, s * (5.6 + j * 0.29) + 0.04, 12.8, 13.6, 0.01, 0.08, GREEN_DARK);
    }
  }
  // The gallery: a lean-to in front with five arches and the dark glazed porch.
  const g0 = -8.9, g1 = 9.7;
  const H = 5.75;
  extrude(out, 'plaster', rect(-24.2, g0, -15, g1), -1.2, H, WALL, { top: false });
  const P = facade([-24.2, 0], [0, 1]);
  const roof = [[-24.75, H + 0.02], [-14.9, 8.15]];
  quad4(out, 'metal', [roof[0][0], roof[0][1], g0 - 0.05], [roof[0][0], roof[0][1], g1 + 0.05], [roof[1][0], roof[1][1], g1 + 0.05], [roof[1][0], roof[1][1], g0 - 0.05], GREEN);
  if (detail < 2) {
    for (const u of [-6, -3, 3, 6]) flat(out, 'glass', P, u - 0.65, u + 0.65, 1.4, 4, 0.13, PANE);
    fbox(out, 'relief', P, -1.75, 1.75, -1.2, 4.9, 0, 1.1, STEEL);
    return;
  }
  quad4(out, 'metal', [-24.75, H - 0.16, g0], [-24.75, H - 0.16, g1], [-24.75, H + 0.02, g1], [-24.75, H + 0.02, g0], GREEN_DARK);
  quad4(out, 'metal', [-24, H - 0.16, g0], [-24, H - 0.16, g1], [-24.75, H - 0.16, g1], [-24.75, H - 0.16, g0], GREEN_DARK);
  bump(out, 'relief', P, g0, g1, 5.15, 5.5, 0, 0.22, WHITE, { under: true });
  bump(out, 'relief', P, g0, g1, -1.2, 0.65, 0, 0.14, PLINTH);
  if (detail === 3)
    for (let i = 1; i < 30; i++) {
      const z = g0 + ((g1 - g0) * i) / 30;
      quad4(out, 'metal', [-24.7, H + 0.08, z - 0.035], [-24.7, H + 0.08, z + 0.035], [-15.3, 8.11, z + 0.035], [-15.3, 8.11, z - 0.035], GREEN_DARK);
    }
  const m = pick(detail, 0, 0, 6, 12);
  for (const u of [-6, -3, 3, 6]) {
    band(out, 'relief', P, u, 3.35, head(1.02, 1.02, m), head(1.28, 1.28, m), 0, 0.24, WHITE);
    if (detail === 3) band(out, 'relief', P, u, 3.45, head(1.42, 1.42, m), head(1.52, 1.52, m), 0, 0.12, WHITE);
    pane(out, 'glass', P, u, 1.5, 0.62, 3.2, 0.06, m, PANE);
    band(out, 'relief', P, u, 3.2, head(0.62, 0.62, m), head(0.76, 0.76, m), 0, 0.14, BAR);
    if (detail === 3) {
      bars(out, P, u, 1.5, 0.62, 3.2, 4);
      bump(out, 'metal', P, u - 0.85, u + 0.85, 1.38, 1.5, 0, 0.2, TRIM_GREEN, { under: true });
      band(out, 'relief', P, u, 0.68, head(0.75, 0.35, 6), head(0.88, 0.46, 6), 0, 0.12, SHADE);
    }
  }
  for (const u of [-7.5, -4.5, 4.5, 7.5]) {
    if (detail === 3) {
      const c = P.P(u, 0, 0.1);
      round(out, 'relief', [c[0], c[2]], [[0.6, 0.34], [0.9, 0.34], [1, 0.25], [2.9, 0.22], [3, 0.3], [3.3, 0.36]], 8, WHITE, { capTop: true });
    } else bump(out, 'relief', P, u - 0.25, u + 0.25, 0.6, 3.35, 0, 0.3, WHITE);
  }
  lowerWindow(out, P, 8.9, 0.42, 1.5, 3, Math.min(detail, 2));
  // The porch: steel frame, fanlight and doors.
  const pd = 1.15;
  const N = m;
  bump(out, 'relief', P, -1.8, 1.8, -1.2, 0.35, 0, pd + 0.1, STEEL);
  for (const s of [-1, 1]) {
    bump(out, 'relief', P, s * 1.62 - 0.16, s * 1.62 + 0.16, 0.35, 3.3, 0, pd, STEEL, { top: false });
  }
  band(out, 'relief', P, 0, 3.3, head(1.46, 1.46, N), head(1.78, 1.78, N), 0, pd, STEEL);
  pane(out, 'glass', P, 0, 0.35, 1.46, 3.3, pd - 0.12, N, PANE);
  bump(out, 'relief', P, -1.46, 1.46, 3.15, 3.4, pd - 0.12, pd, STEEL, { under: true });
  if (detail === 3) {
    for (const u of [-0.75, 0, 0.75]) bump(out, 'relief', P, u - 0.05, u + 0.05, 0.35, 3.15, pd - 0.12, pd - 0.02, STEEL, { top: false });
    bump(out, 'relief', P, -1.46, 1.46, 2.35, 2.45, pd - 0.12, pd - 0.02, STEEL, { under: true });
    bump(out, 'relief', P, -1.46, 1.46, 0.35, 0.95, pd - 0.12, pd - 0.04, STEEL);
    for (let i = 1; i < 8; i++) {
      const t = (i / 8) * Math.PI;
      const p = (r, w) => P.P(r * Math.cos(t) - w * Math.sin(t), 3.4 + r * Math.sin(t) + w * Math.cos(t), pd - 0.05);
      quad4(out, 'relief', p(0.45, -0.025), p(1.4, -0.025), p(1.4, 0.025), p(0.45, 0.025), STEEL);
    }
    band(out, 'relief', P, 0, 3.4, head(0.45, 0.45, 8), head(0.53, 0.53, 8), pd - 0.12, pd - 0.04, STEEL, { soffit: false });
    const c = P.P(0, 0, 0.6);
    cross(out, facade([c[0], c[2]], [0, 1]), 5.05, 6.3, 2);
  }
}

/** Apses and low chapels on the east. */
function eastEnd(out, detail) {
  const M = -0.6;
  // Main apse: five faces of a decagon.
  const c = [12.6, M], R = 4.65;
  const n = pick(detail, 0, 8, 10, 10);
  const top = 12.6;
  // Decagon with a flat towards +X.
  const turn = { rotation: -Math.PI / n, capTop: false };
  const poly = (slot, layers, color, o = {}) => round(out, slot, c, layers.map(([y, r]) => [y, r / Math.cos(Math.PI / n)]), n, color, { ...turn, ...o });
  poly('plaster', [[-1.2, R], [top, R]], WALL);
  poly('metal', [[top - 0.05, R + 0.1], [top - 0.05, R + 0.5], [top + 0.12, R + 0.5]], GREEN_DARK);
  // Half-cone roof up to the gable arch behind it.
  const apex = [c[0] + 0.4, 16.9, c[1]];
  const ringAt = (y, r) => Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / n + (i / n) * TAU;
    return [c[0] + (r / Math.cos(Math.PI / n)) * Math.cos(a), y, c[1] + (r / Math.cos(Math.PI / n)) * Math.sin(a)];
  });
  const rows = pick(detail, null, [[top + 0.12, R + 0.5]], [[top + 0.12, R + 0.5], [14.4, 3.1]], [[top + 0.12, R + 0.5], [13.2, 4.45], [14, 3.7], [15, 2.65], [15.9, 1.5]]);
  const rings = rows.map(([y, r]) => ringAt(y, r));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    for (let k = 0; k + 1 < rings.length; k++) quad4(out, 'metal', rings[k][j], rings[k][i], rings[k + 1][i], rings[k + 1][j], (i + k) % 2 ? GREEN : GREEN_LIGHT);
    tri(out, 'metal', rings.at(-1)[j], rings.at(-1)[i], apex, i % 2 ? GREEN : GREEN_LIGHT);
  }
  // The white arch of the choir vault behind.
  const E = facade([X1, M], [0, -1]);
  const m = pick(detail, 0, 5, 8, 16);
  band(out, 'relief', E, 0, 13.6, head(4.3, 3.6, m), head(5.2, 4.5, m), -0.5, 0.15, WHITE);
  field(out, 'plaster', E, 0, 13.5, head(5.1, 4.4, m), -0.45, WALL);
  // Panels on the main apse: brick left bare in the middle, white above and below.
  if (detail === 1)
    for (const i of [-1, 0, 1]) {
      const F = radial(c, R, Math.PI / 2 + (i * TAU) / n);
      flat(out, 'brick', F, -1.7, 1.7, 3.3, 10.2, 0.13, BRICK);
      flat(out, 'glass', F, -0.6, 0.6, 3.8, 6.5, 0.26, PANE);
    }
  const faces = detail === 1 ? [] : [-2, -1, 0, 1, 2];
  for (const i of faces) {
    const a = Math.PI / 2 + (i * TAU) / n;
    const F = radial(c, R, a);
    const w = R * Math.tan(Math.PI / n);
    const lit = Math.abs(i) < 2;
    flat(out, 'brick', F, -w + 0.02, w - 0.02, 3.3, 9.6, 0.05, BRICK);
    if (i === 0) flat(out, 'brick', F, -1, 1, 9.6, 11.2, 0.05, BRICK);
    pane(out, 'glass', F, 0, 3.7, lit ? 0.62 : 0.42, 6, 0.12, pick(detail, 0, 0, 4, 8), PANE);
    if (detail === 3) {
      bars(out, F, 0, 3.7, lit ? 0.62 : 0.42, 6, 4, 0.17);
      band(out, 'brick', F, 0, 6, head(lit ? 0.62 : 0.42, lit ? 0.62 : 0.42, 8), head(0.9, 0.9, 8), 0.05, 0.16, BRICK_DARK);
      for (const [y, h] of [[8, 0.55], [10.3, 0.5]]) {
        pane(out, y > 9 && i ? 'relief' : 'brick', F, 0, y - 0.6, h, y, 0.11, 6, y > 9 && i ? SHADE : BRICK_DARK);
        band(out, 'relief', F, 0, y, head(h, h, 6), head(h + 0.14, h + 0.14, 6), 0.05, 0.17, y > 9 ? WHITE : BRICK);
      }
      bump(out, 'metal', F, -w - 0.02, w + 0.02, 7.3, 7.42, 0, 0.2, BRICK_DARK, { under: true });
      for (let j = -3; j <= 3; j++) bump(out, 'relief', F, (j * w) / 3.7 - 0.1, (j * w) / 3.7 + 0.1, 11.85, 12.15, 0, 0.1, SHADE, { under: true });
      const G = radial(c, R / Math.cos(Math.PI / n), a + Math.PI / n);
      bump(out, 'relief', G, -0.17, 0.17, 7.4, 10.9, -0.1, 0.18, i === 2 ? WALL : BRICK, { topSlot: 'metal', topColor: TRIM_GREEN });
      bump(out, 'relief', G, -0.25, 0.25, 10.9, 11.2, -0.1, 0.3, WHITE, { under: true, topSlot: 'metal', topColor: TRIM_GREEN });
    }
    bump(out, 'metal', F, -w - 0.05, w + 0.05, 3.1, 3.3, 0, 0.26, TRIM_GREEN, { under: true });
    bump(out, 'relief', F, -w - 0.05, w + 0.05, -1.2, 1.05, 0, 0.14, PLINTH);
  }
  // Side apses: two on each side, half round, stepping down outwards.
  for (const [z, r, eave, roof, bare] of [[M + 10.4, 2.7, 11, 12.9, 7.6], [M + 15.8, 2.5, 10.4, 12, 6.9], [M - 10.4, 2.6, 11, 12.9, 7.6], [M - 15.6, 2.4, 10.4, 12, 6.9]]) {
    const k = pick(detail, 0, 7, 10, 16);
    const o = [X1 - 0.6, z];
    round(out, 'plaster', o, [[-1.2, r], [eave, r]], k, WALL, { capTop: false });
    const cap = [[eave, r + 0.4], [eave + 0.5, r + 0.05], [eave + 1.1, r * 0.62], [roof, 0.05]];
    round(out, 'metal', o, detail === 1 ? [[eave, r], cap[3]] : detail === 2 ? [cap[0], cap[2], cap[3]] : cap, k, GREEN, { capTop: false });
    if (detail < 2) continue;
    round(out, 'metal', o, detail > 2 ? [[eave - 0.14, r], [eave - 0.14, r + 0.4], [eave, r + 0.4]] : [[eave - 0.14, r], [eave, r + 0.4]], k, GREEN_DARK, { capTop: false });
    round(out, 'relief', o, [[-1.2, r + 0.13], [1.05, r + 0.13], [1.06, r]], k, PLINTH, { capTop: false });
    // Bare masonry between the plinth and the upper niches, on the faces that show.
    const step = TAU / k;
    for (let i = 0; i < k; i++) {
      const a = (i + 0.5) * step;
      if (Math.cos(a) < 0.12) continue;
      const F = radial(o, r * Math.cos(step / 2), Math.PI / 2 - a);
      const w = r * Math.sin(step / 2);
      flat(out, 'brick', F, -w, w, 1.4, bare, 0.06, i % 2 ? BRICK : BRICK_DARK);
      if (detail < 3) continue;
      const blind = (y, h, slot, tone) => {
        pane(out, slot, F, 0, y - 0.8, h, y, 0.1, 4, tone);
        band(out, 'relief', F, 0, y, head(h, h, 4), head(h + 0.11, h + 0.11, 4), 0.04, 0.16, slot === 'relief' ? WHITE : SHADE);
      };
      if (i % 2) blind(9.3, 0.3, 'relief', SHADE);
      if (i % 2 === 0) blind(6, 0.28, 'brick', BRICK);
      if (Math.abs(a - 0.0) < step) {
        pane(out, 'glass', F, 0, 2, 0.32, 3.4, 0.11, 4, PANE);
        band(out, 'relief', F, 0, 3.4, head(0.32, 0.32, 4), head(0.44, 0.44, 4), 0.04, 0.17, BAR);
      }
    }
    if (detail === 2) pane(out, 'glass', radial(o, r, Math.PI / 2), 0, 2, 0.35, 3.4, 0.12, 4, PANE);
  }
  // Raking slabs between the main apse and its neighbours.
  for (const s of [-1, 1]) {
    const a = -(M + s * 6.3) - 1, b = a + 2;
    bump(out, 'plaster', FE, a, b, -1.2, 8.3, -0.3, 2.9, WALL, { top: false });
    quad4(out, 'metal', FE.P(a - 0.12, 8.2, 3.1), FE.P(b + 0.12, 8.2, 3.1), FE.P(b + 0.12, 9.4, -0.3), FE.P(a - 0.12, 9.4, -0.3), GREEN);
    tri(out, 'plaster', FE.P(a, 8.3, -0.3), FE.P(a, 8.3, 2.9), FE.P(a, 9.35, -0.3), WALL);
    tri(out, 'plaster', FE.P(b, 8.3, 2.9), FE.P(b, 8.3, -0.3), FE.P(b, 9.35, -0.3), WALL);
    if (detail < 2) continue;
    bump(out, 'metal', FE, a - 0.12, b + 0.12, 3.1, 3.3, 0, 3.05, TRIM_GREEN, { under: true });
    bump(out, 'relief', FE, a - 0.1, b + 0.1, -1.2, 1.05, 0, 3.04, PLINTH);
  }
  // Low chapels with little onion roofs.
  for (const [z, r] of [[24.4, 1.95], [20.6, 1.9], [-19.7, 1.85]]) {
    const k = pick(detail, 0, 6, 8, 12);
    const o = [X1 + 0.2, z];
    round(out, 'plaster', o, [[-1.2, r], [4, r]], k, WALL, { capTop: false });
    const cap = [[4, r + 0.32], [4.3, r + 0.02], [4.9, r - 0.12], [5.5, r - 0.5], [6, r - 1.05], [6.4, 0.32], [6.9, 0.08]];
    round(out, 'metal', o, detail === 1 ? [[4, r], cap[2], cap[6]] : cap, k, GREEN, { capTop: false });
    if (detail < 2) continue;
    round(out, 'metal', o, [[3.86, r], [3.86, r + 0.32], [4, r + 0.32]], k, GREEN_DARK, { capTop: false });
    round(out, 'relief', o, [[-1.2, r + 0.12], [1.05, r + 0.12], [1.06, r]], k, PLINTH, { capTop: false });
    lowerWindow(out, radial(o, r, Math.PI / 2), 0, 0.3, 1.7, 2.6, Math.min(detail, 2));
    if (detail === 3) round(out, 'metal', o, [[6.8, 0.06], [7, 0.16], [7.2, 0.06]], 6, GREEN_LIGHT, { capTop: false });
  }
}

/** The south-east corner pier with its tent roof. */
function cornerPier(out, detail) {
  const ring = (d) => rect(9.6 - d, 25.9 - d, 16.2 + d, 32.1 + d);
  const tent = (d, y) => {
    const r = outwardRing(ring(d)), a = [12.3, 13.3, 29.3];
    for (let i = 0; i < 4; i++) {
      const p = r[i], q = r[(i + 1) % 4];
      tri(out, 'metal', [p[0], y, p[1]], [q[0], y, q[1]], a, i % 2 ? GREEN : GREEN_LIGHT);
    }
  };
  if (detail < 2) {
    extrude(out, 'plaster', ring(0), detail ? -1.2 : 0, 9.5, WALL, { top: false });
    tent(0.3, 9.4);
    return;
  }
  extrude(out, 'relief', ring(0.13), -1.2, 1.05, PLINTH);
  extrude(out, 'plaster', ring(0), 1, 3.2, WALL);
  course(out, 'metal', ring(0), 3.1, 3.3, 0.16, TRIM_GREEN);
  extrude(out, 'plaster', ring(-0.18), 3.2, 7.1, WALL);
  course(out, 'relief', ring(-0.18), 6.9, 7.2, 0.2, WHITE, { topSlot: 'metal', topColor: TRIM_GREEN });
  extrude(out, 'plaster', ring(-0.4), 7.1, 9.6, WALL, { top: false });
  course(out, 'metal', ring(-0.4), 9.36, 9.5, 0.72, GREEN_DARK);
  tent(0.32, 9.48);
  if (detail < 3) return;
  const r = outwardRing(ring(0.32)), a = [12.3, 13.3, 29.3];
  for (let i = 0; i < 4; i++) {
    const p = r[i], q = r[(i + 1) % 4];
    const lift = 0.06;
    for (let j = 1; j < 11; j++) {
      const t = j / 11, s = 1 - Math.abs(2 * t - 1);
      // Standing seams run up the slope until they meet a hip.
      const base = [p[0] + (q[0] - p[0]) * t, 9.48, p[1] + (q[1] - p[1]) * t];
      const mid = [(p[0] + q[0]) / 2, 9.48, (p[1] + q[1]) / 2];
      const up = [base[0] + (a[0] - mid[0]) * s * 0.97, 9.48 + (a[1] - 9.48) * s * 0.97, base[2] + (a[2] - mid[2]) * s * 0.97];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const e = [((q[0] - p[0]) / l) * 0.035, 0, ((q[1] - p[1]) / l) * 0.035];
      const v = (o, k) => [o[0] + e[0] * k, o[1] + lift, o[2] + e[2] * k];
      quad4(out, 'metal', v(base, -1), v(base, 1), v(up, 1), v(up, -1), GREEN_DARK);
    }
  }
}

function facades(out, detail) {
  // South side, west to east.
  buttress(out, FS, -11.9, -9.2, 2.9, detail);
  buttress(out, FS, -3.1, -0.3, 2.9, detail);
  for (const x of [-12.9, -7.9, -4.4, 0.9, 2.9, 8.2]) if (detail > 1 || ![-7.9, 0.9].includes(x)) upperWindow(out, FS, x, detail);
  for (const x of [-22.7, -14.9, -6.1, 5.6]) columns(out, FS, x, detail);
  lowerWindow(out, FS, -18.7, 0.36, 9.6, 10.7, detail);
  lowerWindow(out, FS, -7.9, 0.42, 1.7, 3.4, detail);
  lowerWindow(out, FS, -4.5, 0.95, 1.35, 3.3, detail);
  lowerWindow(out, FS, 4.6, 0.38, 1.6, 3.2, detail);
  lowerWindow(out, FS, 8.4, 0.42, 1.6, 3.3, detail);
  // North side, buttresses where the map has them.
  for (const x of [-23, -10.6, -2.1, 7.1, 11.9]) buttress(out, FN, -x - 1.15, -x + 1.15, 1.9, detail);
  for (const x of [-18.6, -13.4, -7.9, -4.9, 1, 4, 9.5]) if (detail > 1 || [-18.6, -7.9, 1, 9.5].includes(x)) upperWindow(out, FN, -x, detail);
  for (const x of [-20.9, -16, -6.4, 2.5]) columns(out, FN, -x, detail);
  for (const x of [-18.6, -13.4, -4.9, 4, 9.5]) lowerWindow(out, FN, -x, 0.45, 1.6, 3.3, detail);
  // East ends of the wings.
  for (const x of [-22.3, -27.2]) buttress(out, FE, -x - 1.3, -x + 1.3, 3, detail);
  upperWindow(out, FE, -23.7, detail);
  upperWindow(out, FE, 24.8, detail);
  columns(out, FE, -20.9, detail);
  columns(out, FE, 20.4, detail);
  // West ends.
  buttress(out, FW, 10.3, 13.1, 2.7, detail);
  buttress(out, FW, 17, 20, 2.7, detail);
  buttress(out, FW, -22.1, -19.1, 1.8, detail);
  buttress(out, FW, -28.5, -26, 1.8, detail);
  for (const u of [15, 23.2]) upperWindow(out, FW, u, detail);
  for (const u of [-24, -16.6]) upperWindow(out, FW, u, detail);
  for (const u of [27.6, -10.2]) columns(out, FW, u, detail);
  lowerWindow(out, FW, 15, 0.42, 1.8, 3.2, detail);
  lowerWindow(out, FW, 23.2, 0.42, 1.8, 3.2, detail);
  lowerWindow(out, FW, -11.7, 1, 0.9, 3.3, detail);
  lowerWindow(out, FW, -24, 0.45, 1.8, 3.2, detail);
  pediment(out, FE, -25.6, -1, detail);
  pediment(out, FE, 24.7, 1, detail);
  pediment(out, FW, 25.6, 1, detail);
  pediment(out, FW, -24.7, -1, detail);
  if (detail < 2) return;
  // The south doors: a plain one under a fanlight, and the portal in a patch of bare masonry.
  const doorway = (F, u, half, Y, d) => {
    bump(out, 'relief', F, u - half - 0.12, u + half + 0.12, 0.2, Y, 0, d + 0.08, BAR);
    flat(out, 'relief', F, u - half, u + half, 0.2, Y - 0.12, d + 0.14, DOOR);
    if (detail === 3)
      for (const s of [-1, 1]) for (const [y0, y1] of [[0.5, 1.2], [1.4, Y - 0.35]]) flat(out, y0 > 1 ? 'glass' : 'relief', F, u + s * half * 0.5 - half * 0.34, u + s * half * 0.5 + half * 0.34, y0, y1, d + 0.19, y0 > 1 ? PANE : BAR);
  };
  doorway(FS, -13.3, 0.8, 3, 0);
  field(out, 'glass', FS, -13.3, 3.4, head(1.05, 0.85, 8), 0.06, PANE);
  band(out, 'relief', FS, -13.3, 3.4, head(1.05, 0.85, 8), head(1.2, 1, 8), 0, 0.16, BAR);
  bump(out, 'relief', FS, -14.5, -12.1, 3.28, 3.42, 0, 0.16, BAR, { under: true });
  flat(out, 'brick', FS, 1.2, 4, 1.05, 6.9, 0.05, BRICK);
  band(out, 'brick', FS, 2.6, 5.6, head(0.75, 0.75, 8), head(1.05, 1.05, 8), 0.05, 0.16, BRICK_DARK);
  band(out, 'brick', FS, 2.6, 3.2, head(0.68, 0.68, 8), head(1.05, 1.05, 8), 0.05, 0.2, BRICK_DARK);
  field(out, 'relief', FS, 2.6, 3.2, head(0.68, 0.68, 8), 0.1, WHITE);
  doorway(FS, 2.6, 0.58, 3.1, 0.05);
  // Bare masonry windows left open on the east wall.
  for (const u of [-18.6]) {
    flat(out, 'brick', FE, u - 1.15, u + 1.15, 8.5, 10.4, 0.05, BRICK);
    band(out, 'brick', FE, u, 10.4, head(0.5, 0.5, 8), head(0.85, 0.85, 8), 0, 0.12, BRICK_DARK);
    pane(out, 'glass', FE, u, 8.6, 0.5, 10.4, 0.1, 8, VOID);
  }
  if (detail < 3) return;
  // Downpipes with their hoppers.
  for (const [F, u] of [[FS, -15.8], [FS, 3.85], [FE, -17.3], [FE, 17], [FW, -9.2], [FW, 9.9], [FN, 15.2], [FN, -4.9]]) {
    bump(out, 'metal', F, u - 0.1, u + 0.1, 0.2, 12.9, 0.02, 0.36, TRIM_GREEN, { top: false });
    bump(out, 'metal', F, u - 0.24, u + 0.24, 12.7, 13.45, 0.02, 0.56, TRIM_GREEN, { under: true });
  }
}

// ------------------------------------------------------------------------------------- the bell tower

const G0 = -3.8;
const BELL = [50.6, 45.1];
const TILT = (4.1 * Math.PI) / 180;
/** Tower plan point: x to the square, z along its front, turned as mapped. */
const place = ([x, z]) => [BELL[0] + x * Math.cos(TILT) - z * Math.sin(TILT), BELL[1] + x * Math.sin(TILT) + z * Math.cos(TILT)];
const cutRect = (hx, hz, c) => (c ? [[-hx + c, -hz], [hx - c, -hz], [hx, -hz + c], [hx, hz - c], [hx - c, hz], [-hx + c, hz], [-hx, hz - c], [-hx, -hz + c]] : [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]]).map(place);
/** Side k of the tower (0 = square, 1 = north, 2 = courtyard, 3 = south). */
const side = (k, hx, hz) => {
  const p = [[hx, 0], [0, -hz], [-hx, 0], [0, hz]][k];
  const a = [[0, -1], [-1, 0], [0, 1], [1, 0]][k];
  const o = place(p), e = place([p[0] + a[0], p[1] + a[1]]);
  return facade(o, [e[0] - o[0], e[1] - o[1]]);
};
const TIERS = [
  { y: 0, Y: 12.3, hx: 8.9, hz: 10, cut: 0, reach: 0.85 },
  { y: 12.3, Y: 26.3, hx: 8.5, hz: 9.5, cut: 0, reach: 0.95 },
  { y: 26.3, Y: 37.2, hx: 7.6, hz: 8.6, cut: 2.3, reach: 0.75 },
  { y: 37.2, Y: 49.3, hx: 6.7, hz: 7.6, cut: 2.5, reach: 0.85 },
];

/** White scrollwork on a turquoise ground: a chain of lozenges and leaves. */
function ornament(out, F, u, w, y, Y, detail, { frame = true, d = 0 } = {}) {
  flat(out, 'relief', F, u - w, u + w, y, Y, d + (detail === 1 ? 0.13 : 0.05), TURQ);
  if (detail < 3) {
    return;
  }
  const n = Math.max(1, Math.round((Y - y) / Math.max(1.15, w * 2)));
  const h = (Y - y) / n;
  for (let i = 0; i < n; i++) {
    const v = y + (i + 0.5) * h;
    const at = (a, b) => F.P(u + a * w, v + b * h, d + 0.1);
    quad4(out, 'relief', at(0, -0.3), at(0.34, 0), at(0, 0.3), at(-0.34, 0), WHITE);
    for (const s of [-1, 1]) {
      const leaf = (p) => tri(out, 'relief', ...(s > 0 ? p : [p[2], p[1], p[0]]).map(([a, b]) => at(s * a, b)), WHITE);
      leaf([[0.38, 0.08], [0.9, 0.2], [0.3, 0.46]]);
      leaf([[0.3, -0.46], [0.9, -0.2], [0.38, -0.08]]);
    }
  }
  if (!frame) return;
  for (const s of [-1, 1]) bump(out, 'relief', F, u + s * w - 0.06, u + s * w + 0.06, y, Y, d, d + 0.13, WHITE, { top: false });
}
/** A pilaster with an ornamented shaft, base and capital. */
function pilaster(out, F, u, w, y, Y, detail, d = 0) {
  bump(out, 'relief', F, u - w, u + w, y, Y, d, d + 0.24, WHITE, { top: false });
  if (detail < 2) return;
  ornament(out, F, u, w * 0.62, y + 1.5, Y - 1.4, detail, { frame: false, d: d + 0.24 });
  if (detail < 3) return;
  bump(out, 'relief', F, u - w - 0.14, u + w + 0.14, y, y + 0.9, d, d + 0.42, WHITE);
  bump(out, 'relief', F, u - w - 0.06, u + w + 0.06, y + 0.9, y + 1.2, d, d + 0.32, WHITE);
  bump(out, 'relief', F, u - w - 0.08, u + w + 0.08, Y - 1.25, Y - 1, d, d + 0.34, WHITE, { under: true });
  bump(out, 'relief', F, u - w - 0.16, u + w + 0.16, Y - 0.45, Y, d, d + 0.44, WHITE, { under: true });
}
/** A blind aedicule: niche, jambs and a small gable. */
function aedicule(out, F, u, y, Y, detail) {
  if (detail < 2) return;
  const w = 0.62;
  pane(out, 'relief', F, u, y, w * 0.62, Y - 0.5, 0.12, pick(detail, 0, 0, 4, 6), SHADE);
  if (detail < 3) return;
  for (const s of [-1, 1]) bump(out, 'relief', F, u + s * 0.58 - 0.12, u + s * 0.58 + 0.12, y - 0.2, Y + 0.1, 0, 0.22, WHITE, { top: false });
  bump(out, 'relief', F, u - 0.85, u + 0.85, Y + 0.1, Y + 0.32, 0, 0.32, WHITE, { under: true });
  bump(out, 'relief', F, u - 0.85, u + 0.85, y - 0.42, y - 0.2, 0, 0.32, WHITE, { under: true });
  for (const s of [-1, 1]) {
    const p = [F.P(u + s * 0.85, Y + 0.32, 0.28), F.P(u + s * 0.85, Y + 0.5, 0.28), F.P(u, Y + 1.1, 0.28), F.P(u, Y + 0.92, 0.28)];
    quad4(out, 'relief', ...(s > 0 ? p : [p[3], p[2], p[1], p[0]]), WHITE);
    const t = [F.P(u + s * 0.85, Y + 0.5, 0.28), F.P(u + s * 0.85, Y + 0.5, 0), F.P(u, Y + 1.1, 0), F.P(u, Y + 1.1, 0.28)];
    quad4(out, 'relief', ...(s > 0 ? t : [t[3], t[2], t[1], t[0]]), WHITE);
  }
}

const BELL_DOME = [[49.35, 6.6], [50, 7], [51.2, 7.42], [52.6, 7.62], [54, 7.5], [55.2, 7.05], [56.2, 6.3], [57.1, 5.35], [57.9, 4.4], [58.7, 3.6], [59.6, 2.95], [60.6, 2.45], [61.6, 2.1], [62.4, 1.95]];

function bellTower(out, detail) {
  const y = (v) => G0 + v;
  // The four tiers.
  TIERS.forEach((t, i) => {
    const ring = cutRect(t.hx, t.hz, t.cut);
    const from = i ? y(t.y) - 0.1 : y(0) - 1.6;
    if (i === 1 && detail > 1) {
      // Open through both ways: four corner blocks carry the wall over the arches.
      const p = 1.75;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) extrude(out, 'relief', [[sx * p, sz * p], [sx * t.hx, sz * p], [sx * t.hx, sz * t.hz], [sx * p, sz * t.hz]].map(place), y(12), y(25), WHITE, { top: false });
      extrude(out, 'relief', ring, y(21), y(26.25), WHITE, { bottom: false });
      const c = place([0, 0]);
      const q = (a, b, h) => { const o = place([a, b]); return [o[0], h, o[1]]; };
      quad4(out, 'relief', q(-t.hx, -t.hz, y(21)), q(t.hx, -t.hz, y(21)), q(t.hx, t.hz, y(21)), q(-t.hx, t.hz, y(21)), SHADE);
      extrude(out, 'relief', cutRect(t.hx, t.hz, 0), y(11.8), y(13.1), WHITE);
      // Bells on their beams.
      for (const h of [17.6, 18.6]) fbox(out, 'relief', facade(c, [Math.sin(TILT), -Math.cos(TILT)]), -1.7, 1.7, y(h), y(h) + 0.2, -0.12, 0.12, CORE, { bottom: true });
      if (detail === 3) for (const u of [-1.1, -0.4, 0.4, 1.1]) round(out, 'relief', facade(c, [Math.sin(TILT), -Math.cos(TILT)]).P(u, 0, 0).filter((_, j) => j !== 1), [[y(17), 0.32], [y(17.3), 0.24], [y(17.6), 0.12]], 8, STEEL, { capBottom: true, capTop: false });
      for (let k = 0; k < 4; k++) {
        const F = side(k, t.hx, t.hz);
        const n = detail === 3 ? 12 : 6;
        const arc = head(p, p, n), S = y(19.25);
        // Spandrels between the arch and the lintel.
        for (let j = 0; j < n; j++) for (const [d0, s] of [[0, 1], [-1.2, -1]]) {
          const [a, b] = [arc[j], arc[j + 1]];
          const v = [F.P(a[0], S + a[1], d0), F.P(b[0], S + b[1], d0), F.P(b[0], y(21.05), d0), F.P(a[0], y(21.05), d0)];
          quad4(out, 'relief', ...(s > 0 ? v : [v[3], v[2], v[1], v[0]]), WHITE);
          if (s > 0) quad4(out, 'relief', F.P(a[0], S + a[1], -1.2), F.P(b[0], S + b[1], -1.2), F.P(b[0], S + b[1], 0), F.P(a[0], S + a[1], 0), SHADE);
        }
        fbox(out, 'relief', F, -p, p, y(13.95), y(14.05), -0.35, -0.2, STEEL, { bottom: true });
        if (detail === 3) for (let j = -5; j <= 5; j++) fbox(out, 'relief', F, j * 0.3 - 0.04, j * 0.3 + 0.04, y(13), y(13.95), -0.32, -0.23, STEEL);
      }
    } else extrude(out, 'relief', ring, from, y(t.Y) - 0.05, WHITE, { bottom: detail === 1 && i > 0 });
    // Cornice: frieze, corona and the sheet-metal slope over it.
    if (detail > 1) {
      course(out, 'relief', ring, y(t.Y) - 1.35, y(t.Y) - 0.95, 0.16, WHITE, { back: -0.3 });
      course(out, 'relief', ring, y(t.Y) - 0.95, y(t.Y) - 0.45, 0.38, WHITE, { back: -0.3 });
      course(out, 'relief', ring, y(t.Y) - 0.45, y(t.Y), t.reach, WHITE, { back: -0.6 });
    } else {
      course(out, 'relief', ring, y(t.Y) - 1.1, y(t.Y), t.reach, WHITE, { back: -0.6 });
    }
  });
  // Dressing, side by side.
  for (let k = 0; k < 4; k++) {
    const [t1, t2, t3, t4] = TIERS;
    const along = k % 2 ? 'hx' : 'hz';
    const F1 = side(k, t1.hx, t1.hz), F2 = side(k, t2.hx, t2.hz), F3 = side(k, t3.hx, t3.hz), F4 = side(k, t4.hx, t4.hz);
    const w1 = t1[along], w2 = t2[along], w3 = t3[along] - t3.cut, w4 = t4[along] - t4.cut;
    const inner = 3.7;
    if (detail === 1) {
      for (const s of [-1, 1]) {
        flat(out, 'relief', F1, s * (w1 / 2 + 1.6) - 1.5, s * (w1 / 2 + 1.6) + 1.5, y(1.8), y(10.6), 0.13, TURQ);
        flat(out, 'relief', F2, s * (w2 / 2 + 1.5) - 1.3, s * (w2 / 2 + 1.5) + 1.3, y(14.5), y(24.5), 0.13, TURQ);
      }
      flat(out, 'glass', F1, -1.5, 1.5, y(0), y(4.8), 0.14, VOID);
      flat(out, 'glass', F2, -1.6, 1.6, y(13.3), y(20.6), 0.14, VOID);
      flat(out, 'relief', F3, -w3 * 0.8, w3 * 0.8, y(27.6), y(35.6), 0.13, TURQ);
      disc(out, 'glass', F3, 0, y(31.7), 1.05, 6, 0.27, VOID);
      flat(out, 'relief', F4, -w4 * 0.75, w4 * 0.75, y(38.6), y(47.6), 0.13, TURQ);
      flat(out, 'glass', F4, -1.1, 1.1, y(39.6), y(45.4), 0.27, VOID);
      continue;
    }
    // First tier: gate, flanking niches, little windows above.
    for (const s of [-1, 1]) {
      pilaster(out, F1, s * (w1 - 1), 0.85, y(0), y(9.3), detail);
      pilaster(out, F1, s * inner, 0.6, y(0), y(9.3), detail);
      const m = s * ((w1 - 1.85 + inner + 0.6) / 2), w = (w1 - 1.85 - inner - 0.6) / 2 - 0.1;
      flat(out, 'relief', F1, m - w, m + w, y(1.5), y(8.9), 0.05, TURQ);
      aedicule(out, F1, m, y(4.3), y(7), detail);
      if (detail === 3) {
        for (const e of [-1, 1]) ornament(out, F1, m + e * (w - 0.24), 0.2, y(1.9), y(8.6), 3, { frame: false, d: 0.02 });
        pane(out, 'glass', F1, m, y(2.4), 0.26, y(2.95), 0.14, 4, VOID);
        band(out, 'relief', F1, m, y(2.95), head(0.26, 0.26, 4), head(0.46, 0.46, 4), 0, 0.2, WHITE);
      }
      // Frieze windows.
      flat(out, 'relief', F1, m - w, m + w, y(9.5), y(10.9), 0.05, TURQ_DEEP);
      pane(out, 'glass', F1, m, y(9.65), 0.32, y(10.2), 0.12, pick(detail, 0, 0, 2, 4), VOID);
      if (detail === 3) aediculeTop(out, F1, m, y(10.6));
      if (detail === 3) for (const c of [s * (w1 - 1), s * inner]) {
        bump(out, 'relief', F1, c - 0.75, c + 0.75, y(9.4), y(10.9), 0, 0.34, WHITE, { under: true });
        curl(out, 'relief', F1, c, y(10.15), 0.12, 0.42, 6, 0.34, 0.46, SHADE);
      }
    }
    flat(out, 'relief', F1, -inner + 0.7, inner - 0.7, y(9.5), y(10.9), 0.05, TURQ);
    if (detail === 3) {
      ringBand(out, 'relief', F1, 0, y(10.2), 0.36, 0.6, 10, 0, 0.2, WHITE);
      disc(out, 'glass', F1, 0, y(10.2), 0.36, 10, 0.12, VOID);
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) curl(out, 'relief', F1, s * (1 + j * 0.62), y(10.2 + (j % 2 ? 0.18 : -0.12)), 0.1, 0.27, 6, 0.03, 0.12, WHITE);
    }
    bump(out, 'relief', F1, -w1, w1, y(9.1), y(9.45), 0, 0.3, WHITE, { under: true });
    // The gate: a pointed ogee arch, columns either side, a broken pediment over it.
    if (k % 2 === 0) {
      flat(out, 'relief', F1, -inner + 0.7, inner - 0.7, y(4.5), y(8.9), 0.05, TURQ);
      const n = detail === 3 ? 12 : 6;
      const door = head(1.5, 1.3, n, 0.45);
      field(out, 'glass', F1, 0, y(3.4), [[-1.5, -3.4], ...door, [1.5, -3.4]], 0.14, VOID);
      band(out, 'relief', F1, 0, y(3.4), door, head(2.1, 1.85, n, 0.6), 0, 0.42, WHITE);
      for (const s of [-1, 1]) {
        bump(out, 'relief', F1, s * 1.8 - 0.3, s * 1.8 + 0.3, y(-1.2), y(3.4), 0, 0.42, WHITE, { top: false });
        bump(out, 'relief', F1, s * 2.65 - 0.4, s * 2.65 + 0.4, y(-1.2), y(6.4), 0, 0.5, WHITE);
        if (detail === 3) ornament(out, F1, s * 2.65, 0.26, y(1.2), y(5.6), 3, { frame: false, d: 0.5 });
        // Raking halves of the broken pediment.
        const p = [F1.P(s * 3.2, y(7), 0.55), F1.P(s * 3.2, y(7.35), 0.55), F1.P(s * 1, y(8.45), 0.55), F1.P(s * 1, y(8.1), 0.55)];
        quad4(out, 'relief', ...(s > 0 ? p : [p[3], p[2], p[1], p[0]]), WHITE);
        const u = [F1.P(s * 3.2, y(7.35), 0.55), F1.P(s * 3.2, y(7.35), 0), F1.P(s * 1, y(8.45), 0), F1.P(s * 1, y(8.45), 0.55)];
        quad4(out, 'relief', ...(s > 0 ? u : [u[3], u[2], u[1], u[0]]), WHITE);
      }
      bump(out, 'relief', F1, -3.25, 3.25, y(6.4), y(7), 0, 0.62, WHITE, { under: true });
      pane(out, 'relief', F1, 0, y(7), 0.7, y(8), 0.16, detail === 3 ? 6 : 4, TURQ_DEEP);
      band(out, 'relief', F1, 0, y(8), head(0.7, 0.7, detail === 3 ? 6 : 4), head(0.92, 0.92, detail === 3 ? 6 : 4), 0, 0.3, WHITE);
    } else {
      flat(out, 'relief', F1, -inner + 0.7, inner - 0.7, y(1.5), y(8.9), 0.05, TURQ);
      if (detail === 3) ornament(out, F1, 0, 1.6, y(2), y(8.4), 3, { d: 0.02 });
    }
    bump(out, 'relief', F1, -w1 - 0.1, w1 + 0.1, y(-1.6), y(0.55), 0, 0.3, SHADE);
    // Second tier.
    for (const s of [-1, 1]) {
      pilaster(out, F2, s * (w2 - 0.95), 0.85, y(13.1), y(24), detail);
      pilaster(out, F2, s * inner, 0.75, y(13.1), y(24), detail);
      const m = s * ((w2 - 1.8 + inner + 0.75) / 2), w = (w2 - 1.8 - inner - 0.75) / 2 - 0.05;
      flat(out, 'relief', F2, m - w, m + w, y(14.4), y(23.4), 0.05, TURQ);
      aedicule(out, F2, m, y(18.8), y(21.2), detail);
      if (detail === 3) {
        curl(out, 'relief', F2, m, y(15.1), 0.28, 0.5, 8, 0.02, 0.14, WHITE);
        bump(out, 'relief', F2, m - 0.72, m + 0.72, y(16.2), y(17.6), 0, 0.12, WHITE);
        flat(out, 'relief', F2, m - 0.5, m + 0.5, y(16.4), y(17.4), 0.17, TURQ_DEEP);
        for (const e of [-1, 1]) curl(out, 'relief', F2, m + e * 0.4, y(23), 0.1, 0.28, 5, 0.02, 0.12, WHITE);
      }
      // Jamb columns of the great arch.
      bump(out, 'relief', F2, s * 2.15 - 0.3, s * 2.15 + 0.3, y(13.1), y(19.25), 0, 0.3, WHITE);
    }
    const n2 = detail === 3 ? 12 : 6;
    band(out, 'relief', F2, 0, y(19.25), head(1.75, 1.75, n2), head(2.4, 2.4, n2), 0, 0.3, WHITE, { soffit: false });
    band(out, 'relief', F2, 0, y(19.25), head(2.42, 2.42, n2), head(2.9, 3.4, n2), 0, 0.06, TURQ, { rim: false, soffit: false });
    if (detail === 3) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) curl(out, 'relief', F2, s * (0.6 + j * 0.75), y(23.1 - j * 0.35), 0.12, 0.32, 6, 0.02, 0.14, WHITE);
    flat(out, 'relief', F2, -w2 + 0.2, w2 - 0.2, y(24.15), y(24.75), 0.05, TURQ);
    // Third tier: the round window in its cartouche.
    for (const s of [-1, 1]) {
      pilaster(out, F3, s * (w3 - 0.55), 0.5, y(26.3), y(35.4), detail);
      pilaster(out, F3, s * 2.35, 0.45, y(26.3), y(35.4), detail);
      const m = s * ((w3 - 1.05 + 2.8) / 2), w = (w3 - 1.05 - 2.8) / 2 - 0.05;
      if (w > 0.3) {
        flat(out, 'relief', F3, m - w, m + w, y(27.6), y(35), 0.05, TURQ);
        if (detail === 3) {
          bump(out, 'relief', F3, m - w * 0.6, m + w * 0.6, y(30.4), y(33.6), 0, 0.12, WHITE);
          pane(out, 'relief', F3, m, y(30.8), w * 0.38, y(32.8), 0.17, 4, SHADE);
          curl(out, 'relief', F3, m, y(28.7), 0.2, 0.42, 6, 0.02, 0.14, WHITE);
          curl(out, 'relief', F3, m, y(34.3), 0.1, 0.3, 6, 0.02, 0.14, WHITE);
        }
      }
    }
    flat(out, 'relief', F3, -1.85, 1.85, y(27.5), y(35), 0.05, TURQ);
    disc(out, 'glass', F3, 0, y(31.7), 1.02, detail === 3 ? 16 : 8, 0.12, VOID);
    ringBand(out, 'relief', F3, 0, y(31.7), 1.02, 1.42, detail === 3 ? 16 : 8, 0, 0.3, WHITE);
    if (detail === 3) {
      for (let j = 0; j < 10; j++) {
        const a = (j / 10) * TAU;
        if (Math.abs(Math.cos(a)) > 0.95) continue;
        curl(out, 'relief', F3, 1.45 * Math.cos(a) * 0.95, y(31.7) + 1.95 * Math.sin(a), 0.12, 0.33, 5, 0.02, 0.13, WHITE);
      }
      for (const [a, b] of [[-0.9, 28.3], [0, 28.7], [0.9, 28.3], [-1.3, 29], [1.3, 29], [0, 34.4]]) curl(out, 'relief', F3, a, y(b), 0.1, 0.3, 5, 0.02, 0.13, WHITE);
    }
    flat(out, 'relief', F3, -w3, w3, y(35.35), y(35.8), 0.05, TURQ);
    // Fourth tier: an arched opening between ornamented pilasters.
    for (const s of [-1, 1]) {
      pilaster(out, F4, s * (w4 - 0.5), 0.46, y(37.3), y(47.4), detail);
      pilaster(out, F4, s * 2.35, 0.5, y(37.3), y(47.4), detail);
      bump(out, 'relief', F4, s * 1.45 - 0.18, s * 1.45 + 0.18, y(39.2), y(44), 0, 0.26, WHITE);
      const m = s * ((w4 - 0.96 + 2.85) / 2), w = (w4 - 0.96 - 2.85) / 2;
      if (w > 0.2) ornament(out, F4, m, w * 0.8, y(38.8), y(46.6), detail);
    }
    flat(out, 'relief', F4, -1.75, 1.75, y(38.3), y(47), 0.05, TURQ);
    pane(out, 'glass', F4, 0, y(39.5), 1.15, y(44), 0.12, detail === 3 ? 10 : 4, VOID);
    band(out, 'relief', F4, 0, y(44), head(1.15, 1.15, detail === 3 ? 10 : 4), head(1.65, 1.65, detail === 3 ? 10 : 4), 0, 0.28, WHITE);
    bump(out, 'relief', F4, -1.75, 1.75, y(39.2), y(39.5), 0, 0.34, WHITE, { under: true });
    if (detail === 3) for (let j = -2; j <= 2; j++) curl(out, 'relief', F4, j * 0.66, y(46.2 - Math.abs(j) * 0.25), 0.1, 0.28, 5, 0.02, 0.13, WHITE);
    flat(out, 'relief', F4, -w4, w4, y(47.35), y(47.9), 0.05, TURQ_DEEP);
  }
  // Cut corners of the two upper tiers.
  if (detail > 1)
    for (const t of [TIERS[2], TIERS[3]]) {
      const ring = outwardRing(cutRect(t.hx, t.hz, t.cut));
      for (let i = 0; i < 8; i++) {
        const F = wallFace(ring[i], ring[(i + 1) % 8]);
        if (F.length > t.cut * 1.6) continue;
        const u = F.length / 2;
        if (t === TIERS[2]) for (const s of [-1, 1]) pilaster(out, F, u + s * 0.95, 0.42, y(26.3), y(35.4), detail);
        else {
          bump(out, 'relief', F, u - 1.15, u + 1.15, y(39), y(46.6), 0, 0.12, WHITE);
          ornament(out, F, u, 0.85, y(39.5), y(46.1), detail, { d: 0.12 });
        }
      }
    }
  // Gilded pear dome: the tower's octagon drawn round.
  const c = BELL;
  const e = Math.PI / 8;
  const rows = reach(BELL_DOME, detail);
  const at = (i, j) => {
    const [h, r] = rows[i];
    // Long way along the front, as the tower is.
    const a = e + (j * TAU) / 8, R = r / Math.cos(e);
    const k = 1 - 0.09 * Math.min(1, r / 7);
    const p = place([R * Math.cos(a) * k, R * Math.sin(a)]);
    return [p[0], y(h), p[1]];
  };
  const seg = pick(detail, 1, 1, 2, 4);
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1], p[2] + (q[2] - p[2]) * t];
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = 0; j < 8; j++) for (let s = 0; s < seg; s++) {
      const a = mix(at(i, j), at(i, j + 1), s / seg), b = mix(at(i, j), at(i, j + 1), (s + 1) / seg);
      const d = mix(at(i + 1, j), at(i + 1, j + 1), s / seg), f = mix(at(i + 1, j), at(i + 1, j + 1), (s + 1) / seg);
      quad4(out, 'gilt', a, d, f, b, (i + s) % 2 ? GOLD : GOLD_LIGHT);
    }
  lantern(out, c, y(62.5), 1.75, detail, { posts: 12, up: 1.8, foot: 2.4, F: facade(c, [Math.sin(TILT), -Math.cos(TILT)]) });
}
function aediculeTop(out, F, u, y) {
  tri(out, 'relief', F.P(u - 0.8, y, 0.2), F.P(u + 0.8, y, 0.2), F.P(u, y + 0.42, 0.2), WHITE);
  quad4(out, 'relief', F.P(u + 0.8, y, 0.2), F.P(u + 0.8, y, 0), F.P(u, y + 0.42, 0), F.P(u, y + 0.42, 0.2), WHITE);
  quad4(out, 'relief', F.P(u, y + 0.42, 0.2), F.P(u, y + 0.42, 0), F.P(u - 0.8, y, 0), F.P(u - 0.8, y, 0.2), WHITE);
  quad4(out, 'relief', F.P(u - 0.8, y, 0), F.P(u + 0.8, y, 0), F.P(u + 0.8, y, 0.2), F.P(u - 0.8, y, 0.2), WHITE);
}

// ------------------------------------------------------------------------------------- the whole

const TOWERS = [
  [-17.9, 16.8, 1.05, false, 14.6],
  [-5.3, 21.9, 1, true, 15.5],
  [4.6, 16.6, 1, false, 0],
  [-17.9, -16.3, 1.05, false, 14.6],
  [-5.2, -21.6, 1, true, 15.5],
  [5.4, -15.9, 1, false, 0],
];

function build(out, detail) {
  walls(out, detail);
  vaults(out, detail);
  westFront(out, detail);
  eastEnd(out, detail);
  cornerPier(out, detail);
  facades(out, detail);
  mainDome(out, detail);
  for (const [x, z, k, rich, box] of TOWERS) largeTower(out, x, z, k, rich, box, detail);
  for (const [x, z, k, low] of [[6.2, 7.4, 1.05, 12.9], [6.2, -7.4, 1.05, 12.9], [-8.1, 7.1, 0.9, 13.9], [-8.1, -7.1, 0.9, 13.9]]) smallDome(out, x, z, k, low, detail);
  for (const [x, z] of [[10.4, 12.4], [10.4, -12.2], [-13, 6.7], [-13, -6.7]]) lowDome(out, x, z, detail);
  bellTower(out, detail);
}

/** Far off: the white block and its roofs, eleven domes, the bell tower in four steps. All closed solids. */
function skyline(out) {
  for (const [z0, z1] of [[9.6, ZS], [ZN, -8.9]]) {
    extrude(out, 'plaster', rect(X0, z0, X1, z1), -1.2, 13.6, WALL, { top: false });
    hip(out, 'metal', X0, z0, X1, z1, 13.6, 16.7, 9, 9, GREEN);
  }
  extrude(out, 'plaster', rect(-15.2, -9.2, 14.5, 9.9), -1.2, 14.6, WALL, { topSlot: 'metal', topColor: GREEN });
  extrude(out, 'plaster', rect(-24.2, -9, -15, 9.7), -1.2, 6.8, WALL, { topSlot: 'metal', topColor: GREEN });
  extrude(out, 'plaster', rect(9.6, 25.9, 16.2, 32.1), -1.2, 10.5, WALL, { topSlot: 'metal', topColor: GREEN });
  round(out, 'plaster', [12.6, -0.6], [[-1.2, 4.9], [12.6, 5.1]], 6, WALL, { capTop: false });
  round(out, 'metal', [12.6, -0.6], [[12.6, 5.1], [16.8, 0]], 6, GREEN, { capTop: false });
  const O = [0, 0];
  round(out, 'plaster', O, [[13, 4.9], [27.1, 5.1]], 6, WALL, { capTop: false });
  round(out, 'gilt', O, [[27.1, 5.1], [29, 4], [31.3, 4], [34, 1.9], [39.2, 1.8], [41.6, 0.35], [46, 0]], 6, GOLD, { capTop: false });
  for (const [x, z, k] of TOWERS) {
    round(out, 'plaster', [x, z], [[13, 4.9 * k], [20.3, 5.1 * k]], 6, WALL, { capTop: false });
    round(out, 'metal', [x, z], [[20.3, 5.1 * k], [22.4, 3.8 * k], [24.4, 3.6 * k], [27.6, 1.1]], 6, GREEN);
    round(out, 'gilt', [x, z], [[27, 1.5], [30.6, 1.5], [35.2, 0]], 3, GOLD, { capTop: false });
  }
  for (const [x, z] of [[6.2, 7.4], [6.2, -7.4], [-8.1, 7.1], [-8.1, -7.1]]) {
    round(out, 'plaster', [x, z], [[12, 3.1], [17, 3.2]], 5, WALL, { capTop: false });
    round(out, 'metal', [x, z], [[17, 3.2], [19.2, 2.6], [21, 0.8]], 5, GREEN);
    round(out, 'gilt', [x, z], [[20.5, 1], [23, 0.8], [27.6, 0]], 3, GOLD, { capTop: false });
  }
  // White seen with its turquoise grounds from afar.
  const far = rgb('dfe8e6');
  for (const t of TIERS) extrude(out, 'relief', cutRect(t.hx + 0.3, t.hz + 0.3, t.cut), G0 + t.y - (t.y ? 0 : 1.6), G0 + t.Y, far, { topColor: WHITE });
  for (let k = 0; k < 4; k++) {
    const F = side(k, TIERS[1].hx + 0.3, TIERS[1].hz + 0.3), F4 = side(k, TIERS[3].hx + 0.3, TIERS[3].hz + 0.3);
    flat(out, 'glass', F, -1.7, 1.7, G0 + 13.3, G0 + 20.8, 0.15, VOID);
    flat(out, 'glass', F4, -1.1, 1.1, G0 + 39.6, G0 + 45.3, 0.15, VOID);
  }
  round(out, 'gilt', BELL, [[G0 + 49.2, 7.2], [G0 + 53, 8], [G0 + 56, 6.8], [G0 + 59, 3.5], [G0 + 63, 1.6]], 8, GOLD);
  round(out, 'gilt', BELL, [[G0 + 62.4, 2], [G0 + 68.5, 2], [G0 + 71, 0.4], [G0 + 76.2, 0]], 4, GOLD_LIGHT, { capTop: false });
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['plaster', 'relief', 'brick', 'metal', 'gilt', 'glass'] });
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
