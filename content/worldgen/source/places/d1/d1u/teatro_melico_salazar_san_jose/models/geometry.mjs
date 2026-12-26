/** Teatro Popular Melico Salazar: white corner theatre of 1928 with two Corinthian orders over a gray base. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, fbox as box, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

const paint = (slot, roughness, metallic = 0) => ({ slot, localRef: 'palette:#ffffff', roughness, metallic });
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86, metallic: 0 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84, metallic: 0 },
  base: { slot: 'foundation', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.15 },
  sheet: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.6, metallic: 0.15 },
  glass: paint('window', 0.35, 0.1),
  joinery: paint('door', 0.7),
};
const LAYERS = ['base', 'wall', 'sheet', 'roof', 'glass', 'trim', 'joinery'];

const wallTone = rgb('cfcac2');
const white = rgb('f6f5f2');
const relief = rgb('fbfaf8');
const ledge = rgb('b9b5ae');
const shade = rgb('a9a49c');
const base = rgb('77736c');
const baseCap = rgb('8a867e');
const glass = rgb('2a2a2d');
const dark = rgb('1f1d1d');
const frame = rgb('55332f');
const shutter = rgb('6f5c57');
const ink = rgb('26262a');
const metal = rgb('a7aaa8');
const green = rgb('93b592');

// Heights over the sidewalk at the corner of Avenida Segunda and Calle Central, from the camera fits (open-review.md).
const FOOT = site.footing;
const PEDESTAL = 2;
const LOWER = { shaft: 2.35, neck: 9.6, cap: 10.4, radius: 0.3 };
const LEDGE = 12.3;
const UPPER = { shaft: 13.55, neck: 16.3, cap: 17.1, radius: 0.25 };
const TOP = 18.7;
const ROOF = 17.7;
const GROUND_HEAD = 3.5;
const FIRST = [6.3, 9.15];
const SECOND = [12.75, 15.7];

const [SW, NW, NE, SE] = site.body;
const CUT = site.cornerCut;
const south = wallFace(SW, [SE[0] - CUT, SE[1]]);
const corner = wallFace([SE[0] - CUT, SE[1]], [SE[0], SE[1] - CUT]);
const east = wallFace([SE[0], SE[1] - CUT], NE);
const north = wallFace(NE, NW);
const west = wallFace(NW, SW);

/** Column axes along each street wall; two numbers stand for a pair. Read off the photographs of 2009 and 2019. */
const onSouth = (x) => x - SW[0];
const onEast = (z) => SE[1] - CUT - z;
const SOUTH_SUPPORTS = [[-25.85, -24.95], [-21.2, -20.2], [-17.7], [-14.9], [-12.1], [-9.45], [-6.75], [-4.1], [-1.3], [1.4], [4.6], [7.2], [9.75, 10.65], [15.55, 16.5], [18.95, 19.85], [22.25, 23.1]].map((s) => s.map(onSouth));
const EAST_SUPPORTS = [[15.95, 15.1], [13.1, 12.2], [10.3, 9.4], [7.4, 6.5], [4.6], [2.55], [0.5], [-1.5, -2.35], [-7.25, -8.1], [-10.4], [-12.5], [-14.7], [-17.05, -17.95]].map((s) => s.map(onEast));
/** Bays by number: the portal bay under the great arch, the bays with a balcony, the bays with a roller shutter. */
const SOUTH_BAYS = { portal: 12, balconies: [0, 2, 4, 6, 8, 11, 13], shutters: [0, 1, 2, 3], width: 0.62 };
const EAST_BAYS = { portal: 7, balconies: [1, 3, 5, 9, 11], shutters: [], width: 0.56 };

const rect = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** Box on a facade; one that starts on the wall has no back. */
function fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, options = {}) {
  if (d0 > 0) {
    box(out, slot, F, u0, u1, y0, y1, d0, d1, color, options);
    return;
  }
  bar(out, slot, F, u0, u1, y0, y1, d0, d1, color);
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), color);
  if (options.bottom) quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1), color);
}
/** Raised strip: front and the two ends, for bars whose top and bottom nobody sees. */
function bar(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  rect(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}
/** Flat plate with `n` corners, an ellipse of half axes a and b, turned by `turn`. */
const plate = (out, slot, F, u, y, a, b, d, n, color, turn = 0) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const at = (i) => {
    const w = (2 * Math.PI * (i + 0.5)) / n;
    const [x, h] = [a * Math.cos(w), b * Math.sin(w)];
    return F.P(u + x * c - h * s, y + x * s + h * c, d);
  };
  fan(out, slot, Array.from({ length: n }, (_, i) => at(i)), color);
};
/** Points of an arc round (u, y), from the right end to the left one. */
const arc = (F, u, y, r, d, n, from = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((Math.PI - 2 * from) * i) / n;
    return F.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
  });
/** Projecting ring between radius r0 and r1. */
function ring(out, slot, F, u, y, r0, r1, d0, d1, n, color, from0 = 0, from1 = 0) {
  const inner = arc(F, u, y, r0, d1, n, from0);
  const outer = arc(F, u, y, r1, d1, n, from1);
  const innerBack = arc(F, u, y, r0, d0, n, from0);
  const outerBack = arc(F, u, y, r1, d0, n, from1);
  for (let i = 0; i < n; i++) {
    quad4(out, slot, inner[i], outer[i], outer[i + 1], inner[i + 1], color);
    quad4(out, slot, outer[i], outerBack[i], outerBack[i + 1], outer[i + 1], color);
    quad4(out, slot, innerBack[i], inner[i], inner[i + 1], innerBack[i + 1], color);
  }
}

/** Engaged column: base, shaft with five visible sides and a flared capital. */
function column(out, F, u, order, foot, detail) {
  const r = order.radius;
  if (!detail) {
    rect(out, 'trim', F, u - r, u + r, foot, order.cap, 0.34, white);
    return;
  }
  const sides = detail > 1 ? 5 : 3;
  const profile = detail > 1 ? [[order.shaft, r], [order.neck, r * 0.88], [order.cap - 0.18, r * 1.5]] : [[foot, r], [order.cap, r]];
  const at = (k, [y, radius]) => {
    const a = Math.PI * (1 - k / sides);
    return F.P(u + radius * Math.cos(a), y, 0.3 + radius * Math.sin(a));
  };
  for (let p = 0; p + 1 < profile.length; p++)
    for (let k = 0; k < sides; k++)
      quad4(out, 'trim', at(k, profile[p]), at(k + 1, profile[p]), at(k + 1, profile[p + 1]), at(k, profile[p + 1]), p ? relief : white);
  if (detail < 2) return;
  fbox(out, 'trim', F, u - r * 1.3, u + r * 1.3, foot, order.shaft, 0, 0.3 + r * 1.3, white);
  fbox(out, 'trim', F, u - r * 1.5, u + r * 1.5, order.cap - 0.18, order.cap, 0, 0.3 + r * 1.5, relief, { bottom: true });
}

/** Pedestal, two columns one over the other, and the entablatures breaking forward over them. */
function support(out, F, axes, detail) {
  const [a, b] = [axes[0], axes.at(-1)];
  if (!detail) {
    rect(out, 'base', F, a - 0.5, b + 0.5, FOOT, PEDESTAL, 0.4, base);
    rect(out, 'trim', F, a - 0.28, b + 0.28, PEDESTAL, LOWER.cap, 0.4, white);
    rect(out, 'trim', F, a - 0.26, b + 0.26, 13.4, UPPER.cap, 0.4, white);
    return;
  }
  fbox(out, 'base', F, a - 0.47, b + 0.47, FOOT, PEDESTAL - 0.18, 0, 0.72, base);
  fbox(out, 'base', F, a - 0.55, b + 0.55, PEDESTAL - 0.18, PEDESTAL, 0, 0.82, baseCap, { bottom: true });
  fbox(out, 'wall', F, a - 0.42, b + 0.42, LEDGE, 13.38, 0, 0.6, wallTone);
  fbox(out, 'trim', F, a - 0.5, b + 0.5, 13.38, 13.55, 0, 0.7, white, { bottom: true });
  for (const u of axes) {
    column(out, F, u, LOWER, PEDESTAL, detail);
    column(out, F, u, { ...UPPER, shaft: 13.75 }, 13.55, detail);
  }
  if (detail < 2) return;
  for (const [y0, y1, d] of [[LOWER.cap, 11.05, 0.5], [11.05, 11.65, 0.46], [11.65, 11.95, 0.75], [11.95, LEDGE - 0.02, 1.12], [UPPER.cap, 17.65, 0.5], [17.65, 18.28, 0.46], [18.28, TOP + 0.02, 0.85]])
    fbox(out, 'trim', F, a - 0.45, b + 0.45, y0, y1, 0, d, y0 === 11.95 ? ledge : white, { bottom: true });
}

/** Moulded bands that run the whole length of a street wall. */
function entablature(out, F, detail) {
  const L = F.length;
  const ends = (d) => [F === corner ? 0 : F === south ? 0 : -d * 0.41, F === corner ? L : F === east ? L : L + d * 0.41];
  const band = (y0, y1, d, color, bottom = true) => {
    const [a, b] = F === corner ? [-d * 0.41, L + d * 0.41] : ends(d);
    fbox(out, 'trim', F, a, b, y0, y1, 0, d, color, { bottom });
  };
  if (!detail) {
    band(LOWER.cap, 11.95, 0.42, wallTone, false);
    band(11.95, LEDGE, 0.95, white);
    band(UPPER.cap, 18.3, 0.42, wallTone, false);
    band(18.3, TOP, 0.65, white);
    return;
  }
  band(LOWER.cap, 11.05, 0.3, white);
  band(11.05, 11.65, 0.24, wallTone, false);
  band(11.65, 11.95, 0.5, white);
  band(11.95, LEDGE, 0.95, ledge);
  band(UPPER.cap, 17.65, 0.3, white);
  band(17.65, 18.28, 0.24, wallTone, false);
  band(18.28, TOP, 0.65, white);
}

/** White relief in the friezes, broken into short plates. */
function frieze(out, F, u0, u1, detail) {
  const n = detail > 1 ? Math.max(1, Math.round((u1 - u0) / 0.75)) : 1;
  const step = (u1 - u0) / n;
  for (let i = 0; i < n; i++)
    for (const [y0, y1] of [[11.13, 11.55], [17.75, 18.2]])
      rect(out, 'trim', F, u0 + i * step + 0.07, u0 + (i + 1) * step - 0.07, y0, y1, 0.29, relief);
}

function balcony(out, F, u, half, detail) {
  if (!detail) {
    rect(out, 'trim', F, u - half, u + half, 4.9, 6.2, 0.4, white);
    return;
  }
  fbox(out, 'trim', F, u - half, u + half, 4.88, 5.25, 0, 0.98, white, { bottom: true });
  if (detail < 2) {
    fbox(out, 'trim', F, u - half + 0.05, u + half - 0.05, 5.25, 6.2, 0.8, 0.92, shade);
    return;
  }
  fbox(out, 'trim', F, u - half, u + half, 6.06, 6.22, 0.76, 0.96, white, { bottom: true });
  for (const s of [-1, 1]) {
    const e = u + s * (half - 0.1);
    fbox(out, 'trim', F, e - 0.1, e + 0.1, 6.06, 6.22, 0, 0.76, white, { bottom: true });
    bar(out, 'trim', F, e - 0.1, e + 0.1, 5.25, 6.06, 0.74, 0.95, white);
    for (const d of [0.25, 0.5]) fbox(out, 'trim', F, e - 0.05, e + 0.05, 5.25, 6.06, d - 0.05, d + 0.05, white);
  }
  const n = Math.round((2 * half - 0.4) / 0.24);
  for (let i = 0; i < n; i++) {
    const x = u - half + 0.2 + ((i + 0.5) * (2 * half - 0.4)) / n;
    bar(out, 'trim', F, x - 0.055, x + 0.055, 5.25, 6.06, 0.8, 0.91, white);
  }
  // Carved bracket under the slab.
  for (const k of half > 1.6 ? [-0.8, 0.8] : [0]) {
    const [a, b] = [u + k - 0.38, u + k + 0.38];
    quad4(out, 'trim', F.P(u + k - 0.16, 4.15, 0.05), F.P(u + k + 0.16, 4.15, 0.05), F.P(b, 4.88, 0.55), F.P(a, 4.88, 0.55), relief);
    tri(out, 'trim', F.P(u + k - 0.16, 4.15, 0.05), F.P(a, 4.88, 0.55), F.P(a, 4.88, 0), shade);
    tri(out, 'trim', F.P(u + k + 0.16, 4.15, 0.05), F.P(b, 4.88, 0), F.P(b, 4.88, 0.55), shade);
  }
}

function casement(out, F, u, half, [y0, y1], detail) {
  rect(out, 'glass', F, u - half, u + half, y0, y1, 0.04, glass);
  if (detail < 2) return;
  const rail = y0 + (y1 - y0) * 0.78;
  rect(out, 'joinery', F, u - half, u + half, rail - 0.06, rail + 0.06, 0.09, frame);
  for (const x of [u - half + 0.05, u, u + half - 0.05]) rect(out, 'joinery', F, x - 0.05, x + 0.05, y0, y1, 0.075, frame);
  // Impost caps of the wall piers beside the window, and the sill.
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (half + 0.11) - 0.11, u + s * (half + 0.11) + 0.11, rail - 0.12, rail + 0.12, 0, 0.14, white);
  fbox(out, 'trim', F, u - half - 0.1, u + half + 0.1, y0 - 0.13, y0, 0, 0.12, white, { bottom: true });
}
/** Carved rosette with two scrolls in the panel over a window. */
function rosette(out, F, u, y, half, detail) {
  if (detail < 2) {
    if (detail) plate(out, 'trim', F, u, y, half, 0.3, 0.08, 4, relief);
    return;
  }
  plate(out, 'trim', F, u, y, 0.2, 0.36, 0.13, 6, relief);
  for (const s of [-1, 1]) {
    plate(out, 'trim', F, u + s * half * 0.45, y, half * 0.3, 0.2, 0.08, 6, relief);
    plate(out, 'trim', F, u + s * half * 0.85, y - 0.06, 0.14, 0.14, 0.12, 6, relief);
  }
}

function arched(out, F, u, half, y0, spring, detail, slot = 'glass') {
  const n = detail > 1 ? 10 : 4;
  fan(out, slot, [F.P(u - half, y0, 0.05), F.P(u + half, y0, 0.05), ...arc(F, u, spring, half, 0.05, n)], glass);
  if (detail < 2) return;
  rect(out, 'joinery', F, u - half, u + half, spring - 0.06, spring + 0.06, 0.1, frame);
  rect(out, 'joinery', F, u - 0.05, u + 0.05, y0, spring + half * 0.9, 0.085, frame);
}

/** One ordinary bay between two supports. */
function bay(out, F, u0, u1, options, index, detail) {
  const u = (u0 + u1) / 2;
  const half = Math.min(1.05, ((u1 - u0) * options.width) / 2);
  const free = (u1 - u0) / 2;
  casement(out, F, u, half, FIRST, detail);
  casement(out, F, u, half, SECOND, detail);
  const rolled = options.shutters.includes(index);
  rect(out, rolled ? 'joinery' : 'glass', F, u - free + 0.4, u + free - 0.4, FOOT, GROUND_HEAD, 0.05, rolled ? shutter : dark);
  if (options.balconies.includes(index)) balcony(out, F, u, Math.min(free - 0.12, 1.32), detail);
  else if (detail > 1) {
    // Palmette with two scrolls under the window.
    plate(out, 'trim', F, u, 5.55, 0.09, 0.48, 0.1, 6, relief);
    for (const s of [-1, 1]) {
      plate(out, 'trim', F, u + s * 0.3, 5.62, 0.085, 0.46, 0.08, 6, relief, -s * 0.62);
      plate(out, 'trim', F, u + s * 0.52, 5.3, 0.15, 0.15, 0.12, 6, relief);
    }
  }
  if (!detail) return;
  rosette(out, F, u, 9.82, half, detail);
  rosette(out, F, u, 16.4, half, detail);
  frieze(out, F, u0 + 0.5, u1 - 0.5, detail);
  if (detail > 1 && !rolled)
    // Iron grille.
    for (let i = 1; i < 6; i++) {
      const x = u - free + 0.4 + ((2 * free - 0.8) * i) / 6;
      rect(out, 'joinery', F, x - 0.025, x + 0.025, FOOT, GROUND_HEAD, 0.09, base);
    }
}

const STROKES = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.36, 0.78, 0.36]],
  C: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]],
  E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]],
  I: [[0.5, 0, 0.5, 1]],
  L: [[0, 1, 0, 0], [0, 0, 1, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.35], [0.5, 0.35, 1, 1], [1, 1, 1, 0]],
  O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]],
  R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5], [0.4, 0.5, 1, 0]],
  S: [[1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5], [1, 0.5, 1, 0], [1, 0, 0, 0]],
  T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]],
  Z: [[0, 1, 1, 1], [1, 1, 0, 0], [0, 0, 1, 0]],
  1: [[0.5, 0, 0.5, 1]],
  2: [[0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5], [0, 0.5, 0, 0], [0, 0, 1, 0]],
  8: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0], [0, 0.5, 1, 0.5]],
  9: [[1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5]],
};
/** Lettering in flat strokes, centred on u. */
function lettering(out, F, text, u, y, height, pitch, d, color) {
  const w = pitch * 0.62;
  const t = height * 0.11;
  [...text].forEach((letter, i) => {
    const x = u + (i - (text.length - 1) / 2) * pitch - w / 2;
    for (const [a, b, c, e] of STROKES[letter] ?? []) {
      const [p, q] = [[x + a * w, y + b * height], [x + c * w, y + e * height]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [dx, dy] = [((q[0] - p[0]) / l) * t, ((q[1] - p[1]) / l) * t];
      quad4(out, 'joinery', F.P(p[0] - dx + dy, p[1] - dy - dx, d), F.P(q[0] + dx + dy, q[1] + dy - dx, d), F.P(q[0] + dx - dy, q[1] + dy + dx, d), F.P(p[0] - dx - dy, p[1] - dy + dx, d), color);
    }
  });
}

/** The portal bay: wide door, twin arched window with a long balcony, name band and the great arch. */
function portal(out, F, u0, u1, named, detail) {
  const u = (u0 + u1) / 2;
  const free = (u1 - u0) / 2;
  const half = free - 0.42;
  rect(out, named ? 'glass' : 'joinery', F, u - half, u + half, FOOT, GROUND_HEAD, 0.05, named ? dark : shutter);
  // Twin window under one arch.
  const w = half * 0.42;
  const spring = 8.5;
  if (detail) {
    fan(out, 'wall', arc(F, u, 8.1, half * 0.98, 0.03, detail > 1 ? 12 : 6), wallTone);
    ring(out, 'trim', F, u, 8.1, half * 0.88, half, 0, 0.14, detail > 1 ? 12 : 6, white);
  }
  for (const s of [-1, 1]) {
    const c = u + s * half * 0.5;
    if (detail > 1) ring(out, 'trim', F, c, spring, w, w + 0.14, 0, 0.12, 10, white);
    arched(out, F, c, w, FIRST[0], spring, detail);
  }
  if (detail > 1) {
    for (const x of [u - half * 0.96, u, u + half * 0.96]) {
      fbox(out, 'trim', F, x - 0.12, x + 0.12, FIRST[0], spring - 0.35, 0, 0.2, white);
      fbox(out, 'trim', F, x - 0.17, x + 0.17, spring - 0.35, spring, 0, 0.25, relief);
    }
    plate(out, 'trim', F, u, 9.55, 0.28, 0.42, 0.1, 6, relief);
  }
  balcony(out, F, u, free - 0.1, detail);
  // Great segmental arch, standing on the lower cornice.
  const R = 5.14;
  const y = LEDGE + 2.75 - R;
  const from = Math.asin((LEDGE - y) / R);
  const inner = Math.asin((LEDGE - y) / (R - 0.55));
  const n = detail > 1 ? 16 : detail ? 8 : 6;
  fan(out, 'wall', arc(F, u, y, R - 0.3, detail ? 0.62 : 0.6, n, Math.asin((LEDGE - y) / (R - 0.3))), wallTone);
  ring(out, 'trim', F, u, y, R - 0.55, R, 0, 0.98, n, white, inner, from);
  if (detail) frieze(out, F, u0 - 0.4, u1 + 0.4, detail);
  if (detail > 1) {
    ring(out, 'trim', F, u, y, R - 1.2, R - 1.02, 0.62, 0.72, n, white, Math.asin((LEDGE + 0.1 - y) / (R - 1.2)), Math.asin((LEDGE + 0.1 - y) / (R - 1.02)));
    // Two reclining muses and the harp between them.
    for (const s of [-1, 1]) {
      plate(out, 'trim', F, u + s * 1.35, 12.95, 0.95, 0.24, 0.72, 8, relief);
      plate(out, 'trim', F, u + s * 0.7, 13.2, 0.38, 0.3, 0.76, 6, relief);
    }
    plate(out, 'trim', F, u, 13.1, 0.26, 0.52, 0.8, 6, relief);
  }
  if (!detail || !named) return;
  // Name band over the twin window.
  fbox(out, 'trim', F, u0 + 0.35, u1 - 0.35, 10.86, 11.6, 0, 0.36, white);
  if (detail < 2) return;
  lettering(out, F, 'TEATRO', u, 11.27, 0.24, 0.44, 0.4, ink);
  lettering(out, F, 'MELICO SALAZAR', u, 10.95, 0.16, 0.27, 0.4, ink);
}

/** Cut corner between the two streets: roller door, arched window with balcony, year, upper window under an arch. */
function cornerBay(out, detail) {
  const F = corner;
  const u = F.length / 2;
  const axes = [0.42, F.length - 0.42];
  for (const a of axes) support(out, F, [a], detail);
  rect(out, 'joinery', F, u - 0.8, u + 0.8, FOOT, 3.35, 0.05, shutter);
  if (detail) {
    quad4(out, 'joinery', F.P(u - 0.95, 3.3, 0.95), F.P(u + 0.95, 3.3, 0.95), F.P(u + 0.95, 3.55, 0.05), F.P(u - 0.95, 3.55, 0.05), base);
    quad4(out, 'joinery', F.P(u + 0.95, 3.27, 0.95), F.P(u - 0.95, 3.27, 0.95), F.P(u - 0.95, 3.52, 0.05), F.P(u + 0.95, 3.52, 0.05), dark);
  }
  arched(out, F, u, 0.78, FIRST[0], 8.5, detail);
  if (detail) ring(out, 'trim', F, u, 8.5, 0.8, 0.94, 0, 0.14, detail > 1 ? 10 : 4, white);
  balcony(out, F, u, 0.92, detail);
  casement(out, F, u, 0.72, [SECOND[0], 15.45], detail);
  if (!detail) return;
  frieze(out, F, 0.95, F.length - 0.95, detail);
  if (detail < 2) return;
  ring(out, 'trim', F, u, 15.7, 0.78, 0.94, 0, 0.14, 10, white);
  lettering(out, F, '1928', u, 9.78, 0.34, 0.27, 0.06, ink);
}

function streetWall(out, F, supports, options, detail) {
  for (const axes of supports) support(out, F, axes, detail);
  for (let i = 0; i + 1 < supports.length; i++) {
    const [u0, u1] = [supports[i].at(-1), supports[i + 1][0]];
    if (i === options.portal) portal(out, F, u0, u1, F === south, detail);
    else bay(out, F, u0, u1, options, i, detail);
  }
  entablature(out, F, detail);
}

/** Body, parapet, low roof behind it and the green stage house at the west end. */
function body(out, detail) {
  const plan = [SW, [SE[0] - CUT, SE[1]], [SE[0], SE[1] - CUT], NE, NW];
  const centre = [plan.reduce((s, p) => s + p[0], 0) / 5, plan.reduce((s, p) => s + p[1], 0) / 5];
  const inside = plan.map(([x, z]) => {
    const k = 0.42;
    return [x - Math.sign(x - centre[0]) * k, z - Math.sign(z - centre[1]) * k];
  });
  for (const F of [south, corner, east, north, west]) rect(out, 'wall', F, 0, F.length, FOOT, TOP - 0.05, 0, F === north || F === west ? shade : wallTone);
  for (let i = 0; i < plan.length; i++) {
    const j = (i + 1) % plan.length;
    const p = ([x, z], y) => [x, y, z];
    quad4(out, 'trim', p(plan[i], TOP - 0.05), p(plan[j], TOP - 0.05), p(inside[j], TOP - 0.05), p(inside[i], TOP - 0.05), white);
    quad4(out, 'wall', p(inside[j], ROOF), p(inside[i], ROOF), p(inside[i], TOP - 0.05), p(inside[j], TOP - 0.05), shade);
  }
  fan(out, 'roof', inside.map(([x, z]) => [x, ROOF, z]), metal);
  // Low hall roof, hidden from the streets by the parapet.
  const [x0, x1, z0, z1, ridge] = [-14.6, 23.4, -16.6, 13.4, 19.1];
  const zm = (z0 + z1) / 2;
  quad4(out, 'roof', [x0, ROOF + 0.05, z1], [x1, ROOF + 0.05, z1], [x1, ridge, zm], [x0, ridge, zm], metal);
  quad4(out, 'roof', [x1, ROOF + 0.05, z0], [x0, ROOF + 0.05, z0], [x0, ridge, zm], [x1, ridge, zm], metal);
  tri(out, 'wall', [x1, ROOF + 0.05, z1], [x1, ROOF + 0.05, z0], [x1, ridge, zm], shade);
  tri(out, 'wall', [x0, ROOF + 0.05, z0], [x0, ROOF + 0.05, z1], [x0, ridge, zm], shade);
  const [a0, a1, b0, b1, top] = site.stageHouse;
  abox(out, 'sheet', [a0, ROOF, b0], [a1, top, b1], green, { bottom: false });
  rect(out, 'roof', wallFace([a0, b1], [a1, b1]), 0, a1 - a0, top - 0.2, top, 0.06, metal);
}

function theatre(out, detail) {
  body(out, detail);
  streetWall(out, south, SOUTH_SUPPORTS, SOUTH_BAYS, detail);
  streetWall(out, east, EAST_SUPPORTS, EAST_BAYS, detail);
  cornerBay(out, detail);
  entablature(out, corner, detail);
}

const level = (detail, maxTriangles) => layered(outward((out) => theatre(out, detail), { grade: -2, maxTriangles }), { over: LAYERS, grade: -2 });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(2, 16000);
