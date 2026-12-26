/**
 * The Registan of Samarkand: three madrasas round a paved square.
 *
 * Ulugh Beg's madrasa (1420) stands on the west, Sher-Dor (1636) on the east on a marble terrace, Tilla-Kari
 * (1660) closes the north on the same terrace. Each is a brick range round an open court behind a great portal
 * (pishtaq); each is drawn in a frame of its own, its front looking +Z, and turned into place.
 *
 * Frame (footprint.json): +X runs about east, turned 11 degrees with the square, +Z south. Plans follow the map;
 * heights come from the published 33 m of Ulugh Beg's minarets and a camera fit on a free photograph of the whole
 * square (reference-observations.json). Glazed brick is drawn as a lattice of navy bars with turquoise crosses,
 * inscriptions as white strokes on blue, the tigers and suns of Sher-Dor's portal as flat facets.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  outwardRing,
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
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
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
  tile: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.45 },
  dome: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.34 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.8 },
};

const TAU = Math.PI * 2;
const BRICK = rgb('dcbc92'),
  PALE = rgb('e8cfa6'),
  FIELD = rgb('e2cba2'),
  OLD = rgb('cba77c'),
  ROOF = rgb('b99f80'),
  GLAZED = rgb('b9b39a'),
  SHADE = rgb('6f5a43'),
  DARK = rgb('2b2320'),
  WOOD = rgb('7d5535');
const BLUE = rgb('4f68a4'),
  NAVY = rgb('42518a'),
  MIX = rgb('8495b4'),
  TEAL = rgb('5fabb0'),
  WHITE = rgb('eceee8'),
  OCHRE = rgb('d79a4e'),
  SUN = rgb('e5c35c');
const AZURE = rgb('46b3bf'),
  AZURE_LIGHT = rgb('6cc9cf'),
  AZURE_DEEP = rgb('2c8797'),
  JADE = rgb('6fae9e'),
  JADE_LIGHT = rgb('92c4b2'),
  JADE_DEEP = rgb('3f7f7c');
const STONE = rgb('dcdad2'),
  PAVE = rgb('c9a68c'),
  PAVE2 = rgb('dccbb8'),
  SLAB = rgb('c8c4b8'),
  LAWN = rgb('7f9a56');

/** A front in the local frame at depth z, u running along x. */
const front = (z) => facade([0, z], [1, 0]);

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
  if (h < 0.5) return;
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
function spandrel(out, F, half, top, [, h, , spring, rise], kind, detail) {
  const steps = pick(detail, 3, 4, 8, 14),
    d = 0.08;
  const ground = kind === 'stars' ? rgb('d9cfae') : NAVY;
  const base = spring + rise * 0.12;
  const over = arch(0, h, base, spring, rise, steps).filter(([, y], i, all) => i === 0 || i === all.length - 1 || y > base + 0.02);
  const cut = pointedArch(h, rise, 40).find(([, y]) => spring + y > base)[0];
  over[0] = [cut, base];
  over[over.length - 1] = [-cut, base];
  pierced(out, 'tile', F, -half, half, base, top, [[cut, base], ...over, [-cut, base]].map((p) => p), d, detail < 2 ? (kind === 'stars' ? GLAZED : MIX) : ground);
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
  if (kind === 'stars') {
    // Ulugh Beg's sky: ten-rayed suns in rows over a net of small stars.
    const p = 2.7;
    for (const j of range(8))
      for (let i = -4; i <= 4; i++) {
        const u = (i + (j % 2) / 2) * p,
          y = top - 0.6 - j * p * 0.62;
        if (inside(u, y - 0.2, 0.8)) rosette(out, F, u, y - 0.2, 0.86, d + 0.04, detail, [NAVY, OCHRE, BLUE], j);
      }
    if (detail > 2)
      for (const j of range(16))
        for (let i = -12; i <= 12; i++) {
          const u = (i + (j % 2) / 2) * p * 0.5,
            y = top - 0.3 - j * 0.837 * 0.5;
          if (j % 4 === 1 && inside(u, y, 0.2)) dot(u, y, 0.2, (i + j) % 3 ? NAVY : TEAL);
        }
    return;
  }
  if (kind === 'suns') {
    for (const s of [-1, 1]) {
      const [u, y] = [s * half * 0.63, top - 2.35];
      rosette(out, F, u, y, 1.15, d + 0.05, detail, [SUN, rgb('b8c25a'), OCHRE]);
    }
    rosette(out, F, 0, top - 0.95, 0.6, d + 0.05, detail, [SUN, rgb('b8c25a'), OCHRE]);
  } else {
    // The tigers of Sher-Dor, each with a white face rising over its back, chasing a white deer.
    for (const s of [-1, 1]) {
      const g = (pts, color, k) => face(out, 'tile', pts.map(([u, y]) => F.P(s * u, y, d + k)), out3(F), color);
      const [x, y] = [half * 0.66, top - 3.1];
      const at = (pts) => pts.map(([u, v]) => [x + u, y + v]);
      g(at([[-1.7, -0.5], [1.5, -0.55], [1.75, 0.35], [1.1, 0.8], [-1.3, 0.75], [-1.9, 0.2]]), OCHRE, 0.05);
      g(at([[-2.65, 0.15], [-1.75, 0.0], [-1.5, 0.85], [-2.0, 1.15], [-2.6, 0.9]]), OCHRE, 0.05);
      g(at([[1.5, 0.1], [2.35, 0.95], [2.15, 1.65], [1.95, 1.0], [1.3, 0.6]]), OCHRE, 0.05);
      for (const [a, b, h] of [[-1.7, -2.4, -1.35], [-1.0, -1.1, -1.4], [0.8, 0.65, -1.45], [1.4, 1.85, -1.3]])
        g(at([[a - 0.22, -0.4], [a + 0.24, -0.4], [b + 0.18, h], [b - 0.2, h]]), OCHRE, 0.05);
      const sun = at([[0.35, 1.35]])[0];
      const o = (r, k, color, n = detail > 2 ? 12 : 6) => face(out, 'tile', ring(sun[0], sun[1], r, r, n).map(([u, v]) => F.P(s * u, v, d + k)), out3(F), color);
      o(1.05, 0.09, SUN);
      o(0.66, 0.13, WHITE);
      const [q, v] = [half * 0.23, top - 1.45];
      const e = (pts) => pts.map(([a, b]) => [q + a, v + b]);
      g(e([[-0.75, -0.2], [0.6, -0.25], [0.75, 0.3], [-0.6, 0.35]]), WHITE, 0.05);
      g(e([[-1.15, 0.25], [-0.6, 0.0], [-0.55, 0.6], [-0.95, 0.75]]), WHITE, 0.05);
      if (detail < 3) continue;
      for (const [a, b] of [[-0.6, -0.95], [0.5, 0.85]]) g(e([[a - 0.1, -0.2], [a + 0.12, -0.2], [b + 0.08, -0.75], [b - 0.08, -0.75]]), WHITE, 0.05);
      for (const a of [-1.1, -0.5, 0.75, 1.25]) g(at([[a - 0.08, -0.5], [a + 0.08, -0.5], [a + 0.18, 0.55], [a + 0.04, 0.55]]), DARK, 0.1);
      dot(s * (sun[0] - 0.22), sun[1] + 0.12, 0.08, DARK, d + 0.17);
      dot(s * (sun[0] + 0.22), sun[1] + 0.12, 0.08, DARK, d + 0.17);
    }
  }
  if (detail > 2)
    for (const j of range(18))
      for (let i = -14; i <= 14; i++) {
        const u = (i + (j % 2) / 2) * 1.05,
          y = top - 0.4 - j * 0.6;
        const busy = kind === 'suns' ? Math.hypot(Math.abs(u) - half * 0.63, y - top + 2.35) < 1.4 || Math.hypot(u, y - top + 0.95) < 0.85 : (Math.abs(Math.abs(u) - half * 0.66) < 2.7 && Math.abs(y - top + 2.5) < 2.2) || (Math.abs(Math.abs(u) - half * 0.23) < 1.3 && y > top - 2.3);
        if (!busy && inside(u, y, 0.15)) dot(u, y, 0.15, [WHITE, TEAL, OCHRE][(i + j + 60) % 3]);
      }
}

/** One arched opening sunk in a wall that `pierced` already left open. */
function niche(out, F, [u, half, low, spring, rise], deep, steps, detail, { door = true, window = true, back = FIELD, side = BRICK } = {}) {
  const hole = arch(u, half, low, spring, rise, steps);
  reveal(out, 'brick', F, hole, hole, 0, -deep, side);
  face(out, 'brick', [F.P(u - half, low, 0), F.P(u + half, low, 0), F.P(u + half, low, -deep), F.P(u - half, low, -deep)], UP, side);
  pane(out, 'brick', F, hole, -deep, detail < 2 ? SHADE : back);
  if (detail < 2) return;
  if (door) flat(out, 'tile', F, u - Math.min(0.62, half * 0.5), u + Math.min(0.62, half * 0.5), low, low + 2.05, -deep + 0.07, DARK);
  if (window) flat(out, 'tile', F, u - Math.min(0.42, half * 0.3), u + Math.min(0.42, half * 0.3), low + 2.7, spring + rise * 0.25, -deep + 0.07, SHADE);
}

/** A wall of arched cells in one or two storeys, blue tile over every arch. */
function arcade(out, F, u0, u1, foot, storeys, n, detail, { top, deep = 1.2, open = false } = {}) {
  const w = (u1 - u0) / n,
    half = w * 0.36;
  if (detail < 1) {
    flat(out, 'brick', F, u0, u1, foot, top, 0, OLD);
    return;
  }
  let y = foot;
  for (const [low, high] of storeys) {
    const rise = half * 1.08,
      spring = high - 0.75 - rise,
      steps = pick(detail, 2, 2, 2, open ? 5 : 3);
    if (detail === 1 || (detail === 2 && !open)) {
      // Seen from afar the cells are dark arches in a blue band.
      flat(out, 'brick', F, u0, u1, y, high, 0, BRICK);
      if (detail > 1) flat(out, 'tile', F, u0, u1, spring, high - 0.3, 0.06, BLUE);
      for (const i of range(n)) {
        const u = u0 + (i + 0.5) * w;
        if (detail === 1) flat(out, 'brick', F, u - half * 0.9, u + half * 0.9, low, spring + rise * 0.5, 0.12, SHADE);
        else pane(out, 'brick', F, arch(u, half, low, spring, rise, 2), 0.12, SHADE);
        if (detail > 1) flat(out, 'tile', F, u - w / 2 - 0.14, u - w / 2 + 0.14, low, high - 0.3, 0.1, PALE);
      }
      y = high;
      continue;
    }
    for (const i of range(n)) {
      const u = u0 + (i + 0.5) * w,
        a = [u, half, low, spring, rise];
      pierced(out, 'brick', F, u - w / 2, u + w / 2, y, high, arch(...a, steps), 0, PALE);
      niche(out, F, a, deep, steps, detail);
      // The blue field over the arch and a studded strip between two bays.
      const over = [[u - half, spring], ...arch(...a, steps).slice(1, -1), [u + half, spring]];
      pierced(out, 'tile', F, u - half - 0.12, u + half + 0.12, spring, high - 0.3, over, 0.06, BLUE);
      flat(out, 'tile', F, u - w / 2 + 0.1, u - w / 2 + 0.32, low, high - 0.3, 0.06, detail > 2 ? TEAL : MIX);
      if (detail < 3) continue;
      for (const s of [-1, 1]) {
        const [c, v] = [u + s * half * 0.72, high - 0.72];
        quad4(out, 'tile', F.P(c, v - 0.2, 0.11), F.P(c + 0.2, v, 0.11), F.P(c, v + 0.2, 0.11), F.P(c - 0.2, v, 0.11), s > 0 ? OCHRE : WHITE);
      }
      if (y === foot) for (const [m, M] of [[u - w / 2, u - half], [u + half, u + w / 2]]) flat(out, 'marble', F, m, M, y, low + 0.95, 0.09, STONE);
    }
    y = high;
  }
  flat(out, 'brick', F, u0, u1, y, top, 0, PALE);
  if (detail > 1) flat(out, 'tile', F, u0, u1, y + 0.12, Math.min(top - 0.2, y + 0.75), 0.06, detail > 2 ? NAVY : MIX);
  if (detail > 2)
    for (const i of range(Math.round((u1 - u0) / 1.6))) {
      const u = u0 + 0.8 + i * 1.6,
        v = (y + 0.12 + Math.min(top - 0.2, y + 0.75)) / 2;
      quad4(out, 'tile', F.P(u, v - 0.2, 0.1), F.P(u + 0.42, v, 0.1), F.P(u, v + 0.2, 0.1), F.P(u - 0.42, v, 0.1), i % 2 ? WHITE : OCHRE);
    }
}

/** An iwan on a court: a tall screen before a deep vaulted niche. `F` is the court wall, u its middle. */
function iwan(out, F, u, half, foot, top, wall, detail, { deep = 5, kind = 'stars', thick = 1.8 } = {}) {
  const h = half * 0.63,
    rise = h * 1.12,
    spring = top - 3.4 - rise;
  const a = [0, h, foot + 0.02, spring, rise];
  const G = { ...F, P: (v, y, d) => F.P(u + v, y, d + 0.5) };
  const steps = pick(detail, 2, 2, 4, 10);
  const hole = arch(...a, steps);
  const P = G.P;
  pierced(out, 'brick', G, -half, half, foot, top, hole, 0, PALE);
  for (const s of [-1, 1]) {
    face(out, 'brick', [P(s * half, foot, 0), P(s * half, foot, -0.5), P(s * half, top, -0.5), P(s * half, top, 0)], [F.along[0] * s, 0, F.along[1] * s], OLD);
    face(out, 'brick', [P(s * half, wall, -0.5), P(s * half, wall, -thick), P(s * half, top, -thick), P(s * half, top, -0.5)], [F.along[0] * s, 0, F.along[1] * s], OLD);
  }
  face(out, 'brick', [P(-half, top, 0), P(half, top, 0), P(half, top, -thick), P(-half, top, -thick)], UP, PALE);
  face(out, 'brick', [P(-half, wall, -thick), P(half, wall, -thick), P(half, top, -thick), P(-half, top, -thick)], out3(F, -1), OLD);
  reveal(out, 'brick', G, hole, hole, 0, -deep, BRICK);
  pane(out, 'brick', G, hole, -deep, detail < 2 ? SHADE : FIELD);
  face(out, 'marble', [P(-h, foot + 0.02, 0), P(h, foot + 0.02, 0), P(h, foot + 0.02, -deep), P(-h, foot + 0.02, -deep)], UP, SLAB);
  // The vault shows on the roof as a low block behind the screen.
  const [k, crown] = [h + 0.7, spring + rise + 0.4];
  stud(out, 'brick', G, -k, k, wall, crown, -deep - 0.3, -thick - 0.02, BRICK);
  face(out, 'brick', [P(-k, wall, -deep - 0.3), P(k, wall, -deep - 0.3), P(k, crown, -deep - 0.3), P(-k, crown, -deep - 0.3)], out3(F, -1), BRICK);
  const field = half - 1.1;
  if (detail === 1) return flat(out, 'tile', G, -field, field, spring + rise + 0.2, top - 0.5, 0.12, MIX);
  pierced(out, 'tile', G, -field, field, spring, top - 1.7, [[-h, spring], ...hole.slice(1, -1), [h, spring]], 0.06, BLUE);
  script(out, G, -field, field, top - 1.6, top - 0.55, 0.06, detail);
  for (const s of [-1, 1]) {
    const m = s < 0 ? -half + 0.15 : half - 0.95;
    upright(out, G, m, m + 0.8, foot + 1.6, top - 0.4, 0.06, detail, { ground: kind === 'suns' ? MIX : BLUE, ink: WHITE });
    rosette(out, G, s * h * 0.78, top - 2.75, 0.62, 0.1, detail, [OCHRE, NAVY, SUN]);
    flat(out, 'marble', G, s < 0 ? -half : h + 0.05, s < 0 ? -h - 0.05 : half, foot, foot + 1.5, 0.12, STONE);
  }
  if (detail > 2) cable(out, G, a, 0.32, 0.14, detail, [WHITE, TEAL], 10);
  const B = { ...G, P: (v, y, d) => G.P(v, y, d - deep) };
  lattice(out, B, [-h * 0.9, h * 0.9], [foot + 1.6, spring + rise * 0.3], detail > 2 ? 2 : 4, detail > 2 ? 0.16 : 0.3, 0.06, { fill: detail > 2 ? TEAL : null });
  flat(out, 'tile', B, -0.8, 0.8, foot, foot + 2.6, 0.14, WOOD);
  flat(out, 'marble', B, -h, h, foot, foot + 1.3, 0.1, STONE);
}

/** A great portal: frame, dado, panels, inscriptions, the field over the arch, and the hall behind it. */
function pishtaq(out, o, detail) {
  const { W, foot, top, depth, half, spring, rise, deep, field, fieldTop, kind, rows, low, u: pu, w: pw, strip } = o;
  const F = front(0);
  const steps = pick(detail, 3, 4, 8, 14);
  const a = [0, half, 0.4, spring, rise],
    hole = arch(...a, steps);
  pierced(out, 'brick', F, -W, W, foot, top, hole, 0, PALE);
  for (const s of [-1, 1]) {
    const S = s < 0 ? facade([-W, -depth], [0, 1]) : facade([W, 0], [0, -1]);
    flat(out, 'brick', S, 0, depth, foot, top, 0, BRICK);
    if (detail === 1) flat(out, 'tile', S, 0.8, depth - 0.6, low + 4, top - 1, 0.1, GLAZED);
    if (detail > 1) {
      const [p, q] = [1, depth - 0.5];
      flat(out, 'tile', S, p - 0.15, q + 0.15, o.wing + 0.6, top - 0.9, 0.05, NAVY);
      flat(out, 'tile', S, p, q, o.wing + 0.75, top - 1.05, 0.09, FIELD);
      lattice(out, S, [p, q], [o.wing + 0.75, top - 1.05], detail > 2 ? 1.5 : 2.6, detail > 2 ? 0.14 : 0.24, 0.13, { fill: detail > 2 ? TEAL : null });
    }
    rope(out, [s * (W - 0.12), -0.12], 0.62, low, top - 0.35, detail);
  }
  face(out, 'brick', [[-W, top, 0], [W, top, 0], [W, top, -depth], [-W, top, -depth]], UP, PALE);
  face(out, 'brick', [[-W, o.behind, -depth], [W, o.behind, -depth], [W, top, -depth], [-W, top, -depth]], [0, 0, -1], BRICK);
  // The hall: side walls and vault, then the back wall.
  reveal(out, 'brick', F, hole, hole, 0, -deep, kind === 'suns' ? OLD : BRICK);
  pane(out, 'brick', F, hole, -deep, detail < 2 ? OLD : FIELD);
  face(out, 'marble', [[-half, 0.4, 0], [half, 0.4, 0], [half, 0.4, -deep], [-half, 0.4, -deep]], UP, STONE);
  const B = front(-deep);
  if (detail === 0) return;
  if (detail === 1) {
    for (const [u, h, y, Y] of [[0, half * 0.3, 0.4, spring * 0.42], [-half * 0.66, half * 0.17, 0.4, spring * 0.24], [half * 0.66, half * 0.17, 0.4, spring * 0.24]]) pane(out, 'tile', B, arch(u, h, y, Y, h * 1.1, 2), 0.15, DARK);
    spandrel(out, F, field, fieldTop, a, kind, detail);
    flat(out, 'tile', F, -W + 1, W - 1, fieldTop + 0.5, top - 0.6, 0.12, kind === 'stars' ? OLD : MIX);
    for (const s of [-1, 1]) {
      panel(out, F, s * pu, pw, rows[0][0], rows.at(-1)[1], 0.06, detail);
      flat(out, 'marble', F, s < 0 ? -W : half, s < 0 ? -half : W, foot, low, 0.14, STONE);
    }
    return;
  }
  for (const s of [-1, 1]) {
    const [p, q] = s < 0 ? [-W - 0.15, -half - 0.1] : [half + 0.1, W + 0.15];
    stud(out, 'marble', F, p, q, foot, low, 0, 0.35, STONE);
    if (detail > 2) {
      stud(out, 'marble', F, p - 0.05, q + 0.05, foot, 1.1, 0.35, 0.6, STONE);
      for (const k of range(3)) flat(out, 'marble', F, p + ((q - p) * (k + 0.1)) / 3, p + ((q - p) * (k + 0.9)) / 3, 1.4, low - 0.35, 0.41, SLAB);
    }
    // The panels, one above another, in a border of small crosses.
    const m = [s * pu - pw - 0.55, s * pu + pw + 0.55];
    flat(out, 'tile', F, m[0], m[1], low + 0.15, top - 0.5, 0.05, FIELD);
    if (detail > 2)
      for (const e of [m[0] + 0.27, m[1] - 0.27])
        for (const k of range(Math.floor((top - low - 1.4) / 1.05))) {
          const y = low + 0.8 + k * 1.05;
          quad4(out, 'tile', F.P(e, y - 0.32, 0.1), F.P(e + 0.16, y, 0.1), F.P(e, y + 0.32, 0.1), F.P(e - 0.16, y, 0.1), k % 2 ? NAVY : TEAL);
        }
    for (const [y, Y] of rows) panel(out, F, s * pu, pw, y, Y, 0.09, detail, { gap: 1.5 });
    // Inscription strip between the panels and the arch.
    const [i, j] = s < 0 ? [-strip[1], -strip[0]] : strip;
    if (kind === 'stars') flat(out, 'tile', F, i, j, low + 0.15, top - 0.5, 0.05, OLD);
    else upright(out, F, i, j, low + 0.15, top - 0.5, 0.06, detail);
  }
  spandrel(out, F, field, fieldTop, a, kind, detail);
  if (kind === 'stars') flat(out, 'tile', F, -field, field, fieldTop + 0.15, top - 0.35, 0.05, PALE);
  else {
    script(out, F, -strip[1], strip[1], top - (kind === 'suns' ? 1.9 : 2.1), top - 0.5, 0.11, detail, { ground: PALE, ink: NAVY, step: 0.62 });
    if (kind === 'tigers') flat(out, 'tile', F, -field, field, fieldTop + 0.1, top - 2.25, 0.06, rgb('dcaa6c'));
  }
  cable(out, F, a, 0.5, 0.22, detail, kind === 'tigers' ? [OCHRE, PALE] : [WHITE, TEAL, NAVY]);
  // Inside the hall.
  const row = (y, Y, items) => {
    for (const [u, h, door] of items) {
      const r = h * 1.05,
        g = arch(u, h, y, Y - r, r, pick(detail, 2, 2, 3, 6));
      pane(out, 'tile', B, arch(u, h + 0.28, y, Y - r, r + 0.32, pick(detail, 2, 2, 3, 6)), 0.08, WHITE);
      pane(out, 'tile', B, g, 0.13, door ? DARK : SHADE);
      if (detail > 2 && !door) {
        flat(out, 'tile', B, u - 0.45, u + 0.45, y, y + 1.9, 0.18, WOOD);
        flat(out, 'tile', B, u - 0.35, u + 0.35, y + 2.3, y + 3.3, 0.18, DARK);
      }
    }
  };
  const c = half * 0.6;
  flat(out, 'tile', B, -half, half, low, spring * 0.62, 0.04, rgb('cdbf9c'));
  if (kind === 'suns') {
    row(0.42, 5.4, [[-c, 1.35, true], [0, 1.5, true], [c, 1.35, true]]);
    row(6.7, 11.4, [[-c, 1.35, false], [0, 1.5, false], [c, 1.35, false]]);
    hood(out, F, a, deep - 0.3, detail > 2 ? 8 : 5, detail > 2 ? 14 : 8, [NAVY, BLUE, rgb('a8865a'), TEAL]);
    // The strip of vault in front of the stalactites is the hall's own.
  } else {
    row(0.42, 10.2, [[0, 2.25, true]]);
    row(0.42, 5.6, [[-c, 1.25, true], [c, 1.25, true]]);
    row(7.2, 11.4, [[-c, 1.25, false], [c, 1.25, false]]);
    for (const s of [-1, 1]) {
      flat(out, 'tile', B, s * c - 1.7, s * c + 1.7, 6.1, 6.8, 0.1, BLUE);
      if (detail > 2) panel(out, B, s * (c / 2 + 0.62), 0.42, 3, 10.4, 0.08, detail);
    }
    script(out, B, -half + 0.15, half - 0.15, 12.2, 13.5, 0.1, detail);
    lattice(out, B, [-half * 0.86, half * 0.86], [14, spring + rise * 0.45], detail > 2 ? 2.3 : 3.6, detail > 2 ? 0.17 : 0.28, 0.08, { fill: detail > 2 ? TEAL : null });
    for (const s of [-1, 1]) {
      const S = s < 0 ? facade([-half, 0], [0, -1]) : facade([half, -deep], [0, 1]);
      lattice(out, S, [0.9, deep - 0.5], [low + 0.6, spring - 0.6], detail > 2 ? 2 : 3.4, detail > 2 ? 0.16 : 0.26, 0.07, { fill: detail > 2 ? TEAL : null });
      flat(out, 'marble', S, 0, deep, 0.4, low, 0.1, STONE);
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

/** A corner minaret: marble foot, an inscription, a shaft netted with glazed bars, blue bands, stalactite crown. */
function minaret(out, at, { foot, top, crown = true, tall = 3.4 }, detail) {
  const n = pick(detail, 4, 6, 8, 18);
  const y0 = tall + 1.9,
    y1 = top - (crown ? 6.6 : 1.6);
  const R = (y) => 2.18 - ((y - tall) * 0.62) / 29;
  const tube = (slot, y, Y, color, up = 0, cap = false) => lathe(out, slot, at, [[y, R(y) + up, R(y) + up], [Y, R(Y) + up, R(Y) + up]], n, color, { capTop: cap });
  if (detail) lathe(out, 'marble', at, [[foot, 2.55, 2.55], [tall, 2.32, 2.32]], detail < 2 ? n : 12, STONE);
  tube('brick', detail ? tall : foot, top - (crown ? 2.2 : 0), detail ? BRICK : rgb('b7ac90'), 0, detail > 0 || !crown);
  if (crown) {
    const y = top - 2.2,
      r = R(y);
    lathe(out, 'tile', at, detail < 2 ? [[y, r, r], [top - 0.5, 2.55, 2.55]] : [[y, r, r], [y + 0.4, r + 0.12, r + 0.12]], n, detail < 2 ? OLD : NAVY, { capTop: false });
    lathe(out, 'brick', at, detail < 2 ? [[top - 0.5, 2.55, 2.55], [top, 0, 0]] : [[top - 0.5, 2.6, 2.6], [top - 0.05, 2.6, 2.6], [top, 0, 0]], n, PALE);
    if (detail > 1)
      for (const k of range(3)) {
        // Three tiers of prisms, each stepping farther out.
        const m = detail > 2 ? 20 : 8,
          a = y + 0.4 + k * 0.43,
          b = a + 0.43,
          p = r + 0.12 + k * 0.28,
          q = p + 0.28;
        for (const i of range(m)) {
          const e = (v, t) => (v % 2 ? 0.9 : 1.02) * t,
            pt = (v, t, h) => [at[0] + e(v + k, t) * Math.cos((v / m) * TAU), h, at[1] + e(v + k, t) * Math.sin((v / m) * TAU)];
          quad4(out, 'tile', pt(i, p, a), pt(i, q, b), pt(i + 1, q, b), pt(i + 1, p, a), [[OLD, NAVY], [PALE, TEAL], [OCHRE, NAVY]][k][i % 2]);
        }
      }
    if (detail > 1) lathe(out, 'tile', at, [[top - 0.52, 2.0, 2.0], [top - 0.5, 2.6, 2.6]], n, SHADE, { capTop: false });
  }
  if (detail < 1) return;
  if (detail === 1) {
    tube('tile', y0, y1, GLAZED, 0.1);
    if (crown) tube('tile', top - 3.4, top - 2.4, BLUE, 0.1);
    return;
  }
  const wall = (i) => {
    const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU];
    return (t, y, up) => {
      const r = R(y) + up;
      return [at[0] + r * (Math.cos(a) * (1 - t) + Math.cos(b) * t), y, at[1] + r * (Math.sin(a) * (1 - t) + Math.sin(b) * t)];
    };
  };
  const patch = (i, [t0, A], [t1, B], w, up, color) => {
    const P = wall(((i % n) + n) % n);
    quad4(out, 'tile', P(t0, A - w, up), P(t0, A + w, up), P(t1, B + w, up), P(t1, B - w, up), color);
  };
  // Kufic letters near the foot and under the crown, then rings of blue.
  tube('tile', tall + 0.2, y0 - 0.25, PALE, 0.05);
  const letters = (y, Y, color) => {
    for (const i of range(n)) {
      const P = wall(i),
        h = Y - y,
        put = (a, b, c, d) => quad4(out, 'tile', P(a, y + h * c, 0.09), P(a, y + h * d, 0.09), P(b, y + h * d, 0.09), P(b, y + h * c, 0.09), color);
      put(0.15, 0.35, 0.1, [0.92, 0.6, 0.92, 0.75][i % 4]);
      put(0.35, 1, 0.1, 0.24);
      if (i % 3) put(0.6, 0.78, 0.1, [0.92, 0.5][i % 2]);
    }
  };
  if (detail > 2) letters(tall + 0.3, y0 - 0.35, NAVY);
  tube('tile', y0 - 0.25, y0, NAVY, 0.06);
  if (crown) {
    if (detail > 2) letters(y1 + 0.3, y1 + 2.5, TEAL);
    tube('tile', y1 - 0.1, y1 + 0.15, NAVY, 0.06);
    tube('tile', y1 + 2.7, y1 + 2.95, NAVY, 0.06);
    tube('tile', y1 + 3.1, top - 2.3, BLUE, 0.05);
    if (detail > 2) for (const i of range(n)) quad4(out, 'tile', wall(i)(0.3, y1 + 3.3, 0.1), wall(i)(0.3, y1 + 4, 0.1), wall(i)(0.55, y1 + 4, 0.1), wall(i)(0.55, y1 + 3.3, 0.1), WHITE);
  }
  // The net: bars climbing both ways, corner to corner of the facets, with a cross in every mesh.
  const starts = detail > 2 ? 5 : 2,
    turn = detail > 2 ? 15 : 14,
    w = detail > 2 ? 0.13 : 0.2,
    dy = turn / n;
  for (const s of [1, -1])
    for (const h of range(starts))
      for (let k = -n * 2; k < n * 3; k++) {
        const A = y0 + 0.2 + k * dy,
          B = A + dy;
        if (A < y0 + 0.15 || B > y1 - 0.15) continue;
        const i = s * k + Math.round((h * n) / starts);
        if (s > 0) patch(i, [0, A], [1, B], w, 0.05, NAVY);
        else patch(i - 1, [0, B], [1, A], w, 0.08, NAVY);
      }
  if (detail < 3) return;
  const step = turn / starts / 2;
  for (const j of range(Math.floor((y1 - y0 - 1.4) / step)))
    for (const h of range(starts * 2)) {
      if ((h + j) % 2) continue;
      const y = y0 + 0.2 + (j + 1) * step,
        i = Math.round((h * n) / (starts * 2));
      const P = wall(i % n);
      for (const s of [1, -1]) {
        const pts = [P(0.5 - 0.42 * s, y - 0.42, 0.1), P(0.5 - 0.42 * s, y - 0.14, 0.1), P(0.5 + 0.42 * s, y + 0.42, 0.1), P(0.5 + 0.42 * s, y + 0.14, 0.1)];
        quad4(out, 'tile', ...(s > 0 ? pts : pts.reverse()), h % 4 === j % 4 ? AZURE_DEEP : TEAL);
      }
    }
}

/** A ring of ranges round an open court: outer walls with their glazed net, roof, parapet. */
function ranges(out, { x0, x1, z0, z1, court: [a, b, c, d], foot, top, plain = [] }, detail) {
  const roof = top - 0.5;
  const sides = {
    left: [facade([x0, z0], [0, 1]), z1 - z0],
    right: [facade([x1, z1], [0, -1]), z1 - z0],
    back: [facade([x1, z0], [-1, 0]), x1 - x0],
    front: [facade([x0, z1], [1, 0]), x1 - x0],
  };
  for (const [name, [F, L]] of Object.entries(sides)) {
    flat(out, 'brick', F, 0, L, foot, top, 0, BRICK);
    if (name === 'front' || plain.includes(name) || detail < 1) continue;
    const [p, q, y] = [3, L - 3, 2.2];
    flat(out, 'marble', F, 0, L, foot, 1.4, detail > 1 ? 0.08 : 0.12, STONE);
    if (detail === 1) {
      flat(out, 'tile', F, p, q, y, top - 1, 0.12, GLAZED);
      continue;
    }
    for (const [m, M, u, v] of [[p, q, y - 0.3, y], [p, q, top - 1.15, top - 0.85], [p - 0.3, p, y - 0.3, top - 0.85], [q, q + 0.3, y - 0.3, top - 0.85]]) flat(out, 'tile', F, m, M, u, v, 0.05, NAVY);
    lattice(out, F, [p, q], [y, top - 1.15], detail > 2 ? 2.9 : 6, detail > 2 ? 0.19 : 0.36, 0.05, { fill: TEAL });
    if (detail < 3) continue;
    // Lattice windows in tan frames.
    const n = Math.floor((q - p) / 12);
    for (const i of range(n)) {
      const u = p + ((q - p) * (i + 0.5)) / n;
      flat(out, 'tile', F, u - 0.95, u + 0.95, 4.2, 7.8, 0.12, PALE);
      flat(out, 'tile', F, u - 0.7, u + 0.7, 6.6, 7.55, 0.17, BLUE);
      pane(out, 'tile', F, arch(u, 0.6, 4.45, 6.3, 0.7, 3), 0.21, SHADE);
      for (const t of [-0.3, 0, 0.3]) flat(out, 'tile', F, u + t - 0.04, u + t + 0.04, 4.5, 6.4, 0.26, PALE);
      for (const v of [4.95, 5.45, 5.95]) flat(out, 'tile', F, u - 0.58, u + 0.58, v - 0.04, v + 0.04, 0.27, PALE);
    }
  }
  for (const [p, q, r, s] of [[x0, z0, x1, c], [x0, d, x1, z1], [x0, c, a, d], [b, c, x1, d]])
    if (r - p > 0.1 && s - q > 0.1) quad4(out, 'brick', [p, roof, s], [r, roof, s], [r, roof, q], [p, roof, q], ROOF);
  // The parapet's inner faces.
  if (detail > 0)
    for (const [F, L] of Object.values(sides)) {
      const e = -0.6;
      face(out, 'brick', [F.P(0, top, 0), F.P(L, top, 0), F.P(L, top, e), F.P(0, top, e)], UP, PALE);
      face(out, 'brick', [F.P(-e, roof, e), F.P(L + e, roof, e), F.P(L + e, top, e), F.P(-e, top, e)], out3(F, -1), OLD);
    }
}

/** The court: floor, four arcaded walls with an iwan in each, lawns. */
function court(out, { a, b, c, d, floor, top, storeys, bays, iwans, iwanTop, kind, lawns }, detail) {
  quad4(out, 'marble', [a, floor, d], [b, floor, d], [b, floor, c], [a, floor, c], SLAB);
  const sides = {
    back: [front(c), a, b],
    front: [facade([0, d], [-1, 0]), -b, -a],
    left: [facade([a, 0], [0, -1]), -d, -c],
    right: [facade([b, 0], [0, 1]), c, d],
  };
  for (const [name, [F, u0, u1]] of Object.entries(sides)) {
    if (detail < 1) {
      flat(out, 'brick', F, u0, u1, floor, top - 0.5, 0, OLD);
      continue;
    }
    const it = iwans[name];
    if (!it) {
      arcade(out, F, u0, u1, floor, storeys, Math.round((u1 - u0) / ((u1 - u0) / bays / 2 - 2)), detail, { top });
      continue;
    }
    const [u, half] = it;
    arcade(out, F, u0, u - half, floor, storeys, bays, detail, { top });
    arcade(out, F, u + half, u1, floor, storeys, bays, detail, { top });
    iwan(out, F, u, half, floor, it[2] ?? iwanTop, top - 0.5, detail, { kind, deep: it[3] ?? 5, thick: 2 });
  }
  if (!lawns || detail < 1) return;
  const [mx, mz] = [(a + b) / 2, (c + d) / 2];
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const [p, q] = [mx + s * lawns[0], mz + t * lawns[1]];
      block(out, 'marble', p - lawns[2] - 0.25, q - lawns[2] - 0.25, p + lawns[2] + 0.25, q + lawns[2] + 0.25, floor - 0.2, floor + 0.15, STONE);
      quad4(out, 'marble', [p - lawns[2], floor + 0.22, q + lawns[2]], [p + lawns[2], floor + 0.22, q + lawns[2]], [p + lawns[2], floor + 0.22, q - lawns[2]], [p - lawns[2], floor + 0.22, q - lawns[2]], LAWN);
    }
}

/** The wing between a portal and its minaret: two rows of panels, a door and a window in the middle one. */
function wing(out, z, x0, x1, { foot, top, low }, detail) {
  const F = front(z);
  if (detail < 1) return;
  if (detail === 1) {
    flat(out, 'tile', F, x0 + 0.4, x1 - 0.4, low + 0.6, top - 1, 0.12, GLAZED);
    flat(out, 'marble', F, x0, x1, foot, low, 0.14, STONE);
    return;
  }
  stud(out, 'marble', F, x0, x1, foot, low, 0, 0.25, STONE, { ends: false });
  const w = (x1 - x0) / 3,
    m = low + (top - low) * 0.52;
  flat(out, 'tile', F, x0, x1, low + 0.2, top - 0.35, 0.05, FIELD);
  for (const i of range(3)) {
    const u = x0 + (i + 0.5) * w;
    panel(out, F, u, w * 0.42, m + 0.3, top - 0.75, 0.09, detail, { gap: 1.3 });
    if (i !== 1) {
      panel(out, F, u, w * 0.42, low + 0.55, m - 0.25, 0.09, detail, { gap: 1.3 });
      continue;
    }
    flat(out, 'tile', F, u - w * 0.4, u + w * 0.4, low - 0.2, m - 0.25, 0.09, BLUE);
    pane(out, 'tile', F, arch(u, w * 0.3, low - 0.2, m - 1.9, w * 0.32, pick(detail, 2, 2, 3, 5)), 0.14, SHADE);
    flat(out, 'tile', F, u - w * 0.22, u + w * 0.22, 0.4, 2.5, 0.3, WOOD);
  }
  if (detail > 2)
    for (const [k, y] of [m, top - 0.55].entries())
      for (const i of range(Math.floor((x1 - x0) / 0.8))) {
        const u = x0 + 0.5 + i * 0.8;
        quad4(out, 'tile', F.P(u, y - 0.12, 0.1), F.P(u + 0.26, y, 0.1), F.P(u, y + 0.12, 0.1), F.P(u - 0.26, y, 0.1), (i + k) % 2 ? NAVY : TEAL);
      }
}

/** A dome of rounded ribs on a tall drum, stalactites under the ribs (Sher-Dor's two). */
function melon(out, at, y0, detail) {
  const ribs = pick(detail, 8, 12, 20, 32),
    r = 4.5;
  const n = pick(detail, 6, 10, 20, 32);
  const lift = y0 + 5.9;
  lathe(out, 'brick', at, [[y0 - 0.6, r, r], [lift, r, r]], n, detail ? BRICK : GLAZED, { capTop: false });
  const line = [[0, 4.75], [0.7, 5.0], [1.6, 5.08], [2.6, 4.95], [3.6, 4.55], [4.5, 3.85], [5.2, 2.95], [5.8, 1.95], [6.3, 0.95], [6.6, 0.2]];
  const rows = pick(detail, [0, 4, 8], [0, 2, 5, 7, 9], [0, 1, 3, 5, 7, 9], range(10)).map((i) => line[i]);
  const put = (a, R, y) => [at[0] + R * Math.cos(a), y, at[1] + R * Math.sin(a)];
  const bead = detail > 2 ? [[0, 0], [0.3, 0.88], [0.7, 0.88]] : detail > 1 ? [[0, 0], [0.5, 1]] : [[0, 1]];
  for (let j = 0; j + 1 < rows.length; j++)
    for (const i of range(ribs))
      for (const [b, p] of bead.entries()) {
        const q = bead[b + 1] ?? [1, bead[0][1]];
        const P = ([h, R], [t, up]) => put(((i + t) / ribs) * TAU, R * (0.91 + 0.09 * up), lift + h);
        const color = detail < 2 ? (i % 2 ? JADE : JADE_DEEP) : detail === 2 ? (b ? JADE_LIGHT : JADE) : b === 1 ? ((i + j) % 2 ? JADE_LIGHT : JADE) : b ? JADE : JADE_DEEP;
        quad4(out, 'dome', P(rows[j], p), P(rows[j + 1], p), P(rows[j + 1], q), P(rows[j], q), color);
      }
  if (detail === 1) lathe(out, 'dome', at, [[lift - 0.5, r, r], [lift, 4.75, 4.75]], n, JADE_DEEP, { capTop: false });
  else if (detail > 1) {
    lathe(out, 'tile', at, [[lift - 1.1, r, r], [lift - 0.5, 4.35, 4.35], [lift, 4.6, 4.6]], n, NAVY, { capTop: false });
    lathe(out, 'tile', at, [[lift - 2.1, r + 0.06, r + 0.06], [lift - 1.15, r + 0.06, r + 0.06]], n, BLUE, { capTop: false });
  }
  lathe(out, 'dome', at, detail < 2 ? [[lift + 6.5, 0.35, 0.35], [lift + 8, 0, 0]] : [[lift + 6.5, 0.3, 0.3], [lift + 7, 0.2, 0.2], [lift + 7.35, 0.42, 0.42], [lift + 7.7, 0.3, 0.3], [lift + 8.2, 0, 0]], pick(detail, 3, 4, 6, 8), JADE_DEEP);
  if (detail < 3) return;
  for (const i of range(ribs)) {
    // A stalactite under each rib, a letter on the drum below it.
    const a = ((i + 0.5) / ribs) * TAU;
    const F = facade(put(a, 1, 0).map((v, k) => (k === 1 ? v : at[k ? 1 : 0] + (v - at[k ? 1 : 0]) * r)).filter((_, k) => k !== 1), [Math.sin(a), -Math.cos(a)]);
    const p = [F.P(-0.36, lift + 0.05, 0.55), F.P(0.36, lift + 0.05, 0.55), F.P(0, lift - 1.0, 0.1), F.P(-0.36, lift + 0.05, 0), F.P(0.36, lift + 0.05, 0)];
    face(out, 'tile', [p[0], p[1], p[2]], out3(F), i % 2 ? JADE : WHITE);
    face(out, 'tile', [p[0], p[2], p[3]], [-F.along[0], 0, -F.along[1]], NAVY);
    face(out, 'tile', [p[1], p[2], p[4]], [F.along[0], 0, F.along[1]], NAVY);
    flat(out, 'tile', F, -0.08, 0.08, lift - 2, lift - 1.35 - (i % 3) * 0.12, 0.1, WHITE);
    flat(out, 'tile', F, -0.3, -0.14, y0 + 0.5, y0 + [3.4, 2.4, 3.4, 1.8][i % 4], 0.07, NAVY);
    flat(out, 'tile', F, -0.3, 0.44, y0 + 0.5, y0 + 0.74, 0.07, NAVY);
    if (i % 2) flat(out, 'tile', F, 0.1, 0.26, y0 + 0.5, y0 + [2.8, 3.4][(i >> 1) % 2], 0.07, TEAL);
  }
}

/** The west madrasa, by Ulugh Beg: the severe portal of stars and four minarets. */
function ulughBeg(out, detail) {
  const foot = -1.2,
    low = 3.3;
  pishtaq(
    out,
    { W: 14.7, foot, top: 31.5, depth: 9.4, half: 7.6, spring: 17.4, rise: 8.7, deep: 7.4, field: 8.1, fieldTop: 29.9, kind: 'stars', rows: [[4.4, 12.4], [13.8, 21.4], [22.8, 30.2]], low, u: 11.1, w: 1.5, strip: [8.25, 8.95], behind: 13.5, wing: 14 },
    detail,
  );
  // The front range, a storey higher than the rest.
  for (const s of [-1, 1]) {
    const [p, q] = s < 0 ? [-27.6, -14.7] : [14.7, 27.6];
    block(out, 'brick', p, -14.5, q, -2.5, foot, 13.6, BRICK, { topColor: ROOF });
    wing(out, -2.5, s < 0 ? -25.6 : 14.75, s < 0 ? -14.75 : 25.6, { foot, top: 13.6, low: 3 }, detail);
    const at = [s < 0 ? -21.3 : 21.4, -9];
    const n = pick(detail, 5, 8, 12, 24);
    if (detail) lathe(out, 'brick', at, [[13, 5.1, 5.1], [14.5, 5.1, 5.1]], 8, BRICK, { rotation: Math.PI / 8 });
    lathe(out, 'brick', at, detail < 2 ? [[13.5, 4.6, 4.6], [16.3, 3.5, 3.5], [17.7, 0, 0]] : [[14.4, 4.6, 4.6], [15.3, 4.3, 4.3], [16.2, 3.6, 3.6], [17, 2.5, 2.5], [17.5, 1.3, 1.3], [17.75, 0, 0]], n, OLD);
    if (detail > 1) lathe(out, 'brick', at, [[17.6, 0.2, 0.2], [18.3, 0, 0]], 5, PALE);
    if (detail > 1) {
      const S = s < 0 ? facade([p, -14.5], [0, 1]) : facade([q, -2.5], [0, -1]);
      const [m, M] = s < 0 ? [0.6, 9.4] : [2.6, 11.4];
      flat(out, 'marble', S, 0, 12, foot, 1.4, 0.08, STONE);
      flat(out, 'tile', S, m, M, 2, 12.7, 0.05, FIELD);
      lattice(out, S, [m, M], [2, 12.7], detail > 2 ? 3 : 5.2, detail > 2 ? 0.2 : 0.34, 0.09);
    } else if (detail) flat(out, 'tile', s < 0 ? facade([p, -14.5], [0, 1]) : facade([q, -2.5], [0, -1]), 1, 11, 2, 12.7, 0.12, GLAZED);
  }
  // Behind the portal: a stepped block of plain brick with blind arches, over the court.
  block(out, 'brick', -14.75, -14.6, 14.75, -9.3, 5, 13.6, BRICK, { topColor: ROOF });
  block(out, 'brick', -10.4, -15.5, 10.4, -9.3, 11, 28.6, BRICK, { topColor: ROOF });
  block(out, 'brick', -3.6, -15.8, 3.6, -9.3, 28, 30.6, BRICK, { topColor: ROOF });
  if (detail) {
    const B = facade([0, -15.5], [-1, 0]);
    for (const [u, h, y, Y] of [[0, 2.7, 17.5, 25], [-6.8, 2.1, 17.5, 23], [6.8, 2.1, 17.5, 23]]) {
      pane(out, 'brick', B, arch(u, h, y, Y, h * 1.1, pick(detail, 2, 2, 3, 6)), 0.12, detail > 1 ? PALE : OLD);
      if (detail > 1) for (const v of u ? [u + Math.sign(u) * 2.85] : [-3.72, 3.72]) lattice(out, B, [v - 0.4, v + 0.4], [17.5, 27.5], 0.95, 0.15, 0.06, { fill: null });
    }
  }
  const box = { a: -18.3, b: 18.3, c: -57, d: -24 };
  ranges(out, { x0: -27.6, x1: 27.6, z0: -85.5, z1: -14.4, court: [box.a, box.b, box.c, box.d], foot, top: 12, plain: [] }, detail);
  court(out, { ...box, floor: 0.35, top: 12, storeys: [[0.4, 5.9], [6.6, 11.1]], bays: 3, iwans: { back: [0.4, 7.2], front: [-0.4, 7.2], left: [40.5, 7.2], right: [-40.5, 7.2] }, iwanTop: 17, kind: 'stars', lawns: [6.4, 6.4, 3.4] }, detail);
  for (const s of [-1, 1]) {
    minaret(out, [s * 27.7, -3.2], { foot, top: 33 }, detail);
    minaret(out, [s * 27.3, -84.8], { foot, top: 29.4, crown: false }, detail);
  }
}

/** The east madrasa, Sher-Dor: tigers over the arch, two minarets, two ribbed domes. Y0 is its terrace. */
function sherDor(out, detail) {
  const foot = -2.6;
  pishtaq(
    out,
    { W: 14.75, foot, top: 31.3, depth: 6, half: 7.6, spring: 16.2, rise: 8.8, deep: 5.6, field: 8.1, fieldTop: 27.5, kind: 'tigers', rows: [[3.6, 11.4], [12.2, 19.2], [20, 26.2], [27, 30]], low: 2.8, u: 11.8, w: 1.5, strip: [8.3, 9.5], behind: 13.5, wing: 14 },
    detail,
  );
  block(out, 'brick', -14.75, -12.4, 14.75, -5.9, 5, 14, BRICK, { topColor: ROOF });
  block(out, 'brick', -13.8, -12.4, 13.8, -5.9, 13, 24.5, BRICK, { topColor: ROOF });
  // The open gallery on top of the portal's back.
  block(out, 'brick', -13.8, -12.4, 13.8, -9.6, 24, 29.8, BRICK, { topColor: PALE });
  if (detail) {
    const B = facade([0, -12.4], [-1, 0]);
    for (const i of range(8)) pane(out, 'brick', B, arch((i - 3.5) * 3.35, 1.15, 25.6, 27.6, 1.2, pick(detail, 2, 2, 3, 5)), 0.12, SHADE);
  }
  for (const s of [-1, 1]) {
    const [p, q] = s < 0 ? [-29.2, -14.7] : [14.7, 29.2];
    block(out, 'brick', p, -12.4, q, -3.1, foot, 14, BRICK, { topColor: ROOF });
    wing(out, -3.1, s < 0 ? -26.7 : 14.8, s < 0 ? -14.8 : 26.7, { foot, top: 14, low: 2.6 }, detail);
    melon(out, [s < 0 ? -21.4 : 22.2, -7.8], 14, detail);
    minaret(out, [s * 28.7, -3.1], { foot, top: 30.6, tall: 2.9 }, detail);
    const S = s < 0 ? facade([p, -12.4], [0, 1]) : facade([q, -3.1], [0, -1]);
    const [m, M] = s < 0 ? [0.5, 7] : [2.3, 8.8];
    if (detail > 1) {
      flat(out, 'marble', S, 0, 9.3, foot, 1.4, 0.08, STONE);
      flat(out, 'tile', S, m, M, 2, 13.1, 0.05, FIELD);
      lattice(out, S, [m, M], [2, 13.1], detail > 2 ? 3 : 5.2, detail > 2 ? 0.2 : 0.34, 0.09);
    } else if (detail) flat(out, 'tile', S, m, M, 2, 13.1, 0.12, GLAZED);
    // Round bastions at the back corners.
    const at = [s * 28.4, -70.2],
      n = pick(detail, 6, 8, 12, 16);
    lathe(out, 'brick', at, [[foot, 2.45, 2.45], [13.8, 2.4, 2.4]], n, BRICK, { topColor: ROOF });
    if (detail > 1) for (const y of [1.6, 12.6]) lathe(out, 'tile', at, [[y, 2.52, 2.52], [y + 0.5, 2.52, 2.52]], n, NAVY, { capTop: false });
  }
  const box = { a: -20.4, b: 20.4, c: -61, d: -20 };
  ranges(out, { x0: -29.2, x1: 29.2, z0: -71.2, z1: -12.3, court: [box.a, box.b, box.c, box.d], foot, top: 12.7, plain: [] }, detail);
  court(out, { ...box, floor: 0.35, top: 12.7, storeys: [[0.4, 6.1], [6.9, 11.8]], bays: 4, iwans: { back: [0, 5.4, 14.6], front: [0, 5.4, 14.6], left: [40.4, 6.4], right: [-40.4, 6.4] }, iwanTop: 17, kind: 'suns', lawns: null }, detail);
}

/** The north madrasa and mosque, Tilla-Kari: two storeys of open cells, corner turrets, one great blue dome. */
function tillaKari(out, detail) {
  const foot = -2.6;
  pishtaq(
    out,
    { W: 13.2, foot, top: 25.5, depth: 6.3, half: 6.3, spring: 12.2, rise: 7.6, deep: 5.4, field: 6.9, fieldTop: 22.6, kind: 'suns', rows: [[3.2, 5.6], [6.1, 11.9], [12.4, 14.4], [14.9, 20.3], [20.8, 23]], low: 2.3, u: 10.75, w: 1.15, strip: [7.05, 8.75], behind: 13.2, wing: 13.8 },
    detail,
  );
  block(out, 'brick', -13.25, -10, 13.25, -6.2, 5, 13.3, BRICK, { topColor: ROOF });
  block(out, 'brick', -10.2, -16.8, 10.2, -6.2, 7, 16.5, BRICK, { topColor: ROOF });
  block(out, 'brick', -6.3, -10.2, 6.3, -6.2, 16, 22, BRICK, { topColor: ROOF });
  const n = pick(detail, 5, 8, 12, 24);
  for (const s of [-1, 1]) {
    const [p, q] = s < 0 ? [-35, -13.2] : [13.2, 35];
    // Two storeys of open cells between the portal and the turret.
    const F = front(-0.9);
    arcade(out, F, s < 0 ? -32.7 : 13.2, s < 0 ? -13.2 : 32.7, foot, [[0.42, 6.1], [6.7, 12.7]], 4, detail, { top: 13.8, deep: 1.5, open: true });
    block(out, 'brick', p, -10, q, -2.4, foot, 13.3, BRICK, { topColor: ROOF });
    face(out, 'brick', [[p, 13.8, -0.9], [q, 13.8, -0.9], [q, 13.8, -2.4], [p, 13.8, -2.4]], UP, PALE);
    face(out, 'brick', [[p, 13.3, -2.4], [q, 13.3, -2.4], [q, 13.8, -2.4], [p, 13.8, -2.4]], [0, 0, -1], OLD);
    const S = s < 0 ? facade([p, -10], [0, 1]) : facade([q, -0.9], [0, -1]);
    flat(out, 'brick', S, 0, 9.1, foot, 13.8, 0, BRICK);
    // The turret: netted shaft, lantern, blue cap.
    const at = [s * 34.5, -2.1];
    const tube = (slot, y, Y, r, R, color) => lathe(out, slot, at, [[y, r, r], [Y, R, R]], n, color, { capTop: false });
    if (detail) {
      tube('marble', foot, 1.6, 2.35, 2.3, STONE);
      tube('brick', 1.6, 14.4, 2.2, 1.95, detail === 1 ? GLAZED : BRICK);
      tube('brick', 14.4, 16.4, 1.9, 1.9, PALE);
    } else tube('brick', foot, 16.4, 2.2, 1.95, BRICK);
    lathe(out, 'dome', at, detail < 2 ? [[16.4, 2.05, 2.05], [18.2, 0, 0]] : [[16.2, 1.95, 1.95], [16.45, 2.12, 2.12], [17, 1.95, 1.95], [17.5, 1.5, 1.5], [17.9, 0.8, 0.8], [18.15, 0.12, 0.12], [18.8, 0, 0]], n, AZURE);
    if (detail > 1) {
      for (const [y, Y] of [[2, 2.3], [13.9, 14.3], [15.95, 16.2]]) lathe(out, 'tile', at, [[y, y < 3 ? 2.26 : y < 15 ? 2.02 : 1.98, y < 3 ? 2.26 : y < 15 ? 2.02 : 1.98], [Y, y < 3 ? 2.26 : y < 15 ? 2.02 : 1.98, y < 3 ? 2.26 : y < 15 ? 2.02 : 1.98]], n, NAVY, { capTop: false });
      const m = detail > 2 ? 12 : 6;
      for (const i of range(m)) {
        const T = tangent(at, 2.0, (i * 360) / m);
        if (i % 2 === 0) flat(out, 'tile', tangent(at, 1.93, (i * 360) / m + 15), -0.32, 0.32, 14.7, 15.8, 0.05, DARK);
        if (detail < 3) continue;
        const L = { ...T, P: (u, y, d) => T.P(u, y, d + (13.9 - y) * 0.021) };
        lattice(out, L, [-0.5, 0.5], [2.4, 13.7], 1.06, 0.13, 0.05, { fill: null });
      }
    }
  }
  const box = { a: -20.5, b: 26.6, c: -64, d: -16.8 };
  ranges(out, { x0: -42.4, x1: 35.7, z0: -73.3, z1: -9.9, court: [box.a, box.b, box.c, box.d], foot, top: 8 }, detail);
  court(
    out,
    { ...box, floor: 0.35, top: 8, storeys: [[0.4, 6.9]], bays: 4, iwans: { back: [3, 7.2, 14.6], front: [-3, 7.2, 14.6], left: [40, 8.6, 18.5, 6], right: [-40.4, 7.2, 14.6] }, iwanTop: 14.6, kind: 'suns', lawns: [7, 7, 4.2] },
    detail,
  );
  // The mosque: a square hall, an eight-sided neck, the drum and the plain turquoise dome.
  const at = [-32.7, -40];
  block(out, 'brick', -42.4, -49, -22.4, -31, 6, 13.6, BRICK, { topColor: ROOF });
  lathe(out, 'brick', at, [[13, 7.3, 7.3], [17, 7.3, 7.3]], 8, BRICK, { rotation: Math.PI / 8, topColor: ROOF });
  const k = pick(detail, 8, 16, 24, 48);
  lathe(out, 'brick', at, [[16.5, 6.25, 6.25], [23.1, 6.25, 6.25]], k, detail ? PALE : MIX, { capTop: false });
  const shell = [[23.1, 6.5], [24.2, 6.68], [25.4, 6.7], [26.6, 6.5], [27.8, 6.05], [29, 5.3], [30.1, 4.3], [31, 3.15], [31.8, 1.9], [32.4, 0.8], [32.7, 0.12]];
  lathe(out, 'dome', at, pick(detail, [0, 3, 6, 10], [0, 2, 4, 6, 8, 10], [0, 1, 3, 5, 7, 8, 10], range(11)).map((i) => [shell[i][0], shell[i][1], shell[i][1]]), k, AZURE);
  lathe(out, 'dome', at, detail < 2 ? [[32.4, 0.3, 0.3], [34.4, 0, 0]] : [[32.5, 0.3, 0.3], [32.9, 0.16, 0.16], [33.2, 0.36, 0.36], [33.5, 0.2, 0.2], [34.4, 0, 0]], pick(detail, 3, 4, 6, 8), rgb('d2a94a'));
  if (!detail) return;
  lathe(out, 'tile', at, [[22.3, 6.35, 6.35], [23.1, 6.62, 6.62], [23.25, 6.62, 6.62]], k, detail > 1 ? NAVY : BLUE, { capTop: false });
  if (detail < 2) return;
  lathe(out, 'tile', at, [[20.7, 6.31, 6.31], [22.1, 6.31, 6.31]], k, BLUE, { capTop: false });
  lathe(out, 'tile', at, [[17, 6.31, 6.31], [17.4, 6.31, 6.31]], k, NAVY, { capTop: false });
  for (const i of range(detail > 2 ? 48 : 16)) {
    const T = tangent(at, 6.25, (i * 360) / (detail > 2 ? 48 : 16) + 3.75);
    flat(out, 'tile', T, -0.1, 0.1, 20.9, 21.3 + (i % 3) * 0.28, 0.1, WHITE);
    flat(out, 'tile', T, -0.28, 0.28, 17.7 + (i % 2) * 1.35, 18.6 + (i % 2) * 1.35, 0.07, i % 4 < 2 ? TEAL : NAVY);
  }
}

/** The square: brick paving with pale walks, the marble terrace of two madrasas and its flights of steps. */
function square(out, detail) {
  const y = 0.38;
  // Paving from Ulugh Beg's front to the terrace.
  const [x0, x1, z0, z1] = [-33.5, 26, -45, 42];
  block(out, 'brick', x0, z0, x1, z1, -1, y, STONE, { topColor: PAVE });
  if (detail > 0) {
    const strip = (a, b, c, d) => quad4(out, 'marble', [a, y + 0.06, d], [b, y + 0.06, d], [b, y + 0.06, c], [a, y + 0.06, c], detail > 1 ? STONE : PAVE2);
    strip(x0, x1, z1 - 1.4, z1);
    if (detail > 1) {
      strip(0.9, 2.3, z0 + 6, z1 - 1.4);
      strip(x0 + 5, 0.9, 1, 2.2);
      strip(2.3, x1, 1, 2.2);
      for (const u of [-21, -10, 13.5]) for (const w of [-32, -15, 16, 31]) strip(u - 0.9, u + 0.9, w - 0.9, w + 0.9);
    }
  }
  // The terrace: Tilla-Kari's arm along the north, Sher-Dor's along the east.
  const top = 1.5;
  block(out, 'marble', -41.4, -52.5, 39, -45, -1, top, STONE, { topColor: SLAB });
  block(out, 'marble', 26, -45, 39, -34, -1, top, STONE, { topColor: SLAB });
  block(out, 'marble', 26, -34, 105.8, 32.5, -1, top, STONE, { topColor: SLAB });
  if (detail < 1) return;
  const steps = pick(detail, 1, 2, 5, 7);
  stairs(out, 'marble', facade([1.6 - 7.4, -45], [1, 0]), 0, 14.8, y, top, 0, 2.6, steps, STONE);
  stairs(out, 'marble', facade([26, -1.2 - 8.2], [0, 1]).normal[0] < 0 ? facade([26, -1.2 - 8.2], [0, 1]) : facade([26, -1.2 + 8.2], [0, -1]), 0, 16.4, y, top, 0, 2.6, steps, STONE);
  if (detail < 2) return;
  // The panelled face and coping of the terrace.
  const run = (F, a, b) => {
    stud(out, 'marble', F, a, b, top, top + 0.32, -0.45, 0.08, STONE, { bottom: true });
    if (detail < 3) return;
    const n = Math.round((b - a) / 2.6);
    for (const i of range(n)) flat(out, 'marble', F, a + ((b - a) * (i + 0.12)) / n, a + ((b - a) * (i + 0.88)) / n, 0.55, 1.35, 0.06, SLAB);
  };
  const N = front(-45),
    E = facade([26, 0], [0, 1]);
  run(N, -33.5, -5.8);
  run(N, 9, 26);
  run(E, -45, -9.6);
  run(E, 7, 32.5);
}

function build(out, detail) {
  square(out, detail);
  ulughBeg(placed(out, { x: -29.5, z: 2.35, turn: 90 }), detail);
  sherDor(placed(out, { x: 32.9, y: 1.5, z: -1.2, turn: -90 }), detail);
  tillaKari(placed(out, { x: 1.6, y: 1.5, z: -49.9 }), detail);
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
