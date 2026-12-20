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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  ashlar: surface('wall', 'stone_ashlar', 0.89),
  rubble: surface('wall', 'stone_sandstone_raw', 0.91),
  carving: surface('trim', 'stone_sandstone', 0.85),
  tiles: surface('roof', 'tile_ceramic', 0.83),
  wood: surface('trim', 'wood_vertical', 0.91),
  iron: surface('trim', 'metal_painted', 0.73, 0.23),
  glass: surface('trim', 'glass_frit_triangular', 0.63, 0.06),
};
const C = palette({
  stone: 'c8ae86',
  pale: 'd0b793',
  shadow: 'a48a6c',
  gray: 'b6a998',
  trim: 'c4ab86',
  tile: '97624b',
  ridge: '865847',
  annex: 'b69b76',
  recess: '534336',
  black: '221e18',
  bronze: '6e6651',
  wood: '573f2c',
  plank: '4c3626',
  iron: '514638',
  blue: '353b43',
  amber: 'b37c46',
  rose: '784546',
  leaf: '526358',
  dirt: 'a98e71',
});
const {
  outline: P,
  axis: [U, V],
  ground,
} = JSON.parse(readFileSync(new URL('../cathedral-plan.json', import.meta.url), 'utf8'));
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
  const step = lod === 2 ? 0.8 : 0.48,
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
      'carving',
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
        'carving',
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
function door(out, w, q, lod) {
  reveal(out, w, q, lod);
  if (lod >= 2) {
    for (const [i, pad] of q.layers.entries()) {
      if (lod === 2 && i % 2 === 1) continue;
      const offset = 0.043 * (i + 1);
      const profile = path(q, LOD_STEPS[lod], pad - 0.024);
      profile.push(profile[0]);
      tubePath(
        out,
        'ashlar',
        profile.slice(1).map(([u, y]) => w.p(u, y - 0.015, offset + 0.026)),
        i % 2 === 0 ? 0.055 : 0.043,
        tint(C.trim, C.pale, 0.42),
        lod === 2 ? 4 : 6,
      );
    }
  }
  const y = q.b,
    d = -q.depth + 0.018;
  const span = q.woodTop ?? q.k;
  const num = lod === 0 ? 4 : lod === 1 ? 8 : lod === 2 ? 13 : 19;
  const rad = q.r * 0.982;
  for (let k = 0; k < num; k++) {
    const x = q.c + (((k + 0.5) * 2) / num - 1) * rad;
    const dx = rad / num;
    wallPanel(
      out,
      'wood',
      w,
      x - dx * 0.92,
      x + dx * 0.92,
      y + 0.05,
      span - 0.06,
      d,
      tint(C.wood, C.plank, noise(k, num, 7) * 0.8),
    );
  }
  for (const y0 of [y + (span - y) * 0.29, y + (span - y) * 0.72])
    wallPanel(out, 'iron', w, q.c - rad, q.c + rad, y0, y0 + 0.072, d + 0.052, C.iron);
  if (lod < 2) return;
  const count = lod === 2 ? 9 : 16;
  for (let i = 0; i < count; i++)
    for (const y0 of [y + (span - y) * 0.29 + 0.036, y + (span - y) * 0.72 + 0.036]) {
      const a = q.c + rad * (((i + 0.5) * 2) / count - 1);
      tube(out, 'iron', w.p(a, y0, d + 0.056), w.p(a, y0, d + 0.076), 0.025, C.bronze, 5);
    }
  wallPanel(out, 'iron', w, q.c - 0.026, q.c + 0.026, y + 0.12, span - 0.13, d + 0.028, C.iron);
  for (const x of [q.c - 0.18, q.c + 0.18]) {
    tube(out, 'iron', w.p(x, y + 1.34, d + 0.04), w.p(x, y + 1.34, d + 0.12), 0.036, C.bronze, 6);
  }
}
function roundel(out, w, x, y, r, lod, window) {
  const n = [10, 14, 24, 32][lod];
  const p = (r, a, d) => w.p(x + r * Math.cos(a), y + r * Math.sin(a), d);
  const bands = window
    ? [
        [r * 0.69, -0.068],
        [r * 0.74, -0.03],
        [r * 0.91, 0.025],
        [r * 1.12, 0.061],
        [r * 1.37, 0.026],
      ]
    : [
        [r * 0.78, 0.11],
        [r * 0.91, 0.18],
        [r, 0.103],
        [r * 1.1, 0.062],
      ];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    for (const [[[lo, ld], [hi, hd]], j] of pairs(bands).map((r, j) => [r, j])) {
      face(
        out,
        'carving',
        [p(lo, a, ld), p(hi, a, hd), p(hi, b, hd), p(lo, b, ld)],
        w.normal,
        tint(C.trim, j % 2 ? C.pale : C.shadow, 0.38),
      );
    }
    const [rr, dd] = bands[0];
    const color = window
      ? [C.blue, C.amber, C.blue, C.rose, C.leaf][Math.floor((i * 12) / n) % 5]
      : C.trim;
    face(
      out,
      window ? 'glass' : 'ashlar',
      [w.p(x, y, dd), p(rr, a, dd), p(rr, b, dd)],
      w.normal,
      color,
    );
    if (window && i % 2 === 0 && lod > 0)
      tube(out, 'iron', w.p(x, y, dd + 0.017), p(rr, a, dd + 0.023), 0.018, C.iron, 4);
  }
  if (!window && lod > 1) {
    const front = w.p(x, y, 0.24);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      tube(out, 'carving', front, p(r * 0.64, a, 0.156), 0.059, C.pale, 5);
      tube(out, 'carving', p(r * 0.57, a, 0.162), p(r * 0.43, a + 0.37, 0.2), 0.052, C.pale, 5);
    }
  }
}
const sign = areaSign(P);
const plaza = edge(P[6], P[8], sign),
  evangelio = edge(P[19], P[20], sign);
const smallDoor = {
  c: plaza.length * 0.5,
  r: 1.44,
  b: 2.25,
  k: 5.76,
  h: 2.11,
  pointed: true,
  portico: true,
  depth: 0.69,
  layers: [0.12, 0.26, 0.4, 0.58],
};
const largeDoor = {
  c: evangelio.length * 0.5,
  r: 2.48,
  b: -0.34,
  k: 5.97,
  h: 3.82,
  pointed: true,
  portico: true,
  depth: 0.91,
  layers: [0.14, 0.3, 0.47, 0.64, 0.82, 0.98],
};
const naveRoof = (x, z) => 16.84 - 0.158 * Math.abs(x + 4.35) - 0.17 * Math.max(0, -z - 11.4);
const eastRoof = (x, z) => 10.39 - 0.268 * Math.abs(x - 13.56) - 0.02 * Math.max(0, -z - 11);
const southeastRoof = (x, z) => 9.97 - 0.295 * Math.abs(z - 2.15) - 0.018 * Math.max(0, x - 19);
const liaisonRoof = (x, z) => 10.17 - 0.24 * Math.abs(x - 10.97) - 0.1 * Math.max(0, z - 11.8);
const roofSections = [
  {
    r: P.slice(0, 44).concat([[8.73, -10.1], P[49], P[50], [8.61, 5.78], P[55], P[56], P[57]]),
    f: naveRoof,
    lines: [
      [0, -4.35],
      [1, -11.4],
    ],
  },
  {
    r: [P[44], P[45], P[46], P[47], P[48], P[49], [8.73, -10.1], P[43]],
    f: eastRoof,
    lines: [
      [0, 13.56],
      [1, -11],
    ],
  },
  {
    r: [P[50], P[51], P[52], P[53], [8.61, 5.78]],
    f: southeastRoof,
    lines: [
      [1, 2.15],
      [0, 19],
    ],
  },
  {
    r: [[8.61, 5.78], P[53], P[54], P[55]],
    f: liaisonRoof,
    lines: [
      [0, 10.97],
      [1, 11.8],
    ],
  },
];
function clip(r, axis, x, side) {
  const keep = [];
  for (const [a, b] of pairs(closed(r))) {
    const A = (a[axis] - x) * side,
      B = (b[axis] - x) * side;
    if (A >= 0) keep.push(a);
    if ((A < 0 && B > 0) || (A > 0 && B < 0)) {
      const t = A / (A - B);
      keep.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]);
    }
  }
  return keep;
}
function roof(out, lod) {
  for (const [i, section] of roofSections.entries()) {
    let regions = [section.r];
    for (const [axis, v] of section.lines)
      regions = regions.flatMap((r) =>
        [-1, 1].map((s) => clip(r, axis, v, s)).filter((r) => r.length > 2),
      );
    for (const [j, p] of regions.entries()) {
      planarFill(
        out,
        'tiles',
        p,
        [],
        ([x, z]) => [x, section.f(x, z), z],
        up,
        tint(C.tile, C.ridge, 0.11 * noise(i, j)),
      );
    }
  }
  const jointStart = [8.61, 5.78],
    jointEnd = P[53];
  const jointMid = [
    10.97,
    mix(jointStart[1], jointEnd[1], (10.97 - jointStart[0]) / (jointEnd[0] - jointStart[0])),
  ];
  for (const [a, b] of pairs([jointStart, jointMid, jointEnd])) {
    face(
      out,
      'rubble',
      [
        at(a, southeastRoof(...a) - 0.025),
        at(b, southeastRoof(...b) - 0.025),
        at(b, liaisonRoof(...b)),
        at(a, liaisonRoof(...a)),
      ],
      [0, 0, -1],
      C.annex,
    );
  }
  if (lod === 0) return;
  const ridges = [
    [[-4.35, -17.34], [-4.35, -11.4], [-4.35, 22.39], naveRoof],
    [[13.56, -15.85], [13.56, -11], [13.56, -5.9], eastRoof],
    [[8.73, 2.15], [19, 2.15], [22.85, 2.15], southeastRoof],
  ];
  for (const [a, b, c, y] of ridges)
    for (const [u, v] of [
      [a, b],
      [b, c],
    ])
      tube(
        out,
        'tiles',
        at(u, y(...u) + 0.023),
        at(v, y(...v) + 0.023),
        0.088,
        C.ridge,
        lod === 1 ? 4 : 6,
      );
}
function outlet(out, w, x, y, lod) {
  const t = lod === 0 ? 0.13 : 0.19;
  trimBlock(
    out,
    'carving',
    w,
    x - t,
    x + t,
    y - 0.15,
    y + 0.03,
    -0.055,
    lod === 0 ? 0.38 : 0.65,
    C.trim,
  );
  if (lod > 1)
    trimBlock(out, 'carving', w, x - 0.11, x + 0.11, y - 0.11, y + 0.07, 0.48, 0.76, C.shadow);
}
function cornice(out, w, y0, y1, lod, projection) {
  face(
    out,
    'carving',
    [
      w.p(0, y0 - 0.14),
      w.p(w.length, y1 - 0.14),
      w.p(w.length, y1 - 0.04, projection),
      w.p(0, y0 - 0.04, projection),
    ],
    down,
    C.shadow,
  );
  face(
    out,
    'carving',
    [
      w.p(0, y0 - 0.04, projection),
      w.p(w.length, y1 - 0.04, projection),
      w.p(w.length, y1 + 0.12, projection),
      w.p(0, y0 + 0.12, projection),
    ],
    w.normal,
    C.pale,
  );
  if (lod < 2) return;
  for (let i = 0.29; i < w.length - 0.13; i += 0.43) {
    const y = mix(y0, y1, i / w.length);
    trimBlock(
      out,
      'carving',
      w,
      i - 0.076,
      i + 0.076,
      y - 0.25,
      y - 0.13,
      0.014,
      projection * 0.86,
      C.trim,
    );
  }
}
function roofEdge(out, w, a, b, section, top, slot, color) {
  const cuts = [0, 1];
  for (const [axis, limit] of section.lines) {
    const fraction = (limit - a[axis]) / (b[axis] - a[axis]);
    if (fraction > 0.0001 && fraction < 0.9999) cuts.push(fraction);
  }
  cuts.sort((a, b) => a - b);
  for (const [lo, hi] of pairs(cuts)) {
    const low = mix(...top, lo),
      high = mix(...top, hi);
    const ll = section.f(mix(a[0], b[0], lo), mix(a[1], b[1], lo));
    const hh = section.f(mix(a[0], b[0], hi), mix(a[1], b[1], hi));
    const lower = w.p(lo * w.length, low),
      upper = w.p(hi * w.length, high);
    const corners = [lower, upper];
    if (hh > high + 0.001) corners.push(w.p(hi * w.length, hh));
    if (ll > low + 0.001) corners.push(w.p(lo * w.length, ll));
    if (corners.length > 2) face(out, slot, corners, w.normal, color);
  }
}
function skylineNave(out) {
  const nodes = [
    0, 5, 6, 8, 11, 14, 17, 18, 19, 20, 21, 26, 29, 30, 32, 33, 34, 35, 38, 39, 42, 43, 45, 46, 48,
    49, 50, 51, 52, 53, 54, 55, 57,
  ];
  for (const [i, j] of pairs(closed(nodes))) {
    if (i === 11) continue;
    const a = P[i],
      b = P[j],
      w = edge(a, b, sign);
    const f =
      i >= 43 && i < 49
        ? eastRoof
        : i >= 50 && i < 53
          ? southeastRoof
          : i >= 53 && i < 55
            ? liaisonRoof
            : naveRoof;
    const t = [f(...a), f(...b)],
      base = [ground[i] - 1.3, ground[j] - 1.3];
    const original = i === 6 ? smallDoor : i === 19 ? largeDoor : undefined;
    const openings = original ? [{ ...original, layers: [0.24], portico: true }] : [];
    wall(
      out,
      w,
      base,
      t,
      openings,
      0,
      i >= 43 && i < 55 ? 'rubble' : 'ashlar',
      i >= 43 && i < 55 ? C.annex : C.stone,
    );
    roofEdge(
      out,
      w,
      a,
      b,
      roofSections.find((s) => s.f === f),
      t,
      i >= 43 && i < 55 ? 'rubble' : 'ashlar',
      i >= 43 && i < 55 ? C.annex : C.stone,
    );
    for (const q of openings) reveal(out, w, q, 0);
  }
}
function naveReturn(out, lod) {
  const join = [P[43], [8.73, -10.1], P[49], P[50], [8.61, 5.78], P[55]];
  for (const [i, [a, b]] of pairs(join).entries()) {
    const w = edge(a, b, sign);
    const t = [naveRoof(...a), naveRoof(...b)];
    const lower = i < 2 ? eastRoof : i < 4 ? southeastRoof : liaisonRoof;
    const seam = [lower(...a) - 0.26, lower(...b) - 0.26];
    const holes =
      lod > 1 && w.length > 5
        ? [
            {
              c: w.length * 0.5,
              r: 0.39,
              b: 11.32,
              k: 12.92,
              h: 0.44,
              depth: 0.29,
              slot: 'glass',
              color: C.blue,
            },
          ]
        : [];
    wall(out, w, seam, t, holes, lod, 'ashlar', C.stone, 61 + i);
    roofEdge(out, w, a, b, roofSections[0], t, 'ashlar', C.stone);
    for (const q of holes) reveal(out, w, q, lod);
    cornice(out, w, t[0], t[1], lod, 0.14);
  }
}
function nave(out, lod) {
  if (lod === 0) {
    skylineNave(out);
    return;
  }
  const blank = new Set([7, 11, 12, 13]);
  for (const [[a, b], i] of pairs(closed(P)).map((pair, i) => [pair, i])) {
    if (blank.has(i)) continue;
    const a1 = i === 6 ? P[6] : a,
      b1 = i === 6 ? P[8] : b,
      w = edge(a1, b1, sign);
    const f =
      i >= 44 && i < 49
        ? eastRoof
        : i >= 50 && i < 53
          ? southeastRoof
          : i >= 53 && i < 55
            ? liaisonRoof
            : naveRoof;
    const t = [f(...a1), f(...b1)],
      base = [ground[i] - 1.3, ground[i === 6 ? 8 : (i + 1) % P.length] - 1.3];
    const holes = [];
    if (i === 6) holes.push(smallDoor);
    if (i === 19) holes.push(largeDoor);
    if (i === 19)
      for (const c of [2.05, 10.48])
        holes.push({
          c,
          r: 0.37,
          b: 11.77,
          k: 13.51,
          h: 0.44,
          depth: 0.24,
          color: C.blue,
          slot: 'glass',
        });
    if ([21, 25, 34, 38, 42, 45, 47, 51, 53].includes(i) && w.length > 2) {
      const b = i >= 44 ? 4.7 : 9.32;
      holes.push({
        c: w.length * 0.51,
        r: i >= 44 ? 0.45 : 0.34,
        b,
        k: b + 1.48,
        h: 0.49,
        depth: 0.26,
        color: i >= 44 ? C.wood : C.blue,
        slot: i >= 44 ? 'wood' : 'glass',
        ...(i >= 44 ? { rect: true } : {}),
      });
    }
    if (i === 6)
      holes.push({
        c: plaza.length * 0.5,
        r: 0.72,
        b: 11.28,
        k: 12.0,
        h: 0.72,
        circle: true,
        depth: 0.06,
        color: C.blue,
        slot: 'glass',
      });
    const slot = i >= 44 && i < 56 ? 'rubble' : 'ashlar';
    const color = i >= 44 && i < 56 ? C.annex : C.stone;
    wall(out, w, base, t, holes, lod, slot, color, i + 17);
    roofEdge(
      out,
      w,
      a1,
      b1,
      roofSections.find((s) => s.f === f),
      t,
      slot,
      color,
    );
    for (const q of holes) {
      if (q === smallDoor || q === largeDoor) door(out, w, q, lod);
      else if (i === 6) roundel(out, w, q.c, 12.0, 0.9, lod, true);
      else reveal(out, w, q, lod);
    }
    if (w.length > 1.97 && i !== 57)
      cornice(out, w, t[0] - 0.01, t[1] - 0.01, lod, i >= 44 && i < 56 ? 0.12 : 0.19);
    if (i >= 14 && i <= 42 && w.length < 1.25 && i % 3 === 0)
      outlet(out, w, w.length * 0.5, mix(...t, 0.5), lod);
  }
  cornice(out, plaza, 9.03, 9.03, lod, 0.29);
  trimBlock(out, 'carving', plaza, 0.12, 0.39, 2.28, 9.1, 0.015, 0.24, C.trim);
  trimBlock(
    out,
    'carving',
    plaza,
    plaza.length - 0.36,
    plaza.length - 0.11,
    2.24,
    9.1,
    0.015,
    0.24,
    C.trim,
  );
  const lp = evangelio.length * 0.5;
  trimBlock(out, 'carving', evangelio, lp - 0.92, lp + 0.92, 10.28, 10.49, 0.03, 0.23, C.trim);
  for (const x of [0.75, 11.94]) outlet(out, evangelio, x, 14.67, lod);
}
const T = [P[11], P[12], P[13], P[14], [-8.53, 14.11]];
function finial(out, p, lod) {
  block(out, 'ashlar', p[0] - 0.31, 28.8, p[1] - 0.31, 0.62, 0.83, 0.62, C.trim);
  block(out, 'carving', p[0] - 0.39, 29.58, p[1] - 0.39, 0.78, 0.13, 0.78, C.pale);
  const profile = [
    [29.71, 0.22],
    [29.85, 0.14],
    [30.45, 0.13],
    [30.63, 0.19],
    [30.78, 0.32],
    [30.96, 0.35],
    [31.04, 0.29],
    [31.12, 0.15],
    [31.3, 0.095],
    [31.39, 0.032],
  ];
  const points = lod === 0 ? profile.filter((_, i) => [0, 2, 5, 9].includes(i)) : profile;
  ring(out, 'carving', p, points, [4, 8, 12, 16][lod], C.trim);
}
function bell(out, w, p, lod) {
  const [x, , z] = w.p(p, 22.45, -0.73);
  const bottom = 22.41;
  ring(
    out,
    'iron',
    [x, z],
    [
      [bottom, 0.59],
      [22.49, 0.59],
      [22.64, 0.48],
      [23.19, 0.34],
      [23.42, 0.24],
      [23.49, 0.11],
    ],
    [6, 8, 12, 16][lod],
    C.bronze,
  );
  const height = 23.65;
  tube(
    out,
    'wood',
    w.p(p - 0.82, height, -0.73),
    w.p(p + 0.82, height, -0.73),
    0.109,
    C.wood,
    lod === 0 ? 4 : 6,
  );
  if (lod > 0) tube(out, 'iron', [x, bottom - 0.13, z], [x, bottom + 0.12, z], 0.068, C.iron, 7);
}
function tower(out, lod) {
  for (const [[a, b], i] of pairs(closed(T)).map((p, i) => [p, i])) {
    const w = edge(a, b, sign),
      c = w.length * 0.5;
    const rectangular = i === 3 && lod > 0;
    const bellFace = i === 0 || i === 2 || rectangular;
    const holes = [];
    if (bellFace)
      holes.push({
        c,
        r: rectangular ? 0.63 : 1.08,
        b: 21.76,
        k: rectangular ? 25.58 : 25.04,
        h: rectangular ? 0 : 1.05,
        depth: 0.62,
        open: true,
        rect: rectangular,
        layers: [0.12],
      });
    if (lod > 0 && (i === 0 || i === 2))
      holes.push({
        c: c + (i === 0 ? 0.93 : -1.63),
        r: 0.22,
        b: 17.61,
        k: 18.1,
        h: 0,
        depth: 0.23,
        rect: true,
        color: C.recess,
      });
    if (lod > 0 && i === 0)
      holes.push({
        c: c + 0.54,
        r: 0.58,
        b: 9.02,
        k: 10.28,
        h: 0,
        rect: true,
        depth: 0.31,
        color: C.recess,
      });
    if (lod > 0 && i === 2)
      holes.push({
        c: c - 0.38,
        r: 0.53,
        b: 10.92,
        k: 12.73,
        h: 0.57,
        depth: 0.23,
        color: C.shadow,
      });
    if (lod > 0 && (i === 0 || i === 2))
      holes.push({
        c: c + 0.08,
        r: 0.33,
        b: 3.73,
        k: 4.41,
        h: 0,
        rect: true,
        depth: 0.28,
        color: C.recess,
      });
    wall(
      out,
      w,
      [i < 3 ? ground[11 + i] - 1.36 : 13.1, i <= 2 ? ground[12 + i] - 1.36 : 13.1],
      [28.74, 28.74],
      holes,
      lod,
      'ashlar',
      C.stone,
      i + 83,
    );
    for (const q of holes) reveal(out, w, q, lod);
    for (const y of [4.65, 16.91, 20.97, 28.65]) {
      if (i >= 3 && y === 4.65) continue;
      cornice(out, w, y, y, y > 27 ? lod : Math.max(0, lod - 1), y > 27 ? 0.26 : 0.1);
    }
    if (i === 0 || i === 2) {
      if (lod > 0) roundel(out, w, c, 19.17, 0.65, lod, false);
      bell(out, w, c, lod);
      const num = [1, 5, 7, 8][lod];
      for (let j = 0; j < num; j++) {
        const x = c + ((2 * (j + 0.5)) / num - 1) * 0.94;
        tube(out, 'carving', w.p(x, 21.79, -0.15), w.p(x, 22.51, -0.15), 0.044, C.trim, 4);
      }
      wallPanel(out, 'carving', w, c - 1.05, c + 1.05, 22.43, 22.54, -0.11, C.trim);
    }
    if (lod > 0 && i !== 1 && w.length > 4) outlet(out, w, 0.42, 28.54, lod);
  }
  cap(out, 'ashlar', T, 21.53, C.shadow);
  cap(out, 'ashlar', T, 28.78, C.gray);
  for (const p of [T[0], [-15.76, 21.41], T[3], T[4]]) finial(out, p, lod);
}
function statue(out, lod) {
  if (lod < 1) return;
  const x = -16.1,
    z = 21.74;
  block(out, 'ashlar', x - 0.32, 1.62, z - 0.27, 0.64, 0.96, 0.54, C.pale);
  block(out, 'carving', x - 0.35, 2.54, z - 0.3, 0.7, 0.12, 0.6, C.trim);
  ring(
    out,
    'iron',
    [x, z],
    [
      [2.67, 0.2],
      [2.85, 0.205],
      [3.15, 0.177],
      [3.59, 0.193],
      [3.89, 0.229],
      [4.19, 0.16],
      [4.23, 0.105],
    ],
    lod === 1 ? 5 : 9,
    C.bronze,
  );
  ring(
    out,
    'iron',
    [x - 0.01, z + 0.02],
    [
      [4.17, 0.105],
      [4.22, 0.124],
      [4.37, 0.119],
      [4.48, 0.072],
      [4.51, 0.019],
    ],
    lod === 1 ? 5 : 10,
    C.bronze,
  );
  if (lod < 2) return;
  for (const d of [-1, 1]) {
    const hip = [x + d * 0.145, 3.27, z + 0.1],
      shoulder = [x + d * 0.172, 4.07, z + 0.028],
      hand = [x + d * 0.11, 3.8, z + 0.19];
    tube(out, 'iron', shoulder, hand, 0.071, C.bronze, 6);
    tube(out, 'iron', hip, [x + d * 0.127, 2.69, z + 0.06], 0.033, C.iron, 6);
  }
  block(out, 'wood', x - 0.07, 3.76, z + 0.183, 0.19, 0.21, 0.075, C.wood);
}
function build(raw, lod) {
  const out = frame(raw);
  nave(out, lod);
  naveReturn(out, lod);
  roof(out, lod);
  tower(out, lod);
  statue(out, lod);
}
export const buildSkyline = layered(
  outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 }),
);
export const buildDistrict = layered(
  outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 }),
);
export const buildStreet = layered(
  outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 }),
);
export const buildCloseup = layered(outward((out) => build(out, 3), { grade: -3 }));
export const buildMaster = buildCloseup;
