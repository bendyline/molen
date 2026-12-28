/**
 * Taichung Prefectural Hall: the white corner front of 1913 with its columned loggia, two
 * turned pavilions and two long brick wings that follow the streets behind it.
 *
 * The front was measured with the cameras of five open photographs solved together
 * (reference-rights/open-review.md) and laid on the mapped outline in plan.mjs. Half a building
 * is written down here, on the +x side of the entrance axis, and mirrored. x is the distance
 * from that axis, z = 0 the plane of the loggia columns with the forecourt towards +z, y = 0
 * the forecourt paving at the portico steps.
 */
import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { axis } from './plan.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.89 },
  render: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  granite: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.08, roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.08, roughness: 0.34 },
  timber: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.76 },
};

const white = rgb('dcd8cd');
const whiteLow = rgb('d2cec2');
const joint = rgb('a9a598');
const dome = rgb('d3d5d6');
const brick = rgb('96523f');
const brickDeep = rgb('70402f');
const granite = rgb('a09c94');
const plinth = rgb('8d8a83');
const slate = rgb('4f535d');
const lead = rgb('5c5f66');
const glass = rgb('3b454c');
const sash = rgb('97917f');
const shade = rgb('3f3d39');
const loggia = rgb('b4afa2');
const pipe = rgb('3d3330');
const patina = rgb('5d6355');
const pole = rgb('b9bcbe');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const R2 = Math.SQRT1_2;
const FOOT = -2.4;
/** Storey lines of the front. */
const BASE = 1.2;
const BAND = [5.06, 5.32];
const DECK = 5.6;
const HEAD = 11.52;
const CORNICE = 13;
const ATTIC = 13.72;
/** Storey lines of the pavilions. */
const P_HEAD = 10.45;
const P_TOP = 11.4;
/** Storey lines of the wings. */
const W_CORNICE = [10.19, 10.7];
const W_EAVE = 12.1;
const W_ROOF = 15.9;

const off = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
const E = [R2, -R2];
const N = [R2, R2];
const FOLD = [10.52, 0];
const ARRIS = [12.66, 2.14];
const PAV = 7.44;
const P2 = off(ARRIS, E, PAV);
const P3 = off(P2, N, -1.3);
const WING = 31.66;
const END = 8.15;
const W1 = off(P3, E, WING);
const W2 = off(W1, N, 1.3);
const W3 = off(W2, E, END);
const DEEP = 20.18;
const W4 = off(W3, N, -DEEP);
const YARD = 32.36;
const Q1 = off(W4, E, -YARD);
const REAR = -23.85;

const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const level = (out, slot, ring, y, color) => fan(out, slot, ring.map(([x, z]) => [x, y, z]), color);

/**
 * Moulding against a wall. Closeup has the whole box; further off the face on the wall goes, and
 * anything under a hand deep is only its front.
 */
function trim(out, slot, F, u0, u1, y0, y1, d0, d1, color, tier) {
  if (tier > 2) {
    fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom: true });
    return;
  }
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  if (d1 - d0 < 0.17) return;
  quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  if (tier < 2) return;
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** Head of an opening from left to right: round, flat segmental or straight. */
function headLine(c, w, spring, crown, n) {
  if (crown - spring < 0.02) return [[c - w, crown], [c + w, crown]];
  const rise = crown - spring;
  const r = (w * w + rise * rise) / (2 * rise);
  const half = rise >= w ? Math.PI / 2 : Math.asin(w / r);
  const line = Array.from({ length: n + 1 }, (_, i) => {
    const a = half * ((2 * i) / n - 1);
    return rise >= w
      ? [c + w * Math.sin(a), spring + rise * Math.cos(a)]
      : [c + r * Math.sin(a), crown - r + r * Math.cos(a)];
  });
  line[0] = [c - w, spring];
  line[n] = [c + w, spring];
  return line;
}

/**
 * A wall strip with openings cut out of it. Each opening is { c, w, y0, spring, crown } with
 * its own reveal colour; the strip runs u0..u1 and y0..y1 at distance d.
 */
function wall(out, slot, F, u0, u1, y0, y1, d, color, openings, n) {
  let u = u0;
  for (const o of openings) {
    const line = headLine(o.c, o.w, o.spring, o.crown, n);
    if (o.c - o.w > u + 1e-4) flat(out, slot, F, u, o.c - o.w, y0, y1, d, color);
    if (o.y0 > y0 + 1e-4) flat(out, slot, F, o.c - o.w, o.c + o.w, y0, o.y0, d, color);
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, ya] = line[i];
      const [b, yb] = line[i + 1];
      quad4(out, slot, F.P(a, ya, d), F.P(b, yb, d), F.P(b, y1, d), F.P(a, y1, d), color);
    }
    u = o.c + o.w;
  }
  if (u1 > u + 1e-4) flat(out, slot, F, u, u1, y0, y1, d, color);
}

/** Sides, sill and head of an opening from distance d back to b. */
function reveal(out, slot, F, o, d, b, color, n, sill = true) {
  const line = headLine(o.c, o.w, o.spring, o.crown, n);
  const q = (p, r) =>
    quad4(out, slot, F.P(...p, b), F.P(...r, b), F.P(...r, d), F.P(...p, d), color);
  q([o.c - o.w, o.y0], [o.c - o.w, o.spring]);
  for (let i = 0; i + 1 < line.length; i++) q(line[i], line[i + 1]);
  q([o.c + o.w, o.spring], [o.c + o.w, o.y0]);
  if (sill) q([o.c + o.w, o.y0], [o.c - o.w, o.y0]);
}

/** Glass filling an opening, with its sash bars. */
function pane(out, F, o, d, tier, n, { bars = 1, rails = 2, color = glass } = {}) {
  const line = headLine(o.c, o.w, o.spring, o.crown, n);
  fan(
    out,
    'glass',
    [F.P(o.c - o.w, o.y0, d), F.P(o.c + o.w, o.y0, d), ...line.slice().reverse().map(([u, y]) => F.P(u, y, d))],
    color,
  );
  if (tier < 2) return;
  const g = tier > 2 ? 0.05 : 0.06;
  const post = (u) =>
    tier > 2
      ? fbox(out, 'timber', F, u - g, u + g, o.y0, o.spring, d, d + 0.06, sash)
      : flat(out, 'timber', F, u - g, u + g, o.y0, o.spring, d + 0.04, sash);
  for (let i = 1; i <= bars; i++) post(o.c - o.w + (2 * o.w * i) / (bars + 1));
  for (let i = 1; i <= rails; i++) {
    const y = i === rails ? o.spring : o.y0 + ((o.spring - o.y0) * i) / rails;
    if (tier > 2) fbox(out, 'timber', F, o.c - o.w, o.c + o.w, y - g, y + g, d, d + 0.08, sash);
    else flat(out, 'timber', F, o.c - o.w, o.c + o.w, y - g, y + g, d + 0.05, sash);
  }
}

/** A moulded arch or frame band round the head of an opening; only closeup has its inner edge. */
function hood(out, slot, F, o, width, d0, d1, color, n, tier, down = 0) {
  const inner = headLine(o.c, o.w, o.spring, o.crown, n);
  const outer = headLine(o.c, o.w + width, o.spring, o.crown + width, n);
  if (inner.length === 2) {
    inner[0] = [o.c - o.w, o.crown];
    outer[0] = [o.c - o.w - width, o.crown + width];
    outer[1] = [o.c + o.w + width, o.crown + width];
  }
  if (down > 0) {
    inner.unshift([o.c - o.w, o.spring - down]);
    inner.push([o.c + o.w, o.spring - down]);
    outer.unshift([o.c - o.w - width, o.spring - down]);
    outer.push([o.c + o.w + width, o.spring - down]);
  }
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b, c, e] = [inner[i], inner[i + 1], outer[i + 1], outer[i]];
    quad4(out, slot, F.P(...a, d1), F.P(...b, d1), F.P(...c, d1), F.P(...e, d1), color);
    quad4(out, slot, F.P(...e, d1), F.P(...c, d1), F.P(...c, d0), F.P(...e, d0), color);
    if (tier > 2) quad4(out, slot, F.P(...b, d1), F.P(...a, d1), F.P(...a, d0), F.P(...b, d0), color);
  }
  if (tier < 3) return;
  const foot = (p, q) =>
    quad4(out, slot, F.P(...p, d0), F.P(...q, d0), F.P(...q, d1), F.P(...p, d1), color);
  foot(outer[0], inner[0]);
  foot(inner.at(-1), outer.at(-1));
}

/** Round window or vent: disc with a raised ring. */
function eye(out, F, u, y, r, ring, d, tier, slot, color, fill = glass) {
  const n = tier > 2 ? 14 : 6;
  const at = (k, i, e) => {
    const a = (2 * Math.PI * i) / n;
    return F.P(u + k * Math.cos(a), y + k * Math.sin(a), e);
  };
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(r, i, d + 0.03)), fill);
  for (let i = 0; i < n; i++) {
    quad4(out, slot, at(r, i, d + 0.12), at(ring, i, d + 0.12), at(ring, i + 1, d + 0.12), at(r, i + 1, d + 0.12), color);
    if (tier < 2) continue;
    quad4(out, slot, at(ring, i, d + 0.12), at(ring, i, d), at(ring, i + 1, d), at(ring, i + 1, d + 0.12), color);
    if (tier > 2) quad4(out, slot, at(r, i, d + 0.03), at(r, i, d + 0.12), at(r, i + 1, d + 0.12), at(r, i + 1, d + 0.03), color);
  }
}

/** Horizontal cornice with dentils under it. */
function cornice(out, F, u0, u1, y0, y1, d0, d1, tier, { ends = [0, 0], color = white } = {}) {
  fbox(out, 'render', F, u0 - ends[0], u1 + ends[1], y1 - 0.2, y1, d0, d1, color, { bottom: tier > 0 });
  if (tier < 2) {
    // Walls stop at the foot of the cornice, so its bed stays closed.
    flat(out, 'render', F, u0, u1, y0, y1 - 0.2, d0, whiteLow);
    return;
  }
  fbox(out, 'render', F, u0, u1, y0, y1 - 0.2, d0, d0 + (d1 - d0) * 0.4, whiteLow, { bottom: true });
  if (tier < 3) return;
  const n = Math.max(1, Math.round((u1 - u0) / 0.44));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    fbox(out, 'render', F, u - 0.1, u + 0.1, y1 - 0.38, y1 - 0.2, d0 + (d1 - d0) * 0.4, d1 - 0.1, color, { bottom: true });
  }
}

/** Rustication joints: dark lines a finger proud of the render. */
function joints(out, F, runs, y0, y1, d, tier) {
  if (tier < 2) return;
  const n = Math.round((y1 - y0) / (tier > 2 ? 0.42 : 0.84));
  for (let i = 1; i < n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    for (const [a, b] of runs) flat(out, 'render', F, a, b, y - 0.022, y + 0.022, d + 0.03, joint);
  }
}

/** Smooth or fluted column with base and capital. */
function column(out, x, z, r, y0, y1, tier, { ionic = true, color = white, slot = 'render', F } = {}) {
  const sides = tier > 2 ? 14 : tier > 1 ? 6 : 4;
  const cap = ionic ? 0.42 : 0.3;
  if (tier < 2) {
    lathe(out, slot, [x, z], [[y0, r * 1.05, r * 1.05], [y1, r * 0.9, r * 0.9]], sides, color);
    return;
  }
  lathe(
    out,
    slot,
    [x, z],
    [
      [y0, r * 1.32, r * 1.32],
      [y0 + 0.16, r * 1.32, r * 1.32],
      [y0 + 0.3, r, r],
      [y1 - cap, r * 0.86, r * 0.86],
      ...(ionic ? [] : [[y1 - 0.12, r * 1.2, r * 1.2], [y1, r * 1.2, r * 1.2]]),
    ],
    sides,
    color,
  );
  if (!ionic) return;
  const G = F ?? facade([x, z], [1, 0]);
  const u = F ? 0 : 0;
  // Volutes left and right with the block between them.
  fbox(out, slot, G, u - r * 1.5, u + r * 1.5, y1 - 0.16, y1, -r * 1.15, r * 1.15, color, { bottom: true });
  for (const s of [-1, 1])
    fbox(out, slot, G, u + s * r * 1.22 - 0.13, u + s * r * 1.22 + 0.13, y1 - cap, y1 - 0.16, -r * 1.05, r * 1.05, color, { bottom: true });
  if (tier > 2) fbox(out, slot, G, u - r * 0.95, u + r * 0.95, y1 - cap, y1 - 0.16, -r * 0.9, r * 0.9, whiteLow);
}

/** Balustrade between two posts: rail, foot and turned balusters. */
function balusters(out, F, u0, u1, y0, y1, d, count, tier) {
  if (tier < 3) {
    flat(out, 'render', F, u0, u1, y0, y1, d + 0.1, mix(white, shade, 0.22));
    return;
  }
  fbox(out, 'render', F, u0, u1, y1 - 0.14, y1, d - 0.13, d + 0.13, white, { bottom: true });
  for (let i = 0; i < count; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / count;
    const [x, , z] = F.P(u, 0, d);
    lathe(out, 'render', [x, z], [[y0, 0.07, 0.07], [y0 + (y1 - y0) * 0.35, 0.1, 0.1], [y1 - 0.14, 0.05, 0.05]], 6, white);
  }
}

/** Raking cornice pieces of a pediment, each from its foot to its top. */
function rake(out, F, a, b, h, d0, d1, tier) {
  const p = [a, b, [b[0], b[1] + h], [a[0], a[1] + h]];
  const order = b[0] > a[0] ? [0, 1, 2, 3] : [1, 0, 3, 2];
  const q = order.map((i) => p[i]);
  const at = (k, d) => F.P(q[k][0], q[k][1], d);
  quad4(out, 'render', at(0, d1), at(1, d1), at(2, d1), at(3, d1), white);
  quad4(out, 'render', at(3, d1), at(2, d1), at(2, d0), at(3, d0), white);
  quad4(out, 'render', at(1, d1), at(0, d1), at(0, d0), at(1, d0), whiteLow);
  quad4(out, 'render', at(0, d0), at(0, d1), at(3, d1), at(3, d0), white);
  quad4(out, 'render', at(1, d1), at(1, d0), at(2, d0), at(2, d1), white);
  if (tier > 2) {
    const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const u = q[0][0] + (q[1][0] - q[0][0]) * t;
      const y = q[0][1] + (q[1][1] - q[0][1]) * t;
      fbox(out, 'render', F, u - 0.09, u + 0.09, y - 0.16, y + 0.04, d0, d1 - 0.14, white, { bottom: true });
    }
  }
}

/** Sloped roof face between a foot line and a top line, both left to right seen from outside. */
const slope = (out, a, b, c, d, color = slate) => quad4(out, 'slate', a, b, c, d, color);

/** Bull's-eye dormer standing out of a slope. */
function oxeye(out, F, u, y, d, r, tier) {
  if (tier < 1) return;
  const n = tier > 2 ? 12 : 6;
  const at = (k, i, e) => {
    const a = (2 * Math.PI * i) / n;
    return F.P(u + k * Math.cos(a), y + k * Math.sin(a), e);
  };
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(r * 0.72, i, d + 0.02)), glass);
  if (tier < 2) return;
  for (let i = 0; i < n; i++) {
    quad4(out, 'metal', at(r * 0.72, i, d + 0.1), at(r, i, d + 0.1), at(r, i + 1, d + 0.1), at(r * 0.72, i + 1, d + 0.1), lead);
    quad4(out, 'metal', at(r, i, d + 0.1), at(r, i, d - 1.1), at(r, i + 1, d - 1.1), at(r, i + 1, d + 0.1), lead);
    if (tier > 2)
      quad4(out, 'metal', at(r * 0.72, i, d + 0.02), at(r * 0.72, i, d + 0.1), at(r * 0.72, i + 1, d + 0.1), at(r * 0.72, i + 1, d + 0.02), lead);
  }
  if (tier > 2) fbox(out, 'metal', F, u - r * 1.15, u + r * 1.15, y - r * 1.05, y - r * 0.86, d - 0.9, d + 0.18, lead, { bottom: true });
}

/** Downpipe with its box. */
function drain(out, F, u, y0, y1, d, tier) {
  if (tier < 2) return;
  if (tier < 3) {
    flat(out, 'metal', F, u - 0.08, u + 0.08, y0, y1, d + 0.12, pipe);
    return;
  }
  fbox(out, 'metal', F, u - 0.07, u + 0.07, y0, y1 - 0.3, d, d + 0.16, pipe);
  trim(out, 'metal', F, u - 0.2, u + 0.2, y1 - 0.34, y1, d, d + 0.34, pipe, tier);
}

/** Loggia front between the axis and the fold: arches below, three columns above. */
function front(out, tier) {
  const F = facade([0, 0], [1, 0]);
  const n = tier > 2 ? 12 : tier > 1 ? 6 : 3;
  const u1 = FOLD[0];
  const arches = [4.75, 7.69].map((c) => ({ c, w: 0.955, y0: BASE, spring: 3.46, crown: 4.42 }));
  const door = { c: 0, w: 0.98, y0: BASE, spring: 3.4, crown: 4.38 };
  flat(out, 'granite', F, 0, u1, FOOT, BASE, tier > 1 ? 0.08 : 0, plinth);
  if (tier > 1) quad4(out, 'granite', F.P(0, BASE, 0.08), F.P(u1, BASE, 0.08), F.P(u1, BASE, 0), F.P(0, BASE, 0), plinth);
  if (tier < 1) {
    flat(out, 'render', F, 2, u1, BASE, BAND[1], 0, mix(white, shade, 0.2));
    flat(out, 'render', F, 0, 2, BASE, BAND[1], 0, mix(white, shade, 0.3));
  } else {
    // Half of the door arch, then the two arches of this side.
    const half = headLine(0, door.w, door.spring, door.crown, n * 2).slice(n);
    for (let i = 0; i + 1 < half.length; i++)
      quad4(out, 'render', F.P(...half[i], 0), F.P(...half[i + 1], 0), F.P(half[i + 1][0], BAND[1], 0), F.P(half[i][0], BAND[1], 0), white);
    wall(out, 'render', F, door.w, u1, BASE, BAND[1], 0, white, arches, n);
    joints(out, F, [[door.w + 0.35, 3.5], [6, 6.45], [8.95, u1 - 0.1]], BASE, BAND[0], 0, tier);
    for (const o of arches) {
      reveal(out, 'render', F, o, 0, -0.75, whiteLow, n, false);
      if (tier < 2) continue;
      hood(out, 'render', F, o, 0.3, 0, 0.05, white, n, tier);
      fbox(out, 'render', F, o.c - 0.2, o.c + 0.2, 4.4, 5.58, 0.05, 0.3, white, { bottom: true });
    }
    // Door arch reveal and the porch behind the arches.
    for (let i = 0; i + 1 < half.length; i++)
      quad4(out, 'render', F.P(...half[i], -1), F.P(...half[i + 1], -1), F.P(...half[i + 1], 0), F.P(...half[i], 0), whiteLow);
    quad4(out, 'render', F.P(door.w, BASE, 0), F.P(door.w, BASE, -1), F.P(door.w, door.spring, -1), F.P(door.w, door.spring, 0), whiteLow);
    fan(out, 'glass', [F.P(0, BASE, -1), F.P(door.w, BASE, -1), ...half.slice().reverse().map((p) => F.P(...p, -1))], shade);
    level(out, 'granite', [[0, 0], [door.w, 0], [door.w, -1], [0, -1]], BASE, granite);
    const back = facade([0, -3], [1, 0]);
    flat(out, 'render', back, 3.2, 9.9, BASE, BAND[0], 0, loggia);
    level(out, 'granite', [[3.2, 0], [9.9, 0], [9.9, -3], [3.2, -3]], BASE, granite);
    level(out, 'render', [[3.2, -3], [9.9, -3], [9.9, 0], [3.2, 0]], BAND[0], loggia);
    quad4(out, 'render', [3.2, BASE, 0], [3.2, BASE, -3], [3.2, BAND[0], -3], [3.2, BAND[0], 0], loggia);
    quad4(out, 'render', [9.9, BASE, -3], [9.9, BASE, 0], [9.9, BAND[0], 0], [9.9, BAND[0], -3], loggia);
    for (const c of [4.75, 7.2]) {
      const o = { c, w: 0.55, y0: 1.8, spring: 4.1, crown: 4.35 };
      pane(out, back, o, 0.04, tier, 4);
      if (tier > 1) hood(out, 'render', back, o, 0.14, 0, 0.12, white, 4, tier, 2.3);
    }
  }

  // Band, pedestals and balustrades.
  if (tier > 0) trim(out, 'render', F, 2.9, u1 + 0.02, BAND[0], BAND[1], 0, 0.22, white, tier);
  const columns = [3.37, 6.33, 9.31];
  if (tier < 1) {
    flat(out, 'render', F, 2.9, u1, BAND[1], HEAD, 0, mix(loggia, shade, 0.34));
    flat(out, 'render', F, 2.9, u1, BAND[1], 6.71, 0.06, mix(white, shade, 0.16));
    for (const c of columns) flat(out, 'render', F, c - 0.3, c + 0.3, BAND[1], HEAD, 0.12, white);
    flat(out, 'render', F, 9.95, u1, BAND[1], HEAD, 0.12, white);
  } else {
    fbox(out, 'render', F, 2.87, u1, BAND[1], 5.96, -0.45, 0, white);
    for (const c of columns) {
      fbox(out, 'render', F, c - 0.47, c + 0.47, BAND[1], 5.84, -0.45, 0.1, white);
      column(out, c, -0.24, 0.29, 5.84, HEAD, tier);
    }
    for (const [a, b] of [[3.84, 5.86], [6.8, 8.84]]) {
      balusters(out, F, a + 0.36, b - 0.36, 5.96, 6.71, -0.22, 6, tier);
      if (tier > 1)
        for (const [p, q] of [[a, a + 0.36], [b - 0.36, b]]) fbox(out, 'render', F, p, q, 5.84, 6.71, -0.38, -0.06, white);
    }
    // Corner pier next to the fold, and the porch wall behind the columns.
    fbox(out, 'render', F, 9.95, u1, BAND[1], HEAD, -0.6, 0.02, white);
    joints(out, F, [[9.98, u1 - 0.1]], BAND[1], HEAD, 0.02, tier);
    const back = facade([0, -3], [1, 0]);
    const turn = wallFace([7.2, -3], [9.95, -0.25]);
    flat(out, 'render', back, 2.87, 7.2, DECK, 11.6, 0, loggia);
    flat(out, 'render', turn, 0, turn.length, DECK, 11.6, 0, loggia);
    quad4(out, 'render', [2.87, DECK, 0], [2.87, DECK, -3], [2.87, 11.6, -3], [2.87, 11.6, 0], loggia);
    level(out, 'granite', [[2.87, 0], [9.95, 0], [9.95, -0.25], [7.2, -3], [2.87, -3]], DECK, granite);
    level(out, 'render', [[2.87, -3], [7.2, -3], [9.95, -0.25], [9.95, 0], [2.87, 0]], 11.6, mix(loggia, shade, 0.25));
    for (const [G, us] of [[back, [4.02, 6.12]], [turn, [1.95]]])
      for (const c of us) {
        const o = { c, w: 0.58, y0: DECK + 0.05, spring: 9.42, crown: 9.42 };
        pane(out, G, o, 0.04, tier, 1);
        eye(out, G, c, 10.78, 0.4, 0.68, 0, tier, 'render', white, G === turn ? loggia : glass);
        if (tier < 2) continue;
        hood(out, 'render', G, o, 0.16, 0, 0.12, white, 1, tier, 3.7);
        trim(out, 'render', G, c - 0.85, c + 0.85, 9.58, 9.72, 0, 0.24, white, tier);
      }
    joints(out, back, [[2.9, 3.2], [4.86, 5.25], [6.98, 7.18]], DECK, 10.1, 0, tier);
    joints(out, turn, [[0.02, 1.15], [2.75, turn.length - 0.05]], DECK, 10.1, 0, tier);
  }

  // Entablature, cornice and attic of this side.
  const e1 = 10.74;
  fbox(out, 'render', F, 2.87, e1, HEAD, 12.6, -3.3, 0.05, white, { bottom: tier > 0 });
  if (tier > 1) fbox(out, 'render', F, 2.87, e1, 11.86, 11.95, 0.05, 0.12, white, { bottom: true });
  cornice(out, F, 2.87, e1, 12.6, CORNICE, 0.05, 0.52, tier, { ends: [0, 0.5] });
  const side = facade([e1, 0.05], [0, -1]);
  if (tier > 0) cornice(out, side, 0, 2.6, 12.6, CORNICE, 0, 0.5, tier);
  fbox(out, 'render', F, 2.87, e1, 12.6, tier > 0 ? ATTIC - 0.14 : ATTIC, -0.4, 0.06, white);
  if (tier > 0) fbox(out, 'render', F, 2.87, e1 + 0.06, ATTIC - 0.14, ATTIC, -0.46, 0.14, white, { bottom: tier > 1 });
  fbox(out, 'render', side, 0, 2.6, CORNICE, ATTIC, -0.4, 0, white);
  if (tier > 1)
    for (const c of [3.9, 6.33, 8.5, 10.3]) fbox(out, 'render', F, c - 0.4, c + 0.4, CORNICE, ATTIC + 0.07, -0.42, 0.18, white);
  drain(out, F, 10.28, BASE, 12.48, 0.06, tier);
  drain(out, F, 2.42, 7.2, 12.4, 0.16, tier);

  // Middle bay with its round window, segmental gable and stepped top.
  const M = facade([0, 0.35], [1, 0]);
  const B0 = tier > 0 ? DECK : 5.3;
  flat(out, 'render', M, 0, 1.95, B0, CORNICE, 0, white);
  quad4(out, 'render', M.P(1.95, B0, 0), M.P(1.95, B0, -0.2), M.P(1.95, 14.3, -0.2), M.P(1.95, 14.3, 0), white);
  fbox(out, 'render', F, 1.95, 2.9, B0, 14.1, -0.7, 0.15, white);
  if (tier > 0) fbox(out, 'render', F, 1.9, 3.0, 14.1, 14.26, -0.8, 0.3, white, { bottom: tier > 1 });
  const gable = { c: 0, w: 1.9, spring: 12.98, crown: 13.72 };
  const gn = tier > 1 ? 12 : 6;
  const arc = headLine(0, 1.9, 12.98, 13.72, gn).slice(gn / 2);
  const crown = headLine(0, 2.2, 12.98, 14.04, gn).slice(gn / 2);
  for (let i = 0; i + 1 < arc.length; i++) {
    const G = M;
    // The arc springs just below the cornice line, so its last piece closes as a triangle.
    const foot = [G.P(arc[i][0], CORNICE, 0), G.P(arc[i + 1][0], CORNICE, 0)];
    if (arc[i + 1][1] > CORNICE) quad4(out, 'render', ...foot, G.P(...arc[i + 1], 0), G.P(...arc[i], 0), white);
    else tri(out, 'render', ...foot, G.P(...arc[i], 0), white);
    quad4(out, 'render', G.P(...arc[i], 0.42), G.P(...arc[i + 1], 0.42), G.P(...crown[i + 1], 0.42), G.P(...crown[i], 0.42), white);
    quad4(out, 'render', G.P(...crown[i], 0.42), G.P(...crown[i + 1], 0.42), G.P(...crown[i + 1], -0.2), G.P(...crown[i], -0.2), white);
    if (tier > 0) quad4(out, 'render', G.P(...arc[i], 0), G.P(...arc[i + 1], 0), G.P(...arc[i + 1], 0.42), G.P(...arc[i], 0.42), whiteLow);
  }
  quad4(out, 'render', M.P(1.9, gable.spring, 0.42), M.P(1.9, gable.spring, 0), M.P(2.2, gable.spring, 0), M.P(2.2, gable.spring, 0.42), whiteLow);
  fbox(out, 'render', M, 0, 1.62, 13.4, 14.38, -1.05, -0.06, white);
  if (tier > 0) fbox(out, 'render', M, 0, 1.72, 14.38, 14.52, -1.1, 0.08, white, { bottom: tier > 1 });
  if (tier > 0) eyeHalf(out, M, 10.87, 0.44, 0.74, tier);
  if (tier > 1) {
    trim(out, 'render', M, 1.05, 2.02, 12.72, CORNICE - 0.02, 0, 0.4, white, tier);
    trim(out, 'render', M, 1.4, 1.98, 11.8, 11.96, 0, 0.12, white, tier);
  }
  if (tier > 1) {
    joints(out, M, [[0.85, 1.93]], 9.7, 11.75, 0, tier);
    joints(out, facade([0, 0.15], [1, 0]), [[1.98, 2.25], [2.6, 2.86]], 7.4, 12.5, 0, tier);
    trim(out, 'render', M, 0, 1.2, 9.52, 9.7, 0, 0.42, white, tier);
    trim(out, 'render', M, 0.82, 1.06, 8.9, 9.52, 0, 0.32, white, tier);
    wreath(out, M, tier);
    scroll(out, M, tier);
  }
  if (tier > 0) {
    const s = tier > 1 ? 6 : 3;
    lathe(out, 'metal', [2.36, -0.3], [[14.2, 0.06, 0.06], [22, 0.04, 0.04]], s, pole, { capTop: true });
  }
}

/** Right half of the round window on the axis. */
function eyeHalf(out, F, y, r, ring, tier) {
  const n = tier > 2 ? 8 : tier > 1 ? 6 : 4;
  const at = (k, i, d) => {
    const a = -Math.PI / 2 + (Math.PI * i) / n;
    const u = i === 0 || i === n ? 0 : k * Math.cos(a);
    return F.P(u, y + k * Math.sin(a), d);
  };
  fan(out, 'glass', Array.from({ length: n + 1 }, (_, i) => at(r, i, 0.03)), shade);
  for (let i = 0; i < n; i++) {
    quad4(out, 'render', at(r, i, 0.14), at(ring, i, 0.14), at(ring, i + 1, 0.14), at(r, i + 1, 0.14), white);
    if (tier < 2) continue;
    quad4(out, 'render', at(ring, i, 0.14), at(ring, i, 0), at(ring, i + 1, 0), at(ring, i + 1, 0.14), white);
    quad4(out, 'render', at(r, i, 0.03), at(r, i, 0.14), at(r, i + 1, 0.14), at(r, i + 1, 0.03), white);
  }
  trim(out, 'render', F, 0, 0.16, y + ring - 0.06, y + ring + 0.2, 0, 0.2, white, tier);
  trim(out, 'render', F, ring - 0.05, ring + 0.16, y - 0.13, y + 0.13, 0, 0.18, white, tier);
}

/** Wreath below the segmental gable and the scrollwork on top, right half. */
function wreath(out, F, tier) {
  const n = tier > 2 ? 8 : 4;
  const at = (k, i, d) => {
    const a = -Math.PI / 2 + (Math.PI * i) / n;
    return F.P(i === 0 || i === n ? 0 : k * Math.cos(a), 12.86 + k * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++) {
    quad4(out, 'render', at(0.3, i, 0.12), at(0.5, i, 0.04), at(0.5, i + 1, 0.04), at(0.3, i + 1, 0.12), whiteLow);
    tri(out, 'render', at(0.3, i, 0.12), at(0.3, i + 1, 0.12), F.P(0, 12.86, 0.2), white);
  }
  trim(out, 'render', F, 0.58, 0.72, 12.3, 12.95, 0, 0.1, whiteLow, tier);
}
function scroll(out, F, tier) {
  const top = [
    [0, 15.42],
    [0.14, 15.34],
    [0.2, 15.16],
    [0.42, 15.08],
    [0.56, 14.86],
    [0.86, 14.74],
    [0.96, 14.52],
  ];
  const G = facade([0, F.origin[1] - 0.35], [1, 0]);
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b] = [top[i], top[i + 1]];
    const foot = (p) => [p[0], 14.52];
    // The last piece runs out on the foot line, where front and back close as triangles.
    if (b[1] > foot(b)[1]) {
      quad4(out, 'render', G.P(...foot(a), 0.12), G.P(...foot(b), 0.12), G.P(...b, 0.12), G.P(...a, 0.12), white);
      quad4(out, 'render', G.P(...foot(b), -0.12), G.P(...foot(a), -0.12), G.P(...a, -0.12), G.P(...b, -0.12), white);
    } else {
      tri(out, 'render', G.P(...foot(a), 0.12), G.P(...b, 0.12), G.P(...a, 0.12), white);
      tri(out, 'render', G.P(...b, -0.12), G.P(...foot(a), -0.12), G.P(...a, -0.12), white);
    }
    quad4(out, 'render', G.P(...a, 0.12), G.P(...b, 0.12), G.P(...b, -0.12), G.P(...a, -0.12), white);
  }
}

/** Portico: corner piers, granite columns, broken pediments on three sides. */
function portico(out, tier) {
  const Z = 5.88;
  const F = facade([0, Z], [1, 0]);
  const S = facade([2.83, 0], [0, -1]);
  const su = (z) => -z;
  // Granite plinths carry a pier and a column each; steps rise between them.
  const rim = 0.12;
  const block = (x0, x1, z0, z1) =>
    fbox(out, 'granite', facade([0, z1], [1, 0]), x0, x1, FOOT, BASE, -(z1 - z0), 0, granite);
  block(1.3, 2.83 + rim, 4.95, Z + rim);
  if (tier > 0) {
    block(2.15, 2.83 + rim, 4.05, 4.95);
    block(2.15, 2.83 + rim, 0.08, 0.95);
  } else block(2.15, 2.83 + rim, 0.08, 4.95);
  if (tier > 0) {
    level(out, 'granite', [[0, Z - 0.1], [2.2, Z - 0.1], [2.2, 0.08], [0, 0.08]], 0.6, granite);
    for (let i = 0; i < 4; i++) {
      const z = Z + 0.5 - i * 0.32;
      const y = 0.15 * (i + 1);
      quad4(out, 'granite', [0, i ? y - 0.15 : FOOT, z], [1.3, i ? y - 0.15 : FOOT, z], [1.3, y, z], [0, y, z], granite);
      quad4(out, 'granite', [0, y, z], [1.3, y, z], [1.3, y, z - 0.32], [0, y, z - 0.32], mix(granite, white, 0.12));
    }
    quad4(out, 'granite', [1.3, FOOT, Z + 0.5], [1.3, FOOT, Z + rim], [1.3, 0.6, Z + rim], [1.3, 0.15, Z + 0.5], granite);
    for (let i = 0; i < 3; i++) {
      const z = 1.1 - i * 0.34;
      const y = 0.8 + 0.2 * i;
      quad4(out, 'granite', [0, y - 0.2, z], [1.5, y - 0.2, z], [1.5, y, z], [0, y, z], granite);
      quad4(out, 'granite', [0, y, z], [1.5, y, z], [1.5, y, z - 0.34], [0, y, z - 0.34], granite);
      quad4(out, 'granite', [1.5, y - 0.2, z], [1.5, y - 0.2, 0.08], [1.5, y, 0.08], [1.5, y, z], granite);
    }
  }
  fbox(out, 'render', F, 2.03, 2.83, BASE, 4.95, -0.8, 0, white);
  joints(out, F, [[2.05, 2.81]], BASE, 4.95, 0, tier);
  joints(out, S, [[su(Z) + 0.02, su(Z) + 0.78]], BASE, 4.95, 0, tier);
  const col = (x, z) => column(out, x, z, 0.25, BASE, 4.95, tier, { ionic: false, slot: 'granite', color: granite });
  col(1.62, Z - 0.36);
  col(2.47, 4.5);
  col(2.47, 0.5);

  // Architrave ring, ceiling and cornice.
  fbox(out, 'render', F, 0, 2.83, 4.95, 5.76, -0.72, 0, white, { bottom: tier > 0 });
  fbox(out, 'render', S, su(Z) + 0.72, 0, 4.95, 5.76, -0.72, 0, white, { bottom: tier > 0 });
  if (tier > 0) level(out, 'render', [[0, 0], [2.11, 0], [2.11, Z - 0.72], [0, Z - 0.72]], 5.2, loggia);
  cornice(out, F, 0, 2.83, 5.7, 6.05, 0, 0.42, tier, { ends: [0, 0.42] });
  cornice(out, S, su(Z), 0, 5.7, 6.05, 0, 0.42, tier);
  if (tier > 0) level(out, 'render', [[0, Z], [2.83, Z], [2.83, 0], [0, 0]], 6.05, whiteLow);

  // Broken pediments: raking pieces from each corner, arms between them.
  const wing = (G, c, dir, half) => {
    const a = [c + dir * half, 6.06];
    const b = [c + dir * 0.66, 7.0];
    rake(out, G, a, b, 0.24, -0.5, 0.42, tier);
    const inner = [
      [c + dir * half, 6.05],
      [c + dir * 0.66, 6.05],
      [c + dir * 0.66, 7.02],
    ];
    const p = dir > 0 ? [inner[1], inner[0], inner[2]] : inner;
    tri(out, 'render', G.P(...p[0], 0), G.P(...p[1], 0), G.P(...p[2], 0), whiteLow);
  };
  const mid = su(Z / 2);
  if (tier > 0) {
    wing(F, 0, 1, 3.2);
    wing(S, mid, 1, Z / 2 - 0.05);
    wing(S, mid, -1, Z / 2 + 0.32);
  }
  if (tier > 1) {
    crest(out, F, 0, tier, true);
    crest(out, S, mid, tier, false);
  }

  // Stepped base and dome.
  const cz = Z / 2;
  const slab = (h, y0, y1, color, bottom = false) =>
    fbox(out, 'render', facade([0, cz + h], [1, 0]), 0, h, y0, y1, -(cz + h), 0, color, { bottom });
  slab(2.42, 6.05, 6.75, white);
  if (tier > 0) {
    slab(2.16, 6.75, 7.72, white);
    slab(2.36, 7.72, 7.92, white, tier > 1);
    slab(1.95, 7.92, 8.24, dome);
  } else slab(2.16, 6.75, 8.24, white);
  const s = tier > 2 ? 20 : tier > 1 ? 14 : tier > 0 ? 8 : 6;
  const k = tier > 2 ? 6 : tier > 1 ? 4 : 2;
  halfDome(out, cz, 1.66, 8.24, 1.46, s, k);
  if (tier > 2)
    for (const [G, us] of [[facade([0, cz + 1.95], [1, 0]), [0.95]], [facade([1.95, cz], [0, -1]), [-0.95, 0.95]]])
      for (const u of us) eye(out, G, u, 8.09, 0.09, 0.14, 0, tier, 'render', dome, shade);
}

/** Right half of a dome centred on the axis. */
function halfDome(out, z, r, y0, h, sides, rings) {
  const p = (i, j) => {
    const a = (Math.PI * i) / sides;
    const t = (Math.PI / 2) * (j / rings);
    const q = r * Math.cos(t);
    return [i === 0 || i === sides ? 0 : q * Math.sin(a), y0 + h * Math.sin(t), z + q * Math.cos(a)];
  };
  for (let i = 0; i < sides; i++)
    for (let j = 0; j < rings; j++) {
      if (j === rings - 1) tri(out, 'render', p(i, j), p(i + 1, j), [0, y0 + h, z], dome);
      else quad4(out, 'render', p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), dome);
    }
}

/** Coat of arms filling the gap of a broken pediment. */
function crest(out, G, c, tier, half) {
  const ring = [
    [0, 6.1],
    [0.3, 6.2],
    [0.46, 6.5],
    [0.42, 6.95],
    [0.24, 7.2],
    [0, 7.26],
  ];
  const right = ring.map(([u, y]) => G.P(c + u, y, 0.2));
  const boss = G.P(c, 6.68, 0.36);
  const cream = rgb('c6bfa9');
  for (let i = 0; i + 1 < right.length; i++) {
    tri(out, 'render', right[i], right[i + 1], boss, cream);
    const [a, b] = [ring[i], ring[i + 1]];
    quad4(out, 'render', G.P(c + b[0], b[1], 0.2), G.P(c + a[0], a[1], 0.2), G.P(c + a[0], a[1], -0.1), G.P(c + b[0], b[1], -0.1), cream);
    if (half) continue;
    const m = (p, d) => G.P(c - p[0], p[1], d);
    tri(out, 'render', m(b, 0.2), m(a, 0.2), boss, cream);
    quad4(out, 'render', m(a, 0.2), m(b, 0.2), m(b, -0.1), m(a, -0.1), cream);
  }
  const wingBlock = (d) =>
    fbox(out, 'render', G, c + (d > 0 ? 0.46 : -0.86), c + (d > 0 ? 0.86 : -0.46), 6.06, 6.55, -0.1, 0.12, cream);
  if (tier > 1) wingBlock(1);
  if (tier > 1 && !half) wingBlock(-1);
}

/** Brick field with a framed window on a pavilion wall. */
function framed(out, F, c, w, y0, y1, d, tier, color = white) {
  const o = { c, w, y0, spring: y1, crown: y1 };
  pane(out, F, o, d + 0.03, tier, 1);
  if (tier < 1) return;
  if (tier < 2) {
    for (const [a, b] of [[c - w - 0.2, c - w], [c + w, c + w + 0.2]]) flat(out, 'render', F, a, b, y0 - 0.1, y1 + 0.2, d + 0.06, color);
    return;
  }
  hood(out, 'render', F, o, 0.2, d, d + 0.16, color, 1, tier, y1 - y0);
  trim(out, 'render', F, c - w - 0.28, c + w + 0.28, y0 - 0.16, y0, d, d + 0.26, color, tier);
  trim(out, 'render', F, c - w - 0.16, c + w + 0.16, y0 - 0.42, y0 - 0.16, d, d + 0.14, color, tier);
}

/** Face with two columns, arched middle window, broken pediment and dormer. */
function temple(out, F, c, tier) {
  const n = tier > 2 ? 12 : tier > 1 ? 6 : 3;
  const D = 0.38;
  const h = 2.76;
  // Ground floor.
  const arch = { c, w: 0.7, y0: 1.56, spring: 3.62, crown: 4.32 };
  const sides = [-2.2, 2.2].map((k) => ({ c: c + k, w: 0.29, y0: 1.56, spring: 3.5, crown: 3.5 }));
  if (tier < 1) {
    flat(out, 'render', F, c - 3.72, c + 3.72, BASE, BAND[1], 0, mix(white, shade, 0.16));
    flat(out, 'render', F, c - 3.72, c + 3.72, BAND[1], P_HEAD, 0, white);
    flat(out, 'brick', F, c - h, c + h, BAND[1], P_HEAD, 0.03, mix(brick, white, 0.45));
  } else {
    const list = [sides[0], arch, sides[1]];
    if (tier < 2) {
      flat(out, 'render', F, c - 3.72, c + 3.72, BASE, BAND[1], 0, white);
      for (const o of list) pane(out, F, o, 0.05, tier, n, { color: mix(glass, white, 0.12) });
    } else {
      wall(out, 'render', F, c - 3.72, c + 3.72, BASE, BAND[1], 0, white, list, n);
      for (const o of list) {
        reveal(out, 'render', F, o, 0, -0.3, whiteLow, o === arch ? n : 1);
        pane(out, F, o, -0.3, tier, o === arch ? n : 1);
        trim(out, 'granite', F, o.c - o.w - 0.24, o.c + o.w + 0.24, 1.36, 1.56, 0, 0.26, plinth, tier);
      }
      for (const o of sides) trim(out, 'render', F, o.c - 0.46, o.c + 0.46, 3.66, 3.78, 0, 0.12, white, tier);
      joints(out, F, [[c - 3.7, c - 2.55], [c - 1.85, c - 1.02], [c + 1.02, c + 1.85], [c + 2.55, c + 3.7]], BASE, BAND[0], 0, tier);
      trim(out, 'render', F, c - 0.2, c + 0.2, 4.28, 5.42, 0, 0.3, white, tier);
    }
    // Upper storey: brick field between white piers, a hand deep.
    flat(out, 'brick', F, c - h, c + h, 5.42, P_HEAD, -D, brick);
    for (const [a, b] of [[c - 3.72, c - h], [c + h, c + 3.72]]) {
      flat(out, 'render', F, a, b, BAND[1], P_HEAD, 0, white);
      joints(out, F, [[a + 0.02, b - 0.02]], BAND[1], P_HEAD, 0, tier);
    }
    quad4(out, 'render', F.P(c - h, 5.32, 0), F.P(c - h, 5.32, -D), F.P(c - h, P_HEAD, -D), F.P(c - h, P_HEAD, 0), white);
    quad4(out, 'render', F.P(c + h, 5.32, -D), F.P(c + h, 5.32, 0), F.P(c + h, P_HEAD, 0), F.P(c + h, P_HEAD, -D), white);
    fbox(out, 'render', F, c - h, c + h, 5.32, 5.42, -D, 0, white);
    for (const k of [-1, 1]) {
      const [x, , z] = F.P(c + k * 1.26, 0, -0.06);
      column(out, x, z, 0.27, 5.42, P_HEAD, tier, { F: facade([x, z], F.along) });
      framed(out, F, c + k * 2.12, 0.27, 7.0, 9.52, -D, tier);
    }
    const top = { c, w: 0.54, y0: 6.95, spring: 9.2, crown: 9.74 };
    pane(out, F, top, -D + 0.03, tier, n);
    if (tier > 1) {
      hood(out, 'render', F, top, 0.2, -D, -D + 0.18, white, n, tier, 2.25);
      trim(out, 'render', F, c - 0.84, c + 0.84, 6.78, 6.95, -D, -D + 0.3, white, tier);
      fbox(out, 'render', F, c - 0.6, c + 0.6, 5.66, 6.78, -D, -D + 0.12, white);
      fbox(out, 'render', F, c - 0.15, c + 0.15, 9.7, P_HEAD, -D, -D + 0.32, white);
    } else flat(out, 'render', F, c - 0.6, c + 0.6, 5.66, 6.95, -D + 0.05, white);
  }
  // Entablature with the pediment broken round the bull's-eye.
  flat(out, 'render', F, c - 3.72, c + 3.72, P_HEAD, P_TOP, 0, white);
  if (tier > 0) quad4(out, 'render', F.P(c - h, P_HEAD, -D), F.P(c + h, P_HEAD, -D), F.P(c + h, P_HEAD, 0), F.P(c - h, P_HEAD, 0), whiteLow);
  if (tier > 1) trim(out, 'render', F, c - 3.72, c + 3.72, 10.62, 10.7, 0, 0.07, white, tier);
  const apex = [c, 13.02];
  tri(out, 'render', F.P(c - 3.5, P_TOP, 0), F.P(c + 3.5, P_TOP, 0), F.P(...apex, 0), white);
  if (tier < 1) return;
  for (const k of [-1, 1]) {
    const [a, b] = [c + k * 3.72, c + k * 1.3].sort((p, q) => p - q);
    cornice(out, F, a, b, 11.02, P_TOP, 0, 0.42, tier, { ends: k < 0 ? [0.42, 0] : [0, 0.42] });
    rake(out, F, [c + k * 4.0, 11.3], apex, 0.26, 0, 0.46, tier);
  }
  eye(out, F, c, 11.78, 0.34, 0.56, 0, tier, 'render', white);
}

/** White dormer with a segmental top standing over a pediment. */
function dormer(out, F, c, tier, back = 3.6) {
  const [y0, y1] = [11.6, 14.4];
  const w = 1.24;
  const d = -0.55;
  if (tier < 1) {
    flat(out, 'render', F, c - w, c + w, y0, 14.9, d, mix(white, shade, 0.12));
    return;
  }
  const n = tier > 2 ? 10 : tier > 1 ? 4 : 3;
  const line = headLine(c, w, y1, 15.05, n);
  const cap = headLine(c, w + 0.2, y1, 15.33, n);
  fan(out, 'render', [F.P(c - w, y0, d), F.P(c + w, y0, d), ...line.slice().reverse().map((p) => F.P(...p, d))], white);
  quad4(out, 'render', F.P(c - w, y0, -back), F.P(c - w, y0, d), F.P(c - w, y1, d), F.P(c - w, y1, -back), whiteLow);
  quad4(out, 'render', F.P(c + w, y0, d), F.P(c + w, y0, -back), F.P(c + w, y1, -back), F.P(c + w, y1, d), whiteLow);
  for (let i = 0; i + 1 < cap.length; i++) {
    quad4(out, 'render', F.P(...line[i], d + 0.3), F.P(...line[i + 1], d + 0.3), F.P(...cap[i + 1], d + 0.3), F.P(...cap[i], d + 0.3), white);
    quad4(out, 'metal', F.P(...cap[i], d + 0.3), F.P(...cap[i + 1], d + 0.3), F.P(...cap[i + 1], -back), F.P(...cap[i], -back), lead);
    quad4(out, 'render', F.P(...line[i], d), F.P(...line[i + 1], d), F.P(...line[i + 1], d + 0.3), F.P(...line[i], d + 0.3), whiteLow);
  }
  quad4(out, 'render', F.P(c - w - 0.2, y1, -back), F.P(c - w, y1, -back), F.P(c - w, y1, d + 0.3), F.P(c - w - 0.2, y1, d + 0.3), whiteLow);
  quad4(out, 'render', F.P(c + w, y1, -back), F.P(c + w + 0.2, y1, -back), F.P(c + w + 0.2, y1, d + 0.3), F.P(c + w, y1, d + 0.3), whiteLow);
  const o = { c, w: 0.78, y0: 13.42, spring: 14.26, crown: 14.26 };
  pane(out, F, o, d + 0.03, tier, 1, { bars: 3, rails: 1 });
  if (tier < 2) return;
  hood(out, 'render', F, o, 0.12, d, d + 0.12, white, 1, tier, 0.84);
  for (const k of [-1, 1]) {
    trim(out, 'render', F, c + k * 1.08 - 0.14, c + k * 1.08 + 0.14, 13.2, y1, d, d + 0.2, white, tier);
    const [x, , z] = F.P(c + k * (w + 0.32), 0, d - 0.1);
    fbox(out, 'render', facade([x, z], F.along), -0.3, 0.3, 11.6, 12.75, -0.2, 0.2, white);
  }
}

/** Mansard over a pavilion: a hipped slate roof running back into the main roofs. */
function towerRoof(out, F, width, reach, tier, top = 16.15) {
  const y0 = 12.05;
  const foot = (u, d) => F.P(u, y0, d);
  const up = (u, d) => F.P(u, top, d);
  const [a, b] = [0.3, width - 0.3];
  const [ta, tb] = [2.05, width - 2.05];
  const [f, t] = [-0.45, -2.6];
  slope(out, foot(a, f), foot(b, f), up(tb, t), up(ta, t));
  slope(out, foot(a, -reach), foot(a, f), up(ta, t), up(ta, -reach));
  slope(out, foot(b, f), foot(b, -reach), up(tb, -reach), up(tb, t));
  quad4(out, 'metal', up(ta, t), up(tb, t), up(tb, -reach), up(ta, -reach), lead);
  if (tier < 2) return;
  // Lead ridges along the top edge.
  fbox(out, 'metal', F, ta - 0.1, tb + 0.1, top - 0.22, top + 0.12, t - 0.14, t + 0.14, lead);
  for (const u of [ta, tb]) fbox(out, 'metal', F, u - 0.12, u + 0.12, top - 0.22, top + 0.12, -reach, t, lead);
}

/** Parapet of a pavilion: coping and corner blocks. */
function parapet(out, F, u0, u1, y0, y1, tier, blocks = []) {
  fbox(out, 'render', F, u0, u1, y0, y1, -0.34, 0, white);
  if (tier < 1) return;
  for (const [a, b] of blocks) {
    fbox(out, 'render', F, a, b, y0, 12.5, -0.9, 0.04, white);
    if (tier > 1) fbox(out, 'render', F, a - 0.08, b + 0.08, 12.5, 12.64, -0.98, 0.12, white, { bottom: true });
  }
}

/** Turned pavilion between the front and the street wing. */
function pavilion(out, tier) {
  const I = wallFace(FOLD, ARRIS);
  const F = facade(ARRIS, E);
  const back = facade(P2, [-R2, -R2]);
  const L = I.length;
  for (const [G, a, b] of [[I, 0, L], [F, 0, PAV], [back, 0, 1.3]]) {
    flat(out, 'granite', G, a, b, FOOT, BASE, tier > 1 ? 0.08 : 0, plinth);
    if (tier > 1) quad4(out, 'granite', G.P(a, BASE, 0.08), G.P(b, BASE, 0.08), G.P(b, BASE, 0), G.P(a, BASE, 0), plinth);
  }
  // Inner face towards the forecourt: one brick panel with a window above another.
  const c = L - 1.42;
  const low = { c, w: 0.25, y0: 1.62, spring: 3.44, crown: 3.44 };
  if (tier < 1) {
    flat(out, 'render', I, 0, L, BASE, P_TOP, 0, white);
    flat(out, 'brick', I, c - 0.52, c + 0.52, BAND[1], 10.37, 0.05, mix(brick, shade, 0.15));
  } else {
    wall(out, 'render', I, 0, L, BASE, P_TOP, 0, white, tier > 1 ? [low] : [], 1);
    if (tier > 1) reveal(out, 'render', I, low, 0, -0.28, whiteLow, 1);
    pane(out, I, low, tier > 1 ? -0.28 : 0.05, tier, 1);
    flat(out, 'brick', I, c - 0.52, c + 0.52, BAND[1], 10.37, 0.04, brick);
    framed(out, I, c, 0.23, 6.95, 9.2, 0.05, tier);
    if (tier > 1) {
      trim(out, 'render', I, c - 0.45, c + 0.45, 3.64, 3.76, 0, 0.12, white, tier);
      trim(out, 'granite', I, c - 0.46, c + 0.46, 1.42, 1.62, 0, 0.26, plinth, tier);
      joints(out, I, [[0.05, c - 0.35], [c + 0.35, L]], BASE, BAND[0], 0, tier);
      joints(out, I, [[0.05, c - 0.55], [c + 0.55, L]], BAND[1], P_HEAD, 0, tier);
      trim(out, 'render', I, 0, L, 10.62, 10.7, 0, 0.07, white, tier);
    }
    cornice(out, I, 0, L, 11.02, P_TOP, 0, 0.42, tier);
  }
  parapet(out, I, 0, L - 0.9, P_TOP, 12.05, tier);
  temple(out, F, PAV / 2, tier);
  parapet(out, F, 0, PAV, P_TOP, 11.6, tier, [[0, 1.05], [PAV - 1.05, PAV]]);
  // Return towards the wing.
  flat(out, 'render', back, 0, 1.3, BASE, P_TOP, 0, white);
  if (tier > 0) cornice(out, back, 0, 1.3, 11.02, P_TOP, 0, 0.42, tier);
  joints(out, back, [[0, 1.28]], BASE, P_HEAD, 0, tier);
  dormer(out, F, PAV / 2, tier);
  towerRoof(out, F, PAV, 8.2, tier);
}

/** Street side of a wing: twelve bays, striped below and brick with arched windows above. */
function street(out, tier) {
  const F = facade(P3, E);
  const n = tier > 2 ? 10 : tier > 1 ? 4 : 3;
  const bays = Array.from({ length: 12 }, (_, i) => 1.41 + i * 2.55 + 0.42 * Math.floor(i / 4));
  flat(out, 'granite', F, 0, WING, FOOT, BASE, tier > 1 ? 0.1 : 0, plinth);
  if (tier > 1) quad4(out, 'granite', F.P(0, BASE, 0.1), F.P(WING, BASE, 0.1), F.P(WING, BASE, 0), F.P(0, BASE, 0), plinth);
  if (tier < 1) {
    flat(out, 'render', F, 0, WING, BASE, 5.4, 0, mix(mix(white, brick, 0.16), glass, 0.24));
    flat(out, 'brick', F, 0, WING, 5.4, W_CORNICE[0], 0, mix(mix(brick, white, 0.3), glass, 0.2));
  } else {
    const low = bays.map((c) => ({ c, w: 0.47, y0: 1.43, spring: 4.06, crown: 4.24 }));
    const high = bays.map((c) => ({ c, w: 0.78, y0: 5.78, spring: 8.68, crown: 9.46 }));
    if (tier < 2) {
      flat(out, 'render', F, 0, WING, BASE, 5.4, 0, white);
      flat(out, 'brick', F, 0, WING, 5.4, W_CORNICE[0], 0, brick);
      for (const o of low) pane(out, F, { ...o, spring: 4.24 }, 0.05, tier, 1);
      for (const o of high) {
        pane(out, F, o, 0.07, tier, n);
        const wide = { ...o, w: 1.2, y0: 8.5, crown: 9.88 };
        fan(out, 'render', [F.P(o.c - 1.2, 8.5, 0.035), F.P(o.c + 1.2, 8.5, 0.035), ...headLine(o.c, 1.2, 8.68, wide.crown, n).reverse().map((p) => F.P(...p, 0.035))], white);
      }
    } else {
      wall(out, 'render', F, 0, WING, BASE, 5.4, 0, white, low, 2);
      wall(out, 'brick', F, 0, WING, 5.4, W_CORNICE[0], 0, brick, high, n);
      for (const o of low) {
        reveal(out, 'render', F, o, 0, -0.26, whiteLow, 2);
        pane(out, F, o, -0.26, tier, 2);
        trim(out, 'granite', F, o.c - 0.68, o.c + 0.68, 1.27, 1.43, 0, 0.24, plinth, tier);
        trim(out, 'render', F, o.c - 0.17, o.c + 0.17, 4.34, 5.5, 0, 0.27, white, tier);
      }
      for (const o of high) {
        reveal(out, 'render', F, o, 0, -0.42, white, n);
        pane(out, F, o, -0.42, tier, n, { bars: tier > 2 ? 3 : 1 });
        hood(out, 'render', F, o, 0.42, 0, 0.1, white, n, tier);
        balusters(out, F, o.c - 0.78, o.c + 0.78, 5.9, 6.68, -0.2, tier > 2 ? 6 : 4, tier);
        fbox(out, 'render', F, o.c - 0.98, o.c + 0.98, 5.66, 5.86, -0.36, 0.18, white, { bottom: true });
      }
      // White impost band between the arches.
      let u = 0;
      for (const c of [...bays, WING + 1.2]) {
        if (c - 1.2 > u + 0.03) trim(out, 'render', F, u, Math.min(c - 1.2, WING), 8.55, 8.72, 0, 0.1, white, tier);
        u = c + 1.2;
      }
    }
    for (let i = 0; i <= 12; i++) {
      const a = i ? bays[i - 1] : -1.2;
      const b = i < 12 ? bays[i] : WING + 1.2;
      const m = i === 0 ? 0.42 : i === 12 ? WING - 0.42 : (a + b) / 2;
      const w = i === 0 || i === 12 ? 0.32 : b - a > 2.7 ? 0.62 : 0.3;
      for (let k = 0; k < (tier > 1 ? 5 : 0); k++) flat(out, 'brick', F, m - w, m + w, 1.41 + k * 0.71, 1.64 + k * 0.71, 0.035, brick);
      if (i % 2 === 0 && i > 0 && i < 12) drain(out, F, m, BASE, 10.1, 0.05, tier);
    }
  }
  trim(out, 'render', F, 0, WING, 4.9, 5.16, 0, 0.18, white, tier);
  cornice(out, F, 0, WING, ...W_CORNICE, 0, 0.4, tier);
  // Low parapet with posts, the raised middle bay and the brick strip under the eaves.
  fbox(out, 'render', F, 0, WING, W_CORNICE[1], 11.3, -0.3, 0.04, white);
  flat(out, 'brick', F, 0, WING, W_CORNICE[1], W_EAVE, -0.62, brick);
  if (tier > 0) {
    const mid = WING / 2;
    fbox(out, 'render', F, mid - 1.85, mid + 1.85, 11.3, 12.5, -0.3, 0.08, white);
    fbox(out, 'render', F, mid - 1.6, mid + 1.6, 12.5, 12.64, -0.34, 0.14, white, { bottom: tier > 1 });
    if (tier > 1) for (const k of [-1, 1]) fbox(out, 'render', F, mid + k * 2.35 - 0.5, mid + k * 2.35 + 0.5, 11.3, 11.6, -0.36, 0.1, white);
    if (tier > 1)
      for (let i = 1; i < 12; i++) {
        if (i === 6) continue;
        const m = (bays[i - 1] + bays[i]) / 2;
        const w = i % 4 === 0 ? 0.62 : 0.3;
        if (Math.abs(m - mid) > 3) fbox(out, 'render', F, m - w, m + w, 11.3, 11.52, -0.36, 0.1, white);
      }
  }
}

/** Slate roof of a wing between the pavilions, steep on both sides with a flat top. */
function wingRoof(out, tier) {
  const F = facade(P3, E);
  const s0 = -PAV + 1.5;
  const s1 = WING + 1;
  const far = -(DEEP - 1.3);
  const eave = 10.95;
  slope(out, F.P(s0, W_EAVE, -0.35), F.P(s1, W_EAVE, -0.35), F.P(s1, W_ROOF, -3.4), F.P(s0, W_ROOF, -3.4));
  slope(out, F.P(s1 + END - 1, eave, far - 0.85), F.P(-1.9, eave, far - 0.85), F.P(-1.9, W_ROOF, far + 3.6), F.P(s1 + END - 1, W_ROOF, far + 3.6));
  quad4(out, 'metal', F.P(s0, W_ROOF, -3.4), F.P(s1 + 4.6, W_ROOF, -3.4), F.P(s1 + 4.6, W_ROOF, far + 3.6), F.P(s0, W_ROOF, far + 3.6), lead);
  quad4(out, 'metal', F.P(0, W_EAVE - 0.03, -0.62), F.P(WING, W_EAVE - 0.03, -0.62), F.P(WING, W_EAVE - 0.03, -0.35), F.P(0, W_EAVE - 0.03, -0.35), pipe);
  if (tier > 1) {
    fbox(out, 'metal', F, 0, s1, W_ROOF - 0.22, W_ROOF + 0.12, -3.54, -3.26, lead);
    fbox(out, 'metal', F, 0, WING, W_EAVE - 0.03, W_EAVE + 0.09, -0.4, -0.24, pipe, { bottom: true });
  }
  for (let i = 0; i < 5; i++) oxeye(out, F, 5.2 + i * 5.3, 13.45, -1.28, 0.52, tier);
}

/** Pavilion closing the wing: street face, pedimented end face and hipped roof. */
function endPavilion(out, tier) {
  const F = facade(W2, E);
  const G = facade(W3, [-R2, -R2]);
  const B = facade(W1, N);
  const n = tier > 2 ? 10 : tier > 1 ? 4 : 3;
  const mid = DEEP / 2;
  for (const [K, a, b] of [[F, 0, END], [G, 0, DEEP], [B, 0, 1.3]]) {
    flat(out, 'granite', K, a, b, FOOT, BASE, tier > 1 ? 0.08 : 0, plinth);
    if (tier > 1) quad4(out, 'granite', K.P(a, BASE, 0.08), K.P(b, BASE, 0.08), K.P(b, BASE, 0), K.P(a, BASE, 0), plinth);
  }
  flat(out, 'render', B, 0, 1.3, BASE, P_TOP, 0, white);
  joints(out, B, [[0, 1.28]], BASE, P_HEAD, 0, tier);
  const bay = (K, a, b, centers) => {
    const low = centers.map((c) => ({ c, w: 0.55, y0: 1.5, spring: 3.3, crown: 3.85 }));
    const high = centers.map((c) => ({ c, w: 0.55, y0: 6.6, spring: 8.75, crown: 9.3 }));
    const q = 0.75;
    if (tier < 1) {
      flat(out, 'render', K, a, b, BASE, BAND[1], 0, mix(white, glass, 0.14));
      flat(out, 'brick', K, a, b, BAND[1], P_HEAD, 0, mix(mix(brick, white, 0.3), glass, 0.1));
      return;
    }
    if (tier < 2) {
      flat(out, 'render', K, a, b, BASE, BAND[1], 0, white);
      flat(out, 'brick', K, a + q, b - q, BAND[1], P_HEAD, 0, brick);
      for (const o of [...low, ...high]) pane(out, K, o, 0.05, tier, n);
    } else {
      wall(out, 'render', K, a, b, BASE, BAND[1], 0, white, low, n);
      wall(out, 'brick', K, a + q, b - q, BAND[1], P_HEAD, 0, brick, high, n);
      joints(out, K, [[a, low[0].c - 0.9], [low.at(-1).c + 0.9, b]], BASE, BAND[0], 0, tier);
      for (const o of [...low, ...high]) {
        reveal(out, 'render', K, o, 0, -0.34, white, n);
        pane(out, K, o, -0.34, tier, n);
      }
      for (const o of high) {
        hood(out, 'render', K, o, 0.24, 0, 0.12, white, n, tier, 2.15);
        trim(out, 'render', K, o.c - 0.86, o.c + 0.86, 6.42, 6.6, 0, 0.26, white, tier);
        trim(out, 'render', K, o.c - 0.42, o.c + 0.42, 5.95, 6.42, 0, 0.16, white, tier);
      }
    }
    for (const [p, r] of [[a, a + q], [b - q, b]]) {
      fbox(out, 'render', K, p, r, BAND[1], P_HEAD, -0.1, 0.03, white);
      joints(out, K, [[p + 0.02, r - 0.02]], BAND[1], P_HEAD, 0.03, tier);
    }
  };
  bay(F, 0, END, [END / 2 - 1.9, END / 2, END / 2 + 1.9]);
  bay(G, 0, mid - 3.72, [(mid - 3.72) / 2]);
  bay(G, mid + 3.72, DEEP, [(DEEP + mid + 3.72) / 2]);
  temple(out, G, mid, tier);
  for (const [K, a, b] of [[F, 0, END], [G, 0, mid - 3.72], [G, mid + 3.72, DEEP]]) {
    flat(out, 'render', K, a, b, P_HEAD, P_TOP, 0, white);
    if (tier > 0) cornice(out, K, a, b, 11.02, P_TOP, 0, 0.42, tier, { ends: K === F ? [0.42, 0.42] : [0, 0] });
    if (tier > 0) trim(out, 'render', K, a, b, 5.06, 5.32, 0, 0.14, white, tier);
  }
  parapet(out, F, 0, END, P_TOP, 12.05, tier, [[0, 1], [END - 1, END]]);
  parapet(out, G, 0, mid - 3.72, P_TOP, 12.05, tier, [[0, 1]]);
  parapet(out, G, mid + 3.72, DEEP, P_TOP, 12.05, tier, [[DEEP - 1, DEEP]]);
  if (tier > 1) for (const u of [mid - 3.72, mid + 3.72]) parapet(out, G, u - 0.5, u + 0.5, P_TOP, 11.6, tier, [[u - 0.5, u + 0.5]]);
  // The closing wall of the parapet box towards the yard and the hipped roof.
  const C = facade(W4, [-R2, R2]);
  parapet(out, C, 0, 1.6, P_TOP, 12.05, tier);
  flat(out, 'render', C, 0, 1.6, 11, P_TOP, 0, white);
  dormer(out, G, mid, tier);
  const y0 = 12.02;
  const top = 16.15;
  const [a, b] = [0.4, DEEP - 0.4];
  const [ta, tb] = [2.9, DEEP - 2.9];
  const deep = END + 0.6;
  slope(out, G.P(a, y0, -0.45), G.P(b, y0, -0.45), G.P(tb, top, -2.8), G.P(ta, top, -2.8));
  slope(out, G.P(a, y0, -deep), G.P(a, y0, -0.45), G.P(ta, top, -2.8), G.P(ta, top, -deep + 1.6));
  slope(out, G.P(b, y0, -0.45), G.P(b, y0, -2.4), G.P(tb, top, -deep + 1.6), G.P(tb, top, -2.8));
  tri(out, 'slate', G.P(b, y0, -2.4), G.P(b, y0, -deep), G.P(tb, top, -deep + 1.6), slate);
  slope(out, G.P(b, y0, -deep), G.P(a, y0, -deep), G.P(ta, top, -deep + 1.6), G.P(tb, top, -deep + 1.6));
  quad4(out, 'metal', G.P(ta, top, -2.8), G.P(tb, top, -2.8), G.P(tb, top, -deep + 1.6), G.P(ta, top, -deep + 1.6), lead);
  level(out, 'metal', [G.P(a, 0, -0.3), G.P(b, 0, -0.3), G.P(b, 0, -deep), G.P(a, 0, -deep)].map(([x, , z]) => [x, z]), y0, lead);
  if (tier > 1) fbox(out, 'metal', G, ta - 0.1, tb + 0.1, top - 0.22, top + 0.12, -2.94, -2.66, lead);
  for (const u of [4.3, DEEP - 4.3]) oxeye(out, G, u, 13.5, -1.2, 0.52, tier);
}

/** Courtyard side: brick arcades with a veranda in both storeys. */
function yard(out, tier) {
  const F = facade(W4, [-R2, R2]);
  const n = tier > 2 ? 10 : tier > 1 ? 4 : 3;
  const [u0, u1] = [1.6, YARD];
  const count = 10;
  const step = (u1 - u0) / count;
  const bays = Array.from({ length: count }, (_, i) => u0 + step * (i + 0.5));
  const deep = 2.5;
  flat(out, 'brick', F, 0, u0, BASE, 11, 0, brick);
  flat(out, 'granite', F, 0, u1, FOOT, BASE - 0.1, tier > 1 ? 0.1 : 0, granite);
  if (tier > 1) quad4(out, 'granite', F.P(0, 1.1, 0.1), F.P(u1, 1.1, 0.1), F.P(u1, 1.1, 0), F.P(0, 1.1, 0), granite);
  flat(out, 'brick', F, 0, u0, 1.1, BASE, 0, brick);
  if (tier < 1) {
    flat(out, 'brick', F, u0, u1, 1.1, 5.1, 0, mix(brickDeep, shade, 0.3));
    flat(out, 'render', F, u0, u1, 5.1, 6.5, 0, mix(white, brick, 0.35));
    flat(out, 'brick', F, u0, u1, 6.5, 11, 0, mix(mix(brick, white, 0.25), shade, 0.3));
    return;
  }
  const low = bays.map((c) => ({ c, w: 0.98, y0: 1.1, spring: tier > 1 ? 3.75 : 4.12, crown: 4.12 }));
  const high = bays.map((c) => ({ c, w: 0.92, y0: 6.55, spring: 8.55, crown: 9.47 }));
  wall(out, 'brick', F, u0, u1, 1.1, 5.1, 0, brick, low, tier > 1 ? 4 : 2);
  wall(out, 'brick', F, u0, u1, 5.1, 11, 0, brick, high, n);
  // Verandas: back wall, floor and ceiling of each storey.
  for (const [y0, y1] of [[1.1, 4.9], [5.5, 10.6]]) {
    flat(out, 'brick', F, u0, u1, y0, y1, -deep, brickDeep);
    quad4(out, 'granite', F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, -deep), F.P(u0, y0, -deep), granite);
    quad4(out, 'render', F.P(u0, y1, -deep), F.P(u1, y1, -deep), F.P(u1, y1, 0), F.P(u0, y1, 0), loggia);
    quad4(out, 'brick', F.P(u0, y0, 0), F.P(u0, y0, -deep), F.P(u0, y1, -deep), F.P(u0, y1, 0), brickDeep);
    quad4(out, 'brick', F.P(u1, y0, -deep), F.P(u1, y0, 0), F.P(u1, y1, 0), F.P(u1, y1, -deep), brickDeep);
  }
  for (const [i, c] of bays.entries()) {
    const [o, h] = [low[i], high[i]];
    pane(out, F, { c, w: 0.55, y0: 2, spring: 4.2, crown: 4.2 }, -deep + 0.04, Math.min(tier, 2), 1);
    pane(out, F, { c, w: 0.55, y0: 6.2, spring: 9, crown: 9 }, -deep + 0.04, Math.min(tier, 2), 1);
    if (tier < 2) {
      flat(out, 'render', F, c - 1.2, c + 1.2, 5.75, 6.55, 0.05, white);
      for (const k of [-1, 1]) {
        flat(out, 'render', F, c + k * 1.24 - 0.26, c + k * 1.24 + 0.26, 8.35, 8.6, 0.05, white);
        flat(out, 'render', F, c + k * 1.26 - 0.26, c + k * 1.26 + 0.26, 3.35, 3.8, 0.05, white);
      }
      continue;
    }
    reveal(out, 'brick', F, o, 0, -0.5, brick, 4, false);
    reveal(out, 'render', F, h, 0, -0.5, white, n);
    hood(out, 'render', F, h, 0.3, 0, 0.1, white, n, tier);
    if (tier > 2) hood(out, 'render', F, { ...o, w: 1.08, spring: 4.18, crown: 4.55 }, 0.14, 0, 0.12, white, 4, tier);
    trim(out, 'render', F, c - 0.15, c + 0.15, 4.1, 5.42, 0, 0.26, white, tier);
    trim(out, 'render', F, c - 0.96, c + 0.96, 5.72, 6.55, 0, 0.12, white, tier);
    fbox(out, 'render', F, c - 1, c + 1, 6.42, 6.58, -0.4, 0.22, white, { bottom: true });
    const next = step / 2;
    for (const k of [-1, 1]) {
      const [a, b] = [c + k * 0.98, c + k * next].sort((p, q) => p - q);
      flat(out, 'render', F, a, b, 3.2, 3.75, 0.035, white);
      const [p, q] = [c + k * 1.22, c + k * next].sort((r, s) => r - s);
      trim(out, 'render', F, p, q, 8.36, 8.58, 0, 0.1, white, tier);
    }
    if (i % 2 === 1) drain(out, F, c + next, 1.1, 10.8, 0.12, tier);
  }
  trim(out, 'render', F, 0, u1, 5.1, 5.42, 0, 0.16, white, tier);
  // Dark boarded eaves.
  quad4(out, 'timber', F.P(0, 10.95, 0), F.P(0, 10.92, 0.86), F.P(u1, 10.92, 0.86), F.P(u1, 10.95, 0), pipe);
  flat(out, 'metal', F, 0, u1, 10.92, 11.06, 0.88, pipe);
}

/** Stair block between the courtyards. No open photograph shows it; kept plain. */
function rear(out, tier) {
  const F = facade([Q1[0], REAR], [-1, 0]);
  const S = facade(Q1, [0, -1]);
  const w = Q1[0];
  const d = Q1[1] - REAR;
  const y1 = 11;
  const n = tier > 2 ? 6 : tier > 1 ? 4 : 2;
  for (const [G, len] of [[F, w], [S, d]]) {
    flat(out, 'granite', G, 0, len, FOOT, 1.1, tier > 1 ? 0.1 : 0, granite);
    if (tier > 1) quad4(out, 'granite', G.P(0, 1.1, 0.1), G.P(len, 1.1, 0.1), G.P(len, 1.1, 0), G.P(0, 1.1, 0), granite);
    flat(out, 'brick', G, 0, len, 1.1, y1, 0, tier ? brick : mix(brick, glass, 0.2));
    trim(out, 'render', G, 0, len, 5.1, 5.42, 0, 0.14, white, tier);
    trim(out, 'render', G, 0, len, y1 - 0.4, y1, 0, 0.3, white, tier);
  }
  if (tier > 0)
    for (const c of [2.2, 5.6]) {
      for (const o of [
        { c, w: 0.6, y0: 1.9, spring: 3.9, crown: 4.1 },
        { c, w: 0.7, y0: 6.3, spring: 8.5, crown: 9.2 },
      ]) {
        pane(out, F, o, 0.04, tier, n);
        if (tier > 1) hood(out, 'render', F, o, 0.26, 0, 0.1, white, n, tier);
      }
    }
  const top = 14.4;
  const eave = (x, z) => [x, y1, z];
  slope(out, eave(w + 0.3, REAR - 0.3), eave(0, REAR - 0.3), [0, top, REAR + 4.2], [w - 3.4, top, REAR + 4.2]);
  slope(out, eave(w + 0.3, -12), eave(w + 0.3, REAR - 0.3), [w - 3.4, top, REAR + 4.2], [w - 3.4, top, -12]);
  quad4(out, 'metal', [0, top, -12], [w - 3.4, top, -12], [w - 3.4, top, REAR + 4.2], [0, top, REAR + 4.2], lead);
}

/** High mansard over the crossing of the two wings. */
function mainRoof(out, tier) {
  const top = 18.7;
  const A = [
    [0, -5.2],
    [7, -5.2],
    [10, -8.15],
    [5.4, -12.75],
    [0, -12.75],
  ];
  const Z = [
    [0, -0.36],
    [7.42, -0.36],
    [12.6, -5.5],
    [6.9, -16.4],
    [0, -16.4],
  ];
  const at = ([x, z], y) => [x, y, z];
  const y0 = 13.1;
  slope(out, at(Z[0], y0), at(Z[1], y0), at(A[1], top), at(A[0], top));
  slope(out, at(Z[1], y0), at(Z[2], y0), at(A[2], top), at(A[1], top));
  // The faces over the wings start on their flat tops.
  const w1 = [11.9, -10.05];
  const w2 = [7.3, -14.65];
  tri(out, 'slate', at(Z[2], y0), at(w1, 15.85), at(A[2], top), slate);
  slope(out, at(w1, 15.85), at(w2, 15.85), at(A[3], top), at(A[2], top));
  slope(out, at(w2, 15.85), at([0, -14.65], 15.85), at(A[4], top), at(A[3], top));
  quad4(out, 'slate', at([7.3, -14.65], 14), at([0, -14.65], 14), at([0, -14.65], 15.85), at(w2, 15.85), slate);
  fan(out, 'metal', A.map((p) => at(p, top)), lead);
  if (tier > 1) {
    const F = facade([0, -5.2], [1, 0]);
    fbox(out, 'metal', F, 0, 7.05, top - 0.24, top + 0.14, -0.15, 0.15, lead);
    const G = wallFace(A[1], A[2]);
    fbox(out, 'metal', G, 0, G.length, top - 0.24, top + 0.14, -0.15, 0.15, lead);
    const H = wallFace(A[2], A[3]);
    fbox(out, 'metal', H, 0, H.length, top - 0.24, top + 0.14, -0.15, 0.15, lead);
  }
  const F = facade([0, -2.55], [1, 0]);
  oxeye(out, F, 4.6, 16.05, 0, 0.6, tier);
  if (tier < 1) return;
  // Gabled timber dormer on the axis, right half.
  const D = facade([0, -1.9], [1, 0]);
  flat(out, 'timber', D, 0, 0.72, 14.6, 16.85, 0, patina);
  tri(out, 'timber', D.P(0, 16.85, 0), D.P(0.72, 16.85, 0), D.P(0, 17.3, 0), patina);
  quad4(out, 'timber', D.P(0.72, 14.4, 0), D.P(0.72, 14.4, -3), D.P(0.72, 16.85, -3), D.P(0.72, 16.85, 0), patina);
  quad4(out, 'metal', D.P(0.98, 16.8, 0.24), D.P(0.98, 16.8, -2.6), D.P(0, 17.5, -2.6), D.P(0, 17.5, 0.24), patina);
  quad4(out, 'timber', D.P(0, 17.32, 0.24), D.P(0.98, 16.62, 0.24), D.P(0.98, 16.8, 0.24), D.P(0, 17.5, 0.24), patina);
  quad4(out, 'timber', D.P(0.98, 16.62, -2.6), D.P(0.98, 16.62, 0.24), D.P(0, 17.32, 0.24), D.P(0, 17.32, -2.6), patina);
  quad4(out, 'timber', D.P(0.98, 16.62, 0.24), D.P(0.98, 16.62, -2.6), D.P(0.98, 16.8, -2.6), D.P(0.98, 16.8, 0.24), patina);
  flat(out, 'glass', D, 0, 0.42, 15.1, 16.6, 0.04, glass);
}

/** Sink that moves the recipe onto the mapped outline; side -1 mirrors it. */
function placed(out, side) {
  const p = ([x, y, z]) => [side * x + axis.x, y, z + axis.z];
  const v = ([x, y, z]) => [side * x, y, z];
  const turn = (list) => (side < 0 ? list.slice().reverse() : list);
  return {
    addTriangle: (slot, ref, pts, normal, uv, color) =>
      out.addTriangle(slot, ref, turn(pts.map(p)), v(normal), turn(uv), color),
    addQuad: (slot, ref, pts, normal, uv, color) =>
      out.addQuad(slot, ref, turn(pts.map(p)), v(normal), turn(uv), color),
    addConvexPolygon: (slot, ref, pts, normal, uv, color) =>
      out.addConvexPolygon(slot, ref, turn(pts.map(p)), v(normal), uv, color),
  };
}

function build(out, tier) {
  for (const side of [1, -1]) {
    const half = placed(out, side);
    front(half, tier);
    portico(half, tier);
    pavilion(half, tier);
    street(half, tier);
    wingRoof(half, tier);
    endPavilion(half, tier);
    yard(half, tier);
    rear(half, tier);
    mainRoof(half, tier);
  }
  if (tier > 0) for(const offset of [-3,3])
    lathe(out, 'metal', [axis.x+offset,axis.z-1.32], [[13,.075,.075],[23.4,.045,.045]], tier > 2 ? 6 : 3, pole,{capTop:true});
  if (tier > 0)
    lathe(out, 'metal', [axis.x, axis.z - 0.9], [[14.4, 0.07, 0.07], [24.4, 0.045, 0.045]], tier > 1 ? 6 : 3, pole, { capTop: true });
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
