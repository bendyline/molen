/**
 * Cathedral of St. John the Divine, New York (Heins & LaFarge, 1892-1911; Ralph Adams Cram, 1911-1941; still
 * unfinished): the largest Gothic cathedral in the city. A French west front of five deep portals and a rose
 * forty feet across, its south tower carried one ragged stage higher than the north; a nave whose piers stand
 * out from the clerestory like fins and end in crocketed needles; the bare granite arches and shallow copper
 * dome of the crossing that never got its tower; a glazed north entrance under a barrel roof; and the older
 * round-arched choir with its seven radiating chapels and the angel on the roof.
 *
 * Frame (footprint.json): +X points along the nave to the apse, -X to Amsterdam Avenue, +Z to 113th Street; y = 0
 * lies 37 m above the sea at the west front and the ground falls 6 m to the east. Plan from state orthophotos and the
 * city's map, heights from photographs scaled by the published width, rose and ridge. Levels: 0 skyline … 3 closeup.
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
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  rough: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
};

const STONE = rgb('d3cbbb'),
  PALE = rgb('ddd6c8'),
  SHADE = rgb('8b857a'),
  CHOIR = rgb('cdbfa2'),
  BUFF = rgb('d9bf98'),
  GRANITE = rgb('b5ab98'),
  BRICK = rgb('8d6c60');
const TAN = rgb('bfb7a8'),
  SLATE = rgb('87918c'),
  COPPER = rgb('8d7065'),
  FLAT = rgb('8f8d88'),
  STEEL = rgb('b9bab9'),
  VERDE = rgb('7fae9d');
const GLASS = rgb('353d47'),
  SKY = rgb('6f8ea6'),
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

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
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

const C = 8.8,
  FOOT = -1.6;

/** A block of masonry, x0..x1 by z0..z1. */
const block = (out, x0, z0, x1, z1, y, Y, color = STONE, slot = 'stone') => abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });
/** The wall facing angle a (0 east, a quarter turn south) at distance d from a middle point. */
const toward = ([x, z], a, d) => facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
const QUARTERS = [0, 1, 2, 3].map((i) => (i * Math.PI) / 2);
const EIGHTHS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);
/** The same wall moved d outward. */
const shift = (F, d) => facade(F.P(0, 0, d).filter((_, i) => i !== 1), F.along);

/** An eight-sided shaft with flat sides to the four walls; rows are [y, half width]. */
const octagon = (out, slot, c, rows, color, detail, options = {}) =>
  lathe(out, slot, c, (detail > 1 ? rows : [rows[0], rows[rows.length - 1]]).map(([y, r]) => [y, r * 1.0824, r * 1.0824]), detail ? 8 : 4, color, { rotation: detail ? Math.PI / 8 : Math.PI / 4, ...options });

const course = (out, F, a, b, y, Y, d, color = PALE) => fbox(out, 'trim', F, a, b, y, Y, 0, d, color, { bottom: d > 0.3 });
/** The shared buttress, one plain stage at level 1. */
const pier = (out, F, u, half, tiers, detail, o) => buttress(out, F, u, half, detail === 1 ? [[tiers[tiers.length - 1][0], tiers[0][1] * 0.62]] : tiers, detail === 2 ? 1 : detail, o);

/** An openwork parapet: rail, foot and little posts. */
function balustrade(out, F, a, b, y, detail, { color = PALE, h = 1.25, thick = 0.3 } = {}) {
  if (detail < 3) return fbox(out, 'trim', F, a, b, y, y + h, -thick, 0, color);
  fbox(out, 'trim', F, a, b, y, y + 0.28, -thick, 0.08, color, { bottom: true });
  fbox(out, 'trim', F, a, b, y + h - 0.24, y + h, -thick, 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / 1.15));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.12 + ((b - a - 0.24) * i) / n;
    flat(out, 'trim', F, u - 0.13, u + 0.13, y + 0.26, y + h - 0.22, 0.01, color);
  }
  flat(out, 'trim', F, a, b, y + 0.28, y + h - 0.24, -thick + 0.04, SHADE);
}

/** Two proud mouldings following an opening's head. */
function hood(out, F, o, detail, { w = 0.45, d = 0.5 } = {}) {
  if (detail < 2) return;
  const steps = detail === 3 ? 5 : 3,
    a = arch(o, steps),
    b = arch({ ...o, half: o.half + w, rise: o.round ? undefined : (o.rise ?? o.half * 1.4) + w * 1.15 }, steps);
  band(out, 'trim', F, a, b, d, PALE);
  if (detail === 3) reveal(out, 'trim', F, a, a, d, 0, SHADE);
  reveal(out, 'trim', F, b, b, 0, d, PALE);
}

/** A big two-light window with a foiled circle in its head. */
function tall(out, F, o, detail, { frame = 0.34, lights = 2, r = 0.62, depth = 0.55 } = {}) {
  win(out, F, { ...o, lights: detail > 1 ? lights : 1, frame }, detail === 3 ? 2 : detail);
  if (detail < 2) return;
  if (detail === 3) hood(out, F, { ...o, half: o.half + frame, rise: (o.rise ?? o.half * 1.4) + frame }, detail, { w: 0.4, d: depth });
  ring(out, F, o.u, o.spring + o.half * 0.36, o.half * r, 0.16, detail === 3 ? 12 : 6, o.half * 0.13);
  if (detail === 3) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      strip(out, 'trim', F, [o.u + o.half * r * 0.62 * Math.cos(a), o.spring + o.half * (0.36 + r * 0.62 * Math.sin(a))], [o.u + o.half * r * Math.cos(a), o.spring + o.half * (0.36 + r * Math.sin(a))], 0.15, 0.2, PALE);
    }
    fbox(out, 'trim', F, o.u - o.half - 0.5, o.u + o.half + 0.5, o.low - 0.5, o.low, 0, 0.45, PALE, { bottom: true });
  }
}

/** The wall round one pointed opening, from y0 up to a line top(u). */
function pierced(out, F, u0, u1, y0, top, o, color) {
  const face = (a, ya, b, yb) => quad4(out, 'stone', F.P(a, ya, 0), F.P(b, yb, 0), F.P(b, top(b), 0), F.P(a, top(a), 0), color);
  face(u0, y0, o[0][0], y0);
  for (let i = 0; i + 1 < o.length; i++) if (o[i + 1][0] - o[i][0] > 1e-6) face(...o[i], ...o[i + 1]);
  face(o[o.length - 1][0], y0, u1, y0);
}

/**
 * One of the five west portals: orders stepping back into the wall round a carved field over dark doors.
 * `gable` is the height of the steep gable over it, `w` its half width at the foot `foot`.
 */
function portal(out, F, { u, outer, inner, spring, crown, depth, w, foot, gable, top }, detail) {
  const low = 0.7,
    steps = [1, 2, 4, 7][detail],
    rise = crown - spring,
    at = (k) => arch({ u, half: outer + (inner - outer) * k, low, spring, rise: rise * (1 - 0.36 * k) }, steps),
    line = gable ? (v) => gable - ((gable - foot) * Math.abs(v - u)) / w : () => top;
  if (detail < 2) {
    if (gable) tri(out, 'stone', F.P(u - w, foot, 0), F.P(u + w, foot, 0), F.P(u, gable, 0), STONE);
    fbox(out, 'stone', F, u - w, u + w, FOOT, gable ? foot : top, -3, 0, STONE);
    pane(out, 'stone', F, at(detail ? 0.25 : 0.4), 0.12, SHADE);
    if (detail) pane(out, 'glass', F, arch({ u, half: inner * 0.86, low, spring: spring * 0.7, rise: 0.6 }, 1), 0.2, DARK);
  } else {
    pierced(out, F, u - w, u + w, low, line, at(0), STONE);
    fbox(out, 'trim', F, u - w, u + w, FOOT, low, -depth - 0.1, 0.02, PALE);
    const n = detail === 3 ? (outer > 4 ? 5 : 4) : 2;
    for (let i = 0; i < n; i++) {
      const a = at(i / n),
        b = at((i + 1) / n),
        d = (-depth * i) / n,
        e = (-depth * (i + 1)) / n;
      reveal(out, 'trim', F, a, a, d, e, i % 2 ? STONE : SHADE);
      band(out, 'trim', F, b, a, e, i % 2 ? STONE : PALE);
    }
    const D = shift(F, -depth);
    pane(out, 'trim', D, at(1), 0, STONE);
    const g = inner * 0.43;
    for (const s of inner > 2 ? [-1, 1] : [0]) pane(out, 'glass', D, arch({ u: u + s * inner * 0.49, half: s ? g : inner * 0.72, low, spring: spring * 0.66, rise: 0.5 }, 2), 0.08, rgb('3a312b'));
    course(out, D, u - inner, u + inner, spring * 0.76, spring * 0.76 + 0.4, 0.2);
    if (inner > 2) {
      const r = inner * 0.42,
        y = spring + rise * 0.24;
      fan(out, 'glass', Array.from({ length: 10 }, (_, i) => D.P(u + r * Math.cos((i / 10) * 6.28318), y + r * Math.sin((i / 10) * 6.28318), 0.08)), GLASS);
      ring(out, D, u, y, r, 0.2, 10, 0.3);
      if (detail === 3) for (let i = 0; i < 6; i++) ring(out, D, u + r * 0.6 * Math.cos(i * 1.0472), y + r * 0.6 * Math.sin(i * 1.0472), r * 0.27, 0.16, 6, 0.12);
      if (detail === 3) for (const s of [-1, 1]) hood(out, D, { u: u + s * inner * 0.5, half: inner * 0.4, low: spring * 0.82, spring: spring * 0.86, rise: inner * 0.5 }, 3, { w: 0.24, d: 0.24 });
    }
    // Outer moulding and the figures along the splay.
    const o0 = at(0),
      o1 = arch({ u, half: outer + 0.42, low, spring, rise: rise + 0.5 }, steps);
    band(out, 'trim', F, o0, o1, 0.28, PALE);
    reveal(out, 'trim', F, o1, o1, 0, 0.28, SHADE);
    if (detail === 3)
      for (const s of [-1, 1])
        for (let i = 0; i < (inner > 2 ? 4 : 2); i++) {
          const k = (i + 0.7) / (inner > 2 ? 4.2 : 2.4),
            p = F.P(u + s * (outer + (inner - outer) * k - 0.12), 0, -depth * k + 0.18);
          figure(out, 'trim', [p[0], p[2]], 2.1, Math.min(2.9, spring * 0.36), PALE, 2);
        }
  }
  if (!gable) {
    if (detail > 1) balustrade(out, F, u - w, u + w, top, detail, { h: 1.3 });
    return;
  }
  for (const s of [-1, 1]) quad4(out, 'trim', F.P(u + s * (w + 0.25), foot - 0.3, s > 0 ? 0.35 : -2), F.P(u + s * (w + 0.25), foot - 0.3, s > 0 ? -2 : 0.35), F.P(u, gable + 0.4, s > 0 ? -2 : 0.35), F.P(u, gable + 0.4, s > 0 ? 0.35 : -2), PALE);
  if (detail < 2) return;
  for (const s of [-1, 1]) strip(out, 'trim', F, s > 0 ? [u, gable + 0.05] : [u - w, foot + 0.05], s > 0 ? [u + w, foot + 0.05] : [u, gable + 0.05], 0.36, 0.55, PALE);
  const y = gable - (gable - crown) * 0.62,
    r = (gable - crown) * 0.2;
  pane(out, 'glass', F, Array.from({ length: 9 }, (_, i) => [u + r * Math.cos(Math.PI - i * 0.7854), y + r * Math.sin(Math.PI - i * 0.7854)]).slice(0, 8), 0.06, DARK);
  ring(out, F, u, y, r + 0.12, 0.22, 10, 0.26);
  if (detail < 3) return;
  for (const s of [-1, 1]) for (let i = 1; i < 6; i++) knob(out, F.P(u + s * (w * (1 - i / 6) + 0.3), foot + ((gable - foot) * i) / 6 + 0.5, -0.4), 0.3);
}

/** A row of pointed niches under a course, with little shafts between. */
function gallery(out, F, a, b, low, spring, n, detail) {
  const w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + w * (i + 0.5);
    pane(out, 'glass', F, arch({ u, half: w * 0.38, low, spring, rise: w * 0.5 }, detail === 3 ? 3 : 1), 0.06, i % 2 ? DARK : GLASS);
    if (detail < 3) continue;
    hood(out, F, { u, half: w * 0.38, low, spring, rise: w * 0.5 }, 2, { w: 0.14, d: 0.24 });
    ring(out, F, u, spring + w * 0.06, w * 0.17, 0.14, 6, 0.12);
    rib(out, 'trim', F, u - 0.07, u + 0.07, low, spring - w * 0.1, 0, 0.13, PALE);
    const p = F.P(u + w / 2, 0, 0.22);
    if (i < n - 1) lathe(out, 'trim', [p[0], p[2]], [[low, 0.14, 0.14], [spring, 0.14, 0.14], [spring + 0.3, 0.24, 0.24]], 6, PALE);
  }
}

/** The great rose: glass, two rings and a flower of twelve petals. */
function rose(out, F, u, y, r, detail) {
  const n = [6, 8, 16, 28][detail],
    at = (a, q) => [u + q * r * Math.cos(a), y + q * r * Math.sin(a)];
  fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(...at((i / n) * 6.28318, 1), 0.08)), GLASS);
  if (detail < 2) return;
  ring(out, F, u, y, r + 0.2, 0.42, n, 0.6);
  ring(out, F, u, y, r * 0.15, 0.24, 8, 0.3);
  const k = detail === 3 ? 12 : 8;
  for (let i = 0; i < k; i++) {
    const a = ((i + 0.5) / k) * 6.28318,
      h = Math.PI / k;
    if (detail === 2) {
      strip(out, 'trim', F, at(a, 0.16), at(a, 1), 0.2, 0.34, PALE);
      continue;
    }
    for (const s of [-1, 1]) {
      const p = [at(a, 0.17), at(a + s * h * 0.8, 0.42), at(a + s * h * 0.72, 0.58), at(a, 0.72)];
      for (let j = 0; j < 3; j++) strip(out, 'trim', F, p[j], p[j + 1], 0.2, 0.2, PALE);
    }
    ring(out, F, ...at(a + h, 0.79), r * 0.15, 0.2, 6, 0.18);
    strip(out, 'trim', F, at(a, 0.72), at(a, 1), 0.2, 0.2, PALE);
  }
}

const W = facade([-80.5, C], [0, 1]),
  U = facade([-78.5, C], [0, 1]);

/** The west front between the towers. */
function front(out, detail) {
  block(out, -77.4, C - 15.6, -63.4, C + 15.6, FOOT, 17);
  block(out, -78.5, C - 15.6, -63.4, C + 15.6, 16.9, 42.4);
  portal(out, W, { u: 0, outer: 7.15, inner: 4.6, spring: 8.5, crown: 17.2, depth: 3, w: 7.5, foot: 10.5, gable: 23.6 }, detail);
  for (const s of [-1, 1]) {
    portal(out, W, { u: s * 22.6, outer: 4.55, inner: 2.9, spring: 7.5, crown: 14.1, depth: 2.9, w: 4.75, foot: 10.5, gable: 19 }, detail);
    if (detail) portal(out, W, { u: s * 12.65, outer: 2.6, inner: 1.5, spring: 6.6, crown: 10.3, depth: 2.4, w: 2.9, top: 12.4 }, detail);
    
    // The buttresses beside the great portal.
    if (detail) {
      pier(out, U, s * 8.65, 1.2, [[5.5, 4.4], [17, 4], [29, 1.9], [42.2, 1.5]], detail, { y0: FOOT });
      for (const q of [1, -1]) {
        const v = s * (12.65 + q * 0);
        if (q > 0) tall(out, U, { u: v, low: 24, half: 1.75, spring: 31.6, rise: 3.3 }, detail);
        if (q > 0 && detail > 1) pane(out, 'glass', U, [[v - 0.8, 39.2], [v, 40], [v + 0.8, 39.2], [v, 38.4]], 0.08, DARK);
        if (q > 0 && detail > 1) ring(out, U, v, 39.2, 0.95, 0.16, 6, 0.24);
      }
      const p = W.P(s * 8.65, 0, 0.9);
      pinnacle(out, [p[0], p[2]], 0.85, 17.4, 23.4, 30.5, detail, { crockets: 6 });
      const q = U.P(s * 8.65, 0, 1.6);
      if (detail > 1) pinnacle(out, [q[0], q[2]], 0.75, 33.6, 38.4, 41.8, 2);
    } else flat(out, 'glass', U, s * 12.65 - 1.6, s * 12.65 + 1.6, 24, 34, 0.12, GLASS);
    if (detail) gallery(out, U, s * 12.65 - 2.8, s * 12.65 + 2.8, 17.6, 20.4, 2, detail);
    if (detail > 1) gallery(out, U, s > 0 ? 2.6 : -7.2, s > 0 ? 7.2 : -2.6, 17.6, 20.4, 2, detail);
  }
  rose(out, U, 0, 31.5, 5.9, detail);
  if (detail > 1) hood(out, U, { u: 0, half: 6.3, low: 23.6, spring: 31.5, rise: 8.6 }, detail, { w: 0.9, d: 0.9 });
  if (detail) {
    course(out, U, -15.6, 15.6, 22.6, 23.2, 0.6);
    course(out, U, -15.6, 15.6, 16.6, 17.2, 0.4);
    course(out, U, -15.8, 15.8, 42.4, 43.5, 0.8);
  }
  // The stepped gable of the nave.
  const G = facade([-77.4, C], [0, 1]),
    n = [1, 1, 5, 11][detail],
    [y, Y, w] = [43.2, 54.2, 9.1];
  if (n === 1) {
    tri(out, 'stone', G.P(-w, y, 0), G.P(w, y, 0), G.P(0, Y, 0), STONE);
    tri(out, 'stone', G.P(w, y, -1), G.P(-w, y, -1), G.P(0, Y, -1), STONE);
  } else for (let i = 0; i < n; i++) fbox(out, 'stone', G, -w * (1 - i / n), w * (1 - i / n), y + ((Y - y) * i) / n, y + ((Y - y) * (i + 1)) / n, -1.1, 0, STONE);
  if (detail > 1) {
    for (const s of [-1, 1]) win(out, G, { u: s * 1.45, low: 44.6, half: 0.32, spring: 47, rise: 0.5, frame: 0.16 }, 2);
    ring(out, G, 0, 51.2, 0.7, 0.14, 8, 0.3);
    course(out, G, -4.6, 4.6, 48.6, 48.9, 0.2);
    // The stone cross standing on the great portal's gable.
    fbox(out, 'trim', W, -0.22, 0.22, 23.6, 29.6, -0.6, -0.2, PALE);
    fbox(out, 'trim', W, -0.85, 0.85, 27.7, 28.15, -0.6, -0.2, PALE, { bottom: true });
  }
  // Broad steps to the avenue side.
  if (detail > 1) flight(out, 'trim', W, -30, 30, 0.1, 0.7, 2.6, 4.6, 3, PALE, FOOT);
}

/** One west tower: the four walls with their paired buttresses, and on the south side the belfry stage. */
function tower(out, s, detail) {
  const T = [-71, C + s * 22.6],
    h = 7.5;
  if (detail < 2) block(out, T[0] - h, T[1] - h, T[0] + h, T[1] + h, FOOT, 42.6);
  else {
    block(out, T[0] - 6.4, T[1] - h, T[0] + h, T[1] + h, FOOT, 17);
    for (const v of [-6, 6]) block(out, T[0] - 7.52, T[1] + v - 1.5, T[0] - 6.3, T[1] + v + 1.5, FOOT, 17);
    block(out, T[0] - h, T[1] - h, T[0] + h, T[1] + h, 16.9, 42.6);
  }
  for (const a of QUARTERS) {
    const F = toward(T, a, h),
      west = a > 3 && a < 3.2,
      inner = Math.sin(a) * s < -0.5;
    if (detail === 0) {
      if (!inner) flat(out, 'glass', F, -3.4, 3.4, 24.5, 35, 0.1, SHADE);
      continue;
    }
    if (!inner || detail > 1)
      for (const v of [-5.9, 5.9]) {
        const wide = west && detail > 1 ? [[5.5, 4.2], [17, 3.8], [29, 2], [36, 1.7], [42.2, 1.4]] : [[17, 2.3], [29, 2], [36, 1.7], [42.2, 1.4]];
        pier(out, F, v, 1.4, inner ? [[42.2, 1.4]] : wide, detail, { y0: inner ? 38 : FOOT });
        if (inner) continue;
        const p = F.P(v, 0, west ? 3 : 1.7);
        pinnacle(out, [p[0], p[2]], west ? 0.85 : 0.6, 17.4, 23.4, 30.5, west ? detail : detail - 1, { crockets: 6 });
      }
    if (inner) continue;
    for (const v of [-1.9, 1.9]) {
      const o = { u: v, low: 24.4, half: 1.3, spring: 33.2, rise: 2.2 };
      if (detail === 1) pane(out, 'stone', F, arch(o, 2), 0.08, SHADE);
      else {
        if (detail === 3) hood(out, F, o, detail, { w: 0.34, d: 0.4 });
        else pane(out, 'stone', F, arch(o, 2), 0.08, PALE);
        if (detail === 3) pane(out, 'stone', F, arch(o, 4), 0.05, STONE);
        win(out, F, { u: v, low: 28.6, half: 0.36, spring: 32, rise: 0.6, frame: 0.18 }, 2);
        if (detail === 3) ring(out, F, v, 33.7, 0.66, 0.16, 8, 0.18);
        for (const q of [-0.6, 0.6]) if (detail === 3 || q > 0) win(out, F, { u: v + (detail === 3 ? q : 0), low: 38.1, half: detail === 3 ? 0.42 : 0.9, spring: 40.2, rise: 0.7, frame: 0.18 }, detail === 3 ? 2 : 1);
      }
    }
    if (detail > 1) {
      gallery(out, F, -4.4, 4.4, 17.6, 20.4, 4, detail);
      for (const [y, d] of [[16.6, 0.4], [22.6, 0.5], [36.5, 0.35]]) course(out, F, -4.5, 4.5, y, y + 0.5, d);
      if (!west) tall(out, F, { u: 0, low: 5.4, half: 1.9, spring: 12, rise: 3 }, detail);
    } else if (!west) win(out, F, { u: 0, low: 5.4, half: 1.9, spring: 12, rise: 3 }, detail);
  }
  abox(out, 'trim', [T[0] - h - 1.9, 42.4, T[1] - h - 1.9], [T[0] + h + 1.9, 43.5, T[1] + h + 1.9], PALE, { bottom: detail > 0 });
  if (s < 0) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (detail > 1) abox(out, 'trim', [T[0] + sx * 7.6 - 1.7, 43.5, T[1] + sz * 7.6 - 1.7], [T[0] + sx * 7.6 + 1.7, 44.4, T[1] + sz * 7.6 + 1.7], PALE, { bottom: false });
    hip(out, 'roof', [T[0] - 6, T[1] - 6, T[0] + 6, T[1] + 6], 43.5, [T[0], T[1], T[0], T[1]], 45.6, FLAT);
    return;
  }
  // The belfry, broken off at the top.
  block(out, T[0] - 6.7, T[1] - 6.7, T[0] + 6.7, T[1] + 6.7, 43.4, 54.6);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const box = (a, b, c, d, y, Y, color) => block(out, T[0] + Math.min(sx * a, sx * b), T[1] + Math.min(sz * c, sz * d), T[0] + Math.max(sx * a, sx * b), T[1] + Math.max(sz * c, sz * d), y, Y, color);
      const lift = sx * sz > 0 ? 0 : -0.7;
      if (detail === 0) {
        box(4.2, 8.2, 4.2, 8.2, 43.4, 59.4, STONE);
        continue;
      }
      box(4, 8.7, 4.6, 7.2, 43.4, 60 + lift, STONE);
      box(4.6, 7.2, 4, 8.7, 43.4, 59.4 + lift, STONE);
      if (detail < 2) continue;
      if (detail === 3) box(8.6, 9.3, 4.7, 7.1, 43.4, 55, STONE), box(4.7, 7.1, 8.6, 9.3, 43.4, 55, STONE);
      for (const [cx, cz, y] of [[3.7, 3.7, 58.4], [2.6, 5.6, 57.5], [5.6, 2.6, 57.9]]) octagon(out, 'trim', [T[0] + sx * cx, T[1] + sz * cz], [[54.4, 0.95], [y, 0.95]], PALE, detail === 3 ? 2 : 0);
    }
  for (const a of QUARTERS) {
    const F = toward(T, a, 6.7);
    if (detail === 0) {
      flat(out, 'glass', F, -3, 3, 45.4, 51, 0.1, DARK);
      continue;
    }
    for (const v of [-1.9, 1.9]) {
      win(out, F, { u: v, low: 45.2, half: 1, spring: 49.2, rise: 1.7, lights: 2, glass: DARK, frame: 0.3, hood: detail > 1 ? 53 : 0 }, detail);
      if (detail === 3) balustrade(out, shift(F, 0.3), v - 1.2, v + 1.2, 44.4, 2, { h: 0.9 });
    }
    if (detail > 1) {
      course(out, F, -4.1, 4.1, 53.9, 54.7, 0.5);
      course(out, F, -4.1, 4.1, 43.5, 44.1, 0.4);
      const m = F.P(0, 0, -0.6);
      octagon(out, 'trim', [m[0], m[2]], [[54.4, 0.8], [57.6, 0.8]], PALE, 2);
      if (detail === 3)
        for (const v of [-5.9, 5.9]) {
          const G = toward(T, a, 9.36);
          tri(out, 'trim', G.P(v - 1.2, 50.4, 0), G.P(v + 1.2, 50.4, 0), G.P(v, 54, 0), PALE);
        }
    }
  }
}

/** Piers of the nave: middle of each pair or single one along x, and whether it is a pair. */
const PIERS = [[-57, 0], [-48, 1], [-38.9, 0], [-29.7, 1], [-20.6, 0], [-11.5, 1], [-2.5, 0]];
const BAYS = [-60.3, -53.3, -42.9, -35, -24.6, -16.9, -6.5, 2.2];

/** The nave: two storeys of tall windows between fins of masonry, and the high roof between the needles. */
function nave(out, detail) {
  const [x0, x1] = [-63.6, 6.6];
  block(out, x0, C - 20.8, x1, C + 20.8, FOOT, 17.4, STONE);
  block(out, x0, C - 15.5, x1, C + 15.5, 17, 39);
  block(out, x0, C - 8.8, x1, C + 8.8, 38.8, 43.6);
  gableRoof(out, 'roof', [-76.5, C], [x1, C], 18.4, 43.5, 53.5, TAN, { overhang: 0, endSlot: 'stone', endColor: STONE });
  for (const [F, k] of [[facade([0, C + 15.5], [1, 0]), 1], [facade([0, C - 15.5], [-1, 0]), -1]]) {
    const L = shift(F, 5.3),
      [a, b] = k > 0 ? [x0, x1] : [-x1, -x0];
    quad4(out, 'roof', L.P(a, 17.5, 0), L.P(b, 17.5, 0), F.P(b, 19.8, 0), F.P(a, 19.8, 0), FLAT);
    if (detail === 0) {
      for (const x of BAYS) flat(out, 'glass', F, k * x - 1.7, k * x + 1.7, 21, 35, 0.12, GLASS);
      for (const [x, two] of PIERS) {
        if (!two) continue;
        fbox(out, 'stone', F, k * x - 2.2, k * x + 2.2, FOOT, 38, 0, 4.6, STONE);
        lathe(out, 'trim', [x, C + k * 17], [[38, 1.3, 1.3], [51, 0, 0]], 4, PALE, { capTop: false });
      }
      continue;
    }
    for (const x of BAYS) {
      tall(out, F, { u: k * x, low: 21.2, half: 2, spring: 32, rise: 3.8 }, detail);
      tall(out, L, { u: k * x, low: 5.4, half: 1.95, spring: 12.2, rise: 3.5 }, detail);
    }
    course(out, L, a, b, 16.8, 17.5, 0.4);
    balustrade(out, shift(L, 0.35), a, b, 17.5, detail, { h: 1.15 });
    course(out, F, a, b, 38.2, 39, 0.5);
    balustrade(out, shift(F, 0.4), a, b, 39, detail, { h: 1.35 });
    if (detail > 1) course(out, shift(F, -6.7), a, b, 42.6, 43.7, 0.4);
    for (const [x, two] of PIERS) {
      for (const v of two ? [-1.55, 1.55] : [0]) {
        const u = k * x + v;
        pier(out, F, u, 0.72, detail < 3 ? [[18, 7], [38.4, 3]] : [[4.6, 7.6], [11, 7.1], [18, 6.6], [25, 4.9], [31, 3.7], [38.4, 2.4]], detail, { y0: FOOT });
        if (detail < 2) continue;
        // Gablets on the pier's lower stage and at its head.
        for (const [y, d, r] of detail < 3 ? [[18, 7.1, 2.6]] : [[18, 6.7, 2.6], [38.4, 2.5, 2.2]]) {
          const e = y > 30 ? -0.3 : d - 1.9;
          tri(out, 'trim', F.P(u - 0.8, y, d), F.P(u + 0.8, y, d), F.P(u, y + r, d), PALE);
          for (const q of [-1, 1]) quad4(out, 'trim', F.P(u + q * 0.85, y, q > 0 ? d : e), F.P(u + q * 0.85, y, q > 0 ? e : d), F.P(u, y + r, q > 0 ? e : d), F.P(u, y + r, q > 0 ? d : e), PALE);
        }
        const p = F.P(u, 0, 0.6);
        pinnacle(out, [p[0], p[2]], 0.5, 38.4, 42.4, two ? 45.6 : 48.4, detail < 3 ? 1 : two ? 2 : 3, { crockets: 4 });
      }
      if (two) {
        fbox(out, 'stone', F, k * x - 0.9, k * x + 0.9, FOOT, 19, 0, 5.9, STONE);
        fbox(out, 'stone', F, k * x - 0.9, k * x + 0.9, 18.9, 39.6, 0, 1.4, STONE);
        if (detail > 1) for (const y of [24, 31]) flat(out, 'glass', F, k * x - 0.55, k * x + 0.55, y, y + 4.4, 1.5, DARK);
        const p = F.P(k * x, 0, 0.9);
        pinnacle(out, [p[0], p[2]], 1.15, 39, 44.6, 52.4, detail, { crockets: 7 });
      }
    }
  }
}

const X = [24.3, C],
  H = 17.3;

/** The unfinished crossing: four great granite arches, a skin of copper between them and the shallow dome. */
function crossing(out, detail) {
  const [R, yc] = [24.6, 23.9],
    n = [8, 16, 24, 48][detail],
    rim = (i) => {
      const a = (i / n) * 6.28318 + Math.PI / 4,
        s = H / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
      return [a, s];
    },
    p = (a, s, y) => [X[0] + s * Math.cos(a), y, X[1] + s * Math.sin(a)],
    lift = (s) => yc + Math.sqrt(Math.max(0, R * R - s * s));
  block(out, X[0] - H, X[1] - H, X[0] + H, X[1] + H, FOOT - 1, 26.4, GRANITE, 'rough');
  for (let i = 0; i < n; i++) {
    const [a, s] = rim(i),
      [b, t] = rim(i + 1);
    const m = detail > 1 ? [1, 0.5, 0] : [1, 0];
    for (let j = 0; j + 1 < m.length; j++) {
      const q = (g, k) => 15.5 + (g - 15.5) * k;
      const [a0, b0, a1, b1] = [q(s, m[j]), q(t, m[j]), q(s, m[j + 1]), q(t, m[j + 1])];
      quad4(out, 'roof', p(b, b0, lift(b0)), p(a, a0, lift(a0)), p(a, a1, lift(a1)), p(b, b1, lift(b1)), COPPER);
    }
    // The upright wall under the skin's edge.
    if (lift(s) > 26.5 || lift(t) > 26.5) quad4(out, 'stone', p(b, t, 26.3), p(a, s, 26.3), p(a, s, Math.max(26.35, lift(s))), p(b, t, Math.max(26.35, lift(t))), GRANITE);
  }
  const rows = [0, 0.25, 0.5, 0.72, 0.9].map((k) => 15.2 * Math.cos((k * Math.PI) / 2)),
    y = (r) => 50 - 21.3 + Math.sqrt(21.3 * 21.3 - r * r);
  const pick = detail > 1 ? rows : [rows[0], rows[2]];
  lathe(out, 'roof', X, [[42.2, 15.9, 15.9], [43.2, 15.9, 15.9], ...pick.map((r) => [y(r), r, r]), [50, 0, 0]], [6, 14, 24, 40][detail], COPPER);
  if (detail > 1) lathe(out, 'roof', X, [[49.2, 3.1, 3.1], [50.1, 3, 3], [50.4, 0.9, 0.9], [51, 0.5, 0.5]], detail === 3 ? 16 : 8, COPPER);
  if (detail === 3)
    for (let i = 0; i < 36; i++) {
      const F = toward(X, (i / 36) * 6.28318, 15.6);
      fbox(out, 'trim', F, -0.75, 0.75, 43, 43.9, -0.5, 0.7, i % 2 ? SHADE : GRANITE);
    }
  for (const k of [1, -1]) {
    const F = facade([X[0], X[1] + k * H], [k, 0]),
      N = [3, 8, 10, 18][detail],
      arc = (r, i) => [r * Math.cos(Math.PI - (i / N) * Math.PI), 26.2 + r * Math.sin(Math.PI - (i / N) * Math.PI)],
      [ri, ro, d] = [14.2, 17.7, 1.7];
    for (let i = 0; i < N; i++) {
      const e = d + (detail === 3 && i % 2 ? 0.22 : 0),
        o = ro + (detail === 3 && i % 2 ? 0.25 : 0),
        [a, b, c, g] = [arc(ri, i), arc(ri, i + 1), arc(o, i + 1), arc(o, i)];
      quad4(out, 'rough', F.P(...a, e), F.P(...b, e), F.P(...c, e), F.P(...g, e), GRANITE);
      quad4(out, 'rough', F.P(...g, e), F.P(...c, e), F.P(...c, -0.6), F.P(...g, -0.6), GRANITE);
      if (detail) quad4(out, 'rough', F.P(...a, 0.3), F.P(...b, 0.3), F.P(...b, e), F.P(...a, e), GRANITE);
    }
    for (const s of [-1, 1]) {
      fbox(out, 'rough', F, s * 15.95 - 1.75, s * 15.95 + 1.75, FOOT - 1, 26.25, -0.5, d, GRANITE);
      if (detail === 3) for (let i = 0; i < 8; i++) fbox(out, 'rough', F, s * 15.95 - 1.95, s * 15.95 + 1.95, 11 + i * 2, 12 + i * 2, 0, d + 0.2, GRANITE, { bottom: true });
    }
    // The buff infill with its blind lancets.
    const back = k > 0 ? FOOT : 12,
      wall = Array.from({ length: N + 1 }, (_, i) => arc(ri, i));
    pane(out, 'stone', F, [[-ri, back], ...wall, [ri, back]], 0.3, BUFF);
    if (detail) {
      const G = shift(F, 0.3);
      for (const [u, spring, half] of [[0, 32, 1.7], [-6.2, 28.4, 1.35], [6.2, 28.4, 1.35]]) {
        const o = { u, half, low: 18, spring, rise: half * 1.5 };
        pane(out, 'stone', G, arch(o, detail > 1 ? 4 : 1), 0.08, detail > 1 ? BUFF : SHADE);
        hood(out, G, o, detail, { w: 0.35, d: 0.45 });
        if (detail > 1) win(out, G, { u, low: 24, half: half * 0.6, spring: spring - 1.4, rise: half, frame: 0.2, glass: SHADE }, 2);
      }
      for (const u of [-3.3, 3.3, -9.4, 9.4]) fbox(out, 'trim', G, u - 0.4, u + 0.4, back, Math.abs(u) > 5 ? 34 : 37, 0, 0.7, BUFF);
    }
  }
  if (detail === 0) return;
  // Rough stubs at the south-east where the transept was never begun, and the curved half arches over the aisles.
  block(out, 38, 27, 42.6, 30.2, FOOT - 1, 30, GRANITE, 'rough');
  block(out, 41.6, -19.4, 51.8, -9, -6, 8.6, CHOIR);
  hip(out, 'roof', [41.6, -19.4, 51.8, -9], 8.6, [46.7, -14.2, 46.7, -14.2], 10.6, FLAT);
  block(out, 38.2, 30, 41.8, 41.5, FOOT - 2, 9.4, GRANITE, 'rough');
  for (const [z0, z1] of [[26, 29.4], [-11.8, -8]]) {
    const m = [0, 3, 6, 9][detail],
      q = (i) => [42 + 9.6 * Math.sin((i / m) * 1.5708), 17.6 + 11.4 * Math.cos((i / m) * 1.5708)];
    block(out, 42, z0, 51.6, z1, -5, 17.6, GRANITE, 'rough');
    for (let i = 0; i < m; i++) {
      const [a, b] = [q(i), q(i + 1)];
      quad4(out, 'roof', [a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0], [a[0], a[1], z0], COPPER);
      for (const z of [z0, z1]) {
        const v = [[a[0], 17.5, z], [b[0], 17.5, z], [b[0], b[1], z], [a[0], a[1], z]];
        if (b[1] < 17.61) tri(out, 'rough', ...(z === z1 ? [v[0], v[1], v[3]] : [v[1], v[0], v[3]]), GRANITE);
        else quad4(out, 'rough', ...(z === z1 ? v : [v[1], v[0], v[3], v[2]]), GRANITE);
      }
    }
  }
}

/** The north entrance: rusticated walls either side of a barrel roof with a glass end wall. */
function transept(out, detail) {
  const [z0, z1] = [-34, -8.6],
    mid = 24.4;
  block(out, 8, z0, 16, z1, FOOT, 13.4, GRANITE, 'rough');
  block(out, 32.8, z0, 41.8, z1, FOOT, 13.4, GRANITE, 'rough');
  const F = facade([mid, -37.6], [-1, 0]),
    N = [4, 8, 12, 22][detail],
    arc = (r, i) => [r * Math.cos(Math.PI - (i / N) * Math.PI), 14.6 + r * Math.sin(Math.PI - (i / N) * Math.PI)],
    back = -28;
  for (let i = 0; i < N; i++) {
    const [a, b] = [arc(9.1, i), arc(9.1, i + 1)];
    quad4(out, 'roof', F.P(...a, -0.6), F.P(...b, -0.6), F.P(...b, back), F.P(...a, back), STEEL);
    const [p, q, r, s] = [arc(7.7, i), arc(7.7, i + 1), arc(10, i + 1), arc(10, i)];
    quad4(out, 'trim', F.P(...p, 0.5), F.P(...q, 0.5), F.P(...r, 0.5), F.P(...s, 0.5), STEEL);
    quad4(out, 'trim', F.P(...s, 0.5), F.P(...r, 0.5), F.P(...r, -1.2), F.P(...s, -1.2), STEEL);
    if (detail > 1) quad4(out, 'trim', F.P(...p, -0.2), F.P(...q, -0.2), F.P(...q, 0.5), F.P(...p, 0.5), SHADE);
  }
  // Glass over the old stone doorway.
  pane(out, 'glass', F, [[-7.7, 8.2], ...Array.from({ length: N + 1 }, (_, i) => arc(7.7, i)), [7.7, 8.2]], -0.1, SKY);
  if (detail > 1) {
    for (let i = -5; i <= 5; i++) {
      const u = i * 1.28,
        top = 14.6 + Math.sqrt(7.7 * 7.7 - u * u);
      flat(out, 'trim', F, u - 0.06, u + 0.06, 8.2, top, 0.02, STEEL);
    }
    for (const y of [11.2, 14.4, 17.6]) {
      const w = y > 14.6 ? Math.sqrt(7.7 * 7.7 - (y - 14.6) ** 2) : 7.7;
      flat(out, 'trim', F, -w, w, y - 0.05, y + 0.05, 0.03, STEEL);
    }
  }
  if (detail) fbox(out, 'trim', F, -7.8, 7.8, 7.4, 8.3, -1.4, 0.6, STEEL, { bottom: true });
  fbox(out, 'stone', F, -7.8, 7.8, FOOT, detail ? 7.5 : 8.2, -4, -1.2, STONE);
  if (detail) {
    const D = shift(F, -1.2);
    flat(out, 'glass', D, -2.2, 2.2, 0.7, 6.2, 0.08, DARK);
    if (detail > 1)
      for (const s of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const u = s * (3.1 + i * 0.95);
          fbox(out, 'trim', D, u - 0.3, u + 0.3, 0.7, 2.4, 0, 0.5, PALE);
          const p = D.P(u, 0, 0.3);
          if (detail === 3) figure(out, 'trim', [p[0], p[2]], 2.4, 3, PALE, 2);
          else fbox(out, 'trim', D, u - 0.2, u + 0.2, 2.4, 5.4, 0, 0.4, PALE);
        }
  }
  for (const s of detail ? [-1, 1] : []) {
    fbox(out, 'rough', F, s * 9.4 - 1.7, s * 9.4 + 1.7, FOOT, 14.4, -4.2, 0.9, GRANITE);
    if (detail < 2) continue;
    fbox(out, 'rough', F, s * 9.4 - 1.9, s * 9.4 + 1.9, 13.2, 14, -0.2, 1.1, PALE, { bottom: true });
    for (let i = 0; i < 6; i++) fbox(out, 'rough', F, s * 9.4 - 1.85, s * 9.4 + 1.85, 1.6 + i * 1.9, 2.5 + i * 1.9, 0, 1.1, GRANITE, { bottom: true });
    ring(out, shift(F, 0.95), s * 9.4, 11.6, 0.7, 0.1, 8, 0.24);
  }
  if (detail) flight(out, 'trim', F, -11, 11, -0.6, 0.7, -1.2, 1.7, detail > 1 ? 5 : 1, PALE, FOOT);
}

const A = [67.6, 9.4],
  RAD = 16.6;
const corner = (deg, r) => [A[0] + r * Math.cos((deg * Math.PI) / 180), A[1] + r * Math.sin((deg * Math.PI) / 180)];
const TURNS = [-75, -45, -15, 15, 45, 75];

/** The older choir: a round-arched clerestory under a roof hipped round the apse. */
function choir(out, detail) {
  const [zn, zs] = [A[1] - RAD, A[1] + RAD],
    [y, Y] = [35.4, 47.4],
    line = [[42, zn], [A[0], zn], ...TURNS.map((d) => corner(d, RAD)), [A[0], zs], [42, zs]];
  extrude(out, 'stone', line, -6, y, CHOIR, { topColor: FLAT });
  const eave = line.map(([x, z]) => [x + (x > A[0] + 1 ? (x - A[0]) * 0.03 : 0), y + 0.3, A[1] + (z - A[1]) * 1.03]),
    top = [A[0], Y, A[1]],
    west = [42, Y, A[1]];
  for (let i = 0; i + 1 < eave.length; i++) {
    if (i === 0) quad4(out, 'roof', eave[1], eave[0], west, top, SLATE);
    else if (i === eave.length - 2) quad4(out, 'roof', eave[i + 1], eave[i], top, west, SLATE);
    else tri(out, 'roof', eave[i + 1], eave[i], top, SLATE);
  }
  tri(out, 'rough', [42, y, zn], [42, y, zs], west, BRICK);
  // The angel at the end of the ridge.
  if (detail) lathe(out, 'roof', A, [[Y - 0.6, 0.7, 0.7], [Y + 0.6, 0.45, 0.45]], detail > 1 ? 8 : 4, VERDE);
  figure(out, 'roof', A, Y + 0.5, 3, VERDE, Math.min(detail, 2));
  if (detail > 1) for (const s of [-1, 1]) tri(out, 'roof', [A[0], Y + 1.4, A[1]], [A[0] - 0.3, Y + 1.2, A[1] + s * 0.9], [A[0] - 0.2, Y + 3.2, A[1] + s * 0.8], VERDE), tri(out, 'roof', [A[0] - 0.3, Y + 1.2, A[1] + s * 0.9], [A[0], Y + 1.4, A[1]], [A[0] - 0.2, Y + 3.2, A[1] + s * 0.8], VERDE);
  const light = (F, u, half = 2) => {
    win(out, F, { u, low: 19.6, half, spring: 28, rise: half * 1.25, lights: 3, frame: 0.36 }, detail);
    if (detail > 1) hood(out, F, { u, half: half + 0.75, low: 19.6, spring: 28.6, round: true }, detail, { w: 0.7, d: 0.9 });
    if (detail === 3) course(out, F, u - half - 1.3, u + half + 1.3, 18.5, 19.1, 0.4);
  };
  for (const [F, k] of [[facade([0, zs], [1, 0]), 1], [facade([0, zn], [-1, 0]), -1]]) {
    if (detail) {
      light(F, k * 56.6);
      light(F, k * 66.6, 1.7);
      course(out, F, k > 0 ? 42 : -68, k > 0 ? 68 : -42, y - 0.7, y + 0.3, 0.5);
    } else flat(out, 'glass', F, k * 57 - 2, k * 57 + 2, 20, 30, 0.12, GLASS);
    // The bricked-up west end and its chimney.
    fbox(out, 'rough', F, Math.min(k * 42, k * 51), Math.max(k * 42, k * 51), 14, y - 0.4, -0.2, 0.14, BRICK);
    fbox(out, 'rough', F, k * 52 - 1.25, k * 52 + 1.25, 14, 37.6, -1.2, 1.4, BRICK);
    // Stair turret with its battlemented head.
    const c = [61.8, A[1] + k * (RAD + 0.2)];
    octagon(out, 'stone', c, [[0, 2.1], [30, 2.05], [31, 2.35], [32, 2.35], [32, 1.9], [44.6, 1.85]], CHOIR, detail);
    if (detail > 1) {
      octagon(out, 'trim', c, [[43.4, 1.95], [43.9, 2.25], [44.9, 2.25]], PALE, detail, { capBottom: true });
      for (const a of EIGHTHS) {
        fbox(out, 'trim', toward(c, a, 2.2), -0.45, 0.45, 44.8, 45.8, -0.4, 0.05, PALE);
        win(out, toward(c, a, 1.9), { u: 0, low: 38, half: 0.3, spring: 41, rise: 0.5, frame: 0.16 }, 2);
      }
      if (detail === 3)
        for (const a of EIGHTHS.filter((v) => Math.sin(v) * k > -0.1)) {
          const p = toward(c, a, 2.55).P(0, 0, 0);
          lathe(out, 'trim', [p[0], p[2]], [[29.6, 0.1, 0.1], [30.4, 0.42, 0.42]], 6, PALE, { capBottom: true });
          figure(out, 'trim', [p[0], p[2]], 30.4, 2.6, PALE, 2);
          pinnacle(out, [p[0], p[2]], 0.34, 33.6, 34.6, 37.4, 2);
        }
    }
  }
  for (let i = 0; i < 5; i++) {
    const F = wallFace(corner(TURNS[i + 1], RAD), corner(TURNS[i], RAD));
    if (detail === 0) {
      flat(out, 'glass', F, F.length / 2 - 2, F.length / 2 + 2, 20, 30, 0.12, GLASS);
      continue;
    }
    light(F, F.length / 2);
    course(out, F, 0, F.length, y - 0.7, y + 0.3, 0.5);
    if (detail === 3) for (let j = 0; j < 8; j++) fbox(out, 'trim', F, 0.4 + j * 1.05, 0.8 + j * 1.05, y - 1.2, y - 0.6, 0, 0.36, PALE, { bottom: true });
  }
  if (detail > 1)
    for (const [a, b] of [[corner(-75, RAD), [A[0], zn]], [[A[0], zs], corner(75, RAD)]]) {
      const F = wallFace(a, b);
      course(out, F, 0, F.length, y - 0.7, y + 0.3, 0.5);
    }
  if (detail)
    for (const deg of TURNS) {
      const F = toward(A, (deg * Math.PI) / 180, RAD - 0.2);
      pier(out, F, 0, 0.75, [[18, 2], [27.5, 1.5], [33.6, 1.1]], detail, { color: CHOIR });
      const p = F.P(0, 0, 0.35);
      pinnacle(out, [p[0], p[2]], 0.85, 34, 38.2, 41.4, detail === 3 ? 2 : 1);
      if (detail > 1) knob(out, [p[0], 41.7, p[2]], 0.36, VERDE, 'roof');
      if (detail === 3) {
        const q = F.P(0, 0, 1.35);
        lathe(out, 'trim', [q[0], q[2]], [[28.4, 0.12, 0.12], [29.4, 0.5, 0.5]], 6, PALE, { capBottom: true });
        figure(out, 'trim', [q[0], q[2]], 29.4, 2.4, PALE, 2);
      }
    }
}

/** One chapel of the ring round the apse: a polygonal end, or a square one for the middle chapel. */
function chapel(out, deg, detail) {
  const t = (deg * Math.PI) / 180,
    square = deg === 0,
    at = ([r, v]) => [A[0] + r * Math.cos(t) - v * Math.sin(t), A[1] + r * Math.sin(t) + v * Math.cos(t)],
    plan = square ? [[14, -5.7], [29.8, -5.7], [29.8, 5.7], [14, 5.7]] : [[14, -4.9], [25.6, -4.9], [29.4, -2.1], [29.4, 2.1], [25.6, 4.9], [14, 4.9]],
    line = plan.map(at),
    [foot, y, Y] = [-9, square ? 15.4 : 14.6, square ? 19.6 : 18.2];
  extrude(out, 'stone', line, foot, y, CHOIR, { topColor: FLAT });
  const e = plan.map((q) => [...at([q[0] - 0.3, q[1] * 0.95])]).map(([x, z]) => [x, y + 0.02, z]),
    a = at([14, 0]),
    b = at([square ? 29.3 : 25.2, 0]),
    back = [a[0], Y, a[1]],
    tip2 = [b[0], Y, b[1]],
    m = e.length;
  quad4(out, 'roof', e[1], e[0], back, tip2, FLAT);
  quad4(out, 'roof', e[m - 1], e[m - 2], tip2, back, FLAT);
  for (let i = 1; i < m - 2; i++) tri(out, square ? 'stone' : 'roof', e[i + 1], e[i], tip2, square ? CHOIR : FLAT);
  if (detail === 0) return;
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i + 1], line[i]),
      long = i === 0 || i === m - 2,
      u = long ? (i === 0 ? 3.4 : F.length - 3.4) : F.length / 2,
      half = square && !long ? 2.4 : long ? 1.3 : 1.15;
    win(out, F, { u, low: 1.6, half, spring: 8.6, rise: half * 1.5, lights: half > 2 ? 4 : 2, frame: 0.36 }, detail);
    if (detail === 3) hood(out, F, { u, half: half + 0.45, low: 1.6, spring: 8.6, rise: half * 1.5 + 0.5 }, detail, { w: 0.34, d: 0.45 });
    const p0 = i === 0 ? 0 : 0,
      p1 = F.length;
    course(out, F, p0, p1, y - 0.5, y + 0.1, 0.35);
    if (detail > 1) balustrade(out, shift(F, 0.2), p0, p1, y + 0.1, 2, { h: 0.8 });
    if (detail === 3) course(out, F, p0, p1, -0.4, 0.2, 0.3);
    if (i > 0) {
      const c = at([20, 0]),
        n = Math.atan2(line[i][1] - c[1], line[i][0] - c[0]),
        B = facade(line[i], [Math.sin(n), -Math.cos(n)]);
      if (detail > 1) {
        buttress(out, shift(B, -0.3), 0, 0.5, detail < 3 ? [[13, 1.3]] : [[7, 1.4], [13, 1]], 1, { y0: foot, color: CHOIR });
        const p = B.P(0, 0, 0.1);
        pinnacle(out, [p[0], p[2]], 0.42, 13.6, 16.4, 18.8, detail - 1);
      }
    }
  }
}

/** The two deep chapels at the choir's sides, each with a pair of broad traceried windows. */
function sides(out, k, detail) {
  const [x0, x1] = k > 0 ? [52, 71.4] : [51.6, 69.4],
    zi = A[1] + k * (RAD - 0.4),
    zo = k > 0 ? 41 : -22.8,
    y = 17.2,
    ridge = A[1] + k * 24.2;
  block(out, x0, Math.min(zi, zo), x1, Math.max(zi, zo), -8, y, CHOIR);
  gableRoof(out, 'roof', [x0 + 0.3, ridge], [x1 - 0.3, ridge], 2 * Math.abs(zo - ridge) - 0.8, y, 20.6, k > 0 ? SLATE : FLAT, { overhang: 0, endSlot: 'stone', endColor: CHOIR });
  // The canted bay to the east with its little door turret.
  const e = k > 0 ? [[x1 - 0.2, 27], [73.6, 27.6], [74.2, 31], [73.6, 36.4], [x1 - 0.2, 37]] : [[x1 - 0.2, -19], [72.6, -18.4], [73.8, -15], [72.8, -11], [x1 - 0.2, -10.4]];
  extrude(out, 'stone', e, -8, 14, CHOIR, { topColor: FLAT });
  if (detail === 0) return;
  const mid = (x0 + x1) / 2,
    F = facade([mid, zo], [k, 0]),
    w = (x1 - x0) / 2;
  for (const s of [-1, 1]) {
    const o = { u: s * w * 0.48, low: 3, half: 2.35, spring: 9.6, rise: 3.7 };
    win(out, F, { ...o, lights: 4, frame: 0.4 }, detail);
    hood(out, F, { ...o, half: 2.85, rise: 4.3 }, detail, { w: 0.42, d: 0.6 });
    if (detail === 3) {
      ring(out, F, o.u, 11, 1.15, 0.16, 10, 0.18);
      for (const q of [-1, 1]) ring(out, F, o.u + q * 1.18, 9.5, 0.78, 0.16, 8, 0.16);
    }
    if (detail > 1) win(out, wallFace(e[s > 0 ? 3 : 2], e[s > 0 ? 2 : 1]), { u: 1.8, low: 5, half: 0.75, spring: 9, rise: 1.2, frame: 0.26 }, detail);
  }
  const E = facade([x1, (zi + zo) / 2], [0, -1]),
    Wf = facade([x0, (zi + zo) / 2], [0, 1]),
    d = Math.abs(zo - zi) / 2;
  for (const [G, g] of [[F, w], [E, d], [Wf, d]]) {
    course(out, G, -g, g, y - 0.5, y + 0.2, 0.4);
    balustrade(out, shift(G, 0.25), -g, g, y + 0.2, detail, { h: 1.2 });
  }
  for (const u of [-w + 0.4, 0, w - 0.4]) {
    pier(out, F, u, 0.6, [[2, 2], [9, 1.6], [16.4, 1.1]], detail, { y0: -8, color: CHOIR });
    const p = F.P(u, 0, 0.6);
    pinnacle(out, [p[0], p[2]], 0.55, 15.6, 19.6, 23.4, detail, { crockets: 4 });
  }
}

function build(out, detail) {
  front(out, detail);
  tower(out, -1, detail);
  tower(out, 1, detail);
  nave(out, detail);
  crossing(out, detail);
  transept(out, detail);
  choir(out, detail);
  if (detail) for (const deg of [-60, -30, 0, 30, 60]) chapel(out, deg, detail);
  else extrude(out, 'stone', [corner(-72, 26), corner(-30, 29), [97.4, 3.7], [97.4, 15.1], corner(30, 29), corner(72, 26), corner(75, 15), corner(-75, 15)], -9, 15.4, CHOIR, { topColor: FLAT });
  sides(out, 1, detail);
  sides(out, -1, detail);
}

/** From kilometers away: the two unequal towers, the long roof with its needles, dome and apse. */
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

