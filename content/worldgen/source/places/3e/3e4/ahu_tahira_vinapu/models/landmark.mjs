import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
};
const tau = 2 * Math.PI;
const fittedStone = rgb('777366'),
  weathered = rgb('766d5a'),
  scree = rgb('666051'),
  groundTint = rgb('7f7956');
const tint = (color, scale) => color.map((c) => c * scale);
const lerp = (a, b, t) => a + (b - a) * t;
const { axis, front, shape, grades, mainRearHeight, mainPanelOffset } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const quad = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
};

function ground(u, v) {
  const a = u + 32,
    b = v + 17,
    i = Math.floor(a),
    j = Math.floor(b),
    x = a - i,
    z = b - j;
  return lerp(
    lerp(grades[j][i], grades[j][i + 1], x),
    lerp(grades[j + 1][i], grades[j + 1][i + 1], x),
    z,
  );
}
const frontEdge = (u) =>
  lerp(shape[3][1], shape[2][1], (u - shape[3][0]) / (shape[2][0] - shape[3][0]));
const rearEdge = (u) =>
  lerp(shape[0][1], shape[1][1], (u - shape[0][0]) / (shape[1][0] - shape[0][0]));
function heightAt(u) {
  const i = Math.max(
    0,
    mainRearHeight.findLastIndex(([v]) => u >= v),
  );
  const [a, h] = mainRearHeight[i],
    [b, top] = mainRearHeight[Math.min(i + 1, mainRearHeight.length - 1)];
  return b === a ? h : lerp(h, top, Math.max(0, (u - a) / (b - a)));
}
function floor(u, v) {
  const t = Math.max(0, Math.min(1, (v - rearEdge(u)) / (frontEdge(u) - rearEdge(u))));
  return ground(u, v) + 0.19 + (heightAt(u) - 0.19) * Math.pow(1 - t, 1.77);
}

function terrace(out, level) {
  const [a, b, c, d] = shape;
  const n = [13, 17, 31, 42][level];
  const bands = [0, 0.12, 0.29, 0.55, 0.77, 1];
  const stations = [
    ...new Set([
      ...Array.from({ length: n + 1 }, (_, i) => i / n),
      ...mainRearHeight.map(([u]) => (u - a[0]) / (b[0] - a[0])).filter((t) => t > 0 && t < 1),
    ]),
  ].sort((x, y) => x - y);
  const plan = (x, t) => [0, 1].map((i) => lerp(lerp(a[i], b[i], x), lerp(d[i], c[i], x), t));
  const at = (x, t, low = false) => {
    const [u, v] = plan(x, t);
    return P(u, low ? ground(u, v) - 0.25 : floor(u, v), v);
  };
  for (let i = 1; i < stations.length; i++) {
    const x = stations[i - 1],
      z = stations[i];
    for (let j = 1; j < bands.length; j++) {
      const a0 = bands[j - 1],
        b0 = bands[j];
      quad(
        out,
        'earth',
        at(x, a0),
        at(x, b0),
        at(z, b0),
        at(z, a0),
        tint(groundTint, 0.958 + 0.04 * Math.sin(i * 2.192 + j)),
      );
    }
    quad(out, 'rubble', at(x, 0, true), at(x, 0), at(z, 0), at(z, 0, true), scree);
    quad(out, 'rubble', at(x, 1, true), at(z, 1, true), at(z, 1), at(x, 1), scree);
  }
  quad(out, 'rubble', at(0, 0, true), at(0, 1, true), at(0, 1), at(0, 0), scree);
  quad(out, 'rubble', at(1, 0, true), at(1, 0), at(1, 1), at(1, 1, true), scree);
  if (level < 2) return;
  const stride = level === 2 ? 1.1 : 0.67;
  let count = 0;
  for (let v = a[1] + 0.62; v < c[1] - 0.56; v += stride) {
    for (let u = a[0] + 0.72; u < b[0] - 0.62; u += stride) {
      count++;
      const chance = 0.5 + 0.5 * Math.sin(count * 3.815 + v * 3.89);
      if (chance > (v < -1.0 ? 0.87 : 0.57)) continue;
      const x = u + 0.26 * stride * Math.cos(count * 5.09),
        z = v + 0.32 * stride * Math.sin(count * 4.02);
      const y = floor(x, z) - 0.042;
      const radius = stride * (0.3 + 0.16 * chance);
      const n = level === 2 ? 5 : 7;
      const ring = Array.from({ length: n }, (_, i) => {
        const angle = count * 0.69 - (i * tau) / n;
        const radius0 = radius * (0.91 + 0.145 * Math.sin(count * 1.39 + i * 6.45));
        return P(x + radius0 * Math.cos(angle), y, z + radius0 * 0.84 * Math.sin(angle));
      });
      const top = P(x + 0.14 * radius, y + 0.53 * radius, z + 0.21 * radius);
      const c = tint(weathered, 0.83 + 0.18 * Math.sin(count * 4.46));
      for (let i = 0; i < n; i++) tri(out, 'rubble', ring[i], ring[(i + 1) % n], top, c);
    }
  }
}

// The two central courses use staggered polygonal seams rather than a tile grid.
// Small recessed stones survive at each end of the dressed segment.
const seam = [
  [-7.85, 0.58],
  [-6.83, 0.55],
  [-5.46, 0.485],
  [-3.59, 0.507],
  [-2.14, 0.476],
  [-0.71, 0.526],
  [1.31, 0.53],
  [2.72, 0.562],
  [4.97, 0.535],
  [6.91, 0.565],
  [8.26, 0.626],
  [10.5, 0.653],
].map(([u, y]) => [u + mainPanelOffset, y]);
const seamAt = (u) => {
  const i = Math.max(
    0,
    Math.min(
      seam.length - 2,
      seam.findLastIndex(([x]) => u >= x),
    ),
  );
  const [a, h] = seam[i],
    [b, j] = seam[i + 1];
  return lerp(h, j, Math.min(1, Math.max(0, (u - a) / (b - a))));
};
const lowerJoints = [-7.85, -6.2, -3.83, -1.37, 1.35, 3.55, 5.79, 8.6, 10.5].map(
  (u) => u + mainPanelOffset,
);
const upperJoints = [-7.85, -5.38, -2.18, 0.91, 4.28, 6.63, 8.02, 10.5].map(
  (u) => u + mainPanelOffset,
);

function faceStone(out, polygon, level, index) {
  const n = polygon.length;
  const center = [0, 1].map((j) => polygon.reduce((sum, p) => sum + p[j], 0) / n);
  const outer = (u, t, b) => {
    const v = rearEdge(u) - b + 0.065 * t;
    const y = ground(u, rearEdge(u)) - 0.11 + (heightAt(u) + 0.11) * t;
    return P(u, y, v);
  };
  const rails = polygon.map(([u, t]) => [lerp(u, center[0], 0.018), lerp(t, center[1], 0.021)]);
  const clean = rails.map(([u, t], i) => {
    const softness = level >= 2 ? 0.042 : 0.019;
    return outer(
      lerp(u, center[0], softness),
      lerp(t, center[1], softness),
      0.071 + 0.005 * Math.sin(i * 2.42 + index),
    );
  });
  const shell = rails.map(([u, t]) => outer(u, t, 0.019));
  const fill = outer(center[0], center[1], 0.076 + 0.007 * Math.sin(index * 3.78));
  const color = tint(fittedStone, 0.86 + 0.155 * Math.sin(index * 5.22));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad(out, 'basalt', shell[i], shell[j], clean[j], clean[i], color);
    tri(out, 'basalt', fill, clean[i], clean[j], tint(color, 0.985 + 0.019 * Math.cos(i * 3.69)));
  }
}

function rearMasonry(out, level) {
  const jointRows = [lowerJoints, upperJoints];
  for (let row = 0; row < jointRows.length; row++) {
    const stations = jointRows[row];
    for (let i = 1; i < stations.length; i++) {
      const left = stations[i - 1],
        right = stations[i];
      const lowL = left + 0.095 * Math.sin(i * 4.59 + row),
        lowR = right + 0.085 * Math.cos(i * 5.4 + row);
      const highL = left + 0.115 * Math.cos(i * 3.56 + row),
        highR = right + 0.096 * Math.sin(i * 3.29 + row);
      const inner = (from, to) => seam.filter(([p]) => p > from + 0.035 && p < to - 0.035);
      const lowLine =
        row === 0
          ? [
              [lowL, 0],
              [lowR, 0],
            ]
          : [[lowL, seamAt(lowL)], ...inner(lowL, lowR), [lowR, seamAt(lowR)]];
      const topLine =
        row === 0
          ? [[highL, seamAt(highL)], ...inner(highL, highR), [highR, seamAt(highR)]]
          : [
              [highL, 0.985],
              [highR, 0.992],
            ];
      faceStone(
        out,
        [...lowLine.slice(0, 1), ...topLine, ...lowLine.slice(1).reverse()],
        level,
        row * 16 + i,
      );
    }
  }
  const count = level === 0 ? 5 : level === 1 ? 8 : 12;
  for (const [start, end, phase] of [
    [shape[0][0] + 0.1, -7.82 + mainPanelOffset, 1],
    [10.48 + mainPanelOffset, shape[1][0] - 0.11, 5],
  ]) {
    for (let i = 0; i < count; i++) {
      const offset = (j) => (j === 0 || j === count ? 0 : 0.21 * Math.sin(j * 3.12 + phase));
      const a = lerp(start, end, (i + offset(i)) / count),
        b = lerp(start, end, (i + 1 + offset(i + 1)) / count);
      const h1 = 0.72 + 0.24 * Math.sin(i * 4.18 + phase),
        h2 = 0.7 + 0.24 * Math.cos(i * 3.83 + phase);
      faceStone(
        out,
        [
          [a, 0],
          [a + 0.091, h1],
          [b - 0.052, h2],
          [b, 0],
        ],
        level,
        phase + 48 + i,
      );
    }
  }
}

function build(out, level) {
  terrace(out, level);
  rearMasonry(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
