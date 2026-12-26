/**
 * Smoky Cape Lighthouse, New South Wales: James Barnet's light station of 1891 in white rendered concrete. An
 * octagonal tower with a bracketed granite gallery and a first-order lantern, its single-storey annexe and screen wall,
 * and below it on two terraces the head keeper's cottage and the assistant keepers' double cottage, with the former
 * stables at the foot of the hill.
 *
 * Frame (footprint.json): origin on the tower's axis, Y = 0 the tower's ground, +Z towards the north-west, the way both
 * cottages face. Each building is drawn in a frame of its own (front +z, own ground y = 0) and set down by `POSE`: the
 * plan sizes and heights are those of the architect's scaled drawings of 1888, the positions the mapped outlines, and
 * the heights of the terraces come from three photographs from the car park fitted together.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, TAU, UP, block, face, lid, mix, pick, range, rod, stud, turn } from './parts.mjs';
import { BLUE, FOOT, GLASS, SHADE, WHITE, assistants, facing, headKeeper, hip, stables, walled } from './quarters.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.6 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  base: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.9 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const GRANITE = rgb('b9ad96'),
  RAIL = rgb('2c342f'),
  PALE = rgb('dfe0de'),
  RED = rgb('b03a34'),
  MAST = rgb('565c60');

/** Where each building stands: x, y, z of its own origin and its turn about the vertical, radians. */
const POSE = {
  light: [0, 0, 0, 0.445],
  head: [-4.2, -11.3, 70.5, 0],
  assistants: [-3.6, -14.3, 103.4, 0],
  stables: [-25.5, -21.5, 146.4, -0.28],
};
/** Sets what is drawn in a building's own frame down in the model's. */
function placed(out, [x, y, z, a]) {
  const c = Math.cos(a),
    s = Math.sin(a),
    turned = ([u, v]) => [u * c - v * s, u * s + v * c],
    at = ([u, h, v]) => { const [p, q] = turned([u, v]); return [x + p, y + h, z + q]; },
    way = ([u, h, v]) => { const [p, q] = turned([u, v]); return [p, h, q]; },
    flatAt = (p) => { const [u, v] = turned(p); return [x + u, z + v]; };
  return {
    addQuad: (slot, ref, points, n, ...rest) => out.addQuad(slot, ref, points.map(at), way(n), ...rest),
    addTriangle: (slot, ref, points, n, ...rest) => out.addTriangle(slot, ref, points.map(at), way(n), ...rest),
    addConvexPolygon: (slot, ref, points, n, ...rest) => out.addConvexPolygon(slot, ref, points.map(at), way(n), ...rest),
    addCap: (slot, ref, ring, holes, height, n, ...rest) => out.addCap(slot, ref, ring.map(flatAt), holes.map((h) => h.map(flatAt)), (...p) => y + height(...p), way(n), ...rest),
  };
}

const AXIS = [0, 0],
  HALF = TAU / 16,
  /** A point at angle t from the front (+z) towards the right (+x). */
  polar = (t, r, y) => [r * Math.sin(t), y, r * Math.cos(t)];
/** The tower's faces lean in: [height, half width] of the octagon. */
const SHAFT = [[FOOT, 2.87], [0, 2.87], [1.96, 2.745], [2.18, 2.58], [7.61, 2.355]];

/** One side of the leaning octagon between two heights: u = -1 and 1 are its corners. */
function leaning(k, [y0, a0], [y1, a1]) {
  const t = (k * TAU) / 8,
    n = [Math.sin(t), Math.cos(t)],
    e = [Math.cos(t), -Math.sin(t)],
    T = Math.tan(HALF);
  const P = (u, y, d = 0) => {
    const a = mix(a0, a1, (y - y0) / (y1 - y0)),
      w = u * a * T;
    return [n[0] * (a + d) + e[0] * w, y, n[1] * (a + d) + e[1] * w];
  };
  return { P, along: e, normal: n, origin: [0, 0] };
}

/** The octagonal shaft with its slit windows, the broaches under the sixteen-sided band, and the band. */
function shaft(out, d) {
  turn(out, 'wall', AXIS, SHAFT.slice(0, 4).filter((_, i) => d > 0 || i !== 1).map(([y, a]) => [y, a / Math.cos(HALF)]), 8, WHITE, { rotation: HALF, capTop: false });
  if (d > 0) turn(out, 'base', AXIS, [[-0.4, 2.95 / Math.cos(HALF)], [0.24, 2.94 / Math.cos(HALF)], [0.26, 2.86 / Math.cos(HALF)]], 8, BLUE, { rotation: HALF, capTop: false });
  // Upper slits on the four sides and the south-eastern slope, lower ones on the three free sides.
  const slits = { 0: [6.44], 1: [], 2: [2.2, 6.44], 3: [6.44], 4: [2.2, 6.44], 5: [], 6: [2.2, 6.44], 7: [] };
  for (const k of range(8)) {
    const F = leaning(k, SHAFT[3], SHAFT[4]),
      holes = (d > 0 ? slits[k] : []).map((low) => ({ u: 0, half: 0.165, low, top: low + 0.62, bars: [0, 1], deep: 0.32, sill: 0 }));
    walled(out, d, F, -1, 1, 2.18, 7.61, holes, WHITE);
  }
  const [y, Y, r] = [7.61, 7.92, 2.58];
  if (d === 0) return turn(out, 'wall', AXIS, [[7.4, 2.36 / Math.cos(HALF)], [y, 2.62], [Y, 2.62]], 8, WHITE, { rotation: HALF });
  turn(out, 'wall', AXIS, d > 1 ? [[y, r], [Y - 0.06, r], [Y, r - 0.06], [Y + 0.05, 2.2]] : [[y, r], [Y, r]], 16, WHITE, { capTop: d < 2 });
  // Each side's broaches: from the corners down to the middle of the face.
  for (const k of range(8)) {
    const F = leaning(k, SHAFT[3], SHAFT[4]),
      t = (k * TAU) / 8,
      foot = F.P(0, 7.29, 0),
      mid = polar(t, r, y);
    for (const s of SIDES) {
      const corner = F.P(s, y, 0),
        ring = polar(t + s * HALF, r, y);
      face(out, 'wall', [corner, foot, mid], [mid[0], -r * 0.6, mid[2]], SHADE);
      face(out, 'wall', [corner, mid, ring], DOWN, SHADE);
    }
  }
}

/** The drum with its sixteen curved brackets and the round granite gallery they carry. */
function gallery(out, d) {
  const n = pick(d, 12, 16, 32, 48),
    low = 7.92,
    under = 9.69,
    top = 10.03;
  if (d === 0) turn(out, 'wall', AXIS, [[low, 2.42], [8.85, 2.68], [under, 3.4]], 12, WHITE, { capTop: false });
  else {
    turn(out, 'wall', AXIS, d === 1 ? [[low, 2.2], [under, 2.2]] : [[low, 2.2], [9.08, 2.2], [9.1, 2.27], [9.18, 2.27], [9.22, 2.2], [9.4, 2.24], [under, 2.42]], 16, WHITE, { capTop: false });
    // The bracket's outer line: a hollow curve under a square block.
    const line = pick(d, null, [[2.43, low], [2.62, 8.75], [3.2, 9.35], [3.2, under]], [[2.43, low], [2.47, 8.35], [2.7, 8.9], [3.06, 9.27], [3.2, 9.33], [3.2, under]], [[2.43, low], [2.45, 8.25], [2.53, 8.6], [2.68, 8.9], [2.88, 9.13], [3.06, 9.27], [3.09, 9.33], [3.2, 9.36], [3.2, under]]),
      w = 0.155;
    for (const i of range(16)) {
      const t = (i * TAU) / 16,
        c = Math.cos(t),
        s = Math.sin(t),
        P = (u, y, r) => [r * s + u * c, y, r * c - u * s];
      for (let j = 0; j + 1 < line.length; j++) {
        const [r, y] = line[j],
          [R, Y] = line[j + 1];
        quad4(out, 'wall', P(-w, y, r), P(w, y, r), P(w, Y, R), P(-w, Y, R), WHITE);
        for (const k of SIDES) face(out, 'wall', [P(k * w, y, 2.12), P(k * w, y, r), P(k * w, Y, R), P(k * w, Y, 2.12)].filter((p, q, all) => q === 0 || Math.hypot(...p.map((v, m) => v - all[q - 1][m])) > 1e-4), [k * c, 0, -k * s], WHITE);
      }
    }
  }
  turn(out, 'trim', AXIS, d > 1 ? [[under, 3.38], [under + 0.04, 3.42], [top, 3.42]] : [[under, 3.4], [top, 3.4]], n, GRANITE, { capTop: false });
  for (const i of range(n)) {
    const [a, b] = [(i * TAU) / n, ((i + 1) * TAU) / n].map((t) => t + Math.PI / 2);
    quad4(out, 'trim', polar(a, 3.42, top), polar(b, 3.42, top), polar(b, 1.9, top), polar(a, 1.9, top), GRANITE);
    if (d > 0) face(out, 'wall', [polar(a, 3.4, under), polar(b, 3.4, under), polar(b, 2, under), polar(a, 2, under)], DOWN, SHADE);
  }
  railing(out, d);
}
/** A hoop of thin bars. */
function hoop(out, r, y, w, n, color) {
  for (const i of range(n)) rod(out, 'trim', polar((i * TAU) / n, r, y), polar(((i + 1) * TAU) / n, r, y), w, w, color);
}
/** The gunmetal railing: it leans out, and a honeycomb runs round its middle. */
function railing(out, d) {
  const [low, high] = [10.09, 11.08],
    r = (y) => mix(3.36, 3.64, (y - low) / (high - low)),
    at = (t, y) => polar(t, r(y), y);
  if (d === 0) {
    const n = 12,
      sheet = (a, b, y, Y) => quad4(out, 'trim', at(a, y), at(b, y), at(b, Y), at(a, Y), RAIL);
    for (const i of range(n)) {
      const [a, b] = [(i * TAU) / n, ((i + 1) * TAU) / n];
      sheet(a, b, high - 0.1, high);
      if (i % 3) sheet(a - 0.014, a + 0.014, low - 0.06, high - 0.1);
    }
    return;
  }
  const n = pick(d, 0, 16, 32, 48);
  hoop(out, r(high), high, pick(d, 0, 0.035, 0.028, 0.028), n, RAIL);
  hoop(out, r(low), low, 0.02, n, RAIL);
  const bars = pick(d, 0, 32, 64, 96),
    w = pick(d, 0, 0.02, 0.012, 0.011);
  if (d < 3) {
    for (const i of range(bars)) rod(out, 'trim', at((i * TAU) / bars, low), at((i * TAU) / bars, high), w, w, RAIL);
    if (d === 2) for (const y of [0.4, 0.62]) hoop(out, r(mix(low, high, y)), mix(low, high, y), 0.012, 32, RAIL);
    return;
  }
  const y = (k) => mix(low, high, k),
    bar = (a, p, b, q) => rod(out, 'trim', at(a, y(p)), at(b, y(q)), w, w, RAIL);
  for (const i of range(bars)) {
    const t = (i * TAU) / bars,
      h = Math.PI / bars;
    bar(t, 0, t, 0.31);
    bar(t, 0.71, t, 1);
    for (const s of SIDES) {
      bar(t, 0.31, t + s * h, 0.45);
      bar(t + s * h, 0.57, t, 0.71);
    }
    bar(t + h, 0.45, t + h, 0.57);
  }
  for (const i of range(12)) {
    const [x, , z] = at((i * TAU) / 12, low);
    turn(out, 'trim', [x, z], [[10.02, 0.05], [low, 0.04]], 6, RAIL);
  }
}

/** The lantern: drum, outer walkway, sixteen leaning panes with three of them blanked, dome, vent and weather vane. */
function lantern(out, d) {
  const n = pick(d, 12, 16, 32, 48),
    r = 1.95,
    [sill, head] = [12.23, 15.15];
  turn(out, 'trim', AXIS, [[10.0, d > 1 ? 1.99 : r], [sill, r]], d ? n : 8, WHITE, { capTop: false });
  // Walkway round the glass.
  if (d === 0) turn(out, 'trim', AXIS, [[11.95, 1.9], [12.12, 2.5], [12.13, 1.9]], 8, PALE, { capTop: false });
  else turn(out, 'trim', AXIS, [[12.02, 2.44], [12.12, 2.46]], n, PALE, { capTop: false });
  for (const i of range(d && n)) {
    const [a, b] = [(i * TAU) / n, ((i + 1) * TAU) / n];
    face(out, 'trim', [polar(a, 2.46, 12.12), polar(b, 2.46, 12.12), polar(b, 1.9, 12.12), polar(a, 1.9, 12.12)], UP, PALE);
    face(out, 'trim', [polar(a, 2.44, 12.02), polar(b, 2.44, 12.02), polar(b, 1.9, 12.02), polar(a, 1.9, 12.02)], DOWN, SHADE);
  }
  if (d > 1)
    for (const i of range(16)) {
      const t = ((i + 0.5) * TAU) / 16;
      face(out, 'trim', [polar(t, 1.95, 11.78), polar(t, 2.4, 12.03), polar(t, 1.95, 12.03)], [Math.cos(t), 0, -Math.sin(t)], WHITE);
    }
  if (d > 0) {
    const m = pick(d, 0, 12, 32, 32);
    hoop(out, 2.42, 13.06, pick(d, 0, 0.022, 0.018, 0.018), m, WHITE);
    const posts = pick(d, 0, 6, 12, 12);
    for (const i of range(posts)) rod(out, 'trim', polar((i * TAU) / posts, 2.42, 12.1), polar((i * TAU) / posts, 2.42, 13.06), 0.02, 0.02, WHITE);
  }
  // Panes: wide at the head and wide at the foot by turns.
  const step = TAU / 16,
    start = (-15 * TAU) / 360,
    edge = (j, y) => start + (j - 0.5) * step + (j % 2 === 0 ? -1 : 1) * mix(-0.056, 0.056, (y - sill) / (head - sill)),
    blank = new Set([0, 3, 13]);
  for (const j of range(16)) {
    const p = (k, y, q = r) => polar(edge(j + k, y), q, y),
      quad = (slot, q, color, y = sill, Y = head) => quad4(out, slot, p(0, y, q), p(1, y, q), p(1, Y, q), p(0, Y, q), color);
    if (blank.has(j)) quad('trim', r, WHITE);
    else if (d === 0) quad('glass', r, GLASS);
    else {
      quad('glass', r - 0.05, GLASS);
      if (d > 1) for (const y of [mix(sill, head, 0.31), mix(sill, head, 0.65)]) rod(out, 'trim', p(0, y), p(1, y), 0.025, 0.025, WHITE);
    }
    if (d > 0) rod(out, 'trim', p(0, sill), p(0, head), pick(d, 0, 0.045, 0.032, 0.032), pick(d, 0, 0.045, 0.032, 0.032), WHITE);
  }
  if (d > 0) {
    turn(out, 'trim', AXIS, [[sill - 0.02, 2.0], [sill + 0.05, 2.0], [sill + 0.06, 1.85]], n, WHITE, { capTop: false });
    turn(out, 'trim', AXIS, [[head - 0.12, 1.85], [head - 0.1, 1.99], [head, 2.0]], 16, WHITE, { capTop: false, rotation: HALF });
  }
  if (d > 0) turn(out, 'trim', AXIS, [[head - 0.02, 1.96], [head, 2.16], [head + 0.1, 2.18], [head + 0.14, 1.98]], 16, PALE, { capTop: false, rotation: HALF });
  const dome = pick(d, [[head, 1.95], [15.24, 2.15], [15.95, 1.78], [16.62, 0.92]], [[15.26, 1.98], [15.7, 1.92], [16.2, 1.58], [16.62, 0.92]], [[15.26, 1.98], [15.6, 1.94], [15.9, 1.81], [16.2, 1.58], [16.45, 1.26], [16.62, 0.92]], [[15.26, 1.98], [15.5, 1.96], [15.75, 1.89], [16.0, 1.75], [16.22, 1.56], [16.42, 1.31], [16.55, 1.08], [16.62, 0.92]]);
  turn(out, 'trim', AXIS, dome, n, WHITE, { capTop: false });
  turn(out, 'trim', AXIS, d < 2 ? [[16.5, 0.9], [17.4, 0.9]] : [[16.5, 0.98], [16.68, 0.96], [16.7, 0.9], [17.27, 0.9], [17.29, 0.96], [17.36, 0.96], [17.4, 0.88]], pick(d, 8, 12, 24, 32), WHITE);
  if (d < 1) return;
  // Weather vane: arms, the red arrow and its tail; the thin mast at the dome's side.
  const y = 18.02,
    w = pick(d, 0, 0.035, 0.022, 0.02);
  rod(out, 'trim', [0, 17.35, 0], [0, 18.42, 0], w * 1.3, w, WHITE);
  for (const a of [0.5, 0.5 + Math.PI / 2]) rod(out, 'trim', polar(a, -0.5, y - 0.16), polar(a, 0.5, y - 0.16), w, w, WHITE);
  const vane = facing(1.15);
  rod(out, 'trim', vane.P(-0.6, y + 0.08), vane.P(0.72, y + 0.08), w, w, WHITE);
  for (const k of SIDES) {
    face(out, 'trim', [vane.P(-0.74, y - 0.05, k * 0.01), vane.P(-0.3, y - 0.05, k * 0.01), vane.P(-0.3, y + 0.21, k * 0.01), vane.P(-0.74, y + 0.21, k * 0.01)], [vane.normal[0] * k, 0, vane.normal[1] * k], RED);
    face(out, 'trim', [vane.P(0.62, y - 0.04, k * 0.01), vane.P(0.86, y + 0.08, k * 0.01), vane.P(0.62, y + 0.2, k * 0.01)], [vane.normal[0] * k, 0, vane.normal[1] * k], RED);
  }
  if (d > 1) rod(out, 'trim', [-1.42, 16.15, 0.2], [-1.36, 19.1, 0.2], 0.022, 0.012, MAST);
}

/** The entrance annexe: store, oil store and passage under a pyramid roof. */
function annexe(out, d) {
  const [x0, x1, z0, z1] = [-1, 6.05, 0.54, 7.65],
    top = 3.65,
    pane = (u, half = 0.31) => ({ u, half, low: 1.68, top: 3.1, bars: [1, 3], deep: 0.16, sill: 0.14 });
  walled(out, d, facing(0, [0, z1]), x0, x1, FOOT, top, [0.14, 2.45, 4.8].map((u) => pane(u)), WHITE);
  walled(out, d, facing(Math.PI / 2, [x1, 0]), -z1, -z0, FOOT, top, [pane(-2.36, 0.36)], WHITE);
  walled(out, d, facing(Math.PI, [0, z0]), -x1, -1.6, FOOT, top, [pane(-4.28, 0.36)], WHITE);
  walled(out, d, facing(-Math.PI / 2, [x0, 0]), 1.6, z1, FOOT, top, [pane(5.95), { u: 3.68, half: 0.5, low: 0.12, top: 3.05, kind: 'door', deep: 0.2 }], WHITE);
  hip(out, d, [x0, z0, x1, z1], { over: 0.5, eave: 3.87, ridge: 6.52, run: 0 });
  if (d > 0) {
    // Blue footing.
    for (const [F, a, b] of [[facing(0, [0, z1]), x0, x1], [facing(Math.PI / 2, [x1, 0]), -z1, -z0], [facing(Math.PI, [0, z0]), -x1, -1.6], [facing(-Math.PI / 2, [x0, 0]), 4.3, z1]]) stud(out, 'base', F, a - 0.06, b + 0.06, FOOT, 0.3, 0, 0.07, BLUE);
    for (const [x, z] of [[1.55, 3.55], [3.55, 3.75]]) turn(out, 'trim', [x, z], [[5.55, 0.11], [6.05, 0.11], [6.06, 0.17], [6.2, 0.2], [6.33, 0.12], [6.36, 0]], pick(d, 0, 6, 8, 12), WHITE);
  }
  if (d > 1) {
    const F = facing(0, [0, z1]);
    stud(out, 'trim', F, x0, x1, 3.24, 3.3, 0, 0.03, WHITE, { bottom: true });
    stud(out, 'trim', F, -0.76, -0.65, 0.1, 3.72, 0.02, 0.13, PALE);
    stud(out, 'trim', F, -0.76, -0.65, 3.55, 3.8, 0.1, 0.52, PALE, { bottom: true });
    // Pump base before the wall and the aerial on the seaward corner.
    block(out, 'base', 0.35, 8.2, 2.5, 8.85, -0.6, 0.12, BLUE);
    block(out, 'trim', 1.3, 8.15, 2.55, 8.9, 0.12, 0.3, WHITE);
    rod(out, 'trim', [6.55, 1.2, 6.9], [6.55, 6.3, 6.9], 0.035, 0.03, PALE);
    rod(out, 'trim', [6.55, 6.3, 6.9], [6.55, 8.3, 6.9], 0.02, 0.008, PALE);
    for (const y of [1.4, 2.9]) rod(out, 'trim', [6.04, y, 6.9], [6.58, y, 6.9], 0.025, 0.025, MAST);
  }
}
/** The screen wall round the tower's foot, with a capped pier at the way in. */
function screen(out, d) {
  const outer = [[5.45, 0.54], [5.45, -2.36], [2.22, -5.5], [-2.25, -5.46], [-5.48, -2.15], [-5.48, 2.38], [-3.86, 4.05], [-3.86, 7.7]],
    inner = [[5.13, 0.54], [5.13, -2.24], [2.09, -5.18], [-2.12, -5.14], [-5.16, -2.02], [-5.16, 2.25], [-3.54, 3.92], [-3.54, 7.7]],
    top = 1.2;
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, p, q] = [outer[i], outer[i + 1], inner[i], inner[i + 1]],
      c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      out3 = [c[0] + (i > 5 ? -9 : 0), 0, i > 5 ? 0 : c[1]];
    face(out, 'wall', [[a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]], out3, WHITE);
    face(out, 'wall', [[p[0], -0.3, p[1]], [q[0], -0.3, q[1]], [q[0], top, q[1]], [p[0], top, p[1]]], out3.map((v) => -v), WHITE);
    face(out, 'wall', [[a[0], top, a[1]], [b[0], top, b[1]], [q[0], top, q[1]], [p[0], top, p[1]]], UP, WHITE);
  }
  block(out, 'wall', -3.96, 7.6, -3.44, 8.12, FOOT, 1.3, WHITE);
  if (d > 0) {
    const cap = (y, s) => [[-3.7 - s, y, 7.86 + s], [-3.7 + s, y, 7.86 + s], [-3.7 + s, y, 7.86 - s], [-3.7 - s, y, 7.86 - s]];
    block(out, 'trim', -4.04, 7.52, -3.36, 8.2, 1.3, 1.4, WHITE, { bottom: true });
    const [c, t] = [cap(1.4, 0.34), [-3.7, 1.68, 7.86]];
    for (const i of range(4)) tri(out, 'trim', c[i], c[(i + 1) % 4], t, WHITE);
    block(out, 'base', -4.0, 7.56, -3.4, 8.16, FOOT, 0.2, BLUE, { top: true });
  }
  // The paved court between the wall and the tower.
  lid(out, 'base', inner, 0.02, rgb('b3b0a8'));
  face(out, 'base', [[-3.54, -0.3, 7.7], [5.13, -0.3, 7.6], [5.13, 0.02, 7.6], [-3.54, 0.02, 7.7]], [0, 0, 1], rgb('b3b0a8'));
}
function light(out, d) {
  shaft(out, d);
  gallery(out, d);
  lantern(out, d);
  annexe(out, d);
  screen(out, d);
}

const PARTS = [
  [light, POSE.light, [488, 2300, 9000, 34000]],
  [headKeeper, POSE.head, [212, 750, 3000, 12000]],
  [assistants, POSE.assistants, [262, 750, 3200, 14000]],
  [stables, POSE.stables, [32, 200, 800, 4000]],
];
/** Every building is drawn and closed in its own frame, on its own ground. */
const level = (d) => (sink) => {
  for (const [draw, pose, most] of PARTS) layered(outward((out) => draw(out, d), { maxTriangles: most[d] }), { over: ['wall', 'base', 'trim', 'roof', 'dark', 'glass'] })(placed(sink, pose));
};
export const buildSkyline = level(0);
export const buildDistrict = level(1);
export const buildStreet = level(2);
export const buildCloseup = level(3);
