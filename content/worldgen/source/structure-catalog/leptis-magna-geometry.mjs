import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { buildSabratha, surfaces as ruinedStone } from './sabratha-precinct-geometry.mjs';

export const surfaces = {
  ...ruinedStone,
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.98 },
};
const limestone = rgb('b4a589');
const chalk = rgb('c9bea6');
const worn = rgb('a99d88');
const pale = rgb('c9c0ac');
const mud = rgb('976f58');
const plan = (f, u, d) => {
  const [x, , z] = f.P(u, 0, d);
  return [x, z];
};
const faces = (r) => outwardRing(r).map((p, i, ps) => wallFace(p, ps[(i + 1) % ps.length]));
const higher = (out, slot, a, b, c, d, tint, sign) =>
  quad4(out, slot, ...(sign > 0 ? [a, b, c, d] : [d, c, b, a]), tint);

function shaft(out, p, y, h, r, detail, tint = chalk) {
  const n = detail > 1 ? 12 : detail ? 8 : 5;
  lathe(
    out,
    'marble',
    p,
    [
      [y - 0.11, r * 1.19, r * 1.19],
      [y + 0.22, r, r],
      [y + h - 0.32, r * 0.87, r * 0.87],
      [y + h, r * 1.18, r * 1.18],
    ],
    n,
    tint,
  );
}

function archOpening(out, f, middle, radius, spring, top, face, back, detail, tint) {
  const points = roundArch(radius, detail > 1 ? 14 : detail ? 9 : 5);
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, h] = points[i],
      [b, j] = points[i + 1];
    const u = middle + a,
      v = middle + b,
      y = spring + h,
      z = spring + j;
    quad4(
      out,
      'marble',
      f.P(u, y, face),
      f.P(v, z, face),
      f.P(v, top, face),
      f.P(u, top, face),
      tint,
    );
    quad4(out, 'marble', f.P(v, z, face), f.P(u, y, face), f.P(u, y, back), f.P(v, z, back), worn);
    quad4(
      out,
      'marble',
      f.P(v, z, back),
      f.P(u, y, back),
      f.P(u, top, back),
      f.P(v, top, back),
      tint,
    );
    if (detail > 1) {
      const lip = face + 0.086;
      quad4(
        out,
        'course',
        f.P(u, y, lip),
        f.P(v, z, lip),
        f.P(v, z + 0.48, lip),
        f.P(u, y + 0.48, lip),
        pale,
      );
    }
  }
}

function severusArch(out, s, detail) {
  const a = s.arch,
    F = facade(a.origin, a.axis),
    w = a.halfLength,
    d = a.halfWidth;
  const y = a.base,
    vault = y + a.clearance + 0.55;
  const rise = a.height;
  const shape = (u, v) => [plan(F, -u, -v), plan(F, u, -v), plan(F, u, v), plan(F, -u, v)];
  const pedestals = [
    [-w, -w * 0.45, -d, -d * 0.45],
    [w * 0.45, w, -d, -d * 0.45],
    [-w, -w * 0.45, d * 0.45, d],
    [w * 0.45, w, d * 0.45, d],
  ];
  for (const [u, v, a, b] of pedestals) fbox(out, 'marble', F, u, v, y - 0.62, vault, a, b, chalk);
  const footprint = shape(w, d);
  for (const f of faces(footprint)) {
    const u = f.length * 0.5,
      r = f.length * 0.225;
    archOpening(out, f, u, r, y + a.clearance - r, vault, 0.015, -0.83, detail, chalk);
    if (!detail) continue;
    for (const side of [-1, 1]) {
      const c = u + side * f.length * 0.374;
      shaft(out, plan(f, c, 0.235), y + 0.66, a.clearance + 0.21, 0.43, detail);
      fbox(out, 'course', f, c - 0.64, c + 0.64, y - 0.052, y + 0.83, -0.08, 0.65, limestone);
      if (detail > 1) {
        fbox(out, 'course', f, c - 0.67, c + 0.67, vault - 0.38, vault + 0.38, -0.1, 0.59, pale);
        const spread = side * 1.41;
        tri(
          out,
          'marble',
          f.P(c, vault + 0.29, 0.44),
          f.P(c + spread, vault + 1.41, 0.44),
          f.P(c + spread, vault + 0.29, 0.44),
          chalk,
        );
      }
    }
  }
  extrude(out, 'marble', shape(w * 0.97, d * 0.97), vault - 0.02, y + rise - 0.48, pale, {
    bottom: true,
  });
  for (const [k, y0, y1] of [
    [1.018, vault, vault + 0.58],
    [1.027, y + rise - 1.04, y + rise - 0.76],
    [0.986, y + rise - 0.5, y + rise],
  ]) {
    extrude(out, 'course', shape(w * k, d * k), y0, y1, chalk);
  }
  if (detail > 1)
    for (const f of faces(shape(w * 0.97, d * 0.97))) {
      const u = f.length * 0.5;
      fbox(
        out,
        'course',
        f,
        u - f.length * 0.37,
        u + f.length * 0.37,
        vault + 1.1,
        y + rise - 1.22,
        -0.043,
        0.116,
        chalk,
      );
      if (detail > 2)
        for (let i = 1; i < 8; i++) {
          const a = f.length * (0.145 + i * 0.088);
          fbox(
            out,
            'course',
            f,
            a - 0.24,
            a + 0.24,
            vault + 1.31,
            y + rise - 1.53,
            0.109,
            0.169,
            limestone,
          );
        }
    }
}

function theatre(out, s, detail) {
  const p = s.theatre,
    f = facade(p.origin, p.axis),
    y = p.ground;
  const n = detail === 0 ? 18 : detail === 1 ? 28 : 42;
  const count = detail === 0 ? 5 : detail === 1 ? 9 : detail === 2 ? 18 : 25;
  const point = (i, t, Y) => {
    const a = (i * Math.PI) / n;
    return f.P(Math.cos(a) * p.halfSpan * t, Y, p.sign * Math.sin(a) * p.radiusDepth * t);
  };
  const semicircle = (scale) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const [x, , z] = point(i, scale, 0);
      return [x, z];
    });
  extrude(out, 'course', semicircle(0.278), y - 0.22, y, limestone);
  const height = p.top - y;
  for (let k = 0; k < count; k++) {
    const a = 0.278 + ((1 - 0.278) * k) / count,
      b = 0.278 + ((1 - 0.278) * (k + 1)) / count;
    const lo = y + (height * k) / count,
      hi = lo + height / count;
    for (let i = 0; i < n; i++) {
      const gap =
        detail > 0 &&
        (i === Math.floor(n * 0.26) || i === Math.floor(n * 0.5) || i === Math.floor(n * 0.74));
      const low = gap ? lo - 0.22 : lo,
        high = gap ? hi - 0.22 : hi;
      higher(
        out,
        'course',
        point(i, a, high),
        point(i + 1, a, high),
        point(i + 1, b, high),
        point(i, b, high),
        k % 3 ? chalk : worn,
        p.sign,
      );
      higher(
        out,
        'course',
        point(i, a, low),
        point(i + 1, a, low),
        point(i + 1, a, high),
        point(i, a, high),
        limestone,
        p.sign,
      );
    }
  }
  const stageWidth = p.stageWidth;
  fbox(
    out,
    'course',
    f,
    -p.halfSpan * 0.98,
    p.halfSpan * 0.98,
    y - 0.45,
    y + 1.22,
    -stageWidth * 0.38,
    stageWidth * 0.38,
    limestone,
  );
  fbox(
    out,
    'limestone',
    f,
    -p.halfSpan * 0.98,
    p.halfSpan * 0.98,
    y + 1.15,
    y + 3.49,
    -p.sign * stageWidth * 0.55 - 0.68,
    -p.sign * stageWidth * 0.55 + 0.68,
    worn,
  );
  const cols = detail > 1 ? 18 : detail ? 12 : 6;
  for (let i = 0; i < cols; i++) {
    const x = p.halfSpan * (-0.91 + (1.82 * (i + 0.5)) / cols);
    shaft(
      out,
      plan(f, x, -p.sign * stageWidth * 0.37),
      y + 1.22,
      i % 7 === 2 ? 2.56 : 4.09,
      0.38,
      detail,
    );
  }
}

function romanStalls(out, s, detail) {
  for (const p of s.ports) {
    const r = p.radius,
      a = Math.atan2(p.axis[1], p.axis[0]) + Math.PI / 8;
    extrude(out, 'course', p.ring, p.y - 0.37, p.y + 0.41, limestone);
    tower(out, 'course', p.center, r, 8, p.y + 0.39, p.y + 0.79, chalk, { rotation: a });
    for (let i = 0; i < 8; i++) {
      const t = a + (i * Math.PI) / 4;
      const q = [p.center[0] + r * 0.87 * Math.cos(t), p.center[1] + r * 0.87 * Math.sin(t)];
      shaft(out, q, p.y + 0.79, i === 2 ? 0.79 : i === 5 ? 1.48 : p.height, 0.38, detail);
    }
    tower(out, 'limestone', p.center, r * 0.48, 8, p.y + 0.78, p.y + 1.64, worn, { rotation: a });
  }
}

function arcade(out, a, detail) {
  const f = wallFace(a.begin, a.end),
    l = f.length / a.count;
  const r = l * 0.344,
    spring = a.top - r - 0.83;
  for (let i = 0; i < a.count; i++) {
    const u = (i + 0.5) * l;
    fbox(
      out,
      'course',
      f,
      i * l,
      u - r,
      a.base - 0.52,
      a.top,
      -a.width * 0.5,
      a.width * 0.5,
      limestone,
    );
    fbox(
      out,
      'course',
      f,
      u + r,
      (i + 1) * l,
      a.base - 0.52,
      a.top,
      -a.width * 0.5,
      a.width * 0.5,
      limestone,
    );
    archOpening(out, f, u, r, spring, a.top, a.width * 0.5, -a.width * 0.5, detail, chalk);
  }
  fbox(
    out,
    'course',
    f,
    0,
    f.length,
    a.top - 0.21,
    a.top + 0.07,
    -a.width * 0.54,
    a.width * 0.54,
    worn,
  );
}

function barrel(out, p, detail) {
  const F = facade(p.origin, p.axis),
    u = p.halfLength,
    w = p.halfWidth,
    y = p.base + p.eave;
  const section = (d, h) => [plan(F, -u, d), plan(F, u, d), h];
  fbox(out, 'brick', F, -u, u, p.base - 0.34, y, -w, w, mud);
  const n = detail > 1 ? 14 : 7;
  for (let i = 0; i < n; i++) {
    const t = (i * Math.PI) / n,
      q = ((i + 1) * Math.PI) / n;
    const [A, B, Y] = section(w * Math.cos(t), y + p.rise * Math.sin(t));
    const [C, D, H] = section(w * Math.cos(q), y + p.rise * Math.sin(q));
    const xyz = ([x, z], y) => [x, y, z];
    quad4(out, 'rubble', xyz(C, H), xyz(D, H), xyz(B, Y), xyz(A, Y), limestone);
    const a = xyz(A, y),
      b = xyz(C, y),
      c = xyz(B, y),
      d = xyz(D, y);
    if (H - y > 0.0001) tri(out, 'brick', a, b, xyz(C, H), mud);
    if (Y - y > 0.0001) tri(out, 'brick', a, xyz(C, H), xyz(A, Y), mud);
    if (H - y > 0.0001) tri(out, 'brick', d, c, xyz(D, H), mud);
    if (Y - y > 0.0001) tri(out, 'brick', c, xyz(B, Y), xyz(D, H), mud);
  }
}

export function buildLeptis(mesh, s, detail) {
  const out = withFootprintCaps(mesh);
  if (s.arch) severusArch(out, s, detail);
  else if (s.theatre) theatre(out, s, detail);
  else {
    const ruins = detail
      ? s
      : {
          ...s,
          pillars: s.ports.length ? [] : s.pillars.filter((_, i) => i % 2 === 0),
        };
    buildSabratha(mesh, ruins, detail);
    if (s.ports.length) romanStalls(out, s, detail);
    if (s.arcade) arcade(out, s.arcade, detail);
    for (const p of s.vaults ?? []) barrel(out, p, detail);
  }
}
