import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.97 },
  slab: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
};
const { axis, front, traces, grade, designOrigin } = site;
// Design u/v are offset so designOrigin (the plan centre) sits on the mapped church node.
const W = (u, y, v) => {
  const a = u - designOrigin[0],
    b = v - designOrigin[1];
  return [a * axis[0] + b * front[0], y, a * axis[1] + b * front[1]];
};
const xz = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(xz(a), xz(b));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const variation = (i) => ((i * 37 + 29 + (i % 9) * 23) % 67) / 66;
const stone = rgb('94755d'),
  red = rgb('9e7157'),
  lichen = rgb('747356'),
  pale = rgb('ad957d');
const dark = rgb('60564a'),
  brown = rgb('725744'),
  wood = rgb('6d5942'),
  grayWood = rgb('817968');

function ground(u, v) {
  const x = (u - grade.origin[0]) / grade.spacing,
    y = (v - grade.origin[1]) / grade.spacing;
  const i = Math.floor(x),
    j = Math.floor(y);
  return lerp(
    lerp(grade.values[j][i], grade.values[j][i + 1], x - i),
    lerp(grade.values[j + 1][i], grade.values[j + 1][i + 1], x - i),
    y - j,
  );
}
function section(out, f, a, b, groundA, groundB, topA, topB, w, color, ends = [false, false]) {
  const d = w * 0.5,
    l = [f.P(a, groundA, d), f.P(b, groundB, d), f.P(b, groundB, -d), f.P(a, groundA, -d)];
  const h = [f.P(a, topA, d), f.P(b, topB, d), f.P(b, topB, -d), f.P(a, topA, -d)];
  quad4(out, 'rubble', l[0], l[1], h[1], h[0], color);
  quad4(out, 'rubble', l[2], l[3], h[3], h[2], mix(color, dark, 0.11));
  quad4(out, 'rubble', h[0], h[1], h[2], h[3], mix(color, lichen, 0.42));
  if (ends[0]) quad4(out, 'rubble', l[3], l[0], h[0], h[3], color);
  if (ends[1]) quad4(out, 'rubble', l[1], l[2], h[2], h[1], color);
}
function ruinedRun(out, a, b, heights, width, seed, level) {
  const f = F(a, b),
    n = [1, 3, 6, 10][level];
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      g = ground(lerp(a[0], b[0], t), lerp(a[1], b[1], t));
    const broken = i > 0 && i < n ? (variation(i + seed) - 0.51) * 0.58 : 0;
    return [t * f.length, g - 0.59, g + lerp(heights[0], heights[1], t) + broken];
  });
  for (let i = 1; i <= n; i++) {
    const [x, y, z] = ring[i - 1],
      [u, v, w] = ring[i];
    section(out, f, x, u, y, v, z, w, width, mix(dark, red, 0.46 + variation(seed + i) * 0.42), [
      i === 1,
      i === n,
    ]);
  }
  if (!level) return;
  const height = Math.min(...heights);
  const rows = [0, 3, 7, 11][level];
  const spacing = [0, 1.55, 1.01, 0.77][level];
  for (const side of [-1, 1])
    for (let i = 0; i < rows; i++) {
      for (let x = 0.09 + (i % 2) * 0.22, j = 0; x < f.length - 0.11; x += spacing, j++) {
        const c = variation(seed + j * 13 + i * 7 + side * 17 + 19);
        if (c < 0.26) continue;
        const t = x / f.length;
        const y = ground(lerp(a[0], b[0], t), lerp(a[1], b[1], t)) + (i / rows) * height;
        const h = 0.15 + c * 0.19,
          d = side * (width * 0.5 + 0.018 * c + 0.014);
        const z = Math.min(f.length - 0.08, x + spacing * (0.44 + c * 0.49));
        const ring = [
          f.P(x, y, d),
          f.P(z, y - 0.024, d),
          f.P(z, y + h * 0.98, d),
          f.P(x + 0.015, y + h, d),
        ];
        quad4(
          out,
          'stone',
          ...(side > 0 ? ring : ring.toReversed()),
          mix(c > 0.8 ? lichen : dark, c > 0.62 ? pale : stone, 0.33 + 0.51 * c),
        );
      }
    }
}

function stairGround(u, v) {
  const { origin, spacing, values } = site.stairGround;
  const x = (u - origin[0]) / spacing;
  const z = (v - origin[1]) / spacing;
  const i = Math.floor(x);
  const j = Math.floor(z);
  return lerp(lerp(values[j][i], values[j][i + 1], x - i), lerp(values[j + 1][i], values[j + 1][i + 1], x - i), z - j);
}

function stairs(out, level) {
  const [lowLeft, lowCenter, lowRight] = traces.stairLip;
  const [highLeft, highCenter, highRight] = traces.stairHead;
  const n = level === 0 ? 3 : 5;
  const segments = level === 0 ? 5 : level === 1 ? 12 : level === 2 ? 23 : 34;
  for (let step = 0; step < n; step++) {
    const q = step / n,
      r = (step + 1) / n;
    const u0 = lerp(lowLeft[0] + 0.21, highLeft[0], q);
    const u1 = lerp(lowRight[0] - 0.64, highRight[0], q);
    const low = lerp(lowCenter[1], highCenter[1], q);
    const high = lerp(lowCenter[1], highCenter[1], r);
    for (let i = 0; i < segments; i++) {
      const t = i / segments,
        k = (i + 1) / segments;
      const u = lerp(u0, u1, t),
        v = lerp(u0, u1, k);
      const curve = (t) => 1.54 * (2 * t - 1) * (2 * t - 1);
      const a = low + curve(t),
        b = low + curve(k),
        c = high + curve(k),
        d = high + curve(t);
      const wear = (i) => (level < 2 ? 0 : (variation(i + step * 23) - 0.48) * 0.074);
      const y = stairGround(u, a) + site.stairGround.treadAtLipM + site.stairGround.treadIncrementM * step + wear(i),
        z = stairGround(v, b) + site.stairGround.treadAtLipM + site.stairGround.treadIncrementM * step + wear(i + 1);
      const p0 = W(u, y, a),
        p1 = W(v, z, b),
        p2 = W(v, z + 0.03, c),
        p3 = W(u, y + 0.03, d);
      const col = mix(brown, pale, 0.45 + 0.41 * variation(i * 2 + step * 7));
      tri(out, 'slab', p0, p3, p2, col);
      tri(out, 'slab', p0, p2, p1, col);
      quad4(out, 'rubble', p0, p1, W(v, z - site.stairGround.riserSkirtM, b), W(u, y - site.stairGround.riserSkirtM, a), mix(col, dark, 0.37));
      if (level > 1 && variation(i + step * 11) > 0.6) {
        const split = (u + v) * 0.5 + variation(i) * 0.12;
        const off = (y + z) * 0.5 + 0.034;
        quad4(
          out,
          'stone',
          W(split - 0.017, off, (a + b) * 0.5 + 0.07),
          W(split - 0.017, off, (d + c) * 0.5 - 0.07),
          W(split + 0.018, off, (d + c) * 0.5 - 0.07),
          W(split + 0.018, off, (a + b) * 0.5 + 0.07),
          mix(brown, dark, 0.33),
        );
      }
    }
  }
}

function supports(out, f, band, level) {
  if (!level) return;
  const { x, y, top, sign, width } = band;
  const foot = ([x, , z]) => [
    x,
    ground(
      x * axis[0] + z * axis[1] + designOrigin[0],
      x * front[0] + z * front[1] + designOrigin[1],
    ) - 0.04,
    z,
  ];
  const entry = foot(f.P(x, y, sign * 1.94)),
    prop = f.P(x, top, sign * 0.59);
  beam(out, 'timber', entry, prop, 0.17, 0.17, wood);
  if (level === 1) return;
  for (const shift of [-width * 0.38, width * 0.38]) {
    const a = x + shift;
    const base = foot(f.P(a, y, sign * 1.94)),
      head = f.P(a, top, sign * 0.55);
    beam(out, 'timber', base, head, 0.13, 0.16, mix(wood, grayWood, 0.26));
    beam(out, 'timber', foot(f.P(a, y, sign * 0.69)), head, 0.13, 0.16, wood);
  }
  for (const level of [0.24, 0.51, 0.77]) {
    const h = lerp(y, top, level),
      d = sign * lerp(1.94, 0.55, level);
    beam(
      out,
      'timber',
      f.P(x - width * 0.45, h, d),
      f.P(x + width * 0.45, h, d),
      0.13,
      0.14,
      grayWood,
    );
  }
  beam(
    out,
    'timber',
    f.P(x - width * 0.41, y + 0.14, sign * 1.9),
    f.P(x + width * 0.41, top - 0.15, sign * 0.6),
    0.11,
    0.13,
    mix(grayWood, wood, 0.67),
  );
  beam(
    out,
    'timber',
    f.P(x + width * 0.41, y + 0.14, sign * 1.9),
    f.P(x - width * 0.41, top - 0.15, sign * 0.6),
    0.11,
    0.13,
    mix(grayWood, wood, 0.67),
  );
}

function frontFacade(out, level) {
  const [west, middle, east] = traces.frontSupports;
  for (const [p, w, k, seed] of [
    [west, 2.95, 5.86, 13],
    [middle, 3.44, 6.48, 27],
    [east, 2.35, 4.36, 39],
  ]) {
    const a = [p[0] + w * 0.5, p[1]],
      b = [p[0] - w * 0.5, p[1]];
    ruinedRun(out, a, b, [k, k - 0.94], 1.52, seed, level);
    const f = F(a, b),
      g = ground(...p);
    if (level > 0) {
      fbox(out, 'stone', f, 0.08, w - 0.09, g - 0.21, g + 0.24, -0.78, 0.86, stone);
      fbox(out, 'stone', f, 0.04, w - 0.07, g + 1.58, g + 1.74, -0.65, 0.84, mix(stone, red, 0.57));
    }
    if (seed !== 39)
      supports(
        out,
        f,
        { x: w * 0.56, y: g + 0.09, top: g + k - 1.28, sign: 1, width: w * 0.89 },
        level,
      );
  }
  // Detached low sill remnants flank the clear raised approach.
  ruinedRun(out, [-9.51, -5.42], [-5.99, -5.3], [0.71, 0.54], 0.8, 17, level);
  ruinedRun(out, [5.34, -5.19], [10.79, -5.29], [1.09, 0.69], 0.8, 24, level);
}

function walls(out, level) {
  for (const [i, line] of [traces.westWall, traces.eastWall].entries()) {
    const height =
      i === 0
        ? [3.71, 4.65, 4.06, 3.54, 3.18, 2.22, 1.97, 1.12]
        : [3.33, 4.54, 4.81, 4.13, 2.32, 2.41, 2.76, 0.83];
    for (let j = 1; j < line.length; j++) {
      const a = line[j - 1],
        b = line[j];
      const t = [a, b].map((p, k) =>
        p.map((c, q) =>
          lerp(
            c,
            [b, a][k][q],
            ((j === 4 && i === 0) || (j === 6 && i === 1) ? 0.11 : 0.014) +
              variation(i * 6 + j + k) * 0.041,
          ),
        ),
      );
      ruinedRun(
        out,
        t[0],
        t[1],
        height.slice(j - 1, j + 1),
        i ? 0.96 : 1.18,
        i * 21 + j * 3,
        level,
      );
      if (level > 0 && j < 5) {
        const f = F(t[0], t[1]),
          m = f.length * 0.55,
          g = ground((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5);
        const h = (height[j] + height[j - 1]) * 0.5;
        fbox(
          out,
          'rubble',
          f,
          m - 0.37,
          m + 0.38,
          g - 0.4,
          g + h + 0.32 + variation(j) * 0.37,
          i ? -0.74 : -0.67,
          i ? 0.67 : 0.84,
          mix(red, dark, 0.19),
        );
        if ((i === 1 && j === 2) || (i === 0 && j === 3))
          supports(
            out,
            f,
            { x: m, y: g + 0.04, top: g + h - 0.46, sign: i ? 1 : -1, width: 1.73 },
            level,
          );
      }
    }
  }
  for (let i = 1; i < traces.rearLow.length; i++)
    ruinedRun(
      out,
      traces.rearLow[i - 1],
      traces.rearLow[i],
      [1.23 - i * 0.1, 0.46 + i * 0.1],
      0.82,
      45 + i,
      level,
    );
}

function fallen(out, level) {
  if (level < 1) return;
  const n = level === 1 ? 14 : level === 2 ? 27 : 44;
  for (let i = 0; i < n; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const region = i % 5;
    const v =
      [-7.1, 2.1, 11.0, 26.0, 38.5][region] +
      variation(i * 11 + Math.floor(i / 5) * 7 + 13) * [13.6, 15.3, 17.5, 12.8, 13.2][region];
    const u = side * (4.81 + variation(i * 7 + 4) * 3.11);
    const h = 0.21 + variation(i + 12) * 0.33,
      r = 0.2 + variation(i * 11 + 1) * 0.43;
    const z = ground(u, v) - 0.05,
      k = 6;
    const ring = Array.from({ length: k }, (_, j) => {
      const t = (j / k) * Math.PI * 2 + variation(i + 3) * 0.7;
      const m = r * (0.79 + variation(j * 3 + i) * 0.37);
      return [u + m * Math.cos(t), v + m * Math.sin(t)];
    });
    const bottom = ring.map((p) => W(p[0], z, p[1]));
    const top = ring.map((p) => W(lerp(p[0], u, 0.12), z + h, lerp(p[1], v, 0.19)));
    for (let j = 0; j < k; j++) {
      const k1 = (j + 1) % k;
      quad4(
        out,
        'rubble',
        bottom[j],
        top[j],
        top[k1],
        bottom[k1],
        mix(red, dark, variation(i + j) * 0.68),
      );
    }
    fan(out, 'rubble', top.toReversed(), mix(lichen, stone, variation(i + 6) * 0.83));
  }
}

function build(out, level) {
  stairs(out, level);
  frontFacade(out, level);
  walls(out, level);
  fallen(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
