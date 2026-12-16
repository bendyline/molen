import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../salasel-plan.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  sandstone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.99 },
  earth: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.99 },
};

// U follows the mapped northwest side, toward north-east. V points across the palace.
const [U, V] = plan.axis;
const point = (u, y, v) => [u * U[0] + v * V[0], y, u * U[1] + v * V[1]];
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const mix = (a, b, t) => a + (b - a) * t;
const hashUnit = (a, b) =>
  ((a * a * 389 + a * 1153 + b * b * 871 + b * 2467 + 281) % 10369) / 10368;
const tint = (color, value) => color.map((channel) => channel * value);
const paleLime = rgb('b7a18a');
const shadedLime = rgb('a29481');
const groundStone = rgb('a7967d');
const dryCore = rgb('b69e83');
const openingShade = rgb('9d876d');
const bandColor = rgb('cbb395');

function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function grade(u, v) {
  const start = plan.baseGradeFrom;
  const i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j;
  return mix(
    mix(plan.baseGrades[j - start][i - start], plan.baseGrades[j - start][i + 1 - start], a),
    mix(
      plan.baseGrades[j + 1 - start][i - start],
      plan.baseGrades[j + 1 - start][i + 1 - start],
      a,
    ),
    b,
  );
}

// Ground photographs and the mapped outline bound these tracts. The crests describe surviving breaks,
// including the projecting outer pier and the paired taller arched shell, not a former roof.
// Aperture width and centre are model metres from the first end of each documented wall.
const walls = [
  {
    a: [1.45, -2.55],
    b: [6.3, -2.7],
    thick: 1.28,
    heights: [2.53, 3.14, 3.17, 3.45, 3.62, 4.19, 4.46, 3.59, 3.22],
    band: 2.53,
    opening: { at: 3.08, width: 0.62, sill: 1.77, spring: 2.25, rise: 0 },
  },
  {
    a: [6.37, -2.68],
    b: [6.52, 2.72],
    thick: 1.12,
    heights: [3.0, 3.26, 2.72, 2.49, 2.07],
    band: 2.56,
  },
  {
    a: [0.5, 3.18],
    b: [6.1, 3.22],
    thick: 1.17,
    heights: [2.85, 3.57, 3.96, 4.03, 3.89, 4.16, 3.77, 3.64, 3.06],
    band: 2.8,
    opening: { at: 2.48, width: 1.91, sill: 0.02, spring: 1.93, rise: 0.95 },
  },
  { a: [1.08, 3.42], b: [1.17, 6.41], thick: 0.87, heights: [2.35, 2.9, 2.62, 2.32] },
  { a: [5.92, 3.57], b: [5.98, 6.08], thick: 0.95, heights: [2.87, 3.03, 2.44, 1.7] },
  { a: [1.15, 6.61], b: [5.76, 6.54], thick: 0.88, heights: [1.14, 1.58, 2.01, 1.12, 0.64] },
  {
    a: [-7.9, -4.64],
    b: [-2.78, -4.61],
    thick: 1.24,
    heights: [2.56, 3.51, 3.38, 3.68, 3.91, 4.06, 4.25, 3.9, 4.02],
    band: 2.71,
  },
  { a: [-7.82, -4.59], b: [-7.65, 0.89], thick: 1.13, heights: [3.13, 2.61, 2.78, 1.75, 0.54] },
  { a: [-3.58, -4.2], b: [-3.32, -0.38], thick: 0.94, heights: [3.3, 2.67, 2.29, 1.85, 1.14] },
  {
    a: [-7.32, 2.41],
    b: [-1.94, 2.37],
    thick: 1.06,
    heights: [1.61, 2.7, 3.61, 3.42, 2.66, 1.56],
    opening: { at: 2.82, width: 1.41, sill: 0.04, spring: 1.42, rise: 0.78 },
  },
  { a: [-5.81, 2.65], b: [-5.65, 7.05], thick: 0.86, heights: [1.45, 1.14, 0.84, 1.05, 0.93] },
  { a: [-6.44, 7.75], b: [-1.16, 8.27], thick: 0.87, heights: [0.5, 0.89, 1.17, 0.92, 0.42] },
  { a: [7.86, -6.72], b: [8.94, -3.0], thick: 0.83, heights: [0.61, 1.69, 2.04, 1.67, 0.39] },
  { a: [7.18, -6.24], b: [3.7, -6.07], thick: 0.76, heights: [1.41, 1.26, 1.67, 0.92, 0.62] },
  { a: [1.31, -6.32], b: [-1.16, -6.23], thick: 0.71, heights: [0.5, 0.76, 1.04, 0.58] },
  { a: [-8.8, -6.18], b: [-8.29, -4.74], thick: 0.96, heights: [0.75, 1.12, 1.49, 1.03] },
];

function profile(heights, t) {
  const x = t * (heights.length - 1);
  const i = Math.min(heights.length - 2, Math.floor(x));
  return mix(heights[i], heights[i + 1], x - i);
}

function buildWall(out, wall, index, rank) {
  const [au, av] = wall.a,
    [bu, bv] = wall.b;
  const length = Math.hypot(bu - au, bv - av);
  const across = [(av - bv) / length, (bu - au) / length];
  const thickness = wall.thick / 2;
  const roomGrade = grade((au + bu) / 2, (av + bv) / 2);
  const step = [4.4, 1.48, 0.71, 0.32][rank];
  const frequency = Math.ceil(length / step);
  const stations = [0, 1, ...Array.from({ length: frequency - 1 }, (_, i) => (i + 1) / frequency)];
  for (let i = 1; i < wall.heights.length - 1; i++) {
    if (rank > 0 || i % 2 === 0 || wall.heights.length <= 6)
      stations.push(i / (wall.heights.length - 1));
  }
  const opening = wall.opening;
  const lo = opening ? (opening.at - opening.width / 2) / length : 0;
  const hi = opening ? (opening.at + opening.width / 2) / length : 0;
  if (opening) {
    const count = opening.rise ? [4, 6, 10, 14][rank] : 1;
    for (let i = 0; i <= count; i++) stations.push(mix(lo, hi, i / count));
  }
  const samples = stations
    .sort((a, b) => a - b)
    .filter((v, i, array) => i === 0 || v - array[i - 1] > 0.002);
  const p = (t, y, side) => {
    const width = thickness * (1 + 0.065 * Math.sin(7.8 * t + index));
    return point(
      mix(au, bu, t) + across[0] * width * side,
      y,
      mix(av, bv, t) + across[1] * width * side,
    );
  };
  const shape = (t) => {
    const u = mix(au, bu, t),
      v = mix(av, bv, t);
    const base = grade(u, v);
    const rough = rank > 0 ? 0.205 * (hashUnit(index + 17, Math.round(length * t * 17)) - 0.5) : 0;
    const cap = Math.max(base + 0.32, roomGrade + profile(wall.heights, t) + rough);
    return {
      low: base - 0.24,
      plinth: rank === 0 ? base - 0.24 : Math.min(cap - 0.15, base + 0.49),
      top: cap,
    };
  };
  const soffit = (t) => {
    const a = Math.abs(2 * clamp((t - lo) / (hi - lo), 0, 1) - 1);
    const vault = opening.rise * (1 - a * (0.43 + 0.57 * a));
    return roomGrade + opening.spring + vault;
  };
  const sill = roomGrade + (opening?.sill ?? 0);
  for (let i = 1; i < samples.length; i++) {
    const l = samples[i - 1],
      r = samples[i],
      s = shape(l),
      t = shape(r);
    const passage = opening && (l + r) / 2 > lo && (l + r) / 2 < hi;
    const lArch = passage ? soffit(l) : s.low,
      rArch = passage ? soffit(r) : t.low;
    const coreL = s.top - Math.min(0.49, (s.top - Math.max(s.plinth, lArch)) * 0.28);
    const coreR = t.top - Math.min(0.49, (t.top - Math.max(t.plinth, rArch)) * 0.28);
    const tone = 0.96 + 0.08 * hashUnit(index + 12, i + 5);
    const wallFace = tint(paleLime, tone);
    for (const face of [-1, 1]) {
      const side = (slot, lowL, lowR, highL, highR, color) => {
        if (highL - lowL < 0.012 || highR - lowR < 0.012) return;
        const a = p(l, lowL, face),
          b = p(r, lowR, face),
          c = p(r, highR, face),
          d = p(l, highL, face);
        if (face < 0) quad(out, slot, b, a, d, c, color);
        else quad(out, slot, a, b, c, d, color);
      };
      if (passage) {
        const left = Math.min(s.plinth, sill),
          right = Math.min(t.plinth, sill);
        side('sandstone', s.low, t.low, left, right, groundStone);
        side('lime', left, right, sill, sill, wallFace);
        side('lime', lArch, rArch, coreL, coreR, face > 0 ? shadedLime : wallFace);
      } else {
        side('sandstone', s.low, t.low, s.plinth, t.plinth, groundStone);
        side('lime', s.plinth, t.plinth, coreL, coreR, face > 0 ? shadedLime : wallFace);
      }
      side(
        'earth',
        coreL,
        coreR,
        s.top + face * 0.045,
        t.top + face * 0.045,
        tint(dryCore, 1.03 * tone),
      );
      if (rank >= 1 && wall.band !== undefined) {
        const y = roomGrade + wall.band;
        if ((!passage || Math.max(lArch, rArch) < y) && Math.min(coreL, coreR) > y + 0.18) {
          const f = face * 1.031;
          const a = p(l, y, f),
            b = p(r, y, f),
            c = p(r, y + 0.145, f),
            d = p(l, y + 0.145, f);
          if (face < 0) quad(out, 'lime', b, a, d, c, bandColor);
          else quad(out, 'lime', a, b, c, d, bandColor);
        }
      }
    }
    const crownL = p(
      l,
      s.top + 0.13 + 0.16 * hashUnit(index + 15, Math.round(length * l * 17)),
      -0.14,
    );
    const crownR = p(
      r,
      t.top + 0.13 + 0.16 * hashUnit(index + 15, Math.round(length * r * 17)),
      -0.14,
    );
    if (rank > 0) {
      quad(
        out,
        'sandstone',
        p(l, s.top - 0.045, -1),
        crownL,
        crownR,
        p(r, t.top - 0.045, -1),
        tint(groundStone, tone),
      );
      quad(
        out,
        'earth',
        crownL,
        p(l, s.top + 0.045, 1),
        p(r, t.top + 0.045, 1),
        crownR,
        tint(dryCore, tone),
      );
    } else {
      quad(
        out,
        'earth',
        p(l, s.top - 0.045, -1),
        p(l, s.top + 0.045, 1),
        p(r, t.top + 0.045, 1),
        p(r, t.top - 0.045, -1),
        tint(dryCore, tone),
      );
    }
    if (passage) {
      quad(
        out,
        'sandstone',
        p(l, lArch, -1),
        p(r, rArch, -1),
        p(r, rArch, 1),
        p(l, lArch, 1),
        openingShade,
      );
      if (sill > Math.max(s.low, t.low) + 0.04)
        quad(
          out,
          'sandstone',
          p(l, sill, 1),
          p(r, sill, 1),
          p(r, sill, -1),
          p(l, sill, -1),
          tint(groundStone, 0.96),
        );
    }
  }
  for (const t of [0, 1]) {
    const s = shape(t),
      a = p(t, s.low, -1),
      b = p(t, s.low, 1),
      c = p(t, s.top + 0.045, 1),
      d = p(t, s.top - 0.045, -1);
    if (t === 1) quad(out, 'earth', b, a, d, c, dryCore);
    else quad(out, 'earth', a, b, c, d, dryCore);
    if (rank > 0) {
      const peak = p(
        t,
        s.top + 0.13 + 0.16 * hashUnit(index + 15, Math.round(length * t * 17)),
        -0.14,
      );
      if (t === 1) tri(out, 'earth', d, peak, c, dryCore);
      else tri(out, 'earth', d, c, peak, dryCore);
    }
  }
  if (opening) {
    for (const t of [lo, hi]) {
      const a = p(t, sill, -1),
        b = p(t, sill, 1),
        c = p(t, soffit(t), 1),
        d = p(t, soffit(t), -1);
      if (t === hi) quad(out, 'sandstone', a, b, c, d, openingShade);
      else quad(out, 'sandstone', b, a, d, c, openingShade);
    }
  }
}

const spoil = [
  [-7.3, -6.3, 0.55],
  [-2.18, -4.57, 0.68],
  [7.13, -4.49, 0.8],
  [6.7, 5.2, 0.73],
  [1.77, 7.27, 0.59],
  [-6.75, 6.6, 0.94],
  [-5.63, 8.98, 0.63],
  [-7.15, 1.42, 0.52],
];

function stoneFragments(out, rank) {
  if (rank === 0) return;
  const count = [0, 3, 6, 11][rank],
    sides = rank < 3 ? 5 : 6;
  for (const [i, [u, v, range]] of spoil.entries()) {
    for (let k = 0; k < count; k++) {
      const a = i * 17 + k;
      const x = u + (hashUnit(a, 2) - 0.5) * range * 1.65;
      const z = v + (hashUnit(a, 3) - 0.5) * range * 1.65;
      const y = grade(x, z) - 0.035,
        height = 0.13 + hashUnit(a, 7) * 0.34;
      const rx = range * (0.19 + hashUnit(a, 4) * 0.51),
        rz = rx * (0.63 + hashUnit(a, 5) * 0.49);
      const hue = tint(groundStone, 0.85 + hashUnit(a, 9) * 0.28);
      const ring = Array.from({ length: sides }, (_, j) => {
        const dir = 2 * Math.PI * (j / sides + hashUnit(a, 15) * 0.3);
        return [Math.cos(dir) * rx, Math.sin(dir) * rz];
      });
      const high = (j) =>
        point(
          x + ring[j][0] * 0.71,
          y + height * (0.81 + 0.23 * hashUnit(a, j + 4)),
          z + ring[j][1] * 0.73,
        );
      const low = (j) => point(x + ring[j][0], y, z + ring[j][1]);
      for (let j = 0; j < sides; j++) {
        const next = (j + 1) % sides;
        quad(out, 'sandstone', low(j), high(j), high(next), low(next), hue);
        tri(out, 'sandstone', high(next), high(j), point(x, y + height * 1.11, z), tint(hue, 1.06));
      }
    }
  }
}

function build(out, rank) {
  for (const [index, wall] of walls.entries()) buildWall(out, wall, index, rank);
  stoneFragments(out, rank);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
