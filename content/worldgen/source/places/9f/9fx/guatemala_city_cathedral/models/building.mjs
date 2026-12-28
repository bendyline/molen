/**
 * The Metropolitan Cathedral of Guatemala City (Santiago de Guatemala), begun in 1782, its towers finished in 1867: a neoclassical front
 * of tan stone with a columned centre under a clock storey and pediment, two square towers with open belfries and blue bulbs, a long white
 * nave over aisles and chapels with a row of small buttress roofs, a transept, and the blue-tiled dome on its ring of columns.
 *
 * Frame (footprint.json, heading -97.8 degrees): +Z is the front, to the west and the Plaza de la Constitución, +X the viewer's right
 * (south); Y = 0 is the forecourt. Levels: 0 skyline … 3 closeup.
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
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.9 },
  white: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.6 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.7 },
};

const TAN = rgb('cbbb98'),
  PALE = rgb('d9ccae'),
  STAIN = rgb('ab9f86'),
  GRIME = rgb('8b8371'),
  WASH = rgb('cfcbbf'),
  WHITE = rgb('e4e1d8'),
  CREAM = rgb('d3cfc4'),
  MOSS = rgb('7d776a'),
  TILE = rgb('97694f'),
  ROOFS = rgb('86513f'),
  RIDGE = rgb('a0674f'),
  RED = rgb('9c4238'),
  SHEET = rgb('a59a8c'),
  BASE = rgb('b59a88'),
  BLUE = rgb('3f86b4'),
  BLUE2 = rgb('5497c0'),
  RIB = rgb('5b5a55'),
  WOOD = rgb('a9743a'),
  WOOD2 = rgb('8c5c2c'),
  IRON = rgb('2f302f'),
  PAVE = rgb('8f8c84'),
  GLASS = rgb('3a4349'),
  DARK = rgb('26251f');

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
/** A window with its stone frame, sill and hood. */
function window_(out, detail, F, c, w, y, Y, { slot = 'stone', color = PALE, hood = 0, pane = GLASS, d = 0 } = {}) {
  flat(out, 'dark', F, c - w / 2, c + w / 2, y, Y, d + 0.05, pane);
  if (detail < 2) return;
  const t = 0.24;
  for (const s of [-1, 1]) stud(out, slot, F, s < 0 ? c - w / 2 - t : c + w / 2, s < 0 ? c - w / 2 : c + w / 2 + t, y, Y, d, d + 0.16, color, { top: false });
  stud(out, slot, F, c - w / 2 - t, c + w / 2 + t, Y, Y + t, d, d + 0.18, color, { bottom: true });
  stud(out, slot, F, c - w / 2 - t - 0.1, c + w / 2 + t + 0.1, y - 0.25, y, d, d + 0.28, color, { bottom: true });
  if (hood) {
    const [a, b, h] = [c - w / 2 - t - 0.2, c + w / 2 + t + 0.2, Y + t + 0.15];
    stud(out, slot, F, a, b, h, h + 0.16, d, d + 0.4, color, { bottom: true });
    if (detail > 2) {
      face(out, slot, [F.P(a, h + 0.16, d + 0.36), F.P(b, h + 0.16, d + 0.36), F.P(c, h + hood, d + 0.36)], F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]), color);
      for (const [p, q] of [[b, c], [c, a]]) face(out, slot, [F.P(p, h + (p === c ? hood : 0.16), d + 0.36), F.P(q, h + (q === c ? hood : 0.16), d + 0.36), F.P(q, h + (q === c ? hood : 0.16), d), F.P(p, h + (p === c ? hood : 0.16), d)], [0, 1, 0], color);
    }
  }
  if (detail > 2) {
    flat(out, slot, F, c - 0.04, c + 0.04, y, Y, d + 0.08, RIB);
    for (const k of [1, 2, 3]) flat(out, slot, F, c - w / 2, c + w / 2, y + ((Y - y) * k) / 4 - 0.03, y + ((Y - y) * k) / 4 + 0.03, d + 0.08, RIB);
  }
}
/** A pilaster with base and capital. */
function pilaster(out, detail, F, a, b, y, Y, d, color = TAN, d0 = 0) {
  stud(out, 'stone', F, a, b, y, Y, d0, d0 + d, color, { top: false });
  if (detail < 2) return;
  stud(out, 'stone', F, a - 0.08, b + 0.08, y, y + 0.35, d0, d0 + d + 0.1, PALE);
  const h = Math.min(0.9, (Y - y) * 0.1);
  stud(out, 'stone', F, a - 0.05, b + 0.05, Y - h, Y - h * 0.45, d0, d0 + d + 0.1, PALE, { bottom: true });
  stud(out, 'stone', F, a - 0.13, b + 0.13, Y - h * 0.45, Y, d0, d0 + d + 0.2, PALE, { bottom: true });
  if (detail > 2 && Y - y > 6) for (const i of range(3)) flat(out, 'stone', F, a + ((b - a) * (i + 0.75)) / 4 - 0.02, a + ((b - a) * (i + 1.25)) / 4 - 0.02, y + 3.2, Y - h - 0.2, d0 + d + 0.015, STAIN);
}
/** A round column with base and capital. */
function column(out, detail, x, z, r, y, Y, color = TAN) {
  const n = pick(detail, 4, 6, 8, 14);
  turned(out, 'stone', x, z, [[r, y], [r * 0.88, Y]], n, color);
  if (detail < 2) return;
  turned(out, 'stone', x, z, [[r * 1.35, y], [r * 1.35, y + 0.2, PALE], [r * 1.05, y + 0.45, PALE]], n, PALE);
  turned(out, 'stone', x, z, [[r * 0.9, Y - 0.95], [r * 1.05, Y - 0.5, PALE], [r * 1.5, Y - 0.12, PALE], [r * 1.5, Y, PALE]], n, PALE);
}
/** An urn or a small pointed finial. */
const urn = (out, detail, x, z, y, h, color = GRIME) =>
  detail > 1 && turned(out, 'stone', x, z, [[h * 0.17, y], [h * 0.1, y + h * 0.25], [h * 0.22, y + h * 0.5], [h * 0.08, y + h * 0.75], [0, y + h]], detail > 2 ? 6 : 4, color);
function cross(out, x, z, y, h) {
  block(out, 'dark', x - 0.05, z - 0.05, x + 0.05, z + 0.05, y, y + h, IRON);
  block(out, 'dark', x - 0.05, z - h * 0.28, x + 0.05, z + h * 0.28, y + h * 0.6, y + h * 0.68, IRON, { bottom: true });
}

const FRONT = 46.6;
const F0 = facade([0, FRONT], [1, 0]);

function tower(out, detail, s) {
  const [x0, x1, z0] = s < 0 ? [-17.9, -11.6, 40.2] : [11.6, 17.9, 40.2];
  const [cx, cz] = [(x0 + x1) / 2, (z0 + FRONT) / 2];
  const ring = rect(x0, z0, x1, FRONT);
  block(out, 'stone', x0, z0, x1, FRONT, -1, 13.4, TAN);
  if (detail < 1) {
    block(out, 'stone', x0 + 0.3, z0 + 0.3, x1 - 0.3, FRONT - 0.3, 13.4, 16.2, WASH);
    tiers(out, 'stone', cx, cz, [[3, 1.1, 16.1], [3, 1.1, 21.9], [2.2, 0.8, 23.4], [1.2, 0.45, 25.3]], PALE);
    return turned(out, 'roof', cx, cz, [[1.2, 25.3], [1.6, 26.4], [0, 29.6]], 5, BLUE);
  }
  sweep(out, 'stone', ring, pick(detail, [], [[0, 11.2], [0.2, 11.3], [0.2, 12.6], [0.7, 13.1], [0.7, 13.4], [-0.3, 13.5]], [[0, 11.2], [0.24, 11.25], [0.24, 12, PALE], [0.2, 12.7, TAN], [0.75, 13.1, STAIN], [0.75, 13.4, GRIME], [-0.3, 13.5, GRIME]], [[0, 11.2], [0.24, 11.25], [0.24, 11.5, PALE], [0.3, 11.55, PALE], [0.3, 11.95, PALE], [0.2, 12, STAIN], [0.2, 12.65, TAN], [0.4, 12.75, STAIN], [0.5, 12.95, STAIN], [0.8, 13.1, STAIN], [0.86, 13.4, GRIME], [-0.3, 13.55, GRIME]]), TAN);
  sweep(out, 'stone', ring, [[0.3, -1], [0.3, 0.9], [0.08, 1.1]], STAIN);
  // Pilasters and windows on the front, the outer side and the back above the roofs.
  const outer = s < 0 ? facade([x0, cz], [0, 1]) : facade([x1, cz], [0, -1]);
  const front = facade([cx, FRONT], [1, 0]);
  const pil = [[-3, -2.3], [-2.05, -1.35], [1.35, 2.05], [2.3, 3]];
  for (const F of [front, outer]) {
    if (detail > 1) for (const [a, b] of pil) pilaster(out, detail, F, a, b, 1, 11.25, 0.2);
    window_(out, detail, F, 0, 1.15, 1.9, 4.2, { hood: 0.55 });
    window_(out, detail, F, 0, 1.15, 6.5, 9, {});
  }
  // The whitewashed storey under the belfry, with pedestals and small urns.
  block(out, 'stone', x0 + 0.25, z0 + 0.25, x1 - 0.25, FRONT - 0.25, 13.3, 16.1, WASH, { topColor: GRIME });
  if (detail > 1) {
    sweep(out, 'stone', rect(x0 + 0.25, z0 + 0.25, x1 - 0.25, FRONT - 0.25), [[0, 14.7], [0.1, 14.75], [0.1, 14.95], [0, 15]], GRIME);
    sweep(out, 'stone', rect(x0 + 0.25, z0 + 0.25, x1 - 0.25, FRONT - 0.25), [[0, 15.8], [0.18, 15.85], [0.18, 16.1], [-0.4, 16.2]], STAIN);
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      block(out, 'stone', cx + a * 2.7 - 0.5, cz + b * 2.7 - 0.5, cx + a * 2.7 + 0.5, cz + b * 2.7 + 0.5, 13.3, 16.12, WASH);
      urn(out, detail, cx + a * 2.8, cz + b * 2.8, 16.1, 0.9);
    }
  }
  // The belfry: four piers with cut corners, four arches, a bell in the middle.
  const [h, c, w] = [3, 1.1, 1.9];
  if (detail < 2) {
    tiers(out, 'stone', cx, cz, [[h, c, 16], [h, c, 21.2], [h + 0.6, c + 0.2, 21.5], [h + 0.6, c + 0.2, 21.9]], PALE, GRIME);
    for (const F of sides(cx, cz, h)) arched(out, 'dark', F, 0, w, 17, 19.4, 4, 0.06, DARK);
  } else {
    const pier = [[w / 2, h - 0.8], [w / 2, h], [h - c, h], [h, h - c], [h, w / 2], [h - 0.8, w / 2]];
    for (const turn of [0, 90, 180, 270]) {
      const t = placed(out, { x: cx, z: cz, turn });
      pier.forEach((p, i) => {
        const q = pier[(i + 1) % 6];
        quad4(t, 'stone', [p[0], 16, p[1]], [q[0], 16, q[1]], [q[0], 19.5, q[1]], [p[0], 19.5, p[1]], PALE);
      });
      quad4(t, 'stone', [h - c, 19.5, h], [h, 19.5, h - c], [h, 21, h - c], [h - c, 21, h], PALE);
      const F = facade([0, h], [1, 0]);
      flat(t, 'stone', F, w / 2, h - c, 19.5, 21, 0, PALE);
      flat(t, 'stone', F, -h + c, -w / 2, 19.5, 21, 0, PALE);
      archHead(t, 'stone', F, 0, w, 19.5, 21, pick(detail, 0, 0, 6, 10), 0.8, PALE);
      // Paired columns beside the opening, a sill rail, and the shorter pair on the cut corner.
      for (const u of [-1.3, 1.3]) {
        pilaster(t, detail > 2 ? 2 : 1, F, u - 0.2, u + 0.2, 16.6, 20.6, 0.22, TAN);
        if (detail > 2) stud(t, 'stone', F, u - 0.32, u + 0.32, 16, 16.6, 0, 0.3, STAIN);
      }
      const G = facade([h - c / 2, h - c / 2], [Math.SQRT1_2, -Math.SQRT1_2]);
      for (const u of detail > 2 ? [-0.42, 0.42] : [0]) pilaster(t, detail > 2 ? 2 : 1, G, u - 0.18, u + 0.18, 16.6, 20.6, 0.22, TAN);
      if (detail > 2) {
        stud(t, 'stone', F, -w / 2 - 0.12, w / 2 + 0.12, 19.4, 19.55, 0, 0.1, STAIN, { bottom: true });
        flat(t, 'dark', F, -w / 2, w / 2, 16.9, 16.98, -0.3, IRON);
      }
    }
    cap(out, 'dark', cut(cx, cz, h - 0.02, c), 16.25, GRIME);
    cap(out, 'dark', cut(cx, cz, h - 0.02, c), 20.9, DARK, { down: true });
    turned(out, 'dark', cx, cz, [[0.75, 17.7], [0.6, 18], [0.45, 18.7], [0.3, 19.1], [0.05, 19.2]], 10, RIB);
    block(out, 'dark', cx - 0.08, cz - 2.4, cx + 0.08, cz + 2.4, 19.2, 19.4, DARK, { bottom: true });
    tiers(out, 'stone', cx, cz, detail > 2 ? [[h, c, 20.7], [h + 0.12, c, 20.8], [h + 0.12, c, 21.1, TAN], [h + 0.3, c, 21.3, STAIN], [h + 0.7, c + 0.2, 21.55, STAIN], [h + 0.75, c + 0.2, 21.9, GRIME]] : [[h, c, 20.8], [h + 0.15, c, 21.1], [h + 0.7, c + 0.2, 21.5, STAIN], [h + 0.7, c + 0.2, 21.9, GRIME]], PALE, GRIME);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (const [p, q] of [[h - 0.1, h - c - 0.1], [h - c - 0.1, h - 0.1]]) urn(out, detail, cx + a * p, cz + b * q, 21.9, 1.5);
    if (s < 0) {
      // The north tower carries a clock in its north arch.
      const t = placed(out, { x: cx - h - 0.1, y: 19.6, z: cz, turn: -90 });
      for (const [r, d, c] of [[0.92, 0, IRON], [0.8, 0.04, WHITE]]) fan(t, c === IRON ? 'dark' : 'white', range(12).map((i) => [r * Math.cos((i / 12) * 2 * Math.PI), r * Math.sin((i / 12) * 2 * Math.PI), d]), c);
    }
  }
  // Diminishing storeys and the blue bulb with its cross.
  tiers(out, 'stone', cx, cz, pick(detail, [], [[2.7, 1, 21.8], [2.7, 1, 23], [1.4, 0.5, 24.9], [1.2, 0.45, 25.3]], [[2.7, 1, 21.8], [2.7, 1, 22.9], [2.95, 1.1, 23.1], [2.3, 0.85, 23.35], [1.95, 0.7, 24.1], [2.1, 0.75, 24.3], [1.5, 0.55, 24.6], [1.25, 0.45, 25.3]], [[2.7, 1, 21.8], [2.7, 1, 22.8, STAIN], [2.95, 1.1, 22.95], [2.95, 1.1, 23.15], [2.35, 0.9, 23.3, GRIME], [2.2, 0.8, 23.6, STAIN], [1.95, 0.7, 24.05, STAIN], [2.15, 0.78, 24.2], [2.15, 0.78, 24.35], [1.6, 0.6, 24.5, GRIME], [1.4, 0.5, 24.8, STAIN], [1.25, 0.45, 25.1, STAIN], [1.45, 0.5, 25.2], [1.45, 0.5, 25.35]]), GRIME);
  const bulb = pick(detail, [], [[1.2, 25.3], [1.6, 26.3], [0.5, 28.2], [0, 29]], [[1.2, 25.3], [1.55, 25.8], [1.6, 26.4], [1.3, 27.1], [0.6, 28], [0.3, 28.7], [0, 29.3]], [[1.2, 25.3], [1.5, 25.65], [1.64, 26.1], [1.6, 26.5], [1.36, 27], [0.95, 27.5], [0.6, 28], [0.36, 28.6]]);
  turned(out, 'roof', cx, cz, bulb, pick(detail, 5, 6, 10, 0), BLUE, detail > 2 ? { ribs: 8, rw: 0.22 } : {});
  if (detail > 2) turned(out, 'stone', cx, cz, [[0.42, 28.6], [0.42, 28.7], [0.2, 28.8], [0.32, 29.05], [0.2, 29.3], [0, 29.4]], 8, GRIME);
  if (detail > 1) cross(out, cx, cz, 29.2, 1.5);
}

function centre(out, detail) {
  const z = FRONT;
  // Wall behind the columns, wings between centre and towers, each with door and tall window.
  block(out, 'stone', -11.7, 40, 11.7, z - 0.5, -1, 13.4, TAN, { topColor: GRIME });
  block(out, 'stone', -11.7, 41, 11.7, z - 0.9, 13.3, 15.8, WASH, { topColor: GRIME });
  if (detail < 1) {
    block(out, 'stone', -6.4, z - 1, 6.4, z + 1.2, -1, 14.2, TAN, { topColor: GRIME });
    block(out, 'stone', -6.2, 41, 6.2, z + 0.1, 14, 21, PALE);
    return face(out, 'stone', [[-6.4, 21, z + 0.1], [6.4, 21, z + 0.1], [0, 25.5, z + 0.1]], [0, 0, 1], PALE), face(out, 'stone', [[-6.4, 21, 41], [6.4, 21, 41], [0, 25.5, 41]], [0, 0, -1], PALE), [-1, 1].forEach((s) => face(out, 'roof', [[s * 6.4, 21, 41], [s * 6.4, 21, z + 0.1], [0, 25.5, z + 0.1], [0, 25.5, 41]], [s, 1, 0], TILE));
  }
  const W = facade([0, z - 0.5], [1, 0]);
  const wing = pick(detail, [], [[0, 11.2], [0.2, 11.3], [0.2, 12.6], [0.7, 13.1], [0.7, 13.5]], [[0, 11.2], [0.24, 11.25], [0.24, 12], [0.2, 12.7], [0.75, 13.1], [0.75, 13.5]], [[0, 11.2], [0.24, 11.25], [0.24, 11.5, PALE], [0.3, 11.55, PALE], [0.3, 11.95, PALE], [0.2, 12, STAIN], [0.2, 12.65, TAN], [0.4, 12.75, STAIN], [0.5, 12.95, STAIN], [0.8, 13.1, STAIN], [0.86, 13.4, GRIME], [0, 13.5, GRIME]]);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-11.7, -6.2] : [6.2, 11.7];
    sweep(out, 'stone', [[a, z - 0.5], [b, z - 0.5]], wing, TAN, { closed: false });
    const u = s * 8.95;
    flat(out, 'wood', W, u - 1.15, u + 1.15, 0.5, 4.5, 0.05, WOOD);
    window_(out, detail, W, u, 1.75, 5.9, 9.2, { color: PALE });
    if (detail < 2) continue;
    door(out, detail, W, u, 1.15, 0.5, 4.5, 0);
    arched(out, 'stone', W, u, 2.7, 9.75, 9.8, 10, 0.12, PALE);
    arched(out, 'stone', W, u, 2, 9.75, 9.8, 10, 0.16, STAIN);
    for (const v of [6.6, 11.2]) pilaster(out, detail, W, s * v - 0.3, s * v + 0.3, 1, 11.2, 0.25);
    stud(out, 'stone', W, a, b, 5, 5.35, 0, 0.3, PALE, { bottom: true });
    if (detail > 2) for (const i of range(3)) block(out, 'dark', a + 1.4 + i * 1.3, z - 1.2, a + 1.45 + i * 1.3, z - 1.15, 15.8, 16.6, IRON);
  }
  // The portico: end pilasters and four free columns on tall bases under a broken-out entablature.
  const P = facade([0, z + 0.55], [1, 0]);
  block(out, 'stone', -6.7, z - 1, 6.7, z + 1.4, -1, 0.5, STAIN);
  for (const s of [-1, 1]) {
    block(out, 'stone', s * 5.75 - 0.55, z - 0.6, s * 5.75 + 0.55, z + 0.55, 0.4, 11.3, TAN);
    if (detail > 1) pilaster(out, detail, P, s * 5.75 - 0.45, s * 5.75 + 0.45, 1.6, 11.25, 0.18);
    for (const u of [2.35, 4.35]) {
      block(out, 'stone', s * u - 0.62, z - 0.6, s * u + 0.62, z + 0.95, 0.4, 1.6, STAIN);
      column(out, detail, s * u, z + 0.35, 0.45, 1.6, 11.25);
      if (detail > 1) pilaster(out, 1, W, s * u - 0.4, s * u + 0.4, 1.6, 11.25, 0.12, STAIN);
    }
  }
  block(out, 'stone', -6.4, z - 0.7, 6.4, z + 0.8, 11.2, 12.9, TAN, { bottom: true });
  const top = [[-6.4, z - 0.7], [-6.4, z + 0.8], [6.4, z + 0.8], [6.4, z - 0.7]];
  sweep(out, 'stone', top, pick(detail, [], [[0, 12.7], [0.7, 13.3], [0.7, 13.7], [-0.2, 13.8]], [[0, 11.9], [0.1, 12], [0, 12.1], [0, 12.8], [0.75, 13.3, STAIN], [0.75, 13.7, GRIME], [-0.2, 13.8, GRIME]], [[0, 11.8], [0.12, 11.85], [0.12, 12.05, PALE], [0, 12.1], [0, 12.75], [0.25, 12.85, STAIN], [0.35, 13.1, STAIN], [0.75, 13.3, STAIN], [0.82, 13.65, GRIME], [-0.2, 13.8, GRIME]]), PALE, { closed: false });
  cap(out, 'stone', rect(-6.4, z - 0.7, 6.4, z + 0.8), 13.75, GRIME);
  // The blocking course in front of the clock storey, with six small figures.
  block(out, 'stone', -6.2, z - 0.4, 6.2, z + 0.7, 13.7, 15.3, STAIN, { topColor: GRIME });
  if (detail > 1) {
    stud(out, 'stone', facade([0, z + 0.7], [1, 0]), -6.3, 6.3, 15.05, 15.35, 0, 0.12, GRIME, { bottom: true });
    for (const u of [-5.7, -4.5, -2.3, 2.3, 4.5, 5.7]) {
      stud(out, 'stone', facade([0, z + 0.7], [1, 0]), u - 0.35, u + 0.35, 13.8, 15.3, 0, 0.1, TAN);
      turned(out, 'stone', u, z + 0.35, [[0.28, 15.3], [0.24, 15.9], [0.3, 16.1], [0.14, 16.35], [0.17, 16.55], [0, 16.7]], detail > 2 ? 7 : 4, STAIN);
    }
  }
  // The clock storey, pediment and crest.
  block(out, 'stone', -6.1, 41, 6.1, z, 13.6, 20.2, PALE, { top: false });
  const C = facade([0, z], [1, 0]);
  if (detail > 1) {
    for (const s of [-1, 1]) for (const u of [5.6, 4.6, 2.65, 1.9]) pilaster(out, detail > 2 ? 2 : 1, C, s * u - 0.3, s * u + 0.3, 15.2, 19.7, 0.16, TAN);
    for (const s of [-1, 1]) stud(out, 'stone', C, s * 3.6 - 0.35, s * 3.6 + 0.35, 16.6, 19, 0, 0.08, TAN);
  }
  const dial = placed(out, { x: 0, y: 17.8, z: z + 0.02 });
  const disc = (r, d, color, slot) => fan(dial, slot, range(pick(detail, 6, 8, 14, 24)).map((i, _, l) => [r * Math.cos((i / l.length) * 2 * Math.PI), r * Math.sin((i / l.length) * 2 * Math.PI), d]), color);
  disc(1.15, 0.1, STAIN, 'stone');
  disc(0.95, 0.14, WHITE, 'white');
  if (detail > 2) {
    for (const i of range(12)) {
      const a = (i / 12) * 2 * Math.PI;
      const q = (r, t) => [r * Math.cos(a) - t * Math.sin(a), r * Math.sin(a) + t * Math.cos(a), 0.16];
      quad4(dial, 'dark', q(0.68, -0.04), q(0.88, -0.04), q(0.88, 0.04), q(0.68, 0.04), IRON);
    }
    quad4(dial, 'dark', [-0.04, 0, 0.17], [0.04, 0, 0.17], [0.04, 0.72, 0.17], [-0.04, 0.72, 0.17], IRON);
    quad4(dial, 'dark', [0, -0.05, 0.17], [0.5, 0.12, 0.17], [0.47, 0.2, 0.17], [-0.03, 0.05, 0.17], IRON);
  }
  sweep(out, 'stone', [[-6.1, 41], [-6.1, z], [6.1, z], [6.1, 41]], pick(detail, [], [[0, 19.9], [0.5, 20.4], [0.5, 20.7], [0, 20.7]], [[0, 19.7], [0.2, 19.8], [0.2, 20.2], [0.6, 20.4], [0.6, 20.7], [0, 20.75]], [[0, 19.65], [0.18, 19.7], [0.18, 19.95, PALE], [0.12, 20], [0.12, 20.3], [0.55, 20.5, STAIN], [0.6, 20.75, STAIN], [0, 20.8, STAIN]]), PALE, { closed: false });
  const [e, y0, y1] = [6.7, 20.7, 23.9];
  face(out, 'stone', [[-e, y0, z + 0.1], [e, y0, z + 0.1], [0, y1, z + 0.1]], [0, 0, 1], PALE);
  face(out, 'stone', [[-e, y0, 41], [e, y0, 41], [0, y1, 41]], [0, 0, -1], STAIN);
  for (const s of [-1, 1]) {
    face(out, 'roof', [[s * e, y0, 41], [s * e, y0, z + 0.1], [0, y1, z + 0.1], [0, y1, 41]], [s, 1, 0], TILE);
    const k = (y1 - y0) / e;
    const R = (t, up, d) => [s * e * (1 - t), y0 + k * e * t + up, z + d];
    face(out, 'stone', [R(0, 0, 0.62), R(1, 0, 0.62), R(1, 0.42, 0.62), R(0, 0.42, 0.62)], [0, 0, 1], TAN);
    face(out, 'stone', [R(0, 0.42, -0.1), R(1, 0.42, -0.1), R(1, 0.42, 0.62), R(0, 0.42, 0.62)], [s, 3, 0], GRIME);
    face(out, 'stone', [R(0, 0, 0.1), R(1, 0, 0.1), R(1, 0, 0.62), R(0, 0, 0.62)], [-s, -3, 0], STAIN);
    face(out, 'stone', [R(0, 0, 0.62), R(0, 0.42, 0.62), R(0, 0.42, -0.1), R(0, 0, -0.1)], [s, 0, 0], TAN);
    block(out, 'stone', s * 5.5 - 0.75, z - 1.4, s * 5.5 + 0.75, z - 0.1, 20.6, 22.9, STAIN, { topColor: GRIME });
    for (const u of [5, 6]) for (const v of [-1.2, -0.3]) urn(out, detail, s * u, z + v, 22.9, 1.7);
  }
  if (detail > 1) {
    face(out, 'stone', [C.P(-4.4, 21.15, 0.13), C.P(4.4, 21.15, 0.13), C.P(0, 23.25, 0.13)], [0, 0, 1], TAN);
    fan(out, 'stone', range(10).map((i) => C.P(0.6 * Math.cos((i / 10) * 2 * Math.PI), 21.95 + 0.6 * Math.sin((i / 10) * 2 * Math.PI), 0.2)), PALE);
    if (detail > 2) for (const s of [-1, 1]) for (const k of range(4)) face(out, 'stone', [C.P(s * (0.75 + k * 0.72), 21.3, 0.19), C.P(s * (1.4 + k * 0.72), 21.3, 0.19), C.P(s * (0.85 + k * 0.72), 22.2 - k * 0.2, 0.19)], [0, 0, 1], PALE);
  }
  // The scrolled crest behind the pediment.
  const crest = [[-3.1, 21.9], [3.1, 21.9], [3.1, 23.9], [2.7, 24.1], [2.3, 24.7], [1.6, 25.3], [0.8, 25.7], [0.55, 26.4], [-0.55, 26.4], [-0.8, 25.7], [-1.6, 25.3], [-2.3, 24.7], [-2.7, 24.1], [-3.1, 23.9]];
  for (const [d, n] of [[-0.3, 1], [-1.1, -1]]) face(out, 'stone', crest.map(([u, v]) => [u, v, z + d]), [0, 0, n], TAN);
  crest.forEach(([u, v], i) => {
    const [p, q] = crest[(i + 1) % crest.length];
    if (i) face(out, 'stone', [[u, v, z - 0.3], [u, v, z - 1.1], [p, q, z - 1.1], [p, q, z - 0.3]], [q - v, u - p, 0].map((w) => w), GRIME);
  });
  if (detail > 1) {
    turned(out, 'stone', 0, z - 0.7, [[0.45, 26.5], [0.3, 26.9], [0.42, 27.1], [0.2, 27.5], [0, 27.8]], 8, GRIME);
    block(out, 'dark', -0.03, z - 0.73, 0.03, z - 0.67, 27.6, 29.4, IRON);
    // The great door and the niche with the figure of Saint James over it.
    door(out, detail, W, 0, 1.4, 0.5, 5.6, 0);
    stud(out, 'stone', W, -1.5, 1.5, 6.5, 7, 0, 0.35, PALE, { bottom: true });
    for (const s of [-1, 1]) stud(out, 'stone', W, s * 1.2 - 0.25, s * 1.2 + 0.25, 7, 10.1, 0, 0.25, PALE);
    stud(out, 'stone', W, -1.6, 1.6, 10.1, 10.5, 0, 0.4, PALE, { bottom: true });
    arched(out, 'stone', W, 0, 1.6, 7.1, 9, 8, 0.03, GRIME);
    turned(out, 'white', 0, z - 0.3, [[0.36, 7], [0.28, 8], [0.36, 8.5], [0.16, 8.75], [0.19, 9], [0, 9.2]], detail > 2 ? 8 : 5, WASH);
  } else flat(out, 'wood', W, -1.4, 1.4, 0.5, 5.6, 0.05, WOOD);
}

/** A panelled wooden door in a stone frame. */
function door(out, detail, F, u, h, y, Y, d) {
  flat(out, 'wood', F, u - h, u + h, y, Y, d + 0.06, WOOD);
  for (const s of [-1, 1]) stud(out, 'stone', F, s < 0 ? u - h - 0.35 : u + h, s < 0 ? u - h : u + h + 0.35, y, Y, d, d + 0.22, PALE, { top: false });
  stud(out, 'stone', F, u - h - 0.35, u + h + 0.35, Y, Y + 0.45, d, d + 0.26, PALE, { bottom: true });
  stud(out, 'stone', F, u - h - 0.55, u + h + 0.55, Y + 0.45, Y + 0.65, d, d + 0.45, PALE, { bottom: true });
  if (detail < 3) return;
  flat(out, 'wood', F, u - 0.04, u + 0.04, y, Y, d + 0.08, WOOD2);
  for (const s of [-1, 1]) for (const k of range(4)) {
    const [a, b] = [u + s * h * 0.5 - h * 0.34, u + s * h * 0.5 + h * 0.34];
    flat(out, 'wood', F, a, b, y + ((Y - y) * (k + 0.12)) / 4, y + ((Y - y) * (k + 0.88)) / 4, d + 0.08, WOOD2);
  }
}

const BAYS = 8;
function body(out, detail) {
  const [z0, z1] = [-13, 40.3],
    pitch = (z1 - z0) / BAYS;
  // Chapels, aisles and nave in three steps; roofs dark with moss between white walls.
  block(out, 'white', -17.9, z0 - 1, 17.9, z1, -2, 9.1, WHITE, { topSlot: 'roof', topColor: MOSS });
  block(out, 'white', -12.2, z0 - 1, 12.2, z1, 9, 13.8, WHITE, { topSlot: 'roof', topColor: MOSS });
  block(out, 'white', -6.2, z0 - 1, 6.2, z1 + 2, 13.7, 18, WHITE, { topSlot: 'roof', topColor: CREAM });
  // The transept with rounded gables, the choir and the lower rooms round it.
  const arch = (n, w, h) => range(n + 1).map((i) => {
    const t = (i / n) * 2 - 1;
    return [t * w, h * (1 - t * t)];
  });
  const vault = (x0, x1, y, h, w, cz, slot, color) => {
    const n = pick(detail, 2, 4, 6, 10),
      a = arch(n, w, h);
    for (const i of range(n)) face(out, slot, [[x0, y + a[i][1], cz + a[i][0]], [x1, y + a[i][1], cz + a[i][0]], [x1, y + a[i + 1][1], cz + a[i + 1][0]], [x0, y + a[i + 1][1], cz + a[i + 1][0]]], [0, 1, 0], color);
    for (const x of [x0, x1]) face(out, 'white', a.map(([u, v]) => [x, y + v, cz + u]), [x - (x0 + x1) / 2, 0, 0], WHITE);
  };
  block(out, 'white', -19.4, -27, 19.4, z0, -2, 17, WHITE, { topSlot: 'roof', topColor: MOSS });
  vault(-19.4, 19.4, 16.95, 1.7, 6.4, -20, 'roof', MOSS);
  block(out, 'white', -27.8, -46.7, -11.7, z0 - 0.02, -2, 11.8, WHITE, { topSlot: 'roof', topColor: MOSS });
  block(out, 'white', 12.1, -45.9, 32.7, z0 + 0.7, -2, 10.4, WHITE, { topSlot: 'roof', topColor: MOSS });
  block(out, 'white', -11.8, -39.6, 12.2, -26.9, -2, 13.8, WHITE, { topSlot: 'roof', topColor: MOSS });
  block(out, 'white', -6.2, -44.9, 6.5, -26.9, -2, 17.4, WHITE, { topSlot: 'roof', topColor: CREAM });
  if (detail > 0) {
    // Copings, windows and the row of small buttress roofs.
    const cope = (ring, y, closed = true) => sweep(out, 'white', ring, detail > 1 ? [[0, y - 0.7], [0.22, y - 0.6], [0.22, y - 0.4], [0.05, y - 0.35], [0.05, y + 0.45], [-0.3, y + 0.45], [-0.3, y - 0.1]] : [[0.02, y - 0.1], [0.1, y + 0.4], [-0.3, y + 0.4], [-0.3, y - 0.1]], CREAM, { closed });
    cope([[-17.9, z0], [-17.9, z1]], 9.1, false);
    cope([[17.9, z1], [17.9, z0]], 9.1, false);
    cope([[-12.2, z0], [-12.2, z1]], 13.8, false);
    cope([[12.2, z1], [12.2, z0]], 13.8, false);
    cope([[-6.2, z0], [-6.2, z1 + 2]], 18, false);
    cope([[6.2, z1 + 2], [6.2, z0]], 18, false);
    cope([[-6.4, z0], [-19.4, z0], [-19.4, -27], [-6.4, -27]].reverse(), 17, false);
    cope([[19.4, -27], [19.4, z0], [6.4, z0]].reverse().reverse(), 17, false);
    cope(rect(-27.8, -46.7, -19.4, z0 - 0.02), 11.8);
    cope(rect(12.1, -45.9, 32.7, z0 + 0.7), 10.4);
    for (const s of [-1, 1]) {
      const wall = (x) => facade([s * x, 0], [0, -s]);
      for (const i of range(BAYS)) {
        const z = z0 + pitch * (i + 0.5),
          u = -s * z;
        for (const [x, y, Y, w] of [[12.2, 10.6, 12, 1.2], [6.2, 14.9, 16.4, 1.3], [17.9, 5, 7, 1.2]]) {
          const F = wall(x);
          if (detail > 2) arched(out, 'white', F, u, w + 0.6, y - 0.2, Y + 0.1, 8, 0.04, CREAM);
          detail > 1 ? arched(out, 'dark', F, u, w, y, Y, pick(detail, 0, 0, 5, 8), 0.07, GLASS) : flat(out, 'dark', F, u - w / 2, u + w / 2, y, Y + 0.4, 0.05, GLASS);
        }
        // Saucer vaults over the aisles, with pale ribs.
        if (detail > 1) turned(out, 'roof', s * 9.2, z, [[2.7, 13.78], [1.9, 14.3], [0.8, 14.6], [0, 14.66]], 0, MOSS, { ribs: detail > 2 ? 8 : 4, rw: 0.16, ribColor: CREAM });
        if (detail > 1) turned(out, 'roof', 0, z, [[2.9, 17.98], [1.9, 18.5], [0, 18.8]], detail > 2 ? 14 : 8, CREAM);
        // Buttress blocks with pointed roofs on the chapels, and the scrolls that lean on the aisle wall.
        const bz = z + pitch / 2;
        if (i + 1 === BAYS) continue;
        block(out, 'white', s * 16.4 - 1.35, bz - 1.25, s * 16.4 + 1.35, bz + 1.25, 9, 10.3, WHITE, { top: false });
        const t = [s * 16.4, 11.9, bz],
          r = rect(s * 16.4 - 1.6, bz - 1.5, s * 16.4 + 1.6, bz + 1.5);
        r.forEach((p, k) => {
          const q = r[(k + 1) % 4];
          tri(out, 'roof', [p[0], 10.25, p[1]], [q[0], 10.25, q[1]], t, MOSS);
        });
        if (detail > 1) for (const [x, y, len, h] of [[12.2, 9, 2.6, 3.6], [6.2, 13.7, 1.5, 3]]) {
          const [a, b] = [s * x, s * (x + len)];
          for (const d of [-0.3, 0.3]) face(out, 'white', [[a, y, bz + d], [b, y, bz + d], [b, y + 0.6, bz + d], [s * (x + len * 0.35), y + h * 0.45, bz + d], [a, y + h, bz + d]], [0, 0, d], WHITE);
          face(out, 'white', [[b, y, bz - 0.3], [b, y, bz + 0.3], [b, y + 0.6, bz + 0.3], [b, y + 0.6, bz - 0.3]], [s, 0, 0], WHITE);
          face(out, 'white', [[b, y + 0.6, bz - 0.3], [b, y + 0.6, bz + 0.3], [s * (x + len * 0.35), y + h * 0.45, bz + 0.3], [s * (x + len * 0.35), y + h * 0.45, bz - 0.3]], [s, 1, 0], CREAM);
          face(out, 'white', [[s * (x + len * 0.35), y + h * 0.45, bz - 0.3], [s * (x + len * 0.35), y + h * 0.45, bz + 0.3], [a, y + h, bz + 0.3], [a, y + h, bz - 0.3]], [s, 1, 0], CREAM);
        }
      }
      // Windows of the rooms beside the transept.
      if (detail > 1) {
        const G = facade([s < 0 ? -23.6 : 25.3, s < 0 ? z0 - 0.02 : z0 + 0.7], [1, 0]);
        for (const u of [-2.6, 2.6]) arched(out, 'dark', G, u, 1.7, 6.2, 7.6, 6, 0.06, GLASS);
        const H = s < 0 ? facade([-27.8, -30], [0, 1]) : facade([32.7, -30], [0, -1]);
        for (const i of range(6)) arched(out, 'dark', H, -13.5 + i * 5.4, 1.6, 5.6, 7.2, 6, 0.06, GLASS);
        const E = facade([s * 12, z0], [1, 0]);
        arched(out, 'dark', E, s * 3.4, 1.8, 14.2, 15.4, 6, 0.06, WOOD2);
        const T = s < 0 ? facade([-19.4, -20], [0, 1]) : facade([19.4, -20], [0, -1]);
        fan(out, 'dark', range(detail > 2 ? 14 : 8).map((i, _, l) => T.P(1.1 * Math.cos((i / l.length) * 2 * Math.PI), 14.8 + 1.1 * Math.sin((i / l.length) * 2 * Math.PI), 0.07)), GLASS);
        const B = facade([s < 0 ? -19.7 : 22.4, s < 0 ? -46.7 : -45.9], [-1, 0]);
        for (const u of [-5, 0, 5]) arched(out, 'dark', B, u, 1.5, 5.4, 7, 6, 0.06, GLASS);
      }
    }
    // The small bell turret beside the choir.
    const [tx, tz] = [-15.4, -31];
    block(out, 'white', tx - 1.5, tz - 1.5, tx + 1.5, tz + 1.5, 11.7, 17.6, WHITE, { topColor: CREAM });
    block(out, 'stone', tx - 1.2, tz - 1.2, tx + 1.2, tz + 1.2, 17.5, 20.2, PALE, { topColor: STAIN });
    for (const F of sides(tx, tz, 1.2)) arched(out, 'dark', F, 0, 1, 18, 19.2, 5, 0.05, DARK);
    if (detail > 1) sweep(out, 'stone', rect(tx - 1.2, tz - 1.2, tx + 1.2, tz + 1.2), [[0, 19.9], [0.3, 20.1], [0.3, 20.3], [-0.1, 20.35]], STAIN);
    turned(out, 'roof', tx, tz, [[1.2, 20.2], [1.05, 20.9], [0.6, 21.4], [0, 21.8]], pick(detail, 4, 6, 8, 12), BLUE);
  }
}

function dome(out, detail) {
  const [x, z] = [0, -20];
  const n = pick(detail, 8, 12, 16, 32);
  block(out, 'white', x - 6.4, z - 6.4, x + 6.4, z + 6.4, 16, 18.4, WHITE, { topSlot: 'roof', topColor: MOSS });
  if (detail > 1) turned(out, 'stone', x, z, [[6.2, 18.3], [6.2, 18.9, STAIN], [5.2, 18.95, STAIN]], n, STAIN);
  turned(out, 'stone', x, z, [[detail > 1 ? 5 : 5.6, 18.2], [detail > 1 ? 5 : 5.6, 23]], n, TAN);
  const m = 16;
  if (detail > 1) for (const i of range(m)) {
    const a = (i / m) * 2 * Math.PI,
      b = ((i + 0.5) / m) * 2 * Math.PI;
    turned(out, 'stone', x + 5.6 * Math.sin(a), z + 5.6 * Math.cos(a), [[0.27, 18.9], [0.24, 22.6]], detail > 2 ? 8 : 4, PALE);
    if (detail > 2) turned(out, 'stone', x + 5.6 * Math.sin(a), z + 5.6 * Math.cos(a), [[0.25, 22.2], [0.4, 22.5, STAIN], [0.4, 22.7, STAIN]], 6, STAIN);
    const F = facade([x + 5 * Math.sin(b), z + 5 * Math.cos(b)], [Math.cos(b), -Math.sin(b)]);
    arched(out, 'dark', F, 0, 0.85, 19.6, 21.4, detail > 2 ? 6 : 3, 0.08, GLASS);
  }
  turned(out, 'stone', x, z, pick(detail, [[5.6, 22.9], [5.8, 23.8]], [[5.6, 22.6], [6.1, 23.3], [6.1, 23.7], [5.4, 23.9]], [[5, 22.65], [5.95, 22.65, STAIN], [5.95, 23.1], [6.3, 23.4, STAIN], [6.3, 23.7, GRIME], [5.4, 23.9, GRIME]], [[5, 22.65], [5.9, 22.65, STAIN], [5.9, 23], [6.05, 23.1, STAIN], [6.35, 23.35, STAIN], [6.4, 23.65, GRIME], [5.7, 23.8, GRIME], [5.6, 24.1, STAIN], [5.4, 24.15, GRIME]]), n, TAN);
  const r = 5.4,
    k = pick(detail, 2, 3, 6, 10);
  const cupola = range(k + 1).map((i) => {
    const a = (i / k) * Math.PI * 0.46;
    return [r * Math.cos(a), 23.9 + 4.9 * Math.sin(a), i % 2 ? BLUE : BLUE2];
  });
  turned(out, 'roof', x, z, cupola, n, BLUE, detail > 2 ? { ribs: 20, rw: 0.13 } : {});
  turned(out, 'stone', x, z, detail > 1 ? [[1.1, 28.5], [1.1, 28.9], [0.75, 29], [0.75, 30.1], [1, 30.3], [0.7, 30.4]] : [[1, 28.5], [0.8, 30.4]], pick(detail, 4, 6, 8, 12), STAIN);
  turned(out, 'roof', x, z, [[0.72, 30.4], [0.72, 30.8], [0.45, 31.2], [0, 31.5]], pick(detail, 4, 6, 8, 12), BLUE);
  if (detail > 1) cross(out, x, z, 31.4, 1.5);
}

/** The forecourt: paving, two broad steps, and the stone posts with balls and iron railings. */
function forecourt(out, detail) {
  const plan = [[-17.6, FRONT], [-17.6, 50.4], [-12.6, 56.4], [12.6, 56.4], [17.6, 50.4], [17.6, FRONT]];
  cap(out, 'stone', plan, 0.32, PAVE);
  for (const i of range(5)) {
    const [p, q] = [plan[i], plan[i + 1]];
    quad4(out, 'stone', [p[0], -1, p[1]], [q[0], -1, q[1]], [q[0], 0.32, q[1]], [p[0], 0.32, p[1]], PAVE);
  }
  if (detail < 1) return;
  const posts = [[-17.2, 50.2], [-12.4, 55.9], [-7.4, 55.9], [-2.5, 55.9], [2.5, 55.9], [7.4, 55.9], [12.4, 55.9], [17.2, 50.2]];
  for (const [x, z] of posts) {
    block(out, 'white', x - 0.5, z - 0.5, x + 0.5, z + 0.5, 0.3, 3.4, WHITE);
    if (detail < 2) continue;
    block(out, 'white', x - 0.62, z - 0.62, x + 0.62, z + 0.62, 0.3, 0.7, CREAM);
    block(out, 'white', x - 0.65, z - 0.65, x + 0.65, z + 0.65, 3.4, 3.65, CREAM, { bottom: true });
    turned(out, 'white', x, z, [[0.2, 3.65], [0.16, 3.85], [0.42, 4.15], [0.42, 4.4], [0.2, 4.65], [0, 4.7]], detail > 2 ? 8 : 5, GRIME);
  }
  if (detail < 2) return;
  const runs = [[-17.4, 46.9], ...posts, [17.4, 46.9]];
  runs.slice(1).forEach((q, i) => {
    const p = runs[i];
    if (i === 4) return; // the gate stands open
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      F = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
    const bar = (a, b, y, Y) => {
      for (const s of [1, -1]) s > 0 ? flat(out, 'dark', F, a, b, y, Y, 0.02, IRON) : quad4(out, 'dark', F.P(b, y, -0.02), F.P(a, y, -0.02), F.P(a, Y, -0.02), F.P(b, Y, -0.02), IRON);
    };
    for (const y of [0.55, 1.5, 2.4]) bar(0.3, l - 0.3, y, y + 0.06);
    if (detail > 2) for (const k of range(Math.floor(l / 0.32) - 1)) bar(0.32 * (k + 1), 0.32 * (k + 1) + 0.04, 0.4, 2.75);
  });
}

/** A tiled roof over x0..x1, z0..z1 with its ridge along the longer side; `hips` says which ends slope (low end, high end). */
function tiled(out, detail, x0, z0, x1, z1, y, h, hips = [1, 1], over = 0.4) {
  const [a0, b0, a1, b1] = [x0 - over, z0 - over, x1 + over, z1 + over],
    along = x1 - x0 >= z1 - z0,
    half = (along ? b1 - b0 : a1 - a0) / 2,
    mid = along ? (b0 + b1) / 2 : (a0 + a1) / 2,
    P = (u, v, t) => (along ? [u, t, v] : [v, t, u]),
    [u0, u1, v0, v1] = along ? [a0, a1, b0, b1] : [b0, b1, a0, a1],
    [r0, r1] = [u0 + (hips[0] ? half : 0), u1 - (hips[1] ? half : 0)],
    N = (u, v) => (along ? [u, 1, v] : [v, 1, u]);
  face(out, 'roof', [P(u0, v0, y), P(u1, v0, y), P(r1, mid, y + h), P(r0, mid, y + h)], N(0, -1), ROOFS);
  face(out, 'roof', [P(u0, v1, y), P(u1, v1, y), P(r1, mid, y + h), P(r0, mid, y + h)], N(0, 1), ROOFS);
  for (const [hip, u, r, s] of [[hips[0], u0, r0, -1], [hips[1], u1, r1, 1]]) {
    const n = hip ? N(s, 0) : along ? [s, 0, 0] : [0, 0, s];
    face(out, hip ? 'roof' : 'white', [P(u, v0, y), P(u, v1, y), P(r, mid, y + h)], n, hip ? ROOFS : WHITE);
  }
  face(out, 'white', [P(u0, v0, y), P(u1, v0, y), P(u1, v1, y), P(u0, v1, y)], [0, -1, 0], CREAM);
  if (detail < 2) return;
  // Ridge tiles as a low three-sided strip.
  const w = 0.16;
  for (const s of [-1, 1]) face(out, 'roof', [P(r0, mid + s * w, y + h - 0.05), P(r1, mid + s * w, y + h - 0.05), P(r1, mid, y + h + 0.12), P(r0, mid, y + h + 0.12)], N(0, s), RIDGE);
}

/** The low rooms pressed against both sides of the church, the old school and the museum beside it. */
function annexes(out, detail) {
  // Toward the Archbishop's Palace: a door screen, a shed, a low passage and the barrel-vaulted room with its red end.
  block(out, 'white', -21.55, 45.95, -17.9, 46.5, -1, 5, WHITE, { topColor: CREAM });
  const S = facade([-19.7, 46.5], [1, 0]);
  flat(out, 'dark', S, -0.75, 0.75, 0.1, 3, 0.05, DARK);
  if (detail > 1) {
    sweep(out, 'white', [[-21.6, 46.5], [-17.9, 46.5]], [[0, 4.3], [0.2, 4.45], [0.2, 4.6], [0, 4.65]], CREAM, { closed: false });
    for (const s of [-1, 1]) stud(out, 'white', S, s < 0 ? -1 : 0.75, s < 0 ? -0.75 : 1, 0, 3, 0, 0.12, CREAM, { top: false });
    stud(out, 'white', S, -1, 1, 3, 3.25, 0, 0.14, CREAM, { bottom: true });
    urn(out, detail, -21.3, 46.2, 5, 0.8, WHITE);
  }
  block(out, 'white', -21.5, 35.6, -17.9, 44.2, -1, 5.6, WHITE, { top: false });
  face(out, 'roof', [[-21.8, 5.6, 35.4], [-21.8, 5.6, 44.5], [-17.9, 6.9, 44.5], [-17.9, 6.9, 35.4]], [-1, 3, 0], SHEET);
  for (const [z, n] of [[44.2, 1], [35.6, -1]]) face(out, 'white', [[-21.5, 5.6, z], [-17.9, 5.6, z], [-17.9, 6.85, z]], [0, 0, n], WHITE);
  if (detail > 1) {
    face(out, 'white', [[-21.8, 5.58, 35.4], [-21.8, 5.58, 44.5], [-17.9, 6.88, 44.5], [-17.9, 6.88, 35.4]], [1, -3, 0], CREAM);
    window_(out, detail, facade([-19.6, 44.2], [1, 0]), 0, 1, 4.4, 5.3, { slot: 'white', color: CREAM });
    if (detail > 2) for (const i of range(17)) face(out, 'roof', [[-21.75, 5.7, 35.7 + i * 0.54], [-21.75, 5.7, 35.8 + i * 0.54], [-17.95, 6.96, 35.8 + i * 0.54], [-17.95, 6.96, 35.7 + i * 0.54]], [-1, 3, 0], GRIME);
  }
  block(out, 'white', -21.5, 13.9, -17.9, 35.7, -1, 4, WHITE, { topSlot: 'roof', topColor: MOSS });
  block(out, 'white', -29.1, -12.95, -17.9, 13.9, -1, 4.2, WHITE, { topSlot: 'roof', topColor: MOSS });
  const n = pick(detail, 3, 5, 8, 14),
    [c, r, h] = [-24.4, 3.2, 2.7];
  const at = range(n + 1).map((i) => [c - r * Math.cos((i / n) * Math.PI), 4.15 + h * Math.sin((i / n) * Math.PI)]);
  range(n).forEach((i) => {
    const [p, q] = [at[i], at[i + 1]];
    face(out, 'roof', [[p[0], p[1], -12.9], [p[0], p[1], 13.8], [q[0], q[1], 13.8], [q[0], q[1], -12.9]], [(p[0] + q[0]) / 2 - c, (p[1] + q[1]) / 2 - 3, 0], SHEET);
  });
  face(out, 'white', at.map(([x, y]) => [x, y, 13.8]), [0, 0, 1], RED);
  if (detail > 1) for (const z of [-8.2, -11]) {
    turned(out, 'white', c, z, [[0.75, 6.6], [0.75, 7.7], [0.95, 7.8, CREAM], [0.9, 7.95, CREAM], [0, 8.6, CREAM]], detail > 2 ? 8 : 6, WHITE);
    for (const a of range(4)) {
      const t = (a / 4) * 2 * Math.PI + Math.PI / 4;
      if (detail > 2) quad4(out, 'dark', ...[[-0.2, 6.95], [0.2, 6.95], [0.2, 7.55], [-0.2, 7.55]].map(([u, v]) => [c + 0.76 * Math.sin(t) + u * Math.cos(t), v, z + 0.76 * Math.cos(t) - u * Math.sin(t)]), GLASS);
    }
  }
  // Toward the school: a gate between stone posts, and low rooms along the passage.
  block(out, 'white', 17.9, 7, 21.6, 36, -1, 4, WHITE, { topSlot: 'roof', topColor: MOSS });
  cap(out, 'stone', rect(17.9, 36, 21.6, 46.6), 0.12, PAVE);
  if (detail > 1) {
    block(out, 'white', 20.7, 46, 21.6, 46.9, -1, 3.8, WHITE);
    turned(out, 'white', 21.15, 46.45, [[0.45, 3.8], [0.6, 3.95], [0.2, 4.1], [0.42, 4.4], [0.2, 4.7], [0, 4.8]], detail > 2 ? 8 : 5, GRIME);
    const G = facade([19.5, 46.3], [1, 0]);
    for (const k of range(detail > 2 ? 9 : 4)) block(out, 'dark', 18.4 + (k * 2.2) / (detail > 2 ? 8 : 3) - 0.03, 46.27, 18.4 + (k * 2.2) / (detail > 2 ? 8 : 3) + 0.03, 46.33, 0.1, 3, IRON);
    for (const y of [0.4, 2.7]) stud(out, 'dark', G, -1.3, 1.2, y, y + 0.07, -0.05, 0.05, IRON, { bottom: true });
  }
  // The old Colegio de Infantes: one storey round a court, its long front with a stone portal.
  const [X0, X1, Z0, Z1] = [21.65, 54.15, 20.1, 46.65],
    EAVE = 4.75;
  block(out, 'white', X0, 36.2, X1, Z1, -1, EAVE, WHITE, { top: false });
  block(out, 'white', X0, Z0, 32.15, 36.25, -1, EAVE, WHITE, { top: false });
  block(out, 'white', 43.5, Z0, X1, 36.25, -1, EAVE, WHITE, { top: false });
  tiled(out, detail, X0, 36.2, X1, Z1 - 0.8, EAVE, 2.3);
  tiled(out, detail, X0, Z0 + 0.4, 32.15, 41.2, EAVE, 2.35, [0, 1]);
  tiled(out, detail, 43.5, Z0 + 0.4, X1, 41.2, EAVE, 2.35, [0, 1]);
  cap(out, 'stone', rect(32.15, Z0, 43.5, 36.2), 0.1, PAVE);
  block(out, 'roof', 32.1, 27.5, 43.55, 36.3, 4.35, 4.55, SHEET, { bottom: true });
  block(out, 'white', X0, Z1 - 0.45, X1, Z1, 4.6, 5.25, WHITE, { topColor: CREAM });
  const C = facade([(X0 + X1) / 2, Z1], [1, 0]);
  if (detail > 0) {
    for (const s of [-1, 1]) for (const k of range(4)) {
      const u = s * (4.5 + k * 3.15);
      arched(out, 'dark', C, u, 1.3, 1.1, 2.5, pick(detail, 0, 2, 6, 10), 0.05, s < 0 && k === 2 ? CREAM : GLASS);
      if (detail < 2) continue;
      for (const t of [-1, 1]) stud(out, 'white', C, t < 0 ? u - 0.9 : u + 0.65, t < 0 ? u - 0.65 : u + 0.9, 0.9, 2.5, 0, 0.1, CREAM);
      stud(out, 'white', C, u - 0.95, u + 0.95, 0.85, 1.1, 0, 0.2, CREAM, { bottom: true });
      stud(out, 'white', C, u + s * 1.57 - 0.22, u + s * 1.57 + 0.22, 0, 4.3, 0, 0.12, CREAM, { top: false });
      urn(out, detail, C.P(u + s * 1.57, 0, 0)[0], Z1 - 0.22, 5.25, 0.8, WHITE);
      if (detail > 2) {
        range(8).forEach((i) => {
          const [a, b] = [(i / 8) * Math.PI, ((i + 1) / 8) * Math.PI],
            Q = (r0, t) => C.P(u + r0 * Math.cos(t), 2.5 + r0 * Math.sin(t), 0.1);
          quad4(out, 'white', Q(0.65, a), Q(0.9, a), Q(0.9, b), Q(0.65, b), CREAM);
        });
        if (s > 0 || k !== 2) for (const g of range(5)) flat(out, 'dark', C, u - 0.5 + g * 0.25 - 0.015, u - 0.5 + g * 0.25 + 0.015, 1.1, 2.9, 0.08, IRON);
      }
    }
    if (detail > 1) {
      sweep(out, 'white', [[X0, Z1], [X1, Z1], [X1, Z1 - 0.45]], [[0, 4.25], [0.12, 4.3], [0.25, 4.5], [0.25, 4.62], [0, 4.66]], CREAM, { closed: false });
      stud(out, 'white', C, -16.2, 16.2, 0, 0.8, 0, 0.05, BASE);
    }
    // The portal: grey stone, an arched door between pilasters, a pediment.
    stud(out, 'stone', C, -2.4, 2.4, 0, 4.7, 0, 0.3, STAIN, { top: false });
    arched(out, 'wood', C, 0, 2, 0.1, 2.4, pick(detail, 0, 3, 6, 12), 0.34, WOOD2);
    for (const s of [-1, 1]) if (detail > 1) pilaster(out, detail, C, s * 1.8 - 0.35, s * 1.8 + 0.35, 0, 4, 0.2, STAIN, 0.3);
    stud(out, 'stone', C, -2.6, 2.6, 4, 4.7, 0, 0.55, STAIN, { bottom: true });
    const Q = (u, v, d) => C.P(u, v, d);
    face(out, 'stone', [Q(-2.7, 4.7, 0.55), Q(2.7, 4.7, 0.55), Q(0, 6.1, 0.55)], [0, 0, 1], PALE);
    face(out, 'stone', [Q(-2.7, 4.7, -0.45), Q(2.7, 4.7, -0.45), Q(0, 6.1, -0.45)], [0, 0, -1], STAIN);
    for (const s of [-1, 1]) face(out, 'stone', [Q(s * 2.7, 4.7, 0.55), Q(0, 6.1, 0.55), Q(0, 6.1, -0.45), Q(s * 2.7, 4.7, -0.45)], [s, 2, 0], GRIME);
    if (detail > 1) for (const s of [-1, 1]) {
      face(out, 'stone', [Q(s * 2.85, 4.72, 0.7), Q(0, 6.2, 0.7), Q(0, 6.45, 0.7), Q(s * 2.85, 4.97, 0.7)], [0, 0, 1], STAIN);
      face(out, 'stone', [Q(s * 2.85, 4.97, 0.7), Q(0, 6.45, 0.7), Q(0, 6.45, 0), Q(s * 2.85, 4.97, 0)], [s, 2, 0], GRIME);
      face(out, 'stone', [Q(s * 2.85, 4.72, 0.7), Q(0, 6.2, 0.7), Q(0, 6.2, 0.55), Q(s * 2.85, 4.72, 0.55)], [-s, -2, 0], STAIN);
    }
    const E = facade([X1, 33.4], [0, -1]);
    for (const k of range(5)) window_(out, detail, E, -11 + k * 5.5, 1.3, 1.1, 3, { slot: 'white', color: CREAM });
  }
  // The museum behind the court: two storeys with a gallery and a scrolled bell gable.
  block(out, 'white', 21.5, 7, 54.2, Z0, -1, 8.4, WHITE, { top: false });
  tiled(out, detail, 21.5, 7, 54.2, Z0, 8.4, 2.1);
  if (detail > 0) {
    const M = facade([37.85, Z0], [1, 0]);
    for (const s of [-1, 1]) {
      flat(out, 'dark', M, s < 0 ? -8.4 : 2.2, s < 0 ? -2.2 : 8.4, 5.4, 7.7, 0.05, DARK);
      if (detail > 1) for (const k of range(4)) stud(out, 'white', M, s * (2.6 + k * 1.85) - 0.12, s * (2.6 + k * 1.85) + 0.12, 5.4, 7.7, 0.05, 0.25, WHITE, { top: false });
      if (detail > 1) stud(out, 'white', M, s < 0 ? -8.5 : 2.1, s < 0 ? -2.1 : 8.5, 5.4, 6.2, 0.05, 0.16, CREAM);
      if (detail > 1) stud(out, 'white', M, s < 0 ? -8.6 : 2.1, s < 0 ? -2.1 : 8.6, 7.7, 7.95, 0, 0.4, WHITE, { bottom: true });
    }
    const crest = [[-1.9, 5.4], [1.9, 5.4], [1.9, 9.1], [1.5, 9.4], [1.15, 9.9], [0.8, 10.6], [0, 10.9], [-0.8, 10.6], [-1.15, 9.9], [-1.5, 9.4], [-1.9, 9.1]];
    for (const [d, m] of [[0.55, 1], [0.1, -1]]) face(out, 'white', crest.map(([u, v]) => M.P(u, v, d)), [0, 0, m], WHITE);
    crest.forEach(([u, v], i) => {
      const [p, q] = crest[(i + 1) % crest.length];
      face(out, 'white', [M.P(u, v, 0.55), M.P(u, v, 0.1), M.P(p, q, 0.1), M.P(p, q, 0.55)], [q - v, u - p, 0], CREAM);
    });
    if (detail > 1) {
      arched(out, 'dark', M, 0, 1, 6, 7, 6, 0.58, DARK);
      fan(out, 'stone', range(12).map((i) => M.P(0.55 * Math.cos((i / 12) * 2 * Math.PI), 9.3 + 0.55 * Math.sin((i / 12) * 2 * Math.PI), 0.6)), TAN);
      for (const s of [-1, 1]) turned(out, 'white', M.P(s * 1.65, 0, 0)[0], Z0 + 0.33, [[0.2, 9.2], [0.32, 9.6], [0.2, 9.95], [0, 10.05]], 6, WHITE);
      for (const [F, us] of [[facade([54.2, 13.5], [0, -1]), [-4, 0, 4]], [facade([37.85, 7], [-1, 0]), range(7).map((i) => (i - 3) * 4.4)]]) for (const u of us) for (const y of [1.1, 5.2]) window_(out, detail, F, u, 1.2, y, y + 2, { slot: 'white', color: CREAM });
    }
  }
}

function build(out, detail) {
  for (const s of [-1, 1]) tower(out, detail, s);
  centre(out, detail);
  body(out, detail);
  dome(out, detail);
  forecourt(out, detail);
  annexes(out, detail);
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

