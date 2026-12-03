import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.91 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.89 },
  painted: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.81 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.73 },
};

const brick = rgb('a17768');
const wingBrick = rgb('976c5c');
const mortar = rgb('d7c9b4');
const trim = rgb('eee8d8');
const shadow = rgb('4a4a45');
const sash = rgb('566964');
const slate = rgb('776e65');
const dial = rgb('42635e');
const gold = rgb('bb9a5e');
const darkMetal = rgb('57504d');
const { plans, measuredHeight, frame } = site;

const point = (u, v) => [frame.u[0] * u + frame.v[0] * v, frame.u[1] * u + frame.v[1] * v];
const plan = ([[a, b], [c, d]], inset = 0) => [
  point(a + inset, d - inset),
  point(b - inset, d - inset),
  point(b - inset, c + inset),
  point(a + inset, c + inset),
];
const edges = (ring) => ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
const middle = ([a, b]) => (a + b) * 0.5;
const atY = ([x, z], y) => [x, y, z];

function mass(out, slot, bounds, low, high, tint, inset = 0) {
  extrude(out, slot, plan(bounds, inset), low, high, tint, { bottom: true });
}

function roof(out, bounds, eave, ridge, hip) {
  const corners = plan(bounds, -0.14).map((p) => atY(p, eave));
  const [[a, b], span] = bounds;
  const left = atY(point(a + hip, middle(span)), ridge);
  const right = atY(point(b - hip, middle(span)), ridge);
  quad4(out, 'slate', corners[0], corners[1], right, left, slate);
  quad4(out, 'slate', corners[2], corners[3], left, right, slate);
  tri(out, hip > 0 ? 'slate' : 'brick', corners[1], corners[2], right, hip > 0 ? slate : brick);
  tri(out, hip > 0 ? 'slate' : 'brick', corners[3], corners[0], left, hip > 0 ? slate : brick);
}

function plainPane(out, face, u, y, w, h, tint, depth = 0.026) {
  quad4(
    out,
    'glass',
    face.P(u - w / 2, y, depth),
    face.P(u + w / 2, y, depth),
    face.P(u + w / 2, y + h, depth),
    face.P(u - w / 2, y + h, depth),
    tint,
  );
}

function window(out, face, u, y, w, h, level, keystone = false) {
  if (level <= 1) {
    if (level === 1) plainPane(out, face, u, y - 0.07, w + 0.14, h + 0.14, trim, 0.021);
    plainPane(out, face, u, y, w, h, sash, 0.036);
    return;
  }
  opening(out, face, u, y, w, h, {
    glass: sash,
    frame: trim,
    frameSlot: 'painted',
    frameWidth: 0.085,
    frameDepth: 0.1,
    d: 0.032,
    mullions: level <= 1 ? 0 : level - 1,
    transoms: level <= 1 ? 1 : level + 1,
  });
  if (keystone) {
    const y0 = y + h + 0.09;
    fbox(out, 'stone', face, u - 0.14, u + 0.14, y0, y0 + 0.24, 0.01, 0.16, mortar);
  }
}

function panel(out, face, u, y, w, h, color, relief = 0.09) {
  fbox(out, 'stone', face, u - w / 2, u + w / 2, y, y + h, 0.014, relief, color);
}

function entrance(out, face, u, height, level, round) {
  opening(out, face, u, 0.2, 1.72, height, {
    head: round ? 'round' : 'flat',
    glass: shadow,
    frame: trim,
    frameSlot: 'painted',
    frameWidth: level > 0 ? 0.14 : 0,
    frameDepth: 0.19,
    d: 0.035,
    sill: false,
  });
  fbox(out, 'stone', face, u - 1.2, u + 1.2, -0.16, 0.24, 0, 0.62, mortar);
  if (level > 1) {
    for (const side of [-1, 1])
      panel(out, face, u + side * 1.03, 0.22, 0.2, height + 0.12, trim, 0.17);
    panel(out, face, u, height + 0.47, 2.62, 0.22, trim, 0.35);
  }
}

function roofRail(out, face, y, level) {
  const start = 0.32;
  const end = face.length - 0.32;
  for (const [low, high] of [
    [y, y + 0.16],
    [y + 0.86, y + 1.01],
  ]) {
    fbox(out, 'painted', face, start, end, low, high, -0.21, 0.07, trim, { bottom: true });
  }
  const count = level === 0 ? 1 : Math.round((end - start) / [1.85, 0.52, 0.32][level - 1]);
  for (let i = 0; i <= count; i++) {
    const u = start + ((end - start) * i) / count;
    const width = i % 8 === 0 ? 0.18 : 0.095;
    fbox(
      out,
      'painted',
      face,
      u - width / 2,
      u + width / 2,
      y + 0.14,
      y + 0.87,
      -0.16,
      0.015,
      trim,
    );
  }
}

function mainBlock(out, level) {
  const bounds = plans.main;
  mass(out, 'brick', bounds, -0.75, 12.7, brick);
  mass(out, 'stone', bounds, -0.42, 0.42, mortar, -0.065);
  mass(out, 'painted', bounds, 12.58, 12.93, trim, -0.24);
  roof(out, bounds, 12.91, 16.5, 0);
  const [[a, b], [c, d]] = bounds;
  const roofWalk = [
    [a + 0.72, b - 0.72],
    [-1.68, 2.43],
  ];
  mass(out, 'slate', roofWalk, 15.61, 16.09, slate);
  for (const face of edges(plan(roofWalk))) roofRail(out, face, 16.06, level);
  for (const edge of [a + 0.25, b - 0.85]) {
    mass(
      out,
      'brick',
      [
        [edge, edge + 0.59],
        [c + 0.58, d - 0.55],
      ],
      12.54,
      16.92,
      brick,
    );
    mass(
      out,
      'brick',
      [
        [edge - 0.15, edge + 0.7],
        [-1.54, 1.03],
      ],
      16.78,
      18.19,
      brick,
    );
  }
  const facade = edges(plan(bounds));
  for (const [side, face] of facade.entries()) {
    if (side === 1 || side === 3) continue;
    const pitch = face.length / 9;
    for (let bay = 0; bay < 9; bay++) {
      if (side === 0 && bay >= 3 && bay <= 5) continue;
      const u = (bay + 0.5) * pitch;
      if (side === 2 && bay === 4) entrance(out, face, u, 3.83, level, false);
      else window(out, face, u, 1.77, 1.4, 3.23, level, level > 1);
      window(out, face, u, 8.07, 1.37, 3.17, level, level > 1);
      if (side === 2 && level > 0) panel(out, face, u, 5.95, 1.51, 0.75, mortar, 0.067);
    }
    if (level > 0) {
      for (const y of [5.35, 7.67])
        panel(out, face, face.length / 2, y, face.length, 0.15, mortar, 0.1);
      const corners =
        side === 2
          ? [0.27, pitch * 3.05, pitch * 5.6, face.length - 0.24]
          : [0.25, face.length - 0.25];
      for (const u of corners) {
        panel(out, face, u, 0.41, 0.1, 11.95, mortar, 0.087);
        if (level >= 2) {
          for (let i = 0; i < 13; i++)
            panel(out, face, u, 0.48 + i * 0.87, i % 2 ? 0.42 : 0.22, 0.22, mortar, 0.1);
        }
      }
    }
  }
}

function wings(out, level) {
  for (const bounds of [plans.westWing, plans.eastWing]) {
    mass(out, 'brick', bounds, -0.69, 7.52, wingBrick);
    mass(out, 'stone', bounds, -0.27, 0.32, mortar, -0.055);
    mass(out, 'painted', bounds, 7.43, 7.69, trim, -0.17);
    roof(out, bounds, 7.68, 10.18, 2.15);
    const [[a, b], span] = bounds;
    const u = middle([a, b]);
    const v = middle(span);
    mass(
      out,
      'brick',
      [
        [u - 0.45, u + 0.45],
        [v - 0.42, v + 0.42],
      ],
      9.75,
      11.69,
      brick,
    );
    for (const [side, face] of edges(plan(bounds)).entries()) {
      const count = side % 2 === 0 ? 5 : 3;
      for (let bay = 0; bay < count; bay++) {
        const along = ((bay + 0.5) * face.length) / count;
        if (side % 2 === 0 && bay === 2) entrance(out, face, along, 2.77, level, false);
        else window(out, face, along, 0.88, 0.95, 1.98, level);
        window(out, face, along, 4.62, 0.96, 1.73, level);
      }
    }
  }
}

function arcade(out, bounds, level) {
  const [[a, b], [c, d]] = bounds;
  const front = wallFace(point(a, d), point(b, d));
  const pitch = front.length / 3;
  const cut = Math.min(1.35, pitch * 0.39);
  for (let bay = 0; bay < 3; bay++) {
    const mid = (bay + 0.5) * pitch;
    const [left, right] = [mid - cut, mid + cut];
    const head = roundArch(cut, [3, 5, 8, 14][level]);
    fbox(out, 'brick', front, bay * pitch, left, -0.58, 5.19, c - d, 0, wingBrick, {
      bottom: true,
    });
    fbox(out, 'brick', front, right, (bay + 1) * pitch, -0.58, 5.19, c - d, 0, wingBrick, {
      bottom: true,
    });
    for (let s = 1; s < head.length; s++) {
      const [x0, y0] = [head[s - 1][0] + mid, 2.71 + head[s - 1][1]];
      const [x1, y1] = [head[s][0] + mid, 2.71 + head[s][1]];
      quad4(
        out,
        'brick',
        front.P(x0, y0),
        front.P(x1, y1),
        front.P(x1, 5.19),
        front.P(x0, 5.19),
        wingBrick,
      );
      quad4(
        out,
        'brick',
        front.P(x1, y1, c - d),
        front.P(x0, y0, c - d),
        front.P(x0, 5.19, c - d),
        front.P(x1, 5.19, c - d),
        wingBrick,
      );
      quad4(
        out,
        'brick',
        front.P(x1, y1),
        front.P(x0, y0),
        front.P(x0, y0, c - d),
        front.P(x1, y1, c - d),
        brick,
      );
    }
    if (level >= 2) {
      for (const u of [left - 0.19, right + 0.19]) {
        for (const depth of [0, c - d - 0.09])
          fbox(out, 'stone', front, u - 0.17, u + 0.17, 2.6, 2.79, depth, depth + 0.095, mortar);
      }
    }
  }
  mass(out, 'painted', bounds, 5.14, 5.34, trim, -0.14);
  roof(out, bounds, 5.32, 6.42, 0.64);
}

function dialFace(out, face, u, y, radius, level, small = false) {
  const segments = [8, 16, 24, 40][level];
  const circle = (r, d) =>
    Array.from({ length: segments }, (_, i) => {
      const t = (i / segments) * Math.PI * 2;
      return face.P(u + r * Math.cos(t), y + r * Math.sin(t), d);
    });
  fan(out, 'metal', circle(radius + 0.1, 0.058), small ? trim : gold);
  fan(out, 'metal', circle(radius, 0.078), small ? darkMetal : dial);
  if (level > 1) {
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      beam(
        out,
        'metal',
        face.P(u + radius * 0.78 * Math.sin(t), y + radius * 0.78 * Math.cos(t), 0.112),
        face.P(u + radius * 0.92 * Math.sin(t), y + radius * 0.92 * Math.cos(t), 0.112),
        0.055,
        0.033,
        gold,
      );
    }
  }
  for (const [time, length, width] of [
    [10.15, 0.62, 0.1],
    [1.45, 0.82, 0.064],
  ]) {
    const t = (time * Math.PI) / 6;
    beam(
      out,
      'metal',
      face.P(u, y, 0.125),
      face.P(u + radius * length * Math.sin(t), y + radius * length * Math.cos(t), 0.125),
      width,
      0.027,
      gold,
    );
  }
}

function squareClock(out, level) {
  const bounds = plans.clock;
  mass(out, 'painted', bounds, 23.0, 31.47, trim);
  for (const [y0, y1, width] of [
    [22.9, 23.25, 0.2],
    [24.27, 24.5, 0.17],
    [30.34, 30.53, 0.2],
    [31.02, 31.63, 0.38],
  ]) {
    mass(out, 'painted', bounds, y0, y1, trim, -width);
  }
  for (const face of edges(plan(bounds, -0.29))) roofRail(out, face, 31.57, level);
  for (const face of edges(plan(bounds))) {
    dialFace(out, face, face.length * 0.5, 27.5, 1.37, level);
    if (level > 1) {
      for (const u of [0.28, face.length - 0.28])
        fbox(out, 'painted', face, u - 0.16, u + 0.16, 24.51, 30.76, -0.02, 0.18, trim);
    }
  }
}

function tower(out, level) {
  const base = plans.towerBase;
  const shaft = plans.towerBrick;
  mass(out, 'brick', base, -0.76, 12.39, wingBrick);
  mass(out, 'stone', base, -0.33, 0.42, mortar, -0.09);
  mass(out, 'painted', base, 12.13, 12.61, trim, -0.22);
  mass(out, 'brick', shaft, 11.87, 23.12, brick);
  mass(out, 'painted', shaft, 16.84, 17.09, trim, -0.16);
  mass(out, 'painted', shaft, 22.19, 23.04, trim, -0.33);
  const [front, east, , west] = edges(plan(base));
  entrance(out, front, front.length / 2, 3.17, level, false);
  opening(out, front, front.length / 2, 5.0, 1.54, 4.13, {
    head: 'round',
    glass: sash,
    frameSlot: 'painted',
    frame: trim,
    frameWidth: 0.11,
    frameDepth: 0.1,
    mullions: level > 1 ? 2 : 0,
    transoms: level > 1 ? 5 : 0,
  });
  if (level > 0) {
    for (const across of [-1, 1])
      window(out, front, front.length / 2 + across * 1.36, 5.0, 0.82, 2.34, level);
    panel(out, front, front.length / 2, 4.78, 4.09, 0.15, trim, 0.19);
  }
  for (const face of [east, west]) {
    window(out, face, face.length * 0.56, 1.57, 1.13, 2.67, level);
    window(out, face, face.length * 0.56, 7.33, 1.18, 2.72, level);
  }
  const [south, ...faces] = edges(plan(shaft));
  for (const face of [south, ...faces]) window(out, face, face.length / 2, 17.79, 1.34, 3.1, level);
  const center = south.length / 2;
  tri(
    out,
    'brick',
    south.P(center - 3.68, 16.62, 0.22),
    south.P(center + 3.68, 16.62, 0.22),
    south.P(center, 18.34, 0.22),
    brick,
  );
  if (level > 0) {
    for (const sign of [-1, 1])
      beam(
        out,
        'painted',
        south.P(center, 18.34, 0.26),
        south.P(center + sign * 3.72, 16.61, 0.26),
        0.15,
        0.29,
        trim,
      );
  }
  dialFace(out, south, center, 14.79, 0.67, level, true);
  squareClock(out, level);

  const [[a, b], [c, d]] = plans.clock;
  const global = point(middle([a, b]), middle([c, d]));
  const rotation = Math.atan2(frame.u[1], frame.u[0]) + Math.PI / 8;
  const ring = (radius) =>
    outwardRing(
      Array.from({ length: 8 }, (_, i) => {
        const angle = rotation + (i * Math.PI) / 4;
        return [global[0] + radius * Math.cos(angle), global[1] + radius * Math.sin(angle)];
      }),
    );
  const shell = [
    [
      'painted',
      trim,
      [
        [31.38, 2.74],
        [33.48, 2.56],
        [33.77, 2.73],
      ],
    ],
    [
      'painted',
      trim,
      [
        [38.23, 2.67],
        [38.59, 2.8],
        [38.88, 2.79],
      ],
    ],
    [
      'slate',
      slate,
      [
        [38.89, 2.48],
        [39.6, 2.37],
        [40.53, 1.95],
        [41.4, 1.23],
        [41.65, 0.87],
      ],
    ],
    [
      'painted',
      trim,
      [
        [41.5, 1.02],
        [41.9, 1.02],
        [42.03, 0.8],
      ],
    ],
    [
      'painted',
      trim,
      [
        [43.2, 0.92],
        [43.48, 1.12],
        [43.84, 0.91],
        [44.08, 0.53],
        [44.46, 0.47],
        [44.65, 0.24],
      ],
    ],
    [
      'painted',
      trim,
      [
        [44.61, 0.27],
        [45.13, 0.28],
        [47.47, 0.157],
        [48.54, 0.108],
      ],
    ],
    [
      'metal',
      gold,
      [
        [48.57, 0.08],
        [48.72, 0.22],
        [49, 0.19],
        [49.07, 0.08],
      ],
    ],
    [
      'metal',
      darkMetal,
      [
        [49.04, 0.052],
        [measuredHeight, 0.033],
      ],
    ],
  ];
  for (const [slot, tint, layers] of shell)
    lathe(
      out,
      slot,
      global,
      layers.map(([y, r]) => [y, r, r]),
      8,
      tint,
      { rotation },
    );
  for (const face of edges(ring(2.53))) {
    const u = face.length / 2;
    const half = face.length * 0.3;
    const head = roundArch(half, [3, 5, 8, 10][level]);
    for (const [u0, u1] of [
      [0, u - half],
      [u + half, face.length],
    ])
      fbox(out, 'painted', face, u0, u1, 33.62, 38.32, -0.245, 0.042, trim);
    for (let i = 1; i < head.length; i++) {
      const [a0, y0] = [u + head[i - 1][0], 37.13 + head[i - 1][1]];
      const [a1, y1] = [u + head[i][0], 37.13 + head[i][1]];
      quad4(
        out,
        'painted',
        face.P(a0, y0),
        face.P(a1, y1),
        face.P(a1, 38.33),
        face.P(a0, 38.33),
        trim,
      );
      if (level > 0)
        quad4(
          out,
          'painted',
          face.P(a1, y1),
          face.P(a0, y0),
          face.P(a0, y0, -0.24),
          face.P(a1, y1, -0.24),
          trim,
        );
    }
    if (level > 0) fbox(out, 'painted', face, u - half, u + half, 33.65, 34.15, -0.07, 0.07, trim);
  }
  for (const face of edges(ring(0.82)))
    fbox(out, 'painted', face, 0, 0.12, 41.9, 43.4, -0.1, 0.02, trim);
  if (level > 0) {
    const vane = (u, y, v) => [
      global[0] + frame.u[0] * u + frame.v[0] * v,
      y,
      global[1] + frame.u[1] * u + frame.v[1] * v,
    ];
    beam(out, 'metal', vane(-0.96, 50.1, 0), vane(1.23, 50.17, 0), 0.09, 0.09, gold);
    tri(
      out,
      'metal',
      vane(-0.88, 50.1, 0.01),
      vane(-0.91, 50.4, 0.01),
      vane(0.12, 50.17, 0.01),
      gold,
    );
    tri(
      out,
      'metal',
      vane(0.12, 50.17, -0.01),
      vane(-0.91, 50.4, -0.01),
      vane(-0.88, 50.1, -0.01),
      gold,
    );
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  mainBlock(out, level);
  wings(out, level);
  arcade(out, plans.westArcade, level);
  arcade(out, plans.eastArcade, level);
  tower(out, level);
}

export function buildSkyline(sink) {
  const out = withFootprintCaps(sink);
  mass(out, 'brick', plans.main, -0.75, 12.75, brick);
  roof(out, plans.main, 12.75, 16.5, 0);
  const [a, b] = plans.main[0];
  for (const u of [a + 0.44, b - 0.44]) {
    mass(
      out,
      'brick',
      [
        [u - 0.34, u + 0.34],
        [-1.54, 1.03],
      ],
      15.3,
      18.19,
      brick,
    );
  }
  mass(
    out,
    'painted',
    [
      [a + 0.72, b - 0.72],
      [2.21, 2.43],
    ],
    16.05,
    16.37,
    trim,
  );
  for (const bounds of [plans.westWing, plans.eastWing]) {
    mass(out, 'brick', bounds, -0.7, 7.58, wingBrick);
    roof(out, bounds, 7.58, 10.18, 2.15);
  }
  arcade(out, plans.westArcade, 0);
  arcade(out, plans.eastArcade, 0);
  mass(out, 'brick', plans.towerBase, -0.76, 12.39, brick);
  mass(out, 'brick', plans.towerBrick, 11.9, 23.09, brick);
  mass(out, 'painted', plans.clock, 22.9, 31.45, trim);
  mass(out, 'painted', plans.clock, 31.35, 32.06, trim, -0.16);
  const face = edges(plan(plans.clock))[0];
  dialFace(out, face, face.length / 2, 27.53, 1.38, 0);
  const [[u0, u1], [v0, v1]] = plans.clock;
  const center = point(middle([u0, u1]), middle([v0, v1]));
  const rotation = Math.atan2(frame.u[1], frame.u[0]) + Math.PI / 8;
  lathe(
    out,
    'painted',
    center,
    [
      [31.7, 2.63, 2.63],
      [34, 2.64, 2.64],
    ],
    8,
    trim,
    { rotation },
  );
  for (let i = 0; i < 8; i++) {
    const t = rotation + (i * Math.PI) / 4;
    const p = [center[0] + 2.51 * Math.cos(t), center[1] + 2.51 * Math.sin(t)];
    beam(out, 'painted', atY(p, 33.94), atY(p, 38.67), 0.48, 0.48, trim);
  }
  lathe(
    out,
    'slate',
    center,
    [
      [38.55, 2.74, 2.74],
      [39.88, 2.31, 2.31],
      [41.66, 0.9, 0.9],
    ],
    8,
    slate,
    { rotation },
  );
  lathe(
    out,
    'painted',
    center,
    [
      [41.63, 0.88, 0.88],
      [43.56, 0.88, 0.88],
      [44.57, 0.28, 0.28],
      [measuredHeight, 0.053, 0.053],
    ],
    8,
    trim,
    { rotation },
  );
}
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
