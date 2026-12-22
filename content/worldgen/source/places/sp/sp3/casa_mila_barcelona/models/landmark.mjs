import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { MATERIAL_REPEAT_METERS } from '../../../../../../../../packages/worldgen/scripts/standard-materials.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const surface = (slot, graph, roughness, metallic = 0) => ({ slot, graph, roughness, metallic });
export const surfaces = {
  stone: surface('wall', 'stone_limestone', 0.89),
  trim: surface('trim', 'stone_marble', 0.83),
  plaster: surface('wall', 'plaster_lime', 0.89),
  iron: surface('trim', 'metal_painted', 0.77, 0.17),
  glass: surface('window', 'window_punched', 0.61),
  tile: surface('roof', 'clay_fired', 0.84),
  mosaic: surface('trim', 'tile_mosaic', 0.7),
};
const C = palette({
  chalk: 'dcd1b4',
  stone: 'ccbf9f',
  sand: 'bca987',
  base: 'ac997d',
  stoneCool: 'c9bfab',
  warm: 'd5c6a9',
  cream: 'e3d6b9',
  ridge: 'd3bf99',
  plaster: 'be9d8b',
  clay: 'b29986',
  rose: 'c19280',
  brown: 'a68372',
  back: 'ad9084',
  pale: 'd5c8ac',
  sunlit: 'cbb690',
  iron: '4c4b43',
  naturalIron: '645747',
  dark: '424641',
  glass: '696d64',
  shutter: '8b866a',
  olive: '888e73',
  yellow: 'ccb275',
  blue: '96b3b9',
  moss: 'a3af83',
  warmTile: 'b98d75',
  greyTile: 'a4a299',
});
const {
  axis: [U, V],
  outline,
  wells,
  facadeStartIndex,
  facadeEndIndex,
  streetGroundProfile,
  courtFloorLevelsM,
} = JSON.parse(readFileSync(new URL('../mila-plan.json', import.meta.url), 'utf8'));
const rotate = ([x, y, z]) => [U[0] * x + V[0] * z, y, U[1] * x + V[1] * z];
const mapOut = (out) => ({
  addTriangle: (slot, ref, p, n, uv, c) =>
    out.addTriangle(slot, ref, p.map(rotate), rotate(n), uv, c),
  addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(rotate), rotate(n), uv, c),
  addConvexPolygon: (slot, ref, p, n, uv, c) =>
    out.addConvexPolygon(slot, ref, p.map(rotate), rotate(n), uv, c),
});
const base = -1.75;
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const noise = (a, b, k = 0) =>
  ((((a * 1717 + b * 283 + k * 419 + a * b * 157 + 43) % 1021) + 1021) % 1021) / 1021;
const roofHeight = (x, z) =>
  25.79 +
  0.34 * Math.cos(z * 0.164) +
  0.42 * Math.sin(x * 0.203 + z * 0.09) +
  0.22 * Math.cos(z * 0.29 - x * 0.17);

function track(points) {
  const lengths = [0];
  for (const [a, b] of pairs(points))
    lengths.push(lengths.at(-1) + Math.hypot(b[0] - a[0], b[1] - a[1]));
  const length = lengths.at(-1);
  function sample(s) {
    if (s <= 0) return points[0];
    if (s >= length) return points.at(-1);
    let lo = 0,
      hi = lengths.length - 1;
    while (lo + 1 < hi) {
      const m = (lo + hi) >>> 1;
      if (s < lengths[m]) hi = m;
      else lo = m;
    }
    const t = (s - lengths[lo]) / (lengths[lo + 1] - lengths[lo]);
    return points[lo].map((v, i) => mix(v, points[lo + 1][i], t));
  }
  function center(s) {
    if (s <= 0.025 || s >= length - 0.025) return sample(s);
    const p = sample(s),
      a = sample(s - 1.52),
      b = sample(s + 1.52);
    const c = sample(s - 0.74),
      d = sample(s + 0.74);
    const weight = Math.min(1, s / 1.5, (length - s) / 1.5);
    return p.map((x, i) => mix(x, (a[i] + b[i]) * 0.2 + (c[i] + d[i]) * 0.3, 0.83 * weight));
  }
  function normal(s) {
    const a = center(Math.max(0, s - 0.42)),
      b = center(Math.min(length, s + 0.42));
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / d, 0, -(b[0] - a[0]) / d];
  }
  return { length, sample, center, normal };
}
const street = track(outline.slice(facadeStartIndex, facadeEndIndex - 1));
const length = street.length;
const ground = (s) => {
  const i = Math.min(
    streetGroundProfile.length - 2,
    Math.floor((s / length) * (streetGroundProfile.length - 1)),
  );
  const [a, y] = streetGroundProfile[i],
    [b, h] = streetGroundProfile[i + 1];
  return mix(y, h, (s - a) / (b - a)) - 0.1;
};
function wave(s, level) {
  const t = s / length,
    k = level * 0.39;
  return (
    0.24 * Math.sin(s * 0.39 + k) +
    0.14 * Math.cos(s * 0.937 - k) +
    0.15 * Math.sin(t * Math.PI * 3.06 - 1.31) * Math.sin(t * Math.PI)
  );
}
function streetPos(s, y, d = 0) {
  const normal = street.normal(s),
    p = street.center(s);
  const taper = Math.min(1, s / 0.49, (length - s) / 0.49);
  const swell = 0.28 * Math.sin(s * 0.36 + 0.22 * y) + 0.12 * Math.cos(s * 0.65 - y * 0.14);
  const shift = (swell * 0.58 + d) * taper;
  return [p[0] + normal[0] * shift, y, p[1] + normal[2] * shift];
}
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [x, z] = points[0],
    [u, v] = points.at(-1),
    w = (u - x) * (u - x) + (v - z) * (v - z);
  if (w < 1e-8) return points;
  let index = 0,
    maximum = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b] = points[i],
      t = Math.max(0, Math.min(1, ((a - x) * (u - x) + (b - z) * (v - z)) / w));
    const d = Math.hypot(a - mix(x, u, t), b - mix(z, v, t));
    if (d > maximum) {
      maximum = d;
      index = i;
    }
  }
  if (maximum <= tolerance) return [points[0], points.at(-1)];
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance),
  ];
}
function smoothRoofPoints(lod) {
  const count = [19, 45, 84, 116][lod],
    out = [];
  for (let i = 0; i <= count; i++) {
    const s = (length * i) / count,
      xz = streetPos(s, 25.7);
    out.push([xz[0], xz[2]]);
  }
  const back = [...outline.slice(facadeEndIndex - 1), ...outline.slice(0, facadeStartIndex + 1)];
  const refined = lod === 0 ? simplify(back, 0.42) : lod === 1 ? simplify(back, 0.11) : back;
  return [...out, ...refined.slice(0, -1)];
}
function area(r) {
  return r.reduce((s, [x, z], i) => {
    const [a, b] = r[(i + 1) % r.length];
    return s + x * b - a * z;
  }, 0);
}
function deck(out, slot, outer, holes, height, color) {
  const loops = [outer, ...holes],
    points = loops.flat();
  const indices = earcut(
    points.flat(),
    holes.map((_, i) => loops.slice(0, i + 1).reduce((n, r) => n + r.length, 0)),
  );
  for (let i = 0; i < indices.length; i += 3) {
    const tri = indices.slice(i, i + 3).map((k) => {
      const [x, z] = points[k];
      return [x, height(x, z), z];
    });
    const c = Array.isArray(color) ? color : color(tri, i / 3);
    face(out, slot, tri, up, c);
  }
}
function panel(out, slot, F, a, b, bot, top, d, color, n = F.normal) {
  const p = F.p;
  face(out, slot, [p(a, bot, d), p(b, bot, d), p(b, top, d), p(a, top, d)], n, color);
}
function pane(out, points, n, c) {
  const [u, v] = MATERIAL_REPEAT_METERS.window_punched;
  out.addQuad(
    'glass',
    'metric:uv',
    points,
    n,
    [
      [0.28 * u, 0.24 * v],
      [0.66 * u, 0.24 * v],
      [0.66 * u, 0.66 * v],
      [0.28 * u, 0.66 * v],
    ],
    c,
  );
}
function span(out, slot, a, b, low, high, d, color, divisions = 1) {
  const N = street.normal((a + b) * 0.5);
  for (let i = 0; i < divisions; i++) {
    const l = mix(a, b, i / divisions),
      r = mix(a, b, (i + 1) / divisions);
    face(
      out,
      slot,
      [
        streetPos(l, low(l), d),
        streetPos(r, low(r), d),
        streetPos(r, high(r), d),
        streetPos(l, high(l), d),
      ],
      N,
      color,
    );
  }
}
function cornice(out, a, b, level, height, lod, depth, highlight) {
  const count = Math.max(1, Math.ceil((b - a) / [3.35, 2.35, 1.67, 0.96][lod]));
  const profile = (s, dy, d) => streetPos(s, height + wave(s, level) + dy, d);
  for (let i = 0; i < count; i++) {
    const l = mix(a, b, i / count),
      r = mix(a, b, (i + 1) / count);
    const fl = profile(l, 0, depth),
      fr = profile(r, 0, depth),
      bl = profile(l, -0.35, depth - 0.08),
      br = profile(r, -0.35, depth - 0.08);
    const target = street.normal((l + r) * 0.5);
    face(out, 'trim', [bl, br, fr, fl], target, highlight);
    if (lod > 0) {
      face(
        out,
        'trim',
        [fl, fr, profile(r, 0.112, 0.008), profile(l, 0.112, 0.008)],
        up,
        tint(highlight, C.cream, 0.24),
      );
      face(
        out,
        'stone',
        [bl, profile(l, -0.43, 0.03), profile(r, -0.43, 0.03), br],
        [0, -1, 0],
        C.stoneCool,
      );
    }
  }
}

function railing(out, a, b, y, lod, index) {
  const p = (t, h, extra = 0) =>
    streetPos(
      mix(a, b, t),
      y + h + wave(mix(a, b, t), index),
      0.54 + 0.18 * Math.sin(t * Math.PI) + extra,
    );
  const n = street.normal((a + b) * 0.5);
  if (lod === 0) {
    face(out, 'iron', [p(0, 0.065), p(1, 0.12), p(1, 0.61), p(0, 0.54)], n, C.naturalIron);
    return;
  }
  const steps = [0, 2, 4, 9][lod];
  for (let i = 0; i < steps; i++) {
    const l = i / steps,
      r = (i + 1) / steps;
    const crown = (t) => 0.67 + 0.12 * Math.cos(t * 13.6 + index) + 0.077 * Math.sin(t * 31);
    const a = p(l, crown(l)),
      b = p(r, crown(r));
    face(out, 'iron', [a, b, p(r, crown(r) - 0.062), p(l, crown(l) - 0.063)], n, C.iron);
    const s = (i + 0.49) / steps,
      t = s + 0.035 * (noise(i, index, 3) - 0.5);
    const stem = p(s, 0.055),
      tip = p(t, crown(t) - 0.026),
      middle = p(s - 0.039 * Math.sin(i * 2.3), 0.3, 0.035);
    if (lod === 3) {
      const move = (p) => [p[0] + n[2] * 0.047, p[1] + 0.011, p[2] - n[0] * 0.047];
      face(out, 'iron', [stem, middle, move(middle), move(stem)], n, C.iron);
      face(out, 'iron', [middle, tip, move(tip), move(middle)], n, C.iron);
    }
    const d = 0.025 + noise(index, i, 9) * 0.038;
    face(
      out,
      'iron',
      [
        p(t - d, 0.255, 0.075),
        p(t + 0.008, 0.42, 0.128),
        p(t + d, 0.536, 0.059),
        p(t + 0.012, 0.348, 0.04),
      ],
      n,
      i % 3 ? C.iron : C.naturalIron,
    );
    if (lod > 1) {
      const k = s + Math.min(0.093, (1 - s) * 0.55),
        h = 0.17 + 0.2 * noise(i, index, 8);
      face(
        out,
        'iron',
        [
          p(s - 0.013, h),
          p(s + 0.063, h + 0.06, 0.06),
          p(k, h + 0.253, 0.071),
          p(s + 0.04, h + 0.13, 0.05),
        ],
        n,
        C.iron,
      );
    }
  }
}
function windowOpening(out, a, b, low, high, lod, seed, gate = false) {
  const n = street.normal((a + b) * 0.5);
  const bottom = low((a + b) * 0.5);
  const head = high((a + b) * 0.5),
    shade = gate ? C.dark : seed % 4 === 0 ? C.shutter : C.glass;
  const get = (s, y, d = -0.39) => streetPos(s, y, d);
  if (lod === 0) {
    span(out, 'glass', a, b, low, high, 0.035, shade);
    return;
  }
  const rise = gate ? 0.7 : 0.13 + (seed % 3) * 0.048;
  const rows = gate ? [0, 5, 8, 10][lod] : [0, 3, 4, 5][lod];
  for (let i = 0; i < rows; i++) {
    const f = i / rows,
      g = (i + 1) / rows,
      l = mix(a, b, f),
      r = mix(a, b, g);
    const y1 = head + Math.sin(Math.PI * f) * rise,
      y2 = head + Math.sin(Math.PI * g) * rise;
    const A = get(l, y1),
      B = get(r, y2);
    face(out, gate ? 'iron' : 'glass', [get(l, head - 0.13), get(r, head - 0.13), B, A], n, shade);
    face(
      out,
      'stone',
      [A, B, get(r, y2, 0.022), get(l, y1, 0.022)],
      [0, -1, 0],
      gate ? C.base : C.stone,
    );
    face(
      out,
      'trim',
      [get(l, y1, 0.026), get(r, y2, 0.026), get(r, y2 + 0.09, 0.037), get(l, y1 + 0.09, 0.037)],
      n,
      C.stone,
    );
  }
  const points = [get(a, bottom), get(b, bottom), get(b, head), get(a, head)];
  face(
    out,
    'trim',
    [get(a, bottom, 0.009), get(b, bottom, 0.009), points[1], points[0]],
    up,
    C.stoneCool,
  );
  if (gate || seed % 4 === 0) face(out, 'iron', points, n, shade);
  else pane(out, points, n, shade);
  for (const [i, s] of [a, b].entries()) {
    const ay = get(s, bottom),
      hy = get(s, head),
      AY = get(s, bottom, 0.03),
      HY = get(s, head, 0.03);
    const outward = [n[2] * (i === 0 ? 1 : -1), 0, -n[0] * (i === 0 ? 1 : -1)];
    face(out, 'stone', [ay, hy, HY, AY], outward, C.stoneCool);
  }
  if (lod > 1) {
    const m = gate ? 7 : seed % 5 === 0 ? 2 : 3;
    for (let i = 1; i < m; i++) {
      const s = mix(a, b, i / m),
        w = gate ? 0.044 : 0.031;
      face(
        out,
        'iron',
        [
          get(s - w, bottom + 0.04, -0.32),
          get(s + w, bottom + 0.04, -0.32),
          get(s + w, head + 0.057, -0.32),
          get(s - w, head + 0.057, -0.32),
        ],
        n,
        gate ? C.naturalIron : C.olive,
      );
    }
    if (gate)
      for (let i = 0; i < 8; i++) {
        const h = mix(bottom + 0.28, head - 0.18, (i + 0.5) / 8),
          s = mix(a, b, noise(seed, i) * 0.59 + 0.2),
          rx = (b - a) * 0.15;
        face(
          out,
          'iron',
          [
            get(s - rx, h, -0.29),
            get(s, h - 0.17, -0.29),
            get(s + rx, h, -0.29),
            get(s, h + 0.19, -0.29),
          ],
          n,
          C.iron,
        );
      }
  }
}
function nearestOnStreet(x, z) {
  let best = 0,
    dist = Infinity;
  for (let i = 0; i <= 288; i++) {
    const s = (length * i) / 288,
      p = street.center(s),
      d = Math.hypot(p[0] - x, p[1] - z);
    if (d < dist) {
      best = s;
      dist = d;
    }
  }
  return best;
}
const doors = [
  [23.93, -10.37],
  [17.56, 14.96],
].map((p) => nearestOnStreet(...p));
function frontFacade(out, lod) {
  const levels = [4.28, 7.61, 10.71, 13.79, 16.86, 19.95, 22.91];
  const count = 33;
  const lengthPerBay = length / count;
  const limits = Array.from({ length: count + 1 }, (_, i) => i * lengthPerBay)
    .filter((s) => doors.every((door) => Math.abs(door - s) > 2.16))
    .concat(doors.flatMap((door) => [door - 1.89, door + 1.89]))
    .sort((a, b) => a - b);
  for (let floor = 0; floor <= levels.length; floor++) {
    const low = (s) => (floor === 0 ? ground(s) : levels[floor - 1] + wave(s, floor - 1) + 0.09);
    const high = (s) =>
      floor === levels.length
        ? roofHeight(...street.center(s)) + 0.015
        : levels[floor] + wave(s, floor);
    if (lod === 0) {
      span(out, 'stone', 0, length, low, high, 0, floor % 2 ? C.stone : C.chalk, 23);
    }
    for (const [[l, r], i] of pairs(limits).map((p, i) => [p, i])) {
      const bay = r - l,
        mid = (l + r) * 0.5;
      const gate = floor === 0 && doors.some((s) => Math.abs(s - mid) < 0.09);
      const spanW = gate
        ? 1.64
        : bay *
          (floor === levels.length
            ? 0.12 + noise(i, floor, 6) * 0.1
            : 0.25 + noise(i, floor, 6) * 0.115);
      const A = Math.max(l + 0.075, mid - spanW),
        B = Math.min(r - 0.075, mid + spanW);
      const floorBottom = low(mid),
        floorTop = high(mid);
      const winBottom =
        floor === 0
          ? floorBottom + 0.085
          : floorBottom + (floor === levels.length ? (floorTop - floorBottom) * 0.39 : 0.34);
      const winTop =
        floor === 0
          ? floorTop - (gate ? 0.82 : 0.53)
          : floorTop - (floor === levels.length ? (floorTop - floorBottom) * 0.35 : 0.57);
      const k = floor * 193 + i;
      const stone = tint(
        C.chalk,
        [C.sand, C.stoneCool, C.warm][k % 3],
        0.19 + noise(i, floor, 8) * 0.29,
      );
      const part = (a, b, low, high, d = 0.0) => {
        if (b > a + 0.008) span(out, 'stone', a, b, low, high, d, stone, 1);
      };
      const y0 = () => winBottom,
        y1 = () => winTop;
      if (lod > 0) {
        part(l, A, low, y0);
        part(B, r, low, y0);
        part(l, A, y0, y1);
        part(B, r, y0, y1);
        const cut = [0, 3, 4, 5][lod],
          ht = gate ? 0.7 : 0.13 + (k % 3) * 0.048;
        for (let j = 0; j < cut; j++) {
          const t = j / cut,
            u = (j + 1) / cut,
            s = mix(A, B, t),
            w = mix(A, B, u);
          const Y = (x) => winTop + ht * Math.sin(Math.PI * ((x - A) / (B - A)));
          part(s, w, low, y0);
          part(s, w, Y, high);
        }
        part(l, A, y1, high);
        part(B, r, y1, high);
      }
      windowOpening(out, A, B, y0, y1, lod, k, gate);
      if (floor > 0 && floor < levels.length && (i + 2 * floor) % 5 !== 0) {
        const dist = lod === 0 ? bay * 0.3 : bay * 0.46;
        railing(out, mid - dist, mid + dist, levels[floor - 1], lod, floor - 1 + i * 3);
      }
    }
    if (floor < levels.length)
      cornice(
        out,
        0,
        length,
        floor,
        levels[floor],
        lod,
        lod === 0 ? 0.32 : floor === 0 ? 0.39 : 0.64,
        floor % 2 ? C.cream : C.stone,
      );
  }
  span(out, 'stone', 0, length, () => base, ground, 0, C.base, [16, 26, 34, 48][lod]);
}
function simplifiedFacade(out, lod) {
  const levels = [4.28, 7.61, 10.71, 13.79, 16.86, 19.95, 22.91];
  const columns = [10, 22, 30][lod],
    bay = length / columns;
  const n = [13, 25, 35][lod],
    dark = C.glass;
  for (let floor = 0; floor <= levels.length; floor++) {
    const low = (s) => (floor === 0 ? ground(s) : levels[floor - 1] + wave(s, floor - 1) + 0.055);
    const high = (s) =>
      floor === levels.length
        ? roofHeight(...street.center(s)) + 0.035
        : levels[floor] + wave(s, floor);
    const material = floor === 0 ? C.sand : floor % 2 ? C.chalk : C.stone;
    span(out, 'stone', 0, length, low, high, 0.007, material, n);
    for (let i = 0; i < columns; i++) {
      const s = bay * (i + 0.5),
        top = high(s),
        bot = low(s);
      const winBottom = bot + (top - bot) * (floor === 7 ? 0.42 : floor === 0 ? 0.1 : 0.2);
      const winTop = top - (top - bot) * (floor === 7 ? 0.22 : 0.17);
      const w = bay * (floor === 7 ? 0.16 : floor === 0 ? 0.35 : 0.24 + noise(i, floor, 6) * 0.1);
      const p = (u, y, d = 0.085) => streetPos(u, y, d);
      pane(
        out,
        [p(s - w, winBottom), p(s + w, winBottom), p(s + w, winTop), p(s - w, winTop)],
        street.normal(s),
        (i + floor) % 5 === 2 ? C.shutter : dark,
      );
      if (lod === 2) {
        const n = street.normal(s);
        face(
          out,
          'trim',
          [
            p(s - w - 0.054, winBottom - 0.1, 0.12),
            p(s + w + 0.055, winBottom - 0.1, 0.12),
            p(s + w + 0.055, winBottom + 0.036, 0.08),
            p(s - w - 0.054, winBottom + 0.036, 0.08),
          ],
          n,
          C.stoneCool,
        );
        face(
          out,
          'iron',
          [
            p(s - 0.03, winBottom, 0.11),
            p(s + 0.03, winBottom, 0.11),
            p(s + 0.03, winTop, 0.11),
            p(s - 0.03, winTop, 0.11),
          ],
          n,
          C.olive,
        );
      }
      if (
        floor > 0 &&
        floor < 7 &&
        lod > 0 &&
        (i + floor) % [1, 3, 4][lod] !== 0 &&
        (lod === 2 || i % 2 === 0)
      ) {
        const dist = bay * 0.37;
        railing(out, s - dist, s + dist, levels[floor - 1], lod, floor - 1 + i * 3);
      }
    }
    if (floor < levels.length) {
      const step = lod === 0 ? 9.7 : lod === 1 ? 6.4 : 4.3;
      const count = Math.ceil(length / step);
      const y = (s) => levels[floor] + wave(s, floor);
      const b = (s) => y(s) - 0.31;
      span(out, 'trim', 0, length, b, y, lod === 0 ? 0.28 : 0.445, C.cream, count);
      if (lod === 2)
        for (let i = 0; i < count; i++) {
          const a = (length * i) / count,
            b = (length * (i + 1)) / count;
          face(
            out,
            'trim',
            [
              streetPos(a, y(a), 0.445),
              streetPos(b, y(b), 0.445),
              streetPos(b, y(b) + 0.055, 0.008),
              streetPos(a, y(a) + 0.055, 0.008),
            ],
            up,
            C.stoneCool,
          );
        }
    }
  }
  span(out, 'stone', 0, length, () => base, ground, 0, C.base, n);
}
function rearAndCourts(out, lod) {
  const rearPoints = [
    ...outline.slice(facadeEndIndex - 2),
    ...outline.slice(0, facadeStartIndex + 1),
  ];
  const back = track(rearPoints),
    sections = [15, 25, 38, 49][lod];
  const section = (s, y, d = 0) => {
    const q = back.center(s),
      N = back.normal(s);
    const g = Math.min(1, s / (back.length * 0.08), (back.length - s) / (back.length * 0.08));
    const swell = (0.19 * Math.sin(s * 0.42 - y * 0.18) + d) * g;
    return [q[0] + N[0] * swell, y, q[1] + N[2] * swell];
  };
  for (let i = 0; i < sections; i++) {
    const a = (i * back.length) / sections,
      b = ((i + 1) * back.length) / sections,
      x = (a + b) * 0.5;
    const ah = roofHeight(...back.center(a)),
      bh = roofHeight(...back.center(b)),
      n = back.normal(x);
    face(
      out,
      'plaster',
      [section(a, base), section(b, base), section(b, bh), section(a, ah)],
      n,
      C.back,
    );
    if (lod > 0 && x > 10 && x < back.length - 20 && (lod !== 1 || i % 2 === 0))
      for (let level = 0; level < 6; level++) {
        const bot = 3.35 + level * 3.14 + 0.12 * Math.sin(x * 1.2),
          top = bot + 2.04,
          width = (b - a) * 0.33,
          y = bot - 0.2;
        pane(
          out,
          [
            section(x - width, bot, 0.05),
            section(x + width, bot, 0.05),
            section(x + width, top, 0.05),
            section(x - width, top, 0.05),
          ],
          n,
          C.glass,
        );
        const m = lod > 1 ? 0.48 : 0.16,
          color = tint(C.plaster, C.rose, 0.34);
        face(
          out,
          'trim',
          [
            section(a, y - 0.21, m),
            section(b, y - 0.19, m),
            section(b, y + 0.03, m),
            section(a, y + 0.04, m),
          ],
          n,
          color,
        );
        if (lod === 3) {
          const A = section(a, y + 0.04, m),
            B = section(b, y + 0.03, m);
          face(
            out,
            'trim',
            [A, B, section(b, y + 0.03, 0.01), section(a, y + 0.04, 0.01)],
            up,
            C.plaster,
          );
          const segments = lod === 3 ? 11 : 6;
          for (let j = 0; j < segments; j++) {
            const l = mix(a, b, j / segments),
              r = mix(a, b, (j + 1) / segments),
              c = (l + r) * 0.5;
            face(
              out,
              'iron',
              [
                section(l, y + 0.072, m),
                section(c, y + 0.05, m),
                section(r, y + 0.58, m),
                section(c, y + 0.6, m),
              ],
              n,
              C.iron,
            );
          }
        }
      }
  }
  for (const [k, loop] of wells.entries()) {
    const floor = courtFloorLevelsM[k] - 0.13;
    const samples = lod === 0 ? loop.filter((_, i) => i % 2 === 0) : loop;
    const palette = [C.rose, C.plaster, C.clay, C.sand];
    for (const [[a, b], i] of pairs(closed(samples)).map((p, i) => [p, i])) {
      const F = edge(a, b, Math.sign(area(samples)) * -1),
        p = F.p,
        w = F.length;
      const h1 = roofHeight(...a),
        h2 = roofHeight(...b);
      face(
        out,
        'plaster',
        [p(0, floor), p(w, floor), p(w, h2), p(0, h1)],
        F.normal,
        palette[(i + k) % palette.length],
      );
      if ((lod > 1 && w > 0.42) || (lod === 1 && i % 2 === 0 && w > 0.8))
        for (let floor = 0; floor < (lod === 1 ? 5 : 7); floor++) {
          const y = 2.13 + floor * 3.11,
            bottom = y + 0.02,
            top = y + 2.28;
          const step = Math.max(1, Math.round(w / 2.12));
          for (let j = 0; j < step; j++) {
            const c = ((j + 0.5) * w) / step,
              d = (w / step) * 0.33;
            pane(
              out,
              [
                p(c - d, bottom, 0.025),
                p(c + d, bottom, 0.025),
                p(c + d, top, 0.025),
                p(c - d, top, 0.025),
              ],
              F.normal,
              floor === 0 ? C.yellow : C.glass,
            );
            if (lod > 1) {
              panel(
                out,
                'trim',
                F,
                c - d,
                c + d,
                bottom - 0.085,
                bottom + 0.018,
                0.13,
                floor > 3 ? C.blue : C.warm,
              );
              panel(out, 'iron', F, c - 0.04, c + 0.04, bottom, top, 0.041, C.olive);
            }
          }
          if (lod === 3) {
            panel(
              out,
              'trim',
              F,
              0,
              w,
              y - 0.24,
              y - 0.04,
              0.068,
              floor > 3 ? C.blue : palette[(i + 1) % palette.length],
            );
          }
        }
    }
    deck(out, 'tile', samples, [], () => floor, tint(C.greyTile, C.clay, 0.4));
  }
}

function roofEdge(out, lod, roof) {
  const count = roof.length,
    tone = [C.cream, C.chalk, C.cream, C.warm],
    sign = Math.sign(area(roof));
  for (let i = 0; i < count; i++) {
    const a = roof[i],
      b = roof[(i + 1) % count],
      F = edge(a, b, sign);
    const h = roofHeight(...a),
      k = roofHeight(...b);
    const swell = ([x, z]) => 0.49 + 0.49 * (0.5 + 0.5 * Math.sin(x * 0.45 + z * 0.264));
    const a1 = swell(a),
      b1 = swell(b);
    const r = F.length,
      d = lod > 0 ? 0.115 : 0.065;
    if (r < 0.035) continue;
    const P = F.p;
    face(
      out,
      'plaster',
      [P(0, h - 0.43), P(r, k - 0.43), P(r, k + b1), P(0, h + a1)],
      F.normal,
      tone[i % 4],
    );
    if (lod > 0) {
      face(
        out,
        'trim',
        [P(0, h + a1), P(r, k + b1), P(r, k + b1, d), P(0, h + a1, d)],
        up,
        C.cream,
      );
    }
    if (lod === 3 && r > 0.38 && i % 3 !== 0) {
      const t = 0.3 + 0.4 * noise(i, 1),
        y = mix(h + a1, k + b1, t) - 0.18;
      panel(out, 'mosaic', F, r * t - 0.12, r * t + 0.13, y - 0.22, y - 0.08, 0.016, C.pale);
    }
  }
}
function courtParapet(out, lod) {
  if (lod < 2) return;
  for (const ring of wells)
    for (const [a, b] of pairs(closed(ring))) {
      const E = edge(a, b),
        P = E.p;
      if (E.length < 0.12) continue;
      const y = roofHeight(...a),
        h = roofHeight(...b);
      face(
        out,
        'trim',
        [P(0, y - 0.035), P(E.length, h - 0.035), P(E.length, h + 0.69), P(0, y + 0.69)],
        E.normal,
        C.cream,
      );
      face(
        out,
        'trim',
        [
          P(0, y + 0.69),
          P(E.length, h + 0.69),
          P(E.length, h + 0.72, -0.19),
          P(0, y + 0.72, -0.19),
        ],
        up,
        C.cream,
      );
    }
}
function towerCell(out, x, z, height, r, lod, phase = 0, stairs = false) {
  const n = stairs ? [5, 7, 10, 21][lod] : [4, 6, 8, 15][lod];
  const shape = stairs
    ? [
        [0, 1.02],
        [0.1, 1.13],
        [0.25, 1.11],
        [0.4, 0.91],
        [0.52, 0.98],
        [0.67, 0.77],
        [0.8, 0.61],
        [0.92, 0.47],
        [0.98, 0.32],
        [1, 0.185],
      ]
    : [
        [0, 1],
        [0.08, 0.99],
        [0.23, 0.83],
        [0.41, 0.92],
        [0.61, 0.84],
        [0.73, 0.77],
        [0.81, 0.88],
        [0.86, 0.77],
        [0.94, 0.48],
        [1, 0.14],
      ];
  const bands =
    lod === 0
      ? shape.filter((_, i) => [0, 6, 9].includes(i))
      : lod < 3
        ? shape.filter((_, i) => [0, 1, 3, 6, 8, 9].includes(i))
        : shape;
  const base = roofHeight(x, z) - 0.07;
  const ring = (t, p) =>
    radialRing(base + t * height, r * p, r * p, n).map(([a, b, c], i) => {
      const ang = (i * 2 * Math.PI) / n,
        q = 1 + 0.12 * Math.sin((stairs ? 4 : 3) * ang + phase + t * 7);
      const swirl = 0.18 * r * Math.sin(t * Math.PI);
      return [
        x + a * q + swirl * Math.sin(t * 4 + phase),
        b + 0.09 * Math.sin(ang * 2 + t * 9) * Math.sin(Math.PI * t),
        z + c * q + swirl * Math.cos(t * 4 + phase),
      ];
    });
  const trim = stairs ? C.cream : phase % 2 ? C.sand : C.sunlit;
  loft(
    out,
    stairs ? 'mosaic' : 'trim',
    bands.map(([t, p]) => ring(t, p)),
    trim,
  );
  if (lod > 1) {
    const t = stairs ? 0.65 : 0.785,
      p = roofHeight(x, z) + height * t;
    const at = x + r * 0.07;
    const doors = stairs ? 2 : 3;
    for (let j = 0; j < doors; j++) {
      const a = phase + (j * 2 * Math.PI) / doors,
        k = Math.cos(a),
        l = Math.sin(a);
      const depth = r * (stairs ? 0.84 : 0.79),
        h = stairs ? 0.68 : 0.31,
        w = stairs ? 0.265 : 0.205;
      const normal = [k, 0, l],
        c = [at + k * depth, p, z + l * depth];
      const P = (u, v) => [c[0] - l * u, c[1] + v, c[2] + k * u];
      const cut = [
        P(-w, -h),
        P(w, -h),
        P(w, -0.06),
        P(0.55 * w, 0.38 * h),
        P(0, 0.57 * h),
        P(-0.55 * w, 0.38 * h),
        P(-w, -0.06),
      ];
      face(out, 'iron', cut, normal, C.dark);
      if (stairs && lod === 3)
        for (const s of [-1, 1]) {
          const x = P(s * w, -h),
            y = P(s * w - 0.07, 0.34 * h);
          beam(out, 'trim', x, y, 0.054, 0.078, C.cream);
        }
    }
  }
  if (lod > 1 && stairs) {
    const twist = lod === 3 ? 28 : 15;
    const stripes = Array.from({ length: twist }, (_, i) => {
      const t = i / (twist - 1),
        ang = phase + t * Math.PI * 3.26;
      const a = Math.cos(ang),
        b = Math.sin(ang),
        d = r * (1.15 - 0.36 * t);
      return [x + a * d, base + height * (0.23 + t * 0.7), z + b * d];
    });
    for (const [i, [a, b]] of pairs(stripes).entries()) {
      const raised = (p) => [p[0], p[1] + 0.13, p[2]];
      face(
        out,
        'mosaic',
        [a, b, raised(b), raised(a)],
        [a[0] - x, 0, a[2] - z],
        i % 3 ? C.cream : C.pale,
      );
    }
  }
}
function roofFittings(out, lod) {
  const stairs = [
    [-4.4, 15.81, 4.88, 1.48, 0.3],
    [11.68, 17.8, 4.97, 1.45, 0.8],
    [20.94, 8.78, 4.04, 1.38, 1.3],
    [21.34, -9.24, 4.88, 1.51, 0.9],
    [17.44, -28.43, 4.19, 1.32, 1.8],
    [-0.57, -14.57, 3.95, 1.21, 2.1],
  ];
  for (const [i, [x, z, height, r, phase]] of stairs.entries()) {
    if (lod === 0 && i % 2 !== 1) continue;
    towerCell(out, x, z, height, r, lod, phase, true);
  }
  const groups = [
    [1.56, 18.1, 2.62],
    [14.1, 10.5, 2.93],
    [19.25, 3.74, 2.71],
    [1.02, -0.78, 2.87],
    [20.51, -19.21, 2.79],
    [7.52, -27.14, 3.11],
    [3.2, -13.5, 2.88],
  ];
  for (const [k, [x, z, H]] of groups.entries()) {
    if ((lod === 0 && k % 3 !== 0) || (lod === 1 && k % 2 !== 0)) continue;
    let j = 0;
    for (const [a, b] of [
      [-0.45, -0.39],
      [0.43, -0.32],
      [-0.42, 0.42],
      [0.44, 0.42],
    ]) {
      if (j >= [1, 2, 3, 4][lod]) break;
      towerCell(
        out,
        x + a,
        z + b,
        H + 0.28 * noise(k, j, 3),
        0.39 + noise(j, k, 8) * 0.13,
        lod,
        k + j * 0.55,
      );
      j++;
    }
  }
}
function build(out, lod) {
  const target = mapOut(out),
    roof = smoothRoofPoints(lod);
  if (lod === 3) frontFacade(target, lod);
  else simplifiedFacade(target, lod);
  rearAndCourts(target, lod);
  const holes = lod === 0 ? wells.map((p) => p.filter((_, i) => i % 2 === 0)) : wells;
  deck(target, 'tile', roof, holes, roofHeight, (tri, i) =>
    tint(C.warmTile, C.greyTile, 0.41 + noise(i, i + 19) * 0.11),
  );
  roofEdge(target, lod, roof);
  courtParapet(target, lod);
  roofFittings(target, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2, maxTriangles: 64000, dropUnseen: true });
export const buildMaster = buildCloseup;
