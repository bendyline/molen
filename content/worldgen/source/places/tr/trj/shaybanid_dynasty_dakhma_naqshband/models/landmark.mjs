import { readFileSync } from 'node:fs';
import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  shell,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  core: surface('foundation', 'stone_ashlar', 0.99),
  dark: surface('wall', 'stone_basalt_raw', 0.96),
  pale: surface('trim', 'stone_marble', 0.92),
  floor: surface('foundation', 'stone_limestone_weathered', 0.98),
  black: surface('trim', 'stone_basalt', 0.88),
};
const C = palette({
  core: '817c70',
  grout: '8e8a80',
  graphite: '6c6963',
  mid: '817f76',
  soot: '5d5c58',
  umber: '867c6c',
  stone: 'aba69a',
  warm: 'b0a28e',
  trim: 'bcb5a6',
  skin: 'a39e94',
  groove: '827f75',
  plaque: '4c4b47',
  lettering: 'bab29e',
});
const {
  axis: [U, V],
  nativePlan: ring,
  top,
  bottom,
} = JSON.parse(readFileSync(new URL('../shaybanid-plan.json', import.meta.url), 'utf8'));
const UP = [0, 1, 0];
const Y = [0, -1, 0];
const project = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const tint = (a, b, f) => a.map((x, i) => mix(x, b[i], f));
const noise = (a, b) => ((a * 757 + b * 231 + a * b * 79 + 11) % 991) / 991;
function mapped(out) {
  const add = (k) => (slot, ref, p, n, uv, colors) =>
    out[k](slot, ref, p.map(project), project(n), uv, colors);
  return {
    addTriangle: add('addTriangle'),
    addQuad: add('addQuad'),
    addConvexPolygon: add('addConvexPolygon'),
  };
}
function f(out, w, slot, points, normal, color) {
  face(
    out,
    slot,
    points.map(([u, y, d]) => w.p(u, y, d)),
    normal,
    color,
  );
}
function embossedStone(out, w, idx, l, r, low, high, lod, shade) {
  const dx = (r - l) * 0.041,
    dy = (high - low) * 0.072;
  const circle = [
    [l + dx, low],
    [r - dx, low],
    [r, low + dy],
    [r, high - dy],
    [r - dx, high],
    [l + dx, high],
    [l, high - dy],
    [l, low + dy],
  ];
  const inner = circle.map(([x, y]) => [
    mix(x, (l + r) * 0.5, 0.045),
    mix(y, (low + high) * 0.5, 0.061),
  ]);
  const slot = idx === 2 ? 'core' : 'dark';
  f(
    out,
    w,
    slot,
    inner.map(([x, y]) => [x, y, 0.025]),
    w.normal,
    shade,
  );
  if (lod > 1 && r - l > 0.46 && high - low > 0.24) {
    const base = Math.round((l + low) * 249);
    for (let j = 0; j < (lod === 3 ? 4 : 2); j++) {
      const u = mix(l, r, 0.22 + 0.54 * noise(j + 11, base + 99));
      const y = mix(low, high, 0.28 + 0.44 * noise(j + 35, base + 63));
      const span = 0.047 + 0.11 * noise(j + 7, base + 29),
        h = 0.017 + 0.027 * noise(j + 30, base + 17);
      const depth = 0.026;
      f(
        out,
        w,
        slot,
        [
          [u - span, y, depth],
          [u + span * 0.38, y - h * 0.53, depth],
          [u + span, y + h * 0.28, depth],
          [u - span * 0.42, y + h, depth],
        ],
        w.normal,
        tint(shade, j % 3 === 0 ? C.umber : C.grout, 0.14 + noise(j, base + 53) * 0.28),
      );
    }
  }
  if (lod < 3) return;
  for (let i = 0; i < circle.length; i++) {
    const j = (i + 1) % circle.length;
    f(
      out,
      w,
      slot,
      [
        [...circle[i], 0.003],
        [...circle[j], 0.003],
        [...inner[j], 0.025],
        [...inner[i], 0.025],
      ],
      w.normal,
      tint(shade, C.grout, 0.09 + noise(i, idx) * 0.32),
    );
  }
}
function ashlar(out, w, i, lod) {
  const panelCount = [9, 11, 9, 11][i];
  const baseHeight = top - 1.29;
  if (lod === 0) {
    panel(out, 'dark', w, 0, w.length, bottom, top - 0.08, 0.005, i === 2 ? C.stone : C.mid);
    return;
  }
  const course = [
    [-1.41, -1.03, 1.07],
    [-1.03, -0.83, 0.71],
    [-0.83, -0.25, 1.51],
    [-0.25, -0.065, 0.88],
  ];
  for (const [tier, [d, h, m]] of course.entries()) {
    const count = tier === 2 ? panelCount : Math.ceil(w.length / (lod === 1 ? m * 1.3 : m));
    const width = w.length / count;
    for (let k = 0; k < count; k++) {
      const a = k * width + 0.025,
        b = (k + 1) * width - 0.026;
      const stretch = (noise(k + 1, tier * 31 + i) - 0.5) * 0.043;
      const y = top + d + stretch,
        hi = top + h + stretch;
      const intensity = noise(k + 2, 27 * tier + 23 * i);
      const color =
        i === 2 || i === 3
          ? tint(C.mid, C.stone, intensity * 0.74)
          : tint(C.soot, intensity > 0.8 ? C.umber : C.mid, intensity);
      embossedStone(out, w, i, a, b, y, hi, lod, color);
      if (tier === 2 && k !== 0) {
        const u = a - 0.086;
        embossedStone(
          out,
          w,
          i,
          u - 0.036,
          u + 0.082,
          y + 0.06,
          hi - 0.045,
          lod,
          tint(C.graphite, C.trim, noise(k, i) * 0.55),
        );
      }
    }
  }
  if (lod > 1) {
    panel(
      out,
      'floor',
      w,
      0,
      w.length,
      bottom,
      baseHeight - 0.115,
      0.008,
      tint(C.umber, C.skin, 0.24),
    );
    if (i === 1) {
      const mid = w.length - 0.68;
      panel(out, 'black', w, mid - 0.3, mid + 0.3, top - 0.76, top - 0.24, 0.037, C.plaque);
      if (lod === 3) {
        for (let j = 0; j < 4; j++) {
          const y = top - 0.36 - j * 0.073;
          panel(
            out,
            'pale',
            w,
            mid - 0.184 + j * 0.012,
            mid + 0.171 - j * 0.013,
            y,
            y + 0.012,
            0.043,
            C.lettering,
          );
        }
      }
    }
  }
}
function beam(out, w, a, b, width, depth, lod, color) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    n = Math.hypot(dx, dy);
  const x = (dy * width) / (2 * n),
    y = (-dx * width) / (2 * n);
  const profile = [
    [a[0] + x, a[1] + y],
    [b[0] + x, b[1] + y],
    [b[0] - x, b[1] - y],
    [a[0] - x, a[1] - y],
  ];
  const back = -0.115;
  f(
    out,
    w,
    'pale',
    profile.map((p) => [...p, depth]),
    w.normal,
    color,
  );
  f(
    out,
    w,
    'pale',
    profile.map((p) => [...p, back]),
    w.normal.map((v) => -v),
    tint(color, C.skin, 0.18),
  );
  if (lod < 3) return;
  const cross = [UP, Y];
  for (const [i, j] of [
    [0, 1],
    [2, 3],
  ]) {
    f(
      out,
      w,
      'pale',
      [
        [...profile[i], depth],
        [...profile[j], depth],
        [...profile[j], back],
        [...profile[i], back],
      ],
      cross[i === 0 ? 0 : 1],
      C.skin,
    );
  }
}
function lattice(out, w, l, r, lod, j) {
  const lo = top + 0.12,
    hi = top + 0.548;
  const fg = -0.023;
  const a = l + 0.023,
    b = r - 0.023;
  const dy = 0.042;
  const edgeColor = tint(C.trim, C.stone, noise(j, 1) * 0.26);
  for (const [y0, y1] of [
    [lo, lo + dy],
    [hi - dy, hi],
  ]) {
    beam(out, w, [a, y0 + dy * 0.5], [b, y0 + dy * 0.5], y1 - y0, fg, lod, edgeColor);
  }
  if (lod === 0) {
    panel(out, 'pale', w, a, b, lo + dy, hi - dy, fg, C.skin);
    return;
  }
  const mid = (lo + hi) * 0.5;
  const h = (hi - lo) * 0.5 - dy * 0.72;
  const cell = (b - a) * 0.5;
  for (let k = 0; k < 2; k++) {
    const x = a + cell * (k + 0.5),
      dx = cell * 0.5;
    const baseDirs =
      lod === 1
        ? [
            [1, 1],
            [-1, -1],
            [-1, 1],
            [1, -1],
          ]
        : [
            [1, 0],
            [1, 1],
            [0, 1],
            [-1, 1],
            [-1, 0],
            [-1, -1],
            [0, -1],
            [1, -1],
          ];
    const root = [x, mid];
    const pts = baseDirs.map(([u, v]) => [x + u * dx, mid + v * h]);
    const width = lod === 1 ? 0.036 : 0.039;
    for (const p of pts) beam(out, w, root, p, width, fg, lod, edgeColor);
    if (lod < 2) continue;
    for (let i = 0; i < pts.length; i++) {
      const [s, t] = pts[i],
        [u, v] = pts[(i + 1) % pts.length];
      const p = [mix(x, s, 0.61), mix(mid, t, 0.61)],
        q = [mix(x, u, 0.61), mix(mid, v, 0.61)];
      beam(out, w, p, q, 0.035, fg, lod, tint(C.trim, C.groove, noise(j + i, k) * 0.21));
    }
  }
}
function posts(out, w, idx, j, u, lod) {
  const a = top + 0.11,
    b = top + 0.67,
    shoulder = b - 0.145,
    low = a + 0.029;
  const wh = 0.103;
  const outline = [
    [u - wh, a],
    [u + wh, a],
    [u + wh, shoulder],
    [u + wh * 0.71, b - 0.078],
    [u, b],
    [u - wh * 0.71, b - 0.078],
    [u - wh, shoulder],
  ];
  const c = tint(C.trim, C.stone, noise(idx, j) * 0.42);
  f(
    out,
    w,
    'pale',
    outline.map(([x, y]) => [x, y, 0.002]),
    w.normal,
    c,
  );
  f(
    out,
    w,
    'pale',
    outline.map(([x, y]) => [x, y, -0.15]),
    w.normal.map((v) => -v),
    C.skin,
  );
  if (lod === 0) return;
  const direction = w.p(u + 1, 0, 0).map((p, i) => p - w.p(u, 0, 0)[i]);
  for (const s of [-1, 1]) {
    const x = u + wh * s;
    f(
      out,
      w,
      'pale',
      [
        [x, a, 0.002],
        [x, shoulder, 0.002],
        [x, shoulder, -0.15],
        [x, a, -0.15],
      ],
      direction.map((v) => v * s),
      c,
    );
    f(
      out,
      w,
      'pale',
      [
        [x, shoulder, 0.002],
        [u, b, 0.002],
        [u, b, -0.15],
        [x, shoulder, -0.15],
      ],
      UP,
      c,
    );
  }
  if (lod < 2) return;
  for (let k = 0; k < 3; k++) {
    const y = low + 0.083 + k * 0.132;
    f(
      out,
      w,
      'pale',
      [
        [u - 0.041, y, 0.006],
        [u, y - 0.046, 0.006],
        [u + 0.042, y, 0.006],
        [u, y + 0.048, 0.006],
      ],
      w.normal,
      tint(C.skin, C.trim, k * 0.21),
    );
  }
}
function parapets(out, w, i, lod) {
  const count = [9, 11, 9, 11][i];
  const left = 0.125,
    right = w.length - 0.125;
  const stride = (right - left) / count;
  panel(out, 'floor', w, 0, w.length, top - 0.058, top + 0.112, 0.037, C.stone);
  f(
    out,
    w,
    'floor',
    [
      [0, top + 0.112, 0.037],
      [w.length, top + 0.112, 0.037],
      [w.length, top + 0.112, -0.24],
      [0, top + 0.112, -0.24],
    ],
    UP,
    C.warm,
  );
  for (let j = 0; j <= count; j++) {
    const u = left + stride * j;
    posts(out, w, i, j, u, lod);
    if (j < count) lattice(out, w, u + 0.103, u + stride - 0.103, lod, j);
  }
}
function build(out, lod) {
  const o = mapped(out);
  shell(o, ring, () => bottom, top, {
    wall: 'core',
    roof: 'floor',
    color: C.core,
    roofColor: C.warm,
  });
  const sign = areaSign(ring);
  for (let i = 0; i < ring.length; i++) {
    const w = edge(ring[i], ring[(i + 1) % ring.length], sign);
    ashlar(o, w, i, lod);
    parapets(o, w, i, lod);
  }
  if (lod === 3)
    cap(
      o,
      'floor',
      ring.map(([x, z]) => [x * 0.91, z * 0.895]),
      top + 0.001,
      tint(C.warm, C.grout, 0.38),
    );
}
export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { ground: ['floor'], maxTriangles: 1000 });
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
}, { ground: ['floor'], maxTriangles: 4000 });
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
}, { ground: ['floor'] });
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
}, { ground: ['floor'] });
export const buildMaster = buildCloseup;
