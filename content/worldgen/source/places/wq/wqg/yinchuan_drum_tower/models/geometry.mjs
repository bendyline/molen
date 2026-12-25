/**
 * Yinchuan Drum Tower: a battered brick podium with four gates, four brick corner houses, a
 * latticed parapet and the three-tier timber pavilion with its crossed gables. Metres, +Y up,
 * +Z is the east face, +X the north face. Sizes were read from four open photographs through
 * fitted cameras (reference-rights/open-review.md) and are kept in exterior-fit.json.
 */
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from './exterior-fit.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', localRef: 'palette:#ffffff', name: 'Podium brick', roughness: 0.94, metallic: 0 },
  grey: { slot: 'wall', localRef: 'palette:#fefefe', name: 'Grey house brick', roughness: 0.94, metallic: 0 },
  clay: { slot: 'roof', localRef: 'palette:#fdfdfd', name: 'Unglazed roof tile', roughness: 0.9, metallic: 0 },
  lacquer: { slot: 'trim', localRef: 'palette:#fcfcfc', name: 'Painted timber', roughness: 0.72, metallic: 0 },
  gold: { slot: 'trim', localRef: 'palette:#fbfbfb', name: 'Gilding', roughness: 0.42, metallic: 0.2 },
  shade: { slot: 'window', localRef: 'palette:#fafafa', name: 'Doors and lattice', roughness: 0.8, metallic: 0 },
};
const c = {
  brick: ['a3947d', 'a8997f', '9e907a', 'a5957c'].map(rgb),
  course: rgb('93856f'),
  ring: rgb('ab9f8b'),
  joint: rgb('857a68'),
  grey: rgb('7c7c7b'),
  greyLight: rgb('8b8a87'),
  greyDark: rgb('666767'),
  hole: rgb('3b3a38'),
  tile: rgb('8f8a7f'),
  tileLight: rgb('a8a296'),
  tileDark: rgb('6f6a60'),
  ridge: rgb('8f897d'),
  eave: rgb('8a5a2c'),
  soffit: rgb('6d4426'),
  red: rgb('9b2a20'),
  door: rgb('b3231c'),
  redDark: rgb('6e2a22'),
  lattice: rgb('57251d'),
  column: rgb('8c4a41'),
  blue: rgb('2f4c86'),
  green: rgb('3f7466'),
  bracket: rgb('30496a'),
  gold: rgb('c39a3c'),
  floor: rgb('8d877b'),
  pediment: rgb('8f4a42'),
  shadow: rgb('3c2a24'),
};
const { podium: PD, parapet: PR, house: HS, porch: PO, tiers: TI, gable: GA } = fit;
const lerp = (a, b, t) => a + (b - a) * t;
const range = (n) => Array.from({ length: n }, (_, i) => i);

// Every part is written in its own frame; `frame` turns it a quarter turn and moves it.
let turn = 0,
  shift = [0, 0];
const put = ([x, y, z]) => {
  const [a, b] = [
    [x, z],
    [z, -x],
    [-x, -z],
    [-z, x],
  ][turn];
  return [a + shift[0], y, b + shift[1]];
};
function framed(k, move, draw) {
  const old = [turn, shift];
  turn = k;
  shift = move;
  draw();
  [turn, shift] = old;
}
/** Quad or triangle; corners counterclockwise from outside. Bent quads become two triangles. */
function face(out, slot, points, color) {
  const p = points
    .map(put)
    .filter((v, i, all) => i === 0 || v.some((n, k) => Math.abs(n - all[i - 1][k]) > 1e-6));
  if (p.length > 2 && p[0].every((n, k) => Math.abs(n - p.at(-1)[k]) < 1e-6)) p.pop();
  if (p.length < 3) return;
  if (p.length === 3) return tri(out, slot, ...p, color);
  const [a, b, d, e] = p;
  const u = b.map((n, k) => n - a[k]),
    v = d.map((n, k) => n - a[k]),
    w = e.map((n, k) => n - a[k]);
  const bend =
    w[0] * (u[1] * v[2] - u[2] * v[1]) + w[1] * (u[2] * v[0] - u[0] * v[2]) + w[2] * (u[0] * v[1] - u[1] * v[0]);
  if (Math.abs(bend) < 1e-4) return quad4(out, slot, a, b, d, e, color);
  tri(out, slot, a, b, d, color);
  tri(out, slot, a, d, e, color);
}
function box(out, slot, x0, x1, y0, y1, z0, z1, color, { bottom = false, top = true, back = true } = {}) {
  face(out, slot, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], color);
  if (back) face(out, slot, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], color);
  face(out, slot, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], color);
  face(out, slot, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], color);
  if (top) face(out, slot, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], color);
  if (bottom) face(out, slot, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], color);
}

/** Outline of an arch head from the right springing point to the left one. */
function arch(half, rise, steps, pointed) {
  return range(steps + 1).map((i) => {
    const a = (i / steps) * Math.PI;
    const x = half * Math.cos(a);
    return [x, rise * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / half, 2)), pointed ? 0.58 : 0.5)];
  });
}

/**
 * A wall on the +Z side of the current frame with arched openings. `at(u, y, back)` gives its
 * points. Openings are deep: jambs, vault and sill are drawn, `fill` paints what closes them.
 */
function pierced(out, slot, at, ends, y0, y1, openings, color, steps) {
  const sorted = [...openings].sort((a, b) => a.u - b.u);
  const panel = (left, right) =>
    face(out, slot, [at(left(y0), y0), at(right(y0), y0), at(right(y1), y1), at(left(y1), y1)], color);
  let left = (y) => ends(y)[0];
  for (const o of sorted) {
    const l = o.u - o.half,
      r = o.u + o.half;
    panel(left, () => l);
    left = () => r;
    if (o.sill > y0) face(out, slot, [at(l, y0), at(r, y0), at(r, o.sill), at(l, o.sill)], color);
    const head = arch(o.half, o.rise, o.steps ?? steps, o.pointed).map(([x, y]) => [o.u + x, o.spring + y]);
    for (let i = 0; i + 1 < head.length; i++) {
      const [ax, ay] = head[i],
        [bx, by] = head[i + 1];
      face(out, slot, [at(bx, by), at(ax, ay), at(ax, y1), at(bx, y1)], color);
      face(out, slot, [at(ax, ay), at(bx, by), at(bx, by, o.deep), at(ax, ay, o.deep)], o.jamb);
    }
    face(out, slot, [at(l, o.sill, o.deep), at(l, o.sill), at(l, o.spring), at(l, o.spring, o.deep)].toReversed(), o.jamb);
    face(out, slot, [at(r, o.sill), at(r, o.sill, o.deep), at(r, o.spring, o.deep), at(r, o.spring)].toReversed(), o.jamb);
    face(out, slot, [at(l, o.sill), at(r, o.sill), at(r, o.sill, o.deep), at(l, o.sill, o.deep)], o.jamb);
    o.fill(o, head);
  }
  panel(left, (y) => ends(y)[1]);
}

const batter = (y) => lerp(PD.foot, PD.top, y / PD.deck);

function gate(out, detail, o, at) {
  // Two red leaves with nine rows of gilded studs.
  const panel = (points, slot, color, d) => face(out, slot, points.map(([u, y]) => at(u, y, o.deep - d)), color);
  const head = arch(o.half, o.rise, o.steps ?? (detail > 2 ? 16 : detail > 1 ? 12 : 4), o.pointed).map(([x, y]) => [o.u + x, o.spring + y]);
  panel([[o.u - o.half, o.sill], [o.u + o.half, o.sill], [o.u + o.half, o.spring], [o.u - o.half, o.spring]], 'shade', c.door, 0);
  for (let i = 0; i + 1 < head.length; i++)
    panel([[o.u, o.spring], head[i], head[i + 1]], 'shade', c.door, 0);
  if (detail < 2) return;
  panel([[o.u - 0.03, o.sill], [o.u + 0.03, o.sill], [o.u + 0.03, o.spring + o.rise - 0.05], [o.u - 0.03, o.spring + o.rise - 0.05]], 'shade', c.redDark, 0.03);
  if (!o.studs) return;
  const inside = (u, y) => {
    if (y < o.spring) return Math.abs(u) < o.half - 0.12;
    const t = (y - o.spring) / o.rise;
    return t < 1 && Math.abs(u) < o.half * Math.pow(1 - Math.pow(t, 1 / 0.58), 0.5) - 0.12;
  };
  const s = detail > 2 ? 0.055 : 0.075;
  for (let row = 0; row < 9; row++)
    for (let k = 0; k < (detail > 2 ? 14 : 8); k++) {
      const n = detail > 2 ? 14 : 8;
      const u = -o.half + ((k + 0.5) / n) * 2 * o.half,
        y = 0.35 + row * 0.63;
      if (!inside(u, y + s)) continue;
      panel([[o.u + u - s, y - s], [o.u + u + s, y - s], [o.u + u + s, y + s], [o.u + u - s, y + s]], 'gold', c.gold, 0.05);
    }
  for (const side of [-1, 1]) {
    const u = o.u + side * 0.2;
    panel([[u - 0.1, 1.35], [u + 0.1, 1.35], [u + 0.1, 1.65], [u - 0.1, 1.65]], 'gold', c.gold, 0.08);
  }
}

function podium(out, detail) {
  const base = PD.base;
  for (const side of range(4))
    framed(side, [0, 0], () => {
      const at = (u, y, back = 0) => [u, y, (back ? batter(0) - back : batter(y)) + 0];
      const closed = (o) => gate(out, detail, o, (u, y, back) => at(u, y, back));
      const main = {
        u: 0, half: PD.gate.half, sill: PD.sills[side], spring: PD.gate.spring, rise: PD.gate.rise,
        deep: 0.6, jamb: c.joint, pointed: true, studs: true, fill: closed,
      };
      const list = [main];
      if (side === 0)
        for (const [u, sill] of PD.sideDoors)
          list.push({ u, half: 0.87, sill, spring: 1.45, rise: 0.88, deep: 0.55, jamb: c.joint, pointed: true, steps: detail > 1 ? 10 : 3, fill: closed });
      if (side === 1 && detail > 1) {
        // Small arched window in the north face, near its east end.
        const pane = (o, head) => {
          const p = (u, y) => at(u, y, o.deep);
          face(out, 'shade', [p(o.u - o.half, o.sill), p(o.u + o.half, o.sill), p(o.u + o.half, o.spring), p(o.u - o.half, o.spring)], c.lattice);
          for (let i = 0; i + 1 < head.length; i++) face(out, 'shade', [p(o.u, o.spring), p(...head[i]), p(...head[i + 1])], c.lattice);
        };
        list.push({ ...PD.northWindow, rise: 0.3, deep: 0.6, jamb: c.joint, steps: 6, fill: pane });
      }
      pierced(out, 'brick', at, (y) => [-batter(y), batter(y)], base, PD.deck, detail ? list : [main], detail > 1 ? c.brick[side] : c.brick[0], detail > 2 ? 16 : detail > 1 ? 12 : 4);
      if (detail < 2) return;
      const on = (u, y, d) => {
        const p = at(u, y);
        return [p[0], p[1], p[2] + d];
      };
      // Voussoir rings round the arches.
      const ring = (o, inner, outer, d, color, pieces) => {
        const a = arch(o.half + inner, o.rise + inner, pieces, true),
          b = arch(o.half + outer, o.rise + outer, pieces, true);
        for (let i = 0; i < pieces; i++)
          face(out, 'brick', [on(o.u + a[i][0], o.spring + a[i][1], d), on(o.u + b[i][0], o.spring + b[i][1], d), on(o.u + b[i + 1][0], o.spring + b[i + 1][1], d), on(o.u + a[i + 1][0], o.spring + a[i + 1][1], d)],
            detail > 2 && i % 2 ? c.joint.map((v, k) => (v + color[k]) / 2) : color);
      };
      ring(main, 0, 0.3, 0.05, c.ring, detail > 2 ? 24 : 12);
      ring(main, 0.36, 0.66, 0.04, c.ring, detail > 2 ? 48 : 12);
      ring(main, 0.72, 1.02, 0.04, c.ring, detail > 2 ? 48 : 12);
      for (const o of list.slice(1)) ring(o, 0.04, 0.24, 0.04, c.ring, detail > 2 ? 20 : 10);
      // Name boards: gold on a green frame, without lettering.
      const board = (u, w, y, h) => {
        face(out, 'lacquer', [on(u - w / 2, y, 0.06), on(u + w / 2, y, 0.06), on(u + w / 2, y + h, 0.06), on(u - w / 2, y + h, 0.06)], c.green);
        face(out, 'gold', [on(u - w / 2 + 0.09, y + 0.09, 0.1), on(u + w / 2 - 0.09, y + 0.09, 0.1), on(u + w / 2 - 0.09, y + h - 0.09, 0.1), on(u - w / 2 + 0.09, y + h - 0.09, 0.1)], c.gold);
      };
      board(0, 1.4, 6.98, 0.84);
      if (side === 0) for (const [u] of PD.sideDoors) board(u, 1, 2.74, 0.58);
      // Down pipes beside the houses.
      for (const u of side % 2 ? [-4.75, 4.6] : [-4.2, 4.2]) {
        const p = (x, y, d) => on(x, y, d);
        face(out, 'grey', [p(u - 0.06, 0.2, 0.12), p(u + 0.06, 0.2, 0.12), p(u + 0.06, 7.95, 0.12), p(u - 0.06, 7.95, 0.12)], c.greyDark);
      }
      if (detail > 2)
        for (let i = 1; i < 34; i++) {
          // Every eighth course as a fine shadow line, broken at the gate.
          const y = i * 0.24;
          const gap = (yy) => (yy < main.spring ? 3.6 : yy < main.spring + 3.95 ? 3.6 * Math.sqrt(Math.max(0, 1 - ((yy - main.spring) / 3.95) ** 2)) : 0);
          const w = batter(y) - 0.03;
          const open = gap(y);
          const parts = open > 0.1 ? [[-w, -open], [open, w]] : [[-w, w]];
          for (const [a, b] of parts) {
            const cuts = side === 0 && y < 3.5 ? [[a, b]].flatMap(([p, q]) => (p < 0 ? [[p, -6.95], [-4.65, q]] : [[p, 4.8], [7.05, q]]))
              : side === 1 && a < -9 && y > 3.6 && y < 5.05 ? [[a, -9.86], [-9.14, b]] : [[a, b]];
            for (const [p, q] of cuts)
              if (q - p > 0.2) face(out, 'brick', [on(p, y, 0.03), on(q, y, 0.03), on(q, y + 0.03, 0.03), on(p, y + 0.03, 0.03)], c.course);
          }
        }
    });
  const d = PD.top;
  face(out, 'brick', [[-d, PD.deck, d], [d, PD.deck, d], [d, PD.deck, -d], [-d, PD.deck, -d]], c.floor);
}

function parapets(out, detail) {
  for (const side of range(4))
    framed(side, [0, 0], () => {
      const half = side % 2 ? HS.innerZ : HS.innerX;
      const z1 = PD.top - 0.02,
        z0 = z1 - 0.38;
      if (detail < 2) return box(out, 'grey', -half, half, PD.deck, PR.top, z0, z1, c.grey);
      box(out, 'grey', -half, half, PD.deck, PR.top - 0.17, z0, z1, c.greyLight, { top: false });
      box(out, 'grey', -half, half, PR.top - 0.17, PR.top, z0 - 0.05, z1 + 0.05, c.greyLight, { bottom: true });
      const pitch = detail > 2 ? 0.46 : 1.35;
      const n = Math.floor((2 * half - 0.2) / pitch);
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) * pitch + (row % 2 ? pitch / 2 : 0),
            y = PD.deck + 0.17 + row * 0.27;
          if (Math.abs(u) > half - 0.2) continue;
          const plus = (z, s) => {
            const f = (a, b, p, q) => {
              const pts = [[a, p, z], [b, p, z], [b, q, z], [a, q, z]];
              face(out, 'shade', s > 0 ? pts : pts.toReversed(), c.hole);
            };
            f(u - 0.15, u + 0.15, y - 0.045, y + 0.045);
            f(u - 0.05, u + 0.05, y + 0.045, y + 0.12);
            f(u - 0.05, u + 0.05, y - 0.12, y - 0.045);
          };
          plus(z1 + 0.035, 1);
          if (detail > 2) plus(z0 - 0.035, -1);
        }
    });
}

/** Rows of tiles: light and dark close by, one colour with a faint change further off. */
const tileColor = (detail, i) =>
  detail > 2 ? (i % 2 ? c.tileLight : c.tileDark) : detail > 1 ? c.tile.map((v) => v * (i % 2 ? 1.02 : 0.98)) : c.tile;

/**
 * Hipped roof skirt with rising corners. The inner rectangle ix × iz lies at y0, the eaves run
 * ox / oz further out at y1; corners rise by `lift`. The hips of neighbouring sides share their
 * points because height depends only on the distance to the corner.
 */
function skirt(out, r, detail) {
  const { ix, iz, ox, oz, y0, y1, lift, soffit, wallX, wallZ, sides = [0, 1, 2, 3], cut = {} } = r;
  const rows = detail > 2 ? 5 : detail > 1 ? 3 : detail ? 2 : 1;
  const rise = (w) => Math.pow(Math.max(0, 1 - (1 - w) * 0.45), 4.6);
  const height = (w, f) => y1 + (y0 - y1) * Math.pow(1 - f, 1.4) + lift * rise(w) * f * Math.sqrt(f);
  for (const side of sides) {
    const across = side % 2;
    const [il, ol, id, od] = across ? [iz, oz, ix, ox] : [ix, ox, iz, oz];
    const wall = across ? [wallZ, wallX] : [wallX, wallZ];
    const place = (u, dist, y) => (([a, b]) => [a, y, b])([
      [u, dist],
      [dist, -u],
      [-u, -dist],
      [-dist, u],
    ][side]);
    const full = il + ol;
    const limit = cut[side];
    // Share of the corner: 0 along the straight part and on an end that runs into another roof.
    const corner = (u) => (limit && u * limit.sign < 0 ? 0 : (Math.abs(u) - il) / ol);
    const point = (u, t, up = 0) => {
      const w = corner(u),
        f0 = Math.max(0, w),
        f = lerp(f0, 1, t);
      return place(u, id + f * od, height(w, f) + up);
    };
    let marks;
    if (detail > 2) {
      const n = Math.max(6, 2 * Math.round(full / r.pitch));
      marks = range(n + 1).map((i) => lerp(-full, full, i / n));
      // One mark each way sits exactly where the hip begins, so that no gap opens there.
      const k = marks.reduce((best, u, i) => (Math.abs(u - il) < Math.abs(marks[best] - il) ? i : best), 0);
      marks[k] = il;
      marks[n - k] = -il;
    } else {
      // Further off the points gather in the corners, where the eaves swing up.
      const near = (detail > 1 ? [0, 0.3, 0.55, 0.8, 1] : detail ? [0, 0.55, 1] : [0, 1]).map((t) => il + t * ol);
      if (detail > 1) near.unshift(il / 3);
      marks = [...near.toReversed().map((v) => -v), ...near];
    }
    if (limit) {
      marks = marks.filter((u) => u * limit.sign > (detail > 2 ? limit.from + 0.02 : -0.01));
      if (limit.sign > 0) marks.unshift(limit.from);
      else marks.push(-limit.from);
    }
    const drop = detail ? 0.17 : 0;
    for (let i = 0; i + 1 < marks.length; i++) {
      const a = marks[i],
        b = marks[i + 1];
      const color = tileColor(detail, i);
      const bump = (k) => (detail > 2 && k > 0 && k < marks.length - 1 && k % 2 ? 0.07 : 0);
      const tile = (u, k, j) => point(u, j / rows, j ? bump(k) : 0);
      for (let j = 0; j < rows; j++)
        face(out, 'clay', [tile(a, i, j + 1), tile(b, i + 1, j + 1), tile(b, i + 1, j), tile(a, i, j)], color);
      // Eaves board and the boarded underside back to the wall.
      const lower = (u) => {
        const p = point(u, 1);
        return [p[0], p[1] - drop, p[2]];
      };
      if (drop) face(out, 'lacquer', [lower(a), lower(b), point(b, 1, bump(i + 1)), point(a, 1, bump(i))], c.eave);
      if (detail > 2 && i % 2) continue;
      const e = detail > 2 ? (marks[i + 2] ?? b) : b;
      // Near the corners the roof sags below the straight line, so the boards follow it.
      const bends = detail > 1 && Math.max(corner(a), corner(e)) > 0.3 ? (detail > 2 ? 4 : 2) : 1;
      const board = (u, t) => {
        if (t === 1) return lower(u);
        const v = limit && u * limit.sign < 0 ? u : lerp(Math.max(-wall[0], Math.min(wall[0], u)), u, t),
          dist = lerp(wall[1], id + od, t);
        const level = lerp(soffit, height(Math.max(0, corner(u)), 1) - drop, t);
        const near = [Math.max(0, (dist - id) / od), Math.max(0, corner(v))].sort((p, q) => p - q);
        const spare = detail > 2 || corner(u) < 0.31 ? 0 : 0.1;
        return place(v, dist, t ? Math.min(level, height(...near) - drop - spare) : level);
      };
      for (let k = 0; k < bends; k++)
        face(out, 'lacquer', [board(a, k / bends), board(e, k / bends), board(e, (k + 1) / bends), board(a, (k + 1) / bends)], c.soffit);
    }
    if (detail < 1) continue;
    // Hip ridge with a horn, drawn once a corner by the side that ends there.
    if (limit && limit.sign < 0) continue;
    const steps = detail > 2 ? 7 : detail > 1 ? 5 : 2;
    const width = detail > 1 ? 0.11 : 0.16;
    const hip = range(steps + 1).map((k) => {
      const f = k / steps;
      // The ridge starts a little further in, inside the wall or gable above.
      if (!k) return place(il - 0.12, id - 0.12, height(0, 0));
      return place(il + f * ol, id + f * od, height(f, f));
    });
    const tip = hip.at(-1),
      before = hip.at(-2);
    hip.push([tip[0] + (tip[0] - before[0]) * 0.25, tip[1] + (detail > 1 ? 0.42 : 0.3), tip[2] + (tip[2] - before[2]) * 0.25]);
    const dir = [tip[0] - hip[0][0], tip[2] - hip[0][2]];
    const len = Math.hypot(...dir);
    const s = [(dir[1] / len) * width, (-dir[0] / len) * width];
    for (let k = 0; k + 1 < hip.length; k++) {
      const last = k + 2 === hip.length;
      const [p, q] = [hip[k], hip[k + 1]];
      const h = 0.24,
        g = last ? 0.02 : h,
        n = last ? 0.25 : 1;
      const P = (o, m, up, scale) => [o[0] + s[0] * m * scale, o[1] + up, o[2] + s[1] * m * scale];
      face(out, 'clay', [P(p, 1, h, 1), P(p, -1, h, 1), P(q, -1, g, n), P(q, 1, g, n)], c.ridge);
      face(out, 'clay', [P(p, -1, -0.08, 1), P(q, -1, -0.08, n), P(q, -1, g, n), P(p, -1, h, 1)], c.ridge);
      face(out, 'clay', [P(q, 1, -0.08, n), P(p, 1, -0.08, 1), P(p, 1, h, 1), P(q, 1, g, n)], c.ridge);
      if (k + 3 >= hip.length) face(out, 'clay', [P(p, -1, -0.08, 1), P(p, 1, -0.08, 1), P(q, 1, -0.08, n), P(q, -1, -0.08, n)], c.ridge);
      if (last) face(out, 'clay', [P(q, -1, -0.08, n), P(q, 1, -0.08, n), P(q, 1, g, n), P(q, -1, g, n)], c.ridge);
    }
    if (detail > 2) {
      // Small guardian figure part way down the hip.
      const m = hip[3];
      box(out, 'clay', m[0] - 0.1, m[0] + 0.1, m[1] + 0.2, m[1] + 0.55, m[2] - 0.1, m[2] + 0.1, c.ridge);
    }
  }
}

/** Rolled ridge along X between two gables: half length g, half depth h. */
function roll(out, g, h, foot, top, detail, pitch, { pediments = true } = {}) {
  const section = (detail > 2 ? [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1] : detail > 1 ? [-1, -0.65, -0.3, 0, 0.3, 0.65, 1] : [-1, -0.5, 0, 0.5, 1]).map((v) => [
    v * h,
    foot + (top - foot) * Math.pow(Math.cos((v * Math.PI) / 2), 0.8 + 0.5 * Math.abs(v)),
  ]);
  const n = detail > 1 ? 2 * Math.round(g / (detail > 2 ? pitch : pitch * 3.3)) : 1;
  for (let i = 0; i < n; i++) {
    const x0 = lerp(-g, g, i / n),
      x1 = lerp(-g, g, (i + 1) / n);
    const b0 = detail > 2 && i % 2 ? 0.07 : 0,
      b1 = detail > 2 && !(i % 2) && i + 1 < n ? 0.07 : 0;
    for (let k = 0; k + 1 < section.length; k++) {
      const [za, ya] = section[k],
        [zb, yb] = section[k + 1];
      // The wave of the tiles runs out at the foot, where the roll meets the lower roof.
      const [wa, wb] = [k ? 1 : 0, k + 2 < section.length ? 1 : 0];
      face(out, 'clay', [[x0, yb + b0 * wb, zb], [x1, yb + b1 * wb, zb], [x1, ya + b1 * wa, za], [x0, ya + b0 * wa, za]], tileColor(detail, i));
    }
  }
  for (const s of [-1, 1]) {
    const x = s * (g + 0.02);
    const ends = section.map(([z, y]) => [x, y, z]);
    if (pediments)
      for (let k = 0; k + 1 < ends.length; k++) {
        const t = [[x, foot, 0], ends[k], ends[k + 1]];
        face(out, 'lacquer', s > 0 ? t : t.toReversed(), c.pediment);
      }
    if (!detail) continue;
    // Raised verge that gives the humped outline.
    const wide = detail > 1 ? 0.2 : 0.05;
    const x0 = s > 0 ? g - 0.12 : -g - wide,
      x1 = s > 0 ? g + wide : -g + 0.12;
    const up = detail > 1 ? 0.28 : 0.2;
    for (let k = 0; k + 1 < section.length; k++) {
      const [za, ya] = section[k],
        [zb, yb] = section[k + 1];
      face(out, 'clay', [[x0, yb + up, zb], [x1, yb + up, zb], [x1, ya + up, za], [x0, ya + up, za]], c.ridge);
      face(out, 'clay', [[x1, yb - 0.12, zb], [x1, ya - 0.12, za], [x1, ya + up, za], [x1, yb + up, zb]].toReversed().toReversed(), c.ridge);
      face(out, 'clay', [[x0, ya - 0.12, za], [x0, yb - 0.12, zb], [x0, yb + up, zb], [x0, ya + up, za]], c.ridge);
      if (detail > 1 && s) face(out, 'clay', [[x0, ya - 0.12, za], [x1, ya - 0.12, za], [x1, yb - 0.12, zb], [x0, yb - 0.12, zb]], c.ridge);
    }
    for (const e of [0, section.length - 1]) {
      const [z, y] = section[e];
      const q = [[x0, y - 0.12, z], [x1, y - 0.12, z], [x1, y + up, z], [x0, y + up, z]];
      face(out, 'clay', e ? q : q.toReversed(), c.ridge);
    }
  }
}

/** One brick corner house, long side along X in its own frame. */
function house(out, detail) {
  const { long, deep, floor, wall } = HS;
  const windows = { sill: 9.22, spring: 10.56, rise: 0.24, half: 0.57, deep: 0.24 };
  for (const side of range(4))
    framed((turn + side) % 4, shift, () => {
      const [half, d] = side % 2 ? [deep, long] : [long, deep];
      const at = (u, y, back = 0) => [u, y, d - back];
      const fill = (o, head) => {
        const z = d - o.deep;
        const pane = (a, b, p, q, dz, color, slot = 'shade') => face(out, slot, [[a, p, z + dz], [b, p, z + dz], [b, q, z + dz], [a, q, z + dz]], color);
        pane(o.u - o.half, o.u + o.half, o.sill, o.spring, 0, c.lattice);
        for (let i = 0; i + 1 < head.length; i++)
          face(out, 'lacquer', [[o.u, o.spring, z], [head[i][0], head[i][1], z], [head[i + 1][0], head[i + 1][1], z]], c.red);
        for (const s of [-1, 1]) {
          const m = o.u + s * 0.285;
          for (const [a, b, p, q] of [
            [m - 0.27, m - 0.19, o.sill, o.spring],
            [m + 0.19, m + 0.27, o.sill, o.spring],
            [m - 0.19, m + 0.19, o.sill, o.sill + 0.36],
            [m - 0.19, m + 0.19, o.spring - 0.12, o.spring],
          ])
            pane(a, b, p, q, 0.04, c.red, 'lacquer');
          if (detail > 2)
            for (let k = 1; k < 5; k++) pane(m - 0.19, m + 0.19, o.sill + 0.36 + k * 0.17, o.sill + 0.385 + k * 0.17, 0.035, c.red, 'lacquer');
        }
        if (detail > 2) {
          const y = o.spring + 0.05;
          pane(o.u - 0.07, o.u + 0.07, y, y + 0.14, 0.05, c.gold, 'gold');
        }
      };
      const list = (side % 2 ? [0] : [-2.02, 0, 2.02]).map((u) => ({ ...windows, u, jamb: c.greyDark, fill }));
      if (detail > 1) pierced(out, 'grey', at, () => [-half, half], floor, wall, list, c.grey, detail > 2 ? 8 : 4);
      else {
        face(out, 'grey', [at(-half, floor), at(half, floor), at(half, wall), at(-half, wall)], c.grey);
        if (detail)
          for (const o of list)
            face(out, 'shade', [[-1, o.sill], [1, o.sill], [1, o.spring + 0.15], [-1, o.spring + 0.15]].map(([s, y]) => [o.u + s * o.half, y, d + 0.05]), c.redDark);
      }
      if (detail > 1) {
        // Raised brick frames round the windows.
        for (const { u } of list)
          for (const [a, b, p, q] of [
            [u - 0.86, u - 0.72, 8.98, 11.02],
            [u + 0.72, u + 0.86, 8.98, 11.02],
            [u - 0.72, u + 0.72, 8.98, 9.12],
            [u - 0.72, u + 0.72, 10.9, 11.02],
          ])
            box(out, 'grey', a, b, p, q, d, d + 0.06, c.greyLight, { bottom: true, back: false });
      }
      // Painted beam under the eaves.
      if (detail) box(out, 'lacquer', -half + 0.05, half - 0.05, wall, wall + 0.44, d - 0.3, d - 0.02, c.blue, { top: false });
      else face(out, 'lacquer', [[-half, wall, d], [half, wall, d], [half, wall + 0.44, d], [-half, wall + 0.44, d]], c.blue);
      if (detail > 1) {
        const n = Math.round(half / 0.36);
        for (let i = 0; i < n; i++) {
          const u = lerp(-half + 0.3, half - 0.3, i / (n - 1));
          face(out, 'lacquer', [[u - 0.1, wall + 0.1, d + 0.02], [u + 0.1, wall + 0.1, d + 0.02], [u + 0.1, wall + 0.3, d + 0.02], [u - 0.1, wall + 0.3, d + 0.02]], i % 3 === 1 ? c.gold : c.green);
        }
      }
    });
  skirt(out, {
    ix: HS.rollLong, iz: HS.rollDeep, ox: HS.eaveLong - HS.rollLong, oz: HS.eaveDeep - HS.rollDeep, y0: HS.rollFoot, y1: HS.eave,
    lift: HS.tip - HS.eave, soffit: wall + 0.42, wallX: long - 0.05, wallZ: deep - 0.05, pitch: 0.24,
  }, detail);
  roll(out, HS.rollLong, HS.rollDeep, HS.rollFoot, HS.rollTop, detail, 0.24);
}

/** Beam, brackets and columns of one timber storey: a square ring of half size r. */
function storey(out, detail, { r, low, beam, eave, posts, core, railing }) {
  for (const side of range(4))
    framed(side, [0, 0], () => {
      const zone = eave - beam;
      if (!detail) {
        // Far off the storey is one block in the mean colour of its columns, doors and shade.
        face(out, 'lacquer', [[-r, low, r], [r, low, r], [r, beam, r], [-r, beam, r]], c.redDark);
        return face(out, 'lacquer', [[-r, beam, r], [r, beam, r], [r, eave, r], [-r, eave, r]], c.blue);
      }
      if (core) {
        face(out, 'lacquer', [[-core, low, core], [core, low, core], [core, beam, core], [-core, beam, core]], detail > 1 ? c.red : c.redDark);
        if (detail > 1) {
          // Lattice doors between the inner posts.
          const n = 6;
          for (let i = 0; i < n; i++) {
            const a = lerp(-core * 0.72, core * 0.72, i / n) + 0.05,
              b = lerp(-core * 0.72, core * 0.72, (i + 1) / n) - 0.05;
            face(out, 'shade', [[a, low + 0.75, core + 0.04], [b, low + 0.75, core + 0.04], [b, beam - 0.75, core + 0.04], [a, beam - 0.75, core + 0.04]], c.lattice);
          }
        }
      }
      box(out, 'lacquer', -r, r, beam, beam + 0.44, r - 0.16, r + 0.1, c.blue, { bottom: true });
      if (core) {
        // Boarded ceiling between the inner wall and the beams.
        const w = r - 0.16;
        face(out, 'lacquer', [[-core, beam, core], [core, beam, core], [w, beam, w], [-w, beam, w]], c.soffit);
      }
      face(out, 'lacquer', [[0.05 - r, beam + 0.44, r - 0.05], [r - 0.05, beam + 0.44, r - 0.05], [r - 0.05, eave, r - 0.05], [0.05 - r, eave, r - 0.05]], c.bracket);
      const w = detail > 1 ? 0.13 : 0.18;
      for (const u of posts.filter((_, i) => i > 0 && (detail > 1 || core))) box(out, 'lacquer', u - w, u + w, low, beam, r - w, r + w, c.column, { top: false });
      if (detail < 2) return;
      const n = Math.round(r / 0.42);
      for (let i = 0; i < n; i++) {
        const u = lerp(-r + 0.35, r - 0.35, i / (n - 1));
        const color = [c.gold, c.green, c.green][i % 3];
        face(out, 'lacquer', [[u - 0.2, beam + 0.1, r + 0.14], [u + 0.2, beam + 0.1, r + 0.14], [u + 0.2, beam + 0.33, r + 0.14], [u - 0.2, beam + 0.33, r + 0.14]], color);
        if (zone < 0.6) continue;
        // Bracket sets step outward below the eaves.
        box(out, 'lacquer', u - 0.1, u + 0.1, beam + 0.46, eave - 0.12, r - 0.05, r + 0.2, c.green, { bottom: true });
        box(out, 'lacquer', u - 0.2, u + 0.2, eave - 0.3, eave - 0.12, r - 0.05, r + 0.36, i % 2 ? c.blue : c.gold, { bottom: true });
      }
      if (railing) {
        const z = r;
        box(out, 'lacquer', -r, r, railing + 0.72, railing + 0.82, z - 0.05, z + 0.05, c.red, { bottom: true });
        box(out, 'lacquer', -r, r, railing - 0.12, railing + 0.02, z - 0.07, z + 0.07, c.red, { bottom: true });
        const m = Math.round((2 * r) / (detail > 2 ? 0.2 : 0.7));
        for (let i = 1; i < m; i++) {
          const u = lerp(-r, r, i / m);
          box(out, 'lacquer', u - 0.025, u + 0.025, railing + 0.02, railing + 0.72, z - 0.025, z + 0.025, c.red, { top: false });
        }
      }
    });
}

function porches(out, detail) {
  const zc = PO.ridge,
    { half, front } = PO;
  for (const side of range(4))
    framed(side, [0, 0], () => {
      const w = 0.13;
      if (detail) for (const s of [-1, 1]) box(out, 'lacquer', s * half - w, s * half + w, PD.deck, PO.beam, front - w, front + w, c.column, { top: false });
      face(out, 'lacquer', [[-half, PO.beam + 0.02, TI[0].r], [half, PO.beam + 0.02, TI[0].r], [half, PO.beam + 0.02, front], [-half, PO.beam + 0.02, front]], c.soffit);
      const beams = (x0, x1, z0, z1) => box(out, 'lacquer', x0, x1, PO.beam, PO.beam + 0.46, z0, z1, c.blue, { bottom: detail > 0 });
      if (detail) {
        beams(-half - 0.1, half + 0.1, front - 0.12, front + 0.12);
        for (const s of [-1, 1]) beams(s * half - 0.12, s * half + 0.12, TI[0].r, front - 0.12);
      } else {
        const [y0, y1] = [PO.beam, PO.eave - 0.08];
        face(out, 'lacquer', [[-half, y0, front], [half, y0, front], [half, y1, front], [-half, y1, front]], c.blue);
        for (const s of [-1, 1]) {
          const q = [[s * half, y0, front], [s * half, y0, TI[0].r], [s * half, y1, TI[0].r], [s * half, y1, front]];
          face(out, 'lacquer', s > 0 ? q : q.toReversed(), c.blue);
        }
      }
      if (detail) {
        const z = front - 0.05,
          top = PO.eave - 0.1;
        face(out, 'lacquer', [[-half, PO.beam + 0.46, z], [half, PO.beam + 0.46, z], [half, top, z], [-half, top, z]], c.bracket);
        for (const s of [-1, 1]) {
          const q = [[s * half, PO.beam + 0.46, z], [s * half, PO.beam + 0.46, TI[0].r], [s * half, top, TI[0].r], [s * half, top, z]];
          face(out, 'lacquer', s > 0 ? q : q.toReversed(), c.bracket);
        }
      }
      if (detail > 1)
        for (let i = 0; i < 7; i++) {
          const u = lerp(-half + 0.3, half - 0.3, i / 6);
          face(out, 'lacquer', [[u - 0.22, PO.beam + 0.11, front + 0.15], [u + 0.22, PO.beam + 0.11, front + 0.15], [u + 0.22, PO.beam + 0.35, front + 0.15], [u - 0.22, PO.beam + 0.35, front + 0.15]], i % 3 === 1 ? c.gold : c.green);
          if (i % 2 === 0) box(out, 'lacquer', u - 0.18, u + 0.18, PO.beam + 0.48, top0, front - 0.05, front + 0.28, i % 4 ? c.blue : c.gold, { bottom: true });
        }
      const inner = shift;
      framed(turn, [put([0, 0, zc])[0] - inner[0] * 0, put([0, 0, zc])[2]], () => {
        const ox = PO.eaveHalf - PO.rollHalf,
          oz = PO.eaveFront - zc - PO.rollDeep;
        const back = PO.back - zc;
        skirt(out, {
          ix: PO.rollHalf, iz: PO.rollDeep, ox, oz, y0: PO.rollFoot, y1: PO.eave, lift: PO.tip - PO.eave, soffit: PO.beam + 0.44,
          wallX: half - 0.01, wallZ: front - 0.06 - zc, pitch: 0.24, sides: [0, 1, 3],
          // The flanks end where they run into the roof of the main body.
          cut: { 1: { sign: -1, from: back }, 3: { sign: 1, from: back } },
        }, detail);
        roll(out, PO.rollHalf, PO.rollDeep, PO.rollFoot, PO.rollTop, detail, 0.24);
        // Level strip behind the rolled ridge, up to the roof of the main body.
        const [w, y] = [PO.rollHalf, PO.rollFoot];
        face(out, 'clay', [[-w, y, -PO.rollDeep], [w, y, -PO.rollDeep], [w, y, back], [-w, y, back]], c.tile);
      });
    });
}
const top0 = PO.eave - 0.08;

function crossGables(out, detail) {
  const { reach, half, foot, ridge, panel } = GA;
  for (const side of range(4))
    framed(side, [0, 0], () => {
      const n = detail > 2 ? 7 : detail > 1 ? 4 : 1;
      for (const s of [-1, 1])
        for (let i = 0; i < n; i++) {
          // Strips run down the slope and stop at the valley against the next gable.
          const z0 = (reach * i) / n,
            z1 = (reach * (i + 1)) / n;
          const y = (x) => lerp(ridge, foot, x / half);
          const x0 = Math.min(half, z0),
            x1 = Math.min(half, z1);
          const q = [[0, ridge, z0], [0, ridge, z1], [s * x1, y(x1), z1], [s * x0, y(x0), z0]];
          face(out, 'clay', s > 0 ? q : q.toReversed(), tileColor(detail, i));
        }
      const z = detail > 1 ? reach - 0.12 : reach;
      face(out, 'shade', [[-half, foot, z], [half, foot, z], [0, ridge, z]], detail ? c.greyLight : c.tileDark);
      if (!detail) return;
      face(out, 'shade', [[-panel, foot + 0.05, z + 0.04], [panel, foot + 0.05, z + 0.04], [0, foot + 0.05 + panel * 2.35, z + 0.04]], c.shadow);
      if (detail > 1) {
        // Blue ornament with a gilded figure hanging in the gable.
        const o = (pts, dz, slot, color) => face(out, slot, pts.map(([x, y]) => [x, foot + y, z + dz]), color);
        o([[0, 0.12], [0.46, 0.95], [0, 1.95], [-0.46, 0.95]], 0.08, 'lacquer', c.blue);
        o([[0, 0.5], [0.24, 0.95], [0, 1.45], [-0.24, 0.95]], 0.12, 'gold', c.gold);
        for (const s of [-1, 1]) {
          // Verge tiles along both slopes.
          const a = [s * half, foot],
            b = [0, ridge];
          const len = Math.hypot(half, ridge - foot);
          const nx = (s * (ridge - foot)) / len,
            ny = half / len;
          const P = (p, d, zz) => [p[0] + nx * d, p[1] + ny * d, zz];
          const z0 = reach - 0.22,
            z1 = reach + 0.06;
          const quad = (pts) => face(out, 'clay', s > 0 ? pts : pts.toReversed(), c.ridge);
          quad([P(a, -0.12, z1), P(a, 0.2, z1), P(b, 0.2, z1), P(b, -0.12, z1)]);
          quad([P(a, 0.2, z1), P(a, 0.2, z0), P(b, 0.2, z0), P(b, 0.2, z1)]);
          quad([P(a, 0.2, z0), P(a, -0.02, z0), P(b, -0.02, z0), P(b, 0.2, z0)]);
          quad([P(a, -0.12, z0), P(a, -0.12, z1), P(b, -0.12, z1), P(b, -0.12, z0)]);
          quad([P(a, -0.12, z0), P(a, 0.2, z0), P(a, 0.2, z1), P(a, -0.12, z1)]);
        }
      }
      // Ridge band and the dragon at its end.
      box(out, 'clay', -0.09, 0.09, ridge - 0.12, ridge + 0.32, detail > 1 ? 0.09 : 0, reach + 0.05, c.ridge, { bottom: detail > 1 });
      box(out, 'clay', -0.09, 0.09, ridge + 0.32, ridge + 0.72, reach - 0.24, reach + 0.05, c.ridge);
      if (detail > 1) box(out, 'clay', -0.07, 0.07, ridge + 0.72, ridge + 0.98, reach - 0.1, reach + 0.18, c.ridge, { bottom: true });
    });
  // Gilded finial: a stack of beads under the large ball, then the lightning rod.
  const y = ridge + (detail ? 0.3 : -0.1);
  const beads = detail > 1
    ? [[0.2, y, y + 0.5], [0.24, y + 0.5, y + 0.86], [0.15, y + 0.86, y + 1.08], [0.29, y + 1.08, GA.ball]]
    : [[0.26, y, GA.ball]];
  const sides = detail > 2 ? 12 : detail > 1 ? 8 : 4;
  for (const [r, a, b] of beads) {
    const rings = detail > 1 ? [0.07, r * 0.86, r, r * 0.86, 0.07].map((v, i) => [v, lerp(a, b, i / 4)]) : [[r * 0.6, a], [r, lerp(a, b, 0.75)], [r * 0.3, b]];
    for (let j = 0; j + 1 < rings.length; j++)
      for (let i = 0; i < sides; i++) {
        const p = (k, [q, h]) => [q * Math.sin((k / sides) * 2 * Math.PI), h, q * Math.cos((k / sides) * 2 * Math.PI)];
        face(out, 'gold', [p(i, rings[j]), p(i + 1, rings[j]), p(i + 1, rings[j + 1]), p(i, rings[j + 1])], c.gold);
      }
    const top = rings.at(-1);
    if (detail < 2) for (let i = 1; i + 1 < sides; i++) {
      const p = (k) => [top[0] * Math.sin((k / sides) * 2 * Math.PI), top[1], top[0] * Math.cos((k / sides) * 2 * Math.PI)];
      face(out, 'gold', [p(0), p(i), p(i + 1)], c.gold);
    }
  }
  if (detail > 1) box(out, 'lacquer', -0.025, 0.025, GA.ball - 0.05, GA.rod, -0.025, 0.025, c.greyDark);
}

function pavilion(out, detail) {
  const deck = PD.deck;
  const [first, second, third] = TI;
  storey(out, detail, { r: first.r, low: deck, beam: first.beam, eave: first.eave - 0.05, posts: [-first.r, -2.3, 2.3, first.r], core: 3.4 });
  const roofOf = (t) => ({
    ix: t.inner, iz: t.inner, ox: t.out - t.inner, oz: t.out - t.inner, y0: t.top, y1: t.eave, lift: t.tip - t.eave,
    soffit: t.eave - 0.05, wallX: t.r - 0.06, wallZ: t.r - 0.06, pitch: 0.24,
  });
  skirt(out, roofOf(first), detail);
  porches(out, detail);
  // Floor of the second storey, standing on the lower roof.
  box(out, 'lacquer', -second.r - 0.12, second.r + 0.12, first.top - 0.7, second.low, -second.r - 0.12, second.r + 0.12, c.redDark);
  storey(out, detail, { r: second.r, low: second.low, beam: second.beam, eave: second.eave - 0.05, posts: [-second.r, -2.28, 2.28, second.r], core: 2.75, railing: second.low + 0.12 });
  skirt(out, roofOf(second), detail);
  box(out, 'lacquer', -third.r + 0.1, third.r - 0.1, second.top - 0.5, third.beam, -third.r + 0.1, third.r - 0.1, c.redDark, { top: false });
  storey(out, detail, { r: third.r, low: second.top - 0.3, beam: third.beam, eave: third.eave - 0.05, posts: [-third.r, third.r], core: 0 });
  skirt(out, roofOf(third), detail);
  // Level bed of the crossed gables.
  const b = third.inner;
  face(out, 'clay', [[-b, third.top, b], [b, third.top, b], [b, third.top, -b], [-b, third.top, -b]], c.tile);
  crossGables(out, detail);
}

function build(out, detail) {
  turn = 0;
  shift = [0, 0];
  podium(out, detail);
  parapets(out, detail);
  // Long sides of the houses face south and north, so their frames turn by a quarter.
  for (const x of [-1, 1]) for (const z of [-1, 1]) framed(1, [x * HS.x, z * HS.z], () => house(out, detail));
  pavilion(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
