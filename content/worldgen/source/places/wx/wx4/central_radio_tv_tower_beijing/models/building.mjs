/**
 * Central Radio & TV Tower, Beijing (1992), 405 m: a tapering concrete shaft on a round, two-tiered podium, a pod in
 * the shape of a Chinese lantern (dark glass between yellow metal panels) and a mast that ends in red and white
 * bands. Two round terraces with marble balustrades lie about the foot, a paved forecourt runs east to the ring road.
 *
 * Frame (footprint.json): origin on the axis of the tower, +Z to the east (the forecourt), +X to the north, Y = 0 the
 * forecourt. The published 405 m fixes the scale; the profile comes from the outlines in four photographs with
 * fitted cameras, held to the mapped radius of the podium (35.8 m). Panels, windows and stripes are counted in
 * photographs. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, fbox, quad4, rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  panel: { slot: 'roof', graph: 'metal_painted', roughness: 0.5, metallic: 0.1 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.14, metallic: 0.15 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const CONCRETE = rgb('d3c098'),
  CONCRETE2 = rgb('c4b18a'),
  YELLOW = rgb('ecc868'),
  YELLOW2 = rgb('e2ba59'),
  SOFFIT = rgb('b08f4c'),
  SEAM = rgb('6e5830'),
  GLASS = rgb('38444a'),
  GLASS2 = rgb('5a6a72'),
  BLIND = rgb('9fb0a0'),
  MULLION = rgb('a39d78'),
  DARK = rgb('2b2a27'),
  GREY = rgb('8d8d88'),
  PAVING = rgb('b7b2a8'),
  PAVING2 = rgb('a9a499'),
  STEP = rgb('7d5d55'),
  MARBLE = rgb('dcdad2'),
  RED = rgb('c9532f'),
  RED2 = rgb('8f2236'),
  WHITE = rgb('e9e7e1'),
  TILE = rgb('b9aa92'),
  STEEL = rgb('75746c');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scatter = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + 1.9) * 43758.5453;
  return v - Math.floor(v);
};
const LIFT = [0.16, 0.12, 0.07, 0.035];

const FOOT = -1.5;
/** Outline of the shaft: height, radius. */
const SHAFT = [[24, 13.9], [27.5, 13.35], [38.9, 12.55], [52, 12.0], [65.2, 11.47], [78.4, 10.95], [91.8, 10.57], [105.2, 10.1], [118.7, 9.62], [132.2, 9.05], [145.9, 8.55], [162.3, 7.83], [176.1, 7.3], [190, 6.8], [212, 6.4]];
const shaftRadius = (y) => {
  const i = Math.max(1, SHAFT.findIndex(([h]) => h >= y)),
    [a, b] = [SHAFT[i - 1], SHAFT[i]];
  return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
};

const at = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
const TURN = Math.PI * 2;

/** One ring of n panels between two heights and radii; facing out, or down or up where the radii say so. */
function ring(out, slot, n, [y0, r0], [y1, r1], color, [cx, cz] = [0, 0]) {
  const p = (a, r, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  for (const i of range(n)) {
    const a = (TURN * i) / n,
      b = (TURN * (i + 1)) / n;
    quad4(out, slot, p(b, r0, y0), p(a, r0, y0), p(a, r1, y1), p(b, r1, y1), typeof color === 'function' ? color(i) : color);
  }
}
/** Seams or mullions on the joints of such a ring. */
function ribs(out, slot, n, [y0, r0], [y1, r1], width, lift, color) {
  for (const i of range(n)) {
    const a = (TURN * i) / n,
      s0 = width / 2 / r0,
      s1 = width / 2 / r1;
    const dy = y1 - y0,
      dr = r1 - r0,
      l = Math.hypot(dy, dr) || 1,
      nr = (dy / l) * lift,
      ny = (-dr / l) * lift;
    quad4(out, slot, at(a + s0, r0 + nr, y0 + ny), at(a - s0, r0 + nr, y0 + ny), at(a - s1, r1 + nr, y1 + ny), at(a + s1, r1 + nr, y1 + ny), color);
  }
}
/** A horizontal line round a ring. */
const hoop = (out, slot, n, y, r, height, lift, color) => ring(out, slot, n, [y - height / 2, r + lift], [y + height / 2, r + lift], color);

/** Yellow panels: n of them, with dark joints close up. */
function panels(out, detail, n, a, b, { color = YELLOW, seam = SEAM, width = 0.14 } = {}) {
  const k = detail === 3 ? n : detail === 2 ? Math.min(n, 48) : detail === 1 ? 24 : 12;
  ring(out, 'panel', k, a, b, (i) => (detail >= 2 ? mix(color, YELLOW2, 0.5 * scatter(i, Math.round(a[0] * 7))) : color));
  if (detail >= 2) ribs(out, 'paint', k, a, b, detail === 3 ? width : width * 1.5, LIFT[detail], seam);
}
/** Glass in rows between mullions. */
function glazing(out, detail, n, a, b, rows, tone) {
  const k = detail === 3 ? n : detail === 2 ? Math.min(n, 48) : detail === 1 ? 24 : 12,
    levels = detail === 3 ? [0, ...rows, 1] : [0, 1];
  const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (const j of range(levels.length - 1)) ring(out, 'glass', k, p(levels[j]), p(levels[j + 1]), (i) => tone(i, detail === 3 ? j : -1));
  if (detail < 2) return;
  ribs(out, 'metal', k, a, b, detail === 3 ? 0.13 : 0.2, LIFT[detail], MULLION);
  if (detail === 3) for (const t of [0.012, ...rows, 0.988]) { const [y, r] = p(t); hoop(out, 'metal', k, y, r, 0.12, 0.03, MULLION); }
}

// ---------------------------------------------------------------- podium and terraces
const TERRACE = 1.8,
  LOWER = 0.3,
  /** The lower terrace is mapped 3 m off the axis of the tower. */
  DISC = [-1.3, -3.1],
  RIM = 81.9;

function podium(out, detail) {
  const n = [14, 24, 48, 96][detail];
  if (detail === 0) {
    const bands = [
      ['stone', [TERRACE - 0.3, 31], [4.5, 31], TILE],
      ['glass', [4.5, 33.6], [7.4, 35.6], GLASS],
      ['panel', [7.4, 35.7], [10.2, 35.9], YELLOW],
      ['stone', [10.2, 35.9], [10.2, 20], PAVING2],
      ['glass', [10.2, 20.4], [18.75, 23], GLASS],
      ['panel', [18.75, 23.3], [21.2, 23.9], YELLOW],
      ['panel', [21.2, 23.9], [23.7, 14.6], YELLOW],
      ['panel', [23.7, 14.6], [26.4, 13.4], YELLOW],
    ];
    for (const [slot, a, b, color] of bands) ring(out, slot, n, a, b, color);
    return;
  }
  // Ground floor, set back under the overhang: tiled piers and glass.
  ring(out, 'stone', n, [TERRACE - 0.3, 31], [4.5, 31], (i) => (i % 3 === 0 ? TILE : mix(TILE, GREY, 0.3)));
  if (detail >= 2) for (const i of range(n)) if (i % 3 !== 0) {
    const a = at((TURN * i) / n, 31, 0),
      b = at((TURN * (i + 1)) / n, 31, 0),
      F = wallFace([b[0], b[2]], [a[0], a[2]]);
    quad4(out, 'glass', F.P(0.15, TERRACE + 0.15, 0.05), F.P(F.length - 0.15, TERRACE + 0.15, 0.05), F.P(F.length - 0.15, 4.2, 0.05), F.P(0.15, 4.2, 0.05), mix(GLASS2, GLASS, scatter(i, 3)));
  }
  ring(out, 'metal', n, [4.55, 34.3], [4.45, 30.8], STEEL);
  // Lower tier: glass leaning out, a yellow band above and a thin one below.
  panels(out, detail, 192, [4.5, 34.25], [5.05, 34.4], { width: 0.1 });
  glazing(out, detail, 192, [5, 34.25], [7.45, 35.45], [0.3], (i) => mix(GLASS, GLASS2, 0.5 * scatter(i, 5)));
  panels(out, detail, 192, [7.4, 35.7], [10.2, 35.9], { width: 0.1 });
  ring(out, 'panel', n, [7.4, 35.35], [7.4, 35.7], SOFFIT);
  ring(out, 'metal', n, [10.2, 35.9], [10.2, 35.5], GREY);
  ring(out, 'metal', n, [10.2, 35.5], [9.6, 35.5], GREY);
  ring(out, 'stone', n, [9.6, 35.5], [9.6, 20], PAVING2);
  // Upper tier.
  glazing(out, detail, 48, [9.5, 20.4], [13.2, 20.4], [0.6], (i) => mix(GLASS, GLASS2, 0.4 * scatter(i, 6)));
  ring(out, 'panel', n, [13.15, 20.3], [13.15, 21.1], SOFFIT);
  panels(out, detail, 96, [13.15, 21.1], [14.1, 21.2]);
  glazing(out, detail, 96, [14.05, 21.0], [18.8, 23.0], [0.33, 0.66], (i) => mix(GLASS, GLASS2, 0.45 * scatter(i, 7)));
  ring(out, 'panel', n, [18.75, 22.9], [18.75, 23.5], SOFFIT);
  panels(out, detail, 96, [18.75, 23.5], [21.2, 23.9]);
  panels(out, detail, 48, [21.2, 23.9], [23.7, 14.6]);
  panels(out, detail, 48, [23.6, 14.6], [26.4, 14.65]);
  ring(out, 'panel', n, [26.4, 14.65], [26.4, 13.3], YELLOW2);
}

/** Angle (from +X towards +Z) lies within the opening of the front steps. */
const open = (a, half) => Math.abs(((a - Math.PI / 2 + Math.PI * 3) % TURN) - Math.PI) < half;

function terraces(out, detail) {
  const n = [20, 32, 72, 144][detail];
  ring(out, 'stone', n, [FOOT, RIM], [LOWER, RIM], PAVING2, DISC);
  ring(out, 'stone', n, [LOWER, RIM], [LOWER, 48], PAVING, DISC);
  ring(out, 'stone', n, [LOWER - 0.05, 53], [TERRACE, 53], PAVING2);
  ring(out, 'stone', n, [TERRACE, 53], [TERRACE, 30.8], PAVING);
  if (detail === 0) {
    quad4(out, 'stone', [-25.4, 0.12, 281.5], [25, 0.12, 281.5], [25, 0.12, 74], [-25.4, 0.12, 74], PAVING2);
    return;
  }
  // Forecourt between the two service roads, as long and wide as mapped.
  abox(out, 'stone', [-25.4, FOOT, 74], [25, 0.12, 281.5], PAVING2, { bottom: false });
  // Steps up from the forecourt and from terrace to terrace.
  const flight = (z, y0, y1, half) => {
    const k = detail >= 2 ? Math.round((y1 - y0) / 0.15) : 2;
    for (const i of range(k)) abox(out, 'stone', [-half, y0 - 0.6, z - 3.5], [half, y0 + ((y1 - y0) * (i + 1)) / k, z + (k - i) * 0.36], i % 2 ? STEP : mix(STEP, DARK, 0.15), { bottom: false });
  };
  flight(DISC[1] + RIM - 0.2, 0.1, LOWER, 12);
  flight(53, LOWER, TERRACE, 12);
  if (detail === 1) return;
  // Marble balustrades on both edges.
  for (const [r, y, count, half, c] of [[RIM - 0.4, LOWER, 168, 0.152, DISC], [52.6, TERRACE, 108, 0.234, [0, 0]]]) {
    const step = detail === 3 ? 1 : 2;
    for (const i of range(count / step)) {
      const a = (TURN * i * step) / count,
        b = (TURN * (i + 1) * step) / count,
        p = at(a, r, 0),
        q = at(b, r, 0);
      if (open(a, half) && open(b, half)) continue;
      const F = wallFace([q[0] + c[0], q[2] + c[1]], [p[0] + c[0], p[2] + c[1]]);
      if (detail === 3) {
        fbox(out, 'metal', F, 0, F.length, y - 0.02, y + 0.14, -0.1, 0.1, MARBLE);
        fbox(out, 'metal', F, 0, F.length, y + 0.78, y + 0.92, -0.08, 0.08, MARBLE, { bottom: true });
        fbox(out, 'metal', F, 0.3, F.length - 0.3, y + 0.13, y + 0.6, -0.05, 0.05, MARBLE);
        fbox(out, 'metal', F, F.length - 0.13, F.length + 0.13, y - 0.02, y + 1.2, -0.13, 0.13, MARBLE);
      } else fbox(out, 'metal', F, 0, F.length, y - 0.02, y + 0.9, -0.08, 0.08, MARBLE);
    }
  }
  // Entrance under the overhang on the forecourt side.
  abox(out, 'metal', [-7, 4.05, 30.5], [7, 4.48, 38.5], WHITE);
  abox(out, 'paint', [-6, TERRACE - 0.1, 30.4], [6, 4.1, 31.6], DARK, { bottom: false });
  for (const k of range(6)) {
    const x = -5.7 + k * 1.95;
    quad4(out, 'glass', [x, TERRACE + 0.05, 31.66], [x + 1.65, TERRACE + 0.05, 31.66], [x + 1.65, 3.9, 31.66], [x, 3.9, 31.66], GLASS2);
    if (detail === 3) abox(out, 'metal', [x + 1.68, TERRACE - 0.05, 31.5], [x + 1.92, 4.1, 31.75], GREY, { bottom: false });
  }
}

// ---------------------------------------------------------------- shaft
function shaft(out, detail) {
  const n = [12, 20, 32, 48][detail];
  if (detail < 2) {
    const pick = detail === 0 ? [0, 2, 5, 9, 14] : [0, 1, 2, 3, 5, 7, 9, 11, 14];
    for (const i of range(pick.length - 1)) ring(out, 'concrete', n, SHAFT[pick[i]], SHAFT[pick[i + 1]], mix(CONCRETE, CONCRETE2, 0.35));
    return;
  }
  // Lifts of the climbing formwork, each a little lighter or darker.
  const lift = detail === 3 ? 3 : 7.8;
  const count = Math.round((212 - 24) / lift);
  for (const i of range(count)) {
    const y0 = 24 + ((212 - 24) * i) / count,
      y1 = 24 + ((212 - 24) * (i + 1)) / count,
      base = mix(CONCRETE, CONCRETE2, 0.75 * scatter(i, 11));
    ring(out, 'concrete', n, [y0, shaftRadius(y0)], [y1, shaftRadius(y1)], (k) => (detail === 3 ? mix(base, CONCRETE2, 0.35 * scatter(k, 12)) : base));
  }
}

// ---------------------------------------------------------------- pod
function pod(out, detail) {
  const n = [12, 24, 48, 48][detail],
    m = [12, 24, 48, 96][detail];
  if (detail === 0) {
    // From far off: the outline, with its bands of glass.
    const bands = [
      ['metal', [195.6, 6.3], [195.6, 9.9], DARK],
      ['panel', [195.6, 9.9], [209.3, 9.9], YELLOW],
      ['metal', [209.3, 9.6], [210.7, 11.7], DARK],
      ['panel', [210.7, 11.7], [217.8, 11.8], mix(YELLOW, GLASS, 0.25)],
      ['panel', [217.8, 11.8], [222.9, 18.15], mix(YELLOW, SOFFIT, 0.6)],
      ['glass', [222.9, 18.2], [230.4, 21.7], GLASS],
      ['glass', [230.4, 21.7], [236.3, 21.7], mix(GLASS, GLASS2, 0.4)],
      ['panel', [236.3, 21.7], [237.7, 21.6], YELLOW],
      ['panel', [237.7, 21.6], [244.1, 14.6], YELLOW],
      ['metal', [244.1, 14.6], [246, 12.2], DARK],
      ['glass', [246, 12.3], [249.8, 13.2], GLASS],
      ['panel', [249.8, 13.2], [252.2, 13.7], YELLOW],
      ['panel', [252.2, 13.7], [257.5, 7.25], YELLOW],
      ['panel', [257.5, 7.25], [262.8, 7.25], YELLOW],
    ];
    for (const [slot, a, b, color] of bands) ring(out, slot, 12, a, b, color);
    fan(out, 'panel', range(12).map((i) => at((-TURN * i) / 12, 7.25, 262.8)), YELLOW2);
    return;
  }
  // Skirt of 24 large panels round the shaft, open below.
  ring(out, 'metal', n, [196.2, 6.2], [195.6, 9.9], DARK);
  panels(out, detail, 24, [195.6, 9.9], [209, 9.9], { width: 0.22, seam: rgb('5a4826') });
  ring(out, 'metal', n, [209, 9.9], [209, 9.2], DARK);
  ring(out, 'metal', n, [208.9, 9.3], [210.8, 9.3], DARK);
  ring(out, 'metal', n, [210.7, 9.2], [210.6, 11.7], DARK);
  // Collar: panels, a strip of windows, panels, a dark groove, panels.
  panels(out, detail, 48, [210.6, 11.7], [212.2, 11.73]);
  glazing(out, detail, 48, [212.2, 11.68], [214.2, 11.72], [], (i) => mix(GLASS2, GLASS, 0.6 * scatter(i, 21)));
  panels(out, detail, 48, [214.2, 11.75], [215.2, 11.76]);
  ring(out, 'metal', n, [215.15, 11.6], [215.75, 11.6], DARK);
  panels(out, detail, 48, [215.7, 11.78], [217.9, 11.8]);
  // Soffit cone with round lamps, and the yellow rim at the foot of the glass.
  panels(out, detail, 96, [217.8, 11.8], [221.7, 17.3], { color: mix(YELLOW, SOFFIT, 0.6), width: 0.1 });
  panels(out, detail, 96, [221.7, 17.3], [222.9, 18.15], { width: 0.1 });
  if (detail >= 2)
    for (const i of range(24)) {
      const a = (TURN * (i + 0.5)) / 24,
        r = 14.9,
        y = 217.8 + ((r - 11.8) / 5.5) * 3.9,
        s = 0.42 / r,
        // Out along the soffit's normal: down and outwards.
        nr = 0.04,
        ny = -0.06;
      quad4(out, 'paint', at(a + s, r - 0.35 + nr, y - 0.25 + ny), at(a - s, r - 0.35 + nr, y - 0.25 + ny), at(a - s, r + 0.35 + nr, y + 0.25 + ny), at(a + s, r + 0.35 + nr, y + 0.25 + ny), DARK);
    }
  // The bowl: two storeys of leaning glass, one upright, with pale blinds in one row.
  glazing(out, detail, 96, [222.85, 18.2], [230.4, 21.6], [0.34, 0.54, 0.87], (i, j) => mix(GLASS, GLASS2, (j === 2 ? 0.45 : 0.2) * scatter(i, 31 + j)));
  glazing(out, detail, 96, [230.4, 21.6], [236.35, 21.65], [0.25, 0.5, 0.8], (i, j) => (j === 2 && scatter(Math.floor(i / 9), 41) + 0.4 * scatter(i, 40) > 0.6 ? mix(GLASS2, BLIND, 0.5 + 0.5 * scatter(i, 43)) : mix(GLASS2, GLASS, 0.6 * scatter(i, 42 + j))));
  panels(out, detail, 96, [236.3, 21.75], [237.6, 21.6]);
  ring(out, 'panel', m, [237.6, 21.6], [238.5, 20.7], YELLOW2);
  // Roof up to the open gallery, whose floor lies behind a low parapet.
  panels(out, detail, 48, [238.5, 20.7], [243.3, 15.1]);
  panels(out, detail, 48, [243.3, 15.1], [244.7, 15.1]);
  ring(out, 'panel', n, [244.7, 15.1], [244.7, 14.8], YELLOW2);
  ring(out, 'metal', n, [244.7, 14.8], [244.1, 14.8], GREY);
  ring(out, 'stone', n, [244.1, 14.8], [244.1, 11.8], PAVING2);
  ring(out, 'metal', n, [244, 11.9], [246, 11.9], DARK);
  ring(out, 'metal', n, [246, 11.8], [245.9, 12.35], DARK);
  // Upper drum, leaning out like the bowl.
  panels(out, detail, 48, [245.9, 12.35], [246.6, 12.5]);
  glazing(out, detail, 48, [246.55, 12.5], [249.8, 13.15], [0.2], (i) => mix(GLASS, GLASS2, 0.35 * scatter(i, 51)));
  panels(out, detail, 48, [249.75, 13.2], [252.2, 13.7]);
  panels(out, detail, 48, [252.2, 13.7], [257.5, 7.25]);
  panels(out, detail, 48, [257.4, 7.25], [262.8, 7.25]);
  fan(out, 'panel', range(n).map((i) => at((-TURN * i) / n, 7.25, 262.8)), YELLOW2);
  if (detail < 2) return;
  // Fence on the coping, and the cage of the gallery: hoops and posts of steel.
  const count = detail === 3 ? 48 : 24;
  ribs(out, 'metal', count, [237.6, 21.2], [240.5, 20.7], 0.09, 0, STEEL);
  for (const y of detail === 3 ? [238.9, 239.7, 240.5] : [240.5]) hoop(out, 'metal', 48, y, 21.2 - (y - 237.6) * 0.17, 0.08, 0, STEEL);
  ribs(out, 'metal', count, [243.2, 15.9], [246.6, 15.9], 0.09, 0, STEEL);
  ribs(out, 'metal', count, [246.6, 15.9], [247.6, 14.6], 0.09, 0, STEEL);
  for (const y of detail === 3 ? [244, 245.2, 246.5] : [246.5]) hoop(out, 'metal', 48, y, 15.9, 0.07, 0, STEEL);
  // Rail round the crown and dishes and rods under the collar.
  hoop(out, 'metal', 48, 264.1, 6.1, 0.1, 0, STEEL);
  hoop(out, 'metal', 48, 263.5, 6.1, 0.06, 0, STEEL);
  ribs(out, 'metal', 24, [262.7, 6.1], [264.1, 6.1], 0.08, 0.02, STEEL);
  if (detail < 3) return;
  for (const i of range(24)) {
    const a = (TURN * (i + 0.5)) / 24,
      c = Math.cos(a),
      s = Math.sin(a);
    const spot = (r, y, half, h, color) => abox(out, 'metal', [r * c - half, y, r * s - half], [r * c + half, y + h, r * s + half], color);
    spot(11.2, 207.6, 0.05, 3.1, STEEL);
    spot(12.2, 209.7, 0.15, 0.3, YELLOW2);
    spot(10.8, 209.5, 0.18, 0.36, STEEL);
    // Lamps on the rims of the bowl and of the upper drum.
    spot(21.5, 237.6, 0.14, 0.35, YELLOW2);
    spot(13.6, 252.2, 0.13, 0.45, YELLOW2);
  }
}

// ---------------------------------------------------------------- mast
const square = (h) => [[-h, h], [h, h], [h, -h], [-h, -h]];
function prism(out, slot, h0, y0, h1, y1, color, top) {
  const a = square(h0),
    b = square(h1);
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, slot, [a[i][0], y0, a[i][1]], [a[j][0], y0, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]], color);
  }
  if (top) quad4(out, slot, ...b.map(([x, z]) => [x, y1, z]), color);
}
function mast(out, detail) {
  const c = mix(CONCRETE, CONCRETE2, 0.5);
  prism(out, 'concrete', 2.65, 262.5, 2.55, 299.5, c);
  prism(out, 'concrete', 2.1, 299, 2.05, 326.6, c);
  prism(out, 'concrete', 2.05, 326.6, 2.6, 328.6, CONCRETE, true);
  if (detail > 0) {
    abox(out, 'metal', [-3, 299.3, -3], [3, 300.1, 3], STEEL);
    abox(out, 'metal', [-2.75, 328.6, -2.75], [2.75, 329, 2.75], STEEL);
    abox(out, 'metal', [-1.9, 363.4, -1.9], [1.9, 365, 1.9], WHITE);
  }
  const stripes = [[328.6, 335.2, RED2], [335.2, 342, WHITE], [342, 348.7, RED2], [348.7, 355.8, WHITE], [355.8, 363.6, RED2]],
    upper = [[363.6, 370.9, WHITE], [370.9, 375.7, RED], [375.7, 381.8, WHITE], [381.8, 387.6, RED], [387.6, 393, WHITE], [393, 399.1, RED]];
  for (const [y0, y1, color] of stripes) prism(out, 'paint', 1.28, y0, 1.28, y1, color);
  const n = [4, 6, 10, 14][detail];
  for (const [y0, y1, color] of upper) ring(out, 'paint', n, [y0, 1.22], [y1, 1.22], color);
  fan(out, 'paint', range(n).map((i) => at((-TURN * i) / n, 1.22, 399.1)), RED);
  prism(out, 'paint', 0.42, 399, 0.38, 403, WHITE, true);
  prism(out, 'paint', 0.09, 402.9, 0.06, 405, STEEL, true);
  if (detail < 2) return;
  // Aerials: a rack of dipoles on each face, a ladder beside them.
  const faces = (h) => square(h).map((p, i, s) => wallFace(p, s[(i + 1) % 4]));
  for (const [h, y0, y1, step] of [[2.6, 264.5, 298.5, 2.72], [2.08, 302, 326, 2.72]])
    for (const F of faces(h)) {
      const w = F.length;
      quad4(out, 'metal', F.P(w * 0.14, y0, LIFT[detail]), F.P(w * 0.2, y0, LIFT[detail]), F.P(w * 0.2, y1, LIFT[detail]), F.P(w * 0.14, y1, LIFT[detail]), STEEL);
      const count = Math.floor((y1 - y0) / step);
      for (const k of range(detail === 3 ? count : Math.floor(count / 2))) {
        const y = y0 + 0.4 + k * step * (detail === 3 ? 1 : 2);
        fbox(out, 'metal', F, w * 0.36, w * 0.8, y + 1.25, y + 1.37, 0, 0.9, STEEL, { bottom: true });
        if (detail === 3) {
          fbox(out, 'metal', F, w * 0.34, w * 0.86, y + 0.05, y + 0.13, 0, 0.1, STEEL, { bottom: true });
          fbox(out, 'metal', F, w * 0.34, w * 0.86, y + 1.9, y + 1.98, 0, 0.1, STEEL, { bottom: true });
          fbox(out, 'metal', F, w * 0.55, w * 0.62, y + 0.2, y + 1.3, 0, 0.45, STEEL, { bottom: true });
        }
      }
    }
  for (const [h, y0, count] of [[1.28, 330, 12]])
    for (const F of faces(h)) for (const k of range(count)) fbox(out, 'metal', F, 0.5, F.length - 0.5, y0 + k * 2.75, y0 + k * 2.75 + 1.5, -0.02, 0.28, k % 5 < 2 ? RED2 : WHITE, { bottom: true });
  // Panel aerials beside the platforms.
  for (const [r, y, h] of [[3.5, 302, 5.4], [2.5, 357.8, 3.6]])
    for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      abox(out, 'metal', [x * r - 0.2, y, z * r - 0.2], [x * r + 0.2, y + h, z * r + 0.2], WHITE);
      abox(out, 'metal', [Math.min(x * r, 0) - 0.06, y + h / 2, Math.min(z * r, 0) - 0.06], [Math.max(x * r, 0) + 0.06, y + h / 2 + 0.12, Math.max(z * r, 0) + 0.06], STEEL);
    }
  for (const [h, y] of [[2.95, 300.1], [2.7, 329], [1.85, 365]])
    for (const F of faces(h)) fbox(out, 'metal', F, 0, F.length, y + 0.95, y + 1.05, -0.05, 0, STEEL, { bottom: true });
}

function build(out, detail) {
  terraces(out, detail);
  podium(out, detail);
  shaft(out, detail);
  pod(out, detail);
  mast(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['stone', 'concrete', 'panel', 'glass', 'metal', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
