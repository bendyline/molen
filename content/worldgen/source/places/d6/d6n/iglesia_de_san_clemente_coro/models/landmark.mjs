import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  boards: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  rafters: { slot: 'trim', graph: 'wood_log', roughness: 0.91 },
  fitting: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const { axis, front, shape: s } = site;
const yellow = rgb('ceb475'),
  warm = rgb('d6bb7c'),
  cream = rgb('eeebe2'),
  scuff = rgb('c6c3b8');
const dark = rgb('473b2f'),
  wood = rgb('806553'),
  tile = rgb('a9664a'),
  under = rgb('977e62');
const tint = (c, t) => c.map((x) => Math.max(0, Math.min(1, x + t)));
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (points) => outwardRing(points.map(X));
const F = (a, b) => wallFace(X(a), X(b));
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const prism = (out, slot, points, lo, hi, c, opts) =>
  extrude(out, slot, ring(points), lo, hi, c, opts);
const face = (out, slot, f, a, b, lo, hi, d, c) => {
  if (b - a > 1e-5 && hi > lo)
    quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), c);
};
const colorFor = (i) => tint(yellow, (((i * 3) % 7) - 3) * 0.019);
const top = (out, slot, points, c) => {
  const [a, b, d] = points;
  const ny = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]);
  fan(out, slot, ny < 0 ? points.toReversed() : points, c);
};
const tap = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

function recess(out, tier, f, o, topY) {
  const count = [4, 5, 7, 10][tier];
  const half = o.width / 2,
    a = o.t - half,
    b = o.t + half;
  const roof = roundArch(half, count).map(([x, y]) => [o.t + x, o.spring + y]);
  const panel = [[a, o.bottom], [b, o.bottom], ...roof.toReversed()];
  for (const [i, p] of roof.slice(0, -1).entries()) {
    const q = roof[i + 1];
    quad4(out, 'lime', f.P(...p), f.P(...q), f.P(q[0], topY), f.P(p[0], topY), warm);
  }
  fan(
    out,
    o.door ? 'boards' : 'fitting',
    panel.map(([u, y]) => f.P(u, y, -o.deep)),
    o.door ? wood : dark,
  );
  for (const [i, p] of panel.entries()) {
    const q = panel[(i + 1) % panel.length];
    quad4(
      out,
      'trim',
      f.P(...p, 0),
      f.P(...q, 0),
      f.P(...q, -o.deep),
      f.P(...p, -o.deep),
      tint(cream, o.door ? -0.11 : -0.21),
    );
  }
  const trim = roundArch(half + o.trim, count).map(([x, y]) => [o.t + x, o.spring + y]);
  for (const [i, p] of roof.slice(0, -1).entries()) {
    const q = roof[i + 1],
      c = trim[i],
      d = trim[i + 1];
    quad4(
      out,
      'trim',
      f.P(...p, 0.037),
      f.P(...q, 0.037),
      f.P(...d, 0.037),
      f.P(...c, 0.037),
      cream,
    );
  }
  if (o.door) {
    for (const [x, z] of [
      [a - o.trim, a],
      [b, b + o.trim],
    ]) {
      face(out, 'trim', f, x, z, o.bottom, o.spring, 0.034, cream);
      if (tier > 0)
        fbox(
          out,
          'trim',
          f,
          x - 0.036,
          z + 0.036,
          o.spring - 0.055,
          o.spring + 0.057,
          -0.021,
          0.089,
          cream,
        );
    }
    if (tier > 0) {
      for (let i = 1; i < 9; i++) {
        const x = a + (2 * half * i) / 9;
        const height = Math.sqrt(Math.max(0, half * half - (x - o.t) * (x - o.t))) + o.spring;
        face(
          out,
          'boards',
          f,
          x - 0.011,
          x + 0.014,
          o.bottom + 0.019,
          height - 0.032,
          -o.deep + 0.012,
          tint(wood, -0.13),
        );
        if (tier > 1)
          for (const y of [o.bottom + 0.39, o.bottom + 1.02, o.spring - 0.11]) {
            fbox(
              out,
              'fitting',
              f,
              x - 0.022,
              x + 0.022,
              y - 0.018,
              y + 0.02,
              -o.deep,
              -o.deep + 0.018,
              tint(dark, -0.04),
            );
          }
      }
      for (const y of [o.bottom + 0.32, o.spring - 0.1])
        fbox(
          out,
          'boards',
          f,
          a + 0.045,
          b - 0.045,
          y,
          y + 0.065,
          -o.deep,
          -o.deep + 0.025,
          tint(wood, -0.082),
        );
    }
  }
}

function buildFront(out, tier) {
  const d = s.face,
    f = F([d.left, d.v], [d.right, d.v]),
    L = f.length;
  const portal = {
    t: L / 2,
    width: 2.91,
    bottom: d.landing + 0.035,
    spring: d.landing + 2.19,
    deep: 0.425,
    trim: 0.131,
    door: true,
  };
  const mid = d.landing + 4.3;
  const split = [
    { y0: d.landing, y1: mid, holes: [portal] },
    {
      y0: mid,
      y1: d.landing + 6.29,
      holes: [
        {
          t: L * 0.195,
          width: 0.38,
          bottom: d.landing + 4.47,
          spring: d.landing + 5.02,
          deep: 0.26,
          trim: 0.055,
        },
        {
          t: L / 2 - 0.454,
          width: 0.64,
          bottom: d.landing + 4.66,
          spring: d.landing + 5.1,
          deep: 0.27,
          trim: 0.081,
        },
        {
          t: L / 2 + 0.454,
          width: 0.64,
          bottom: d.landing + 4.66,
          spring: d.landing + 5.1,
          deep: 0.27,
          trim: 0.081,
        },
        {
          t: L * 0.805,
          width: 0.38,
          bottom: d.landing + 4.47,
          spring: d.landing + 5.02,
          deep: 0.26,
          trim: 0.055,
        },
      ],
    },
  ];
  for (const band of split) {
    let l = 0;
    for (const opening of band.holes) {
      const a = opening.t - opening.width / 2,
        b = opening.t + opening.width / 2;
      face(out, 'lime', f, l, a, band.y0, band.y1, 0, warm);
      face(out, 'lime', f, a, b, band.y0, opening.bottom, 0, warm);
      recess(out, tier, f, opening, band.y1);
      l = b;
    }
    face(out, 'lime', f, l, L, band.y0, band.y1, 0, warm);
  }
  const profile = d.gable.map(([u, h]) => [u * L, d.landing + h]);
  const rear = -0.36,
    eave = s.roof.eave;
  quad4(
    out,
    'lime',
    f.P(L, eave - 0.089, rear),
    f.P(0, eave - 0.089, rear),
    f.P(0, d.landing + 6.29, rear),
    f.P(L, d.landing + 6.29, rear),
    yellow,
  );
  for (const x of [0, L]) {
    const y = x === 0 ? profile[0][1] : profile.at(-1)[1];
    const q = [f.P(x, d.landing, 0), f.P(x, d.landing, rear), f.P(x, y, rear), f.P(x, y, 0)];
    quad4(out, 'lime', ...(x === 0 ? q : q.toReversed()), yellow);
  }
  for (const [i, a] of profile.slice(0, -1).entries()) {
    const b = profile[i + 1],
      base = d.landing + 6.29;
    quad4(out, 'lime', f.P(a[0], base), f.P(b[0], base), f.P(...b), f.P(...a), warm);
    quad4(
      out,
      'lime',
      f.P(b[0], base, rear),
      f.P(a[0], base, rear),
      f.P(...a, rear),
      f.P(...b, rear),
      yellow,
    );
    quad4(
      out,
      'trim',
      f.P(...a, 0.064),
      f.P(...b, 0.064),
      f.P(...b, -0.39),
      f.P(...a, -0.39),
      cream,
    );
    quad4(
      out,
      'trim',
      f.P(a[0], a[1] - 0.105, 0.064),
      f.P(b[0], b[1] - 0.105, 0.064),
      f.P(...b, 0.064),
      f.P(...a, 0.064),
      cream,
    );
  }
  for (const x of [0.115, 0.275, 0.725, 0.885]) {
    const c = x * L,
      w = 0.166,
      start = d.landing;
    fbox(out, 'trim', f, c - w, c + w, start + 0.09, start + 5.98, -0.052, 0.245, cream);
    for (const [v, h, a, depth] of [
      [0.09, 0.38, 0.301, 0.29],
      [0.39, 0.58, 0.244, 0.27],
      [2.95, 3.1, 0.224, 0.29],
      [3.32, 3.45, 0.199, 0.29],
      [4.05, 4.32, 0.231, 0.27],
      [5.72, 5.99, 0.232, 0.265],
    ])
      fbox(
        out,
        'trim',
        f,
        c - a,
        c + a,
        start + v,
        start + h,
        -0.025,
        depth,
        tint(cream, a > 0.28 ? -0.021 : 0),
      );
    if (tier > 0) {
      fbox(out, 'trim', f, c - 0.149, c + 0.149, start + 5.98, start + 6.15, -0.037, 0.218, cream);
      fbox(out, 'trim', f, c - 0.094, c + 0.094, start + 6.15, start + 6.29, 0.011, 0.166, cream);
    }
  }
  for (const [lo, hi, depth] of [
    [3.91, 4.04, 0.04],
    [4.17, 4.29, 0.143],
  ])
    fbox(out, 'trim', f, 0, L, lo + d.landing, hi + d.landing, -0.031, depth, cream, {
      bottom: true,
    });
  if (tier > 0) {
    const niche = { t: L / 2, width: 0.388, bottom: d.landing + 5.93, spring: d.landing + 6.25 };
    const h = roundArch(niche.width / 2, 6).map(([u, z]) => [niche.t + u, niche.spring + z]);
    fan(
      out,
      'trim',
      [
        [niche.t - niche.width / 2, niche.bottom],
        [niche.t + niche.width / 2, niche.bottom],
        ...h.toReversed(),
      ].map(([u, y]) => f.P(u, y, 0.014)),
      tint(cream, -0.127),
    );
    for (const t of [0.185, 0.817]) {
      const x = f.length * t;
      fbox(
        out,
        'trim',
        f,
        x - 0.13,
        x + 0.13,
        d.landing + 2.75,
        d.landing + 3.26,
        0.007,
        0.055,
        tint(cream, -0.13),
      );
    }
  }
  const peak = d.landing + d.gable[Math.floor(d.gable.length / 2)][1];
  fbox(out, 'fitting', f, L / 2 - 0.021, L / 2 + 0.021, peak, peak + 0.49, -0.199, -0.152, dark);
  fbox(
    out,
    'fitting',
    f,
    L / 2 - 0.163,
    L / 2 + 0.163,
    peak + 0.31,
    peak + 0.355,
    -0.199,
    -0.152,
    dark,
  );
}

function walls(out, tier) {
  const { outline, roof: r, body } = s;
  const map = ring(outline);
  for (const [i, p] of map.entries()) {
    const f = wallFace(p, map[(i + 1) % map.length]);
    const forward = f.normal.reduce((n, x, j) => n + x * front[j], 0) > 0.99;
    if (forward && f.length < 6.58 && f.origin.reduce((n, x, j) => n + x * front[j], 0) > 16)
      continue;
    const paint = colorFor(i);
    face(out, 'earth', f, 0, f.length, body.bottom, body.base + 0.23, 0, under);
    face(out, 'lime', f, 0, f.length, body.base + 0.23, r.eave, 0, paint);
    fbox(
      out,
      'trim',
      f,
      -0.019,
      f.length + 0.021,
      body.base - 0.006,
      body.base + 0.177,
      -0.009,
      0.033,
      tint(cream, -0.082),
    );
    if (tier > 0 && f.length > 8)
      for (const t of [0.29, 0.69]) {
        const x = f.length * t,
          lo = body.base + 1.92,
          hi = lo + 0.91;
        panelWindow(out, f, x, lo, hi, paint);
      }
    if (tier > 1)
      for (const t of [0.155, 0.337, 0.61, 0.822]) {
        const x = f.length * t,
          y = r.eave - 0.32;
        fbox(out, 'rafters', f, x - 0.05, x + 0.054, y, y + 0.12, -0.08, 0.129, dark);
      }
  }
  const d = s.face;
  for (const j of [0, 1, 2]) {
    const start = d.v + d.stepForward * (1 - j / 3);
    prism(
      out,
      'earth',
      rect(-1.81, 1.83, start - d.stepForward / 3 - 0.036, start),
      d.toe - 0.22,
      d.toe + ((d.landing - d.toe) * (j + 1)) / 3,
      under,
      { topSlot: 'clay', topColor: tint(tile, 0.014) },
    );
  }
}

function panelWindow(out, f, x, lo, hi, paint) {
  fbox(
    out,
    'lime',
    f,
    x - 0.269,
    x + 0.269,
    lo - 0.051,
    hi + 0.053,
    -0.003,
    0.035,
    tint(paint, -0.105),
  );
  face(out, 'boards', f, x - 0.193, x + 0.193, lo, hi, 0.04, dark);
  fbox(
    out,
    'trim',
    f,
    x - 0.25,
    x + 0.25,
    lo - 0.054,
    lo + 0.014,
    -0.003,
    0.055,
    tint(cream, -0.1),
  );
}

function roofs(out, tier) {
  const { roof: r } = s;
  const [bL, bR, rV, fV] = [r.left, r.right, r.rear, r.front];
  const [nL, nR, c, mid] = [r.naveLeft, r.naveRight, r.center, r.crossRidge];
  const e = r.eave,
    h = r.ridge;
  const plans = [
    [
      [bL, e, rV],
      [bR, e, rV],
      [bR, h, mid],
      [bL, h, mid],
    ],
    [
      [bL, e, r.shoulder],
      [nL, e, r.shoulder],
      [c, h, mid],
      [bL, h, mid],
    ],
    [
      [nR, e, r.shoulder],
      [bR, e, r.shoulder],
      [bR, h, mid],
      [c, h, mid],
    ],
    [
      [nL, e, r.shoulder],
      [nL, e, fV],
      [c, h, fV],
      [c, h, mid],
    ],
    [
      [nR, e, fV],
      [nR, e, r.shoulder],
      [c, h, mid],
      [c, h, fV],
    ],
  ];
  for (const [i, q] of plans.entries()) {
    const points = q.map((p) => P(...p)),
      color = tint(tile, (((i * 3) % 7) - 3) * 0.027);
    top(out, 'clay', points, color);
    if (tier > 0)
      for (let j = 1; j <= [0, 5, 9, 14][tier]; j++) {
        const t = j / ([0, 5, 9, 14][tier] + 1);
        const a = tap(points[0], points[3], t),
          b = tap(points[1], points[2], t),
          c = tap(points[1], points[2], t + 0.014),
          d = tap(points[0], points[3], t + 0.014);
        top(
          out,
          'clay',
          [a, b, c, d].map(([x, y, z]) => [x, y + 0.019, z]),
          tint(color, ((j % 4) - 2) * 0.027),
        );
      }
  }
  for (const [a, b, v] of [
    [bL, bR, r.rear],
    [nL, nR, r.front],
  ]) {
    const f = F([a, v], [b, v]);
    fbox(out, 'clay', f, 0, f.length, e - 0.1, e + 0.015, -0.049, 0.105, tile, { bottom: true });
  }
  const side = F([r.left, r.rear], [r.left, r.shoulder]);
  fan(out, 'lime', [side.P(0, e), side.P(side.length, e), side.P(side.length * 0.5, h)], yellow);
  const east = F([r.right, r.shoulder], [r.right, r.rear]);
  fan(out, 'lime', [east.P(0, e), east.P(east.length, e), east.P(east.length * 0.5, h)], yellow);
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  walls(out, tier);
  roofs(out, tier);
  buildFront(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
