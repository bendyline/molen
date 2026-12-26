/**
 * Queensboro Bridge, New York (Gustav Lindenthal with Henry Hornbostel, 1909): a double-deck steel
 * cantilever bridge from East 59th Street over both arms of the East River and Roosevelt Island to
 * Queens. Two trusses 60 ft apart, pinned at the middle of each river span without a hung span, on four
 * leaning towers with open finials; the upper road runs between the trusses, the lower one between and
 * outside them; granite piers with round arches, and four domed pavilions on the anchor piers.
 *
 * Frame (footprint.json): origin midway between the two island towers, +X to Queens, -X to Manhattan,
 * +Z to the south, Y above sea level. The model's roads end at WEST and EAST, a few meters behind the
 * anchor piers; the approach viaducts beyond are the map's. Stations and heights along the bridge are
 * measured from the city's LiDAR survey. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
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
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.08 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
};

const TAN = rgb('cbbd9f'),
  TAN_MID = rgb('b9aa8c'),
  TAN_DARK = rgb('9f9076');
const DARK = rgb('574642'),
  DARKER = rgb('41332f'),
  DARK_LIGHT = rgb('6f5b55'),
  PINK = rgb('937970'),
  GREEN = rgb('5d796b'),
  RAIL = rgb('a9a598');
const ROAD = rgb('65656a'),
  WALK = rgb('8d8c88'),
  BARRIER = rgb('b4b0a5'),
  LINE = rgb('e4e0d2');
const GRANITE = rgb('a89d8a'),
  GRANITE_LIGHT = rgb('b7ad9a'),
  GRANITE_DARK = rgb('948977'),
  COURSE = rgb('9d927f'),
  SHADE = rgb('4b443b');

export const WEST = -610, EAST = 548; // where the model's roads end
export const PIERS = [-597.7, -454.7, -95.5, 95.5, 396, 535.5]; // anchor, four towers, anchor
const TRUSS = 9.14; // the trusses' planes, z = ±TRUSS

/** Piecewise linear through [x, y][]. */
const along = (points) => (x) => {
  let i = 1;
  while (i < points.length - 1 && points[i][0] < x) i++;
  const [a, b] = [points[i - 1], points[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
/** Stations of the roads' profile for the map. */
export const PROFILE = [-610, -570, -540, -500, -454.7, -400, -350, -300, -250, -200, -95.5, 0, 95.5, 200, 250, 300, 350, 396, 450, 500, 548];
/** Top of the upper road. */
export const deck = along([[-610, 38.5], [-570, 40], [-540, 40.9], [-500, 42.4], [-454.7, 44.05], [-400, 45.6], [-350, 47.15], [-300, 48.7], [-250, 50.1], [-200, 50.6], [-95.5, 50.85], [0, 50.85], [95.5, 50.75], [200, 50.65], [250, 50.35], [300, 49.2], [350, 47.6], [396, 46.1], [450, 44.3], [500, 42.6], [548, 40.95]]);
/** Top of the lower road, between and outside the trusses. */
export const lowerDeck = along([[-610, 31.8], [-570, 33.4], [-540, 34.4], [-500, 35.9], [-454.7, 37.5], [-400, 39.1], [-350, 40.7], [-300, 42.3], [-250, 43.75], [-200, 44.2], [-95.5, 44.4], [0, 44.45], [95.5, 44.45], [200, 44.3], [250, 44.05], [300, 42.8], [350, 41.2], [396, 39.65], [450, 37.9], [500, 36.2], [548, 34.5]]);

// Panel points [x, height of the top chord]: from a tower outward; even ones carry a main vertical.
const zip = (xs, ys) => xs.map((x, i) => [x, ys[i]]);
const ARMS = [
  // Manhattan anchor arm, from its tower out to the end post
  zip([-454.7, -467.5, -478.5, -490, -501, -511, -521, -530.5, -539.5, -547.5, -556, -563.5, -571, -577.5, -584.5], [89.4, 82.8, 75.6, 70.2, 65.2, 61.7, 58.5, 56.2, 53.9, 52.1, 50.5, 49.1, 47.9, 46.9, 46.2]),
  // Manhattan span, both arms to the pin at mid-river
  zip([-454.7, -442, -430, -419, -407.5, -397, -386.5, -377, -367, -358, -349, -340.5, -331.5, -324, -316, -308.5, -301.5, -294.5, -288, -281, -275], [89.4, 84.4, 78, 73.9, 70.3, 67.7, 65.7, 64.1, 62.7, 61.6, 60.6, 59.8, 59, 58.3, 57.7, 57, 56.4, 55.8, 55.3, 55, 54.8]),
  zip([-95.5, -107, -119.5, -130.5, -141.5, -152.5, -163, -172.5, -182.5, -191.5, -200.5, -209, -217.5, -225.5, -233.3, -240.5, -248, -255, -261.5, -268.3, -275], [96, 91.2, 84.3, 79.4, 75.7, 72.5, 70, 68, 66.2, 64.8, 63.5, 62.4, 61.4, 60.4, 59.5, 58.6, 57.6, 56.6, 55.6, 55, 54.8]),
  // Over Roosevelt Island, from both towers to the middle panel
  zip([-95.5, -83, -70.5, -59.5, -48.5, -38.5, -28.5, -18.5, -9], [96, 90.2, 84, 80.6, 78.8, 78.6, 78.6, 78.6, 78.6]),
  zip([95.5, 84.5, 72, 61, 50, 40, 30, 20.5, 10.5], [96, 90.2, 84, 80.6, 78.8, 78.6, 78.6, 78.6, 78.6]),
  // Queens span
  zip([95.5, 109, 121, 132, 143.5, 154, 164.5, 174, 183.7, 193, 202, 210, 218, 225, 232.5, 239.5, 246], [96, 90.2, 83.2, 77.9, 73.2, 70, 67.3, 65.2, 63.3, 62, 60.9, 59.9, 59, 58, 57.2, 56.5, 56.2]),
  zip([396, 383.5, 371.5, 360, 349, 338.5, 328, 318, 308.5, 299, 290.5, 282.5, 274.5, 267, 260, 252.5, 246], [91.6, 85.6, 79.2, 74.2, 70, 67.1, 64.9, 63.1, 61.6, 60.6, 59.7, 59, 58.3, 57.6, 56.9, 56.4, 56.2]),
  // Queens anchor arm
  zip([396, 408, 420.5, 431, 442, 452, 461.5, 470.5, 479, 487, 495, 502.5, 509.5, 516.5, 523.5], [91.6, 85.5, 77.7, 72.4, 67.5, 63.8, 60.8, 58.4, 56.5, 54.7, 53.2, 51.8, 50.4, 49.2, 48.2]),
];
const FEET = [[0, -591], [7, 530]]; // where the inclined end posts of the anchor arms stand
const foot = (x) => lowerDeck(x) - 1.1; // axis of the bottom chord
const STATIONS = [...new Set([...ARMS.flat().map(([x]) => x), 0.8, -591, 530])].sort((a, b) => a - b);

/** A long member of rectangular section above `line(x)` through the stations `xs`, only the faces named: top, bottom, outer and inner side. */
function skin(out, slot, xs, line, [y0, y1, z0, z1], which, color) {
  const near = z0 + z1 >= 0 ? 'i' : 'o',
    far = near === 'i' ? 'o' : 'i';
  const all = { [near]: [[y0, z0], [y1, z0]], t: [[y1, z0], [y1, z1]], [far]: [[y1, z1], [y0, z1]], b: [[y0, z1], [y0, z0]] };
  for (const k of which) {
    const [a, b] = all[k];
    for (let i = 0; i + 1 < xs.length; i++) {
      const [x, X] = [xs[i], xs[i + 1]];
      quad4(out, slot, [x, line(x) + a[0], a[1]], [x, line(x) + b[0], b[1]], [X, line(X) + b[0], b[1]], [X, line(X) + a[0], a[1]], color);
    }
  }
}

/** A solid of revolution from [radius, y] pairs. */
const spun = (out, slot, at, layers, n, color) => lathe(out, slot, at, layers.map(([a, y]) => [y, a, a]), n, color, { capTop: false, rotation: Math.PI / n });
/** A thin sheet seen from both sides. */
function sheet(out, slot, a, b, c, d, color) {
  quad4(out, slot, a, b, c, d, color);
  quad4(out, slot, d, c, b, a, color);
}
/** A flat strip of width w between two points of a plane whose normal is n, moved `lift` off it. */
function strip(out, slot, a, b, w, n, color, lift = 0) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d);
  const s = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]].map((v) => (v / l) * (w / 2));
  const at = (p, k) => p.map((v, i) => v + s[i] * k + n[i] * lift);
  sheet(out, slot, at(a, -1), at(b, -1), at(b, 1), at(a, 1), color);
}
/** A truss member from a to b ([x, y]) in the plane at z: deep in the plane, `wide` across it. */
function member(out, a, b, z, deep, wide, color, detail) {
  const d = [b[0] - a[0], b[1] - a[1]],
    l = Math.hypot(...d),
    n = [(-d[1] / l) * (deep / 2), (d[0] / l) * (deep / 2)];
  const at = (p, i, k) => [p[0] + n[0] * i, p[1] + n[1] * i, z + (k * wide) / 2];
  if (detail < 2) return sheet(out, 'steel', at(a, -1, 0), at(b, -1, 0), at(b, 1, 0), at(a, 1, 0), color);
  const o = Math.sign(z);
  const ring = detail > 2 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[-1, o], [1, o], [0, -o]];
  const turn = detail > 2 ? -1 : o;
  for (const i of range(ring.length)) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    const [u, v] = turn > 0 ? [p, q] : [q, p];
    quad4(out, 'steel', at(a, ...u), at(b, ...u), at(b, ...v), at(a, ...v), color);
  }
}
/** A post of two channels with lacing between them. */
function laced(out, x, y0, y1, z, deep, wide, color) {
  for (const s of [-1, 1]) member(out, [x, y0], [x, y1], z + (s * (wide - 0.16)) / 2, deep, 0.16, color, 3);
  const n = Math.max(2, Math.round((y1 - y0) / 2.5));
  for (const i of range(n)) {
    const s = i % 2 ? 1 : -1,
      h = (y1 - y0) / n;
    strip(out, 'steel', [x, y0 + h * i, z - (s * (wide - 0.3)) / 2], [x, y0 + h * (i + 1), z + (s * (wide - 0.3)) / 2], 0.24, [1, 0, 0], TAN_MID, 0.05 * s);
  }
}

/** Both trusses. */
function trusses(out, detail) {
  const step = detail ? 1 : 4;
  for (const s of [-1, 1]) {
    const z = s * TRUSS;
    for (const [n, arm] of ARMS.entries()) {
      const last = arm.length - 1;
      const at = (i) => arm[Math.min(i, last)];
      const down = (i) => [at(i)[0], foot(at(i)[0])];
      const chord = detail > 1 ? 1 : detail ? 2 : 4;
      for (let i = 0; i < last; i += chord) member(out, at(i), at(i + chord), z, [2.1, 1.7, 1.25, 1.1][detail], 1.15, TAN, detail);
      for (let i = 0; i < last; i += 2 * step) {
        const [a, b] = [at(i), down(i + 2 * step)];
        if (detail || i + 2 < last) member(out, a, b, z, [2.2, 1.3, 1, 0.95][detail], 0.95, TAN, detail);
        if (!detail) {
          continue;
        }
        // The lighter strut from the diagonal's middle back to the foot at the tower's side.
        const x = at(i + 1)[0],
          t = (x - a[0]) / (b[0] - a[0]),
          m = [x, a[1] + (b[1] - a[1]) * t];
        member(out, m, down(i), z, [0, 0.8, 0.65, 0.6][detail], 0.7, TAN_MID, detail);
        if (detail > 1) {
          // The sub vertical, and the short strut at the diagonal's middle.
          if (detail > 2) laced(out, x, down(i + 1)[1], at(i + 1)[1], z, 0.5, 0.85, TAN);
          else member(out, down(i + 1), at(i + 1), z, 0.5, 0.7, TAN, detail);
          if (detail > 2 && i && m[1] > deck(x) + 5) member(out, m, [a[0], m[1]], z, 0.4, 0.5, TAN_MID, detail);
        }
        // The main vertical at the far end of the panel.
        const [p, q] = [down(i + 2), at(i + 2)];
        if (i + 2 < last || n === 1 || n === 5 || n === 0 || n === 7 || n === 3 || n === 4)
          detail > 2 ? laced(out, p[0], p[1], q[1], z, 0.8, 1.05, TAN) : member(out, p, q, z, [0, 1.1, 0.8][detail], 0.9, TAN, detail);
      }
    }
    for (const [n, x] of FEET) member(out, ARMS[n].at(-1), [x, foot(x)], z, [2, 1.4, 1.1, 1.1][detail], 1.1, TAN, detail);
    // The middle panel over the island.
    const [l, r] = [ARMS[3].at(-1), ARMS[4].at(-1)];
    member(out, l, r, z, [2.1, 1.7, 1.25, 1.1][detail], 1.15, TAN, detail);
    member(out, l, [r[0], foot(r[0])], z, [2, 1.2, 0.85, 0.8][detail], 0.8, TAN_MID, detail);
    if (detail) member(out, r, [l[0], foot(l[0])], z, [0, 1.2, 0.85, 0.8][detail], 0.8, TAN_MID, detail);
    // The bottom chord.
    if (detail > 1) skin(out, 'steel', STATIONS.filter((_, i) => i % 3 === 0 || i === STATIONS.length - 1), foot, [-0.6, 0.6, z - 0.55, z + 0.55], detail > 2 ? 'toib' : 'oib', TAN_DARK);
  }
}

/** What joins the trusses: struts on top, arched frames over the upper road, crossed bracing. */
function sway(out, detail) {
  const seen = new Set();
  for (const arm of ARMS)
    for (const [i, [x, y]] of arm.entries()) {
      if (!i || seen.has(x)) continue;
      seen.add(x);
      const road = deck(x),
        low = Math.min(road + 7.2, y - 0.7),
        half = TRUSS - 0.35;
      const N = [1, 0, 0];
      if (detail < 2) {
        if (detail && i % 4 === 0) strip(out, 'steel', [x, y - 0.3, -TRUSS], [x, y - 0.3, TRUSS], 1.1, N, TAN_MID);
        continue;
      }
      if (detail > 2) {
        for (const h of [0.35, -1.25]) strut(out, 'steel', [x, y + h, -half], [x, y + h, half], 0.36, TAN);
        const n = 6;
        for (const k of range(n)) {
          const z = -half + (2 * half * k) / n,
            s = k % 2 ? 1 : -1;
          strip(out, 'steel', [x, y - 0.45 + s * 0.75, z], [x, y - 0.45 - s * 0.75, z + (2 * half) / n], 0.22, N, TAN_MID, 0.05 * s);
        }
      } else if (i % 2 === 0) strip(out, 'steel', [x, y - 0.45, -half], [x, y - 0.45, half], 0.9, N, TAN_MID);
      // The lateral bracing in the plane of the top chords.
      if (i % 2 === 0 && i > 1) {
        const [a, b] = arm[i - 2];
        const up = [0, 1, 0];
        strip(out, 'steel', [a, b, -half], [x, y, half], detail > 2 ? 0.34 : 0.5, up, TAN_MID, 0.06);
        strip(out, 'steel', [a, b, half], [x, y, -half], detail > 2 ? 0.34 : 0.5, up, TAN_MID, -0.06);
      }
      if (i % 2) continue;
      // The arched frame over the upper road.
      const n = detail > 2 ? 8 : 4,
        crown = Math.min(road + 5.9, low - 0.7);
      const curve = (k) => [x, crown - (crown - road - 2.6) * Math.abs((2 * k) / n - 1) ** 2.4, -half + (2 * half * k) / n];
      const deep = detail > 2 ? 0.45 : 0.55;
      const inner = range(n + 1).map(curve);
      for (const k of range(n)) sheet(out, 'steel', inner[k], inner[k + 1], inner[k + 1].map((v, j) => (j === 1 ? v + deep : v)), inner[k].map((v, j) => (j === 1 ? v + deep : v)), TAN);
      if (low < y - 2.2) strip(out, 'steel', [x, low, -half], [x, low, half], deep, N, TAN, 0.12);
      if (detail > 2)
        for (const k of range(n)) {
          const s = k % 2 ? [k, k + 1] : [k + 1, k];
          const q = curve(s[1]);
          if (low - q[1] > 0.9 && k !== 3 && k !== 4) strip(out, 'steel', curve(s[0]), [x, Math.min(low, y - 0.6), q[2]], 0.24, N, TAN_MID, k % 2 ? 0.06 : -0.06);
        }
      if (y - low > 6) {
        strip(out, 'steel', [x, low, -half], [x, y - 1.2, half], detail > 2 ? 0.45 : 0.55, N, TAN_MID, 0.2);
        strip(out, 'steel', [x, low, half], [x, y - 1.2, -half], detail > 2 ? 0.45 : 0.55, N, TAN_MID, -0.12);
      }
    }
  // The gate of each end: a solid arched frame with a plaque in a curved gable.
  if (detail < 1) return;
  for (const [n, x, dir] of [[0, -584.9, -1], [7, 523.9, 1]]) {
    const y = ARMS[n].at(-1)[1],
      road = deck(x),
      k = detail > 1 ? 8 : 4;
    const low = (i) => Math.min(y - 1.1, road + 5.5) - 2.2 * Math.abs((2 * i) / k - 1) ** 2.4;
    const F = facade([x, 0], [0, -dir]);
    for (const i of range(k)) {
      const u = (j) => -TRUSS + (2 * TRUSS * j) / k;
      sheet(out, 'steel', F.P(u(i), low(i), 0), F.P(u(i + 1), low(i + 1), 0), F.P(u(i + 1), y + 0.6, 0), F.P(u(i), y + 0.6, 0), TAN);
    }
    if (detail < 2) continue;
    fbox(out, 'steel', F, -TRUSS - 0.6, TRUSS + 0.6, y + 0.6, y + 1.1, -0.4, 0.5, TAN, { bottom: true });
    const gable = [[-4, 0], [4, 0], [3.6, 0.9], [2.5, 1.3], [2.3, 2.5], [1.2, 3.5], [0, 3.8], [-1.2, 3.5], [-2.3, 2.5], [-2.5, 1.3], [-3.6, 0.9]].map(([u, h]) => [u, y + 1.1 + h]);
    fan(out, 'steel', gable.map(([u, h]) => F.P(u, h, 0.2)), TAN);
    fan(out, 'steel', gable.map(([u, h]) => F.P(u, h, -0.2)).reverse(), TAN);
    if (detail > 2) {
      for (const i of range(gable.length)) {
        const [a, b] = [gable[i], gable[(i + 1) % gable.length]];
        if (i) quad4(out, 'steel', F.P(...a, 0.2), F.P(...a, -0.2), F.P(...b, -0.2), F.P(...b, 0.2), TAN);
      }
      flat(out, 'steel', F, -1.3, 1.3, y + 1.8, y + 4.1, 0.24, rgb('6f8577'));
    }
  }
}

/** Both roads with what carries them. */
function decks(out, detail) {
  const mid = detail > 1 ? STATIONS.filter((_, i) => i % (detail > 2 ? 2 : 4) === 0) : detail ? [-540, -454.7, -350, -275, -200, -95.5, 95.5, 200, 246, 300, 396, 480] : [-454.7, -260, -95.5, 95.5, 250, 396];
  const xs = [WEST, ...mid.filter((x) => x > WEST + 4 && x < EAST - 4), EAST];
  const far = detail < 2;
  const cap = (line, y0, y1, z, color) => {
    for (const [x, d] of [[WEST, -1], [EAST, 1]]) face(out, 'road', [[x, line(x) + y0, -z], [x, line(x) + y0, z], [x, line(x) + y1, z], [x, line(x) + y1, -z]], [d, 0, 0], color);
  };
  // Upper road; lower road: the middle between the trusses, a roadway outside each of them.
  for (const [line, z, y0] of [[deck, 8.5, far ? -1.3 : -0.35], [lowerDeck, far ? 14.5 : 14, far ? -2 : -0.4]]) {
    skin(out, 'road', xs, line, [y0, 0, -z, z], 'tb', ROAD);
    if (far) skin(out, 'steel', xs, line, [y0, detail ? 0.5 : 0, -z, z], 'io', DARK);
    cap(line, y0, 0, z, DARK);
  }
  if (far) return;
  for (const s of [-1, 1]) {
    // The edge girder of the outer roadway, and that of the upper road with its dull green rail.
    const e = (y0, y1, a, b) => [y0, y1, ...(s > 0 ? [a, b] : [-b, -a])];
    skin(out, 'steel', xs, lowerDeck, e(-0.5, 0.12, 13.95, 14.6), detail > 2 ? 'toi' : 'to', DARK);
    skin(out, 'steel', xs, lowerDeck, e(-1.75, -0.5, 14.05, 14.3), 'oi', PINK);
    skin(out, 'steel', xs, lowerDeck, e(-2, -1.75, 13.95, 14.6), 'ob', DARK);
    skin(out, 'steel', xs, deck, e(-0.15, 0.95, 8.5, 8.72), 'toi', GREEN);
    skin(out, 'steel', xs, deck, e(-1.4, -0.15, 8.35, 8.6), 'obi', DARK);
    // Rails of the outer roadway.
    for (const h of detail > 2 ? [0.62, 1.15] : [1.05]) skin(out, 'steel', xs, lowerDeck, e(h, h + (detail > 2 ? 0.14 : 0.24), 14.2, 14.38), 'toi', RAIL);
  }
  const under = STATIONS.filter((x, i) => (detail > 2 ? true : i % 2 === 0));
  if (detail > 1)
    for (const x of under) {
      // Floor beams: deep between the trusses, brackets running out to the edge girders.
      const y = lowerDeck(x) - 0.4,
        w = detail > 2 ? 0.25 : 0.4;
      const line = [[-14, -1.2], [-TRUSS, -2.5], [TRUSS, -2.5], [14, -1.2]];
      for (const [k, sgn] of [[-w, -1], [w, 1]]) {
        const ring = [[-14, 0], ...line, [14, 0]].map(([z, h]) => [x + k, y + h, z]);
        face(out, 'steel', ring, [sgn, 0, 0], DARKER);
      }
      for (const i of range(3)) face(out, 'steel', [[x - w, y + line[i][1], line[i][0]], [x + w, y + line[i][1], line[i][0]], [x + w, y + line[i + 1][1], line[i + 1][0]], [x - w, y + line[i + 1][1], line[i + 1][0]]], DOWN, DARK);
      const Y = deck(x) - 0.35;
      for (const k of [-w, w]) face(out, 'steel', [[x + k, Y, -8.4], [x + k, Y, 8.4], [x + k, Y - 1.1, 8.4], [x + k, Y - 1.1, -8.4]], [k, 0, 0], DARKER);
      face(out, 'steel', [[x - w, Y - 1.1, -8.4], [x + w, Y - 1.1, -8.4], [x + w, Y - 1.1, 8.4], [x - w, Y - 1.1, 8.4]], DOWN, DARK);
    }
  if (detail < 3) return;
  for (const z of [-4.5, 0, 4.5]) skin(out, 'steel', xs, lowerDeck, [-1.1, -0.4, z - 0.2, z + 0.2], 'oib', DARK);
  // Walks' paving on the outer roadways, parapets by the trusses, lane lines.
  for (const s of [-1, 1]) {
    const e = (y0, y1, a, b) => [y0, y1, ...(s > 0 ? [a, b] : [-b, -a])];
    skin(out, 'road', xs, lowerDeck, e(0, 0.05, 10.2, 13.9), 't', WALK);
    skin(out, 'road', xs, lowerDeck, e(0, 0.8, 8.15, 8.45), 'toi', BARRIER);
    skin(out, 'road', xs, deck, e(0, 0.8, 8.05, 8.4), 'toi', BARRIER);
  }
  skin(out, 'road', xs, deck, [0, 0.8, -0.2, 0.2], 'toi', BARRIER);
  for (let x = WEST + 8; x < EAST - 8; x += 13)
    for (const [f, z] of [[deck, -4.1], [deck, 4.1], [lowerDeck, -2.7], [lowerDeck, 2.7]])
      face(out, 'road', [[x, f(x) + 0.04, z - 0.09], [x, f(x) + 0.04, z + 0.09], [x + 4, f(x + 4) + 0.04, z + 0.09], [x + 4, f(x + 4) + 0.04, z - 0.09]], UP, LINE);
  // Rail posts and the stiffeners below them.
  for (let i = 0; i + 1 < STATIONS.length; i++)
    for (const t of [0, 0.5]) {
      const x = STATIONS[i] + (STATIONS[i + 1] - STATIONS[i]) * t,
        y = lowerDeck(x);
      for (const s of [-1, 1]) {
        strut(out, 'steel', [x, y + 0.1, s * 14.3], [x, y + 1.3, s * 14.3], 0.16, RAIL);
        face(out, 'steel', [[x - 0.14, y - 1.75, s * 14.36], [x + 0.14, y - 1.75, s * 14.36], [x + 0.14, y - 0.5, s * 14.36], [x - 0.14, y - 0.5, s * 14.36]], [0, 0, s], DARK);
      }
    }
}

/** A tower: two leaning ribbed legs, crossed bracing, lattice girders, the platform and its finials. */
function towerAt(out, x, detail) {
  const L = lowerDeck(x),
    top = L + 57.6;
  // z of a leg's axis: outside the lower roadway at the pier, over the truss at the platform.
  const lean = (y) => 15.75 - ((15.75 - 9.3) * (y - (L - 2))) / 57.8;
  for (const s of [-1, 1]) {
    const ring = (y, hx, hz) => rect(x - hx, s * lean(y) - hz, x + hx, s * lean(y) + hz).map(([a, b]) => [a, y, b]);
    loft(out, 'steel', [ring(L - 2.2, 2.1, 1.25), ring(top - 0.6, 1.7, 1.1)], DARK, { cap: false });
    if (detail > 1) {
      // Ribs on the outer face, and paler plates on the faces along the bridge.
      for (const k of detail > 2 ? [-1.2, 0, 1.2] : [0]) {
        const w = detail > 2 ? 0.26 : 0.7;
        const p = (y, u) => [x + k * (y > L + 20 ? 0.85 : 1) + u, y, s * (lean(y) + (y < L + 20 ? 1.25 : 1.1) + 0.12)];
        face(out, 'steel', [p(L - 0.5, -w), p(L - 0.5, w), p(top - 6, w), p(top - 6, -w)], [0, 0, s], DARK_LIGHT);
      }
      for (const d of [-1, 1]) {
        const p = (y, u) => [x + d * (2.1 - (0.4 * (y - L + 2.2)) / 59.2 + 0.05), y, s * lean(y) + u];
        face(out, 'steel', [p(L + 2, -0.55), p(L + 2, 0.55), p(top - 8, 0.5), p(top - 8, -0.5)], [d, 0, 0], DARK_LIGHT);
      }
      // The corbelled head under the platform.
      loft(out, 'steel', [ring(top - 6.2, 1.9, 1.3), ring(top - 5.2, 2.3, 1.7), ring(top - 0.6, 2.3, 1.7)], DARKER, { cap: false });
    }
  }
  const road = deck(x);
  // One bracing plane at the farther levels, one on each side of the legs up close.
  const planes = detail > 2 ? [-1.15, 1.15] : [0];
  const N = [1, 0, 0];
  const zAt = (y) => lean(y) - 0.9;
  const [g0, g1] = [road + 8.3, road + 12]; // the girder over the upper road
  const [t0, t1] = [top - 9.6, top - 4.6]; // the deep girder at the top
  if (detail) {
    for (const p of planes) {
      const w = [0, 1.1, 0.9, 0.7][detail];
      for (const s of [-1, 1]) {
        strip(out, 'steel', [x + p, g1 + 0.6, -s * zAt(g1)], [x + p, t0 - 4.5, s * zAt(t0)], w, N, DARK, 0.06 * s);
        if (detail > 1) strip(out, 'steel', [x + p, road + 2.5, s * zAt(road + 2.5)], [x + p, g0, s * 5.6], w * 0.8, N, DARK, 0.12);
      }
      if (detail < 2) {
        for (const [a, b] of [[g0, g1], [t0, t1]]) strip(out, 'steel', [x, (a + b) / 2, -zAt(a)], [x, (a + b) / 2, zAt(a)], b - a - 0.8, N, DARKER);
        continue;
      }
      for (const [a, b] of [[g0, g1], [t0, t1]]) {
        const z = zAt((a + b) / 2);
        for (const h of [a, b]) strip(out, 'steel', [x + p, h, -z], [x + p, h, z], 0.7, N, DARK, 0.18);
        const n = detail > 2 ? (b - a > 4 ? 9 : 8) : 5;
        for (const k of range(n))
          for (const f of [0, 1]) {
            const u = -z + (2 * z * k) / n,
              v = -z + (2 * z * (k + 1)) / n;
            strip(out, 'steel', [x + p, f ? b : a, u], [x + p, f ? a : b, v], detail > 2 ? 0.3 : 0.45, N, DARK_LIGHT, (k + f) % 2 ? 0.06 : -0.06);
          }
      }
      // The arch under the top girder.
      const n = detail > 2 ? 8 : 4,
        z = zAt(t0 - 3);
      const q = (k, h) => [x + p, t0 - 0.9 - 5.2 * Math.abs((2 * k) / n - 1) ** 2.2 + h, -z + (2 * z * k) / n];
      for (const k of range(n)) sheet(out, 'steel', q(k, 0), q(k + 1, 0), q(k + 1, 0.8), q(k, 0.8), DARK);
    }
    if (detail > 1) abox(out, 'steel', [x - 2.2, g1 + 0.35, -zAt(g1) - 0.4], [x + 2.2, g1 + 0.75, zAt(g1) + 0.4], DARKER);
  }
  // The platform.
  abox(out, 'steel', [x - 2.7, top - 0.6, -13], [x + 2.7, top, 13], DARKER);
  if (detail > 1) {
    const post = detail > 2 ? 0.12 : 0.2;
    const edge = rect(x - 2.6, -12.9, x + 2.6, 12.9);
    for (const i of range(4)) {
      const [a, b] = [edge[i], edge[(i + 1) % 4]];
      for (const h of detail > 2 ? [0.6, 1.15] : [1.05]) strut(out, 'steel', [a[0], top + h, a[1]], [b[0], top + h, b[1]], post * 1.3, DARK);
      const n = detail > 2 ? (i % 2 ? 2 : 10) : 0;
      for (const k of range(n)) {
        const p = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
        strut(out, 'steel', [p[0], top - 0.1, p[1]], [p[0], top + 1.2, p[1]], post, DARK);
      }
    }
    if (detail > 2)
      for (const z of [-6, -2, 2, 6]) for (const p of planes) strip(out, 'steel', [x + p, t1, z], [x + p, top - 0.6, z + Math.sign(z) * 1.6], 0.4, N, DARK);
  }
  // Finials: an open stem, a corbelled crown, a small lantern.
  for (const s of [-1, 1]) {
    const z = s * 9.2,
      F = (y) => top + y;
    if (detail < 2) {
      const n = detail ? 4 : 3;
      spun(out, 'steel', [x, z], detail ? [[1.3, F(0)], [0.8, F(4.2)], [1.7, F(5.6)], [1.5, F(7.4)], [0.35, F(8)], [0.3, F(10.3)]] : [[1.5, F(0)], [0.5, F(10)]], n, DARKER);
      continue;
    }
    if (detail < 3) {
      spun(out, 'steel', [x, z], [[1.45, F(0)], [0.95, F(4)], [1.95, F(5.2)], [1.4, F(5.7)], [1.8, F(7.6)], [0.7, F(8)], [0.45, F(9.3)], [0.6, F(9.7)], [0.08, F(10.9)]], 6, DARKER);
      continue;
    }
    const four = (r0, y0, r1, y1, w) => {
      for (const i of [-1, 1]) for (const k of [-1, 1]) strut(out, 'steel', [x + i * r0, F(y0), z + k * r0], [x + i * r1, F(y1), z + k * r1], w, DARKER);
    };
    four(1.15, 0, 0.75, 4, 0.4);
    abox(out, 'steel', [x - 1.15, F(1.9), z - 1.15], [x + 1.15, F(2.15), z + 1.15], DARK);
    for (const i of [-1, 1])
      for (const [a, b, y] of [[1, 0.95, 0.1], [0.92, 0.8, 2.15]]) {
        strip(out, 'steel', [x + i * a, F(y), z - a], [x + i * b, F(y + 1.7), z + b], 0.2, N, DARK);
        strip(out, 'steel', [x - a, F(y), z + i * a], [x + b, F(y + 1.7), z + i * b], 0.2, [0, 0, 1], DARK);
      }
    spun(out, 'steel', [x, z], [[0.8, F(3.9)], [1.05, F(4.3)], [1.9, F(5.1)], [1.95, F(5.5)], [1.35, F(5.7)], [1.4, F(7)], [1.8, F(7.6)], [1.7, F(7.9)], [0.7, F(8)]], 8, DARKER);
    four(0.55, 7.9, 0.4, 9.4, 0.24);
    spun(out, 'steel', [x, z], [[0.45, F(9.3)], [0.65, F(9.5)], [0.6, F(9.75)], [0.35, F(10)], [0.35, F(10.5)], [0.08, F(10.9)]], 6, DARK);
  }
}

/** A granite pier: two battered pylons, a wall with a round arch between them, cornice and attic. */
function pier(out, x, y0, top, half, detail, attic) {
  const cornice = top - (attic ? 4.4 : 0.9),
    inner = half + 1.2,
    crown = Math.min(cornice - 2.2, y0 + (top - y0) * 0.78),
    spring = crown - half;
  const batter = (y) => 1 - (y - y0) / (cornice - y0);
  if (detail < 2) {
    // From afar: two legs under one block.
    for (const s of [-1, 1]) {
      const leg = (y, hx, z) => (s > 0 ? rect(x - hx, half, x + hx, z) : rect(x - hx, -z, x + hx, -half)).map(([u, v]) => [u, y, v]);
      loft(out, 'granite', [leg(y0, 5.3, 20.7), leg(top, 4.2, 18.6)], GRANITE, { cap: false });
      face(out, 'granite', leg(top, 4.2, 18.6), UP, GRANITE);
    }
    abox(out, 'granite', [x - 3.7, crown - half * 0.35, -half - 0.6], [x + 3.7, cornice, half + 0.6], GRANITE);
    if (detail) abox(out, 'granite', [x - 5, cornice, -19.4], [x + 5, cornice + 0.9, 19.4], GRANITE_LIGHT);
    return;
  }
  for (const s of [-1, 1]) {
    const ring = (y, g = 0) => {
      const hx = 4.35 + 0.95 * batter(y) + g,
        a = inner - g,
        b = 18.5 + 2.2 * batter(y) + g;
      return (s > 0 ? rect(x - hx, a, x + hx, b) : rect(x - hx, -b, x + hx, -a)).map(([u, v]) => [u, y, v]);
    };
    loft(out, 'granite', [ring(y0), ring(cornice)], GRANITE, { cap: false });
    if (detail > 1) {
      // Plinth, a string under the cornice, and courses up close.
      const foot = Math.min(cornice - 12, y0 + (top - y0) * 0.24);
      loft(out, 'granite', [ring(y0, 0.55), ring(foot, 0.5), ring(foot + 0.7, 0.05)], GRANITE_DARK, { cap: false });
      if (detail > 2) for (let y = foot + 4; y < cornice - 3; y += 3.6) loft(out, 'granite', [ring(y, 0.07), ring(y + 0.45, 0.07)], COURSE, { cap: false });
      loft(out, 'granite', [ring(cornice - 1.6, 0.25), ring(cornice - 0.8, 0.25)], GRANITE_LIGHT, { cap: true });
    }
    // The attic block under the tower's leg.
    if (attic) {
      abox(out, 'granite', [x - 3.6, cornice + 0.9, s > 0 ? 12.9 : -18.6], [x + 3.6, top, s > 0 ? 18.6 : -12.9], GRANITE, { bottom: false });
      if (detail > 1) abox(out, 'granite', [x - 4, top - 0.6, s > 0 ? 12.5 : -19], [x + 4, top - 0.1, s > 0 ? 19 : -12.5], GRANITE_LIGHT);
      if (detail > 1) abox(out, 'granite', [x - 2.6, cornice + 0.9, s * TRUSS - 1.8], [x + 2.6, top + 0.4, s * TRUSS + 1.8], GRANITE_DARK, { bottom: false });
    }
  }
  const steps = pick(detail, 2, 3, 5, 8);
  const hole = arch(0, half, y0, spring, half, steps);
  const fronts = [facade([x + 3.7, 0], [0, -1]), facade([x - 3.7, 0], [0, 1])];
  for (const F of fronts) {
    pierced(out, 'granite', F, -inner - 0.4, inner + 0.4, y0, cornice, hole, 0, GRANITE);
    if (detail > 1) {
      // The arch's ring.
      const wide = arch(0, half + 1.05, y0, spring, half + 1.05, steps);
      for (let i = 1; i + 2 < hole.length; i++) quad4(out, 'granite', F.P(...hole[i], 0.18), F.P(...hole[i + 1], 0.18), F.P(...wide[i + 1], 0.18), F.P(...wide[i], 0.18), GRANITE_LIGHT);
      if (detail > 2) reveal(out, 'granite', F, wide.slice(1, -1), wide.slice(1, -1), 0.18, 0, GRANITE_DARK);
    }
  }
  reveal(out, 'granite', fronts[0], hole, hole, detail > 1 ? 0.18 : 0, detail > 1 ? -7.58 : -7.4, GRANITE_DARK);
  abox(out, 'granite', [x - 5, cornice, -19.4], [x + 5, cornice + 0.9, 19.4], GRANITE_LIGHT);
}

/** A domed granite pavilion of an anchor pier. */
function pavilion(out, x, z, y, detail) {
  const hx = 4,
    hz = 3.6;
  const wall = y + 8.6;
  abox(out, 'granite', [x - hx, y - 3, z - hz], [x + hx, wall, z + hz], GRANITE, { bottom: false });
  if (detail > 1) {
    abox(out, 'granite', [x - hx - 0.3, y - 3, z - hz - 0.3], [x + hx + 0.3, y + 1.2, z + hz + 0.3], GRANITE_DARK);
    abox(out, 'granite', [x - hx - 0.5, wall - 0.5, z - hz - 0.5], [x + hx + 0.5, wall + 0.4, z + hz + 0.5], GRANITE_LIGHT);
    for (const F of sides(x, z, hx, hz)) {
      const n = pick(detail, 2, 2, 3, 5);
      pane(out, 'granite', F, arch(0, 1.7, y + 1.2, y + 4.4, 1.7, n), 0.05, SHADE);
      const [a, b] = [arch(0, 1.7, y + 1.2, y + 4.4, 1.7, n), arch(0, 2.6, y + 1.2, y + 4.4, 2.6, n)];
      for (let i = 0; i + 1 < a.length; i++) quad4(out, 'granite', F.P(...a[i], 0.22), F.P(...a[i + 1], 0.22), F.P(...b[i + 1], 0.22), F.P(...b[i], 0.22), GRANITE_LIGHT);
      if (detail > 2) {
        reveal(out, 'granite', F, b, b, 0.22, 0, GRANITE_DARK);
        reveal(out, 'granite', F, a.slice().reverse(), a.slice().reverse(), 0.22, 0.05, GRANITE_DARK);
      }
    }
  }
  const n = pick(detail, 4, 6, 8, 14);
  spun(out, 'granite', [x, z], detail > 1 ? detail < 3 ? [[3.6, wall + 0.3], [3.6, wall + 2.6], [2.7, wall + 4.4], [0.75, wall + 5.9], [0.1, wall + 7]] : [[3.6, wall + 0.3], [3.5, wall + 2.1], [3.75, wall + 2.2], [3.7, wall + 2.6], [3.2, wall + 3], [2.7, wall + 4.4], [1.8, wall + 5.4], [0.75, wall + 5.9], [0.7, wall + 6.6], [0.1, wall + 7]] : detail ? [[3.7, wall], [3.6, wall + 2.6], [2.6, wall + 4.6], [0.2, wall + 6.4]] : [[4.4, wall], [0.6, wall + 6.4]], n, GRANITE_LIGHT);
}

/** The heights the piers stand on, a few meters into the ground or the river. */
const BASE = [6, -5, -4, -4, -4, -2];

function build(out, detail) {
  trusses(out, detail);
  sway(out, detail);
  decks(out, detail);
  for (const [i, x] of PIERS.entries()) {
    const end = i === 0 || i === 5;
    pier(out, x, BASE[i], lowerDeck(x) - (end ? 2.9 : 2), i === 0 ? 6 : 7.6, detail, !end);
    if (!end) towerAt(out, x, detail);
  }
  for (const [x, z] of [[PIERS[0], -15.9], [PIERS[0], 18.4], [PIERS[5], -17.2], [PIERS[5], 16.6]]) pavilion(out, x, z, lowerDeck(x) - 0.3, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['steel', 'granite', 'road'] });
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
