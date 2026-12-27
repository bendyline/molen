/**
 * Iglesia de La Merced, Antigua Guatemala (1767): the squat, thick-walled church that outlived the earthquake of 1773. Its yellow front
 * is covered with white stucco: two orders of paired columns round a deep doorway and a shell niche, a scrolled crest with the patron,
 * two broad towers with octagonal belfries and low yellow roofs; behind them the thick nave between lower aisles with skylight lanterns,
 * the transept, and the wide ribbed dome on its low drum with little lions. A stone cross on a ball stands before the church.
 *
 * Frame (footprint.json, heading -90 degrees): +Z is the front, to the west, +X the viewer's right (south); Y = 0 is the pavement in
 * front of the door. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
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
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];

export const surfaces = {
  stone: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  white: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.7 },
};

const YELLOW = rgb('d9b35c'),
  DEEP = rgb('c79f4c'),
  LEMON = rgb('dfbd55'),
  LACE = rgb('eee2bf'),
  LACE2 = rgb('e8d9ab'),
  WHITE = rgb('eeeadf'),
  AGED = rgb('d8d2c2'),
  GRIME = rgb('a59f90'),
  CEMENT = rgb('b2afa6'),
  CEMENT2 = rgb('a5a197'),
  RIB = rgb('b39c86'),
  LION = rgb('b98a2c'),
  STONE = rgb('8c8a85'),
  PAVE = rgb('94918a'),
  WOOD = rgb('6b4a30'),
  WOOD2 = rgb('543823'),
  IRON = rgb('2f302f'),
  GLASS = rgb('2f3336'),
  DARK = rgb('26241f');

// ------------------------------------------------------------------------------------ parts

/** A turned solid round an upright axis: a profile of [radius, y, color?], `ribs` narrow strips of another colour. */
function turned(out, slot, x, z, profile, n, color, { ribs = 0, ribColor = RIB, rw = 0.18 } = {}) {
  const at = ribs ? range(ribs).flatMap((i) => [((i - rw / 2) / ribs) * 2 * Math.PI, ((i + rw / 2) / ribs) * 2 * Math.PI]) : range(n).map((i) => (i / n) * 2 * Math.PI);
  const P = (r, y, a) => [x + r * Math.sin(a), y, z + r * Math.cos(a)];
  for (let k = 0; k + 1 < profile.length; k++) {
    const [r, y] = profile[k],
      [R, Y, tint = color] = profile[k + 1];
    at.forEach((a, i) => {
      const b = at[(i + 1) % at.length] + (i + 1 === at.length ? 2 * Math.PI : 0),
        c = ribs && i % 2 === 0 ? ribColor : tint,
        m = (a + b) / 2;
      const [p, q, s, t] = [P(r, y, a), P(r, y, b), P(R, Y, b), P(R, Y, a)];
      const dir = [(Y - y) * Math.sin(m), r - R, (Y - y) * Math.cos(m)];
      if (r < 0.01) face(out, slot, [p, s, t], dir, c);
      else if (R < 0.01) face(out, slot, [p, q, s], dir, c);
      else quad4(out, slot, p, q, s, t, c);
    });
  }
}
/** A square ring with cut corners round [x, z]. */
const cut = (x, z, h, c) => [[-h, -h + c], [-h, h - c], [-h + c, h], [h - c, h], [h, h - c], [h, -h + c], [h - c, -h], [-h + c, -h]].map(([a, b]) => [x + a, z + b]);
/** A stack of rings: [half width, cut, y, color] from foot to top, closed with a cap. */
function tiers(out, slot, x, z, list, color, topColor = color) {
  for (let i = 0; i + 1 < list.length; i++) {
    const [h, c, y] = list[i],
      [H, C, Y, tint = color] = list[i + 1];
    if (h === H && Y === y) continue;
    const [a, b] = [cut(x, z, h, c), cut(x, z, H, C)];
    a.forEach((p, k) => {
      const j = (k + 1) % 8;
      quad4(out, slot, [p[0], y, p[1]], [a[j][0], y, a[j][1]], [b[j][0], Y, b[j][1]], [b[k][0], Y, b[k][1]], tint);
    });
  }
  const [h, c, y] = list[list.length - 1];
  cap(out, slot, cut(x, z, h, c), y, topColor);
}
/** The wall over an arched opening, from the arch up to `top`, with its soffit. */
function archHead(out, slot, F, c, w, spring, top, n, depth, color) {
  const at = range(n + 1).map((i) => {
    const a = Math.PI - (i / n) * Math.PI;
    return [c + (w / 2) * Math.cos(a), spring + (w / 2) * Math.sin(a)];
  });
  for (const i of range(n)) {
    const [p, q] = [at[i], at[i + 1]];
    quad4(out, slot, F.P(p[0], p[1], 0), F.P(q[0], q[1], 0), F.P(q[0], top, 0), F.P(p[0], top, 0), color);
    quad4(out, slot, F.P(p[0], p[1], -depth), F.P(q[0], q[1], -depth), F.P(q[0], q[1], 0), F.P(p[0], p[1], 0), color);
  }
}
/** A flat arched panel. */
function arched(out, slot, F, c, w, y, spring, n, d, color) {
  const pts = [[c - w / 2, y], [c + w / 2, y], ...range(n + 1).map((i) => [c + (w / 2) * Math.cos((i / n) * Math.PI), spring + (w / 2) * Math.sin((i / n) * Math.PI)])];
  fan(out, slot, pts.map(([u, v]) => F.P(u, v, d)), color);
}
/** An urn or a small pointed finial. */
const urn = (out, detail, x, z, y, h, color = WHITE) =>
  detail > 1 && turned(out, 'white', x, z, [[h * 0.17, y], [h * 0.1, y + h * 0.25], [h * 0.22, y + h * 0.5], [h * 0.08, y + h * 0.75], [0, y + h]], detail > 2 ? 6 : 4, color);

/** A ribbon wound round a column. */
function twine(out, x, z, r, y, Y, turns, n, w, color, dir = 1) {
  const P = (t, v) => {
    const a = dir * t * turns * 2 * Math.PI;
    return [x + r * Math.sin(a), y + (Y - y) * t + v, z + r * Math.cos(a)];
  };
  for (const i of range(n)) {
    const [s, t] = [i / n, (i + 1) / n],
      m = P((s + t) / 2, 0);
    if (m[2] - z < -r * 0.55) continue; // the side against the wall
    face(out, 'white', [P(s, 0), P(t, 0), P(t, w), P(s, w)], [m[0] - x, 0, m[2] - z], color);
  }
}
/** An eight-sided window: white frame, sloping reveal, dark pane with bars. */
function octagon(out, detail, F, u, v, w, h, { frame = 0.3 } = {}) {
  const ring = (k, d) => range(8).map((i) => {
    const a = ((i + 0.5) / 8) * 2 * Math.PI,
      c = 1 / Math.cos(Math.PI / 8);
    return F.P(u + (w / 2 + k) * c * Math.cos(a), v + (h / 2 + k) * c * Math.sin(a), d);
  });
  if (detail < 2) return fan(out, 'dark', ring(0, 0.05), GLASS);
  fan(out, 'white', ring(frame, 0.06), WHITE);
  fan(out, 'stone', ring(0, 0.09), DEEP);
  fan(out, 'dark', ring(-w * 0.17, 0.12), GLASS);
  if (detail > 2) for (const k of [-0.33, 0, 0.33]) {
    flat(out, 'stone', F, u + w * k * 0.62 - 0.03, u + w * k * 0.62 + 0.03, v - h * 0.3, v + h * 0.3, 0.15, DEEP);
    flat(out, 'stone', F, u - w * 0.3, u + w * 0.3, v + h * k * 0.62 - 0.03, v + h * k * 0.62 + 0.03, 0.15, DEEP);
  }
}
/** A standing figure of white stucco. */
const saint = (out, detail, x, z, y, h) =>
  turned(out, 'white', x, z, [[h * 0.2, y], [h * 0.15, y + h * 0.5], [h * 0.18, y + h * 0.72], [h * 0.07, y + h * 0.82], [h * 0.09, y + h * 0.9], [0, y + h]], detail > 2 ? 8 : 5, WHITE);
/** White mouldings one over another on a wall: [y, Y, depth, color]. */
function bands(out, F, a, b, list, slot = 'white') {
  for (const [y, Y, d, color = WHITE] of list) stud(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true });
}
/** Scattered stucco flowers: small white lozenges on a panel. */
function lace(out, F, a, b, y, Y, step, d, seed = 0, size = 0.3) {
  const [n, m] = [Math.max(1, Math.round((b - a) / step)), Math.max(1, Math.round((Y - y) / step))];
  for (const i of range(n)) for (const j of range(m)) {
    if ((i + j + seed) % 2) continue;
    const [u, v, s] = [a + ((b - a) * (i + 0.5)) / n, y + ((Y - y) * (j + 0.5)) / m, step * size * (1 + 0.25 * ((i * 7 + j * 3 + seed) % 3))];
    fan(out, 'white', [F.P(u - s, v, d), F.P(u, v - s, d), F.P(u + s, v, d), F.P(u, v + s, d)], WHITE);
  }
}

const FRONT = 40;
const F0 = facade([0, FRONT], [1, 0]);
const DOME = [0.6, -19.6];

function tower(out, detail, s) {
  const [x0, x1, z0] = s < 0 ? [-16.3, -8, 31.8] : [8, 16.3, 31.8];
  const [cx, cz] = [(x0 + x1) / 2, (z0 + FRONT) / 2];
  const outer = s < 0 ? facade([x0, cz], [0, 1]) : facade([x1, cz], [0, -1]);
  const front = facade([cx, FRONT], [1, 0]);
  block(out, 'stone', x0, z0, x1, FRONT, -1.5, 9.8, YELLOW);
  block(out, 'stone', x0 + 0.25, z0 + 0.25, x1 - 0.25, FRONT - 0.25, 9.7, 15, YELLOW);
  const [h, c] = [4, 2.34];
  if (detail < 1) {
    tiers(out, 'stone', cx, cz, [[h, c, 14.9], [h, c, 20.8]], YELLOW, AGED);
    return tiers(out, 'stone', cx, cz, [[3.4, 2, 20.8], [0.8, 0.46, 23]], LEMON, WHITE);
  }
  const ring = rect(x0, z0, x1, FRONT),
    ring2 = rect(x0 + 0.25, z0 + 0.25, x1 - 0.25, FRONT - 0.25);
  sweep(out, 'white', ring, detail > 1 ? [[0, 9], [0.12, 9.05], [0.12, 9.3], [0.35, 9.5], [0.4, 9.75], [-0.3, 9.85]] : [[0, 9.2], [0.4, 9.5], [0.4, 9.8], [-0.3, 9.85]], WHITE);
  sweep(out, 'white', ring2, detail > 1 ? [[0, 14], [0.1, 14.05], [0.1, 14.2, WHITE], [0.02, 14.25], [0.02, 14.6, LACE], [0.2, 14.7, WHITE], [0.55, 14.95, WHITE], [0.62, 15.3, AGED], [-0.6, 15.45, GRIME]] : [[0, 14.2], [0.6, 14.9], [0.6, 15.3], [-0.6, 15.45, GRIME]], WHITE);
  if (detail > 1) sweep(out, 'white', ring2, [[0, 10.4], [0.12, 10.45], [0.12, 10.65], [0, 10.7]], WHITE);
  for (const F of [front, outer]) {
    const big = F === front ? -s * 0.35 : 0;
    octagon(out, detail, F, big, 7.1, 2.1, 2.1);
    // The lower window sits in a white square with an arched hood.
    if (detail > 1) {
      stud(out, 'white', F, big - 1.35, big + 1.35, 1.7, 4.4, 0, 0.05, WHITE);
      arched(out, 'stone', F, big, 2.2, 1.95, 3.1, detail > 2 ? 10 : 6, 0.08, YELLOW);
    }
    octagon(out, detail, F, big, 2.85, 1.65, 1.45, { frame: 0.14 });
    const G = F === front ? facade([cx, FRONT - 0.25], [1, 0]) : s < 0 ? facade([x0 + 0.25, cz], [0, 1]) : facade([x1 - 0.25, cz], [0, -1]);
    for (const u of [-1.55, 1.55]) {
      if (detail > 1) stud(out, 'white', G, u - 1, u + 1, 10.9, 11.15, 0, 0.18, WHITE, { bottom: true });
      detail > 1 ? arched(out, 'dark', G, u, 1.45, 11.2, 13, detail > 2 ? 8 : 5, 0.05, GLASS) : flat(out, 'dark', G, u - 0.7, u + 0.7, 11.2, 13.6, 0.05, GLASS);
      if (detail > 2) {
        for (const k of [-0.36, 0, 0.36]) flat(out, 'wood', G, u + k - 0.03, u + k + 0.03, 11.2, 13.5, 0.09, WOOD);
        for (const k of range(5)) flat(out, 'wood', G, u - 0.72, u + 0.72, 11.5 + k * 0.4, 11.56 + k * 0.4, 0.09, WOOD);
        for (const q of [-1, 1]) stud(out, 'white', G, u + q * 0.9 - 0.12, u + q * 0.9 + 0.12, 12.7, 13, 0, 0.14, WHITE, { bottom: true });
      }
    }
    // Stucco pilasters of double scrolls.
    if (detail > 1) for (const u of [-3.5, 0, 3.5]) {
      stud(out, 'white', G, u - 0.3, u + 0.3, 10.7, 14, 0, 0.12, LACE);
      if (detail > 2) for (const [v, r] of [[11.1, 0.42], [11.75, 0.3], [12.35, 0.42], [12.95, 0.3], [13.5, 0.46]]) fan(out, 'white', range(8).map((i) => G.P(u + r * Math.cos((i / 8) * 2 * Math.PI), v + r * 0.75 * Math.sin((i / 8) * 2 * Math.PI), 0.17)), WHITE);
    }
    if (detail > 2) for (const i of range(16)) flat(out, 'white', G, -3.6 + i * 0.46, -3.45 + i * 0.46, 14.32, 14.5, 0.06, WHITE);
  }
  if (detail > 1) for (const [a, b] of [[x0, z0], [x0, FRONT], [x1, z0], [x1, FRONT]]) urn(out, detail, a + Math.sign(cx - a) * 0.4, b + Math.sign(cz - b) * 0.4, 15.3, 1.3);
  // The octagonal belfry, open to all four sides.
  const w = 2.2;
  if (detail < 2) {
    tiers(out, 'stone', cx, cz, [[h, c, 15.2], [h, c, 20], [h + 0.5, c + 0.2, 20.4], [h + 0.5, c + 0.2, 20.8]], YELLOW, AGED);
    for (const F of sides(cx, cz, h)) arched(out, 'dark', F, 0, w, 16.2, 18.3, 4, 0.06, DARK);
  } else {
    const pier = [[w / 2, h - 1.1], [w / 2, h], [h - c, h], [h, h - c], [h, w / 2], [h - 1.1, w / 2]];
    for (const turn of [0, 90, 180, 270]) {
      const t = placed(out, { x: cx, z: cz, turn });
      pier.forEach((p, i) => {
        const q = pier[(i + 1) % 6];
        quad4(t, 'stone', [p[0], 15.2, p[1]], [q[0], 15.2, q[1]], [q[0], 18.2, q[1]], [p[0], 18.2, p[1]], YELLOW);
      });
      quad4(t, 'stone', [h - c, 18.2, h], [h, 18.2, h - c], [h, 20.4, h - c], [h - c, 20.4, h], YELLOW);
      const F = facade([0, h], [1, 0]);
      flat(t, 'stone', F, w / 2, h - c, 18.2, 20.4, 0, YELLOW);
      flat(t, 'stone', F, -h + c, -w / 2, 18.2, 20.4, 0, YELLOW);
      archHead(t, 'stone', F, 0, w, 18.2, 20.4, detail > 2 ? 10 : 6, 1.1, YELLOW);
      // Sill rail, white bulging pilasters at every edge and a figure on each side of the arch.
      flat(t, 'dark', F, -w / 2, w / 2, 15.9, 16.5, -0.5, IRON);
      const G = facade([h - c / 2, h - c / 2], [Math.SQRT1_2, -Math.SQRT1_2]),
        g = (c * Math.SQRT2) / 2;
      const spool = (H, u, r) => {
        stud(t, 'white', H, u - r, u + r, 15.4, 19.7, 0, 0.14, WHITE);
        if (detail > 2) for (const k of range(9)) stud(t, 'white', H, u - r - 0.1, u + r + 0.1, 15.55 + k * 0.45, 15.8 + k * 0.45, 0, 0.26, k % 2 ? WHITE : AGED, { bottom: true });
      };
      for (const u of [-1, 1]) {
        spool(F, u * (h - c - 0.18), 0.16);
        spool(G, u * (g - 0.2), 0.16);
        if (detail > 2) spool(G, u * (g - 0.85), 0.14);
        if (detail > 2) stud(t, 'white', F, u * (w / 2 + 0.16) - 0.1, u * (w / 2 + 0.16) + 0.1, 17.9, 18.2, 0, 0.12, WHITE, { bottom: true });
      }
      if (detail > 2) saint(t, detail, w / 2 + 0.2, h + 0.12, 16.4, 1.55);
      if (detail > 2) saint(t, detail, -w / 2 - 0.2, h + 0.12, 16.4, 1.55);
    }
    cap(out, 'roof', cut(cx, cz, h - 0.02, c), 15.5, CEMENT);
    cap(out, 'stone', cut(cx, cz, h - 0.02, c), 19.9, DEEP, { down: true });
    turned(out, 'dark', cx, cz, [[0.85, 16.6], [0.7, 16.9], [0.5, 17.7], [0.35, 18.2], [0.05, 18.35]], detail > 2 ? 12 : 8, STONE);
    block(out, 'wood', cx - 0.1, cz - 3.2, cx + 0.1, cz + 3.2, 18.3, 18.55, WOOD, { bottom: true });
    tiers(out, 'white', cx, cz, [[h, c, 19.6], [h + 0.12, c, 19.65], [h + 0.12, c, 19.9], [h + 0.05, c, 20.1, LACE], [h + 0.4, c + 0.15, 20.35], [h + 0.5, c + 0.2, 20.75, AGED]], WHITE, CEMENT2);
    cut(cx, cz, h + 0.1, c + 0.05).forEach((p) => urn(out, detail, p[0], p[1], 20.7, 1.1));
  }
  // The low yellow roof with its white finial and rod.
  tiers(out, 'stone', cx, cz, [[3.5, 2.05, 20.7], [0.6, 0.35, 23]], LEMON, WHITE);
  if (detail > 1) {
    turned(out, 'white', cx, cz, [[0.75, 22.8], [0.75, 23.1], [0.5, 23.15], [0.5, 23.6], [0.7, 23.7], [0.6, 23.95], [0.35, 24.3], [0.12, 24.5]], detail > 2 ? 10 : 6, WHITE);
    block(out, 'dark', cx - 0.025, cz - 0.025, cx + 0.025, cz + 0.025, 24.3, 27.6, IRON);
  }
}

/** Two orders of stucco columns round the door and the shell niche, and the scrolled crest. */
function centre(out, detail) {
  const z = FRONT;
  block(out, 'stone', -8.05, 31.8, 8.05, z + 0.25, -1.5, 15.4, LACE2, { topSlot: 'roof', topColor: CEMENT });
  const F = facade([0, z + 0.25], [1, 0]);
  const tops = [[-6.6, 16.9], [-5.9, 17.9], [-5.3, 17.4], [-4.6, 18.1], [-4, 17.5], [-3.4, 17.6], [-2.9, 18.3], [-2.45, 19.4], [-2.1, 19.9], [-1.65, 20.1], [-1.4, 20.9], [-0.6, 21.1], [-0.3, 21.6]];
  const crest = [...tops, ...tops.map(([u, v]) => [-u, v]).reverse()];
  const G = facade([0, z - 0.3], [1, 0]);
  const strips = detail < 1 ? [[-3.2, 18], [-1.4, 20.8], [1.4, 20.8], [3.2, 18]] : crest;
  strips.slice(1).forEach(([u, v], i) => {
    const [p, q] = strips[i];
    for (const [d, n] of [[0, 1], [-1, -1]]) face(out, 'white', [G.P(p, 15.3, d), G.P(u, 15.3, d), G.P(u, v, d), G.P(p, q, d)], [0, 0, n], LACE);
    face(out, 'white', [G.P(p, q, 0), G.P(u, v, 0), G.P(u, v, -1), G.P(p, q, -1)], [q - v, u - p, 0], AGED);
  });
  for (const s of [-1, 1]) {
    const [u, v] = strips[s < 0 ? 0 : strips.length - 1];
    face(out, 'white', [G.P(u, 15.3, 0), G.P(u, 15.3, -1), G.P(u, v, -1), G.P(u, v, 0)], [s, 0, 0], AGED);
  }
  if (detail < 1) {
    flat(out, 'dark', F, -1.7, 1.7, 0, 5.6, 0.06, WOOD);
    return;
  }
  const n = pick(detail, 4, 6, 9, 16);
  const cols = [-6.7, -3.3, 3.3, 6.7];
  // Lower order: thick columns wound with stucco branches, on tall pedestals, each carrying its own piece of entablature.
  const f = z + 1.15;
  for (const u of cols) {
    block(out, 'stone', u - 0.95, z, u + 0.95, f + 0.85, -1.5, 1.55, YELLOW);
    block(out, 'stone', u - 0.8, z, u + 0.8, f + 0.7, 6.3, 7.5, LACE2, { bottom: true });
    block(out, 'white', u - 1.15, z, u + 1.15, f + 1.05, 7.5, 8.2, WHITE, { bottom: true, topColor: GRIME });
    turned(out, 'stone', u, f, [[0.64, 1.5], [0.6, 6.35]], n, detail > 2 ? YELLOW : LACE);
    // Upper order: slimmer white columns.
    block(out, 'white', u - 0.72, z, u + 0.72, f + 0.45, 8.2, 9.5, LACE);
    block(out, 'white', u - 0.6, z, u + 0.6, f + 0.3, 13.7, 14.8, LACE, { bottom: true });
    block(out, 'white', u - 0.95, z, u + 0.95, f + 0.65, 14.8, 15.45, WHITE, { bottom: true, topColor: GRIME });
    turned(out, 'white', u, f - 0.25, [[0.48, 9.4], [0.45, 13.8]], n, detail > 2 ? LACE2 : WHITE);
    if (detail < 2) continue;
    for (const [y, r] of [[1.55, 0.64], [5.75, 0.6]]) turned(out, 'white', u, f, [[r * 1.02, y], [r * 1.3, y + 0.12], [r * 1.3, y + 0.32], [r * 1.02, y + 0.42]], n, WHITE);
    for (const y of [9.45, 13.15]) turned(out, 'white', u, f - 0.25, [[0.48, y], [0.64, y + 0.12], [0.64, y + 0.4], [0.46, y + 0.5]], n, WHITE);
    urn(out, detail, u, f - 0.2, 15.45, 1.3);
    bands(out, facade([u, f + 0.85], [1, 0]), -1.02, 1.02, [[-0.3, 0.15, 0.08], [1.3, 1.6, 0.1]]);
    if (detail < 3) continue;
    twine(out, u, f, 0.625, 2.1, 5.6, 1.6, 26, 0.12, WHITE, 1);
    twine(out, u, f, 0.625, 2.1, 5.6, 1.6, 26, 0.12, WHITE, -1);
    for (const k of range(10)) {
      const a = (((k * 137) % 180) - 90) * (Math.PI / 180);
      const H = facade([u + 0.62 * Math.sin(a), f + 0.62 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
      const y = 2.35 + k * 0.34;
      fan(out, 'white', [H.P(-0.11, y, 0.05), H.P(0, y - 0.15, 0.05), H.P(0.11, y, 0.05), H.P(0, y + 0.15, 0.05)], WHITE);
    }
    for (const k of [0, 0.33, 0.66]) {
      const t = placed(out, { x: u, z: f - 0.25, turn: 0 });
      twine(t, 0, 0, 0.485, 10 + k * 0.45, 12.7 + k * 0.45, 3.2, 40, 0.09, WHITE, 1);
    }
    lace(out, facade([u, f + 0.7], [1, 0]), -0.75, 0.75, 6.4, 7.4, 0.36, 0.03, 1);
    lace(out, facade([u, f + 0.3], [1, 0]), -0.55, 0.55, 13.8, 14.7, 0.32, 0.03, 0);
    lace(out, facade([u, f + 0.45], [1, 0]), -0.6, 0.6, 8.35, 9.35, 0.34, 0.03, 1);
  }
  // Entablatures between the columns.
  bands(out, F, -7.6, 7.6, [[6.3, 7.5, 0.25, LACE], [7.5, 8.15, 0.95, WHITE], [13.7, 14.8, 0.2, LACE], [14.8, 15.42, 0.75, WHITE]]);
  if (detail > 1) {
    bands(out, F, -7.6, 7.6, [[6.2, 6.38, 0.34], [7.35, 7.55, 0.45], [13.62, 13.76, 0.3], [14.65, 14.85, 0.36], [8.6, 8.8, 0.22]]);
    // The great doorway: a deep arch full of stucco, dark panelled doors.
    arched(out, 'white', F, 0, 5.2, -0.2, 3.75, detail > 2 ? 18 : 9, 0.12, WHITE);
    arched(out, 'stone', F, 0, 4.5, -0.2, 3.75, detail > 2 ? 18 : 9, 0.18, YELLOW);
    flat(out, 'wood', F, -1.7, 1.7, 0, 3.7, 0.24, WOOD);
    stud(out, 'white', F, -2.45, 2.45, 3.7, 3.95, 0.1, 0.34, WHITE, { bottom: true });
    for (const s of [-1, 1]) stud(out, 'white', F, s * 2.1 - 0.28, s * 2.1 + 0.28, 0, 3.7, 0.1, 0.3, LACE);
    // The shell niche over it with its window and Our Lady of Mercy.
    arched(out, 'white', F, 0, 5.4, 8.8, 12, detail > 2 ? 20 : 10, 0.1, WHITE);
    arched(out, 'white', F, 0, 4.8, 8.8, 12, detail > 2 ? 20 : 10, 0.15, LACE2);
    arched(out, 'white', F, 0, 2.7, 9.8, 12, detail > 2 ? 14 : 8, 0.2, WHITE);
    arched(out, 'dark', F, 0, 2.1, 10, 12, detail > 2 ? 14 : 8, 0.25, GLASS);
    if (detail > 2) {
      for (const i of range(15)) {
        const a = (Math.PI * (i + 1)) / 16;
        const q = (r, k) => F.P(r * Math.cos(a) - k * Math.sin(a), 12 + r * Math.sin(a) + k * Math.cos(a), 0.19);
        quad4(out, 'white', q(1.4, -0.035), q(2.3, -0.09), q(2.3, 0.09), q(1.4, 0.035), WHITE);
      }
      for (const u of [-0.5, 0, 0.5]) flat(out, 'wood', F, u - 0.03, u + 0.03, 10, 12.85, 0.28, IRON);
      for (const v of [10.7, 11.4, 12.1]) flat(out, 'wood', F, -1, 1, v - 0.03, v + 0.03, 0.28, IRON);
      for (const u of [-1.9, 1.9]) lace(out, F, u - 0.42, u + 0.42, 9, 11.9, 0.42, 0.18, 0);
      lace(out, F, -1.9, 1.9, 4.1, 5.5, 0.45, 0.22, 1);
      for (const s of [-1, 1]) for (const k of range(6)) {
        for (const q of [-1, 1]) flat(out, 'wood', F, s * 0.86 + q * 0.38 - 0.28, s * 0.86 + q * 0.38 + 0.28, 0.2 + k * 0.58, 0.64 + k * 0.58, 0.27, WOOD2);
      }
      lace(out, F, -7.5, 7.5, 6.5, 7.3, 0.4, 0.28, 0);
      lace(out, F, -7.5, 7.5, 13.85, 14.6, 0.38, 0.24, 1);
    }
    block(out, 'white', -0.75, f - 0.6, 0.75, f + 0.75, 7.9, 8.9, WHITE);
    saint(out, detail, 0, f + 0.1, 8.9, 2.3);
    // The niches between the columns, with small pediments and white figures.
    for (const s of [-1, 1]) for (const [y, h] of [[1.1, 4], [8.9, 3.6]]) {
      const u = s * 5;
      stud(out, 'white', F, u - 1.05, u + 1.05, y - 0.25, y, 0, 0.4, WHITE, { bottom: true });
      for (const k of [-0.85, 0.85]) stud(out, 'white', F, u + k - 0.17, u + k + 0.17, y, y + h * 0.72, 0, 0.3, WHITE);
      stud(out, 'white', F, u - 1.1, u + 1.1, y + h * 0.72, y + h * 0.8, 0, 0.42, WHITE, { bottom: true });
      face(out, 'white', [F.P(u - 1.1, y + h * 0.8, 0.36), F.P(u + 1.1, y + h * 0.8, 0.36), F.P(u, y + h, 0.36)], [0, 0, 1], LACE);
      for (const q of [-1, 1]) face(out, 'white', [F.P(u + q * 1.1, y + h * 0.8, 0.36), F.P(u, y + h, 0.36), F.P(u, y + h, 0), F.P(u + q * 1.1, y + h * 0.8, 0)], [q, 2, 0], AGED);
      arched(out, 'stone', F, u, 1.2, y + 0.1, y + h * 0.5, 8, 0.04, DEEP);
      saint(out, detail, u, z + 0.55, y + 0.05, h * 0.56);
      if (detail > 2) {
        lace(out, F, u - 1.45, u - 1.08, y, y + h * 0.7, 0.36, 0.03, 0);
        lace(out, F, u + 1.08, u + 1.45, y, y + h * 0.7, 0.36, 0.03, 1);
        lace(out, F, u - 1.3, u + 1.3, y + h + 0.05, y + h + 0.9, 0.4, 0.03, 0);
      }
    }
    // The crest: patron in the middle niche, two smaller figures, scrolls and small spires.
    arched(out, 'stone', G, 0, 1.6, 16.6, 18.6, 10, 0.05, DEEP);
    saint(out, detail, 0, z + 0.05, 16.6, 2.5);
    for (const s of [-1, 1]) {
      stud(out, 'white', G, s * 1.15 - 0.2, s * 1.15 + 0.2, 16.4, 19.3, 0, 0.22, WHITE);
      arched(out, 'stone', G, s * 2.15, 0.85, 16.4, 17.5, 8, 0.05, DEEP);
      saint(out, detail, s * 2.15, z - 0.08, 16.4, 1.5);
      urn(out, detail, s * 1.5, z - 0.8, 20.7, 1);
      urn(out, detail, s * 4.6, z - 0.8, 17.9, 1);
      if (detail > 2) for (const [u, v, r] of [[6, 17.1, 0.62], [2.6, 19, 0.45], [3.5, 17, 0.4]]) for (const [k, c, d] of [[1, WHITE, 0.08], [0.6, LACE2, 0.12], [0.28, WHITE, 0.16]]) fan(out, 'white', range(12).map((i) => G.P(s * u + r * k * Math.cos((i / 12) * 2 * Math.PI), v + r * k * Math.sin((i / 12) * 2 * Math.PI), d)), c);
    }
    stud(out, 'white', G, -1.5, 1.5, 19.3, 19.6, 0, 0.35, WHITE, { bottom: true });
    stud(out, 'white', G, -1.35, 1.35, 16.2, 16.5, 0, 0.4, WHITE, { bottom: true });
    stud(out, 'white', G, -6.6, 6.6, 15.4, 15.95, 0, 0.12, WHITE);
    block(out, 'dark', -0.03, z - 0.83, 0.03, z - 0.77, 21.4, 25.6, IRON);
  } else {
    flat(out, 'wood', F, -1.7, 1.7, 0, 3.7, 0.24, WOOD);
    arched(out, 'white', F, 0, 4.8, 8.8, 12, 6, 0.1, WHITE);
    arched(out, 'dark', F, 0, 2.1, 10, 12, 5, 0.15, GLASS);
  }
  if (detail > 2) for (const s of [-1, 1]) for (const [y, Y] of [[8.9, 13.5], [1.7, 6.1]]) lace(out, F, s * 7.75 - 0.28, s * 7.75 + 0.28, y, Y, 0.45, 0.03, 0);
}

function body(out, detail) {
  // Aisles, the higher nave between them, transept and sanctuary, all under flat roofs with low vaults showing.
  const top = { topSlot: 'roof', topColor: CEMENT };
  block(out, 'stone', -16.2, -10.8, 16.2, 32, -2, 8.6, YELLOW, top);
  block(out, 'stone', -9.4, -10.8, 9.6, 32, 8.5, 13.6, YELLOW, top);
  block(out, 'stone', -15.8, -28.4, 22, -10.6, -2, 9, YELLOW, top);
  block(out, 'stone', -13.6, -27.6, 15.6, -11.4, 8.9, 14.4, YELLOW, top);
  block(out, 'stone', -6.4, -37.7, 8.6, -27.5, -2, 13.6, YELLOW, top);
  // The buttress beside the south tower on its stone foot.
  block(out, 'stone', 16.2, 32.6, 19, 40.3, -1.5, 9.4, YELLOW, { topColor: AGED });
  if (detail < 1) return;
  block(out, 'roof', 16.1, 32.4, 19.3, 40.6, -1.5, 1.7, STONE);
  sweep(out, 'white', [[16.2, 40.3], [19, 40.3], [19, 32.6]], [[0, 9.2], [0.3, 9.45], [0.3, 9.7], [-0.4, 9.8]], WHITE, { closed: false });
  const [low, high, d] = [rect(-16.2, -10.8, 16.2, 32), rect(-9.4, -10.8, 9.6, 32), [[0, -0.5], [0.12, -0.45], [0.12, -0.25], [0.25, -0.1], [0.25, 0.12], [-0.3, 0.5], [-0.35, 0]]];
  const cope = (ring, y, closed = true) => sweep(out, 'white', ring, detail > 1 ? d.map(([a, b], i) => [a, y + b, i > 4 ? CEMENT2 : WHITE]) : [[0, y - 0.3], [0.22, y - 0.1], [0.22, y + 0.12], [-0.3, y + 0.4], [-0.35, y]], WHITE, { closed });
  cope([low[0], low[1]], 8.6, false);
  cope([low[2], low[3]], 8.6, false);
  cope([high[0], high[1]], 13.6, false);
  cope([high[2], high[3]], 13.6, false);
  cope(rect(-13.6, -27.6, 15.6, -11.4), 14.4);
  cope([[16.2, -10.6], [22, -10.6], [22, -28.4], [8.6, -28.4]], 9, false);
  cope([[-6.4, -28.4], [-15.8, -28.4], [-15.8, -10.6]], 9, false);
  cope([[8.6, -27.5], [8.6, -37.7], [-6.4, -37.7], [-6.4, -27.5]], 13.6, false);
  if (detail > 1) {
    for (const ring of [[low[0], low[1]], [low[2], low[3]], [[16.2, -10.6], [22, -10.6], [22, -28.4], [8.6, -28.4]], [[-6.4, -28.4], [-15.8, -28.4], [-15.8, -10.6]]]) sweep(out, 'white', ring, [[0, 5.2], [0.1, 5.25], [0.1, 5.5], [0, 5.55]], WHITE, { closed: false });
  }
  for (const s of [-1, 1]) {
    const x = s < 0 ? -9.4 : 9.6,
      N = facade([x, 0], [0, -s]),
      A = facade([s * 16.2, 0], [0, -s]);
    for (const i of range(4)) {
      const z = -5 + i * 10;
      // Clerestory windows between buttresses, lanterns on the aisle roofs.
      octagon(out, detail, N, -s * z, 11.3, 1.9, 2);
      if (i < 3 && detail > 1) {
        stud(out, 'stone', N, -s * (z + 5) - 0.7, -s * (z + 5) + 0.7, 8.5, 13.4, 0, 0.6, YELLOW);
        stud(out, 'stone', A, -s * (z + 5) - 0.8, -s * (z + 5) + 0.8, -1.5, 8.2, 0, 0.6, YELLOW);
      }
      turned(out, 'white', s * 12.8, z, [[0.95, 8.55], [0.95, 9.9], [1.2, 10], [1.2, 10.2], [0.95, 10.3], [0.6, 10.9], [0.2, 11.2], [0, 11.7]], pick(detail, 4, 4, 8, 12), WHITE);
      if (detail > 1) for (const F of sides(s * 12.8, z, 0.88)) flat(out, 'dark', F, -0.22, 0.22, 8.95, 9.75, 0.09, GLASS);
      if (detail > 1) turned(out, 'roof', 0.1, z, [[4.8, 13.55], [3.4, 14], [1.6, 14.3], [0, 14.36]], detail > 2 ? 20 : 10, CEMENT2);
    }
    const T = s < 0 ? facade([-13.6, -19.5], [0, 1]) : facade([15.6, -19.5], [0, -1]);
    for (const u of [-1.7, 1.7]) octagon(out, detail, T, u, 11.8, 2, 2.2);
    if (detail > 1) for (const u of [-6.6, 6.6]) stud(out, 'stone', T, u - 0.9, u + 0.9, 8.9, 14, 0, 0.7, YELLOW);
    if (detail > 1) turned(out, 'roof', s < 0 ? -10.2 : 12, DOME[1], [[3.2, 14.35], [2.2, 14.8], [0, 15.1]], detail > 2 ? 16 : 8, CEMENT);
    const E = facade([0, -27.6], [-1, 0]);
    octagon(out, detail, E, s < 0 ? 10 : -12.2, 11.6, 1.7, 2);
    octagon(out, detail, facade([s < 0 ? -6.4 : 8.6, -33], s < 0 ? [0, 1] : [0, -1]), 0, 10.6, 1.8, 2);
  }
  // The small altar balcony on the south wall toward the street.
  if (detail > 1) {
    const S = facade([22, -19.5], [0, -1]);
    stud(out, 'white', S, -1.7, 1.7, 2.6, 3.5, 0, 1, WHITE, { bottom: true });
    for (const u of [-1.4, 1.4]) stud(out, 'wood', S, u - 0.08, u + 0.08, 3.5, 5.9, 0.75, 0.91, WOOD);
    stud(out, 'white', S, -0.75, 0.75, 3.7, 5.8, 0, 0.12, WHITE);
    flat(out, 'dark', S, -0.5, 0.5, 3.95, 5.5, 0.16, STONE);
    stud(out, 'roof', S, -1.9, 1.9, 5.9, 6.2, 0, 1.2, RIB, { bottom: true });
  }
}

function dome(out, detail) {
  const [x, z] = DOME,
    n = 16,
    r = 6.2;
  const m = pick(detail, 8, 16, 16, 16);
  turned(out, 'stone', x, z, [[r, 14], [r, 16.6]], m, YELLOW);
  if (detail > 0) turned(out, 'white', x, z, detail > 1 ? [[r, 16.3], [r + 0.15, 16.4], [r + 0.15, 16.6], [r + 0.3, 16.75], [r + 0.3, 16.95], [r - 0.2, 17.05]] : [[r, 16.4], [r + 0.3, 16.9], [r - 0.2, 17]], m, WHITE);
  if (detail > 1) for (const i of range(n)) {
    const a = ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    const F = facade([x + d * Math.sin(a), z + d * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    if (i % 2 === 0) {
      octagon(out, detail, F, 0, 15.6, 1.35, 1.35, { frame: 0.2 });
      // The moulding rises over every window.
      if (detail > 2) stud(out, 'white', F, -0.8, 0.8, 16.6, 17.15, 0, 0.32, WHITE, { bottom: true });
    }
    for (const u of [-1.02, 1.02]) stud(out, 'white', F, u - 0.13, u + 0.13, 14.6, 16.4, 0, 0.12, WHITE);
    const b = (i / n) * 2 * Math.PI,
      [p, q] = [x + (r + 0.05) * Math.sin(b), z + (r + 0.05) * Math.cos(b)];
    const t = placed(out, { x: p, y: 17, z: q, turn: (b * 180) / Math.PI });
    block(t, 'stone', -0.16, -0.2, 0.16, 0.16, 0, 0.5, LION);
    if (detail > 2) block(t, 'stone', -0.13, 0, 0.13, 0.26, 0.45, 0.82, LION, { bottom: true });
  }
  const k = pick(detail, 2, 3, 6, 10);
  const shell = range(k + 1).map((i) => {
    const a = 0.06 + (i / k) * (Math.PI * 0.44);
    return [5.95 * Math.cos(a), 16.8 + 5.1 * Math.sin(a)];
  });
  turned(out, 'roof', x, z, shell, pick(detail, 8, 12, 16, 0), CEMENT, detail > 2 ? { ribs: 16, rw: 0.13, ribColor: RIB } : {});
  turned(out, 'white', x, z, detail > 1 ? [[1.2, 21.5], [1.2, 21.95], [0.9, 22], [0.9, 23.3], [1.15, 23.4], [1.15, 23.6], [0.9, 23.7], [0.55, 24.3], [0.2, 24.6], [0.25, 24.8], [0, 25.1]] : [[1, 21.5], [0.9, 23.6], [0, 24.8]], pick(detail, 4, 6, 8, 8), WHITE);
  if (detail > 1) for (const i of range(4)) {
    const a = ((i + 0.5) / 4) * 2 * Math.PI;
    const F = facade([x + 0.85 * Math.sin(a + 0.39), z + 0.85 * Math.cos(a + 0.39)], [Math.cos(a + 0.39), -Math.sin(a + 0.39)]);
    flat(out, 'dark', F, -0.2, 0.2, 22.2, 23.1, 0.06, DARK);
  }
}

/** The pavement before the door and the stone cross on its ball. */
function forecourt(out, detail) {
  block(out, 'roof', -16.6, 39.8, 19.4, 44.4, -1.6, 0.02, PAVE);
  if (detail < 1) return;
  const [x, z, y] = [1, 67, -0.6];
  block(out, 'roof', x - 1.5, z - 1.5, x + 1.5, z + 1.5, y - 1.5, y + 0.4, STONE);
  block(out, 'roof', x - 1, z - 1, x + 1, z + 1, y + 0.3, y + 1.9, STONE);
  if (detail > 1) block(out, 'roof', x - 1.15, z - 1.15, x + 1.15, z + 1.15, y + 1.7, y + 1.95, STONE, { bottom: true });
  turned(out, 'roof', x, z, [[0.4, y + 1.9], [0.8, y + 2.15], [0.95, y + 2.75], [0.8, y + 3.35], [0.35, y + 3.65]], pick(detail, 4, 6, 10, 16), STONE);
  block(out, 'roof', x - 0.17, z - 0.17, x + 0.17, z + 0.17, y + 3.5, y + 8.4, STONE);
  block(out, 'roof', x - 1.35, z - 0.15, x + 1.35, z + 0.15, y + 7, y + 7.34, STONE, { bottom: true });
}

function build(out, detail) {
  for (const s of [-1, 1]) tower(out, detail, s);
  centre(out, detail);
  body(out, detail);
  dome(out, detail);
  forecourt(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'white', 'roof', 'dark', 'wood'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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

