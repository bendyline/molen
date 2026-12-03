import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  block,
  cap,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  ring,
  surface,
  trimBlock,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ashlar: surface('wall', 'stone_ashlar', 0.9),
  rubble: surface('wall', 'stone_sandstone_raw', 0.91),
  granite: surface('trim', 'stone_granite', 0.88),
  plaster: surface('wall', 'plaster_lime', 0.89),
  tiles: surface('roof', 'tile_ceramic', 0.86),
  wood: surface('trim', 'wood_vertical', 0.9),
  iron: surface('trim', 'metal_painted', 0.73, 0.23),
};
const C = palette({
  stone: 'b2a08a',
  pale: 'c0b19b',
  shadow: '8a7d6c',
  gray: '9b9a8f',
  trim: 'a79d8c',
  tile: '986e58',
  ridge: '8d624b',
  rubble: 'ac987e',
  recess: '4e4034',
  black: '2d2721',
  wood: '62503b',
  iron: '47443e',
  lime: 'e0d6bd',
  court: 'bbb19a',
  sand: 'b5aa91',
});
const {
  outline: P,
  axis: [U, V],
  ground,
  court,
} = JSON.parse(readFileSync(new URL('../carvajal-plan.json', import.meta.url), 'utf8'));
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
const LOD_STEPS = [4, 8, 12, 20],
  down = [0, -1, 0];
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
function wallPanel(out, slot, w, x0, x1, y0, y1, d, color) {
  face(
    out,
    slot,
    [w.p(x0, y0, d), w.p(x1, y0, d), w.p(x1, y1, d), w.p(x0, y1, d)],
    w.normal,
    color,
  );
}
function wall(out, w, b, t, openings, lod, slot = 'ashlar', c = C.stone, seed = 1) {
  const upper = [t[0], t[1]];
  const boundary = [
    [0, b[0]],
    [w.length, b[1]],
    [w.length, upper[1]],
    [0, upper[0]],
  ];
  planarFill(
    out,
    slot,
    boundary,
    openings.map((q) => path(q, LOD_STEPS[lod])),
    ([x, y]) => w.p(x, y),
    w.normal,
    c,
  );
  if (lod < 2) return;
  const step = lod === 2 ? 1.02 : 0.62,
    wide = lod === 2 ? 1.62 : 1.13;
  const rows = Math.ceil((Math.max(...t) - Math.max(...b)) / step);
  const cols = Math.ceil(w.length / wide);
  for (let j = 0; j < rows; j++) {
    const y = Math.max(...b) + j * step + 0.033;
    for (let i = 0; i < cols; i++) {
      const a = (i + 0.12 + (j % 2) * 0.48) * wide,
        c0 = a + wide * (0.77 + 0.14 * noise(i, j, seed)),
        mid = (a + c0) / 2;
      const y1 = y + step * (0.84 + 0.07 * noise(i, j, 4));
      if (
        c0 > w.length - 0.025 ||
        y1 > mix(t[0], t[1], mid / w.length) - 0.047 ||
        noise(i, j, seed + 3) < 0.32
      )
        continue;
      if (
        openings.some(
          (q) =>
            c0 > q.c - q.r - 0.15 && a < q.c + q.r + 0.15 && y1 > q.b - 0.1 && y < q.k + q.h + 0.17,
        )
      )
        continue;
      const g = noise(i, j, seed + 7);
      const shade = tint(
        c,
        g > 0.57 ? C.pale : g > 0.28 ? C.gray : C.shadow,
        (g > 0.8 ? 0.2 : 0.09) + g * 0.15,
      );
      wallPanel(out, slot, w, a, c0, y, y1, 0.008 + g * 0.007, shade);
    }
  }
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
      'ashlar',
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
        'ashlar',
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
const sign = areaSign(P);
const front = edge(P[5], P[6], sign),
  returnWall = edge(P[4], P[5], sign);
const eave = 10.54;
const entrance = {
  c: 7.98,
  r: 1.74,
  b: 0.78,
  k: 3.07,
  h: 1.65,
  depth: 0.66,
  layers: [0.26, 0.52],
  portico: true,
  color: C.wood,
};
const cornerFront = {
  c: 1.03,
  r: 0.57,
  b: 5.91,
  k: 7.66,
  h: 0.51,
  depth: 0.34,
  pointed: true,
  layers: [0.19],
  color: C.wood,
};
const cornerSide = { ...cornerFront, c: returnWall.length - 1.05 };
const branchCorner = 2.8;
function boardedDoor(out, w, q, lod) {
  reveal(out, w, q, lod);
  const count = [4, 8, 14, 21][lod],
    d = -q.depth + 0.026;
  const width = q.r / count;
  for (let i = 0; i < count; i++) {
    const x = q.c + (2 * i + 1 - count) * width,
      u = (x - q.c) / q.r;
    const top = q.k + q.h * Math.sqrt(Math.max(0, 1 - u * u)) - 0.054;
    wallPanel(
      out,
      'wood',
      w,
      x - width * 0.9,
      x + width * 0.9,
      q.b + 0.04,
      top,
      d,
      tint(C.wood, C.black, noise(i, 0) * 0.49),
    );
  }
  for (const y of [1.32, 2.38]) {
    wallPanel(out, 'iron', w, q.c - q.r * 0.96, q.c + q.r * 0.96, y, y + 0.071, d + 0.032, C.iron);
    if (lod >= 2)
      for (let i = 0; i < 15; i++) {
        const x = q.c + q.r * 0.92 * ((2 * i + 1) / 15 - 1);
        tube(
          out,
          'iron',
          w.p(x, y + 0.03, d + 0.038),
          w.p(x, y + 0.03, d + 0.071),
          0.024,
          C.iron,
          5,
        );
      }
  }
  if (lod < 1) return;
  const n = lod === 1 ? 10 : lod === 2 ? 14 : 21;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n + 0.008,
      b = ((i + 1) * Math.PI) / n - 0.008;
    const p = (angle, r, h, d) => w.p(q.c + r * Math.cos(angle), q.k + h * Math.sin(angle), d);
    face(
      out,
      'granite',
      [
        p(a, q.r + 0.06, q.h + 0.06, 0.045),
        p(a, q.r + 0.55, q.h + 0.531, 0.063),
        p(b, q.r + 0.55, q.h + 0.531, 0.063),
        p(b, q.r + 0.06, q.h + 0.06, 0.045),
      ],
      w.normal,
      tint(C.trim, i % 4 === 0 ? C.gray : C.pale, 0.2 + noise(i, n) * 0.3),
    );
  }
  for (const d of [-1, 1]) {
    const a = q.c + d * (q.r + 0.08),
      b = q.c + d * (q.r + 0.54);
    for (let y = q.b; y < q.k - 0.13; y += 0.43) {
      wallPanel(
        out,
        'granite',
        w,
        Math.min(a, b),
        Math.max(a, b),
        y,
        Math.min(q.k, y + 0.411),
        0.064,
        C.trim,
      );
    }
  }
}
function porchHeraldry(out, w, lod) {
  const c = entrance.c - 0.11,
    y = 6.69,
    d = 0.12;
  const rectTop = y + 2.22,
    rectBottom = y - 1.25;
  trimBlock(out, 'granite', w, c - 1.43, c + 1.43, rectTop - 0.173, rectTop, 0.023, 0.18, C.pale);
  trimBlock(
    out,
    'granite',
    w,
    c - 1.28,
    c + 1.28,
    rectBottom,
    rectBottom + 0.13,
    0.023,
    0.17,
    C.trim,
  );
  if (lod > 0)
    for (const x of [c - 1.35, c + 1.35]) {
      trimBlock(
        out,
        'granite',
        w,
        x - 0.047,
        x + 0.047,
        rectBottom - 0.16,
        rectTop - 0.1,
        0.02,
        0.167,
        C.trim,
      );
      const [a, , z] = w.p(x, rectBottom, 0.12);
      ring(
        out,
        'granite',
        [a, z],
        [
          [rectBottom - 0.41, 0.045],
          [rectBottom - 0.33, 0.1],
          [rectBottom - 0.26, 0.125],
          [rectBottom - 0.2, 0.15],
          [rectBottom - 0.07, 0.18],
          [rectBottom + 0.01, 0.2],
        ],
        lod < 2 ? 5 : 10,
        C.trim,
      );
    }
  const q = [
    [-0.61, 0.66],
    [-0.28, 0.56],
    [0, 0.73],
    [0.28, 0.58],
    [0.61, 0.69],
    [0.59, -0.35],
    [0.43, -0.62],
    [0, -0.88],
    [-0.44, -0.63],
    [-0.6, -0.34],
  ];
  planarFill(out, 'granite', q, [], ([x, h]) => w.p(c + x, y + h, d + 0.075), w.normal, C.pale);
  if (lod > 1)
    tubePath(
      out,
      'granite',
      closed(q).map(([x, h]) => w.p(c + x, y + h, d + 0.09)),
      0.036,
      C.trim,
      6,
    );
  face(
    out,
    'granite',
    [
      [c - 0.53, y + 0.49],
      [c - 0.37, y + 0.6],
      [c + 0.47, y - 0.43],
      [c + 0.35, y - 0.59],
    ].map((p) => w.p(...p, d + 0.097)),
    w.normal,
    C.shadow,
  );
  if (lod === 0) return;
  const [a, , z] = w.p(c, y + 0.82, d + 0.06);
  ring(
    out,
    'granite',
    [a, z],
    [
      [y + 0.76, 0.25],
      [y + 0.88, 0.2],
      [y + 0.99, 0.13],
      [y + 1.18, 0.23],
      [y + 1.36, 0.21],
      [y + 1.47, 0.12],
      [y + 1.63, 0.08],
      [y + 1.71, 0.025],
    ],
    lod === 1 ? 5 : 9,
    C.trim,
  );
}
function ironFence(out, w, left, right, y, depth, lod) {
  const rails = [y + 0.11, y + 0.9];
  if (lod < 2) {
    for (const Y of rails)
      wallPanel(out, 'iron', w, left, right, Y - 0.028, Y + 0.028, depth, C.iron);
    for (let i = 0; i <= 4; i++) {
      const a = mix(left, right, i / 4);
      wallPanel(out, 'iron', w, a - 0.019, a + 0.019, rails[0], rails[1], depth, C.iron);
    }
    return;
  }
  for (const Y of rails) {
    tube(out, 'iron', w.p(left, Y, depth), w.p(right, Y, depth), 0.034, C.iron, 4);
    if (lod > 1) {
      tube(
        out,
        'iron',
        w.p(left, Y + 0.044, depth - 0.026),
        w.p(right, Y + 0.044, depth - 0.026),
        0.013,
        C.iron,
        4,
      );
    }
  }
  const num = lod === 0 ? 4 : lod === 1 ? 6 : Math.ceil((right - left) / 0.17);
  for (let i = 0; i <= num; i++) {
    const a = mix(left, right, i / num),
      r = i === 0 || i === num ? 0.036 : 0.018;
    tube(out, 'iron', w.p(a, y + 0.082, depth), w.p(a, y + 0.916, depth), r, C.iron, 4);
    if (lod >= 2)
      tube(out, 'iron', w.p(a, y + 0.396, depth), w.p(a, y + 0.558, depth), 0.03, C.iron, 5);
  }
}
function balcony(out, w, q, lod, span = q.r + 0.26) {
  const l = Math.max(0, q.c - span),
    r = Math.min(w.length, q.c + span),
    base = q.b - 0.09;
  const depth = lod === 0 ? 0.44 : 0.57;
  trimBlock(out, 'iron', w, l, r, base - 0.118, base, 0.009, depth + 0.04, C.iron);
  ironFence(out, w, l, r, base, depth, lod);
  for (const x of [l, r]) {
    if (lod > 1)
      tube(out, 'iron', w.p(x, base + 0.88, depth), w.p(x, base + 0.88, 0.025), 0.026, C.iron, 4);
    if (lod === 3 || (lod === 2 && q.pointed)) {
      const p = Array.from({ length: 16 }, (_, i) => {
        const u = i / 15,
          a = u * 1.32 * Math.PI;
        return w.p(x, base - 0.31 + 0.17 * Math.cos(a) * u, 0.29 + 0.2 * Math.sin(a) * u);
      });
      tubePath(out, 'iron', p, 0.022, C.iron, 5);
    }
  }
}
function shutter(out, w, q, lod) {
  reveal(out, w, q, lod);
  if (lod < 2) return;
  const [lo, hi] = [q.b + 0.04, q.k - 0.04],
    d = -q.depth + 0.04;
  for (const x of [q.c - q.r * 0.45, q.c, q.c + q.r * 0.45])
    tube(out, 'wood', w.p(x, lo, d), w.p(x, hi, d), 0.021, C.shadow, 4);
  for (const y of [mix(lo, hi, 0.28), mix(lo, hi, 0.68)])
    tube(
      out,
      'wood',
      w.p(q.c - q.r * 0.975, y, d),
      w.p(q.c + q.r * 0.975, y, d),
      0.023,
      C.shadow,
      4,
    );
}
function grate(out, w, q, lod) {
  if (lod < 2) return;
  const count = [0, 4, 6, 8][lod];
  for (let i = 0; i < count; i++) {
    const x = q.c + q.r * 0.86 * (((i + 0.5) * 2) / count - 1);
    tube(out, 'iron', w.p(x, q.b + 0.03, 0.071), w.p(x, q.k - 0.03, 0.071), 0.019, C.iron, 4);
  }
  for (const y of [mix(q.b, q.k, 0.24), mix(q.b, q.k, 0.67)])
    tube(
      out,
      'iron',
      w.p(q.c - q.r * 0.96, y, 0.075),
      w.p(q.c + q.r * 0.96, y, 0.075),
      0.023,
      C.iron,
      4,
    );
}
const win = (c, y, r = 0.53, h = 2.06) => ({
  c,
  r,
  b: y,
  k: y + h,
  h: 0,
  rect: true,
  depth: 0.24,
  layers: [0.123],
  color: C.wood,
});
function eaves(out, w, lod) {
  if (w.length < 0.65) return;
  trimBlock(out, 'granite', w, 0, w.length, eave - 0.205, eave - 0.055, 0, 0.135, C.trim);
  wallPanel(out, 'ashlar', w, 0, w.length, eave - 0.076, eave + 0.025, 0.154, C.pale);
  if (lod < 2) return;
  const step = lod === 2 ? 0.47 : 0.29;
  for (let x = 0.13; x < w.length - 0.078; x += step) {
    const cut = Math.min(w.length, x + step * 0.6);
    trimBlock(
      out,
      'tiles',
      w,
      x,
      cut,
      eave - 0.043,
      eave + 0.081,
      0.031,
      0.222,
      tint(C.tile, C.ridge, noise(Math.round(x / step), 2) * 0.74),
    );
  }
}
function exterior(out, lod) {
  for (const [[a, b], i] of pairs(closed(P)).map((p, i) => [p, i])) {
    const w = edge(a, b, sign);
    const base = [ground[i] - 0.94, ground[(i + 1) % P.length] - 0.94];
    const slots = i === 5 || i === 6 ? 'ashlar' : 'rubble';
    let openings = [];
    if (i === 5) {
      openings =
        lod === 0 ? [entrance, cornerFront] : [entrance, cornerFront, win(15.35, 5.67, 0.56, 2.21)];
    } else if (i === 4) {
      openings =
        lod === 0
          ? [cornerSide]
          : [cornerSide, win(branchCorner, 5.89, 0.52, 2.1), win(branchCorner, 1.43, 0.55, 1.46)];
    } else if (lod > 0 && i < 4 && w.length > 1.85) {
      const n = w.length > 6.5 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        const c = (w.length * (j + 0.5)) / n;
        openings.push(win(c, 5.88, 0.47, 1.96), win(c, 1.32, 0.42, 1.51));
      }
    } else if (lod > 0 && [28, 29, 32, 33].includes(i) && w.length > 3) {
      openings = [win(w.length * 0.34, 5.38, 0.46, 1.81), win(w.length * 0.72, 5.38, 0.49, 1.74)];
    }
    const seam = i >= 8 && i < 26;
    wall(
      out,
      w,
      base,
      [eave, eave],
      openings,
      seam ? 0 : lod,
      slots,
      slots === 'ashlar' ? C.stone : C.rubble,
      i + 14,
    );
    for (const q of openings) {
      if (q === entrance) boardedDoor(out, w, q, lod);
      else {
        shutter(out, w, q, lod);
        if (q.b > 5 && i <= 5 && (lod > 0 || q === cornerFront))
          balcony(out, w, q, lod, q === cornerFront || q === cornerSide ? 1.01 : undefined);
        if (q.b < 3) grate(out, w, q, lod);
      }
    }
    if (!seam && (lod > 0 || [0, 4, 5, 28, 29, 32].includes(i))) eaves(out, w, lod);
  }
  porchHeraldry(out, front, lod);
  if (lod > 0) {
    const L = front.p(0.09, cornerFront.b - 0.09, 0.57),
      R = returnWall.p(returnWall.length - 0.093, cornerSide.b - 0.09, 0.57);
    const pivot = [P[5][0] - 0.4, L[1], P[5][1] + 0.57];
    face(out, 'iron', [L, pivot, R, at(P[5], L[1])], up, C.iron);
    const high = ([x, y, z]) => [x, y + 0.88, z];
    tubePath(out, 'iron', [L, pivot, R].map(high), 0.034, C.iron, lod === 1 ? 4 : 6);
    tube(out, 'iron', pivot, high(pivot), 0.026, C.iron, 5);
  }
}
const patio = [
  [court.left, court.front],
  [court.right, court.front],
  [court.right, court.back],
  [court.left, court.back],
];
function pointSegment([x, z], [a, b], [c, d]) {
  const t = Math.max(
    0,
    Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) * (c - a) + (d - b) * (d - b))),
  );
  return Math.hypot(x - mix(a, c, t), z - mix(b, d, t));
}
const exteriorSegments = pairs(closed(P)),
  patioSegments = pairs(closed(patio));
function roofHeight(x, z) {
  const nearest = (segments) => Math.min(...segments.map(([a, b]) => pointSegment([x, z], a, b)));
  return eave + 0.3 * Math.min(4.9, nearest(exteriorSegments), nearest(patioSegments));
}
function clip(r, axis, x, sign) {
  const clipped = [];
  for (const [a, b] of pairs(closed(r))) {
    const A = (a[axis] - x) * sign,
      B = (b[axis] - x) * sign;
    if (A >= 0) clipped.push(a);
    if ((A < 0 && B > 0) || (A > 0 && B < 0)) {
      const t = A / (A - B);
      clipped.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]);
    }
  }
  return clipped;
}
function roof(out, lod) {
  const X =
    lod === 0
      ? [-17, court.left, court.right, 5.6, 11.0, 18]
      : [-17, -11.84, court.left, -4.9, court.right, 2.1, 5.6, 8.23, 11.0, 14.12, 18];
  const Z =
    lod === 0
      ? [-18, court.back, court.front, 7.97, 14]
      : [-18, -12.05, -8.58, court.back, -1.46, court.front, 5.47, 7.97, 10.62, 14];
  for (const [i, [left, right]] of pairs(X).entries())
    for (const [j, [back, front]] of pairs(Z).entries()) {
      if (left >= court.left && right <= court.right && back >= court.back && front <= court.front)
        continue;
      const r = clip(clip(clip(clip(P, 0, left, 1), 0, right, -1), 1, back, 1), 1, front, -1);
      if (r.length < 3) continue;
      planarFill(
        out,
        'tiles',
        r,
        [],
        ([x, z]) => [x, roofHeight(x, z), z],
        up,
        tint(C.tile, C.ridge, noise(i, j) * 0.23),
      );
    }
}
function pier(out, p, lod) {
  const y = court.floor,
    profile = [
      [y, 0.35],
      [y + 0.095, 0.35],
      [y + 0.15, 0.29],
      [y + 0.21, 0.245],
      [y + 0.3, 0.22],
      [y + 3.0, 0.202],
      [y + 3.07, 0.25],
      [y + 3.19, 0.25],
      [y + 3.25, 0.318],
      [y + 3.36, 0.325],
    ];
  ring(
    out,
    'granite',
    p,
    lod === 0 ? profile.filter((_, i) => [0, 3, 4, 5, 9].includes(i)) : profile,
    [5, 8, 12, 14][lod],
    C.pale,
  );
}
function staircase(out, y) {
  const center = (court.left + court.right) * 0.5;
  const left = center - 1.48,
    near = court.back - 1.72;
  const n = 15,
    run = 0.253;
  for (let i = 0; i < n; i++) {
    const level = 0.195 * (i + 1);
    block(
      out,
      'granite',
      left,
      y - 0.014,
      near - run * (i + 1),
      1.35,
      level + 0.014,
      run + 0.006,
      C.pale,
    );
    block(
      out,
      'plaster',
      left + 1.35,
      y,
      near - run * (i + 1),
      0.18,
      level + 0.52,
      run + 0.006,
      C.lime,
    );
  }
  const end = near - run * n;
  block(out, 'granite', left, y + 2.76, end - 0.38, 1.53, 0.18, 0.4, C.pale);
  const inner = [
    [center + 2.54, near + 0.07],
    [center + 2.54, end - 0.41],
    [center - 2.56, end - 0.41],
    [center - 2.56, near + 0.07],
  ];
  for (const [a, b] of pairs(inner)) {
    const w = edge(a, b, 1);
    wall(out, w, [y - 0.034, y - 0.034], [y + 5.24, y + 5.24], [], 0, 'plaster', C.lime);
  }
  cap(out, 'plaster', inner, y + 0.016, C.court);
}
function patioGallery(out, lod) {
  const y = court.floor,
    bottom = y + 0.035;
  cap(out, 'plaster', patio, y, C.court);
  const cmp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  for (const [[a, b], i] of patioSegments.map((x, i) => [x, i])) {
    const w = edge(a, b, -areaSign(patio));
    const spans = i % 2 === 0 ? 1 : 2;
    const openings = Array.from({ length: spans }, (_, i) => ({
      c: (w.length * (i + 0.5)) / spans,
      r: w.length / (2 * spans) - 0.24,
      b: bottom,
      k: y + 3.09,
      h: spans === 1 ? 1.13 : 1.01,
      depth: 0.33,
      open: true,
      layers: [0.15, 0.25],
    }));
    const upper = lod === 0 ? [] : openings.map((q) => win(q.c, y + 5.79, 0.39, 1.37));
    wall(out, w, [y, y], [eave, eave], [...openings, ...upper], 0, 'plaster', C.lime);
    for (const q of openings) reveal(out, w, q, lod);
    pier(out, a, lod);
    if (spans === 2) pier(out, cmp(a, b, 0.5), lod);
    const galleryBack = 1.75;
    const interior = edge(
      w.p(-galleryBack, 0, -galleryBack).filter((_, i) => i !== 1),
      w.p(w.length + galleryBack, 0, -galleryBack).filter((_, i) => i !== 1),
      -areaSign(patio),
    );
    const stairOpening =
      i === 2 && lod > 1
        ? [
            {
              c: interior.length * 0.5,
              r: 1.85,
              b: y - 0.005,
              k: y + 3.11,
              h: 0.68,
              open: true,
              depth: 0.17,
              layers: [0.12],
            },
          ]
        : [];
    wall(
      out,
      interior,
      [y - 0.01, y - 0.01],
      [y + 4.95, y + 4.95],
      stairOpening,
      0,
      'plaster',
      C.lime,
    );
    for (const q of stairOpening) reveal(out, interior, q, 1);
    face(
      out,
      'plaster',
      [
        w.p(0, y, -0.03),
        w.p(w.length, y, -0.03),
        w.p(w.length, y, -galleryBack),
        w.p(0, y, -galleryBack),
      ],
      up,
      C.court,
    );
    if (lod === 0) continue;
    for (const q of upper) shutter(out, w, q, lod);
    face(
      out,
      'plaster',
      [
        w.p(0, y + 4.53, 0),
        w.p(0, y + 4.53, -galleryBack),
        w.p(w.length, y + 4.53, -galleryBack),
        w.p(w.length, y + 4.53, 0),
      ],
      down,
      C.lime,
    );
    trimBlock(out, 'granite', w, 0, w.length, y + 4.77, y + 4.923, 0, 0.103, C.trim);
    if (lod < 2) continue;
    for (let k = 1; k <= 9; k++) {
      const x = (w.length * k) / 10;
      tube(
        out,
        'granite',
        w.p(x, y + 0.012, -galleryBack),
        w.p(x, y + 0.012, 0.024),
        0.012,
        C.trim,
        4,
      );
    }
    if (i === 2) staircase(out, y);
    for (const q of openings) {
      const top = q.k + q.h - 0.27;
      tube(out, 'iron', w.p(q.c, top, -1.02), w.p(q.c, top - 0.483, -1.02), 0.027, C.iron, 5);
      const [x, , z] = w.p(q.c, top, -1.02);
      block(out, 'iron', x - 0.131, top - 0.71, z - 0.131, 0.262, 0.042, 0.262, C.iron);
      block(out, 'plaster', x - 0.084, top - 0.662, z - 0.084, 0.168, 0.198, 0.168, C.lime);
    }
  }
}
function build(raw, lod) {
  const out = frame(raw);
  exterior(out, lod);
  roof(out, lod);
  patioGallery(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
