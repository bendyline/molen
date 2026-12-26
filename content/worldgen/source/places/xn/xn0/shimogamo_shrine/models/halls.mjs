/**
 * Shrine buildings put together from wa.mjs: a painter's box (`kit`) that knows one shrine's colours and
 * draws its timber walls in bays, its halls, galleries, gates and ridge ornaments the same way at every
 * level. Each recipe gives plans and heights; nothing here knows a particular shrine.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { WHITE, around, box, flat, flight, frame, hipped, irimoya, pick, quad, ridge, skin, slab, slopeRows } from './wa.mjs';

/**
 * P: { roof: [slot, tile, edge, hip], fascia, post: [slot, colour], wall: [slot, colour], under: [slot, colour, rafter],
 *      dark: [slot, colour], door: [slot, colour], bars, stone: [slot, side, top], board, gable: [slot, colour], ridge: [side, cap, pale] }
 */
export function kit(P) {
  const [ROOF, TILE, EDGE, HIP] = P.roof,
    [PS, PC] = P.post,
    [WS, WC] = P.wall,
    [SS, SC, ST] = P.stone,
    [DS, DC] = P.dark;
  const look = (wall, more) => ({ color: TILE, edge: EDGE, hipColor: HIP, under: P.under, wall, thick: 0.4, rafters: 0.6, fascia: P.fascia ?? null, face: P.gable ?? P.wall, board: P.board ?? PC, boardSlot: P.boardSlot ?? null, beams: P.post, grille: P.grille ?? null, ornament: P.ornament ?? PC, ...more });
  const top = (out, f, half, y, h, w, detail, more) => ridge(out, f, half, y, h, w, detail, { slot: ROOF, color: P.ridge[0], cap: P.ridge[1], pale: P.ridge[2], ...P.crest, ...more });

  /** What fills one bay between two posts, by kind. */
  function panel(out, S, a, b, y0, y1, kind, detail) {
    const h = y1 - y0,
      w = b - a,
      Y = (t) => y0 + h * t;
    const lattice = (u0, u1, v0, v1, back, bar, n, m, d = 0.05) => {
      flat(out, back[0], S, u0, u1, v0, v1, d, back[1]);
      if (detail < 3) return;
      for (let i = 1; i < n; i++) flat(out, 'paint', S, u0 + ((u1 - u0) * i) / n - 0.035, u0 + ((u1 - u0) * i) / n + 0.035, v0, v1, d + 0.03, bar);
      for (let i = 1; i < m; i++) flat(out, 'paint', S, u0, u1, v0 + ((v1 - v0) * i) / m - 0.035, v0 + ((v1 - v0) * i) / m + 0.035, d + 0.03, bar);
    };
    if (kind === 'open') return;
    if (kind === 'dark') return flat(out, DS, S, a, b, y0, y1, 0.02, DC);
    if (kind === 'door') {
      flat(out, P.door[0], S, a, b, y0, Y(0.8), 0.03, P.door[1]);
      flat(out, WS, S, a, b, Y(0.8), y1, 0.03, WC);
      if (detail === 3) {
        slab(out, PS, S, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05, y0, Y(0.8), 0.03, 0.1, PC, { bottom: false, top: false });
        slab(out, PS, S, a, b, Y(0.78), Y(0.83), 0.03, 0.14, PC, { ends: false });
      }
      return;
    }
    flat(out, WS, S, a, b, y0, y1, 0.02, WC);
    if (kind === 'koshi') {
      // Dark boards with an upright lattice in the middle, white plaster above.
      flat(out, DS, S, a, b, y0, Y(0.7), 0.04, DC);
      if (detail === 3) {
        const u0 = a + w * 0.18,
          u1 = b - w * 0.18,
          n = Math.max(4, Math.round((u1 - u0) / 0.16));
        for (let i = 0; i <= n; i++) flat(out, 'paint', S, u0 + ((u1 - u0) * i) / n - 0.025, u0 + ((u1 - u0) * i) / n + 0.025, Y(0.32), Y(0.68), 0.07, P.bars);
      }
      return slab(out, PS, S, a, b, Y(0.69), Y(0.75), 0.02, 0.12, PC, { ends: false, bottom: false });
    }
    if (kind === 'panel') return slab(out, PS, S, a, b, Y(0.7), Y(0.77), 0.02, 0.1, PC, { ends: false, bottom: false });
    if (kind === 'window') {
      // Upright green bars in the middle of a white wall.
      const u0 = a + w * 0.16,
        u1 = b - w * 0.16;
      lattice(u0, u1, Y(0.34), Y(0.74), [DS, DC], P.bars, Math.max(3, Math.round((u1 - u0) / 0.32)), 0);
      if (detail === 3) for (const v of [0.3, 0.74]) slab(out, PS, S, a, b, Y(v), Y(v + 0.05), 0.02, 0.1, PC, { ends: false });
    } else if (kind === 'shutter') {
      // Black lattice shutters, hinged under a white strip.
      lattice(a + 0.12, b - 0.12, Y(0.05), Y(0.74), P.shutter ?? [DS, DC], P.shutterBars ?? P.bars, 6, 7);
      slab(out, PS, S, a, b, Y(0.76), Y(0.82), 0.02, 0.12, PC, { ends: false, bottom: false });
    } else if (kind === 'beams' && detail > 1) for (const v of [0.33, 0.66]) slab(out, PS, S, a, b, Y(v), Y(v) + 0.16, 0.02, 0.12, PC, { ends: false, bottom: false });
  }
  /** A run of timber wall: posts, a sill, two head beams and a kind of panel for each bay. */
  function run(out, S, u0, u1, n, y0, y1, detail, kinds, { width = 0.34, sill = true, mid = 0 } = {}) {
    const w = (u1 - u0) / n,
      kind = (i) => (typeof kinds === 'function' ? kinds(i, n) : kinds);
    if (detail === 1) {
      const k = kind(n >> 1);
      if (k === 'koshi') flat(out, DS, S, u0, u1, y0, y0 + (y1 - y0) * 0.72, 0.08, DC);
      else if (k === 'window' || k === 'shutter') flat(out, DS, S, u0 + w * 0.3, u1 - w * 0.3, y0 + (y1 - y0) * 0.3, y0 + (y1 - y0) * 0.74, 0.08, DC);
      else if (k === 'door') flat(out, P.door[0], S, u0, u1, y0, y0 + (y1 - y0) * 0.8, 0.08, P.door[1]);
      flat(out, PS, S, u0, u1, y1 - 0.4, y1, 0.12, PC);
      return;
    }
    for (let i = 0; i < n; ) {
      // Neighbouring open or plain bays make one panel on the street level.
      let j = i + 1;
      const k = kind(i);
      if (detail === 2 && (k === 'white' || k === 'dark')) while (j < n && kind(j) === k) j++;
      panel(out, S, u0 + w * i, u0 + w * j, y0, y1, k, detail);
      i = j;
    }
    for (let i = 0; i <= n; i++) {
      const u = u0 + w * i;
      if (detail === 2) flat(out, PS, S, u - Math.max(width / 2, i ? 0 : 0.14), u + Math.max(width / 2, i < n ? 0 : 0.14), y0, y1, 0.14, PC);
      else slab(out, PS, S, u - width / 2, u + width / 2, y0, y1, 0, width * 0.55, PC, { bottom: false, top: false });
    }
    slab(out, PS, S, u0 - 0.24, u1 + 0.24, y1 - 0.3, y1, 0, 0.24, PC, { bottom: detail === 3, top: false, ends: detail > 2 });
    if (mid && detail > 1) slab(out, PS, S, u0, u1, y0 + (y1 - y0) * mid, y0 + (y1 - y0) * mid + 0.24, 0, 0.2, PC, { bottom: detail === 3, ends: false });
    if (sill) slab(out, PS, S, u0 - 0.22, u1 + 0.22, y0, y0 + 0.24, 0, 0.22, PC, { bottom: false, ends: false });
  }
  /** Four walls of bays round a closed core. `kinds` gives front, +X side, back and -X side. */
  function walls(out, f, X, Z, y0, y1, yTop, nx, nz, kinds, detail, more = {}) {
    box(out, WS, f, [-X, y0 - 0.05, -Z], [X, yTop, Z], more.core ?? WC, { top: false });
    if (detail) around(f, X, Z).forEach((S, k) => run(out, S, 0, S.length, k % 2 ? nz : nx, y0, y1, detail, kinds[k], more));
  }
  /**
   * Brackets under an eave, from the wall head at y0 up to y1 where the rafters meet the wall: a block and a
   * wider arm over every post and half bay, and on the closeup a short strut between them.
   */
  function arms(out, f, X, Z, y0, y1, reach, detail, { step = 1.6, color = PC, strut = true } = {}) {
    if (detail < 2) return;
    const h = y1 - y0;
    for (const S of around(f, X, Z)) {
      const n = Math.max(1, Math.round(S.length / (detail === 3 ? step : step * 2)));
      for (let i = 0; i <= n; i++) {
        const u = (S.length * i) / n;
        if (detail === 3) slab(out, PS, S, u - 0.15, u + 0.15, y0, y0 + h * 0.5, 0, reach * 0.6, color, { top: false });
        if (detail === 3) slab(out, PS, S, u - 0.5, u + 0.5, y0 + h * 0.45, y0 + h * 0.8, 0, reach, color, { top: false });
        else flat(out, PS, S, Math.max(0, u - 0.6), Math.min(S.length, u + 0.6), y0, y0 + h * 0.8, 0.16, color);
        if (detail === 3 && strut && i < n) flat(out, PS, S, u + S.length / n / 2 - 0.09, u + S.length / n / 2 + 0.09, y0, y1, 0.06, color);
      }
      slab(out, PS, S, -0.05, S.length + 0.05, y1 - h * 0.2, y1 + 0.05, 0, 0.12, color, { top: false, ends: false, bottom: false });
    }
  }
  /** A stone base under a building. */
  const base = (out, f, x, z, y0, y1) => box(out, SS, f, [-x, y0, -z], [x, y1, z], SC, { topColor: ST });

  /**
   * A gallery or long low hall over a rectangle [x0, z0, x1, z1], its ridge along the longer side.
   * front/back: the kinds of bays along its +Z (or +X) and its other long side; ends 'hip' or 'gable'.
   */
  function gallery(out, [x0, z0, x1, z1], y, { h = 3.4, rise = 1.9, ends = 'gable', eave = 1.2, floor = 0.35, below = 1.4, step = 3.3, front = 'window', back = 'window', end = 'white', lift = 0.12, thick = 0.32, dir = null } = {}, detail) {
    const along = dir ? dir === 'x' : x1 - x0 >= z1 - z0,
      f = frame((x0 + x1) / 2, (z0 + z1) / 2, y, along ? [0, 1] : [1, 0]),
      hx = (along ? x1 - x0 : z1 - z0) / 2,
      hz = (along ? z1 - z0 : x1 - x0) / 2,
      X = ends === 'gable' ? hx - 0.35 : hx - eave,
      Z = hz - eave;
    base(out, f, X + 0.35, Z + 0.7, -below, floor);
    const n = Math.max(1, Math.round((2 * X) / (detail === 3 ? step : step * 2.5))),
      open = front === 'open' || back === 'open';
    if (open) {
      // A colonnade: a wall on one side, posts on the other.
      const s = front === 'open' ? -1 : 1;
      box(out, WS, f, [-X, floor - 0.05, s > 0 ? Z - 0.12 : -Z], [X, h + 0.1, s > 0 ? Z : -Z + 0.12], WC, { top: false });
      if (detail) {
        const A = around(f, X, Z),
          wall = s > 0 ? A[0] : A[2];
        run(out, wall, 0, wall.length, n, floor, h, detail, s > 0 ? front : back);
        box(out, PS, f, [-X, h - 0.35, s > 0 ? -Z - 0.12 : Z - 0.12], [X, h + 0.1, s > 0 ? -Z + 0.12 : Z + 0.12], PC, { bottom: true, top: false });
        const m = detail === 1 ? Math.max(1, Math.round(n / 2)) : n;
        for (let i = 0; i <= m; i++) box(out, PS, f, [-X + (2 * X * i) / m - 0.15, floor, -s * Z - 0.15], [-X + (2 * X * i) / m + 0.15, h, -s * Z + 0.15], PC, { top: false });
      }
    } else walls(out, f, X, Z, floor, h, h + 0.15, n, 1, [front, end, back, end], detail, { width: 0.28 });
    const o = look([X, Z, 0.25, h + 0.1], { thick, rafters: 0.9 });
    if (ends === 'hip') hipped(out, ROOF, f, { hx, hz, tx: hx - hz, tz: 0, yE: h + 0.15, yT: h + 0.15 + rise, sag: 0.25, lift }, detail, { ...o, hips: detail > 2, cols: pick(detail, 1, 1, 1, 4), rows: pick(detail, 1, 1, 1, 3) });
    else irimoya(out, ROOF, f, { hx, hz, yE: h + 0.15, yR: h + 0.15 + rise, gx: hx - 0.2, gable: 1, sag: 0.25, lift: detail > 2 ? lift : 0, verge: 0.2 }, detail, o);
    if (detail > 1) top(out, f, (ends === 'hip' ? hx - hz : hx) - 0.1, h + 0.1 + rise, 0.34, 0.36, detail === 3 ? 2 : 1);
  }
  /** The curled tile at the end of a great ridge, its back to the gable; s says which end. */
  function finial(out, f, x, y, s, h, color, detail, slot = 'paint') {
    if (detail < 2) return box(out, slot, f, [x - h * 0.22, y, -h * 0.13], [x + h * 0.22, y + h * 0.85, h * 0.13], color);
    const outer = [[0, 0], [0.06, 0.4], [0, 0.72], [-0.22, 0.95], [-0.62, 1]],
      inner = [[-0.5, 0], [-0.42, 0.36], [-0.4, 0.58], [-0.46, 0.74], [-0.62, 0.86]],
      t = h * 0.14,
      p = ([u, v], z) => [x + s * u * h, y + v * h, z];
    for (let i = 0; i < 4; i++) {
      const [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]];
      for (const [z, k] of [[t, s], [-t, -s]]) {
        const q = [p(d, z), p(a, z), p(b, z), p(c, z)];
        if (k < 0) q.reverse();
        quad(out, slot, f, ...q, color);
      }
      for (const [m, n, k] of [[a, b, s], [c, d, s]]) {
        const q = [p(m, t), p(m, -t), p(n, -t), p(n, t)];
        if (k < 0) q.reverse();
        quad(out, slot, f, ...q, color);
      }
    }
    const q = [p(outer[4], t), p(outer[4], -t), p(inner[4], -t), p(inner[4], t)];
    if (s < 0) q.reverse();
    quad(out, slot, f, ...q, color);
  }
  /** Stairs in one flight with stone cheeks between and beside its lanes. */
  function stairs(out, x, z, y, dir, half, h, run_, count, detail, { lanes = 1, foot = 0, cheek = ST } = {}) {
    const f = frame(x, z, y, dir);
    flight(out, SS, f, half, 0, h, run_, foot, count, detail, ST, { side: SC, wall: 0, base: 1 });
    if (detail < 2) return;
    for (let i = 0; i <= lanes; i++) {
      const u = -half + (2 * half * i) / lanes,
        a = [u - 0.17, h + 0.12, -0.05],
        q = (dx, dy, dz) => [a[0] + dx, a[1] + dy, a[2] + dz];
      quad(out, SS, f, [a[0], foot + 0.12, run_ + 0.1], q(0.34, foot - h, run_ + 0.15), q(0.34, 0, 0), q(0, 0, 0), cheek);
      quad(out, SS, f, q(0.34, foot - h, run_ + 0.15), q(0.34, foot - h - 1, run_ + 0.15), q(0.34, foot - h - 1, 0), q(0.34, 0, 0), cheek);
      quad(out, SS, f, q(0, foot - h - 1, run_ + 0.15), q(0, foot - h, run_ + 0.15), q(0, 0, 0), q(0, foot - h - 1, 0), cheek);
      quad(out, SS, f, q(0, foot - h - 1, run_ + 0.15), q(0.34, foot - h - 1, run_ + 0.15), q(0.34, foot - h, run_ + 0.15), q(0, foot - h, run_ + 0.15), cheek);
    }
  }
  /** From kilometres away: a plain box under a plain hipped roof. */
  function far(out, f, hx, hz, r, y0, yE, yR, X, Z, wall = PC) {
    box(out, PS, f, [-X, y0, -Z], [X, yE + 0.2, Z], wall, { top: false });
    for (let k = 0; k < 4; k++) skin(out, ROOF, f, slopeRows(k, { hx, hz, tx: r, tz: 0, yE, yT: yR, sag: 0, lift: 0 }, 1, 1), TILE);
  }
  return { P, roof: ROOF, farWall: P.farWall ?? PC, crest: P.crest ?? {}, look, top, panel, run, walls, arms, base, gallery, finial, stairs, far };
}
