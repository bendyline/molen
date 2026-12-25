import { readFileSync } from 'node:fs';
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cap,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = { stone: surface('foundation', 'stone_limestone_raw', 0.96) };
export const fit = JSON.parse(readFileSync(new URL('../group-fit.json', import.meta.url), 'utf8'));
const colors = palette({
  chalk: 'cec7b8',
  gray: 'a8aaa2',
  lichen: 'a4a28c',
  weathered: 'b5a997',
  iron: 'b5a087',
  joint: 'a1998a',
  back: 'b4ad9f',
  rubble: 'b2aa98',
  fresh: 'd0c5b5',
});
const mixColor = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function phase(seed, k) {
  const n = Math.imul(seed + 29, 1166989321) ^ Math.imul(k + 73, 1597334677);
  const hash = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
}
const tint = (seed, tone = colors.chalk) =>
  mixColor(tone, seed % 3 === 0 ? colors.lichen : colors.gray, 0.16 + 0.28 * phase(seed, 8));
const up = [0, 1, 0],
  turn = Math.PI * 2;
const gauss = (x) => Math.exp(-x * x);
const toWorld = (x, y, z) => [
  x * fit.rowAxis[0] + z * fit.frontAxis[0],
  y,
  x * fit.rowAxis[1] + z * fit.frontAxis[1],
];
function poly(out, points, normal, color) {
  const n = normalFor(...points);
  if (!n.every(Number.isFinite)) return;
  face(
    out,
    'stone',
    points.map((p) => toWorld(...p)),
    toWorld(...normal),
    color,
  );
}
function ring(x, z, y, w, d, bevel, seed, rough) {
  const b = Math.min(w, d) * bevel,
    hw = w / 2,
    hd = d / 2;
  const ring = [
    [-hw + b, -hd],
    [hw - b, -hd],
    [hw, -hd + b],
    [hw, hd - b],
    [hw - b, hd],
    [-hw + b, hd],
    [-hw, hd - b],
    [-hw, -hd + b],
  ];
  return ring.map(([u, v], i) => [
    x + u + (phase(seed, i * 3) - 0.5) * rough,
    y + (phase(seed, i * 3 + 1) - 0.5) * rough,
    z + v + (phase(seed, i * 3 + 2) - 0.5) * rough,
  ]);
}
function between(out, lower, upper, x, z, shade) {
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    const a = lower[i],
      b = lower[j],
      c = upper[j],
      d = upper[i];
    const n = [(a[0] + b[0]) * 0.5 - x, 0, (a[2] + b[2]) * 0.5 - z];
    poly(out, [a, b, c], n, shade);
    poly(out, [a, c, d], n, shade);
  }
}
function solidRock(out, x, y, z, w, h, d, seed, lod, shade = tint(seed)) {
  const density = Math.min(Math.min(w, h), d);
  const bevel = lod === 0 ? 0.13 : 0.105 + 0.055 * phase(seed, 32);
  const rough = Math.min(0.16, density * (lod === 0 ? 0.06 : 0.16));
  const a = ring(x, z, y, w * 0.94, d * 0.97, bevel, seed, rough);
  const b = ring(
    x + 0.024,
    z - 0.03,
    y + h * (lod === 0 ? 0.75 : 0.77),
    w,
    d,
    bevel,
    seed,
    rough * 1.25,
  );
  const c = ring(x + 0.04, z - 0.07, y + h, w * 0.91, d * 0.93, bevel, seed + 16, rough);
  if (lod < 2) {
    const take =
      lod === 0 ? (points) => [points[0], points[2], points[4], points[6]] : (points) => points;
    const lower = take(a),
      upper = take(c);
    between(out, lower, upper, x, z, shade);
    poly(out, upper, up, mixColor(shade, colors.chalk, 0.14));
    return;
  }
  between(out, a, b, x, z, shade);
  between(out, b, c, x, z, mixColor(shade, colors.fresh, 0.1));
  const center = [x + 0.035, y + h, z - 0.05];
  for (let i = 0; i < c.length; i++)
    poly(out, [c[i], c[(i + 1) % c.length], center], up, mixColor(shade, colors.chalk, 0.18));
}
function jointCourses(out, x, z, y, w, d, height, seed, lod) {
  const sections = [0, 0.24, 0.49, 0.75, 1];
  for (let i = 1; i < sections.length; i++) {
    const low = sections[i - 1],
      high = sections[i];
    const top = height * (high - low),
      base = y + low * height - 0.062;
    const narrow = i === 4 ? 0.84 : 1;
    if (lod === 0 || i === 1) {
      solidRock(out, x + 0.06 * (i % 2), base, z, w * narrow, top + 0.065, d, seed + i, lod);
    } else {
      const gap = 0.025,
        fraction = 0.38 + 0.2 * phase(seed, i);
      for (const [j, offset, span] of [
        [0, -0.5 + fraction * 0.5, fraction],
        [1, fraction * 0.5, 1 - fraction],
      ]) {
        solidRock(
          out,
          x + w * offset * narrow,
          base + 0.02 * (j === 1),
          z - (j % 2) * 0.05,
          w * span * narrow - gap,
          top + 0.06,
          d * (i === 4 ? 0.88 : 1),
          seed + i * 13 + j,
          lod,
        );
      }
    }
  }
}
function throne(out, item, index, lod) {
  const [x, z] = item.center,
    y = item.pedestalMetres,
    w = item.width,
    d = item.depth,
    h = item.height,
    seed = index * 47 + 8;
  solidRock(out, x, y - 0.05, z + 0.1, w * 1.03, 0.42, d * 1.17, seed, lod, colors.back);
  if (item.style === 'guardian') {
    jointCourses(out, x, z - 0.12, y + 0.37, w * 0.89, d * 0.83, h - 0.35, seed, lod);
    if (lod > 0)
      solidRock(out, x + w * 0.19, y + 0.26, z + d * 0.43, w * 0.37, 0.44, d * 0.39, seed + 8, lod);
    return;
  }
  if (lod === 0) {
    solidRock(out, x, y + 0.38, z - 0.23, w * 0.87, h - 0.39, d * 0.94, seed + 5, lod);
    for (const sign of [-1, 1])
      solidRock(
        out,
        x + sign * w * 0.25,
        y + 0.4,
        z + d * 0.39,
        w * 0.38,
        h * 0.39,
        d * 0.64,
        seed + 12 * sign,
        lod,
      );
    return;
  }
  const seat = 0.47 * h;
  if (lod >= 2)
    solidRock(
      out,
      x,
      y + 0.38,
      z - d * 0.21,
      w * 0.53,
      h * 0.89,
      d * 0.51,
      seed + 28,
      lod,
      colors.weathered,
    );
  jointCourses(out, x, z - d * 0.17, y + 0.35, w * 0.93, d * 0.74, h - 0.35, seed, lod);
  solidRock(
    out,
    x - 0.045,
    y + seat * 0.88,
    z + d * 0.08,
    w * 0.82,
    h * 0.22,
    d * 0.8,
    seed + 3,
    lod,
  );
  for (const sign of [-1, 1]) {
    const knee = sign * w * 0.225,
      under = y + 0.42,
      zFront = z + d * 0.42;
    solidRock(out, x + knee, under, zFront, w * 0.35, h * 0.42, d * 0.73, seed + 11 * sign, lod);
    solidRock(
      out,
      x + knee * 0.95,
      under + 0.09,
      zFront + d * 0.29,
      w * 0.44,
      0.29,
      d * 0.4,
      seed + 27 * sign,
      lod,
    );
    solidRock(
      out,
      x + sign * w * 0.437,
      under,
      z - d * 0.004,
      w * 0.14,
      h * 0.57,
      d * 0.62,
      seed + 14 * sign,
      lod,
      colors.weathered,
    );
    if (lod >= 2) {
      solidRock(
        out,
        x + sign * w * 0.444,
        y + 0.38 + h * 0.51,
        z + 0.14,
        w * 0.17,
        h * 0.13,
        d * 0.58,
        seed + 31 * sign,
        lod,
      );
      const top = y + 0.47 + h * 0.4,
        front = z + d * 0.774;
      for (let i = 0; i < (lod === 3 ? 6 : 3); i++) {
        const a = knee + (i - 2.8) * w * 0.042,
          v = 0.22 + phase(seed + i, 2) * 0.15;
        poly(
          out,
          [
            [x + a - w * 0.009, top - v, front],
            [x + a + w * 0.016, top - v * 0.73, front + 0.025],
            [x + knee + (i - 2.7) * w * 0.042, top, front],
          ],
          [0, 0, 1],
          mixColor(colors.chalk, colors.gray, 0.56),
        );
      }
    }
  }
}
function headShape(out, item, seed, lod) {
  const [x, z] = item.center,
    y = item.pedestalMetres,
    w = item.width,
    d = item.depth,
    total = item.height;
  const style = item.style;
  const beak = style === 'beak',
    fragment = style === 'fragment';
  const crown = { bare: 0.23, tiara: 0.54, broken: 0.43, bowl: 0.31, fragment: 0.07, beak: 0.06 }[
    style
  ];
  const faceH = total * (1 - crown);
  const bands = [3, 4, 14, 24][lod],
    sides = [5, 9, 16, 24][lod];
  const rows = [];
  for (let j = 0; j <= bands; j++) {
    const t = j / bands,
      h = faceH * t,
      chin = 0.64 + 0.36 * Math.sin(Math.PI * (0.18 + t * 0.65));
    const brow = 0.077 * gauss((t - 0.71) / 0.082);
    const mouth = gauss((t - 0.26) / 0.046),
      nose = gauss((t - 0.53) / 0.17);
    const row = [];
    for (let k = 0; k < sides; k++) {
      const theta = (k * turn) / sides,
        a = Math.sin(theta),
        f = Math.cos(theta);
      const smoothFront = Math.max(f, 0);
      const cut =
        Math.sin(theta * 3 + 0.14 * seed + t * 3.4) * w * 0.005 +
        Math.sin(theta * 7 - t * 4.8 + seed * 0.07) * w * 0.003;
      const roughJaw = gauss((t - 0.22) / 0.26);
      const cheeks = lod < 2 ? 0.015 : 0.053;
      const eye = gauss((Math.abs(a) - 0.35) / 0.185) * gauss((t - 0.65) / 0.083);
      const tip =
        (beak ? 0.37 : 0.21) * (fragment ? 0.08 : 1) * gauss(a / (beak ? 0.27 : 0.2)) * nose;
      const mouthCuts = fragment || beak ? 0 : mouth * 0.047 * gauss(a / 0.44);
      const mask =
        0.04 +
        smoothFront *
          (tip +
            brow +
            cheeks * gauss((Math.abs(a) - 0.49) / 0.22) * gauss((t - 0.47) / 0.19) -
            0.08 * eye -
            mouthCuts);
      const front =
        (d * 0.46 * f + mask * smoothFront) * chin +
        cut -
        0.035 * roughJaw * gauss((Math.abs(a) - 0.69) / 0.21);
      row.push([x + a * w * 0.49 * chin + cut, y + h + cut * 0.61, z + front]);
    }
    rows.push(row);
    if (j)
      between(
        out,
        rows[j - 1],
        row,
        x,
        z,
        mixColor(
          tint(seed, fragment ? colors.weathered : colors.chalk),
          colors.iron,
          0.1 + 0.16 * gauss((t - 0.48) / 0.31),
        ),
      );
  }
  const start = y + faceH - 0.03;
  const top = y + total;
  const [lowRad, upper] =
    style === 'tiara'
      ? [0.91, 0.29]
      : style === 'broken'
        ? [0.95, 0.55]
        : style === 'bowl'
          ? [0.99, 0.79]
          : [0.92, 0.78];
  const crownSteps =
    lod === 0
      ? [
          [0, lowRad],
          [1, upper],
        ]
      : [
          [0, lowRad],
          [0.129, lowRad * 0.998],
          [0.46, mix(lowRad, upper, 0.31)],
          [0.72, mix(lowRad, upper, 0.66)],
          [1, upper],
        ];
  const slant = (style === 'tiara' ? 0.16 : style === 'broken' ? -0.18 : 0.058) * w;
  const capSide = (radius, t) => {
    const ry = mix(start, top, t);
    const n = [8, 8, 16, 24][lod],
      density = Math.min(0.11, total * 0.09);
    return Array.from({ length: n }, (_, j) => {
      const a = (j * turn) / n,
        localPhase = t < 0.17 ? 0 : Math.sin(t * 12 + j * 0.29) * 0.32;
      const wear = (phase(seed + 3, j) - 0.5) * density;
      const step = Math.abs(t - 0.46) < 0.045 ? 0.044 : 0;
      const offset = t * t * slant,
        circumference = 1 + phase(seed, j + 8) * 0.053;
      return [
        x + offset + Math.sin(a) * (w * (radius - step) * 0.51) * circumference + wear,
        ry + wear * (0.24 + t) + localPhase * 0.038,
        z - 0.02 - t * 0.078 + Math.cos(a) * d * (radius - 0.011) * 0.49 + localPhase * 0.035,
      ];
    });
  };
  const caps = crownSteps.map(([t, r]) => capSide(r, t));
  for (let i = 1; i < caps.length; i++)
    between(
      out,
      caps[i - 1],
      caps[i],
      x,
      z,
      mixColor(tint(seed + 23, colors.weathered), colors.gray, 0.24 - i * 0.019),
    );
  const capB = caps.at(-1),
    vertex = [x + slant, top + 0.018, z - 0.094];
  for (let i = 0; i < capB.length; i++)
    poly(out, [capB[i], capB[(i + 1) % capB.length], vertex], up, tint(seed + 17));
  const pad = w * 0.7;
  if (lod === 0) {
    solidRock(out, x, y - 0.95, z, pad * 1.4, 0.99, d * 1.13, seed + 7, lod, colors.rubble);
  } else {
    // A bed of rock under the head, below the scattered stones.
    solidRock(out, x, y - 0.95, z, w * 0.8, 0.9, d * 0.8, seed + 7, Math.min(lod, 1), colors.rubble);
    for (let i = 0; i < [0, 4, 8, 17][lod]; i++) {
      const a = i * 2.39996;
      const off = pad * (0.33 + 0.41 * phase(seed, i));
      const w0 = 0.22 + 0.19 * phase(i, seed);
      solidRock(
        out,
        x + off * Math.sin(a),
        y - 0.25 - 0.06 * (i % 3),
        z + off * Math.cos(a),
        w0,
        0.24 + (i % 3) * 0.07,
        w0 * 0.8,
        seed + i,
        lod,
        colors.rubble,
      );
    }
  }
}
function terrace(out, lod) {
  const s = fit.shelf;
  const step = lod === 0 ? 3 : lod === 1 ? 2 : 1;
  for (let j = 0; j < s.rows.length - 1; j += step) {
    const a = s.rows[j],
      b = s.rows[Math.min(s.rows.length - 1, j + step)];
    for (let i = 0; i < a.length - 1; i += step) {
      const k = Math.min(a.length - 1, i + step);
      const tintOut = tint(i + j * 3, colors.back);
      poly(out, [a[i], a[k], b[k]], up, tintOut);
      poly(out, [a[i], b[k], b[i]], up, tintOut);
    }
  }
  // The edge of the shelf goes into the ground, for terrain that lies lower than the sampled one.
  const last = (n) => {
    const picks = [];
    for (let i = 0; i < n - 1; i += step) picks.push(i);
    return [...picks, n - 1];
  };
  const across = last(s.rows[0].length),
    along = last(s.rows.length);
  const rim = [
    ...across.map((i) => s.rows[0][i]),
    ...along.slice(1).map((j) => s.rows[j].at(-1)),
    ...across.slice(0, -1).reverse().map((i) => s.rows.at(-1)[i]),
    ...along.slice(1, -1).reverse().map((j) => s.rows[j][0]),
  ];
  const middle = rim.reduce((sum, p) => [sum[0] + p[0] / rim.length, sum[1] + p[2] / rim.length], [0, 0]);
  const down = ([x, y, z]) => [x, y - 0.9, z];
  for (const [i, a] of rim.entries()) {
    const b = rim[(i + 1) % rim.length];
    const [ox, oz] = [b[2] - a[2], a[0] - b[0]];
    const side = Math.sign(ox * ((a[0] + b[0]) / 2 - middle[0]) + oz * ((a[2] + b[2]) / 2 - middle[1]));
    poly(out, [down(a), down(b), b, a], [ox * side, 0, oz * side], tint(i, colors.back));
  }
  if (lod === 0) return;
  const tally = [0, 7, 36, 92][lod];
  for (let i = 0; i < tally; i++) {
    // Rubble spread over the shelf interior, which follows the OSM artwork-pin row.
    const x = -4.34 + phase(i + 12, 3) * 22.91,
      z = 3.07 + phase(i + 28, 11) * 9.21;
    const interval = Math.max(
      1,
      s.rows.findIndex((row) => row[0][2] > z),
    );
    const [a, b] = s.rows.slice(interval - 1, interval + 1);

    const k = Math.max(
      1,
      a.findIndex((p) => p[0] > x),
    );
    const u = (x - a[k - 1][0]) / (a[k][0] - a[k - 1][0]);
    const v = (z - a[0][2]) / (b[0][2] - a[0][2]);
    const y = mix(mix(a[k - 1][1], a[k][1], u), mix(b[k - 1][1], b[k][1], u), v);
    const w = 0.22 + 0.93 * phase(i, 12),
      h = 0.21 + 0.37 * phase(i, 27);
    solidRock(out, x, y - 0.17, z, w, h, w * 0.85, 7 + i, lod, tint(7 + i, colors.rubble));
  }
}
function build(out, lod) {
  terrace(out, lod);
  for (const [i, item] of fit.bodies.entries()) throne(out, item, i, lod);
  for (const [i, item] of fit.heads.entries()) headShape(out, item, i * 31 + 80, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
