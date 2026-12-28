/**
 * Riverside Church, New York (Henry C. Pelton and Allen & Collens, 1927-1930): a Gothic church of buff Indiana
 * limestone after Chartres, whose bell tower climbs 392 feet over the nave in stepped corner buttresses to an
 * eight-sided crown of open arches and pinnacles. The nave runs north from the tower to a seven-sided apse,
 * five bays of twin lancets under rosettes between tall buttresses. South of the tower stand a stair front with
 * polygonal turrets, a gabled chapel, the plain tall Martin Luther King Jr. Wing (1959) and the old
 * fieldstone gymnasium; a cloister passage runs out to the entrance on Claremont Avenue.
 *
 * Frame (footprint.json): +X points uptown along the nave, -Z to Riverside Drive; y = 0 lies 36 m above the sea
 * at the west portal and the ground falls to the north-east. Plan from state orthophotos and the city's map, heights
 * from photographs scaled by the published height. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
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
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  rough: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95 },
};

const STONE = rgb('d8d0bf'),
  PALE = rgb('e2dacb'),
  SHADE = rgb('8d867a'),
  WING = rgb('cbc2b0');
const LEAD = rgb('94a0a6'),
  FLAT = rgb('a9a59c'),
  TILE = rgb('b07a68'),
  COPPER = rgb('a5bbab'),
  FIELD = rgb('9a8f80');
const GLASS = rgb('34424f'),
  DARK = rgb('2b2a28');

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

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A standing figure of stone, h high. */
function figure(out, slot, [x, z], y, h, color, detail) {
  if (detail < 2) return lathe(out, slot, [x, z], [[y, h * 0.2, h * 0.2], [y + h * 0.78, h * 0.17, h * 0.17], [y + h, h * 0.06, h * 0.06]], 4, color);
  if (detail < 3) return lathe(out, slot, [x, z], [[y, h * 0.23, h * 0.2], [y + h * 0.5, h * 0.17, h * 0.15], [y + h * 0.74, h * 0.2, h * 0.15], [y + h * 0.84, h * 0.06, h * 0.06], [y + h * 0.92, h * 0.09, h * 0.09], [y + h, h * 0.04, h * 0.04]], 6, color);
  lathe(out, slot, [x, z], [[y, h * 0.24, h * 0.2], [y + h * 0.1, h * 0.22, h * 0.18], [y + h * 0.38, h * 0.18, h * 0.16], [y + h * 0.56, h * 0.15, h * 0.13], [y + h * 0.7, h * 0.2, h * 0.14], [y + h * 0.8, h * 0.18, h * 0.12], [y + h * 0.84, h * 0.06, h * 0.06]], 10, color);
  // A fold of the cloak and the bent arm.
  lathe(out, slot, [x + h * 0.08, z + h * 0.07], [[y + h * 0.05, h * 0.1, h * 0.1], [y + h * 0.62, h * 0.08, h * 0.08], [y + h * 0.7, h * 0.02, h * 0.02]], 6, color);
  lathe(out, slot, [x, z], [[y + h * 0.83, h * 0.045, h * 0.045], [y + h * 0.89, h * 0.08, h * 0.08], [y + h * 0.95, h * 0.08, h * 0.08], [y + h, h * 0.03, h * 0.03]], 8, color, { capBottom: true });
}

const FOOT = -5.5;

/** A block of masonry, x0..x1 by z0..z1. */
const block = (out, x0, z0, x1, z1, y, Y, color = STONE, slot = 'stone') => abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });

/** The wall facing angle a (0 north, a quarter turn east) at distance d from a middle point. */
const toward = ([x, z], a, d) => facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
const QUARTERS = [0, 1, 2, 3].map((i) => (i * Math.PI) / 2);
const EIGHTHS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);

/** An eight-sided shaft with flat sides to the four walls; rows are [y, half width]. */
const octagon = (out, slot, c, rows, color, detail, options = {}) =>
  lathe(out, slot, c, (detail > 1 ? rows : [rows[0], rows[rows.length - 1]]).map(([y, r]) => [y, r * 1.0824, r * 1.0824]), detail ? 8 : 4, color, { rotation: detail ? Math.PI / 8 : Math.PI / 4, ...options });

const course = (out, F, a, b, y, Y, d, color = PALE) => fbox(out, 'trim', F, a, b, y, Y, 0, d, color, { bottom: d > 0.3 });
/** The shared buttress; its little capping courses only close up. */
const pier = (out, F, u, half, tiers, detail, o) => buttress(out, F, u, half, detail === 1 ? [[tiers[tiers.length - 1][0], tiers[0][1] * 0.6]] : tiers, detail === 2 ? 1 : detail, o);

/** An openwork parapet: rail, foot and little posts. */
function balustrade(out, F, a, b, y, detail, { color = PALE, h = 1.25, thick = 0.3 } = {}) {
  if (detail < 3) return fbox(out, 'trim', F, a, b, y, y + h, -thick, 0, color);
  fbox(out, 'trim', F, a, b, y, y + 0.28, -thick, 0.08, color, { bottom: true });
  fbox(out, 'trim', F, a, b, y + h - 0.24, y + h, -thick, 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / 1.05));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.12 + ((b - a - 0.24) * i) / n;
    fbox(out, 'trim', F, u - 0.12, u + 0.12, y + 0.26, y + h - 0.22, -thick + 0.05, 0, color);
  }
  flat(out, 'trim', F, a, b, y + 0.28, y + h - 0.24, -thick + 0.04, SHADE);
}

/** A round window: glass, a moulded ring and, close up, a wheel of small lobes. */
function rose(out, F, u, y, r, detail, petals = 8) {
  const n = [6, 8, 12, 20][detail];
  const at = (i, q, d) => F.P(u + q * Math.cos((i / n) * 6.28318), y + q * Math.sin((i / n) * 6.28318), d);
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(i, r, 0.07)), GLASS);
  if (detail < 2) return;
  ring(out, F, u, y, r + 0.16, 0.24, n, 0.46);
  if (detail < 3) return;
  ring(out, F, u, y, r * 0.42, 0.14, 12, 0.16);
  for (let i = 0; i < petals; i++) {
    const a = ((i + 0.5) / petals) * 6.28318;
    ring(out, F, u + r * 0.72 * Math.cos(a), y + r * 0.72 * Math.sin(a), r * 0.24, 0.13, 8, 0.12);
  }
}

/** A round arch standing out over a wall in receding orders. */
function hood(out, F, u, spring, half, detail, { low = spring, orders = 2, w = 0.45, d = 0.5 } = {}) {
  if (detail < 2) return;
  const steps = detail === 3 ? 6 : 3;
  for (let i = 0; i < orders; i++) {
    const a = arch({ u, half: half + w * i, low, spring, round: true }, steps),
      b = arch({ u, half: half + w * (i + 1), low, spring, round: true }, steps),
      e = (d * (i + 1)) / orders;
    band(out, 'trim', F, a, b, e, i % 2 ? PALE : STONE);
    if (detail === 3) reveal(out, 'trim', F, a, a, e, e - d / orders, SHADE);
    if (i === orders - 1) reveal(out, 'trim', F, b, b, 0, e, PALE);
  }
}

/** A row of round-headed openings with little columns between them. */
function gallery(out, F, a, b, low, spring, n, detail, { glass = DARK, fill = 0.62 } = {}) {
  const w = (b - a) / n,
    half = (w * fill) / 2;
  for (let i = 0; i < n; i++) {
    const u = a + w * (i + 0.5);
    if (detail < 3) {
      pane(out, 'glass', F, arch({ u, half, low, spring, round: true }, detail), 0.06, glass);
      continue;
    }
    win(out, F, { u, low, half, spring, round: true, glass, frame: Math.min(0.28, w * 0.13) }, 2);
    for (const s of [-1, 1]) {
      const p = F.P(u + s * (half + w * 0.09), 0, 0.3);
      lathe(out, 'trim', [p[0], p[2]], [[low, 0.13, 0.13], [spring - 0.35, 0.12, 0.12], [spring, 0.2, 0.2]], 6, PALE);
    }
  }
}

const C = [-7.8, -13];
/** Stages of the tower over the gallery: [from, to, half width at the buttresses]. */
const STAGES = [
  [46, 62.3, 11],
  [63.4, 79.6, 10.3],
  [81, 87.6, 9.5],
  [89, 95, 8.7],
  [96.4, 104, 7.7],
];

/** The bell tower. */
function tower(out, detail) {
  base(out, detail);
  STAGES.forEach(([y, Y, h], i) => {
    const next = STAGES[i + 1]?.[2] ?? 6.6,
      up = STAGES[i + 1]?.[0] ?? 105.4,
      core = i < 3 ? h - 1.1 : 6.5;
    if (i < 3 && detail > 0) block(out, C[0] - core, C[1] - core, C[0] + core, C[1] + core, y, up);
    const w = [3.9, 3.7, 3.4, 4.2, 3.2][i],
      w2 = [3.7, 3.4, 4.2, 3.2, 2.1][i];
    if (detail === 0) {
      block(out, C[0] - h, C[1] - h, C[0] + h, C[1] + h, y, Y);
      hip(out, 'trim', [C[0] - h, C[1] - h, C[0] + h, C[1] + h], Y, [C[0] - next, C[1] - next, C[0] + next, C[1] + next], up, PALE, { top: i === 4 });
      return;
    }
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const rect = (e, q) => [C[0] + Math.min(sx * (e - q), sx * e), C[1] + Math.min(sz * (e - q), sz * e), C[0] + Math.max(sx * (e - q), sx * e), C[1] + Math.max(sz * (e - q), sz * e)];
        const [x0, z0, x1, z1] = rect(h, w);
        block(out, x0, z0, x1, z1, y, Y);
        hip(out, 'trim', rect(h, w), Y, rect(next, w2), up, PALE, { top: i === 4 });
        if (detail > 1) abox(out, 'trim', [x0 - 0.14, Y - 0.3, z0 - 0.14], [x1 + 0.14, Y, z1 + 0.14], PALE);
        // A canopied figure or a needle against the outer corner.
        if (i !== 1 && (detail > 1 || i === 0 || i === 3)) {
          const e = [10.6, 0, 9.4, 8.6, 7.6][i],
            q = [C[0] + sx * e, C[1] + sz * e];
          pinnacle(out, q, [1, 0, 0.75, 0.75, 0.62][i], [48, 0, 84, 92, 100][i], [54.5, 0, 90.5, 97.5, 105][i], [61.5, 0, 95.4, 102.5, 110.5][i], i || detail < 3 ? Math.min(detail - 1, 2) : 3, { crockets: 3 });
        }
        if (detail === 3 && i < 3)
          for (const F of [facade([C[0] + sx * h, C[1] + sz * (h - w * 0.5)], [0, -sx]), facade([C[0] + sx * (h - w * 0.5), C[1] + sz * h], [sz, 0])])
            for (const v of [0.3, 0.72]) win(out, F, { u: 0, low: y + (Y - y) * v, half: 0.2, spring: y + (Y - y) * v + 1, round: true, frame: 0.14 }, 2);
      }
  });
  for (const a of QUARTERS) {
    const F = (h) => toward(C, a, detail ? h - 1.1 : h);
    const f1 = F(11),
      f2 = F(10.3),
      f3 = F(9.5);
    for (const s of [-1, 1]) {
      win(out, f1, { u: s * 2.85, low: 52.4, half: 1.3, spring: 60, round: true, frame: 0.5, lights: 3, transom: 56.4 }, detail);
      if (detail === 3) hood(out, f1, s * 2.85, 60, 1.9, 3, { orders: 1, w: 0.4, d: 0.5, low: 52.4 });
      if (detail === 0) flat(out, 'glass', f2, s * 2.9 - 1.6, s * 2.9 + 1.6, 63.6, 79, 0.1, GLASS);
      else for (const q of [-1, 1]) win(out, f2, { u: s * 2.9 + q * 0.92, low: 63.8, half: 0.58, spring: 78.8, round: true, frame: 0.3, transom: 69.6, glass: GLASS }, detail);
    }
    if (detail > 0) {
      pier(out, f1, 0, 0.7, [[62, 0.9]], detail, { y0: 50 });
      pier(out, f2, 0, 0.75, [[79.5, 0.85]], detail, { y0: 62 });
      gallery(out, f3, -4.6, 4.6, 82, 86.6, 3, detail, { fill: 0.55 });
      if (detail > 1) course(out, f2, -6.4, 6.4, 80.2, 81, 0.6);
      if (detail > 1) course(out, f1, -6.8, 6.8, 62.6, 63.2, 0.5);
      if (detail === 3) for (let i = 0; i < 13; i++) fbox(out, 'trim', f2, -5.8 + i * 0.93, -5.4 + i * 0.93, 79.7, 80.25, 0, 0.45, PALE, { bottom: true });
      // Gabled tabernacle in front of the bells.
      const g = toward(C, a, 7.6);
      fbox(out, 'trim', g, -1.1, 1.1, 88.6, 94.6, -1.4, 0, STONE);
      if (detail > 1) win(out, g, { u: 0, low: 89.6, half: 0.55, spring: 93, rise: 1, glass: DARK }, 2);
      const p = g.P(0, 0, -0.4);
      pinnacle(out, [p[0], p[2]], 1.15, 93.8, 95, 100.5, detail);
    } else flat(out, 'glass', f3, -4, 4, 82.2, 87, 0.1, GLASS);
  }
  crown(out, detail);
}

/** The eight-sided bell chamber and the crown of arches, gablets and pinnacles. */
function crown(out, detail) {
  octagon(out, 'stone', C, [[88, 6.7], [104, 6.6]], STONE, detail);
  octagon(out, 'stone', C, [[104, 6.5], [112, 6.4]], STONE, detail);
  octagon(out, 'roof', C, [[111.6, 6], [114.2, 0]], FLAT, detail);
  for (const a of EIGHTHS) {
    const F = toward(C, a, 6.62),
      G = toward(C, a, 6.45),
      side = a % (Math.PI / 2) < 0.1;
    if (detail === 0) {
      if (side) flat(out, 'glass', F, -3.2, 3.2, 95.5, 103, 0.12, GLASS);
      continue;
    }
    for (const s of [-1, 1]) win(out, F, { u: s * 1.25, low: 94.8, half: 0.72, spring: 102.4, rise: 1.3, frame: 0.26, glass: DARK, transom: detail > 1 ? 98.4 : 0 }, detail);
    if (detail > 1) gallery(out, G, -2.3, 2.3, 105, 107.7, 3, 2, { fill: 0.58 });
    else flat(out, 'glass', G, -1.9, 1.9, 105, 108, 0.1, DARK);
    if (detail > 1) course(out, F, -2.75, 2.75, 104, 104.6, 0.45);
    if (detail > 1) course(out, G, -2.7, 2.7, 109.4, 110.2, 0.5);
    balustrade(out, toward(C, a, 6.8), -2.8, 2.8, 110.2, detail, { h: 3, thick: 0.4 });
    // A gablet over the middle of each side, and a pinnacle on each corner.
    if (detail > 1) {
      const H = toward(C, a, 6.9);
      tri(out, 'trim', H.P(-0.95, 111, 0.1), H.P(0.95, 111, 0.1), H.P(0, 115.2, 0.1), PALE);
      tri(out, 'trim', H.P(0.95, 111, -0.4), H.P(-0.95, 111, -0.4), H.P(0, 115.2, -0.4), PALE);
      for (const s of [-1, 1]) quad4(out, 'trim', H.P(s * 0.95, 111, s > 0 ? 0.1 : -0.4), H.P(s * 0.95, 111, s > 0 ? -0.4 : 0.1), H.P(0, 115.2, s > 0 ? -0.4 : 0.1), H.P(0, 115.2, s > 0 ? 0.1 : -0.4), PALE);
    }
    const b = a + Math.PI / 8,
      r = 7.15;
    if (detail > 1) pinnacle(out, [C[0] + r * Math.cos(b), C[1] + r * Math.sin(b)], 0.55, 103, 112.4, 117.4, detail - 1);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pinnacle(out, [C[0] + sx * 6.1, C[1] + sz * 6.1], 0.95, 103.6, 113, 119.5, detail, { crockets: 5 });
}

/** The tower's foot: portal, great arch with its round window, open gallery and balustrade. */
function base(out, detail) {
  const [x0, x1, z0, z1] = [-18.8, 3.2, -27, 1];
  block(out, x0, z0, x1, z1, FOOT, 47.6);
  for (const [F, west] of [[facade([C[0], z0], [-1, 0]), true], [facade([C[0], z1], [1, 0]), false]]) {
    const d0 = west ? 3.2 : 2.2;
    for (const s of [-1, 1]) {
      if (!west && s < 0) continue;
      const tiers = [[9, d0], [20, d0 * 0.78], [32, d0 * 0.52], [43, d0 * 0.3]];
      if (detail === 0) fbox(out, 'stone', F, s * 8.6 - 2.5, s * 8.6 + 2.5, FOOT, 36, 0, d0 * 0.6, STONE);
      else pier(out, F, s * 8.6, 2.5, tiers, detail, { y0: FOOT });
    }
    if (detail > 0) {
      rose(out, F, 0, 26.8, 2.7, detail);
      hood(out, F, 0, 26.8, 4.4, detail, { orders: detail === 3 ? 4 : 2, w: detail === 3 ? 0.42 : 0.84, d: 1.2 });
      course(out, F, -6, 6, 33.4, 34.1, 0.8);
      gallery(out, F, -5.9, 5.9, 34.6, 38.6, 4, detail);
      course(out, F, -6.1, 6.1, 41.4, 41.9, 0.4);
      if (detail > 1) for (const s of [-1, 1]) hood(out, F, s * 3, 43, 2.3, detail, { orders: 1, w: 0.3, d: 0.3 });
      if (detail === 3) for (let i = 0; i < 14; i++) fbox(out, 'trim', F, -5.9 + i * 0.88, -5.5 + i * 0.88, 32.8, 33.45, 0, 0.6, PALE, { bottom: true });
    } else {
      flat(out, 'glass', F, -5, 5, 34.8, 39.4, 0.12, DARK);
      flat(out, 'glass', F, -2.4, 2.4, 24.4, 29.2, 0.12, GLASS);
    }
    course(out, F, -11.4, 11.4, 46.4, 47.6, 0.9);
    if (detail > 0) balustrade(out, facade(F.P(0, 0, 0.8).filter((_, i) => i !== 1), F.along), -11.6, 11.6, 47.6, detail, { color: COPPER, h: 1.5 });
  }
  const W = facade([C[0], z0], [-1, 0]);
  portal(out, W, detail);
  if (detail > 1) {
    // Seven figures in an arcade over the portal.
    course(out, W, -5.2, 5.2, 18.9, 19.3, 0.6);
    course(out, W, -5.2, 5.2, 23, 23.4, 0.6);
    for (let i = 0; i < 7; i++) {
      const u = -4.2 + i * 1.4;
      pane(out, 'trim', W, arch({ u, half: 0.52, low: 19.3, spring: 22.2, round: true }, 2), 0.06, SHADE);
      const p = W.P(u, 0, 0.32);
      figure(out, 'trim', [p[0], p[2]], 19.3, 2.6, PALE, detail - 1);
    }
  }
  const N = facade([x1, C[1]], [0, -1]),
    S = facade([x0, C[1]], [0, 1]);
  if (detail > 0)
    for (const F of [N, S]) {
      course(out, F, -14.4, 14.4, 46.4, 47.6, 0.6);
      balustrade(out, facade(F.P(0, 0, 0.5).filter((_, i) => i !== 1), F.along), -14.6, 14.6, 47.6, detail, { color: COPPER, h: 1.5 });
      if (detail > 1) gallery(out, F, -5.9, 5.9, 43.9, 45.2, 5, 2);
    }
  // The big stair turret at the south-east corner, with its open lookout.
  const c = [-15.9, 0.4];
  octagon(out, 'stone', c, [[FOOT, 2.75], [34, 2.65], [34.6, 2.9], [36.4, 2.9], [36.4, 2.5], [49.3, 2.45]], STONE, detail);
  octagon(out, 'trim', c, [[49, 2.6], [49.3, 2.85], [50.8, 2.85]], PALE, detail, { capBottom: true });
  if (detail > 0)
    for (const a of EIGHTHS.filter((v) => Math.sin(v) > -0.1)) {
      const F = toward(c, a, 2.5);
      win(out, F, { u: 0, low: 42.6, half: 0.5, spring: 47, round: true, glass: DARK }, detail);
      if (detail > 1) {
        win(out, toward(c, a, 2.7), { u: 0, low: 25, half: 0.2, spring: 30, round: true, frame: 0.16 }, 2);
        balustrade(out, toward(c, a, 2.95), -1.2, 1.2, 36.4, detail, { color: COPPER, h: 1.1 });
      }
    }
}

/** The west portal: receding pointed orders under a steep gable, two doors and a carved field. */
function portal(out, F, detail) {
  const o = (h, e = 0) => arch({ u: 0, half: h, low: 0.7, spring: 4.6 + e, rise: h * 1.35 }, [1, 2, 4, 8][detail]);
  if (detail === 0) return;
  // Gable block in front of the wall.
  fbox(out, 'stone', F, -5.6, 5.6, FOOT, 9.4, -0.4, 1.9, STONE);
  tri(out, 'stone', F.P(-5.6, 9.4, 1.9), F.P(5.6, 9.4, 1.9), F.P(0, 17.6, 1.9), STONE);
  for (const s of [-1, 1]) quad4(out, 'trim', F.P(s * 5.8, 9.2, s > 0 ? 2.05 : -0.2), F.P(s * 5.8, 9.2, s > 0 ? -0.2 : 2.05), F.P(0, 17.9, s > 0 ? -0.2 : 2.05), F.P(0, 17.9, s > 0 ? 2.05 : -0.2), PALE);
  const orders = detail === 3 ? 6 : 3,
    w = 2.1 / orders;
  for (let i = 0; i < orders; i++) {
    const a = o(2.5 + w * i),
      b = o(2.5 + w * (i + 1)),
      d = 1.98 + 0.02 * i;
    if (detail === 3) {
      band(out, 'trim', F, a, b, d + (i % 2 ? 0.16 : 0), i % 2 ? PALE : STONE);
      if (i % 2) reveal(out, 'trim', F, a, a, d + 0.16, d, SHADE), reveal(out, 'trim', F, b, b, d, d + 0.16, SHADE);
    } else if (detail === 2) band(out, 'trim', F, a, b, d + (i % 2) * 0.12, i % 2 ? SHADE : PALE);
  }
  pane(out, 'trim', F, o(2.5), 1.97, detail > 1 ? STONE : SHADE);
  if (detail < 2) return flat(out, 'glass', F, -1.9, 1.9, 0.6, 4.6, 2.02, DARK);
  for (const s of [-1, 1]) flat(out, 'glass', F, s * 1.15 - 0.85, s * 1.15 + 0.85, 0.7, 4.4, 2.05, rgb('5c3527'));
  course(out, facade(F.P(0, 0, 1.97).filter((_, i) => i !== 1), F.along), -2.4, 2.4, 4.5, 4.95, 0.12);
  for (let i = 0; i < 4; i++) fbox(out, 'trim', F, -4.6 - i * 0.3, 4.6 + i * 0.3, FOOT, 0.6 - i * 0.17, 1.9, 2.4 + i * 0.4, PALE);
  if (detail === 3) {
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const p = F.P(s * (2.75 + i * 0.5), 0, 2.3);
        lathe(out, 'trim', [p[0], p[2]], [[0.7, 0.2, 0.2], [1.6, 0.16, 0.16]], 6, PALE);
        figure(out, 'trim', [p[0], p[2]], 1.6, 2.3, PALE, 2);
        lathe(out, 'trim', [p[0], p[2]], [[4.1, 0.12, 0.12], [4.6, 0.28, 0.28]], 6, PALE, { capBottom: true });
      }
    const p = F.P(0, 0, 2.12);
    figure(out, 'trim', [p[0], p[2]], 5, 1.8, PALE, 2);
    ring(out, F, 0, 13.4, 0.9, 2, 10, 0.2);
    knob(out, F.P(0, 18, 1.9), 0.5);
  }
}

const APSE = [[43, 12.9], [48, 10.3], [51.4, 6.1], [52.8, 2.1], [52.8, -2.1], [51.4, -6.1], [48, -10.3], [43, -12.9]].map(([x, z]) => [x, C[1] - z]);
const AISLE = [[43, 16.6], [49.1, 12.8], [53, 7.3], [54.6, 2.4], [54.6, -2.4], [53, -7.3], [49.1, -12.8], [43, -15.4]].map(([x, z]) => [x, C[1] - z]);

/** Nave of five bays and the seven-sided apse. */
function nave(out, detail) {
  const [x0, x1, w, e] = [3, 43, C[1] - 12.9, C[1] + 12.9];
  extrude(out, 'stone', [[x0, w], ...APSE, [x0, e]], FOOT, 30.2, STONE, { topColor: FLAT });
  extrude(out, 'stone', [[x0, C[1] - 16.6], ...AISLE, [x0, C[1] + 15.4]], FOOT, 14.2, STONE, { top: false });
  // The sloping lead over the aisles.
  const low = [[x0, C[1] - 16.6], ...AISLE, [x0, C[1] + 15.4]],
    high = [[x0, w], ...APSE, [x0, e]];
  for (let i = 0; i + 1 < low.length; i++) quad4(out, 'roof', [low[i + 1][0], 14.2, low[i + 1][1]], [low[i][0], 14.2, low[i][1]], [high[i][0], 16.4, high[i][1]], [high[i + 1][0], 16.4, high[i + 1][1]], LEAD);
  // The high roof, hipped round the apse.
  const T = [43.4, 43, C[1]],
    R = [x0, 43, C[1]],
    k = 0.94,
    eave = APSE.map(([x, z]) => [43 + (x - 43) * k, 30.4, C[1] + (z - C[1]) * k]);
  fan(out, 'roof', [eave[0], [x0, 30.4, eave[0][2]], R, T], LEAD);
  fan(out, 'roof', [[x0, 30.4, eave[7][2]], eave[7], T, R], LEAD);
  for (let i = 0; i < 7; i++) tri(out, 'roof', eave[i + 1], eave[i], T, LEAD);
  if (detail === 0) {
    for (const F of [facade([23, w], [-1, 0]), facade([23, e], [1, 0])]) for (let i = 0; i < 5; i++) flat(out, 'glass', F, -18.5 + i * 8, -13.5 + i * 8, 18, 28, 0.12, GLASS);
    return;
  }
  for (const [F, reach, side] of [[facade([23, w], [-1, 0]), 3.7, 1], [facade([23, e], [1, 0]), 2.5, -1]]) {
    const G = facade(F.P(0, 0, reach).filter((_, i) => i !== 1), F.along);
    for (let i = 0; i < 5; i++) {
      const u = -16 + i * 8;
      for (const s of [-1, 1]) win(out, F, { u: u + s * 1.35, low: 17.6, half: 0.92, spring: 22.8, rise: 1.3, transom: detail > 2 ? 20.2 : 0 }, detail);
      rose(out, F, u, 26.5, 1.45, detail);
      hood(out, F, u, 26, 2.75, detail, { low: 17.2, orders: detail === 3 ? 3 : 1, w: detail === 3 ? 0.33 : 0.8, d: 0.9 });
      win(out, G, { u, low: 2.6, half: 1.4, spring: 7, rise: 1.7, frame: 0.4, lights: 2 }, detail);
      if (detail > 1) gallery(out, G, u - 2.8, u + 2.8, 11.2, 12.7, 5, 2);
    }
    for (let i = 0; i <= 5; i++) {
      const u = -20 + i * 8;
      if (i === (side > 0 ? 5 : 0)) continue;
      pier(out, F, u, 0.85, [[11.5, reach + 1], [19.5, reach * 0.62], [27.5, 1.2]], detail, { y0: FOOT });
      if (detail > 1) gable(out, F, u, reach + 1, detail);
    }
    course(out, F, -20, 20, 29.6, 30.2, 0.7);
    balustrade(out, facade(F.P(0, 0, 0.6).filter((_, i) => i !== 1), F.along), -20, 20, 30.2, detail, { color: COPPER, h: 1.5 });
    if (detail > 1) for (let i = 0; i <= 5; i++) fbox(out, 'trim', F, -20.45 + i * 8, -19.55 + i * 8, 29.6, 32.2, 0, 1.1, PALE, { bottom: true });
  }
  for (let i = 0; i < 7; i++) {
    const F = wallFace(APSE[i + 1], APSE[i]),
      G = wallFace(AISLE[i + 1], AISLE[i]),
      u = F.length / 2;
    win(out, F, { u, low: 17.4, half: 1.25, spring: 25, rise: 1.9, lights: 2, frame: 0.4 }, detail);
    win(out, G, { u: G.length / 2, low: 3, half: 1.25, spring: 7.4, rise: 1.7, lights: 2, frame: 0.4 }, detail);
    if (detail > 1) course(out, F, 0, F.length, 29.6, 30.2, 0.6);
    balustrade(out, facade(F.P(0, 0, 0.5).filter((_, j) => j !== 1), F.along), -0.2, F.length + 0.2, 30.2, detail, { color: COPPER, h: 1.5 });
    if (i === 0) continue;
    const a = Math.atan2(APSE[i][1] - C[1], APSE[i][0] - 42),
      B = facade(APSE[i], [Math.sin(a), -Math.cos(a)]);
    pier(out, B, 0, 0.7, [[11.5, 3], [19, 1.9], [27.5, 1]], detail, { y0: FOOT });
    const p = B.P(0, 0, 0.2);
    pinnacle(out, [p[0], p[2]], 0.62, 28.5, 32.4, 36.6, detail === 3 ? 3 : 1);
  }
  // The angel on the end of the roof, the stair turret at the north-west corner, the chimney at the other.
  figure(out, 'roof', [43.4, C[1]], 42.8, 3.4, rgb('6f7a78'), Math.min(detail, 2));
  const c = [42.6, C[1] - 14.6];
  octagon(out, 'stone', c, [[FOOT, 2.6], [28, 2.45], [30, 2.8], [31.4, 2.8]], STONE, detail);
  octagon(out, 'stone', c, [[31, 1.75], [35.4, 1.75]], STONE, detail, { capTop: false });
  octagon(out, 'trim', c, [[35.3, 2.1], [41, 0]], PALE, detail, { capBottom: true });
  if (detail > 1) {
    for (const a of EIGHTHS) {
      win(out, toward(c, a, 1.75), { u: 0, low: 32, half: 0.4, spring: 34.3, round: true, glass: DARK, frame: 0.18 }, 2);
      balustrade(out, toward(c, a, 2.85), -1.15, 1.15, 31.4, detail, { color: COPPER, h: 1.2 });
      if (Math.sin(a) < 0.1) win(out, toward(c, a, 2.55), { u: 0, low: 21.5, half: 0.36, spring: 25.5, round: true }, 2);
    }
    knob(out, [c[0], 41.1, c[1]], 0.35);
  }
  lathe(out, 'stone', [43.4, C[1] + 9.6], [[29, 1.2, 1.2], [38, 1.1, 1.1], [38, 1.35, 1.35], [38.6, 1.35, 1.35]], detail === 3 ? 12 : 6, STONE);
  porch(out, detail);
}

/** A little gable at the head of a buttress's lowest stage. */
function gable(out, F, u, d, detail) {
  const [y, Y, w] = [10.4, 13.6, 0.98];
  tri(out, 'trim', F.P(u - w, y, d + 0.05), F.P(u + w, y, d + 0.05), F.P(u, Y, d + 0.05), PALE);
  for (const s of [-1, 1]) {
    const [p, q] = [d + 0.05, d - 1.9];
    quad4(out, 'trim', F.P(u + s * w, y, s > 0 ? p : q), F.P(u + s * w, y, s > 0 ? q : p), F.P(u, Y, s > 0 ? q : p), F.P(u, Y, s > 0 ? p : q), PALE);
  }
  if (detail === 3) knob(out, F.P(u, Y, d - 0.2), 0.26);
}

/** The carved porch at the north-west corner, a box bristling with niches and needles. */
function porch(out, detail) {
  const [x0, x1, z0, z1] = [45.4, 51.8, -30.4, -22.5];
  block(out, x0, z0, x1, z1, FOOT, 14.6);
  const W = facade([(x0 + x1) / 2, z0], [-1, 0]),
    N = facade([x1, (z0 + z1) / 2 - 0.6], [0, -1]);
  win(out, N, { u: 0, low: -0.6, half: 1.05, spring: 3, rise: 1.5, glass: DARK, frame: 0.6 }, detail);
  for (const F of [W, N]) {
    win(out, F, { u: 0, low: 8.6, half: 1.1, spring: 11.4, rise: 1.4, lights: 2 }, detail);
    battlement(out, F, -3.2, 3.2, 14.4, 15.4, 0.1, detail, { step: 1.2 });
    if (detail > 1) for (const s of [-1, 1]) for (const q of [1.75, 2.9]) {
      const p = F.P(s * q, 0, 0.3);
      pinnacle(out, [p[0], p[2]], 0.34, 5.8, 9, 12.4, detail - 1);
      pinnacle(out, [p[0], p[2]], 0.3, 11, 14.6, 17.6, detail - 1);
    }
  }
}

/** South of the tower: the stair front with its turrets, the chapel wing, terrace, cloister and entrance. */
function south(out, detail) {
  block(out, -24.4, -25.4, -18.7, -0.6, FOOT, 36.2);
  const S = facade([-24.4, C[1]], [0, 1]);
  // Gable over the middle, turrets either side.
  extrudeGable(out, S, 4.7, 36, 42.6, 5.6);
  if (detail > 0) win(out, S, { u: 0, low: 30.4, half: 1.3, spring: 35, rise: 2, lights: 2, frame: 0.4 }, detail);
  for (const s of [-1, 1]) {
    const c = [-22.1, C[1] + s * 7.4];
    octagon(out, 'stone', c, [[20, 3], [44.6, 2.75], [44.6, 2.95], [45.6, 2.95]], STONE, detail);
    const t = [-22.4, C[1] + s * 12];
    octagon(out, 'stone', t, [[FOOT, 3.1], [13, 2.9], [34, 2.6], [35, 3], [36, 3]], STONE, detail);
    if (detail === 0) continue;
    for (const a of EIGHTHS) {
      if (Math.cos(a) < 0.1) {
        win(out, toward(c, a, 2.8), { u: 0, low: 37.6, half: 0.26, spring: 40, round: true, frame: 0.16 }, 2);
        if (detail > 1) for (const q of [-0.55, 0.55]) pane(out, 'stone', toward(c, a, 2.8), arch({ u: q, half: 0.42, low: 41.8, spring: 43.4, round: true }, 2), 0.06, SHADE);
      }
      if (Math.sin(a) * s > -0.1 || Math.cos(a) < -0.5) {
        const F = toward(t, a, 2.72);
        win(out, F, { u: 0, low: 25.6, half: 0.42, spring: 31.4, rise: 0.8, frame: 0.2 }, detail);
        if (detail > 1) balustrade(out, toward(t, a, 3.05), -1.25, 1.25, 36, detail, { color: COPPER, h: 1.2 });
        if (detail > 1) win(out, toward(t, a, 2.85), { u: 0, low: 14.5, half: 0.28, spring: 17, round: true }, 2);
      }
    }
    if (detail > 0) rose(out, toward(t, (s * Math.PI) / 2, 3.02), 0, 7.8, 1.15, detail);
  }
  // The chapel and vestry wing between tower and tall wing, with a gabled bay to the Drive.
  block(out, -36.6, -24.6, -24.2, 4, FOOT, 20.8);
  gableRoof(out, 'roof', [-36.6, -10.3], [-24.2, -10.3], 28.6, 20.8, 28, LEAD, { overhang: 0.2, endSlot: 'stone', endColor: STONE });
  block(out, -36.4, -27.6, -29.4, -14, FOOT, 26.4);
  const B = facade([-32.9, -27.6], [-1, 0]);
  extrudeGable(out, B, 3.5, 26.4, 31, 13);
  block(out, -36.2, -30.4, -24.4, -27, FOOT, 9.6);
  const D = facade([-30.3, -30.4], [-1, 0]),
    E = facade([-30.4, 4], [1, 0]);
  if (detail > 0) {
    win(out, B, { u: 0, low: 13.6, half: 1.5, spring: 22, rise: 2.2, lights: 2, frame: 0.45, transom: 18 }, detail);
    rose(out, B, 0, 27.6, 0.55, Math.min(detail, 2));
    for (const u of [-3.2, 2.4]) win(out, D, { u, low: 0.4, half: 1.25, spring: 3.8, rise: 1.7, frame: 0.6, glass: DARK }, detail);
    battlement(out, D, -5.9, 5.9, 9.4, 10.5, 0, Math.min(detail, 1));
    for (const u of [-3.8, 0, 3.8]) win(out, E, { u, low: 9.8, half: 1.1, spring: 17.8, round: true, frame: 0.3, transom: 13.6, lights: 2 }, detail);
  }
  // Terrace over the cloister, arches to the garden.
  block(out, -40, 1.2, -18.2, 9.8, FOOT, 8.4, STONE);
  const G = facade([-29.1, 9.8], [1, 0]);
  if (detail > 0) {
    balustrade(out, G, -10.9, 10.9, 8.4, detail, { h: 1 });
    for (const u of [-7.5, -2.5, 2.5, 7.5]) win(out, G, { u, low: 0, half: 1.6, spring: 3.6, rise: 2.2, frame: 0.35, lights: detail === 3 ? 4 : 1, glass: DARK }, detail);
  }
  block(out, -12.7, 0.8, -3.9, 13.6, FOOT, 4.6, STONE);
  passage(out, detail);
}

/** A gable of half width w from y to Y in front plane F, running `back` metres behind it. */
function extrudeGable(out, F, w, y, Y, back) {
  const k = (Y - y) / w,
    v = 0.25;
  tri(out, 'stone', F.P(-w, y, 0), F.P(w, y, 0), F.P(0, Y, 0), STONE);
  tri(out, 'stone', F.P(w, y, -back), F.P(-w, y, -back), F.P(0, Y, -back), STONE);
  for (const s of [-1, 1]) quad4(out, 'roof', F.P(s * (w + v), y - v * k, s > 0 ? v : -back), F.P(s * (w + v), y - v * k, s > 0 ? -back : v), F.P(0, Y + 0.05, s > 0 ? -back : v), F.P(0, Y + 0.05, s > 0 ? v : -back), PALE);
}

/** The cloister passage with its tiled walk and the turreted entrance on Claremont Avenue. */
function passage(out, detail) {
  block(out, -18.3, 3, -12.6, 26, FOOT, 7.2, STONE);
  abox(out, 'roof', [-17.6, 7, 4], [-13.3, 7.3, 26], TILE, { bottom: false });
  block(out, -18.3, 25.8, -12.6, 31.3, FOOT, 12.6, STONE);
  const S = facade([-18.3, 14.6], [0, 1]),
    N = facade([-12.6, 14.6], [0, -1]),
    E = facade([-15.45, 31.3], [1, 0]);
  if (detail === 0) return;
  for (const F of [S, N]) balustrade(out, F, -11.2, 11.2, 7.2, detail, { h: 1.2 });
  for (let i = 0; i < 4; i++) win(out, S, { u: -7.5 + i * 5, low: 0.6, half: 1.6, spring: 3.4, rise: 2.4, frame: 0.35, lights: detail === 3 ? 4 : 1, glass: DARK }, detail);
  win(out, E, { u: 0, low: -1.6, half: 1.35, spring: 2.4, rise: 2.2, frame: 0.7, glass: DARK }, detail);
  course(out, E, -2.8, 2.8, 6.4, 7.6, 0.3);
  for (const [F, w] of [[E, 1.75], [facade([-18.3, 28.6], [0, 1]), 1.6]]) gallery(out, F, -w, w, 8.6, 10.8, 3, detail, { glass: SHADE });
  if (detail === 3) for (const u of [-1.15, 0, 1.15]) {
    const p = E.P(u, 0, 0.2);
    figure(out, 'trim', [p[0], p[2]], 8.7, 1.9, PALE, 2);
  }
  for (const x of [-18.2, -12.7]) for (const z of [26.2, 31.1]) {
    octagon(out, 'stone', [x, z], [[FOOT, 0.95], [14.2, 0.9], [14.2, 1.05], [14.7, 1.05]], STONE, detail);
    if (detail === 3) for (const a of EIGHTHS) for (const y of [9.4, 12.2]) pane(out, 'stone', toward([x, z], a, 0.93), arch({ u: 0, half: 0.24, low: y, spring: y + 1.2, round: true }, 2), 0.05, SHADE);
  }
}

/** One storey-high stack of windows in a tall wing: plain lights, the top one round-headed. */
function bays(out, F, us, floors, half, detail, { h = 2, round = -1 } = {}) {
  for (const u of us) {
    if (detail < 2) {
      flat(out, 'glass', F, u - half * 0.8, u + half * 0.8, floors[0], floors[floors.length - 1] + h, 0.06, rgb('5b6469'));
      continue;
    }
    floors.forEach((y, i) => {
      if (i === round) return win(out, F, { u, low: y, half, spring: y + h * 0.5, round: true, frame: 0.2, lights: 2 }, detail === 3 ? 3 : 1);
      flat(out, 'glass', F, u - half, u + half, y, y + h, 0.05, GLASS);
      if (detail < 3) return;
      for (const v of [-0.33, 0.33]) flat(out, 'trim', F, u + v * half - 0.05, u + v * half + 0.05, y, y + h, 0.09, PALE);
      flat(out, 'trim', F, u - half, u + half, y + h * 0.5 - 0.05, y + h * 0.5 + 0.05, 0.09, PALE);
      fbox(out, 'trim', F, u - half - 0.1, u + half + 0.1, y - 0.2, y, 0, 0.16, PALE, { bottom: true });
    });
  }
}

/** The Martin Luther King Jr. Wing and the old gymnasium. */
function wing(out, detail) {
  // Range along the Drive on its buttressed basement, range along 120th Street, stair tower.
  block(out, -74, -23.4, -36.6, -7.6, FOOT, 32.6, WING);
  block(out, -81.2, -27.8, -36.6, -23, FOOT, 11.6, WING);
  block(out, -80.4, -24.6, -65.8, 15.4, FOOT, 33.6, WING);
  block(out, -81.3, -27.8, -79.8, 16, FOOT, 11, WING);
  block(out, -43.4, -8.4, -36.5, 0.4, FOOT, 38, WING);
  block(out, -66.2, -8, -40, 15.2, FOOT, 6.8, WING);
  gableRoof(out, 'roof', [-73, -14.6], [-43, -14.6], 9, 32.6, 35.2, LEAD, { overhang: 0.1, endSlot: 'stone', endColor: WING });
  block(out, -76.4, -7, -71, -0.6, 33, 38.4, PALE, 'trim');
  const W = facade([-55, -23.4], [-1, 0]),
    L = facade([-59, -27.8], [-1, 0]),
    S = facade([-80.4, -4.6], [0, 1]),
    E = facade([-73.1, 15.4], [1, 0]),
    I = facade([-55, -7.6], [1, 0]),
    A = facade([-65.8, 4], [0, -1]);
  const floors = [13.2, 16.6, 20, 23.4, 28.8];
  if (detail === 0) {
    for (const [F, a, b] of [[W, -10, 18], [S, -17, 17], [E, -5, 5]]) flat(out, 'glass', F, a, b, 14, 26, 0.1, rgb('8f9291'));
    return;
  }
  bays(out, W, [-15.6, -11, -6.4, -1.8, 2.8, 7.4], floors, 1.35, detail, { round: 3 });
  bays(out, facade([-73.1, -24.6], [-1, 0]), [-3.2, 2.4], floors, 0.9, detail, { round: 3 });
  bays(out, S, [-16.4, -12.4, -8.4, 5, 8.6, 12.2, 15.6], [13.2, 16.6, 20, 23.4, 28.8], 1.15, detail, { round: 3 });
  bays(out, S, [-2.4, 0.4], [9, 13, 17, 21, 25, 29], 0.35, detail);
  bays(out, E, [-5, -1.7, 1.7, 5], [9.8, 13.2, 16.6, 20, 23.4, 28.8], 0.95, detail, { round: 4 });
  bays(out, A, [-8.4, -4.8, -1.2, 2.4, 6], [9.8, 13.2, 16.6, 20, 23.4, 28.8], 1, detail, { round: 4 });
  bays(out, I, [-8.4, -4, 0.4, 4.8, 9.2], [9.8, 13.2, 16.6, 20, 23.4, 28.8], 1.25, detail, { round: 4 });
  for (const [F, a, b, y] of [[W, -18.4, 11, 32.6], [S, -20, 20, 33.6], [E, -7.3, 7.3, 33.6]]) course(out, F, a, b, y - 0.5, y + 0.3, 0.25);
  if (detail > 1) for (const [F, a, b] of [[L, -22.2, 22.2], [facade([-81.3, -6], [0, 1]), -21.8, 22]]) course(out, F, a, b, 11, 11.6, 0.2);
  for (let i = 0; i < 9; i++) {
    const u = -21.4 + i * 5.2;
    if (detail === 1) fbox(out, 'stone', L, u - 0.55, u + 0.55, FOOT, 9.8, 0, 1.2, WING);
    if (detail > 1) pier(out, L, u, 0.55, [[4, 1.5], [9.6, 1]], 1, { y0: FOOT, color: WING });
    if (i < 8 && detail > 1) {
      hood(out, L, u + 2.6, 7.2, 1.8, detail, { orders: 1, w: 0.3, d: 0.3 });
      win(out, L, { u: u + 2.6, low: 3.8, half: 0.42, spring: 6.2, rise: 0.7 }, detail);
    }
  }
  if (detail > 1) {
    const K = facade([-73.7, -7], [-1, 0]);
    for (const F of [K, facade([-73.7, -0.6], [1, 0]), facade([-76.4, -3.8], [0, 1]), facade([-71, -3.8], [0, -1])]) gallery(out, F, -2.3, 2.3, 34.2, 36.2, 3, 2, { glass: SHADE });
  }
  // The fieldstone gymnasium.
  const y = 4.8;
  block(out, -81.2, 15.9, -55, 31.3, FOOT, y, FIELD, 'rough');
  gableRoof(out, 'roof', [-81, 23.6], [-55, 23.6], 15.2, y, 8.2, LEAD, { overhang: 0.1, endSlot: 'rough', endColor: FIELD });
  block(out, -55.2, 15.4, -46, 31.3, FOOT, 6.2, FIELD, 'rough');
  const Q = facade([-68, 31.3], [1, 0]),
    V = facade([-50.6, 31.3], [1, 0]),
    Z = facade([-81.2, 23.6], [0, 1]);
  const old = (F, u, half, low, spring) => win(out, F, { u, low, half, spring, rise: half * 0.6, lights: 3, frame: 0.3, transom: detail > 1 ? spring - 0.6 : 0 }, detail);
  for (const u of [-9.6, -3.2, 3.2, 9.6]) old(Q, u, 1.6, -0.4, 2.4);
  old(Z, 0, 1.8, 0.4, 3.6);
  win(out, V, { u: 0.4, low: -2, half: 0.9, spring: 0.6, rise: 1.2, glass: DARK, frame: 0.4 }, detail);
  battlement(out, V, -4.6, 4.6, 6, 7.4, 0.02, detail, { slot: 'rough', color: FIELD, step: 1.6 });
}

function build(out, detail) {
  tower(out, detail);
  nave(out, detail);
  south(out, detail);
  wing(out, detail);
}

/** From kilometers away: the stepped tower with dark openings, the long roof and the tall plain wing. */
function skyline(out) {
  build(out, 0);
}

const OVER = ['stone', 'rough', 'trim', 'roof', 'glass'];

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

