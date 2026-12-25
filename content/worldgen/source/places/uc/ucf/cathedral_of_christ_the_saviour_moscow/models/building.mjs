/**
 * Cathedral of Christ the Saviour, Moscow: the white marble Greek cross rebuilt in 1995–2000 with its
 * four alike fronts, gilded onion dome on an arcaded drum, four belfries, ogee gables with bronze
 * roundels, and the granite terrace (stylobate) with its stairs to the river and the footbridge.
 *
 * Frame: metres, +Y up, Y = 0 at the embankment's level, the terrace at Y = 10. +Z looks southeast to the
 * Patriarshy Bridge, +X northeast. The plan is the mapped one; heights were read from square-on
 * photographs against the mapped widths and the published height (103 m above the terrace).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.8 },
  carving: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.5 },
  gilt: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.6 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const WHITE = rgb('f1efe9'),
  WALL = rgb('e4e0d8'),
  SHADE = rgb('d8d4ca'),
  DEEP = rgb('aaa69c');
const RED_GRANITE = rgb('7a5650'),
  WALL_GRANITE = rgb('8d8b84'),
  PAVING = rgb('a39c93'),
  PALE = rgb('d9d6ce');
const COPPER = rgb('7b6654'),
  COPPER_DARK = rgb('54463d');
const GOLD = rgb('c99a35'),
  RIB = rgb('dcae4e'),
  GOLD_DARK = rgb('a1782c');
const BRONZE = rgb('6b5344'),
  BRONZE_LIGHT = rgb('826653'),
  BRONZE_DARK = rgb('483a31'),
  DOOR = rgb('3c4642'),
  DOOR_LIGHT = rgb('5a6761');
const PANE = rgb('3f4b57'),
  BAR = rgb('9a7a52'),
  DARK = rgb('2b2928');

const T = 10,
  B = 12.25;
/** Arm reach and half-width, corner block reach, reach of the square block carrying the drum. */
const ARM = 37,
  HALF = 17,
  CORNER = 28.8,
  CUBE = 26;
const TOWER = 23;

const pick = (detail, ...values) => values[detail];
const TAU = Math.PI * 2;
const E8 = Math.PI / 8;

// ------------------------------------------------------------------------------------- vocabulary

/** Elevation k (0 = +Z, 1 = +X, 2 = −Z, 3 = −X): u to the viewer's right, d = distance from the centre. */
const S = (k) => {
  const a = (k * Math.PI) / 2;
  return facade([0, 0], [Math.round(Math.cos(a)), -Math.round(Math.sin(a))]);
};
/** The facade standing r out from c in the direction a (from +Z towards +X). */
const radial = (c, r, a) =>
  facade([c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A box without the back that stands against a wall. */
function bump(out, slot, F, a, b, y, Y, d0, d1, color, { top = true, under = false } = {}) {
  flat(out, slot, F, a, b, y, Y, d1, color);
  quad4(out, slot, F.P(a, y, d0), F.P(a, y, d1), F.P(a, Y, d1), F.P(a, Y, d0), color);
  quad4(out, slot, F.P(b, y, d1), F.P(b, y, d0), F.P(b, Y, d0), F.P(b, Y, d1), color);
  if (top) quad4(out, slot, F.P(a, Y, d1), F.P(b, Y, d1), F.P(b, Y, d0), F.P(a, Y, d0), color);
  if (under) quad4(out, slot, F.P(a, y, d0), F.P(b, y, d0), F.P(b, y, d1), F.P(a, y, d1), color);
}
const round = (out, slot, c, layers, sides, color, options = {}) =>
  lathe(out, slot, c, layers.map(([y, r]) => [y, r, r]), sides, color, options);
/** A regular prism whose flats (radius to the flats) look along the axes. */
const prism = (out, slot, c, n, layers, color, options = {}) => {
  const e = Math.PI / n;
  round(out, slot, c, layers.map(([y, r]) => [y, r / Math.cos(e)]), n, color, { rotation: e, ...options });
};

/** Head of an arch from left to right; `peak` draws its middle up into an ogee. */
function head(half, rise, n, peak = 0) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (i / n) * Math.PI;
    const lift = peak * Math.pow(Math.max(0, 1 - Math.abs(Math.cos(a)) / 0.34), 1.6);
    return [half * Math.cos(a), rise * Math.sin(a) + lift];
  });
}
/** The strip between two heads: its front at d1 and, where asked, its outer and inner edges back to d0. */
function band(out, slot, F, u, y, inner, outer, d0, d1, color, { rim = true, soffit = true, rimSlot = slot, rimColor = color } = {}) {
  const at = ([x, h], d) => F.P(u + x, y + h, d);
  for (let i = 0; i + 1 < inner.length; i++) {
    quad4(out, slot, at(inner[i], d1), at(inner[i + 1], d1), at(outer[i + 1], d1), at(outer[i], d1), color);
    if (rim) quad4(out, rimSlot, at(outer[i], d1), at(outer[i + 1], d1), at(outer[i + 1], d0), at(outer[i], d0), rimColor);
    if (soffit) quad4(out, slot, at(inner[i], d0), at(inner[i + 1], d0), at(inner[i + 1], d1), at(inner[i], d1), color);
  }
}
const field = (out, slot, F, u, y, points, d, color) =>
  fan(out, slot, [...points].reverse().map(([x, h]) => F.P(u + x, y + h, d)), color);
/** An arched pane from `low` up to `spring` plus its round head. */
function pane(out, slot, F, u, low, half, spring, d, n, color) {
  const h = head(half, half, n);
  h[0][1] = 0;
  h[n][1] = 0;
  field(out, slot, F, u, spring, [[-half, low - spring], ...h, [half, low - spring]], d, color);
}
function disc(out, slot, F, u, y, r, n, d, color) {
  fan(out, slot, Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU), d)), color);
}
function ringBand(out, slot, F, u, y, r0, r1, n, d0, d1, color) {
  const p = (r, i, d) => F.P(u + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU), d);
  for (let i = 0; i < n; i++) {
    quad4(out, slot, p(r0, i, d1), p(r1, i, d1), p(r1, i + 1, d1), p(r0, i + 1, d1), color);
    quad4(out, slot, p(r1, i, d0), p(r1, i + 1, d0), p(r1, i + 1, d1), p(r1, i, d1), color);
  }
}

/** A ring moved outward by d (right-angled or gently cornered plans). */
function offset(ring, d) {
  const r = outwardRing(ring),
    n = r.length;
  return r.map((p, i) => {
    const a = r[(i + n - 1) % n],
      b = r[(i + 1) % n];
    const n1 = normalOf(a, p),
      n2 = normalOf(p, b);
    const k = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    return [p[0] + ((n1[0] + n2[0]) * d) / k, p[1] + ((n1[1] + n2[1]) * d) / k];
  });
}
function normalOf(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}
/** A moulding running round a plan: front, top and underside. */
function course(out, slot, ring, y, Y, d, color, { under = true, back = -0.3 } = {}) {
  const o = offset(ring, d),
    w = offset(ring, back);
  for (let i = 0; i < o.length; i++) {
    const j = (i + 1) % o.length;
    const v = (p, h) => [p[0], h, p[1]];
    quad4(out, slot, v(o[i], y), v(o[j], y), v(o[j], Y), v(o[i], Y), color);
    quad4(out, slot, v(o[i], Y), v(o[j], Y), v(w[j], Y), v(w[i], Y), color);
    if (under) quad4(out, slot, v(w[i], y), v(w[j], y), v(o[j], y), v(o[i], y), color);
  }
}

// ------------------------------------------------------------------------------------- the body

const BODY = (() => {
  const q = [
    [HALF, ARM],
    [HALF, CORNER],
    [CORNER, CORNER],
    [CORNER, HALF],
    [ARM, HALF],
  ];
  const ring = [];
  let turn = q;
  for (let k = 0; k < 4; k++) {
    ring.push(...turn);
    turn = turn.map(([x, z]) => [z, -x]);
  }
  return outwardRing(ring);
})();

/** Height of the main cornice above the floor. */
const EAVE = 29.2;

/** A half column on a pointed corbel, with its capital. */
function colonnette(out, F, u, y, Y, r, d) {
  const at = (s, e, h) => F.P(u + s, h, d + e);
  const half = [[-r, 0], [-r * 0.6, r * 1.35], [r * 0.6, r * 1.35], [r, 0]];
  for (let i = 0; i < 3; i++) quad4(out, 'carving', at(...half[i], y), at(...half[i + 1], y), at(...half[i + 1], Y - 0.9), at(...half[i], Y - 0.9), WHITE);
  bump(out, 'carving', F, u - r * 1.6, u + r * 1.6, Y - 0.9, Y, d, d + r * 1.9, WHITE, { under: true });
  bump(out, 'carving', F, u - r * 1.4, u + r * 1.4, y - 0.1, y + 0.35, d, d + r * 1.7, WHITE);
  const tip = F.P(u, y - 0.9, d);
  const [a, b, e, f] = [at(-r * 1.4, 0, y - 0.1), at(-r * 1.4, r * 1.7, y - 0.1), at(r * 1.4, r * 1.7, y - 0.1), at(r * 1.4, 0, y - 0.1)];
  tri(out, 'carving', a, tip, b, WHITE);
  tri(out, 'carving', b, tip, e, WHITE);
  tri(out, 'carving', e, tip, f, WHITE);
}

/** A blind arcade: `lit` arches hold windows. */
function arcade(out, F, d, uc, n, pitch, lit, detail) {
  const half = Math.min(0.84, pitch * 0.33);
  const spring = B + 22.4;
  for (let i = 0; i < n; i++) {
    const u = uc + (i - (n - 1) / 2) * pitch;
    if (lit.includes(i)) {
      const heads = pick(detail, 2, 2, 4, 8);
      if (detail < 2) pane(out, 'glass', F, u, B + 14.5, half + 0.12, B + 21.7, d + 0.12, heads, PANE);
      else {
        pane(out, 'glass', F, u, B + 14.6, half, B + 21.7, d + 0.05, heads, PANE);
        const bars = pick(detail, 0, 0, 0, 7);
        for (let j = 1; j <= bars; j++) flat(out, 'bronze', F, u - half, u + half, B + 14.6 + (j * 7.1) / (bars + 0.4) - 0.05, B + 14.6 + (j * 7.1) / (bars + 0.4) + 0.05, d + 0.1, BAR);
        if (detail === 3) {
          for (const x of [-half * 0.5, half * 0.5]) flat(out, 'bronze', F, u + x - 0.04, u + x + 0.04, B + 14.6, B + 22.2, d + 0.1, BAR);
          for (const x of [-half - 0.1, half]) flat(out, 'bronze', F, u + x, u + x + 0.1, B + 14.6, B + 21.7, d + 0.1, BAR);
          bump(out, 'carving', F, u - half - 0.15, u + half + 0.15, B + 14.3, B + 14.6, d, d + 0.3, WHITE, { under: true });
        }
      }
    }
    if (detail < 2) continue;
    const m = pick(detail, 0, 0, 4, 6);
    const o = head(pitch / 2 + 0.02, pitch / 2 + 0.02, m),
      e = head(pitch / 2 - 0.42, pitch / 2 - 0.42, m);
    band(out, 'carving', F, u, spring, e, o, d, d + 0.42, WHITE, { soffit: false, rim: detail === 3, rimSlot: 'copper', rimColor: COPPER });
    if (detail === 3) {
      // The zigzag carved round each arch, as a darker line within the band.
      const a = head(pitch / 2 - 0.12, pitch / 2 - 0.12, m),
        b = head(pitch / 2 - 0.26, pitch / 2 - 0.26, m);
      band(out, 'carving', F, u, spring, b, a, d, d + 0.47, SHADE, { rim: false, soffit: false });
    }
  }
  if (detail < 2) return;
  for (let i = 0; i <= n; i++) {
    const u = uc + (i - n / 2) * pitch;
    if (detail === 2) {
      bump(out, 'carving', F, u - 0.24, u + 0.24, B + 13.6, spring, d, d + 0.44, WHITE, { top: false });
      continue;
    }
    colonnette(out, F, u, B + 13.6, spring + 0.1, 0.27, d);
  }
}

/** A bronze high-relief figure standing against the wall. */
function figure(out, F, u, y, d, h, detail, color, { wings = false, lean = 0 } = {}) {
  if (detail === 2) {
    const w = h * 0.19;
    const p = [
      [u - w, y, 0.1],
      [u + w, y, 0.1],
      [u + w * 0.8 + lean, y + h * 0.75, 0.1],
      [u + lean, y + h, 0.1],
      [u - w * 0.8 + lean, y + h * 0.75, 0.1],
    ].map(([a, b, c]) => F.P(a, b, d + c));
    const m = F.P(u, y + h * 0.4, d + h * 0.2);
    for (let i = 0; i < 5; i++) tri(out, 'bronze', p[i], p[(i + 1) % 5], m, color);
    return;
  }
  const c = F.P(u, 0, d + h * 0.05);
  const at = [c[0], c[2]];
  round(out, 'bronze', at, [[y, h * 0.19], [y + h * 0.5, h * 0.14], [y + h * 0.72, h * 0.19], [y + h * 0.83, h * 0.05]], 5, color, { capBottom: true });
  round(out, 'bronze', at, [[y + h * 0.8, h * 0.05], [y + h * 0.91, h * 0.1], [y + h, h * 0.03]], 5, color);
  const s = lean >= 0 ? 1 : -1;
  // One raised arm and the fall of the cloak.
  quad4(out, 'bronze', F.P(u + s * h * 0.1, y + h * 0.62, d + h * 0.16), F.P(u + s * h * 0.32, y + h * 0.5, d + h * 0.16), F.P(u + s * h * 0.34, y + h * 0.62, d + h * 0.12), F.P(u + s * h * 0.1, y + h * 0.77, d + h * 0.14), color);
  tri(out, 'bronze', F.P(u - s * h * 0.12, y, d + 0.12), F.P(u - s * h * 0.12, y + h * 0.7, d + 0.12), F.P(u - s * h * 0.34, y + h * 0.05, d + 0.12), color);
  tri(out, 'bronze', F.P(u - s * h * 0.12, y, d + 0.12), F.P(u - s * h * 0.34, y + h * 0.05, d + 0.12), F.P(u - s * h * 0.12, y + h * 0.7, d + 0.12), color);
  if (wings)
    for (const w of [-1, 1]) {
      const p = [F.P(u + w * h * 0.08, y + h * 0.5, d + 0.2), F.P(u + w * h * 0.5, y + h * 0.75, d + 0.2), F.P(u + w * h * 0.42, y + h * 1.18, d + 0.2), F.P(u + w * h * 0.1, y + h * 0.8, d + 0.2)];
      quad4(out, 'bronze', ...(w > 0 ? p : p.reverse()), color);
    }
}
/** A crowd of figures over a jagged bronze ground. */
function relief(out, F, a, b, y, Y, d, count, detail, seed, options = {}) {
  if (detail < 2) {
    flat(out, 'bronze', F, a, b, y, Y - 0.4, d + 0.12, BRONZE);
    return;
  }
  const h = Y - y;
  const p = [
    [a, y + h * 0.05],
    [b, y],
    [b, y + h * 0.7],
    [(a + b) / 2, y + h * 0.78],
    [a, y + h * 0.74],
  ];
  fan(out, 'bronze', p.map(([u, v]) => F.P(u, v, d + 0.08)), BRONZE_DARK);
  for (let i = 0; i < count; i++) {
    const t = (i * 0.618 + seed * 0.37) % 1;
    const u = a + ((i + 0.5) / count) * (b - a);
    const tall = h * (0.78 + 0.22 * t);
    figure(out, F, u, y + (i % 2) * h * 0.08, d + 0.1 + (i % 2 ? 0 : 0.2), tall, detail, i % 2 ? BRONZE : BRONZE_LIGHT, { wings: options.wings === i, lean: (t - 0.5) * 0.8 });
  }
}

/** A door or low window under stepped archivolts. */
function portal(out, F, d, u, half, low, spring, rings, detail, slot, color) {
  if (detail < 2) {
    pane(out, slot, F, u, low, half + 0.2, spring, d + 0.12, 4, color);
    return;
  }
  const n = pick(detail, 0, 0, 4, 8);
  if (detail === 2) rings = [rings.reduce((a, b) => a + b, 0)];
  // Doors stand clear of the mouldings that run along the wall behind them.
  pane(out, slot, F, u, low, half, spring, d + 0.32, n, color);
  let r = half,
    depth = 0.6;
  for (const w of rings) {
    band(out, 'carving', F, u, spring, head(r, r, n), head(r + w, r + w, n), d, d + depth, depth > 0.8 ? WHITE : SHADE, { soffit: detail === 3 });
    for (const s of [-1, 1]) {
      const [x0, x1] = s < 0 ? [u - r - w, u - r] : [u + r, u + r + w];
      bump(out, 'carving', F, x0, x1, low, spring, d, d + depth, depth > 0.8 ? WHITE : SHADE);
    }
    r += w;
    depth += 0.4;
  }
}
function leaves(out, F, d, u, half, spring, columns, rows, detail) {
  if (detail < 3) return;
  const w = (2 * half) / columns,
    h = (spring - B) / rows;
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const x = u - half + (i + 0.5) * w,
        y = B + (j + 0.5) * h;
      const c = [[-0.36 * w, -0.36 * h], [0.36 * w, -0.36 * h], [0.36 * w, 0.36 * h], [-0.36 * w, 0.36 * h]].map(([a, b]) => F.P(x + a, y + b, d + 0.37));
      const m = F.P(x, y, d + 0.52);
      for (let q = 0; q < 4; q++) tri(out, 'bronze', c[q], c[(q + 1) % 4], m, (i + j) % 2 ? DOOR_LIGHT : DOOR);
    }
  disc(out, 'bronze', F, u, spring + half * 0.42, half * 0.36, 10, d + 0.38, DOOR_LIGHT);
  for (const s of [-1, 1]) disc(out, 'bronze', F, u + s * half * 0.6, spring + half * 0.26, half * 0.18, 8, d + 0.38, DOOR_LIGHT);
}

/** An ogee gable on the cornice with its bronze roundel and the barrel roof behind it. */
function gable(out, F, d, u, half, rise, peak, back, roundel, detail) {
  const y = B + EAVE;
  const n = pick(detail, 4, 6, 8, 12);
  const outer = head(half, rise, n, peak);
  const lip = detail < 2 ? 0.9 : 0.75;
  const mid = head(half - lip, rise - lip, n, 0);
  const sunk = detail < 2 ? 0 : 0.4;
  if (detail < 2) field(out, 'marble', F, u, y, outer, d, WHITE);
  else {
    band(out, 'marble', F, u, y, mid, outer, d, d, WHITE, { rim: false, soffit: false });
    const inner = head(half - lip - 0.55, rise - lip - 0.55, n, 0);
    // One splayed step from the archivolt down to the field.
    const at = ([x, h], q) => F.P(u + x, y + h, q);
    for (let i = 0; i < n; i++) {
      if (detail === 3) quad4(out, 'marble', at(mid[i], d - sunk / 2), at(mid[i + 1], d - sunk / 2), at(mid[i + 1], d), at(mid[i], d), WHITE);
      quad4(out, 'marble', at(inner[i], d - sunk), at(inner[i + 1], d - sunk), at(mid[i + 1], d - (detail === 3 ? sunk / 2 : 0)), at(mid[i], d - (detail === 3 ? sunk / 2 : 0)), SHADE);
    }
    field(out, 'marble', F, u, y, inner, d - sunk, WHITE);
  }
  const ry = y + rise * 0.44;
  if (detail === 1) disc(out, 'bronze', F, u, ry, roundel * 1.05, 6, d + 0.12, BRONZE);
  if (detail >= 2) {
    const m = pick(detail, 0, 0, 8, 12);
    if (detail === 3) ringBand(out, 'carving', F, u, ry, roundel, roundel + 0.42, m, d - sunk, d - sunk + 0.3, WHITE);
    disc(out, 'bronze', F, u, ry, roundel, m, d - sunk + 0.06, BRONZE_DARK);
    if (detail === 3) {
      const c = F.P(u, 0, d - sunk + 0.05);
      const r = roundel;
      round(out, 'bronze', [c[0], c[2]], [[ry - r * 0.86, r * 0.42], [ry - r * 0.3, r * 0.5], [ry + r * 0.08, r * 0.36], [ry + r * 0.2, r * 0.14]], 6, BRONZE_LIGHT, { capBottom: true });
      round(out, 'bronze', [c[0], c[2]], [[ry + r * 0.18, r * 0.12], [ry + r * 0.34, r * 0.24], [ry + r * 0.56, r * 0.22], [ry + r * 0.7, r * 0.05]], 5, BRONZE_LIGHT, { capTop: true });
    } else flat(out, 'bronze', F, u - roundel * 0.35, u + roundel * 0.35, ry - roundel * 0.7, ry + roundel * 0.5, d - sunk + 0.18, BRONZE_LIGHT);
  }
  // The ogee roof just behind the gable, then a plain barrel to the block behind.
  const at = ([x, h], q) => F.P(u + x, y + h, q);
  const lid = detail < 3 ? back : d - 1.7;
  for (let i = 0; i < n; i++) quad4(out, 'copper', at(outer[i], d), at(outer[i + 1], d), at(outer[i + 1], lid), at(outer[i], lid), COPPER);
  if (detail < 3) return;
  const low = head(half - 0.25, rise - 0.5, n, 0);
  for (let i = 0; i < n; i++) {
    quad4(out, 'copper', at(low[i], lid + 0.1), at(low[i + 1], lid + 0.1), at(low[i + 1], back), at(low[i], back), COPPER);
    quad4(out, 'copper', at(low[i + 1], lid), at(low[i], lid), at(outer[i], lid), at(outer[i + 1], lid), COPPER_DARK);
  }
}

/** One square pier with its plinth, mid band and capital, given in an elevation's own terms. */
function pier(out, F, a, b, d0, d1, detail) {
  const y = B + EAVE;
  if (detail < 2) {
    fbox(out, 'marble', F, a, b, B - 0.3, y, d0, d1, WHITE);
    return;
  }
  const g = (e, y0, y1, slot = 'marble', color = WHITE) => fbox(out, slot, F, a - e, b + e, y0, y1, d0 - e, d1 + e, color, { bottom: y0 > B });
  g(0.3, B - 0.3, B + 6.6);
  g(0, B + 6.5, y - 1.2);
  if (detail === 3) {
    g(0.55, B + 6.6, B + 7.3, 'carving');
    g(0.18, y - 3.1, y - 2.7, 'carving');
    g(0.25, y - 2.2, y - 1.2, 'carving');
  }
  g(0.65, y - 1.2, y + 0.05, 'carving');
  if (detail === 3) g(0.55, B - 0.3, B + 0.9, 'carving');
}

function elevation(out, k, detail) {
  const F = S(k);
  // The arm's front: three bays between four piers.
  arcade(out, F, ARM, 0, 5, 2.45, [1, 2, 3], detail);
  for (const s of [-1, 1]) arcade(out, F, ARM, s * 11.35, 3, 2.3, [1], detail);
  if (detail > 0) {
    portal(out, F, ARM, 0, 2.6, B, B + 7.1, [0.85, 0.75], detail, 'bronze', DOOR);
    leaves(out, F, ARM, 0, 2.6, B + 7.1, 4, 6, detail);
    for (const s of [-1, 1]) {
      portal(out, F, ARM, s * 11.35, 1.95, B, B + 6.9, [0.65, 0.6], detail, 'bronze', DOOR);
      leaves(out, F, ARM, s * 11.35, 1.95, B + 6.9, 4, 6, detail);
      relief(out, F, s > 0 ? 3.4 : -5.8, s > 0 ? 5.8 : -3.4, B + 8.3, B + 13, ARM, 2, detail, k + s, { wings: s < 0 ? 0 : -1 });
      for (const t of [-1, 1]) {
        const c = s * 11.35 + t * 2.75;
        relief(out, F, c - 0.9, c + 0.9, B + 8.3, B + 12.2, ARM, 1, detail, k + t);
      }
    }
  }
  if (detail > 0) for (const u of [-6.9, 6.9]) pier(out, F, u - 0.95, u + 0.95, ARM - 0.3, ARM + 1, detail);
  // Corner piers of the arm stand forward of both faces.
  if (detail > 0) for (const s of [-1, 1]) pier(out, F, s > 0 ? HALF - 2.1 : -HALF - 1.1, s > 0 ? HALF + 1.1 : -HALF + 2.1, ARM - 2.1, ARM + 1.1, detail);
  gable(out, F, ARM + 0.25, 0, 7.25, 8, 2.7, CUBE - 0.5, 1.95, detail);
  for (const s of [-1, 1]) gable(out, F, ARM + 0.2, s * 11.75, 4.9, 5.5, 1.7, CUBE - 0.5, 1.2, detail);
  for (const s of [-1, 1]) {
    // The corner block's bay.
    arcade(out, F, CORNER, s * 22.5, 3, 2.55, [1], detail);
    gable(out, F, CORNER + 0.2, s * 23, 5.5, 5.5, 1.6, CUBE - 0.5, 1.2, detail);
    if (detail > 0) relief(out, F, s * 22.5 - 3.9, s * 22.5 + 3.9, B + 8.1, B + 13.2, CORNER, 5, detail, k + s);
    if (detail === 3) {
      const c = s * 22.5;
      const P = (a, b) => F.P(c + a, B + 4.2 + b, CORNER + 0.14);
      flat(out, 'carving', F, c - 2.7, c + 2.7, B + 1.9, B + 6.4, CORNER + 0.08, SHADE);
      quad4(out, 'carving', P(0, -1.9), P(1.9, 0), P(0, 1.9), P(-1.9, 0), WHITE);
    }
    if (s > 0 && detail > 0) pier(out, F, CORNER - 2, CORNER + 1.1, CORNER - 2, CORNER + 1.1, detail);
    // The return wall of the neighbouring arm.
    const c = s * 31.9;
    arcade(out, F, HALF, c, 3, 1.9, [1], detail);
    if (detail > 0) {
      portal(out, F, HALF, c, 0.95, B + 2.8, B + 6.4, [0.6, 0.55], detail, 'glass', PANE);
      for (const t of [-1, 1]) if (detail > 1) relief(out, F, c + t * 2.3 - 0.7, c + t * 2.3 + 0.7, B + 8.2, B + 12, HALF, 1, detail, k + t);
    }
    // Its parapet above the cornice.
    const [a, b] = s > 0 ? [CORNER - 0.5, ARM + 0.2] : [-ARM - 0.2, -CORNER + 0.5];
    fbox(out, 'marble', F, a, b, B + EAVE - 0.1, B + EAVE + 2.3, HALF - 0.7, HALF + 0.05, WHITE);
    if (detail === 3)
      for (let i = 0; i < 4; i++) {
        const u = s * (30.6 + i * 1.45);
        flat(out, 'carving', F, u - 0.5, u + 0.5, B + EAVE + 0.6, B + EAVE + 1.6, HALF + 0.12, SHADE);
      }
  }
}

function body(out, detail) {
  extrude(out, 'marble', BODY, B - 0.6, B + EAVE - 0.05, WALL, { topSlot: 'copper', topColor: COPPER_DARK });
  const y = B + EAVE;
  if (detail === 1) course(out, 'marble', BODY, y - 1.6, y, 0.55, WHITE, { under: false });
  if (detail >= 2) {
    course(out, 'carving', BODY, y - 1.7, y - 1, 0.4, WHITE);
    course(out, 'carving', BODY, y - 1, y, 0.85, WHITE);
    course(out, 'carving', BODY, y - 5, y - 4.7, 0.2, WHITE);
    course(out, 'carving', BODY, B + 6.6, B + 7.2, 0.28, WHITE);
    course(out, 'carving', BODY, B - 0.3, B + 0.9, 0.25, WHITE);
  }
  if (detail === 3)
    for (let k = 0; k < 4; k++) {
      // The little arcaded frieze under the cornice.
      const F = S(k);
      for (const [a, b, d] of [[-14.6, -8.1, ARM], [-5.8, 5.8, ARM], [8.1, 14.6, ARM], [18.4, 26.6, CORNER], [-26.6, -18.4, CORNER], [29.2, 34.6, HALF], [-34.6, -29.2, HALF]]) {
        const n = Math.round((b - a) / 0.62),
          w = (b - a) / n;
        for (let i = 0; i < n; i++) flat(out, 'carving', F, a + (i + 0.24) * w, a + (i + 0.76) * w, y - 3.4, y - 2.3, d + 0.07, DEEP);
      }
    }
}

// ------------------------------------------------------------------------------------- drum, domes and towers

const squeeze = (h) => B + (h > 45 ? 45 + (h - 45) * 0.977 : h);

function cross(out, x, z, y, height, detail) {
  const w = height * 0.022 + 0.05,
    t = w * 0.7;
  // Its arms lie along Z: it shows its face to the northeast and southwest.
  const F = facade([x, z], [0, -1]);
  const box = (u0, u1, y0, y1) => fbox(out, 'gilt', F, u0, u1, y0, y1, -t, t, RIB, { bottom: detail > 1 });
  box(-w, w, y, y + height);
  const m = y + height * 0.66,
    a = height * 0.26;
  box(-a, a, m - w, m + w);
  if (detail < 2) return;
  box(-a * 0.5, a * 0.5, m + height * 0.13 - w * 0.8, m + height * 0.13 + w * 0.8);
  quad4(out, 'gilt', F.P(-a * 0.5, m - height * 0.17 - w, t), F.P(a * 0.5, m - height * 0.22 - w, t), F.P(a * 0.5, m - height * 0.22 + w, t), F.P(-a * 0.5, m - height * 0.17 + w, t), RIB);
  if (detail === 3)
    for (const [u, v] of [[-a, m], [a, m], [0, y + height]])
      box(u - w * 2.6, u + w * 2.6, v - w * 2.6, v + w * 2.6);
  if (detail === 3)
    for (const s of [-1, 1]) {
      const c = y + height * 0.24;
      quad4(out, 'gilt', F.P(0, c - w * 2, t), F.P(s * a * 0.5, c + w * 3, t), F.P(s * a * 0.5, c + w * 5, t), F.P(0, c, t), RIB);
    }
}

/** An onion dome of gores between raised ribs. */
function onion(out, c, profile, gores, detail) {
  const per = pick(detail, 0, 1, 1, 2);
  const n = gores * per;
  round(out, 'gilt', c, profile, n, GOLD, { capTop: false, rotation: Math.PI / 2 });
  if (detail < 2) return;
  const wide = profile.reduce((m, p) => Math.max(m, p[1]), 0) * (gores > 12 ? 0.02 : 0.035);
  for (let g = 0; g < gores; g++) {
    const a = (g / gores) * TAU;
    const F = radial(c, 0, a);
    for (let i = 0; i + 1 < profile.length; i++) {
      const [y0, r0] = profile[i],
        [y1, r1] = profile[i + 1];
      const w0 = Math.min(wide, r0 * 0.09),
        w1 = Math.min(wide, r1 * 0.09);
      const h = wide * (gores > 12 ? 0.75 : 0.35);
      quad4(out, 'gilt', F.P(-w0, y0, r0 + h), F.P(w0, y0, r0 + h), F.P(w1, y1, r1 + h), F.P(-w1, y1, r1 + h), RIB);
      if (detail < 3 || gores <= 12) continue;
      quad4(out, 'gilt', F.P(-w0, y0, r0 - 0.1), F.P(-w0, y0, r0 + h), F.P(-w1, y1, r1 + h), F.P(-w1, y1, r1 - 0.1), GOLD_DARK);
      quad4(out, 'gilt', F.P(w0, y0, r0 + h), F.P(w0, y0, r0 - 0.1), F.P(w1, y1, r1 - 0.1), F.P(w1, y1, r1 + h), GOLD_DARK);
    }
  }
}

const MAIN = [[64.6, 14.2], [66.6, 14.8], [68.9, 15.05], [71.2, 15], [73.4, 14.6], [75.3, 13.9], [77, 12.8], [78.9, 11.1], [80.6, 9.15], [82.4, 7.05], [84.2, 5], [85.6, 3.95], [86.5, 3.5]];
const SMALL = [[50.6, 4.3], [51.9, 4.85], [53.2, 5.08], [54.3, 5.05], [55.2, 4.7], [56.1, 4.1], [57.1, 3.15], [58.1, 2.2], [58.7, 1.7]];

function drum(out, detail) {
  const O = [0, 0];
  const y = squeeze;
  const n = pick(detail, 8, 16, 32, 64);
  const turn = { rotation: n >= 32 ? 0 : Math.PI / n, capTop: false };
  // A square roof, a white octagon and its sloping copper skirt under the drum.
  extrude(out, 'copper', [[-20.4, -20.4], [20.4, -20.4], [20.4, 20.4], [-20.4, 20.4]], y(38), y(43.1), COPPER_DARK);
  prism(out, 'marble', O, 8, [[y(43), 19], [y(44.5), 19]], WHITE, { capTop: false });
  prism(out, 'copper', O, 8, [[y(44.3), 19.7], [y(46.4), 15.8]], COPPER, { capTop: false, capBottom: detail > 1 });
  if (detail < 2) round(out, 'marble', O, [[y(45.4), 16.1], [y(47), 15.9], [y(59.6), 15.6], [y(62), 16.9], [y(63.6), 16.9], [y(64), 15.8], [y(66.4), 15.6]], pick(detail, 12, 16), WHITE, { capTop: false });
  else {
    round(out, 'marble', O, [[y(45.2), 16.2], [y(46.9), 16.2], [y(47.2), 15.35], [y(59.3), 15.35]], n, WALL, turn);
    round(out, 'carving', O, [[y(59.2), 15.4], [y(59.5), 15.95], [y(60.1), 15.95], [y(60.3), 15.6], [y(61.9), 15.6], [y(62), 16.8], [y(62.9), 17.1], [y(63.4), 17.1], [y(63.7), 15.9], [y(64.4), 15.6]].filter((_, i) => detail === 3 || ![1, 2, 3, 6, 9].includes(i)), n, WHITE, turn);
  }
  // The arcade: every other arch holds a window.
  const N = 32;
  const pitch = 2 * 15.35 * Math.tan(Math.PI / N);
  for (let i = 0; i < N; i++) {
    const F = radial(O, 15.35, (i / N) * TAU);
    if (i % 2 === 0 && detail > 0) {
      if (detail === 1) {
        pane(out, 'glass', F, 0, y(48.2), 1, y(55.2), 0.5, 2, PANE);
      } else {
        pane(out, 'glass', F, 0, y(48.3), 0.92, y(55.4), 0.06, pick(detail, 0, 0, 4, 8), PANE);
        const bars = pick(detail, 0, 0, 2, 6);
        for (let j = 1; j <= bars; j++) flat(out, 'bronze', F, -0.92, 0.92, y(48.3 + (j * 7.2) / (bars + 0.4)) - 0.05, y(48.3 + (j * 7.2) / (bars + 0.4)) + 0.05, 0.12, BAR);
        if (detail === 3) for (const x of [-0.92, -0.35, 0.31, 0.84]) flat(out, 'bronze', F, x, x + 0.08, y(48.3), y(55.5), 0.12, BAR);
      }
    }
    if (detail < 2) continue;
    const m = pick(detail, 0, 0, 4, 8);
    band(out, 'carving', F, 0, y(55.7), head(pitch / 2 - 0.42, pitch / 2 - 0.42, m), head(pitch / 2, pitch / 2, m), 0, 0.42, WHITE, { soffit: false, rim: detail === 3 });
    const G = radial(O, 15.4, ((i + 0.5) / N) * TAU);
    if (detail === 2) bump(out, 'carving', G, -0.26, 0.26, y(47.2), y(55.7), -0.1, 0.42, WHITE, { top: false });
    else colonnette(out, G, 0, y(47.8), y(55.8), 0.3, -0.05);
  }
  // Brackets under the cornice.
  if (detail === 3)
    for (let i = 0; i < 48; i++) {
      const F = radial(O, 15.6, ((i + 0.5) / 48) * TAU);
      bump(out, 'carving', F, -0.24, 0.24, y(60.9), y(62), -0.1, 1, SHADE, { top: false, under: true });
      flat(out, 'carving', F, 0.45, 1.6, y(60.6), y(61.7), 0.12, DEEP);
    }
  // The ring of scalloped kokoshniks from which the dome rises.
  if (detail > 0)
    for (let i = 0; i < 24; i++) {
      const F = radial(O, 15.95, (i / 24) * TAU);
      // A closed white band with round scallops: they part only in the upper half, each with a slight point.
      const m = pick(detail, 0, 6, 6, 10);
      const y0 = y(63.5);
      const spring = y0 + 1.55;
      const outer = head(2.09, 1.9, m, 0.3);
      const stem = (points, low) => [[points[0][0], low - spring], ...points, [points.at(-1)[0], low - spring]];
      if (detail < 3) {
        field(out, 'carving', F, 0, spring, stem(outer, y0), 0, WHITE);
        if (detail === 2) field(out, 'carving', F, 0, spring, stem(head(1.5, 1.35, 6), y0 + 0.5), 0.12, SHADE);
        continue;
      }
      const inner = head(1.68, 1.5, m);
      band(out, 'carving', F, 0, spring, inner, outer, -0.9, 0.12, WHITE, { soffit: false, rimSlot: 'gilt', rimColor: GOLD });
      for (const s of [-1, 1]) flat(out, 'carving', F, s < 0 ? -2.09 : 1.68, s < 0 ? -1.68 : 2.09, y0 + 0.4, spring, 0.12, WHITE);
      flat(out, 'carving', F, -2.09, 2.09, y0, y0 + 0.4, 0.12, WHITE);
      field(out, 'carving', F, 0, spring, stem(inner, y0 + 0.4), -0.02, WHITE);
      for (let q = 0; q < 7; q++) {
        const a = (Math.PI * (q + 0.5)) / 7;
        const P = (r, b) => F.P(r * Math.cos(b), y0 + 0.75 + r * 1.35 * Math.sin(b), 0.06);
        tri(out, 'carving', P(0.3, a), P(1.35, a - 0.17), P(1.35, a + 0.17), DEEP);
      }
    }
  const top = MAIN.map(([h, r]) => [y(h), r]);
  if (detail === 0) round(out, 'gilt', O, [0, 2, 4, 6, 8, 10, 12].map((i) => top[i]), 12, GOLD, { capTop: false });
  else onion(out, O, detail < 3 ? top.filter((_, i) => i % 2 === 0) : top, detail === 1 ? 16 : 24, detail);
  const s = pick(detail, 6, 8, 12, 24);
  round(out, 'gilt', O, [[y(86.2), 3.5], [y(86.6), 3.7], [y(87), 3.3], [y(87.9), 2.4], [y(88.8), 1.35], [y(89.8), 0.75], [y(91.2), 0.5], [y(92.1), 0.5]].filter((_, i) => detail > 1 || i % 2 === 1), s, RIB, { capTop: false });
  if (detail === 3)
    for (let i = 0; i < 24; i++) {
      // The leafy collar where the ribs meet.
      const F = radial(O, 0, ((i + 0.5) / 24) * TAU);
      quad4(out, 'gilt', F.P(0, y(83.4), 5.95), F.P(0.45, y(84.9), 4.9), F.P(0, y(86.4), 3.9), F.P(-0.45, y(84.9), 4.9), GOLD_DARK);
    }
  round(out, 'gilt', O, [[y(91.9), 0.4], [y(92.6), 0.95], [y(93.2), 1.05], [y(93.8), 0.9], [y(94.3), 0.3]], pick(detail, 5, 6, 8, 14), GOLD);
  cross(out, 0, 0, y(94.1), y(102.4) - y(94.1), detail);
}

function belfry(out, x, z, detail) {
  const c = [x, z];
  const y = squeeze;
  const R = 4.85;
  prism(out, 'marble', c, 8, [[y(EAVE - 0.6), R + 0.15], [y(38.4), R + 0.15]], WHITE, { capTop: false });
  prism(out, 'copper', c, 8, [[y(38.2), R + 0.3], [y(38.4), R + 0.75], [y(38.7), R + 0.7], [y(39), R]].filter((_, i) => detail > 1 || i % 2), COPPER, { capTop: true });
  if (detail < 2) {
    prism(out, 'marble', c, 8, [[y(38.8), R], [y(49.6), R], [y(50), R + 0.5], [y(50.8), R + 0.5]], WHITE);
    if (detail === 1) for (let k = 0; k < 4; k++) pane(out, 'glass', radial(c, R, (k * Math.PI) / 2), 0, y(40.7), 1.35, y(45.8), 0.12, 2, DARK);
  } else {
    const w = R * Math.tan(E8);
    const half = 1.3,
      spring = y(45.8),
      sill = y(40.7),
      lintel = y(49.4);
    const n = pick(detail, 0, 0, 4, 8);
    for (let i = 0; i < 8; i++) {
      const F = radial(c, R, i * 2 * E8);
      if (i % 2) {
        flat(out, 'marble', F, -w, w, y(38.8), lintel, 0, WHITE);
        // Blind panels between corner strips.
        for (const [a, b] of [[y(40.9), y(44.6)], [y(45.3), y(48.4)]]) {
          flat(out, 'carving', F, -0.75, 0.75, a, b, 0.07, SHADE);
          if (detail === 3) for (const s of [-1, 1]) bump(out, 'carving', F, s * 0.95 - 0.2, s * 0.95 + 0.2, a, b, 0, 0.22, WHITE, { under: true });
        }
        continue;
      }
      // An open arch: jambs, sill wall, and the wall over the head.
      flat(out, 'marble', F, -w, -half, y(38.8), spring, 0, WHITE);
      flat(out, 'marble', F, half, w, y(38.8), spring, 0, WHITE);
      flat(out, 'marble', F, -half, half, y(38.8), sill, 0, WHITE);
      const arch = head(half, half, n);
      for (let j = 0; j < n; j++) {
        const q = (p) => [Math.min(w, Math.max(-w, (p[0] / half) * w)), lintel - spring];
        const [a, b] = [arch[j], arch[j + 1]];
        const at = (p, d = 0) => F.P(p[0], spring + p[1], d);
        quad4(out, 'marble', at(a), at(b), at(q(b)), at(q(a)), WHITE);
        quad4(out, 'marble', at(a, -0.8), at(b, -0.8), at(b), at(a), SHADE);
      }
      // Fill the triangles beside the springing.
      tri(out, 'marble', F.P(-w, spring, 0), F.P(-half, spring, 0), F.P(-w, lintel, 0), WHITE);
      tri(out, 'marble', F.P(half, spring, 0), F.P(w, spring, 0), F.P(w, lintel, 0), WHITE);
      for (const s of [-1, 1]) {
        const p = [F.P(s * half, sill, 0), F.P(s * half, sill, -0.8), F.P(s * half, spring, -0.8), F.P(s * half, spring, 0)];
        quad4(out, 'marble', ...(s < 0 ? p : p.reverse()), SHADE);
      }
      quad4(out, 'marble', F.P(-half, sill, 0), F.P(half, sill, 0), F.P(half, sill, -0.8), F.P(-half, sill, -0.8), WHITE);
      band(out, 'carving', F, 0, spring, arch, head(half + 0.4, half + 0.4, n), 0, 0.2, WHITE, { soffit: false });
      flat(out, 'bronze', F, -half, half, sill, sill + 1.1, -0.5, BRONZE_DARK);
      flat(out, 'carving', F, -half, half, y(39.3), y(40.4), 0.06, SHADE);
    }
    prism(out, 'marble', c, 8, [[sill - 0.2, R - 0.3]].concat([[sill - 0.1, R - 0.3]]), DEEP, { capTop: true });
    prism(out, 'carving', c, 8, [[lintel - 0.1, R - 0.4], [lintel, R + 0.12], [y(49.9), R + 0.15], [y(50.1), R + 0.6], [y(50.8), R + 0.65]], WHITE, { capTop: true, capBottom: true });
    // The bell.
    round(out, 'bronze', c, [[y(43.2), 1.7], [y(43.9), 1.35], [y(45.8), 0.95], [y(46.7), 0.75], [y(47), 0.2]], pick(detail, 0, 0, 6, 12), rgb('5f5540'), { capBottom: true });
    round(out, 'bronze', c, [[y(46.8), 0.16], [y(49.6), 0.16]], 4, DARK, { capTop: false });
  }
  const top = SMALL.map(([h, r]) => [y(h), r]);
  if (detail === 0) round(out, 'gilt', c, [0, 2, 4, 6, 8].map((i) => top[i]), 6, GOLD, { capTop: false });
  else onion(out, c, detail < 3 ? top.filter((_, i) => i % 2 === 0) : top, detail === 1 ? 8 : 12, detail);
  round(out, 'gilt', c, [[y(58.5), 1.75], [y(58.8), 1.8], [y(59.4), 1.1], [y(60.2), 0.45], [y(61.4), 0.3]].filter((_, i) => detail > 2 || i % 2 === 0), pick(detail, 4, 5, 6, 12), RIB, { capTop: false });
  round(out, 'gilt', c, [[y(61.2), 0.2], [y(61.8), 0.64], [y(62.4), 0.6], [y(62.8), 0.1]].filter((_, i) => detail > 1 || i !== 2), pick(detail, 4, 4, 5, 8), GOLD);
  cross(out, x, z, y(62.6), y(67.6) - y(62.6), detail);
}

/** The covered viewing gallery round the roof between the belfries. */
function gallery(out, detail) {
  const y = squeeze;
  const ring = outwardRing([[-CUBE, -CUBE], [CUBE, -CUBE], [CUBE, CUBE], [-CUBE, CUBE]]);
  extrude(out, 'marble', ring, y(27), y(38.5), WALL, { topSlot: 'copper', topColor: COPPER_DARK });
  if (detail > 0) course(out, 'copper', ring, y(38.3), y(38.8), 0.45, COPPER);
  for (let k = 0; k < 4; k++) {
    const F = S(k);
    const w = 18.6;
    // The canopy: a sloping roof on thin posts, open below.
    const [a, b] = [CUBE + 0.4, 20.2];
    quad4(out, 'copper', F.P(-w, y(41.9), a), F.P(w, y(41.9), a), F.P(b, y(43.3), b), F.P(-b, y(43.3), b), COPPER_DARK);
    if (detail === 0) {
      flat(out, 'gilt', F, -w, w, y(38.6), y(41.9), CUBE, COPPER_DARK);
      continue;
    }
    quad4(out, 'copper', F.P(-b, y(43), b), F.P(b, y(43), b), F.P(w, y(41.6), a), F.P(-w, y(41.6), a), COPPER_DARK);
    flat(out, 'gilt', F, -w, w, y(41.5), y(41.95), a + 0.02, GOLD_DARK);
    if (detail === 1) {
      flat(out, 'gilt', F, -w, w, y(38.6), y(40.4), CUBE - 0.1, GOLD_DARK);
      continue;
    }
    fbox(out, 'gilt', F, -w, w, y(38.7), y(39.1), CUBE - 0.5, CUBE + 0.1, GOLD_DARK);
    fbox(out, 'gilt', F, -w, w, y(40.1), y(40.45), CUBE - 0.5, CUBE + 0.1, GOLD, { bottom: true });
    const n = pick(detail, 0, 0, 12, 46);
    for (let i = 0; i < n; i++) {
      const u = -w + ((i + 0.5) / n) * 2 * w;
      const h = pick(detail, 0, 0, 0.7, 0.17);
      bump(out, 'gilt', F, u - h, u + h, y(39.1), y(40.1), CUBE - 0.4, CUBE - 0.02, GOLD, { top: false });
    }
    const posts = detail === 3 ? 8 : 4;
    for (let i = 0; i <= posts; i++) {
      const u = -w + 0.3 + (i / posts) * (2 * w - 0.6);
      fbox(out, 'gilt', F, u - 0.14, u + 0.14, y(38.7), y(41.8), CUBE - 0.4, CUBE - 0.12, GOLD_DARK);
    }
  }
}

// ------------------------------------------------------------------------------------- the terrace

const TERRACE = [[-42.3, -80.5], [42.4, -80.7], [42, -67], [61.8, -67.3], [67.1, -61.3], [79.9, -61.3], [80.4, -23.2], [91.9, -23.5], [92, -9.9], [98.3, -3.9], [98.5, 4.1], [92.2, 10.1], [92.4, 23.8], [80.9, 24], [81.5, 67.4], [66.5, 79.8], [44.1, 80.1], [44.5, 108.1], [39, 113.5], [30.5, 113.6], [25.9, 108.6], [14, 108.5], [14, 91.3], [7.3, 91.3], [7.3, 118.2], [-4.4, 118.3], [-4.4, 91.3], [-11.2, 91.3], [-11.2, 108.8], [-23.6, 109.2], [-28.3, 113], [-37.6, 113], [-41.6, 108.7], [-41.6, 67.8], [-59.7, 68.1], [-66, 62.2], [-77.7, 62.3], [-78.3, 13.7], [-73.1, 13.6], [-73.1, -13.1], [-78.2, -13.1], [-78.6, -54.5], [-73.1, -59.9], [-66.2, -59.5], [-60, -65.7], [-42.3, -66.3]];
const LOWER = [[-79.8, -53.3], [-102.3, -30.8], [-101.8, -8], [-99.5, -5.7], [-97.6, -5.3], [-90.7, -5.3], [-90.6, 6.8], [-96.7, 7], [-100, 8.5], [-101.3, 11.6], [-100.3, 56.3], [-94.5, 56.2], [-94.4, 62.5], [-88.4, 62.4], [-88.2, 69.8], [-82.4, 70], [-77.8, 74.7], [-79.9, 77], [-76.5, 80.4], [-41.5, 80.1], [-41.5, 67], [-60, 67.4], [-66.2, 61.4], [-77, 61.4], [-77.4, 13], [-72.5, 13], [-72.5, -12.4], [-77.4, -12.4], [-77.8, -52]];

/** A flight going down along the elevation's own outward direction. */
function flight(out, slot, F, a, b, d0, y0, d1, y1, steps, color, sides = false) {
  if (sides)
    for (const [u, turn] of [[a, 1], [b, -1]]) {
      const p = [F.P(u, y1 - 4, d0 - 0.1), F.P(u, y1 - 4, d1), F.P(u, y1, d1), F.P(u, y0, d0 - 0.1)];
      quad4(out, slot, ...(turn > 0 ? p : p.reverse()), WALL_GRANITE);
    }
  if (steps < 2) {
    quad4(out, slot, F.P(a, y1, d1), F.P(b, y1, d1), F.P(b, y0, d0), F.P(a, y0, d0), color);
    return;
  }
  for (let i = 0; i < steps; i++) {
    const p = d0 + ((d1 - d0) * i) / steps,
      q = d0 + ((d1 - d0) * (i + 1)) / steps;
    const h = y0 + ((y1 - y0) * (i + 1)) / steps,
      g = y0 + ((y1 - y0) * i) / steps;
    flat(out, slot, F, a, b, h, g, p, color);
    quad4(out, slot, F.P(a, h, q), F.P(b, h, q), F.P(b, h, p), F.P(a, h, p), color);
  }
}

/** A balustrade along an open line of points at height y. */
function balustrade(out, points, y, detail, slot = 'granite', color = PALE) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [p, q] = [points[i], points[i + 1]];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const F = facade(p, [q[0] - p[0], q[1] - p[1]]);
    if (detail === 1) {
      flat(out, slot, F, 0, L, y - 0.05, y + 1.1, -0.05, color);
      continue;
    }
    if (detail === 2) {
      fbox(out, slot, F, 0, L, y - 0.05, y + 1.05, -0.65, -0.1, color);
      flat(out, slot, F, 0.4, L - 0.4, y + 0.3, y + 0.85, 0.02, SHADE);
      continue;
    }
    fbox(out, slot, F, 0, L, y - 0.05, y + 0.25, -0.75, -0.25, color);
    fbox(out, slot, F, 0, L, y + 0.85, y + 1.1, -0.78, -0.22, color, { bottom: true });
    const n = Math.max(1, Math.round(L / 1.5));
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) / n) * L;
      flat(out, slot, F, u - 0.25, u + 0.25, y + 0.25, y + 0.85, -0.5, color);
    }
    const m = Math.max(1, Math.round(L / 9));
    for (let j = 0; j < m; j++) fbox(out, slot, F, (j / m) * L - 0.02, (j / m) * L + 0.6, y - 0.05, y + 1.25, -0.85, -0.15, color);
  }
}

/** A bronze lamp standard on the terrace. */
function lamp(out, x, z, y, height, detail, { heads = 4, crossed = false } = {}) {
  const c = [x, z];
  const color = crossed ? rgb('82827c') : rgb('3c403d');
  const s = pick(detail, 0, 4, 4, 6);
  round(out, 'bronze', c, [[y, height * 0.09], [y + height * 0.12, height * 0.08], [y + height * 0.14, height * 0.035], [y + height * 0.62, height * 0.026], [y + height * 0.9, height * 0.045], [y + height, 0.03]].filter((_, i) => detail === 3 || i % 2 === 0 || i === 5), s, color, { capTop: false });
  if (crossed) cross(out, x, z, y + height, height * 0.13, 1);
  if (detail < 3) return;
  for (let i = 0; i < heads; i++) {
    const a = (i / heads) * TAU + 0.6;
    const F = facade(c, [Math.cos(a), Math.sin(a)]);
    const r = height * 0.11,
      h = y + height * 0.66,
      w = height * 0.026;
    quad4(out, 'bronze', F.P(0, h - 0.2, 0), F.P(r, h - 0.2, 0), F.P(r, h, 0), F.P(0, h + 0.1, 0), color);
    round(out, 'glass', F.P(r, 0, 0).filter((_, q) => q !== 1), [[h, w * 0.6], [h + w * 2.6, w * 1.2], [h + w * 3.6, 0.03]], 4, rgb('d9d3bd'), { capBottom: true });
  }
}

/** A small stone pavilion with arched doors. */
function pavilion(out, x, z, w, l, h, detail) {
  const ring = [[x - w / 2, z - l / 2], [x + w / 2, z - l / 2], [x + w / 2, z + l / 2], [x - w / 2, z + l / 2]];
  extrude(out, 'marble', ring, T - 0.2, T + h, PALE, { topSlot: 'copper', topColor: COPPER_DARK });
  if (detail < 2) return;
  if (detail === 3) course(out, 'carving', ring, T + h - 0.6, T + h + 0.15, 0.3, WHITE);
  for (let k = 0; k < 4; k++) {
    const F = radial([x, z], k % 2 ? w / 2 : l / 2, (k * Math.PI) / 2);
    portal(out, F, 0, 0, 0.9, T, T + h * 0.45, [0.35], detail === 3 ? 2 : 1, 'glass', PANE);
  }
}

function terrace(out, detail) {
  const steps = (n) => pick(detail, 1, 1, Math.max(4, Math.round(n / 3)), n);
  extrude(out, 'granite', TERRACE, -4, T, WALL_GRANITE, { topColor: PAVING });
  if (detail === 0) return;
  extrude(out, 'granite', LOWER, -1, 5.35, WALL_GRANITE, { topColor: rgb('8f9478') });
  // Stairs: down to the embankment either side of the bridge, to the lower terrace and to Volkhonka.
  const river = S(0);
  for (const [a, b] of [[-11.2, -4.4], [7.3, 14]]) {
    flight(out, 'granite', river, a, b, 91.2, T, 122.4, 0, steps(36), rgb('9c958c'));
    for (const x of [a, b]) {
      // Sloping parapets.
      const F = facade([x + (x === a ? 0.02 : -0.5), 0], [0, -1]);
      const P = (z, y, d) => F.P(-z, y, d);
      const q = [[91.2, T + 1], [91.2, -4], [122.6, -4], [122.6, 1]];
      quad4(out, 'granite', ...[q[3], q[2], q[1], q[0]].map(([z, y]) => P(z, y, 0.48)).reverse(), WALL_GRANITE);
      quad4(out, 'granite', ...[q[3], q[2], q[1], q[0]].map(([z, y]) => P(z, y, 0)), WALL_GRANITE);
      quad4(out, 'granite', P(122.6, 1, 0.48), P(91.2, T + 1, 0.48), P(91.2, T + 1, 0), P(122.6, 1, 0), PALE);
      quad4(out, 'granite', P(122.6, -4, 0), P(122.6, -4, 0.48), P(122.6, 1, 0.48), P(122.6, 1, 0), WALL_GRANITE);
    }
  }
  flight(out, 'granite', S(3), -13.1, 13.65, 73, T, 82, 5.35, steps(14), rgb('9c958c'), true);
  flight(out, 'granite', S(2), -11, 11, 80.5, T, 89.5, 4.6, steps(16), rgb('9c958c'), true);
  // The carriage ramp curling down at the west corner.
  const inner = [[-73.1, -59.9], [-77.5, -63.8], [-81.5, -69.2], [-84.5, -76.9], [-85.1, -81.8], [-83.3, -91.8], [-77.7, -100.3], [-69.7, -106.1]];
  const outer = [[-79, -54], [-86, -59.8], [-90.5, -67.5], [-93.4, -77.6], [-93.6, -84.5], [-90.4, -97.7], [-83.4, -108], [-74.7, -114.7]];
  const h = (j) => T - (j / 7) * 2.6;
  const v = (p, y) => [p[0], y, p[1]];
  const foot = 1.5;
  // Each side is a wall 0.35 m thick, its parapet 0.9 m above the road.
  const inset = (p, q) => {
    const k = 0.35 / Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  };
  for (let i = 0; i < 7; i++) {
    const [a, b, c, d] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    const [ai, bi, ci, di] = [inset(a, c), inset(b, d), inset(c, a), inset(d, b)];
    const [y, Y] = [h(i), h(i + 1)];
    quad4(out, 'granite', v(ci, y), v(ai, y), v(bi, Y), v(di, Y), PAVING);
    quad4(out, 'granite', v(a, foot), v(b, foot), v(b, Y + 0.9), v(a, y + 0.9), WALL_GRANITE);
    quad4(out, 'granite', v(d, foot), v(c, foot), v(c, y + 0.9), v(d, Y + 0.9), WALL_GRANITE);
    quad4(out, 'granite', v(bi, Y), v(ai, y), v(ai, y + 0.9), v(bi, Y + 0.9), WALL_GRANITE);
    quad4(out, 'granite', v(ci, y), v(di, Y), v(di, Y + 0.9), v(ci, y + 0.9), WALL_GRANITE);
    quad4(out, 'granite', v(ai, y + 0.9), v(a, y + 0.9), v(b, Y + 0.9), v(bi, Y + 0.9), PALE);
    quad4(out, 'granite', v(c, y + 0.9), v(ci, y + 0.9), v(di, Y + 0.9), v(d, Y + 0.9), PALE);
  }
  {
    // The lower end, below the road and at the two wall heads.
    const [b, d] = [inner[7], outer[7]];
    const [bi, di] = [inset(b, d), inset(d, b)];
    quad4(out, 'granite', v(b, foot), v(d, foot), v(d, h(7)), v(b, h(7)), WALL_GRANITE);
    for (const [p, q] of [[b, bi], [di, d]]) quad4(out, 'granite', v(p, h(7)), v(q, h(7)), v(q, h(7) + 0.9), v(p, h(7) + 0.9), WALL_GRANITE);
  }
  // White balustrades along every edge but the stairs.
  const ring = outwardRing(TERRACE);
  const open = (p, q) => {
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    return (m[0] > -12 && m[0] < 15 && m[1] > 90) || (m[0] < -72 && Math.abs(m[1]) < 13);
  };
  for (let i = 0; i < ring.length; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % ring.length]];
    if (open(p, q)) continue;
    if (p[1] < -80 && q[1] < -80) {
      const s = Math.sign(q[0] - p[0]);
      balustrade(out, [p, [-11 * s, -80.6]], T, detail);
      balustrade(out, [[11 * s, -80.6], q], T, detail);
    } else balustrade(out, [p, q], T, detail);
  }
  for (const x of [-4.4, 7.3]) balustrade(out, x < 0 ? [[x, 91.3], [x, 118.2]] : [[x, 118.2], [x, 91.3]], T, detail);
  // Arched doors and windows in the wall over the embankment.
  if (detail >= 2) {
    for (const x of [-33, 34.7]) portal(out, S(0), x < 0 ? 113.02 : 113.55, x, 2.1, 0, 4, [0.7], detail, 'bronze', DOOR);
    for (const x of [-18, 20]) portal(out, S(0), x < 0 ? 109.05 : 108.6, x, 0.9, 2.6, 5, [0.4], detail, 'glass', PANE);
    for (const z of [32, 40, 48, 56]) portal(out, S(1), 81.15, -z, 0.9, 6, 7.6, [0.4], detail, 'glass', PANE);
  }
  // The red granite plinth and the steps up to the doors.
  const base = offset(BODY, 3.4);
  extrude(out, 'granite', base, T - 0.3, B, RED_GRANITE, { topColor: rgb('a08c84') });
  for (let k = 0; k < 4; k++) {
    const F = S(k);
    flight(out, 'granite', F, -HALF - 1.4, HALF + 1.4, ARM + 3.4, B, ARM + 8.6, T, steps(12), rgb('94766c'));
    if (detail < 2) continue;
    for (const s of [-1, 1]) {
      fbox(out, 'granite', F, s * (HALF + 3.2) - 1.8, s * (HALF + 3.2) + 1.8, T - 0.1, B, ARM + 3, ARM + 8.8, RED_GRANITE);
      const p = F.P(s * (HALF + 3.2), 0, ARM + 6.4);
      lamp(out, p[0], p[2], B, 10.5, detail, { crossed: true });
    }
  }
  for (const [x, z] of [[-56, -56], [59, -57.3], [58.5, 59], [-56.4, 57.9]]) {
    if (detail < 3) {
      round(out, 'bronze', [x, z], [[T, 2.4], [T + 4.2, 1.7], [T + 4.4, 0.5], [T + 11, 0.35], [T + 12.4, 0.8], [T + 13.5, 0.2]].filter((_, i) => detail === 2 || i % 2 === 0), pick(detail, 0, 4, 6), rgb('3c403d'));
      continue;
    }
    prism(out, 'bronze', [x, z], 8, [[T - 0.1, 2.5], [T + 0.8, 2.5], [T + 1, 1.9], [T + 3.6, 1.7], [T + 4, 2.1], [T + 4.4, 1.2]], rgb('3c403d'));
    lamp(out, x, z, T + 4.2, 9.5, detail, { heads: 6 });
  }
  if (detail > 1) for (const x of [-17.2, 17]) {
    prism(out, 'marble', [x, -76.4], 8, [[T - 0.1, 2.4], [T + 2.6, 2.4], [T + 2.7, 2.8], [T + 3, 2.8]], PALE);
    prism(out, 'copper', [x, -76.4], 8, [[T + 3, 2.6], [T + 4.2, 0.1]], COPPER_DARK, { capTop: false });
  }
  pavilion(out, 49.2, -63, 10.2, 5.6, 4.5, detail);
  pavilion(out, -49.4, -62.2, 9.8, 5.4, 4.5, detail);
  pavilion(out, 38.6, 77.6, 8.4, 9.6, 4.5, detail);
  pavilion(out, -37.6, 80.6, 5.4, 5.8, 3, detail);
  pavilion(out, 71.2, 0.9, 5, 11.2, 3.4, detail);
}

function build(out, detail) {
  terrace(out, detail);
  body(out, detail);
  for (let k = 0; k < 4; k++) elevation(out, k, detail);
  gallery(out, detail);
  drum(out, detail);
  for (const x of [-TOWER, TOWER]) for (const z of [-TOWER, TOWER]) belfry(out, x, z, detail);
}

/** Far off: the terrace, the cross with its gables, four belfries, the drum and the domes. */
function skyline(out) {
  const y = squeeze;
  const far = [[-42, -80.6], [42.4, -80.6], [66, -62], [80, -60], [81, -23], [96, 0], [81, 24], [81.5, 67.4], [44.3, 80], [44.5, 110], [-41.6, 110], [-41.6, 68], [-77.7, 62], [-78.5, -55]];
  extrude(out, 'granite', far, -4, T, WALL_GRANITE, { topColor: PAVING });
  extrude(out, 'granite', [[-42, -19], [-19, -42], [19, -42], [42, -19], [42, 19], [19, 42], [-19, 42], [-42, 19]], T - 0.3, B, RED_GRANITE);
  extrude(out, 'marble', BODY, B - 0.6, B + EAVE, WHITE, { topSlot: 'copper', topColor: COPPER_DARK });
  const square = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]];
  extrude(out, 'marble', square(CUBE), y(28), y(38.6), WHITE, { top: false });
  extrude(out, 'copper', square(CUBE), y(38.6), y(42.5), COPPER_DARK);
  for (let k = 0; k < 4; k++) {
    const F = S(k);
    const roof = (u, half, tip, d, n) => {
      const h = head(half, tip, n);
      field(out, 'marble', F, u, B + EAVE - 0.1, h, d, WHITE);
      for (let i = 0; i < n; i++) quad4(out, 'copper', F.P(u + h[i][0], B + EAVE + h[i][1], d), F.P(u + h[i + 1][0], B + EAVE + h[i + 1][1], d), F.P(u + h[i + 1][0], B + EAVE + h[i + 1][1], CUBE - 0.5), F.P(u + h[i][0], B + EAVE + h[i][1], CUBE - 0.5), COPPER);
    };
    roof(0, 7.2, 10, ARM + 0.2, 4);
    for (const s of [-1, 1]) {
      roof(s * 11.7, 5, 6.8, ARM + 0.2, 2);
      roof(s * 23, 5.6, 6.8, CORNER + 0.2, 2);
      flat(out, 'glass', F, s * 11.35 - 1, s * 11.35 + 1, B + 14.5, B + 22.4, ARM + 0.3, PANE);
    }
    flat(out, 'glass', F, -3.2, 3.2, B + 14.5, B + 22.4, ARM + 0.3, rgb('8b8f92'));
  }
  round(out, 'marble', [0, 0], [[y(42), 15.9], [y(60), 15.5], [y(62), 17], [y(66.6), 15.7]], 12, WHITE, { capTop: false });
  round(out, 'gilt', [0, 0], [0, 2, 4, 6, 8, 10, 12].map((i) => [y(MAIN[i][0]), MAIN[i][1]]), 12, GOLD, { capTop: false });
  round(out, 'gilt', [0, 0], [[y(86.4), 3.5], [y(89.5), 0.7], [y(93), 1], [y(94), 0.4], [y(102.4), 0.25]], 5, RIB, { capTop: false });
  for (const x of [-TOWER, TOWER])
    for (const z of [-TOWER, TOWER]) {
      round(out, 'marble', [x, z], [[y(28), 5.2], [y(50.8), 5.3]], 6, WHITE);
      round(out, 'gilt', [x, z], [[y(50.6), 4.3], [y(53.4), 5.1], [y(56), 4.2], [y(58.8), 1.7], [y(61), 0.35], [y(67.4), 0.12]], 5, GOLD, { capTop: false });
    }
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['marble', 'carving', 'granite', 'copper', 'gilt', 'bronze', 'glass'] });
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
