/**
 * Kilauea Point Lighthouse, 1913: a white, slightly tapering concrete tower on a mown headland, with a small
 * classical porch, a bracketed gallery and a red-roofed lantern whose diamond panes show a large lens.
 *
 * Frame (footprint.json): origin in the middle of the mapped round tower, +Z through the porch to the south;
 * Y = 0 is the lawn. Heights and widths are read from a frontal photograph scaled to the published height
 * of 52 feet (15.85 m) to the top of the ventilator ball. The lantern has bars but no panes, so the lens
 * and the sky behind it can be seen through it, as in the photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  red: { slot: 'roof', graph: 'metal_painted', roughness: 0.55 },
  iron: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  lens: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
  wood: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
};

const WHITE = rgb('eeece6'),
  SHADE = rgb('d3d2cc'),
  GREY = rgb('5d6668'),
  DARK = rgb('2b3032'),
  RED = rgb('9b3f38'),
  DEEP = rgb('6d2627'),
  BAR = rgb('6f7e7c'),
  LENS = rgb('6f9f88'),
  LENS2 = rgb('5a8a75'),
  LENS3 = rgb('94bfa8'),
  WOOD = rgb('604535'),
  GLASS = rgb('39454b'),
  PATH = rgb('b09078');

const pick = (detail, ...values) => values[detail];
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** Point at angle a (0 = front, positive to the east), radius r. */
const at = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
/** Facade frame touching the tower at angle a: u to the viewer's right, d outwards from the axis. */
const facing = (a) => facade([0, 0], [Math.cos(a), -Math.sin(a)]);
const DEG = Math.PI / 180;

/** Outer radius of the tapering shaft. */
const shaft = (y) => 2.34 - ((y - 0.98) / 7.12) * 0.09;
const BAND = 8.1,
  DECK = 9.73,
  GALLERY = 9.95,
  SILL = 10.12,
  HEAD = 13.25;

/** Openings of the shaft: angle, sill and head. */
const WINDOWS = [
  [0, 4.8, 6],
  [-90 * DEG, 4.8, 6],
  [-90 * DEG, 1.25, 2.6],
  [90 * DEG, 4.8, 6],
  [90 * DEG, 1.25, 2.6],
];
const HALF = 0.44; // half width of a window

function tower(out, detail) {
  const n = pick(detail, 10, 16, 32, 56);
  lathe(out, 'concrete', [0, 0], [[-1.5, 2.49, 2.49], [0.76, 2.49, 2.49], [0.84, 2.42, 2.42], [0.95, 2.42, 2.42], [0.98, 2.3, 2.3]], n, WHITE);
  if (detail < 2) {
    lathe(out, 'concrete', [0, 0], [[0.95, shaft(0.95), shaft(0.95)], [BAND, shaft(BAND), shaft(BAND)]], n, WHITE);
    for (const [a, y0, y1] of WINDOWS) pane(out, 'lens', facing(a), -HALF, HALF, y0, y1, 2.36, GLASS);
  } else {
    // The shaft in columns that keep the windows open.
    const cuts = new Set();
    for (let i = 0; i < n; i++) cuts.add(-Math.PI + (i * 2 * Math.PI) / n);
    const w = Math.asin(HALF / 2.3),
      edges = [...new Set(WINDOWS.map(([a]) => a))].flatMap((a) => [a - w, a + w]);
    const angles = [...cuts].filter((a) => !edges.some((e) => Math.abs(a - e) < 0.05)).concat(edges).sort((p, q) => p - q);
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i],
        b = i + 1 < angles.length ? angles[i + 1] : angles[0] + 2 * Math.PI,
        m = (a + b) / 2,
        holes = WINDOWS.filter(([c]) => Math.abs(m - c) < w).sort((p, q) => p[1] - q[1]);
      let y = 0.95;
      const strip = (y0, y1) => {
        const r0 = shaft(y0),
          r1 = shaft(y1);
        quad4(out, 'concrete', at(a, r0, y0), at(b, r0, y0), at(b, r1, y1), at(a, r1, y1), WHITE);
      };
      for (const [, y0, y1] of holes) {
        strip(y, y0);
        y = y1;
      }
      strip(y, BAND);
      for (const [c, y0, y1] of holes) {
        // Sill and head of the recess follow the curve of the wall.
        const F = facing(c),
          back = 2.02,
          inner = (e, h) => F.P(shaft(h) * Math.sin(e - c), h, back);
        quad4(out, 'concrete', at(a, shaft(y0), y0), at(b, shaft(y0), y0), inner(b, y0), inner(a, y0), SHADE);
        quad4(out, 'concrete', at(b, shaft(y1), y1), at(a, shaft(y1), y1), inner(a, y1), inner(b, y1), SHADE);
      }
    }
    for (const [c, y0, y1] of WINDOWS) {
      const F = facing(c),
        h = (y) => shaft(y) * Math.sin(w),
        g = (y) => shaft(y) * Math.cos(w);
      for (const s of [-1, 1]) {
        const q = [F.P(s * h(y0), y0, g(y0)), F.P(s * h(y0), y0, 2.02), F.P(s * h(y1), y1, 2.02), F.P(s * h(y1), y1, g(y1))];
        quad4(out, 'concrete', ...(s < 0 ? q : q.reverse()), SHADE);
      }
      pane(out, 'lens', F, -HALF, HALF, y0, y1, 2.03, GLASS);
      for (const s of [-1, 1]) fbox(out, 'wood', F, s < 0 ? -HALF : HALF - 0.09, s < 0 ? -HALF + 0.09 : HALF, y0, y1, 2.02, 2.1, WOOD);
      const mid = (y0 + y1) / 2;
      for (const [p, q, d] of [[y0, y0 + 0.1, 2.11], [mid - 0.04, mid + 0.04, 2.12], [y1 - 0.08, y1, 2.11]]) fbox(out, 'wood', F, -HALF, HALF, p, q, 2.02, d, WOOD, { bottom: true });
    }
  }
  // Raised band, upper drum with its louvres.
  lathe(out, 'concrete', [0, 0], [[BAND - 0.04, 2.24, 2.24], [BAND, 2.31, 2.31], [BAND + 0.24, 2.31, 2.31], [BAND + 0.3, 2.18, 2.18]], n, WHITE);
  lathe(out, 'concrete', [0, 0], [[BAND + 0.26, 2.18, 2.18], [DECK, 2.18, 2.18]], n, WHITE);
  for (let k = 0; k < 10; k++) {
    const F = facing(k * 36 * DEG),
      d = 2.19;
    if (detail === 0 && k % 2) continue;
    pane(out, 'iron', F, -0.22, 0.22, 9.02, 9.47, d, DARK);
    if (detail < 2) continue;
    for (const s of [-1, 1]) fbox(out, 'iron', F, s < 0 ? -0.25 : 0.2, s < 0 ? -0.2 : 0.25, 8.99, 9.5, d - 0.08, d + 0.03, GREY);
    for (const y of [8.99, 9.45]) fbox(out, 'iron', F, -0.2, 0.2, y, y + 0.05, d - 0.08, d + 0.03, GREY, { bottom: true });
    if (detail === 3) for (let i = 0; i < 6; i++) {
      const y = 9.05 + i * 0.067;
      quad4(out, 'iron', F.P(-0.2, y, d + 0.028), F.P(0.2, y, d + 0.028), F.P(0.2, y + 0.045, d + 0.004), F.P(-0.2, y + 0.045, d + 0.004), GREY);
    }
  }
}

/** Curved concrete brackets, the round deck and its rail. */
function gallery(out, detail) {
  const n = pick(detail, 10, 16, 32, 56),
    curve = pick(detail, [], [[0.04, 8.4], [0.12, 9.1], [0.46, 9.62], [0.5, DECK]], [[0.04, 8.4], [0.08, 8.85], [0.17, 9.2], [0.32, 9.48], [0.5, 9.6], [0.5, DECK]], [[0.05, 8.4], [0.06, 8.65], [0.1, 8.9], [0.16, 9.12], [0.24, 9.31], [0.34, 9.46], [0.46, 9.56], [0.52, 9.59], [0.52, DECK]]);
  for (let k = 0; k < 10; k++) {
    const F = facing((18 + k * 36) * DEG),
      w = 0.095,
      r = 2.15;
    for (let i = 0; i + 1 < curve.length; i++) {
      const [d0, y0] = curve[i],
        [d1, y1] = curve[i + 1];
      quad4(out, 'concrete', F.P(-w, y0, r + d0), F.P(w, y0, r + d0), F.P(w, y1, r + d1), F.P(-w, y1, r + d1), WHITE);
      if (y1 - y0 < 1e-6) continue;
      quad4(out, 'concrete', F.P(w, y0, r + d0), F.P(w, y0, r), F.P(w, y1, r), F.P(w, y1, r + d1), SHADE);
      quad4(out, 'concrete', F.P(-w, y0, r), F.P(-w, y0, r + d0), F.P(-w, y1, r + d1), F.P(-w, y1, r), SHADE);
    }
  }
  lathe(out, 'iron', [0, 0], [[DECK, 2.1, 2.1], [DECK, 2.68, 2.68], [DECK + 0.04, 2.73, 2.73], [GALLERY, 2.73, 2.73], [GALLERY + 0.01, 1.8, 1.8]], n, GREY);
  if (detail < 1) return;
  hoop(out, 2.68, GALLERY + 0.88, 0.022, n, GREY, detail);
  const posts = pick(detail, 0, 10, 20, 20);
  for (let k = 0; k < posts; k++) post(out, (k + 0.5) * ((2 * Math.PI) / posts), 2.68, GALLERY, GALLERY + 0.88, 0.018, GREY);
}
/** Round rail as a square tube. */
function hoop(out, r, y, t, n, color, detail) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    quad4(out, 'iron', at(a, r + t, y - t), at(b, r + t, y - t), at(b, r + t, y + t), at(a, r + t, y + t), color);
    quad4(out, 'iron', at(b, r - t, y - t), at(a, r - t, y - t), at(a, r - t, y + t), at(b, r - t, y + t), color);
    if (detail < 2) continue;
    quad4(out, 'iron', at(a, r + t, y + t), at(b, r + t, y + t), at(b, r - t, y + t), at(a, r - t, y + t), color);
    quad4(out, 'iron', at(b, r + t, y - t), at(a, r + t, y - t), at(a, r - t, y - t), at(b, r - t, y - t), color);
  }
}
const post = (out, a, r, y0, y1, w, color) => fbox(out, 'iron', facing(a), -w, w, y0, y1, r - w, r + w, color);

function lantern(out, detail) {
  const n = pick(detail, 10, 16, 32, 56),
    R = 1.92;
  lathe(out, 'red', [0, 0], [[GALLERY - 0.02, 1.98, 1.98], [SILL, 1.98, 1.98]], n, DEEP);
  fan(out, 'iron', Array.from({ length: n }, (_, i) => at((i * 2 * Math.PI) / n, 1.86, SILL + 0.012)), rgb('8b9391'));
  // Diamond glazing bars: ten strands each way, a quarter turn from top to bottom.
  const rows = detail === 0 ? 3 : 5,
    step = (90 / rows) * DEG,
    cut = pick(detail, 1, 1, 2, 3),
    t = pick(detail, 0.045, 0.038, 0.032, 0.029);
  for (const dir of [-1, 1]) for (let k = 0; k < 10; k++) for (let j = 0; j < rows * cut; j++) {
    const a0 = (k * 36 + 15) * DEG + (dir * j * step) / cut,
      a1 = a0 + (dir * step) / cut,
      y0 = HEAD - ((HEAD - SILL) * j) / (rows * cut),
      y1 = HEAD - ((HEAD - SILL) * (j + 1)) / (rows * cut),
      // Half the bar's width measured along the drum and upwards.
      e = (t * 0.72) / R,
      f = t * 0.72 * dir;
    const strip = (r, flip, color) => {
      const q = [at(a0 - e, r, y0 - f), at(a0 + e, r, y0 + f), at(a1 + e, r, y1 + f), at(a1 - e, r, y1 - f)],
        out0 = dir > 0;
      quad4(out, 'iron', ...(flip === out0 ? q : q.reverse()), color);
    };
    strip(R + 0.02, false, BAR);
    if (detail > 0) strip(R - 0.03, true, SHADE);
  }
  lens(out, detail);
  if (detail > 1) {
    // Small door in the glazing.
    const F = facing(-2 * DEG);
    for (const s of [-1, 1]) fbox(out, 'iron', F, s * 0.4 - 0.03, s * 0.4 + 0.03, SILL, 11.8, R - 0.06, R + 0.05, GREY);
    fbox(out, 'iron', F, -0.43, 0.43, 11.8, 11.86, R - 0.06, R + 0.05, GREY, { bottom: true });
    hoop(out, R, HEAD - 0.02, 0.05, n, DEEP, 1);
  }
  // Underside of the roof, moulded cornice, cone, neck and ventilator ball.
  fan(out, 'iron', Array.from({ length: n }, (_, i) => at((-i * 2 * Math.PI) / n, 2, HEAD)), rgb('a9b5b0'));
  const cornice = detail < 2 ? [[HEAD, 1.95], [13.5, 2.08], [13.62, 2.18], [13.82, 2.2]] : [[HEAD, 1.94], [HEAD + 0.1, 2], [13.42, 2.02], [13.48, 2.08], [13.56, 2.1], [13.6, 2.17], [13.68, 2.17], [13.72, 2.22], [13.8, 2.22]];
  lathe(out, 'red', [0, 0], cornice.map(([y, r]) => [y, r, r]), n, DEEP);
  lathe(out, 'red', [0, 0], [[cornice.at(-1)[0], cornice.at(-1)[1], cornice.at(-1)[1]], [13.88, 2.12, 2.12], [14.74, 0.36, 0.36]], n, RED);
  const m = pick(detail, 6, 8, 16, 28),
    neck = detail < 2 ? [[14.74, 0.36], [14.86, 0.3], [15.1, 0.22]] : [[14.7, 0.36], [14.82, 0.36], [14.84, 0.29], [14.95, 0.25], [15.03, 0.24], [15.05, 0.3], [15.1, 0.3], [15.13, 0.23], [15.2, 0.22]];
  lathe(out, 'red', [0, 0], neck.map(([y, r]) => [y, r, r]), m, DEEP);
  const q = pick(detail, 3, 4, 8, 12),
    ball = [];
  for (let i = 0; i <= q; i++) {
    const a = -Math.PI / 2 + 0.35 + (i * (Math.PI - 0.36)) / q;
    ball.push([15.49 + 0.36 * Math.sin(a), Math.max(0.01, 0.36 * Math.cos(a)), Math.max(0.01, 0.36 * Math.cos(a))]);
  }
  lathe(out, 'red', [0, 0], ball, m, RED);
  if (detail < 1) return;
  lathe(out, 'iron', [0, 0], [[15.82, 0.03, 0.03], [16.55, 0.006, 0.006]], pick(detail, 3, 3, 5, 6), DEEP);
  if (detail < 2) return;
  hoop(out, 2.21, 14.02, 0.013, n, DEEP, detail);
  for (let k = 0; k < 20; k++) post(out, (k + 0.5) * 18 * DEG, 2.21, 13.78, 14.02, 0.012, DEEP);
}
/** The clamshell lens: ribbed green glass on an iron stand. */
function lens(out, detail) {
  const n = pick(detail, 6, 8, 16, 28),
    rings = pick(detail, 3, 5, 16, 34),
    shape = (t) => [10.72 + 2.2 * t, 1.04 * Math.pow(Math.max(0.02, Math.sin(Math.PI * (0.1 + 0.86 * t))), 0.62)];
  for (let i = 0; i < rings; i++) {
    const [y0, r0] = shape(i / rings),
      [y1, r1] = shape((i + 1) / rings),
      color = detail < 2 ? LENS : [LENS, LENS2, LENS3, LENS2][i % 4],
      b = detail < 2 ? 0 : 0.022;
    // Each prism ring stands a little proud at its lower edge. Two shells, flattened from front to back.
    lathe(out, 'lens', [0, 0], [[y0, r0 + b, (r0 + b) * 0.82], [y1, Math.max(0.05, r1 - b), Math.max(0.04, (r1 - b) * 0.82)]], n, color);
  }
  lathe(out, 'iron', [0, 0], [[SILL - 0.02, 0.45, 0.45], [10.4, 0.45, 0.45], [10.45, 0.62, 0.62], [10.75, 0.62, 0.62]], n, DARK);
  if (detail < 2) return;
  for (const a of [0, Math.PI]) {
    // Bull's-eye of each half.
    const F = facing(a),
      m = pick(detail, 0, 0, 12, 24);
    [[0.44, LENS3], [0.36, LENS2], [0.28, LENS3], [0.2, LENS], [0.12, LENS3]].forEach(([r, color], i) => {
      fan(out, 'lens', Array.from({ length: m }, (_, k) => F.P(r * Math.cos((k * 2 * Math.PI) / m), 11.75 + r * Math.sin((k * 2 * Math.PI) / m), 0.87 + i * 0.012)), color);
    });
  }
}

/** Porch with a pediment, let into the curve of the tower. */
function porch(out, detail) {
  const F = facade([0, 0], [1, 0]),
    zf = 3.12,
    back = 1.9,
    half = 1,
    eaves = 3.4;
  if (detail < 2) {
    fbox(out, 'concrete', F, -half, half, -1, eaves, back, zf, WHITE);
    pane(out, 'wood', F, -0.56, 0.56, 0.2, 2.5, zf + 0.02, GREY);
  } else {
    // Walls round the recessed doorway.
    for (const s of [-1, 1]) fbox(out, 'concrete', F, s < 0 ? -half : 0.66, s < 0 ? -0.66 : half, -1, eaves, back, zf, WHITE);
    fbox(out, 'concrete', F, -0.66, 0.66, 2.66, eaves, back, zf, WHITE, { bottom: true });
    pane(out, 'concrete', F, -0.66, 0.66, 0.18, 2.66, zf - 0.32, SHADE);
    pane(out, 'wood', F, -0.53, 0.53, 0.18, 2.5, zf - 0.3, rgb('4a5456'));
    pane(out, 'wood', F, -0.008, 0.008, 0.18, 2.5, zf - 0.29, DARK);
    if (detail === 3) {
      for (const y of [0.55, 1.4]) pane(out, 'wood', F, -0.53, 0.53, y, y + 0.02, zf - 0.29, DARK);
      fbox(out, 'iron', F, 0.13, 0.17, 1.32, 1.5, zf - 0.3, zf - 0.23, DARK, { bottom: true });
    }
    // Grey frame with ears, white jambs, tablet over the door.
    for (const s of [-1, 1]) {
      fbox(out, 'iron', F, s < 0 ? -0.95 : 0.78, s < 0 ? -0.78 : 0.95, 0.2, 2.86, zf - 0.05, zf + 0.05, GREY);
      fbox(out, 'iron', F, s < 0 ? -1.01 : 0.76, s < 0 ? -0.76 : 1.01, 2.86, 3.32, zf - 0.05, zf + 0.05, GREY, { bottom: true });
      fbox(out, 'concrete', F, s < 0 ? -0.76 : 0.66, s < 0 ? -0.66 : 0.76, 0.2, 2.74, zf - 0.05, zf + 0.035, WHITE);
    }
    fbox(out, 'concrete', F, -0.76, 0.76, 2.66, 2.76, zf - 0.05, zf + 0.035, WHITE, { bottom: true });
    fbox(out, 'iron', F, -0.78, 0.78, 2.77, 2.86, zf - 0.05, zf + 0.05, GREY, { bottom: true });
    fbox(out, 'iron', F, -0.78, 0.78, 3.22, 3.32, zf - 0.05, zf + 0.05, GREY, { bottom: true });
    pane(out, 'wood', F, -0.13, 0.13, 2.98, 3.12, zf + 0.02, WOOD);
  }
  // Pediment: a low gable carried back into the tower.
  const w = 1.14,
    y0 = 3.38,
    top = 4,
    d = zf + 0.14,
    L = (u, y, e) => F.P(u, y, e);
  fbox(out, 'concrete', F, -w + 0.03, w - 0.03, y0 - 0.06, y0, back, d - 0.04, WHITE, { bottom: true });
  fbox(out, detail < 2 ? 'concrete' : 'iron', F, -w, w, y0, y0 + 0.1, d - 0.12, d, detail < 2 ? WHITE : GREY, { bottom: true });
  for (const s of [-1, 1]) {
    // Roof slopes and grey raking edges.
    const slope = [L(s * w, y0 + 0.1, d), L(s * w, y0 + 0.1, 1.9), L(0, top, 1.9), L(0, top, d)];
    quad4(out, 'concrete', ...(s > 0 ? slope : slope.reverse()), WHITE);
    const side = [L(s * w, y0, d - 0.12), L(s * w, y0, 1.9), L(s * w, y0 + 0.1, 1.9), L(s * w, y0 + 0.1, d - 0.12)];
    quad4(out, 'concrete', ...(s > 0 ? side : side.reverse()), WHITE);
    const rake = [L(s * w, y0 + 0.1, d), L(0, top, d), L(0, top - 0.13, d), L(s * (w - 0.24), y0 + 0.1, d)];
    quad4(out, detail < 2 ? 'concrete' : 'iron', ...(s < 0 ? rake.reverse() : rake), GREY);
    const under = [L(s * (w - 0.24), y0 + 0.1, d), L(0, top - 0.13, d), L(0, top - 0.13, d - 0.1), L(s * (w - 0.24), y0 + 0.1, d - 0.1)];
    quad4(out, 'concrete', ...(s < 0 ? under.reverse() : under), SHADE);
  }
  tri(out, 'concrete', L(-w + 0.2, y0 + 0.1, d - 0.1), L(w - 0.2, y0 + 0.1, d - 0.1), L(0, top - 0.11, d - 0.1), WHITE);
  // Step and landing.
  fbox(out, detail < 2 ? 'slab' : 'iron', F, -1.33, 1.33, -0.6, 0.18, 2.2, 3.55, GREY);
  if (detail > 0) abox(out, 'slab', [-1.7, -0.5, 3.5], [1.8, 0.035, 5.2], PATH, { bottom: false });
}

/** Iron frame on the west wall, seen beside the shaft in the frontal photographs. */
function fittings(out, detail) {
  if (detail < 3) return;
  const F = facing(-84 * DEG);
  for (const u of [-0.3, 0.3]) fbox(out, 'iron', F, u - 0.02, u + 0.02, 2.82, 3.7, 2.44, 2.48, GREY, { bottom: true });
  for (const y of [2.8, 3.25, 3.68]) fbox(out, 'iron', F, -0.32, 0.32, y, y + 0.04, 2.25, 2.48, GREY, { bottom: true });
}

function build(out, detail) {
  tower(out, detail);
  gallery(out, detail);
  lantern(out, detail);
  porch(out, detail);
  fittings(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['slab', 'concrete', 'red', 'iron', 'lens', 'wood'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
