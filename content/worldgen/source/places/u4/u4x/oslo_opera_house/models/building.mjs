/**
 * Oslo Opera House: Snøhetta's white building at the edge of the fjord. A marble ramp rises out of the
 * water to a plaza, and from the plaza one long tilted roof climbs on both sides of the glass foyer to a
 * terrace round the aluminium stage tower, so visitors walk from the waterline to the top. Behind it
 * stand the lower white and grey workshops round a courtyard.
 *
 * Frame (footprint.json): the anchor is by the stage tower, +X runs east-south-east along the south
 * front to the workshops, +Z south-south-west to the fjord. Y = 0 is about sea level. Plan points follow
 * the mapped parts; roof heights are one tilted plane fitted to the mapped heights and to photographs.
 * The ramp's edge stands a little above the mapped shore and then dips under the water, because the
 * ground there is drawn at sea level. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.82 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  dark: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const WHITE = rgb('ecebe6'),
  EDGE = rgb('f2f1ed'),
  JOINT = rgb('c3c2bb'),
  WET = rgb('b9b9b0'),
  ALU = rgb('dadddf'),
  SEAM = rgb('bfc4c7'),
  SOFFIT = rgb('b9b7b0'),
  FELT = rgb('565b5e'),
  GREY = rgb('8f9698'),
  GLASS = rgb('64878a'),
  DEEP = rgb('41595c'),
  PANE = rgb('3b484d'),
  FRAME = rgb('a9bcbd'),
  COLUMN = rgb('d5dad6');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** One slope: a lean-to roof between a low outer edge and a high inner one along x. */
function lean(out, x0, x1, zLow, yLow, zHigh, yHigh) {
  const p = [
    [x0, yLow, zLow],
    [x1, yLow, zLow],
    [x1, yHigh, zHigh],
    [x0, yHigh, zHigh],
  ];
  quad4(out, 'lead', ...(zLow > zHigh ? p : p.reverse()), LEAD);
}

const FOOT = -4;
// Plan points [x, z] and their heights.
const NORTH = [34.6, -76.6],
  BEAK = [-22.6, -70.1],
  LOW = [-98.4, 2.6],
  TIP = [-107.4, 11.4],
  SOUTH = [-91.8, 32.2],
  BACK = [80.5, 31.8],
  COURT = [72.9, 13.7],
  EAST = [61.6, -13.5];
const BOX = { r: [1.5, -43.5], p: [-56.5, -9.7], q: [-51.1, 19.7], u: [48.7, 20.7] };
const TOP = 20; // the terrace
const PLAZA = 2.2,
  STRIP = 1.8;
const at = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a + (b - a) * t;

/** A flat or tilted face that looks up, whatever the order of its points. */
function up(out, slot, pts, color) {
  const [a, b, c] = pts;
  const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  fan(out, slot, y > 0 ? pts : pts.slice().reverse(), color);
}

/** The facade from plan point a to b, looking left of the way; `len` is its length. */
function along(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { ...facade(a, [(b[0] - a[0]) / len, (b[1] - a[1]) / len]), len };
}

/** A wall with a straight sloping foot and head: bottoms y0, y1 and tops Y0, Y1 at u0 and u1. */
function wall(out, slot, F, [u0, u1], [y0, y1], [Y0, Y1], d, color) {
  const p = [F.P(u0, y0, d), F.P(u1, y1, d), F.P(u1, Y1, d), F.P(u0, Y0, d)];
  if (Y1 - y1 < 0.01) tri(out, slot, p[0], p[1], p[3], color);
  else if (Y0 - y0 < 0.01) tri(out, slot, p[0], p[1], p[2], color);
  else quad4(out, slot, ...p, color);
}

/** Marble joints on a tilted convex face: long lines `gap` apart along `angle` with staggered cross joints. */
function joints(out, pts, angle, gap, detail) {
  if (detail < 3) return;
  const [a, b, c] = pts;
  const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  const y = (x, z) => a[1] - (n[0] * (x - a[0]) + n[2] * (z - a[2])) / n[1] + 0.06;
  const d = [Math.cos(angle), Math.sin(angle)],
    m = [-d[1], d[0]];
  const across = pts.map((p) => p[0] * m[0] + p[2] * m[1]);
  const range = (k) => {
    const hit = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length],
        s = across[i] - k,
        t = across[(i + 1) % pts.length] - k;
      if (s * t < 0) hit.push(mix(p[0] * d[0] + p[2] * d[1], q[0] * d[0] + q[2] * d[1], s / (s - t)));
    });
    return hit.length < 2 ? undefined : [Math.min(...hit) + 0.3, Math.max(...hit) - 0.3];
  };
  const strip = (s0, k0, s1, k1, w) => {
    const [px, pz] = [s0 * d[0] + k0 * m[0], s0 * d[1] + k0 * m[1]],
      [qx, qz] = [s1 * d[0] + k1 * m[0], s1 * d[1] + k1 * m[1]];
    const l = Math.hypot(qx - px, qz - pz),
      [ox, oz] = [(-(qz - pz) / l) * w, ((qx - px) / l) * w];
    up(out, 'marble', [[px - ox, pz - oz], [qx - ox, qz - oz], [qx + ox, qz + oz], [px + ox, pz + oz]].map(([x, z]) => [x, y(x, z), z]), JOINT);
  };
  const first = Math.ceil(Math.min(...across) / gap);
  for (let i = first; i * gap < Math.max(...across); i++) {
    const here = range(i * gap),
      next = range((i + 1) * gap);
    if (here && here[1] - here[0] > 1) strip(here[0], i * gap, here[1], i * gap, 0.05);
    if (!here || !next) continue;
    const [from, to] = [Math.max(here[0], next[0]), Math.min(here[1], next[1])];
    for (let j = Math.ceil(from / 11); j * 11 < to; j++) {
      const s = j * 11 + (((i * 37 + j * 53) % 17) + 17) % 17 * 0.45;
      const lean = ((((i * 13 + j * 7) % 5) + 5) % 5) * 0.35 - 0.7;
      if (s > from + 1 && s + lean < to - 1 && s + lean > from + 1 && s < to - 1) strip(s, i * gap + 0.05, s + lean, (i + 1) * gap - 0.05, 0.04);
    }
  }
}

/** A walkable marble face with its joints. */
function deck(out, pts, detail, angle = 0.25, gap = 4.2) {
  up(out, 'marble', pts, WHITE);
  joints(out, pts, angle, gap, detail);
}

/**
 * The white edge of a roof along plan points [x, z, y]: a fascia hanging `down`, a parapet standing
 * `rise`, and a soffit back to the glass.
 */
function rim(out, line, detail, { down = 1.1, rise = 0.9, thick = 0.5, soffit = 0.9, slot = 'marble', color = EDGE } = {}) {
  const n = line.length;
  const dirs = line.slice(1).map((p, i) => {
    const l = Math.hypot(p[0] - line[i][0], p[1] - line[i][1]);
    return [(p[0] - line[i][0]) / l, (p[1] - line[i][1]) / l];
  });
  // Outward is left of the way: (-dz, dx). Points moved in by t, mitred at the corners.
  const inner = (i, t) => {
    const a = dirs[Math.max(0, i - 1)],
      b = dirs[Math.min(n - 2, i)];
    const s = [-a[1] - b[1], a[0] + b[0]],
      k = (-a[1] * s[0] + a[0] * s[1]) / t;
    return [line[i][0] - s[0] / k, line[i][1] - s[1] / k];
  };
  const far = detail === 0;
  const lift = far ? 0 : rise;
  for (let i = 0; i + 1 < n; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad4(out, slot, at(a, a[2] - down), at(b, b[2] - down), at(b, b[2] + lift), at(a, a[2] + lift), color);
    if (far) continue;
    const [p, q] = [inner(i, thick), inner(i + 1, thick)];
    quad4(out, slot, at(a, a[2] + lift), at(b, b[2] + lift), at(q, b[2] + lift), at(p, a[2] + lift), color);
    quad4(out, slot, at(q, b[2] - 0.05), at(p, a[2] - 0.05), at(p, a[2] + lift), at(q, b[2] + lift), color);
    if (i === 0) quad4(out, slot, at(p, a[2] - 0.05), at(a, a[2] - 0.05), at(a, a[2] + lift), at(p, a[2] + lift), color);
    if (i === n - 2) quad4(out, slot, at(b, b[2] - 0.05), at(q, b[2] - 0.05), at(q, b[2] + lift), at(b, b[2] + lift), color);
    if (!soffit) continue;
    const [r, s] = [inner(i, soffit), inner(i + 1, soffit)];
    quad4(out, slot, at(b, b[2] - down), at(a, a[2] - down), at(r, a[2] - down), at(s, b[2] - down), SOFFIT);
  }
}

/**
 * A run of glass on F from u0 to u1 with sloping foot and head, its mullions `step` apart up close and
 * transoms on every floor.
 */
function glaze(out, F, [u0, u1], [y0, y1], [Y0, Y1], d, detail, { color = GLASS, step = 2.8, floor = 3.2 } = {}) {
  // Its foot goes a little into the floor it stands on.
  const bury = detail === 0 ? 0 : 0.25;
  wall(out, 'glass', F, [u0, u1], [y0 - bury, y1 - bury], [Y0, Y1], d, color);
  if (detail < 2) return;
  const low = (u) => mix(y0, y1, (u - u0) / (u1 - u0)),
    high = (u) => mix(Y0, Y1, (u - u0) / (u1 - u0));
  const gap = detail === 3 ? step : step * 3,
    w = detail === 3 ? 0.05 : 0.09;
  for (let u = u0 + gap / 2; u < u1; u += gap) if (high(u) - low(u) > 0.8) flat(out, 'glass', F, u - w, u + w, low(u), high(u), d + 0.06, FRAME);
  if (detail < 3) return;
  const min = Math.min(y0, y1),
    max = Math.max(Y0, Y1);
  for (let y = min + floor; y < max - 0.6; y += floor) {
    // Where foot < y < head along the run.
    let [a, b] = [u0, u1];
    for (const [p, q, sign] of [[y0, y1, 1], [Y0, Y1, -1]]) {
      const [s, t] = [(y - p) * sign, (y - q) * sign];
      if (s < 0 && t < 0) a = b;
      else if (s < 0) a = Math.max(a, mix(u0, u1, s / (s - t)));
      else if (t < 0) b = Math.min(b, mix(u0, u1, s / (s - t)));
    }
    if (b - a > 1) flat(out, 'glass', F, a, b, y - 0.05, y + 0.05, d + 0.05, FRAME);
  }
}

/** The pale leaning columns seen through the glass, as [foot u, head u] pairs. */
function columns(out, F, list, low, high, d, detail) {
  if (detail < 1) return;
  const w = detail === 1 ? 0.45 : 0.32;
  for (const [a, b] of list) quad4(out, 'marble', F.P(a - w, low(a), d), F.P(a + w, low(a), d), F.P(b + w, high(b), d), F.P(b - w, high(b), d), COLUMN);
}

/** The ramp out of the water, the plaza and the promenade along the south front. */
function ground(out, detail) {
  const n1 = [-121.5, -58.3],
    n2 = [-91.5, -61.9],
    s1 = [-101, 44.5];
  const shore = [[-134.1, -56.8], [-121.7, 14.8], [-120.7, 20.4], [-116.6, 44.5]],
    toe = [[-138.2, -56.3], [-125.8, 14.4], [-124.8, 20.2], [-120.6, 44.5]];
  const inside = [-57.8, -34.4];
  const low = [-97.5, 3.6];
  const RAMP = 0.45,
    UNDER = -1.7;
  // The plaza.
  const main = [at(n1, 2.3), at(n2, 2.25), at(inside, PLAZA), at(low, PLAZA), at(TIP, 2.15)];
  deck(out, main, detail, 0.18);
  deck(out, [at(TIP, 2.15), at(s1, 1.85), at(SOUTH, 2.05)], detail, 0.18);
  // The band that slopes into the fjord, folded where the big roof runs down into it.
  deck(out, [at(shore[0], RAMP), at(shore[1], RAMP), at(TIP, 2.15), at(n1, 2.3)], detail, 1.4, 3.6);
  up(out, 'marble', [at(shore[1], RAMP), at(shore[2], RAMP), at(TIP, 2.15)], WHITE);
  deck(out, [at(TIP, 2.15), at(shore[2], RAMP), at(shore[3], RAMP), at(s1, 1.85)], detail, 1.4, 3.6);
  for (let i = 0; i < 3; i++) up(out, 'marble', [at(shore[i], RAMP), at(shore[i + 1], RAMP), at(toe[i + 1], UNDER), at(toe[i], UNDER)], WET);
  // Its two ends and the walls to the water.
  const skirt = (line) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, ya] = line[i],
        [b, yb] = line[i + 1];
      const F = along(a, b);
      wall(out, 'marble', F, [0, F.len], [FOOT, FOOT], [ya, yb], 0, EDGE);
    }
  };
  skirt([[n2, 2.25], [n1, 2.3], [shore[0], RAMP], [toe[0], UNDER]]);
  skirt([[toe[3], UNDER], [shore[3], RAMP], [s1, 1.85], [[18, 44.5], STRIP], [[34, 44.5], 0.25], [[36.5, 44.5], -0.8], [[36.5, 31.6], -0.8]]);
  skirt(toe.map((p) => [p, UNDER]));
  // The promenade and the ramp down to the beach.
  up(out, 'marble', [at(SOUTH, 2.05), at(s1, 1.85), at([-86, 44.5], STRIP), at([-86, 30.6], STRIP)], WHITE);
  deck(out, [at([-86, 30.6], STRIP), at([-86, 44.5], STRIP), at([18, 44.5], STRIP), at([18, 30.6], STRIP)], detail, 0, 3.5);
  up(out, 'marble', [at([18, 30.6], STRIP), at([18, 44.5], STRIP), at([34, 44.5], 0.25), at([34, 30.6], 0.25)], WHITE);
  up(out, 'marble', [at([34, 30.6], 0.25), at([34, 44.5], 0.25), at([36.5, 44.5], -0.8), at([36.5, 30.6], -0.8)], WHITE);
  if (detail < 2) return;
  // Long low ledges to sit on.
  const ledge = (a, b, ya, yb, h) => {
    const F = along(a, b);
    for (const [p, q, s] of [[0, F.len, 0]]) {
      quad4(out, 'marble', F.P(p, ya - 0.1, s), F.P(q, yb - 0.1, s), F.P(q, yb + h, s), F.P(p, ya + h, s), EDGE);
      quad4(out, 'marble', F.P(q, yb - 0.1, s - 0.8), F.P(p, ya - 0.1, s - 0.8), F.P(p, ya + h, s - 0.8), F.P(q, yb + h, s - 0.8), EDGE);
      quad4(out, 'marble', F.P(p, ya + h, s), F.P(q, yb + h, s), F.P(q, yb + h, s - 0.8), F.P(p, ya + h, s - 0.8), EDGE);
      quad4(out, 'marble', F.P(p, ya - 0.1, s - 0.8), F.P(p, ya - 0.1, s), F.P(p, ya + h, s), F.P(p, ya + h, s - 0.8), EDGE);
      quad4(out, 'marble', F.P(q, yb - 0.1, s), F.P(q, yb - 0.1, s - 0.8), F.P(q, yb + h, s - 0.8), F.P(q, yb + h, s), EDGE);
    }
  };
  ledge([-122.6, -32], [-119.4, -18], 1.15, 1.15, 0.4);
  ledge([-112, -26], [-111, -10], 2.24, 2.2, 0.35);
  ledge([-108.6, 34], [-106.4, 42.6], 1.3, 1.3, 0.35);
}

/** The footbridge to the quay in the north, a white trough. */
function bridge(out, detail) {
  const a = [-105.8, -60.1],
    b = [-112.1, -59.4],
    c = [-114.7, -82.3],
    d = [-108.4, -82.3];
  const [Y, y] = [2.27, 0.9];
  up(out, 'marble', [at(a, Y), at(b, Y), at(c, y), at(d, y)], WHITE);
  // Its last metres dip into the quay.
  const [e, f] = [[-115.2, -86.5], [-108.9, -86.5]];
  up(out, 'marble', [at(c, y), at(d, y), at(f, -0.6), at(e, -0.6)], WHITE);
  const face = (p, q, low, h0, h1) => {
    const F = along(p, q);
    wall(out, 'marble', F, [0, F.len], [low, low], [h0, h1], 0, EDGE);
  };
  face(f, e, -1.5, -0.6, -0.6);
  face(d, f, -1.5, y, -0.6);
  face(e, c, -1.5, -0.6, y);
  face(c, d, -1.5, y - 0.9, y - 0.9);
  face(b, a, Y - 0.9, Y, Y);
  for (const [p, q, flip] of [[a, d, true], [b, c, false]]) {
    const F = flip ? along(q, p) : along(p, q);
    const [y0, y1] = flip ? [y, Y] : [Y, y];
    wall(out, 'marble', F, [0, F.len], [y0 - 0.9, y1 - 0.9], [y0 + 1.1, y1 + 1.1], 0, EDGE);
    if (detail === 0) continue;
    quad4(out, 'marble', F.P(0, y0 + 1.1, 0), F.P(F.len, y1 + 1.1, 0), F.P(F.len, y1 + 1.1, -0.45), F.P(0, y0 + 1.1, -0.45), EDGE);
    quad4(out, 'marble', F.P(F.len, y1, -0.45), F.P(0, y0, -0.45), F.P(0, y0 + 1.1, -0.45), F.P(F.len, y1 + 1.1, -0.45), EDGE);
    const [e0, e1] = [F.P(0, 0, 0), F.P(0, 0, -0.45)];
    const E = along([e1[0], e1[2]], [e0[0], e0[2]]);
    if (flip) wall(out, 'marble', E, [0, E.len], [y - 0.9, y - 0.9], [y + 1.1, y + 1.1], 0, EDGE);
    const [f0, f1] = [F.P(F.len, 0, 0), F.P(F.len, 0, -0.45)];
    const G = along([f0[0], f0[2]], [f1[0], f1[2]]);
    if (!flip) wall(out, 'marble', G, [0, G.len], [y - 0.9, y - 0.9], [y + 1.1, y + 1.1], 0, EDGE);
  }
  quad4(out, 'marble', at(c, y - 0.9), at(d, y - 0.9), at(a, Y - 0.9), at(b, Y - 0.9), SOFFIT);
}

/** The tilted roof: two wings past the foyer up to the terrace, with the white edge round them. */
function bigRoof(out, detail) {
  const [a, t, s] = [at(LOW, 3), at(TIP, 2.15), at(SOUTH, 2.05)];
  const [p, q, r, u] = [at(BOX.p, 9.4), at(BOX.q, 7), at(BOX.r, TOP), at(BOX.u, TOP)];
  const c = [56.7, TOP, 31.8],
    b = at(BEAK, TOP);
  for (const face of [[t, s, a], [a, s, q], [a, q, p], [a, p, r, b], [s, c, u, q]]) {
    if (face.length === 3) deck(out, face, detail, 0.7);
    else {
      deck(out, face.slice(0, 3), detail, face[0] === a ? -0.76 : 0);
      deck(out, [face[0], face[2], face[3]], detail, face[0] === a ? -0.76 : 0);
    }
  }
  // The wings run on a metre under the foyer's glass.
  const under = [[-55.3, 9.4, -9.3], [-50.1, 7, 18.8], [2.1, 19.9, -42.4], [47.6, 19.9, 19.7]];
  up(out, 'marble', [p, q, under[1], under[0]], WHITE);
  up(out, 'marble', [r, p, under[0], under[2]], WHITE);
  up(out, 'marble', [q, u, under[3], under[1]], WHITE);
  const w = 47.9;
  deck(out, [r, b, at(NORTH, TOP), at(EAST, TOP), [w, TOP, -13.5]], detail, 0.6, 5);
  deck(out, [r, [w, TOP, -13.5], [w, TOP, 13.7]], detail, 0.6, 5);
  deck(out, [r, [w, TOP, 13.7], u], detail, 0.6, 5);
  deck(out, [[w, TOP, 13.7], at(COURT, TOP), at(BACK, TOP), c, u], detail, 0.6, 5);
  rim(out, [[...EAST, TOP], [...NORTH, TOP], [...BEAK, TOP], [...LOW, 3], [...TIP, 2.15]], detail, { rise: 0.85 });
  rim(out, [[...SOUTH, 2.05], [56.7, 31.8, TOP], [...BACK, TOP], [...COURT, TOP]], detail, { rise: 0.85 });
}

/** The low foyer under the north-west edge of the roof, on the plaza and on the marble wedge. */
function foyer(out, detail) {
  const n2 = [-91.5, -61.9],
    K = [-58.7, -35.3],
    HIGH = 11.5;
  const d = detail === 0 ? 0 : -0.75;
  const F = along(BEAK, LOW);
  const head = (u) => TOP - 1.1 - (17 * u) / F.len;
  const k = Math.hypot(K[0] - BEAK[0], K[1] - BEAK[1]);
  // The wedge that climbs beside the glass to the beak.
  const wedgeTop = [at(n2, 2.25), at([-57.8, -34.4], PLAZA), at([-21.6, -69.2], HIGH), at(BEAK, HIGH)];
  deck(out, [wedgeTop[0], wedgeTop[1], wedgeTop[2]], detail, 0.68);
  up(out, 'marble', [wedgeTop[0], wedgeTop[2], wedgeTop[3]], WHITE);
  const foot = (u) => (u < k ? mix(HIGH, PLAZA, u / k) : PLAZA);
  const end = F.len * ((TOP - 1.1 - PLAZA) / 17);
  glaze(out, F, [detail === 0 ? 0 : -0.48, k], [HIGH, PLAZA], [head(0), head(k)], d, detail, { color: DEEP });
  glaze(out, F, [k, end], [PLAZA, PLAZA], [head(k), PLAZA], d, detail, { color: DEEP });
  columns(out, F, [[30, 27], [36, 40], [49, 46], [55, 59], [68, 66], [73, 76]], foot, head, d + 0.14, detail);
  if (detail > 1) for (const u of [66, 69.4, 72.8]) flat(out, 'glass', F, u - 1.5, u + 1.5, PLAZA, PLAZA + 2.6, d + 0.1, PANE);
  // The north wall along the street: marble under the wedge's line, glass above it to a point.
  const N = along(NORTH, BEAK);
  const tip = N.len - 43;
  const slope = (u) => mix(TOP - 1.1, HIGH, (u - tip) / 43);
  const face = 0;
  wall(out, 'marble', N, [0, tip], [FOOT, FOOT], [TOP - 1.1, TOP - 1.1], face, EDGE);
  wall(out, 'marble', N, [tip, N.len], [FOOT, FOOT], [TOP - 1.1, HIGH], face, EDGE);
  const last = N.len - (detail === 0 ? 0 : 0.84),
    back = detail === 0 ? 0 : -0.3;
  tri(out, 'glass', N.P(tip, TOP - 1.1, back), N.P(last, slope(last), back), N.P(last, TOP - 1.1, back), DEEP);
  if (detail > 0) quad4(out, 'marble', N.P(tip, TOP - 1.1, face), N.P(N.len, HIGH, face), N.P(N.len, HIGH, face - 0.6), N.P(tip, TOP - 1.1, face - 0.6), WHITE);
  const M = along(BEAK, n2);
  wall(out, 'marble', M, [0, M.len], [FOOT, FOOT], [HIGH, 2.25], face, EDGE);
  if (detail === 0) return;
  // Low window slots by the canal, and the wall's marble courses.
  for (const [u0, u1, y0, y1] of [[14, 23, 1.6, 3.4], [32, 43, 1.4, 3.1]]) flat(out, 'glass', M, u0, u1, y0, y1, face + 0.07, PANE);
  for (const [u0, u1] of [[4, 12], [20, 30], [36, 45]]) flat(out, 'glass', N, u0, u1, 1.6, 3.6, face + 0.07, PANE);
  if (detail === 3) {
    for (let y = 1.5; y < 18; y += 1.65) {
      const u1 = y < HIGH ? N.len : tip + (43 * (TOP - 1.1 - y)) / (TOP - 1.1 - HIGH);
      flat(out, 'marble', N, 0.2, u1 - 0.3, y - 0.03, y + 0.03, face + 0.05, JOINT);
      if (y < HIGH - 0.4) flat(out, 'marble', M, 0.1, (M.len * (HIGH - y)) / (HIGH - 2.25) - 0.4 > M.len ? M.len : (M.len * (HIGH - y)) / (HIGH - 2.25) - 0.4, y - 0.03, y + 0.03, face + 0.05, JOINT);
    }
  }
}

/** The tall glass foyer with the roof over it. */
function glassBox(out, detail) {
  const { p, q, r, u } = BOX;
  const [HP, HQ] = [24, 22.6];
  up(out, 'marble', [at(p, HP), at(q, HQ), at(u, TOP)], WHITE);
  up(out, 'marble', [at(p, HP), at(u, TOP), at(r, TOP)], WHITE);
  joints(out, [at(p, HP), at(q, HQ), at(u, TOP)], 0.1, 5, detail);
  joints(out, [at(p, HP), at(u, TOP), at(r, TOP)], 0.1, 5, detail);
  rim(out, [[...r, TOP], [...p, HP], [...q, HQ], [...u, TOP]], detail, { down: 1.15, rise: 0.35 });
  const d = detail === 0 ? 0 : -0.6,
    drop = 1.15;
  // Each run: foot heights on the tilted roof, heads under the fascia, and what the corners take off its ends.
  const run = (a, b, foot, head, cut, options) => {
    const F = along(a, b);
    const gap0 = head[0] - foot[0],
      gap1 = head[1] - foot[1];
    const at0 = gap0 < 0 ? -gap0 / (gap1 - gap0) : 0,
      at1 = gap1 < 0 ? gap0 / (gap0 - gap1) : 1;
    const t0 = Math.max(at0, (-d * cut[0]) / F.len),
      t1 = Math.min(at1, 1 + (d * cut[1]) / F.len);
    glaze(out, F, [t0 * F.len, t1 * F.len], [mix(...foot, t0), mix(...foot, t1)], [mix(...head, t0), mix(...head, t1)], d, detail, options);
    return { F, foot: (v) => mix(...foot, v / F.len), head: (v) => mix(...head, v / F.len) };
  };
  const nw = run(r, p, [TOP, 9.4], [TOP - drop, HP - drop], [0, 0.7], {});
  columns(out, nw.F, [[52, 49], [59, 63]], nw.foot, nw.head, d + 0.14, detail);
  const w = run(p, q, [9.4, 7], [HP - drop, HQ - drop], [0.7, 0.83], {});
  columns(out, w.F, [[5.5, 2.5], [8.5, 11.5], [21, 18], [24, 27]], w.foot, w.head, d + 0.14, detail);
  const s = run(q, u, [7, TOP], [HQ - drop, TOP - drop], [0.83, 0], { color: rgb('6d8482') });
  columns(out, s.F, [[6, 3], [9, 14], [27, 25]], s.foot, s.head, d + 0.14, detail);
}

/** The glass front on the promenade, under the south edge of the roof, up to the workshops. */
function southFront(out, detail) {
  const F = facade([0, 31.8], [1, 0]);
  const head = (x) => 2.05 + (17.95 * (x + 91.8)) / 148.5 - 1.1;
  const d = detail === 0 ? 0.2 : -0.8;
  const start = -91.8 + ((STRIP + 1.1 - 2.05) * 148.5) / 17.95;
  glaze(out, F, [start, 31.6], [STRIP, STRIP], [STRIP, head(31.6)], d, detail, { color: rgb('566766') });
  columns(out, F, [[-52, -50], [-34, -31], [-14, -11]], () => STRIP, head, d + 0.14, detail);
  // Where the promenade slopes down to the beach the glass stands on a marble foot.
  flat(out, 'marble', F, 17.6, 31.6, FOOT, STRIP + 0.15, d + 0.1, EDGE);
  // The first white bay of the workshops closes it.
  wall(out, 'metal', F, [31.6, 56.7], [FOOT, FOOT], [head(31.6), TOP - 1.1], 0, ALU);
  if (detail > 0) {
    const E = facade([31.6, 31.8], [0, 1]);
    flat(out, 'metal', E, -0.9, 0, FOOT, head(31.6), 0, ALU);
  }
  wall(out, 'metal', F, [56.7, 80.5], [FOOT, FOOT], [TOP - 1.1, TOP - 1.1], 0, ALU);
  wall(out, 'metal', F, [80.5, 106.9], [FOOT, FOOT], [17.5, 17.5], 0, ALU);
}

/** The stage tower and the smaller one: aluminium walls round a sunk dark roof. */
function towers(out, detail) {
  for (const [x0, x1, z0, z1, y, Y, sink] of [
    [-10, 14, -18.6, 11.7, 18.5, 35, 0.9],
    [12.1, 32.6, -57.8, -35, 19.6, 25, 0.6],
  ]) {
    const big = Y > 30;
    // The big tower's west wall leans in a little.
    const lean = big ? 1.3 : 0;
    const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]],
      k = [[x0 + lean, z0], [x1, z0], [x1, z1], [x0 + lean, z1]];
    const order = [[0, 3], [3, 2], [2, 1], [1, 0]];
    for (const [i, j] of order) quad4(out, 'metal', at(c[i], y), at(c[j], y), at(k[j], Y), at(k[i], Y), ALU);
    if (detail === 0) {
      up(out, 'dark', k.map((p) => at(p, Y)), FELT);
      continue;
    }
    const t = 0.6;
    const m = [[x0 + lean + t, z0 + t], [x1 - t, z0 + t], [x1 - t, z1 - t], [x0 + lean + t, z1 - t]];
    for (const [i, j] of order) {
      quad4(out, 'metal', at(k[i], Y), at(k[j], Y), at(m[j], Y), at(m[i], Y), EDGE);
      quad4(out, 'metal', at(m[j], Y - sink), at(m[i], Y - sink), at(m[i], Y), at(m[j], Y), SEAM);
    }
    up(out, 'dark', m.map((p) => at(p, Y - sink)), FELT);
    if (detail < 2) continue;
    // Panel seams.
    for (let h = y + 2.6; h < Y - 0.6; h += detail === 3 ? 1.5 : 3) {
      const s = lean * ((h - y) / (Y - y));
      for (const [i, j] of order) {
        const [a, b] = [c[i], c[j]].map(([x, z]) => [x === x0 ? x + s : x, z]);
        const F = along(a, b);
        flat(out, 'metal', F, 0.1, F.len - 0.1, h - 0.05, h + 0.05, 0.06, SEAM);
      }
    }
    if (detail === 3 && big) {
      abox(out, 'metal', [2, Y - sink - 0.1, -8], [7, Y - sink + 0.8, -3], GREY);
      abox(out, 'metal', [-4, Y - sink - 0.1, 2], [0, Y - sink + 0.7, 5], GREY);
    }
  }
}

/** Rows of windows on a white wall: single panes up close, broken strips from farther off. */
function windows(out, F, [u0, u1], rows, detail, d, step = 3.3) {
  for (const [r, [y0, y1]] of rows.entries()) {
    if (detail < 2) {
      flat(out, 'glass', F, u0 + 1, u1 - 1, y0, y1, d + 0.12, PANE);
      continue;
    }
    const n = Math.floor((u1 - u0) / step);
    let from;
    for (let i = 0; i <= n; i++) {
      const open = i < n && (i * 7 + r * 5) % 6 !== 0;
      const u = u0 + ((u1 - u0) * i) / n;
      if (detail === 3) {
        if (open) flat(out, 'glass', F, u + 0.35, u + (u1 - u0) / n - 0.35, y0, y1, d + 0.06, PANE);
      } else if (open && from === undefined) from = u;
      else if (!open && from !== undefined) {
        flat(out, 'glass', F, from + 0.4, u - 0.4, y0, y1, d + 0.08, PANE);
        from = undefined;
      }
    }
  }
}

/** The workshops: a grey block to the street, a white one to the south, a raised storey round the court. */
function workshops(out, detail) {
  const LOWER = 15,
    MID = 18,
    HIGH = 23;
  const base = FOOT;
  // The street block.
  const f1 = [[92.5, -31.8], [94.2, -43.6], [88.2, -78.8], [34.5, -78.8], [34.5, -76.4]];
  up(out, 'dark', [at(f1[3], LOWER), at(f1[2], LOWER), at(f1[1], LOWER), at(f1[0], LOWER), at([53.6, -31.4], LOWER), at([34.5, -76.4], LOWER)], FELT);
  for (let i = 0; i + 1 < f1.length; i++) {
    const F = along(f1[i], f1[i + 1]);
    wall(out, i === 2 ? 'glass' : 'metal', F, [0, F.len], [base, base], [LOWER - 0.6, LOWER - 0.6], 0, i === 2 ? GREY : ALU);
    if (i === 2 && detail > 1) {
      const gap = detail === 3 ? 1.6 : 4.8;
      for (let u = gap / 2; u < F.len; u += gap) flat(out, 'metal', F, u - 0.12, u + 0.12, 3.4, LOWER - 0.8, 0.12, ALU);
      for (const y of [3.4, 7.2, 11]) flat(out, 'metal', F, 0.1, F.len - 0.1, y - 0.2, y + 0.2, 0.07, SEAM);
    }
    if (i === 1) windows(out, F, [1.5, F.len - 1.5], [[2, 3.6], [6, 7.6], [10, 11.6]], detail, 0);
  }
  rim(out, f1.map(([x, z]) => [x, z, LOWER]), detail, { down: 0.6, rise: 0.6, thick: 0.4, soffit: 0, slot: 'metal' });
  // Rooflights.
  if (detail > 0)
    for (const x of [46, 58, 70, 82]) {
      const [z0, z1] = [-74 , -48];
      abox(out, 'glass', [x - 2, LOWER - 0.1, z0], [x + 2, LOWER + 0.7, z1], rgb('7f929a'), { bottom: false });
    }
  // The wall from the terrace down to this block, above its roof.
  const T = along(EAST, NORTH);
  wall(out, 'marble', T, [0, T.len], [LOWER - 0.6, LOWER - 0.6], [TOP - 1.1, TOP - 1.1], 0, EDGE);
  // The white block, its top storeys leaning out over the canal side.
  const ends = [[110.8, 31.8], [100, -31.9]];
  up(out, 'dark', [at([53.6, -31.9], MID), at(ends[1], MID), at([103.1, -13.5], MID), at([61.1, -13.5], MID)], GREY);
  up(out, 'dark', [at([72.4, 13.7], MID), at([107.7, 13.7], MID), at(ends[0], MID), at([80, 31.8], MID)], GREY);
  const O = along(ends[0], ends[1]);
  wall(out, 'metal', O, [0, O.len], [10, 10], [MID - 0.5, MID - 0.5], 0, ALU);
  windows(out, O, [2, O.len - 2], [[11.6, 13.2], [14.8, 16.4]], detail, 0);
  const I = along([106.9, 31.8], [96.1, -31.9]);
  wall(out, 'metal', I, [0, I.len], [base, base], [10.05, 10.05], 0, ALU);
  windows(out, I, [2, I.len - 2], [[1.8, 3.5], [5, 6.6], [7.8, 9.2]], detail, 0);
  quad4(out, 'metal', at([106.9, 31.8], 10), at([96.1, -31.9], 10), at(ends[1], 10), at(ends[0], 10), SOFFIT);
  const S = facade([0, 31.8], [1, 0]);
  flat(out, 'metal', S, 106.9, 110.8, 10, MID - 0.5, 0, ALU);
  const N = facade([0, -31.9], [-1, 0]);
  flat(out, 'metal', N, -100, -54.1, LOWER - 0.5, MID - 0.5, 0, ALU);
  flat(out, 'metal', N, -100, -96.1, 10, LOWER - 0.5, 0, ALU);
  flat(out, 'metal', N, -96.1, -92.3, base, LOWER - 0.5, 0, ALU);
  rim(out, [[...BACK, MID], [110.8, 31.8, MID], [100, -31.9, MID], [54, -31.9, MID]], detail, { down: 0.5, rise: 0.5, thick: 0.4, soffit: 0, slot: 'metal' });
  // Back of the terrace above it.
  const B = along(BACK, COURT);
  wall(out, 'marble', B, [0, B.len], [MID - 0.5, MID - 0.5], [TOP - 1.1, TOP - 1.1], 0, EDGE);
  // South windows.
  const rows = [[1.7, 3.3], [5, 6.4], [7.8, 9.6], [12.8, 14.8]];
  windows(out, S, [33, 56], rows.slice(0, 3), detail, 0);
  windows(out, S, [56.6, 80], rows, detail, 0);
  windows(out, S, [80.8, 106.4], rows, detail, 0);
  // The raised storey round the courtyard.
  const [x0, x1, z0, z1] = [47.9, 77.2, -13.6, 13.8];
  const c = { x0: 49, x1: 76.4, z0: -11.6, z1: 12.4 };
  const e0 = [106.9, z0],
    e1 = [111.6, z1];
  const W = facade([x0, 0], [0, 1]);
  flat(out, 'metal', W, z0, z1, TOP - 0.4, HIGH, 0, ALU);
  const s = facade([0, z1], [1, 0]),
    n = facade([0, z0], [-1, 0]);
  flat(out, 'metal', s, x0, e1[0], MID - 0.5, HIGH, 0, ALU);
  flat(out, 'metal', n, -e0[0], -x0, MID - 0.5, HIGH, 0, ALU);
  const E = along(e1, e0);
  wall(out, 'metal', E, [0, E.len], [MID - 0.5, MID - 0.5], [HIGH, HIGH], 0, ALU);
  quad4(out, 'metal', at([107.6, z1], MID - 0.5), at([102.9, z0], MID - 0.5), at(e0, MID - 0.5), at(e1, MID - 0.5), SOFFIT);
  if (detail > 1) flat(out, 'glass', s, x1 + 2, e1[0] - 3, MID + 1.2, MID + 3.4, 0.07, GREY);
  // Its roof: a white frame round the court and a grey field beyond.
  up(out, 'metal', [[x0, HIGH, z0], [x0, HIGH, z1], [c.x0, HIGH, c.z1], [c.x0, HIGH, c.z0]], EDGE);
  up(out, 'metal', [[x0, HIGH, z0], [c.x0, HIGH, c.z0], [c.x1, HIGH, c.z0], [x1, HIGH, z0]], EDGE);
  up(out, 'metal', [[x0, HIGH, z1], [c.x0, HIGH, c.z1], [c.x1, HIGH, c.z1], [x1, HIGH, z1]], EDGE);
  up(out, 'metal', [[c.x1, HIGH, c.z0], [c.x1, HIGH, c.z1], [x1, HIGH, z1], [x1, HIGH, z0]], EDGE);
  up(out, 'dark', [[x1, HIGH, z0], [x1, HIGH, z1], at(e1, HIGH), at(e0, HIGH)], GREY);
  if (detail === 0) {
    up(out, 'dark', [[c.x0, 14, c.z0], [c.x0, 14, c.z1], [c.x1, 14, c.z1], [c.x1, 14, c.z0]], FELT);
  } else up(out, 'dark', [[c.x0, 3, c.z0], [c.x0, 3, c.z1], [c.x1, 3, c.z1], [c.x1, 3, c.z0]], GREY);
  const floor = detail === 0 ? 14 : 3;
  for (const [F, a, b] of [
    [facade([c.x0, 0], [0, -1]), -c.z1, -c.z0],
    [facade([c.x1, 0], [0, 1]), c.z0, c.z1],
    [facade([0, c.z0], [1, 0]), c.x0, c.x1],
    [facade([0, c.z1], [-1, 0]), -c.x1, -c.x0],
  ]) {
    flat(out, 'metal', F, a, b, floor, HIGH, 0, ALU);
    windows(out, F, [a + 0.8, b - 0.8], [[4.4, 6.4], [8.2, 10], [12, 13.8], [15.8, 17.6]], detail, 0);
  }
}

function build(out, detail) {
  ground(out, detail);
  bridge(out, detail);
  bigRoof(out, detail);
  foyer(out, detail);
  glassBox(out, detail);
  southFront(out, detail);
  towers(out, detail);
  workshops(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['marble', 'metal', 'dark', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
