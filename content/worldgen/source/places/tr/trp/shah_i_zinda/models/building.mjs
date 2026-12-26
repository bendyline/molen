/**
 * Shah-i-Zinda, the avenue of mausoleums on the edge of old Samarkand (11th to 15th century).
 *
 * A tiled gate stands on the street in the south. Behind its small court 42 steps climb past the mausoleum with
 * two turquoise domes to a white arch, and from there a paved lane runs north between some fifteen tombs to the
 * shrine of Kusam ibn Abbas. Each tomb is a brick cube under a dome behind a tall screen of glazed tile; `tomb`
 * draws one in a frame of its own, its front looking +Z, and `placed` turns it to the lane.
 *
 * Frame (footprint.json): +X east, +Z south; Y=0 is the sill of the entrance gate. The lane climbs with `floor(z)`,
 * so every building stands at its own height. Plans follow the map; heights come from camera fits on free
 * photographs and from the 42 mapped steps (reference-observations.json). The tile work is drawn as nested
 * bands, stars, lozenges and strokes for script, not copied. One recipe draws four levels: 0 to 3.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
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
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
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
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  tile: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.42 },
  dome: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.36 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.85 },
};

const TAU = Math.PI * 2;
const BRICK = rgb('dcbc92'),
  PALE = rgb('e8cfa6'),
  FIELD = rgb('e2cba2'),
  OLD = rgb('cba77c'),
  ROOF = rgb('c4ab89'),
  GLAZED = rgb('a9b0a4'),
  SHADE = rgb('6f5a43'),
  DARK = rgb('2b2320'),
  WOOD = rgb('8a5c36');
const BLUE = rgb('5670b0'),
  NAVY = rgb('42518a'),
  MIX = rgb('8f9cc0'),
  TEAL = rgb('5fabb0'),
  DEEP = rgb('4a93a0'),
  SEA = rgb('8cc4c2'),
  WHITE = rgb('eceee8'),
  CREAM = rgb('efe8d8'),
  OCHRE = rgb('d79a4e');
const JADE = rgb('74b8aa'),
  JADE_DEEP = rgb('4f9a92');
const STONE = rgb('dcdad2'),
  PAVE = rgb('d6c3ae'),
  SLAB = rgb('c8c4b8'),
  TOMB = rgb('b9b8b2');

/** A front in the local frame at depth z, u running along x. */
const front = (z) => facade([0, z], [1, 0]);
const LANE = [[-92, 10.4], [-60, 10.4], [-8, 9.2], [20, 8.6], [53, 8.2], [77, 0.6], [108, 0]];
/** The lane's height at z. */
const floor = (z) => {
  const i = Math.max(1, LANE.findIndex(([s]) => s >= z)),
    [a, p] = LANE[i - 1],
    [b, q] = LANE[i];
  return p + ((q - p) * (z - a)) / (b - a);
};
const gem = (out, F, u, y, e, d, color, w = e) => quad4(out, 'tile', F.P(u, y - e, d), F.P(u + w, y, d), F.P(u, y + e, d), F.P(u - w, y, d), color);

/** Diagonal navy bars over a panel, with a turquoise cross in every mesh. */
function lattice(out, F, [u0, u1], [y0, y1], gap, w, d, { bar = NAVY, fill = TEAL } = {}) {
  const uc = (u0 + u1) / 2,
    yc = (y0 + y1) / 2,
    W = (u1 - u0) / 2,
    H = (y1 - y0) / 2,
    e = w * 0.354,
    n = Math.ceil((W + H) / gap);
  for (const s of [1, -1])
    for (let c = -n; c <= n; c++) {
      const k = (c + 0.5) * gap,
        p = Math.max(-W, -H - k),
        q = Math.min(W, H - k);
      if (q - p < w * 1.6) continue;
      // The line v = u + k, mirrored for the other slant.
      const at = (u, a, b) => F.P(uc + s * (u + a), yc + u + k + b, s > 0 ? d : d + 0.03);
      const pts = [at(p, e, -e), at(q, e, -e), at(q, -e, e), at(p, -e, e)];
      quad4(out, 'tile', ...(s > 0 ? pts : pts.reverse()), bar);
    }
  if (!fill) return;
  const m = gap * 0.18,
    t = gap * 0.06;
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const u = ((i - j) * gap) / 2,
        v = ((i + j) * gap) / 2;
      if (Math.abs(u) > W - gap * 0.32 || Math.abs(v) > H - gap * 0.32) continue;
      for (const s of [1, -1]) {
        const at = (a, b) => F.P(uc + u + s * a, yc + v + b, s > 0 ? d : d + 0.03);
        const pts = [at(-m + t, -m - t), at(m + t, m - t), at(m - t, m + t), at(-m - t, -m + t)];
        quad4(out, 'tile', ...(s > 0 ? pts : pts.reverse()), fill);
      }
    }
}

/** A band of white script on blue: uprights of several heights and a running stroke. */
function script(out, F, u0, u1, y0, y1, d, detail, { step = 0.5, ground = BLUE, ink = WHITE } = {}) {
  flat(out, 'tile', F, u0, u1, y0, y1, d, detail < 2 ? MIX : ground);
  if (detail < 2) return;
  const h = y1 - y0,
    n = Math.max(3, Math.round((u1 - u0) / (detail > 2 ? step : step * 2.6)));
  flat(out, 'tile', F, u0 + 0.08, u1 - 0.08, y0 + h * 0.28, y0 + h * 0.4, d + 0.04, ink);
  for (const i of range(n)) {
    const u = u0 + 0.12 + ((u1 - u0 - 0.24) * (i + 0.5)) / n,
      w = detail > 2 ? 0.07 : 0.13;
    flat(out, 'tile', F, u - w, u + w, y0 + h * 0.14, y0 + h * [0.86, 0.6, 0.82, 0.52, 0.9][i % 5], d + 0.04, ink);
  }
}

/** The same script climbing a narrow strip. */
function upright(out, F, u0, u1, y0, y1, d, detail, { ground = PALE, ink = NAVY, step = 0.62 } = {}) {
  flat(out, 'tile', F, u0, u1, y0, y1, d, ground);
  if (detail < 3) return;
  const w = u1 - u0,
    n = Math.round((y1 - y0) / step);
  flat(out, 'tile', F, u0 + w * 0.28, u0 + w * 0.4, y0 + 0.1, y1 - 0.1, d + 0.04, ink);
  for (const i of range(n)) {
    const y = y0 + 0.1 + ((y1 - y0 - 0.2) * (i + 0.5)) / n;
    flat(out, 'tile', F, u0 + w * 0.14, u0 + w * [0.86, 0.62, 0.82, 0.55][i % 4], y - 0.08, y + 0.08, d + 0.04, ink);
  }
}

/** A framed panel of glazed brick under a pointed head with blue spandrels. */
function panel(out, F, u, half, y0, y1, d, detail, { gap = 1.45, ground = FIELD, frame = BLUE } = {}) {
  if (detail < 2) return flat(out, 'tile', F, u - half, u + half, y0, y1, d + 0.06, GLAZED);
  if (y1 - y0 < half * 2.6) {
    flat(out, 'tile', F, u - half, u + half, y0, y1, d, frame);
    return detail > 2 ? rosette(out, F, u, (y0 + y1) / 2, Math.min(half, (y1 - y0) / 2) - 0.12, d + 0.04, detail, [ground, NAVY, OCHRE]) : flat(out, 'tile', F, u - half * 0.6, u + half * 0.6, y0 + 0.4, y1 - 0.4, d + 0.05, ground);
  }
  const h = half - 0.16,
    rise = h * 1.05;
  const spring = y1 - 0.22 - rise;
  flat(out, 'tile', F, u - half, u + half, y0, y1, d, frame);
  pane(out, 'tile', F, arch(u, h, y0 + 0.16, spring, rise, pick(detail, 2, 2, 3, 5)), d + 0.05, ground);
  if (h < 0.4) return;
  lattice(out, F, [u - h + 0.1, u + h - 0.1], [y0 + 0.25, spring + rise * 0.2], detail > 2 ? gap : gap * 1.9, detail > 2 ? 0.13 : 0.2, d + 0.09, { fill: detail > 2 ? TEAL : null });
}

/** A corner shaft wound with a spiral of glazed brick. */
function rope(out, at, r, y0, y1, detail) {
  if (detail < 1) return;
  const n = pick(detail, 4, 4, 5, 8),
    rows = detail > 2 ? Math.round((y1 - y0) / 1.5) : 1;
  const p = (i, y) => [at[0] + r * Math.cos((i / n) * TAU), y, at[1] + r * Math.sin((i / n) * TAU)];
  if (rows === 1) return lathe(out, 'tile', at, [[y0, r, r], [y1, r, r]], n, GLAZED, { capTop: false });
  for (const j of range(rows)) {
    const y = y0 + ((y1 - y0) * j) / rows,
      Y = y0 + ((y1 - y0) * (j + 1)) / rows;
    for (const i of range(n)) quad4(out, 'tile', p(i, y), p(i, Y), p(i + 1, Y), p(i + 1, y), [PALE, FIELD, MIX, TEAL][(i + j) % 4]);
  }
}

/** The moulding round a great arch: a rope of short coloured lengths. */
function cable(out, F, a, wide, d, detail, colors, fine = 20) {
  const steps = pick(detail, 3, 4, 8, fine);
  const inner = arch(...a, steps),
    b = arch(a[0], a[1] + wide, a[2], a[3], a[4] + wide * 1.2, steps);
  for (let i = 0; i + 1 < inner.length; i++) {
    const n = (i === 0 || i === inner.length - 2) && detail > 2 ? Math.round((a[3] - a[2]) / 1.1) : 1;
    for (const k of range(n)) {
      const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const [p, q, r, s] = [mix(b[i], b[i + 1], k / n), mix(inner[i], inner[i + 1], k / n), mix(inner[i], inner[i + 1], (k + 1) / n), mix(b[i], b[i + 1], (k + 1) / n)];
      quad4(out, 'tile', F.P(...p, d), F.P(...q, d), F.P(...r, d), F.P(...s, d), colors[(i + k) % colors.length]);
    }
  }
}

/** A flower of glazed tile: a disc in a darker disc, with a ring of petals up close. */
function rosette(out, F, u, y, r, d, detail, [outer, mid, heart], turn = 0) {
  const n = detail > 2 ? 10 : 6;
  const disc = (q, h, color, k = n) => pane(out, 'tile', F, ring(u, y, q, q, k), h, color);
  disc(r, d, outer);
  disc(r * 0.6, d + 0.05, mid);
  if (detail < 3) return;
  disc(r * 0.28, d + 0.1, heart, 6);
  for (const i of range(8)) {
    const a = turn + (i / 8) * TAU,
      [x, z] = [u + r * 0.8 * Math.cos(a), y + r * 0.8 * Math.sin(a)],
      e = r * 0.13;
    quad4(out, 'tile', F.P(x, z - e, d + 0.05), F.P(x + e, z, d + 0.05), F.P(x, z + e, d + 0.05), F.P(x - e, z, d + 0.05), heart);
  }
}

/** The blue field over a great arch, up to `top`, and what is drawn on it. */
function spandrel(out, F, half, top, [, h, , spring, rise], detail) {
  const steps = pick(detail, 3, 4, 8, 14),
    d = 0.08;
  const ground = rgb('d9cfae');
  const base = spring + rise * 0.12;
  const over = arch(0, h, base, spring, rise, steps).filter(([, y], i, all) => i === 0 || i === all.length - 1 || y > base + 0.02);
  const cut = pointedArch(h, rise, 40).find(([, y]) => spring + y > base)[0];
  over[0] = [cut, base];
  over[over.length - 1] = [-cut, base];
  pierced(out, 'tile', F, -half, half, base, top, [[cut, base], ...over, [-cut, base]].map((p) => p), d, detail < 2 ? GLAZED : ground);
  if (detail < 2) return;
  const inside = (u, y, r) => {
    if (Math.abs(u) + r > half - 0.1 || y + r > top - 0.1 || y - r < base) return false;
    // Clear of the arch: its outline at this u, with the moulding round it.
    const line = pointedArch(h + 0.5, rise + 0.65, 24);
    let y0 = -1;
    for (let i = 0; i + 1 < line.length; i++) if (Math.abs(u) - r * 0.6 >= -line[i + 1][0] && Math.abs(u) - r * 0.6 <= -line[i][0]) y0 = spring + line[i][1] + 0;
    if (Math.abs(u) - r * 0.6 < 0) y0 = spring + rise + 0.65;
    return y - r * 0.9 > y0;
  };
  const dot = (u, y, e, color, k = d + 0.05) => quad4(out, 'tile', F.P(u, y - e, k), F.P(u + e, y, k), F.P(u, y + e, k), F.P(u - e, y, k), color);
  {
    // Ulugh Beg's sky: ten-rayed suns in rows over a net of small stars.
    const p = 1.72;
    for (const j of range(8))
      for (let i = -5; i <= 5; i++) {
        const u = (i + (j % 2) / 2) * p,
          y = top - 0.72 - j * p * 0.62;
        if (inside(u, y, 0.5)) rosette(out, F, u, y, 0.56, d + 0.04, detail, [NAVY, OCHRE, BLUE], j);
      }
    if (detail > 2)
      for (const j of range(16))
        for (let i = -12; i <= 12; i++) {
          const u = (i + (j % 2) / 2) * p * 0.5,
            y = top - 0.2 - j * 0.533 * 0.5;
          if (j % 4 === 1 && inside(u, y, 0.16)) dot(u, y, 0.16, (i + j) % 3 ? NAVY : TEAL);
        }
  }
}

/** A stalactite hood: tiers of prisms closing from the back wall to the arch's apex. */
function hood(out, F, [u, half, , spring, rise], back, tiers, facets, colors) {
  const profile = pointedArch(half, rise, 24);
  const widthAt = (t) => {
    const i = Math.max(0, profile.findIndex(([, y]) => y >= rise * t) - 1),
      [p, q] = [profile[i], profile[i + 1]];
    return -(p[0] + ((q[0] - p[0]) * (rise * t - p[1])) / (q[1] - p[1] || 1));
  };
  const at = (k, y) => {
    const w = Math.max(0.12, widthAt(Math.min(0.985, k / tiers)));
    return range(facets + 1).map((i) => {
      const s = (i / facets) * 2 - 1,
        end = i === 0 || i === facets,
        zig = i % 2 ? 0.9 : 1;
      const x = Math.sign(s) * (1 - (1 - Math.abs(s)) * (1 - Math.abs(s))) * w * (end ? 1 : zig);
      return F.P(u + x, y, -0.6 - back * (1 - Math.pow(Math.abs(s), 3)) * (0.18 + 0.82 * (w / half)) * zig);
    });
  };
  for (const k of range(tiers)) {
    const y = spring + (rise * k) / tiers,
      Y = spring + (rise * (k + 1)) / tiers;
    const [low, high, next] = [at(k, y), at(k, Y), at(k + 1, Y)];
    for (const i of range(facets)) {
      quad4(out, 'tile', low[i], low[i + 1], high[i + 1], high[i], colors[(i + k) % colors.length]);
      quad4(out, 'tile', high[i], high[i + 1], next[i + 1], next[i], colors[(i + k + 1) % colors.length]);
    }
  }
}

/** A band of glazed tile on a wall, upright or lying, with its small pattern up close. */
function band(out, F, [u0, u1], [y0, y1], d, { color, kind, ink = WHITE }, detail) {
  if (u1 - u0 < 0.02 || y1 - y0 < 0.02) return;
  flat(out, 'tile', F, u0, u1, y0, y1, d, color);
  if (detail < 3 || !kind) return;
  const tall = y1 - y0 > u1 - u0,
    L = tall ? y1 - y0 : u1 - u0,
    t = tall ? u1 - u0 : y1 - y0;
  const [mu, my] = [(u0 + u1) / 2, (y0 + y1) / 2];
  const at = (s) => (tall ? [mu, y0 + s] : [u0 + s, my]);
  if (kind === 'gems') {
    const n = Math.round(L / (t * 1.7));
    for (const i of range(n)) gem(out, F, ...at(((i + 0.5) * L) / n), t * 0.36, d + 0.04, i % 2 ? ink : NAVY);
  } else if (kind === 'script') {
    const n = Math.round(L / 0.55);
    const put = (a, b, p, q) => (tall ? flat(out, 'tile', F, u0 + t * p, u0 + t * q, y0 + a, y0 + b, d + 0.04, ink) : flat(out, 'tile', F, u0 + a, u0 + b, y0 + t * p, y0 + t * q, d + 0.04, ink));
    put(0.1, L - 0.1, 0.24, 0.36);
    for (const i of range(n)) put(((i + 0.5) * L) / n - 0.07, ((i + 0.5) * L) / n + 0.07, 0.12, [0.88, 0.6, 0.8, 0.52, 0.86][i % 5]);
  } else if (kind === 'stars') {
    // Knotted frames: long cartouches between eight-rayed stars.
    const n = Math.max(1, Math.round(L / (t * 2.6)));
    for (const i of range(n)) {
      const c = ((i + 0.5) * L) / n,
        half = L / n / 2;
      rosette(out, F, ...at(c - half + t * 0.42), t * 0.36, d + 0.04, detail, [NAVY, SEA, OCHRE], i);
      const [a, b] = [c - half + t * 0.98, c + half - t * 0.14];
      if (b - a < 0.3) continue;
      const rectangle = (e, k, col) => (tall ? flat(out, 'tile', F, u0 + e, u1 - e, y0 + a + e * 0.4, y0 + b - e * 0.4, k, col) : flat(out, 'tile', F, u0 + a + e * 0.4, u0 + b - e * 0.4, y0 + e, y1 - e, k, col));
      rectangle(t * 0.16, d + 0.04, NAVY);
      rectangle(t * 0.27, d + 0.08, SEA);
      rectangle(t * 0.4, d + 0.12, i % 2 ? MIX : WHITE);
    }
  }
}

/** The bands of each kind of screen, from the edge inward: width, colour, pattern. */
const STYLES = {
  // The second unnamed mausoleum: many thin borders, violet script, a course of plain brick.
  bands: { list: [[0.2, DEEP, 'gems'], [0.62, MIX, 'script'], [0.15, DEEP], [0.34, SEA, 'gems'], [0.2, DEEP], [0.6, PALE], [0.36, BLUE, 'script'], [0.14, SEA]], over: WHITE, dots: NAVY, rim: CREAM, base: DEEP },
  // Ustad Ali Nesefi: one broad border of stars and cartouches.
  stars: { list: [[0.24, TEAL, 'gems'], [0.92, rgb('a4b4b4'), 'stars'], [0.24, TEAL, 'gems'], [0.12, SEA]], over: rgb('93aab2'), dots: NAVY, rim: TEAL, base: TEAL },
  // Shadi Mulk Aka, Shirin Bika Aka, Amir Zade, Tughlu Tekin: deep blue with carved borders.
  blue: { list: [[0.2, TEAL, 'gems'], [0.42, BLUE, 'script'], [0.15, SEA], [0.34, MIX, 'gems'], [0.14, DEEP]], over: BLUE, dots: SEA, rim: TEAL, base: DEEP },
  // Emir Burunduk: brick outside, mosaic in the arch only.
  plain: { list: [], over: null, rim: BLUE, base: null },
  // Unfaced brick with stepped frames.
  brick: { list: null },
};

/** A tomb's tall front screen with its arched niche; the front is z=0, the floor y=0. */
function screen(out, { W, H, thick, half, spring, rise, low = 0.9, deep = 2, wall, style, foot = -3, shift = 0 }, detail) {
  const S = STYLES[style],
    F = front(0),
    w = W / 2,
    x = (v) => v + shift,
    a = [shift, half, low, spring, rise];
  const steps = pick(detail, 1, 2, 5, 9),
    hole = arch(...a, steps);
  const tone = style === 'brick' || style === 'plain' ? OLD : style === 'stars' ? SEA : DEEP;
  if (detail === 0) {
    stud(out, 'brick', F, x(-w), x(w), foot, H, -thick, 0, BRICK);
    face(out, 'brick', [[x(-w), wall, -thick], [x(w), wall, -thick], [x(w), H, -thick], [x(-w), H, -thick]], [0, 0, -1], BRICK);
    if (S.list?.length) flat(out, 'tile', F, x(-w + 0.3), x(w - 0.3), 0.2, H - 0.3, 0.14, tone);
    pane(out, 'brick', F, [[x(-half), low], [x(-half), spring], [x(0), spring + rise], [x(half), spring], [x(half), low]], 0.28, SHADE);
    return;
  }
  pierced(out, 'brick', F, x(-w), x(w), foot, H, hole, 0, PALE);
  for (const s of [-1, 1]) {
    const E = s < 0 ? facade([x(-w), -thick], [0, 1]) : facade([x(w), 0], [0, -1]);
    flat(out, 'brick', E, 0, thick, foot, H, 0, BRICK);
    if (detail > 1 && S.list?.length) flat(out, 'tile', E, s < 0 ? thick - 0.75 : 0.12, s < 0 ? thick - 0.12 : 0.75, 1.2, H - 0.5, 0.05, DEEP);
  }
  if (detail > 2 && style !== 'brick') for (const s of [-1, 1]) lathe(out, 'brick', [x(s * w), -0.02], [[low, 0.17, 0.17], [H - 0.3, 0.17, 0.17]], 7, PALE);
  face(out, 'brick', [[x(-w), H, 0], [x(w), H, 0], [x(w), H, -thick], [x(-w), H, -thick]], UP, PALE);
  face(out, 'brick', [[x(-w), wall - 0.4, -thick], [x(w), wall - 0.4, -thick], [x(w), H, -thick], [x(-w), H, -thick]], [0, 0, -1], BRICK);
  reveal(out, 'brick', F, hole, hole, 0, -deep, style === 'plain' ? MIX : PALE);
  pane(out, 'brick', F, hole, -deep, detail < 2 ? SHADE : PALE);
  face(out, 'marble', [[x(-half), low, 0], [x(half), low, 0], [x(half), low, -deep], [x(-half), low, -deep]], UP, SLAB);
  const B = front(-deep);
  if (detail === 1) {
    if (S.list?.length) {
      const top = H - 0.35;
      pierced(out, 'tile', F, x(-w + 0.15), x(w - 0.15), low, top, hole, 0.12, tone);
    }
    return;
  }
  if (style === 'brick') {
    // Two frames stepping back round the arch.
    for (const [k, e] of [0.75, 1.5].entries()) {
      const u = w - e * 0.8,
        y = H - e;
      if (u < half + 0.2) break;
      for (const s of [-1, 1]) stud(out, 'brick', F, x(s < 0 ? -u - 0.22 : u), x(s < 0 ? -u : u + 0.22), low, y + 0.22, 0, 0.12 - k * 0.02, OLD);
      stud(out, 'brick', F, x(-u), x(u), y, y + 0.22, 0, 0.12 - k * 0.02, OLD, { bottom: true });
    }
    flat(out, 'tile', B, x(-0.6), x(0.6), low, low + 2, 0.08, WOOD);
    flat(out, 'tile', B, x(-0.45), x(0.45), low + 2.7, low + 3.5, 0.08, SHADE);
    return;
  }
  let [u, y] = [w - 0.12, H - 0.35];
  for (const [t, color, kind] of S.list) {
    const o = { color, kind, ink: kind === 'gems' ? WHITE : color === MIX ? NAVY : WHITE };
    band(out, F, [x(-u), x(-u + t)], [low + (S.base ? 0.55 : 0), y], 0.06, o, detail);
    band(out, F, [x(u - t), x(u)], [low + (S.base ? 0.55 : 0), y], 0.06, o, detail);
    band(out, F, [x(-u + t), x(u - t)], [y - t, y], 0.06, o, detail);
    u -= t;
    y -= t;
  }
  if (S.base)
    for (const s of [-1, 1]) band(out, F, s < 0 ? [x(-w + 0.05), x(-half)] : [x(half), x(w - 0.05)], [low, low + 0.55], 0.12, { color: S.base, kind: 'gems' }, detail);
  // The field over the arch, its jambs, and the moulding round it.
  if (S.over) {
    const head = [[x(-half), spring], ...hole.slice(1, -1), [x(half), spring]];
    pierced(out, 'tile', F, x(-u), x(u), spring, y, head, 0.06, S.over);
    for (const s of [-1, 1]) flat(out, 'tile', F, s < 0 ? x(-u) : x(half), s < 0 ? x(-half) : x(u), low + 0.55, spring, 0.06, detail > 2 ? SEA : S.over);
    if (detail > 2) {
      for (const s of [-1, 1]) {
        rosette(out, F, x(s * (u - 0.45)), y - 0.5, 0.34, 0.1, detail, [S.dots, OCHRE, WHITE]);
        for (const [i, [p, q]] of [[0.16, 0.42], [0.42, 0.26], [0.42, 0.6], [0.68, 0.72], [0.86, 0.3]].entries()) {
          const e = [u * p, spring + rise + (y - spring - rise) * q - (p > 0.5 ? (p - 0.4) * rise : 0)];
          if (e[1] < y - 0.2) gem(out, F, x(s * e[0]), e[1], 0.15, 0.1, i % 2 ? OCHRE : S.dots);
        }
      }
    }
  }
  if (detail > 2) cable(out, F, a, 0.2, 0.14, detail, style === 'bands' ? [CREAM, CREAM] : style === 'plain' ? [NAVY, TEAL, OCHRE] : [S.rim, WHITE], 9);
  hood(out, F, a, deep - 0.75, detail > 2 ? 5 : 3, detail > 2 ? 8 : 6, style === 'plain' ? [MIX, BLUE, OCHRE, SEA] : [CREAM, WHITE, rgb('ddd2bd'), CREAM]);
  // The back of the niche: dado, a line of script, the door.
  const wide = half - 0.05;
  flat(out, 'tile', B, x(-wide), x(wide), low, spring - 0.05, 0.05, style === 'stars' ? TEAL : style === 'plain' ? MIX : BLUE);
  script(out, B, x(-wide), x(wide), spring - 0.75, spring - 0.15, 0.08, detail);
  flat(out, 'tile', B, x(-0.95), x(0.95), low, low + 2.75, 0.09, SEA);
  flat(out, 'tile', B, x(-0.62), x(0.62), low, low + 2.1, 0.13, WOOD);
  if (detail < 3) return;
  flat(out, 'tile', B, x(-0.04), x(0.04), low, low + 2.1, 0.17, DARK);
  for (const s of [-1, 1]) {
    // Dado panels on the side walls and a corner shaft with a flask foot.
    const E = s < 0 ? facade([x(-half), 0], [0, -1]) : facade([x(half), -deep], [0, 1]);
    band(out, E, [0.35, deep - 0.3], [low + 0.2, low + (spring - low) * 0.5], 0.06, { color: DEEP, kind: null }, detail);
    band(out, E, [0.55, deep - 0.5], [low + 0.4, low + (spring - low) * 0.44], 0.1, { color: NAVY, kind: 'stars' }, detail);
    band(out, E, [0.35, deep - 0.3], [low + (spring - low) * 0.56, spring - 0.1], 0.06, { color: style === 'stars' ? SEA : BLUE, kind: 'gems' }, detail);
    lathe(out, 'tile', [x(s * (half + 0.02)), 0.02], [[low, 0.2, 0.2], [low + 0.35, 0.3, 0.3], [low + 0.75, 0.16, 0.16], [spring, 0.17, 0.17]], 6, style === 'stars' ? SEA : TEAL, { capTop: false });
  }
}

const SHELL = [[0, 1], [0.1, 1.02], [0.26, 1], [0.42, 0.94], [0.58, 0.83], [0.72, 0.68], [0.84, 0.49], [0.94, 0.26], [1, 0.05]];
/** A dome over [x,z]: drum of height `drum`, shell of height H and radius r, in one of the ways the avenue has them. */
function cupola(out, at, { y, r, drum = 0.8, H, kind = 'plain', knob = true, sides }, detail) {
  if (detail < 1 && r < 3 && kind !== 'glazed') return;
  const little = detail === 1 && r < 2.6;
  const n = sides ?? pick(detail, 5, little ? 6 : 8, kind === 'plain' ? 12 : 16, kind === 'plain' ? 20 : 28);
  const rows = pick(detail, [0, 4, 8], [0, 4, 8], [0, 2, 4, 6, 8], range(9)).map((i) => SHELL[i]);
  const base = y + (detail < 1 && drum <= 1.4 ? 0 : drum);
  const top = y + drum + H;
  const ribbed = kind === 'melon' || kind === 'studs';
  const slot = kind === 'plain' || ribbed ? 'brick' : 'dome';
  const tone = kind === 'glazed' ? JADE : kind === 'net' ? PALE : ribbed ? OLD : PALE;
  const glazed = kind === 'glazed' || kind === 'net';
  if (drum > (detail < 1 ? 1.4 : 0.05)) lathe(out, glazed ? 'tile' : 'brick', at, [[y - 0.3, r * 0.97, r * 0.97], [base, r * 0.97, r * 0.97]], n, glazed ? (detail < 2 ? DEEP : TEAL) : BRICK, { capTop: false });
  const put = (a, k, R = 0) => [at[0] + (k[1] * r + R) * Math.cos(a), base + k[0] * H, at[1] + (k[1] * r + R) * Math.sin(a)];
  if (ribbed && detail > 0) {
    const ribs = pick(detail, 0, 8, 13, 24);
    for (let j = 0; j + 1 < rows.length; j++)
      for (const i of range(ribs)) {
        // Flat ribs with a sunk groove between; the top is smooth.
        const A = (i / ribs) * TAU,
          m = ((i + 0.72) / ribs) * TAU,
          e = ((i + 1) / ribs) * TAU,
          sunk = rows[j][0] > 0.8 ? 0 : -r * 0.07,
          sunkUp = rows[j + 1][0] > 0.8 ? 0 : -r * 0.07;
        if (detail === 1) {
          quad4(out, slot, put(A, rows[j]), put(A, rows[j + 1]), put(e, rows[j + 1]), put(e, rows[j]), i % 2 ? BRICK : OLD);
          continue;
        }
        const color = rows[j][0] > 0.8 ? PALE : BRICK;
        const g = detail > 2 ? (m + e) / 2 : m,
          groove = sunk ? rgb('a98a66') : color;
        if (detail > 2) quad4(out, slot, put(A, rows[j]), put(A, rows[j + 1]), put(m, rows[j + 1]), put(m, rows[j]), color);
        quad4(out, slot, put(detail > 2 ? m : A, rows[j]), put(detail > 2 ? m : A, rows[j + 1]), put(g, rows[j + 1], sunkUp), put(g, rows[j], sunk), detail > 2 ? groove : color);
        quad4(out, slot, put(g, rows[j], sunk), put(g, rows[j + 1], sunkUp), put(e, rows[j + 1]), put(e, rows[j]), groove);
        if (kind === 'studs' && detail > 2 && j % 1 === 0 && rows[j][0] < 0.72) {
          const q = [(rows[j][0] + rows[j + 1][0]) / 2, (rows[j][1] + rows[j + 1][1]) / 2];
          const c = (A + m) / 2,
            half = (m - A) * 0.46;
          const p = [put(c - half, q), put(c + half, q), put(c - half, q, 0.22), put(c + half, q, 0.22)];
          const drop = (v, k) => [v[0], v[1] + k, v[2]];
          const dir = [Math.cos(c), 0.3, Math.sin(c)];
          face(out, slot, [p[2], p[3], drop(p[3], 0.34), drop(p[2], 0.34)], dir, PALE);
          face(out, slot, [drop(p[2], 0.34), drop(p[3], 0.34), drop(p[1], 0.4), drop(p[0], 0.4)], UP, PALE);
          face(out, slot, [p[0], p[1], p[3], p[2]], DOWN, SHADE);
        }
      }
  } else lathe(out, slot, at, rows.map(([h, k]) => [base + h * (top - base), k * r, k * r]), n, tone);
  if (knob && detail > 0 && !little) lathe(out, kind === 'plain' || ribbed ? 'brick' : 'dome', at, detail < 2 ? [[top - 0.1, 0.18, 0.18], [top + 0.7, 0, 0]] : [[top - 0.1, 0.14, 0.14], [top + 0.25, 0.1, 0.1], [top + 0.45, 0.22, 0.22], [top + 0.62, 0.1, 0.1], [top + 1.05, 0, 0]], pick(detail, 3, 3, 5, 6), kind === 'glazed' || kind === 'net' ? JADE_DEEP : OLD);
  if (kind === 'net' && detail > 1) {
    // Shirin Bika Aka's dome: a net of glazed bars, a turquoise cross in the meshes.
    const k = detail > 2 ? 14 : 9,
      R = range(9).map((i) => SHELL[i]);
    for (const s of [-1, 1])
      for (const i of range(k))
        for (let j = 0; j < 7; j++) {
          const A = (t) => ((i + s * t * 0.5) / k) * TAU,
            w = ((detail > 2 ? 0.055 : 0.09) * TAU) / k;
          const p = [put(A(j) - w, R[j], 0.05), put(A(j + 1) - w, R[j + 1], 0.05), put(A(j + 1) + w, R[j + 1], 0.05), put(A(j) + w, R[j], 0.05)];
          quad4(out, 'dome', ...p, NAVY);
        }
    if (detail > 2)
      for (const j of [1, 2, 3, 4, 5])
        for (const i of range(k)) {
          const c = ((i + (j % 2 ? 0 : 0.5)) / k) * TAU,
            w = (0.17 * TAU) / k;
          quad4(out, 'dome', put(c, R[j], 0.05), put(c - w, [(R[j][0] + R[j + 1][0]) / 2, (R[j][1] + R[j + 1][1]) / 2], 0.05), put(c, R[j + 1], 0.05), put(c + w, [(R[j][0] + R[j + 1][0]) / 2, (R[j][1] + R[j + 1][1]) / 2], 0.05), j % 2 ? TEAL : SEA);
        }
  }
  if (!glazed || detail < 2 || drum < 1) return;
  // The drum: a dark band under the shell, then lancets or squared letters.
  const ringOf = (a, b, color, up = 0.05) => lathe(out, 'tile', at, [[a, r * 0.97 + up, r * 0.97 + up], [b, r * 0.97 + up, r * 0.97 + up]], n, color, { capTop: false });
  lathe(out, 'tile', at, [[base - 0.35, r * 0.97 + 0.05, r * 0.97 + 0.05], [base, r * 1.02, r * 1.02]], n, NAVY, { capTop: false });
  ringOf(base - 0.8, base - 0.35, BLUE);
  const count = detail > 2 ? 16 : 8,
    tall = drum - 1.1;
  for (const i of range(count)) {
    const T = tangent(at, r * 0.97 * Math.cos(Math.PI / n), (i * 360) / count + 180 / count),
      w = (r * TAU) / count;
    const y0 = y + 0.25;
    if (kind === 'net') {
      pane(out, 'tile', T, arch(0, w * 0.3, y0, y0 + tall * 0.6, w * 0.34, detail > 2 ? 3 : 1), 0.12, NAVY);
      if (detail > 2) for (const e of range(3)) gem(out, T, 0, y0 + tall * (0.16 + e * 0.24), 0.17, 0.16, e % 2 ? SEA : OCHRE);
    } else if (tall < 1.6) flat(out, 'tile', T, -w * 0.34, w * 0.34, y0, y0 + tall * 0.8, 0.12, i % 2 ? NAVY : BLUE);
    else {
      flat(out, 'tile', T, -w * 0.4, -w * 0.24, y0, y0 + tall * [0.95, 0.6, 0.95, 0.4][i % 4], 0.12, NAVY);
      flat(out, 'tile', T, -w * 0.24, w * 0.44, y0 + tall * (i % 2 ? 0 : 0.42), y0 + tall * (i % 2 ? 0.12 : 0.54), 0.12, i % 2 ? NAVY : SEA);
      flat(out, 'tile', T, w * 0.12, w * 0.28, y0 + tall * (i % 2 ? 0.12 : 0.54), y0 + tall * 0.95, 0.12, i % 3 ? SEA : WHITE);
    }
  }
}

/** A lattice window in a pale frame. */
function grille(out, F, u, y, w, h, detail, { head = 0 } = {}) {
  if (detail < 2) return;
  const o = head ? arch(u, w / 2, y, y + h - head, head, detail > 2 ? 4 : 2) : [[u - w / 2, y], [u - w / 2, y + h], [u + w / 2, y + h], [u + w / 2, y]];
  pane(out, 'tile', F, o, 0.05, SHADE);
  if (detail < 3) return;
  reveal(out, 'tile', F, head ? arch(u, w / 2 + 0.12, y - 0.08, y + h - head, head + 0.13, 4) : [[u - w / 2 - 0.1, y - 0.1], [u - w / 2 - 0.1, y + h + 0.1], [u + w / 2 + 0.1, y + h + 0.1], [u + w / 2 + 0.1, y - 0.1]], o, 0.08, 0.08, CREAM);
  for (const k of [1, 2]) {
    flat(out, 'tile', F, u - w / 2 + (w * k) / 3 - 0.05, u - w / 2 + (w * k) / 3 + 0.05, y, y + h - head * 0.7, 0.08, OLD);
    flat(out, 'tile', F, u - w / 2, u + w / 2, y + ((h - head) * k) / 3 - 0.05, y + ((h - head) * k) / 3 + 0.05, 0.09, OLD);
  }
}

/**
 * One mausoleum: a brick cube of w by d and height h behind its screen, with a dome. Local frame, front +Z.
 * `extra(faces)` draws on the cube's walls: [right (+x), back, left].
 */
function tomb(out, o, detail) {
  const { w, d, h, foot = -11.4, dome, screen: S, extra, off = 0 } = o,
    s = detail < 1 && S?.shift !== 0 && (S?.H ?? 9) < 9 ? null : S,
    z = -(S?.thick ?? 0);
  const [a, b] = [off - w / 2, off + w / 2];
  if (!s || detail < 1) block(out, 'brick', a, z - d, b, z, foot, h, BRICK, { topColor: ROOF });
  else {
    // The screen closes the front, its niche reaches into the cube.
    const [p, q] = [(s.shift ?? 0) - s.W / 2, (s.shift ?? 0) + s.W / 2],
      F = front(z);
    if (p > a + 0.02) flat(out, 'brick', F, a, p, foot, h, 0, BRICK);
    if (q < b - 0.02) flat(out, 'brick', F, q, b, foot, h, 0, BRICK);
    flat(out, 'brick', facade([a, z - d], [0, 1]), 0, d, foot, h, 0, BRICK);
    flat(out, 'brick', facade([b, z], [0, -1]), 0, d, foot, h, 0, BRICK);
    flat(out, 'brick', facade([b, z - d], [-1, 0]), 0, b - a, foot, h, 0, BRICK);
    face(out, 'brick', [[a, h, z], [b, h, z], [b, h, z - d], [a, h, z - d]], UP, ROOF);
  }
  if (detail > 1) {
    // A coping, and the low step the drum stands on.
    const F = facade([a, z - d], [0, 1]),
      E = facade([b, z], [0, -1]),
      N = facade([b, z - d], [-1, 0]);
    for (const [G, L] of [[F, d], [E, d], [N, w]]) stud(out, 'brick', G, 0, L, h - 0.02, h + 0.28, -0.35, 0.1, PALE, { bottom: detail > 2 });
    extra?.(out, [E, N, F], detail);
  }
  if (s) screen(out, { wall: h, foot, ...s }, detail);
  for (const c of dome ? [dome].flat() : []) {
    const { x = off, z: e = z - d / 2, step = 0.5, ...rest } = c;
    if (step > 0 && detail > 1) block(out, 'brick', x - c.r - 0.25, e - c.r - 0.25, x + c.r + 0.25, e + c.r + 0.25, h - 0.3, h + step, BRICK, { topColor: ROOF });
    cupola(out, [x, e], { y: h + (detail > 1 ? step : 0), ...rest, drum: (rest.drum ?? 0.8) + (detail > 1 ? 0 : step) }, detail);
  }
}

/** A recessed arch in two stepped frames, as on a tomb's outer wall. */
function blind(out, F, u, half, y, Y, detail, door = false) {
  if (detail < 2) return;
  const t = 0.18;
  for (const [k, e] of [[0, 0], [1, 0.62]]) {
    const w = half - e,
      top = Y - e;
    for (const s of [-1, 1]) stud(out, 'brick', F, u + (s < 0 ? -w : w - t), u + (s < 0 ? -w + t : w), y, top, 0, 0.1, k ? PALE : OLD);
    stud(out, 'brick', F, u - w + t, u + w - t, top - t, top, 0, 0.1, k ? PALE : OLD, { bottom: true });
  }
  const w = half - 1.05;
  pane(out, 'brick', F, arch(u, w, y, Y - 1.3 - w * 1.15, w * 1.15, detail > 2 ? 5 : 2), 0.06, OLD);
  if (door) flat(out, 'tile', F, u - 0.6, u + 0.6, y, y + 2, 0.12, WOOD);
}

/** A gate one can walk through: an outer arch with a shallow recess, a smaller one through the whole depth. */
function gate(out, { W, H, D, outer, inner, deep, foot = -3, color = BRICK, lining = CREAM }, detail) {
  const steps = pick(detail, 1, 2, 5, 8);
  const F = front(0),
    G = facade([0, -D], [-1, 0]),
    w = W / 2;
  if (detail < 1) {
    block(out, 'brick', -w, -D, w, 0, foot, H, color);
    pane(out, 'tile', F, arch(...outer, 1), 0.2, SHADE);
    return;
  }
  const O = arch(...outer, steps),
    I = arch(...inner, steps);
  pierced(out, 'brick', F, -w, w, foot, H, O, 0, color);
  reveal(out, 'brick', F, O, O, 0, -deep, lining);
  pierced(out, 'brick', front(-deep), -outer[1], outer[1], outer[2], outer[3] + outer[4], I, 0, lining);
  reveal(out, 'brick', F, I, I, -deep, -D, lining);
  const K = I.map(([u, y]) => [-u, y]).reverse();
  pierced(out, 'brick', G, -w, w, foot, H, K, 0, color);
  for (const s of [-1, 1]) flat(out, 'brick', s < 0 ? facade([-w, -D], [0, 1]) : facade([w, 0], [0, -1]), 0, D, foot, H, 0, color);
  face(out, 'brick', [[-w, H, 0], [w, H, 0], [w, H, -D], [-w, H, -D]], UP, ROOF);
  face(out, 'marble', [[-outer[1], outer[2], 0], [outer[1], outer[2], 0], [outer[1], outer[2], -deep], [-outer[1], outer[2], -deep]], UP, SLAB);
  face(out, 'marble', [[-inner[1], outer[2], -deep], [inner[1], outer[2], -deep], [inner[1], outer[2], -D], [-inner[1], outer[2], -D]], UP, SLAB);
}

/** A tile front laid on a gate: panels beside the arch, a line of script, stars over the arch. */
function tiled(out, { W, H, low, a, top }, detail) {
  if (detail < 1) return flat(out, 'tile', front(0), -W / 2 + 0.2, W / 2 - 0.2, a[3] + a[4] + 0.2, H - 0.3, 0.12, GLAZED);
  const F = front(0),
    w = W / 2;
  if (detail === 1) {
    pierced(out, 'tile', F, -w + 0.15, w - 0.15, low, H - 0.3, arch(...a, 2), 0.12, GLAZED);
    return;
  }
  const field = a[1] + 0.55;
  for (const s of [-1, 1]) {
    const [p, q] = s < 0 ? [-w + 0.12, -field] : [field, w - 0.12];
    flat(out, 'tile', F, p, q, low, H - 0.25, 0.05, PALE);
    if (detail > 2) for (const k of range(Math.floor((H - low - 0.6) / 0.62))) for (const e of [p + 0.17, q - 0.17]) gem(out, F, e, low + 0.45 + k * 0.62, 0.2, 0.09, k % 2 ? NAVY : TEAL, 0.11);
    const m = (p + q) / 2,
      h = (q - p) / 2 - 0.36,
      Y = (low + H) / 2 + 0.3;
    if (h > 0.2) for (const [y0, y1] of [[low + 0.4, Y - 0.2], [Y, H - 0.5]]) {
      flat(out, 'tile', F, m - h, m + h, y0, y1, 0.09, NAVY);
      if (detail > 2) band(out, F, [m - h + 0.1, m + h - 0.1], [y0 + 0.1, y1 - 0.1], 0.13, { color: MIX, kind: 'gems' }, detail);
    }
  }
  flat(out, 'tile', F, -field, field, top, H - 0.25, 0.05, PALE);
  script(out, F, -field + 0.1, field - 0.1, top + 0.12, Math.min(H - 0.35, top + 1.0), 0.1, detail, { ground: NAVY });
  const hole = arch(...a, detail > 2 ? 8 : 5);
  pierced(out, 'tile', F, -field, field, a[3], top, [[-a[1], a[3]], ...hole.slice(1, -1), [a[1], a[3]]], 0.06, BLUE);
  for (const s of [-1, 1]) {
    flat(out, 'tile', F, s < 0 ? -field : a[1], s < 0 ? -a[1] : field, low, a[3], 0.06, detail > 2 ? MIX : BLUE);
    rosette(out, F, s * (field - 0.5), top - 0.5, 0.38, 0.1, detail, [SEA, NAVY, OCHRE]);
  }
  if (detail > 2) cable(out, F, a, 0.16, 0.13, detail, [PALE, TEAL], 8);
}

/** Brick paving with a skirt, following the lane: rows of [z, west, east]. */
function paving(out, rows, up, detail, color = PAVE) {
  const use = detail ? rows : [rows[0], rows.at(-1)];
  for (let i = 0; i + 1 < use.length; i++) {
    const [[a, p, q], [b, r, s]] = [use[i], use[i + 1]],
      [h, H] = [floor(a) + up, floor(b) + up];
    face(out, 'marble', [[p, h, a], [q, h, a], [s, H, b], [r, H, b]], UP, color);
    if (!detail) continue;
    face(out, 'brick', [[p, h, a], [r, H, b], [r, -1, b], [p, -1, a]], [-1, 0, 0], OLD);
    face(out, 'brick', [[q, h, a], [s, H, b], [s, -1, b], [q, -1, a]], [1, 0, 0], OLD);
  }
  if (!detail) return;
  const [[a, p, q], [b, r, s]] = [rows[0], rows.at(-1)];
  face(out, 'brick', [[p, floor(a) + up, a], [q, floor(a) + up, a], [q, -1, a], [p, -1, a]], [0, 0, -1], OLD);
  face(out, 'brick', [[r, floor(b) + up, b], [s, floor(b) + up, b], [s, -1, b], [r, -1, b]], [0, 0, 1], OLD);
}

/** A walled platform of old foundations, with carved tombstones on it. */
function platform(out, { x, z, turn = 0, w, d, top, stones = 0, y = floor(z) }, detail) {
  if (!detail) return;
  const o = placed(out, { x, y, z, turn });
  block(o, 'brick', -w / 2, -d / 2, w / 2, d / 2, -y - 1, top, BRICK, { topSlot: 'marble', topColor: PAVE });
  if (detail < 2) return;
  for (const [i, k] of range(stones).entries()) {
    if (detail < 3 && i % 2) continue;
    const cols = Math.ceil(Math.sqrt((stones * w) / d)),
      rows = Math.ceil(stones / cols);
    const [cx, cz] = [((k % cols) + 0.5) / cols - 0.5, (Math.floor(k / cols) + 0.5) / rows - 0.5];
    const [u, v, a, b] = [cx * (w - 1) + ((i * 7) % 5) * 0.08, cz * (d - 1), 0.32 + (i % 3) * 0.05, 0.85 + (i % 2) * 0.2];
    if (detail > 2) block(o, 'marble', u - a - 0.12, v - b - 0.12, u + a + 0.12, v + b + 0.12, top, top + 0.16, SLAB);
    block(o, 'marble', u - a, v - b, u + a, v + b, top + 0.16, top + 0.62 + (i % 3) * 0.12, TOMB);
  }
}

/** The entrance: Ulugh Beg's portal on the street, the vaulted passage behind it and the court's low buildings. */
function entrance(out, detail) {
  const o = placed(out, { x: 8.2, z: 107.3, turn: 14.3 }),
    F = front(0);
  const [w, H, D] = [6.6, 16, 3.2];
  const a = [0, 3.15, 0, 7.2, 3.6],
    steps = pick(detail, 2, 3, 7, 12),
    hole = arch(...a, steps);
  const door = [0, 0.95, 0, 2.6, 1.05];
  if (detail < 1) {
    block(o, 'brick', -w, -D, w, 0, -3, H, BRICK);
    flat(o, 'tile', F, -w + 0.4, w - 0.4, 0.6, H - 0.4, 0.15, rgb('b9b2a0'));
    pane(o, 'brick', F, arch(...a, 2), 0.35, SHADE);
  } else {
    pierced(o, 'brick', F, -w, w, -3, H, hole, 0, PALE);
    for (const s of [-1, 1]) {
      const S = s < 0 ? facade([-w, -D], [0, 1]) : facade([w, 0], [0, -1]);
      flat(o, 'brick', S, 0, D, -3, H, 0, BRICK);
      const [p, q] = s < 0 ? [1.7, D - 0.2] : [0.2, D - 1.7];
      if (detail > 1) {
        flat(o, 'tile', S, p, q, 0.5, H - 0.5, 0.05, FIELD);
        lattice(o, S, [p, q], [0.6, H - 0.6], detail > 2 ? 1.1 : 1.9, detail > 2 ? 0.12 : 0.2, 0.09, { fill: detail > 2 ? TEAL : null });
      }
    }
    face(o, 'brick', [[-w, H, 0], [w, H, 0], [w, H, -D], [-w, H, -D]], UP, PALE);
    face(o, 'brick', [[-w, 4, -D], [w, 4, -D], [w, H, -D], [-w, H, -D]], [0, 0, -1], BRICK);
    reveal(o, 'brick', F, hole, hole, 0, -4.2, FIELD);
    const back = arch(...door, pick(detail, 2, 2, 4, 6));
    pierced(o, 'brick', front(-4.2), -3.15, 3.15, 0, 10.8, back, 0, FIELD);
    face(o, 'marble', [[-3.15, 0, 0], [3.15, 0, 0], [3.15, 0, -4.2], [-3.15, 0, -4.2]], UP, SLAB);
    // The vault's block behind the screen.
    for (const s of [-1, 1]) flat(o, 'brick', s < 0 ? facade([-3.9, -5], [0, 1]) : facade([3.9, -D], [0, -1]), 0, 5 - D, 4, 11.3, 0, BRICK);
    flat(o, 'brick', facade([3.9, -5], [-1, 0]), 0, 7.8, 4, 11.3, 0, BRICK);
    face(o, 'brick', [[-3.9, 11.3, -D], [3.9, 11.3, -D], [3.9, 11.3, -5], [-3.9, 11.3, -5]], UP, ROOF);
    if (detail === 1) {
      spandrel(o, F, 4.1, 13, a, detail);
      for (const s of [-1, 1]) panel(o, F, s * 5.05, 0.62, 0.8, 13, 0.06, detail);
      flat(o, 'tile', F, -5.6, 5.6, 13.4, H - 0.6, 0.12, rgb('b9a98c'));
    } else {
      // Edge script, two rows of panels, the star field, the blue cartouche.
      for (const s of [-1, 1]) {
        const m = s < 0 ? -w + 0.5 : w - 1.25;
        upright(o, F, m, m + 0.75, 0.5, H - 1.7, 0.05, detail);
        const c = s * 4.62;
        flat(o, 'tile', F, c - 0.75, c + 0.75, 0.4, 14.2, 0.05, FIELD);
        for (const [y, Y] of [[0.6, 2.6], [2.8, 6.8], [7, 11], [11.2, 12.4], [12.6, 14.1]]) panel(o, F, c, 0.68, y, Y, 0.09, detail, { gap: 0.86 });
      }
      spandrel(o, F, 3.85, 12.4, a, detail);
      flat(o, 'tile', F, -3.85, 3.85, 12.5, 14.2, 0.05, FIELD);
      script(o, F, -3.6, 3.6, 12.75, 13.95, 0.1, detail, { ground: NAVY });
      script(o, F, -w + 0.5, w - 0.5, H - 1.6, H - 0.4, 0.06, detail, { ground: PALE, ink: NAVY, step: 0.6 });
      cable(o, F, a, 0.36, 0.2, detail, [WHITE, TEAL, NAVY], 14);
      // In the niche: dado panels, the blue inscription, star ribs over it, the wooden door.
      const B = front(-4.2);
      script(o, B, -3.1, 3.1, 5.4, 6.4, 0.08, detail, { ground: NAVY });
      pierced(o, 'tile', B, -1.45, 1.45, 0, 4.4, back, 0.06, BLUE);
      cable(o, B, door, 0.22, 0.12, detail, [WOOD, OCHRE], 6);
      for (const s of [-1, 1]) {
        panel(o, B, s * 2.33, 0.68, 0.5, 5.1, 0.07, detail, { gap: 0.86 });
        const S = s < 0 ? facade([-3.15, 0], [0, -1]) : facade([3.15, -4.2], [0, 1]);
        for (const u of [1.15, 3]) panel(o, S, u, 0.8, 0.5, 5.1, 0.06, detail, { gap: 0.95 });
        script(o, S, 0.1, 4.1, 5.4, 6.4, 0.08, detail, { ground: NAVY });
      }
      if (detail > 2)
        for (const s of [-1, 1])
          for (const [p, q, P, Q] of [[0.1, 6.6, 2.2, 8.7], [2.2, 8.7, 0.1, 10.2], [1.1, 6.6, 0.1, 8.2], [2.9, 6.6, 0.7, 9.4]]) {
            const n = Math.hypot(P - p, Q - q),
              [e, g] = [((Q - q) / n) * 0.09, ((P - p) / n) * 0.09];
            face(o, 'tile', [B.P(s * (p - e), q + g, 0.06), B.P(s * (p + e), q - g, 0.06), B.P(s * (P + e), Q - g, 0.06), B.P(s * (P - e), Q + g, 0.06)], [0, 0, 1], TEAL);
          }
    }
    for (const s of [-1, 1]) stud(o, 'marble', F, s < 0 ? -w - 0.1 : 3.2, s < 0 ? -3.2 : w + 0.1, -3, 0.45, 0, 0.3, STONE);
    // Marble steps up from the street.
    stairs(o, 'marble', front(0), -2.9, 2.9, -1.8, 0, 0, 3, pick(detail, 2, 3, 6, 9), STONE);
    for (const s of [-1, 1]) block(o, 'marble', s < 0 ? -7 : 2.9, 0, s < 0 ? -2.9 : 7, 2.6, -3, -0.9, STONE);
  }
  if (detail < 1) {
    block(o, 'brick', -18.4, -11.2, -w, -0.6, -3, 5.8, BRICK);
    block(o, 'brick', -4.4, -17.4, 4.4, -D, -3, 7.4, BRICK);
    block(o, 'brick', w, -21, 22, -1.2, -3, 4.2, BRICK, { topColor: PALE });
    return;
  }
  // The passage through to the court, and the gate's lower inner front.
  const p = [0, 0.95, 0, 2.6, 1.05];
  if (detail > 0) {
    const n = pick(detail, 1, 2, 4, 6);
    for (const [q, r] of [[-4.2, -9]]) reveal(o, 'brick', F, arch(...p, n), arch(...p, n), q, r, CREAM);
    face(o, 'marble', [[-0.95, 0, -4.2], [0.95, 0, -4.2], [0.95, 0, -9], [-0.95, 0, -9]], UP, SLAB);
  }
  block(o, 'brick', -4.4, -9, -1.2, -5, -3, 6.2, BRICK, { topColor: ROOF });
  block(o, 'brick', 1.2, -9, 4.4, -5, -3, 6.2, BRICK, { topColor: ROOF });
  if (detail > 0) block(o, 'brick', -1.2, -9, 1.2, -5, 3.7, 6.2, BRICK, { topColor: ROOF });
  const r = placed(o, { z: -13.2, turn: 180 }),
    A = [0, 2.1, 0.05, 3.6, 2.4];
  gate(r, { W: 8.6, H: 8.6, D: 4.2, outer: A, inner: [0, 1.15, 0.05, 2.5, 1.25], deep: 1.6, lining: FIELD }, detail);
  tiled(r, { W: 8.6, H: 8.6, low: 0.1, a: A, top: 7 }, detail);
  // West wing on the street with its dome, east wing, and the long low range with four little domes.
  const wing = (x0, z0, x1, z1, y, tone = PALE) => {
    block(o, 'brick', x0, z0, x1, z1, -3, y, tone, { topColor: PALE });
    if (detail > 2) stud(o, 'brick', facade([x0, z1], [1, 0]), 0, x1 - x0, y - 0.02, y + 0.2, -0.3, 0.12, CREAM, { bottom: true });
  };
  wing(-18.4, -11.2, -w, -0.6, 5.8);
  cupola(o, [-9.8, -6.6], { y: 5.8, r: 2.9, drum: 0.3, H: 2.5, knob: false }, detail);
  wing(w - 0.25, -7.4, 10.4, -1.2, 4.9);
  wing(10.4, -7.4, 17, -2.2, 4.4);
  if (detail > 1) {
    const W = front(-0.6),
      E = front(-1.2);
    for (const u of [-16.2, -13.2, -10.2]) {
      flat(o, 'tile', W, u - 0.62, u + 0.62, 0.2, 2.4, 0.08, WOOD);
      if (detail > 2) stud(o, 'tile', W, u - 0.95, u + 0.95, 2.4, 2.6, 0, 0.16, WOOD, { bottom: true });
    }
    for (const u of [7.4, 9.4]) flat(o, 'tile', E, u - 0.5, u + 0.5, 1.2, 2.8, 0.08, WOOD);
    flat(o, 'tile', E, 6.8, 10.1, 2.8, 3.05, 0.14, CREAM);
    for (const u of [12, 14.6]) grille(o, front(-2.2), u, 1.9, 0.6, 0.8, detail);
  }
  // The terrace wall along the street and the range behind it.
  block(o, 'brick', w, -1.2, 27, 0.6, -3.4, 0.5, OLD, { topSlot: 'marble', topColor: PAVE });
  if (detail > 1) flat(o, 'marble', front(0.6), w, 27, -3, -1.4, 0.06, STONE);
  const e = placed(out, { x: 17.6, z: 82.6, turn: 14.3 });
  block(e, 'brick', -7.8, -8.2, 7.6, 10, -3, 3.9, BRICK, { topColor: CREAM });
  if (detail > 1) {
    const S = facade([-7.8, -8.2], [0, 1]);
    for (const u of [3.2, 5.6, 9, 11.4]) grille(e, S, u, 0.9, 1.2, 1.9, detail, { head: 0.62 });
    stud(e, 'brick', S, 0, 18.2, 3.88, 4.15, -0.35, 0.14, CREAM, { bottom: true });
    stud(e, 'brick', facade([7.6, -8.2], [-1, 0]), 0, 15.4, 3.88, 4.15, -0.35, 0.14, CREAM, { bottom: true });
  }
  if (detail > 0) for (const [x, z] of [[-3.6, -5.4], [4.6, -5.4], [4.6, -0.8], [4.6, 3.8]]) cupola(e, [x, z], { y: 3.9, r: 1.5, drum: 0.35, H: 1.45, knob: false, sides: pick(detail, 6, 8, 10, 14) }, detail);
  // The open porch west of the court: two white walls, carved wooden posts, a green ceiling.
  const v = placed(out, { x: 0.1, z: 90, turn: 11.2 });
  block(v, 'brick', -3, -4.9, -2.5, 4.9, -3, 5.2, BRICK);
  block(v, 'brick', -2.5, 4.4, 2.8, 4.9, -3, 5.2, BRICK);
  block(v, 'brick', -2.8, -4.8, 2.8, 4.75, -3, 0.75, PALE, { topSlot: 'marble', topColor: PAVE });
  if (detail > 0) {
    block(v, 'tile', -3.3, -5.2, 3.1, 5.1, 4.55, 5.35, WOOD, { bottom: true, topColor: ROOF });
    for (const z of [-4.6, -1.5, 1.6]) lathe(v, 'tile', [2.6, z], detail < 2 ? [[0.75, 0.2, 0.2], [4.6, 0.16, 0.16]] : [[0.75, 0.3, 0.3], [1, 0.18, 0.18], [1.6, 0.27, 0.27], [2.1, 0.17, 0.17], [4.6, 0.15, 0.15]], pick(detail, 4, 4, 6, 8), WOOD, { capTop: false });
    lathe(v, 'tile', [-1.8, -4.6], [[0.75, 0.24, 0.24], [4.6, 0.15, 0.15]], pick(detail, 4, 4, 6, 8), WOOD, { capTop: false });
  }
  if (detail > 1) {
    flat(v, 'tile', facade([-2.5, 4.4], [0, -1]), 0, 9.3, 0.75, 4.55, 0.05, CREAM);
    flat(v, 'tile', facade([2.8, 4.4], [-1, 0]), 0, 5.3, 0.75, 4.55, 0.05, CREAM);
    face(v, 'tile', [[-3, 4.5, -4.9], [2.8, 4.5, -4.9], [2.8, 4.5, 4.4], [-3, 4.5, 4.4]], DOWN, JADE);
    if (detail > 2) for (const i of range(9)) block(v, 'tile', -3.2, -4.9 + i * 1.08, 3, -4.68 + i * 1.08, 4.32, 4.52, OCHRE, { bottom: true });
  }
}

/** The mausoleum with two turquoise domes beside the stairs. Local frame: front +Z looks east on the stairs, +x north. */
function twoDomes(out, detail) {
  const o = placed(out, { x: -6.7, z: 69.55, turn: 109 });
  block(o, 'brick', -8, -13.6, 1.3, 0, -3, 11.6, BRICK, { topColor: ROOF });
  block(o, 'brick', 1.3, -13.2, 8, -3.6, -3, 10.2, BRICK, { topColor: ROOF });
  const big = [-3.45, -8.3],
    small = [4.9, -8.5];
  if (detail > 0) {
    block(o, 'brick', big[0] - 4.4, big[1] - 4.4, big[0] + 4.4, big[1] + 4.4, 11.3, 13.4, BRICK, { topColor: ROOF });
    lathe(o, 'brick', big, [[13.2, 4.25, 4.25], [15.1, 4.25, 4.25]], 8, BRICK, { capColor: ROOF });
    block(o, 'brick', small[0] - 2.8, small[1] - 2.8, small[0] + 2.8, small[1] + 2.8, 9.9, 10.8, BRICK, { topColor: ROOF });
  }
  cupola(o, big, { y: detail ? 15.1 : 11.6, r: 3.95, drum: detail ? 4.1 : 7.6, H: 4.5, kind: 'glazed' }, detail);
  cupola(o, small, { y: detail ? 10.8 : 10.2, r: 2.5, drum: detail ? 3.9 : 4.5, H: 2.9, kind: 'glazed' }, detail);
  // East bay with its tall blind arch, lattice window and door.
  stud(o, 'brick', front(0), -6.6, -0.5, -3, 13, -0.01, 0.9, BRICK);
  if (detail > 0) face(o, 'brick', [[-6.6, 11.6, 0], [-0.5, 11.6, 0], [-0.5, 13, 0], [-6.6, 13, 0]], [0, 0, -1], BRICK);
  const F = front(0.9);
  if (detail > 0) pane(o, 'brick', F, arch(-3.55, 1.6, 2.2, 9.3, 1.9, pick(detail, 1, 2, 4, 7)), 0.1, detail < 2 ? SHADE : OLD);
  if (detail > 1) {
    for (const s of [-1, 1]) {
      stud(o, 'brick', F, -3.55 + (s < 0 ? -2.25 : 2.0), -3.55 + (s < 0 ? -2.0 : 2.25), 2, 12.1, 0, 0.14, PALE);
      for (const [y, Y] of [[2.4, 5.8], [6.2, 10.6], [11.2, 12.1]]) flat(o, 'brick', F, -3.55 + s * 2.62 - 0.22, -3.55 + s * 2.62 + 0.22, y, Y, 0.07, SHADE);
    }
    stud(o, 'brick', F, -5.55, -1.55, 11.8, 12.1, 0, 0.14, PALE, { bottom: true });
    grille(o, F, -3.55, 6.1, 1.15, 2.7, detail, { head: 0.8 });
    flat(o, 'tile', F, -4.15, -2.95, 2.2, 4.6, 0.16, WOOD);
    for (const u of [0.5, -7.35]) for (const y of [4.6, 8.1]) grille(o, front(0), u, y, 0.8, 1.7, detail, { head: 0.55 });
    grille(o, front(-3.6), 5.6, 7.6, 0.9, 1.7, detail, { head: 0.6 });
    for (const [G, L] of [[facade([-8, -13.6], [0, 1]), 13.6], [facade([1.3, -13.6], [-1, 0]), 9.3]]) stud(o, 'brick', G, 0, L, 11.58, 11.85, -0.35, 0.1, PALE, { bottom: detail > 2 });
  }
  // What is left of the south portal: a tiled frame on a brick mass.
  const S = placed(o, { x: -8, z: -6.8, turn: -90 }),
    G = front(1.2);
  stud(S, 'brick', G, -5.4, 5.4, -3, 13.9, -1.21, 0, BRICK);
  face(S, 'brick', [[-5.4, 11.6, 0], [5.4, 11.6, 0], [5.4, 13.9, 0], [-5.4, 13.9, 0]], [0, 0, -1], BRICK);
  if (detail > 0) {
    flat(S, 'tile', G, -5.2, 5.2, 11.4, 13.7, 0.12, detail > 1 ? FIELD : GLAZED);
    for (const s of [-1, 1]) flat(S, 'tile', G, s < 0 ? -5.2 : 3.6, s < 0 ? -3.6 : 5.2, 6, 11.4, 0.12, detail > 1 ? FIELD : GLAZED);
  }
  if (detail > 1) {
    band(S, G, [-3.4, 3.4], [11.9, 13], 0.18, { color: MIX, kind: 'stars' }, detail);
    for (const s of [-1, 1]) panel(S, G, s * 4.4, 0.62, 6.4, 11.1, 0.17, detail, { gap: 1.1 });
    if (detail > 2) for (const i of range(17)) gem(S, G, -5 + i * 0.625, 13.4, 0.17, 0.17, i % 2 ? NAVY : TEAL);
  }
}

/** The steps with their parapets and the terraces that hold the hill beside them. */
function ascent(out, detail) {
  // The court between the gate and the stairs.
  const c = placed(out, { x: 3.6, z: 85.5, turn: 20 });
  block(c, 'brick', -4.2, -9.2, 5, 9.4, -3, 0.42, OLD, { topSlot: 'marble', topColor: PAVE });
  const o = placed(out, { x: -9.7, z: 52.9, turn: 23.7 }),
    F = front(0);
  const run = 26.1;
  if (detail < 1) face(out, 'marble', [[3.4, 0.6, 75.6], [-1.8, 0.6, 77.9], [-12.3, 8.2, 54], [-7.1, 8.2, 51.8]], UP, PAVE);
  else {
    // `stairs` climbs toward -z; 42 steps up close.
    const n = pick(detail, 1, 6, 21, 42);
    for (const i of range(n)) {
      const [y, Y] = [0.6 + (7.6 * i) / n, 0.6 + (7.6 * (i + 1)) / n],
        [z, Z] = [run * (1 - i / n), run * (1 - (i + 1) / n)];
      flat(o, 'brick', F, -2.7, 2.7, y - (i ? 0 : 2), Y, z, i % 2 ? PALE : BRICK);
      quad4(o, 'marble', [-2.7, Y, z], [2.7, Y, z], [2.7, Y, Z], [-2.7, Y, Z], i % 2 ? PAVE : rgb('ccb79f'));
    }
    // Parapets in stepped lengths, brick with a coping.
    const k = pick(detail, 1, 2, 5, 8);
    for (const s of [-1, 1])
      for (const i of range(k)) {
        const [z, Z] = [run * (1 - i / k), run * (1 - (i + 1) / k)],
          y = 0.6 + (7.6 * (i + 1)) / k + 0.55;
        block(o, 'brick', s < 0 ? -3.3 : 2.7, Z, s < 0 ? -2.7 : 3.3, z, -3, y, BRICK, { topColor: PALE });
      }
  }
  // Terraces east of the stairs, one above another, and the roof terrace before Tughlu Tekin.
  const t = (x0, z0, x1, z1, y) => block(o, 'brick', x0, z0, x1, z1, -3, y, BRICK, { topSlot: 'marble', topColor: PAVE });
  t(3.3, 0.2, 13.5, 7, 9.1);
  if (detail > 0) {
    t(3.3, 7, 14.5, 12.5, 6.6);
    t(3.3, 12.5, 13, 18, 4.4);
    t(3.3, 18, 11, 23.5, 2.4);
  }
  if (detail > 2) {
    for (const [z, y, x] of [[7, 9.1, 13.5], [12.5, 6.6, 14.5], [18, 4.4, 13]]) for (const u of [5.4, 8.2, x - 0.5]) block(o, 'brick', u - 0.5, z, u + 0.5, z + 0.45, y - 2.8, y + 0.02, OLD);
    block(o, 'brick', 3.3, 6.6, 13.5, 7, 9.1, 9.75, OLD);
  }
  // West of them, the terrace behind the mausoleum.
  block(out, 'brick', -26, 45, -14.4, 61, -1, 8.15, BRICK, { topSlot: 'marble', topColor: PAVE });
  // The middle gate, white inside.
  const g = placed(out, { x: -11.8, y: 8.2, z: 51.9, turn: 4 });
  gate(g, { W: 5.3, H: 5.7, D: 4.4, outer: [0, 1.75, 0.05, 2.7, 1.9], inner: [0, 1.05, 0.05, 1.9, 1.1], deep: 1.5, foot: -9 }, detail);
  if (detail > 1) {
    pierced(g, 'tile', front(0), -2.25, 2.25, 0.05, 5.2, arch(0, 1.75, 0.05, 2.7, 1.9, pick(detail, 2, 2, 5, 8)), 0.07, CREAM);
    for (const s of [-1, 1]) stud(g, 'tile', front(0), s < 0 ? -2.62 : 2.4, s < 0 ? -2.4 : 2.62, -2, 5.75, 0, 0.18, CREAM);
  }
}

/** The open eight-sided mausoleum. */
function octagon(out, detail) {
  const at = [-4.9, 24],
    y = 8.7,
    r = 3.85;
  const n = 8,
    wall = r * Math.cos(Math.PI / n),
    half = r * Math.sin(Math.PI / n);
  if (detail < 1) {
    lathe(out, 'tile', at, [[-1, r, r], [y + 6.6, r, r]], 6, GLAZED, { capTop: false });
    return cupola(out, at, { y: y + 6.6, r: 3.3, drum: 1.9, H: 2.9 }, detail);
  }
  lathe(out, 'brick', at, [[-1, r + 0.25, r + 0.25], [y + 1.4, r + 0.25, r + 0.25]], n, OLD, { capColor: PAVE });
  if (detail < 2) {
    lathe(out, 'tile', at, [[y + 1.4, r, r], [y + 6.6, r, r]], n, GLAZED);
    for (const i of range(n)) pane(out, 'tile', tangent(at, wall, i * 45), arch(0, 0.7, y + 1.45, y + 3.7, 0.85, 1), 0.12, SHADE);
  }
  for (const i of range(detail < 2 ? 0 : n)) {
    const F = tangent(at, wall, i * 45);
    const a = [0, 0.68, y + 1.45, y + 3.7, 0.85],
      hole = arch(...a, pick(detail, 1, 2, 4, 7));
    pierced(out, 'tile', F, -half, half, y + 1.4, y + 6.6, hole, 0, FIELD);
    reveal(out, 'brick', F, hole, hole, 0, -0.85, PALE);
    // The inner face, so the open bays do not show the outside from behind.
    const w = half - 0.36;
    pierced(out, 'brick', F, -w, w, y + 1.4, y + 6.4, hole, -0.85, CREAM, true);
    flat(out, 'tile', F, -0.9, 0.9, y + 4.72, y + 5.55, 0.07, NAVY);
    script(out, F, -0.82, 0.82, y + 4.8, y + 5.45, 0.1, detail);
    pierced(out, 'tile', F, -0.9, 0.9, y + 3.7, y + 4.72, [[-0.68, y + 3.7], ...hole.slice(1, -1), [0.68, y + 3.7]], 0.07, BLUE);
    flat(out, 'tile', F, -half - 0.05, half + 0.05, y + 0.25, y + 1.3, 0.3, FIELD);
    if (detail < 3) continue;
    // Swastika mosaic is simplified to crossed bricks of two blues.
    for (const s of [-1, 1])
      for (const k of range(6)) {
        const [u, v] = [s * 1.19, y + 1.8 + k * 0.78],
          c = (k + (s > 0 ? 1 : 0)) % 2 ? NAVY : TEAL;
        flat(out, 'tile', F, u - 0.17, u + 0.17, v - 0.05, v + 0.05, 0.05, c);
        flat(out, 'tile', F, u - 0.05, u + 0.05, v - 0.24, v + 0.24, 0.08, c);
      }
    for (const k of range(4)) gem(out, F, -1.08 + k * 0.72, y + 0.78, 0.36, 0.34, k % 2 ? NAVY : TEAL, 0.3);
  }
  lathe(out, 'brick', at, [[y + 6.55, r + 0.12, r + 0.12], [y + 6.85, r + 0.12, r + 0.12]], n, PALE, { capColor: ROOF });
  // Drum netted with glazed bars under a plain shell.
  lathe(out, 'tile', at, [[y + 6.7, 3.3, 3.3], [y + 8.6, 3.3, 3.3]], pick(detail, 6, 10, 14, 20), detail > 1 ? FIELD : GLAZED, { capTop: false });
  if (detail > 1) {
    const k = detail > 2 ? 20 : 14,
      p = (i, v, R) => [at[0] + R * Math.cos((i / k) * TAU), v, at[1] + R * Math.sin((i / k) * TAU)];
    for (const s of [-1, 1])
      for (const i of range(k)) {
        const w = 0.09;
        for (const e of [0, 1]) {
          const [y0, y1] = [y + 6.95 + e * 0.8, y + 7.75 + e * 0.8],
            j = i + s * e;
          quad4(out, 'tile', p(j, y0 - w, 3.36), p(j, y0 + w, 3.36), p(j + s, y1 + w, 3.36), p(j + s, y1 - w, 3.36), s > 0 ? NAVY : TEAL);
        }
      }
  }
  cupola(out, at, { y: y + 8.6, r: 3.32, drum: 0, H: 2.75, knob: detail > 1 }, detail);
  if (detail < 2) return;
  const S = placed(out, { x: at[0], y, z: at[1], turn: 90 });
  stairs(S, 'brick', front(wall + 0.2), -0.8, 0.8, 0, 1.4, 0, 1.6, detail > 2 ? 7 : 3, OLD);
}

/** The shrine at the head of the lane: the upper gate, the mosque and tomb of Kusam, Tuman Aka's group. */
function shrine(out, detail) {
  const y = 10.35;
  const g = placed(out, { x: 16.8, y, z: -60.3, turn: -21.1 });
  const A = [0, 1.55, 0.05, 2.9, 1.75];
  gate(g, { W: 7.1, H: 6.4, D: 7, outer: A, inner: [0, 1.05, 0.05, 2, 1.15], deep: 1.4, foot: -11.4, lining: PALE }, detail);
  tiled(g, { W: 5.4, H: 6.4, low: 0.15, a: A, top: 4.95 }, detail);
  // The mosque: a plain brick front with two doors, pilasters and lattice windows.
  const m = placed(out, { x: 22.4, y, z: -48.3, turn: -14.6 });
  block(m, 'brick', -5.2, -18.2, 5.2, 0, -11.4, 6.7, BRICK, { topColor: ROOF });
  if (detail > 1) {
    const F = front(0);
    for (const u of [-5, -1.6, 0.6, 4.6]) stud(m, 'brick', F, u - 0.22, u + 0.22, 0, 6.1, 0, 0.16, PALE);
    stud(m, 'brick', F, -5.2, 5.2, 6.1, 6.95, -0.3, 0.2, PALE, { bottom: true });
    for (const u of [-3.2, 2.6]) {
      flat(m, 'tile', F, u - 0.7, u + 0.7, 0.3, 2.6, 0.08, WOOD);
      stud(m, 'tile', F, u - 0.95, u + 0.95, 2.6, 2.78, 0, 0.14, WOOD, { bottom: true });
      grille(m, F, u, 3.7, 1.2, 1.7, detail);
    }
  }
  cupola(m, [0.9, -6.4], { y: 6.7, r: 3.1, drum: 0.4, H: 2.5, knob: false }, detail);
  if (detail > 0) {
    lathe(m, 'brick', [-4.3, -1.6], [[6.6, 0.75, 0.75], [7, 0.75, 0.75]], pick(detail, 4, 5, 6, 8), CREAM);
    if (detail > 1) for (const i of range(6)) lathe(m, 'tile', [-4.3 + 0.62 * Math.cos((i / 6) * TAU), -1.6 + 0.62 * Math.sin((i / 6) * TAU)], [[7, 0.09, 0.09], [7.9, 0.09, 0.09]], 4, CREAM, { capTop: false });
    else lathe(m, 'tile', [-4.3, -1.6], [[7, 0.5, 0.5], [7.9, 0.5, 0.5]], 4, SHADE, { capTop: false });
    cupola(m, [-4.3, -1.6], { y: 7.9, r: 0.85, drum: 0.3, H: 0.95, sides: pick(detail, 4, 5, 8, 12) }, Math.min(detail, 2));
    if (detail > 1) lathe(m, 'tile', [-4.3, -1.6], [[7.88, 0.3, 0.3], [7.9, 0.86, 0.86]], 8, CREAM, { capTop: false });
  }
  // The tomb and its rooms, standing forward.
  const k = placed(out, { x: 30.6, y, z: -38.2, turn: -14.6 });
  block(k, 'brick', -5.2, -11, 5.2, 0, -11.4, 7.3, BRICK, { topColor: ROOF });
  block(k, 'brick', -5.2, -26.4, 5.2, -11, -11.4, 6.2, BRICK, { topColor: ROOF });
  cupola(k, [0.8, -3.2], { y: 7.3, r: 2.3, drum: 0.2, H: 1.7, knob: false }, detail);
  if (detail > 0) block(k, 'brick', -4.4, -11, 3.6, -5.5, 7, 7.9, BRICK, { topColor: ROOF });
  cupola(k, [-0.6, -9], { y: detail ? 7.9 : 7.3, r: 3.6, drum: 0.7, H: 3.2, knob: false }, detail);
  if (detail > 0) lathe(k, 'brick', [-0.6, -9], [[11.6, 0.4, 0.4], [12.5, 0.4, 0.4], [12.55, 0.55, 0.55], [13, 0, 0]], pick(detail, 4, 4, 6, 8), PALE);
  if (detail > 1) {
    const F = front(0);
    pane(k, 'brick', F, arch(1.2, 1.35, 1.2, 4.2, 1.3, detail > 2 ? 6 : 3), 0.02, OLD);
    grille(k, F, 1.2, 2.5, 0.9, 1.9, detail, { head: 0.6 });
    const E = facade([-5.2, -11], [0, 1]);
    pane(k, 'brick', E, arch(3, 0.8, 0.4, 2, 0.95, detail > 2 ? 5 : 2), 0.06, SHADE);
    grille(k, E, 7, 3.7, 1, 1.4, detail);
    for (const [H, L] of [[F, 10.4], [facade([5.2, 0], [0, -1]), 11], [E, 11]]) stud(k, 'brick', H, H === F ? -5.2 : 0, H === F ? 5.2 : L, 7.28, 7.55, -0.35, 0.1, PALE, { bottom: detail > 2 });
  }
  // Tuman Aka: a long brick range, the turquoise dome on its drum of script, the blue portal on the court behind.
  const t = placed(out, { x: 15.65, y, z: -67.95, turn: 70.8 });
  tomb(t, { w: 21.8, d: 9.2, h: 6.1, off: 0, dome: { x: -3.2, z: -4.9, r: 2.65, drum: 2.2, H: 3.3, kind: 'glazed', step: 0.4 }, screen: { W: 6, H: 8.6, thick: 1, half: 1.4, spring: 4.4, rise: 1.9, low: 0.4, style: 'blue', shift: 6.6 } }, detail);
  tomb(placed(out, { x: 25.2, y, z: -76.4, turn: -106.7 }), { w: 11, d: 7.6, h: 6.4, screen: { W: 6.8, H: 8.4, thick: 0.9, half: 1.75, spring: 4.2, rise: 1.9, low: 0.4, style: 'blue' } }, detail);
  tomb(placed(out, { x: 22.4, y, z: -83.2, turn: -17.9 }), { w: 6.6, d: 6, h: 5.9, dome: { r: 2.2, H: 2, drum: 0.3, step: 0.3 }, screen: { W: 6.2, H: 8, thick: 0.9, half: 1.45, spring: 4, rise: 1.7, low: 0.4, style: 'blue' } }, detail);
}

function build(out, detail) {
  entrance(out, detail);
  twoDomes(out, detail);
  ascent(out, detail);
  octagon(out, detail);
  shrine(out, detail);
  // The lane, then its open eastern court.
  paving(out, [[-60.2, 9.4, 19.8], [-46, 5.8, 27.2], [-38, 2.6, 27], [-18, -1, 26.5], [-8, -4, 25], [4, -9, 12.5], [10.5, -11, 11], [21, -12.4, 9], [38, -14.4, 1], [52.4, -14.6, 1]], 0, detail);
  if (detail > 1) {
    const way = [[-60, 14.6, 18.6], [-46, 11, 14.6], [-30, 6.2, 10], [-18, 2.8, 6.4], [-8, -0.6, 3], [4, -5.6, -1.9], [12.7, -9.6, -5.9], [20.2, -11.2, -9.2], [38, -13.9, -10.2], [47, -13.4, -9.8]];
    for (let i = 0; i + 1 < way.length; i++) {
      const [[a, p, q], [e, u, v]] = [way[i], way[i + 1]],
        [h, H] = [floor(a) + 0.07, floor(e) + 0.07];
      const strip = (c, d, C, D, color) => face(out, 'marble', [[c, h, a], [d, h, a], [D, H, e], [C, H, e]], UP, color);
      strip(p + 0.35, q - 0.35, u + 0.35, v - 0.35, rgb('e2d3c2'));
      strip(p, p + 0.35, u, u + 0.35, rgb('b99a7c'));
      strip(q - 0.35, q, v - 0.35, v, rgb('b99a7c'));
    }
  }
  if (detail > 0) paving(out, [[-83, 17.6, 26], [-67, 17, 25]], 0, detail);
  const S = (W, H, thick, half, spring, rise, style, low = 1.1, deep = 2) => ({ W, H, thick, half, spring, rise, low, style, deep });
  const put = (x, z, turn, o) => tomb(placed(out, { x, y: floor(z), z, turn }), { ...o, foot: -floor(z) - 1 }, detail);
  // West side, from the gate up.
  put(-14, 39.3, 90, { w: 8.7, d: 8.1, h: 5.9, dome: { r: 3.4, H: 4.7, drum: 1.3, step: 1, kind: 'studs', knob: false }, screen: S(7.3, 10.7, 0.8, 1.85, 5.6, 2.2, 'blue'),
    extra: (o, [, , L], d) => { blind(o, L, 4, 1.7, 0.4, 5, d); grille(o, L, 1.4, 3.2, 0.8, 0.8, d); } });
  put(-13.6, 30, 90, { w: 9.3, d: 8.5, h: 5.9, dome: { r: 3.4, H: 4.9, drum: 1.4, step: 1, kind: 'melon', knob: false }, screen: S(7.4, 10.8, 0.8, 1.85, 5.7, 2.2, 'blue') });
  put(-11.7, 22.2, 88, { w: 6.6, d: 6.2, h: 5.9, dome: { r: 2.55, H: 2.4, drum: 0.7, step: 0.3 }, screen: S(6.4, 6.4, 0.8, 1.35, 3.1, 1.55, 'brick', 0.5, 1.2) });
  put(-10.9, 15.1, 82.9, { w: 7.3, d: 6.4, h: 5.9, dome: { r: 2.5, H: 2.5, drum: 1, step: 0.3 }, screen: S(6.4, 8.4, 0.9, 1.35, 5.3, 1.6, 'brick', 1, 1.6) });
  put(-8.65, 5.75, 72.1, { w: 6.8, d: 9, h: 4.6, dome: [{ z: -2.9, r: 1.5, H: 1.3, drum: 0.4, step: 0 }, { z: -7.2, r: 1.5, H: 1.3, drum: 0.4, step: 0 }], screen: S(6.4, 5, 0.6, 1.8, 1.9, 1.6, 'brick', 0.3, 0.9) });
  platform(out, { x: -10.7, z: -2.1, turn: 71.6, w: 6.6, d: 4.6, top: 1.2, stones: 4 }, detail);
  // Ustad Ali Nesefi's side walls: a tile border and a low band of framed brick panels.
  const dado = (o, [R, , L], d) => {
    for (const F of [R, L]) {
      band(o, F, [0.15, 9.2], [1, 1.32], 0.06, { color: TEAL, kind: 'gems' }, d);
      band(o, F, [0.15, 9.2], [2.3, 2.6], 0.06, { color: TEAL, kind: 'gems' }, d);
      for (const i of range(9)) flat(o, 'tile', F, 0.2 + i * 1.12, 0.38 + i * 1.12, 1.32, 2.3, 0.06, SEA);
      flat(o, 'tile', F, F === R ? 0.15 : 8.8, F === R ? 0.55 : 9.2, 2.6, 6.8, 0.06, TEAL);
    }
  };
  const small = (o, [R, , L], d) => {
    for (const F of [R, L]) grille(o, F, F === R ? 6.2 : 2.4, 3.4, 0.8, 1.2, d, { head: 0.55 });
  };
  const pairs = (o, [R, , L], d) => {
    for (const F of [R, L]) for (const y of [2.8, 5.6]) grille(o, F, F === R ? 5.6 : 3.8, y, 0.9, 1.2, d);
  };
  put(-0.2, -11.9, 71.6, { w: 10.3, d: 9.4, h: 7, dome: { r: 3.05, H: 3.5, drum: 2.2, step: 0.5, kind: 'glazed' }, extra: dado, screen: S(7, 10.1, 0.9, 1.35, 5.2, 1.6, 'stars') });
  put(3.35, -30.6, 76.5, { w: 13.3, d: 8.6, h: 8.6, dome: { r: 3.95, H: 4.3, drum: 0.5, step: 0.3 }, extra: small, screen: S(10.3, 12.6, 1.7, 2.05, 6.2, 2.2, 'bands') });
  put(8.45, -50.6, 73.2, { w: 12, d: 9.4, h: 8.2, dome: { r: 4, H: 1.3, drum: 3, step: 0, sides: detail ? 12 : 6 }, extra: pairs, screen: S(10, 11.2, 2.2, 1.9, 6.6, 2.4, 'plain', 0.4, 2) });
  // East side.
  put(-9.4, 43.8, -90, { w: 8.8, d: 8.8, h: 8.1, dome: { r: 2.95, H: 3.3, drum: 0.4, step: 0.2, kind: 'melon', knob: false }, extra: (o, [R], d) => blind(o, R, 4.6, 2.1, 0.6, 6.9, d), screen: S(5.8, 10.5, 0.9, 1.3, 5.8, 1.6, 'blue') });
  put(-11.2, 32.9, -90, { w: 9.2, d: 10.5, h: 7, dome: { r: 3.75, H: 4.5, drum: 3.3, step: 0.7, kind: 'net' }, extra: (o, [R], d) => grille(o, R, 6, 3.2, 0.8, 1.3, d), screen: S(6.4, 11, 1.2, 1.6, 6.2, 2, 'blue') });
  // Low rooms west of Amir Zade; old foundations and graves on the east.
  block(out, 'brick', -30.8, 34.9, -22.8, 43.8, -1, 11.2, BRICK, { topColor: ROOF });
  platform(out, { x: 3, z: 15.6, turn: -13, w: 13, d: 7, top: 1.9, stones: 0 }, detail);
  platform(out, { x: 7.2, z: 9, turn: -13, w: 7.2, d: 7.4, top: 1.1, stones: 6 }, detail);
  platform(out, { x: 9.6, z: -6, turn: -10, w: 7, d: 5, top: 1, stones: 8 }, detail);
  platform(out, { x: 19, z: -24.8, turn: -7, w: 13.6, d: 12, top: 1.1, stones: 10 }, detail);
  platform(out, { x: 17.5, z: -42.4, turn: -14.6, w: 14, d: 3, top: 1.1, stones: 9 }, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['tile', 'marble', 'brick', 'dome'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
