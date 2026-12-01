import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.95),
  trim: surface('trim', 'brick_stack', 0.955),
  dome: surface('roof', 'plaster_lime', 0.94),
  paving: surface('foundation', 'stone_limestone_raw', 0.96),
  aperture: { slot: 'door', localRef: 'color:#55483a', name: 'Shaded recess', roughness: 1 },
  finial: {
    slot: 'trim',
    localRef: 'color:#5b645a',
    name: 'Patinated cupola finial',
    roughness: 0.93,
  },
};
const color = palette({
  wall: 'c9ae8c',
  warm: 'bd9e7c',
  old: 'a68465',
  dark: '705845',
  trim: 'cfb696',
  pale: 'e0c8a8',
  dome: 'bcb8ad',
  domeLight: 'd7d0bd',
  paving: 'b0a891',
  finial: '63796c',
});
const {
  axis: [U, V],
  lowerStep,
  upperStep,
  courtRect,
  courtGrades,
  gateGradeMax,
} = JSON.parse(readFileSync(new URL('../ibn-plan.json', import.meta.url), 'utf8'));
const F = [0, 0, 1],
  B = [0, 0, -1];
const bottom = -1.42;
const tone = (a, b, m) => a.map((v, i) => mix(v, b[i], m));
const hash = (i, j) => ((((i * 401 + j * 719 + i * j * 67 + 737) % 1481) + 1481) % 1481) / 1481;
const mapped = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function rotate(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(mapped), mapped(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(mapped), mapped(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(mapped), mapped(n), u, c);
    },
  };
}
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function fill(out, slot, outer, holes, project, n, tint) {
  const p = outer.concat(...holes);
  let start = outer.length;
  const gaps = holes.map((h) => {
    const here = start;
    start += h.length;
    return here;
  });
  const indices = earcut(p.flat(), gaps);
  for (let i = 0; i < indices.length; i += 3) {
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((j) => project(p[j])),
      n,
      tint,
    );
  }
}
function reveal(out, slot, ring, a, b, normal, tint, first = 0) {
  for (let i = first; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    face(out, slot, [a(p), a(q), b(q), b(p)], normal(p, q, i), tint);
  }
}
function arch(bl, spring, peak, width, count) {
  const right = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    return [width * (1 - t), mix(spring, peak, Math.sin(t * Math.PI * 0.5))];
  });
  return [
    [-width, bl],
    [width, bl],
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}
function ring(out, slot, a, b, placement, n, tint, first = 0) {
  for (let i = first; i < a.length; i++) {
    const j = (i + 1) % a.length;
    face(out, slot, [a[i], a[j], b[j], b[i]].map(placement), n, tint);
  }
}
const E = [1, 0, 0],
  W = [-1, 0, 0];
const northGate = { left: -1.62, right: 0.97, front: -9.22, back: -6.38 };
const gateFloor = gateGradeMax + 0.028;
const flow =
  (orientation, d) =>
  ([x, y]) =>
    orientation === 'east' ? [d, y, x] : [x, y, d];

function cornice(out, min, max, x, n, vertical, y, lod) {
  const faceAt = flow(vertical, x);
  const plane =
    (d) =>
    ([u, h]) =>
      faceAt([u, h]).map((v, i) => v + n[i] * d);
  for (const [bottomY, topY, depth] of [
    [y - 0.31, y - 0.21, 0.072],
    [y - 0.16, y - 0.065, 0.127],
    [y - 0.061, y + 0.045, 0.169],
  ]) {
    fill(out, 'trim', rect(min, max, bottomY, topY), [], plane(depth), n, color.trim);
    face(
      out,
      'trim',
      [
        plane(0)([min, topY]),
        plane(0)([max, topY]),
        plane(depth)([max, topY]),
        plane(depth)([min, topY]),
      ],
      up,
      color.pale,
    );
  }
  if (lod === 0) return;
  const count = Math.round((max - min) * [0, 1.2, 2.8, 4.75][lod]);
  for (let i = 0; i < count; i++) {
    const lo = min + ((i + 0.08) * (max - min)) / count,
      hi = min + ((i + 0.79) * (max - min)) / count;
    fill(
      out,
      'trim',
      rect(lo, hi, y - 0.243, y - 0.083),
      [],
      plane(0.177),
      n,
      tone(color.warm, color.pale, hash(i, 57) * 0.6),
    );
  }
}
function recess(out, shape, at, deep, n, axis, shade, door = false) {
  const center = (shape[0][0] + shape[1][0]) / 2;
  const guide = (p, q, i) =>
    i === 0
      ? up
      : axis === 'east'
        ? [0, -0.28, -Math.sign(p[0] + q[0] - 2 * center)]
        : [-Math.sign(p[0] + q[0] - 2 * center), -0.28, 0];
  reveal(out, 'trim', shape, at, deep, guide, color.old);
  fill(out, door ? 'aperture' : 'wall', shape, [], deep, n, shade);
}
function cupola(out, x, z, base, radius, height, lod, finial = false) {
  const count = [9, 21, 37, 56][lod],
    rings = [3, 7, 12, 19][lod];
  const profile = (t) => radius * Math.pow(1 - Math.min(0.99975, t) * Math.min(0.99975, t), 0.81);
  const point = (a, t) => [
    x + profile(t) * Math.cos(a),
    base + t * height,
    z + profile(t) * Math.sin(a),
  ];
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count,
      b = ((i + 1) * 2 * Math.PI) / count,
      m = (a + b) * 0.5;
    for (let k = 0; k < rings; k++) {
      const t = k / rings,
        s = (k + 1) / rings,
        r0 = profile(t),
        r1 = profile(s),
        scale = ((r0 - r1) * rings) / height,
        n = Math.hypot(1, scale);
      const y0 = base + t * height,
        y1 = base + s * height;
      const tint = tone(color.dome, color.domeLight, 0.09 + hash(i, k) * 0.26);
      out.addQuad(
        'dome',
        'metric:uv',
        [point(a, t), point(a, s), point(b, s), point(b, t)],
        [Math.cos(m) / n, scale / n, Math.sin(m) / n],
        [
          [a * r0, y0],
          [a * r1, y1],
          [b * r1, y1],
          [b * r0, y0],
        ],
        tint,
      );
    }
  }
  face(
    out,
    'dome',
    Array.from({ length: count }, (_, i) => point((i * 2 * Math.PI) / count, 1)),
    up,
    color.domeLight,
  );
  if (finial) {
    block(
      out,
      'finial',
      x - 0.083,
      base + height - 0.012,
      z - 0.083,
      0.166,
      0.172,
      0.166,
      color.finial,
    );
    block(out, 'finial', x - 0.04, base + height + 0.16, z - 0.04, 0.08, 0.09, 0.08, color.finial);
  }
}
function domeChamber(out, x0, x1, z0, z1, wallHeight, shoulder, endRadius, endH, lod, finial) {
  const chord = 0.63;
  const plan = [
    [x0 + chord, z0],
    [x1 - chord, z0],
    [x1, z0 + chord],
    [x1, z1 - chord],
    [x1 - chord, z1],
    [x0 + chord, z1],
    [x0, z1 - chord],
    [x0, z0 + chord],
  ];
  fill(out, 'wall', plan, [], ([x, z]) => [x, wallHeight, z], up, color.warm);
  for (let i = 0; i < plan.length; i++) {
    if (i === 2 && finial) continue;
    const [x, z] = plan[i],
      [a, b] = plan[(i + 1) % plan.length];
    face(
      out,
      'wall',
      [
        [x, bottom, z],
        [a, bottom, b],
        [a, wallHeight, b],
        [x, wallHeight, z],
      ],
      [b - z, 0, x - a],
      color.wall,
    );
  }
  if (finial) {
    const jamb = (x, y, z) => [x, y, z];
    for (const [a, b, h] of [
      [z0 + chord, 0.17, bottom],
      [4.19, z1 - chord, bottom],
      [0.17, 4.19, 6.07],
    ]) {
      face(
        out,
        'wall',
        [jamb(x1, h, a), jamb(x1, h, b), jamb(x1, wallHeight, b), jamb(x1, wallHeight, a)],
        E,
        color.wall,
      );
    }
  }
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2;
  const dx = Math.min((x1 - x0) / 2 - 0.04, endRadius + 0.3),
    dz = Math.min((z1 - z0) / 2 - 0.06, endRadius + 0.31);
  block(out, 'wall', x - dx, wallHeight, z - dz, 2 * dx, shoulder, 2 * dz, color.warm);
  cupola(out, x, z, wallHeight + shoulder, endRadius, endH, lod, finial);
}
function mainFront(out, lod) {
  const faceX = -2.58,
    rearX = -4.55,
    z = 1.975,
    H = 8.45,
    half = 3.08,
    count = [2, 4, 7, 11][lod];
  const front =
    (d) =>
    ([u, y]) => [faceX + d, y, z + u];
  const back =
    (d) =>
    ([u, y]) => [rearX + d, y, z + u];
  const port = arch(upperStep, 3.85, 5.36, 1.48, count);
  const inner = arch(upperStep + 0.016, 3.64, 5.02, 1.24, count);
  const decorative = [];
  const side = [-2.24, 2.24];
  if (lod > 0) {
    for (const u of [-2.31, -1.16, 0, 1.16, 2.31]) {
      decorative.push(arch(6.27, 7.46, 7.91, 0.318, count).map(([p, y]) => [p + u, y]));
    }
    for (const u of side) {
      decorative.push(arch(3.01, 4.69, 5.16, 0.39, count).map(([p, y]) => [p + u, y]));
      decorative.push(arch(0.54, 1.8, 2.26, 0.39, count).map(([p, y]) => [p + u, y]));
    }
  }
  fill(out, 'wall', rect(-half, half, bottom, H), [port, ...decorative], front(0), E, color.wall);
  reveal(
    out,
    'trim',
    port,
    front(0),
    back(0),
    (a, b, i) => (i === 0 ? up : [0, -0.3, -Math.sign(a[0] + b[0])]),
    color.old,
  );
  ring(out, 'trim', port, inner, back(0), E, color.trim);
  const doorway = rect(-0.675, 0.675, upperStep + 0.032, 2.49);
  fill(out, 'wall', inner, [doorway], back(0), E, color.warm);
  recess(out, doorway, back(0), back(-0.18), E, 'east', color.dark, true);
  const rim = arch(upperStep - 0.017, 3.93, 5.49, 1.59, count);
  ring(out, 'trim', port, rim, front(0.039), E, color.trim, 1);
  for (const hole of decorative) recess(out, hole, front(0), front(-0.118), E, 'east', color.old);
  for (const q of [-half, half]) {
    face(
      out,
      'wall',
      [back(0)([q, bottom]), front(0)([q, bottom]), front(0)([q, H]), back(0)([q, H])],
      [0, 0, Math.sign(q)],
      color.warm,
    );
  }
  face(
    out,
    'wall',
    [back(0)([-half, 6.03]), back(0)([half, 6.03]), back(0)([half, H]), back(0)([-half, H])],
    W,
    color.warm,
  );
  face(
    out,
    'wall',
    [front(0)([-half, H]), front(0)([half, H]), back(0)([half, H]), back(0)([-half, H])],
    up,
    color.warm,
  );
  cornice(out, z - half, z + half, faceX, E, 'east', H, lod);
  block(
    out,
    'paving',
    faceX - 0.08,
    bottom,
    z - 1.74,
    0.61,
    lowerStep - bottom,
    3.48,
    color.paving,
  );
  block(
    out,
    'paving',
    rearX - 0.06,
    lowerStep,
    z - 1.55,
    faceX - rearX + 0.31,
    upperStep - lowerStep,
    3.1,
    color.paving,
  );
  if (lod > 1) {
    for (let i = 0; i < 12; i++) {
      const u = -3.0 + i * 0.487;
      if (Math.abs(u) < 1.53) continue;
      for (let j = 0; j < 5; j++) {
        const y = 0.05 + j * 0.122;
        const n = hash(i, j);
        if (n < 0.29) continue;
        fill(
          out,
          'trim',
          rect(u, u + 0.351, y, y + 0.095),
          [],
          front(0.024 + n * 0.012),
          E,
          tone(color.wall, color.old, n * 0.69),
        );
      }
    }
  }
}

function gallery(out, { start, end, back, front, height, axis, n, centers, plain = false }, lod) {
  const count = [2, 3, 6, 9][lod];
  const at = flow(axis, front),
    to = (d) => flow(axis, front - (axis === 'east' ? n[0] : n[2]) * d);
  const beyond = flow(axis, back),
    lo = -0.13;
  const arches = centers.map((c) =>
    arch(lo, height - 1.53, height - 0.61, 0.97, count).map(([x, y]) => [x + c, y]),
  );
  fill(
    out,
    'wall',
    rect(start, end, bottom, height),
    plain || lod === 0 ? [] : arches,
    at,
    n,
    color.wall,
  );
  const opposite = n.map((v) => -v);
  fill(out, 'wall', rect(start, end, bottom, height), [], beyond, opposite, color.warm);
  face(
    out,
    'wall',
    [at([start, height]), at([end, height]), beyond([end, height]), beyond([start, height])],
    up,
    color.wall,
  );
  for (const [q, sign] of [
    [start, -1],
    [end, 1],
  ]) {
    face(
      out,
      'wall',
      [at([q, bottom]), beyond([q, bottom]), beyond([q, height]), at([q, height])],
      axis === 'east' ? [0, 0, sign] : [sign, 0, 0],
      color.wall,
    );
  }
  if (!plain && lod === 0) {
    for (const a of arches) fill(out, 'aperture', a, [], to(-0.022), n, color.dark);
  }
  if (!plain && lod > 0) {
    for (const [i, a] of arches.entries()) {
      const depth = to(0.84),
        c = centers[i];
      const r = arch(lo - 0.032, height - 1.55, height - 0.51, 1.074, count).map(([x, y]) => [
        x + c,
        y,
      ]);
      ring(out, 'trim', a, r, to(-0.037), n, color.trim, 1);
      reveal(
        out,
        'trim',
        a,
        at,
        depth,
        (q, t, j) =>
          j === 0
            ? up
            : axis === 'east'
              ? [0, -0.3, -Math.sign(q[0] + t[0] - 2 * c)]
              : [-Math.sign(q[0] + t[0] - 2 * c), -0.3, 0],
        color.old,
      );
      const opening = rect(c - 0.385, c + 0.385, -0.091, 1.72);
      const light = arch(1.96, 2.28, Math.min(height - 0.93, 2.73), 0.278, count).map(([x, y]) => [
        c + x,
        y,
      ]);
      const setback = to(0.996);
      fill(out, 'wall', a, [opening, light], depth, n, color.warm);
      recess(out, opening, depth, setback, n, axis, color.dark, true);
      recess(out, light, depth, setback, n, axis, color.dark, true);
    }
  }
  cornice(out, start, end, front, n, axis, height, lod);
}
function courtyard(out, lod) {
  const [a, b, c, d] = courtRect;
  const count = lod > 0 ? 8 : 2;
  const point = (i, j) => [
    mix(a, c, i / count),
    courtGrades[((j * 8) / count) * 9 + (i * 8) / count] + 0.027,
    mix(b, d, j / count),
  ];
  for (let j = 0; j < count; j++)
    for (let i = 0; i < count; i++) {
      const p = point(i, j),
        q = point(i + 1, j),
        r = point(i, j + 1),
        s = point(i + 1, j + 1);
      const tint = tone(color.paving, color.pale, 0.026 + hash(j, i) * 0.12);
      face(out, 'paving', [p, r, s], up, tint);
      face(out, 'paving', [p, s, q], up, tint);
    }
}
function gate(out, lod) {
  const { left, right, front, back } = northGate,
    y = 3.32,
    center = (left + right) / 2,
    count = [2, 4, 7, 10][lod];
  const m = arch(gateFloor, 1.92, 2.81, 0.94, count).map(([x, y]) => [x + center, y]);
  const outer = arch(gateFloor - 0.027, 1.94, 2.94, 1.03, count).map(([x, y]) => [x + center, y]);
  const a = flow('north', front),
    b = flow('north', back);
  fill(out, 'wall', rect(left, right, bottom, y), [m], a, B, color.wall);
  fill(out, 'wall', rect(left, right, bottom, y), [m], b, F, color.wall);
  reveal(
    out,
    'trim',
    m,
    a,
    b,
    (p, q, i) => (i === 0 ? up : [-Math.sign(p[0] + q[0] - 2 * center), -0.3, 0]),
    color.warm,
  );
  ring(out, 'trim', m, outer, flow('north', front - 0.03), B, color.trim, 1);
  face(
    out,
    'wall',
    [
      [left, y, front],
      [right, y, front],
      [right, y, back],
      [left, y, back],
    ],
    up,
    color.wall,
  );
  block(
    out,
    'paving',
    center - 0.96,
    bottom,
    front - 0.15,
    1.92,
    gateFloor - bottom,
    back - front + 0.23,
    color.paving,
  );
}
function build(builder, lod) {
  const out = rotate(builder);
  courtyard(out, lod);
  domeChamber(out, -11.04, -4.56, -2.04, 5.21, 6.95, 0.88, 2.91, 3.15, lod, true);
  domeChamber(out, -11.04, -4.58, 5.19, 9.73, 4.58, 0.21, 1.96, 1.67, lod, false);
  mainFront(out, lod);
  gallery(
    out,
    {
      start: -9.24,
      end: -0.03,
      back: -13.65,
      front: -10.96,
      height: 3.34,
      axis: 'east',
      n: E,
      centers: [],
      plain: true,
    },
    lod,
  );
  gallery(
    out,
    {
      start: -13.67,
      end: -1.62,
      back: -9.24,
      front: -6.37,
      height: 3.68,
      axis: 'north',
      n: F,
      centers: [-8.9, -5.84, -2.98],
    },
    lod,
  );
  gallery(
    out,
    {
      start: 0.97,
      end: 12.37,
      back: -9.24,
      front: -6.37,
      height: 3.66,
      axis: 'north',
      n: F,
      centers: [2.42, 5.54, 8.63, 11.08],
    },
    lod,
  );
  gallery(
    out,
    {
      start: -6.38,
      end: 6.8,
      back: 12.37,
      front: 8.05,
      height: 3.94,
      axis: 'east',
      n: W,
      centers: [-4.72, -1.42, 2.12, 5.3],
    },
    lod,
  );
  gallery(
    out,
    {
      start: -4.58,
      end: 12.37,
      back: 9.73,
      front: 6.78,
      height: 3.58,
      axis: 'north',
      n: B,
      centers: [0.04, 3.2, 6.24, 9.62],
    },
    lod,
  );
  gate(out, lod);
  cupola(out, 2.65, -7.74, 3.66, 1.34, 1.25, lod);
  cupola(out, 5.46, -7.74, 3.66, 1.13, 0.97, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
