/** Open athletics stadium: horseshoe bowl and tall main stand, both wrapped in folded white panels. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  skin: { graph: 'metal_painted', slot: 'wall', roughness: 0.6, metallic: 0.08 },
  shell: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  ground: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93, metallic: 0 },
  seats: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.72, metallic: 0 },
  field: { localRef: 'palette:#ffffff', slot: 'foundation', roughness: 0.92, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.15 },
};
const white = rgb('e6e6e2');
const panel = rgb('cfd1cd');
const shade = rgb('b9bcb9');
const mesh = rgb('8e918d');
const steel = rgb('8391a0');
const concrete = rgb('c9c5ba');
const paving = rgb('d3cdbf');
const cave = rgb('4b5157');
const teal = rgb('3aa39b');
const blue = rgb('3f97ab');
const red = rgb('b8362f');
const orange = rgb('c4512f');
const track = rgb('a8472f');
const turf = rgb('5b7d35');
const chalk = rgb('e4e6df');
const glass = rgb('27405c');
const screen = rgb('20262e');

const WHITE = 'palette:#ffffff';
/** One flat face, turned toward the given direction. */
function face(out, slot, points, tint, toward) {
  let p = points;
  let n = normalFor(p[0], p[1], p[2]);
  if (toward && n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (p.length === 4) quad(out, slot, p, n, tint);
  else
    out.addTriangle(
      slot,
      WHITE,
      p,
      n,
      p.map((v) => [v[0] + v[2], v[1]]),
      tint,
    );
}
const both = (out, slot, points, tint, toward) => {
  face(out, slot, points, tint, toward);
  face(
    out,
    slot,
    points,
    tint,
    toward.map((v) => -v),
  );
};
function plate(out, slot, ring, y, tint) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3)
    face(
      out,
      slot,
      ids.slice(i, i + 3).map((id) => [ring[id][0], y, ring[id][1]]),
      tint,
      [0, 1, 0],
    );
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Horseshoe from open map data, evened out about the axis: outer wall and front row for one half.
const OUTER = [
  [0, -114.3],
  [26, -112.5],
  [50, -105.8],
  [74, -95],
  [94, -79.5],
  [112, -58],
  [122, -35],
  [127.3, -12],
  [125.5, 7],
  [119.5, 25],
  [107.2, 46.5],
];
const INNER = [
  [0, -81.5],
  [14.2, -81.1],
  [41.4, -73.8],
  [65.4, -61.4],
  [81.4, -46.8],
  [89, -33],
  [92.4, -18.5],
  [92.8, -5],
  [88.5, 11.5],
  [81, 25.2],
];
/** Full curve from the +X end round the back to the -X end, by share of its length. */
function curve(half) {
  const mirrored = [...half.slice(1).reverse(), ...half.map(([x, z]) => [-x, z])];
  const dense = [];
  for (let i = 0; i + 1 < mirrored.length; i++) {
    const [p, q] = [mirrored[i], mirrored[i + 1]];
    const o = mirrored[i - 1] ?? p.map((v, k) => 2 * v - q[k]);
    const r = mirrored[i + 2] ?? q.map((v, k) => 2 * v - p[k]);
    for (let j = 0; j < 12; j++) {
      const t = j / 12;
      dense.push(
        p.map(
          (_, k) =>
            0.5 *
            (2 * p[k] +
              (q[k] - o[k]) * t +
              (2 * o[k] - 5 * p[k] + 4 * q[k] - r[k]) * t * t +
              (3 * p[k] - o[k] - 3 * q[k] + r[k]) * t ** 3),
        ),
      );
    }
  }
  dense.push(mirrored.at(-1));
  const length = [0];
  for (let i = 1; i < dense.length; i++)
    length.push(
      length[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]),
    );
  return (t) => {
    const s = t * length.at(-1);
    let i = 1;
    while (i < length.length - 1 && length[i] < s) i++;
    return mix(dense[i - 1], dense[i], (s - length[i - 1]) / (length[i] - length[i - 1]));
  };
}
const outer = curve(OUTER);
const inner = curve(INNER);
const bowlAt = (t, u) => mix(inner(t), outer(t), u);

/**
 * Folded skin over a row of modules. tops are the valley points of the upper edge, feet the ground
 * points under them; every module bulges outward along its middle and ends in a point near the ground.
 */
function folds(out, tops, detail, { infill }) {
  const NODE = 4.8;
  const count = tops.length - 1;
  const modules = Array.from({ length: count }, (_, i) => {
    const [a, b] = [tops[i], tops[i + 1]];
    const m = mix(a, b, 0.5);
    const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
    // the rows run so that the outside lies on the left of a to b seen from above
    const n = [(b[2] - a[2]) / d, 0, (a[0] - b[0]) / d];
    const out2 = n[0] * m[0] + n[2] * (m[2] + 15) < 0 ? n.map((v) => -v) : n;
    const shift = (y, k) => [m[0] + out2[0] * k, y, m[2] + out2[2] * k];
    return {
      a,
      b,
      n: out2,
      ridge: shift(m[1], 1.4),
      node: shift(NODE, -1.2),
      peak: shift(m[1] + 3.6, -1.3),
      foot: (p) => [p[0] - out2[0] * 1.2, -1.2, p[2] - out2[2] * 1.2],
    };
  });
  modules.forEach((k, i) => {
    const { a, b, n, ridge, node, peak } = k;
    const inward = n.map((v) => -v);
    if (!detail) {
      face(out, 'skin', [a, node, b], panel, n);
      both(out, 'skin', [a, b, peak], white, n);
    } else {
      face(out, 'skin', [a, node, ridge], panel, n);
      face(out, 'skin', [ridge, node, b], shade, n);
      if (detail === 2) {
        const back = (p) => [p[0] - n[0] * 0.12, p[1], p[2] - n[2] * 0.12];
        face(out, 'skin', [a, node, ridge].map(back), shade, inward);
        face(out, 'skin', [ridge, node, b].map(back), shade, inward);
      }
      face(out, 'skin', [a, ridge, peak], white, [n[0], 0.4, n[2]]);
      face(out, 'skin', [ridge, b, peak], white, [n[0], 0.4, n[2]]);
      face(out, 'skin', [a, b, peak], white, inward);
    }
    if (detail === 2) {
      const w = [-n[2] * 0.12, 0, n[0] * 0.12];
      const lift = (p, s) => [p[0] + n[0] * 0.05 + w[0] * s, p[1], p[2] + n[2] * 0.05 + w[2] * s];
      face(
        out,
        'steel',
        [lift(node, -0.7), lift(node, 0.7), lift(ridge, 0.7), lift(ridge, -0.7)],
        steel,
        n,
      );
    }
    const next = modules[i + 1];
    const last = i === 0 ? tops[0] : undefined;
    const spans = [];
    if (next) spans.push([node, next.node, b, n]);
    if (last) spans.push([[last[0] - n[0] * 1.2, NODE, last[2] - n[2] * 1.2], node, last, n]);
    if (!next) spans.push([node, [b[0] - n[0] * 1.2, NODE, b[2] - n[2] * 1.2], b, n]);
    for (const [p, q, top, dir] of spans) {
      if (infill || !detail)
        face(out, infill ? 'skin' : 'shell', [p, q, top], infill ? mesh : cave, dir);
      // white band between the points, over the open ground floor
      if (detail) {
        const low = (v, y, s) => [v[0] - dir[0] * s, y, v[2] - dir[2] * s];
        const at = (y, s) => [low(p, y, s), low(q, y, s)];
        const [f0, f1, b0, b1] = [at(3.5, 0.1), at(NODE + 0.1, 0.1), at(3.5, 1), at(NODE + 0.1, 1)];
        face(out, 'shell', [f0[0], f0[1], f1[1], f1[0]], white, dir);
        if (detail === 1) continue;
        face(out, 'shell', [f1[0], f1[1], b1[1], b1[0]], white, [0, 1, 0]);
        face(out, 'shell', [f0[0], f0[1], b0[1], b0[0]], white, [0, -1, 0]);
        face(
          out,
          'shell',
          [b0[0], b0[1], b1[1], b1[0]],
          white,
          dir.map((v) => -v),
        );
      }
    }
    if (!detail) return;
    for (const p of [a, b]) {
      const foot = k.foot(p);
      if (detail === 2) beam(out, 'shell', node, foot, 0.55, 0.55, white);
      else {
        const w = [-n[2] * 0.3, 0, n[0] * 0.3];
        face(
          out,
          'shell',
          [
            [node[0] - w[0], NODE, node[2] - w[2]],
            [node[0] + w[0], NODE, node[2] + w[2]],
            [foot[0] + w[0], foot[1], foot[2] + w[2]],
            [foot[0] - w[0], foot[1], foot[2] - w[2]],
          ],
          white,
          n,
        );
      }
    }
  });
}

const RIM = 21.5;
function bowl(out, detail) {
  const N = [24, 53, 53][detail];
  const T = Array.from({ length: N + 1 }, (_, i) => i / N);
  const rows = [];
  const tier = (u0, y0, u1, y1, n, tint) => {
    for (let i = 0; i < n; i++)
      rows.push({
        u0: u0 + ((u1 - u0) * i) / n,
        u1: u0 + ((u1 - u0) * (i + 1)) / n,
        y0: y0 + ((y1 - y0) * i) / n,
        y1: y0 + ((y1 - y0) * (i + 1)) / n,
        tint,
      });
  };
  const [n1, n2, n3] = [
    [1, 1, 1],
    [1, 2, 2],
    [4, 5, 8],
  ][detail];
  tier(0.03, 3.5, 0.24, 7.3, n1, teal);
  tier(0.27, 7.3, 0.5, 11.8, n2, teal);
  tier(0.54, 13, 0.97, RIM, n3, red);
  const p3 = (t, u, y) => {
    const [x, z] = bowlAt(t, u);
    return [x, y, z];
  };
  const center = (t) => {
    const [x, z] = bowlAt(t, 0.5);
    return [-x, 0.1, -(z + 10)];
  };
  for (let i = 0; i < N; i++) {
    const [s, t] = [T[i], T[i + 1]];
    const c = center((s + t) / 2);
    const upright = (u, y0, y1, tint, slot, dir = c) =>
      face(out, slot, [p3(s, u, y0), p3(t, u, y0), p3(t, u, y1), p3(s, u, y1)], tint, dir);
    const level = (u0, u1, y, tint, slot, dir = [0, 1, 0]) =>
      face(out, slot, [p3(s, u0, y), p3(t, u0, y), p3(t, u1, y), p3(s, u1, y)], tint, dir);
    upright(0, -1.2, 3.5, concrete, 'shell');
    level(0, 0.03, 3.5, paving, 'shell');
    for (const r of rows) {
      if (!detail)
        face(
          out,
          'seats',
          [p3(s, r.u0, r.y0), p3(t, r.u0, r.y0), p3(t, r.u1, r.y1), p3(s, r.u1, r.y1)],
          r.tint,
          [0, 1, 0],
        );
      else {
        upright(r.u0, r.y0, r.y1, r.tint, 'seats');
        level(r.u0, r.u1, r.y1, r.tint, 'seats');
      }
    }
    level(0.24, 0.27, 7.3, paving, 'shell');
    level(0.5, 0.54, 11.8, paving, 'shell');
    upright(0.54, 11.8, 13, white, 'shell');
    level(0.97, 1, RIM, white, 'shell');
    // back of the stand behind the folds
    const back = c.map((v) => -v);
    upright(0.88, -1.2, 19.6, cave, 'shell', [back[0], 0, back[2]]);
    if (detail) {
      face(
        out,
        'shell',
        [p3(s, 0.88, 19.6), p3(t, 0.88, 19.6), p3(t, 1, RIM), p3(s, 1, RIM)],
        cave,
        [0, -1, 0],
      );
      for (const y of detail === 2 ? [8.6, 12.4, 16.2] : [10.5]) {
        upright(0.93, y, y + 1.1, white, 'shell', [back[0], 0, back[2]]);
        level(0.88, 0.93, y + 1.1, concrete, 'shell');
        if (detail === 2) level(0.88, 0.93, y, cave, 'shell', [0, -1, 0]);
      }
    }
    if (detail === 2 && i % 3 === 1 && i < N - 1) {
      // light stairs up the rake
      const w = 0.09;
      const strip = (r0, r1) => {
        const e = [0.5 - w, 0.5 + w].map((k) => s + (t - s) * k);
        const lift = 0.12 + (r1.y1 - r1.y0);
        face(
          out,
          'shell',
          [
            p3(e[0], r0.u0, r0.y0 + lift),
            p3(e[1], r0.u0, r0.y0 + lift),
            p3(e[1], r1.u1, r1.y1 + 0.12),
            p3(e[0], r1.u1, r1.y1 + 0.12),
          ],
          white,
          [0, 1, 0],
        );
      };
      strip(rows[0], rows[n1 - 1]);
      strip(rows[n1], rows[n1 + n2 - 1]);
      strip(rows[n1 + n2], rows.at(-1));
    }
  }
  // closed ends beside the main stand
  for (const t of [0, 1]) {
    const dir = [0, 0, 1];
    const side = (u0, u1, y0, y1) => {
      const [low, high] = [-1.2, -1.2];
      face(
        out,
        'shell',
        [p3(t, u0, low), p3(t, u1, high), p3(t, u1, y1), p3(t, u0, y0)],
        concrete,
        dir,
      );
    };
    side(0, 0.03, 3.5, 3.5);
    for (const r of rows) detail ? side(r.u0, r.u1, r.y1, r.y1) : side(r.u0, r.u1, r.y0, r.y1);
    side(0.24, 0.27, 7.3, 7.3);
    side(0.5, 0.54, 11.8, 11.8);
    side(0.97, 1, RIM, RIM);
    if (detail)
      face(
        out,
        'shell',
        [p3(t, 0.88, -1.2), p3(t, 1, -1.2), p3(t, 1, RIM), p3(t, 0.88, 19.6)].map(([x, y, z]) => [
          x,
          y,
          z - 0.15,
        ]),
        cave,
        [0, 0, -1],
      );
  }
  const tops = T.map((t) => p3(t, 1, RIM));
  if (detail) folds(out, tops, detail, { infill: false });
  else folds(out, tops, detail, { infill: false });
  // video screens on the red tier, one at each end
  for (const [x, z, turn] of [
    [115.5, -14, 0.5],
    [-116.5, -16, 0.12],
  ]) {
    const s = Math.sign(x);
    const dir = [-s * Math.cos(turn), 0, Math.sin(turn)];
    const side = [dir[2] * 6.8, 0, -dir[0] * 6.8];
    const p = (k, y, d) => [x + side[0] * k + dir[0] * d, y, z + side[2] * k + dir[2] * d];
    const ring = (d) => [p(-1, 16.8, d), p(1, 16.8, d), p(1, 26.5, d), p(-1, 26.5, d)];
    const [f, b] = [ring(0.6), ring(-0.6)];
    face(out, 'steel', f, screen, dir);
    face(
      out,
      'steel',
      b,
      steel,
      dir.map((v) => -v),
    );
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const m = mix(f[i], f[j], 0.5);
      face(out, 'steel', [f[i], f[j], b[j], b[i]], steel, [m[0] - x, m[1] - 21.6, m[2] - z]);
    }
    if (detail)
      for (const k of [-0.7, 0.7])
        beam(out, 'steel', p(k, 14, -0.2), p(k, 17, -0.2), 0.5, 0.5, steel);
  }
}

// Main stand: a rake of straight rows cut off by an arc, so that its back rises to the middle.
const ARC = { r: 130.5, z: -15, span: (40.7 * Math.PI) / 180 };
const RAKE = [
  [72, 11.8],
  [83.9, 15.8],
  [100, 23],
  [115.5, 30.2],
];
const rake = (z) => {
  let i = 1;
  while (i < RAKE.length - 1 && RAKE[i][0] < z) i++;
  const [[a, p], [b, q]] = [RAKE[i - 1], RAKE[i]];
  return p + ((q - p) * (z - a)) / (b - a);
};
const limit = (z) =>
  z < 62.7
    ? 75.2 + ((z - 54.6) * 6.8) / 8.1
    : z < 83.9
      ? 82 + ((z - 62.7) * 3.1) / 21.2
      : Math.sqrt(Math.max(0, ARC.r ** 2 - (z - ARC.z) ** 2));

function mainStand(out, detail) {
  const row = (z0, z1, y0, y1, colors, back = limit(z1)) => {
    // colors: list of [from x, tint], left to right, clipped to the row
    const [f, b] = [limit(z0), Math.min(limit(z0) + 9, back)];
    const edges = colors.map(([x]) => x);
    colors.forEach(([x, tint], i) => {
      const a = Math.max(x, -200);
      const c = edges[i + 1] ?? 200;
      const clip = (v, l) => Math.min(l, Math.max(-l, v));
      const [fa, fc, ba, bc] = [clip(a, f), clip(c, f), clip(a, b), clip(c, b)];
      const y = detail ? y1 : y0;
      if (detail && fc - fa > 0.05)
        face(
          out,
          'seats',
          [
            [fa, y0, z0],
            [fc, y0, z0],
            [fc, y1, z0],
            [fa, y1, z0],
          ],
          tint,
          [0, 0, -1],
        );
      if (fc - fa < 0.05 && bc - ba < 0.05) return;
      const top = [
        [fa, y, z0],
        [fc, y, z0],
        [bc, y1, z1],
        [ba, y1, z1],
      ];
      if (fc - fa < 0.05) face(out, 'seats', [top[0], top[2], top[3]], tint, [0, 1, 0]);
      else if (bc - ba < 0.05) face(out, 'seats', [top[0], top[1], top[2]], tint, [0, 1, 0]);
      else face(out, 'seats', top, tint, [0, 1, 0]);
    });
    const reach = 83.9;
    if (z0 > reach - 0.05) return;
    const end = Math.min(z1, reach);
    const high = detail ? y1 : y0 + ((y1 - y0) * (end - z0)) / (z1 - z0);
    for (const s of [-1, 1])
      face(
        out,
        'shell',
        [
          [s * f, -1.2, z0],
          [s * limit(end), -1.2, end],
          [s * limit(end), high, end],
          [s * f, detail ? y1 : y0, z0],
        ],
        concrete,
        [s, 0, -0.2],
      );
  };
  // lower tier with the seats of honour
  const lower = [
    [-200, blue],
    [-11.5, red],
    [11.5, blue],
  ];
  const nl = [1, 3, 6][detail];
  const front = 56;
  face(
    out,
    'shell',
    [
      [-limit(front), -1.2, front],
      [limit(front), -1.2, front],
      [limit(front), 2.2, front],
      [-limit(front), 2.2, front],
    ],
    white,
    [0, 0, -1],
  );
  for (let i = 0; i < nl; i++) {
    const at = (k) => [front + (15 * k) / nl, 2.2 + (6.2 * k) / nl];
    const [[z0, y0], [z1, y1]] = [at(i), at(i + 1)];
    row(z0, z1, y0, y1, lower);
  }
  const [m, top] = [limit(71), limit(72)];
  face(
    out,
    'steel',
    [
      [-m, 8.4, 71],
      [m, 8.4, 71],
      [m, 11.2, 71],
      [-m, 11.2, 71],
    ],
    glass,
    [0, 0, -1],
  );
  for (const s of [-1, 1])
    face(
      out,
      'shell',
      [
        [s * m, -1.2, 71],
        [s * top, -1.2, 72],
        [s * top, 11.8, 72],
        [s * m, 11.2, 71],
      ],
      concrete,
      [s, 0, 0],
    );
  box(out, 'shell', [-top - 0.1, 11.1, 70.6], [top + 0.1, 12.7, 72], white);
  // upper tier: marks and the central stripe in red
  const nu = [2, 5, 15][detail];
  for (let i = 0; i < nu; i++) {
    const z0 = 72 + (43 * i) / nu;
    const z1 = i === nu - 1 ? 115.45 : 72 + (43 * (i + 1)) / nu;
    const mark = z0 > 91 && z0 < 101 && detail;
    // every tread lies at the height of its front edge, so that no row rises above the folded skin
    const step = rake(z1) - rake(z0);
    const [y0, y1] = detail ? [rake(z0) - step, rake(z0) + 0.2] : [rake(z0), rake(z1)];
    row(z0, z1, y0, y1, [
      [-200, blue],
      ...(mark
        ? [
            [-45, red],
            [-16, chalk],
            [-13, blue],
          ]
        : []),
      [-4.5, orange],
      [4.5, blue],
      ...(mark
        ? [
            [9, red],
            [38, chalk],
            [41, blue],
          ]
        : []),
    ]);
  }
  if (detail) {
    const lane = (x, w, z0, z1, y) => {
      const n = detail === 2 ? 4 : 2;
      for (let i = 0; i < n; i++) {
        const [a, b] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
        face(
          out,
          'shell',
          [
            [x - w, y(a), a],
            [x + w, y(a), a],
            [x + w, y(b), b],
            [x - w, y(b), b],
          ],
          white,
          [0, 1, -0.2],
        );
      }
    };
    const rise = [0, 0.35, 0.35][detail];
    for (const x of [-68, -51, -30, -10, 10, 30, 51, 68]) {
      const end = Math.sqrt(ARC.r ** 2 - x * x) + ARC.z - 1.2;
      lane(x, 0.35, 74, end, (z) => rake(z) + rise);
      const y = rake(80);
      box(out, 'shell', [x - 2.1, y - 0.5, 79.5], [x + 2.1, y + 2.5, 85], white);
      face(
        out,
        'steel',
        [
          [x - 1.3, y, 79.44],
          [x + 1.3, y, 79.44],
          [x + 1.3, y + 2.1, 79.44],
          [x - 1.3, y + 2.1, 79.44],
        ],
        cave,
        [0, 0, -1],
      );
      face(
        out,
        'steel',
        [
          [x - 1.3, y + 2.56, 80.2],
          [x + 1.3, y + 2.56, 80.2],
          [x + 1.3, y + 2.56, 83.6],
          [x - 1.3, y + 2.56, 83.6],
        ],
        cave,
        [0, 1, 0],
      );
    }
    for (const x of [-63, -42, -21, 0, 21, 42, 63]) {
      box(out, 'shell', [x - 1.9, 5, 66.3], [x + 1.9, 8.6, 71], white);
      face(
        out,
        'steel',
        [
          [x - 1.2, 5.7, 66.24],
          [x + 1.2, 5.7, 66.24],
          [x + 1.2, 8.1, 66.24],
          [x - 1.2, 8.1, 66.24],
        ],
        cave,
        [0, 0, -1],
      );
    }
  }
  // inner side of the end walls, seen through the open ground storey
  if (detail)
    for (const s of [-1, 1]) {
      const [a, b] = [limit(75) - 0.15, limit(83.9) - 0.15];
      face(
        out,
        'shell',
        [
          [s * a, -1.2, 75],
          [s * b, -1.2, 83.9],
          [s * b, 15.8, 83.9],
          [s * a, 12.6, 75],
        ],
        cave,
        [-s, 0, 0],
      );
    }
  // folded skin along the arc
  const N = 18;
  const tops = Array.from({ length: N + 1 }, (_, i) => {
    const a = ARC.span * (1 - (2 * i) / N);
    const z = ARC.z + ARC.r * Math.cos(a);
    return [ARC.r * Math.sin(a), rake(z) + 0.35, z];
  });
  folds(out, tops, detail, { infill: true });
  for (const p of [tops[0], tops[N]]) {
    // the skin leans in toward its points: close the slit beside the end walls
    const k = 1 - 1.2 / ARC.r;
    const q = (y) => [p[0] * k, y, (p[2] - ARC.z) * k + ARC.z];
    const side = [Math.sign(p[0]), 0, -1];
    both(out, 'shell', [[p[0], -1.2, p[2]], q(-1.2), q(4.8)], concrete, side);
    both(out, 'shell', [[p[0], -1.2, p[2]], q(4.8), p], concrete, side);
  }
  for (let i = 0; i < N; i++) {
    const [a, b] = [tops[i], tops[i + 1]];
    const n = [a[0] + b[0], 0, a[2] + b[2] + 30];
    const inset = (p, k, y) => [
      p[0] * (1 - k / ARC.r),
      y,
      (p[2] - ARC.z) * (1 - k / ARC.r) + ARC.z,
    ];
    // low inner wall over the last rows, floor over the ground storey and the wall behind it
    face(
      out,
      'shell',
      [inset(a, 0.4, a[1] - 2.6), inset(b, 0.4, b[1] - 2.6), b, a],
      white,
      n.map((v) => -v),
    );
    face(
      out,
      'shell',
      [inset(a, 5, -1.2), inset(b, 5, -1.2), inset(b, 5, 5), inset(a, 5, 5)],
      cave,
      n,
    );
    face(
      out,
      'shell',
      [inset(a, 5, 4.6), inset(b, 5, 4.6), inset(b, 0.6, 4.6), inset(a, 0.6, 4.6)],
      concrete,
      [0, -1, 0],
    );
  }
  if (!detail) return;
  // steel rail over the folds
  const rails = detail === 2 ? [1, 1.8, 2.6, 3.4, 4.2] : [3.4];
  for (let i = 0; i <= N; i++) {
    const p = tops[i];
    const lift = (q, y) => [q[0], q[1] + y, q[2]];
    if (detail === 2) beam(out, 'steel', p, lift(p, 4.3), 0.3, 0.3, steel);
    if (i === N) break;
    const q = tops[i + 1];
    const n = [p[0] + q[0], 0, p[2] + q[2] + 30];
    for (const y of rails) {
      if (detail === 2) beam(out, 'steel', lift(p, y), lift(q, y), 0.16, 0.16, steel);
      else
        both(
          out,
          'steel',
          [lift(p, y - 0.15), lift(q, y - 0.15), lift(q, y + 0.15), lift(p, y + 0.15)],
          steel,
          n,
        );
    }
  }
}

function field(out, detail) {
  const n = detail ? 26 : 12;
  const front = Array.from({ length: n + 1 }, (_, i) => inner(i / n));
  plate(out, 'ground', [...front, [-81.7, 56.2], [81.7, 56.2]], 0.05, paving);
  // running track with square corners in front of the main stand
  const straight = 39.5;
  const oval = (r, y, steps) => {
    const ring = [];
    for (const [cx, from] of [
      [straight, -Math.PI / 2],
      [-straight, Math.PI / 2],
    ])
      for (let i = 0; i <= steps; i++) {
        const a = from + (Math.PI * i) / steps;
        ring.push([cx + r * Math.cos(a), y, -9.7 + r * Math.sin(a)]);
      }
    return ring;
  };
  const steps = [6, 12, 20][detail];
  const lower = oval(47.5, 0, steps)
    .map(([x, , z]) => [x, z])
    .filter(([, z]) => z < 20);
  plate(
    out,
    'field',
    [
      ...lower.filter(([x]) => x > 0),
      [76, 24],
      [74.5, 43.5],
      [-74.5, 43.5],
      [-76, 24],
      ...lower.filter(([x]) => x < 0),
    ],
    0.12,
    track,
  );
  plate(
    out,
    'field',
    [
      [53.5, -44.3],
      [53.5, 25],
      [-53.5, 25],
      [-53.5, -44.3],
    ],
    0.19,
    turf,
  );
  if (!detail) return;
  const line = (points, w, y, closed) => {
    const list = closed ? [...points, points[0]] : points;
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d < 0.01) continue;
      const [u, v] = [(-(b[1] - a[1]) / d) * w, ((b[0] - a[0]) / d) * w];
      face(
        out,
        'field',
        [
          [a[0] - u, y, a[1] - v],
          [b[0] - u, y, b[1] - v],
          [b[0] + u, y, b[1] + v],
          [a[0] + u, y, a[1] + v],
        ],
        chalk,
        [0, 1, 0],
      );
    }
  };
  for (const r of detail === 2 ? [37.3, 39.7, 42.2, 44.6, 47] : [37.3])
    line(
      oval(r, 0, steps).map(([x, , z]) => [x, z]),
      0.09,
      0.27,
      true,
    );
  const [cx, cz, hx, hz] = [0, -9.65, 51, 32.5];
  const at = (x, z) => [cx + x, cz + z];
  line([at(-hx, -hz), at(hx, -hz), at(hx, hz), at(-hx, hz)], 0.1, 0.25, true);
  line([at(0, -hz), at(0, hz)], 0.1, 0.25);
  line(
    Array.from({ length: 20 }, (_, i) =>
      at(9.15 * Math.cos((i * Math.PI) / 10), 9.15 * Math.sin((i * Math.PI) / 10)),
    ),
    0.1,
    0.25,
    true,
  );
  for (const s of [-1, 1]) {
    line(
      [at(s * hx, -20.2), at(s * (hx - 16.5), -20.2), at(s * (hx - 16.5), 20.2), at(s * hx, 20.2)],
      0.1,
      0.25,
    );
    line(
      [at(s * hx, -9.2), at(s * (hx - 5.5), -9.2), at(s * (hx - 5.5), 9.2), at(s * hx, 9.2)],
      0.1,
      0.25,
    );
    if (detail === 2) {
      const g = (z, y) => [cx + s * (hx + 0.1), y, cz + z];
      beam(out, 'steel', g(-3.7, 0.1), g(-3.7, 2.5), 0.14, 0.14, white);
      beam(out, 'steel', g(3.7, 0.1), g(3.7, 2.5), 0.14, 0.14, white);
      beam(out, 'steel', g(-3.7, 2.5), g(3.7, 2.5), 0.14, 0.14, white);
    }
  }
}

/** Four floodlight masts with tall racks of lamps. */
function masts(out, detail) {
  for (const [x, z] of [
    [82.5, 46],
    [-82.5, 46],
    [91.6, -105.3],
    [-109, -88],
  ]) {
    const d = Math.hypot(x, z + 10);
    const dir = [-x / d, 0, -(z + 10) / d];
    const side = [dir[2], 0, -dir[0]];
    const p = (k, y, f) => [x + side[0] * k + dir[0] * f, y, z + side[2] * k + dir[2] * f];
    const wide = (y, w) => [p(-w, y, w), p(w, y, w), p(w, y, -w), p(-w, y, -w)];
    const [lo, hi] = [wide(-1.2, 0.85), wide(57, 0.4)];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const m = mix(lo[i], lo[j], 0.5);
      face(out, 'steel', [lo[i], lo[j], hi[j], hi[i]], steel, [m[0] - x, 0, m[2] - z]);
    }
    const n = [1, 3, 9][detail];
    for (let i = 0; i < n; i++) {
      const y0 = 44 + (13 * i) / n;
      const y1 = y0 + (detail ? 0.62 : 0.94) * (13 / n);
      const a = [p(-2.6, y0, 1.1), p(2.6, y0, 1.1), p(2.6, y1, 1.1), p(-2.6, y1, 1.1)];
      const b = a.map((v) => v.map((w, k) => w - dir[k] * 0.35));
      face(out, 'steel', a, chalk, dir);
      face(
        out,
        'steel',
        b,
        cave,
        dir.map((v) => -v),
      );
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4;
        const m = mix(a[k], a[j], 0.5);
        const c = p(0, (y0 + y1) / 2, 1.1);
        face(
          out,
          'steel',
          [a[k], a[j], b[j], b[k]],
          steel,
          m.map((v, h) => v - c[h]),
        );
      }
    }
  }
}

function stadium(out, detail) {
  field(out, detail);
  bowl(out, detail);
  mainStand(out, detail);
  masts(out, detail);
}
export const buildSkyline = (out) => stadium(out, 0);
export const buildDistrict = (out) => stadium(out, 1);
export const buildMaster = (out) => stadium(out, 2);
