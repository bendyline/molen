import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../platform-plan.json' with { type: 'json' };

export const surfaces = {
  board: { slot: 'roof', graph: 'wood_plain', roughness: 0.92 },
  frame: { slot: 'trim', graph: 'wood_vertical', roughness: 0.95 },
};

const [U, V] = plan.axis;
const at = (u, y, v) => [u * U[0] + v * V[0], y, u * U[1] + v * V[1]];
const { start, deckStart, deckEnd, width, low, high, risers } = plan.platform;
const step = (deckStart - start) / risers;
const rise = (high - low) / risers;
const gray = rgb('c0b9a2'),
  grayer = rgb('a4a18f'),
  sunbleached = rgb('c8c0ac'),
  under = rgb('827c6d');
const mix = (a, b, t) => a + (b - a) * t;
const shade = (color, n) => color.map((v) => v * n);
const pick = (a, b) => ((a * a * 137 + a * 1483 + b * b * 227 + b * 563 + 127) % 4789) / 4788;
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function timber(out, slot, u1, u2, y1, y2, v1, v2, c) {
  const a = at(u1, y1, v1),
    b = at(u2, y1, v1),
    d = at(u1, y1, v2),
    e = at(u2, y1, v2);
  const A = at(u1, y2, v1),
    B = at(u2, y2, v1),
    D = at(u1, y2, v2),
    E = at(u2, y2, v2);
  quad(out, slot, b, a, A, B, c);
  quad(out, slot, d, e, E, D, c);
  quad(out, slot, a, d, D, A, c);
  quad(out, slot, e, b, B, E, c);
  quad(out, slot, A, D, E, B, c);
  quad(out, slot, a, b, e, d, c);
}
function inclinedRail(out, u1, u2, y1, y2, v, width, rise, color) {
  const a = at(u1, y1, v - width / 2),
    b = at(u2, y2, v - width / 2),
    c = at(u2, y2, v + width / 2),
    d = at(u1, y1, v + width / 2);
  const A = at(u1, y1 + rise, v - width / 2),
    B = at(u2, y2 + rise, v - width / 2),
    C = at(u2, y2 + rise, v + width / 2),
    D = at(u1, y1 + rise, v + width / 2);
  quad(out, 'frame', b, a, A, B, color);
  quad(out, 'frame', d, c, C, D, color);
  quad(out, 'frame', a, d, D, A, color);
  quad(out, 'frame', c, b, B, C, color);
  quad(out, 'frame', A, D, C, B, color);
  quad(out, 'frame', a, b, c, d, color);
}
const supportLevels = new Map(
  plan.nearGroundProbes.map(({ u, v, height }) => [u + '/' + v, height]),
);
function grade(u, v) {
  const U = [start, deckStart, 0, deckEnd],
    V = [-width / 2, 0, width / 2];
  const i = Math.max(
    1,
    U.findIndex((value) => value >= u),
  );
  const a = U[i - 1],
    b = U[i];
  const p = v <= 0 ? 0 : 1;
  const c = V[p],
    d = V[p + 1];
  const x = (u - a) / (b - a),
    z = (v - c) / (d - c);
  return mix(
    mix(supportLevels.get(`${a}/${c}`), supportLevels.get(`${b}/${c}`), x),
    mix(supportLevels.get(`${a}/${d}`), supportLevels.get(`${b}/${d}`), x),
    z,
  );
}
function approach(out, rank) {
  for (let i = 0; i < risers; i++) {
    const u = start + i * step,
      v = u + step,
      top = low + (i + 1) * rise;
    const left = -width / 2,
      right = width / 2 - 0.63 * Math.max(0, 1 - i / 3);
    if (rank === 0) {
      timber(
        out,
        'board',
        u,
        v + 0.002,
        low - 0.45,
        top,
        left,
        right,
        shade(gray, 0.96 + pick(i + 1, 2) * 0.08),
      );
      continue;
    }
    timber(
      out,
      'frame',
      u + 0.008,
      u + 0.085,
      low - 0.43,
      top - 0.043,
      left + 0.013,
      right - 0.013,
      shade(grayer, 0.93 + 0.1 * pick(i + 3, 5)),
    );
    const bands = rank >= 2 ? 3 : 1;
    for (let j = 0; j < bands; j++) {
      const a = mix(u, v, j / bands),
        b = mix(u, v, (j + 1) / bands);
      timber(
        out,
        'board',
        a + (j ? 0.004 : 0),
        b - (j + 1 === bands ? 0 : 0.003),
        top - 0.06,
        top,
        left,
        right,
        shade(gray, 0.93 + pick(i + 9, j + 1) * 0.14),
      );
    }
    for (const side of [left, right - 0.105]) {
      timber(
        out,
        'frame',
        u + 0.045,
        v - 0.016,
        low - 0.43,
        top - 0.044,
        side,
        side + 0.105,
        under,
      );
    }
  }
}
function deck(out, rank) {
  const half = width / 2;
  const count = [1, 13, 23, 26][rank];
  for (let i = 0; i < count; i++) {
    const v = mix(-half, half, i / count),
      b = mix(-half, half, (i + 1) / count);
    timber(
      out,
      'board',
      deckStart,
      deckEnd,
      high - 0.074,
      high,
      v,
      b - (i === count - 1 ? 0 : 0.003),
      shade(gray, 0.94 + 0.12 * pick(i, 19)),
    );
  }
  for (const side of [-1, 1]) {
    const v = side * (half - 0.085);
    timber(
      out,
      'frame',
      deckStart,
      deckEnd,
      high - 0.285,
      high - 0.065,
      v - 0.075,
      v + 0.075,
      grayer,
    );
  }
  for (const u of [deckStart + 0.02, deckEnd - 0.085]) {
    timber(
      out,
      'frame',
      u - 0.058,
      u + 0.058,
      high - 0.255,
      high - 0.075,
      -half + 0.08,
      half - 0.08,
      grayer,
    );
  }
  const locations =
    rank === 0 ? [deckStart + 0.19, deckEnd - 0.22] : [deckStart + 0.19, 0.47, deckEnd - 0.22];
  for (const u of locations) {
    for (const v of [-half + 0.21, half - 0.21]) {
      timber(
        out,
        'frame',
        u - 0.083,
        u + 0.083,
        grade(u, v) - 0.12,
        high - 0.06,
        v - 0.089,
        v + 0.089,
        under,
      );
    }
  }
}
function rails(out, rank) {
  const v = -width / 2 + 0.214;
  const foot = start + 0.35,
    join = deckStart + 0.048;
  const railY = high + 0.9;
  for (const [u, bottom, upper] of [
    [foot, low + 0.166, low + 1.11],
    [join, high - 0.13, railY],
    [0.36, high - 0.1, railY],
    [1.69, high - 0.16, railY],
  ]) {
    timber(out, 'frame', u - 0.048, u + 0.048, bottom, upper, v - 0.047, v + 0.047, sunbleached);
  }
  inclinedRail(out, foot - 0.13, join, low + 1.1, railY, v, 0.142, 0.079, sunbleached);
  timber(out, 'frame', join - 0.024, 1.76, railY, railY + 0.079, v - 0.071, v + 0.071, sunbleached);
  if (rank > 0) {
    inclinedRail(out, foot + 0.025, join, low + 0.69, railY - 0.44, v, 0.083, 0.072, grayer);
    timber(out, 'frame', join, 1.73, railY - 0.438, railY - 0.365, v - 0.045, v + 0.045, grayer);
  }
}
function bench(out, length, start, side) {
  const v = side * (width / 2 - 0.49),
    s = high + 0.412;
  timber(out, 'board', start, start + length, s, s + 0.078, v - 0.208, v + 0.208, sunbleached);
  for (const u of [start + 0.12, start + length - 0.19]) {
    timber(out, 'frame', u - 0.046, u + 0.046, high + 0.003, s, v - 0.158, v + 0.158, grayer);
  }
}
function build(out, rank) {
  approach(out, rank);
  deck(out, rank);
  rails(out, rank);
  bench(out, 1.56, 0.29, 1);
  bench(out, 0.96, 1.05, -1);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
