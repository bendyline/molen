import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../grove-controls.json' with { type: 'json' };

export const surfaces = {
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  step: { slot: 'trim', graph: 'stone_granite', roughness: 0.93 },
  bark: { slot: 'wall', graph: 'wood_plain', roughness: 0.98 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', name: 'Meadow', roughness: 1 },
};

const colors = {
  gravel: rgb('8c8277'),
  wall: rgb('8f7d67'),
  step: rgb('9f9789'),
  bark: rgb('6e6354'),
  grass: rgb('878761'),
  shade: rgb('767a55'),
};
const [ez, nz] = site.axis;
const [cx, cz] = site.crossAxis;
const [left, north, right, south] = site.bounds;
const { count, clearWidth, riserFirst, riserLast } = site.steps;
const [center, start] = site.steps.start;
const end = site.steps.end[1];
// Match the draped path lift at both joins before rising above the host surface.
const entryY = site.steps.startElevation - site.datum + 0.437;
const lastY = entryY + (count * (riserFirst + riserLast)) / 2;
const exit = site.southPath.endStation;
const topExit = 12.8;
const half = clearWidth / 2;

const mix = (a, b, t) => a + (b - a) * t;
const saturate = (t) => Math.min(1, Math.max(0, t));
const smooth = (t) => {
  const x = saturate(t);
  return x * x * (3 - 2 * x);
};
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const scaleColor = (a, t) => a.map((v, i) => (i < 3 ? v * t : v));
const P = (u, y, v) => [cx * u + ez * v, y, cz * u + nz * v];
const delta = (a, b) => a.map((v, i) => v - b[i]);
const noise = (a, b) =>
  0.5 + 0.24 * Math.sin(0.43 * a + 1.36 * b) + 0.2 * Math.sin(0.88 * a - 0.73 * b);

function stock(u, v) {
  const { cols, rows, heights } = site.stock;
  const q = saturate((u - left) / (right - left)) * (cols - 1);
  const r = saturate((v - north) / (south - north)) * (rows - 1);
  const i = Math.min(Math.floor(q), cols - 2),
    j = Math.min(Math.floor(r), rows - 2);
  return mix(
    mix(heights[j][i], heights[j][i + 1], q - i),
    mix(heights[j + 1][i], heights[j + 1][i + 1], q - i),
    r - j,
  );
}

const stepStation = (i) => mix(start, end, 0.73 * (i / count) + 0.27 * (i / count) * (i / count));
const stepHeight = (i) =>
  entryY + i * riserFirst - ((riserFirst - riserLast) * i * (i - 1)) / (2 * (count - 1));
const shoulderY = (v) => {
  const t = saturate((v - start) / (end - start));
  return mix(entryY, lastY, t * (1.35 - 0.35 * t));
};
const exitY = stock(0, exit) + 0.447;
const pathY = (v) =>
  v <= end
    ? shoulderY(v)
    : v <= topExit
      ? lastY
      : mix(lastY, exitY, smooth((v - topExit) / (exit - topExit)));

function grassHeight(u, v) {
  const raw = stock(u, v);
  const east = u > 1.9;
  const lateral = east ? (u - 1.9) / (right - 1.9) : (1.9 - u) / (1.9 - left);
  const tapered = 1 - smooth((lateral - 0.45) / 0.55);
  const slope = saturate((v - start) / (end - start));
  const rise = smooth((v - north) / 3.5);
  const tail = 1 - smooth((v - 12.5) / (south - 12.5));
  const ridge = pathY(v) - 0.16 + 0.19 * Math.sin(Math.PI * slope) * Math.sin(0.24 * u);
  const meadow = mix(raw - 0.21, Math.max(raw + 0.035, ridge), tapered * rise * tail);
  const nearPath = 1 - smooth((Math.abs(u - center) - half - 0.14) / 2.1);
  return mix(meadow, Math.min(meadow, pathY(v) - 0.32), nearPath);
}

function meadow(out, quality) {
  const stations = [9, 15, 24, 33][quality];
  const widths = [7, 9, 13, 17][quality];
  const us = Array.from({ length: widths + 1 }, (_, i) => mix(left, right, i / widths));
  us.push(center - half, center, center + half);
  us.sort((a, b) => a - b);
  const row = (v) => us.map((u) => P(u, grassHeight(u, v), v));
  let previous = row(north);
  for (let j = 0; j < stations; j++) {
    const v = mix(north, south, (j + 1) / stations);
    const current = row(v);
    for (let i = 0; i < us.length - 1; i++) {
      const a = previous[i],
        b = current[i],
        c = current[i + 1],
        d = previous[i + 1];
      const color = tint(colors.grass, colors.shade, 0.1 + 0.43 * noise(us[i], v));
      tri(out, 'grass', a, b, c, color);
      tri(out, 'grass', a, c, d, color);
    }
    previous = current;
  }
}

function slab(out, u0, u1, v0, v1, bottom, top, slot, color) {
  const a = P(u0, top, v0),
    b = P(u0, top, v1),
    c = P(u1, top, v1),
    d = P(u1, top, v0);
  const e = P(u0, bottom, v0),
    f = P(u0, bottom, v1),
    g = P(u1, bottom, v1),
    h = P(u1, bottom, v0);
  quad4(out, slot, a, b, c, d, color);
  quad4(out, slot, e, f, b, a, color);
  quad4(out, slot, f, g, c, b, color);
  quad4(out, slot, g, h, d, c, color);
  quad4(out, slot, h, e, a, d, color);
  quad4(out, slot, h, g, f, e, color);
}

function walks(out, quality) {
  const tiles = quality === 3 ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const v0 = stepStation(i),
      v1 = stepStation(i + 1);
    const y0 = i ? stepHeight(i - 1) : entryY - 0.05;
    const y1 = stepHeight(i);
    const a = P(center - half, y1, v0),
      b = P(center - half, y1 + 0.012, v1);
    const c = P(center + half, y1 + 0.012, v1),
      d = P(center + half, y1, v0);
    quad4(out, 'gravel', a, b, c, d, scaleColor(colors.gravel, 0.92 + 0.13 * noise(i, 8)));
    const h = y1 - 0.49;
    quad4(out, 'gravel', P(center - half, h, v0), P(center - half, h, v1), b, a, colors.gravel);
    quad4(out, 'gravel', P(center + half, h, v1), P(center + half, h, v0), d, c, colors.gravel);
    if (!i || quality === 0) continue;
    for (let j = 0; j < tiles; j++) {
      const u = center + mix(-half, half, j / tiles),
        u1 = center + mix(-half, half, (j + 1) / tiles);
      slab(
        out,
        u + 0.006,
        u1 - 0.006,
        v0 - 0.035,
        v0 + 0.105,
        y0 - 0.09,
        y1 + 0.018,
        'step',
        scaleColor(colors.step, 0.88 + 0.16 * noise(i, j)),
      );
    }
  }
  slab(
    out,
    center - half,
    center + half,
    end,
    -16.18,
    lastY - 0.46,
    lastY,
    'gravel',
    colors.gravel,
  );
  slab(out, -10.7, 15, -16.18, 12.32, lastY - 0.29, lastY, 'gravel', colors.gravel);
  slab(
    out,
    center - 1.95,
    center + 1.95,
    12.32,
    topExit,
    lastY - 0.31,
    lastY,
    'gravel',
    colors.gravel,
  );
  const n = [4, 7, 12, 18][quality];
  for (let i = 0; i < n; i++) {
    const v0 = mix(topExit, exit, i / n),
      v1 = mix(topExit, exit, (i + 1) / n);
    const a = P(center - 1.95, pathY(v0), v0),
      b = P(center - 1.95, pathY(v1), v1);
    const c = P(center + 1.95, pathY(v1), v1),
      d = P(center + 1.95, pathY(v0), v0);
    quad4(out, 'gravel', a, b, c, d, colors.gravel);
    quad4(
      out,
      'gravel',
      P(center - 1.95, grassHeight(center - 1.95, v0) - 0.19, v0),
      P(center - 1.95, grassHeight(center - 1.95, v1) - 0.19, v1),
      b,
      a,
      colors.gravel,
    );
    quad4(
      out,
      'gravel',
      P(center + 1.95, grassHeight(center + 1.95, v1) - 0.19, v1),
      P(center + 1.95, grassHeight(center + 1.95, v0) - 0.19, v0),
      d,
      c,
      colors.gravel,
    );
  }
}

const wallLines = [
  [-10.74, -16.7, -2.52, -16.05],
  [2.58, -16.05, 15.08, -16.8],
  [-10.74, -16.7, -11.13, 12],
  [15.08, -16.8, 15.36, 12],
  [-11.13, 12, -2.05, 12.22],
  [2.1, 12.22, 15.36, 12],
];

function walls(out, quality) {
  const y = lastY;
  for (const [id, [u0, v0, u1, v1]] of wallLines.entries()) {
    const length = Math.hypot(u1 - u0, v1 - v0);
    const du = (u1 - u0) / length,
      dv = (v1 - v0) / length;
    const point = (d, h, w) => P(u0 + d * du - w * dv, h, v0 + d * dv + w * du);
    const block = (at, to, bottom, top, width, color) => {
      const a = point(at, top, -width),
        b = point(at, top, width);
      const c = point(to, top, width),
        d = point(to, top, -width);
      const e = point(at, bottom, -width),
        f = point(at, bottom, width);
      const g = point(to, bottom, width),
        h = point(to, bottom, -width);
      quad4(out, 'wall', a, b, c, d, color);
      quad4(out, 'wall', e, f, b, a, color);
      quad4(out, 'wall', f, g, c, b, color);
      quad4(out, 'wall', g, h, d, c, color);
      quad4(out, 'wall', h, e, a, d, color);
    };
    block(-0.24, length + 0.24, y - 0.35, y + 0.54, 0.26, scaleColor(colors.wall, 0.82));
    if (quality < 2) continue;
    for (const [course, base] of [y - 0.16, y + 0.17, y + 0.43].entries()) {
      const step = (quality === 3 ? 0.99 : 1.77) - course * 0.1;
      let from = -0.19;
      for (let i = 0; from < length + 0.16; i++) {
        const w = Math.min(length + 0.21, from + step * (0.75 + 0.44 * noise(id + course, i)));
        if (w - from <= 0.023) break;
        block(
          from,
          w - 0.016,
          base,
          base + (course === 2 ? 0.15 : 0.25) + 0.055 * noise(i, course + id),
          0.281 + 0.017 * noise(course, i + id),
          scaleColor(colors.wall, 0.83 + 0.29 * noise(i + id, course)),
        );
        from = w;
      }
    }
  }
}

function limb(out, a, b, bottom, top, sides, tintFactor) {
  const axis = normalize(delta(b, a));
  const s = normalize(cross(axis, Math.abs(axis[0]) > 0.85 ? [0, 0, 1] : [1, 0, 0]));
  const t = cross(axis, s);
  const ring = (origin, radius, i) => {
    const angle = (2 * Math.PI * i) / sides;
    return origin.map((v, j) => v + radius * (s[j] * Math.cos(angle) + t[j] * Math.sin(angle)));
  };
  for (let i = 0; i < sides; i++) {
    quad4(
      out,
      'bark',
      ring(a, bottom, i),
      ring(a, bottom, i + 1),
      ring(b, top, i + 1),
      ring(b, top, i),
      scaleColor(colors.bark, tintFactor * (0.9 + 0.15 * noise(i, tintFactor))),
    );
  }
}

function trees(out, quality) {
  const branches = [3, 5, 6, 7][quality];
  const sides = [3, 4, 6, 7][quality];
  const fanning = [0, 2, 5, 7][quality];
  const twigs = [0, 0, 1, 3][quality];
  for (const [
    i,
    {
      uv: [u, v],
    },
  ] of site.elmPoints.entries()) {
    const base = grassHeight(u, v) - 0.27;
    const h = 10.3 + 3.6 * noise(i, 5) + 0.92 * Math.cos(i * 1.27);
    const root = P(u, base, v),
      neck = P(u + 0.27 * Math.cos(i), base + 0.24 * h, v + 0.24 * Math.sin(i));
    const fork = P(u + 0.38 * Math.cos(i + 1), base + 0.39 * h, v + 0.46 * Math.sin(i + 2));
    const bark = 0.86 + 0.27 * noise(i, 12);
    limb(out, root, neck, 0.4 + 0.14 * noise(i, 11), 0.3, sides, bark);
    limb(out, neck, fork, 0.303, 0.173, sides, bark);
    for (let j = 0; j < branches; j++) {
      const a = (2 * Math.PI * j) / branches + 0.63 * i + 0.41 * noise(j, i);
      const spread = 2.35 + 3.05 * noise(j, i + 5);
      const reach = 0.64 + 0.29 * noise(i + 3, j);
      const q = (radius, relativeY, angle) =>
        P(u + radius * Math.cos(angle), base + h * relativeY, v + radius * Math.sin(angle));
      const bend = q(spread * 0.26, reach * 0.71, a - 0.18);
      const elbow = q(spread * 0.57, reach * 0.91, a + 0.06);
      const shoulder = q(spread * 0.83, reach, a + 0.15);
      if (quality === 0) {
        limb(out, j ? fork : neck, elbow, 0.17, 0.099, sides, bark);
        limb(out, elbow, shoulder, 0.102, 0.02, sides, bark);
        continue;
      }
      limb(out, j % 3 ? fork : neck, bend, 0.203 - 0.06 * noise(j, i), 0.115, sides, bark);
      limb(out, bend, elbow, 0.119, 0.075, sides, bark);
      limb(out, elbow, shoulder, 0.079, 0.037, sides, bark);
      for (let k = 0; k < fanning; k++) {
        const direction = a + (k / (fanning - 1) - 0.5) * 1.36;
        const outside = spread * (1.02 + 0.34 * noise(k + i, j));
        const attachment = k % 3 === 0 ? shoulder : k % 3 === 1 ? elbow : bend;
        const leafY = Math.min(1.12, reach + 0.07 + 0.2 * noise(i + 0.9 * j, k));
        const curved = q(outside * 0.87, leafY, direction);
        const tip = q(outside, leafY - 0.052 - 0.042 * noise(j, k), direction + 0.12);
        limb(out, attachment, curved, 0.055 + 0.02 * noise(k, j), 0.027, 3, bark);
        limb(out, curved, tip, 0.028, 0.006, 3, bark);
        for (let l = 0; l < twigs; l++) {
          const angle = direction + (l - 0.72) * 0.37;
          const far = outside * (0.92 + 0.22 * noise(k, l + i));
          const twig = q(far * 0.9, leafY + 0.075 * noise(l, j), angle);
          limb(out, curved, twig, 0.023, 0.012, 3, bark);
          limb(out, twig, q(far, leafY - 0.034, angle - 0.15), 0.013, 0.003, 3, bark);
        }
      }
    }
  }
}

function build(out, quality) {
  meadow(out, quality);
  walks(out, quality);
  walls(out, quality);
  trees(out, quality);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
