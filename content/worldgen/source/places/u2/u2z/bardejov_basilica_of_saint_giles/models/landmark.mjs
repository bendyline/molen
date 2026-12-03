import {
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.87 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.84, metallic: 0.16 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.69 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.88 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.61, metallic: 0.25 },
};
const stone = rgb('d6c7a8');
const light = rgb('c6b18b');
const foot = rgb('a99a80');
const terra = rgb('a96247');
const green = rgb('596c65');
const deepGreen = rgb('3e514e');
const dark = rgb('44474a');
const door = rgb('634934');
const bronze = rgb('7f6f4c');
const paper = rgb('e5dbbb');
const red = rgb('934c3e');
const { east, south } = site.axes;
const at = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = ([x, z]) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const mix = (a, b, t) => a + (b - a) * t;
const mul = (color, value) => color.map((c) => Math.min(1, c * value));
const variance = (i, j = 0) => 0.955 + ((i * 23 + j * 17 + 403) % 11) / 100;
const rise = (u, y, width, height, type = 'point', field = 'glass') => ({
  u,
  y,
  width,
  height,
  type,
  field,
});
const face = (out, slot, f, l, r, y0, y1, d, col) =>
  quad4(out, slot, f.P(l, y0, d), f.P(r, y0, d), f.P(r, y1, d), f.P(l, y1, d), col);
function rectangles(x0, x1, z0, z1) {
  return [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
}

function frames(ring) {
  const r = outwardRing(ring).map(xz);
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
}

function flat(out, f, l, r, lo, hi, seed) {
  if (hi - lo < 0.0005 || r - l < 0.0005) return;
  face(out, 'ashlar', f, l, r, lo, hi, 0, mul(stone, variance(seed)));
}

function archOutline(o, level) {
  const half = o.width / 2;
  const headRise = o.type === 'point' ? 1.48 * half : half;
  return {
    spring: o.y + o.height - headRise,
    path:
      o.type === 'point'
        ? pointedArch(half, headRise, level === 3 ? 5 : 2)
        : roundArch(half, level === 3 ? 10 : 4),
  };
}

function stoneArch(out, f, u, spring, path, depth, thick, seed) {
  const s = 1 + thick / Math.abs(path[0][0]);
  const pt = ([a, b], scale, z) => f.P(u + a * scale, spring + b * scale, z);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    quad4(
      out,
      'carved',
      pt(a, 1, depth),
      pt(b, 1, depth),
      pt(b, s, depth + 0.045),
      pt(a, s, depth + 0.045),
      mul(light, variance(seed, i)),
    );
  }
}

function cutout(out, f, o, level, seed) {
  const { u, y, width, height, field } = o;
  const l = u - width / 2,
    r = u + width / 2;
  const { spring, path } = archOutline(o, level);
  const deep = field === 'wood' ? 0.75 : 0.34;
  const col = field === 'wood' ? door : field === 'glass' ? dark : mul(stone, 0.64);
  const paint = ([x, a], d) => f.P(u + x, spring + a, d);
  fan(
    out,
    field,
    [f.P(l, y, -deep), f.P(r, y, -deep), ...path.toReversed().map((p) => paint(p, -deep))],
    col,
  );
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    quad4(
      out,
      'ashlar',
      paint(a, 0),
      paint(b, 0),
      f.P(u + b[0], y + height + 0.021),
      f.P(u + a[0], y + height + 0.021),
      mul(stone, variance(seed, i)),
    );
    quad4(out, 'carved', paint(a, -deep), paint(b, -deep), paint(b, 0), paint(a, 0), foot);
  }
  quad4(out, 'carved', f.P(l, y), f.P(l, y, -deep), f.P(l, spring, -deep), f.P(l, spring), foot);
  quad4(out, 'carved', f.P(r, y, -deep), f.P(r, y), f.P(r, spring), f.P(r, spring, -deep), foot);
  quad4(out, 'carved', f.P(l, y), f.P(r, y), f.P(r, y, -deep), f.P(l, y, -deep), light);
  if (level < 2) return;
  const thick = field === 'wood' ? 0.28 : 0.15;
  stoneArch(out, f, u, spring, path, 0.07, thick, seed);
  if (field === 'wood') {
    stoneArch(
      out,
      f,
      u,
      spring,
      path.map(([a, b]) => [a * 1.1, b * 1.1]),
      0.17,
      0.18,
      seed + 3,
    );
    stoneArch(
      out,
      f,
      u,
      spring,
      path.map(([a, b]) => [a * 1.23, b * 1.23]),
      0.27,
      0.15,
      seed + 5,
    );
  }
  if (level === 3) {
    for (const k of [l - thick, r]) {
      fbox(out, 'carved', f, k, k + thick, y - 0.04, spring, -0.04, 0.11, light);
    }
    if (field === 'glass' && width > 1.08) {
      face(out, 'bronze', f, u - 0.045, u + 0.045, y + 0.12, spring + 0.15, -deep + 0.02, foot);
      for (const a of [0.25, 0.54, 0.8]) {
        const h = mix(y, spring, a);
        face(out, 'bronze', f, l + 0.05, r - 0.05, h, h + 0.037, -deep + 0.02, foot);
      }
    }
    if (field === 'wood') {
      fbox(
        out,
        'wood',
        f,
        u - 0.026,
        u + 0.026,
        y + 0.03,
        spring + 0.1,
        -deep,
        -deep + 0.027,
        foot,
      );
      for (const i of [-1, 1]) {
        const handle = u + 0.2 * i;
        fbox(
          out,
          'bronze',
          f,
          handle - 0.045,
          handle + 0.045,
          y + 1.1,
          y + 1.22,
          -deep,
          -deep + 0.09,
          bronze,
        );
      }
    }
  }
}

function wall(out, f, lo, hi, holes, level, seed) {
  if (level < 2) {
    flat(out, f, 0, f.length, lo, hi, seed);
    for (const o of holes) {
      const { spring, path } = archOutline(o, level);
      const d = 0.041;
      fan(
        out,
        o.field,
        [
          f.P(o.u - o.width / 2, o.y, d),
          f.P(o.u + o.width / 2, o.y, d),
          ...path.toReversed().map(([u, y]) => f.P(o.u + u, spring + y, d)),
        ],
        o.field === 'wood' ? door : o.field === 'glass' ? dark : mul(stone, 0.64),
      );
    }
    return;
  }
  const cuts = [
    ...new Set([0, f.length, ...holes.flatMap(({ u, width }) => [u - width / 2, u + width / 2])]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i];
    let bottom = lo;
    const apertures = holes
      .filter((h) => h.u - h.width / 2 < b - 0.002 && h.u + h.width / 2 > a + 0.002)
      .sort((a, b) => a.y - b.y);
    for (const o of apertures) {
      flat(out, f, a, b, bottom, o.y, seed);
      bottom = o.y + o.height + 0.021;
    }
    flat(out, f, a, b, bottom, hi, seed);
  }
  for (const o of holes) cutout(out, f, o, level, seed);
}

function band(out, f, y, h, d, level, color = light, l = 0, r = f.length) {
  if (level < 2) face(out, 'carved', f, l, r, y, y + h, Math.min(d, 0.055), color);
  else fbox(out, 'carved', f, l, r, y, y + h, -0.027, d, color);
}

function stoneBase(out, ring, hi, level, seed) {
  frames(ring).forEach((f, i) => {
    face(out, 'ashlar', f, 0, f.length, -4.05, hi, 0, mul(foot, variance(seed, i)));
    if (level > 0) band(out, f, hi - 0.18, 0.18, 0.14, level, foot);
  });
}

function top(out, slot, a, b, c, col) {
  const cross = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  if (cross < 0) tri(out, slot, a, b, c, col);
  else tri(out, slot, a, c, b, col);
}

function roofFace(out, slot, a, b, c, d, col) {
  top(out, slot, a, b, c, col);
  top(out, slot, a, c, d, col);
}

function gable(out, f, y, h, level) {
  const m = f.length / 2;
  tri(out, 'ashlar', f.P(0, y), f.P(f.length, y), f.P(m, y + h), light);
  if (level < 1) return;
  for (const [l, r, lo, hi] of [
    [0, m, y, y + h],
    [m, f.length, y + h, y],
  ]) {
    quad4(
      out,
      'carved',
      f.P(l, lo - 0.24, 0.13),
      f.P(r, hi - 0.24, 0.13),
      f.P(r, hi, 0.16),
      f.P(l, lo, 0.16),
      light,
    );
  }
}

function pitchedRoof(out, box, eave, peak, transverse, level) {
  const [x0, x1, z0, z1] = box;
  const [a, b, c, d] = [
    [x0 - 0.35, z0 - 0.38],
    [x0 - 0.35, z1 + 0.38],
    [x1 + 0.35, z1 + 0.38],
    [x1 + 0.35, z0 - 0.38],
  ];
  const p = ([x, z]) => at(x, eave, z);
  if (transverse) {
    const middle = (x0 + x1) / 2;
    const t = at(middle, peak, z0 - 0.38),
      q = at(middle, peak, z1 + 0.38);
    roofFace(out, 'tile', p(a), p(b), q, t, mul(terra, 1.05));
    roofFace(out, 'tile', p(c), p(d), t, q, terra);
  } else {
    const middle = (z0 + z1) / 2;
    const t = at(x0 - 0.35, peak, middle),
      q = at(x1 + 0.35, peak, middle);
    roofFace(out, 'tile', p(d), p(a), t, q, mul(terra, 1.05));
    roofFace(out, 'tile', p(b), p(c), q, t, terra);
  }
  const faces = frames(rectangles(...box));
  for (const i of transverse ? [1, 3] : [0, 2]) gable(out, faces[i], eave, peak - eave, level);
  const span = transverse ? x1 - x0 : z1 - z0;
  const overhang = transverse ? 0.35 : 0.38;
  const enclosure = eave + ((peak - eave) * overhang) / (span / 2 + overhang) + 0.008;
  for (const i of transverse ? [0, 2] : [1, 3]) {
    const f = faces[i];
    face(out, 'ashlar', f, 0, f.length, eave, enclosure, 0, stone);
  }
}

function bounds(ring) {
  const x = ring.map((p) => p[0]),
    z = ring.map((p) => p[1]);
  return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)];
}

function hipped(out, ring, eave, ridge, ridgeX, level) {
  const r = outwardRing(ring);
  const hz = r.reduce((a, p) => a + p[1] / r.length, 0);
  const [west, east] = ridgeX;
  const line = (u) => at(u, ridge, hz);
  const p = ([x, z]) =>
    at(x + 0.23 * Math.sign(x - (west + east) / 2), eave, z + 0.24 * Math.sign(z - hz));
  const byX = ([u]) => line(Math.min(east, Math.max(west, u)));
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length],
      q = byX(a),
      t = byX(b);
    top(out, 'tile', p(a), p(b), t, mul(terra, variance(i, 6)));
    if (Math.abs(q[0] - t[0]) + Math.abs(q[2] - t[2]) > 0.001)
      top(out, 'tile', p(a), t, q, mul(terra, variance(i, 6)));
    const f = wallFace(xz(a), xz(b));
    face(out, 'ashlar', f, 0, f.length, eave, eave + 0.29, 0, stone);
    band(out, f, eave - 0.38, 0.31, 0.19, level, foot);
  }
}

function facadeParts(out, ring, height, level, openings, seed, base = -0.1) {
  stoneBase(out, ring, base, level, seed);
  frames(ring).forEach((f, i) => {
    wall(out, f, base, height, level === 0 ? [] : openings(f, i), level, seed + i);
  });
}

function gothicTracery(out, f, u, y, w, h) {
  const r = w / 2;
  const { spring } = archOutline(rise(u, y, w, h), 3);
  const groupCount = w > 1.65 ? 3 : 2;
  for (let i = 1; i < groupCount; i++) {
    const a = u - r + (w * i) / groupCount;
    face(out, 'carved', f, a - 0.033, a + 0.033, y + 0.03, spring + 0.19, -0.309, light);
  }
  // Small carved branches meet a circular cusp at the head of the larger chancel lights.
  const mid = spring + 0.49 * r,
    archR = 0.24 * w;
  for (const s of [-1, 1]) {
    const left = u + s * r * 0.4;
    quad4(
      out,
      'carved',
      f.P(left - 0.025, spring - 0.2, -0.305),
      f.P(left + 0.025, spring - 0.2, -0.305),
      f.P(u + 0.026, mid + 0.05, -0.305),
      f.P(u - 0.026, mid + 0.05, -0.305),
      light,
    );
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      b = ((i + 1) * Math.PI) / 4;
    const point = (t, rad) => f.P(u + Math.cos(t) * rad, mid + Math.sin(t) * rad, -0.308);
    quad4(
      out,
      'carved',
      point(a, archR),
      point(b, archR),
      point(b, archR - 0.056),
      point(a, archR - 0.056),
      light,
    );
  }
}

function westRose(out, f, level) {
  const u = f.length / 2,
    y = 19.7;
  const n = level === 3 ? 28 : 16;
  const pt = (i, r, d) =>
    f.P(u + Math.cos((i * Math.PI * 2) / n) * r, y + Math.sin((i * Math.PI * 2) / n) * r, d);
  fan(
    out,
    'carved',
    Array.from({ length: n }, (_, i) => pt(i, 2.08, 0.036)),
    light,
  );
  fan(
    out,
    'glass',
    Array.from({ length: n }, (_, i) => pt(i, 1.82, 0.059)),
    dark,
  );
  if (level < 2) return;
  for (let i = 0; i < n; i += n === 28 ? 4 : 2) {
    tri(
      out,
      'carved',
      pt(i, 0, 0.083),
      pt(i - 0.12, 1.89, 0.083),
      pt(i + 0.12, 1.89, 0.083),
      light,
    );
  }
  fan(
    out,
    'carved',
    Array.from({ length: n }, (_, i) => pt(i, 0.31, 0.086)),
    light,
  );
}

function dormer(out, x, z, eave, sign, level) {
  const y = eave + 0.35,
    m = x,
    w = 0.5,
    front = z + sign * 0.11,
    back = z - sign * 1.44;
  const f =
    sign > 0
      ? wallFace(xz([m - w, front]), xz([m + w, front]))
      : wallFace(xz([m + w, front]), xz([m - w, front]));
  face(out, 'copper', f, 0, f.length, y, y + 0.72, 0, deepGreen);
  tri(out, 'copper', f.P(0, y + 0.72), f.P(f.length, y + 0.72), f.P(f.length / 2, y + 1.55), green);
  roofFace(
    out,
    'copper',
    at(x - w, y + 0.72, front),
    at(x, y + 1.57, front),
    at(x, y + 1.81, back),
    at(x - w, y + 1.26, back),
    green,
  );
  roofFace(
    out,
    'copper',
    at(x, y + 1.57, front),
    at(x + w, y + 0.72, front),
    at(x + w, y + 1.26, back),
    at(x, y + 1.81, back),
    deepGreen,
  );
  if (level > 1) {
    fan(
      out,
      'glass',
      [
        f.P(0.22, y + 0.09, 0.024),
        f.P(0.78, y + 0.09, 0.024),
        f.P(0.78, y + 0.69, 0.024),
        f.P(0.5, y + 1.06, 0.024),
        f.P(0.22, y + 0.69, 0.024),
      ],
      dark,
    );
  }
}

function pairedEntry(out, f, level) {
  if (level < 2) return;
  const m = f.length / 2,
    w = Math.min(f.length * 0.3, 1.54);
  for (const u of [m - w - 0.17, m, m + w + 0.17]) {
    fbox(out, 'carved', f, u - 0.1, u + 0.1, -0.12, 2.76, -0.025, 0.3, light);
    band(out, f, 2.64, 0.23, 0.35, level, foot, u - 0.19, u + 0.19);
  }
  fbox(out, 'carved', f, m - 2.19, m + 2.19, -0.35, 0.03, 0, 0.59, foot);
  fbox(out, 'carved', f, m - 2.14, m + 2.14, -0.16, 0.05, 0, 0.37, light);
}

function naveAndAisles(out, level) {
  const { nave, northAisle, southAisle } = site.parts;
  const ring = rectangles(...nave);
  const height = 23.32;
  facadeParts(
    out,
    ring,
    height,
    level,
    (f, i) => {
      if (i % 2 === 0) return [];
      return [6.4, 12.94, 19.33, 25.63].map((u) =>
        rise(i === 1 ? u : f.length - u, 15.4, 1.37, 5.25),
      );
    },
    7,
  );
  if (level >= 1) westRose(out, frames(ring)[0], level);
  pitchedRoof(out, nave, height, 37.25, false, level);
  for (const [ring, north] of [
    [northAisle, true],
    [southAisle, false],
  ]) {
    const box = bounds(ring),
      [x0, x1, z0, z1] = box,
      outer = north ? z0 : z1,
      inner = north ? nave[2] : nave[3];
    const topY = north ? 12.86 : 13.71;
    const cutFace = frames(ring);
    const outerIndex = cutFace.findIndex(
      (f) => f.length > 23 && f.normal[1] * (north ? -1 : 1) > 0.55,
    );
    facadeParts(
      out,
      ring,
      topY,
      level,
      (f, i) => {
        if (i !== outerIndex) return [];
        return [4.11, 11.42, 18.21, 25.03]
          .filter((u) => u < f.length - 1)
          .map((u) => rise(u, 3.95, 1.73, 6.28));
      },
      north ? 13 : 18,
    );
    const a = at(x0 - 0.2, topY, outer + (north ? -0.25 : 0.25)),
      b = at(x1 + 0.18, topY, outer + (north ? -0.25 : 0.25));
    roofFace(
      out,
      'tile',
      a,
      b,
      at(x1 + 0.16, 19.08, inner),
      at(x0 - 0.16, 19.08, inner),
      mul(terra, north ? 0.95 : 1.09),
    );
    for (const f of cutFace) {
      band(out, f, topY - 0.36, 0.34, 0.18, level, foot);
      if (f.length < 21) face(out, 'ashlar', f, 0, f.length, topY, topY + 0.19, 0, stone);
    }
  }
}

function chancel(out, level) {
  const { choir } = site.parts;
  const topY = 23.56;
  const longWindows = [];
  facadeParts(
    out,
    choir,
    topY,
    level,
    (f, i) => {
      if (f.length < 2.32) return [];
      const mid = f.length / 2;
      const slots =
        f.length < 6.75
          ? [mid]
          : f.length < 15
            ? [f.length * 0.3, f.length * 0.74]
            : [f.length * 0.19, f.length * 0.52, f.length * 0.82];
      const width = Math.min(2.16, f.length * 0.65);
      const holes = slots.map((u) => rise(u, 2.01, width, 19.47));
      longWindows.push({ f, holes });
      return holes;
    },
    11,
  );
  hipped(out, choir, topY, 37.28, [6.15, 20.8], level);
  if (level >= 2) {
    for (const { f, holes } of longWindows)
      for (const q of holes) gothicTracery(out, f, q.u, q.y, q.width, q.height);
  }
  if (level > 0) {
    for (const z of [-8.1, 4.25])
      for (const x of [9.4, 15.4, 21.55]) dormer(out, x, z, topY, Math.sign(z), level);
  }
}

function attachments(out, level) {
  const { sacristy, westChapel, porch, eastChapel } = site.parts;
  const areas = [
    { ring: sacristy, y: 13.05, peak: 19.55, ridge: [7.22, 16.04], wid: 1.62, winY: 3.2 },
    { ring: westChapel, y: 10.96, peak: 12.53, ridge: [-13.37, -8.35], wid: 1.73, winY: 2.8 },
    { ring: porch, y: 16.44, peak: 24.69, ridge: [-4.64, -4.59], wid: 1.16, winY: 8.38 },
    { ring: eastChapel, y: 13.11, peak: 17.94, ridge: [-0.16, 6.49], wid: 1.55, winY: 2.7 },
  ];
  for (const [i, a] of areas.entries()) {
    const fr = frames(a.ring);
    const mainFace = fr.findIndex((f) => f.normal[1] > 0.82 && f.length > 4.8);
    facadeParts(
      out,
      a.ring,
      a.y,
      level,
      (f, j) => {
        const doors = i === 2 && j === mainFace;
        if (f.length < 2.75 || (i === 2 && !doors)) return [];
        const width = Math.min(f.length * 0.5, a.wid);
        const points =
          f.length > 5.1 && i !== 1 && i !== 2
            ? [f.length * 0.25, f.length * 0.7]
            : [f.length * 0.5];
        const windows = points.map((u) =>
          rise(u, a.winY, width, i === 2 ? 5.18 : Math.min(7.9, a.y - a.winY - 1.64)),
        );
        if (doors) {
          const m = f.length / 2;
          return [
            ...windows,
            rise(m - 1.04, -0.093, 1.77, 4.32, 'point', 'wood'),
            rise(m + 1.04, -0.093, 1.77, 4.32, 'point', 'wood'),
          ];
        }
        return windows;
      },
      24 + i * 3,
    );
    hipped(out, a.ring, a.y, a.peak, a.ridge, level);
    if (i === 2 && mainFace >= 0) pairedEntry(out, fr[mainFace], level);
    if (i === 1 && level >= 2 && mainFace >= 0) {
      const f = fr[mainFace];
      band(out, f, a.y - 0.16, 0.22, 0.42, level, light);
      for (let j = 0.25; j < f.length - 0.25; j += 0.57)
        fbox(out, 'carved', f, j - 0.068, j + 0.068, a.y, a.y + 0.6, 0, 0.29, light);
      band(out, f, a.y + 0.52, 0.17, 0.34, level, foot);
    }
  }
}

function buttresses(out, level) {
  if (level === 0) return;
  for (const [i, { section, ring }] of site.parts.mappedButtresses.entries()) {
    if (level === 1 && !['choir', 'tower', 'aisle'].includes(section)) continue;
    // Clipped footprints use the four real map returns rather than a regular template.
    const topY = {
      aisle: 12.72,
      sacristy: 12.64,
      choir: 22.84,
      chapel: 12.38,
      tower: 12.21,
      nave: 17.11,
    }[section];

    const shrink = level === 3 ? 0.35 : 0.28;
    const stages = level === 1 ? 1 : 3;
    const inside = ring.map((p, i) => (i === 1 ? ring[0] : i === 2 ? ring[3] : p));
    for (let k = 0; k < stages; k++) {
      const y0 = k === 0 ? -2.93 : (topY * k) / stages,
        y1 = (topY * (k + 1)) / stages - 0.42;
      const scale = 1 - k * shrink;
      const r = ring.map((q, j) => q.map((v, a) => mix(inside[j][a], v, scale)));
      frames(r).forEach((f, j) => {
        face(out, 'carved', f, 0, f.length, y0, y1, 0, mul(light, variance(i, j) * 0.93));
        if (level >= 2) band(out, f, y1 - 0.19, 0.19, 0.16, level, foot);
      });
      const p = (q, y) => at(q[0], y, q[1]);
      roofFace(
        out,
        'carved',
        p(r[0], y1 + 0.52),
        p(r[1], y1),
        p(r[2], y1),
        p(r[3], y1 + 0.52),
        light,
      );
    }
  }
}

function clock(out, f, level) {
  const y = 43.03,
    u = f.length / 2,
    n = level === 3 ? 27 : 14;
  const points = (r, d) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * Math.PI * 2) / n;
      return f.P(u + Math.cos(a) * r, y + Math.sin(a) * r, d);
    });
  fan(out, 'carved', points(1.56, 0.1), mul(light, 0.92));
  fan(out, 'carved', points(1.37, 0.123), paper);
  if (level < 2) return;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      x = u + 1.15 * Math.cos(a),
      h = y + 1.15 * Math.sin(a);
    face(out, 'bronze', f, x - 0.047, x + 0.047, h - 0.059, h + 0.059, 0.144, bronze);
  }
  tri(
    out,
    'bronze',
    f.P(u - 0.12, y - 0.028, 0.149),
    f.P(u + 0.12, y + 0.045, 0.149),
    f.P(u + 0.26, y + 0.95, 0.149),
    red,
  );
  tri(
    out,
    'bronze',
    f.P(u - 0.84, y - 0.43, 0.149),
    f.P(u + 0.078, y - 0.049, 0.149),
    f.P(u - 0.068, y + 0.093, 0.149),
    red,
  );
}

function loftSpire(out, center, y, topY, halfX, halfZ, slot, color, level) {
  const [x, z] = center,
    d = topY - y;
  const form =
    level === 0
      ? [
          [1, 0],
          [0.51, 0.48],
          [0.09, 0.91],
        ]
      : [
          [1, 0],
          [0.92, 0.073],
          [0.64, 0.35],
          [0.37, 0.63],
          [0.1, 0.89],
          [0.025, 0.975],
        ];
  const corners = rectangles(-1, 1, -1, 1);
  const rings = form.map(([s, h]) =>
    corners.map(([u, v]) => at(x + s * u * halfX, y + d * h, z + s * v * halfZ)),
  );
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      roofFace(
        out,
        slot,
        rings[j - 1][i],
        rings[j - 1][k],
        rings[j][k],
        rings[j][i],
        mul(color, 0.9 + i * 0.067),
      );
    }
  }
  const last = rings.at(-1),
    tip = at(x, topY, z);
  for (let i = 0; i < 4; i++)
    top(out, slot, last[i], last[(i + 1) % 4], tip, mul(color, 0.9 + i * 0.067));
}

function finial(out, center, y, topY, level) {
  const [x, z] = center,
    f = wallFace(xz([x - 1, z]), xz([x + 1, z]));
  if (level === 0) {
    face(out, 'bronze', f, 0.98, 1.02, y, topY, 0, bronze);
    return;
  }
  fbox(out, 'bronze', f, 0.959, 1.041, y, topY, -0.04, 0.04, bronze);
  fbox(out, 'bronze', f, 0.74, 1.26, topY - 0.24, topY - 0.16, -0.045, 0.045, bronze);
  fbox(out, 'bronze', f, 0.86, 1.14, y + 0.12, y + 0.26, -0.122, 0.122, paper);
}

function ridgeTurret(out, level) {
  const x = 4.88,
    z = -1.78,
    box = rectangles(x - 0.68, x + 0.68, z - 0.66, z + 0.66);
  frames(box).forEach((f, i) => {
    face(out, 'copper', f, 0, f.length, 35.94, 40.49, 0, green);
    if (level >= 1) {
      const m = f.length / 2;
      fan(
        out,
        'glass',
        [
          f.P(m - 0.31, 38.37, 0.026),
          f.P(m + 0.31, 38.37, 0.026),
          f.P(m + 0.31, 40.17, 0.026),
          f.P(m, 40.36, 0.026),
          f.P(m - 0.31, 40.17, 0.026),
        ],
        dark,
      );
    }
  });
  loftSpire(out, [x, z], 40.2, 48.24, 0.78, 0.78, 'copper', deepGreen, level);
  finial(out, [x, z], 48.12, 49.16, level);
}

function clockTower(out, level) {
  const [x0, x1, z0, z1] = site.parts.shaft,
    ring = rectangles(x0, x1, z0, z1);
  const cap = 46.39;
  const n = frames(ring);
  stoneBase(out, ring, -0.12, level, 21);
  n.forEach((f, i) => {
    const m = f.length / 2,
      holes = [];
    if (level >= 1) {
      if (i !== 2) holes.push(rise(m, -0.08, 2.26, 5.53, 'point', 'wood'));
      for (const y of [14.94, 22.09, 34.08]) {
        const number = y < 20 ? 2 : 3;
        const width = y > 24 ? 1.21 : y > 20 ? 1.07 : 0.63;
        for (let j = 0; j < number; j++) {
          const u = m + (j - (number - 1) / 2) * (width + 0.22);
          holes.push(
            rise(u, y, width, y > 25 ? 6.17 : y > 20 ? 2.55 : 2.18, y > 25 ? 'point' : 'round'),
          );
        }
      }
    }
    wall(out, f, -0.12, cap, holes, level, 45 + i);
    for (const y of [7.84, 13.6, 20.52, 28.96, 40.25, 45.88]) {
      if (level > 0 || y === 28.96 || y === 45.88) band(out, f, y, 0.34, 0.3, level, foot);
    }
    if (level > 0) clock(out, f, level);
    if (level >= 2) {
      for (const s of [0, f.length])
        for (let y = 0.25, j = 0; y < 45.55; y += 0.58, j++) {
          const w = j % 2 ? 0.28 : 0.48,
            l = s === 0 ? 0 : f.length - w;
          face(out, 'carved', f, l, l + w, y, y + 0.535, 0.034, mul(light, variance(j, i) * 0.91));
        }
    }
  });
  const g = rectangles(x0 - 0.48, x1 + 0.48, z0 - 0.49, z1 + 0.49),
    galleryTop = 51.24;
  for (const [i, f] of frames(g).entries()) {
    face(out, 'wood', f, 0, f.length, cap - 0.2, cap + 0.8, 0, mul(door, 1.13));
    face(out, 'wood', f, 0, f.length, galleryTop - 0.52, galleryTop, 0.0, door);
    if (level === 0) {
      face(out, 'wood', f, 0, f.length, cap + 0.8, galleryTop - 0.52, -0.25, mul(door, 0.65));
      continue;
    }
    const opaqueBack = wallFace(xz(ring[i]), xz(ring[(i + 1) % 4]));
    face(
      out,
      'ashlar',
      opaqueBack,
      0,
      opaqueBack.length,
      cap + 0.2,
      galleryTop,
      -0.53,
      mul(stone, 0.79),
    );
    const bays = level === 1 ? 5 : 8;
    for (let j = 0; j <= bays; j++) {
      const u = (f.length * j) / bays,
        w = 0.123;
      fbox(
        out,
        'wood',
        f,
        Math.max(0, u - w),
        Math.min(f.length, u + w),
        cap + 0.7,
        galleryTop,
        -0.09,
        0.13,
        door,
      );
      if (level >= 2 && j !== bays) {
        const step = f.length / bays;
        for (const t of [0.25, 0.5, 0.75]) {
          const a = u + step * t;
          face(out, 'wood', f, a - 0.033, a + 0.033, cap + 0.36, cap + 1.3, 0.025, door);
        }
        band(out, f, cap + 1.2, 0.12, 0.11, level, foot, u + 0.05, u + step - 0.05);
        const b = u + step;
        tri(
          out,
          'wood',
          f.P(u + 0.08, galleryTop - 0.42, 0.095),
          f.P(u + 0.08, galleryTop - 1.19, 0.1),
          f.P(u + 0.66, galleryTop - 0.43, 0.097),
          door,
        );
        tri(
          out,
          'wood',
          f.P(b - 0.08, galleryTop - 0.44, 0.095),
          f.P(b - 0.64, galleryTop - 0.43, 0.097),
          f.P(b - 0.08, galleryTop - 1.16, 0.1),
          door,
        );
      }
    }
  }
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2;
  loftSpire(
    out,
    [x, z],
    galleryTop,
    74.87,
    (x1 - x0) / 2 + 0.68,
    (z1 - z0) / 2 + 0.66,
    'copper',
    green,
    level,
  );
  finial(out, [x, z], 74.76, 76, level);
  for (const [x, z] of [
    [x0 + 0.23, z0 + 0.22],
    [x0 + 0.23, z1 - 0.24],
    [x1 - 0.24, z0 + 0.22],
    [x1 - 0.24, z1 - 0.24],
  ]) {
    loftSpire(out, [x, z], 50.36, 57.88, 1.16, 1.17, 'copper', deepGreen, level);
    if (level >= 1) finial(out, [x, z], 57.72, 58.58, level);
  }
}

function build(out, level) {
  naveAndAisles(out, level);
  chancel(out, level);
  attachments(out, level);
  buttresses(out, level);
  clockTower(out, level);
  ridgeTurret(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
