/**
 * The Basilica of Our Lady of Luján (Ulderico Courtois, 1890-1935): a French thirteenth-century cathedral in rose-coloured stone on the
 * pampa west of Buenos Aires. Two towers with openwork spires stand over the square; a nave, a transept with rounded ends and a choir
 * follow, each in three storeys that step back behind parapets, with flying buttresses round the choir and along the nave, four stone
 * turrets at the transept, green metal roofs and an iron flèche over the crossing.
 *
 * Frame (footprint.json, heading 161.1 degrees): +Z is the front on Plaza Belgrano (south-south-west), +X the side of Calle Padre Salvaire;
 * x = 0 is the axis, z = 52 the front, z = -52 the apse; Y = 0 is the square. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  iron: { slot: 'foundation', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const OVER = ['glass'];
const STONE = rgb('dab59c'), PALE = rgb('e0bca4'), SHADE = rgb('b2917a'), GLASS = rgb('3b4650'), DARK = rgb('2a211c'), DOOR = rgb('4d3626'), COPPER = rgb('62756a'), CREST = rgb('51695f'), BLIND = rgb('c3a08a'),
  IRON = rgb('41484c'), SLAT = rgb('ccd2b4'), DIAL = rgb('ece8da'), GILT = rgb('b8914a'), STEP = rgb('b3a089');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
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

const range = (n) => Array.from({ length: n }, (_, i) => i);

const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });
/** The street level draws the smallest parts as the district does. */
const fine = (detail) => (detail === 2 ? 1 : detail);
/** A frame standing at [x, z] and looking along [nx, nz]. */
const look = (x, z, nx, nz) => facade([x, z], [nz, -nx]);
const BACK = -30, // where the apse starts to turn
  CROSS = -14.2, // the middle of the transept
  EAVE = 34,
  RIDGE = 42.7,
  FRONT = 50.3;
const [LOW, MID, HIGH] = [20.6, 14.8, 8.2]; // half widths of the three storeys
const APSE = 9; // faces round the apse
/** The corners round the apse at radius r, from +X to -X. */
const turn = (r, n = APSE) => range(n + 1).map((i) => { const a = (Math.PI * i) / n; return [r * Math.cos(a), BACK - r * Math.sin(a)]; });
/** The corners round the end of a transept arm. */
const arm = (s, r = 10.2) => range(6).map((i) => { const a = -Math.PI / 2 + (Math.PI * i) / 5; return [s * (24.2 + r * Math.cos(a)), CROSS - s * r * Math.sin(-a)]; });
/** A polygon facing up, whatever the order of its corners. */
function lid(out, slot, pts, color) {
  const [a, b, c] = pts;
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  fan(out, slot, up > 0 ? pts : pts.slice().reverse(), color);
}

/** Two slopes along [a, b] with a many-sided hip at b. */
function roof(out, a, b, half, n, color = COPPER) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    at = (p, c, s, y) => [p[0] + dx * c - dz * s, y, p[1] + dz * c + dx * s];
  for (const s of [-1, 1]) lid(out, 'roof', [at(a, 0, 0, RIDGE), at(b, 0, 0, RIDGE), at(b, 0, s * half, EAVE), at(a, 0, s * half, EAVE)], color);
  const e = range(n + 1).map((i) => { const t = (Math.PI * i) / n; return at(b, half * Math.sin(t), half * Math.cos(t), EAVE); });
  for (let i = 0; i < n; i++) lid(out, 'roof', [e[i], e[i + 1], at(b, 0, 0, RIDGE)], color);
}

/** Iron cresting along a ridge. */
function cresting(out, a, b, y, detail) {
  if (detail < 2) return;
  const F = wallFace(a, b),
    n = Math.round(F.length / 1.5);
  fbox(out, 'iron', F, 0, F.length, y - 0.2, y + 0.35, -0.08, 0.08, CREST);
  if (detail < 3) return;
  for (let i = 0; i <= n; i++) lathe(out, 'iron', F.P((F.length * i) / n, 0, 0).filter((_, k) => k !== 1), [[y + 0.3, 0.16, 0.16], [y + 0.95, 0, 0]], 3, CREST);
}

/** A parapet with a row of quatrefoils. */
function parapet(out, F, a, b, y, Y, d, detail, { step = 1.75, thick = 0.35 } = {}) {
  fbox(out, 'stone', F, a, b, y, Y, d - thick, d, STONE);
  if (detail < 2) return;
  fbox(out, 'trim', F, a, b, Y - 0.22, Y + 0.08, d - thick - 0.08, d + 0.14, PALE, { bottom: true });
  course(out, F, a, b, y - 0.35, y + 0.1, d + 0.22);
  const n = Math.max(1, Math.round((b - a) / step)),
    r = Math.min((Y - y) * 0.34, ((b - a) / n) * 0.4);
  for (let i = 0; i < n; i++) foil(out, F, a + ((b - a) * (i + 0.5)) / n, (y + Y) / 2 - 0.02, r, d + 0.06, detail);
}
/** A quatrefoil: a dark light in a ring. */
function foil(out, F, u, y, r, d, detail) {
  const m = detail === 3 ? 8 : 4;
  fan(out, 'glass', range(m).map((i) => { const t = ((i + 0.5 * (m / 4)) / m) * 2 * Math.PI, q = m === 8 && i % 2 === 0 ? r * 0.62 : r; return F.P(u + q * Math.cos(t), y + q * Math.sin(t), d); }), SHADE);
}

/** A flying buttress: a raking slab from [d0, y0] on the wall out to [d1, y1] on its pier. */
function flyer(out, F, half, [d0, y0], [d1, y1], detail) {
  const top = (t) => [d0 + (d1 - d0) * t, y0 + (y1 - y0) * t],
    under = (t) => [d0 + (d1 - d0) * t, top(t)[1] - 1.2 - 2.6 * t * t * t];
  const n = [1, 1, 2, 4][detail],
    P = (s, [d, y]) => F.P(s * half, y, d);
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n];
    quad4(out, 'stone', P(1, under(a)), P(1, under(b)), P(1, top(b)), P(1, top(a)), STONE);
    quad4(out, 'stone', P(-1, under(b)), P(-1, under(a)), P(-1, top(a)), P(-1, top(b)), STONE);
    quad4(out, 'stone', P(-1, under(a)), P(-1, under(b)), P(1, under(b)), P(1, under(a)), SHADE);
  }
  const w = detail > 1 ? half + 0.12 : half;
  const Q = (s, [d, y], h) => F.P(s * w, y + h, d);
  quad4(out, 'trim', Q(1, top(0), 0.2), Q(1, top(1), 0.2), Q(-1, top(1), 0.2), Q(-1, top(0), 0.2), PALE);
  if (detail < 2) return;
  quad4(out, 'trim', Q(1, top(0), -0.12), Q(1, top(1), -0.12), Q(1, top(1), 0.2), Q(1, top(0), 0.2), PALE);
  quad4(out, 'trim', Q(-1, top(1), -0.12), Q(-1, top(0), -0.12), Q(-1, top(0), 0.2), Q(-1, top(1), 0.2), PALE);
  if (detail === 3) for (let i = 1; i < 6; i++) knob(out, F.P(0, top(i / 6)[1] + 0.35, top(i / 6)[0]), 0.24);
}
/** A square pier with a pinnacle on it. */
function pier(out, F, d, half, y0, y1, top, detail) {
  fbox(out, 'stone', F, -half, half, y0, y1, d - half * 1.25, d + half * 1.25, STONE);
  const at = F.P(0, 0, d);
  if (detail > 2) {
    fbox(out, 'trim', F, -half - 0.1, half + 0.1, y1 - 0.25, y1, d - half * 1.25 - 0.1, d + half * 1.25 + 0.1, PALE, { bottom: true });
    for (const s of [-1, 1]) gable(out, F, 0, half * 0.95, y1, half * 2.2, d + s * half * 1.2, s);
  }
  lathe(out, 'trim', [at[0], at[2]], detail > 2 ? [[y1, half * 1.05, half * 1.05], [y1 + half * 1.4, half * 0.95, half * 0.95], [top - half, 0.09, 0.09], [top - half * 0.7, 0.24, 0.24], [top, 0, 0]] : [[y1, half * 1.1, half * 1.1], [top, 0, 0]], detail > 2 ? 6 : 4, PALE, { rotation: Math.atan2(F.normal[1], F.normal[0]) + (detail > 2 ? 0 : Math.PI / 4) });
}
/** A little gable standing on a pier, looking out (s = 1) or in. */
function gable(out, F, u, w, y, rise, d, s) {
  const [a, b, c] = [F.P(u - w, y, d), F.P(u + w, y, d), F.P(u, y + rise, d)];
  const back = [F.P(u - w, y, d - s * w * 0.8), F.P(u + w, y, d - s * w * 0.8), F.P(u, y + rise, d - s * w * 0.8)];
  if (s > 0) tri(out, 'trim', a, b, c, PALE);
  else tri(out, 'trim', b, a, c, PALE);
  for (const [p, q, P, Q] of [[b, c, back[1], back[2]], [c, a, back[2], back[0]]]) quad4(out, 'trim', ...(s > 0 ? [p, P, Q, q] : [P, p, q, Q]), PALE);
}

/** One of the front's three doorways: nested arches in a gabled porch D deep. */
function portal(out, F, { u, half, spring, rise, inner, wide, apex, slope, D }, detail) {
  const steps = [1, 2, 3, 6][detail],
    top = (v) => apex - slope * Math.abs(v - u),
    foot = apex - slope * wide,
    A = (h, k) => arch({ u, half: h, low: 0, spring, rise: rise - (half - h) * k }, steps);
  const o = A(half, 1.25);
  for (let i = 0; i + 1 < o.length; i++) if (o[i + 1][0] - o[i][0] > 1e-6) quad4(out, 'stone', F.P(...o[i], D), F.P(...o[i + 1], D), F.P(o[i + 1][0], top(o[i + 1][0]), D), F.P(o[i][0], top(o[i][0]), D), STONE);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [u - wide, u - half] : [u + half, u + wide];
    quad4(out, 'stone', F.P(a, -1.2, D), F.P(b, -1.2, D), F.P(b, top(b), D), F.P(a, top(a), D), STONE);
    const e = [F.P(u + s * wide, -1.2, 0), F.P(u + s * wide, -1.2, D), F.P(u + s * wide, foot, D), F.P(u + s * wide, foot, 0)];
    quad4(out, 'stone', ...(s < 0 ? e : [e[1], e[0], e[3], e[2]]), STONE);
    const lo = [u + s * (wide + 0.25), foot - 0.25 * slope],
      h = 0.55,
      up = (p, y, d) => F.P(p[0], p[1] + y, d);
    const c = [u, apex];
    const [p, q] = s < 0 ? [lo, c] : [c, lo];
    quad4(out, 'trim', up(p, 0, D + 0.25), up(q, 0, D + 0.25), up(q, h, D + 0.25), up(p, h, D + 0.25), PALE);
    quad4(out, 'trim', up(p, h, D + 0.25), up(q, h, D + 0.25), up(q, h, 0), up(p, h, 0), PALE);
    if (detail > 1) quad4(out, 'trim', up(p, 0, 0), up(q, 0, 0), up(q, 0, D + 0.25), up(p, 0, D + 0.25), SHADE);
    if (detail === 3) for (let i = 1; i < 7; i++) knob(out, F.P(u + s * wide * (i / 7), apex - slope * wide * (i / 7) + 0.75, D), 0.26);
  }
  const n = [1, 1, 3, 5][detail];
  let last = o;
  for (let i = 1; i <= n; i++) {
    const p = A(half - ((half - inner) * i) / n, 1.25),
      d0 = D - ((D - 0.15) * (i - 1)) / n,
      d1 = D - ((D - 0.15) * i) / n;
    reveal(out, 'trim', F, last, last, d0, d1, i % 2 ? SHADE : PALE);
    band(out, 'trim', F, p, last, d1, i % 2 ? PALE : STONE);
    last = p;
  }
  pane(out, 'glass', F, last, 0.12, DARK);
  if (detail < 2) return;
  knob(out, F.P(u, apex + 0.9, D - 0.2), 0.5);
  foil(out, F, u, apex - slope * half * 0.62, half * 0.27, D + 0.06, detail);
  if (detail < 3) return;
  ring(out, F, u, apex - slope * half * 0.62, half * 0.36, D + 0.1, 12, 0.24);
  // The tympanum over the doors.
  flat(out, 'trim', F, u - inner, u + inner, spring - 0.6, spring, 0.25, PALE);
  for (const s of [-1, 1]) flat(out, 'trim', F, u + (s < 0 ? -inner : inner * 0.55), u + (s < 0 ? -inner * 0.55 : inner), 2.6, spring - 0.6, 0.2, DOOR);
}

/** One storey round the building: walls, windows, parapet and piers of the choir and the nave. */
function storeys(out, detail) {
  const ring3 = (r) => [[-r, 36], ...turn(r).reverse(), [r, 36]];
  extrude(out, 'stone', ring3(LOW), -1.2, 9.2, STONE, { bottom: true });
  extrude(out, 'stone', ring3(MID), 9.2, 18.5, STONE);
  extrude(out, 'stone', ring3(HIGH), 18.5, EAVE, STONE);
  roof(out, [0, 36], [0, BACK], HIGH + 0.75, detail ? APSE : 4);
  tri(out, 'stone', [-HIGH, EAVE, 36], [HIGH, EAVE, 36], [0, RIDGE, 36], STONE);
  if (!detail) return;
  const straight = (r, z0, z1) => [wallFace([r, z0], [r, z1]), wallFace([-r, z1], [-r, z0])];
  const around = (r) => { const p = turn(r); return range(APSE).map((i) => wallFace(p[i], p[i + 1])); };
  const bays = 5,
    bay = 38 / bays;
  for (const [r, y, Y] of [[LOW, 9.2, 11.5], [MID, 18.5, 20.8]]) {
    for (const F of [...straight(r, 36, -1), ...straight(r, -27, BACK), ...around(r)]) parapet(out, F, 0, F.length, y, Y, 0.12, detail);
  }
  for (const F of [...straight(HIGH, 36, -4), ...straight(HIGH, -24, BACK), ...around(HIGH)]) {
    course(out, F, -0.1, F.length + 0.1, EAVE - 0.8, EAVE + 0.05, 0.75);
    if (detail > 1) course(out, F, 0, F.length, EAVE - 1.5, EAVE - 0.8, 0.35);
  }
  // The nave's bays.
  for (const s of [-1, 1]) {
    const F = (r) => (s > 0 ? wallFace([r, 36], [r, -2]) : wallFace([-r, -2], [-r, 36]));
    for (let i = 0; i < bays; i++) {
      const u = bay * (i + 0.5);
      win(out, F(HIGH), { u, low: 21.2, half: 1.95, spring: 26.6, rise: 4, lights: 2 }, detail);
      if (detail > 1) for (const k of [-1, 1]) win(out, F(MID), { u: u + k * 0.95, low: 13, half: 0.55, spring: 15.6, rise: 1, frame: 0.2 }, fine(detail));
      win(out, F(LOW), { u, low: 2.4, half: 1.2, spring: 5.8, rise: 2, lights: 2 }, detail);
    }
    for (let i = 0; i <= bays; i++) buttressing(out, look(s * HIGH, i === 0 ? 35.2 : 36 - bay * i + (i === bays ? 0.8 : 0), s, 0), detail);
  }
  // The choir's.
  const n = APSE;
  const [h, m, l] = [turn(HIGH), turn(MID), turn(LOW)];
  for (let i = 0; i < n; i++) {
    const [H, M, L] = [h, m, l].map((p) => wallFace(p[i], p[i + 1]));
    win(out, H, { u: H.length / 2, low: 21.2, half: 0.82, spring: 28.6, rise: 1.6, frame: 0.22 }, detail);
    if (detail > 1) for (const k of [-1, 1]) win(out, M, { u: M.length / 2 + k * 0.8, low: 13, half: 0.5, spring: 15.4, rise: 0.9, frame: 0.18 }, fine(detail));
    for (const k of detail > 1 ? [-1, 1] : [0]) win(out, L, { u: L.length / 2 + k * 1.75, low: 1.8, half: detail > 1 ? 0.75 : 1.3, spring: 6, rise: 1.2, frame: 0.22 }, detail);
    if (detail > 1) buttress(out, L, L.length / 2, 0.45, [[8.6, 0.9]], detail);
  }
  for (let i = 0; i <= n; i++) {
    const a = (Math.PI * i) / n;
    if (detail > 1 || i % 2) buttressing(out, look(h[i][0], h[i][1], Math.cos(a), -Math.sin(a)), detail);
  }
}
/** The two piers and the flying buttresses standing against one line of the wall; F looks out from the upper wall. */
function buttressing(out, F, detail) {
  pier(out, F, MID - HIGH + 0.7, 0.62, 9.2, 25.2, 31, detail);
  pier(out, F, LOW - HIGH + 0.5, 0.6, -1.2, 11.6, 17.6, detail);
  flyer(out, F, 0.38, [0, 30.4], [MID - HIGH + 0.2, 24.4], detail);
  if (detail > 2) flyer(out, F, 0.34, [MID - HIGH + 1, 16.6], [LOW - HIGH, 11.4], 2);
}

/** A transept arm: its rounded end, its roof and the turrets at its corners. */
function transept(out, s, detail) {
  const end = arm(s);
  extrude(out, 'stone', [[0, CROSS - s * -10.2 * -1], ...end, [0, CROSS + s * 10.2 * -1 * -1]].map((p, i, all) => (i === 0 ? [0, all[1][1]] : i === all.length - 1 ? [0, all[all.length - 2][1]] : p)), -1.2, EAVE, STONE, { bottom: true });
  roof(out, [0, CROSS], [s * 24.2, CROSS], 10.75, detail ? 5 : 3);
  if (detail) {
    const pts = s > 0 ? end : end;
    for (let i = 0; i < 5; i++) {
      let F = wallFace(pts[i], pts[i + 1]);
      if (F.normal[0] * s < 0) F = wallFace(pts[i + 1], pts[i]);
      const u = F.length / 2;
      course(out, F, -0.1, F.length + 0.1, EAVE - 0.8, EAVE + 0.05, 0.75);
      win(out, F, { u, low: 19.6, half: 1.75, spring: 27, rise: 3.4, lights: 2 }, detail);
      win(out, F, { u, low: 2.4, half: 1.5, spring: 6, rise: 2.2, lights: 2 }, detail);
      if (detail < 2) continue;
      course(out, F, 0, F.length, EAVE - 1.5, EAVE - 0.8, 0.35);
      for (const k of [-1, 1]) win(out, F, { u: u + k * 0.95, low: 13.2, half: 0.6, spring: 15.8, rise: 1.1, frame: 0.2 }, fine(detail));
      course(out, F, 0, F.length, 9.6, 9.95, 0.25);
      course(out, F, 0, F.length, 11.9, 12.2, 0.25);
      for (const k of [-1, 0, 1]) foil(out, F, u + k * 1.5, 10.95, 0.66, 0.08, detail);
    }
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / 5,
        F = look(end[i][0] - s * Math.cos(a) * 0.4, end[i][1] - Math.sin(a) * 0.4, s * Math.cos(a), Math.sin(a));
      if (i && i < 5) buttress(out, F, 0, 0.62, detail > 1 ? [[9.4, 2.5], [19.4, 2.1], [30.6, 1.5]] : [[30.6, 1.9]], fine(detail));
    }
    if (detail > 1) for (const [z, n] of [[CROSS + 10.2, 1], [CROSS - 10.2, -1]]) win(out, look(s * 12.4, z, 0, n), { u: 0, low: 21.6, half: 1.25, spring: 28, rise: 2.4, lights: 2 }, detail);
  }
  turret(out, [s * 22.6, -25.6], 3.2, 36.5, 63, detail, s);
  turret(out, [s * 22.4, -2.9], 2.5, 35, 58.5, detail, s);
}
/** A square turret with an eight-sided stone spire. */
function turret(out, [x, z], h, top, tipY, detail, s) {
  abox(out, 'stone', [x - h, -1.2, z - h], [x + h, top, z + h], STONE);
  const r = h * 0.8;
  if (detail < 2) return lathe(out, 'trim', [x, z], [[top, r, r], [top + 4.4, r * 0.95, r * 0.95], [tipY, 0, 0]], detail ? 8 : 4, PALE, { rotation: Math.PI / (detail ? 8 : 4) });
  if (detail < 3) lathe(out, 'trim', [x, z], [[top, r, r], [top + 4.7, r, r], [top + 5.3, r * 0.9, r * 0.9], [tipY, 0, 0]], 8, PALE, { rotation: Math.PI / 8 });
  else lathe(out, 'trim', [x, z], [[top, r, r], [top + 4.6, r * 0.97, r * 0.97], [top + 4.8, r * 1.1, r * 1.1], [top + 5.2, r * 1.1, r * 1.1], [top + 5.4, r * 0.9, r * 0.9], [tipY - 6, 0.55, 0.55], [tipY - 5.8, 0.75, 0.75], [tipY - 5.3, 0.75, 0.75], [tipY - 5.1, 0.45, 0.45], [tipY - 0.9, 0.12, 0.12], [tipY - 0.6, 0.3, 0.3], [tipY, 0, 0]], 8, PALE, { rotation: Math.PI / 8 });
  for (const [F, lit] of [[look(x, z + h, 0, 1), z > -10], [look(x + h, z, 1, 0), s > 0], [look(x, z - h, 0, -1), z < -10], [look(x - h, z, -1, 0), s < 0]]) {
    parapet(out, F, -h, h, top, top + 1.8, 0.2, detail, { step: 1.5 });
    if (lit) {
      win(out, F, { u: 0, low: 19.4, half: 0.85, spring: 28.6, rise: 1.7 }, detail);
      if (h > 3) for (const y of [2.4, 10.6]) win(out, F, { u: 0, low: y, half: 0.7, spring: y + 4.2, rise: 1.3, frame: 0.2 }, detail);
      for (const k of [-1, 1]) buttress(out, F, k * (h - 0.55), 0.55, [[10.2, 0.9], [19, 0.65], [32, 0.4]], fine(detail));
    }
    // A lucarne on each side of the spire.
    const L = look(x + F.normal[0] * r * 0.92, z + F.normal[1] * r * 0.92, ...F.normal);
    win(out, L, { u: 0, low: top + 1.4, half: 0.42, spring: top + 3.6, rise: 0.7, frame: 0.14 }, detail - 1);
    gable(out, L, 0, 0.85, top + 4.6, 2.6, 0.28, 1);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) pinnacle(out, [x + a * (h - 0.25), z + b * (h - 0.25)], h * 0.17, top, top + 4, top + 9.4, fine(detail), { crockets: 3 });
}

/** The front: a tower on either hand, the rose between them, three gabled doors. */
function front(out, detail) {
  abox(out, 'stone', [-LOW, -1.2, 35], [LOW, 32.6, FRONT], STONE);
  const F = look(0, FRONT, 0, 1);
  flight(out, F, detail);
  const D = 2;
  portal(out, F, { u: 0, half: 4, spring: 8.4, rise: 5.9, inner: 2.1, wide: 4.75, apex: 21, slope: 1.55, D }, detail);
  for (const s of [-1, 1]) portal(out, F, { u: s * 13.1, half: 3.15, spring: 7.8, rise: 4.8, inner: 1.7, wide: 4.2, apex: 18.4, slope: 1.55, D }, detail);
  // The rose.
  const Y = 24.4;
  const disk = (r, d, n) => range(n).map((i) => F.P(r * Math.cos((i / n) * 2 * Math.PI), Y + r * Math.sin((i / n) * 2 * Math.PI), d));
  fan(out, 'glass', disk(3.05, 0.08, [6, 8, 14, 24][detail]), DARK);
  if (detail > 1) {
    const n = detail === 3 ? 24 : 14;
    for (const [r, w, d] of detail === 3 ? [[3.25, 0.4, 0.3], [3.9, 0.35, 0.22], [4.5, 0.4, 0.32]] : [[3.3, 0.5, 0.25], [4.45, 0.45, 0.25]]) ring(out, F, 0, Y, r, d, n, w);
    ring(out, F, 0, Y, 0.62, 0.2, 10, 0.24);
    for (let i = 0; i < 12; i++) {
      const t = (i / 12) * 2 * Math.PI,
        p = (r, da = 0) => [r * Math.cos(t + da), Y + r * Math.sin(t + da)];
      strip(out, 'trim', F, p(0.7), p(2.3), 0.18, 0.15, PALE);
      if (detail === 3) for (const k of [-1, 1]) strip(out, 'trim', F, p(2.3), p(3.05, (k * Math.PI) / 12), 0.18, 0.15, PALE);
    }
  }
  for (const s of [-1, 1]) towerFront(out, F, s, detail);
  // String courses over the whole front, stepped round the buttresses.
  if (detail) for (const [y, h, d] of [[31.6, 1.1, 0.7], [20.2, 0.5, 0.4]]) {
    course(out, F, -LOW - 0.3, LOW + 0.3, y, y + h, d);
    for (const s of [-1, 1]) course(out, look(s * LOW, 42.6, s, 0), -7.8, 7.8, y, y + h, d);
  }
  gallery(out, detail);
}
/** The steps along the whole front. */
function flight(out, F, detail) {
  const n = [0, 1, 4, 8][detail];
  for (let i = 0; i < n; i++) fbox(out, 'trim', F, -21, 21, -1.2, 2.6 - (2.6 * i) / n, i ? 2.2 + (4.4 * i) / n : -0.5, 2.2 + (4.4 * (i + 1)) / n, STEP);
}
/** The open arcade between the towers. */
function gallery(out, detail) {
  if (!detail) return;
  const n = detail > 1 ? 7 : 4,
    w = 12.6 / n,
    F = look(0, FRONT - 0.3, 0, 1);
  fbox(out, 'stone', F, -6.4, 6.4, 32.4, 34.2, -1.1, 0, STONE);
  for (let i = 0; i <= n; i++) fbox(out, 'trim', F, -6.3 + w * i - 0.2, -6.3 + w * i + 0.2, 34.2, 40.4, -0.8, -0.2, PALE);
  fbox(out, 'trim', F, -6.4, 6.4, 40.2, 41.3, -1.1, 0.1, PALE, { bottom: true });
  if (detail < 2) return;
  for (let i = 0; i < n; i++) {
    const p = arch({ u: -6.3 + w * (i + 0.5), half: w / 2 - 0.2, low: 38.2, spring: 38.2, rise: 1.7 }, detail === 3 ? 4 : 2);
    for (let k = 0; k + 1 < p.length; k++) {
      const [a, b] = [p[k], p[k + 1]];
      if (b[0] - a[0] < 1e-6) continue;
      quad4(out, 'trim', F.P(...a, -0.25), F.P(...b, -0.25), F.P(b[0], 40.2, -0.25), F.P(a[0], 40.2, -0.25), PALE);
      quad4(out, 'trim', F.P(...b, -0.75), F.P(...a, -0.75), F.P(a[0], 40.2, -0.75), F.P(b[0], 40.2, -0.75), PALE);
      quad4(out, 'trim', F.P(...a, -0.75), F.P(...b, -0.75), F.P(...b, -0.25), F.P(...a, -0.25), SHADE);
    }
  }
}
/** The lower storeys of one tower: buttresses, blind arcade and the four saints in their niches. */
function towerFront(out, F, s, detail) {
  if (!detail) return;
  const c = s * 13.1,
    S = look(s * LOW, 42.6, s, 0);
  const tiers = detail > 1 ? [[14.4, 2], [21, 1.6], [31.6, 1]] : [[14.4, 2], [31.6, 1.2]];
  for (const k of [-1, 1]) {
    buttress(out, F, c + (k * s > 0 ? 6.2 : -6.9) * s, 1.25, tiers, detail, { panels: detail === 3 });
    buttress(out, S, k * 6.3, 1.3, tiers, detail);
  }
  if (detail < 2) return;
  for (const k of [-1, 1]) {
    const p = F.P(c + (k * s > 0 ? 6.2 : -6.9) * s, 0, 1.75);
    pinnacle(out, [p[0], p[2]], 0.42, 14.4, 16.6, 21.6, fine(detail), { crockets: 2 });
    const q = S.P(k * 6.3, 0, 1.75);
    pinnacle(out, [q[0], q[2]], 0.42, 14.4, 16.6, 21.6, fine(detail), { crockets: 2 });
  }
  for (const u of [-4.7, -3.35, 3.35, 4.7]) blind(out, F, c + u, 0.48, 15, 17.8, 0.9, detail);
  for (const u of [-3.75, -1.25, 1.25, 3.75]) {
    blind(out, F, c + u, 0.92, 22.2, 27.2, 1.7, detail);
    const p = F.P(c + u, 0, 0.55);
    if (detail === 3) {
      fbox(out, 'trim', F, c + u - 0.7, c + u + 0.7, 21.5, 22.2, 0, 1.1, PALE, { bottom: true });
      lathe(out, 'trim', [p[0], p[2]], [[22.2, 0.6, 0.45], [24.6, 0.5, 0.4], [26, 0.62, 0.4], [26.35, 0.17, 0.17], [26.7, 0.28, 0.28], [27.3, 0.1, 0.1]], 6, PALE);
    } else fbox(out, 'trim', F, c + u - 0.5, c + u + 0.5, 22.2, 26.4, 0.1, 0.8, PALE);
    if (detail === 3) for (const k of [-1, 1]) strip(out, 'trim', F, k < 0 ? [c + u - 1.22, 28.3] : [c + u, 30.9], k < 0 ? [c + u, 30.9] : [c + u + 1.22, 28.3], 0.3, 0.3, PALE);
  }
  // The outer side: a tall blind window in three storeys.
  for (const [y, Y, h] of [[4, 11, 1.7], [22.2, 28, 1.9]]) for (const k of [-1, 1]) blind(out, S, k * 2.3, h * 0.9, y, Y, 2.2, detail);
  for (const u of [-3.6, -1.2, 1.2, 3.6]) blind(out, S, u, 0.6, 15, 17.8, 0.9, detail);
}
/** A blind lancet: a shadowed field in a moulded frame. */
function blind(out, F, u, half, low, spring, rise, detail) {
  win(out, F, { u, low, half, spring, rise, frame: 0.2, glass: BLIND }, Math.min(detail, 2));
}

/** The bell storey of one tower, its clock and its spire. */
function belfry(out, s, detail) {
  const [x, z, h] = [s * 13.1, 43, 6.5];
  const O = Math.PI / 8;
  abox(out, 'stone', [x - h, 32.5, z - h], [x + h, 56, z + h], STONE);
  if (!detail) {
    lathe(out, 'trim', [x, z], [[56, 5.4, 5.4], [66, 4.6, 4.6], [100.4, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
    return;
  }
  for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const F = look(x + nx * h, z + nz * h, nx, nz),
      seen = nz > 0 || nx * s > 0;
    for (const k of [-1, 1]) {
      buttress(out, F, k * 5.6, 1.15, detail > 1 ? [[46.5, 1.5], [53.6, 1]] : [[53.6, 1.3]], detail, { y0: 32.6 });
      const o = { u: k * 1.85, half: 1.3, low: nz < 0 ? 44 : 36.6, spring: 45.6, rise: 2.9 };
      win(out, F, { ...o, glass: DARK, frame: 0.4 }, detail);
      if (detail < 2) continue;
      const m = Math.round((o.spring + 1 - o.low) / (detail === 3 ? 1.1 : 1.6));
      for (let i = 0; i < m; i++) {
        const y = o.low + ((o.spring + 1 - o.low) * (i + 0.35)) / m;
        const q = [F.P(o.u - 1.25, y, 0.22), F.P(o.u + 1.25, y, 0.22), F.P(o.u + 1.25, y + 0.55, 0.08), F.P(o.u - 1.25, y + 0.55, 0.08)];
        quad4(out, 'trim', ...q, SLAT);
      }
    }
    if (seen) clock(out, F, 51.4, detail);
    else if (detail > 1) { fan(out, 'glass', range(12).map((i) => F.P(1.5 * Math.cos(i * 0.5236), 51.4 + 1.5 * Math.sin(i * 0.5236), 0.08)), SHADE); ring(out, F, 0, 51.4, 1.65, 0.2, 12, 0.35); }
    course(out, F, -h - 0.5, h + 0.5, 55.2, 56.5, 0.85);
    if (detail > 1) course(out, F, -h, h, 54.4, 55.2, 0.4);
    if (detail > 1) course(out, F, -h, h, 34.8, 35.3, 0.3);
    if (detail > 1 && seen) for (let i = 0; i < 6; i++) foil(out, F, -3.6 + i * 1.44, 34, 0.6, 0.08, detail);
    parapet(out, F, -h, h, 56.5, 59, 0.45, detail, { step: 1.5 });
    // Lucarnes in three rows up the spire.
    if (detail > 1) for (const [y, H, r, w] of [[62, 5, 4.75, 1.1], [72.4, 4.6, 3.75, 0.75], [79.4, 2.8, 2.95, 0.5]]) {
      const L = look(x + nx * r, z + nz * r, nx, nz);
      fbox(out, 'trim', L, -w, w, y, y + H * 0.62, -1.2, 0.25, PALE, { bottom: true });
      win(out, L, { u: 0, low: y + 0.4, half: w * 0.5, spring: y + H * 0.42, rise: w * 0.8, frame: 0.12, glass: DARK }, detail === 3 ? 2 : 1);
      if (detail === 2) pane(out, 'glass', L, arch({ u: 0, half: w * 0.5, low: y + 0.4, spring: y + H * 0.42, rise: w * 0.8 }, 2), 0.32, DARK);
      else pane(out, 'glass', L, arch({ u: 0, half: w * 0.5, low: y + 0.4, spring: y + H * 0.42, rise: w * 0.8 }, 3), 0.32, DARK);
      gable(out, L, 0, w * 1.15, y + H * 0.62, H * 0.6, 0.35, 1);
    }
  }
  const R = 1.0824;
  const body = [[56.4, 4.9], [63.2, 4.8], [63.4, 5.1], [63.9, 5.1], [64.1, 4.5], [72, 3.75], [72.2, 4], [72.6, 4], [72.8, 3.6], [79, 2.85], [79.2, 3.1], [79.5, 3.1], [79.7, 2.7], [83.6, 2.15], [83.8, 2.4], [84.1, 2.4], [84.3, 2.05], [92, 1.05], [92.2, 1.25], [92.5, 1.25], [92.7, 0.95], [99.6, 0.2], [99.8, 0.4], [100.4, 0.1]];
  lathe(out, 'trim', [x, z], (detail > 2 ? body : detail > 1 ? body.filter((_, i) => i % 2 === 0) : [[56.4, 4.9], [64, 4.7], [79.5, 2.8], [100.4, 0.1]]).map(([y, r]) => [y, r * R, r * R]), 8, PALE, { rotation: O });
  if (detail > 1) for (let i = 0; i < 8; i++) {
    // Crockets up the eight ribs, and the smaller gables on the oblique sides.
    const q = O + (i * Math.PI) / 4,
      m = detail === 3 ? 11 : 0;
    for (let k = 0; k < m; k++) {
      const y = 65.5 + (32 * k) / m,
        r = (4.5 - (y - 64.1) * 0.12) * R;
      knob(out, [x + r * Math.cos(q), y, z + r * Math.sin(q)], detail === 3 ? 0.3 : 0.36);
    }
    if (i % 2 || detail < 3) continue;
    const a = O * 2 + (i * Math.PI) / 4 - O + O,
      [nx, nz] = [Math.cos(a), Math.sin(a)];
    for (const [y, H, r, w] of [[72.6, 4.4, 3.7, 0.6], [64, 5, 4.6, 0.8]]) gable(out, look(x + nx * r, z + nz * r, nx, nz), 0, w, y, H, 0.2, 1);
  }
  // Pinnacles at the four corners, a tall one and two small ones each.
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const at = (p, q) => [x + a * p, z + b * q];
    pinnacle(out, at(5.7, 5.7), 0.8, 56.4, 63.4, 71, fine(detail));
    if (detail > 1) for (const p of [at(5.9, 4), at(4, 5.9)]) pinnacle(out, p, 0.42, 58.8, 62, 67, fine(detail) - 1);
  }
  star(out, [x, z], detail);
}
function clock(out, F, y, detail) {
  const n = [6, 8, 14, 24][detail],
    r = 1.86;
  fan(out, 'glass', range(n).map((i) => F.P(r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), 0.12)), DIAL);
  if (detail < 2) return;
  ring(out, F, 0, y, r + 0.12, 0.25, n, 0.3);
  if (detail === 3) for (let i = 0; i < 12; i++) { const q = (i / 12) * 2 * Math.PI, p = (k) => [k * r * Math.sin(q), y + k * r * Math.cos(q)]; strip(out, 'trim', F, p(0.68), p(0.9), 0.18, 0.13, DARK); }
  strip(out, 'trim', F, [0, y], [-0.75, y + 0.65], 0.19, 0.16, DARK);
  strip(out, 'trim', F, [0, y], [0.35, y + 1.45], 0.19, 0.14, DARK);
}
/** The iron cross in its star of rays. */
function star(out, [x, z], detail) {
  const F = look(x, z, 0, 1);
  const bar = (a, b, w) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [u, v] = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
    const p = [[a[0] + u, a[1] + v], [a[0] - u, a[1] - v], [b[0] - u, b[1] - v], [b[0] + u, b[1] + v]];
    fan(out, 'iron', p.map((q) => F.P(...q, w)), IRON);
    fan(out, 'iron', p.map((q) => F.P(...q, -w)).reverse(), IRON);
    for (let i = 0; i < 4; i++) { const [c, d] = [p[i], p[(i + 1) % 4]]; quad4(out, 'iron', F.P(...c, w), F.P(...c, -w), F.P(...d, -w), F.P(...d, w), IRON); }
  };
  bar([0, 100], [0, 106], 0.14);
  bar([-2.6, 103.2], [2.6, 103.2], 0.14);
  if (detail < 2) return;
  const q = [[0, 101.2], [2, 103.2], [0, 105.2], [-2, 103.2]];
  for (let i = 0; i < 4; i++) bar(q[i], q[(i + 1) % 4], 0.07);
  if (detail === 3) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bar([a * 0.3, 103.2 + b * 0.3], [a * 1.5, 103.2 + b * 1.5], 0.06);
}

/** The iron flèche over the crossing. */
function fleche(out, detail) {
  const at = [0, CROSS],
    O = Math.PI / 8;
  if (detail < 2) return lathe(out, 'iron', at, [[41, 2.1, 2.1], [52, 1.7, 1.7], [76, 0, 0]], detail ? 6 : 4, IRON);
  lathe(out, 'iron', at, [[40.5, 2.5, 2.5], [44.4, 2, 2], [44.6, 2.4, 2.4], [45, 2.4, 2.4], [45.1, 1.35, 1.35], [51.4, 1.35, 1.35], [51.6, 2.3, 2.3], [52, 2.3, 2.3], [52.2, 1.5, 1.5], [56, 1.2, 1.2], [73.8, 0.13, 0.13], [74.1, 0.32, 0.32], [74.5, 0.12, 0.12], [76.4, 0, 0]], 8, IRON, { rotation: O });
  for (let i = 0; i < 8; i++) {
    const q = O + (i * Math.PI) / 4,
      [c, s] = [Math.cos(q), Math.sin(q)];
    lathe(out, 'iron', [2 * c, CROSS + 2 * s], [[45, 0.16, 0.16], [51.6, 0.16, 0.16], [52, 0.24, 0.24], [55.6, 0, 0]], 4, IRON);
    if (detail === 3) for (let k = 0; k < 7; k++) { const y = 56.5 + k * 2.3, r = 1.25 - (y - 56) * 0.06; knob(out, [r * c, y, CROSS + r * s], 0.17, IRON, 'iron'); }
  }
}

/** The low sacristy behind the apse, under a parapet with corner posts. */
function sacristy(out, detail) {
  const [x0, x1, z0, z1] = [-11, 4.2, -59.3, -48];
  abox(out, 'stone', [x0, -1.2, z0], [x1, 5.8, z1], STONE);
  if (detail < 1) return;
  for (const F of [wallFace([x1, -51], [x1, z0]), wallFace([x1, z0], [x0, z0]), wallFace([x0, z0], [x0, -51])]) {
    parapet(out, F, 0, F.length, 5.8, 8, 0.1, detail, { step: 1.9 });
    if (detail < 2) continue;
    const n = Math.round(F.length / 3.8);
    for (let i = 0; i < n; i++) {
      const u = (F.length * (i + 0.5)) / n;
      flat(out, 'glass', F, u - 0.65, u + 0.65, 1.4, 4.4, 0.06, GLASS);
      if (detail === 3) { band(out, 'trim', F, [[u - 0.65, 1.4], [u - 0.65, 4.4], [u + 0.65, 4.4], [u + 0.65, 1.4]], [[u - 0.9, 1.4], [u - 0.9, 4.65], [u + 0.9, 4.65], [u + 0.9, 1.4]], 0.16, PALE); course(out, F, u - 1, u + 1, 1.1, 1.4, 0.25); }
    }
  }
  if (detail > 1) for (const x of [x0, x1]) lathe(out, 'trim', [x, z0], [[5.6, 0.62, 0.62], [8, 0.62, 0.62], [9.4, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
}

function build(out, detail) {
  storeys(out, detail);
  for (const s of [-1, 1]) {
    transept(out, s, detail);
    belfry(out, s, detail);
  }
  front(out, detail);
  fleche(out, detail);
  sacristy(out, detail);
  cresting(out, [0, 36], [0, BACK], RIDGE, detail);
  cresting(out, [-24.2, CROSS], [24.2, CROSS], RIDGE, detail);
}

const skyline = (out) => build(out, 0);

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

