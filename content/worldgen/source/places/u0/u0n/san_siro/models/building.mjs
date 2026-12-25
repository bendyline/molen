/**
 * San Siro (Stadio Giuseppe Meazza), Milan: the stadium of 1926 as raised by a second ring in 1955 and by the third
 * ring, the eleven round ramp towers and the red girders of the roof in 1990 (Ragazzi and Hoffer, Finzi).
 *
 * Frame (footprint.json): origin at the middle of the pitch, +Z runs along the pitch to the south curve (blue seats),
 * -X is the main stand on Via Piccolomini, +X the lower stand without a third ring. Y = 0 is the ground outside.
 * Plan: the mapped rings, towers, girders and roof parts. Heights: their mapped heights and photographs.
 * Three rings are lofted round one rounded rectangle (`loop`), the roof is drawn stand by stand (`zone`).
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  shade: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  seats: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.7 },
  vault: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.45 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.05 },
  turf: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 1 },
  mark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const CON = rgb('dcd8cd'),
  CON2 = rgb('cbc6ba'),
  UNDER = rgb('a8a296'),
  DARK = rgb('6b675f'),
  GAP = rgb('4b4844'),
  MID = rgb('8d887e'),
  RED = rgb('b8433a'),
  REDD = rgb('9a3a35'),
  VAULT = rgb('b9beb8'),
  VAULTD = rgb('a5aba6'),
  GREY = rgb('575b5a'),
  TURF = rgb('6d9a4c'),
  TURF2 = rgb('5f8c43'),
  EDGE = rgb('4f7a45'),
  LINE = rgb('f3f3ee'),
  AISLE = rgb('c9c6bd'),
  SCREEN = rgb('272b31'),
  LAMP = rgb('fbf7e6');
const SEATS = { W: rgb('c4625a'), E: rgb('d07a50'), S: rgb('4c70ad'), N: rgb('4f9c77') };

const [PX, PZ] = [37, 62]; // the rings grow out of this rectangle
const BIG = [[-74, 105, 10.2], [76.6, 105.9, 10.2], [77, -101.6, 10.2], [-74.2, -102.8, 10.2]];
const SMALL = [[-100.7, 3], [-100.8, 58.1], [-100.6, -51.8], [-29.5, 121], [29.3, 121.1], [-29.3, -117.1], [28.9, -117]];

/** The plan points of the rings, counterclockwise from the south end of the west stand's north corner. */
function loop(detail, third = false) {
  const m = pick(detail, 1, 2, 5, 9),
    k = [1, 2, 3, 5][detail],
    j = [1, 1, 2, 3][detail];
  const pts = [];
  const run = (a, b, dir, side, n) => {
    for (const i of range(n)) pts.push({ b: [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], u: dir, side });
  };
  const turn = (b, from, side) => {
    for (const i of range(m)) {
      const t = ((from + (90 * i) / m) * Math.PI) / 180;
      pts.push({ b, u: [-Math.cos(t), Math.sin(t)], side, t: from + (90 * i) / m });
    }
  };
  run([-PX, -PZ], [-PX, PZ], [-1, 0], 'W', k);
  turn([-PX, PZ], 0, 'S');
  run([-PX, PZ], [PX, PZ], [0, 1], 'S', j);
  turn([PX, PZ], 90, 'S');
  run([PX, PZ], [PX, -PZ], [1, 0], 'E', k);
  turn([PX, -PZ], 180, 'N');
  run([PX, -PZ], [-PX, -PZ], [0, -1], 'N', j);
  turn([-PX, -PZ], 270, 'N');
  if (!third) return [...pts, pts[0]];
  // The third ring stops at the two eastern towers.
  const cut = (b, t, side) => ({ b, u: [-Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)], side });
  const s = pts.findIndex((p) => p.b[0] === PX && p.t > 90 + 38),
    n = pts.findIndex((p) => p.b[0] === PX && p.b[1] === -PZ && p.t > 180 + 52);
  return [cut([PX, -PZ], 232, 'N'), ...pts.slice(n), ...pts.slice(0, s), cut([PX, PZ], 128, 'S')];
}
const at = (p, d) => [p.b[0] + p.u[0] * d * (p.u[0] > 0 ? 0.915 : 1), p.b[1] + p.u[1] * d * 0.907];

/** Lofts a profile of [d, y, color?, slot?] round a loop; `inward` turns its faces to the pitch. */
function shell(out, slot, L, profile, color, inward = false) {
  for (let k = 0; k + 1 < profile.length; k++) {
    const [d, y] = profile[k],
      [D, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i + 1 < L.length; i++) {
      const [a, b, c, e] = [at(L[i], d), at(L[i + 1], d), at(L[i + 1], D), at(L[i], D)];
      const q = [[a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]]];
      const col = typeof tint === 'function' ? tint(L[i]) : tint;
      quad4(out, own, ...(inward ? [q[1], q[0], q[3], q[2]] : q), col);
    }
  }
}
const lengths = (L, d) => {
  const s = [0];
  for (let i = 0; i + 1 < L.length; i++) s.push(s[i] + Math.hypot(at(L[i + 1], d)[0] - at(L[i], d)[0], at(L[i + 1], d)[1] - at(L[i], d)[1]));
  return s;
};
/** Points every `step` meters along the loop at depth `d`, with the outward direction. */
function along(L, d, step) {
  const s = lengths(L, d),
    n = Math.round(s[s.length - 1] / step);
  return range(n).map((k) => {
    const v = ((k + 0.5) * s[s.length - 1]) / n;
    let i = 0;
    while (s[i + 1] < v) i++;
    const f = (v - s[i]) / (s[i + 1] - s[i]),
      mix = (p, q) => p.map((x, e) => x + (q[e] - x) * f);
    const u = mix(L[i].u, L[i + 1].u),
      l = Math.hypot(...u);
    return { b: mix(L[i].b, L[i + 1].b), u: u.map((x) => x / l), side: L[i].side };
  });
}
/** A flat rib standing across the wall: `profile` of [d, y] from its foot out and up, `h` half its thickness. */
function rib(out, slot, p, profile, h, color) {
  const w = [-p.u[1] * h, p.u[0] * h];
  const P = ([d, y], s) => { const q = at(p, d); return [q[0] + w[0] * s, y, q[1] + w[1] * s]; };
  for (const s of [-1, 1]) face(out, slot, profile.map((v) => P(v, s)), [w[0] * s, 0, w[1] * s], color);
  const m = profile.length;
  for (let i = 1; i + 1 < m - 0; i++) {
    const [a, b] = [profile[i], profile[i + 1]];
    if (i === m - 2) break;
    face(out, slot, [P(a, -1), P(a, 1), P(b, 1), P(b, -1)], [p.u[0] * (b[1] - a[1]), a[0] - b[0], p.u[1] * (b[1] - a[1])], color);
  }
}

/** The seats of one ring as rows, with its aisles, its front parapet and the dark gap behind it. */
function stand(out, L, detail, [d0, y0], [d1, y1], rows, { parapet = 1.6, soffit = 3 } = {}) {
  const seat = (p) => SEATS[p.side];
  const P = [[d0, y0 - parapet], [d0, y0 + 0.9, CON, 'concrete']];
  if (detail < 2) shell(out, 'seats', L, [[d0, y0 + 0.9], [d1, y1]], seat, true);
  else {
    const steps = [[d0 + 1.2, y0]];
    for (const i of range(rows)) {
      const [a, b] = [i / rows, (i + 1) / rows].map((f) => [d0 + 1.2 + (d1 - d0 - 1.2) * f, y0 + (y1 - y0) * f]);
      steps.push([a[0], b[1], CON2, 'concrete'], [b[0], b[1], seat, 'seats']);
    }
    shell(out, 'seats', L, [[d0 + 0.4, y0 + 0.9], [d0 + 0.4, y0], [d0 + 1.2, y0]].map((v) => [...v, CON2, 'concrete']), CON2, true);
    shell(out, 'concrete', L, [[d0, y0 + 0.9], [d0 + 0.4, y0 + 0.9]], CON, true);
    shell(out, 'seats', L, steps, CON2, true);
    // Aisles.
    const up = (y1 - y0) / (d1 - d0 - 1.2);
    for (const p of along(L, d0, detail > 2 ? 11 : 32)) {
      const w = [-p.u[1] * 0.6, p.u[0] * 0.6],
        q = (d, s, y) => { const e = at(p, d); return [e[0] + w[0] * s, y, e[1] + w[1] * s]; };
      const [a, b, ya, yb] = [d0 + 1.2, d1 - 0.3, y0 + up * 0.0 + (y1 - y0) / rows + 0.12, y1 + 0.12];
      face(out, 'mark', [q(a, -1, ya), q(a, 1, ya), q(b, 1, yb), q(b, -1, yb)], UP, AISLE);
    }
  }
  shell(out, 'concrete', L, P, CON, true);
  if (soffit) shell(out, 'shade', L, [[d0 + soffit, y0 - parapet], [d0, y0 - parapet]], DARK, true);
}

/** Raking ribs under the top of a ring and the stepped underside of its seats between them. */
function flank(out, L, detail, { foot: [d0, y0], head: [d1, y1], deep, step, color = UNDER }) {
  const n = pick(detail, 0, 1, 3, 6);
  const path = detail ? [[d0, y0], [d0 - deep, y0, CON2]] : [[d0, y0]];
  for (const i of range(n)) {
    const f = (e) => [d0 - deep + (d1 - 0.6 - d0 + deep) * e, y0 + (y1 - y0) * e];
    const [a, b] = [f(i / n), f((i + 1) / n)];
    if (n > 1) path.push([a[0], b[1], i % 2 ? CON2 : color]);
    path.push([b[0], b[1], DARK]);
  }
  path.push([d1, y1, detail ? DARK : UNDER]);
  shell(out, 'shade', L, path, color);
  if (detail < 2) return;
  for (const p of along(L, d1, step)) {
    const m = [(d0 + d1) / 2 - 0.45, y0 + (y1 - y0) * 0.55];
    rib(out, 'concrete', p, detail > 2 ? [[d0 - deep, y0], [d0, y0], m, [d1, y1], [d1 - 3, y1]] : [[d0 - deep, y0], [d0, y0], [d1, y1], [d1 - 3, y1]], detail > 2 ? 0.3 : 0.35, CON);
  }
}

/** The three rings of seats and everything seen of them from outside. */
function bowl(out, detail) {
  const L = loop(detail),
    T = loop(detail, true);
  const E = L.map((p, i) => ({ ...p, i }));
  // First ring, its back walk and the wall under the second.
  if (detail) shell(out, 'concrete', L, [[0, 0], [0, 1.9]], CON2, true);
  stand(out, L, detail, [0.05, 1.5], [22.4, 14.2], pick(detail, 1, 1, 3, 12), { parapet: 1.4, soffit: 0 });
  if (detail) shell(out, 'shade', L, [[22.4, 14.2], [23.6, 14.2], [23.6, 17]], DARK, true);
  // Second ring.
  stand(out, L, detail, [20.6, 18.4], [46, 32.8], pick(detail, 1, 1, 3, 12), { parapet: 1.5, soffit: 3 });
  shell(out, 'concrete', L, [[46, 32.8], [46, 34], [47.6, 34]], CON2, true);
  // Third ring, on the west, north and south.
  stand(out, T, detail, [43.8, 37.2], [69.4, 49.2], pick(detail, 1, 1, 3, 11), { parapet: 1.8, soffit: 3.4 });
  shell(out, 'concrete', T, [[69.4, 49.2], [69.4, 50.8], [71, 50.8]], CON2, true);
  shell(out, 'shade', T, [[47.4, 33], [47.2, 35.4]], DARK, true);
  // Outside, second ring: ramps climbing round the building, ribs, parapet.
  const low = detail ? 21.5 : 21.5;
  shell(out, 'shade', L, [[43.4, -1.2], [43.4, low]], detail > 1 ? UNDER : detail ? DARK : CON2);
  flank(out, L, detail, { foot: [43.6, low], head: [47, 30.4], deep: detail > 1 ? 3 : 0.2, step: detail > 2 ? 5.6 : 14, color: UNDER });
  shell(out, 'concrete', L, [[47, 30.4], [47.6, 30.4], [47.6, 34]].slice(detail > 1 ? 0 : 1), CON);
  if (detail) {
    const s = lengths(L, 47),
      all = s[s.length - 1],
      pitch = detail > 1 ? 3.3 : 4.95,
      h = detail > 1 ? 1.45 : 2.2;
    for (const k of range(detail > 1 ? 10 : 7)) for (const i of range(L.length - 1)) {
      const [y, Y] = [i, i + 1].map((e) => pitch * (k - 3) + (s[e] / all) * pitch * (detail > 1 ? 4 : 3));
      const top = low + 0.4,
        [u, v] = [Math.min(y + h, top), Math.min(Y + h, top)];
      if (Y + h < 0.3 || y > top - 1.6) continue;
      const [a, b, c, e] = [at(L[i], 47), at(L[i + 1], 47), at(L[i + 1], 43.4), at(L[i], 43.4)];
      const lo = [Math.min(Math.max(y, 0), u - 0.06), Math.min(Math.max(Y, 0), v - 0.06)];
      quad4(out, 'concrete', [a[0], lo[0], a[1]], [b[0], lo[1], b[1]], [b[0], v, b[1]], [a[0], u, a[1]], CON);
      if (detail > 1 && y > 0) quad4(out, 'shade', [e[0], lo[0], e[1]], [c[0], lo[1], c[1]], [b[0], lo[1], b[1]], [a[0], lo[0], a[1]], UNDER);
      if (detail > 2) quad4(out, 'concrete', [a[0], u, a[1]], [b[0], v, b[1]], [c[0], v - 0.6, c[1]], [e[0], u - 0.6, e[1]], CON2);
    }
  }
  // Outside, third ring: soffit, great fascia, ribs, cornice.
  const f = 66.4;
  shell(out, 'shade', T, [[47.4, 33], [f, 33]], UNDER);
  shell(out, 'concrete', T, detail ? [[f, 33], [f, 37.4], [f - 0.2, 37.4]] : [[f, 33], [f, 37.4]], CON);
  flank(out, T, detail, { foot: [f - 0.2, 37.4], head: [70, 46.8], deep: detail > 1 ? 3.4 : 0, step: detail > 2 ? 5.4 : 14, color: UNDER });
  shell(out, 'concrete', T, [[70, 46.8], [71, 47], [71, 50.8]].slice(detail > 1 ? 0 : 1), CON);
  // The third ring's cut ends, against the towers.
  for (const [p, s] of [[T[0], -1], [T[T.length - 1], 1]]) {
    const pts = [[47.4, 33], [f, 33], [f, 37.4], [71, 47], [71, 50.8], [69.4, 49.2], [43.8, 38.1], [43.8, 35.4]].map(([d, y]) => { const q = at(p, d); return [q[0], y, q[1]]; });
    face(out, 'concrete', pts, [-p.u[1] * -s, 0, p.u[0] * -s], CON2);
  }
  // The little vaults over the back of the eastern stand.
  if (detail) {
    const row = along(E.filter((p) => p.b[0] === PX && (p.side === 'E' || p.b[1] === -PZ) && p.u[0] > 0.72), 46.5, detail > 2 ? 3.9 : detail > 1 ? 7.8 : 18);
    for (const p of row) canopy(out, p, detail, detail > 2 ? 1.95 : detail > 1 ? 3.9 : 9);
  }
}
function canopy(out, p, detail, w) {
  const n = pick(detail, 1, 1, 2, 5),
    t = [-p.u[1], p.u[0]];
  const P = (d, i) => {
    const a = Math.PI * (0.12 + (0.76 * i) / n),
      e = at(p, d),
      u = (-Math.cos(a) / Math.cos(Math.PI * 0.12)) * w;
    return [e[0] + t[0] * u, (n > 1 ? 36.2 + 1.5 * Math.sin(a) : 37.4) + (d < 45 ? 0.5 : 0), e[1] + t[1] * u];
  };
  for (const i of range(n)) face(out, 'vault', [P(42, i), P(42, i + 1), P(48, i + 1), P(48, i)], UP, VAULT);
  if (detail > 2) { const [a, b] = [P(46, 0), P(42.6, 0)]; beam(out, 'steel', [a[0], 33.8, a[2]], a, 0.2, 0.2, GREY); beam(out, 'steel', [a[0], 34.6, a[2]], b, 0.16, 0.16, GREY); }
}

/** A round ramp tower: white bands over a dark core; the four great ones go on up through the third ring. */
function tower(out, x, z, detail, big, r = 10.2) {
  const n = pick(detail, 6, 7, 9, 18),
    o = { capTop: false, rotation: Math.PI / n },
    top = big ? 33.5 : 31.4;
  if (!detail) {
    lathe(out, 'concrete', [x, z], big ? [[-1.2, r, r], [top, r, r], [top, 9.4, 9.4], [66.5, 8.6, 8.6]].filter((_, i) => i !== 2) : [[-1.2, r, r], [top + 0.8, r, r]], n, big ? CON : CON2, { ...o, capTop: true });
    return;
  }
  const k = pick(detail, 0, 4, 10, 12),
    p = (top - 0.6) / k,
    h = p * 0.66;
  lathe(out, 'shade', [x, z], [[-1.2, r - (detail > 2 ? 1.3 : 0.06), r - (detail > 2 ? 1.3 : 0.06)], [top, r - (detail > 2 ? 1.3 : 0.06), r - (detail > 2 ? 1.3 : 0.06)]], n, detail > 2 ? GAP : MID, o);
  for (const i of range(k)) {
    const [y, Y] = [0.6 + (i + 1) * p - h, 0.6 + (i + 1) * p];
    lathe(out, 'concrete', [x, z], detail > 2 ? [[y, r - 1.3, r - 1.3], [y, r, r], [Y, r, r], [Y, r - 1.3, r - 1.3]] : [[y, r, r], [Y, r, r]], n, CON, o);
  }
  if (big) {
    lathe(out, 'concrete', [x, z], [[top, r - 1.3, r - 1.3], [top + 0.01, r - (detail > 2 ? 0.1 : 0.06), r - (detail > 2 ? 0.1 : 0.06)], [47, r - 0.4, r - 0.4], [47.01, 8.6, 8.6], [66.5, 8.6, 8.6]].slice(detail > 2 ? 0 : 1), detail > 2 ? 32 : n, CON, { ...o, capTop: true });
    if (detail > 2) {
      for (const y of [51.6, 57, 62.4]) lathe(out, 'shade', [x, z], [[y, 8.63, 8.63], [y + 0.12, 8.63, 8.63]], 32, UNDER, o);
      // Round openings toward the pitch.
      const a = (Math.atan2(-x, -z) * 180) / Math.PI;
      for (const j of range(3)) for (const i of range(9)) pane(out, 'mark', tangent([x, z], 8.62, a + (i - 4 + (j % 2) / 2) * 17), ring(0, 48.4 + j * 1.5, 0.48, 0.48, 8), 0.08, GAP);
      for (const s of [-1, 1]) for (const u of [-1.6, -0.6, 0.6, 1.6]) flat(out, 'mark', tangent([x, z], r - 0.25, a + 180 + s * 14), u - 0.18, u + 0.18, 41.5, 43.2, 0.12, GAP);
      lathe(out, 'steel', [x, z], [[66.4, 7, 7], [67.6, 7, 7]], 16, GREY, { capTop: false });
    }
  } else {
    lathe(out, 'concrete', [x, z], [[top - 0.6, r, r], [top, r, r], [top + 0.02, 7.4, 7.4], [top + 1.6, 7.4, 7.4]].slice(1).map(([y, e]) => [y, e === r && detail < 3 ? r - 0.06 : e, e === r && detail < 3 ? r - 0.06 : e]), n, CON, { ...o, capTop: true });
  }
}

/** One flat truss from a to b (plan points): chords, posts and diagonals between two heights. */
function truss(out, a, b, y, Y, panel, w, color, { ends = true, post = w * 0.8, zig = true } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.max(1, Math.round(l / panel)),
    P = (i, v) => [a[0] + ((b[0] - a[0]) * i) / n, v, a[1] + ((b[1] - a[1]) * i) / n];
  beam(out, 'steel', P(0, y), P(n, y), w, w, color);
  beam(out, 'steel', P(0, Y), P(n, Y), w, w, color);
  for (const i of range(n + 1)) if (ends || (i && i < n)) beam(out, 'steel', P(i, y), P(i, Y), post, post, color);
  if (zig) for (const i of range(n)) beam(out, 'steel', P(i, i % 2 ? y : Y), P(i + 1, i % 2 ? Y : y), post * 0.8, post * 0.8, color);
}
const R0 = 55.6, // foot of the red steel
  R1 = 64;

/** The red girders between and beyond the great towers, and the lighter frames across the roof. */
function steel(out, detail) {
  const lines = [
    // [across, from, to, along x?, west/north arm, east/south arm]
    [-74.2, -92.5, 94.8, false, true, true],
    [76.8, -91.6, 95.8, false, true, true],
    [104.9, -63.8, 66.4, true, true, false],
    [-102.6, -64, 66.8, true, true, false],
  ];
  const at2 = (alongX, c, t) => (alongX ? [t, c] : [c, t]);
  for (const [c, a, b, alongX, before, after] of lines) {
    if (detail < 2) {
      const [p, q] = [at2(alongX, c, a - 2), at2(alongX, c, b + 2)];
      if (!detail) beam(out, 'steel', [p[0], 60, p[1]], [q[0], 60, q[1]], 4.6, 6, RED);
      else for (const [s, y] of [[-2.2, R1], [2.2, R1], [0, R0]]) { const [e, g] = [at2(alongX, c + s, a - 2), at2(alongX, c + s, b + 2)]; beam(out, 'steel', [e[0], y, e[1]], [g[0], y, g[1]], 1, 1, RED); }
    } else {
      for (const s of [-2.2, 2.2]) truss(out, at2(alongX, c + s, a - 1.6), at2(alongX, c + s, b + 1.6), R0, R1, detail > 2 ? 11.5 : 32, 0.75, RED);
      const n = detail > 2 ? 16 : 6;
      for (const i of range(n + 1)) for (const y of detail > 2 ? [R0, R1] : [R1]) {
        const t = a + ((b - a) * i) / n,
          [p, q] = [at2(alongX, c - 2.2, t), at2(alongX, c + 2.2, t)];
        beam(out, 'steel', [p[0], y, p[1]], [q[0], y, q[1]], 0.5, 0.5, REDD);
      }
    }
    // The cantilevered arms: an open truss beside the tower, then a plated box with slanting ends.
    for (const [on, t0, s] of [[before, a - 19.5, -1], [after, b + 19.3, 1]]) {
      const F = (t, v, w) => { const p = at2(alongX, c + w, t0 + s * t); return [p[0], v, p[1]]; };
      const len = 35;
      if (!on) continue;
      const box = [[detail > 1 ? 14.5 : -3, R0 - 0.6], [len - 8.6, R0 - 0.6], [len - 6.2, R0 + 1], [len, R1 + 0.8], [detail > 1 ? 14.5 : -3, R1 + 0.4]];
      for (const w of [-2.6, 2.6]) face(out, 'steel', box.map(([t, y]) => F(t, y, w)), alongX ? [0, 0, w] : [w, 0, 0], RED);
      for (let i = 0; i < box.length; i++) {
        const [p, q] = [box[i], box[(i + 1) % box.length]];
        face(out, 'steel', [F(p[0], p[1], -2.6), F(p[0], p[1], 2.6), F(q[0], q[1], 2.6), F(q[0], q[1], -2.6)], (() => { const n = [(q[1] - p[1]) * s, -(q[0] - p[0])]; return alongX ? [n[0], n[1], 0] : [0, n[1], n[0]]; })(), i === 4 ? REDD : RED);
      }
      if (detail < 2) continue;
      for (const w of [-2.2, 2.2]) {
        const [p, q] = [F(-1.4, 0, w), F(14.6, 0, w)];
        truss(out, [p[0], p[2]], [q[0], q[2]], R0 - 0.1, R1, detail > 2 ? 5.4 : 16, 0.75, RED, { ends: false });
      }
      if (detail > 2) for (const t of [3.9, 9.2]) for (const y of [R0, R1]) beam(out, 'steel', F(t, y, -2.2), F(t, y, 2.2), 0.45, 0.45, REDD);
    }
  }
  // Frames across the roof, and round its opening.
  const [ax, bx, az, bz] = [-111.2, 85.6, -127.4, 131.6];
  const frames = [
    [[-37.7, -62.5], [-37.7, 62.4]], [[37.7, -62.5], [37.7, 62.4]], [[-37.7, 62.5], [37.7, 62.5]], [[-37.7, -62.6], [37.7, -62.6]],
    ...[-62.8, -21.2, 20.6, 62.4].flatMap((z) => [[[ax, z], [-76.8, z]], [[-71.8, z], [-37.7, z]], [[37.7, z], [74.4, z]]]),
    ...[-37.7, 0, 37.7].flatMap((x) => [[[x, 62.6], [x, 102.6]], [[x, 107.4], [x, bz]], [[x, -62.6], [x, -100.2]], [[x, -105], [x, az]]]),
  ];
  if (!detail) for (const [a, b] of frames.slice(0, 4)) beam(out, 'steel', [a[0], 59.4, a[1]], [b[0], 59.4, b[1]], 0.9, 4, RED);
  else if (detail < 2) for (const [i, [a, b]] of frames.entries()) {
    const e = Math.hypot(a[0], a[1]) > Math.hypot(b[0], b[1]) ? a : b;
    beam(out, 'steel', [a[0], R1 - 0.6, a[1]], [b[0], R1 - 0.6, b[1]], 0.8, 0.8, RED);
    if (i > 3 && Math.hypot(...e) > 128) beam(out, 'steel', [e[0], R0, e[1]], [e[0], R1 - 0.6, e[1]], 0.7, 0.7, RED);
  }
  else for (const [a, b] of frames) truss(out, a, b, R0 + 0.9, R1 - 0.6, detail > 2 ? 8.5 : 45, detail > 2 ? 0.6 : 0.65, RED, { zig: detail > 2 });
  return bx;
}

/** One stand's roof: barrel vaults running from the opening to the outer edge, dark trusses under them. */
function zone(out, detail, F, half, notch, far, step) {
  // Breaks along the stand; each strip runs from `near(u)` to `far`.
  const [mm, m1, h] = notch, // ends of the notch either way, its two depths, half length over the opening
    near = (v, m0 = mm[v < 0 ? 0 : 1], u = Math.abs(v)) => (u <= h ? 0 : u <= m0 + 0.01 ? ((u - h) / (m0 - h)) * m1[0] : m1[1]);
  const cuts = [];
  const add = (a, b) => { const n = Math.max(1, Math.round((b - a) / step)); for (const i of range(n)) cuts.push([a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n]); };
  if (half > mm[0]) add(-half, -mm[0]);
  add(-mm[0], -h);
  add(-h, h);
  add(h, mm[1]);
  if (half > mm[1]) add(mm[1], half);
  const n = pick(detail, 1, 1, 2, 5),
    [y0, rise] = [54.2, detail > 1 ? 1.5 : 0.9];
  for (const [a, b] of cuts) {
    const over = a < -mm[0] - 0.01 || b > mm[1] + 0.01;
    const P = (i) => {
      const u = a + ((b - a) * i) / n,
        t = Math.PI * (i / n),
        y = y0 + (n > 1 ? rise * Math.sin(t) : rise);
      return [F(u, over ? m1[1] : near(u), y), F(u, far, y)];
    };
    for (const i of range(n)) {
      const [p, q] = [P(i), P(i + 1)];
      face(out, 'vault', [p[0], p[1], q[1], q[0]], UP, (i + (n === 1 ? cuts.findIndex((c) => c[0] === a) : 0)) % 2 ? VAULTD : VAULT);
    }
    if (detail > 2) {
      const d = over ? m1[1] : near(a);
      beam(out, 'steel', F(a, d, 53.8), F(a, far, 53.8), 0.3, 0.45, GREY);
    }
  }
  if (detail < 2) return;
  // Trusses along the stand, and the lattice of the outer edge.
  for (const d of [18, 52]) {
    const reach = (m0) => (d < m1[0] ? h + ((m0 - h) * d) / m1[0] : d < m1[1] ? m0 : half);
    const [p, q] = [F(-reach(mm[0]), d, 0), F(reach(mm[1]), d, 0)];
    truss(out, [p[0], p[2]], [q[0], q[2]], 51.6, 53.6, detail > 2 ? 10.4 : 90, 0.3, GREY, { zig: detail > 2 });
  }
  const [p, q] = [F(-half, far, 0), F(half, far, 0)];
  truss(out, [p[0], p[2]], [q[0], q[2]], 52.2, 54.1, detail > 2 ? 5.2 : 90, 0.28, GREY, { zig: detail > 2, ends: false, post: 0.2 });
}
function roof(out, detail) {
  const s = pick(detail, 130, 14, 10.4, 5.2);
  // Stand by stand: [u along, d outward from the opening]. The towers stand in notches of the plan.
  zone(out, detail, (u, d, y) => [-37.7 - d, y, u], 100.4, [[92.6, 92.6], [25.8, 46.9], 62.5], 73.6, s);
  zone(out, detail, (u, d, y) => [37.7 + d, y, u], 92.6, [[92.6, 92.6], [27.7, 48], 62.5], 48, s);
  for (const k of [1, -1]) zone(out, detail, (u, d, y) => [u, y, k * (62.5 + d)], 71.7, [[63.5, 65.4], [30.1, k > 0 ? 53.8 : 50.6], 37.7], k > 0 ? 69.2 : 64.9, s);
  if (detail) for (const x of [-1, 1]) for (const z of [-1, 1]) beam(out, 'vault', [x * 37.7, 54.9, z * 62.5], [x < 0 ? -63.5 : 65.4, 54.9, z * 92.6], 1, 1.8, VAULTD);
  if (detail > 1) {
    // Lamps along the opening, two screens under the eastern roof.
    for (const x of [-39, 39]) for (const i of range(detail > 2 ? 22 : 0)) block(out, 'mark', x - 0.35, -58 + i * 5.5, x + 0.35, -57 + i * 5.5, 51.4, 52, LAMP, { bottom: true });
    for (const z of [-33, 33]) {
      block(out, 'mark', 74.6, z - 9, 75.4, z + 9, 41.6, 49.6, SCREEN, { bottom: true });
      if (detail > 2) for (const e of [-6, 0, 6]) beam(out, 'steel', [75, 49.6, z + e], [75, 53.6, z + e], 0.2, 0.2, GREY);
    }
  }
}

/** The pitch, its lines and goals. */
function pitch(out, detail) {
  const y = 0.3,
    Q = (slot, a, b, c, d, Y, color) => face(out, slot, [[a, Y, b], [a, Y, d], [c, Y, d], [c, Y, b]], UP, color);
  Q('turf', -37, -62, 37, 62, y - 0.08, EDGE);
  const n = pick(detail, 1, 6, 18, 18);
  for (const i of range(n)) Q('turf', -34, -52.5 + (105 * i) / n, 34, -52.5 + (105 * (i + 1)) / n, y, i % 2 || !detail ? TURF : TURF2);
  if (!detail) return;
  const w = pick(detail, 0, 0.25, 0.12, 0.07),
    l = (a, b, c, d) => Q('mark', a - w, b - w, c + w, d + w, y + 0.03, LINE);
  for (const s of [-1, 1]) {
    l(s * 34, -52.5, s * 34, 52.5);
    l(-34, s * 52.5, 34, s * 52.5);
    const box = (h, d) => {
      const [a, b] = [Math.min(s * 52.5, s * (52.5 - d)), Math.max(s * 52.5, s * (52.5 - d))];
      l(-h, s * (52.5 - d), h, s * (52.5 - d));
      for (const e of [-1, 1]) l(e * h, a, e * h, b);
    };
    box(20.15, 16.5);
    if (detail > 1) box(9.15, 5.5);
    if (detail > 1) {
      for (const x of [-3.66, 3.66]) beam(out, 'mark', [x, y, s * 52.5], [x, y + 2.44, s * 52.5], 0.14, 0.14, LINE);
      beam(out, 'mark', [-3.66, y + 2.44, s * 52.5], [3.66, y + 2.44, s * 52.5], 0.14, 0.14, LINE);
      Q('mark', -0.12, s * 41.5 - 0.12, 0.12, s * 41.5 + 0.12, y + 0.03, LINE);
    }
  }
  l(-34, 0, 34, 0);
  const m = pick(detail, 0, 12, 24, 40);
  for (const i of range(m)) {
    const [a, b] = [i, i + 1].map((k) => (k / m) * Math.PI * 2),
      p = (t, r) => [Math.sin(t) * r, y + 0.03, Math.cos(t) * r];
    face(out, 'mark', [p(a, 9.15 - w), p(b, 9.15 - w), p(b, 9.15 + w), p(a, 9.15 + w)], UP, LINE);
  }
  if (detail > 1) {
    // Boards round the pitch, benches before the main stand.
    for (const s of [-1, 1]) block(out, 'mark', -30, s * 57 - 0.12, 30, s * 57 + 0.12, 0.2, 1.1, LINE);
    block(out, 'mark', 35.6, -50, 35.84, 50, 0.2, 1.1, LINE);
    for (const z of [-14, 14]) block(out, 'shade', -36.6, z - 5, -35, z + 5, 0.2, 2.1, GREY);
  }
}

/** The round canopies over the gates. */
const GATES = [[-2.9, 129.6], [51.2, 130], [-132, -86.8], [-108.1, -114.2], [-71.9, -136.4], [-38, -149.6], [-4.5, -162.9], [-156, -59.2], [-176.3, 21.5], [-176.1, -14.9], [-176.3, 58.2], [-176.5, 94.1], [-65, 129.3, 12.8, 8], [-119.9, 127.7, 12.8, 8], [-152, 127.6, 12.8, 8]];
function gates(out, detail) {
  if (!detail) return;
  const n = pick(detail, 0, 8, 10, 22);
  for (const [x, z, a = 12.4, b = 12.4] of GATES) {
    if (detail > 1) lathe(out, 'shade', [x, z], detail > 2 ? [[7.3, 0.02, 0.02], [6.9, a - 0.5, b - 0.5], [6.9, a, b]] : [[6.95, 0.02, 0.02], [6.9, a, b]], n, DARK, { capTop: false });
    lathe(out, 'concrete', [x, z], [[6.9, a, b], [8, a, b], [8.2, a * 0.5, b * 0.5]].slice(0, detail > 1 ? 3 : 2), n, CON, { capTop: true });
    if (detail > 1) for (const i of range(detail > 2 ? 5 : 3)) {
      const t = ((i * (detail > 2 ? 72 : 120) + 18) * Math.PI) / 180;
      beam(out, 'steel', [x + Math.cos(t) * a * 0.62, -0.5, z + Math.sin(t) * b * 0.62], [x + Math.cos(t) * a * 0.62, 7.1, z + Math.sin(t) * b * 0.62], 0.4, 0.4, GREY);
    }
  }
}

function build(out, detail) {
  pitch(out, detail);
  bowl(out, detail);
  for (const [x, z, r] of BIG) tower(out, x, z, detail, true, r);
  for (const [x, z] of SMALL) tower(out, x, z, detail, false);
  roof(out, detail);
  steel(out, detail);
  gates(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, bowl: true }), { over: ['shade', 'concrete', 'seats', 'turf', 'vault', 'steel', 'mark'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const parts = { pitch, bowl, roof, steel, gates, big: (o, d) => tower(o, 0, 0, d, true), small: (o, d) => tower(o, 0, 0, d, false) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
