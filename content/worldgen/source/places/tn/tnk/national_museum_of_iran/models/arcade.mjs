/**
 * Parts of the brick and stone buildings of Persia, Central Asia and Mughal India that a recipe puts together:
 * four-centred, pointed and lobed arches, walls with real arched openings (jambs, soffit and what stands behind them),
 * regular polygons as facades, domes by profile, railings and rows of tiles on a wall.
 *
 * Walls are drawn on the kit's facades: u along, y up, d out. Levels as in every recipe here: 0 skyline, 1 district,
 * 2 street, 3 closeup. No clocks, no randomness.
 */
import { facade, fan, fbox, lathe, pointedArch, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const pick = (detail, ...values) => values[detail];
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const TAU = Math.PI * 2;

/**
 * Points of an arch from the left springing over the apex to the right one, [u, h] about its middle.
 * 'four' is the four-centred arch (round shoulders, nearly straight to the point), 'point' the two-centred one, 'round' and
 * 'flat' speak for themselves, 'lobed' is the cusped Mughal arch with `lobes` cusps on each side.
 */
export function arch(hw, rise, n, style = 'four', lobes = 4) {
  if (style === 'flat') return [[-hw, 0], [hw, 0]];
  if (style === 'round') return roundArch(hw, n * 2).map(([u, h]) => [u, (h * rise) / hw]);
  if (style === 'point') return pointedArch(hw, rise, n);
  const curve = (t) => {
    // A cubic from the springing, upright there, to the apex, sloping there.
    const s = 1 - t,
      x = [-hw, -hw, -hw * 0.56, 0],
      y = [0, rise * 0.56, rise * 0.86, rise],
      at = (p) => s * s * s * p[0] + 3 * s * s * t * p[1] + 3 * s * t * t * p[2] + t * t * t * p[3];
    return [at(x), at(y)];
  };
  const left = [];
  if (style === 'lobed') {
    const per = Math.max(2, Math.round(n / lobes));
    for (let i = 0; i < lobes; i++) {
      const a = curve(i / lobes),
        b = curve((i + 1) / lobes),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        nx = -(b[1] - a[1]) / l,
        ny = (b[0] - a[0]) / l;
      for (let k = 0; k < per; k++) {
        const t = k / per,
          bulge = Math.sin(t * Math.PI) * l * 0.3;
        left.push([a[0] + (b[0] - a[0]) * t + nx * bulge, a[1] + (b[1] - a[1]) * t + ny * bulge]);
      }
    }
  } else for (let i = 0; i < n; i++) left.push(curve(i / n));
  left[0] = [-hw, 0];
  return [...left, [0, rise], ...left.slice().reverse().map(([u, y]) => [-u, y])];
}

export const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** A flat polygon on a wall, its points [u, y] going round counterclockwise. */
export const shape = (out, slot, F, points, d, color) => fan(out, slot, points.map(([u, y]) => F.P(u, y, d)), color);
/** A filled arched panel standing on y0. */
export const panel = (out, slot, F, u, y0, spring, pts, d, color) =>
  shape(out, slot, F, [[u + pts[0][0], y0], [u + pts.at(-1)[0], y0], ...pts.slice().reverse().map(([a, h]) => [u + a, spring + h])], d, color);
export const diamond = (out, slot, F, u, y, a, b, d, color) => shape(out, slot, F, [[u, y - b], [u + a, y], [u, y + b], [u - a, y]], d, color);

/**
 * A wall from u0 to u1 and y0 to y1 at distance d with arched openings cut through it. An opening is
 * { u, hw, sill, spring, pts, depth, back, reveal, jamb }: middle, half width, height of its floor, of its springing, the points of arch(), how far
 * the reveal goes in, the colour of a wall closing it there (none leaves it open) and the colour of its cheeks.
 */
export function archWall(out, slot, F, u0, u1, y0, y1, openings, { color, d = 0, reveal = color, revealSlot = slot, backSlot = slot, floorSlot = slot, floor } = {}) {
  let from = u0;
  for (const o of openings.slice().sort((a, b) => a.u - b.u)) {
    const L = o.u - o.hw,
      R = o.u + o.hw,
      depth = o.depth ?? 1,
      pts = o.pts.map(([a, h]) => [o.u + a, o.spring + h]);
    if (L - from > 1e-3) flat(out, slot, F, from, L, y0, y1, d, color);
    if (o.sill - y0 > 1e-3) flat(out, slot, F, L, R, y0, o.sill, d, color);
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      if (b[0] - a[0] > 1e-5) quad4(out, slot, F.P(a[0], a[1], d), F.P(b[0], b[1], d), F.P(b[0], y1, d), F.P(a[0], y1, d), color);
      quad4(out, o.revealSlot ?? revealSlot, F.P(b[0], b[1], d), F.P(a[0], a[1], d), F.P(a[0], a[1], d - depth), F.P(b[0], b[1], d - depth), o.reveal ?? reveal);
    }
    if (o.spring - o.sill > 1e-3) {
      const c = o.jamb ?? o.reveal ?? reveal,
        s = o.revealSlot ?? revealSlot;
      quad4(out, s, F.P(L, o.sill, d), F.P(L, o.sill, d - depth), F.P(L, o.spring, d - depth), F.P(L, o.spring, d), c);
      quad4(out, s, F.P(R, o.sill, d - depth), F.P(R, o.sill, d), F.P(R, o.spring, d), F.P(R, o.spring, d - depth), c);
    }
    if (o.floor !== false) quad4(out, floorSlot, F.P(L, o.sill, d), F.P(R, o.sill, d), F.P(R, o.sill, d - depth), F.P(L, o.sill, d - depth), o.floor ?? floor ?? color);
    if (o.back) panel(out, o.backSlot ?? backSlot, F, o.u, o.sill, o.spring, o.pts, d - depth, o.back);
    from = R;
  }
  if (u1 - from > 1e-3) flat(out, slot, F, from, u1, y0, y1, d, color);
}

/** A flat or raised band along the edge of an arch, w wide, on the wall outside it. */
export function archBand(out, slot, F, u, y0, spring, pts, w, d, color, back = 0) {
  const all = [[pts[0][0], y0 - spring], ...pts, [pts.at(-1)[0], y0 - spring]],
    n = all.length;
  const off = all.map((p, i) => {
    const a = all[Math.max(0, i - 1)],
      b = all[Math.min(n - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return i === 0 || i === n - 1 ? [p[0] + (i ? w : -w), p[1]] : [p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w];
  });
  const P = ([a, h], e) => F.P(u + a, spring + h, e);
  for (let i = 0; i + 1 < n; i++) {
    if (Math.hypot(all[i][0] - all[i + 1][0], all[i][1] - all[i + 1][1]) < 1e-4) continue;
    quad4(out, slot, P(all[i], d), P(all[i + 1], d), P(off[i + 1], d), P(off[i], d), color);
    if (back > 0) {
      quad4(out, slot, P(off[i], d), P(off[i + 1], d), P(off[i + 1], d - back), P(off[i], d - back), color);
      quad4(out, slot, P(all[i + 1], d), P(all[i], d), P(all[i], d - back), P(all[i + 1], d - back), color);
    }
  }
}

/** The faces of a regular polygon of n sides with apothem a: facades with u = 0 in the middle, the first looking along `turn` from +Z towards +X. */
export function faces([x, z], a, n, turn = 0) {
  return Array.from({ length: n }, (_, i) => {
    const t = turn + (i / n) * TAU,
      nx = Math.sin(t),
      nz = Math.cos(t);
    return { ...facade([x + nx * a, z + nz * a], [nz, -nx]), half: a * Math.tan(Math.PI / n), look: [nx, nz] };
  });
}
/** Ring of a regular polygon with apothem a whose first side looks along `turn`. */
export const ngon = ([x, z], a, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const t = turn + ((i + 0.5) / n) * TAU,
      r = a / Math.cos(Math.PI / n);
    return [x + r * Math.sin(t), z + r * Math.cos(t)];
  });
/** A body of n sides through levels [y, apothem], its sides looking as faces() has them. */
export function prism(out, slot, center, levels, n, color, { turn = 0, top = true, bottom = false } = {}) {
  const k = 1 / Math.cos(Math.PI / n);
  lathe(out, slot, center, levels.map(([y, a]) => [y, a * k, a * k]), n, color, { rotation: Math.PI / 2 - turn - Math.PI / n, capTop: top, capBottom: bottom });
}

/** Heights and radii of a dome of radius r and height h over y: 'round', 'point' (Persian), 'onion' (swelling over its neck). */
export function domeProfile(kind, y, r, h, rows) {
  const at = {
    round: (t) => [Math.cos((t * Math.PI) / 2), Math.sin((t * Math.PI) / 2)],
    // Upright at the foot, full at the shoulder, straight to a point.
    point: (t) => {
      const s = 1 - t;
      return [s * s * s + 3 * s * s * t * 1.0 + 3 * s * t * t * 0.62, 3 * s * s * t * 0.5 + 3 * s * t * t * 0.92 + t * t * t];
    },
    onion: (t) => {
      const s = 1 - t,
        c = (p) => s * s * s * s * p[0] + 4 * s * s * s * t * p[1] + 6 * s * s * t * t * p[2] + 4 * s * t * t * t * p[3] + t * t * t * t * p[4];
      return [c([0.9, 1.16, 1.12, 0.42, 0]), c([0, 0.22, 0.72, 0.86, 1])];
    },
  }[kind];
  return Array.from({ length: rows + 1 }, (_, i) => {
    const [a, b] = at(i / rows);
    return [y + h * b, Math.max(0, r * a), Math.max(0, r * a)];
  });
}

/** Posts and panels along a wall line from u0 to u1, about `pitch` apart. */
export function railing(out, slot, F, u0, u1, y0, height, d, color, { pitch = 1.9, post = 0.18, thick = 0.1, panelColor = color, knobs = false, rails = true } = {}) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch)),
    step = (u1 - u0) / n;
  if (rails) fbox(out, slot, F, u0, u1, y0, y0 + height * 0.86, d - thick, d, panelColor);
  for (let i = 0; i <= n; i++) {
    const u = u0 + i * step;
    fbox(out, slot, F, u - post / 2, u + post / 2, y0, y0 + height, d - thick - 0.04, d + 0.04, color);
    if (knobs) {
      const [x, , z] = F.P(u, 0, d - thick / 2);
      lathe(out, slot, [x, z], [[y0 + height, 0.05, 0.05], [y0 + height + 0.09, 0.11, 0.11], [y0 + height + 0.22, 0, 0]], 5, color);
    }
  }
}

export { fan, fbox, lathe, quad4, rgb, tri };
