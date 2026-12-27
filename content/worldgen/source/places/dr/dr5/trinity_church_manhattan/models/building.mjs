/**
 * Trinity Church, Broadway at Wall Street (Richard Upjohn, 1839-1846): the brownstone tower with its paneled
 * angle buttresses, diamond clocks and paired belfry lights under a crocketed octagonal spire and gilt
 * cross; the battlemented, pinnacled nave and aisles; the gabled chancel wall over the sacristy; All
 * Saints' Chapel to the north and the Manning wing to the south.
 *
 * Frame (footprint.json): the origin lies in the tower, +X runs from Broadway to Trinity Place and +Z to
 * the north, so the tower front faces -X. Plan from the mapped parts; heights of the front read from a
 * photograph down Wall Street, scaled by the mapped plan. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  gilt: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.6 },
};

const STONE = rgb('a0867a'),
  PALE = rgb('b59d8d'),
  SHADE = rgb('75635a'),
  DEEP = rgb('3a2f2a');
const ROOF = rgb('8f827b'),
  LEAD = rgb('9ba09f');
const GLASS = rgb('343a42'),
  LOUVRE = rgb('41342d'),
  DOOR = rgb('4b3426'),
  GILT = rgb('d2a84a');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/**
 * A pointed window: dark glass, a moulded frame, `lights` lights with their own arched heads and a ring
 * of tracery above them; `hood` is the height of an ogee hood's finial.
 */
function win(out, F, { u, low, half, spring, rise, lights = 1, hood, transom, glass = GLASS, frame = 0.26, round }, detail) {
  const steps = [1, 2, 3, 5][detail];
  const o = arch({ u, half, low, spring, rise, round }, steps);
  pane(out, 'glass', F, o, 0.05, glass);
  const top = rise ?? (round ? half : half * 1.4);
  if (detail < 2) return;
  const wide = arch({ u, half: half + frame, low: low - 0.12, spring, rise: top + frame * 1.2, round }, steps);
  band(out, 'trim', F, o, wide, 0.2, PALE);
  if (detail === 3) {
    reveal(out, 'trim', F, o, o, 0.2, 0.05, SHADE);
    reveal(out, 'trim', F, wide, wide, 0, 0.2, PALE);
    fbox(out, 'trim', F, u - half - frame, u + half + frame, low - 0.34, low, 0, 0.34, PALE, { bottom: true });
  }
  const w = (2 * half) / lights,
    bar = Math.min(0.14, half * 0.12),
    crown = spring - w * 0.15;
  for (let i = 1; i < lights; i++) {
    const m = u - half + w * i;
    const reach = spring + (round ? 0 : top * 0.25 * (1 - Math.abs((2 * i) / lights - 1)));
    if (detail === 3) rib(out, 'trim', F, m - bar / 2, m + bar / 2, low, reach, 0.05, 0.15, PALE);
    else flat(out, 'trim', F, m - bar / 2, m + bar / 2, low, reach, 0.13, PALE);
  }
  if (transom) flat(out, 'trim', F, u - half, u + half, transom - 0.12, transom + 0.12, 0.17, PALE);
  if (detail < 3) return tip(out, F, u, half + frame, spring, top, hood, detail);
  if (lights > 1 && !round) {
    for (let i = 0; i < lights; i++) {
      const c = u - half + w * (i + 0.5);
      const p = pointedArch(w / 2, w * 0.72, 3).map(([a, y]) => [c + a, crown + y]);
      for (let k = 0; k + 1 < p.length; k++) strip(out, 'trim', F, p[k], p[k + 1], 0.13, bar, PALE);
    }
    const r = Math.min(half * 0.36, top * 0.24);
    ring(out, F, u, spring + top * 0.5, r, 0.14, 10, bar);
    if (lights > 3)
      for (const s of [-1, 1]) ring(out, F, u + s * half * 0.45, spring + top * 0.24, r * 0.72, 0.14, 8, bar);
  }
  tip(out, F, u, half + frame, spring, top, hood, detail);
}

/** An ogee hood over an arch, running up to a finial. */
function tip(out, F, u, half, spring, top, hood, detail) {
  if (!hood) return;
  const at = [
    [half * 1.08, spring - 0.2],
    [half * 0.92, spring + top * 0.42],
    [half * 0.5, spring + top * 0.86],
    [half * 0.16, spring + top * 1.12],
    [0.1, hood - 0.5],
  ];
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < at.length; i++) {
      const [a, b] = [at[i], at[i + 1]].map(([q, y]) => [u + s * q, y]);
      strip(out, 'trim', F, s > 0 ? b : a, s > 0 ? a : b, 0.32, 0.24, PALE);
      if (detail === 3)
        for (const t of [0.25, 0.75])
          knob(out, F.P(a[0] + (b[0] - a[0]) * t + s * 0.2, a[1] + (b[1] - a[1]) * t + 0.12, 0.3), 0.13);
    }
  if (detail === 3) {
    knob(out, F.P(u, hood - 0.35, 0.3), 0.26);
    knob(out, F.P(u, hood, 0.3), 0.16);
  } else flat(out, 'trim', F, u - 0.24, u + 0.24, hood - 0.6, hood, 0.33, PALE);
}

/** A crocket or a finial's bud: a little octahedron. */
function knob(out, [x, y, z], r, color = PALE, slot = 'trim') {
  lathe(out, slot, [x, z], [[y - r, 0, 0], [y, r, r], [y + r * 1.2, 0, 0]], 4, color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A pinnacle: a shaft and a crocketed needle. */
function pinnacle(out, [x, z], r, y0, y1, top, detail, { sides = 4, slot = 'trim', color = PALE, turn = Math.PI / sides, crockets = 4 } = {}) {
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r], [top, 0, 0]], detail ? Math.min(sides, 6) : 4, color, { rotation: turn });
    return;
  }
  const n = 0.07 + r * 0.06;
  lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r], [y1 + 0.04, r * 1.18, r * 1.18], [y1 + r * 0.35, r * 1.18, r * 1.18], [y1 + r * 0.4, r * 0.86, r * 0.86], [top - r * 0.5, n, n], [top - r * 0.3, n * 2.6, n * 2.6], [top, 0, 0]], sides, color, { rotation: turn });
  if (detail < 3) return;
  const a = y1 + r * 0.4,
    b = top - r * 0.5;
  for (let i = 0; i < sides; i++)
    for (let k = 0; k < crockets; k++) {
      const t = (k + 0.5) / crockets,
        q = turn + (i / sides) * 2 * Math.PI,
        R = r * 0.86 + (n - r * 0.86) * t + r * 0.1;
      knob(out, [x + R * Math.cos(q), a + (b - a) * t, z + R * Math.sin(q)], r * 0.2, color, slot);
    }
}

/** A buttress stepping back: tiers of [top, projection], each ending in a sloped offset. */
function buttress(out, F, u, half, tiers, detail, { y0 = -1.2, panels = false, slot = 'stone', color = STONE } = {}) {
  let y = y0;
  const [a, b] = [u - half, u + half];
  tiers.forEach(([Y, p], i) => {
    const q = tiers[i + 1]?.[1] ?? 0,
      slope = Math.max(0.3, (p - q) * 1.5);
    flat(out, slot, F, a, b, y, Y, p, color);
    quad4(out, slot, F.P(a, y, 0), F.P(a, y, p), F.P(a, Y, p), F.P(a, Y, 0), color);
    quad4(out, slot, F.P(b, y, p), F.P(b, y, 0), F.P(b, Y, 0), F.P(b, Y, p), color);
    // The sloped offset, with its two cheeks.
    quad4(out, 'trim', F.P(a, Y, p), F.P(b, Y, p), F.P(b, Y + slope, q), F.P(a, Y + slope, q), PALE);
    if (q > 0.01) {
      quad4(out, slot, F.P(a, Y, 0), F.P(a, Y, p), F.P(a, Y + slope, q), F.P(a, Y + slope, 0), color);
      quad4(out, slot, F.P(b, Y, p), F.P(b, Y, 0), F.P(b, Y + slope, 0), F.P(b, Y + slope, q), color);
    } else {
      tri(out, slot, F.P(a, Y, 0), F.P(a, Y, p), F.P(a, Y + slope, 0), color);
      tri(out, slot, F.P(b, Y, p), F.P(b, Y, 0), F.P(b, Y + slope, 0), color);
    }
    if (detail > 1) fbox(out, 'trim', F, a - 0.06, b + 0.06, Y - 0.22, Y, 0, p + 0.1, PALE, { bottom: true });
    if (panels && detail > 1) {
      const from = Math.max(y + 0.9, 1),
        n = Math.max(1, Math.round((Y - from) / 4.5));
      for (let k = 0; k < n; k++) {
        const lo = from + ((Y - from) * k) / n + 0.15,
          hi = from + ((Y - from) * (k + 1)) / n - 0.35;
        for (const s of [-1, 1]) {
          const c = u + s * half * 0.42,
            w = half * 0.3;
          if (detail === 3) pane(out, slot, F, arch({ u: c, half: w, low: lo, spring: hi - w * 1.6, rise: w * 1.6 }, 2), p + 0.03, SHADE);
          else flat(out, slot, F, c - w, c + w, lo, hi, p + 0.05, SHADE);
        }
      }
    }
    y = Y + slope;
  });
}

/** A battlemented parapet along a facade; its outer face stands at d. */
function battlement(out, F, a, b, y, Y, d, detail, { step = 1.9, thick = 0.4, slot = 'stone', color = STONE } = {}) {
  if (detail < 2) {
    fbox(out, slot, F, a, b, y, y + (Y - y) * 0.8, d - thick, d, color);
    return;
  }
  const mid = y + (Y - y) * 0.52,
    n = Math.max(1, Math.round((b - a) / step)),
    w = (b - a) / n;
  fbox(out, slot, F, a, b, y, mid, d - thick, d, color);
  fbox(out, 'trim', F, a, b, y - 0.2, y + 0.05, d - thick, d + 0.12, PALE, { bottom: true });
  for (let i = 0; i < n; i++) fbox(out, slot, F, a + w * (i + 0.22), a + w * (i + 0.78), mid - 0.02, Y, d - thick, d, color);
}


const C = [-1.05, -1.05]; // tower axis
const CORE = 4.75;
const FRONT = facade([C[0] - CORE, C[1]], [0, 1]);
const SIDES = [FRONT, facade([C[0], C[1] + CORE], [1, 0]), facade([C[0] + CORE, C[1]], [0, -1]), facade([C[0], C[1] - CORE], [-1, 0])];
const NAVE = { x0: 3.6, x1: 44.5, c: -1.1, half: 6.8, parapet: 18.6, top: 19.9, ridge: 23.4 };
const AISLE = { half: 12.45, wall: 12, top: 13.1 };
const BAY = 4.55,
  FIRST = 5.9;

/** The clock: a diamond of stone with a gilt dial. */
function clock(out, F, y, detail) {
  const w = 1.95,
    h = 2.35;
  const dia = (k, d) => [F.P(0, y - h * k, d), F.P(w * k, y, d), F.P(0, y + h * k, d), F.P(-w * k, y, d)];
  const a = dia(1, 0.34),
    b = dia(1, 0);
  fan(out, 'trim', a, PALE);
  for (let i = 0; i < 4; i++) quad4(out, 'trim', b[i], b[(i + 1) % 4], a[(i + 1) % 4], a[i], PALE);
  fan(out, 'stone', dia(0.8, 0.4), SHADE);
  if (detail < 2) return;
  ring(out, F, 0, y, 1.18, 0.46, detail === 3 ? 24 : 12, 0.12, GILT, 'gilt');
  if (detail === 3) {
    fan(out, 'stone', Array.from({ length: 20 }, (_, i) => F.P(1.1 * Math.cos((i / 20) * 6.28318), y + 1.1 * Math.sin((i / 20) * 6.28318), 0.44)), LOUVRE);
    for (let i = 0; i < 12; i++) {
      const q = (i / 12) * 6.28318;
      strip(out, 'gilt', F, [0.82 * Math.sin(q), y + 0.82 * Math.cos(q)], [1.1 * Math.sin(q), y + 1.1 * Math.cos(q)], 0.48, 0.09, GILT);
    }
    for (let i = 0; i < 4; i++) {
      const p = dia(0.95, 0).map((v) => v),
        q = dia(0.95, 0)[(i + 1) % 4];
      for (const t of [0.15, 0.38, 0.62, 0.85]) knob(out, [0, 1, 2].map((k) => p[i][k] + (q[k] - p[i][k]) * t + (k === 1 ? 0 : (F.P(0, 0, 0.36)[k] - F.P(0, 0, 0)[k]))), 0.17);
    }
  }
  strip(out, 'gilt', F, [0, y], [0.42, y + 0.52], 0.5, 0.12, GILT);
  strip(out, 'gilt', F, [0, y], [-0.75, y + 0.5], 0.5, 0.09, GILT);
}

function porch(out, detail) {
  // The gabled porch between the front buttresses.
  const F = FRONT,
    d = 1.9,
    w = 3.38;
  const steps = [1, 2, 4, 7][detail];
  const hole = (h, r) => arch({ half: h, low: 0.35, spring: 3.7, rise: r }, steps);
  const outer = hole(2.35, 3.1),
    inner = hole(1.75, 2.5);
  const top = (u) => 7.3 + 1.5 * (1 - Math.abs(u) / w);
  // Front wall round the arch.
  flat(out, 'stone', F, -w, -2.35, -1.2, 3.7, d, STONE);
  flat(out, 'stone', F, 2.35, w, -1.2, 3.7, d, STONE);
  flat(out, 'stone', F, -2.35, 2.35, -1.2, 0.35, d, STONE);
  const head = outer.slice(1, -1);
  quad4(out, 'stone', F.P(-w, 3.7, d), F.P(-2.35, 3.7, d), F.P(-2.35, top(-2.35), d), F.P(-w, top(w), d), STONE);
  quad4(out, 'stone', F.P(2.35, 3.7, d), F.P(w, 3.7, d), F.P(w, top(w), d), F.P(2.35, top(2.35), d), STONE);
  for (let i = 0; i + 1 < head.length; i++)
    quad4(out, 'stone', F.P(...head[i], d), F.P(...head[i + 1], d), F.P(head[i + 1][0], top(head[i + 1][0]), d), F.P(head[i][0], top(head[i][0]), d), STONE);
  reveal(out, 'trim', F, outer, inner, d, 0.3, PALE);
  pane(out, 'glass', F, inner, 0.3, DEEP);
  quad4(out, 'trim', F.P(-2.35, 0.35, d), F.P(2.35, 0.35, d), F.P(1.75, 0.35, 0.3), F.P(-1.75, 0.35, 0.3), SHADE);
  // Gabled roof back to the tower wall.
  for (const s of [-1, 1]) {
    const p = [F.P(0, top(0), d), F.P(s * w, top(w), d), F.P(s * w, top(w), 0), F.P(0, top(0), 0)];
    quad4(out, 'trim', ...(s < 0 ? [p[1], p[0], p[3], p[2]] : p), PALE);
  }
  if (detail < 2) return;
  // The pierced, raked parapet with its niche, and the corner pinnacles.
  for (const s of [-1, 1]) {
    const e = (u, k) => F.P(s * u, top(u) + k, d + 0.12);
    const q = (u0, u1, k0, k1) => {
      const p = [e(u0, k0), e(u1, k0), e(u1, k1), e(u0, k1)];
      quad4(out, 'trim', ...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), PALE);
    };
    q(0.5, w, 0.75, 1);
    q(0.5, w, -0.12, 0.12);
    const n = detail === 3 ? 7 : 4;
    for (let i = 0; i < n; i++) {
      const u = 0.5 + ((w - 0.5) * (i + 0.3)) / n;
      q(u, u + (w - 0.5) / n / 2.4, 0.1, 0.78);
    }
    pinnacle(out, [F.P(0, 0, d - 0.1)[0], C[1] + s * w], 0.36, 5.5, 8.6, 10.2, detail, { crockets: 2 });
  }
  fbox(out, 'trim', F, -0.45, 0.45, 8.5, 10, d - 0.5, d + 0.16, PALE);
  knob(out, F.P(0, 10.3, d - 0.15), 0.28);
  if (detail < 3) return;
  pane(out, 'glass', F, arch({ half: 0.24, low: 8.8, spring: 9.4, rise: 0.3 }, 2), d + 0.2, DEEP);
  band(out, 'trim', F, outer, arch({ half: 2.62, low: 0.35, spring: 3.7, rise: 3.44 }, steps), d + 0.1, PALE);
  // Bronze doors at the back of the porch.
  for (const s of [-1, 1]) fbox(out, 'gilt', F, s * 0.75 - 0.6, s * 0.75 + 0.6, 0.36, 3.7, 0.28, 0.42, DOOR);
}

function towerWalls(out, detail) {
  const x0 = C[0] - CORE,
    x1 = C[0] + CORE,
    z0 = C[1] - CORE,
    z1 = C[1] + CORE;
  abox(out, 'stone', [x0, -1.2, z0], [x1, 38.4, z1], STONE, { bottom: false });
  const at = CORE - 0.68;
  SIDES.forEach((F, k) => {
    const back = k === 2;
    for (const s of [-1, 1])
      buttress(out, F, s * at, 0.68, back ? [[24, 1.55], [32, 1.1], [37, 0.7]] : [[13.2, 2.1], [24, 1.6], [32, 1.1], [37, 0.7]], detail, { y0: back ? 17 : -1.2, panels: true });
    const inner = CORE - 1.36;
    if (!back) {
      const z = k === 0 ? 0 : 0;
      if (k === 0) win(out, F, { u: z, low: 9.4, half: 1.75, spring: 15.4, rise: 3.1, lights: 4, transom: 11.8, hood: 22.2, frame: 0.42 }, detail);
      if (detail > 1) {
        fbox(out, 'trim', F, -inner, inner, 21.1, 21.45, 0, 0.22, PALE, { bottom: true });
        if (k !== 0) fbox(out, 'trim', F, -inner, inner, 12.9, 13.2, 0, 0.18, PALE, { bottom: true });
      }
      // Saints in canopied niches on the flanks.
      if (k !== 0 && detail > 0)
        for (const u of [-1.35, 1.35]) {
          pane(out, 'glass', F, arch({ u, half: 0.52, low: 7.4, spring: 11, rise: 0.7 }, 1 + detail), 0.06, DEEP);
          if (detail < 2) continue;
          const p = F.P(u, 0, 0.42);
          lathe(out, 'trim', [p[0], p[2]], [[6, 0.12, 0.12], [7.1, 0.66, 0.66], [7.4, 0.66, 0.66]], 6, PALE);
          lathe(out, 'trim', [p[0], p[2]], [[7.4, 0.36, 0.36], [8.7, 0.3, 0.3], [9.8, 0.36, 0.36], [10, 0.14, 0.14], [10.2, 0.2, 0.2], [10.5, 0.08, 0.08]], detail === 3 ? 8 : 5, PALE);
          lathe(out, 'trim', [p[0], p[2]], [[10.9, 0.5, 0.5], [11.6, 0.58, 0.58], [12, 0.3, 0.3], [12.9, 0.06, 0.06]], 6, PALE, { capBottom: true });
          if (detail === 3)
            for (let i = 0; i < 6; i++) knob(out, [p[0] + 0.52 * Math.cos(i * 1.0472), 11.95, p[2] + 0.52 * Math.sin(i * 1.0472)], 0.15);
        }
    }
    clock(out, F, 25.4, detail);
    if (detail > 0) fbox(out, 'trim', F, -inner, inner, 28.9, 29.3, 0, detail > 1 ? 0.24 : 0.16, PALE, { bottom: true });
    for (const u of [-1.45, 1.45]) {
      win(out, F, { u, low: 29.7, half: 0.92, spring: 33.2, rise: 1.8, lights: 2, hood: 37.2, glass: LOUVRE }, detail);
      if (detail === 3)
        for (let i = 0; i < 5; i++) flat(out, 'trim', F, u - 0.86, u + 0.86, 30.1 + i * 0.7, 30.36 + i * 0.7, 0.09, SHADE);
    }
    // The cornice and the pierced parapet between the corner turrets.
    fbox(out, 'trim', F, -CORE, CORE, 38.0, 38.5, -0.3, 0.28, PALE, { bottom: true });
    if (detail < 2) fbox(out, 'stone', F, -CORE, CORE, 38.5, 39.7, -0.4, 0.05, STONE);
    else {
      fbox(out, 'trim', F, -3.6, 3.6, 39.35, 39.6, -0.32, 0.12, PALE, { bottom: true });
      const n = detail === 3 ? 11 : 6;
      for (let i = 0; i <= n; i++) fbox(out, 'stone', F, -3.5 + (6.85 * i) / n, -3.35 + (6.85 * i) / n + 0.12, 38.45, 39.4, -0.26, 0.05, STONE);
      const m = detail === 3 ? 5 : 3;
      for (let i = 0; i < m; i++) fbox(out, 'stone', F, -3 + (6 * i) / (m - 1) - 0.4, -3 + (6 * i) / (m - 1) + 0.4, 39.55, 40.15, -0.3, 0.05, STONE);
    }
  });
  // Octagonal turrets with crocketed needles on the four corners.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const p = [C[0] + sx * 4.05, C[1] + sz * 4.05];
      pinnacle(out, p, 0.86, 32.6, 43, 47, detail, { sides: 8, crockets: 5 });
      if (detail > 1) pinnacle(out, [p[0] + sx * 0.95, p[1] + sz * 0.95], 0.3, 34, 38.6, 40, detail, { crockets: 1 });
      if (detail === 3)
        for (let i = 0; i < 8; i++) {
          const q = (i / 8) * 2 * Math.PI,
            f = facade([p[0] + 0.8 * Math.cos(q), p[1] + 0.8 * Math.sin(q)], [Math.sin(q), -Math.cos(q)]);
          pane(out, 'stone', f, arch({ half: 0.2, low: 39.6, spring: 42, rise: 0.4 }, 2), 0.04, SHADE);
        }
    }
}

/** The octagonal spire: crockets on its eight edges, gabled lights at its foot and smaller ones above. */
function spire(out, detail) {
  const turn = Math.PI / 8;
  const profile = [[38.4, 3.35], [40.6, 2.95], [48, 2.36], [83.2, 0.2]];
  const radius = (y) => {
    for (let i = 0; i + 1 < profile.length; i++)
      if (y <= profile[i + 1][0]) return profile[i][1] + ((profile[i + 1][1] - profile[i][1]) * (y - profile[i][0])) / (profile[i + 1][0] - profile[i][0]);
    return 0.2;
  };
  lathe(out, 'stone', C, profile.map(([y, r]) => [y, r, r]), 8, STONE, { rotation: turn });
  lathe(out, 'trim', C, [[83, 0.24, 0.24], [83.3, 0.5, 0.5], [83.6, 0.24, 0.24], [83.9, 0.42, 0.42], [84.2, 0.1, 0.1]], detail > 1 ? 8 : 4, PALE);
  // The gilt cross faces Broadway.
  abox(out, 'gilt', [C[0] - 0.09, 84.1, C[1] - 0.09], [C[0] + 0.09, 85.65, C[1] + 0.09], GILT);
  abox(out, 'gilt', [C[0] - 0.09, 84.95, C[1] - 0.48], [C[0] + 0.09, 85.13, C[1] + 0.48], GILT);
  const lucarne = (q, y, h, w, depth) => {
    const r = radius(y) * Math.cos(turn);
    const f = facade([C[0] + (r - 0.25) * Math.cos(q), C[1] + (r - 0.25) * Math.sin(q)], [Math.sin(q), -Math.cos(q)]);
    const eave = y + h * 0.62;
    flat(out, 'stone', f, -w, w, y, eave, depth, STONE);
    tri(out, 'stone', f.P(-w, eave, depth), f.P(w, eave, depth), f.P(0, y + h, depth), STONE);
    for (const s of [-1, 1]) {
      const a = [f.P(s * w, y, depth), f.P(s * w, y, -1.2), f.P(s * w, eave, -1.2), f.P(s * w, eave, depth)];
      const b = [f.P(s * w * 1.12, eave - 0.05, depth + 0.1), f.P(s * w * 1.12, eave - 0.05, -1.6), f.P(0, y + h + 0.1, -1.6), f.P(0, y + h + 0.1, depth + 0.1)];
      quad4(out, 'stone', ...(s > 0 ? a : a.reverse()), STONE);
      quad4(out, 'trim', ...(s > 0 ? b : b.reverse()), PALE);
    }
    pane(out, 'glass', f, arch({ half: w * 0.5, low: y + h * 0.1, spring: eave - 0.2, rise: w * 0.85 }, detail), depth + 0.05, GLASS);
    if (detail > 1) knob(out, f.P(0, y + h + 0.4, depth), 0.2 * w + 0.08);
  };
  if (detail > 0)
    for (let i = 0; i < 4; i++) {
      lucarne((i * Math.PI) / 2, 39.4, 6.8, 0.95, 0.95);
      if (detail > 1) {
        lucarne((i * Math.PI) / 2 + Math.PI / 4, 51, 3, 0.42, 0.5);
        lucarne((i * Math.PI) / 2, 61, 2.4, 0.34, 0.45);
      }
    }
  if (detail < 2) return;
  const n = detail === 3 ? 30 : 13;
  for (let e = 0; e < 8; e++) {
    const q = turn + (e / 8) * 2 * Math.PI;
    for (let i = 0; i < n; i++) {
      const y = 42 + (40.4 * i) / (n - 1),
        r = radius(y) + 0.06;
      knob(out, [C[0] + r * Math.cos(q), y, C[1] + r * Math.sin(q)], (detail === 3 ? 0.27 : 0.32) - 0.0025 * (y - 42), i % 2 ? PALE : SHADE);
    }
  }
}

function nave(out, detail) {
  const { x0, x1, c, half, parapet, top, ridge } = NAVE;
  abox(out, 'stone', [x0, -1.2, c - AISLE.half], [x1 - 0.02, AISLE.wall, c + AISLE.half], STONE, { bottom: false });
  abox(out, 'stone', [x0, AISLE.wall - 0.5, c - half], [x1, parapet, c + half], STONE, { bottom: false });
  gableRoof(out, 'roof', [x0, c], [x1 - 0.3, c], 2 * half - 0.7, parapet, ridge, ROOF, { overhang: 0, endSlot: 'stone', endColor: STONE });
  for (const s of [-1, 1]) {
    const A = facade([s > 0 ? 0 : 0, c + s * AISLE.half], [s, 0]), // aisle wall, u = s * x
      N = facade([0, c + s * half], [s, 0]);
    const at = (x) => s * x;
    const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    // Lean-to leads of the aisle.
    const lead = [[x0, AISLE.wall + 0.15, c + s * (AISLE.half - 0.3)], [x1 - 0.3, AISLE.wall + 0.15, c + s * (AISLE.half - 0.3)], [x1 - 0.3, 14, c + s * half], [x0, 14, c + s * half]];
    quad4(out, 'roof', ...(s > 0 ? lead : lead.reverse()), LEAD);
    tri(out, 'stone', ...(s > 0 ? [[x1 - 0.3, AISLE.wall, c + half], [x1 - 0.3, 14, c + half], [x1 - 0.3, AISLE.wall, c + AISLE.half]] : [[x1 - 0.3, AISLE.wall, c - half], [x1 - 0.3, AISLE.wall, c - AISLE.half], [x1 - 0.3, 14, c - half]]), STONE);
    battlement(out, A, ...span(5.3, x1), AISLE.wall, AISLE.top, 0.1, detail, { step: 1.52 });
    battlement(out, N, ...span(5.3, x1), parapet, top, 0.1, detail, { step: 1.52 });
    for (let i = 0; i < 9; i++) {
      const x = i < 8 ? FIRST + 0.35 + BAY * i : x1 - 0.7;
      const base = i === 0 ? 1.2 : 1.35;
      buttress(out, A, at(x), 0.45, detail > 1 ? [[6.4, base], [11.4, 0.8]] : [[11.4, 1.1]], detail);
      const p = A.P(at(x), 0, 0.25),
        q = N.P(at(x), 0, 0.2);
      if (detail > 0) {
        pinnacle(out, [p[0], p[2]], 0.5, 11.4, 14, detail > 1 ? 16.3 : 17, detail, { crockets: 3 });
        fbox(out, 'stone', N, at(x) - 0.4, at(x) + 0.4, 13.6, parapet, 0, 0.42, STONE);
        pinnacle(out, [q[0], q[2]], 0.5, parapet - 0.4, 21.4, 24.2, detail, { crockets: 3 });
      }
    }
    for (let i = 0; i < 8; i++) {
      const x = i < 7 ? FIRST + 0.35 + BAY * (i + 0.5) : 40.95;
      const door = i === 0;
      if (!door) win(out, A, { u: at(x), low: 2.8, half: 1.3, spring: 7.5, rise: 2.1, lights: 3 }, detail);
      win(out, N, { u: at(x), low: 14.6, half: 1.25, spring: 15.9, rise: 1.75, lights: 3 }, detail);
    }
    // The gabled side porch in the first bay.
    const z = c + s * (AISLE.half + 5.3),
      q = facade([9.2, z], [s, 0]);
    abox(out, 'stone', [6.1, -1.2, Math.min(z, c + s * 12)], [12.3, 5.9, Math.max(z, c + s * 12)], STONE, { bottom: false });
    gableRoof(out, 'roof', [9.2, c + s * 12], [9.2, z], 6.2, 5.9, 8.6, LEAD, { overhang: 0.02, endSlot: 'stone', endColor: STONE });
    if (detail > 0) {
      pane(out, 'glass', q, arch({ half: 1.35, low: 0.3, spring: 3, rise: 2 }, 1 + detail), 0.05, DOOR);
      if (detail > 1) {
        win(out, q, { u: 0, low: 0.4, half: 1.35, spring: 3, rise: 2, lights: 2, frame: 0.45, glass: DOOR }, detail);
        for (const e of [-1, 1]) {
          strip(out, 'trim', q, e < 0 ? [-3.1, 6] : [0, 8.75], e < 0 ? [0, 8.75] : [3.1, 6], 0.18, 0.42, PALE);
          pinnacle(out, [9.2 + e * 2.9, z], 0.42, 5.4, 7.6, 9.4, detail, { crockets: 2 });
        }
        knob(out, [9.2, 9.1, z], 0.3);
      }
    }
  }
  // The aisles' west ends beside the tower, with their raked parapets.
  for (const s of [-1, 1]) {
    const F = facade([x0, c], [0, 1]);
    const u0 = 4.4,
      u1 = AISLE.half;
    const p = [F.P(s * u0, 12, 0.12), F.P(s * u1, 12, 0.12), F.P(s * u1, 13.1, 0.12), F.P(s * u0, 14.4, 0.12)];
    quad4(out, 'stone', ...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), STONE);
    const b = p.map((v) => [v[0] + 0.45, v[1], v[2]]);
    quad4(out, 'stone', ...(s > 0 ? [b[1], b[0], b[3], b[2]] : b), STONE);
    quad4(out, 'trim', ...(s > 0 ? [p[3], p[2], b[2], b[3]] : [p[2], p[3], b[3], b[2]]), PALE);
    quad4(out, 'stone', ...(s > 0 ? [p[1], b[1], b[2], p[2]] : [b[1], p[1], p[2], b[2]]), STONE);
    if (detail > 0) win(out, F, { u: s * 9.3, low: 2.6, half: 1.35, spring: 7.4, rise: 2.1, lights: 3 }, detail);
    buttress(out, F, s * (u1 - 0.5), 0.45, [[6.4, 1.3], [11.6, 0.8]], detail);
    if (detail > 0) pinnacle(out, [x0 - 0.1, c + s * (u1 - 0.3)], 0.55, 11.6, 14.6, 18.6, detail);
  }
}

/** The chancel's gabled end wall over Trinity Place, with the great window and the open arcade up its rake. */
function chancel(out, detail) {
  const { x1, c, half, parapet } = NAVE;
  const F = facade([x1, c], [0, -1]);
  const apex = 25,
    lip = 19.4;
  const w = half + 0.1;
  // Wall slab: front, back and coping.
  const front = [F.P(-w, parapet - 0.4, 0.15), F.P(w, parapet - 0.4, 0.15), F.P(w, lip, 0.15), F.P(0, apex, 0.15), F.P(-w, lip, 0.15)];
  fan(out, 'stone', front, STONE);
  const back = front.map((p) => [p[0] - 0.7, p[1], p[2]]);
  fan(out, 'stone', back.slice().reverse(), STONE);
  for (const i of [1, 2, 3, 4]) quad4(out, 'trim', front[i], back[i], back[(i + 1) % 5], front[(i + 1) % 5], PALE);
  quad4(out, 'stone', back[0], back[1], front[1], front[0], STONE);
  win(out, F, { u: 0, low: 7.8, half: 3.4, spring: 14.2, rise: 4.8, lights: 7, transom: 11, frame: 0.4 }, detail);
  for (const s of [-1, 1]) {
    buttress(out, F, s * (half - 0.4), 0.6, [[10.5, 1.4], [18.6, 0.9]], detail, { y0: 5 });
    pinnacle(out, [x1 - 0.1, c + s * (half - 0.3)], 0.75, 18.4, 23, 27, detail, { sides: 8, crockets: 5 });
    pinnacle(out, [x1 - 0.2, c + s * (AISLE.half - 0.4)], 0.6, 11.6, 14.4, 18.4, detail);
    if (detail > 1) {
      // Little arcade under the raking coping.
      const n = detail === 3 ? 11 : 6;
      for (let i = 0; i < n; i++) {
        const u = (s * (w - 0.6) * (i + 0.5)) / n,
          y = lip + (apex - lip) * (1 - Math.abs(u) / w);
        flat(out, 'glass', F, u - 0.17, u + 0.17, y - 1.35, y - 0.45, 0.2, DEEP);
      }
    }
    win(out, F, { u: s * 9.6, low: 7.6, half: 0.9, spring: 9.6, rise: 1.2, lights: 2 }, detail);
  }
  if (detail > 1) {
    ring(out, F, 0, 21.3, 0.62, 0.24, 12, 0.24);
    fan(out, 'glass', Array.from({ length: 8 }, (_, i) => F.P(0.55 * Math.cos(i * 0.7854), 21.3 + 0.55 * Math.sin(i * 0.7854), 0.2)), GLASS);
  }
  if (detail > 0) {
    abox(out, 'trim', [x1 - 0.3, 24.9, c - 0.14], [x1 - 0.02, 26.7, c + 0.14], PALE);
    abox(out, 'trim', [x1 - 0.3, 25.8, c - 0.55], [x1 - 0.02, 26.08, c + 0.55], PALE);
  }
}

/** Sacristy, All Saints' Chapel (1913), the Manning wing (1966) and the foot of the bridge. */
function annexes(out, detail) {
  abox(out, 'stone', [44, -2, -16.6], [52, 6.6, 6], STONE, { bottom: false });
  abox(out, 'roof', [44.4, 6.55, -16.2], [51.6, 6.75, 5.9], LEAD, { bottom: false });
  const W = facade([52, -5], [0, -1]);
  battlement(out, W, -11, 11.6, 6.5, 7.5, 0.06, detail, { step: 1.6 });
  if (detail > 1) for (const u of [-9, -5.6, -2.2, 1.2, 4.6, 8]) win(out, W, { u, low: 1.6, half: 0.75, spring: 3.4, rise: 1.1, lights: 2 }, detail);
  // All Saints' Chapel.
  const z0 = 11.2,
    z1 = 16.9,
    zc = 14;
  abox(out, 'stone', [28, -1.2, z0], [52.4, 8.8, z1], STONE, { bottom: false });
  abox(out, 'stone', [44, -1.2, 5.5], [52.4, 7.8, z0 + 0.2], STONE, { bottom: false });
  gableRoof(out, 'roof', [28.3, zc], [52.1, zc], 4.9, 8.8, 12.4, LEAD, { overhang: 0, endSlot: 'stone', endColor: STONE });
  const S = facade([0, z1], [1, 0]);
  battlement(out, S, 28, 52.4, 8.7, 9.8, 0.08, detail, { step: 1.5 });
  for (const F of [facade([28, zc], [0, 1]), facade([52.4, zc], [0, -1])]) {
    const g = [F.P(-2.85, 8.6, 0.1), F.P(2.85, 8.6, 0.1), F.P(2.85, 9.6, 0.1), F.P(0, 13.3, 0.1), F.P(-2.85, 9.6, 0.1)];
    fan(out, 'stone', g, STONE);
    const b = g.map((p, i) => F.P([-2.85, 2.85, 2.85, 0, -2.85][i], [8.6, 8.6, 9.6, 13.3, 9.6][i], -0.5));
    fan(out, 'stone', b.slice().reverse(), STONE);
    for (const i of [1, 2, 3, 4]) quad4(out, 'trim', g[i], b[i], b[(i + 1) % 5], g[(i + 1) % 5], PALE);
    if (detail > 0) {
      win(out, F, { u: 0, low: 3.4, half: 1.4, spring: 7, rise: 2, lights: 3 }, detail);
      for (const s of [-1, 1]) {
        const p = F.P(s * 2.6, 0, -0.2);
        pinnacle(out, [p[0], p[2]], 0.6, 8.6, 11.2, 13.8, detail, { sides: 8 });
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    if (detail > 0) win(out, S, { u: 31.8 + i * 5.6, low: 2.4, half: 1.2, spring: 5.4, rise: 1.7, lights: 3 }, detail);
    if (i && detail > 0) buttress(out, S, 29 + i * 5.6, 0.4, [[4.4, 0.95], [7.6, 0.6]], detail);
  }
  // The Manning wing.
  abox(out, 'stone', [28, -2, -26.8], [53.8, 10.2, -16.4], STONE, { bottom: false });
  gableRoof(out, 'roof', [28, -21.6], [53.8, -21.6], 10.4, 10.2, 14.6, ROOF, { overhang: 0.02, endSlot: 'stone', endColor: STONE });
  const M = facade([0, -26.8], [-1, 0]);
  if (detail > 0)
    for (let i = 0; i < 7; i++)
      for (const [y, h] of [[1.2, 2.3], [5.6, 2.3]]) {
        const u = -(30 + i * 3.65);
        flat(out, 'glass', M, u - 0.75, u + 0.75, y, y + h, 0.06, GLASS);
        if (detail > 1) {
          fbox(out, 'trim', M, u - 0.95, u + 0.95, y + h, y + h + 0.25, 0, 0.16, PALE, { bottom: true });
          rib(out, 'trim', M, u - 0.06, u + 0.06, y, y + h, 0.05, 0.14, PALE);
        }
      }
  if (detail > 0)
    for (const F of [facade([28, -21.6], [0, 1]), facade([53.8, -21.6], [0, -1])]) {
      win(out, F, { u: 0, low: 6, half: 1.5, spring: 9.4, rise: 2, lights: 3 }, detail);
      for (const u of [-3, 3]) win(out, F, { u, low: 1.6, half: 0.8, spring: 3.6, rise: 1.1, lights: 2 }, detail);
    }
  // Steps and landing of the footbridge over Trinity Place.
  abox(out, 'stone', [52.4, -2.6, 10.8], [59.8, 4.2, 16.9], STONE, { bottom: false });
  abox(out, 'stone', [52, -2.6, 4.2], [55.6, 3, 11], STONE, { bottom: false });
}

/** From kilometers away: the buttressed shaft, the needle with its four pinnacles and the long roof. */
function skyline(out) {
  const box = (lo, hi, slot = 'stone', color = STONE) => abox(out, slot, lo, hi, color, { bottom: false });
  const c = C;
  box([c[0] - 4.75, -1.2, c[1] - 4.75], [c[0] + 4.75, 39.6, c[1] + 4.75]);
  for (const s of [-1, 1]) {
    for (const [p, Y] of [[2.1, 13.6], [1.55, 24.6], [1, 37.4]]) {
      box([c[0] - 4.75 - p, -1.2, c[1] + s * 4.07 - 0.68], [c[0] + 4.75 + p * 0.6, Y, c[1] + s * 4.07 + 0.68]);
      box([c[0] + s * 4.07 - 0.68, -1.2, c[1] - 4.75 - p], [c[0] + s * 4.07 + 0.68, Y, c[1] + 4.75 + p]);
    }
    for (const t of [-1, 1]) lathe(out, 'trim', [c[0] + s * 4.05, c[1] + t * 4.05], [[37, 0.9, 0.9], [43, 0.9, 0.9], [47, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
  }
  lathe(out, 'stone', c, [[39.5, 3.1, 3.1], [48, 2.2, 2.2], [85.6, 0, 0]], 8, STONE, { rotation: Math.PI / 8 });
  SIDES.forEach((F, k) => {
    for (const u of [-1.45, 1.45]) pane(out, 'glass', F, arch({ u, half: 0.92, low: 29.7, spring: 33.2, rise: 1.8 }, 1), 0.12, LOUVRE);
    fan(out, 'trim', [F.P(0, 23, 0.12), F.P(1.95, 25.4, 0.12), F.P(0, 27.7, 0.12), F.P(-1.95, 25.4, 0.12)], PALE);
    if (!k) pane(out, 'glass', F, arch({ half: 1.75, low: 9.4, spring: 15.4, rise: 3.1 }, 1), 0.12, GLASS);
  });
  pane(out, 'glass', FRONT, arch({ half: 2.3, low: 0, spring: 3.7, rise: 3 }, 1), 0.12, DEEP);
  const n = NAVE;
  box([n.x0, -1.2, n.c - 12.45], [n.x1, 13, n.c + 12.45]);
  box([n.x0 + 0.3, 12.9, n.c - 12.1], [n.x1 - 0.3, 13.2, n.c + 12.1], 'roof', LEAD);
  box([n.x0, 12, n.c - n.half], [n.x1, 19.4, n.c + n.half]);
  gableRoof(out, 'roof', [n.x0, n.c], [n.x1, n.c], 13.6, 19.4, 24, ROOF, { overhang: 0.02, endSlot: 'stone', endColor: STONE });
  for (const s of [-1, 1]) {
    const A = facade([0, n.c + s * 12.45], [s, 0]),
      N = facade([0, n.c + s * n.half], [s, 0]);
    for (let i = 0; i < 8; i++) {
      const x = i < 7 ? FIRST + 0.35 + BAY * (i + 0.5) : 40.95;
      pane(out, 'glass', A, arch({ u: s * x, half: 1.3, low: 2.8, spring: 7.5, rise: 2.1 }, 1), 0.12, GLASS);
      if (i % 2) lathe(out, 'trim', [x - 2, n.c + s * 6.9], [[19, 0.6, 0.6], [24, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
      pane(out, 'glass', N, arch({ u: s * x, half: 1.25, low: 14.6, spring: 15.9, rise: 1.75 }, 1), 0.12, GLASS);
    }
    lathe(out, 'trim', [n.x1 - 0.4, n.c + s * 6.5], [[12, 0.9, 0.9], [23, 0.9, 0.9], [27, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
  }
  pane(out, 'glass', facade([n.x1, n.c], [0, -1]), arch({ half: 3.4, low: 7.8, spring: 14.2, rise: 4.8 }, 1), 0.12, GLASS);
  box([44, -2, -16.6], [52, 7.2, 11.3]);
  box([28, -1.2, 11.2], [52.4, 9.2, 16.9]);
  gableRoof(out, 'roof', [28, 14], [52.4, 14], 5.6, 9.2, 13, LEAD, { overhang: 0.02, endSlot: 'stone', endColor: STONE });
  box([28, -2, -26.8], [53.8, 10.2, -16.4]);
  gableRoof(out, 'roof', [28, -21.6], [53.8, -21.6], 10.4, 10.2, 14.6, ROOF, { overhang: 0.02, endSlot: 'stone', endColor: STONE });
  box([52.4, -2.6, 10.8], [59.8, 4.2, 16.9]);
}

function build(out, detail) {
  towerWalls(out, detail);
  if (detail > 0) porch(out, detail);
  spire(out, detail);
  nave(out, detail);
  chancel(out, detail);
  annexes(out, detail);
  // A low step under the west front.
  fbox(out, 'trim', FRONT, -8, 8, -1.2, 0.34, 0, 3.4, SHADE);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'trim', 'glass', 'gilt'] });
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

