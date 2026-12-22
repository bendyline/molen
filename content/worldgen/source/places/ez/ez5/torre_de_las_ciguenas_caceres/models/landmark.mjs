import { readFileSync } from 'node:fs';
import {
  areaSign,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  trimBlock,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: surface('wall', 'stone_sandstone_raw', 0.93),
  carved: surface('trim', 'stone_sandstone', 0.86),
  granite: surface('trim', 'stone_granite', 0.94),
  plaster: surface('wall', 'plaster_lime', 0.88),
  tiles: surface('roof', 'tile_ceramic', 0.87),
  glazing: {
    slot: 'window',
    localRef: 'color:#42515e',
    name: 'dark exterior window glass',
    roughness: 0.39,
    metallic: 0.11,
    baseColorFactor: [0.71, 0.79, 0.85, 1],
  },
  wood: surface('trim', 'wood_vertical', 0.87),
  iron: surface('trim', 'metal_painted', 0.74, 0.25),
};
const C = palette({
  wall: 'b4a089',
  pale: 'e4d4b7',
  trim: 'cbb99e',
  shadow: '756450',
  rubble: 'b49d84',
  stone: 'ad9a80',
  gray: '9b998a',
  slate: '898b83',
  dirt: '9b7958',
  moss: '848b70',
  black: '252a25',
  recess: '454034',
  plaster: 'e4e0cd',
  wood: '74604a',
  plank: '67533d',
  iron: '363337',
  tile: '9e6651',
  ridge: '815641',
  green: '56a48b',
  blue: '509bba',
  white: 'f7f3db',
  glass: '515d60',
});
const {
  outline: P,
  axis: [U, V],
  ground,
} = JSON.parse(readFileSync(new URL('../ciguenas-plan.json', import.meta.url), 'utf8'));
const turn = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function frame(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(turn), turn(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(turn), turn(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(turn), turn(n), u, c);
    },
  };
}
function tint(a, b, t) {
  return a.map((v, i) => mix(v, b[i], t));
}
function noise(a, b, c = 0) {
  return ((((a * 173 + b * 907 + c * 337 + a * b * 71 + 293) % 1021) + 1021) % 1021) / 1021;
}
const LOD_STEPS = [4, 7, 12, 18];
function planarFill(out, slot, outer, holes, p, normal, color) {
  const all = outer.concat(...holes);
  let index = outer.length;
  const starts = holes.map((r) => {
    const i = index;
    index += r.length;
    return i;
  });
  const tri = earcut(all.flat(), starts);
  for (let k = 0; k < tri.length; k += 3) {
    const shape = tri.slice(k, k + 3).map((j) => all[j]);
    const [[x, y], [a, b], [u, v]] = shape;
    if (Math.abs((a - x) * (v - y) - (b - y) * (u - x)) > 1e-6)
      face(out, slot, shape.map(p), normal, color);
  }
}
function path(q, n, pad = 0) {
  if (q.circle)
    return Array.from({ length: n * 2 }, (_, i) => {
      const a = (2 * Math.PI * i) / (n * 2);
      return [q.c + (q.r + pad) * Math.cos(a), q.k + (q.r + pad) * Math.sin(a)];
    });
  const l = q.r + pad,
    h = q.h + pad;
  if (q.rect)
    return [
      [q.c - l, q.b - pad],
      [q.c + l, q.b - pad],
      [q.c + l, q.k + pad],
      [q.c - l, q.k + pad],
    ];
  return [
    [q.c - l, q.b - pad],
    [q.c + l, q.b - pad],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const theta = (i * Math.PI) / n;
      const y = q.pointed
        ? Math.pow(Math.max(0, 1 - Math.abs(Math.cos(theta))), 0.66)
        : Math.sin(theta);
      return [q.c + l * Math.cos(theta), q.k + h * y];
    }),
  ];
}
function wall(out, w, b, t, openings, lod, slot, color) {
  const boundary = [
    [0, b[0]],
    [w.length, b[1]],
    [w.length, t[1]],
    [0, t[0]],
  ];
  planarFill(
    out,
    slot,
    boundary,
    openings.map((q) => path(q, LOD_STEPS[lod])),
    ([x, y]) => w.p(x, y),
    w.normal,
    color,
  );
}
function reveal(out, w, q, lod) {
  const n = LOD_STEPS[lod],
    inner = path(q, n),
    d = q.depth ?? 0.36;
  const depth = q.depthFactor ?? 1;
  for (const [[a, b], i] of pairs(closed(inner)).map((p, i) => [p, i])) {
    const rise = b[1] - a[1];
    const tangent = w.p(1, 0).map((v, j) => v - w.p(0, 0)[j]);
    const normal = [-tangent[0] * rise, b[0] - a[0], -tangent[2] * rise];
    const facing = i === 0 ? up : normal;
    face(
      out,
      'carved',
      [w.p(...a), w.p(...b), w.p(...b, -d), w.p(...a, -d)],
      facing,
      tint(C.trim, C.shadow, 0.34),
    );
  }
  if (!q.open)
    planarFill(
      out,
      q.slot ?? 'wood',
      inner,
      [],
      ([x, y]) => w.p(x, y, -d),
      w.normal,
      q.color ?? C.recess,
    );
  if (lod === 0 && !q.portico) return;
  const layers = q.layers ?? [0.21];
  let previous = inner,
    previousD = 0;
  for (const [j, pad] of layers.entries()) {
    const outer = path(q, n, pad),
      nextD = 0.043 * (j + 1) * depth;
    for (let i = 1; i < inner.length; i++) {
      const k = (i + 1) % inner.length;
      face(
        out,
        'carved',
        [
          w.p(...previous[i], previousD),
          w.p(...previous[k], previousD),
          w.p(...outer[k], nextD),
          w.p(...outer[i], nextD),
        ],
        w.normal,
        tint(C.trim, (j + i) % 3 === 0 ? C.pale : C.shadow, noise(i, j, 8) * 0.37),
      );
    }
    previous = outer;
    previousD = nextD;
  }
}
function rubble(out, w, b, t, openings, lod, entrance) {
  const dx = lod === 1 ? 1.28 : lod === 2 ? 0.57 : 0.39,
    dy = lod === 1 ? 1.05 : lod === 2 ? 0.43 : 0.28;
  const count = Math.ceil(w.length / dx),
    rows = Math.ceil((t - b) / dy);
  const hues = [C.stone, C.pale, C.slate, C.rubble, C.dirt, C.shadow, C.gray, C.moss];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const r = noise(i, j, count);
      if (r < (lod === 1 ? 0.68 : lod === 2 ? 0.4 : 0.13)) continue;
      const x = (i + 0.09 + (j % 2) * 0.31 + (r - 0.5) * 0.14) * dx,
        y = b + (j + 0.015 + noise(j, i, 4) * 0.14) * dy;
      const X = x + dx * (0.79 + 0.16 * noise(i, j, 17)),
        Y = y + dy * (0.78 + 0.18 * noise(j, i, 13));
      if (x < 0.006 || X > w.length - 0.013 || Y > t - 0.026) continue;
      if (
        openings.some(
          (q) =>
            X > q.c - q.r - (q.portico ? 0.65 : 0.16) &&
            x < q.c + q.r + (q.portico ? 0.65 : 0.16) &&
            Y > q.b - 0.1 &&
            y < q.k + q.h + 0.65,
        )
      )
        continue;
      if (entrance && x > entrance.c - 1.77 && X < entrance.c + 1.77 && y < entrance.k + 0.41)
        continue;
      const d = 0.008 + 0.025 * r,
        W = X - x,
        H = Y - y;
      const polygon = [
        [x, y + H * 0.22],
        [x + W * 0.23, y],
        [X - W * 0.09, y + H * 0.1],
        [X, y + H * 0.59],
        [X - W * 0.13, Y],
        [x + W * 0.26, Y - H * 0.11],
      ];
      face(
        out,
        'granite',
        polygon.map(([x, y]) => w.p(x, y, d)),
        w.normal,
        tint(C.rubble, hues[Math.floor(noise(i, j, 23) * hues.length)], 0.45 + r * 0.2),
      );
    }
}

const sign = areaSign(P);
const edges = pairs(closed(P));
const spring = 22.66;
const crown = 24.03;
const tip = 25.08;

function pier(out, w, x, y, r, h, near, far, shade = C.trim) {
  trimBlock(out, 'granite', w, x - r, x + r, y, y + h, near, far, shade);
}

function stepCorbel(out, w, x, y, lod) {
  pier(out, w, x, y, 0.137, 0.159, -0.035, 0.13, C.shadow);
  pier(out, w, x, y + 0.122, 0.15, 0.154, -0.027, 0.23, C.trim);
  if (lod > 1) pier(out, w, x, y + 0.217, 0.147, 0.147, -0.03, 0.305, C.pale);
  pier(out, w, x, y + 0.294, 0.17, 0.127, -0.03, 0.382, C.trim);
}

function battlement(out, w, lod) {
  const l = w.length;
  const mid = l / 2;
  const ledge = 0.413;
  const inside = w.normal.map((v) => -v);
  face(
    out,
    'rubble',
    [w.p(0, spring - 0.024), w.p(l, spring - 0.024), w.p(l, crown), w.p(0, crown)],
    w.normal,
    C.wall,
  );
  face(
    out,
    'carved',
    [w.p(0, 23.23, -0.084), w.p(l, 23.23, -0.084), w.p(l, crown, -0.084), w.p(0, crown, -0.084)],
    inside,
    C.gray,
  );
  pier(out, w, mid, spring, 0.5 * l, 0.133, -0.065, 0.19, C.shadow);
  pier(out, w, mid, spring + 0.126, 0.5 * l, 0.2, -0.106, ledge, C.trim);
  pier(out, w, mid, spring + 0.324, 0.5 * l, 0.144, -0.103, ledge + 0.027, C.pale);
  pier(out, w, mid, spring + 0.465, 0.5 * l, crown - spring - 0.465, -0.086, ledge * 0.94, C.trim);
  face(
    out,
    'granite',
    [
      w.p(0, spring + 0.125, -0.05),
      w.p(0, spring + 0.125, ledge),
      w.p(l, spring + 0.125, ledge),
      w.p(l, spring + 0.125, -0.05),
    ],
    [0, -1, 0],
    C.shadow,
  );
  if (lod > 0) {
    const count = Math.round(l / 1.0);
    for (let j = 0; j < count; j++) stepCorbel(out, w, (l * (j + 0.5)) / count, spring - 0.32, lod);
  }
  for (const [t, r] of [
    [0.041, 0.38],
    [0.36, 0.326],
    [0.674, 0.326],
    [0.959, 0.38],
  ]) {
    const x = t * l;
    pier(out, w, x, crown, r, tip - crown, -0.084, ledge * 0.94, C.trim);
    face(
      out,
      'granite',
      [
        w.p(x - r, crown, -0.084),
        w.p(x + r, crown, -0.084),
        w.p(x + r, tip, -0.084),
        w.p(x - r, tip, -0.084),
      ],
      inside,
      C.trim,
    );
    if (lod > 0) {
      pier(out, w, x, tip - 0.076, r + 0.037, 0.095, -0.13, ledge, C.pale);
      if (lod === 3)
        pier(out, w, x, crown + 0.39, r + 0.004, 0.036, ledge * 0.925, ledge * 0.949, C.shadow);
    }
  }
  if (lod > 1) pier(out, w, mid, 23.13, 0.5 * l, 0.078, -0.092, ledge * 0.974, C.shadow);
}

function joinCorniceCorners(out) {
  const normals = edges.map(([a, b]) => edge(a, b, sign).normal);
  for (const [i, p] of P.entries()) {
    const n = normals[(i + normals.length - 1) % normals.length],
      m = normals[i];
    const mitre = 1 + n[0] * m[0] + n[2] * m[2];
    const shift = (u, d, y) => [p[0] + u[0] * d, y, p[1] + u[2] * d];
    const bisect = [(n[0] + m[0]) / mitre, 0, (n[2] + m[2]) / mitre];
    for (const [base, h, d, color] of [
      [spring + 0.126, 0.2, 0.413, C.trim],
      [spring + 0.324, 0.144, 0.44, C.pale],
      [spring + 0.465, crown - spring - 0.465, 0.388, C.trim],
    ]) {
      const facePoints = (y) => [shift(n, d, y), shift(bisect, d, y), shift(m, d, y)];
      const [a, b, c] = facePoints(base),
        [A, B, C0] = facePoints(base + h);
      face(out, 'granite', [a, b, B, A], n, color);
      face(out, 'granite', [b, c, C0, B], m, color);
      face(out, 'granite', [[p[0], base + h, p[1]], A, B, C0], up, color);
      face(out, 'granite', [[p[0], base, p[1]], a, b, c], [0, -1, 0], C.shadow);
    }
  }
}

function recess(c, b, r, h, close) {
  return {
    c,
    r,
    b,
    k: b + h * 0.65,
    h: h * 0.35,
    depth: close ? 0.46 : 0.387,
    slot: 'glazing',
    color: C.glass,
    layers: close ? [0.067, 0.129] : [0.083],
  };
}

function dressedCorners(out, w, b, lod) {
  if (lod < 2) return;
  const l = w.length;
  const h = lod === 2 ? 0.85 : 0.59;
  for (const [x, y, dir] of [
    [0.01, b[0], 1],
    [l - 0.01, b[1], -1],
  ]) {
    const count = Math.floor((spring - y - 0.39) / h);
    for (let i = 0; i < count; i++) {
      const width = (i % 2 === 0 ? 0.39 : 0.293) + 0.09 * noise(i, 20 + dir);
      const k = x + (dir * width) / 2;
      pier(
        out,
        w,
        k,
        y + i * h,
        0.5 * width,
        h - 0.029,
        -0.018,
        0.028,
        tint(C.trim, i % 3 === 0 ? C.pale : C.gray, 0.41 + noise(i, 5) * 0.19),
      );
    }
  }
}

function masonry(out, lod) {
  for (const [i, [a, b]] of edges.entries()) {
    const w = edge(a, b, sign);
    const l = w.length;
    const groundBase = [ground[i] - 0.87, ground[(i + 1) % P.length] - 0.87];
    const windows = [];
    if (i === 3) {
      windows.push(recess(l * 0.535, 20.78, 0.284, 0.88, true));
      windows.push(recess(l * 0.733, 11.58, 0.259, 0.82, true));
      windows.push(recess(l * 0.43, 6.39, 0.304, 0.94, true));
    }
    if (i === 2 && lod > 0) {
      windows.push(recess(l * 0.62, 20.57, 0.252, 0.784, false));
      if (lod > 1) windows.push(recess(l * 0.48, 12.82, 0.202, 0.766, false));
    }
    if (i === 0 && lod > 1) windows.push(recess(l * 0.583, 20.2, 0.252, 0.8, false));
    wall(out, w, groundBase, [spring, spring], windows, lod, 'rubble', C.wall);
    for (const q of windows) {
      reveal(out, w, q, lod);
      if (lod > 1) {
        pier(out, w, q.c, q.b - 0.095, q.r + 0.117, 0.114, -0.014, 0.114, C.pale);
        if (lod === 3)
          tube(
            out,
            'iron',
            w.p(q.c, q.b + 0.034, -0.07),
            w.p(q.c, q.k + 0.12, -0.07),
            0.021,
            C.iron,
            4,
          );
      }
    }
    if (lod === 3 || (lod === 2 && (i === 2 || i === 3)))
      rubble(out, w, Math.max(...groundBase), spring, windows, Math.max(2, lod), false);
    dressedCorners(out, w, groundBase, lod);
    battlement(out, w, lod);
  }
}

function roofTerrace(out, lod) {
  const deckY = 23.28;
  const deck = P.map(([x, z]) => [x, deckY, z]);
  face(out, 'carved', deck, up, C.gray);
  if (lod < 2) return;
  for (const [i, [a, b]] of edges.entries()) {
    const w = edge(a, b, sign);
    const l = w.length;
    for (const t of [0.18, 0.5, 0.81])
      pier(
        out,
        w,
        l * t,
        deckY + 0.052,
        0.104,
        0.074,
        -0.153,
        -0.041,
        tint(C.gray, C.trim, noise(i, t) * 0.41),
      );
  }
}

function build(raw, lod) {
  const out = frame(raw);
  masonry(out, lod);
  joinCorniceCorners(out);
  roofTerrace(out, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
