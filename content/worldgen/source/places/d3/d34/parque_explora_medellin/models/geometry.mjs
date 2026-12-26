/**
 * Parque Explora, Medellin: four red halls in a bent row over a concrete podium, with a wavy terrace
 * on slanting steel columns along the boulevard. Plan in metres on the map: x to the east, z to the
 * south, y 0 is the upper square in front of the southern hall. The halls stand on OpenStreetMap
 * ways 370149229 to 370149232; their profile, the terrace and the stairs are measured in open
 * photographs with the mapped corners as scale.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  skin: { graph: 'metal_corrugated', slot: 'wall', roughness: 0.62, metallic: 0.15 },
  band: { graph: 'metal_painted', slot: 'wall', roughness: 0.6, metallic: 0.12 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.7, metallic: 0.15 },
  slate: { graph: 'slate', slot: 'wall', roughness: 0.86 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.92 },
  paving: { graph: 'concrete_plain', slot: 'roof', roughness: 0.94 },
  plinth: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.94 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.3 },
  glass: { localRef: 'palette:#ffffff', name: 'Dark glazing', slot: 'window', roughness: 0.28 },
};
const C = {
  red: rgb('ab262b'),
  band: rgb('b3272c'),
  soffit: rgb('3f3a3a'),
  slates: ['8b8d8b', '7f8280', '979994', '86898a', '757876'].map(rgb),
  joint: rgb('3d4041'),
  concrete: rgb('a9a9a4'),
  concrete2: rgb('96968f'),
  paving: rgb('b5b6b4'),
  steel: rgb('a4a7a6'),
  steelDark: rgb('5b6062'),
  glass: rgb('26302f'),
  pane: rgb('5f7d78'),
  frame: rgb('b9bdbc'),
  rail: rgb('4c5153'),
  white: rgb('cfd0cb'),
};
const FOOT = -7;
/** The lower square along the boulevard, and the terrace on which the halls open. */
const LOWER = -3.8;
const TERRACE = 4;
const LENGTH = 29.2;
const WIDTH = 23.55;
/** Southeast corner of each hall, unit vectors along it to the north and across it to the west. */
const HALLS = [
  { at: [-10.06, 18.77], n: [0, -1], w: [-1, 0], setback: 1.4 },
  { at: [-3.77, -17.33], n: [0.2614, -0.9652], w: [-0.9652, -0.2614], setback: 6 },
  { at: [3.23, -54.42], n: [0.4302, -0.9027], w: [-0.9027, -0.4302], setback: 6 },
  { at: [18.11, -90.44], n: [0.1614, -0.9869], w: [-0.9869, -0.1614], setback: 6 },
];
const plan = (hall, t, s) => [
  hall.at[0] + hall.w[0] * t + hall.n[0] * s,
  hall.at[1] + hall.w[1] * t + hall.n[1] * s,
];
const place = (hall, t, y, s) => {
  const [x, z] = plan(hall, t, s);
  return [x, y, z];
};
const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Points of a corner between two directions, rounded with the given radius. */
function corner(before, at, after, radius, steps) {
  if (!steps || !radius) return [at];
  const unit = (p) => {
    const [x, y] = [p[0] - at[0], p[1] - at[1]];
    const l = Math.hypot(x, y);
    return [x / l, y / l];
  };
  const [a, b] = [unit(before), unit(after)];
  const half = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2;
  const reach = radius / Math.tan(half);
  const m = [a[0] + b[0], a[1] + b[1]];
  const l = Math.hypot(...m);
  const c = [
    at[0] + (m[0] / l) * (radius / Math.sin(half)),
    at[1] + (m[1] / l) * (radius / Math.sin(half)),
  ];
  const from = [at[0] + a[0] * reach - c[0], at[1] + a[1] * reach - c[1]];
  const to = [at[0] + b[0] * reach - c[0], at[1] + b[1] * reach - c[1]];
  const turn = Math.atan2(from[0] * to[1] - from[1] * to[0], from[0] * to[0] + from[1] * to[1]);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const q = (turn * i) / steps;
    return [
      c[0] + from[0] * Math.cos(q) - from[1] * Math.sin(q),
      c[1] + from[0] * Math.sin(q) + from[1] * Math.cos(q),
    ];
  });
}

/** Profile of a hall in [distance from its east edge, height]: a red skin round a slate end. */
const NOTCH = 9.2;
const P = {
  soffit: [NOTCH, 7.2],
  hip: [0, 6.95],
  east: [1.45, 14.9],
  west: [WIDTH, 14.9],
  foot: [WIDTH - 0.62, 3.3],
  floor: [0.55, 2.7],
};
const floorAt = (t) => P.floor[1] + ((t - 0.55) * (P.foot[1] - P.floor[1])) / (P.foot[0] - 0.55);
const S = {
  soffit: [NOTCH, 8.45],
  hip: [1.4, 8.45],
  east: [2.4, 13.65],
  west: [WIDTH - 1, 13.65],
  foot: [WIDTH - 1.55, 4.3],
};
function hallShell(out, hall, level) {
  const steps = [0, 2, 4, 6][level];
  const bends = [
    corner(P.soffit, P.hip, P.east, 1.2, steps),
    corner(P.hip, P.east, P.west, 1.1, steps),
    corner(P.east, P.west, P.foot, 1.1, steps),
    corner(P.west, P.foot, P.floor, 1.4, steps),
  ];
  const outer = [P.soffit, ...bends.flat(), [NOTCH, floorAt(NOTCH)]];
  const inner = [
    S.soffit,
    ...bends[0].map(() => S.hip),
    ...bends[1].map(() => S.east),
    ...bends[2].map(() => S.west),
    ...bends[3].map(() => S.foot),
    [NOTCH, S.foot[1]],
  ];
  // The skin runs round the hall from the soffit of the terrace over the roof to the floor.
  for (let i = 0; i < outer.length - 1; i++) {
    const [a, b] = [outer[i], outer[i + 1]];
    const up = (a[1] + b[1]) / 2 > 14.6;
    const under = i === outer.length - 2;
    const slot = i ? (up ? 'roof' : 'skin') : 'band';
    quad4(
      out,
      slot,
      place(hall, a[0], a[1], 0),
      place(hall, a[0], a[1], LENGTH),
      place(hall, b[0], b[1], LENGTH),
      place(hall, b[0], b[1], 0),
      under ? C.steel : i ? C.red : C.soffit,
    );
  }
  const slab = [
    [NOTCH, floorAt(NOTCH)],
    [0.55, P.floor[1]],
    [0.55, TERRACE],
    [NOTCH, TERRACE],
  ];
  const around = (a, b, slot, color) =>
    quad4(
      out,
      slot,
      place(hall, a[0], a[1], 0),
      place(hall, a[0], a[1], LENGTH),
      place(hall, b[0], b[1], LENGTH),
      place(hall, b[0], b[1], 0),
      color,
    );
  around(slab[0], slab[1], 'skin', C.steel);
  around(slab[1], slab[2], 'concrete', C.concrete);
  around(slab[2], slab[3], 'paving', C.paving);
  for (const s of [0, LENGTH]) {
    const at = (p, d = 0) => place(hall, p[0], p[1], s ? s + d : s - d);
    const face = (slot, a, b, c, d, color) =>
      s ? quad4(out, slot, d, c, b, a, color) : quad4(out, slot, a, b, c, d, color);
    const three = (slot, a, b, c, color) =>
      s ? tri(out, slot, c, b, a, color) : tri(out, slot, a, b, c, color);
    // The red frame, standing a little before the slate.
    const lift = level > 1 ? 0.18 : 0.05;
    for (let i = 0; i < outer.length - 1; i++) {
      const [a, b, c, d] = [at(outer[i]), at(outer[i + 1]), at(inner[i + 1]), at(inner[i])];
      if (inner[i] === inner[i + 1]) three('band', d, b, a, C.band);
      else {
        face('band', d, c, b, a, C.band);
        if (level > 1) face('band', at(inner[i], -lift), at(inner[i + 1], -lift), c, d, C.joint);
      }
    }
    face('band', at(slab[3]), at(slab[0]), at(slab[1]), at(slab[2]), C.band);
    slates(out, hall, level, (t, y) => at([t, y], -lift), face);
  }
}
/** Slate panels in level courses, joint by joint of its own shade. */
function slates(out, hall, level, at, face) {
  const east = (y) => S.hip[0] + ((y - S.hip[1]) * (S.east[0] - S.hip[0])) / (S.east[1] - S.hip[1]);
  const west = (y) =>
    S.foot[0] + ((y - S.foot[1]) * (S.west[0] - S.foot[0])) / (S.west[1] - S.foot[1]);
  const strip = (y0, y1, a, b, color, c = a, d = b) =>
    face('slate', at(b, y0), at(a, y0), at(c, y1), at(d, y1), color);
  if (level < 2) {
    strip(S.foot[1], S.hip[1], NOTCH, west(S.foot[1]), C.slates[0], NOTCH, west(S.hip[1]));
    strip(S.hip[1], S.east[1], east(S.hip[1]), west(S.hip[1]), C.slates[1], S.east[0], S.west[0]);
    return;
  }
  const rows = 11;
  const gap = level > 2 ? 0.05 : 0;
  const width = 2.35;
  let seed = Math.round(hall.at[0] * 7) + 90;
  const next = () => {
    seed = (seed * 137 + 59) % 1009;
    return C.slates[seed % C.slates.length];
  };
  for (let r = 0; r < rows; r++) {
    const step = (S.east[1] - S.foot[1]) / rows;
    const [y0, y1] = [S.foot[1] + step * r, S.foot[1] + step * (r + 1)];
    const low = y0 + 0.1 < S.hip[1] && r < 5;
    const [a0, a1] = low ? [NOTCH, NOTCH] : [east(y0), east(y1)];
    const [b0, b1] = [west(y0), west(y1)];
    if (gap) face('slate', at(b1, y1 - gap), at(a1, y1 - gap), at(a1, y1), at(b1, y1), C.joint);
    const n = Math.round((b0 - a0) / (level > 2 ? width : 2 * width));
    for (let i = 0; i < n; i++) {
      const q = (a, b, k) => a + ((b - a) * k) / n;
      strip(y0, y1 - gap, q(a0, b0, i), q(a0, b0, i + 1), next(), q(a1, b1, i), q(a1, b1, i + 1));
    }
  }
}

/** Glass wall of a storey, with posts and a head rail from the street level on. */
function glazing(out, a, b, y0, y1, level, { step = 2.4, color = C.glass, door = 2.3 } = {}) {
  const W = wallFace(a, b);
  flat(out, 'glass', W, 0, W.length, y0, y1, 0, color);
  if (level < 2) return;
  const n = Math.max(1, Math.round(W.length / step));
  const wide = level > 2 ? 0.05 : 0.07;
  for (let i = 0; i <= n; i++) {
    const u = Math.min(W.length - wide, Math.max(wide, (W.length * i) / n));
    if (level > 2) fbox(out, 'metal', W, u - wide, u + wide, y0, y1, 0, 0.09, C.frame);
    else flat(out, 'metal', W, u - wide, u + wide, y0, y1, 0.05, C.frame);
  }
  if (level > 2 && y1 - y0 > door + 0.4)
    fbox(out, 'metal', W, 0, W.length, y0 + door, y0 + door + 0.09, 0, 0.08, C.frame, {
      bottom: true,
    });
  if (level > 2)
    for (let i = 0; i < n; i += 3) {
      const [u0, u1] = [(W.length * i) / n + 0.12, (W.length * (i + 1)) / n - 0.12];
      flat(out, 'glass', W, u0, u1, y0 + 0.12, y0 + door - 0.06, 0.04, C.pane);
    }
}
function mainFloor(out, hall, level) {
  const [t, s0, s1] = [2.9, hall.setback, LENGTH - 1.2];
  const soffit = (u) => P.hip[1] + ((P.soffit[1] - P.hip[1]) * u) / NOTCH - 0.02;
  const top = Math.min(soffit(t), 7);
  glazing(out, plan(hall, t, s0), plan(hall, t, s1), TERRACE, top, level);
  glazing(out, plan(hall, NOTCH, s0), plan(hall, t, s0), TERRACE, 7.1, level, { step: 2 });
  glazing(out, plan(hall, t, s1), plan(hall, NOTCH, s1), TERRACE, 7.1, level, { step: 2 });
  // The slate wall beside the recessed entrance.
  for (const [a, b] of [
    [0, s0],
    [s1, LENGTH],
  ]) {
    const W = wallFace(plan(hall, NOTCH, a), plan(hall, NOTCH, b));
    flat(out, 'slate', W, 0, W.length, TERRACE, P.soffit[1], 0, C.slates[1]);
  }
}
/** Two lamp rails along the red flank. */
function lamps(out, hall, level) {
  if (level < 2) return;
  const flank = (y) => ((y - P.hip[1]) * P.east[0]) / (P.east[1] - P.hip[1]);
  for (const [y, reach, n] of [
    [12.4, 0.35, 5],
    [8.7, 0.75, 6],
  ]) {
    const t = flank(y) - reach;
    tube(
      out,
      'metal',
      place(hall, t, y, 3),
      place(hall, t, y, LENGTH - 2),
      0.05,
      C.band,
      level > 2 ? 5 : 3,
    );
    if (level < 3) continue;
    for (let i = 0; i <= n; i++) {
      const s = 3 + ((LENGTH - 5) * i) / n;
      tube(out, 'metal', place(hall, flank(y) + 0.05, y, s), place(hall, t, y, s), 0.04, C.band, 4);
      if (reach > 0.5 && i < n) {
        const F = wallFace(plan(hall, t - 0.1, s + 1.5), plan(hall, t - 0.1, s + 1.95));
        fbox(out, 'metal', F, 0, F.length, y, y + 0.28, -0.2, 0.08, C.rail, { bottom: true });
      }
    }
  }
}

/** East edge of the terrace from its front corner to the far end. */
const EDGE = [
  [-3.3, 22.3],
  [-2.2, 18.6],
  [-3.6, 14],
  [-4, 8],
  [-3.5, 0],
  [-3.1, -8],
  [-2.2, -14.5],
  [-0.6, -20],
  [2, -25.5],
  [4.7, -32],
  [6.8, -39],
  [8.6, -45.5],
  [11, -51.5],
  [14, -57],
  [16.7, -63.5],
  [18.9, -71],
  [20.7, -79],
  [22.2, -87.5],
  [23.8, -97],
  [25.2, -106],
  [26.4, -113],
  [28.6, -117],
];
const FAR = [
  [34, -117],
  [34, -121.6],
  [23.2, -121.6],
];
function terrace(out, level) {
  const edge = level ? EDGE : EDGE.filter((_, i) => i % 3 === 0 || i === EDGE.length - 1);
  const inner = [];
  for (let i = 3; i >= 0; i--) {
    const hall = HALLS[i];
    inner.push(plan(hall, 0.55, LENGTH), plan(hall, 0.55, 0));
    if (i) inner.push(plan(hall, NOTCH, 0), plan(HALLS[i - 1], NOTCH, LENGTH));
    else inner.push([-10.61, 18.77], [-19.4, 18.77], [-19.4, 22.3]);
  }
  const ring = [...edge, ...FAR, ...inner];
  const clean = ring.filter((p, i) => {
    const q = ring[(i + 1) % ring.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05;
  });
  extrude(out, 'concrete', clean, TERRACE - 0.4, TERRACE, C.concrete, {
    bottom: true,
    topSlot: 'paving',
    topColor: C.paving,
  });
  const line = [[-19.4, 22.3], ...edge, ...FAR];
  rail(out, line, TERRACE, level, [
    [1, 2],
    [edge.length, edge.length + 1],
  ]);
  if (level > 1) {
    beams(out, level);
    // Low concrete benches between the halls and the edge.
    for (const [a, b] of [
      [
        [-8.6, 12.6],
        [-7.6, -11],
      ],
      [
        [-1.2, -30],
        [2.2, -43],
      ],
      [
        [8.4, -61],
        [14, -74],
      ],
    ]) {
      const W = wallFace(a, b);
      fbox(out, 'concrete', W, 0, W.length, TERRACE, TERRACE + 0.5, -0.5, 0, C.concrete);
    }
  }
  columns(out, level);
}
/** Railing of upright bars; `gaps` are the pieces where a stair arrives. */
function rail(out, line, y, level, gaps = []) {
  if (level < 1) return;
  for (let i = 0; i < line.length - 1; i++) {
    if (gaps.some(([a]) => a === i)) continue;
    const W = wallFace(line[i], line[i + 1]);
    if (level < 2) {
      flat(out, 'metal', W, 0, W.length, y + 0.94, y + 1.06, -0.06, C.rail);
      continue;
    }
    fbox(out, 'metal', W, 0, W.length, y + 1, y + 1.07, -0.13, -0.05, C.rail, { bottom: true });
    if (level > 2)
      fbox(out, 'metal', W, 0, W.length, y + 0.1, y + 0.14, -0.11, -0.07, C.rail, { bottom: true });
    const n = Math.max(1, Math.round(W.length / (level > 2 ? 0.45 : 2.4)));
    for (let k = 0; k < n; k++) {
      const u = (W.length * (k + 0.5)) / n;
      const lean = level > 2 ? (((k * 5) % 7) - 3) * 0.028 : 0;
      const r = level > 2 ? 0.018 : 0.03;
      const foot = [u - lean, y];
      const head = [u + lean, y + 1];
      quad4(
        out,
        'metal',
        W.P(foot[0] - r, foot[1], -0.09),
        W.P(foot[0] + r, foot[1], -0.09),
        W.P(head[0] + r, head[1], -0.09),
        W.P(head[0] - r, head[1], -0.09),
        C.rail,
      );
    }
  }
}
/** Point and inward direction at a distance along the edge. */
function along(distance) {
  let rest = distance;
  for (let i = 1; i < EDGE.length - 1; i++) {
    const [a, b] = [EDGE[i], EDGE[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (rest <= l || i === EDGE.length - 2) {
      const k = Math.min(1, rest / l);
      const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      return { at: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], d, in: [d[1], -d[0]] };
    }
    rest -= l;
  }
  return null;
}
const REACH = EDGE.slice(1, -1).reduce(
  (sum, p, i) => sum + Math.hypot(EDGE[i + 2][0] - p[0], EDGE[i + 2][1] - p[1]),
  0,
);
const inset = (q, k) => [q.at[0] + q.in[0] * k, q.at[1] + q.in[1] * k];
function beams(out, level) {
  const n = level > 2 ? 44 : 22;
  for (let i = 1; i < n; i++) {
    const q = along((REACH * i) / n);
    const W = wallFace(inset(q, 0.25), inset(q, 4.6));
    fbox(out, 'metal', W, 0, W.length, TERRACE - 0.72, TERRACE - 0.4, -0.08, 0.08, C.steelDark, {
      bottom: true,
    });
  }
}
function columns(out, level) {
  const sides = [3, 3, 5, 8][level];
  const post = (a, b, r = 0.17) =>
    tube(out, 'metal', [a[0], LOWER - 0.4, a[1]], [b[0], TERRACE - 0.4, b[1]], r, C.steel, sides);
  if (!level) {
    for (let i = 1; i < 6; i++) {
      const p = inset(along((REACH * i) / 6), 1);
      post(p, p, 0.3);
    }
    return;
  }
  // Pairs lean toward each other at the foot and spread at the head.
  const rows =
    level > 1
      ? [
          [0.8, 24],
          [3.5, 16],
        ]
      : [[0.8, 14]];
  for (const [depth, n] of rows)
    for (let i = 0; i < n; i++) {
      const foot = along((REACH * (i + 0.5)) / n);
      for (const s of [-1, 1]) {
        const head = along((REACH * (i + 0.5 + s * 0.42)) / n);
        const [f, h] = [inset(foot, depth), inset(head, depth)];
        post([f[0] + foot.d[0] * s * 0.25, f[1] + foot.d[1] * s * 0.25], h);
      }
    }
  // The group below the front corner.
  for (const [a, b] of [
    [
      [-15.6, 20],
      [-16.6, 20.6],
    ],
    [
      [-13.9, 20.2],
      [-13.2, 20.9],
    ],
    [
      [-9.6, 20.6],
      [-9, 21.4],
    ],
    [
      [-7.9, 20.4],
      [-8.2, 21.6],
    ],
    [
      [-6.3, 20.9],
      [-6.3, 21.6],
    ],
    [
      [-5.4, 19.8],
      [-4, 21.5],
    ],
    [
      [-4.4, 20.6],
      [-4.9, 21.6],
    ],
    [
      [-3.5, 19.6],
      [-3, 20.6],
    ],
  ])
    post(a, b);
}

/** Open stair with landings between the terrace and the lower square. */
function stair(out, level, line, half, piers) {
  // line: [x, z, y] of the axis; flights where y changes, landings where it does not.
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const side = [-d[1] * half, d[0] * half];
    const p = (k, s, y) => [
      a[0] + (b[0] - a[0]) * k + side[0] * s,
      y,
      a[1] + (b[1] - a[1]) * k + side[1] * s,
    ];
    const drop = b[2] - a[2];
    const y = (k) => a[2] + drop * k;
    const thick = 0.42;
    const n = drop && level > 1 ? Math.round(Math.abs(drop) / (level > 2 ? 0.17 : 0.45)) : 1;
    if (n === 1)
      quad4(
        out,
        'concrete',
        p(0, 1, y(0)),
        p(1, 1, y(1)),
        p(1, -1, y(1)),
        p(0, -1, y(0)),
        C.concrete,
      );
    else
      for (let k = 0; k < n; k++) {
        const top = y((k + 1) / n) + 0.02;
        const above = y(k / n) + 0.02;
        const [k0, k1] = [k / n, (k + 1) / n];
        quad4(
          out,
          'paving',
          p(k0, 1, top),
          p(k1, 1, top),
          p(k1, -1, top),
          p(k0, -1, top),
          C.paving,
        );
        quad4(
          out,
          'paving',
          p(k0, 1, above),
          p(k0, 1, top),
          p(k0, -1, top),
          p(k0, -1, above),
          C.concrete2,
        );
      }
    // Cheeks and underside.
    for (const s of [-1, 1]) {
      const q = [
        p(0, s, y(0) - thick),
        p(1, s, y(1) - thick),
        p(1, s, y(1) + 0.12),
        p(0, s, y(0) + 0.12),
      ];
      quad4(out, 'metal', ...(s > 0 ? q.reverse() : q), C.steelDark);
    }
    quad4(
      out,
      'metal',
      p(0, -1, y(0) - thick),
      p(1, -1, y(1) - thick),
      p(1, 1, y(1) - thick),
      p(0, 1, y(0) - thick),
      C.steelDark,
    );
    if (level > 1)
      for (const s of [-0.97, 0.97]) {
        tube(out, 'metal', p(0, s, y(0) + 1.05), p(1, s, y(1) + 1.05), 0.035, C.rail, 4);
        const m = Math.max(1, Math.round(l / (level > 2 ? 0.7 : 2.4)));
        for (let k = 0; k <= m; k++)
          tube(out, 'metal', p(k / m, s, y(k / m)), p(k / m, s, y(k / m) + 1.05), 0.022, C.rail, 3);
      }
  }
  for (const [x, z, wide, deep, y] of piers)
    extrude(
      out,
      'concrete',
      [
        [x - wide, z - deep],
        [x + wide, z - deep],
        [x + wide, z + deep],
        [x - wide, z + deep],
      ],
      LOWER - 0.4,
      y,
      C.concrete2,
    );
}

/** East wall of the podium, from the front of the square to the far end. */
const WALL = [
  [-16.1, 24],
  [-16.1, 8],
  [-13.4, -10],
  plan(HALLS[1], 3, 1),
  plan(HALLS[1], 3, LENGTH - 1),
  plan(HALLS[2], 3, 1),
  plan(HALLS[2], 3, LENGTH - 1),
  plan(HALLS[3], 3, 1),
  plan(HALLS[3], 3, LENGTH),
];
const BACK = [
  plan(HALLS[3], 23, LENGTH),
  plan(HALLS[3], 23, 0),
  plan(HALLS[2], 23, LENGTH - 2),
  plan(HALLS[2], 23, 2),
  plan(HALLS[1], 23, LENGTH - 2),
  plan(HALLS[1], 23, 2),
  [-33.1, -9],
  [-33.1, 24],
];
function podium(out, level) {
  extrude(out, 'plinth', [...WALL, ...BACK], FOOT, 0, C.concrete, {
    topSlot: 'paving',
    topColor: C.paving,
  });
  if (level) {
    // The glazed lower storey behind the terrace columns.
    for (let i = 3; i < WALL.length - 1; i++) {
      const W = wallFace(WALL[i], WALL[i + 1]);
      flat(out, 'glass', W, 0.4, W.length - 0.4, LOWER, -1.35, 0.06, C.glass);
      if (level < 2) continue;
      const n = Math.round(W.length / 2.4);
      for (let k = 0; k <= n; k++) {
        const u = 0.4 + ((W.length - 0.8) * k) / n;
        fbox(out, 'metal', W, u - 0.05, u + 0.05, LOWER, -1.35, 0, 0.14, C.frame);
      }
      if (level > 2)
        for (let k = 1; k < n; k++)
          flat(
            out,
            'plinth',
            W,
            (W.length * k) / n - 0.02,
            (W.length * k) / n + 0.02,
            -1.3,
            -0.02,
            0.04,
            C.concrete2,
          );
    }
    rail(out, [...WALL], 0, level);
    rail(out, [...BACK].slice(0, -1), 0, Math.min(level, 2));
  }
  for (const [i, hall] of HALLS.entries()) {
    const ring = [
      plan(hall, 8.6, 4.4),
      plan(hall, 21, 4.4),
      plan(hall, 21, 26),
      plan(hall, 8.6, 26),
    ];
    extrude(out, 'concrete', ring, 0, 3.2, i % 2 ? C.white : C.concrete2);
    if (level) {
      glazing(out, plan(hall, 20.2, 4.34), plan(hall, 9, 4.34), 0, 2.75, level, { step: 1.9 });
      glazing(out, plan(hall, 8.54, 4.8), plan(hall, 8.54, 25.6), 0, 2.6, level, { step: 2.6 });
    }
    if (level > 1)
      for (const [t, r] of [
        [5.6, 0.42],
        [22, 0.42],
      ])
        for (const s of [2.4, 10.5, 18.6, 26.8]) {
          const [x, z] = plan(hall, t, s);
          tube(
            out,
            'concrete',
            [x, 0, z],
            [x, floorAt(t) + 0.05, z],
            r,
            C.concrete2,
            level > 2 ? 12 : 6,
          );
        }
    if (i) link(out, HALLS[i - 1], hall, level);
  }
}
/** Low glazed passage and canopy in the gap between two halls. */
function link(out, a, b, level) {
  const ring = [
    plan(a, 10, LENGTH - 0.6),
    plan(b, 10, 0.6),
    plan(b, 17, 0.6),
    plan(a, 17, LENGTH - 0.6),
  ];
  extrude(out, 'slate', ring, 0, 7.9, C.slates[1], { topSlot: 'paving', topColor: C.steelDark });
  if (!level) return;
  glazing(out, plan(a, 9.94, LENGTH - 0.4), plan(b, 9.94, 0.4), TERRACE, 7.4, level, { step: 1.6 });
  extrude(
    out,
    'metal',
    [plan(a, 4.4, LENGTH + 0.1), plan(b, 4.4, -0.1), plan(b, 10, -0.1), plan(a, 10, LENGTH + 0.1)],
    8,
    8.28,
    C.steelDark,
    { bottom: true },
  );
}

function build(out, level) {
  for (const hall of HALLS) {
    hallShell(out, hall, level);
    mainFloor(out, hall, level);
    lamps(out, hall, level);
  }
  podium(out, level);
  terrace(out, level);
  stair(
    out,
    level,
    [
      [-2.75, 20.45, TERRACE],
      [0.1, 13.4, 1.5],
      [0.7, 11.8, 1.5],
      [2.3, 5.4, -1.1],
      [2.7, 3.8, -1.1],
      [4.1, -2.9, LOWER],
    ],
    1.45,
    [
      [0.5, 12.8, 0.45, 0.45, 1.1],
      [2.3, 5, 0.75, 0.45, -1.5],
    ],
  );
  stair(
    out,
    level,
    [
      [31.3, -117.1, TERRACE],
      [31.5, -108.6, 1.5],
      [31.5, -106.6, 1.5],
      [31.7, -98.6, -1.1],
      [31.7, -96.6, -1.1],
      [31.9, -88, LOWER],
    ],
    2.4,
    [
      [31.5, -107.6, 2.1, 0.5, 1.1],
      [31.7, -97.6, 2.1, 0.5, -1.5],
    ],
  );
}

const finish = (level, maxTriangles) => (target) =>
  layered(
    outward((out) => build(out, level), { grade: 0, maxTriangles }),
    { over: ['glass', 'metal', 'slate'], grade: 0 },
  )(target);
export const buildSkyline = finish(0, 1_000);
export const buildDistrict = finish(1, 4_000);
export const buildStreet = finish(2, 16_000);
export const buildMaster = finish(3, 64_000);
