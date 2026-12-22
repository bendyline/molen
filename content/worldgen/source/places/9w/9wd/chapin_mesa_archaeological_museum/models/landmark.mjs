import { readFileSync } from 'node:fs';
import {
  areaSign,
  edge,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: surface('wall', 'stone_sandstone_raw', 0.96),
  joints: surface('foundation', 'stone_sandstone', 0.98),
  coping: surface('trim', 'stone_sandstone', 0.92),
  roof: surface('roof', 'concrete_plain', 0.98),
  timber: surface('trim', 'wood_plain', 0.91),
  pane: {
    slot: 'window',
    localRef: 'palette:#5a6966',
    name: 'museum-casement-glass',
    roughness: 0.37,
    metallic: 0.03,
  },
  terrace: surface('foundation', 'gravel', 0.96),
};

const { outline, court } = JSON.parse(
  readFileSync(new URL('../museum-plan.json', import.meta.url), 'utf8'),
);
const C = palette({
  buff: 'b39670',
  honey: 'c4a477',
  ochre: 'b38b57',
  camel: 'bb9969',
  oat: 'c9ad86',
  warm: 'ab875e',
  mortar: '8e795f',
  coping: 'c1ad8e',
  roof: 'd5cbb8',
  soffit: 'ae9c85',
  plaza: '9f957e',
  wood: '59463b',
  faded: '735745',
  grain: '846958',
  glass: '55625e',
  dark: '403933',
});
const cyclic = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const tones = [C.buff, C.honey, C.ochre, C.camel, C.oat, C.warm];
const noise = (a, b, c) =>
  (((Math.imul(a + 817, 819679) ^ Math.imul(b + 283, 408191) ^ Math.imul(c + 197, 638227)) >>> 0) %
    9389) /
  9389;
const p3 = ([x, z], y) => [x, y, z];
const edgeSign = areaSign(outline);
const wallBase = -0.19;
const wallTop = 4.3;
const roofY = 3.89;
const deck = 0.84;

function cap(out, slot, loops, y, tone, normal = up) {
  const points = loops.flat(),
    offsets = loops
      .slice(0, -1)
      .map((_, i) => loops.slice(0, i + 1).reduce((n, r) => n + r.length, 0));
  const triangles = earcut(
    points.flatMap((p) => p.slice(0, 2)),
    offsets,
  );
  for (let i = 0; i < triangles.length; i += 3) {
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((k) => p3(points[k], y)),
      normal,
      tone,
    );
  }
}

function edgeBox(out, slot, w, u, v, b, t, outer, inner, tone) {
  const a = w.p(u, b, outer),
    c = w.p(v, b, outer),
    d = w.p(v, t, outer),
    e = w.p(u, t, outer);
  const A = w.p(u, b, inner),
    B = w.p(v, b, inner),
    D = w.p(v, t, inner),
    E = w.p(u, t, inner);
  face(out, slot, [a, c, d, e], w.normal, tone);
  face(out, slot, [e, d, D, E], up, tone);
  face(out, slot, [a, A, B, c], [0, -1, 0], tone);
  const tang = [w.p(1, 0)[0] - w.p(0, 0)[0], 0, w.p(1, 0)[2] - w.p(0, 0)[2]];
  face(
    out,
    slot,
    [a, e, E, A],
    tang.map((v) => -v),
    tone,
  );
  face(out, slot, [c, B, D, d], tang, tone);
}

function courses(out, w, u0, u1, y0, y1, tier, index, depth = 0) {
  if (u1 - u0 < 0.00001 || y1 - y0 < 0.00001) return;
  const panel = (u, v, a, b, d, tone, slot) =>
    face(
      out,
      slot,
      [w.p(u, a, depth + d), w.p(v, a, depth + d), w.p(v, b, depth + d), w.p(u, b, depth + d)],
      w.normal,
      tone,
    );
  if (u1 - u0 < 0.038 || y1 - y0 < 0.027) {
    panel(u0, u1, y0, y1, -0.018, C.mortar, tier < 2 ? 'ashlar' : 'joints');
    return;
  }
  if (tier < 2) {
    panel(u0, u1, y0, y1, 0, blend(C.buff, C.ochre, noise(index, 71, 22) * 0.34), 'ashlar');
    return;
  }
  panel(u0, u1, y0, y1, -0.018, C.mortar, 'joints');
  const n = Math.max(1, Math.round((u1 - u0) / (tier === 3 ? 0.48 : 0.79)));
  const rows = Math.max(1, Math.round((y1 - y0) / (tier === 3 ? 0.231 : 0.363)));
  for (let row = 0; row < rows; row++) {
    let u = u0;
    const a = y0 + (y1 - y0) * (row / rows) + 0.009,
      b = y0 + (y1 - y0) * ((row + 1) / rows) - 0.009;
    for (let i = 0; i < n; i++) {
      const random = noise(index, row, i),
        v = i === n - 1 ? u1 : u0 + ((u1 - u0) * (i + 1 + (random - 0.5) * 0.48)) / n;
      const lo = u + 0.012,
        hi = v - 0.012;
      const tone = tones[Math.floor(random * tones.length)];
      if (tier === 3) {
        const center = w.p(
          mix(lo, hi, 0.44 + random * 0.14),
          mix(a, b, 0.46 + random * 0.11),
          depth - 0.004 + (random - 0.5) * 0.008,
        );
        const corners = [
          w.p(lo, a, depth - 0.014),
          w.p(hi, a, depth - 0.014),
          w.p(hi, b, depth - 0.014),
          w.p(lo, b, depth - 0.014),
        ];
        for (const [j, [x, y]] of cyclic(corners).entries()) {
          face(
            out,
            'ashlar',
            [center, x, y],
            w.normal,
            blend(tone, C.mortar, noise(i, j, 61) * 0.052),
          );
        }
      } else {
        panel(lo, hi, a, b, 0, tone, 'ashlar');
      }
      u = v;
    }
  }
}

const gap = (x, width, b, t) => [x - width * 0.5, x + width * 0.5, b, t];
function shellWall(out, w, base, top, tier, k, gaps, depth = 0) {
  const sorted = (v) => [...new Set(v)].sort((a, b) => a - b);
  const positions = sorted([0, w.length, ...gaps.flatMap(([a, b]) => [a, b])]);
  const heights = sorted([base, top, ...gaps.flatMap(([, , a, b]) => [a, b])]);
  for (let i = 1; i < positions.length; i++)
    for (let j = 1; j < heights.length; j++) {
      const [u, v] = positions.slice(i - 1, i + 1),
        [a, b] = heights.slice(j - 1, j + 1);
      const mid = (u + v) * 0.5,
        y = (a + b) * 0.5;
      if (
        !gaps.some(
          ([left, right, bottom, head]) => left < mid && right > mid && bottom < y && head > y,
        )
      )
        courses(out, w, u, v, a, b, tier, k * 29 + i + j, depth);
    }
}

function sash(out, w, item, tier, depth = 0, doors = false) {
  const [u, v, b, t] = item;
  const jamb = doors ? 0.117 : 0.083,
    recess = depth - 0.168,
    lip = depth - 0.097;
  if (tier === 1) {
    face(
      out,
      doors ? 'timber' : 'pane',
      [w.p(u, b, recess), w.p(v, b, recess), w.p(v, t, recess), w.p(u, t, recess)],
      w.normal,
      doors ? C.wood : C.glass,
    );
    face(
      out,
      'timber',
      [
        w.p(u - 0.15, t, lip),
        w.p(v + 0.15, t, lip),
        w.p(v + 0.15, t + 0.12, lip),
        w.p(u - 0.15, t + 0.12, lip),
      ],
      w.normal,
      C.wood,
    );
    return;
  }
  const frame = (a, c, y, z) => edgeBox(out, 'timber', w, a, c, y, z, lip, recess - 0.014, C.wood);
  const along = [w.p(1, 0)[0] - w.p(0, 0)[0], 0, w.p(1, 0)[2] - w.p(0, 0)[2]];
  const front = depth - 0.009;
  face(
    out,
    'coping',
    [w.p(u, b, front), w.p(u, b, recess), w.p(u, t, recess), w.p(u, t, front)],
    along,
    C.ochre,
  );
  face(
    out,
    'coping',
    [w.p(v, b, front), w.p(v, b, recess), w.p(v, t, recess), w.p(v, t, front)],
    along.map((x) => -x),
    C.ochre,
  );
  face(
    out,
    'coping',
    [w.p(u, t, front), w.p(v, t, front), w.p(v, t, recess), w.p(u, t, recess)],
    [0, -1, 0],
    C.warm,
  );
  face(
    out,
    'coping',
    [w.p(u, b, front), w.p(v, b, front), w.p(v, b, recess), w.p(u, b, recess)],
    up,
    C.honey,
  );
  frame(u, u + jamb, b, t);
  frame(v - jamb, v, b, t);
  frame(u, v, t - jamb, t);
  frame(u, v, b, b + jamb);
  face(
    out,
    doors ? 'timber' : 'pane',
    [
      w.p(u + jamb, b + jamb, recess),
      w.p(v - jamb, b + jamb, recess),
      w.p(v - jamb, t - jamb, recess),
      w.p(u + jamb, t - jamb, recess),
    ],
    w.normal,
    doors ? C.faded : C.glass,
  );
  frame(u - 0.16, v + 0.16, t + 0.03, t + 0.146);
  if (!doors) {
    edgeBox(
      out,
      'coping',
      w,
      u - 0.12,
      v + 0.12,
      b - 0.1,
      b - 0.013,
      depth + 0.063,
      depth - 0.198,
      C.coping,
    );
  }
  if (tier > 1) {
    const middle = (u + v) * 0.5;
    frame(middle - 0.023, middle + 0.023, b, t);
    for (let i = 1; i < (doors ? 4 : 3); i++) {
      const y = mix(b, t, i / (doors ? 4 : 3));
      frame(u, v, y - 0.026, y + 0.026);
    }
    if (doors)
      edgeBox(
        out,
        'timber',
        w,
        middle + 0.095,
        middle + 0.16,
        b + 0.94,
        b + 1.05,
        depth - 0.038,
        recess,
        C.grain,
      );
  }
}

function coping(out, w, u, v, y, depth = 0.28) {
  edgeBox(out, 'coping', w, u, v, y - 0.063, y + 0.036, 0.024, -depth, C.coping);
}

function pillar(out, w, u, y0, y1, r, tier) {
  const n = tier === 3 ? 12 : 8;
  const p = (i, y) => {
    const theta = (i / n) * 2 * Math.PI;
    const taper = 1 - ((y - y0) / (y1 - y0)) * 0.09;
    return w.p(u + r * Math.sin(theta) * taper, y, -0.184 + r * Math.cos(theta) * taper);
  };
  for (let i = 0; i < n; i++) {
    const a = p(i, y0),
      b = p(i + 1, y0),
      c = p(i + 1, y1),
      d = p(i, y1);
    const center = w.p(u, y0, -0.184);
    const normal = [(a[0] + b[0]) * 0.5 - center[0], 0, (a[2] + b[2]) * 0.5 - center[2]];
    face(out, 'timber', [a, b, c, d], normal, blend(C.faded, C.grain, noise(i, 22, 7) * 0.4));
  }
}

function viga(out, w, u, y, r, len, tier) {
  const n = tier === 3 ? 10 : 6;
  const p = (i, depth) => {
    const theta = (i / n) * 2 * Math.PI,
      skin = r * (0.9 + noise(i, 51, 7) * 0.13);
    return w.p(u + skin * Math.cos(theta), y + skin * Math.sin(theta), depth);
  };
  for (let i = 0; i < n; i++) {
    const a = p(i, len),
      b = p(i + 1, len),
      c = p(i + 1, -0.27),
      d = p(i, -0.27);
    const root = w.p(u, y, len);
    face(
      out,
      'timber',
      [a, b, c, d],
      a.map((v, j) => (v + b[j]) * 0.5 - root[j]),
      C.faded,
    );
    face(out, 'timber', [w.p(u, y, len), a, b], w.normal, C.grain);
  }
}

function corbel(out, w, u, lintelDepth, y, tier) {
  const profile = [
    [-0.73, 0],
    [-0.58, -0.08],
    [-0.46, -0.18],
    [-0.32, -0.29],
    [-0.19, -0.2],
    [-0.08, -0.19],
    [0.08, -0.19],
    [0.19, -0.2],
    [0.32, -0.29],
    [0.46, -0.18],
    [0.58, -0.08],
    [0.73, 0],
  ];
  const points = [[-0.73, 0.07], ...profile, [0.73, 0.07]];
  const triangles = earcut(points.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const a = triangles.slice(i, i + 3).map((k) => points[k]);
    face(
      out,
      'timber',
      a.map(([x, h]) => w.p(u + x, y + h, lintelDepth)),
      w.normal,
      C.wood,
    );
    if (tier === 3)
      face(
        out,
        'timber',
        a.map(([x, h]) => w.p(u + x, y + h, lintelDepth - 0.24)),
        w.normal.map((n) => -n),
        C.faded,
      );
  }
}

// Edge 25 is the measured west porch in the dated, geopositioned photograph.
function porch(out, w, tier) {
  const inset = -1.64,
    lintel = deck + 2.11,
    crest = 4.19;
  const guards = [1.18, w.length * 0.65, w.length - 1.08];
  const backDoor = gap(2.0, 1.53, deck + 0.012, deck + 2.08);
  const backWindows = [
    gap(4.23, 1.02, deck + 0.88, deck + 1.93),
    gap(7.25, 1.07, deck + 0.77, deck + 1.94),
  ];
  const sections = tier === 0 ? [] : [backDoor, ...backWindows];
  shellWall(out, w, deck - 0.05, crest, tier, 25, sections, inset);
  for (const [i, opening] of sections.entries()) sash(out, w, opening, tier, inset, i === 0);
  const a = w.p(0, deck, -0.01),
    b = w.p(w.length, deck, -0.01),
    c = w.p(w.length, deck, inset),
    d = w.p(0, deck, inset);
  face(out, 'terrace', [a, b, c, d], up, C.plaza);
  const ends = [
    [w.p(0, deck, 0), w.p(0, deck, inset)],
    [w.p(w.length, deck, inset), w.p(w.length, deck, 0)],
  ];
  for (const [i, [p, q]] of ends.entries()) {
    const e = edge([p[0], p[2]], [q[0], q[2]], 1);
    courses(out, e, 0, e.length, deck - 0.42, crest, tier, 196 + i);
  }
  courses(out, w, 0, w.length, lintel + 0.25, crest, tier, 51, -0.026);
  coping(out, w, 0, w.length, crest, 0.36);
  edgeBox(
    out,
    'timber',
    w,
    0.25,
    w.length - 0.26,
    lintel - 0.03,
    lintel + 0.225,
    -0.018,
    -0.28,
    C.wood,
  );
  for (const u of guards) {
    pillar(out, w, u, deck, lintel, 0.129, tier);
    if (tier > 0) corbel(out, w, u, -0.019, lintel, tier);
  }
  if (tier > 0) {
    const n = tier === 3 ? 12 : 8;
    for (let i = 0; i < n; i++)
      viga(out, w, mix(0.3, w.length - 0.24, i / (n - 1)), lintel + 0.31, 0.099, 0.17, tier);
  }
  face(
    out,
    'roof',
    [
      w.p(0, crest - 0.09, 0),
      w.p(w.length, crest - 0.09, 0),
      w.p(w.length, crest - 0.09, inset),
      w.p(0, crest - 0.09, inset),
    ],
    up,
    C.roof,
  );
  face(
    out,
    'roof',
    [
      w.p(0, lintel + 0.237, 0),
      w.p(w.length, lintel + 0.237, 0),
      w.p(w.length, lintel + 0.237, inset),
      w.p(0, lintel + 0.237, inset),
    ],
    [0, -1, 0],
    C.soffit,
  );
}

function wall(out, a, b, tier, index, inner = false) {
  const w = edge(a, b, areaSign(inner ? court : outline) * (inner ? -1 : 1));
  if (index === 25 && !inner) {
    porch(out, w, tier);
    return;
  }
  const top = inner
    ? wallTop - 0.15
    : wallTop + (index < 5 ? 0.2 : index >= 16 && index <= 21 ? -0.17 : 0);
  const base = Math.min(wallBase, a[2] - 0.29, b[2] - 0.29);
  const bays =
    tier > 0 && w.length > 4.8
      ? [0.29, 0.71].map((t) =>
          gap(
            w.length * t,
            Math.min(1.14, w.length * 0.22),
            Math.max(a[2], b[2]) + 0.76,
            Math.max(a[2], b[2]) + 1.99,
          ),
        )
      : [];
  const gaps = bays.filter((g) => g[3] < top - 0.37);
  shellWall(out, w, base, top, tier, inner ? index + 100 : index, gaps);
  for (const opening of gaps) sash(out, w, opening, tier);
  coping(out, w, 0, w.length, top);
  if (tier > 0 && !inner && [0, 4, 5, 9, 16, 17, 19, 23].includes(index)) {
    const n = Math.max(1, Math.round(w.length / (tier === 3 ? 0.77 : 1.13)));
    for (let i = 0; i < n; i++)
      viga(out, w, ((i + 0.52) * w.length) / n, top - 0.53, 0.096, 0.195, tier);
  }
}

const upperBlocks = [
  {
    ring: [
      [-7.21, -15.19],
      [10.05, -14.05],
      [9.64, -7.43],
      [-7.59, -8.54],
    ],
    top: 6.15,
  },
  {
    ring: [
      [-8.89, -22.6],
      [-0.14, -22.0],
      [-0.56, -16.01],
      [-9.29, -16.61],
    ],
    top: 5.2,
  },
  {
    ring: [
      [8.01, 1.05],
      [14.33, 1.48],
      [13.71, 10.15],
      [7.4, 9.69],
    ],
    top: 5.0,
  },
];
function highRoofs(out, tier) {
  for (const [k, { ring, top }] of upperBlocks.entries()) {
    cap(out, 'roof', [ring], top - 0.27, C.roof);
    for (const [j, [a, b]] of cyclic(ring).entries()) {
      const w = edge(a, b, areaSign(ring));
      const gaps =
        tier > 0 && j === 3 && k < 2 ? [gap(w.length * 0.44, 1.11, roofY + 0.46, top - 0.4)] : [];
      shellWall(out, w, roofY - 0.04, top, tier, 124 + k * 12 + j, gaps);
      for (const opening of gaps) sash(out, w, opening, tier);
      coping(out, w, 0, w.length, top);
    }
  }
}

function build(out, tier) {
  // The skylit historic courtyard is excluded from the roof at all four rendering distances.
  cap(out, 'roof', [outline, court], roofY, C.roof);
  cyclic(outline).forEach(([a, b], i) => {
    wall(out, a, b, tier, i);
  });
  cyclic(court).forEach(([a, b], i) => {
    wall(out, a, b, tier, i, true);
  });
  highRoofs(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['terrace'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['terrace'], maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['terrace'], maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['terrace'] });
export const buildMaster = buildCloseup;
